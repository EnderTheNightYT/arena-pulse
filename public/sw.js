/* Ars Anima — service worker: juego instalable y jugable sin conexión (campaña individual). */
const VERSION = "aa-v3";
const SHELL = `${VERSION}-shell`, ASSETS = `${VERSION}-assets`;

self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(SHELL).then((c) => c.addAll(["/", "/manifest.webmanifest", "/favicon.ico"]).catch(() => {}))); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const isApi = (u) => u.pathname.startsWith("/api/") || u.pathname.startsWith("/_serverFn") || u.pathname.startsWith("/_server");
self.addEventListener("fetch", (e) => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.protocol === "ws:" || url.protocol === "wss:") return;
  // Servidor de salas, base de datos y funciones de servidor: siempre a la red (si falla, el juego lo gestiona).
  if (url.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname) && !/\.(png|jpg|jpeg|webp|mp3|ogg|wav|json)$/i.test(url.pathname)) return;
  if (isApi(url)) return;
  // Navegación: red primero (siempre la versión nueva), copia guardada si no hay Internet.
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then((r) => { const copy = r.clone(); caches.open(SHELL).then((c) => c.put("/", copy)); return r; }).catch(() => caches.match("/").then((r) => r || caches.match(req))));
    return;
  }
  // Recursos (JS/CSS con hash, imágenes, audio, fuentes): copia guardada primero.
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => {
    if (r && (r.ok || r.type === "opaque")) { const copy = r.clone(); caches.open(ASSETS).then((c) => c.put(req, copy)); }
    return r;
  }).catch(() => hit || Response.error())));
});
