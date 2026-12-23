// Moving progress between the old and new addresses (lib/services/move_site.dart):
// keep what the other address sent for the app, and clean the address bar.
try {
  var arrived = location.hash.indexOf('#move=') === 0 ? location.hash.slice(6) : null;
  var asked = /[?&]move=1(&|$)/.test(location.search);
  if (arrived) sessionStorage.setItem('qh.move', arrived);
  if (asked) sessionStorage.setItem('qh.moveAsk', '1');
  if (arrived || asked) history.replaceState(null, '', location.pathname);
} catch (e) {}

// Offline support: cache the app after the first visit.
// Updates: an app saved to the iPhone home screen is resumed, not
// reopened, so it never looked for a new version. Look each time it comes
// to the front, and when a new version takes over right then, reload into
// it (progress is saved on the phone, so nothing is lost).
if ('serviceWorker' in navigator) {
  // Set after the first visit: a new version arriving on the very first
  // visit (just caching the app) needs no reload.
  var seenBefore = false;
  try { seenBefore = localStorage.getItem('qh.seen') === '1'; localStorage.setItem('qh.seen', '1'); } catch (e) {}
  var shownAt = Date.now();
  var reloading = false;
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('qh-sw.js', { updateViaCache: 'none' }).catch(function () {});
  });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'visible') return;
    shownAt = Date.now();
    navigator.serviceWorker.getRegistration().then(function (reg) {
      if (reg) return reg.update();
    }).catch(function () {});
  });
  navigator.serviceWorker.addEventListener('controllerchange', function () {
    // Not on the very first visit, and not in the middle of use.
    if (!seenBefore || reloading || Date.now() - shownAt > 30000) return;
    // At most one such reload a minute, so it can never loop.
    try {
      var last = +sessionStorage.getItem('qh.reloaded') || 0;
      if (Date.now() - last < 60000) return;
      sessionStorage.setItem('qh.reloaded', String(Date.now()));
    } catch (e) { return; }
    reloading = true;
    window.location.reload();
  });
}
window.addEventListener('flutter-first-frame', function () {
  var s = document.getElementById('splash'); if (s) s.remove();
});
