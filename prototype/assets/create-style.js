/* 14 · Create Style — BRD Scenario 1 (ST-1 … ST-9)
   All data is local sample data. Rules come from the BRD; anything else is marked TBC. */
(function () {
  const { icon, shell, toast, copy } = window.RMS;
  shell({ active: 'new-style', crumbs: ['Create', 'New style'] });
  document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });

  /* Sample data lives in assets/data.js (shared with 15 · Purchase order) */
  const { HIER, SEASONS, SUPPLIERS, PORTS, PHASES, UDA, SIZE_GROUPS, SIZE2_GROUPS, COLOURS } = window.RMS_DATA;

  /* ------------------------------------------------------------ State */
  const DRAFT_KEY = 'rms.styleDraft';
  const STYLES_KEY = 'rms.styles';
  const $ = id => document.getElementById(id);
  const AUTO = { costZone: () => '1', dischargePort: () => 'US', colorGroup: () => '700',
                 shortDesc: () => $('longDesc').value.trim().slice(0, 20).trim(),
                 season: () => { const s = $('sub').value; return s ? String(s).slice(-1) : ''; } };
  let state = blank();
  let attempted = false;
  const touched = new Set();

  function blank() {
    return { values: {}, edited: {}, supplierId: '', zoneFree: false, colours: [], inseams: [] };
  }

  /* ------------------------------------------------------------ Build selects */
  const opt = (v, t, ph) => `<option value="${v}"${ph ? ' disabled selected' : ''}>${t}</option>`;
  function fillSelect(id, items, placeholder) {
    $(id).innerHTML = opt('', placeholder, true) + items.map(([v, t]) => opt(v, t)).join('');
  }
  fillSelect('dept', HIER.map(d => [d.id, `${d.id} · ${d.name}`]), 'Select');
  fillSelect('cls', [], 'Select a department first');
  fillSelect('sub', [], 'Select a class first');
  fillSelect('ladingPort', PORTS.map(p => [p, p]), 'Select');
  fillSelect('phase', PHASES.map(p => [p, `Phase ${p}`]), 'Select');
  Object.entries(UDA).forEach(([id, list]) => fillSelect(id, list.map(v => [v, v]), 'Select'));
  fillSelect('sizeGroup', SIZE_GROUPS.map(g => [g.id, g.name]), 'Select');
  $('size2Group').innerHTML = SIZE2_GROUPS.map(g => opt(g.id, g.name)).join('');
  $('cls').disabled = true; $('sub').disabled = true;

  const dept = () => HIER.find(d => String(d.id) === $('dept').value);
  const cls = () => { const d = dept(); return d && d.classes.find(c => String(c.id) === $('cls').value); };
  const supplier = () => SUPPLIERS.find(s => s.id === state.supplierId);
  const sizeGroup = () => SIZE_GROUPS.find(g => g.id === $('sizeGroup').value);
  const hasInseam = () => $('size2Group').value === 'inseam';

  function onDept() {
    const d = dept();
    fillSelect('cls', d ? d.classes.map(c => [c.id, `${c.id} · ${c.name}`]) : [], d ? 'Select' : 'Select a department first');
    $('cls').disabled = !d;
    onCls();
  }
  function onCls() {
    const c = cls();
    fillSelect('sub', c ? c.subs.map(s => [s.id, `${s.id} · ${s.name}`]) : [], c ? 'Select' : 'Select a class first');
    $('sub').disabled = !c;
    onSub();
  }
  function onSub() {
    if (!state.edited.season) $('season').value = AUTO.season();
    if (!$('season').value) $('season').selectedIndex = 0;
  }

  /* ------------------------------------------------------------ Auto values (spec §5.2) */
  function applyAuto(id, force) {
    if (force || !state.edited[id]) $(id).value = AUTO[id]();
  }
  function renderAutoTag(id) {
    const row = $(id).closest('.rms-field').querySelector('.rms-label-row');
    row.querySelectorAll('.rms-tag--auto, .rms-tag--edited, .rms-reset[data-reset]').forEach(n => n.remove());
    const autoVal = AUTO[id]();
    const edited = state.edited[id] && $(id).value !== autoVal;
    if (!edited) state.edited[id] = false;
    if (!autoVal && !edited) return;
    row.insertAdjacentHTML('beforeend', edited
      ? `<span class="rms-tag rms-tag--edited">edited</span><button type="button" class="rms-reset" data-reset="${id}">Reset</button>`
      : `<span class="rms-tag rms-tag--auto">auto</span>`);
  }
  function renderAutoTags() { Object.keys(AUTO).forEach(renderAutoTag); }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-reset]');
    if (!b) return;
    const id = b.dataset.reset;
    state.edited[id] = false; applyAuto(id, true);
    touched.add(id); refresh(); $(id).focus();
  });

  /* ------------------------------------------------------------ Supplier combobox (ST-2) */
  const combo = window.RMS.combo;   /* shared in assets/shell.js */

  combo({
    input: $('supplier'), list: $('supplierList'), label: 'supplier',
    items: () => SUPPLIERS.map(s => ({ key: s.id, name: s.name, ref: s, tag: s.ddp ? '<span class="rms-tag rms-tag--ddp">DDP</span>' : '' })),
    onPick: it => { state.supplierId = it.ref.id; $('supplier').value = `${it.ref.id} · ${it.ref.name}`; touched.add('supplier'); refresh(); }
  });
  $('supplier').addEventListener('input', () => { state.supplierId = ''; });
  $('supplier').addEventListener('blur', () => {
    setTimeout(() => {
      const s = supplier();
      if (s) $('supplier').value = `${s.id} · ${s.name}`;
      if ($('supplier').value.trim()) touched.add('supplier');
      refresh();
    }, 0);
  });

  /* ------------------------------------------------------------ Colour × size matrix (ST-7) */
  combo({
    input: $('colourAdd'), list: $('colourList'), label: 'colour',
    items: () => COLOURS.filter(c => !state.colours.some(x => x.code === c.code)).map(c => ({ key: c.code, name: c.name, ref: c })),
    onPick: it => {
      const g = sizeGroup();
      state.colours.push({ code: it.ref.code, sizes: g ? g.sizes.slice() : [] });  // all sizes ticked, untick what's not needed (BRD 7.1 step 11)
      $('colourAdd').value = ''; touched.add('skus'); refresh();
      setTimeout(() => $('colourAdd').focus(), 0);
    }
  });

  function renderMatrix() {
    const g = sizeGroup();
    const wrap = $('matrixWrap');
    if (!g) {
      wrap.innerHTML = `<div class="rms-empty"><strong>Pick a size group</strong>Then add colours. Sizes show in worksheet order.</div>`;
      return;
    }
    if (!state.colours.length) {
      wrap.innerHTML = `<div class="rms-empty"><strong>No colours yet</strong>Add colours from colour group ${$('colorGroup').value || '700'} below. All sizes are ticked; untick the ones not needed.</div>`;
      return;
    }
    const mult = hasInseam() ? Math.max(state.inseams.length, 0) : 1;
    wrap.innerHTML = `
      <table class="rms-table rms-matrix">
        <thead><tr>
          <th>Colour</th>
          ${g.sizes.map(s => `<th class="size">${s}</th>`).join('')}
          <th class="center">All</th><th class="num">SKUs</th><th><span class="rms-sr">Remove</span></th>
        </tr></thead>
        <tbody>
          ${state.colours.map((row, r) => {
            const c = COLOURS.find(x => x.code === row.code);
            const all = g.sizes.every(s => row.sizes.includes(s));
            return `<tr>
              <td class="colour"><span class="swatch" style="background:${c.hex}"></span>${c.name} <span class="rms-mono">${c.code}</span></td>
              ${g.sizes.map(s => `<td class="size"><label><input type="checkbox" data-r="${r}" data-s="${s}" ${row.sizes.includes(s) ? 'checked' : ''} aria-label="${c.name} size ${s}"></label></td>`).join('')}
              <td class="center all"><input type="checkbox" data-all="${r}" ${all ? 'checked' : ''} aria-label="All sizes for ${c.name}"></td>
              <td class="num">${row.sizes.filter(s => g.sizes.includes(s)).length * mult}</td>
              <td class="center"><button type="button" class="rms-btn rms-btn--ghost rms-btn--sm rms-btn--icon" data-remove="${r}" aria-label="Remove ${c.name}">${icon('trash')}</button></td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>`;
  }
  $('matrixWrap').addEventListener('change', e => {
    const t = e.target, g = sizeGroup();
    if (t.dataset.s !== undefined) {
      const row = state.colours[+t.dataset.r];
      row.sizes = t.checked ? g.sizes.filter(s => row.sizes.includes(s) || s === t.dataset.s) : row.sizes.filter(s => s !== t.dataset.s);
    } else if (t.dataset.all !== undefined) {
      state.colours[+t.dataset.all].sizes = t.checked ? g.sizes.slice() : [];
    }
    const focusKey = t.dataset.s !== undefined ? `[data-r="${t.dataset.r}"][data-s="${t.dataset.s}"]` : `[data-all="${t.dataset.all}"]`;
    touched.add('skus'); refresh();
    const again = $('matrixWrap').querySelector(focusKey); if (again) again.focus();
  });
  $('matrixWrap').addEventListener('click', e => {
    const b = e.target.closest('[data-remove]'); if (!b) return;
    const c = COLOURS.find(x => x.code === state.colours[+b.dataset.remove].code);
    state.colours.splice(+b.dataset.remove, 1); refresh(); toast(`Removed ${c.name}`, 'trash');
  });

  function renderInseams() {
    const g = SIZE2_GROUPS.find(x => x.id === 'inseam');
    $('inseamRow').hidden = !hasInseam();
    $('inseams').innerHTML = g.sizes.map(s => `<label class="rms-check"><input type="checkbox" data-inseam="${s}" ${state.inseams.includes(s) ? 'checked' : ''}><span>${s}</span></label>`).join('');
  }
  $('inseams').addEventListener('change', e => {
    const s = e.target.dataset.inseam; if (!s) return;
    const order = SIZE2_GROUPS[1].sizes;
    state.inseams = e.target.checked ? order.filter(x => state.inseams.includes(x) || x === s) : state.inseams.filter(x => x !== s);
    touched.add('inseams'); refresh();
  });

  function skuList() {
    const g = sizeGroup(); if (!g) return [];
    const ins = hasInseam() ? state.inseams : [''];
    const out = [];
    state.colours.forEach(row => g.sizes.forEach(s => { if (row.sizes.includes(s)) ins.forEach(i => out.push({ colour: row.code, size: s, inseam: i })); }));
    return out;
  }

  /* ------------------------------------------------------------ Validation (ST-8 + spec §5.3) */
  const money = v => /^\d+(\.\d{1,2})?$/.test(v.trim());
  const norm = s => s.trim().toLowerCase().replace(/\s+/g, ' ');
  const RULES = {
    dept: () => !$('dept').value && 'Select a department.',
    cls: () => !$('cls').value && 'Select a class.',
    sub: () => !$('sub').value && 'Select a subclass.',
    costZone: () => !$('costZone').value.trim() ? 'Required.' : !/^\d+$/.test($('costZone').value.trim()) && 'Numbers only.',
    longDesc: () => !$('longDesc').value.trim() && 'Enter the long description.',
    shortDesc: () => !$('shortDesc').value.trim() && 'Required.',
    supplier: () => !state.supplierId && ($('supplier').value.trim() ? 'Pick a supplier from the list.' : 'Select a supplier.'),
    vpn: () => !$('vpn').value.trim() && 'Enter the VPN.',
    unitCost: () => { const v = $('unitCost').value; return !v.trim() ? 'Enter the unit cost.' : !money(v) ? 'Numbers only.' : +v <= 0 && 'Must be more than 0.'; },
    usRetail: () => {
      const v = $('usRetail').value, c = $('unitCost').value;
      if (!v.trim()) return 'Enter the US retail.';
      if (!money(v)) return 'Numbers only.';
      return money(c) && +v <= +c && 'Retail is at or below cost.';
    },
    canRetail: () => { if (!state.zoneFree) return false; const v = $('canRetail').value; return !v.trim() ? 'Enter the Canada retail.' : !money(v) && 'Numbers only.'; },
    ladingPort: () => supplier() && supplier().ddp && !$('ladingPort').value && 'Lading port is required for DDP suppliers.',
    dischargePort: () => supplier() && supplier().ddp && !$('dischargePort').value.trim() && 'Required.',
    commission: () => { const v = $('commission').value; return supplier() && supplier().ddp && v.trim() && !/^\d+(\.\d{1,2})?$/.test(v.trim()) && 'Numbers only.'; },
    season: () => {
      const s = $('season').value, d = AUTO.season();
      if (!s) return 'Select a season.';
      return d && s !== d && `Must match the subclass last digit: ${d} · ${SEASONS[d] || '?'}.`;
    },
    phase: () => !$('phase').value && 'Select a phase.',
    udaFit: () => !$('udaFit').value && 'Required UDA.',
    udaFabric: () => !$('udaFabric').value && 'Required UDA.',
    sellingFeatures: () => {
      const v = $('sellingFeatures').value;
      if (!v.trim()) return 'Required UDA. If unknown, check with the E-comm Copy Writer.';
      return norm(v) === norm($('longDesc').value) && 'Must be different from the style description.';
    },
    fabricContent: () => !$('fabricContent').value.trim() && 'Required UDA. Enter “tbd” if unknown.',
    colorGroup: () => !$('colorGroup').value.trim() ? 'Required.' : !/^\d+$/.test($('colorGroup').value.trim()) && 'Numbers only.',
    sizeGroup: () => !$('sizeGroup').value && 'Select a size group.',
    inseams: () => hasInseam() && !state.inseams.length && 'Pick at least one inseam.',
    skus: () => !sizeGroup() ? false : !state.colours.length ? 'Add at least one colour.' : !skuList().length && 'Tick at least one size.'
  };
  const SECTIONS = [
    { n: 1, title: 'Hierarchy & description', f: ['dept', 'cls', 'sub', 'costZone', 'longDesc', 'shortDesc'] },
    { n: 2, title: 'Supplier, cost & retail', f: ['supplier', 'vpn', 'unitCost', 'usRetail', 'canRetail'] },
    { n: 3, title: 'DDP cost details', f: ['ladingPort', 'dischargePort', 'commission'] },
    { n: 4, title: 'Season & phase', f: ['season', 'phase'] },
    { n: 5, title: 'UDAs', f: ['udaFit', 'udaFabric', 'udaPattern', 'sellingFeatures', 'fabricContent'] },
    { n: 6, title: 'Colours & sizes', f: ['colorGroup', 'sizeGroup', 'inseams', 'skus'] }
  ];
  const LABEL = { dept: 'Department', cls: 'Class', sub: 'Subclass', costZone: 'Cost zone', longDesc: 'Description', shortDesc: 'Short description',
    supplier: 'Supplier', vpn: 'VPN', unitCost: 'Unit cost', usRetail: 'US retail', canRetail: 'Canada retail', ladingPort: 'Lading port',
    dischargePort: 'Discharge port', commission: 'Commission', season: 'Season', phase: 'Phase', udaFit: 'Fit', udaFabric: 'Fabric type',
    sellingFeatures: '#360', fabricContent: '#362', colorGroup: 'Colour group', sizeGroup: 'Size group', inseams: 'Inseams', skus: 'SKUs' };
  const errorsOf = () => Object.fromEntries(Object.entries(RULES).map(([k, fn]) => [k, fn() || '']).filter(([, m]) => m));

  const HINTS = {};  // default hint text under fields (restored when error clears)
  document.querySelectorAll('.rms-field[data-f]').forEach(f => { HINTS[f.dataset.f] = f.querySelector('.rms-msg') ? f.querySelector('.rms-msg').textContent : ''; });

  function renderErrors(errs) {
    document.querySelectorAll('.rms-field[data-f]').forEach(f => {
      const k = f.dataset.f, show = (attempted || touched.has(k)) && errs[k];
      f.classList.toggle('is-error', !!show);
      const m = f.querySelector('.rms-msg'); if (!m) return;
      m.textContent = show ? errs[k] : hintFor(k);
      const ctl = f.querySelector('input, select, textarea');
      if (ctl) { ctl.setAttribute('aria-invalid', show ? 'true' : 'false'); }
    });
    const ms = (attempted || touched.has('skus')) && errs.skus;
    $('matrixMsg').textContent = ms || '';
  }
  function hintFor(k) {
    if (k === 'sub') { const d = AUTO.season(); return d ? `Season ${d} · ${SEASONS[d] || '?'} from last digit` : ''; }
    if (k === 'canRetail') return state.zoneFree ? 'Adjust for the Canada pricing zone.' : 'Set by price zone.';
    if (k === 'shortDesc') return `${$('shortDesc').value.length}/20`;
    if (k === 'dischargePort') return '';
    return HINTS[k] || '';
  }

  /* ------------------------------------------------------------ Render everything derived */
  function refresh() {
    const s = supplier();
    $('supplierTerms').innerHTML = s ? (s.ddp ? '<span class="rms-tag rms-tag--ddp">DDP</span>' : '<span class="rms-tag">Non-DDP</span>') : '';
    $('ddpOn').hidden = !(s && s.ddp);
    $('ddpOff').hidden = !!(s && s.ddp);
    $('ddpMeta').textContent = s && s.ddp ? `Required for ${s.name}` : 'DDP suppliers only';
    if (s && s.ddp && !state.edited.dischargePort && !$('dischargePort').value) applyAuto('dischargePort');

    $('canRetail').disabled = !state.zoneFree;
    $('zoneFree').checked = state.zoneFree;

    const c = $('unitCost').value, r = $('usRetail').value;
    let mk = '—', mkNeg = false;
    if (money(c) && money(r) && +r > 0) { const v = (+r - +c) / +r * 100; mk = v.toFixed(1) + '%'; mkNeg = v < 0; }
    $('markup').textContent = mk; $('markup').className = mkNeg ? 'cs-neg' : '';

    applyAuto('shortDesc');
    renderAutoTags();
    renderInseams();
    renderMatrix();

    const skus = skuList();
    $('skuCount').textContent = skus.length;

    const errs = errorsOf();
    renderErrors(errs);
    renderSteps(errs);

    const d = AUTO.season();
    $('figTerms').textContent = s ? (s.ddp ? 'DDP' : 'Non-DDP') : '—';
    $('figMarkup').textContent = mk; $('figMarkup').className = mkNeg ? 'cs-neg' : '';
    $('figSeason').textContent = $('season').value ? `${$('season').value} · ${SEASONS[$('season').value]}` : '—';
    $('figSkus').textContent = skus.length;

    renderIssues(errs);
    save();
  }

  function renderSteps(errs) {
    $('steps').innerHTML = SECTIONS.map(sec => {
      const isDdpOff = sec.n === 3 && !(supplier() && supplier().ddp);
      const n = sec.f.filter(k => errs[k]).length;
      const shownErr = sec.f.filter(k => errs[k] && (attempted || touched.has(k))).length;
      let st = isDdpOff ? '<span class="cs-step-state">Not needed</span>'
        : shownErr ? `<span class="cs-step-state is-error">${shownErr} to fix</span>`
        : n ? `<span class="cs-step-state">${n} left</span>`
        : `<span class="cs-step-state is-done">${icon('check')} Done</span>`;
      return `<li><a href="#sec-${sec.n}"><span class="rms-card-step">${sec.n}</span><span>${sec.title}</span>${st}</a></li>`;
    }).join('');
  }

  function renderIssues(errs) {
    const keys = Object.keys(errs);
    if (!attempted) {
      const done = SECTIONS.filter(sec => !sec.f.some(k => errs[k])).length;
      $('issues').innerHTML = `<span style="color:var(--color-text-3)">${done} of ${SECTIONS.length} sections complete</span>`;
      return;
    }
    if (!keys.length) { $('issues').innerHTML = `<span style="color:var(--color-success)">Ready to submit</span>`; return; }
    const show = keys.slice(0, 4);
    $('issues').innerHTML = `<span>${keys.length} to fix:</span>` +
      show.map(k => `<button type="button" data-goto="${k}">${LABEL[k]}</button>`).join('') +
      (keys.length > 4 ? `<button type="button" data-goto="${keys[4]}" aria-label="${keys.length - 4} more, go to ${LABEL[keys[4]]}">+${keys.length - 4}</button>` : '');
  }
  $('issues').addEventListener('click', e => { const b = e.target.closest('[data-goto]'); if (b) goTo(b.dataset.goto); });

  function goTo(k) {
    const target = k === 'skus' ? $('colourAdd') : k === 'inseams' ? $('inseams').querySelector('input') : $(k);
    const box = (target && target.closest('.rms-field')) || $('matrixWrap');
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (target) setTimeout(() => { target.dataset.quiet = '1'; target.focus({ preventScroll: true }); delete target.dataset.quiet; }, 250);
  }

  /* ------------------------------------------------------------ Events */
  const form = $('styleForm');
  $('dept').addEventListener('change', () => { onDept(); touched.add('dept'); refresh(); });
  $('cls').addEventListener('change', () => { onCls(); touched.add('cls'); refresh(); });
  $('sub').addEventListener('change', () => { onSub(); touched.add('sub'); refresh(); });
  $('sizeGroup').addEventListener('change', () => {
    const g = sizeGroup();
    state.colours.forEach(row => { row.sizes = g.sizes.slice(); });   // new group → all sizes ticked again
    touched.add('sizeGroup'); refresh();
  });
  $('size2Group').addEventListener('change', () => { if (hasInseam() && !state.inseams.length) state.inseams = SIZE2_GROUPS[1].sizes.slice(); refresh(); });
  $('zoneFree').addEventListener('change', e => {
    state.zoneFree = e.target.checked;
    if (state.zoneFree && !$('canRetail').value) setTimeout(() => $('canRetail').focus(), 0);
    refresh();
  });
  /* ------------------------------------------------------------ AI suggestion for #360 (C-32 · spec §5.7)
     Sample text built from the long description and UDAs on this screen. No AI service is called.
     Accept / Edit / Dismiss is logged for 13 · AI audit. What AI does in the POC is TBC (spec §9 Q5). */
  function aiDraft() {
    const desc = $('longDesc').value.trim(), low = desc.toLowerCase();
    const fit = $('udaFit').value, fabric = $('udaFabric').value, pattern = $('udaPattern').value;
    const neck = (low.match(/(mock|crew|v-|square|scoop|turtle)\s?neck/) || [])[0];
    const garment = low.split(/\s+/).pop();
    const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
    const s1 = `${cap((fabric || 'soft').toLowerCase())} ${garment}${neck ? ' with a ' + neck : ''}, cut in a ${(fit || 'regular').toLowerCase()} fit.`;
    const s2 = pattern && pattern !== 'Solid' ? `${pattern} pattern that pairs with solid basics.` : 'Easy to layer and pairs with denim.';
    return { result: `${s1} ${s2}`, checked: 'Long description, fit, fabric type, pattern',
      why: `Built from the long description and the UDAs picked above (fit ${fit || 'not set'}, fabric ${fabric || 'not set'}). It does not repeat the style description.` };
  }
  let aiCur = null;
  const aiLog = decision => window.RMS_DATA.REC.logAi({ at: new Date().toISOString(), user: 'Jen', role: 'Product Ops Coordinator', screen: 'New style',
    field: '#360 Selling features', record: $('longDesc').value.trim() || 'Draft style', checked: aiCur.checked, result: aiCur.result, why: aiCur.why, decision });
  $('aiSuggest').addEventListener('click', () => {
    if (!$('longDesc').value.trim()) { toast('Enter the long description first', 'info'); $('longDesc').focus(); return; }
    aiCur = aiDraft();
    const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    $('aiBox').innerHTML = `<div class="rms-ai"><div class="rms-ai-head">${icon('sparkle')}<strong>Suggested #360 Selling features</strong><span>AI · sample</span></div>
      <dl><dt>Checked</dt><dd>${esc(aiCur.checked)}</dd><dt>Result</dt><dd>${esc(aiCur.result)}</dd><dt>Why</dt><dd>${esc(aiCur.why)}</dd></dl>
      <div class="rms-ai-foot"><button type="button" class="rms-btn rms-btn--primary rms-btn--sm" data-ai="Accepted">Accept</button><button type="button" class="rms-btn rms-btn--sm" data-ai="Edited">Edit</button><button type="button" class="rms-btn rms-btn--sm" data-ai="Dismissed">Dismiss</button></div></div>`;
    $('aiBox').hidden = false;
    $('aiBox').querySelector('[data-ai]').focus();
  });
  $('aiBox').addEventListener('click', e => {
    const b = e.target.closest('[data-ai]'); if (!b || !aiCur) return;
    const d = b.dataset.ai;
    if (d !== 'Dismissed') { $('sellingFeatures').value = aiCur.result; touched.add('sellingFeatures'); refresh(); }
    aiLog(d); $('aiBox').hidden = true; $('aiBox').innerHTML = '';
    if (d === 'Edited') { $('sellingFeatures').focus(); $('sellingFeatures').setSelectionRange(9999, 9999); }
    else $('aiSuggest').focus();
    toast(d === 'Accepted' ? 'Suggestion added to #360' : d === 'Edited' ? 'Suggestion added. Edit it in #360.' : 'Suggestion dismissed', d === 'Dismissed' ? 'info' : 'check');
    aiCur = null;
  });

  $('useTbd').addEventListener('click', () => { $('fabricContent').value = 'tbd'; touched.add('fabricContent'); refresh(); $('fabricContent').focus(); });

  form.addEventListener('input', e => {
    const id = e.target.id;
    if (!id || id === 'supplier' || id === 'colourAdd' || e.target.type === 'checkbox') return;
    if (AUTO[id]) state.edited[id] = $(id).value !== AUTO[id]();
    refresh();   // live: markup, short description, counts. Errors show after leaving a field.
  });
  form.addEventListener('change', e => {
    const id = e.target.id;
    if (id === 'season') { state.edited.season = $('season').value !== AUTO.season(); touched.add('season'); refresh(); }
    else if (['phase', 'ladingPort', 'udaFit', 'udaFabric', 'udaPattern'].includes(id)) { touched.add(id); refresh(); }
  });
  form.addEventListener('focusout', e => {
    const id = e.target.id;
    if (!id || id === 'supplier' || id === 'colourAdd' || e.target.type === 'checkbox') return;
    if (AUTO[id] && !$(id).value.trim()) { state.edited[id] = false; applyAuto(id, true); }  // cleared → back to auto
    /* Rule errors show when leaving a field that has a value. "Required" errors on empty fields wait for
       Submit, so tabbing through the form (keyboard-first) doesn't light everything red. */
    if ($(id).value.trim()) touched.add(id);
    refresh();
  });
  form.addEventListener('submit', e => e.preventDefault());

  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); submit(); }
  });
  $('submitBtn').addEventListener('click', submit);

  /* ------------------------------------------------------------ Submit & approve (ST-9) */
  function submit() {
    if ($('submitBtn').classList.contains('is-loading')) return;
    attempted = true;
    const errs = errorsOf();
    refresh();
    const keys = Object.keys(errs);
    if (keys.length) {
      toast(`${keys.length} ${keys.length === 1 ? 'field needs' : 'fields need'} attention before submitting`, 'error');
      goTo(keys[0]);
      return;
    }
    $('submitBtn').classList.add('is-loading');
    $('submitBtn').textContent = 'Submitting…';
    setTimeout(() => {
      const result = createStyle();
      $('submitBtn').classList.remove('is-loading');
      $('submitBtn').innerHTML = 'Submit &amp; approve';
      showDone(result);
      clearDraft();
    }, 900);
  }

  function readStyles() { try { return JSON.parse(localStorage.getItem(STYLES_KEY) || '[]'); } catch (e) { return []; } }
  function createStyle() {
    const styles = readStyles();
    const lastSku = styles.reduce((m, s) => Math.max(m, ...s.skus.map(k => +k.sku.slice(4))), 119999);
    const styleNo = 'ST-' + (22000 + styles.length);          // iFix number format; real format TBC
    let n = lastSku;
    const skus = skuList().map(k => ({ ...k, sku: 'ITM-' + (++n) }));
    const s = supplier(), d = dept(), c = cls();
    const rec = {
      style: styleNo, desc: $('longDesc').value.trim(), dept: d.id, deptName: d.name, cls: c.id, sub: +$('sub').value,
      supplier: s.id, supplierName: s.name, ddp: s.ddp, cost: +$('unitCost').value, retail: +$('usRetail').value,
      season: $('season').value, sizeGroup: $('sizeGroup').value, inseams: hasInseam() ? state.inseams.slice() : [],
      colours: state.colours.map(c => c.code), skus, created: new Date().toISOString()
    };
    styles.unshift(rec);
    try { localStorage.setItem(STYLES_KEY, JSON.stringify(styles)); } catch (e) {}
    return rec;
  }

  function showDone(rec) {
    const name = code => COLOURS.find(c => c.code === code).name;
    $('doneBody').innerHTML = `
      <div class="rms-alert rms-alert--success" style="margin-bottom:var(--space-4)">${icon('checkCircle')}<span>Submitted and approved. The style and its SKUs are ready to order.</span></div>
      <div class="cs-done-head">
        <span class="rms-copy rms-copy--lg">${rec.style}<button type="button" data-copy="${rec.style}" aria-label="Copy style number ${rec.style}">${icon('copy')}</button></span>
        <div>
          <div><strong>${rec.desc}</strong></div>
          <div class="cs-done-meta">${rec.dept} ${rec.deptName} · class ${rec.cls} · subclass ${rec.sub} · season ${rec.season} ${SEASONS[rec.season]} · ${rec.supplier} ${rec.supplierName}</div>
        </div>
      </div>
      <div class="cs-done-bar"><strong>${rec.skus.length} SKUs</strong>
        <button type="button" class="rms-btn rms-btn--sm" data-copy="${rec.skus.map(k => k.sku).join('\n')}" data-copy-label="${rec.skus.length} SKU numbers">${icon('copy')}Copy all SKU numbers</button></div>
      <div class="cs-done-table">
        <table class="rms-table">
          <thead><tr><th>SKU</th><th>Colour</th><th>Size</th>${rec.skus.some(k => k.inseam) ? '<th>Inseam</th>' : ''}</tr></thead>
          <tbody>${rec.skus.map(k => `<tr>
            <td><span class="rms-copy">${k.sku}<button type="button" data-copy="${k.sku}" aria-label="Copy ${k.sku}">${icon('copy')}</button></span></td>
            <td>${name(k.colour)} <span class="rms-mono">${k.colour}</span></td><td>${k.size}</td>${k.inseam ? `<td>${k.inseam}</td>` : (rec.skus.some(x => x.inseam) ? '<td></td>' : '')}
          </tr>`).join('')}</tbody>
        </table>
      </div>`;
    $('poLink').href = '15-Purchase-Order.html?style=' + encodeURIComponent(rec.style);
    $('doneDialog').showModal();
    $('doneDialog').querySelector('.rms-copy button').focus();
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-copy]'); if (b) copy(b.dataset.copy, b.dataset.copyLabel);
    const x = e.target.closest('[data-close]'); if (x) x.closest('dialog').close();
  });
  $('doneDialog').addEventListener('close', () => resetForm());
  $('anotherBtn').addEventListener('click', () => $('doneDialog').close());

  /* ------------------------------------------------------------ Draft autosave */
  const FIELDS = ['dept', 'cls', 'sub', 'costZone', 'longDesc', 'shortDesc', 'vpn', 'unitCost', 'usRetail', 'canRetail', 'ladingPort',
    'dischargePort', 'commission', 'season', 'phase', 'udaFit', 'udaFabric', 'udaPattern', 'sellingFeatures', 'fabricContent',
    'colorGroup', 'sizeGroup', 'size2Group'];
  let loading = false;
  function isEmpty() { return !FIELDS.some(f => $(f).value && !AUTO[f]) && !state.supplierId && !state.colours.length; }
  function save() {
    if (loading) return;
    FIELDS.forEach(f => { state.values[f] = $(f).value; });
    if (isEmpty()) { try { localStorage.removeItem(DRAFT_KEY); } catch (e) {} $('draftStatus').textContent = 'New draft'; return; }
    state.saved = Date.now();
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(state)); } catch (e) {}
    renderDraftStatus();
  }
  function renderDraftStatus() {
    const t = new Date(state.saved).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    $('draftStatus').innerHTML = `${icon('check', 'width="14" height="14"')} Draft saved ${t} <button type="button" class="rms-link" id="discardBtn">Discard draft</button>`;
  }
  document.addEventListener('click', e => { if (e.target.id === 'discardBtn') $('discardDialog').showModal(); });
  $('discardYes').addEventListener('click', () => { $('discardDialog').close(); clearDraft(); resetForm(); toast('Draft discarded'); });

  function clearDraft() { try { localStorage.removeItem(DRAFT_KEY); } catch (e) {} }
  function load(data) {
    loading = true;
    state = Object.assign(blank(), data);
    const v = state.values;
    $('dept').value = v.dept || ''; onDept();
    $('cls').value = v.cls || ''; onCls();
    $('sub').value = v.sub || ''; onSub();
    FIELDS.filter(f => !['dept', 'cls', 'sub'].includes(f)).forEach(f => { if (v[f] !== undefined) $(f).value = v[f]; });
    if (!$('season').value) $('season').selectedIndex = 0;
    const s = supplier(); $('supplier').value = s ? `${s.id} · ${s.name}` : '';
    loading = false;
  }
  function resetForm() {
    $('aiBox').hidden = true; $('aiBox').innerHTML = ''; aiCur = null;
    attempted = false; touched.clear();
    load(blank());
    ['costZone', 'colorGroup'].forEach(id => applyAuto(id, true));
    $('dischargePort').value = '';
    FIELDS.filter(f => !AUTO[f] && !['dept', 'cls', 'sub'].includes(f)).forEach(f => { const el = $(f); el.value = ''; if (el.tagName === 'SELECT') el.selectedIndex = 0; });
    $('size2Group').value = '';
    refresh();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  /* ------------------------------------------------------------ Demo fill (sample worksheet) */
  $('fillDemo').addEventListener('click', () => {
    resetForm();
    load({
      values: { dept: '201', cls: '600', sub: '282', longDesc: 'Ribbed Knit Mock Neck Top', vpn: 'SK-24871', unitCost: '9.80', usRetail: '29.90',
        ladingPort: 'Ningbo, CN', commission: '5', phase: '2', udaFit: 'Regular', udaFabric: 'Knit', udaPattern: 'Solid',
        sellingFeatures: 'Soft rib knit with a mock neck and long sleeves. Easy layering piece for fall.', fabricContent: 'tbd',
        sizeGroup: 'tops', size2Group: '' },
      supplierId: '100457', edited: {},
      colours: [{ code: '410', sizes: ['S', 'M', 'L', 'XL'] }, { code: '650', sizes: ['S', 'M', 'L', 'XL'] }, { code: '001', sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'] }],
      inseams: []
    });
    ['costZone', 'colorGroup', 'dischargePort', 'shortDesc', 'season'].forEach(id => applyAuto(id, true));
    refresh();
    toast('Filled from sample worksheet');
  });

  /* ------------------------------------------------------------ Init + cross-tab sync */
  function init() {
    let d = null; try { d = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); } catch (e) {}
    if (d) { load(d); ['costZone', 'colorGroup'].forEach(id => { if (!$(id).value) applyAuto(id, true); }); }
    else resetForm();
    refresh();
  }
  init();
  addEventListener('pageshow', e => { if (e.persisted) init(); });
})();
