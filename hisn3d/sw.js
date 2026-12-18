// أوفلاين: index.html من الشبكة الأول (عشان التحديث التلقائي يشتغل)، ولو مفيش نت من الكاش.
var CACHE = 'hisn3d-v1';
var ASSETS = ['./', './index.html'];

self.addEventListener('install', function (e) {
    e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
    e.waitUntil(caches.keys().then(function (keys) {
        return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
    }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
    var req = e.request;
    if (req.method !== 'GET') return;
    var url = req.url || '';
    // version.json لازم يبقى من الشبكة دايمًا
    if (url.indexOf('version.json') >= 0) {
        e.respondWith(fetch(req, { cache: 'no-store' }).catch(function () { return new Response('{}', { headers: { 'Content-Type': 'application/json' } }); }));
        return;
    }
    var isPage = req.mode === 'navigate' || url.indexOf('index.html') >= 0 || url.slice(-1) === '/';
    if (isPage) {
        // شبكة أولًا، وكاش لو مفيش نت
        e.respondWith(
            fetch(req, { cache: 'no-store' }).then(function (res) {
                var copy = res.clone();
                caches.open(CACHE).then(function (c) { c.put(req, copy); });
                return res;
            }).catch(function () {
                return caches.match(req).then(function (hit) { return hit || caches.match('./index.html'); });
            })
        );
        return;
    }
    e.respondWith(caches.match(req).then(function (hit) { return hit || fetch(req); }));
});
