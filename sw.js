"use strict";
// Only a generic offline message is cached. Never cache student records,
// live statistics, gallery, QR images or Google Apps Script responses.
const CACHE_PREFIX = "espbt-sktl-pwa-";
const CACHE_NAME = CACHE_PREFIX + "offline-v1";
const scopeURL = new URL(self.registration.scope);
const offlineURL = new URL("offline.html", scopeURL).href;
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.add(new Request(offlineURL, {cache:"reload"}));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const req = event.request;
  const url = new URL(req.url);
  // Do not intercept API calls, non-GET requests, QR scanners or other origins.
  if (req.method !== "GET" || req.mode !== "navigate" || url.origin !== scopeURL.origin) return;
  if (url.pathname !== scopeURL.pathname && url.pathname !== new URL("index.html",scopeURL).pathname) return;
  // Always request the current dashboard. The service worker never stores it.
  event.respondWith(fetch(req, {cache:"no-cache"}).catch(async () => {
    const cache = await caches.open(CACHE_NAME);
    return await cache.match(offlineURL) || new Response("Tiada sambungan internet. Sila cuba semula.", {headers:{"Content-Type":"text/plain; charset=utf-8"},status:503});
  }));
});
