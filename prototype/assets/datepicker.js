/* RMS POC · date field (PO-1: date picker, no fixed typing format).
   Type M/D/YYYY, M/D/YY or MMDDYY (RMS habit, e.g. 120926), or open the calendar (button or Alt+↓).
   Calendar keys: ← → ↑ ↓ day/week, PgUp/PgDn month, Enter pick, Esc close.
   Value: input.dataset.iso = 'YYYY-MM-DD'; display MM/DD/YYYY. */
(function () {
  const { icon } = window.RMS;
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const fromIso = s => { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const fmt = d => d ? `${pad(d.getMonth() + 1)}/${pad(d.getDate())}/${d.getFullYear()}` : '';
  const valid = (y, m, d) => { const t = new Date(y, m - 1, d); return t.getFullYear() === y && t.getMonth() === m - 1 && t.getDate() === d ? t : null; };
  function parse(str) {
    const s = str.trim(); if (!s) return null;
    let m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2}|\d{4})$/);
    if (m) { let y = +m[3]; if (y < 100) y += 2000; return valid(y, +m[1], +m[2]) || undefined; }
    m = s.match(/^(\d{2})(\d{2})(\d{2}|\d{4})$/);           // MMDDYY / MMDDYYYY
    if (m) { let y = +m[3]; if (y < 100) y += 2000; return valid(y, +m[1], +m[2]) || undefined; }
    return undefined;                                        // not a date
  }
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function datepicker(input, { onChange } = {}) {
    const wrap = document.createElement('div'); wrap.className = 'rms-date';
    input.parentNode.insertBefore(wrap, input); wrap.appendChild(input);
    input.setAttribute('placeholder', 'MM/DD/YYYY'); input.setAttribute('autocomplete', 'off');
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'rms-date-btn'; btn.innerHTML = icon('calendar');
    btn.setAttribute('aria-label', 'Open calendar'); btn.tabIndex = -1;   // keyboard users type or use Alt+↓
    wrap.appendChild(btn);
    const pop = document.createElement('div');
    pop.className = 'rms-cal'; pop.hidden = true; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Choose date');
    wrap.appendChild(pop);
    let view = new Date(), focus = null;

    function set(d, silent) {
      input.dataset.iso = d ? iso(d) : '';
      input.value = d ? fmt(d) : '';
      input.dataset.bad = '';
      if (!silent && onChange) onChange(d);
    }
    function render() {
      const y = view.getFullYear(), m = view.getMonth();
      const first = new Date(y, m, 1), start = new Date(y, m, 1 - first.getDay());
      const sel = input.dataset.iso, today = iso(new Date());
      let cells = '';
      for (let i = 0; i < 42; i++) {
        const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i), k = iso(d);
        cells += `<button type="button" class="rms-cal-day${d.getMonth() !== m ? ' is-out' : ''}${k === today ? ' is-today' : ''}" data-d="${k}"
          aria-pressed="${k === sel}" tabindex="${k === iso(focus) ? 0 : -1}" aria-label="${fmt(d)}">${d.getDate()}</button>`;
      }
      pop.innerHTML = `
        <div class="rms-cal-head">
          <button type="button" class="rms-cal-nav" data-nav="-1" aria-label="Previous month">${icon('chevL')}</button>
          <strong>${MONTHS[m]} ${y}</strong>
          <button type="button" class="rms-cal-nav" data-nav="1" aria-label="Next month">${icon('chevR')}</button>
        </div>
        <div class="rms-cal-week">${['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => `<span>${d}</span>`).join('')}</div>
        <div class="rms-cal-grid">${cells}</div>
        <div class="rms-cal-foot"><button type="button" class="rms-reset" data-today>Today</button><button type="button" class="rms-reset" data-clear>Clear</button></div>`;
    }
    function open(focusGrid) {
      focus = fromIso(input.dataset.iso) || new Date();
      view = new Date(focus.getFullYear(), focus.getMonth(), 1);
      render(); pop.hidden = false;
      const r = wrap.getBoundingClientRect(), bar = document.querySelector('.rms-actionbar');
      const bottom = bar ? bar.getBoundingClientRect().top : innerHeight;
      pop.classList.toggle('is-up', bottom - r.bottom < 320 && r.top > bottom - r.bottom);
      if (focusGrid) { const b = pop.querySelector('[tabindex="0"]'); if (b) b.focus(); }
    }
    function close(back) { pop.hidden = true; if (back) input.focus(); }
    function move(days) {
      focus = new Date(focus.getFullYear(), focus.getMonth(), focus.getDate() + days);
      if (focus.getMonth() !== view.getMonth() || focus.getFullYear() !== view.getFullYear()) view = new Date(focus.getFullYear(), focus.getMonth(), 1);
      render(); pop.querySelector('[tabindex="0"]').focus();
    }
    btn.addEventListener('click', () => pop.hidden ? open(true) : close(true));
    input.addEventListener('keydown', e => { if (e.altKey && e.key === 'ArrowDown') { e.preventDefault(); open(true); } });
    input.addEventListener('blur', () => {
      const v = input.value; const d = parse(v);
      if (d === undefined) { input.dataset.iso = ''; input.dataset.bad = '1'; if (onChange) onChange(null); return; }
      if ((d ? iso(d) : '') !== (input.dataset.iso || '') || v !== fmt(d)) set(d);
    });
    pop.addEventListener('click', e => {
      const day = e.target.closest('[data-d]'), nav = e.target.closest('[data-nav]');
      if (day) { set(fromIso(day.dataset.d)); close(true); }
      else if (nav) { view = new Date(view.getFullYear(), view.getMonth() + +nav.dataset.nav, 1); focus = new Date(view); render(); }
      else if (e.target.closest('[data-today]')) { set(new Date()); close(true); }
      else if (e.target.closest('[data-clear]')) { set(null); close(true); }
    });
    pop.addEventListener('keydown', e => {
      const map = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
      if (map[e.key] && e.target.dataset.d) { e.preventDefault(); move(map[e.key]); }
      else if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); const t = new Date(focus); t.setMonth(t.getMonth() + (e.key === 'PageUp' ? -1 : 1)); move(Math.round((t - focus) / 864e5)); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); }
    });
    document.addEventListener('mousedown', e => { if (!pop.hidden && !wrap.contains(e.target)) close(false); });
    return { set: d => set(d, true), get: () => fromIso(input.dataset.iso) };
  }
  window.RMS.datepicker = datepicker;
  window.RMS.date = { iso, fromIso, fmt, parse };
})();
