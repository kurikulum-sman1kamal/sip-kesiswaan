/* sw.js — service worker SIP-Kesiswaan.
   Hanya menyimpan ASET STATIS. Permintaan ke script.google.com (API) TIDAK PERNAH disentuh/di-cache. */
var VERSI = 'sip-kesiswaan-v1.1.0';
var ASET = ['./', './index.html', './manifest.json', './css/app.css?v=1.1.0', './css/tw.css?v=1.1.0', './fonts/inter-latin.woff2',
  './js/config.js?v=1.1.0', './js/icons.js?v=1.1.0', './js/api.js?v=1.1.0', './js/ui.js?v=1.1.0', './js/router.js?v=1.1.0',
  './js/xlsx-mini.js?v=1.1.0', './js/impor-excel.js?v=1.1.0', './js/hal-dashboard.js?v=1.1.0', './js/hal-master.js?v=1.1.0', './js/hal-sensitif.js?v=1.1.0', './js/hal-laporan.js?v=1.1.0',
  './js/hal-pengaturan.js?v=1.1.0', './js/hal-siswa.js?v=1.1.0', './js/app.js?v=1.1.0', './icons/icon-192.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSI).then(function (c) { return Promise.all(ASET.map(function (u) { return c.add(u).catch(function () { }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== VERSI; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('message', function (e) { if (e.data === 'ambil-alih') self.skipWaiting(); });
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin) return;            // API Google & pihak ketiga: biarkan langsung ke jaringan
  if (r.mode === 'navigate') {                                                     // halaman: jaringan dulu, cadangan offline
    e.respondWith(fetch(r).then(function (res) { var c = res.clone(); caches.open(VERSI).then(function (ch) { ch.put('./index.html', c); }); return res; }).catch(function () { return caches.match('./index.html'); }));
    return;
  }
  e.respondWith(caches.match(r).then(function (hit) {                              // aset: cache dulu, segarkan di latar
    var jar = fetch(r).then(function (res) { if (res && res.ok) { var c = res.clone(); caches.open(VERSI).then(function (ch) { ch.put(r, c); }); } return res; }).catch(function () { return hit; });
    return hit || jar;
  }));
});
