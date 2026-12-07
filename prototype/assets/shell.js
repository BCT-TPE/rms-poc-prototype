/* RMS POC · shared shell: sidebar, top bar, theme switch, toast, copy.
   Pages call RMS.shell({ active: 'new-style', crumbs: [...] }). */
(function () {
  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    file: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    tag: '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    palette: '<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7" r="1"/><circle cx="16" cy="10" r="1"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>',
    pin: '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    chart: '<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 3 3 5-6"/>',
    shield: '<path d="M12 3 4 6v6c0 4.5 3.4 8.2 8 9 4.6-.8 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.5"/>',
    error: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16v.5"/>',
    sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    chevL: '<path d="m15 6-6 6 6 6"/>',
    chevR: '<path d="m9 6 6 6-6 6"/>',
    send: '<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>'
  };
  const icon = (name, attrs = '') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${attrs}>${ICONS[name] || ''}</svg>`;

  /* iFix navigation, kept in iFix order. "Create" group is new (CHANGELOG C-02).
     Items not built in this prototype are disabled (not hidden) so the iFix IA stays visible.
     Batch 5 (C-33): Home, Merchandise Hierarchy, Item Search, Approvals and AI Audit are built; the Approvals count is live. */
  const NAV = [
    { id: 'home', label: 'Home', icon: 'home', href: '01-Home.html' },
    { group: 'Create' },
    { id: 'new-style', label: 'New style', icon: 'plus', href: '14-Create-Style.html' },
    { id: 'new-po', label: 'New purchase order', icon: 'file', href: '15-Purchase-Order.html' },
    { group: 'Maintain' },
    { id: 'hier', label: 'Merchandise Hierarchy', icon: 'layers', href: '02-Merchandise-Hierarchy.html', sub: true },
    { id: 'uda', label: 'UDAs & UDA Values', icon: 'tag', off: true, sub: true },
    { id: 'diffs', label: 'Diffs', icon: 'palette', off: true, sub: true },
    { id: 'diffg', label: 'Diff Groups & Ranges', icon: 'layers', off: true, sub: true },
    { id: 'buyers', label: 'Buyers', icon: 'users', off: true, sub: true },
    { id: 'loc', label: 'Location Traits', icon: 'pin', off: true, sub: true },
    { group: 'Work' },
    { id: 'search', label: 'Item Search', icon: 'search', href: '08-Item-Search.html' },
    { id: 'reports', label: 'Reports', icon: 'chart', off: true },
    { id: 'approvals', label: 'Approvals', icon: 'checkCircle', href: '16-Approvals.html', count: () => window.RMS_DATA ? window.RMS_DATA.REC.pendingCount() : 0 },
    { id: 'audit', label: 'AI Audit', icon: 'shield', href: '13-AI-Audit.html' },
    { group: 'Design system' },
    { id: 'components', label: 'Components', icon: 'palette', href: '00-Components.html' }
  ];

  const THEME_KEY = 'rms.theme';
  /* 'rms' (default) = Maurices RMS look; 'brand' = Maurices web; 'ifix' = iFix look. Same logic as theme-boot.js */
  const getTheme = () => { let t; try { t = localStorage.getItem(THEME_KEY); } catch (e) {} return t === 'ifix' || t === 'brand' ? t : 'rms'; };
  const applyTheme = t => {
    document.documentElement.setAttribute('data-theme', t === 'rms' ? 'brand' : t);
    if (t === 'rms') document.documentElement.setAttribute('data-look', 'rms'); else document.documentElement.removeAttribute('data-look');
    document.querySelectorAll('[data-theme-btn]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.themeBtn === t)));
  };
  applyTheme(getTheme());
  const syncTheme = () => applyTheme(getTheme());
  addEventListener('pageshow', e => { if (e.persisted) syncTheme(); });
  addEventListener('storage', e => { if (e.key === THEME_KEY) syncTheme(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) syncTheme(); });

  let lastOpts = null;
  function shell(opts) {
    lastOpts = opts;
    const side = document.getElementById('rms-side');
    const top = document.getElementById('rms-top');
    if (side) {
      side.innerHTML = `
        <div class="rms-brand">
          <img class="rms-brand-logo" src="assets/brand/maurices-logo.svg" alt="maurices"><!-- C-40: official logo from maurices.com -->
          <span class="rms-brand-sub">RMS · POC</span>
        </div>
        <nav class="rms-nav" aria-label="Main">
          ${NAV.map(n => n.group
            ? `<div class="rms-nav-label">${n.group}</div>`
            : `<a ${n.off ? 'aria-disabled="true" tabindex="-1" data-tip="' + (n.tip || 'iFix screen · not in this prototype yet') + '"' : `href="${n.href}"`}
                  class="${n.sub ? 'is-sub' : ''} ${opts.active === n.id ? 'is-active' : ''}"
                  ${opts.active === n.id ? 'aria-current="page"' : ''}>
                 ${icon(n.icon)}<span>${n.label}</span>${(() => { const c = typeof n.count === 'function' ? n.count() : n.count; return c ? `<span class="rms-nav-count" aria-label="${c} pending">${c}</span>` : ''; })()}
               </a>`).join('')}
        </nav>
        <div class="rms-side-foot"><strong>Sample data · Local POC</strong>No RMS, Oracle or AI connection. Changes are saved in this browser only.</div>`;
    }
    if (top) {
      const crumbs = opts.crumbs || [];
      top.innerHTML = `
        <nav class="rms-crumbs" aria-label="Breadcrumb">
          ${crumbs.map((c, i) => i === crumbs.length - 1 ? `<span aria-current="page">${c}</span>` : `<span>${c}</span><span aria-hidden="true">›</span>`).join('')}
        </nav>
        <div class="rms-top-right">
          <div class="rms-theme">
            <span>Theme <span class="rms-tag rms-tag--tbc">proposal</span></span>
            <div class="rms-seg" role="group" aria-label="Theme">
              <button type="button" data-theme-btn="rms">Maurices RMS</button>
              <button type="button" data-theme-btn="brand">Maurices web</button>
              <button type="button" data-theme-btn="ifix">iFix</button>
            </div>
          </div>
          <div class="rms-user"><span class="rms-avatar" aria-hidden="true">J</span><span>Jen · Product Ops Coordinator</span></div>
        </div>`;
      top.querySelectorAll('[data-theme-btn]').forEach(b => b.addEventListener('click', () => {
        try { localStorage.setItem(THEME_KEY, b.dataset.themeBtn); } catch (e) {}
        applyTheme(b.dataset.themeBtn);
      }));
      applyTheme(getTheme());
    }
  }

  function toast(msg, kind = 'check') {
    let box = document.querySelector('.rms-toasts');
    if (!box) { box = document.createElement('div'); box.className = 'rms-toasts'; box.setAttribute('role', 'status'); document.body.appendChild(box); }
    const t = document.createElement('div');
    t.className = 'rms-toast';
    t.innerHTML = icon(kind) + `<span>${msg}</span>`;
    box.appendChild(t);
    setTimeout(() => t.remove(), 3200);
  }

  async function copy(text, label) {
    try { await navigator.clipboard.writeText(text); }
    catch (e) {
      const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (_) {} ta.remove();
    }
    toast(`Copied ${label || text}`);
  }

  /* Combobox: search a list by code or name. Keyboard ↑ ↓ Enter Esc Tab.
     Mouse hover moves the highlight (only one row is ever highlighted).
     Opens upward when there isn't room below. items() → [{ key, name, tag?, ref }] */
  function combo({ input, list, items, label, onPick }) {
    let active = -1, shown = [];
    const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    const hl = (s, q) => { const i = s.toLowerCase().indexOf(q.toLowerCase()); return !q || i < 0 ? esc(s) : esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + q.length)) + '</mark>' + esc(s.slice(i + q.length)); };
    function paint() {
      list.querySelectorAll('[data-i]').forEach(li => li.setAttribute('aria-selected', String(+li.dataset.i === active)));
      input.setAttribute('aria-activedescendant', active >= 0 ? `${list.id}-${active}` : '');
      const cur = list.querySelector(`[data-i="${active}"]`); if (cur) cur.scrollIntoView({ block: 'nearest' });
    }
    function open() {
      const q = input.value.trim();
      shown = items().filter(it => !q || it.key.startsWith(q) || it.name.toLowerCase().includes(q.toLowerCase())).slice(0, 8);
      list.innerHTML = shown.length
        ? shown.map((it, i) => `<li class="rms-option" role="option" id="${list.id}-${i}" data-i="${i}" aria-selected="false"><span class="rms-mono">${hl(it.key, q)}</span><span>${hl(it.name, q)}</span>${it.tag || ''}</li>`).join('')
        : `<li class="rms-option-empty">No ${label} matches “${esc(q)}”.</li>`;
      list.hidden = false; input.setAttribute('aria-expanded', 'true');
      const r = input.getBoundingClientRect(), bar = document.querySelector('.rms-actionbar');
      const bottom = bar ? bar.getBoundingClientRect().top : innerHeight;
      list.classList.toggle('is-up', bottom - r.bottom < Math.min(list.scrollHeight, 260) + 8 && r.top > bottom - r.bottom);
      paint();
    }
    function close() { list.hidden = true; input.setAttribute('aria-expanded', 'false'); active = -1; }
    input.addEventListener('focus', () => { active = -1; /* jumped here from an error: don't cover other errors with the list */ if (input.dataset.quiet) { delete input.dataset.quiet; return; } open(); });
    input.addEventListener('click', () => { if (list.hidden) { active = -1; open(); } }); /* already focused (after Esc or an error jump): a click still opens */
    input.addEventListener('input', () => { active = 0; open(); if (!shown.length) active = -1; });
    input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (list.hidden) open(); active = Math.min(active + 1, shown.length - 1); paint(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); active = Math.max(active - 1, 0); paint(); }
      else if (e.key === 'Enter') { if (!list.hidden && shown[active]) { e.preventDefault(); onPick(shown[active]); close(); } }
      else if (e.key === 'Escape') { if (!list.hidden) { e.stopPropagation(); close(); } }
      else if (e.key === 'Tab') { if (!list.hidden && shown[active] && input.value.trim()) onPick(shown[active]); close(); }
    });
    list.addEventListener('mousemove', e => { const li = e.target.closest('[data-i]'); if (li && +li.dataset.i !== active) { active = +li.dataset.i; paint(); } });
    list.addEventListener('mousedown', e => {
      const li = e.target.closest('[data-i]'); if (!li) return;
      e.preventDefault(); onPick(shown[+li.dataset.i]); close();
    });
    input.addEventListener('blur', () => setTimeout(close, 0));
  }

  /* Re-draw the sidebar after a record changes (e.g. the Approvals count) */
  const refreshNav = () => { if (lastOpts) shell(lastOpts); };
  window.RMS = { icon, shell, toast, copy, combo, refreshNav };
})();
