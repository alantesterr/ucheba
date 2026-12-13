/* «Учёба» как приложение: сначала сеть (всегда свежая версия), без сети — то, что уже открывал (кэш).
   Чужие адреса (GitHub API для переноса прогресса и т. п.) не трогаем. */
var CACHE = 'ucheba-v1';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (/\.mp4$/.test(u.pathname)) return;   /* видео (kursy/video) не кэшируем: большие и идут кусками */
  e.respondWith(fetch(r).then(function (res) {
    if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(r, copy); }); }
    return res;
  }).catch(function () {
    return caches.match(r).then(function (m) { return m || caches.match(r, { ignoreSearch: true }); }).then(function (m) { return m || (r.mode === 'navigate' ? caches.match('./', { ignoreSearch: true }) : Response.error()); });
  }));
});
