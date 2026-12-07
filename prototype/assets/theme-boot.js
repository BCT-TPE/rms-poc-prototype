/* RMS POC · set the theme before first paint (no flash). Same logic as shell.js applyTheme.
   'rms' = Maurices RMS look (default since 2026-12-07):
   colours from [data-theme="brand"], shapes from the html[data-look="rms"] block at the end of design-system/project/components/bundle.css. */
(function () {
  var t; try { t = localStorage.getItem('rms.theme'); } catch (e) {}
  if (t !== 'ifix' && t !== 'brand') t = 'rms';
  var h = document.documentElement;
  h.setAttribute('data-theme', t === 'rms' ? 'brand' : t);
  if (t === 'rms') h.setAttribute('data-look', 'rms'); else h.removeAttribute('data-look');
})();
