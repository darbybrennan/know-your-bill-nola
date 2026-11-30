// Vercel serverless function: /api/reviews
// POST: save one tester's feedback (and optional public review) to Upstash Redis.
// GET:  return published reviews + anonymous tester summary for the Reviews and Testing pages.
//
// Storage: Upstash Redis, connected from the Vercel dashboard (Storage → Upstash → Redis, free plan).
// The integration adds KV_REST_API_URL + KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_URL + _TOKEN).
//
// Reviews publish immediately, so there are guardrails instead of a human reviewer:
//  - only when the person chose "post" on the form; first name/initials or "Anonymous"
//  - length limits, honeypot field, 5 submissions per visitor per hour
//  - anything with a link, email, phone number, or a blocked word is saved but NOT shown
// Nothing here stores IP addresses, property addresses, or contact details.

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const KEY = 'kyb:feedback';
const hits = new Map();

async function redis(cmd) {
  const r = await fetch(URL_, { method: 'POST', headers: { authorization: 'Bearer ' + TOKEN, 'content-type': 'application/json' }, body: JSON.stringify(cmd) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(j.error || ('redis ' + r.status));
  return j.result;
}
const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const num = (v, lo, hi) => { const x = Number(v); return Number.isInteger(x) && x >= lo && x <= hi ? x : null; };
const BLOCK = /\b(fuck|shit|bitch|cunt|nigg|fag|retard|whore|slut)\w*/i;
const CONTACT = /(https?:\/\/|www\.|\.com\b|\.net\b|\.org\b|@[a-z0-9]|\b\d{3}[\s.-]?\d{3}[\s.-]?\d{4}\b)/i;
const WHO = ['Owns a home in New Orleans', 'Owns property elsewhere', 'Rents', 'Family member of an owner', 'Other'];
const WHO_LABEL = { 'Owns a home in New Orleans': 'New Orleans homeowner', 'Owns property elsewhere': 'Property owner', 'Rents': 'Renter', 'Family member of an owner': 'Family of a homeowner', 'Other': '' };

function limited(ip) {
  const now = Date.now(), list = (hits.get(ip) || []).filter(t => now - t < 3600e3);
  list.push(now); hits.set(ip, list); return list.length > 5;
}

module.exports = async (req, res) => {
  res.setHeader('cache-control', 'no-store');
  if (!URL_ || !TOKEN) return res.status(503).json({ error: 'Reviews storage is not connected yet', code: 'no_store' });
  try {
    if (req.method === 'GET') {
      const raw = await redis(['LRANGE', KEY, '0', '999']) || [];
      const all = raw.map(s => { try { return JSON.parse(s); } catch (e) { return null; } }).filter(Boolean);
      const reviews = all.filter(f => f.publish && f.review && !f.flagged).map(f => ({ name: f.name || 'Anonymous', who: WHO_LABEL[f.who] || '', rating: f.rating, quote: f.review, date: f.date }));
      const avg = k => { const v = all.map(f => f[k]).filter(x => x != null); return v.length ? +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) : null; };
      const count = (k, val) => all.filter(f => f[k] === val).length;
      const summary = { responses: all.length, billClear: avg('billClear'), answerTrust: avg('answerTrust'), rating: avg('rating'),
        useAgain: { yes: count('useAgain', 'Yes'), maybe: count('useAgain', 'Maybe'), no: count('useAgain', 'No') },
        who: Object.fromEntries(WHO.map(w => [w, count('who', w)])) };
      // Anonymous "what was confusing" notes (no names), for the testing write-up; hidden if they contain contact info or blocked words
      const notes = all.filter(f => f.confusing && !BLOCK.test(f.confusing) && !CONTACT.test(f.confusing)).map(f => ({ asked: f.asked, note: f.confusing, date: f.date }));
      // One anonymous row per response (no names, no free text) so the testing write-up can show each tester's scores
      const rows = all.map(f => ({ who: f.who, billClear: f.billClear, answerTrust: f.answerTrust, useAgain: f.useAgain, rating: f.rating, date: f.date })).reverse();
      return res.status(200).json({ reviews, summary, notes, rows });
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'GET or POST only' });

    const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
    if (limited(ip)) return res.status(429).json({ error: 'Too many submissions. Try again later.', code: 'rate_limited' });
    let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
    b = b || {};
    if (b.website) return res.status(200).json({ ok: true, published: false }); // honeypot: bots fill hidden fields

    const f = {
      date: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'America/Chicago' }),
      name: clean(b.name, 30),
      who: WHO.includes(b.who) ? b.who : null,
      billClear: num(b.billClear, 1, 5), answerTrust: num(b.answerTrust, 1, 5), rating: num(b.rating, 1, 5),
      asked: clean(b.asked, 200), confusing: clean(b.confusing, 1200), other: clean(b.other, 800),
      useAgain: ['Yes', 'Maybe', 'No'].includes(b.useAgain) ? b.useAgain : null,
      review: clean(b.review, 400),
      permission: ['name', 'anonymous', 'no'].includes(b.permission) ? b.permission : 'no'
    };
    if (!f.who && f.billClear == null && f.answerTrust == null && !f.review && !f.confusing) return res.status(400).json({ error: 'Empty form', code: 'empty' });
    f.publish = f.permission !== 'no' && f.review.length >= 3;
    if (f.permission !== 'name') f.name = '';
    if (f.name && (BLOCK.test(f.name) || CONTACT.test(f.name))) f.name = '';
    f.flagged = f.publish && (BLOCK.test(f.review) || CONTACT.test(f.review));
    await redis(['LPUSH', KEY, JSON.stringify(f)]);
    return res.status(200).json({ ok: true, published: f.publish && !f.flagged, held: f.publish && f.flagged });
  } catch (e) {
    return res.status(502).json({ error: 'Could not save right now', code: 'store_error' });
  }
};
