// CÍDIKS Comunidad · lectura sin conexión. Alcance: solo /comunidad/ (no afecta al resto del sitio).
// Páginas: red primero (contenido fresco) y copia guardada si no hay conexión.
// Recursos con hash (/assets/), marca e imágenes: caché primero.
// Para retirarlo: sustituir este archivo por uno que llame a self.registration.unregister().
const CACHE = "cidiks-aprende-v1";
const OFFLINE_HTML =
  '<!doctype html><html lang="es-MX"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Sin conexión | CÍDIKS Comunidad</title><body style="font-family:system-ui,sans-serif;max-width:36rem;margin:3rem auto;padding:0 1rem;line-height:1.6;color:#202925;background:#F4F1E8"><h1>Sin conexión</h1><p>Esta página todavía no está guardada en tu teléfono. Las misiones que ya abriste sí funcionan sin internet.</p><p><a href="/comunidad/" style="color:#244C3B">Volver a Aprende</a></p></body></html>';

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("cidiks-aprende-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const isStatic = (path) =>
  path.startsWith("/assets/") || path.startsWith("/brand/") || path.startsWith("/favicon");

async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch {
    const cached = (await cache.match(request, { ignoreSearch: true, ignoreVary: true })) || (await cache.match(new URL(request.url).pathname));
    return cached || new Response(OFFLINE_HTML, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request, { ignoreVary: true });
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === "navigate" && url.pathname.startsWith("/comunidad/")) event.respondWith(networkFirst(request));
  else if (isStatic(url.pathname)) event.respondWith(cacheFirst(request));
});

self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || data.type !== "cache-urls" || !Array.isArray(data.urls)) return;
  const urls = data.urls
    .filter((u) => typeof u === "string" && u.startsWith("/") && !u.startsWith("//"))
    .filter((u) => u.startsWith("/comunidad/") || isStatic(u))
    .slice(0, 60);
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      Promise.all(
        urls.map(async (u) => {
          if (await cache.match(u, { ignoreVary: true })) return;
          try {
            const response = await fetch(u, { credentials: "same-origin" });
            if (response.ok) await cache.put(u, response);
          } catch {
            /* se reintenta en la próxima visita */
          }
        }),
      ),
    ),
  );
});
