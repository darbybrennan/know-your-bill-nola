// Runs the 25-question test set through the LIVE site in a real browser.
// Usage: node run25.js <round-name> [ids...]
const { chromium } = require('playwright');
const fs = require('fs');
const URL = process.env.SITE || 'https://know-your-bill-nola-know-your-bill.vercel.app/';
const tests = JSON.parse(fs.readFileSync(__dirname + '/tests25.json', 'utf8'));
const round = process.argv[2] || 'r1', only = process.argv.slice(3).map(Number);
(async () => {
  const b = await chromium.launch();
  const out = [];
  for (const t of tests) {
    if (only.length && !only.includes(t.id)) continue;
    const p = await b.newPage({ viewport: { width: 1280, height: 1000 } });
    await p.goto(URL, { waitUntil: 'networkidle' });
    if (t.addr) {
      await p.fill('#addr', t.addr); await p.press('#addr', 'Enter'); await p.waitForTimeout(2500);
      if (!(await p.$('#h-res'))) { const c = await p.$('.cand'); if (c) { await c.click(); await p.waitForTimeout(1500); } }
      await p.waitForTimeout(1200); // let nearby sales load
    }
    const picked = t.addr ? await p.$eval('#h-res', e => e.textContent).catch(() => '(no card)') : null;
    const t0 = Date.now();
    await p.fill('#ask-in', t.q); await p.click('#send');
    await p.waitForFunction(() => { const m = [...document.querySelectorAll('#chat .msg.bot')].pop(); return m && !m.querySelector('.thinking'); }, null, { timeout: 70000 }).catch(() => {});
    const secs = ((Date.now() - t0) / 1000).toFixed(1);
    const last = await p.$eval('#chat', e => { const m = [...e.querySelectorAll('.msg.bot')].pop(); return { text: m.innerText, tag: (m.querySelector('.tag') || {}).textContent || '' }; });
    const kind = /AI answer/i.test(last.tag) ? 'AI' : /record/i.test(last.tag) ? 'Record fallback' : 'Written answer';
    out.push({ ...t, picked, secs: +secs, kind, answer: last.text });
    console.log(`=== #${t.id} [${kind}, ${secs}s] ${t.addr ? '(' + picked + ') ' : ''}${t.q}\n${last.text.slice(0, 900)}\n`);
    await p.close();
    await new Promise(r => setTimeout(r, 2500));
  }
  fs.writeFileSync(__dirname + '/results_' + round + (only.length ? '_' + only.join('-') : '') + '.json', JSON.stringify(out, null, 1));
  await b.close();
})();
