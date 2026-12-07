/* 08 · Item Search — skeleton (C-33). Read-only search of the sample catalogue plus styles created in 14.
   Fixes from 01-INVENTORY §3: fits 1440 without horizontal scroll, hierarchy numbers match the BRD data,
   numbers can be copied, each active style has "Add to PO" (PP-1 / BK-1). */
(function () {
  const { icon, shell, copy } = window.RMS;
  shell({ active: 'search', crumbs: ['Work', 'Item Search'] });
  document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
  const { REC, HIER, SUPPLIERS, COLOURS } = window.RMS_DATA;
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = n => '$' + Number(n || 0).toFixed(2);
  const PER = 10;
  let level = 'style', page = 1;
  const items = REC.styles();

  const opts = (id, list) => { $(id).innerHTML = '<option value="">All</option>' + list.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join(''); };
  function fillHier() {
    const d = HIER.find(x => String(x.id) === $('fDept').value), keepC = $('fCls').value, keepS = $('fSub').value;
    const classes = d ? d.classes : [...new Map(HIER.flatMap(x => x.classes).map(c => [c.id, c])).values()];
    opts('fCls', classes.map(c => [c.id, `${c.id} ${c.name}`])); if (classes.some(c => String(c.id) === keepC)) $('fCls').value = keepC;
    const c = classes.find(x => String(x.id) === $('fCls').value);
    const subs = c ? c.subs : d ? d.classes.flatMap(x => x.subs) : HIER.flatMap(x => x.classes.flatMap(y => y.subs));
    opts('fSub', subs.map(s => [s.id, `${s.id} ${s.name}`])); if (subs.some(s => String(s.id) === keepS)) $('fSub').value = keepS;
  }
  opts('fDept', HIER.map(d => [d.id, `${d.id} ${d.name}`]));
  opts('fSup', SUPPLIERS.map(s => [s.id, `${s.id} ${s.name}`]));
  opts('fStatus', ['Active', 'Draft', 'Inactive'].map(s => [s, s]));
  fillHier();

  const colour = code => (COLOURS.find(c => c.code === code) || { name: code }).name;
  function rows() {
    const q = $('q').value.trim().toLowerCase();
    const f = { dept: $('fDept').value, cls: $('fCls').value, sub: $('fSub').value, sup: $('fSup').value, status: $('fStatus').value };
    const st = items.filter(s => (!f.dept || String(s.dept) === f.dept) && (!f.cls || String(s.cls) === f.cls) && (!f.sub || String(s.sub) === f.sub)
      && (!f.sup || s.supplier === f.sup) && (!f.status || s.status === f.status));
    const out = level === 'style' ? st.map(s => ({ s, no: s.style, desc: s.desc, sub: `${s.skus.length} SKUs · ${s.colours.length} colours` }))
      : st.flatMap(s => s.skus.map(k => ({ s, no: k.sku, desc: s.desc, sub: `${s.style} · ${colour(k.colour)} · ${k.size}${k.inseam ? ' / ' + k.inseam : ''}` })));
    return !q ? out : out.filter(r => [r.no, r.desc, r.s.style, r.s.vpn || ''].some(v => String(v).toLowerCase().includes(q)));
  }
  const filtered = () => !!($('q').value.trim() || $('fDept').value || $('fCls').value || $('fSub').value || $('fSup').value || $('fStatus').value);
  const badge = s => `<span class="rms-badge ${s === 'Active' ? 'rms-badge--success' : s === 'Draft' ? 'rms-badge--info' : ''}">${s}</span>`;

  function render() {
    const all = rows(), pages = Math.max(1, Math.ceil(all.length / PER)); page = Math.min(page, pages);
    const unit = level === 'style' ? 'style' : 'SKU', n = all.length;
    $('result').innerHTML = filtered() ? `${n.toLocaleString('en-US')} ${unit}${n === 1 ? '' : 's'} match${n === 1 ? 'es' : ''}<button type="button" class="rms-link" data-clear>Clear</button>` : `${n.toLocaleString('en-US')} ${unit}s · sample catalogue, read only`;
    if (!n) { $('table').innerHTML = '<div class="rms-empty"><strong>No items match</strong>Try another number or clear the filters.</div>'; $('pager').hidden = true; return; }
    $('pager').hidden = false;
    const cur = all.slice((page - 1) * PER, page * PER);
    $('table').innerHTML = `<table class="rms-table">
      <thead><tr><th>${level === 'style' ? 'Style' : 'SKU'}</th><th>Description</th><th>Dept / Class / Subclass</th><th>Supplier</th><th class="num">Unit cost</th><th class="num">US retail</th><th>Status</th><th></th></tr></thead>
      <tbody>${cur.map(r => `<tr>
        <td><span class="rms-copy">${r.no}<button type="button" data-copy="${r.no}" aria-label="Copy ${r.no}">${icon('copy')}</button></span>${r.s.sample ? '' : ' <span class="rms-tag rms-tag--edited">new</span>'}</td>
        <td class="desc">${esc(r.desc)}<span class="rms-cell-sub">${esc(r.sub)}</span></td>
        <td><span class="rms-mono">${r.s.dept} / ${r.s.cls} / ${r.s.sub}</span><span class="rms-cell-sub">${esc(r.s.deptName)}</span></td>
        <td>${esc(r.s.supplierName)}</td>
        <td class="num">${money(r.s.cost)}</td><td class="num">${money(r.s.retail)}</td>
        <td>${badge(r.s.status)}</td>
        <td class="num">${r.s.status === 'Active' ? `<a class="rms-btn rms-btn--sm" href="15-Purchase-Order.html?style=${encodeURIComponent(r.s.style)}">Add to PO</a>` : ''}</td></tr>`).join('')}</tbody></table>`;
    $('pager').innerHTML = `<span>${(page - 1) * PER + 1}–${Math.min(page * PER, n)} of ${n}</span><div class="rms-pager-nav">
      <button type="button" class="rms-btn rms-btn--sm" data-page="-1"${page === 1 ? ' aria-disabled="true"' : ''}>${icon('chevL')}Previous</button>
      <span>Page ${page} of ${pages}</span>
      <button type="button" class="rms-btn rms-btn--sm" data-page="1"${page === pages ? ' aria-disabled="true"' : ''}>Next${icon('chevR')}</button></div>`;
  }
  let t;
  $('q').addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { page = 1; render(); }, 200); });
  ['fDept', 'fCls', 'fSub', 'fSup', 'fStatus'].forEach(id => $(id).addEventListener('change', () => { if (id === 'fDept' || id === 'fCls') fillHier(); page = 1; render(); }));
  document.querySelectorAll('[data-level]').forEach(b => b.addEventListener('click', () => {
    level = b.dataset.level; document.querySelectorAll('[data-level]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); page = 1; render();
  }));
  const clearAll = () => { $('q').value = ''; ['fDept', 'fCls', 'fSub', 'fSup', 'fStatus'].forEach(id => { $(id).value = ''; }); fillHier(); page = 1; render(); };
  $('clear').addEventListener('click', clearAll);
  document.querySelector('.rms-card').addEventListener('click', e => {
    const c = e.target.closest('[data-copy]'); if (c) { copy(c.dataset.copy, c.dataset.copy); return; }
    if (e.target.closest('[data-clear]')) { clearAll(); return; }
    const p = e.target.closest('[data-page]'); if (p && p.getAttribute('aria-disabled') !== 'true') { page += +p.dataset.page; render(); }
  });
  render();
})();
