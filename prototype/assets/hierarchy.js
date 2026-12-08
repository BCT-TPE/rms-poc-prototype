/* 02 · Merchandise hierarchy — skeleton (C-33). Read only.
   Shows where the auto values on 14 / 15 come from: season from the subclass last digit (ST-5)
   and PI # crossdock by department and class (PP-4). Hierarchy numbers are the BRD ones; names are sample. */
(function () {
  const { icon, shell } = window.RMS;
  shell({ active: 'hier', crumbs: ['Maintain', 'Merchandise hierarchy'] });
  document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
  const { HIER, SEASONS, DEPT_INSTRUCTIONS, piFor, REC } = window.RMS_DATA;
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const styles = REC.styles();
  const open = new Set(['d201', 'd201c600']);
  let sel = new URLSearchParams(location.search).get('node') || 'd201c600s282';

  const nodes = [];
  HIER.forEach(d => { nodes.push({ key: `d${d.id}`, lvl: 'Department', id: d.id, name: d.name, d });
    d.classes.forEach(c => { nodes.push({ key: `d${d.id}c${c.id}`, lvl: 'Class', id: c.id, name: c.name, d, c, parent: `d${d.id}` });
      c.subs.forEach(s => nodes.push({ key: `d${d.id}c${c.id}s${s.id}`, lvl: 'Subclass', id: s.id, name: s.name, d, c, s, parent: `d${d.id}c${c.id}` })); }); });
  const byKey = k => nodes.find(n => n.key === k);

  function tree() {
    const q = $('q').value.trim().toLowerCase();
    const hit = n => !q || String(n.id).startsWith(q) || n.name.toLowerCase().includes(q);
    const show = n => hit(n) || nodes.some(m => m.key.startsWith(n.key) && m.key !== n.key && hit(m));
    const row = (n, kids) => {
      const exp = q ? true : open.has(n.key);
      return `<li role="treeitem" ${kids ? `aria-expanded="${exp}"` : ''}><button type="button" class="rms-tree-row" data-key="${n.key}" ${kids ? `aria-expanded="${exp}"` : ''} aria-current="${n.key === sel}">
        ${kids ? icon('chevR') : '<span class="rms-tree-leaf"></span>'}<span>${esc(n.name)}</span><span class="rms-mono">${n.id}</span></button>${kids && exp ? `<ul role="group">${kids}</ul>` : ''}</li>`;
    };
    $('tree').innerHTML = HIER.filter(d => show(byKey(`d${d.id}`))).map(d => row(byKey(`d${d.id}`),
      d.classes.filter(c => show(byKey(`d${d.id}c${c.id}`))).map(c => row(byKey(`d${d.id}c${c.id}`),
        c.subs.filter(s => show(byKey(`d${d.id}c${c.id}s${s.id}`))).map(s => row(byKey(`d${d.id}c${c.id}s${s.id}`), '')).join(''))).join(''))).join('')
      || `<li class="rms-option-empty">Nothing matches “${esc($('q').value.trim())}”.</li>`;
  }

  function detail() {
    const n = byKey(sel) || nodes[0];
    const linked = styles.filter(s => n.lvl === 'Department' ? s.dept === n.d.id : n.lvl === 'Class' ? s.dept === n.d.id && s.cls === n.c.id : s.dept === n.d.id && s.cls === n.c.id && s.sub === n.s.id);
    const pi = n.lvl !== 'Department' ? piFor(n.d.id, n.c.id) : null;
    const season = n.lvl === 'Subclass' ? String(n.s.id).slice(-1) : null;
    const kv = [['Number', `<span class="rms-mono">${n.id}</span>`], ['Level', n.lvl],
      ['Parent', n.lvl === 'Department' ? '—' : n.lvl === 'Class' ? `${n.d.id} ${esc(n.d.name)}` : `${n.c.id} ${esc(n.c.name)}`]];
    if (season) kv.push(['Season', `${season} · ${SEASONS[season] || 'not a season digit'}`]);
    if (pi) kv.push(['Pre-pack PI #', `${pi} · ${pi === 1 ? 'crossdock' : 'not crossdock'}`]);
    kv.push(['Linked styles', linked.length]);
    $('detail').innerHTML = `
      <section class="rms-card" aria-labelledby="node-t">
        <div class="rms-card-head"><h2 class="rms-card-title" id="node-t">${esc(n.name)}</h2><span class="rms-card-meta">${n.lvl} ${n.id}</span></div>
        <div class="rms-card-body">
          <dl class="rms-kv">${kv.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
          ${season ? `<div class="rms-alert mh-rule">${icon('info')}<span>New styles in this subclass get season <strong>${season}</strong> automatically (ST-5). The last digit of the subclass number is the season.</span></div>` : ''}
          ${pi ? `<div class="rms-alert mh-rule">${icon('info')}<span>Pre-packs in Dept ${n.d.id} class ${n.c.id} get PI # <strong>${pi}</strong> on the PO (PP-4): PI # 1 for Dept 279, and for Dept 201 / 415 classes 600, 700, 800.</span></div>` : ''}
          ${n.lvl === 'Department' ? `<div class="rms-alert mh-rule">${icon('info')}<span>Default supplier instructions on POs for this department (PO-6, sample): ${esc(DEPT_INSTRUCTIONS[n.d.id] || '—')}</span></div>` : ''}
        </div>
      </section>
      <section class="rms-card" aria-labelledby="linked-t">
        <div class="rms-card-head"><h2 class="rms-card-title" id="linked-t">Linked styles</h2><span class="rms-card-meta">Sample catalogue · read only</span></div>
        ${linked.length ? `<div class="rms-card-body"><div class="mh-frame"><table class="rms-table">
          <thead><tr><th>Style</th><th>Description</th><th>Subclass</th><th>Supplier</th><th class="num">SKUs</th></tr></thead>
          <tbody>${linked.slice(0, 8).map(s => `<tr><td><span class="rms-mono">${s.style}</span></td><td>${esc(s.desc)}</td><td><span class="rms-mono">${s.sub}</span></td><td>${esc(s.supplierName)}</td><td class="num">${s.skus.length}</td></tr>`).join('')}</tbody></table></div>
          ${linked.length > 8 ? `<p class="rms-stat-note">Showing 8 of ${linked.length}. <a class="rms-link" href="08-Item-Search.html">Open Item search</a></p>` : ''}</div>`
          : '<div class="rms-empty"><strong>No styles yet</strong>Styles created in this subclass appear here.</div>'}
      </section>
      <div class="rms-alert rms-alert--warning mh-rule">${icon('alert')}<span>Maintenance (rename, add, deactivate) is not in this POC. Who can change the hierarchy and how it is approved is <strong>TBC</strong>.</span></div>`;
  }

  $('tree').addEventListener('click', e => {
    const b = e.target.closest('[data-key]'); if (!b) return;
    const k = b.dataset.key;
    if (b.hasAttribute('aria-expanded') && !$('q').value.trim()) { open.has(k) && sel === k ? open.delete(k) : open.add(k); }
    sel = k; tree(); detail();
    const nb = $('tree').querySelector(`[data-key="${k}"]`); if (nb) nb.focus();
  });
  $('q').addEventListener('input', tree);
  tree(); detail();
})();
