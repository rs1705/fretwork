// Loaded by the generated service worker (workbox importScripts).
// When a NEW version replaces an older one, reload every open copy of the app so people see the
// update straight away instead of the old cached copy. On a first install nothing is reloaded.
let replacingOlderVersion = false;
self.addEventListener('install', () => {
  replacingOlderVersion = !!self.registration.active;
});
self.addEventListener('activate', (event) => {
  if (!replacingOlderVersion) return;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) =>
      Promise.all(windows.map((w) => w.navigate(w.url).catch(() => undefined))),
    ),
  );
});
