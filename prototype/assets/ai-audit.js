/* 13 · AI audit — skeleton (C-33). Log of AI suggestions and the person's decision.
   Entries come from 14 (#360 Suggest with AI) plus three sample entries. Fixes from 01-INVENTORY §3:
   the numbers add up, rows are in date order, and each row opens Checked / Result / Why / Decision. */
(function () {
  const { icon, shell } = window.RMS;
  shell({ active: 'audit', crumbs: ['Work', 'AI audit'] });
  document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
  const { REC } = window.RMS_DATA;
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const when = iso => new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  const badge = d => `<span class="rms-badge ${d === 'Accepted' ? 'rms-badge--success' : d === 'Edited' ? 'rms-badge--info' : ''}">${d}</span>`;
  const PER = 10; let page = 1;
  const log = () => REC.ai().slice().sort((a, b) => b.at.localeCompare(a.at));

  function render() {
    const all = log(), n = d => all.filter(a => a.decision === d).length;
    const pct = all.length ? Math.round((n('Accepted') + n('Edited')) / all.length * 100) : 0;
    const stat = (label, value, note) => `<div class="rms-stat"><span class="rms-stat-label">${label}</span><span class="rms-stat-value">${value}</span><span class="rms-stat-note">${note}</span></div>`;
    $('stats').innerHTML = stat('Suggestions', all.length, 'All screens · sample') + stat('Accepted', n('Accepted'), 'Used as suggested')
      + stat('Edited', n('Edited'), 'Used, then changed') + stat('Dismissed', n('Dismissed'), `${pct}% used overall`);

    const q = $('q').value.trim().toLowerCase(), dec = $('fDec').value;
    const rows = all.filter(a => (!dec || a.decision === dec) && (!q || [a.field, a.record, a.user, a.result, a.screen].some(v => String(v).toLowerCase().includes(q))));
    const pages = Math.max(1, Math.ceil(rows.length / PER)); page = Math.min(page, pages);
    $('result').innerHTML = q || dec ? `${rows.length} ${rows.length === 1 ? 'entry matches' : 'entries match'}<button type="button" class="rms-link" data-clear>Clear</button>` : `${rows.length} entries · newest first`;
    if (!rows.length) { $('table').innerHTML = '<div class="rms-empty"><strong>No entries match</strong>Try another word or decision.</div>'; $('pager').hidden = true; return; }
    $('pager').hidden = false;
    $('table').innerHTML = `<table class="rms-table">
      <thead><tr><th>When</th><th>User</th><th>Screen · field</th><th>Suggestion</th><th>Decision</th><th></th></tr></thead>
      <tbody>${rows.slice((page - 1) * PER, page * PER).map(a => `<tr class="is-link" data-i="${all.indexOf(a)}">
        <td>${when(a.at)}${a.sample ? '<span class="rms-cell-sub">sample</span>' : ''}</td><td>${esc(a.user)}<span class="rms-cell-sub">${esc(a.role)}</span></td>
        <td>${esc(a.screen)}<span class="rms-cell-sub">${esc(a.field)} · ${esc(a.record)}</span></td>
        <td class="out">${esc(a.result)}</td><td>${badge(a.decision)}</td>
        <td class="num"><button type="button" class="rms-btn rms-btn--sm">View</button></td></tr>`).join('')}</tbody></table>`;
    $('pager').innerHTML = `<span>${(page - 1) * PER + 1}–${Math.min(page * PER, rows.length)} of ${rows.length}</span><div class="rms-pager-nav">
      <button type="button" class="rms-btn rms-btn--sm" data-page="-1"${page === 1 ? ' aria-disabled="true"' : ''}>${icon('chevL')}Previous</button><span>Page ${page} of ${pages}</span>
      <button type="button" class="rms-btn rms-btn--sm" data-page="1"${page === pages ? ' aria-disabled="true"' : ''}>Next${icon('chevR')}</button></div>`;
  }
  function show(a) {
    $('logTitle').textContent = `${a.field} · ${a.record}`;
    $('logBody').innerHTML = `<dl class="au-detail">
      <dt>When</dt><dd>${when(a.at)} · ${esc(a.user)}, ${esc(a.role)}</dd><dt>Screen</dt><dd>${esc(a.screen)}</dd>
      <dt>Checked</dt><dd>${esc(a.checked)}</dd><dt>Result</dt><dd>${esc(a.result)}</dd><dt>Why</dt><dd>${esc(a.why)}</dd>
      <dt>Decision</dt><dd>${badge(a.decision)}</dd></dl>`;
    $('logDialog').showModal();
  }
  $('logDialog').addEventListener('click', e => { if (e.target.closest('[data-close]')) $('logDialog').close(); });
  document.querySelector('.rms-card').addEventListener('click', e => {
    if (e.target.closest('[data-clear]')) { $('q').value = ''; $('fDec').value = ''; page = 1; render(); return; }
    const p = e.target.closest('[data-page]'); if (p) { if (p.getAttribute('aria-disabled') !== 'true') { page += +p.dataset.page; render(); } return; }
    const r = e.target.closest('[data-i]'); if (r) show(log()[+r.dataset.i]);
  });
  let t; $('q').addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { page = 1; render(); }, 200); });
  $('fDec').addEventListener('change', () => { page = 1; render(); });
  render();
})();
