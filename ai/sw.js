const CACHE_NAME = "my-ai-studio-v1";
const PAGE_URL = new URL("./index.html", self.location.href).href;
const SCOPE_PATH = new URL("./", self.location.href).pathname;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.add(new Request(PAGE_URL, { cache: "reload" })))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith("my-ai-studio-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || request.mode !== "navigate") return;

  const requestURL = new URL(request.url);
  if (requestURL.origin !== self.location.origin || !requestURL.pathname.startsWith(SCOPE_PATH)) return;

  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.ok) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(PAGE_URL, response.clone());
      }
      return response;
    } catch {
      const cached = await caches.match(PAGE_URL);
      if (cached) return cached;
      return new Response("Open this page once while online to save the offline copy.", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" }
      });
    }
  })());
});
