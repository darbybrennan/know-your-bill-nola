// Vercel serverless function: POST /api/chat
// Sends the owner's question to an AI model with the site's fixed rules and knowledge base.
//
// Reliability (Final, Dec 2026): the free Gemini tier often takes 20-45 s or times out.
//  - Two Gemini models are asked AT THE SAME TIME and the first good answer wins.
//  - If both fail, the next models are tried while time remains.
//  - The whole request stops at ~40 s and returns an error code, so the page can show its
//    built-in written answer instead of spinning. (The page also has its own 45 s limit.)
// Routes, in order: 1) Google Gemini free tier (GEMINI_API_KEY)  2) Vercel AI Gateway (needs a
// card on file, so it usually 403s)  3) Anthropic API (ANTHROPIC_API_KEY, needs credits).
const { RULES } = require('./_prompt.js');

const GEMINI_MODELS = (process.env.GEMINI_MODELS || 'gemini-flash-lite-latest,gemini-flash-latest,gemini-3.5-flash,gemini-3.5-flash-lite').split(',').map(s => s.trim()).filter(Boolean);
const GATEWAY_MODELS = (process.env.GATEWAY_MODELS || 'anthropic/claude-haiku-4.5').split(',').map(s => s.trim()).filter(Boolean);
const ANTHROPIC_MODEL = process.env.CLAUDE_MODEL || 'claude-sonnet-5-5';
const PER_IP_PER_HOUR = Number(process.env.PER_IP_PER_HOUR || 30);
const BUDGET_MS = 40000;
const hits = new Map(); // simple per-instance rate limit

function limited(ip) {
  const now = Date.now(), hour = 3600e3;
  const list = (hits.get(ip) || []).filter(t => now - t < hour);
  list.push(now); hits.set(ip, list);
  return list.length > PER_IP_PER_HOUR;
}

function parseJson(text) {
  text = String(text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
  try { const j = JSON.parse(text); if (j && typeof j.answer === 'string') return j; } catch (e) {}
  const a = text.indexOf('{'), b = text.lastIndexOf('}');
  if (a >= 0 && b > a) { try { const j = JSON.parse(text.slice(a, b + 1)); if (j && typeof j.answer === 'string') return j; } catch (e) {} }
  // Cut-off or malformed JSON: pull out the fields we can read
  const field = k => { const m = text.match(new RegExp('"' + k + '"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)')); if (!m) return ''; try { return JSON.parse('"' + m[1] + '"'); } catch (e) { return m[1]; } };
  const answer = field('answer');
  if (answer) {
    const tags = [...new Set((answer.match(/\b[SPCM]\d+\b/g) || []))];
    return { answer, sources: tags, handoff: field('handoff'), confident: false, repaired: true };
  }
  return { answer: text, sources: [], handoff: '', confident: false };
}

async function timed(url, opts, ms) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), Math.max(1000, ms));
  try {
    const r = await fetch(url, { ...opts, signal: ctrl.signal });
    let data = {}; try { data = await r.json(); } catch (e) {}
    return { ok: r.ok, status: r.status, data };
  } catch (e) { return { ok: false, status: 0, data: {}, timeout: true }; }
  finally { clearTimeout(timer); }
}

// One Gemini call. Resolves {ok:true,text,model} or rejects with a short error string.
async function geminiOnce(key, model, system, contents, ms, low) {
  const cfg = { maxOutputTokens: 2048, temperature: 0.3, responseMimeType: 'application/json' };
  if (low) cfg.thinkingConfig = { thinkingLevel: 'low' };
  const r = await timed('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents, generationConfig: cfg })
  }, ms);
  // Older models reject thinkingLevel: retry once without it
  if (r.status === 400 && low && /think/i.test(JSON.stringify(r.data))) return geminiOnce(key, model, system, contents, ms - 500, false);
  const text = ((r.data.candidates || [])[0]?.content?.parts || []).map(p => p.text || '').join('');
  if (r.ok && text) return { ok: true, text, model };
  throw (model + ' ' + (r.timeout ? 'timeout' : r.status + ' ' + String((r.data.error && r.data.error.message) || 'empty answer').slice(0, 80)));
}

async function callGemini(key, system, messages, deadline) {
  const contents = messages.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }));
  const errs = [];
  const left = () => deadline - Date.now();
  // Race the first two models in parallel; the first good answer wins.
  const first = GEMINI_MODELS.slice(0, 2), rest = GEMINI_MODELS.slice(2);
  try {
    return await Promise.any(first.map(m => geminiOnce(key, m, system, contents, Math.min(30000, left()), true).catch(e => { errs.push(String(e)); throw e; })));
  } catch (e) { /* both failed */ }
  for (const m of rest) {
    if (left() < 5000) { errs.push(m + ' skipped (out of time)'); break; }
    try { return await geminiOnce(key, m, system, contents, Math.min(20000, left() - 1000), true); }
    catch (e) { errs.push(String(e)); if (/ 40[13] /.test(String(e))) break; }
  }
  return { ok: false, errs };
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only', code: 'method' });

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return res.status(429).json({ error: 'Too many questions', code: 'rate_limited' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const raw = Array.isArray(body && body.messages) ? body.messages.slice(-6) : [];
  const messages = raw
    .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .map(m => ({ role: m.role, content: m.content.slice(0, 1500) }));
  while (messages.length && messages[0].role !== 'user') messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== 'user')
    return res.status(400).json({ error: 'Bad request', code: 'invalid_request' });

  const property = typeof body.property === 'string' ? body.property.slice(0, 3500) : '';
  const system = RULES + (property ? '\n\nPROPERTY RECORD (the owner looked this up):\n' + property : '');
  const base = { max_tokens: 900, system, messages };
  const errors = [];
  const started = Date.now(), deadline = started + BUDGET_MS;
  const ms = () => Date.now() - started;

  try {
    // Route 1: Gemini free tier
    const gkey = process.env.GEMINI_API_KEY;
    if (gkey) {
      const g = await callGemini(gkey, system, messages, deadline);
      if (g.ok) return res.status(200).json({ ...parseJson(g.text), via: 'gemini:' + g.model, ms: ms() });
      errors.push('gemini: ' + g.errs.join(' | '));
    }
    // Route 2: Vercel AI Gateway (only works if a card is on file)
    const token = req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN || process.env.AI_GATEWAY_API_KEY;
    if (token && deadline - Date.now() > 6000) {
      for (const model of GATEWAY_MODELS) {
        const r = await timed('https://ai-gateway.vercel.sh/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'anthropic-version': '2023-06-01', authorization: 'Bearer ' + token }, body: JSON.stringify({ model, ...base }) }, deadline - Date.now() - 1000);
        if (r.ok) {
          const text = (r.data.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
          return res.status(200).json({ ...parseJson(text), via: 'gateway:' + model, ms: ms() });
        }
        errors.push('gateway ' + model + ' ' + (r.timeout ? 'timeout' : r.status));
        break;
      }
    }
    // Route 3: Anthropic API directly
    const key = process.env.ANTHROPIC_API_KEY;
    if (key && deadline - Date.now() > 6000) {
      const r = await timed('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'anthropic-version': '2023-06-01', 'x-api-key': key }, body: JSON.stringify({ model: ANTHROPIC_MODEL, ...base }) }, deadline - Date.now() - 1000);
      if (r.ok) {
        const text = (r.data.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
        return res.status(200).json({ ...parseJson(text), via: 'anthropic', ms: ms() });
      }
      errors.push('anthropic ' + (r.timeout ? 'timeout' : r.status));
    }
    if (!gkey && !token && !key) return res.status(503).json({ error: 'Chat is not configured', code: 'no_key' });
    console.error('chat failed:', errors.join(' | '));
    const timedOut = errors.some(e => /timeout|out of time/.test(e));
    return res.status(timedOut ? 504 : 502).json({ error: 'Could not get an answer', code: timedOut ? 'timeout' : 'upstream_error', ms: ms(), detail: errors.map(e => e.slice(0, 600)) });
  } catch (e) {
    return res.status(502).json({ error: 'Could not reach the AI service', code: 'upstream_error' });
  }
};
