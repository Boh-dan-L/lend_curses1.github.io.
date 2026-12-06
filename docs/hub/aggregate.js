/* First-party aggregate counters; separate from Google Analytics and consent storage. */
(() => {
  const endpoint = document.currentScript?.dataset.endpoint;
  if (!endpoint) return;
  const address = new URL(endpoint, window.location.origin);
  if (address.protocol !== 'https:' || address.pathname !== '/v1/count' ||
      address.search || address.hash || address.username || address.password) return;
  const note = document.querySelector?.('[data-counter-note]');
  if (note) note.hidden = false;
  const q = new URL(window.location.href).searchParams;
  const aliases = {ig:'instagram', instagram:'instagram', tiktok:'tiktok'};
  const key = q.get('utm_source')?.toLowerCase();
  const source = q.get('utm_medium') === 'social' && Object.hasOwn(aliases, key) ? aliases[key] : 'other';
  function count(kind) {
    fetch(address.href,{
      method:'POST', mode:'cors', credentials:'omit', keepalive:true, referrerPolicy:'no-referrer',
      headers:{'Content-Type':'text/plain;charset=UTF-8'}, body:'v1:'+source+':'+kind
    }).catch(() => {});
  }
  let counted = false;
  function trackView() {
    if (counted || document.visibilityState !== 'visible') return;
    counted = true;
    count('view');
  }
  trackView();
  document.addEventListener('visibilitychange', trackView);
  document.addEventListener('click',(e)=>{
    if (!e.isTrusted || e.defaultPrevented) return;
    const name = e.target.closest?.('a[data-link]')?.dataset.link;
    if (name==='knee') count('course');
    if (name==='consultation') count('consultation');
  });
})();
