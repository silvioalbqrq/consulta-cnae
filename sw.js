/* Service worker — cache do shell e da base para uso offline.
   Ao publicar uma nova versão, atualize VERSION junto com <meta name="asset-v">. */
const VERSION = "20261209c";
const SHELL = `confcnae-shell-${VERSION}`;
const DATA = `confcnae-data-${VERSION}`;

/* Shell enxuto no precache; o dados.js (1,46 MB) entra no cache DATA na
   primeira visita (network-first). pdf.min.js/pdf.worker entram em runtime. */
const CORE = [
  "./",
  "./index.html",
  "styles.css?v=" + VERSION,
  "logic.js?v=" + VERSION,
  "assets/app.js?v=" + VERSION,
  "assets/fonts/plus-jakarta-sans-latin.woff2",
  "site.webmanifest",
  "favicon.svg",
  "logo.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL)
      .then((cache) => cache.addAll(CORE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== SHELL && key !== DATA).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    event.respondWith(networkFirst(req, SHELL, "./"));
    return;
  }
  if (url.pathname.endsWith("/dados.js")) {
    event.respondWith(networkFirst(req, DATA, null, SHELL));
    return;
  }
  event.respondWith(cacheFirst(req, SHELL));
});

async function networkFirst(req, cacheName, fallbackUrl, extraCacheName) {
  const cache = await caches.open(cacheName);
  try {
    const res = await fetch(req);
    if (res && res.ok) cache.put(req, res.clone());
    return res;
  } catch (err) {
    let hit = await cache.match(req);
    if (!hit && extraCacheName) {
      const extra = await caches.open(extraCacheName);
      hit = await extra.match(req);
    }
    if (hit) return hit;
    if (fallbackUrl) {
      const fallback = await cache.match(fallbackUrl);
      if (fallback) return fallback;
    }
    return new Response("Sem conexão e sem cópia em cache.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}

async function cacheFirst(req, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res && res.ok) cache.put(req, res.clone());
  return res;
}
