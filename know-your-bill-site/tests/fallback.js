// Reliability tests: simulate the AI service failing or hanging, on the live page.
const { chromium } = require('playwright');
const URL = 'https://know-your-bill-nola-know-your-bill.vercel.app/';
const cases = [
  { name: 'AI down (502), general question', mode: 'down', addr: null, q: 'What documents do I need to apply for homestead?' },
  { name: 'AI down (502), property question', mode: 'down', addr: '1032 Hillary St', q: 'Is my bill right?' },
  { name: 'AI down (502), question with no written answer', mode: 'down', addr: null, q: 'What is the weather tomorrow?' },
  { name: 'AI hangs (never answers), general question', mode: 'hang', addr: null, q: 'When is my tax bill due?' },
];
(async () => {
  const b = await chromium.launch(); const out = [];
  for (const c of cases) {
    const p = await b.newPage({ viewport: { width: 1280, height: 1000 } });
    await p.route('**/api/chat', route => c.mode === 'down'
      ? route.fulfill({ status: 502, contentType: 'application/json', body: '{"error":"Could not get an answer","code":"upstream_error"}' })
      : new Promise(() => {})); // never responds
    await p.goto(URL, { waitUntil: 'networkidle' });
    if (c.addr) { await p.fill('#addr', c.addr); await p.press('#addr', 'Enter'); await p.waitForTimeout(3500); }
    const t0 = Date.now();
    await p.fill('#ask-in', c.q); await p.click('#send');
    const statusAt10 = await p.waitForTimeout(10500).then(() => p.$eval('#chat', e => [...e.querySelectorAll('.msg.bot')].pop().innerText.slice(0, 80))).catch(() => '');
    await p.waitForFunction(() => { const m = [...document.querySelectorAll('#chat .msg.bot')].pop(); return m && !m.querySelector('.thinking'); }, null, { timeout: 60000 }).catch(() => {});
    const secs = ((Date.now() - t0) / 1000).toFixed(1);
    const last = await p.$eval('#chat', e => [...e.querySelectorAll('.msg.bot')].pop().innerText);
    out.push({ ...c, secs: +secs, answer: last });
    console.log(`=== ${c.name} → ${secs}s (at 10s: "${statusAt10}")\n${last.slice(0, 600)}\n`);
    if (c.mode === 'hang') { const el = await p.$('.chatpanel'); await el.screenshot({ path: __dirname + '/shots/fallback_hang.png' }); }
    await p.close();
  }
  require('fs').writeFileSync(__dirname + '/results_fallback.json', JSON.stringify(out, null, 1));
  await b.close();
})();
