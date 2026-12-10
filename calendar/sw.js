/* Metropolis Calendar — minimal offline service worker (app shell cache). */
var C = "mcal-v3";
var SHELL = ["./", "./index.html", "./app.css?v=3", "./app.js?v=2",
  "../css/metropolis.css?v=57", "../js/metropolis.js?v=45", "./icon-192.png"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(C).then(function (c) { return Promise.all(SHELL.map(function (u) { return c.add(u).catch(function () {}); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.map(function (x) { return x === C ? null : caches.delete(x); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request).then(function (r) {
    return r || fetch(e.request).then(function (res) { var cp = res.clone(); caches.open(C).then(function (c) { c.put(e.request, cp); }); return res; })
      .catch(function () { return caches.match("./index.html"); });
  }));
});
