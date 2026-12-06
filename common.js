// Shared helpers for index.html and admin.html
window.MR = (() => {
  const $ = s => document.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const okSrc = u => typeof u === 'string' && (/^img\/[\w.-]+$/.test(u) || u.startsWith('https://')) ? u : '';
  const inr = n => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  const num = v => v === '' || v == null || isNaN(+v) ? null : +v;
  const ini = n => esc(String(n || '?').trim().slice(0, 2).toUpperCase());
  const ICO = {
    iv: '<path d="M15 5h18a3 3 0 0 1 3 3v22a9 9 0 0 1-9 9h-6a9 9 0 0 1-9-9V8a3 3 0 0 1 3-3z"/><path d="M24 39v6M18 14h12M18 20h8"/>',
    inj: '<path d="M18 4h12M21 4v6M27 4v6"/><rect x="15" y="10" width="18" height="32" rx="4"/><path d="M15 22h18M20 29h8"/>',
    inf: '<path d="M20 4h8v6l4 4v26a4 4 0 0 1-4 4h-8a4 4 0 0 1-4-4V14l4-4z"/><path d="M16 24h16"/>',
    eye: '<path d="M24 6c6 9 12 15 12 23a12 12 0 0 1-24 0c0-8 6-14 12-23z"/><path d="M19 30a5 5 0 0 0 5 5"/>',
    gen: '<rect x="8" y="17" width="32" height="14" rx="7"/><path d="M24 17v14"/>'
  };
  const kind = c => /iv fluid/i.test(c) ? ['iv', '#0a6b78', '#e2f3f5'] : /infusion/i.test(c) ? ['inf', '#b45309', '#fdf0e1'] : /eye|ear|drop/i.test(c) ? ['eye', '#1d4ed8', '#e8eefc'] : /inject/i.test(c) ? ['inj', '#c2122a', '#fdecee'] : ['gen', '#0f1d33', '#eef1f6'];
  const pic = p => { const s = okSrc(p.img); if (s) return `<img src="${esc(s)}" alt="${esc(p.name)}" loading="lazy">`; const [k, c, b] = kind(p.cat || ''); return `<div class="tile" style="--tc:${c};--tb:${b}"><svg viewBox="0 0 48 48" aria-hidden="true">${ICO[k]}</svg><span>${esc(p.name)}</span></div>`; };
  const off = p => p.rate != null && p.mrp > p.rate ? Math.round((1 - p.rate / p.mrp) * 100) : 0;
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
    const cta = document.querySelector('#cta'), d = String(ph).replace(/\D/g, ''), w = d.length === 10 ? '91' + d : d;
    if (cta) { cta.classList.toggle('hide', !w); if (w) cta.href = 'https://wa.me/' + w + '?text=' + encodeURIComponent('Hello, I want to place an order / get rates.'); }
  }
  return { $, esc, okSrc, inr, num, pic, price, off, load, post, head };
})();
