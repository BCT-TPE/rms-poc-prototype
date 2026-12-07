/* 16 · Approvals — skeleton of the secondary approval (SOX) queue, AP-4 (Should). C-33.
   POs come from 15 (over the limit) plus two sample POs. Decisions are saved in this browser only. */
(function () {
  const { icon, shell, toast, copy, refreshNav } = window.RMS;
  shell({ active: 'approvals', crumbs: ['Work', 'Approvals'] });
  document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
  const { REC, REASONS, APPROVAL_LIMIT } = window.RMS_DATA;
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const int = n => Number(n || 0).toLocaleString('en-US');
  const money = n => '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const when = iso => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const badge = s => `<span class="rms-badge ${s === 'Approved' ? 'rms-badge--success' : s === 'Rejected' ? 'rms-badge--danger' : 'rms-badge--warning'}">${s}</span>`;
  let tab = new URLSearchParams(location.search).get('tab') === 'done' ? 'done' : 'pending';

  function render() {
    const all = REC.pos(), pend = all.filter(p => p.status === 'Pending approval'), done = all.filter(p => p.status !== 'Pending approval');
    $('cPending').textContent = pend.length; $('cDone').textContent = done.length;
    document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    const rows = tab === 'pending' ? pend : done;
    if (!rows.length) { $('queue').innerHTML = `<div class="rms-empty"><strong>${tab === 'pending' ? 'Nothing waiting for approval' : 'No decisions yet'}</strong>${tab === 'pending' ? 'POs over the approval limit appear here after Submit for approval.' : 'Approved and rejected POs appear here.'}</div>`; return; }
    $('queue').innerHTML = `<table class="rms-table">
      <thead><tr><th>PO</th><th>Supplier</th><th>Dept</th><th class="num">Units</th><th class="num">Cost</th><th class="num">Over limit by</th><th>${tab === 'pending' ? 'Sent' : 'Decided'}</th><th>Status</th><th></th></tr></thead>
      <tbody>${rows.map(p => `<tr class="is-link" data-po="${p.po}">
        <td><span class="rms-mono">${p.po}</span>${p.sample ? ' <span class="rms-tag rms-tag--tbc">sample</span>' : ''}</td>
        <td>${esc(p.supplierName)}</td><td>${esc(p.dept)}</td><td class="num">${int(p.units)}</td><td class="num">${money(p.cost)}</td>
        <td class="num">${p.cost > APPROVAL_LIMIT ? money(p.cost - APPROVAL_LIMIT) : '—'}</td>
        <td>${when(p.decision ? p.decision.at : p.created)}</td><td>${badge(p.status)}</td>
        <td class="num"><button type="button" class="rms-btn rms-btn--sm" data-open="${p.po}">${tab === 'pending' ? 'Review' : 'View'}</button></td></tr>`).join('')}</tbody></table>`;
  }

  /* ------------------------------------------------------------ Review dialog */
  let cur = null, choice = '', tried = false;
  function open(po) {
    cur = REC.pos().find(p => p.po === po); if (!cur) return;
    choice = ''; tried = false;
    const pending = cur.status === 'Pending approval';
    $('reviewTitle').textContent = pending ? `Review ${cur.po}` : cur.po;
    $('reviewBody').innerHTML = `
      <div class="ap-head">
        <span class="rms-copy rms-copy--lg">${cur.po}<button type="button" data-copy="${cur.po}" aria-label="Copy PO number ${cur.po}">${icon('copy')}</button></span>
        <span class="ap-meta">${esc(cur.supplier)} ${esc(cur.supplierName)} · Dept ${esc(cur.dept)} · ship ${esc(cur.notBefore)}–${esc(cur.notAfter)} · OTB ${esc(cur.otb)}</span>
        ${badge(cur.status)}
      </div>
      ${cur.cost > APPROVAL_LIMIT ? `<div class="rms-alert rms-alert--warning">${icon('alert')}<span>${money(cur.cost - APPROVAL_LIMIT)} over the requester's ${money(APPROVAL_LIMIT)} approval limit (sample limit).</span></div>` : ''}
      <div class="ap-frame"><table class="rms-table">
        <thead><tr><th>Style</th><th>Line</th><th class="num">Units</th><th class="num">Cost</th><th class="num">Retail</th></tr></thead>
        <tbody>${cur.lines.map(l => `<tr><td><span class="rms-mono">${l.style}</span><span class="rms-cell-sub">${esc(l.desc)}</span></td><td>${l.kind}<span class="rms-cell-sub">${esc(l.detail)}</span></td><td class="num">${int(l.units)}</td><td class="num">${money(l.cost)}</td><td class="num">${money(l.retail)}</td></tr>`).join('')}
          <tr class="is-total"><td>Total</td><td></td><td class="num">${int(cur.units)}</td><td class="num">${money(cur.cost)}</td><td class="num">${money(cur.retail)}</td></tr></tbody>
      </table></div>
      ${cur.note ? `<p class="ap-note"><strong>Note from ${esc(cur.by || 'Jen')}:</strong> ${esc(cur.note)}</p>` : ''}
      ${pending ? `<div class="rms-grid ap-form">
        <div class="rms-field rms-col-12" data-f="decision">
          <div class="rms-label-row"><span class="rms-label" id="decLbl">Decision<span class="rms-req">*</span></span></div>
          <div class="rms-seg" role="group" aria-labelledby="decLbl"><button type="button" data-dec="Approved" aria-pressed="false">Approve</button><button type="button" data-dec="Rejected" aria-pressed="false">Reject</button></div>
          <div class="rms-msg"></div>
        </div>
        <div class="rms-field rms-col-6" data-f="reason">
          <div class="rms-label-row"><label class="rms-label" for="reason">Reason code<span class="rms-req">*</span></label><span class="rms-tag rms-tag--tbc">TBC</span></div>
          <select class="rms-select" id="reason"></select>
          <div class="rms-msg"></div>
        </div>
        <div class="rms-field rms-col-12" data-f="comment">
          <div class="rms-label-row"><label class="rms-label" for="comment">Comment</label></div>
          <textarea class="rms-textarea" id="comment" maxlength="400" placeholder="Sent to the requester with the decision"></textarea>
          <div class="rms-msg"></div>
        </div></div>`
      : `<div class="rms-alert ${cur.status === 'Rejected' ? 'rms-alert--danger' : 'rms-alert--success'} ap-form">${icon(cur.status === 'Rejected' ? 'error' : 'checkCircle')}<span>${cur.decision
          ? `${cur.status} ${when(cur.decision.at)} · ${esc(cur.decision.reasonName)}${cur.decision.comment ? ' · ' + esc(cur.decision.comment) : ''}`
          : 'Approved within the approval limit. No secondary approval needed.'}</span></div>`}`;
    $('reviewFoot').innerHTML = pending
      ? '<button type="button" class="rms-btn" data-close>Cancel</button><button type="button" class="rms-btn rms-btn--primary" id="decideBtn">Save decision</button>'
      : '<button type="button" class="rms-btn rms-btn--primary" data-close>Close</button>';
    if (pending) fillReasons();
    $('reviewDialog').showModal();
  }
  function fillReasons() {
    const list = choice === 'Approved' ? REASONS.approve : choice === 'Rejected' ? REASONS.reject : [];
    $('reason').innerHTML = `<option value="" disabled selected>${choice ? 'Select a reason' : 'Choose a decision first'}</option>` + list.map(([v, t]) => `<option value="${v}">${v} – ${t}</option>`).join('');
  }
  function errors() {
    const e = {};
    if (!choice) e.decision = 'Choose Approve or Reject.';
    if (choice && !$('reason').value) e.reason = 'Select a reason code.';
    if (choice === 'Rejected' && $('reason').value === 'OTH' && !$('comment').value.trim()) e.comment = 'Say why in a comment when the reason is Other.';
    return e;
  }
  function paint() {
    const e = tried ? errors() : {};
    document.querySelectorAll('#reviewBody .rms-field[data-f]').forEach(f => {
      const m = e[f.dataset.f]; f.classList.toggle('is-error', !!m); f.querySelector('.rms-msg').textContent = m || '';
    });
  }
  $('reviewDialog').addEventListener('click', ev => {
    const t = ev.target;
    const x = t.closest('[data-close]'); if (x) { $('reviewDialog').close(); return; }
    const c = t.closest('[data-copy]'); if (c) { copy(c.dataset.copy, c.dataset.copy); return; }
    const d = t.closest('[data-dec]');
    if (d) { choice = d.dataset.dec; document.querySelectorAll('[data-dec]').forEach(b => b.setAttribute('aria-pressed', String(b === d))); fillReasons(); paint(); return; }
    if (t.closest('#decideBtn')) {
      tried = true; paint();
      const e = errors(), keys = Object.keys(e);
      if (keys.length) { const f = document.querySelector(`#reviewBody [data-f="${keys[0]}"]`); (f.querySelector('select, textarea, button')).focus(); return; }
      const r = [...REASONS.approve, ...REASONS.reject].find(x => x[0] === $('reason').value);
      REC.decide(cur.po, { status: choice, reason: r[0], reasonName: `${r[0]} – ${r[1]}`, comment: $('comment').value.trim(), at: new Date().toISOString(), by: 'Buyer · sample' });
      $('reviewDialog').close();
      toast(`${cur.po} ${choice.toLowerCase()}. The requester is notified (simulated).`);
      render(); refreshNav();
    }
  });
  $('reviewDialog').addEventListener('change', ev => { if (ev.target.id === 'reason') paint(); });
  $('reviewDialog').addEventListener('input', ev => { if (ev.target.id === 'comment' && tried) paint(); });

  document.querySelector('.rms-tabs').addEventListener('click', ev => { const b = ev.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; render(); } });
  $('queue').addEventListener('click', ev => { const r = ev.target.closest('[data-po]'); if (r) open(r.dataset.po); });
  render();
  addEventListener('pageshow', e => { if (e.persisted) { render(); refreshNav(); } });
})();
