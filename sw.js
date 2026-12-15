const CACHE = "seventask-calculator-shell-1.18.89";
const CORE = ["./", "./calculator", "./calculator-core.js?v=web-ai-gemini-audio-1.18.65", "./mobile-settings.js?v=web-settings-anchor-2026-12-02", "./ai/web-mode.js?v=web-ai-gemini-audio-1.18.65", "./ai/offline-commands.js?v=web-ai-gemini-audio-1.18.65", "./ai/offline-voice.js?v=web-ai-gemini-audio-1.18.65", "./ai/calculator-ai-client.js?v=web-ai-gemini-audio-1.18.65", "./ai/assistant-demo.js?v=web-ai-gemini-audio-1.18.65", "./install", "./privacy-policy.html", "./manifest.webmanifest", "./icon.svg", "./assets/fonts/fjalla-one-latin.woff2"];
const SHELL_PREFIX = "seventask-calculator-shell-";

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(CORE.map(async path => {
      const request = new Request(path, { cache: "no-store" });
      const response = await fetch(request);
      if (!response.ok) throw new Error(`Core asset unavailable: ${path} (${response.status})`);
      await cache.put(request, response);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(SHELL_PREFIX) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/api' || url.pathname.startsWith('/api/')) return;
  if (url.pathname.startsWith("/downloads/") || /\/(?:release|mobile-update)\.json$/.test(url.pathname)) return;
  if (request.destination === "font" || request.destination === "image") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok) event.waitUntil(cache.put(request, response.clone()).catch(() => {}));
      return response;
    })());
    return;
  }
  event.respondWith((async () => {
    try {
      const response = await fetch(request, { cache: "no-store" });
      if (response.ok && !/no-store|private/i.test(response.headers.get('Cache-Control') || '')) {
        const copy = response.clone();
        event.waitUntil(caches.open(CACHE).then(cache => cache.put(request, copy)).catch(() => {}));
      }
      return response;
    } catch (error) {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(request);
      if (cached) return cached;
      if (request.mode === "navigate") {
        const isCalculator = /^\/calculator(?:\.html)?\/?$/.test(url.pathname);
        const isHome = url.pathname === "/" || url.pathname === "/index.html";
        if (isCalculator || isHome) {
          const fallback = await cache.match(isCalculator ? "./calculator" : "./");
          if (fallback) return fallback;
        }
        return new Response("This page is unavailable offline. Reconnect and try again.", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
        });
      }
      return Response.error();
    }
  })());
});
