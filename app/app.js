"use strict";
const C = window.CONFIG;
const fmt = (n) => Number(n).toLocaleString("en");
const plural = (n) => fmt(n) + (n === 1 ? " push-up" : " push-ups");
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const installed = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

const I = {
  heart: `<path d="M12 20.3C5.2 15.6 3 12.4 3 9a4.6 4.6 0 0 1 9-1.5A4.6 4.6 0 0 1 21 9c0 3.4-2.2 6.6-9 11.3Z"/>`,
  home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', party: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-4 3-6 6.5-6s6 2 6.500 6M16 5a3.500 3.500 0 010 6.500M18.500 14.500c1.700.9 2.700 2.700 3 5.500"/>',
  stats: '<path d="M4 20V11M10 20V4M16 20v-7M22 20H2"/>', gear: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/>',
  again: '<path d="M20 12a8 8 0 1 1-2.500-5.800M20 3.500v4.500h-4.500"/>',
  pen: '<path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19zM13.500 7l3.500 3.500"/>',
  moon: '<path d="M20 14.500A8.500 8.500 0 019.500 4 8.500 8.500 0 1020 14.500z"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600L19 19M19 5l-1.400 1.400M6.400 17.600L5 19"/>',
  up: '<path d="M12 16V4M6.500 9.500L12 4l5.500 5.500M4 20h16"/>', x: '<path d="M5 5l14 14M19 5L5 19"/>', swap: '<path d="M4 9h13l-4-4M20 15H7l4 4"/>',
  tick: '<path d="M5 13l4.5 4.5L19 7"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', play: '<path d="M7 4l13 8-13 8z"/>', back: '<path d="M15 5l-7 7 7 7"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.500v.1"/>', cal: '<rect x="4" y="5.500" width="16" height="14.500" rx="4"/><path d="M4 10.500h16M8.500 3v4M15.500 3v4"/>', up2: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  chest: '<path d="M4 10V8a3 3 0 013-3h10a3 3 0 013 3v2M4 10h16v9H4zM10 10v4h4v-4"/>', film: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M8 5v14M16 5v14"/>',
};
const icon = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

let toastTimer;
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("on");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("on"), 4000);
}

/* ---------- theme ---------- */
let theme = "dark";
applyTheme();

/* ---------- server ---------- */
const NOVIEW = "We ran out of storage, unfortunately. Chip in if you'd like, but until it resets nobody can watch videos. Stop being such greedy sons of bitches.";
const FRIENDLY = [
  ["already registered", "That name is taken. Try another, or sign in."], ["already exists", "That name is taken. Try another, or sign in."],
  ["Invalid login credentials", "Wrong name or password."], ["Password should", "Use a longer password (at least 6 characters)."],
  ["code not found", "No group has that code. Check it with your friend."], ["party full", "That group already has 100 people."], ["already in", "You're already in that group."], ["last group", "This is your only group. Join or create another one first."], ["same group name", "You already have a group with that name. Pick another."], ["name needed", "Give the group a name first."], ["too many groups", "You can be in 20 groups at most."],
  ["game over", "You're out of the bet, so uploads are closed."], ["past noon", "It's past noon, so yesterday is closed."], ["wrong day", "It has to be filmed yesterday to count for yesterday."], ["no date", "That video doesn't say when it was filmed, so it can't count for yesterday."], ["that day is over", "That day is over, so it can't be changed."], ["cannot ask now", "It's too late for that day."], ["ad used", "You already used your ad."], ["vote over", "That vote has ended."], ["no chest", "There's no chest to open yet."], ["not yours yet", "You haven't won that yet."],
  ["slow down", "Slow down a little."], ["already done", "That day is already done."], ["not started", "The bet starts on day 1."], ["that day is over", "That day's chat is closed."],
  ["views paused", NOVIEW], ["video needed", "Videos are back on. Record this set instead."],
  ["too late", "That clip took over 2 hours to upload, so it can't count for that day."], ["set not found", "That clip was removed. Send it again."],
  ["Failed to fetch", "No connection. Try again in a moment."], ["Load failed", "No connection. Try again in a moment."], ["NetworkError", "No connection. Try again in a moment."],
];
const friendly = (e) => { const m = String((e && e.message) || e); if (m.includes("Database error saving")) return lastCode ? "That code isn't right, or the group is full." : "That didn't work. Try again in a moment."; const f = FRIENDLY.find(([k]) => m.includes(k)); return f ? f[1] : m; };

let lastCode = "";
// People sign in with a name. The server wants an email, so one is made from the name; nothing is ever sent to it.
async function nameToLogin(name) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(name.normalize("NFKC").trim().toLowerCase()));
  return "u" + [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32) + "@" + new URL(C.url).hostname;
}

// A phone that has been asleep can hold a dead connection that never answers. So nothing waits for ever: give up after `ms`, and the caller tries again on a fresh one.
async function timed(url, o, ms) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(url, { ...o, signal: c.signal }), text = await r.text(); let j = null; try { j = text ? JSON.parse(text) : null; } catch {} return { ok: r.ok, status: r.status, j }; }
  catch (e) { throw c.signal.aborted ? new Error("Failed to fetch") : e; } finally { clearTimeout(t); }
}
const twice = async (f, a, b) => { try { return await f(a); } catch (e) { if (e.status || navigator.onLine === false) throw e; return f(b); } };
const AGAIN = ["get_state", "get_person", "new_group", "rename_group", "set_look", "set_prefs", "vote", "like_set", "edit_set"];   // safe to send a second time

function makeApi() {
  let ses = store.get("session"), refreshing;
  const save = (s) => { ses = s && { access: s.access_token, refresh: s.refresh_token, exp: Date.now() + s.expires_in * 1000 }; store.set("session", ses); };
  async function auth(path, body, ms = 20000) {
    const r = await timed(`${C.url}/auth/v1/${path}`, { method: "POST", headers: { apikey: C.key, "Content-Type": "application/json" }, body: JSON.stringify(body) }, ms), j = r.j || {};
    if (!r.ok) { const e = new Error(j.msg || j.error_description || j.message || "Sign-in failed"); e.status = r.status; throw e; }
    return j;
  }
  async function token(force) {
    if (!ses) throw new Error("Signed out");
    const life = ses.exp - Date.now();
    if (!force && life > 600000) return ses.access;
    refreshing ||= twice((ms) => auth("token?grant_type=refresh_token", { refresh_token: ses.refresh }, ms), 4000, 12000).then(save, (e) => {
      if (e.status >= 400 && e.status < 500 && e.status !== 429) { save(null); S = null; applyTheme(); render(); }
      throw e;
    }).finally(() => { refreshing = null; });
    if (!force && life > 60000) { refreshing.catch(() => {}); return ses.access; }   // still good for a while: renew it in the background
    await refreshing;
    return ses.access;
  }
  const head = async (force) => ({ apikey: C.key, Authorization: "Bearer " + (await token(force)) });
  return {
    signedIn: () => !!ses,
    async signIn(name, password) { save(await auth("token?grant_type=password", { email: await nameToLogin(name), password })); },
    async signUp(name, password, data) {
      const j = await auth("signup", { email: await nameToLogin(name), password, data: { name, ...data } });
      if (!j.access_token) throw new Error("Email confirmation is still switched on in Supabase. Turn it off, then sign in.");
      save(j);
    },
    signOut() { save(null); },
    async rpc(name, args = {}) {
      for (let again = false; ; again = true) {
        const h = { ...(await head(again)), "Content-Type": "application/json" }, send = (ms) => timed(`${C.url}/rest/v1/rpc/${name}`, { method: "POST", headers: h, body: JSON.stringify(args) }, ms);
        const r = await (AGAIN.includes(name) ? twice(send, 6000, 15000) : send(30000));
        if (r.status === 401 && !again) continue;
        if (!r.ok) throw new Error((r.j && r.j.message) || "Server error " + r.status);
        return r.j;
      }
    },
    async upload(path, blob, onProgress) {
      const h = await head();
      await new Promise((ok, no) => {
        const x = new XMLHttpRequest();
        x.open("POST", `${C.url}/storage/v1/object/clips/${path}`);
        for (const k in h) x.setRequestHeader(k, h[k]);
        x.setRequestHeader("Content-Type", blob.type);
        x.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
        x.onload = () => (x.status < 300 || /Duplicate|already exists/i.test(x.responseText) ? ok() : no(new Error("Upload failed (" + x.status + "). Try again.")));
        x.onerror = () => no(new Error("Failed to fetch"));
        x.send(blob);
      });
    },
    async download(path) {
      const r = await fetch(`${C.url}/storage/v1/object/authenticated/clips/${path}`, { headers: await head() });
      if (!r.ok) throw new Error("That video isn't available any more.");
      return r.blob();
    },
  };
}
const api = !C.url || location.search.includes("demo") ? window.makeDemo() : makeApi();

/* ---------- state ---------- */
let S = api.signedIn() ? store.get("state") : null, skew = 0, tab = "home", feedDay = 0, vs = null, installSkipped = false, update = null;
function setState(s) { S = s; if (themeId() !== lastSkin) applyTheme(); skew = s.now * 1000 - Date.now(); if (!api.demo) store.set("state", s); render(); tidyClips(); firstTour(); }
async function refresh(quiet) {
  if (!api.signedIn()) return;
  try { setState(await api.rpc("get_state")); sendQueue(); } catch (e) { if (/no profile/.test(String(e.message))) return startOver(); if (!quiet) toast(friendly(e)); }
}
// The account is gone from the server, as after a fresh start: forget it here too and show the sign-up page
async function startOver() {
  for (const q of queued) await UP.queue.remove(q.id).catch(() => {}); queued = [];
  ["state", "tour", "seen", "told", "skin", "theme", "code"].forEach((k) => store.set(k, null)); draft = null; S = null; talk = null; lastHome = null; api.signOut(); closeSheet(); tab = "home"; $("#app").innerHTML = ""; joining = true; applyTheme(); render();
}
const now = () => Date.now() + skew;

/* ---------- clip cache: a watched clip is never downloaded twice ---------- */
const clipKey = (p) => new URL("clip-cache/" + p, location.href).href;
const mem = new Map();
async function keepClip(path, blob) {
  mem.set(path, blob);
  try { await (await caches.open("clips")).put(clipKey(path), new Response(blob, { headers: { "Content-Type": blob.type, "X-At": Date.now() } })); } catch {}
}
async function getClip(path) {
  if (mem.has(path)) return mem.get(path);
  try { const hit = await (await caches.open("clips")).match(clipKey(path)); if (hit) return hit.blob(); } catch {}
  if (!api.demo) await api.rpc("open_clip", { clip: path });
  const b = await api.download(path); await keepClip(path, b); return b;
}
async function tidyClips() {
  try {
    const c = await caches.open("clips");
    for (const r of await c.keys()) { const h = await c.match(r); if (Date.now() - (h.headers.get("X-At") || 0) > 1728e5) c.delete(r); }
  } catch {}
}

/* ---------- unsent clip survives closing the app ---------- */
let draft = null;
function idb() {
  return new Promise((ok, no) => { const r = indexedDB.open("plusone", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
}
async function saveDraft(d) {
  draft = d;
  try {
    const db = await idb();
    await new Promise((ok, no) => { const t = db.transaction("kv", "readwrite"); d ? t.objectStore("kv").put(d, "draft") : t.objectStore("kv").delete("draft"); t.oncomplete = ok; t.onerror = no; });
  } catch {}
}
async function loadDraft() {
  try { const db = await idb(); draft = await new Promise((ok) => { const r = db.transaction("kv").objectStore("kv").get("draft"); r.onsuccess = () => ok(r.result || null); r.onerror = () => ok(null); }); } catch {}
}

/* ---------- small sums ---------- */
const left = (p) => (p.pass ? 0 : Math.max(0, p.target - p.done)), gone = (p) => p.state && p.state !== "in";
// Day-by-day history is only fetched for the person you're comparing with.
const peers = new Map();
async function peer(id) {
  const b = person(id), key = b.total + "/" + b.done, hit = peers.get(id);
  if (hit && hit.key === key) return hit.p;
  const p = await api.rpc("get_person", { who: id }); if (p) peers.set(id, { key, p }); return p;
}
const ranked = () => [S.me, ...S.friends].sort((a, b) => gone(a) - gone(b) || b.done - a.done || b.total - a.total || a.name.localeCompare(b.name));
const status = (p) => (p.state === "out" ? "Out" : gone(p) ? "Missed" : !p.target ? "Ready" : left(p) ? left(p) + " left" : "Done");
const person = (id) => (id === S.me.id ? S.me : S.friends.find((f) => f.id === id));
const clockText = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((x) => String(x).padStart(2, "0")).join(":"); };

/* ---------- screens ---------- */
// Writes only when something changed, so refreshes never replay an animation.
function put(el, html) { if (el._html === html) return false; el._html = html; el.innerHTML = html; return true; }
let shown = null, ringUI = null, movePill = null;
const TABS = ["home", "party", "chest", "stats"];
function render() {
  const app = $("#app");
  if (!api.signedIn()) return renderAuth(app);
  if (!S) { app.innerHTML = `<main class="wait"><div class="orb"></div><p class="dim">Loading…</p></main>`; return; }
  if ($("nav", app) === null) {
    app.innerHTML = `<main></main><nav aria-label="Main" ><div class="pill" aria-hidden="true"></div>${[["home", "Home"], ["party", "Party"], ["chest", "Chests"], ["stats", "Stats"]].map(([k, l]) => `<button data-tab="${k}">${icon(k)}<span>${l}</span><i class="ping" hidden></i></button>`).join("")}</nav>`;
    shown = null; feedDay = 0;
    const nav = $("nav", app), pill = $(".pill", nav); let at = null, run = null;
    movePill = () => {
      const i = TABS.indexOf(tab), to = i * 100;
      if (at === i) return; pill.style.transform = `translateX(${to}%)`;
      if (at !== null && !FX.still()) {
        const from = at * 100, mid = (from + to) / 2, far = Math.abs(i - at); run && run.cancel();
        run = pill.animate([{ transform: `translateX(${from}%) scale(1,1)` }, { transform: `translateX(${mid}%) scale(${1.25 + far * 0.2},.8)`, offset: 0.35 },
          { transform: `translateX(${to + (to > from ? 4 : -4)}%) scale(.93,1.07)`, offset: 0.68 }, { transform: `translateX(${to}%) scale(1,1)` }], { duration: 520, easing: "ease-out" });
      }
      at = i;
    };
    app.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => { if (tab === b.dataset.tab) return scrollTo({ top: 0, behavior: "smooth" }); tab = b.dataset.tab; render(); }));
    nav.animate && !FX.still() && nav.animate([{ transform: "translateY(130%)" }, { transform: "none" }], { duration: 800, delay: 250, easing: "cubic-bezier(.2,1.2,.4,1)", fill: "backwards" });
    requestAnimationFrame(() => FX.lens(nav));
  }
  app.querySelectorAll("[data-tab]").forEach((b) => (b.dataset.tab === tab ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")));
  $("[data-tab=chest] .ping", app).hidden = !(ready() || S.me.bday_chest);
  movePill(); setTimeout(bdayPop, 900);
  let m = $("main", app); const fresh = shown !== tab;
  if (fresh) { const n = document.createElement("main"); m.replaceWith(n); m = n; scrollTo(0, 0); }
  ({ home: renderHome, party: renderParty, chest: renderChest, stats: renderStats })[tab](m, fresh);
  if (fresh) { FX.enter(m, shown === null ? 0 : Math.sign(TABS.indexOf(tab) - TABS.indexOf(shown))); shown = tab; }
}
addEventListener("resize", () => { const n = $("nav"); n && FX.lens(n); ringUI && ringUI.redraw(); });
const bar = (key, v, cls = "") => `<div class="bar ${cls}"><i data-bar="${key}" data-p="${Math.min(100, v * 100).toFixed(1)}"></i></div>`;
const topBar = (title, back) => `<header class="top">${back ? `<button class="icon back" data-act="groups" aria-label="Your groups">${icon("back")}${S.groups.some((g) => g.id !== S.group.id && news(g)) ? '<i class="ping"></i>' : ""}</button>` : ""}<h1>${title}</h1>${back ? `<button class="icon" data-act="reload" aria-label="Refresh">${icon("again")}</button>` : ""}<button class="icon" data-act="settings" aria-label="Settings">${icon("gear")}</button></header>`;
// The menu bar always wins. iPhones sometimes hand a tap on it to whatever lies behind the glass, so this goes by where the finger is, not by what the phone thinks was hit.
const menuTab = (x, y) => {
  const n = $("#app > nav"); if (!n || openEl || $(".ask,.ch-o")) return null;
  const r = n.getBoundingClientRect(), t = [...n.querySelectorAll("[data-tab]")]; if (y < r.top - 4 || x < r.left - 16 || x > r.right + 16) return null;
  return t[Math.max(0, Math.min(t.length - 1, Math.floor(((x - r.left) / r.width) * t.length)))];
};
let finger = null;
document.addEventListener("touchstart", (e) => { const f = e.touches[0]; finger = e.touches.length === 1 ? { x: f.clientX, y: f.clientY, at: Date.now(), tab: menuTab(f.clientX, f.clientY) } : null; }, { capture: true, passive: true });
document.addEventListener("touchend", (e) => {
  if (!finger || !finger.tab || e.touches.length || e.target.closest("#dl,#dm")) return; const f = e.changedTouches[0];
  if (Math.hypot(f.clientX - finger.x, f.clientY - finger.y) > 14 || !finger.tab.isConnected) return;   // that was a swipe
  if (e.cancelable) e.preventDefault(); e.stopPropagation(); const b = finger.tab; finger = null; b.click();
}, { capture: true, passive: false });
document.addEventListener("click", (e) => {   // in case a click still gets through, and for a mouse
  if (!e.isTrusted || !e.clientY || e.target.closest("nav,#dl,#dm")) return; const b = menuTab(e.clientX, e.clientY); if (b) { e.preventDefault(); e.stopImmediatePropagation(); b.click(); }
}, true);
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  ({ groups: openGroups, gallery: fromGallery, missed: openMissed, reload: reloadNow, bday: openBday, qdrop: async () => { await UP.queue.remove(+b.dataset.id); loadQueue(); }, yes: () => call("vote", { beg: b.dataset.id, yes: true }, "Voted yes"), no: () => call("vote", { beg: b.dataset.id, yes: false }, "Voted no"), settings: openSettings, record: () => (S.video_ok === false && !draft ? openCount() : openCamera()), draft: () => openReview(), update: doUpdate, notify: enablePush, who: () => (b.dataset.id === S.me.id ? pickMyIcon() : openPerson(b.dataset.id)) })[b.dataset.act](e);
});

let lastHome = null;   // what the ring showed before, so finishing a day can be celebrated once
function renderHome(m, fresh) {
  const me = S.me, before = me.day_no < 1, over = me.day_no > S.total_days, rest = left(me);
  if (fresh) {
    m.innerHTML = `<div id="bar0"></div><div id="mates"></div><div id="notes"></div>
      <div class="ring" role="img"><canvas class="glow-c" aria-hidden="true"></canvas><canvas class="seg-c" aria-hidden="true"></canvas><div class="mid"></div></div>
      <div class="clock"><div class="num" id="clock" role="timer"></div><div class="dim small" id="cap"></div></div>
      <div id="send"></div><p class="dim small" id="hint"></p>
      <section><div class="hub seg two" role="group" aria-label="Videos or chat"><button data-hub="vid">Videos</button><button data-hub="chat">Chat<i class="ping" hidden></i></button></div><div id="feed"></div><div id="chat"></div></section>`;
    m.querySelectorAll("[data-hub]").forEach((b) => (b.onclick = () => { mode = b.dataset.hub; hub(m); if (mode === "chat") pollChat(); }));
    ringUI = FX.makeRing($(".ring", m));
  }
  put($("#bar0", m), topBar(esc(groupName(S.group)), true));
  const act = (a, l) => `<button class="btn mini" data-act="${a}">${l}</button>`, notes = [];
  if (update) notes.push(`<div class="card row"><div class="grow"><b>Update ${esc(update.version)} is ready</b><div class="dim small">${esc(update.notes)}</div></div>${act("update", "Update")}</div>`);
  if (draft) notes.push(`<div class="card row"><div class="grow"><b>You have an unsent clip</b><div class="dim small">It doesn't count until it's sent.</div></div>${act("draft", "Open")}</div>`);
  queued.forEach((q) => q.error && notes.push(`<div class="card"><b>${plural(q.reps)} couldn't be sent for that day</b><div class="dim small">${esc(friendly(q.error))}</div><div class="row" style="margin-top:12px"><button class="btn quiet" data-act="qdrop" data-id="${q.id}">Delete</button></div></div>`));
  const wait = queued.filter((q) => !q.error).length; if (wait) notes.push(`<div class="card"><b>${wait} ${wait === 1 ? "video is" : "videos are"} waiting for internet</b><div class="dim small">They send by themselves. Send before noon tomorrow at the latest.</div></div>`);
  S.begs.forEach((x) => notes.push(begCard(x)));
  if (!S.views_ok) notes.push(`<div class="card note"><b>We ran out of storage</b><div class="dim small">${esc(NOVIEW)}</div></div>`);
  if (!me.birthday) notes.push(`<div class="card row"><div class="grow"><b>When's your birthday?</b><div class="dim small">You get a special chest that day.</div></div>${act("bday", "Add")}</div>`);
  if (window.Notification && Notification.permission === "default" && !api.demo) notes.push(`<div class="card row"><div class="grow"><b>Reminders are off</b><div class="dim small">Turn them on so you don't miss a day.</div></div>${act("notify", "Turn on")}</div>`);
  put($("#notes", m), notes.join(""));

  const box = $(".ring", m), mid = $(".mid", m), key = [before, over, me.day_no, me.target, me.done].join();
  if (box.dataset.k !== key) {
    box.dataset.k = key; box.setAttribute("aria-label", before ? "Not started" : `${me.done} of ${me.target} done`);
    const pill = `<span class="day">Day ${me.day_no}</span>`, word = (w, s, p = "") => put(mid, `<span class="word">${w}</span><span class="dim">${s}</span>${p}`);
    if (before) { word("Day 1", "is coming up"); ringUI.to(0, 0, () => {}); }
    else if (over) { word("Finished", `all ${S.total_days} days`); ringUI.to(0, 0, () => {}); }
    else {
      const was = lastHome && lastHome.day === me.day_no ? lastHome.done : null, up = was !== null && me.done > was, win = up && was < me.target && !rest;
      if (was !== null && fresh) ringUI.state.shown = Math.min(was, me.target);   // carry on from where it was
      box.classList.toggle("whole", !rest);
      const count = (d) => {
        const r = Math.max(0, me.target - d);
        if (r || rest) { put(mid, `<span class="num"></span><span class="dim lbl"></span>${pill}`); $(".num", mid).textContent = r; $(".lbl", mid).textContent = `push-up${r === 1 ? "" : "s"} left`; }
      };
      if (!rest && !up) word("Done", `${plural(me.done)} today`, pill);
      ringUI.to(me.target, me.done, rest || up ? count : () => {}, () => {
        if (!rest) { word("Done", `${plural(me.done)} today`, pill); }
        if (up) { FX.pop(mid); FX.burst(box, win); }
      });
      lastHome = { day: me.day_no, done: me.done };
    }
  }
  const late = me.state === "missed", sendBtn = `<button class="btn" data-act="record">${icon("up")}Upload</button><button class="link" data-act="gallery">From your gallery</button>`;
  put($("#send", m), before || me.can_send ? (late || me.state === "out" ? `<button class="over" ${late ? 'data-act="missed"' : ""}><b>${late ? "You missed day " + me.lost_day : "You're out of this group"}</b><span>${late ? (me.noon ? "Did it? Upload it before noon. Tap here." : "Tap to get back in") : "You can still watch, chat and upload for your other groups"}</span></button>` : "") + sendBtn
    : late ? `<button class="over up" data-act="missed"><b>You missed day ${me.lost_day}</b><span>${me.noon ? "Did it? Upload it before noon. Tap here." : "Tap to get back in. You have until midnight."}</span></button>` : `<div class="over up"><b>Game over</b><span>You lasted until day ${me.lost_day}. You'll get them next year.</span></div>`);
  if (late && store.get("told") !== me.lost_day && !openEl) { store.set("told", me.lost_day); setTimeout(() => openEl || openMissed(), 700); }
  $(".clock", m).hidden = over;
  put($("#cap", m), before ? "until day 1 starts" : rest ? "left today" : me.day_no >= S.total_days ? "until the year is over" : "until day " + (me.day_no + 1));
  put($("#hint", m), before ? "Until day 1, push-ups only count for chests." : "");
  const strip = $("#mates", m), at = strip.scrollLeft;
  if (put(strip, [me, ...ranked().filter((p) => p !== me)].map((p) => `<button class="mate ${gone(p) ? "gone" : p.target && !left(p) ? "" : "wait-on"}" data-act="who" data-id="${p.id}">${face(p)}${nameTag(p, p === me ? "You" : "")}<span>${p.target && !left(p) && !gone(p) ? icon("tick") + `<span class="sr">Done</span>` : gone(p) || !p.target ? status(p) : left(p)}</span></button>`).join(""))) strip.scrollLeft = at;
  tickClock(); hub(m);
}
function hub(m) {
  m.querySelectorAll("[data-hub]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.hub === mode));
  $(".hub .ping", m).hidden = mode === "chat" || !(S.groups.find((g) => g.id === S.group.id).rev > (seen[S.group.id] || 0));
  $("#feed", m).hidden = mode !== "vid"; $("#chat", m).hidden = mode !== "chat"; mode === "vid" ? renderFeed(m) : renderChat(m);
}

// Hearts under a number of push-ups. Your own only show up once somebody liked them.
function showLikes(c, f) {
  const b = $(".like", c), n = f.likes || 0; b.hidden = b.disabled && !n; b.setAttribute("aria-pressed", !!f.liked);
  b.setAttribute("aria-label", (b.disabled ? "" : f.liked ? "Take your like back. " : "Like. ") + (n === 1 ? "1 like" : n + " likes")); const h = icon("heart") + (n ? `<span>${n}</span>` : ""); if (b.innerHTML !== h) b.innerHTML = h;
}
async function heart(id, c) {
  const f = S.feed.find((x) => x.id === id), b = $(".like", c); if (!f || b.busy) return; b.busy = true;
  const was = { likes: f.likes || 0, liked: !!f.liked }, set = (v) => { const x = S.feed.find((y) => y.id === id); if (x) { Object.assign(x, v); showLikes(c, x); } };
  set({ liked: !was.liked, likes: was.likes + (was.liked ? -1 : 1) });
  if (!was.liked && !FX.still()) $("svg", b).animate([{ transform: "scale(.5)" }, { transform: "scale(1.45)", offset: 0.45 }, { transform: "none" }], { duration: 480, easing: "ease-out" });
  try { set(await api.rpc("like_set", { set_id: id, yes: !was.liked })); } catch (e) { set(was); toast(friendly(e)); }
  b.busy = false;
}
const sigOf = (f) => f.id + !!f.path + f.ago + "/" + f.reps, canEdit = (f) => f.user === S.me.id && (f.ago === 0 || (f.late && f.ago === 1 && new Date(now()).getHours() < 12));
function openEdit(f) {
  const el = openSheet(`<main>${head("Fix the number", "ex")}<label for="rn">Push-ups in this video</label>${repsBox(f.reps)}<p class="dim small">Your friends will see that it was ${f.was || f.reps} before.</p><p class="err" id="re" role="alert"></p><button class="btn" id="es">Save</button></main>`);
  const n = $("#rn", el), val = () => parseInt(n.value, 10) || 0, set = (v) => (n.value = Math.max(1, Math.min(400, v))), save = $("#es", el);
  $("#rm", el).onclick = () => set(val() - 1); $("#rp", el).onclick = () => set(val() + 1); $("#ex", el).onclick = closeSheet;
  save.onclick = async () => {
    if (val() < 1 || val() > 400) { $("#re", el).textContent = "Type a number from 1 to 400."; return; }
    if (val() === f.reps) return closeSheet();
    save.disabled = true; const had = S.me.ready || 0;
    try { const s = await api.rpc("edit_set", { set_id: f.id, reps: val() }); closeSheet(); setState(s); toast("Changed to " + plural(val()) + "."); if (s.me.ready > had) chestPop(s.me.ready - had); }
    catch (e) { $("#re", el).textContent = friendly(e); save.disabled = false; }
  };
}
function clipCard(f) {
  const p = person(f.user), mine = f.user === S.me.id, c = document.createElement("article");
  c.className = "card clip " + (mine ? "mine" : "theirs"); c.dataset.id = f.id; c.dataset.sig = sigOf(f);
  c.innerHTML = `<div class="row">${face(p)}<div class="grow">${nameTag(p, mine ? "You" : "")}<div class="dim small">${time(f.at)}${f.lib ? " · From gallery" : ""}${f.late ? " · Sent late" : ""}${f.filmed && f.late ? " · Filmed " + time(f.filmed) + " that day" : ""}${f.was ? " · Edited, was " + f.was : ""}${f.path ? "" : f.novid ? " · No video" : " · Video deleted"}</div></div>
    ${canEdit(f) ? `<button class="icon" data-edit aria-label="Change the number">${icon("pen")}</button>` : ""}${mine && f.ago === 0 ? `<button class="icon" data-del aria-label="Delete this set">${icon("trash")}</button>` : ""}</div>
    <div class="row foot"><span class="num">${f.reps}</span><button class="like" ${mine ? "disabled" : ""}></button><span class="grow"></span>${f.path ? `<button class="play" aria-label="Play ${esc(p.name)}'s video of ${plural(f.reps)}">${icon("play")}</button>` : ""}</div>`;
  showLikes(c, f); const like = $(".like", c);
  like.onclick = () => heart(f.id, c);
  const play = $("button.play", c), del = $("[data-del]", c);
  // The same button opens the video and closes it again.
  if (play) play.onclick = async () => {
    const open = $("video", c), label = `${plural(f.reps)}`;
    const face0 = () => { play.disabled = false; play.classList.remove("on"); play.innerHTML = icon("play"); play.setAttribute("aria-label", `Play ${p.name}'s video of ${label}`); };
    if (open) { open.onerror = null; open.pause(); URL.revokeObjectURL(open.src); open.removeAttribute("src"); open.load(); open.remove(); return face0(); }
    play.disabled = true; play.innerHTML = `<span class="spin" role="status" aria-label="Loading"></span>`;
    try {
      const v = document.createElement("video");
      v.controls = v.playsInline = v.autoplay = v.muted = true; v.src = URL.createObjectURL(await getClip(f.path));
      v.onerror = () => toast("This phone can't play that clip.");
      c.append(v); play.disabled = false; play.classList.add("on"); play.innerHTML = icon("x"); play.setAttribute("aria-label", "Close the video"); FX.still() || v.animate([{ opacity: 0, transform: "scale(1.04)" }, { opacity: 1, transform: "none" }], { duration: 450, easing: FX.OUT });
    } catch (e) { toast(friendly(e)); face0(); }
  };
  const edit = $("[data-edit]", c); if (edit) edit.onclick = () => openEdit(S.feed.find((x) => x.id === f.id) || f);
  if (del) del.onclick = async () => {
    if (!(await ask(`Delete this set of ${f.reps}?`, "It comes off today's total.", "Delete"))) return;
    try { setState(await api.rpc("delete_set", { set_id: f.id })); } catch (e) { toast(friendly(e)); }
  };
  return c;
}
function renderFeed(m) {
  const list = S.feed.filter((f) => f.ago === feedDay && person(f.user)), el = $("#feed", m), first = !el.firstChild;
  if (first) {
    el.innerHTML = `<div class="row enter days"><div class="seg two" role="group" aria-label="Which day"><button data-d="0">Today</button><button data-d="1">Yesterday</button></div></div><div class="list"></div>`;
    el.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { feedDay = +b.dataset.d; $(".list", el).innerHTML = ""; renderFeed(m); }));
  }
  el.querySelectorAll("[data-d]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.d === feedDay));
  const box = $(".list", el), keep = new Map([...box.children].map((c) => [c.dataset.sig, c])), want = list.map(sigOf);
  keep.forEach((c, k) => want.includes(k) || c.remove());
  if (!list.length) { box.innerHTML = `<div class="card dim">${feedDay ? "No videos from yesterday." : "No videos yet today."}</div>`; return; }
  // Cards that are already there stay put, so a playing video is never interrupted.
  let spot = box.firstChild;
  list.forEach((f, i) => {
    const old = keep.get(want[i]);
    if (old) { spot = old.nextSibling; if (!$(".like", old).busy) showLikes(old, f); return; }
    const c = clipCard(f); box.insertBefore(c, spot);
    if (!first && !FX.still()) c.animate([{ opacity: 0, transform: "translateY(-18px) scale(.94)" }, { opacity: 1, transform: "none" }], { duration: 600, delay: i * 50, easing: "cubic-bezier(.25,1.3,.4,1)", fill: "backwards" });
  });
}

let asked = 0;
function tickClock() {
  const el = $("#clock"); if (!el || !S) return;
  const end = (S.me.day_no < 1 ? S.me.starts : S.me.midnight) * 1000, ms = end - now();
  const text = ms > 48 * 3600e3 ? Math.floor(ms / 864e5) + "d " + clockText(ms % 864e5) : clockText(ms);
  FX.roll(el, text); el.setAttribute("aria-label", text.replace(/:\d\d$/, ""));
  el.classList.toggle("hurry", S.me.day_no >= 1 && left(S.me) > 0 && ms < 2 * 3600e3);
  if (ms <= 0 && Date.now() - asked > 5000 && !api.demo) { asked = Date.now(); refresh(true); }
}
setInterval(tickClock, 1000);

const appLink = (code) => location.origin + location.pathname + "?p=" + code;
function renderParty(m, fresh) {
  if (m.contains(document.activeElement) && document.activeElement.tagName === "INPUT") return;   // don't wipe a half-typed code
  const me = S.me, all = ranked(); m._codes = null;
  if (!put(m, `${topBar(esc(groupName(S.group)), true)}
    <div class="card inv"><div class="small">Group code</div><div class="code">${esc(me.code)}</div><div class="row"><button class="btn quiet" id="share">Share</button><button class="btn quiet" id="copy">Copy</button></div></div>
    <p class="dim small" style="margin:12px 4px 0">${all.length} of 100 people</p>
    <section><h2>Today</h2><div class="card list">${all.map((p, i) => `<button class="person ${gone(p) ? "gone" : ""}" data-act="who" data-id="${p.id}"><span class="dim place">${i + 1}</span>${face(p)}<span class="grow">${nameTag(p, p === me ? "You" : "")}<span class="dim small">${p.state === "out" ? `Out on day ${p.lost_day}` : gone(p) ? `Missed day ${p.lost_day}` : `${p.streak}-day streak`} · ${fmt(p.total)} total</span></span><span class="score">${p.done}<span class="dim">/${p.target}</span></span></button>`).join("")}</div></section>
    <section class="stackb"><button class="btn quiet" data-act="groups">Your groups</button><button class="btn quiet" id="name">Rename this group</button><button class="link" id="leave">Leave this group</button></section>`)) return;
  $("#copy", m).onclick = async () => { try { await navigator.clipboard.writeText(me.code); toast("Code copied"); } catch { toast(me.code); } };
  $("#share", m).onclick = async () => {
    const text = `Join my push-up group on Plus One. The code is ${me.code}`, url = appLink(me.code);
    try { if (navigator.share) await navigator.share({ text, url }); else { await navigator.clipboard.writeText(text + "\n" + url); toast("Invite copied"); } } catch {}
  };
  $("#name", m).onclick = async () => { const n = await ask("Group name", "", "Save", groupName(S.group)); if (n) call("rename_group", { grp: S.group.id, nm: n }); };
  $("#leave", m).onclick = async () => (await ask("Leave this group?", "You keep your push-ups, but you'll need the code to come back.", "Leave")) && call("leave_group", { grp: S.group.id }, "You left");
}
async function openPerson(id) {
  const b = person(id); if (!b) return; const me = S.me, gap = me.done - b.done;
  const el = openSheet(`<main><header class="top"><h1></h1><button class="icon" id="px" aria-label="Close">${icon("x")}</button></header>
    <div class="hero">${face(b, "xl")}<h2>${nameTag(b)}</h2><p class="dim">${b.state === "out" ? `Out of the bet on day ${b.lost_day}` : gone(b) ? `Missed day ${b.lost_day}` : !b.target ? "Ready for day 1" : gap > 0 ? `You're ${gap} ahead today` : gap < 0 ? `You're ${-gap} behind today` : "You're level today"}</p></div>
    <div class="tiles">${[["Today", b.target ? `${b.done}<span class="dim">/${b.target}</span>` : 0], ["Streak", b.streak], ["Total", fmt(b.total)], ["Biggest set", `<span id="pb">–</span>`]].map(([l, v]) => `<div class="card"><div class="dim small">${l}</div><div class="num">${v}</div></div>`).join("")}</div>
    <div class="card" id="pc" style="min-height:120px"><p class="dim small">Loading…</p></div></main>`);
  $("#px", el).onclick = closeSheet;
  try {
    const p = await peer(id), n = Math.min(me.day_no, S.total_days); if (!el.isConnected || !p) return;
    $("#pb", el).textContent = p.biggest;
    if (n < 1) { $("#pc", el).innerHTML = `<p class="dim small">The chart starts on day 1.</p>`; return; }
    $("#pc", el).innerHTML = legend(p) + `<div class="chart"></div>`; cumChart($("#pc .chart", el), me, p, n, true);
  } catch (e) { const c = $("#pc", el); if (c) c.innerHTML = `<p class="dim small">${esc(friendly(e))}</p>`; }
}
const legend = (f) => `<div class="legend"><span><i class="ln"></i>You</span>${f ? `<span><i class="ln them"></i>${esc(f.name)}</span>` : ""}<span><i class="ln dash"></i>Needed</span></div>`;

/* ---------- six-character code: one real input under six boxes ---------- */
const cleanCode = (t) => { t = String(t).toUpperCase(); const m = t.match(/[?&]P=([A-Z0-9]{6})/) || t.match(/^\s*([A-Z0-9]{6})\s*$/) || [...t.matchAll(/\b(?=[A-Z0-9]*\d)([A-Z0-9]{6})\b/g)].pop(); return m ? m[1] : t.replace(/[^A-Z0-9]/g, "").slice(0, 6); };
const codeBox = (v) => `<div class="six"><input id="code" aria-label="Party code, six characters" value="${esc(v)}" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false">${"<i></i>".repeat(6)}</div>`;
function bindCode(root) {
  const i = $("#code", root), cells = i.parentElement.querySelectorAll("i");
  const show = () => cells.forEach((c, k) => { const ch = i.value[k] || ""; if (c.textContent !== ch) { c.textContent = ch; ch && FX.pop(c); } c.classList.toggle("at", document.activeElement === i && k === Math.min(5, i.value.length)); });
  i.oninput = () => { i.value = cleanCode(i.value); show(); }; i.onfocus = () => { i.setSelectionRange(9, 9); show(); }; i.onblur = show; i.onclick = () => i.setSelectionRange(9, 9); show();
}

/* ---------- stats ---------- */
function renderStats(m, fresh) {
  const me = S.me, n = Math.min(me.day_no, S.total_days), total = me.total, goal = (S.total_days * (S.total_days + 1)) / 2;
  if (n < 1) { put(m, `${topBar("Stats")}<div class="card">Your stats start on day 1.</div>`); return; }
  const pals = ranked().filter((p) => p !== me), who = pals.find((x) => x.id === vs) || pals[0], hit = who && peers.get(who.id), f = hit && hit.p;
  if (who && (!hit || hit.key !== who.total + "/" + who.done)) peer(who.id).then(() => { if (tab === "stats" && $("nav")) renderStats($("main"), !f); }).catch(() => {});
  const best = me.days.reduce((a, d) => (d[1] > a[1] ? d : a), [0, 0]);
  const map = new Map(me.days), tile = (l, v, s = "") => `<div class="card"><div class="dim small">${l}</div><div class="num">${v}</div><div class="dim small">${s}</div></div>`;
  const hrs = Object.entries(me.hours).map(([h, r]) => [+h, r]), topH = hrs.reduce((a, h) => (h[1] > a[1] ? h : a), [0, 0]);
  const h12 = (h) => (h % 12 || 12) + (h < 12 ? " am" : " pm");
  const sig = JSON.stringify([me, f, pals.map((p) => p.id + p.name), theme]); if (m._sig === sig) return; const open = m._sig && $("details", m).open; m._sig = sig;
  m.innerHTML = `${topBar("Stats")}
    <div class="card"><div class="dim small">Push-ups so far</div><div class="num" style="font-size:72px">${fmt(total)}</div>
      ${bar("goal", total / goal, "me")}<div class="dim small" style="margin-top:8px">${((total / goal) * 100).toFixed(1)}% of ${fmt(goal)} for the full year</div></div>
    <section><h2>Running total</h2><div class="card">
      ${pals.length > 1 ? `<label class="pick"><span>Compare with</span><select id="vs">${[...pals].sort((a, b) => a.name.localeCompare(b.name)).map((x) => `<option value="${x.id}" ${x === who ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select></label>` : ""}
      ${legend(f)}
      <div class="chart" id="cum"></div>
      <details><summary>See the numbers</summary><div class="scroll"><table><tr><th>Day</th><th>You</th>${f ? `<th>${esc(f.name)}</th>` : ""}<th>Needed</th></tr>${cumRows(me, f, n).reverse().map((r) => `<tr><td>${r.n}</td><td>${fmt(r.a)}</td>${f ? `<td>${fmt(r.b)}</td>` : ""}<td>${fmt(r.need)}</td></tr>`).join("")}</table></div></details></div></section>
    <section class="tiles">${tile("Streak", me.streak, "days in a row")}${tile("Best day", best[1], best[0] ? "on day " + best[0] : "")}
      ${tile("Biggest set", me.biggest, "in one video")}${tile("Videos", fmt(me.clips), me.clips ? `${(total / me.clips).toFixed(1)} push-ups each` : "")}</section>
    ${hrs.length ? `<section><h2>When you do them</h2><div class="card"><p style="margin-bottom:12px">Mostly around ${h12(topH[0])}.</p><div class="chart" id="hrs"></div></div></section>` : ""}
    <section><h2>Your year</h2><div class="card"><div class="year" role="img" aria-label="${me.days.filter((d) => d[1] >= d[0]).length} days completed">${Array.from({ length: S.total_days }, (_, i) => {
      const d = i + 1, ok = (map.get(d) || 0) >= d || me.passes.includes(d); return `<i class="${ok ? "y" : d < n ? "n" : ""} ${d === n ? "t" : ""}"></i>`;
    }).join("")}</div><p class="dim small" style="margin-top:12px">Filled is done, hollow is missed, and today has a ring around it.</p></div></section>`;
  if ($("#vs", m)) $("#vs", m).onchange = (e) => { vs = e.target.value; renderStats(m, false); };
  if (open) $("details", m).open = true;
  FX.bars(m); cumChart($("#cum", m), me, f, n, fresh);
  if (hrs.length) hourChart($("#hrs", m), new Map(hrs), h12, fresh);
  if (fresh) { m.querySelectorAll(".card .num").forEach((x) => FX.seen(x, () => FX.countUp(x))); FX.still() || FX.seen($(".year", m), () => $(".year", m).animate([{ clipPath: "inset(-4px 0 100% 0)" }, { clipPath: "inset(-4px -4px -4px -4px)" }], { duration: 1100, easing: FX.OUT })); }
}
function cumRows(me, f, n) {
  const A = new Map(me.days), B = f && new Map(f.days), out = []; let a = 0, b = 0;
  for (let d = 1; d <= n; d++) { a += A.get(d) || 0; if (B) b += B.get(d) || 0; out.push({ n: d, a, b, need: (d * (d + 1)) / 2 }); }
  return out;
}
const niceStep = (max) => { const p = 10 ** Math.floor(Math.log10(Math.max(1, max / 3))); return [1, 2, 5, 10].map((k) => k * p).find((s) => max / s <= 4) || 10 * p; };
function cumChart(el, me, f, n, draw) {
  const rows = [{ n: 0, a: 0, b: 0, need: 0 }, ...cumRows(me, f, n)], W = 360, H = 210, L = 44, R = 8, T = 8, B = 24;
  const max = Math.max(1, ...rows.map((r) => Math.max(r.a, r.b, r.need))), x = (d) => L + (d / n) * (W - L - R), y = (v) => H - B - (v / max) * (H - T - B);
  const line = (k) => rows.map((r, i) => (i ? "L" : "M") + x(r.n).toFixed(1) + " " + y(r[k]).toFixed(1)).join("");
  const step = niceStep(max); let grid = "";
  for (let v = 0; v <= max; v += step) grid += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${fmt(v)}</text>`;
  const last = rows[n], dot = (k, c) => `<circle cx="${x(n)}" cy="${y(last[k])}" r="4.500" fill="var(--${c})" stroke="var(--solid)" stroke-width="2"/>`;
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Running total by day">${grid}
    <text x="${L}" y="${H - 6}">Start</text><text x="${W - R}" y="${H - 6}" text-anchor="end">Day ${n}</text>
    <defs><linearGradient id="under" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--me)" stop-opacity=".16"/><stop offset="1" stop-color="var(--me)" stop-opacity="0"/></linearGradient><clipPath id="wipe"><rect x="0" y="-20" width="${W + 20}" height="${H + 40}"/></clipPath></defs><g clip-path="url(#wipe)">
    <path d="${line("a")}L${x(n)} ${y(0)}L${x(0)} ${y(0)}Z" fill="url(#under)"/>
    <path d="${line("need")}" fill="none" stroke="var(--dim)" stroke-width="1.500" stroke-dasharray="2 5" stroke-linecap="round"/>
    ${f ? `<path d="${line("b")}" fill="none" stroke="var(--them)" stroke-width="2" stroke-linejoin="round"/>` + dot("b", "them") : ""}
    <path d="${line("a")}" fill="none" stroke="var(--me)" stroke-width="2.5" stroke-linejoin="round"/>${dot("a", "me")}</g>
    <line class="cross" y1="${T}" y2="${H - B}" stroke="var(--ink)" hidden/></svg><div class="tip" hidden></div>`;
  if (draw && !FX.still()) {
    const rect = $("#wipe rect", el); rect.setAttribute("width", 0);
    FX.seen(el, () => { const t0 = performance.now() + 250, go = (t) => { const p = Math.max(0, Math.min(1, (t - t0) / 1300)); rect.setAttribute("width", (W + 20) * FX.ease(p)); if (p < 1 && el.isConnected) requestAnimationFrame(go); }; requestAnimationFrame(go); });
  }
  const svg = $("svg", el), cross = $(".cross", el), tip = $(".tip", el);
  svg.onpointermove = svg.onpointerdown = (e) => {
    const b = svg.getBoundingClientRect(), d = Math.max(1, Math.min(n, Math.round((((e.clientX - b.left) / b.width) * W - L) / (W - L - R) * n))), r = rows[d];
    cross.setAttribute("x1", x(d)); cross.setAttribute("x2", x(d)); cross.removeAttribute("hidden"); tip.hidden = false;
    tip.innerHTML = `Day ${d}<br>You ${fmt(r.a)}${f ? `<br>${esc(f.name)} ${fmt(r.b)}` : ""}<br>Needed ${fmt(r.need)}`;
    const px = (x(d) / W) * b.width; tip.style.left = (px > b.width / 2 ? px - tip.offsetWidth - 10 : px + 10) + "px";
  };
  svg.onpointerleave = () => { cross.setAttribute("hidden", ""); tip.hidden = true; };
}
function hourChart(el, hrs, h12, draw) {
  const W = 360, H = 120, B = 20, max = Math.max(...hrs.values()), bw = W / 24;
  let s = "";
  for (let h = 0; h < 24; h++) {
    const v = hrs.get(h) || 0, bh = v ? Math.max(4, (v / max) * (H - B - 4)) : 2, X = h * bw + 1.5, w = bw - 3, Y = H - B - bh, r = v ? 3 : 0;
    s += `<g data-h="${h}"><rect x="${h * bw}" y="0" width="${bw}" height="${H - B}" fill="transparent"/><path fill="var(--${v ? "me" : "line"})" d="M${X} ${H - B}V${Y + r}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}V${H - B}z"/></g>`;
  }
  for (const h of [0, 6, 12, 18]) s += `<text x="${h * bw + 1}" y="${H - 4}">${h12(h)}</text>`;
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Push-ups by hour of the day">${s}</svg><div class="tip" hidden></div>`;
  if (draw && !FX.still()) FX.seen(el, () => el.querySelectorAll("path").forEach((p, i) => hrs.get(i) && p.animate([{ transform: "scaleY(0)" }, { transform: "none" }], { duration: 700, delay: i * 28, easing: "cubic-bezier(.3,1.35,.5,1)", fill: "backwards" })));
  const tip = $(".tip", el), svg = $("svg", el);
  svg.onpointermove = svg.onpointerdown = (e) => {
    const g = e.target.closest("[data-h]"); if (!g) return;
    const h = +g.dataset.h, b = svg.getBoundingClientRect(); tip.hidden = false; tip.textContent = `${h12(h)}: ${plural(hrs.get(h) || 0)}`;
    tip.style.left = Math.min(b.width - tip.offsetWidth, (h * bw / W) * b.width) + "px";
  };
  svg.onpointerleave = () => (tip.hidden = true);
}

/* ---------- camera ---------- */
let facing = "user";
const sheet = $("#sheet");
let openEl = null;
function closeSheet() {
  const el = openEl; if (!el) return; openEl = null; document.body.classList.remove("held"); document.documentElement.classList.remove("cover");
  el.inert = true; el.querySelectorAll("[id]").forEach((x) => x.removeAttribute("id"));
  if (FX.still()) return el.remove();
  el.firstElementChild.closest(".cam") || $("main", el).animate([{ transform: "none" }, { transform: "translateY(60px) scale(.97)" }], { duration: 240, easing: "ease-in", fill: "forwards" });
  el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: "ease-in", fill: "forwards" }).onfinish = () => el.remove();
}
function openSheet(html, cls = "") {
  const el = document.createElement("div"), swap = openEl && openEl.className === ("full " + cls).trim(); el.className = ("full " + cls).trim(); el.innerHTML = html;
  if (openEl) openEl.remove(); openEl = el; sheet.append(el); document.body.classList.add("held"); document.documentElement.classList.toggle("cover", !cls);
  if (swap || FX.still()) return el;
  el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" });
  if (cls === "cam") $(".foot", el) && $(".foot", el).animate([{ transform: "translateY(60px)" }, { transform: "none" }], { duration: 560, easing: FX.SPRING });
  else [...$("main", el).children].forEach((c, i) => c.animate([{ opacity: 0, transform: "translateY(44px) scale(.97)" }, { opacity: 1, transform: "none" }], { duration: 560, delay: i * 40, easing: "cubic-bezier(.25,1.2,.4,1)", fill: "backwards" }));
  return el;
}

const repsBox = (v, off) => `<div class="reps"><button id="rm" type="button" aria-label="One less">−</button><input id="rn" type="text" inputmode="numeric" maxlength="3" value="${v || ""}" ${off ? "disabled" : ""}><button id="rp" type="button" aria-label="One more">+</button></div>`;
function openCount() {   // only when the month's free video space has run out
  const rest = left(S.me);
  const el = openSheet(`<main><header class="top"><h1>Log a set</h1><button class="icon" id="rx" aria-label="Close">${icon("x")}</button></header>
    <p class="dim">Videos are paused for now to stay free. Your push-ups still count.</p><label for="rn">Push-ups in this set</label>${repsBox("")}
    ${rest ? `<button class="btn quiet" id="ra">All ${rest} left</button>` : ""}<p class="err" id="re" role="alert"></p><button class="btn" id="rs">Send</button></main>`);
  const n = $("#rn", el), val = () => parseInt(n.value, 10) || 0, set = (v) => (n.value = Math.max(1, Math.min(400, v)));
  $("#rm", el).onclick = () => set(val() - 1); $("#rp", el).onclick = () => set(val() + 1); if (rest) $("#ra", el).onclick = () => set(rest); $("#rx", el).onclick = closeSheet;
  $("#rs", el).onclick = async () => {
    if (val() < 1 || val() > 400) { $("#re", el).textContent = "Type how many push-ups you did."; return; }
    $("#rs", el).disabled = true;
    try { const a = await api.rpc("begin_set", { reps: val(), ext: "none" }), s = await api.rpc("finish_set", { set_id: a.id }); closeSheet(); tab = "home"; feedDay = 0; scrollTo(0, 0); setState(s); }
    catch (e) { $("#re", el).textContent = friendly(e); $("#rs", el).disabled = false; if (/video needed/.test(e.message)) refresh(true); }
  };
}
async function openCamera() {
  if (draft) return openReview();
  const el = openSheet(`<div class="head"><button class="icon" id="cx" aria-label="Close camera">${icon("x")}</button><span class="num" id="ct">0:00</span><button class="icon" id="cs" aria-label="Switch camera">${icon("swap")}</button></div>
    <video id="cv" autoplay muted playsinline></video><div class="foot"><button class="rec" id="cr" aria-label="Start recording"><i></i></button></div>`, "cam");
  const kbps = S.kbps || C.videoKbps || 500;   // the server lowers this as the party and the numbers grow
  let stream, rec, timer, lock, closed = false;
  const stopAll = () => { closed = true; clearInterval(timer); stream && stream.getTracks().forEach((t) => t.stop()); lock && lock.release().catch(() => {}); document.removeEventListener("visibilitychange", hide); };
  const hide = () => { if (document.hidden && rec && rec.state === "recording") rec.stop(); };
  document.addEventListener("visibilitychange", hide);
  $("#cx", el).onclick = () => { if (rec) { rec.onstop = null; if (rec.state !== "inactive") rec.stop(); } stopAll(); closeSheet(); };
  async function start() {
    if (stream) stream.getTracks().forEach((t) => t.stop());
    const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: facing, width: { ideal: kbps < 300 ? 480 : 640 }, height: { ideal: kbps < 300 ? 360 : 480 }, frameRate: kbps < 300 ? { ideal: 15, max: 20 } : { ideal: 24, max: 30 } } });
    if (closed) return s.getTracks().forEach((t) => t.stop());
    stream = s; const v = $("#cv", el); v.srcObject = s; v.classList.toggle("flip", facing === "user");
  }
  try {
    if (!navigator.mediaDevices || !window.MediaRecorder) throw new Error("no camera");
    await start();
  } catch (e) {
    stopAll(); closeSheet();
    if (e.name === "NotAllowedError") return toast("The camera is blocked. Allow it for Plus One in your phone's settings.");
    return pickFile();
  }
  $("#cs", el).onclick = async () => { if (rec) return; facing = facing === "user" ? "environment" : "user"; try { await start(); } catch { toast("Couldn't switch camera."); } };
  $("#cr", el).onclick = async () => {
    const btn = $("#cr", el);
    if (rec) { if (rec.state === "recording") rec.stop(); return; }
    const type = ["video/mp4;codecs=avc1.42E01E", "video/mp4", "video/webm;codecs=vp8", "video/webm"].find((t) => MediaRecorder.isTypeSupported(t));
    const parts = [];
    try { rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: kbps * 1000 }); } catch { stopAll(); closeSheet(); return pickFile(); }
    rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
    rec.onstop = async () => {
      stopAll();
      const t = (rec.mimeType || type || "video/mp4").split(";")[0], blob = new Blob(parts, { type: t });
      if (!blob.size) { closeSheet(); return toast("Nothing was recorded. Try again."); }
      await saveDraft({ blob, ext: t.includes("webm") ? "webm" : "mp4", src: "cam", at: Date.now() }); openReview();
    };
    rec.start(); btn.classList.add("on"); el.classList.add("live"); btn.setAttribute("aria-label", "Stop recording"); $("#cs", el).hidden = true;
    const t0 = Date.now();
    timer = setInterval(() => {
      const s = Math.floor((Date.now() - t0) / 1000); $("#ct", el).textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
      if (s >= C.maxMinutes * 60 && rec.state === "recording") rec.stop();
    }, 250);
    try { lock = await navigator.wakeLock.request("screen"); } catch {}
  };
}
const pickFile = () => { toast("This phone can't record in the app, so pick a video instead."); fromGallery(); };
async function fromGallery(yesterday) {   // yesterday: asked for from the "you missed a day" screen
  if (draft) return openReview();
  const files = await UP.pick(); if (!files.length) return;
  const stop = new AbortController(), el = openSheet(`<main>${head(files.length > 1 ? files.length + " videos" : "Your video", "ux")}<p class="dim">Making ${files.length > 1 ? "one small video out of them" : "it smaller"}. Keep the app open.</p>${bar("shrink", 0, "me")}<p class="dim small" id="ut" style="margin-top:10px"></p></main>`);
  $("#ux", el).onclick = () => { stop.abort(); closeSheet(); };
  try {
    // Each file's real filming time. Without one, an old file date still tells us something; a date of today doesn't.
    const when = await Promise.all(files.map(async (f) => (await UP.filmed(f)) || (dayKey(f.lastModified) < dayKey(now()) ? f.lastModified : null))), known = when.filter(Boolean);
    if (yesterday === true && S.me.day_no > 0 && new Set(known.map(dayKey)).size > 1) throw new Error("Those videos are from different days. Send each day on its own.");
    const at = known.length === when.length ? Math.max(...known) : known.find((t) => dayKey(t) !== dayKey(now())) || null, no = judge(at, yesterday === true).no; if (no) throw new Error(no);
    const r = await UP.merge(files, S.kbps || 500, (p, t) => { $(".bar i", el).style.transform = `translateX(${p * 100 - 100}%)`; $("#ut", el).textContent = t || Math.round(p * 100) + "%"; }, stop.signal);
    if (stop.signal.aborted) return; if (r.blob.size > 25e6) throw new Error("This phone can't shrink that video, and it's too big to send. Trim it, or record in the app.");
    await saveDraft({ blob: r.blob, ext: r.ext, src: "lib", at: at || now(), filmed: at, asked: yesterday === true }); openReview();
  } catch (e) { if (!stop.signal.aborted) { closeSheet(); String(e.message).length > 60 ? tell("That video can't count", e.message) : toast(friendly(e)); } }
}

/* ---------- which day a clip counts for, and clips waiting for internet ---------- */
const dayKey = (t) => { const d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const yesterdayKey = () => { const d = new Date(now()); d.setDate(d.getDate() - 1); return dayKey(d); };
const forYesterday = (day) => day === yesterdayKey() && S.me.day_no > 1 && new Date(now()).getHours() < 12;   // filmed yesterday, and it's before noon
const filmedText = (t) => { const k = dayKey(t), h = time(t / 1000); return k === dayKey(now()) ? "today at " + h : k === yesterdayKey() ? "yesterday at " + h : "on " + new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "long" }) + " at " + h; };
const missedYesterday = () => { const o = S.me.day_no - 1; return o > 0 && (new Map(S.me.days).get(o) || 0) < o && !S.me.passes.includes(o); };
// The filming date only matters for a late upload: someone who missed yesterday and sends that video before noon.
// Everything else simply counts for today. Clips recorded in the app always keep the day they were recorded.
function judge(at, wantYesterday, cam) {
  if (S.me.day_no < 1) return {};
  if (!cam && !missedYesterday()) return {};
  if (!at) return wantYesterday ? { no: "It doesn't say when it was filmed, so it can't count for yesterday. Pick the original from your gallery, not a copy from a chat." } : {};
  const day = dayKey(at); if (day >= dayKey(now())) return {};
  if (forYesterday(day)) return { late: true };
  if (!cam && !wantYesterday) return {};
  return { no: `It was filmed ${filmedText(at)}. ` + (day === yesterdayKey() && S.me.day_no > 1 ? "Yesterday's videos are only taken until noon." : "It has to be filmed yesterday to count for yesterday.") };
}
const stamp = (d) => { const t = d.src === "lib" ? d.filmed : d.at; return t ? new Date(t).toISOString() : null; };
let queued = [];
async function loadQueue() { queued = await UP.queue.all(); if (S && tab === "home") render(); }
async function sendItem(q) {
  if (S.me.day_no > 0 && q.day < dayKey(now()) && !forYesterday(q.day)) throw new Error("past noon");
  if (!q.set) { q.set = await api.rpc("begin_set", { reps: q.reps, ext: q.ext, src: q.src, late: forYesterday(q.day), filmed: stamp(q) }); await UP.queue.patch(q.id, { set: q.set }); }
  try { await api.upload(q.set.path, q.blob, () => {}); setState(await api.rpc("finish_set", { set_id: q.set.id })); await keepClip(q.set.path, q.blob); }
  catch (e) { if (/too late|set not found/.test(e.message)) await UP.queue.patch(q.id, { set: null }); throw e; }
}
let flushing = false;
async function sendQueue() { if (flushing || api.demo || !queued.some((q) => !q.error)) return; flushing = true; try { const r = await UP.queue.flush(sendItem); if (r.sent) toast(r.sent === 1 ? "Your waiting video was sent" : r.sent + " waiting videos were sent"); } catch {} flushing = false; loadQueue(); }
addEventListener("online", () => refresh(true));

function openReview() {
  const shot = draft.src === "lib" ? draft.filmed : draft.at, verdict = judge(shot, draft.asked, draft.src !== "lib"), late = !!verdict.late, rest = late ? Math.max(0, S.me.day_no - 1 - (new Map(S.me.days).get(S.me.day_no - 1) || 0)) : left(S.me), locked = !!draft.id, url = URL.createObjectURL(draft.blob);
  const el = openSheet(`<main><header class="top"><h1>Send this set</h1><button class="icon" id="rx" aria-label="Close">${icon("x")}</button></header>
    <video class="review" src="${url}" controls playsinline muted></video>
    ${verdict.no ? `<div class="card note"><b>This can't count</b><div class="dim small">${esc(verdict.no)}</div></div>`
      : late ? `<div class="card note"><b>Counts for yesterday, day ${S.me.day_no - 1}</b><div class="dim small">Filmed ${filmedText(shot)}.</div></div>`
      : draft.asked && shot && S.me.day_no > 0 ? `<div class="card note"><b>Counts for today, not yesterday</b><div class="dim small">Filmed ${filmedText(shot)}.</div></div>`
      : draft.src === "lib" ? `<p class="dim small" style="margin:10px 4px 0">${shot ? "Filmed " + filmedText(shot) + "." : ""}</p>` : ""}
    <label for="rn">Push-ups in this video</label>
    ${repsBox(draft.reps, locked)}
    ${rest && !locked ? `<button class="btn quiet" id="ra">All ${rest} left</button>` : ""}
    <p class="err" id="re" role="alert"></p>
    <button class="btn" id="rs" ${verdict.no ? "disabled" : ""}>Send</button><div style="height:12px"></div><button class="btn quiet" id="rd">Delete it</button></main>`);
  const n = $("#rn", el), err = $("#re", el), send = $("#rs", el);
  const val = () => parseInt(n.value, 10) || 0, put = (v) => { if (!locked) n.value = Math.max(1, Math.min(400, v)); };
  $("#rm", el).onclick = () => put(val() - 1); $("#rp", el).onclick = () => put(val() + 1);
  if ($("#ra", el)) $("#ra", el).onclick = () => put(rest);
  const done = () => { URL.revokeObjectURL(url); closeSheet(); };
  $("#rx", el).onclick = () => { done(); render(); };
  $("#rd", el).onclick = async () => { await saveDraft(null); done(); render(); };
  send.onclick = async () => {
    const reps = val();
    if (reps < 1 || reps > 400) { err.textContent = "Type how many push-ups are in the video."; return; }
    if (draft.blob.size > 50 * 1024 * 1024) { err.textContent = "This video is over 50 MB. Record it in shorter clips."; return; }
    err.textContent = ""; el.querySelectorAll("button").forEach((b) => (b.disabled = true)); send.textContent = "Sending…"; send.classList.add("sending");
    try {
      if (!draft.id) { const r = await api.rpc("begin_set", { reps, ext: draft.ext, src: draft.src || "cam", late, filmed: stamp(draft) }); await saveDraft({ ...draft, reps, id: r.id, path: r.path }); }
      await api.upload(draft.path, draft.blob, (p) => { send.textContent = "Sending " + Math.round(p * 100) + "%"; send.style.setProperty("--p", p); });
      const had = S.me.ready || 0, s = await api.rpc("finish_set", { set_id: draft.id });
      await keepClip(draft.path, draft.blob); await saveDraft(null);
      done(); tab = "home"; feedDay = 0; scrollTo(0, 0); setState(s);
      const r = left(s.me); const o = s.me.day_no - 1, miss = o - (new Map(s.me.days).get(o) || 0); toast(!s.me.target ? "Sent. It counts for your chests." : late ? (miss > 0 && !s.me.passes.includes(o) ? `Sent for yesterday. ${miss} still to go for day ${o}.` : `Day ${o} is saved.${r ? ` ${r} left today.` : ""}`) : r ? `Sent. ${r} left today.` : `Day ${s.me.day_no} done.`); if (s.me.ready > had) chestPop(s.me.ready - had);
    } catch (e) {
      const msg = String(e.message);
      if (/Failed to fetch|Load failed|NetworkError/.test(msg)) {
        await UP.queue.add({ blob: draft.blob, ext: draft.ext, reps, src: draft.src || "cam", day: (draft.src === "lib" && !late) ? dayKey(now()) : dayKey(draft.at || Date.now()), at: draft.at || Date.now(), filmed: draft.src === "lib" && !late && !(draft.filmed && dayKey(draft.filmed) === dayKey(now())) ? now() : draft.filmed || null, set: draft.id ? { id: draft.id, path: draft.path } : null });
        await saveDraft(null); done(); tab = "home"; await loadQueue(); return toast("No internet. It's saved and sends by itself.");
      }
      if (/too late|set not found/.test(msg)) await saveDraft({ blob: draft.blob, ext: draft.ext, reps: draft.reps, src: draft.src, at: draft.at, filmed: draft.filmed, asked: draft.asked });
      openReview(); $("#re", openEl).textContent = friendly(e);
    }
  };
}

/* ---------- sign in ---------- */
let joining = true, newFace = startLook();
const linkCode = (location.search.match(/[?&]p=([A-Za-z0-9]{6})/) || [])[1]; if (linkCode) store.set("code", linkCode.toUpperCase());
function renderAuth(app) {
  const first = !$(".auth", app), code = store.get("code") || "";
  if (isIOS && !installed && !installSkipped) {
    app.innerHTML = `<main class="auth"><h1 class="big">Add it to your Home Screen</h1><p class="dim">iPhones only allow reminders from apps on the Home Screen.</p>
      <ol class="card"><li>Tap the <b>Share</b> button in Safari.</li><li>Choose <b>Add to Home Screen</b>, then <b>Add</b>.</li><li>Open Plus One from the new icon and join there.</li></ol>
      ${code ? `<div class="card"><div class="dim small">You'll need this code</div><div class="code">${esc(code)}</div></div>` : ""}
      <button class="btn quiet" id="skip" style="margin-top:12px">Continue in Safari without reminders</button></main>`;
    if (first) FX.enter($("main", app));
    $("#skip").onclick = () => { installSkipped = true; render(); }; return;
  }
  app.innerHTML = `<main class="auth"><form>
    ${joining ? `<button type="button" class="hero enter" id="af" aria-label="Change your icon">${face({ look: newFace }, "xl")}<span class="dim small">Change</span></button>` : `<h1 class="big enter">Plus One</h1>`}
      <input id="an" class="enter" aria-label="Name" placeholder="Name" autocomplete="username" maxlength="20" required>
      <input id="ap" class="enter" type="password" aria-label="Password" placeholder="Password" autocomplete="${joining ? "new-password" : "current-password"}" minlength="6" required>
      ${joining ? `<div class="enter"><p class="small lab">Birthday, no year</p>${bdayBox()}<p class="small lab" style="margin-top:16px">Group code <span class="dim">(optional)</span></p>${codeBox(code)}<p class="dim small" style="margin:10px 0 0">No code? You get your own group.</p></div>` : ""}
      <p class="err" role="alert"></p><button class="btn enter">${joining ? "Join" : "Sign in"}</button></form>
      <button class="link enter" id="aj">${joining ? "I already have an account" : "I'm new here"}</button></main>`;
  if (first) FX.enter($("main", app));
  if (joining) {
    bindCode(app);
    $("#af").onclick = () => openLook(newFace, [], async (l) => { newFace = l; $("#af .av").outerHTML = face({ look: l }, "xl"); }, false, true);
  }
  $("#aj").onclick = () => { joining = !joining; $("#app").innerHTML = ""; render(); };
  $("form", app).onsubmit = async (e) => {
    e.preventDefault(); const b = $("form .btn", app), err = $(".err", app), name = $("#an").value.trim(), pw = $("#ap").value;
    lastCode = joining ? $("#code").value : ""; if (lastCode && lastCode.length !== 6) { err.textContent = "The group code has six characters. Leave it empty to start your own group."; return; }
    const bday = joining ? bdayVal(app) : ""; if (joining && !bday) { err.textContent = "Pick your birthday (day and month)."; return; }
    b.disabled = true; err.textContent = "";
    try {
      if (joining) { store.set("skin", null); store.set("theme", null); applyTheme(); }   // a new account starts plain
      if (joining) await api.signUp(name, pw, { bday, code: lastCode, tz: Intl.DateTimeFormat().resolvedOptions().timeZone }); else await api.signIn(name, pw);
      store.set("code", null); S = null; tab = "home"; render(); await refresh(); if (joining && S) { S.me.look = newFace; openTour(); await call("set_look", { new_look: newFace }); }   // the guide is the first thing a new person sees
    } catch (x) { if ($(".err", app)) { $(".err", app).textContent = friendly(x); b.disabled = false; const c = $("#code"); if (c && lastCode && /Database error saving|code not found|party full/.test(String(x.message))) { c.value = ""; c.oninput(); } } else toast(friendly(x)); }
  };
}

/* ---------- notifications ---------- */
const bytes = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
async function enablePush() {
  try {
    if (api.demo) return toast("Reminders work once the real app is set up.");
    if (!("PushManager" in window)) return toast(isIOS ? "Add Plus One to your Home Screen first, then open it from there." : "This browser can't do reminders. Use Chrome.");
    if ((await Notification.requestPermission()) !== "granted") return toast("Reminders are blocked. Allow them for Plus One in your phone's settings.");
    if (await syncPush()) { await api.rpc("test_push"); toast("Reminders are on. A test one is coming."); }
    else toast("The server isn't ready for reminders yet. Try again in 5 minutes.");
  } catch (e) { toast(friendly(e)); }
  render();
}
async function syncPush() {
  if (!S || !S.vapid) { await refresh(true); if (!S || !S.vapid) return false; }
  const reg = await navigator.serviceWorker.ready; let sub = await reg.pushManager.getSubscription();
  if (sub && store.get("vapid") !== S.vapid) { await sub.unsubscribe(); sub = null; }
  sub ||= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(S.vapid) });
  store.set("vapid", S.vapid); const j = sub.toJSON();
  await api.rpc("save_sub", { endpoint: j.endpoint, p256dh: j.keys.p256dh, auth_key: j.keys.auth });
  return true;
}

/* ---------- updates ---------- */
const askVersion = (w) => new Promise((ok) => { if (!w) return ok(null); const c = new MessageChannel(); c.port1.onmessage = (e) => ok(e.data); w.postMessage("version", [c.port2]); setTimeout(() => ok(null), 2000); });
const APP = "1.4.5";   // the same as VERSION in sw.js
let reg = null, updating = false;
async function foundUpdate(w) { const v = await askVersion(w); if (v) { update = v; if (S && tab === "home") render(); } }
async function startWorker() {
  if (!("serviceWorker" in navigator) || !location.protocol.startsWith("http")) return;
  try {
    navigator.serviceWorker.addEventListener("controllerchange", () => updating && location.reload());
    reg = await navigator.serviceWorker.register("sw.js", { updateViaCache: "none" });
    if (reg.waiting && navigator.serviceWorker.controller) foundUpdate(reg.waiting);
    reg.addEventListener("updatefound", () => { const w = reg.installing; w.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) foundUpdate(w); }); });
  } catch {}
}
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function doUpdate() {
  if (reg && reg.waiting) { updating = true; reg.waiting.postMessage("activate"); await wait(4000); }   // the page reloads by itself when that works
  // The phone's own way got stuck: throw the old copy away and load everything fresh. Sign-in and waiting videos are kept somewhere else.
  toast("Updating…"); const all = ["./", ...[...document.querySelectorAll("script[src],link[rel=stylesheet]")].map((x) => x.src || x.href)];
  try { await Promise.all(all.map((u) => timed(u, { cache: "reload" }, 15000))); } catch { return toast("No connection. Try again in a moment."); }
  try { for (const k of await caches.keys()) if (k.startsWith("shell-")) await caches.delete(k); if (reg) await Promise.race([reg.unregister(), wait(3000)]); } catch {}
  location.reload();
}
// What the server has right now, asked directly
async function newest() {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 8000);
  try { const s = await (await fetch("sw.js?now=" + Date.now(), { cache: "no-store", signal: c.signal })).text(), g = (k) => (s.match(new RegExp("const " + k + ' = "([^"]*)"')) || [])[1]; return { version: g("VERSION"), notes: g("NOTES") }; } finally { clearTimeout(t); }
}
// The refresh button at the top: the newest videos and numbers right away, and a new version of the app if there is one.
let reloading = false;
async function reloadNow() {
  if (reloading) return; reloading = true; const spin = () => $('[data-act="reload"]')?.classList.toggle("spinning", reloading), t0 = Date.now(); spin();
  const ver = newest().catch(() => null);
  try {
    setState(await api.rpc("get_state")); spin(); sendQueue(); if (mode === "chat") pollChat();
    const live = await ver;
    if (live && live.version && live.version !== APP) { toast(`Getting version ${live.version}…`); reg && reg.update().catch(() => {}); for (let i = 0; reg && i < 16 && !reg.waiting; i++) await wait(500); await doUpdate(); }
    else toast("You're up to date.");
  } catch (e) { toast(friendly(e)); }
  await wait(Math.max(0, 700 - (Date.now() - t0))); reloading = false; spin();
}
async function checkUpdate(e) {
  const b = $("b", e.currentTarget), el = openEl, was = b.textContent, say = (t) => (b.textContent = t); if (b.dataset.on) return; b.dataset.on = 1; say("Checking…");
  try {
    const live = await newest(); if (!live.version) throw 0;
    if (APP === live.version) return toast(`You're on ${APP}, the newest version.`);
    say(`Getting ${live.version}…`); reg && reg.update().catch(() => {});
    for (let i = 0; reg && i < 40 && !reg.waiting; i++) await wait(500);
    update = live; if (openEl === el) { closeSheet(); tab = "home"; render(); scrollTo(0, 0); }
  } catch { toast("No connection. Try again in a moment."); } finally { say(was); delete b.dataset.on; }
}

/* ---------- settings ---------- */
async function signOut() {
  try { const r = await navigator.serviceWorker.ready, sub = await r.pushManager.getSubscription(); if (sub) { await api.rpc("drop_sub", { sub_endpoint: sub.endpoint }); await sub.unsubscribe(); } } catch {}
  store.set("state", null); S = null; talk = null; api.signOut(); closeSheet(); $("#app").innerHTML = ""; joining = false; render();
}

/* ---------- go ---------- */
document.addEventListener("visibilitychange", () => { if (!document.hidden) { refresh(true); reg && reg.update().catch(() => {}); } });
let beat = 0;
setInterval(() => { if (document.hidden || openEl || api.demo || !S || (S.friends.length > 9 && ++beat % 3)) return; refresh(true); }, 30000);
(async () => {
  startWorker(); await loadDraft(); if (S && !S.group) S = null; render(); await loadQueue(); await refresh();
  if (!api.demo && api.signedIn() && window.Notification && Notification.permission === "granted") syncPush().catch(() => {});
})();
