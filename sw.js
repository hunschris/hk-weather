/* 香港天氣 — Web Push service worker */
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function (e) {
  var data = {};
  try { data = e.data ? e.data.json() : {}; } catch (err) {
    data = { title: '香港天氣警告', body: e.data ? e.data.text() : '' };
  }
  var title = data.title || '香港天氣警告';
  e.waitUntil(self.registration.showNotification(title, {
    body: data.body || '',
    icon: 'apple-touch-icon.png',
    badge: 'apple-touch-icon.png',
    lang: 'zh-Hant-HK',
    tag: 'hk-weather-warning',
    renotify: true,
    data: { url: data.url || './' }
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if ('focus' in list[i]) return list[i].focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow(url);
    })
  );
});

/* 網頁永遠拎最新版，避免主畫面 app 開返舊版 */
self.addEventListener('fetch', function (e) {
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request, { cache: 'no-store' }).catch(function () { return fetch(e.request); }));
  }
});
