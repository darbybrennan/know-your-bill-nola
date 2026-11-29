/* Shared header, viewing options (text size + light/dark), footer, and the disclosure box
   for the "Behind the data" pages. Theme/size are first applied by the tiny inline script in
   each page's <head> so the page never flashes the wrong theme. */
(function(){
  const page = document.body.dataset.page || '';
  const isData = !['home','feedback','reviews'].includes(page);
  const tiles = (txt, cls) => '<span class="tiles'+(cls?' '+cls:'')+'" aria-hidden="true">' +
    [...txt].map(c => c===' ' ? '<span class="gap"></span>' : '<span>'+c+'</span>').join('') + '</span>';
  const store = { get:k=>{try{return localStorage.getItem(k)}catch(e){return null}}, set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}} };

  const head = document.getElementById('site-top');
  if (head) head.outerHTML = `
  <a class="skip" href="#main">Skip to content</a>
  <div class="util"><div class="wrap">
    <span class="note-s">Student project<span class="long">&nbsp;· Not an official City of New Orleans website · Not legal or tax advice</span></span>
    <div class="vo">
      <button type="button" class="vobtn" id="vobtn" aria-expanded="false" aria-controls="vopanel"><span aria-hidden="true">Aa</span> Viewing options</button>
      <div class="vopanel" id="vopanel" hidden role="dialog" aria-label="Viewing options">
        <h4>Text size</h4>
        <div class="seg" data-k="size"><button type="button" data-v="m">A</button><button type="button" data-v="l" style="font-size:1.05rem">A+</button><button type="button" data-v="xl" style="font-size:1.2rem">A++</button></div>
        <h4>Appearance</h4>
        <div class="seg" data-k="theme"><button type="button" data-v="light">Light</button><button type="button" data-v="dark">Dark</button><button type="button" data-v="auto">Auto</button></div>
        <p>Saved on this device only. "Auto" follows your phone or computer setting.</p>
      </div>
    </div>
  </div></div>
  <header class="site-head"><div class="wrap">
    <a class="brand" href="index.html" aria-label="Know Your Bill NOLA, home">${tiles('KNOW YOUR BILL')}${tiles('NOLA','rev')}</a>
    <button type="button" class="menubtn" id="menubtn" aria-expanded="false" aria-controls="mainnav">Menu</button>
    <nav class="nav" id="mainnav" aria-label="Main">
      <a href="index.html" ${page==='home'?'aria-current="page"':''}>Check my bill</a>
      <a href="index.html#ask">Ask a question</a>
      <a href="index.html#people">Get help</a>
      <a href="data.html" ${isData?'aria-current="page"':''}>Behind the data</a>
      <a href="reviews.html" ${page==='reviews'||page==='feedback'?'aria-current="page"':''}>Reviews</a>
    </nav>
  </div></header>`;

  const sub = document.getElementById('subnav');
  if (sub) {
    const items = [['data','data.html','Explore the data'],['dictionary','dictionary.html','Data dictionary'],['matching','matching.html','Address matching'],['outside','outside-data.html','Outside data'],['testing','testing.html','Testing'],['sources','sources.html','Sources & method']];
    sub.innerHTML = items.map(([k,h,t]) => `<a href="${h}" ${k===page?'aria-current="page"':''}>${t}</a>`).join('');
  }

  // Disclosure box at the bottom of every "Behind the data" page (kept out of the page header on purpose)
  const main = document.querySelector('main');
  if (isData && main) {
    const box = document.createElement('div'); box.className = 'wrap';
    box.innerHTML = `<aside class="disclosure" aria-label="Disclosure"><div class="ic" aria-hidden="true">i</div><div>
      <h4>About this project</h4>
      <p>Know Your Bill NOLA is a student project built for SRED 4935, AI &amp; Real Estate, at Tulane University (Fall 2026). It is not affiliated with the City of New Orleans, the Orleans Parish Assessor, the Board of Review, or the Louisiana Tax Commission, and it is not legal or tax advice.</p>
      <p>Figures come from public records (the 2026 and 2027 Orleans Parish tax rolls, City tax bills, and U.S. Census data) and can contain errors. Bill estimates leave out neighborhood fees, special-district millage, and Act 718 phase-ins. The question assistant uses a free AI service that can be slow or unavailable; when it is, the site falls back to written answers. Owner names are never shown. Confirm anything important with the <a href="https://www.nolaassessor.com" target="_blank" rel="noopener">Orleans Parish Assessor</a>.</p>
    </div></aside>`;
    main.appendChild(box);
  }

  const foot = document.getElementById('site-foot');
  if (foot) foot.outerHTML = `
  <footer class="foot"><div class="wrap">
    <div><div style="margin-bottom:12px">${tiles('KNOW YOUR BILL')}${tiles('NOLA','rev')}</div><p>Plain-English help with New Orleans property tax bills: your value, your discounts, your estimated bill, and who to call.</p></div>
    <div><h4>Use the tool</h4><p><a href="index.html">Check my bill</a></p><p><a href="index.html#ask">Ask a question</a></p><p><a href="index.html#people">Get help from a person</a></p><p><a href="reviews.html">Reviews</a></p><p><a href="feedback.html">Leave a review</a></p></div>
    <div><h4>Behind the data</h4><p><a href="data.html">Explore the data</a></p><p><a href="dictionary.html">Data dictionary</a></p><p><a href="matching.html">Address matching</a></p><p><a href="outside-data.html">Outside data</a></p><p><a href="testing.html">Testing</a></p><p><a href="sources.html">Sources &amp; method</a></p></div>
    <div><h4>Official offices</h4><p><a href="https://www.nolaassessor.com" target="_blank" rel="noopener">Orleans Parish Assessor</a><br>(504) 754-8811</p><p><a href="https://council.nola.gov/resources/property-tax-assessments-and-appeals/" target="_blank" rel="noopener">Board of Review</a><br>(504) 658-1080</p><p><a href="https://nola.gov/property-tax/" target="_blank" rel="noopener">Bureau of Treasury</a><br>(504) 658-1712</p></div>
    <div class="legal">A student project by Darby Brennan · SRED 4935 AI &amp; Real Estate · Tulane University · Fall 2026. Not affiliated with the City of New Orleans or the Orleans Parish Assessor. Not legal or tax advice. Values from the Orleans Parish 2026 and 2027 real estate rolls (Louisiana Tax Commission). Owner names are never shown.</div>
  </div></footer>`;

  // ----- viewing options -----
  const root = document.documentElement;
  const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function applyTheme(pref){ const dark = pref==='dark' || (pref==='auto' && mq && mq.matches); root.dataset.theme = dark?'dark':'light'; themeCharts(); }
  function applySize(s){ if(s==='m') delete root.dataset.size; else root.dataset.size=s; }
  const prefs = { theme: store.get('kyb-theme')||'light', size: store.get('kyb-size')||(store.get('kyb-big')==='1'?'l':'m') };
  applyTheme(prefs.theme); applySize(prefs.size);
  if (mq && mq.addEventListener) mq.addEventListener('change', ()=>{ if(prefs.theme==='auto') applyTheme('auto'); });
  function sync(){ document.querySelectorAll('.vopanel .seg').forEach(seg=>{ const k=seg.dataset.k; seg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed', String(b.dataset.v===prefs[k]))); }); }
  document.querySelectorAll('.vopanel .seg button').forEach(b=>b.addEventListener('click',()=>{
    const k=b.parentElement.dataset.k; prefs[k]=b.dataset.v; store.set('kyb-'+k,b.dataset.v);
    if(k==='theme') applyTheme(b.dataset.v); else applySize(b.dataset.v); sync();
  }));
  sync();
  const vobtn=document.getElementById('vobtn'), vop=document.getElementById('vopanel');
  if (vobtn) {
    vobtn.addEventListener('click',e=>{ e.stopPropagation(); const open=vop.hidden; vop.hidden=!open; vobtn.setAttribute('aria-expanded',String(open)); });
    document.addEventListener('click',e=>{ if(!vop.hidden && !vop.contains(e.target)){ vop.hidden=true; vobtn.setAttribute('aria-expanded','false'); } });
    document.addEventListener('keydown',e=>{ if(e.key==='Escape' && !vop.hidden){ vop.hidden=true; vobtn.setAttribute('aria-expanded','false'); vobtn.focus(); } });
  }
  const mb=document.getElementById('menubtn'), nav=document.getElementById('mainnav');
  if (mb) { mb.addEventListener('click',()=>{ const o=!nav.classList.contains('open'); nav.classList.toggle('open',o); mb.setAttribute('aria-expanded',String(o)); });
    nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');mb.setAttribute('aria-expanded','false');})); }

  // ----- charts follow the theme -----
  function themeCharts(){
    if (!window.Chart) return;
    const dark = root.dataset.theme==='dark';
    const txt = dark?'#B4BED0':'#465166', grid = dark?'#26324A':'#E2DFD6';
    Chart.defaults.color = txt; Chart.defaults.borderColor = grid;
    if (Chart.defaults.scale && Chart.defaults.scale.grid) Chart.defaults.scale.grid.color = grid;
    Object.values(Chart.instances||{}).forEach(c=>{
      Object.values(c.options.scales||{}).forEach(s=>{ if(s.ticks) s.ticks.color=txt; if(s.grid) s.grid.color=grid; if(s.border) s.border.color=grid; if(s.title) s.title.color=txt; });
      if (c.options.plugins && c.options.plugins.legend && c.options.plugins.legend.labels) c.options.plugins.legend.labels.color = txt;
      c.update('none');
    });
  }

  window.KYB = {
    money: n => '$' + Math.round(n).toLocaleString('en-US'),
    cents: n => '$' + Number(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),
    esc: s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
    // Roll addresses are ALL CAPS with roll suffix codes; show them the way people write them.
    nice: a => String(a||'').toLowerCase().replace(/\b([a-z])/g, m => m.toUpperCase())
      .replace(/\b(\d+)(St|Nd|Rd|Th)\b/g, (m,d,s) => d + s.toLowerCase())
      .replace(/ Av\b/g,' Ave').replace(/ Bl\b/g,' Blvd').replace(/ Hw\b/g,' Hwy').replace(/ Pw\b/g,' Pkwy').replace(/ Wy\b/g,' Way').replace(/ Tr\b/g,' Ter')
      .replace(/\bMac Arthur\b/g,'MacArthur').replace(/\bMc([a-z])/g,(m,c)=>'Mc'+c.toUpperCase()),
    themeCharts
  };
  // Chart.js defaults shared by data pages
  if (window.Chart){
    Chart.defaults.font.family = "'Public Sans', system-ui, sans-serif";
    Chart.defaults.font.size = 13;
    Chart.defaults.plugins.legend.labels.boxWidth = 14;
    Chart.defaults.plugins.tooltip.backgroundColor = '#14203A';
    Chart.defaults.plugins.tooltip.padding = 10;
    Chart.defaults.maintainAspectRatio = false;
    themeCharts();
  }
})();
