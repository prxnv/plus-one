"use strict";
/* Groups, chat, icons, chests, settings and missed days. app.js holds the core. */
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const KEY = { hat: "hat", eye: "eye", hair: "h", beard: "f", ch: "ch", aura: "aura", fx: "fx" };
const KINDS = { hat: "Hats", eye: "Glasses", hair: "Hair", beard: "Facial hair", ch: "Characters", aura: "Auras", fx: "Name effects", theme: "Themes" };
const RARE = ["", "Common", "Rare", "Epic", "Legendary", "Golden"];
const hash = (t) => [...String(t)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
// People who haven't made an icon yet get a simple one of their own, always the same.
const lookOf = (p) => { const l = p.look && p.look.b ? { ...p.look } : startLook(); if (p.bday) l.hat = "bday"; return l; };
const tint = (a) => (AURA.all[a] ? `--au:${AURA.all[a][2]}` : "");
const face = (p, cls = "") => { const l = lookOf(p), a = cls === "flat" ? "" : AURA.html(l.aura); return `<span class="av ${cls} ${a ? "au" : ""}" style="${tint(l.aura)}" aria-hidden="true">${AV.svg(l)}${a}</span>`; };
const FXS = ["wave", "bounce", "pulse", "shine", "rainbow", "glitch", "float", "flicker"];
const nameTag = (p, text) => {
  const l = p.look || {}, fx = FXS.includes(l.fx) ? l.fx : "", t = text || p.name, split = /wave|flicker/.test(fx);
  return `<b class="nm ${fx ? "fx-" + fx : ""} ${AURA.all[l.aura] ? "tint" : ""}" style="${tint(l.aura)}" ${fx === "glitch" ? `data-t="${esc(t)}"` : ""}>${split ? [...t].map((c, i) => `<i style="--i:${i}">${c === " " ? "&nbsp;" : esc(c)}</i>`).join("") : `<span>${esc(t)}</span>`}</b>`;
};
const LIST = { ...AV.items, aura: AURA.all };
const itemName = (k, id) => (k === "pass" ? "Golden Pass" : k === "theme" ? (THEMES.all[id] || ["Theme"])[0] : ((LIST[k] || {})[id] || ["Mystery"])[0]);
const itemRare = (k, id) => (k === "pass" ? 5 : k === "theme" ? (THEMES.all[id] || [0, 0, 1])[2] : ((LIST[k] || {})[id] || [0, 1])[1]) || 1;
const itemArt = (k, id, c) => (k === "theme" ? THEMES.swatch(id) : k === "aura" ? face({ look: { ...lookOf(S.me), aura: id } }) : AV.item(k, id, c == null ? undefined : +c));
const head = (t, id) => `<header class="top"><h1>${t}</h1><button class="icon" id="${id}" aria-label="Close">${icon("x")}</button></header>`;
const groupName = (g) => g.name || "Plus One";
const flying = new Set();   // the same request is never sent twice at once, however often a button is tapped
const call = async (name, args, msg, err = toast) => {
  const k = name + JSON.stringify(args || {}); if (flying.has(k)) return false; flying.add(k);
  try { setState(await api.rpc(name, args)); if (msg) toast(msg); return true; } catch (e) { err(friendly(e)); return false; } finally { flying.delete(k); }
};
const sameName = (a, b) => [a, b].map((t) => (t || "").normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase()).reduce((x, y) => x === y);

// Our own yes/no box. With a value it asks for text instead. Resolves to true, the text, or null.
const tell = (title, text) => ask(title, text, "OK").then(() => {});
function ask(title, text, ok, value) {
  return new Promise((done) => {
    const el = document.createElement("div"); el.className = "ask"; el.innerHTML = `<form class="card" role="alertdialog" aria-label="${esc(title)}"><h2>${esc(title)}</h2>${text ? `<p class="dim">${esc(text)}</p>` : ""}${value === undefined ? "" : `<input maxlength="24" value="${esc(value)}" aria-label="${esc(title)}">`}<div class="row"><button type="button" class="btn quiet">Cancel</button><button class="btn">${esc(ok)}</button></div></form>`;
    const end = (v) => { el.remove(); done(v); }, i = $("input", el); document.body.append(el);
    FX.still() || el.firstChild.animate([{ opacity: 0, transform: "translateY(24px) scale(.94)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: FX.SPRING });
    el.onclick = (e) => { if (e.target === el || e.target.closest("[type=button]")) end(null); }; $("form", el).onsubmit = (e) => { e.preventDefault(); end(i ? i.value.trim() : true); }; (i || $(".btn:not(.quiet)", el)).focus({ preventScroll: true });
  });
}

// A row of buttons that visibly carries on: soft edges, an arrow, and it can be dragged or wheeled with a mouse.
const rail = (inner, cls = "") => `<div class="rail ${cls}"><div class="chips">${inner}</div><button type="button" class="more-l" aria-label="Scroll back" tabindex="-1">${icon("back")}</button><button type="button" class="more-r" aria-label="Scroll on" tabindex="-1">${icon("back")}</button></div>`;
function bindRail(el, keep) {
  el.querySelectorAll(".rail").forEach((w) => {
    const s = $(".chips", w), on = $('[aria-pressed="true"]', s), upd = () => { w.dataset.l = s.scrollLeft > 6; w.dataset.r = s.scrollLeft < s.scrollWidth - s.clientWidth - 6; };
    if (on && !keep) s.scrollLeft = on.offsetLeft - (s.clientWidth - on.offsetWidth) / 2;
    const by = (d) => s.scrollBy({ left: d * s.clientWidth * 0.7, behavior: FX.still() ? "auto" : "smooth" }); let x0 = null, l0 = 0, far = 0;
    s.onscroll = upd; $(".more-l", w).onclick = () => by(-1); $(".more-r", w).onclick = () => by(1);
    s.onwheel = (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { s.scrollLeft += e.deltaY; e.preventDefault(); } };
    s.onpointerdown = (e) => { if (e.pointerType === "mouse") { x0 = e.clientX; l0 = s.scrollLeft; far = 0; } }; s.onpointermove = (e) => { if (x0 !== null) { far = Math.max(far, Math.abs(e.clientX - x0)); s.scrollLeft = l0 - e.clientX + x0; } };
    s.onpointerup = s.onpointerleave = () => { x0 = null; }; s.addEventListener("click", (e) => { if (far > 6) { e.stopPropagation(); e.preventDefault(); far = 0; } }, true);
    requestAnimationFrame(upd);
  });
}

/* ---------- groups ---------- */
const seen = store.get("seen") || {};
const news = (g) => g.begs || (seen[g.id] !== undefined && g.rev > seen[g.id]);
function openGroups() {
  const el = openSheet(`<main>${head("Your groups", "gx")}<p class="dim small">One upload counts in every group.</p>
    ${S.groups.map((g) => `<button class="card group" data-g="${g.id}"><span class="stack">${g.faces.slice(0, 4).map((f) => face(f, "flat")).join("")}</span><span class="grow"><b>${esc(groupName(g))}</b><span class="dim small">${g.n} ${g.n === 1 ? "person" : "people"}${g.state === "out" ? " · You're out" : g.state === "in" ? "" : " · You missed a day"}</span></span>${g.id === S.group.id ? icon("tick") : news(g) ? '<i class="ping"></i>' : ""}</button>`).join("")}
    <section><h2>New group</h2><form id="gn" novalidate><input id="gt" maxlength="24" placeholder="Name" aria-label="Group name" autocomplete="off" enterkeyhint="done"><p class="err" role="alert"></p><button class="btn quiet">Create</button></form></section>
    <section><h2>Join a group</h2><form id="gj">${codeBox("")}<p class="err" role="alert"></p><button class="btn">Join</button></form></section></main>`);
  bindCode(el); $("#gx", el).onclick = closeSheet;
  // One request at a time: the button says so straight away and stays off until there's an answer.
  let busy = false;
  const go = async (n, a, m, form, word) => {
    if (busy) return; busy = true; const bt = form && $(".btn", form), was = bt && bt.textContent, say = form ? (t) => ($(".err", form).textContent = t) : toast;
    if (bt) { say(""); bt.textContent = word; bt.disabled = true; }
    const ok = await call(n, a, m, say); busy = false; if (bt) { bt.textContent = was; bt.disabled = false; }
    if (ok && openEl === el) { closeSheet(); lastHome = null; shown = null; $("#app").innerHTML = ""; render(); }
  };
  el.querySelectorAll("[data-g]").forEach((b) => (b.onclick = () => go("get_state", { grp: b.dataset.g })));
  $("#gn", el).onsubmit = (e) => { 
    e.preventDefault(); const f = e.target, nm = $("#gt", el).value.trim().replace(/\s+/g, " "), bad = !nm ? "Give the group a name first." : S.groups.some((g) => sameName(groupName(g), nm)) ? "You already have a group with that name. Pick another." : "";
    if (bad) { $(".err", f).textContent = bad; return; } go("new_group", { nm }, "Group created. Share its code from the Party tab.", f, "Creating…");
  };
  $("#gj", el).onsubmit = (e) => { e.preventDefault(); const c = $("#code", el).value; c.length === 6 ? go("join_party", { party_code: c }, "You're in", e.target, "Joining…") : ($(".err", e.target).textContent = "Type all six characters."); };
}

/* ---------- icon editor ---------- */
const BODY = [["boy", "Male"], ["girl", "Female"], ["vedant", "Vedant"]];
const FREE = { buzz: "Buzz cut" }, bare = (v) => String(v ?? "").split(".")[0];
// Puts one thing on a look. Characters are bodies, so hair, beards, hats and glasses all go on top of them. Hair and beards take the hair colour, won ones too ("id.colour").
function dress(l, k, v) {
  const tint = (x) => (String(x || "").includes(".") ? bare(x) + "." + (+l.hc || 0) : x);
  if (k === "ch" && v) { if (!l.ch || !l.on) { l.h = l.f = "none"; l.on = "1"; } l.ch = v; }
  else if (k === "ch" || k === "b") { if (l.ch) { delete l.ch; delete l.on; if (l.h === "none") l.h = "short"; } if (k === "b") { l.b = v; if (v === "girl") l.f = "none"; } }
  else if (k === "h" || k === "f") { if (l.ch && !l.on) { l.h = l.f = "none"; l.on = "1"; } l[k] = tint(v); }
  else if (k === "hc") { l.hc = v; l.h = tint(l.h); l.f = tint(l.f); }
  else if (v === "") delete l[k]; else l[k] = v;
  return l;
}
function openLook(now, items, save, bday, first) {   // first: signing up, so only what everybody has
  let l = { b: "boy", s: 3, h: "short", hc: 0, f: "none", ...now }, tab = "b"; if (String(l.h).includes(".")) l.hc = +String(l.h).split(".")[1];
  const mine = (k) => items.filter((i) => i[1] === k).map((i) => i[2] + (i[3] == null ? (k === "hair" || k === "beard" ? ".0" : "") : "." + i[3]));
  const T = { b: ["Body", () => [...BODY.map(([v]) => ["b", v]), ...mine("ch").map((v) => ["ch", v, 1])]], s: ["Skin", () => (l.ch ? [] : AV.skins.map((_, i) => ["s", i]))], h: ["Hair", () => AV.free.hair.map((v) => ["h", v])], hc: ["Hair colour", () => AV.colors.map((_, i) => ["hc", i])],
    f: ["Beard", () => AV.free.beard.map((v) => ["f", v])], hat: ["Hats"], eye: ["Glasses"], aura: ["Aura"], fx: ["Name"] };
  if (first) ["hat", "eye", "aura", "fx"].forEach((k) => delete T[k]);
  const kindOf = { h: "hair", f: "beard" };
  const el = openSheet(`<main>${head("Your icon", "ix")}<div class="hero" id="lp"></div>${rail(Object.entries(T).map(([k, t]) => `<button data-t="${k}">${t[0]}</button>`).join(""), "tabs")}<div class="opts" id="lo"></div><div class="stick"><button class="btn" id="is">Save</button></div></main>`);
  const same = (k, v) => (k === "b" ? !l.ch && l.b === v : k === "h" || k === "f" ? (l.ch && !l.on ? "none" : bare(l[k])) === bare(v) : String(l[k] ?? "") === String(v ?? ""));
  const draw = (pop) => {
    $("#lp", el).innerHTML = face({ look: l, bday }, "xl") + nameTag({ look: l, name: S ? S.me.name : "Your name" }); if (pop) { FX.pop($(".av", el)); if (tab === "aura") AURA.burst($("#lp .av", el)); }
    el.querySelectorAll("[data-t]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.t === tab));
    const won = tab in { b: 1, s: 1, hc: 1 } ? [] : mine(kindOf[tab] || tab).map((v) => [tab, v, 1]), free = T[tab][1] ? T[tab][1]() : [[tab, ""]], all = [...free, ...won];
    $("#lo", el).className = "opts" + (tab === "b" ? " three" : ""); $("#lo", el).innerHTML = (bday && tab === "hat" ? `<p class="dim small wide">It's your birthday, so you're wearing the birthday hat today.</p>` : "") + all.map(([k, v, w], i) => {
      const t = dress({ ...l }, k, v); if (k === "h" || k === "f") delete t.hat;
      const art = k === "fx" ? (v ? nameTag({ look: { fx: v, aura: l.aura }, name: "Aa" }) : "Off") : v === "" ? "Off" : k === "hc" ? `<i class="dot-c" style="background:${AV.colors[v]}"></i>` : k === "aura" ? face({ look: { ...l, aura: v } }) : AV.svg(t), name = k === "b" ? BODY.find((x) => x[0] === v)[1] : k === "s" || k === "hc" ? "" : v === "" ? "None" : w ? itemName(kindOf[k] || k, String(v).split(".")[0]).replace(/ name$/, "") : v === "none" ? "None" : FREE[v] || v[0].toUpperCase() + v.slice(1);
      return `<button class="opt ${w ? "won" : ""}" data-i="${i}" aria-pressed="${same(k, v)}" aria-label="${esc(name || (k === "s" ? "Skin " : "Colour ") + (+v + 1))}"><span class="art">${art}</span>${name ? `<span class="cap">${esc(name)}</span>` : ""}</button>`;
    }).join("") + (tab === "s" && l.ch ? `<p class="dim small wide">Characters come with their own skin.</p>` : tab === "b" && !mine("ch").length && !first ? `<p class="dim small wide">Characters you win from chests show up here too.</p>` : won.length || T[tab][1] ? "" : `<p class="dim small wide">Win these from your weekly chests.</p>`);
    el.querySelectorAll("[data-i]").forEach((b) => (b.onclick = () => { const [k, v] = all[b.dataset.i]; dress(l, k, v); draw(1); }));
  };
  el.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { tab = b.dataset.t; draw(); b.scrollIntoView({ inline: "center", block: "nearest", behavior: FX.still() ? "auto" : "smooth" }); }));
  draw(); bindRail(el); $("#ix", el).onclick = closeSheet;
  $("#is", el).onclick = async () => { try { await save(l); closeSheet(); } catch (e) { toast(friendly(e)); } };
}
const pickMyIcon = () => openLook(lookOf({ ...S.me, bday: false }), S.me.items, async (l) => setState(await api.rpc("set_look", { new_look: l })), S.me.bday);
const startLook = () => ({ b: "boy", s: 3, h: "short", hc: 0, f: "none" });   // everybody begins the same: male, tan, short black hair

/* ---------- chests ---------- */
let kindTab = "all";
const ready = () => S.me.ready || 0;
const worn = (k, v) => { if (k === "theme") return themeId() === v; if (!(k in KEY)) return false; const l = lookOf({ ...S.me, bday: false }), x = String(l[KEY[k]] || ""); return k === "hair" || k === "beard" ? !(l.ch && !l.on) && x.includes(".") === v.includes(".") && bare(x) === bare(v) : x === v; };
const pct = (x) => (x >= 0.1 ? Math.round(x * 100) : (x * 100).toFixed(x < 0.01 ? 2 : 1)) + "%";
function renderChest(m) {
  const me = S.me, n = ready(), free = n > 0 && !me.items.some((i) => i[0] === 0), it = me.items.filter((i) => i[1] !== "pass"), pass = me.items.filter((i) => i[1] === "pass" && !i[4]).length, kinds = Object.keys(KINDS).filter((k) => it.some((i) => i[1] === k));
  if (kindTab !== "all" && !kinds.includes(kindTab)) kindTab = "all";
  const total = Object.keys(KINDS).reduce((a, k) => a + (k === "theme" ? Object.values(THEMES.all).filter((t) => t[1] === "won").length : Object.keys(LIST[k]).length), 0), have = new Set(it.map((i) => i[1] + i[2])).size;
  if (!put(m, `<header class="top"><h1>Chests</h1><button class="icon" id="ci" aria-label="What you can win">${icon("info")}</button><button class="icon" data-act="settings" aria-label="Settings">${icon("gear")}</button></header>
    ${me.bday_chest ? `<button class="card row gold" id="cb"><span class="grow"><b>Your birthday chest</b><span class="dim small">Rare or better, guaranteed.</span></span><span class="btn mini">Open</span></button>` : ""}
    <div class="chest"><button id="co" ${n ? "" : "disabled"} aria-label="${n ? "Open a chest" : "Chest, locked"}">${CHEST.box(n ? "ready" : "locked")}</button><h2>${free ? "Your first chest is free" : n ? (n === 1 ? "A chest is ready" : n + " chests are ready") : me.day_no < 1 ? "Next chest after day 7" : `${me.week_days} of 7 days`}</h2>
      <div class="week" aria-hidden="true">${Array.from({ length: 7 }, (_, i) => `<i class="${i < me.week_days || (n && !free) ? "y" : ""}"></i>`).join("")}</div>
      <p class="dim small">${free ? "You keep whatever is inside. After this, finish 7 days in a row to earn more." : "Finish 7 days in a row to earn one."}</p>${me.mystery == null || me.day_no < 1 || me.day_no > 364 ? "" : `<div class="goal"><div class="row small"><span class="grow">Mystery chest</span><span class="dim">${me.mystery ? "Found this week" : "Hidden behind one day this week"}</span></div></div>`}${me.goal ? `<div class="goal"><div class="row small"><span class="grow">Next bonus chest</span><span class="dim">${fmt(me.goal - me.total)} push-ups to go</span></div><div class="bar"><i style="width:${Math.max(3, Math.min(100, (me.total - (me.from || 0)) / (me.goal - (me.from || 0)) * 100))}%"></i></div></div>` : ""}${n ? `<button class="btn" id="cg">Open</button>` : ""}</div>
    ${pass ? `<div class="card gold row"><span class="pic">${AV.item("pass", "pass")}</span><span class="grow"><b>Golden Pass${pass > 1 ? " x" + pass : ""}</b><span class="dim small">Skip one day. It still counts.</span></span><button class="btn mini" id="cu">Use</button></div>` : ""}
    <section><div class="row"><h2 class="grow" style="margin:0">Yours</h2><button class="link see" id="ca">All ${total}</button></div><p class="dim small" style="margin:0">You have ${have} of ${total}.</p>
      ${it.length ? `${rail(["all", ...kinds].map((k) => `<button data-k="${k}" aria-pressed="${k === kindTab}">${k === "all" ? "All" : KINDS[k]}</button>`).join(""))}<div class="opts big">${it.filter((i) => kindTab === "all" || i[1] === kindTab).map((i) => { const v = i[2] + (i[3] == null ? "" : "." + i[3]); return `<button class="opt won r${itemRare(i[1], i[2])}" data-e="${i[1]}|${esc(v)}" aria-pressed="${worn(i[1], v)}">${itemArt(i[1], i[2], i[3])}<span>${esc(itemName(i[1], i[2]))}</span></button>`; }).join("")}</div><p class="dim small">Tap something to wear it. Tap again to take it off.</p>` : `<div class="card dim" style="margin-top:12px">Everything you win lands here, and you can wear it straight away.</div>`}</section>`)) return;
  const on = (id, f) => { const b = $(id, m); if (b) b.onclick = f; };
  bindRail(m); on("#ci", openOdds); on("#ca", () => openAll()); on("#cg", () => openChest()); on("#co", () => n && openChest()); on("#cb", () => openChest(true)); on("#cu", () => usePass(false));
  m.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => { kindTab = b.dataset.k; renderChest(m); }));
  m.querySelectorAll("[data-e]").forEach((b) => (b.onclick = (e) => { const [k, v] = b.dataset.e.split("|"); wear(k, v, e); }));
}
async function wear(k, v, e) {
  if (k === "theme") { setTheme(themeId() === v ? "black" : v, e); return render(); }
  const l = lookOf({ ...S.me, bday: false }), key = KEY[k], hairy = k === "hair" || k === "beard";
  if (worn(k, v)) dress(l, key, key === "h" ? (l.ch ? "none" : "short") : key === "f" ? "none" : ""); else { if (hairy && v.includes(".")) dress(l, "hc", +v.split(".")[1]); dress(l, key, v); }
  if (S.me.bday && k === "hat") toast("It's your birthday, so the birthday hat stays on today."); await call("set_look", { new_look: l });
}
async function usePass(yesterday) {
  if (!(await ask("Use your Golden Pass?", `Day ${S.me.day_no - (yesterday ? 1 : 0)} counts as done, even with 0 push-ups. It only works once.`, "Use it"))) return;
  if (await call("use_pass", { for_yesterday: yesterday }, "Golden Pass used. That day counts.")) { const r = $(".ring") || $(".top"); r && FX.burst(r, true); }
}
function openChest(birthday = false) {
  const roll = async () => {
    const p = await api.rpc("open_chest", birthday ? { birthday: true } : {});
    return { ...p, name: itemName(p.kind, p.id), label: S.me.name };
  };
  CHEST.open({ roll, sound: store.get("sound") !== false, art: (p) => itemArt(p.kind, p.id, p.color), onDone: async (p, err) => {
    if (err) return toast(friendly(err)); await refresh(true);
    if (p && p.kind !== "pass" && (await ask(p.name, "Wear it now?", "Wear it"))) wear(p.kind, p.id + (p.color == null ? "" : "." + p.color));
  } });
}
function openOdds() {
  const p = S.me.odds, r = [0, 0.56, 0.28, 0.12, 0.04], el = openSheet(`<main>${head("What you can win", "ox")}
    <div class="card gold"><div class="row"><span class="pic">${AV.item("pass", "pass")}</span><span class="grow"><b>Golden Pass</b><span class="dim small">One day off. It still counts as done.</span></span><span class="num odd">${pct(p)}</span></div><p class="dim small" style="margin-top:12px">Tuned to your group, so there's about an 80% chance that someone wins one this year. Nobody might. Someone might win two.</p></div>
    <div class="card">${[4, 3, 2, 1].map((k) => `<div class="odds r${k}"><b class="grow rt r${k}"><span>${RARE[k]}</span></b><i style="--w:${r[k] * 90}%"></i><span class="num">${pct(r[k] * (1 - p))}</span></div>`).join("")}</div>
    <section><h2>In every chest</h2><div class="opts big">${Object.keys(KINDS).map((k) => { const ids = idsOf(k); return `<button class="opt" data-all="${k}">${itemArt(k, ids[hash(k) % ids.length], 4)}<span>${KINDS[k]}</span><span class="dim">${ids.length}</span></button>`; }).join("")}</div><button class="btn quiet" id="oa">See everything</button></section>
    <section><h2>Good to know</h2><div class="card facts">${[["No repeats", "Nothing comes twice until you have it all."], ["Legendary guarantee", "20 chests without one? The next is Legendary for sure.", Math.min(20, S.me.dry || 0) + "/20"], ["Weekly chest", "Finish 7 days in a row."], ["Mystery chest", "One day each week hides one. Finish your push-ups to find it."], ["Bonus chests", "At 10, 50, 100 and 250 push-ups, then every 500, every 1,000 from 5,000 and every 2,000 from 20,000."], ["Birthday chest", "Always Rare or better."], ["Colours", "Hats and glasses come in one of 12. Hair and beards can be any of them, whenever you like."]].map(([h, x, n]) => `<div class="fact"><div class="grow"><b>${h}</b><span class="dim small">${x}</span></div>${n ? `<span class="num">${n}</span>` : ""}</div>`).join("")}</div></section></main>`); el.querySelectorAll("[data-all]").forEach((b) => (b.onclick = () => openAll(b.dataset.all))); $("#oa", el).onclick = () => openAll(); $("#ox", el).onclick = closeSheet;
}

// Everything there is to win, by rarity.
const idsOf = (k) => (k === "theme" ? Object.keys(THEMES.all).filter((i) => THEMES.all[i][1] === "won") : Object.keys(LIST[k]));
function openAll(only = "all") {
  const own = new Map(S.me.items.map((i) => [i[1] + i[2], i[3]])), all = Object.keys(KINDS).flatMap((k) => idsOf(k).map((id) => [k, id, itemRare(k, id)])), have = all.filter(([k, id]) => own.has(k + id)).length;
  const el = openSheet(`<main>${head("Everything", "ax")}<p class="dim">You have ${have} of ${all.length}.${have ? " Tap one of yours to wear it." : ""}</p>${rail(["all", ...Object.keys(KINDS)].map((k) => `<button data-f="${k}" aria-pressed="${k === only}">${k === "all" ? "All" : KINDS[k]}</button>`).join(""))}<div id="al"></div></main>`);
  const draw = () => { $("#al", el).innerHTML = [4, 3, 2, 1].map((r) => { const l = all.filter((i) => i[2] === r && (only === "all" || i[0] === only)), n = l.filter(([k, id]) => own.has(k + id)).length; return l.length ? `<section class="rare"><div class="row"><h2 class="grow rt r${r}"><span>${RARE[r]}</span></h2><span class="dim small">${n} of ${l.length}</span></div><div class="opts big">${l.map(([k, id]) => { const c = own.get(k + id), got = own.has(k + id); const v = id + (c == null ? "" : "." + c); return `<button class="opt r${r} ${got ? "won" : ""}" ${got ? `data-w="${k}|${v}" aria-pressed="${worn(k, v)}"` : "disabled"}>${itemArt(k, id, c == null ? ((AV.best || {})[id] ?? hash(id) % 12) : c)}<span>${esc(itemName(k, id))}</span>${got ? `<em aria-label="Yours">${icon("tick")}</em>` : ""}</button>`; }).join("")}</div></section>` : ""; }).join(""); $("#al", el).querySelectorAll("[data-w]").forEach((b) => (b.onclick = async (e) => { const [k, v] = b.dataset.w.split("|"), was = worn(k, v); await wear(k, v, e); $("#al", el).querySelectorAll("[data-w]").forEach((x) => x.setAttribute("aria-pressed", worn(...x.dataset.w.split("|")))); toast(was ? "Taken off" : "You're wearing " + itemName(k, v.split(".")[0])); })); };
  draw(); bindRail(el); $("#ax", el).onclick = closeSheet;
  el.querySelectorAll("[data-f]").forEach((b) => (b.onclick = () => { only = b.dataset.f; el.querySelectorAll("[data-f]").forEach((x) => x.setAttribute("aria-pressed", x === b)); draw(); b.scrollIntoView({ inline: "center", block: "nearest", behavior: FX.still() ? "auto" : "smooth" }); }));
}

/* ---------- the quick guide: opens once by itself for everybody, and again from Settings ---------- */
function tourCards() {
  const pals = [S.me, ...S.friends].slice(0, 3), dots = (n) => `<i>${"<b></b>".repeat(n)}<em>${n}</em></i>`;
  return [
    [`<div class="t-bars">${[1, 2, 3, 4, 5].map(dots).join("")}</div>`, "One more every day", `Day 1 is 1 push-up. Day 2 is 2. Day ${S.total_days} is ${S.total_days}. Miss a day and you're out.`],
    [`<div class="t-up"><span class="num">12</span><span class="btn">${icon("up")}Upload</span></div>`, "Film it, send it", "Tap Upload, film your push-ups and set how many you did. Split them up however you like before midnight."],
    [`<div class="t-pals">${pals.map((p) => face(p, "xl")).join("")}</div>`, "Watch each other", "Everyone's videos are on the home screen, next to the chat. Tap a friend at the top to see their stats."],
    [`<div class="t-box">${CHEST.box("ready")}</div>`, "Win chests", "Finish each week, find the mystery day and hit big totals. Inside are hats, auras, themes and more for your icon."],
    [`<div class="t-box pass">${AV.item("pass", "pass")}</div>`, "Missed a day?", "Did it but forgot to upload? Send the video before noon the next day. If not, use a Golden Pass, watch an ad (once ever) or beg for votes."],
  ];
}
function openTour() {
  store.set("tour", 1);
  const L = tourCards(), el = openSheet(`<main><div class="card tour"><button class="link t-skip">Skip</button><div class="t-rail">${L.map(([art, h, t], i) => `<section aria-label="${i + 1} of ${L.length}"><div class="t-art" aria-hidden="true">${art}</div><h2>${h}</h2><p class="dim">${t}</p></section>`).join("")}</div>
    <div class="t-dots" aria-hidden="true">${"<i></i>".repeat(L.length)}</div><button class="btn t-next">Next</button></div></main>`, "tourbg");
  const rail = $(".t-rail", el), next = $(".t-next", el), ds = el.querySelectorAll(".t-dots i"); let at = 0;
  const show = () => { at = Math.max(0, Math.min(L.length - 1, Math.round(rail.scrollLeft / rail.clientWidth))); ds.forEach((d, i) => d.classList.toggle("on", i === at)); next.textContent = at === L.length - 1 ? "Let's go" : "Next"; $(".t-skip", el).style.visibility = at === L.length - 1 ? "hidden" : ""; };
  rail.addEventListener("scroll", show, { passive: true }); show();
  next.onclick = () => (at === L.length - 1 ? closeSheet() : rail.scrollTo({ left: (at + 1) * rail.clientWidth, behavior: FX.still() ? "auto" : "smooth" })); $(".t-skip", el).onclick = closeSheet;
}
/* ---------- the people behind it ---------- */
const TEAM = [["pranav", "Pranav", "CEO", "Head of Claude Prompting"], ["vedant", "Vedant", "CFO", ""], ["jamal", "Jamal", "VP", "Head of Strategy"]];
const teamList = () => TEAM.map(([f, n, a, b]) => `<div class="mateb"><img src="${(window.ART && window.ART["team-" + f]) || `art/team-${f}.webp`}" alt="" width="84" height="84" loading="lazy"><div class="grow"><b class="tn">${n}</b><b>${a}</b>${b ? `<p class="dim small">${b}</p>` : ""}</div></div>`).join("");
let tourSoon = 0;
function firstTour() {
  if (api.demo || !S || store.get("tour") || tourSoon) return;
  tourSoon = setTimeout(() => { tourSoon = 0; const f = document.activeElement; if (S && api.signedIn() && !store.get("tour") && !openEl && !document.hidden && tab === "home" && scrollY < 80 && !(f && /INPUT|TEXTAREA/.test(f.tagName))) openTour(); }, S.me.state === "missed" ? 1300 : 150);
}

/* ---------- missed days ---------- */
const spare = () => S.me.items.some((i) => i[1] === "pass" && !i[4]);
function openMissed() {
  const me = S.me, solo = S.friends.length === 0, el = openSheet(`<main class="low">${head("You missed day " + me.lost_day, "mx")}<p class="dim">You have until midnight to get back in.</p>
    ${me.noon ? `<div class="card"><b>Did your push-ups yesterday?</b><p class="dim small">Upload the video here before 12 noon and day ${me.lost_day} still counts. The app checks that it was filmed yesterday.</p><button class="btn" id="ml">Upload yesterday's video</button></div>` : ""}
    ${spare() ? `<div class="card gold"><b>Use your Golden Pass</b><p class="dim small">Yesterday counts as done.</p><button class="btn" id="mp">Use it</button></div>` : ""}
    <div class="card"><b>Watch an ad</b><p class="dim small">${me.ad_used ? "You already used this. It only works once." : "Gets you back into every group. It only works once, ever."}</p><button class="btn quiet" id="ma" ${me.ad_used ? "disabled" : ""}>Watch</button></div>
    <div class="card"><b>Beg ${esc(groupName(S.group))}</b><p class="dim small">${solo ? "Nobody else is here, so you'll be let back in." : "Tell them why. More than half of the group has to say yes. Do today's push-ups while they vote."}</p>${me.state === "missed" ? `<textarea id="mw" maxlength="300" rows="3" placeholder="Why should they let you back in?" aria-label="Your reason"></textarea><button class="btn quiet" id="mb">Beg</button>` : `<p>The vote is running.</p>`}</div></main>`, "bottom");
  const on = (id, f) => { const b = $(id, el); if (b) b.onclick = f; };
  on("#mx", closeSheet); on("#ma", openAd); on("#mp", () => { closeSheet(); usePass(true); }); on("#ml", () => { closeSheet(); fromGallery(true); });
  on("#mb", async () => { const w = $("#mw", el).value.trim(); if (w.length < 3) return toast("Tell them why first."); if (await call("beg", { grp: S.group.id, why: w }, "Sent. Now they vote.")) closeSheet(); });
}
function openAd() {   // only counts once it has played to the end; closing it early uses nothing up
  const el = openSheet(`<div class="ad"><video id="av" src="${(window.ART && window.ART.ad) || "ad.mp4"}" playsinline preload="auto" disablepictureinpicture></video><p id="at">Loading…</p><button class="btn" id="ago" hidden>Play</button><button class="icon ad-x" id="ax" aria-label="Close">${icon("x")}</button><span class="ad-n" id="an2"></span></div>`, "cam");
  const v = $("#av", el), t = $("#at", el), go = $("#ago", el), n = $("#an2", el); let over = false, broken = false;
  const end = async () => { if (over || !el.isConnected) return; over = true; v.pause(); await call("watch_ad", {}, "You're back in. Don't miss another one."); closeSheet(); };
  const play = () => { go.hidden = true; const p = v.play(); if (p) p.catch(() => { if (!broken && el.isConnected) { t.textContent = ""; go.hidden = false; } }); };
  const wake = () => { if (!el.isConnected) return document.removeEventListener("visibilitychange", wake); if (!document.hidden && !over && !broken) play(); };
  v.onplaying = () => { t.textContent = ""; go.hidden = true; }; v.onwaiting = () => { t.textContent = "Loading…"; };
  v.ontimeupdate = () => { if (v.duration) n.textContent = Math.max(0, Math.ceil(v.duration - v.currentTime)); }; v.onended = end; go.onclick = play;
  v.onerror = () => { if (broken) return; broken = true; v.remove(); go.hidden = true; let k = 15; const f = () => { if (!el.isConnected) return; if (k < 1) return end(); t.textContent = `Ad break. ${k--}`; setTimeout(f, 1000); }; f(); };   // the video can't be loaded: wait it out instead
  $("#ax", el).onclick = async () => { v.pause(); if (await ask("Leave the ad?", "You're not back in until it finishes. You can start it again until midnight.", "Leave")) { over = true; closeSheet(); } else if (!over && !broken) play(); };
  document.addEventListener("visibilitychange", wake); play();
}
const begCard = (b) => {
  const p = person(b.user), mine = b.user === S.me.id, h = Math.max(0, Math.ceil((b.ends * 1000 - now()) / 36e5)); if (!p) return "";
  return `<div class="card beg">${mine ? `<b>They're voting on you</b>` : `<div class="row">${face(p)}<div class="grow">${nameTag(p)}<div class="dim small">missed day ${b.day} and wants back in</div></div></div>`}<p class="why">${esc(b.why)}</p><div class="dim small">${b.yes} of ${b.need} yes needed · ${h} h left</div>
    ${mine ? "" : `<div class="row" style="margin-top:12px"><button class="btn quiet" data-act="no" data-id="${b.id}" aria-pressed="${b.mine === false}">No</button><button class="btn" data-act="yes" data-id="${b.id}" aria-pressed="${b.mine === true}">Let them in</button></div>`}</div>`;
};

/* ---------- birthday ---------- */
const MONTHS = "January February March April May June July August September October November December".split(" ");
const bdayBox = (v = "") => `<div class="row bd"><select id="bd" aria-label="Day"><option value="">Day</option>${Array.from({ length: 31 }, (_, i) => `<option ${+v.slice(3) === i + 1 ? "selected" : ""}>${i + 1}</option>`).join("")}</select><select id="bm" class="grow" aria-label="Month"><option value="">Month</option>${MONTHS.map((m, i) => `<option value="${i + 1}" ${+v.slice(0, 2) === i + 1 ? "selected" : ""}>${m}</option>`).join("")}</select></div>`;
const bdayVal = (el) => { const d = $("#bd", el).value, m = $("#bm", el).value; return d && m ? m.padStart(2, "0") + "-" + d.padStart(2, "0") : ""; };
function openBday() {
  const el = openSheet(`<main>${head("Your birthday", "bx")}<p class="dim">Day and month only. You get a special chest and a birthday hat.</p>${bdayBox(S.me.birthday || "")}<button class="btn" id="bs" style="margin-top:20px">Save</button></main>`);
  $("#bx", el).onclick = closeSheet; $("#bs", el).onclick = async () => { const v = bdayVal(el); if (!v) return toast("Pick a day and a month."); if (await call("set_bday", { md: v }, "Saved")) closeSheet(); };
}
// Straight after a set: a chest was just won.
function chestPop(n) {
  document.querySelectorAll(".pop").forEach((e) => e.remove());
  const d = document.createElement("div"); d.className = "pop card gold"; d.innerHTML = `<span class="pic">${CHEST.box("ready")}</span><div class="grow"><b>${n > 1 ? n + " chests!" : "You won a chest!"}</b><div class="dim small">${S.me.goal ? fmt(S.me.goal - S.me.total) + " push-ups to the next bonus." : "Go see what's inside."}</div></div><button class="btn mini">Open</button>`;
  document.body.append(d); FX.burst(d, true); FX.still() || d.animate([{ transform: "translateY(-140%)" }, { transform: "none" }], { duration: 700, easing: FX.SPRING }); const t = setTimeout(() => d.remove(), 10000);
  $("button", d).onclick = () => { clearTimeout(t); d.remove(); openChest(); };
}
function bdayPop() {
  const k = "bday" + new Date().getFullYear(); if (!S || !S.me.bday || !S.me.bday_chest || store.get(k) || openEl || $(".pop")) return; store.set(k, 1);
  const d = document.createElement("div"); d.className = "pop card gold"; d.innerHTML = `${face(S.me)}<div class="grow"><b>Happy birthday!</b><div class="dim small">Your special chest is here.</div></div><button class="btn mini">Open now</button>`;
  document.body.append(d); FX.burst(d, true); FX.still() || d.animate([{ transform: "translateY(-140%)" }, { transform: "none" }], { duration: 700, easing: FX.SPRING }); const t = setTimeout(() => d.remove(), 12000);
  $("button", d).onclick = () => { clearTimeout(t); d.remove(); openChest(true); };
}

/* ---------- chat ---------- */
const REACT = ["\u2764\uFE0F", "\uD83D\uDC4D", "\uD83D\uDC4E", "\uD83D\uDE02", "\u203C\uFE0F"];
let mode = "vid", talk = null, sending = false, answer = null;
const msgOf = (id) => talk && talk.msgs.find((x) => x.id === id), whoIs = (x) => (x.user === S.me.id ? "You" : (person(x.user) || x).name);
const time = (t) => new Date(t * 1000).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
const quote = (o) => `<span class="q" ${o ? `data-q="${o.id}"` : ""}><b>${o ? esc(whoIs(o)) : "Reply"}</b><span>${o ? esc(o.body) : "Earlier message"}</span></span>`;
function bubbles(msgs, live) {
  return msgs.map((x, i) => {
    const mine = x.user === S.me.id, p = person(x.user) || { id: x.user, name: x.name, look: x.look, bday: x.bday }, prev = msgs[i - 1], first = !prev || prev.user !== x.user || x.at - prev.at > 600, c = {};
    (x.re || []).forEach(([k, u]) => { (c[k] ||= []).push(u); });
    return `<div class="msg ${mine ? "mine" : ""} ${first ? "first" : ""}">${first ? `<div class="who">${mine ? "" : nameTag(p)}<span class="dim">${time(x.at)}</span></div>` : ""}${mine || !first ? "" : face(p, "sm")}<div class="bw"><button class="bub" ${live ? `data-m="${x.id}"` : "disabled"}>${x.to ? quote(msgs.find((o) => o.id === x.to)) : ""}${esc(x.body)}</button></div>${x.re ? `<div class="res">${Object.entries(c).map(([k, u]) => `<span class="${u.includes(S.me.id) ? "me" : ""}">${REACT[k - 1]}${u.length > 1 ? u.length : ""}</span>`).join("")}</div>` : ""}</div>`;
  }).join("") || `<p class="dim small empty">${live ? "Nobody has said anything today." : "No messages."}</p>`;
}
function renderChat(m) {
  const el = $("#chat", m);
  if (!el.firstChild) {
    el.innerHTML = `<div class="chat card"><div class="row"><span class="dim small grow">Clears at midnight</span><button class="icon" id="ch" aria-label="Earlier days">${icon("cal")}</button></div><div class="msgs" id="cl" role="log" aria-live="polite"><p class="dim small empty">Loading…</p></div><div id="cr2"></div><form class="row say"><input id="cs" maxlength="500" placeholder="Message" aria-label="Message" autocomplete="off" enterkeyhint="send"><button class="icon go" aria-label="Send">${icon("up2")}</button></form></div>`;
    $("#ch", el).onclick = openHistory;
    $("form", el).onsubmit = async (e) => { e.preventDefault(); const i = $("#cs", el), t = i.value.trim(); if (!t || sending) return; const to = answer; sending = true; i.value = ""; replyTo(null); try { gotChat(await api.rpc("say_chat", { grp: S.group.id, body: t, ...(to ? { reply: to } : {}) }), true); } catch (x) { i.value = t; replyTo(to); toast(friendly(x)); } sending = false; };
    $("#cl", el).onclick = (e) => { const q = e.target.closest("[data-q]"), b = e.target.closest("[data-m]"); if (q) jumpTo(+q.dataset.q); else if (b) reactBar(b); }; swipeReply($("#cl", el)); replyTo(answer);
    if (talk && talk.g === S.group.id) drawChat(true); else { talk = null; replyTo(null); } pollChat();
  }
}
function replyTo(id) {   // the little "replying to" strip above the text box
  const o = id && msgOf(id), box = $("#cr2"); answer = o ? id : null; if (!box) return; const had = box.firstChild;
  box.innerHTML = o ? `<div class="rep"><div class="grow"><b>${o.user === S.me.id ? "Replying to yourself" : "Replying to " + esc(whoIs(o))}</b><span>${esc(o.body)}</span></div><button type="button" class="icon" aria-label="Cancel reply">${icon("x")}</button></div>` : "";
  if (!!had !== !!o) $("#cl").scrollTop += o ? 66 : -66; if (!o) return; $("button", box).onclick = () => replyTo(null); $("#cs").focus({ preventScroll: true });
  if (!had && !FX.still()) box.firstChild.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: FX.SPRING });
}
function jumpTo(id) {
  const b = $(`#cl [data-m="${id}"]`), l = $("#cl"); if (!b) return toast("That message is further up."); const d = b.getBoundingClientRect().top - l.getBoundingClientRect().top - l.clientHeight / 3;
  l.scrollBy({ top: d, behavior: FX.still() ? "auto" : "smooth" }); b.animate([{ transform: "none" }, { transform: "scale(1.06)" }, { transform: "none" }], { duration: 700, delay: 250, easing: "ease-in-out" });
}
function swipeReply(l) {   // slide a message to the right to answer it
  let m = null, x = 0, y = 0, dx = 0, on = false;
  l.addEventListener("touchstart", (e) => { m = e.touches.length === 1 && e.target.closest(".msg"); x = e.touches[0].clientX; y = e.touches[0].clientY; dx = 0; on = false; }, { passive: true });
  l.addEventListener("touchmove", (e) => { if (!m) return; const a = e.touches[0].clientX - x, b = Math.abs(e.touches[0].clientY - y); if (!on) { if (b > 10 && b > a) { m = null; return; } if (a < 12) return; on = true; } dx = Math.max(0, Math.min(72, (a - 12) * 0.8)); m.style.transform = `translateX(${dx}px)`; }, { passive: true });
  const end = (e) => { if (!m) return; const q = m, go = on && dx > 44 && e.type === "touchend"; m = null; q.style.transform = ""; if (on && !FX.still()) q.animate([{ transform: `translateX(${dx}px)` }, { transform: "none" }], { duration: 360, easing: FX.SPRING }); if (go) { if (e.cancelable) e.preventDefault(); replyTo(+$("[data-m]", q).dataset.m); } };
  l.addEventListener("touchend", end); l.addEventListener("touchcancel", end);
}
function drawChat(down) {
  const l = $("#cl"); if (!l || !talk || (!down && $(".rbar", l))) return; const low = l.scrollHeight - l.scrollTop - l.clientHeight < 80, n = l.querySelectorAll(".msg").length;
  if (put(l, bubbles(talk.msgs, true)) && (down || low || !n)) l.scrollTop = 1e6;
  if (n && talk.msgs.length > n && !FX.still()) { const x = l.lastElementChild; x.animate([{ opacity: 0, transform: "translateY(16px) scale(.94)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: FX.SPRING }); }
}
function gotChat(c, down) { if (c.msgs) { talk = { g: S.group.id, rev: c.rev, msgs: c.msgs }; seen[S.group.id] = +c.rev.split("|")[0]; store.set("seen", seen); drawChat(down); } }
async function pollChat() { if (tab !== "home" || mode !== "chat" || document.hidden || !S || !$("#cl")) return; const g = S.group.id; try { const c = await api.rpc("chat", talk && talk.g === g ? { grp: g, seen: talk.rev } : { grp: g }); if (g === S.group.id) gotChat(c); } catch {} }
setInterval(pollChat, 5000);
function reactBar(b) {
  document.querySelectorAll(".rbar").forEach((x) => x.remove()); const r = document.createElement("div"); r.className = "rbar"; r.innerHTML = REACT.map((x, i) => `<button data-r="${i + 1}" aria-label="React ${x}">${x}</button>`).join("") + `<button class="rb">Reply</button>`;
  b.parentElement.append(r); if (b.getBoundingClientRect().top - $("#cl").getBoundingClientRect().top < 56) r.classList.add("low-r"); { const a = r.getBoundingClientRect(), c = $("#cl").getBoundingClientRect(), d = Math.min(0, c.right - 8 - a.right) || Math.max(0, c.left + 8 - a.left); if (d) r.style.translate = d + "px"; } FX.still() || r.animate([{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: FX.SPRING });
  const shut = () => { r.remove(); drawChat(); };   // anything that arrived meanwhile shows now
  r.onclick = async (e) => { if (e.target.closest(".rb")) { shut(); return replyTo(+b.dataset.m); } const k = e.target.closest("[data-r]"); if (!k) return; shut(); try { gotChat(await api.rpc("react", { msg: +b.dataset.m, k: +k.dataset.r })); } catch (x) { toast(friendly(x)); } };
  setTimeout(() => document.addEventListener("click", (e) => r.contains(e.target) || shut(), { once: true }));
}
// Past chats, on a month calendar. Days with messages are filled in, stronger when more was said.
async function openHistory() {
  const g = S.group.id, el = openSheet(`<main>${head("Chat history", "hx")}<div id="hl"><p class="dim">Loading…</p></div></main>`), box = $("#hl", el); $("#hx", el).onclick = closeSheet;
  let days; try { days = await api.rpc("chat_days", { grp: g }); } catch (e) { box.innerHTML = `<p class="dim">${esc(friendly(e))}</p>`; return; }
  const by = new Map(days.map((d) => [d[0], d])), keys = [...by.keys()].sort(), most = Math.max(1, ...days.map((d) => d[2])), iso = (y, m, d) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const n = new Date(), today = iso(n.getFullYear(), n.getMonth(), n.getDate()), mon = (k) => +k.slice(0, 4) * 12 + +k.slice(5, 7) - 1, last = mon(today), from = keys.length ? mon(keys[0]) : last;
  let at = keys.length ? mon(keys[keys.length - 1]) : last, open = null;
  box.innerHTML = `<div class="card cal"><div class="row calh"><button class="icon" id="cb1" aria-label="Month before">${icon("back")}</button><h2 class="grow" id="cm" aria-live="polite"></h2><button class="icon flip" id="cn1" aria-label="Month after">${icon("back")}</button></div><div class="wk" aria-hidden="true">${[..."MTWTFSS"].map((x) => `<span>${x}</span>`).join("")}</div><div class="grid"></div></div><div id="hd"></div>`;
  const grid = $(".grid", box), draw = (dir = 0) => {
    const y = Math.floor(at / 12), m = at % 12, pad = (new Date(y, m, 1).getDay() + 6) % 7, len = new Date(y, m + 1, 0).getDate();
    $("#cm", box).textContent = `${MONTHS[m]} ${y}`; $("#cb1", box).disabled = at <= from; $("#cn1", box).disabled = at >= last;
    grid.innerHTML = "<i></i>".repeat(pad) + Array.from({ length: len }, (_, i) => { const k = iso(y, m, i + 1), d = by.get(k); return `<button data-d="${k}" class="${d ? "has" : ""} ${k === today ? "now" : ""}" ${d ? `style="--p:${Math.round(24 + 60 * Math.sqrt(d[2] / most))}%" aria-pressed="${k === open}"` : "disabled"} aria-label="${i + 1} ${MONTHS[m]}${d ? `, ${d[2]} messages` : ""}"><span>${i + 1}</span></button>`; }).join("");
    if (dir && !FX.still()) grid.animate([{ opacity: 0, transform: `translateX(${dir * 40}px)` }, { opacity: 1, transform: "none" }], { duration: 380, easing: FX.SPRING });
  };
  const show = async (k, scroll) => {
    const d = by.get(k), i = keys.indexOf(k), hd = $("#hd", box), old = at; open = k; at = mon(k); draw(Math.sign(at - old));
    try { const c = await api.rpc("chat", { grp: g, d: k }); if (open !== k || !el.isConnected) return;
      hd.innerHTML = `<div class="row dayh"><button class="icon" id="dp" aria-label="Chat before" ${i < 1 ? "disabled" : ""}>${icon("back")}</button><div class="grow"><b>${new Date(k + "T12:00").toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" })}</b><span class="dim small">${d[1] > 0 ? `Day ${d[1]} · ` : ""}${d[2]} message${d[2] === 1 ? "" : "s"}</span></div><button class="icon flip" id="dn" aria-label="Chat after" ${i >= keys.length - 1 ? "disabled" : ""}>${icon("back")}</button></div><div class="card msgs old">${bubbles(c.msgs, false)}</div>`;
      $("#dp", hd).onclick = () => show(keys[i - 1]); $("#dn", hd).onclick = () => show(keys[i + 1]); const v = $(".msgs", hd); v.scrollTop = 0;
      FX.still() || v.animate([{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: FX.SPRING }); if (scroll) hd.scrollIntoView({ block: "nearest", behavior: FX.still() ? "auto" : "smooth" });
    } catch (e) { toast(friendly(e)); }
  };
  const step = (d) => { if (at + d < from || at + d > last) return; at += d; draw(d); }; let x0 = 0;
  $("#cb1", box).onclick = () => step(-1); $("#cn1", box).onclick = () => step(1); grid.onclick = (e) => { const b = e.target.closest(".has"); if (b) show(b.dataset.d, true); };
  grid.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true }); grid.addEventListener("touchend", (e) => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 48) step(d < 0 ? 1 : -1); }, { passive: true });
  draw(); if (keys.length) show(keys[keys.length - 1]); else $("#hd", box).innerHTML = `<p class="dim small" style="margin-top:16px;text-align:center">Nothing here yet. Each day's chat moves in at midnight.</p>`;
}

/* ---------- themes ---------- */
// Everybody began again on 29 December 2026: each phone forgets its old theme once
if (store.get("fresh") !== 1) { ["skin", "theme", "season"].forEach((k) => store.set(k, null)); store.set("fresh", 1); }
const themeId = () => {
  const k = store.get("skin") || (store.get("theme") === "light" ? "white" : "black"), t = THEMES.all[k]; let mine = null;
  try { mine = S ? S.me.items : api.signedIn() ? null : []; } catch {}   // at the very start nobody is loaded yet
  return t && t[1] === "won" && mine && !mine.some((i) => i[1] === "theme" && i[2] === k) ? "black" : k;   // a won theme only shows while it's really yours
};
let lastSkin = null;
function applyTheme() { lastSkin = themeId(); const s = store.get("season") !== false && THEMES.season(new Date()); THEMES.apply(s || themeId()); theme = document.documentElement.dataset.theme; try { ringUI.redraw(); } catch {} }
function setTheme(id, e) {
  store.set("skin", id); if (store.get("season") !== false && THEMES.season(new Date())) { store.set("season", false); toast("Holiday theme off for now."); }
  sweep(() => { applyTheme(); if (ringUI) ringUI.redraw(); }, e);
}
function sweep(go, e) {   // the new colours spread out in a circle from where you tapped
  if (FX.still() || !document.startViewTransition) return go();
  const q = e && e.target ? e.target.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 }, x = q.left + q.width / 2, y = q.top + q.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const root = document.documentElement, vt = (root.classList.add("sweeping"), document.startViewTransition(go)); vt.finished.finally(() => root.classList.remove("sweeping"));
  vt.ready.then(() => document.documentElement.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, { duration: 700, easing: "cubic-bezier(.5,0,.2,1)", pseudoElement: "::view-transition-new(root)" })).catch(() => {});
}

/* ---------- test mode, only while the server has it switched on ---------- */
let testing = null;
const TESTS = [["begin", "Start at day 9", "Everyone has days 1 to 8 done"], ["done", "Finish today", "Marks today as complete for you"], ["miss", "I missed yesterday", "Try begging, the ad and the Golden Pass"], ["friend", "A friend begs", "So you can vote them back in"], ["bday", "It's my birthday", "Hat, popup and birthday chest"], ["full", "Out of storage", "Only on this phone, until you reopen the app"], ["end", "Back to normal", "Day 1 is 1 January again"]];
async function askTest() { if (testing !== null || api.demo) return; testing = false; try { await api.rpc("test_do", { a: "" }); testing = true; } catch {} }
async function runTest(a) {
  if (a === "bday") store.set("bday" + new Date().getFullYear(), null); if (a === "miss") store.set("told", null);
  closeSheet(); tab = "home"; lastHome = null; shown = null; $("#app").innerHTML = "";
  if (a === "full") { const get = api.rpc.bind(api); api.rpc = async (...x) => { const s = await get(...x); if (s && s.me && s.group) s.views_ok = false; return s; }; }
  await call(a === "full" ? "get_state" : "test_do", a === "full" ? {} : { a }); render();
}

/* ---------- settings ---------- */
const PREFS = [["Reminders", [["morning", "Start of the day", "8 am, with today's number"], ["nudge", "During the day", "1 pm, 5 pm and 8 pm, if you're not done"], ["close", "Nearly out of time", "10 pm and 11:15 pm, if you're not done"]]],
  ["Friends", [["sets", "Every upload", "Each time someone sends push-ups"], ["done", "Finished", "Someone completes their day"], ["ahead", "Ahead of you", "Someone passes you"], ["lost", "Missed days", "You or a friend misses a day"], ["joined", "New people", "Someone joins your group"], ["bday", "Birthdays", ""]]],
  ["Chat", [["chat", "Messages", ""], ["react", "Reactions to your messages", ""]]], ["Game", [["chest", "Chests and Golden Passes", ""], ["votes", "Votes", "Someone begs, or a vote ends"]]]];
const sw = (id, on, t, s) => `<label class="set"><span class="grow">${t}${s ? `<span class="dim small">${s}</span>` : ""}</span><input type="checkbox" class="sw" role="switch" data-p="${id}" ${on ? "checked" : ""}></label>`;
async function openSettings() {
  await askTest();
  const on = window.Notification && Notification.permission === "granted", me = S.me, pf = me.prefs || {}, own = me.items.filter((i) => i[1] === "theme").map((i) => i[2]), se = THEMES.season(new Date());
  const el = openSheet(`<main>${head("Settings", "sx")}
    <div class="card pad0"><button class="set" id="si"><span>Your icon</span>${face(me)}</button><button class="set" id="sb"><span>Birthday</span><b>${me.birthday ? +me.birthday.slice(3) + " " + MONTHS[+me.birthday.slice(0, 2) - 1] : "Add"}</b></button></div>
    ${testing ? `<section><h2>Test tools</h2><div class="card pad0">${TESTS.map(([a, n, s]) => `<button class="set" data-test="${a}"><span>${n}<span class="dim small" style="display:block">${s}</span></span><b>Go</b></button>`).join("")}</div></section>` : ""}
    <section><h2>Theme</h2><div class="opts big">${Object.keys(THEMES.all).filter((k) => THEMES.all[k][1] === "basic" || own.includes(k)).map((k) => `<button class="opt ${own.includes(k) ? "won" : ""}" data-th="${k}" aria-pressed="${themeId() === k}"><span class="sw-b">${THEMES.swatch(k)}</span><span>${THEMES.all[k][0]}</span></button>`).join("")}</div><div class="card pad0">${sw("season", store.get("season") !== false, "Holiday themes", se ? THEMES.all[se][0] + " is on right now" : "Christmas, Ramadan, Diwali and more, on their days")}${sw("sound", store.get("sound") !== false, "Chest sounds", "")}</div></section>
    <section><h2>Notifications</h2><div class="card pad0"><button class="set" id="sn"><span>${on ? "Turned on for this phone" : "Turned off on this phone"}</span><b>${on ? "Send a test" : "Turn on"}</b></button></div>${PREFS.map(([t, l]) => `<p class="small lab" style="margin:18px 4px 0">${t}</p><div class="card pad0" style="margin-top:8px">${l.map(([k, n, s]) => sw(k, k in pf ? pf[k] : k !== "sets", n, s)).join("")}</div>`).join("")}</section>
    <section><div class="card pad0"><button class="set" id="st"><span>How it works</span><b>Show me</b></button><button class="set" id="su"><span>App version ${APP}</span><b>Check for update</b></button><button class="set" id="sm" aria-expanded="false" aria-controls="tm"><span>See the team</span><span class="chev">${icon("back")}</span></button><div class="team" id="tm" hidden></div><button class="set" id="so"><span>Sign out</span><span class="dim small">${esc(me.name)}</span></button></div></section></main>`);
  el.querySelectorAll("[data-test]").forEach((b) => (b.onclick = () => runTest(b.dataset.test)));
  $("#sx", el).onclick = closeSheet; $("#si", el).onclick = pickMyIcon; $("#sb", el).onclick = openBday; $("#sn", el).onclick = enablePush; $("#su", el).onclick = checkUpdate; $("#st", el).onclick = openTour; $("#sm", el).onclick = (e) => {   // opens in place
    const b = e.currentTarget, t = $("#tm", el), open = t.hidden; t.hidden = !open; b.setAttribute("aria-expanded", open); if (!open) return; t.innerHTML ||= teamList();
    if (!FX.still()) t.animate([{ opacity: 0, transform: "translateY(-12px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "ease-out" }); t.scrollIntoView({ block: "center", behavior: FX.still() ? "auto" : "smooth" });
  }; $("#so", el).onclick = signOut;
  el.querySelectorAll("[data-th]").forEach((b) => (b.onclick = (e) => { setTheme(b.dataset.th, e); el.querySelectorAll("[data-th]").forEach((x) => x.setAttribute("aria-pressed", x === b)); const s = $("[data-p=season]", el); s.checked = store.get("season") !== false; }));
  el.querySelectorAll("[data-p]").forEach((i) => (i.onchange = async (e) => {
    const k = i.dataset.p; if (k === "sound") return store.set("sound", i.checked); if (k === "season") { store.set("season", i.checked); sweep(() => { applyTheme(); ringUI && ringUI.redraw(); }, e); return; }
    const np = { ...(S.me.prefs || {}), [k]: i.checked }; S.me.prefs = np; if (!(await call("set_prefs", { new_prefs: np }))) i.checked = !i.checked;
  }));
}
