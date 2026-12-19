/* my-ai-studio service worker — تحديث تلقائي + أوفلاين */
const BUILD = "2026-12-19-v16";
const CACHE_NAME = "my-ai-studio-" + BUILD;
const PAGE_URL = new URL("./index.html", self.location.href).href;
const SCOPE_PATH = new URL("./", self.location.href).pathname;
const NET_TIMEOUT_MS = 7000;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.add(new Request(PAGE_URL, { cache: "reload" })))
      .catch(() => {})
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

function fetchWithTimeout(request) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), NET_TIMEOUT_MS);
    fetch(request).then(
      (response) => { clearTimeout(timer); resolve(response); },
      (error) => { clearTimeout(timer); reject(error); }
    );
  });
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || request.mode !== "navigate") return;

  const requestURL = new URL(request.url);
  if (requestURL.origin !== self.location.origin || !requestURL.pathname.startsWith(SCOPE_PATH)) return;

  event.respondWith((async () => {
    try {
      const response = await fetchWithTimeout(request);
      if (response && response.ok) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(PAGE_URL, response.clone());
      }
      return response;
    } catch (error) {
      const cached = await caches.match(PAGE_URL);
      if (cached) return cached;
      return new Response("Open this page once while online to save the offline copy.", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" }
      });
    }
  })());
});
