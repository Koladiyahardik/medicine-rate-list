// Shared helpers for index.html and admin.html
window.MR = (() => {
  const $ = s => document.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const okSrc = u => typeof u === 'string' && (/^img\/[\w.-]+$/.test(u) || u.startsWith('https://')) ? u : '';
  const inr = n => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  const num = v => v === '' || v == null || isNaN(+v) ? null : +v;
  const ini = n => esc(String(n || '?').trim().slice(0, 2).toUpperCase());
  const pic = p => { const s = okSrc(p.img); return s ? `<img src="${esc(s)}" alt="${esc(p.name)}" loading="lazy">` : `<span class="none">${ini(p.name)}</span>`; };
  const price = p => p.rate != null
    ? `<span class="rate">${inr(p.rate)}</span>${p.mrp != null ? `<span class="mrp">MRP <s>${inr(p.mrp)}</s></span>` : ''}`
    : (p.mrp != null ? `<span class="mrp">MRP ${inr(p.mrp)}</span><span class="ask">Rate on request</span>` : `<span class="ask">Rate on request</span>`);
  const clean = p => ({ ...p, mrp: num(p.mrp), rate: num(p.rate), sort: num(p.sort), show: !(p.show === false || String(p.show).toUpperCase() === 'FALSE') });

  async function load(all) {
    const api = window.API_URL;
    if (!api) {
      const r = await fetch('products.json', { cache: 'no-store' });
      return { products: (await r.json()).map(clean), settings: {}, local: true };
    }
    const r = await fetch(api + (all ? '?all=1' : '') + (all ? '&' : '?') + 't=' + Date.now());
    const j = await r.json();
    if (!j.ok) throw new Error(j.error || 'Load failed');
    return { products: j.products.map(clean), settings: j.settings || {} };
  }
  async function post(body) {
    if (!window.API_URL) throw new Error('config.js mein API_URL set nahi hai');
    const r = await fetch(window.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
    const j = await r.json();
    if (!j.ok) throw new Error(j.error || 'Failed');
    return j;
  }
  function head(S) {
    const t = S.title || 'Medicine & IV Fluid Rate List', by = S.by ?? 'Bhautik Koladiya', ph = S.phone ?? '99243 66393';
    $('#shopName').textContent = t;
    $('#shopSub').innerHTML = esc(by) + (ph ? ` · <b>${esc(ph)}</b>` : '');
    document.title = t;
  }
  return { $, esc, okSrc, inr, num, pic, price, load, post, head };
})();
