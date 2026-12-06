var V = 'rudin-460f07a2c6';
var CORE = ['./', 'index.html', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
var AUDIO = ["voz/p0-e665b1cf.bin", "voz/p1-e665b1cf.bin", "voz/p2-e665b1cf.bin"];
function fresh(u) { return new Request(u, { cache: 'reload' }); }
self.addEventListener('install', function (e) { self.skipWaiting(); e.waitUntil(caches.open(V).then(function (c) { return c.addAll(CORE.map(fresh)); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () {
    return caches.open(V).then(function (c) { AUDIO.forEach(function (u) { c.match(u).then(function (r) { if (!r) c.add(fresh(u)).catch(function () {}); }); }); });
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || req.url.indexOf(self.location.origin) !== 0) return;
  var isPage = req.mode === 'navigate' || /\/(index\.html)?(\?.*)?$/.test(req.url) || /manifest\.json/.test(req.url);
  if (isPage) {
    e.respondWith(fetch(req, { cache: 'no-store' }).then(function (resp) { if (resp && resp.status === 200) { var cp = resp.clone(); caches.open(V).then(function (c) { c.put(req, cp); }); } return resp; })
      .catch(function () { return caches.match(req, { ignoreSearch: true }).then(function (r) { return r || caches.match('index.html'); }); }));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (r) { return r || fetch(req).then(function (resp) { if (resp && resp.status === 200) { var cp = resp.clone(); caches.open(V).then(function (c) { c.put(req, cp); }); } return resp; }); }));
});
