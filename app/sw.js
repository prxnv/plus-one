// TO PUSH AN UPDATE: change VERSION and NOTES, then upload the app folder again.
const VERSION = "1.3.2";
const NOTES = "Fixed: creating a group. Taps are answered straight away and never make duplicates.";

const CACHE = "shell-" + VERSION;
const FILES = ["./", "style.css", "more.css", "config.js", "avatar.js", "toy.js", "aura.js", "chest.js", "themes.js", "fx.js", "upload.js", "more.js", "app.js", "manifest.webmanifest",
  "inter.woff2", "barlow-condensed-latin-600-normal.woff2", "barlow-condensed-latin-700-normal.woff2", "icon-192.png", "icon-180.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))));
});
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("shell-") && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (u.pathname.includes("/art/")) {   // icon pictures: kept on the phone after the first look. Rename this cache if a picture changes.
    e.respondWith((async () => {
      const c = await caches.open("art-1"), hit = await c.match(e.request); if (hit) return hit;
      const f = await fetch(e.request); if (f.ok) c.put(e.request, f.clone()); return f;
    })()); return;
  }
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(e.request.mode === "navigate" ? "./" : e.request, { ignoreSearch: true });
    return hit || fetch(e.request);
  })());
});
self.addEventListener("message", (e) => {
  if (e.data === "version") e.ports[0].postMessage({ version: VERSION, notes: NOTES });
  if (e.data === "activate") self.skipWaiting();
});
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(d.title || "Plus One", {
    body: d.body || "", tag: d.tag || "plus-one", renotify: true, icon: "icon-192.png", badge: "badge.png",
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    if (all.length) return all[0].focus();
    return self.clients.openWindow("./");
  })());
});
