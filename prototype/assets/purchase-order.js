/* 15 · Purchase order — BRD Scenarios 2–5 on one guided screen
   Header (PO-1…PO-6) · Pre-packs (PP-1…PP-5) · Bulk (BK-1…BK-4) · Totals & approval (AP-1…AP-3)
   Header and lines are saved together (PO-7). Local sample data only. */
(function () {
  const { icon, shell, toast, copy, combo, datepicker, date } = window.RMS;
  const { HIER, SUPPLIERS, PORTS, COLOURS, SIZE_GROUPS, PURCHASE_TYPES, SHIP_METHODS, PO_TYPES, FACTORIES,
    DEPT_INSTRUCTIONS, APPROVAL_LIMIT, piFor, SAMPLE_STYLES } = window.RMS_DATA;
  shell({ active: 'new-po', crumbs: ['Create', 'New purchase order'] });
  document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });

  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = n => '$' + (n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const int = n => (n || 0).toLocaleString('en-US');
  const isInt = v => /^\d+$/.test(String(v).trim());
  const isNum = v => /^\d+(\.\d{1,2})?$/.test(String(v).trim());
  const DRAFT_KEY = 'rms.poDraft', POS_KEY = 'rms.pos', STYLES_KEY = 'rms.styles';
  const read = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };

  /* ------------------------------------------------------------ Styles (created in 14 + sample) */
  /* Active catalogue styles from 08 · Item search can be ordered too (C-33) */
  const allStyles = () => [...(read(STYLES_KEY) || []), ...(window.RMS_DATA.CATALOG || SAMPLE_STYLES).filter(s => s.status === 'Active')];
  const styleOf = no => allStyles().find(s => s.style === no);
  const uniq = a => [...new Set(a)];
  const sizesOf = st => { const g = SIZE_GROUPS.find(x => x.id === st.sizeGroup); return g ? g.sizes : uniq(st.skus.map(k => k.size)); };
  const insOf = st => (st.inseams && st.inseams.length) ? st.inseams : uniq(st.skus.map(k => k.inseam).filter(Boolean));
  const coloursOf = st => (st.colours && st.colours.length) ? st.colours : uniq(st.skus.map(k => k.colour));
  const hasSku = (st, c, s, i) => st.skus.some(k => k.colour === c && k.size === s && (k.inseam || '') === (i || ''));
  const col = code => COLOURS.find(c => c.code === code) || { name: code, hex: '#ccc', code };
  const swatch = code => `<span class="swatch" style="background:${col(code).hex}"></span>${esc(col(code).name)} <span class="rms-mono">${code}</span>`;
  const piWhy = st => +st.dept === 279 ? 'Dept 279 Shoes → crossdock'
    : piFor(st.dept, st.cls) === 1 ? `Dept ${st.dept} class ${st.cls} → crossdock` : `Dept ${st.dept} class ${st.cls} → not crossdock`;
  const supplier = () => SUPPLIERS.find(s => s.id === state.supplierId);

  /* ------------------------------------------------------------ State */
  let state, attempted = false, loading = false;
  const touched = new Set();
  const blank = () => ({ poNo: nextPoNo(), supplierId: '', edited: {}, values: {}, pp: [], bulk: [], route: { buyer: true, planner: true } });
  function nextPoNo() { return 'PO-' + (400001 + (read(POS_KEY) || []).length); }   // format TBC

  /* ------------------------------------------------------------ Header controls */
  const opt = (v, t) => `<option value="${esc(v)}">${esc(t)}</option>`;
  const ph = t => `<option value="" disabled selected>${t}</option>`;
  $('poType').innerHTML = ph('Select') + PO_TYPES.map(([v, t]) => opt(v, t)).join('');
  $('dept').innerHTML = ph('Select') + HIER.map(d => opt(d.id, `${d.id} · ${d.name}`)).join('');
  const usualFirst = L => ph('Select') + `<optgroup label="Usual">${L.common.map(([v, t]) => opt(v, t)).join('')}</optgroup><optgroup label="Other (sample)">${L.other.map(([v, t]) => opt(v, t)).join('')}</optgroup>`;
  $('purchaseType').innerHTML = usualFirst(PURCHASE_TYPES);
  $('shipMethod').innerHTML = usualFirst(SHIP_METHODS);
  $('factory').innerHTML = ph('Select') + FACTORIES.map(f => opt(f, f)).join('');
  $('ladingPort').innerHTML = ph('Select') + PORTS.map(p => opt(p, p)).join('');

  const dp = {
    notBefore: datepicker($('notBefore'), { onChange: () => { touched.add('notBefore'); refresh(); } }),
    notAfter: datepicker($('notAfter'), { onChange: () => { touched.add('notAfter'); if (!state.edited.otbEow) applyAuto('otbEow'); refresh(); } }),
    otbEow: datepicker($('otbEow'), { onChange: () => { state.edited.otbEow = $('otbEow').value !== AUTO.otbEow(); if (!$('otbEow').value) { state.edited.otbEow = false; applyAuto('otbEow'); } refresh(); } }),
    needDate: datepicker($('needDate'), { onChange: () => { touched.add('needDate'); refresh(); } })
  };
  const DATE_IDS = ['notBefore', 'notAfter', 'otbEow', 'needDate'];

  /* OTB end of week = the Saturday after Not after (PO-3). If Not after is a Saturday, the next one (TBC). */
  const AUTO = {
    location: () => '42',
    dischargePort: () => 'US',
    agent: () => 'Li & Fung',
    otbEow: () => { const d = dp.notAfter.get(); if (!d) return ''; const t = new Date(d); t.setDate(t.getDate() + (((6 - t.getDay() + 7) % 7) || 7)); return date.fmt(t); },
    instructions: () => DEPT_INSTRUCTIONS[$('dept').value] || ''
  };
  function applyAuto(id, force) {
    if (!force && state.edited[id]) return;
    const v = AUTO[id]();
    if (DATE_IDS.includes(id)) dp[id].set(v ? date.parse(v) : null); else $(id).value = v;
  }
  function renderAutoTag(id) {
    const row = $(id).closest('.rms-field').querySelector('.rms-label-row');
    row.querySelectorAll('.rms-tag--auto, .rms-tag--edited, .rms-reset[data-reset]').forEach(n => n.remove());
    const autoVal = AUTO[id](), edited = state.edited[id] && $(id).value !== autoVal;
    if (!edited) state.edited[id] = false;
    if (!autoVal && !edited) return;
    row.insertAdjacentHTML('beforeend', edited
      ? `<span class="rms-tag rms-tag--edited">edited</span><button type="button" class="rms-reset" data-reset="${id}">Reset</button>`
      : `<span class="rms-tag rms-tag--auto">auto</span>`);
  }

  combo({
    input: $('supplier'), list: $('supplierList'), label: 'supplier',
    items: () => SUPPLIERS.map(s => ({ key: s.id, name: s.name, ref: s, tag: s.ddp ? '<span class="rms-tag rms-tag--ddp">DDP</span>' : '' })),
    onPick: it => setSupplier(it.ref.id)
  });
  function setSupplier(id) {
    state.supplierId = id; const s = supplier();
    $('supplier').value = s ? `${s.id} · ${s.name}` : '';
    touched.add('supplier'); refresh();
  }
  $('supplier').addEventListener('input', () => { state.supplierId = ''; });
  $('supplier').addEventListener('blur', () => setTimeout(() => {
    const s = supplier(); if (s) $('supplier').value = `${s.id} · ${s.name}`;
    if ($('supplier').value.trim()) touched.add('supplier'); refresh();
  }, 0));

  /* ------------------------------------------------------------ Add style (PP-1 / BK-1) */
  const styleItems = kind => () => {
    const used = new Set(state[kind].map(l => l.style));
    return allStyles()
      .filter(s => !used.has(s.style) && (!state.supplierId || s.supplier === state.supplierId))
      .map(s => ({ key: s.style, name: s.desc, ref: s, tag: `<span class="rms-tag">${s.dept} · ${s.cls}</span>` }));
  };
  combo({ input: $('ppAdd'), list: $('ppList'), label: 'style for this supplier', items: styleItems('pp'), onPick: it => addLine('pp', it.ref) });
  combo({ input: $('bkAdd'), list: $('bkList'), label: 'style for this supplier', items: styleItems('bulk'), onPick: it => addLine('bulk', it.ref) });

  function addLine(kind, st, silent) {
    if (!state.supplierId) setSupplier(st.supplier);
    if (!$('dept').value) { $('dept').value = String(st.dept); applyAuto('instructions'); }
    if (kind === 'pp') state.pp.push({ style: st.style, pi: null, packs: [{ colour: '', inseam: '', units: {}, qty: '' }] });
    else state.bulk.push({ style: st.style, total: '', mode: 'pct', cw: {}, sw: {} });
    $(kind === 'pp' ? 'ppAdd' : 'bkAdd').value = '';
    renderLines(); refresh();
    if (!silent) {
      const li = state[kind].length - 1;
      const first = document.querySelector(kind === 'pp' ? `[data-pack="${li}-0"] select` : `[data-bk-total="${li}"]`);
      if (first) setTimeout(() => first.focus(), 0);
    }
  }

  /* ------------------------------------------------------------ Render lines (structure only) */
  const empty = (t, s) => `<div class="po-line"><div class="rms-empty"><strong>${t}</strong>${s}</div></div>`;
  function lineHead(st, kind, li, extra) {
    return `<div class="po-line-head">
      <span class="rms-copy">${st.style}<button type="button" data-copy="${st.style}" aria-label="Copy ${st.style}">${icon('copy')}</button></span>
      <div class="po-line-name"><strong>${esc(st.desc)}</strong>
        <div class="po-line-meta">Dept ${st.dept} · class ${st.cls} · cost ${money(st.cost)} · retail ${money(st.retail)}</div></div>
      ${extra || ''}
      <button type="button" class="rms-btn rms-btn--ghost rms-btn--sm rms-btn--icon" data-rm-line="${kind}:${li}" aria-label="Remove ${st.style} from ${kind === 'pp' ? 'pre-packs' : 'bulk'}">${icon('trash')}</button>
    </div>`;
  }

  function ppHTML(ln, li) {
    const st = styleOf(ln.style); if (!st) return '';
    const sizes = sizesOf(st), ins = insOf(st), auto = piFor(st.dept, st.cls), pi = ln.pi == null ? auto : ln.pi;
    const piCtl = `<div class="po-pi"><span class="po-pi-label" id="pi-l-${li}">PI #</span>
      <select class="rms-select" data-pi="${li}" aria-labelledby="pi-l-${li}">
        <option value="1"${pi === 1 ? ' selected' : ''}>1 · Crossdock</option><option value="2"${pi === 2 ? ' selected' : ''}>2 · No crossdock</option></select>
      ${pi === auto ? `<span class="rms-tag rms-tag--auto">auto</span><span class="po-pi-why">${piWhy(st)}</span>` : `<span class="rms-tag rms-tag--edited">edited</span><button type="button" class="rms-reset" data-pi-reset="${li}">Reset</button><span class="po-pi-why">Rule: ${piWhy(st)}</span>`}</div>`;
    const rows = ln.packs.map((pk, pi2) => {
      const n = pi2 + 1;
      return `<tr data-pack="${li}-${pi2}">
        <td class="w-pack"><span class="rms-mono">${n}</span></td>
        <td class="w-col"><select class="rms-select" data-k="colour" aria-label="Pack ${n} colour">
          <option value="">Select</option>${coloursOf(st).map(c => `<option value="${c}"${pk.colour === c ? ' selected' : ''}>${esc(col(c).name)} ${c}</option>`).join('')}</select></td>
        ${ins.length ? `<td class="w-ins"><select class="rms-select" data-k="inseam" aria-label="Pack ${n} inseam"><option value="">Select</option>${ins.map(i => `<option${pk.inseam === i ? ' selected' : ''}>${i}</option>`).join('')}</select></td>` : ''}
        ${sizes.map(s => {
          const ok = pk.colour && (!ins.length || pk.inseam) ? hasSku(st, pk.colour, s, pk.inseam) : true;
          const off = !pk.colour || (ins.length && !pk.inseam);
          return ok ? `<td class="size"><input class="rms-cell-input" data-k="u" data-s="${s}" inputmode="numeric" value="${esc(pk.units[s] || '')}" ${off ? 'disabled' : ''} aria-label="Pack ${n} size ${s} units"></td>`
                    : `<td class="size na" aria-label="No SKU">—</td>`;
        }).join('')}
        <td class="w-num" data-calc="upp">0</td>
        <td class="w-qty"><input class="rms-cell-input" data-k="qty" inputmode="numeric" value="${esc(pk.qty)}" aria-label="Pack ${n} number of packs"></td>
        <td class="w-num" data-calc="units">0</td>
        <td class="w-num" data-calc="cpp">$0.00</td>
        <td class="w-rm"><button type="button" class="rms-btn rms-btn--ghost rms-btn--sm rms-btn--icon" data-rm-pack="${li}-${pi2}" aria-label="Remove pack ${n}">${icon('trash')}</button></td>
      </tr>`;
    }).join('');
    return `<div class="po-line" data-ppline="${li}">
      ${lineHead(st, 'pp', li)}
      <div class="po-line-body">
        ${piCtl}<!-- PI # moved out of the line head: it covered the style meta (C-30, 2026-12-07) -->
        <div class="po-frame"><div class="po-scroll"><table class="rms-table po-table">
          <thead><tr><th class="w-pack">Pack</th><th>Colour</th>${ins.length ? '<th>Inseam</th>' : ''}${sizes.map(s => `<th class="size">${s}</th>`).join('')}
            <th class="w-num">Units/pack</th><th class="w-num">Packs</th><th class="w-num">Units</th><th class="w-num">Cost/pack</th><th class="w-rm"><span class="rms-sr">Remove</span></th></tr></thead>
          <tbody>${rows}</tbody></table></div></div>
        <div class="po-line-foot">
          <button type="button" class="rms-btn rms-btn--ghost rms-btn--sm" data-add-pack="${li}">${icon('plus')}Add pre-pack</button>
          <span class="po-sum" data-ppsum="${li}"></span>
        </div>
        <div class="po-line-msg" data-ppmsg="${li}"></div>
      </div></div>`;
  }

  function bkHTML(ln, li) {
    const st = styleOf(ln.style); if (!st) return '';
    const sizes = sizesOf(st), ins = insOf(st), insL = ins.length ? ins : [''], pct = ln.mode === 'pct';
    return `<div class="po-line" data-bkline="${li}">
      ${lineHead(st, 'bulk', li)}
      <div class="po-line-body">
        <div class="po-bulk-top">
          <div class="rms-field"><div class="rms-label-row"><label class="rms-label" for="bkTotal-${li}">Total bulk units<span class="rms-req">*</span></label></div>
            <input class="rms-input num" id="bkTotal-${li}" data-bk-total="${li}" inputmode="numeric" value="${esc(ln.total)}"></div>
          <div><div class="rms-label-row"><span class="rms-label" id="mode-l-${li}">Spread colours by</span></div>
            <div class="rms-seg" role="group" aria-labelledby="mode-l-${li}">
              <button type="button" data-mode="${li}:pct" aria-pressed="${pct}">Percent</button><button type="button" data-mode="${li}:ratio" aria-pressed="${!pct}">Ratio</button></div></div>
        </div>
        <div class="po-block">
          <p class="po-mini-title">Colours <span>· ${pct ? 'must total 100%' : 'whole numbers, e.g. 2 : 2 : 1'}</span></p>
          <div class="po-frame po-colours"><table class="rms-table po-table">
            <thead><tr><th>Colour</th><th class="w-num">${pct ? '%' : 'Ratio'}</th><th class="w-num">Units</th></tr></thead>
            <tbody>${coloursOf(st).map(c => `<tr><td>${swatch(c)}</td>
              <td class="w-qty"><input class="rms-cell-input" data-cw="${li}" data-c="${c}" inputmode="decimal" value="${esc(ln.cw[c] || '')}" aria-label="${esc(col(c).name)} ${pct ? 'percent' : 'ratio'}"></td>
              <td class="w-num" data-calc="cu-${c}">0</td></tr>`).join('')}
              <tr class="is-total"><td>Total</td><td class="w-num" data-calc="cwsum"></td><td class="w-num" data-calc="cusum"></td></tr></tbody>
          </table></div>
        </div>
        <div class="po-block">
          <p class="po-mini-title">Size ratio <span>· worksheet order${ins.length ? ' · waist × inseam' : ''}</span></p>
          <div class="po-frame"><div class="po-scroll"><table class="rms-table po-table">
            <thead><tr><th>${ins.length ? 'Inseam' : ''}</th>${sizes.map(s => `<th class="size">${s}</th>`).join('')}<th class="w-num">Total</th></tr></thead>
            <tbody>${insL.map(i => `<tr><td>${i || 'Ratio'}</td>${sizes.map(s => {
              const any = coloursOf(st).some(c => hasSku(st, c, s, i));
              return any ? `<td class="size"><input class="rms-cell-input" data-sw="${li}" data-key="${i}|${s}" inputmode="numeric" value="${esc(ln.sw[i + '|' + s] || '')}" aria-label="Size ${s}${i ? ' ' + i : ''} ratio"></td>` : '<td class="size na">—</td>';
            }).join('')}<td class="w-num" data-calc="sw-${i}">0</td></tr>`).join('')}</tbody>
          </table></div></div>
        </div>
        <div class="po-block">
          <p class="po-mini-title">Units per SKU <span>· preview before saving</span></p>
          <div class="po-frame"><div class="po-scroll" data-preview="${li}"></div></div>
        </div>
        <div class="po-line-msg" data-bkmsg="${li}"></div>
      </div></div>`;
  }

  function renderLines() {
    $('ppLines').innerHTML = state.pp.length ? state.pp.map(ppHTML).join('')
      : empty('No pre-packs yet', state.supplierId ? 'Add a style above to enter its pack breakdown.' : 'Pick a supplier, then add a style above. Styles created in screen 14 appear here.');
    $('bkLines').innerHTML = state.bulk.length ? state.bulk.map(bkHTML).join('')
      : empty('No bulk yet', 'Add a style above to spread a total across colours and sizes.');
  }

  /* ------------------------------------------------------------ Calculations */
  function largestRemainder(total, weights) {
    const sum = weights.reduce((a, b) => a + b, 0);
    if (!sum || !total) return weights.map(() => 0);
    const raw = weights.map(w => w * total / sum), base = raw.map(Math.floor);
    let left = total - base.reduce((a, b) => a + b, 0);
    raw.map((r, i) => [r - base[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { base[i]++; left--; } });
    return base;
  }
  function ppCalc(ln) {
    const st = styleOf(ln.style);
    const packs = ln.packs.map(pk => {
      const upp = Object.entries(pk.units).filter(([s, v]) => isInt(v) && (!pk.colour || hasSku(st, pk.colour, s, pk.inseam))).reduce((a, [, v]) => a + +v, 0);
      const qty = isInt(pk.qty) ? +pk.qty : 0;
      return { upp, qty, units: upp * qty, cpp: upp * st.cost };
    });
    const units = packs.reduce((a, p) => a + p.units, 0);
    return { st, packs, units, cost: units * st.cost, retail: units * st.retail };
  }
  function bkCalc(ln) {
    const st = styleOf(ln.style), cols = coloursOf(st), sizes = sizesOf(st), ins = insOf(st), insL = ins.length ? ins : [''];
    const total = isInt(ln.total) ? +ln.total : 0;
    const cw = cols.map(c => isNum(ln.cw[c] || '') ? +ln.cw[c] : 0);
    const cu = largestRemainder(total, cw);
    const grid = {};
    cols.forEach((c, ci) => {
      const keys = []; insL.forEach(i => sizes.forEach(s => { if (hasSku(st, c, s, i)) keys.push(i + '|' + s); }));
      const u = largestRemainder(cu[ci], keys.map(k => isInt(ln.sw[k] || '') ? +ln.sw[k] : 0));
      grid[c] = {}; keys.forEach((k, j) => { grid[c][k] = u[j]; });
    });
    const units = cols.reduce((a, c) => a + Object.values(grid[c]).reduce((x, y) => x + y, 0), 0);
    return { st, cols, sizes, insL, cw, cu, grid, total, units, cost: units * st.cost, retail: units * st.retail };
  }

  /* ------------------------------------------------------------ Validation */
  const HEAD_LABEL = { supplier: 'Supplier', poType: 'PO type', dept: 'Department', notBefore: 'Not before', notAfter: 'Not after',
    otbEow: 'OTB week', location: 'Location', purchaseType: 'Purchase type', shipMethod: 'Shipping method', factory: 'Factory',
    dischargePort: 'Discharge port', ladingPort: 'Lading port', agent: 'Agent', needDate: 'Needed date', wsRetail: 'Worksheet retail' };
  const dateRule = id => { const el = $(id); return el.dataset.bad ? 'Enter a date as MM/DD/YYYY.' : !dp[id].get() && 'Select a date.'; };
  const ddp = () => !!(supplier() && supplier().ddp);
  const HEAD_RULES = {
    supplier: () => !state.supplierId && ($('supplier').value.trim() ? 'Pick a supplier from the list.' : 'Select a supplier.'),
    poType: () => !$('poType').value && 'Select a PO type.',
    dept: () => !$('dept').value && 'Select a department.',
    notBefore: () => dateRule('notBefore'),
    notAfter: () => dateRule('notAfter') || (dp.notBefore.get() && dp.notAfter.get() < dp.notBefore.get() && 'Must be on or after Not before.'),
    otbEow: () => dateRule('otbEow'),
    location: () => !$('location').value.trim() ? 'Required.' : !isInt($('location').value) && 'Numbers only.',
    purchaseType: () => !$('purchaseType').value && 'Select a purchase type.',
    shipMethod: () => !$('shipMethod').value && 'Select a shipping method.',
    factory: () => !$('factory').value && 'Select the factory.',
    dischargePort: () => !$('dischargePort').value.trim() && 'Required.',
    ladingPort: () => ddp() && !$('ladingPort').value && 'Lading port is required for DDP orders.',
    agent: () => ddp() && !$('agent').value.trim() && 'Required for DDP orders.',
    needDate: () => dateRule('needDate'),
    wsRetail: () => $('wsRetail').value.trim() && !isNum($('wsRetail').value) && 'Numbers only.'
  };
  function lineErrors() {
    const out = {};
    state.pp.forEach((ln, li) => {
      const st = styleOf(ln.style), ins = insOf(st), msgs = [];
      ln.packs.forEach((pk, i) => {
        const n = `Pack ${i + 1}`;
        if (!pk.colour) msgs.push(`${n}: pick a colour.`);
        else if (ins.length && !pk.inseam) msgs.push(`${n}: pick an inseam.`);
        else if (Object.values(pk.units).some(v => v !== '' && !isInt(v))) msgs.push(`${n}: units must be whole numbers.`);
        else if (!Object.values(pk.units).some(v => isInt(v) && +v > 0)) msgs.push(`${n}: enter units per size.`);
        if (pk.qty !== '' && !isInt(pk.qty)) msgs.push(`${n}: packs must be a whole number.`);
        else if (!(+pk.qty > 0)) msgs.push(`${n}: enter the number of packs.`);
      });
      if (!ln.packs.length) msgs.push('Add at least one pre-pack or remove the style.');
      if (msgs.length) out['pp-' + li] = msgs;
    });
    state.bulk.forEach((ln, li) => {
      const c = bkCalc(ln), msgs = [], pct = ln.mode === 'pct';
      if (ln.total !== '' && !isInt(ln.total)) msgs.push('Total bulk units must be a whole number.');
      else if (!(c.total > 0)) msgs.push('Enter the total bulk units.');
      if (Object.values(ln.cw).some(v => v !== '' && !isNum(v))) msgs.push('Colour values must be numbers.');
      else {
        const sum = c.cw.reduce((a, b) => a + b, 0);
        if (!sum) msgs.push(`Enter a ${pct ? '%' : 'ratio'} for at least one colour.`);
        else if (pct && Math.abs(sum - 100) > 0.001) msgs.push(`Colour % must total 100 (now ${+sum.toFixed(2)}).`);
      }
      if (Object.values(ln.sw).some(v => v !== '' && !isInt(v))) msgs.push('Size ratios must be whole numbers.');
      else if (!Object.values(ln.sw).some(v => isInt(v) && +v > 0)) msgs.push('Enter the size ratio.');
      else if (c.total && c.units !== c.total && !msgs.length) msgs.push(`Only ${int(c.units)} of ${int(c.total)} units placed: a colour has no size with a ratio.`);
      if (msgs.length) out['bk-' + li] = msgs;
    });
    if (!state.pp.length && !state.bulk.length) out.lines = ['Add pre-packs or bulk for at least one style.'];
    return out;
  }
  function allErrors() {
    const e = {};
    Object.entries(HEAD_RULES).forEach(([k, fn]) => { const m = fn(); if (m) e[k] = m; });
    Object.assign(e, lineErrors());
    if (overLimit() && !state.route.buyer && !state.route.planner) e.route = 'Choose who gets the approval request.';
    return e;
  }

  /* ------------------------------------------------------------ Totals & approval (AP-1 … AP-3) */
  function totals() {
    const pp = state.pp.map(ppCalc), bk = state.bulk.map(bkCalc);
    const sum = (a, k) => a.reduce((x, y) => x + y[k], 0);
    const P = { units: sum(pp, 'units'), cost: sum(pp, 'cost'), retail: sum(pp, 'retail') };
    const B = { units: sum(bk, 'units'), cost: sum(bk, 'cost'), retail: sum(bk, 'retail') };
    return { pp, bk, P, B, T: { units: P.units + B.units, cost: P.cost + B.cost, retail: P.retail + B.retail } };
  }
  const mkp = t => t.retail ? ((t.retail - t.cost) / t.retail * 100).toFixed(1) + '%' : '—';
  const overLimit = () => totals().T.cost > APPROVAL_LIMIT;

  $('approveBox').innerHTML = `
    <div class="po-approve-row">
      <dl><div><dt>Your approval limit (cost)</dt><dd>${money(APPROVAL_LIMIT)} <span class="rms-tag rms-tag--tbc">sample</span></dd></div>
          <div><dt>PO cost</dt><dd id="apCost">$0.00</dd></div></dl>
      <span class="rms-badge" id="apBadge">No lines yet</span>
    </div>
    <div class="po-route" id="apRoute" hidden>
      <div class="rms-alert rms-alert--warning">${icon('alert')}<span id="apOverMsg"></span></div>
      <div class="rms-field" data-f="route">
        <div class="po-route-to">
          <span class="rms-label">Send request to<span class="rms-req">*</span></span>
          <label class="rms-check"><input type="checkbox" data-route="buyer"><span id="rtBuyer">Buyer</span></label>
          <label class="rms-check"><input type="checkbox" data-route="planner"><span id="rtPlanner">Planner</span></label>
        </div>
        <div class="rms-msg"></div>
      </div>
      <div class="rms-field">
        <div class="rms-label-row"><label class="rms-label" for="routeNote">Note to approver</label></div>
        <textarea class="rms-textarea" id="routeNote" maxlength="400" placeholder="Optional"></textarea>
        <div class="rms-msg"></div>
      </div>
    </div>`;

  /* ------------------------------------------------------------ Refresh (values only, no re-render of inputs) */
  function refresh() {
    const s = supplier();
    $('supplierTerms').innerHTML = s ? (s.ddp ? '<span class="rms-tag rms-tag--ddp">DDP</span>' : '<span class="rms-tag">Non-DDP</span>') : '';
    document.querySelectorAll('[data-ddp]').forEach(el => { el.hidden = !ddp(); });
    if (ddp() && !state.edited.agent && !$('agent').value) applyAuto('agent');
    Object.keys(AUTO).forEach(renderAutoTag);
    $('poNoChip').innerHTML = `${state.poNo}<button type="button" data-copy="${state.poNo}" aria-label="Copy PO number ${state.poNo}">${icon('copy')}</button>`;

    const t = totals(), errs = allErrors();
    /* mark a cell bad: red border + aria-invalid (audit 2026-12-07) */
    const mark = (el, bad) => { el.classList.toggle('is-error', bad); el.setAttribute('aria-invalid', bad ? 'true' : 'false'); };
    // pre-pack calc cells
    t.pp.forEach((c, li) => {
      c.packs.forEach((p, i) => {
        const row = document.querySelector(`[data-pack="${li}-${i}"]`); if (!row) return;
        row.querySelector('[data-calc="upp"]').textContent = int(p.upp);
        row.querySelector('[data-calc="units"]').textContent = int(p.units);
        row.querySelector('[data-calc="cpp"]').textContent = money(p.cpp);
        row.querySelectorAll('input.rms-cell-input').forEach(inp => mark(inp, inp.value !== '' && !isInt(inp.value)));
      });
      const sum = document.querySelector(`[data-ppsum="${li}"]`);
      if (sum) sum.innerHTML = `${c.packs.length} ${c.packs.length === 1 ? 'pack' : 'packs'} · <strong>${int(c.units)}</strong> units · <strong>${money(c.cost)}</strong> cost · <strong>${money(c.retail)}</strong> retail`;
      const m = document.querySelector(`[data-ppmsg="${li}"]`); if (m) m.textContent = errs['pp-' + li] ? (attempted ? errs['pp-' + li] : errs['pp-' + li].filter(x => /must be/.test(x))).join(' ') : '';
    });
    // bulk calc cells + preview
    t.bk.forEach((c, li) => {
      const box = document.querySelector(`[data-bkline="${li}"]`); if (!box) return;
      const ln = state.bulk[li], pct = ln.mode === 'pct';
      c.cols.forEach((code, ci) => { box.querySelector(`[data-calc="cu-${code}"]`).textContent = int(c.cu[ci]); });
      const cwsum = c.cw.reduce((a, b) => a + b, 0);
      const cwCell = box.querySelector('[data-calc="cwsum"]');
      cwCell.textContent = pct ? +cwsum.toFixed(2) + '%' : (cwsum ? +cwsum.toFixed(2) : '');
      cwCell.classList.toggle('po-neg', pct && cwsum > 0 && Math.abs(cwsum - 100) > 0.001);
      box.querySelector('[data-calc="cusum"]').textContent = int(c.cu.reduce((a, b) => a + b, 0));
      c.insL.forEach(i => { box.querySelector(`[data-calc="sw-${i}"]`).textContent = int(c.sizes.reduce((a, s) => a + (isInt(ln.sw[i + '|' + s] || '') ? +ln.sw[i + '|' + s] : 0), 0)); });
      box.querySelectorAll('input.rms-cell-input').forEach(inp => mark(inp, inp.value !== '' && !(inp.dataset.cw ? isNum(inp.value) : isInt(inp.value))));
      const tot = box.querySelector('[data-bk-total]'), totBad = tot.value !== '' && !isInt(tot.value); tot.closest('.rms-field').classList.toggle('is-error', totBad); tot.setAttribute('aria-invalid', totBad ? 'true' : 'false');
      box.querySelector(`[data-preview="${li}"]`).innerHTML = previewHTML(c);
      const m = box.querySelector(`[data-bkmsg="${li}"]`);
      const fmtErr = (errs['bk-' + li] || []).filter(x => /must be|Only/.test(x));
      m.textContent = errs['bk-' + li] ? (attempted ? errs['bk-' + li] : fmtErr).join(' ') : '';
    });
    // header errors
    document.querySelectorAll('#sec-1 .rms-field[data-f], #sec-4 .rms-field[data-f]').forEach(f => {
      const k = f.dataset.f, show = (attempted || touched.has(k)) && errs[k];
      f.classList.toggle('is-error', !!show);
      const m = f.querySelector('.rms-msg'); if (!m) return;
      if (m.dataset.hint === undefined) m.dataset.hint = m.textContent;
      m.textContent = show ? errs[k] : hintFor(k, m.dataset.hint);
      const ctl = f.querySelector('input, select, textarea'); if (ctl) ctl.setAttribute('aria-invalid', show ? 'true' : 'false');
    });
    renderTotals(t);
    renderApproval(t, errs);
    renderRail(t, errs);
    renderIssues(errs);
    save();
  }
  function hintFor(k, base) {
    if (k === 'otbEow') return 'Saturday after Not after';
    if (k === 'location') return 'Canada / e-commerce orders: TBC';
    if (k === 'instructions') return $('dept').value ? `Default for dept ${$('dept').value}, editable` : 'Pick a department to load its defaults';
    return base || '';
  }
  function previewHTML(c) {
    if (!c.total) return '<div class="rms-empty">Enter the total, colour spread and size ratio to see units per SKU.</div>';
    const rows = [];
    c.cols.forEach(code => c.insL.forEach(i => {
      const cells = c.sizes.map(s => { const k = i + '|' + s; return k in c.grid[code] ? `<td class="size">${int(c.grid[code][k])}</td>` : '<td class="size na">—</td>'; });
      const tot = c.sizes.reduce((a, s) => a + (c.grid[code][i + '|' + s] || 0), 0);
      rows.push(`<tr><td>${swatch(code)}${i ? ` · ${i}` : ''}</td>${cells.join('')}<td class="w-num is-total">${int(tot)}</td></tr>`);
    }));
    const colTot = c.sizes.map(s => c.cols.reduce((a, code) => a + c.insL.reduce((x, i) => x + (c.grid[code][i + '|' + s] || 0), 0), 0));
    return `<table class="rms-table po-table"><thead><tr><th>Colour</th>${c.sizes.map(s => `<th class="size">${s}</th>`).join('')}<th class="w-num">Total</th></tr></thead>
      <tbody>${rows.join('')}<tr class="is-total"><td>Total</td>${colTot.map(v => `<td class="size">${int(v)}</td>`).join('')}<td class="w-num">${int(c.units)}</td></tr></tbody></table>`;
  }
  function renderTotals(t) {
    const row = (n, x, cls) => `<tr${cls ? ` class="${cls}"` : ''}><td>${n}</td><td class="num">${int(x.units)}</td><td class="num">${money(x.cost)}</td><td class="num">${money(x.retail)}</td><td class="num">${mkp(x)}</td></tr>`;
    $('totals').innerHTML = `<thead><tr><th></th><th class="num">Units</th><th class="num">Cost</th><th class="num">Retail</th><th class="num">Markup</th></tr></thead>
      <tbody>${row('Pre-packs', t.P)}${row('Bulk', t.B)}${row('PO total', t.T, 'is-total')}</tbody>`;
    const ws = $('wsRetail').value.trim(), d = $('wsDiff');
    if (!ws || !isNum(ws)) { d.className = 'po-diff'; d.innerHTML = '<span style="color:var(--color-text-3)">Enter the worksheet total to compare.</span>'; }
    else {
      const diff = Math.round((t.T.retail - +ws) * 100) / 100;
      d.className = 'po-diff ' + (diff === 0 ? 'is-ok' : 'is-off');
      d.innerHTML = diff === 0 ? `${icon('checkCircle')}Matches the worksheet total retail.`
        : `${icon('alert')}PO retail is ${money(Math.abs(diff))} ${diff > 0 ? 'above' : 'below'} the worksheet total. Check the lines.`;
    }
  }
  function renderApproval(t, errs) {
    const over = t.T.cost > APPROVAL_LIMIT, dept = $('dept').value;
    $('apCost').textContent = money(t.T.cost);
    const b = $('apBadge');
    b.className = 'rms-badge ' + (!t.T.units ? '' : over ? 'rms-badge--warning' : 'rms-badge--success');
    b.textContent = !t.T.units ? 'No lines yet' : over ? `Over limit by ${money(t.T.cost - APPROVAL_LIMIT)}` : 'Within your limit';
    $('apRoute').hidden = !over;
    $('apOverMsg').textContent = `This PO is ${money(t.T.cost - APPROVAL_LIMIT)} over your approval limit. Submitting sends an approval request instead of approving it. This replaces the email and Teams request.`;
    $('rtBuyer').textContent = `Buyer${dept ? ' · Dept ' + dept : ''}`;
    $('rtPlanner').textContent = `Planner${dept ? ' · Dept ' + dept : ''}`;
    document.querySelectorAll('[data-route]').forEach(cb => { cb.checked = !!state.route[cb.dataset.route]; });
    $('submitBtn').innerHTML = over ? 'Submit for approval' : 'Submit &amp; approve';
  }
  const SECTIONS = [
    { n: 1, title: 'PO header', keys: k => k in HEAD_LABEL && k !== 'wsRetail' },
    { n: 2, title: 'Pre-packs', keys: k => k.startsWith('pp-') || k === 'lines' },
    { n: 3, title: 'Bulk', keys: k => k.startsWith('bk-') },
    { n: 4, title: 'Totals & approval', keys: k => k === 'route' || k === 'wsRetail' }
  ];
  function renderRail(t, errs) {
    $('steps').innerHTML = SECTIONS.map(sec => {
      const ks = Object.keys(errs).filter(sec.keys), shown = ks.filter(k => attempted || touched.has(k));
      let st;
      if (sec.n === 2 && !state.pp.length && state.bulk.length) st = '<span class="po-step-state">Not used</span>';
      else if (sec.n === 3 && !state.bulk.length) st = `<span class="po-step-state">${state.pp.length ? 'Not used' : 'Optional'}</span>`;
      else if (sec.n === 4 && !state.pp.length && !state.bulk.length) st = '<span class="po-step-state">After lines</span>'; /* nothing to total yet: not "Done" */
      else if (shown.length) st = `<span class="po-step-state is-error">${shown.length} to fix</span>`;
      else if (ks.length) st = `<span class="po-step-state">${ks.length} left</span>`;
      else st = `<span class="po-step-state is-done">${icon('check')} Done</span>`;
      return `<li><a href="#sec-${sec.n}"><span class="rms-card-step">${sec.n}</span><span>${sec.title}</span>${st}</a></li>`;
    }).join('');
    $('figUnits').textContent = int(t.T.units);
    $('figCost').textContent = money(t.T.cost);
    $('figRetail').textContent = money(t.T.retail);
    $('figMarkup').textContent = mkp(t.T);
    $('figLimit').innerHTML = !t.T.units ? '—' : t.T.cost > APPROVAL_LIMIT ? '<span style="color:var(--color-warning)">Over limit</span>' : '<span style="color:var(--color-success)">Within limit</span>';
  }
  const issueLabel = k => HEAD_LABEL[k] || (k.startsWith('pp-') ? `Pre-pack ${state.pp[+k.slice(3)].style}` : k.startsWith('bk-') ? `Bulk ${state.bulk[+k.slice(3)].style}` : k === 'lines' ? 'Lines' : 'Approval request');
  function renderIssues(errs) {
    const keys = Object.keys(errs);
    if (!attempted) {
      const done = SECTIONS.filter(sec => !Object.keys(errs).some(sec.keys) && !(sec.n === 4 && !state.pp.length && !state.bulk.length)).length;
      $('issues').innerHTML = `<span style="color:var(--color-text-3)">${done} of ${SECTIONS.length} sections complete</span>`;
      return;
    }
    if (!keys.length) { $('issues').innerHTML = '<span style="color:var(--color-success)">Ready to submit</span>'; return; }
    $('issues').innerHTML = `<span>${keys.length} to fix:</span>` + keys.slice(0, 4).map(k => `<button type="button" data-goto="${k}">${esc(issueLabel(k))}</button>`).join('') +
      (keys.length > 4 ? `<button type="button" data-goto="${keys[4]}" aria-label="${keys.length - 4} more, go to ${esc(issueLabel(keys[4]))}">+${keys.length - 4}</button>` : '');
  }
  function goTo(k) {
    let target, box;
    if (k.startsWith('pp-')) { box = document.querySelector(`[data-ppline="${k.slice(3)}"]`); target = box && (box.querySelector('select[data-k="colour"]:invalid, select[data-k="colour"]') ); const bad = box && [...box.querySelectorAll('select[data-k], input.rms-cell-input:not(:disabled)')].find(el => !el.value || el.classList.contains('is-error')); if (bad) target = bad; }
    else if (k.startsWith('bk-')) { box = document.querySelector(`[data-bkline="${k.slice(3)}"]`); target = box && ([...box.querySelectorAll('input')].find(el => !el.value || el.classList.contains('is-error')) || box.querySelector('input')); }
    else if (k === 'lines') { box = $('sec-2'); target = $('ppAdd'); }
    else if (k === 'route') { box = $('apRoute'); target = box.querySelector('input'); }
    else { target = $(k); box = target && target.closest('.rms-field'); }
    if (box) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (target) setTimeout(() => { target.dataset.quiet = '1'; target.focus({ preventScroll: true }); delete target.dataset.quiet; }, 250);
  }
  $('issues').addEventListener('click', e => { const b = e.target.closest('[data-goto]'); if (b) goTo(b.dataset.goto); });

  /* ------------------------------------------------------------ Events */
  const form = $('poForm');
  $('dept').addEventListener('change', () => { touched.add('dept'); applyAuto('instructions'); refresh(); });
  form.addEventListener('change', e => {
    const t = e.target;
    if (['poType', 'purchaseType', 'shipMethod', 'factory', 'ladingPort'].includes(t.id)) { touched.add(t.id); refresh(); return; }
    if (t.dataset.route) { state.route[t.dataset.route] = t.checked; touched.add('route'); refresh(); return; }
    if (t.dataset.pi !== undefined) {
      const ln = state.pp[+t.dataset.pi], st = styleOf(ln.style);
      ln.pi = +t.value === piFor(st.dept, st.cls) ? null : +t.value; renderLines(); refresh();
      document.querySelector(`[data-pi="${t.dataset.pi}"]`).focus(); return;
    }
    const row = t.closest('[data-pack]');
    if (row && (t.dataset.k === 'colour' || t.dataset.k === 'inseam')) {
      const [li, pi] = row.dataset.pack.split('-').map(Number), pk = state.pp[li].packs[pi];
      pk[t.dataset.k] = t.value; renderLines(); refresh();
      const again = document.querySelector(`[data-pack="${li}-${pi}"]`);
      const next = t.dataset.k === 'colour' && again.querySelector('select[data-k="inseam"]') ? again.querySelector('select[data-k="inseam"]') : again.querySelector('input.rms-cell-input:not(:disabled)');
      (next || again.querySelector(`select[data-k="${t.dataset.k}"]`)).focus();
    }
  });
  form.addEventListener('input', e => {
    const t = e.target;
    const row = t.closest('[data-pack]');
    if (row) {
      const [li, pi] = row.dataset.pack.split('-').map(Number), pk = state.pp[li].packs[pi];
      if (t.dataset.k === 'u') pk.units[t.dataset.s] = t.value.trim();
      if (t.dataset.k === 'qty') pk.qty = t.value.trim();
      refresh(); return;
    }
    if (t.dataset.bkTotal !== undefined) { state.bulk[+t.dataset.bkTotal].total = t.value.trim(); refresh(); return; }
    if (t.dataset.cw !== undefined) { state.bulk[+t.dataset.cw].cw[t.dataset.c] = t.value.trim(); refresh(); return; }
    if (t.dataset.sw !== undefined) { state.bulk[+t.dataset.sw].sw[t.dataset.key] = t.value.trim(); refresh(); return; }
    if (!t.id || t.id === 'supplier' || t.id === 'ppAdd' || t.id === 'bkAdd' || DATE_IDS.includes(t.id)) return;
    if (AUTO[t.id]) state.edited[t.id] = $(t.id).value !== AUTO[t.id]();
    refresh();
  });
  form.addEventListener('focusout', e => {
    const id = e.target.id;
    if (!id || ['supplier', 'ppAdd', 'bkAdd'].includes(id) || DATE_IDS.includes(id) || e.target.type === 'checkbox' || id.startsWith('bkTotal')) return;
    if (AUTO[id] && !$(id).value.trim()) { state.edited[id] = false; applyAuto(id, true); }
    if ($(id).value.trim()) touched.add(id);
    refresh();
  });
  form.addEventListener('submit', e => e.preventDefault());
  document.addEventListener('click', e => {
    const t = e.target;
    const reset = t.closest('[data-reset]');
    if (reset) { const id = reset.dataset.reset; state.edited[id] = false; applyAuto(id, true); refresh(); $(id).focus(); return; }
    const piR = t.closest('[data-pi-reset]');
    if (piR) { state.pp[+piR.dataset.piReset].pi = null; renderLines(); refresh(); document.querySelector(`[data-pi="${piR.dataset.piReset}"]`).focus(); return; }
    const addP = t.closest('[data-add-pack]');
    if (addP) {
      const li = +addP.dataset.addPack; state.pp[li].packs.push({ colour: '', inseam: '', units: {}, qty: '' });
      renderLines(); refresh(); document.querySelector(`[data-pack="${li}-${state.pp[li].packs.length - 1}"] select`).focus(); return;
    }
    const rmP = t.closest('[data-rm-pack]');
    if (rmP) {
      const [li, pi] = rmP.dataset.rmPack.split('-').map(Number); state.pp[li].packs.splice(pi, 1);
      renderLines(); refresh(); toast(`Removed pack ${pi + 1}. Packs renumbered.`, 'trash'); return;
    }
    const rmL = t.closest('[data-rm-line]');
    if (rmL) {
      const [kind, li] = rmL.dataset.rmLine.split(':'); const st = state[kind][+li].style;
      state[kind].splice(+li, 1); renderLines(); refresh(); toast(`Removed ${st} from ${kind === 'pp' ? 'pre-packs' : 'bulk'}`, 'trash'); return;
    }
    const mode = t.closest('[data-mode]');
    if (mode) {
      const [li, m] = mode.dataset.mode.split(':'); state.bulk[+li].mode = m; renderLines(); refresh();
      document.querySelector(`[data-mode="${li}:${m}"]`).focus(); return;
    }
    const cp = t.closest('[data-copy]'); if (cp) copy(cp.dataset.copy, cp.dataset.copyLabel);
    const x = t.closest('[data-close]'); if (x) x.closest('dialog').close();
    if (t.id === 'discardBtn') $('discardDialog').showModal();
  });
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); submit(); } });
  $('submitBtn').addEventListener('click', submit);

  /* ------------------------------------------------------------ Submit (AP-2 / AP-3) */
  function submit() {
    if ($('submitBtn').classList.contains('is-loading')) return;
    attempted = true; refresh();
    const errs = allErrors(), keys = Object.keys(errs);
    if (keys.length) { toast(`${keys.length} ${keys.length === 1 ? 'item needs' : 'items need'} attention before submitting`, 'error'); goTo(keys[0]); return; }
    const t = totals(), over = t.T.cost > APPROVAL_LIMIT;
    $('submitBtn').classList.add('is-loading'); $('submitBtn').textContent = over ? 'Sending request…' : 'Submitting…';
    setTimeout(() => {
      const rec = {
        po: state.poNo, status: over ? 'Pending approval' : 'Approved', supplier: state.supplierId, supplierName: supplier().name,
        dept: $('dept').value, notBefore: $('notBefore').value, notAfter: $('notAfter').value, otb: $('otbEow').value,
        units: t.T.units, cost: t.T.cost, retail: t.T.retail,
        lines: [...t.pp.map((c, i) => ({ style: c.st.style, desc: c.st.desc, kind: 'Pre-packs', detail: `${state.pp[i].packs.length} packs · PI # ${state.pp[i].pi == null ? piFor(c.st.dept, c.st.cls) : state.pp[i].pi}`, units: c.units, cost: c.cost, retail: c.retail })),
                ...t.bk.map(c => ({ style: c.st.style, desc: c.st.desc, kind: 'Bulk', detail: `${c.cols.length} colours`, units: c.units, cost: c.cost, retail: c.retail }))],
        routedTo: over ? Object.keys(state.route).filter(k => state.route[k]) : [], note: over ? $('routeNote').value.trim() : '',
        created: new Date().toISOString(), by: 'Jen'
      };
      const pos = read(POS_KEY) || []; pos.unshift(rec);
      try { localStorage.setItem(POS_KEY, JSON.stringify(pos)); localStorage.removeItem(DRAFT_KEY); } catch (e) {}
      $('submitBtn').classList.remove('is-loading');
      $('submitBtn').innerHTML = over ? 'Submit for approval' : 'Submit &amp; approve';
      showDone(rec);
      if (window.RMS.refreshNav) window.RMS.refreshNav();   /* live Approvals count (C-33) */
    }, 900);
  }
  function showDone(rec) {
    const pending = rec.status !== 'Approved', dept = rec.dept;
    $('doneTitle').textContent = pending ? 'Approval requested' : 'PO approved';
    const who = rec.routedTo.map(r => `${r === 'buyer' ? 'Buyer' : 'Planner'} · Dept ${dept}`).join(' and ');
    $('doneBody').innerHTML = `
      ${pending ? `<div class="rms-alert rms-alert--warning">${icon('send')}<span>Submitted. The PO is over your approval limit, so a request was sent to ${esc(who)}. It stays in <a class="rms-link" href="16-Approvals.html">Pending approval</a> until they approve it.</span></div>`
                : `<div class="rms-alert rms-alert--success">${icon('checkCircle')}<span>Submitted and approved. Header and lines were saved together.</span></div>`}
      <div class="po-done-head">
        <span class="rms-copy rms-copy--lg">${rec.po}<button type="button" data-copy="${rec.po}" aria-label="Copy PO number ${rec.po}">${icon('copy')}</button></span>
        <span class="rms-badge ${pending ? 'rms-badge--warning' : 'rms-badge--success'}">${rec.status}</span>
        <div class="po-done-meta">${rec.supplier} ${esc(rec.supplierName)} · Dept ${dept} · ship ${rec.notBefore}–${rec.notAfter} · OTB ${rec.otb}</div>
      </div>
      <div class="po-frame"><table class="rms-table">
        <thead><tr><th>Style</th><th>Line</th><th class="num">Units</th><th class="num">Cost</th><th class="num">Retail</th></tr></thead>
        <tbody>${rec.lines.map(l => `<tr><td><span class="rms-mono">${l.style}</span> ${esc(l.desc)}</td><td>${l.kind} · ${l.detail}</td><td class="num">${int(l.units)}</td><td class="num">${money(l.cost)}</td><td class="num">${money(l.retail)}</td></tr>`).join('')}
          <tr class="is-total"><td>Total</td><td></td><td class="num">${int(rec.units)}</td><td class="num">${money(rec.cost)}</td><td class="num">${money(rec.retail)}</td></tr></tbody>
      </table></div>`;
    $('doneDialog').showModal();
    $('doneDialog').querySelector('.rms-copy button').focus();
  }
  $('doneDialog').addEventListener('close', () => { state = blank(); resetForm(); });
  $('anotherBtn').addEventListener('click', () => $('doneDialog').close());
  $('discardYes').addEventListener('click', () => { $('discardDialog').close(); const no = state.poNo; state = blank(); state.poNo = no; resetForm(); toast('Draft discarded'); });

  /* ------------------------------------------------------------ Draft (header + lines together, PO-7) */
  const FIELDS = ['poType', 'dept', 'notBefore', 'notAfter', 'otbEow', 'location', 'purchaseType', 'shipMethod', 'factory',
    'dischargePort', 'ladingPort', 'agent', 'needDate', 'instructions', 'wsRetail', 'routeNote'];
  const isEmpty = () => !state.supplierId && !state.pp.length && !state.bulk.length && !FIELDS.some(f => !AUTO[f] && $(f).value);
  function save() {
    if (loading) return;
    FIELDS.forEach(f => { state.values[f] = $(f).value; });
    if (isEmpty()) { try { localStorage.removeItem(DRAFT_KEY); } catch (e) {} $('draftStatus').textContent = 'New draft'; return; }
    state.saved = Date.now();
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(state)); } catch (e) {}
    const tm = new Date(state.saved).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    $('draftStatus').innerHTML = `${icon('check', 'width="14" height="14"')} Draft saved ${tm} <button type="button" class="rms-link" id="discardBtn">Discard draft</button>`;
  }
  function load(d) {
    loading = true;
    state = Object.assign(blank(), d);
    FIELDS.forEach(f => {
      const v = (state.values || {})[f];
      if (DATE_IDS.includes(f)) dp[f].set(v ? date.parse(v) || null : null);
      else if (v !== undefined) $(f).value = v;
      else if ($(f).tagName === 'SELECT') $(f).selectedIndex = 0; else $(f).value = '';
    });
    const s = supplier(); $('supplier').value = s ? `${s.id} · ${s.name}` : '';
    loading = false;
  }
  function resetForm() {
    attempted = false; touched.clear();
    const keep = state; load({ poNo: keep.poNo, route: { buyer: true, planner: true } });
    ['location', 'dischargePort'].forEach(id => applyAuto(id, true));
    $('agent').value = ''; $('instructions').value = '';
    renderLines(); refresh();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  /* ------------------------------------------------------------ Demo: sample Order Form */
  $('fillDemo').addEventListener('click', () => {
    const no = state.poNo; state = blank(); state.poNo = no; resetForm();
    loading = true;
    setSupplier('100457');
    $('poType').value = 'STD'; $('dept').value = '201';
    dp.notBefore.set(date.parse('02/02/2027')); dp.notAfter.set(date.parse('02/16/2027'));
    $('purchaseType').value = 'S10'; $('shipMethod').value = '10'; $('factory').value = FACTORIES[0]; $('ladingPort').value = PORTS[0];
    dp.needDate.set(date.parse('01/26/2027'));
    loading = false;
    ['otbEow', 'location', 'dischargePort', 'agent', 'instructions'].forEach(id => applyAuto(id, true));
    const pack = (colour, qty) => ({ colour, inseam: '', units: { XS: '1', S: '2', M: '3', L: '3', XL: '2', XXL: '1' }, qty });
    state.pp = [{ style: 'ST-21901', pi: null, packs: [pack('410', '40'), pack('001', '30')] }];
    state.bulk = [{ style: 'ST-21902', total: '600', mode: 'pct', cw: { 100: '40', '001': '40', 650: '20' }, sw: { '|XS': '1', '|S': '2', '|M': '3', '|L': '3', '|XL': '2', '|XXL': '1' } }];
    $('wsRetail').value = '42456.00';
    renderLines(); refresh();
    toast('Filled from sample Order Form');
  });

  /* ------------------------------------------------------------ Init */
  function init() {
    const d = read(DRAFT_KEY);
    if (d) { load(d); renderLines(); refresh(); }
    else { state = blank(); resetForm(); }
    const want = new URLSearchParams(location.search).get('style');
    if (want && styleOf(want) && !state.pp.some(l => l.style === want) && !state.bulk.some(l => l.style === want)) {
      addLine('pp', styleOf(want), true);
      toast(`${want} added to pre-packs`);
      const u = new URL(location.href); u.searchParams.delete('style'); history.replaceState(null, '', u.pathname + u.search); /* drop ?style= only */
    }
  }
  init();
  addEventListener('pageshow', e => { if (e.persisted) init(); });
})();
