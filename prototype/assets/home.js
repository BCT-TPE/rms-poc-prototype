/* 01 · Home — entry to the demo flow (C-33). Reads local records only; numbers are sample. */
(function () {
  const { icon, shell } = window.RMS;
  shell({ active: 'home', crumbs: ['Home'] });
  document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
  const { REC, SUPPLIERS } = window.RMS_DATA;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const int = n => Number(n || 0).toLocaleString('en-US');
  const when = iso => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  const h = new Date().getHours();
  $('hello').textContent = `${h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'}, Jen`;

  function render() {
    const pos = REC.pos(), pending = pos.filter(p => p.status === 'Pending approval').length;
    const mine = REC.read(REC.KEYS.styles, []), ai = REC.ai(), aiOk = ai.filter(a => a.decision === 'Accepted' || a.decision === 'Edited').length;
    const stat = (label, value, note, href, link) => `<div class="rms-stat"><span class="rms-stat-label">${label}</span><span class="rms-stat-value">${value}</span><span class="rms-stat-note">${note}</span>${href ? `<a class="rms-link" href="${href}">${link}${icon('arrowRight')}</a>` : ''}</div>`;
    $('stats').innerHTML =
      stat('Pending approval', pending, 'POs over the approval limit', '16-Approvals.html', 'Open approvals') +
      stat('Styles created', mine.length, 'In this browser', '08-Item-Search.html', 'Find a style') +
      stat('POs submitted', pos.filter(p => !p.sample).length, 'In this browser', '16-Approvals.html', 'See all POs') +
      stat('AI suggestions used', `${aiOk} of ${ai.length}`, 'Accepted or edited · sample', '13-AI-Audit.html', 'Open AI audit');

    const sd = REC.read(REC.KEYS.styleDraft, null), pd = REC.read(REC.KEYS.poDraft, null);
    const rows = [];
    if (sd) rows.push(`<div class="hm-draft"><span class="rms-start-icon">${icon('plus')}</span><div><strong>${esc((sd.values && sd.values.longDesc) || 'Untitled style')}</strong><span>Style draft · saved in this browser</span></div><a class="rms-btn" href="14-Create-Style.html">Continue</a></div>`);
    if (pd) { const sup = SUPPLIERS.find(s => s.id === pd.supplierId);
      rows.push(`<div class="hm-draft"><span class="rms-start-icon">${icon('file')}</span><div><strong>${esc(pd.poNo || 'PO draft')}${sup ? ' · ' + esc(sup.name) : ''}</strong><span>PO draft · ${(n => `${n} ${n === 1 ? 'line' : 'lines'}`)((pd.pp || []).length + (pd.bulk || []).length)}</span></div><a class="rms-btn" href="15-Purchase-Order.html">Continue</a></div>`); }
    $('drafts').innerHTML = rows.join('') || '<div class="rms-empty"><strong>No drafts</strong>Start a new style or purchase order above.</div>';

    const items = [
      ...mine.map(s => ({ at: s.created || '', title: `Style ${s.style} created`, meta: `${s.desc} · Dept ${s.dept}`, badge: '<span class="rms-badge rms-badge--success">Approved</span>' })),
      ...pos.map(p => ({ at: p.created, title: `${p.po} ${p.status === 'Pending approval' ? 'sent for approval' : p.status === 'Rejected' ? 'rejected' : 'approved'}`, meta: `${p.supplierName} · ${int(p.units)} units${p.sample ? ' · sample' : ''}`,
        badge: `<span class="rms-badge ${p.status === 'Approved' ? 'rms-badge--success' : p.status === 'Rejected' ? 'rms-badge--danger' : 'rms-badge--warning'}">${p.status}</span>` }))
    ].sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 5);
    $('recent').innerHTML = items.map(i => `<li><div class="rms-feed-main"><div class="rms-feed-title">${esc(i.title)}</div><div class="rms-feed-meta">${esc(i.meta)}${i.at ? ' · ' + when(i.at) : ''}</div></div>${i.badge}</li>`).join('');
  }
  render();
  addEventListener('pageshow', e => { if (e.persisted) { render(); window.RMS.refreshNav(); } });
})();
