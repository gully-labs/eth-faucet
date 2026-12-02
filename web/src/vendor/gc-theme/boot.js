/* gc-theme boot: sets <html data-theme> before first paint. A classic script in
   <head>, no defer, served from 'self' (no inline script, no CSP hash). Same key and rules as gullychain.xyz:
   Dark default; ?theme=dark|light|system wins for that visit; else the shared choice (cookie gullychain-theme on
   Domain=.gullychain.xyz, set by gc-nav's theme button on any Gully Chain site), else this site's saved one (localStorage
   gullychain-theme; the only source on hosts outside gullychain.xyz, e.g. gullyscan.xyz). */
(function () {
  var d = document.documentElement, q = null, c = null, pref = 'dark';
  try { q = new URLSearchParams(location.search).get('theme'); } catch (e) {}
  try { c = (document.cookie.match(/(?:^|;\s*)gullychain-theme=(dark|light|system)(?:;|$)/) || [])[1] || null; } catch (e) {}
  try { pref = q || c || localStorage.getItem('gullychain-theme') || 'dark'; } catch (e) { pref = q || c || 'dark'; }
  if (pref !== 'light' && pref !== 'system') pref = 'dark';
  var t = pref === 'system' ? (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : pref;
  d.setAttribute('data-theme', t); d.setAttribute('data-pref', pref);
  if (pref === 'system' && window.matchMedia) {
    try { matchMedia('(prefers-color-scheme: light)').addEventListener('change', function (e) {
      if (d.getAttribute('data-pref') === 'system') d.setAttribute('data-theme', e.matches ? 'light' : 'dark'); }); } catch (e) {}
  }
})();
