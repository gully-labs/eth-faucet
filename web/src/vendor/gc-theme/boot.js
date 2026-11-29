/* gc-theme boot (gully-ops sites/_shared/gc-theme): sets <html data-theme> before first paint. A classic script in
   <head>, no defer, served from 'self' (no inline script, no CSP hash). Same key and rules as gullychain.xyz:
   Dark default; ?theme=dark|light|system wins for that visit; else the saved choice (localStorage gullychain-theme). */
(function () {
  var d = document.documentElement, q = null, pref = 'dark';
  try { q = new URLSearchParams(location.search).get('theme'); } catch (e) {}
  try { pref = q || localStorage.getItem('gullychain-theme') || 'dark'; } catch (e) { pref = q || 'dark'; }
  if (pref !== 'light' && pref !== 'system') pref = 'dark';
  var t = pref === 'system' ? (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : pref;
  d.setAttribute('data-theme', t); d.setAttribute('data-pref', pref);
  if (pref === 'system' && window.matchMedia) {
    try { matchMedia('(prefers-color-scheme: light)').addEventListener('change', function (e) {
      if (d.getAttribute('data-pref') === 'system') d.setAttribute('data-theme', e.matches ? 'light' : 'dark'); }); } catch (e) {}
  }
})();
