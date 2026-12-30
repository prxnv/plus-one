// TO PUSH AN UPDATE: change VERSION and NOTES, then upload the app folder again.
const VERSION = "1.4.5";
const NOTES = "Likes, edit your number, a refresh button, close videos, and early push-ups count for chests.";

const CACHE = "shell-" + VERSION;
const FILES = ["./", "style.css", "more.css", "config.js", "avatar.js", "toy.js", "aura.js", "chest.js", "themes.js", "fx.js", "upload.js", "more.js", "app.js", "manifest.webmanifest",
  "inter.woff2", "barlow-condensed-latin-600-normal.woff2", "barlow-condensed-latin-700-normal.woff2", "icon-192.png", "icon-180.png"];

// Every file gets a time limit and three tries, so a dead connection can't leave an update stuck half way.
// The version in the address makes sure it's this version's file and not an older copy kept somewhere in between.
async function grab(c, f) {
  for (const ms of [8000, 15000, 30000]) {
    const a = new AbortController(), t = setTimeout(() => a.abort(), ms);
    try {
      const r = await fetch(f + "?v=" + VERSION, { cache: "reload", signal: a.signal }), b = await r.arrayBuffer();
      if (r.ok) return await c.put(f, new Response(b, { headers: { "Content-Type": r.headers.get("Content-Type") || "" } }));
    } catch {} finally { clearTimeout(t); }
  }
  throw new Error("Could not fetch " + f);
}
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(FILES.map((f) => grab(c, f)))));
});
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("shell-") && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.endsWith(".mp4")) return;   // videos go straight to the network, iPhones ask for them in pieces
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
