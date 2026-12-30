"use strict";
/* The 3D toy icons. Every icon is a small stack of pictures from art/. Vedant keeps his own drawing from avatar.js.
   To go back to the old flat icons for everybody, set CLASSIC to true. */
(() => {
  const CLASSIC = false; if (CLASSIC) return;
  const flat = { svg: AV.svg, item: AV.item }, B = /*BOX*/{"beard-braided":[22.1,45.8,55.5,53.9],"beard-chops":[22.1,47.7,55.5,25.0],"beard-full":[22.4,45.8,54.9,33.3],"beard-goatee":[41.9,60.9,15.9,19.3],"beard-handlebar":[33.6,58.3,32.6,9.4],"beard-moustache":[40.4,60.4,19.0,6.2],"beard-pencil":[41.9,61.5,15.9,2.9],"beard-soul":[46.9,70.8,5.7,4.7],"beard-stubble":[42.7,61.7,14.1,4.2],"beard-vandyke":[39.1,60.9,21.6,27.1],"beard-walrus":[36.5,59.4,26.8,13.0],"beard-wizbeard":[22.1,45.8,55.5,53.9],"ch-alien":[8.3,12.8,83.1,87.0],"ch-astronaut":[8.3,21.4,83.1,78.4],"ch-dragon":[8.3,2.1,83.1,97.7],"ch-ghost":[13.3,27.9,73.2,71.9],"ch-ninja":[8.3,26.6,87.5,73.2],"ch-panda":[8.3,23.4,83.1,76.3],"ch-robot":[8.3,15.6,83.1,84.1],"ch-skeleton":[8.3,27.9,83.1,71.9],"eye-aviator":[24.7,50.8,50.3,13.5],"eye-cateye":[24.7,47.1,50.3,15.9],"eye-classic":[24.2,49.7,51.0,13.8],"eye-goggles":[24.2,46.9,51.3,19.3],"eye-heart":[24.7,48.7,50.3,16.7],"eye-monocle":[51.0,47.7,19.8,47.1],"eye-pixel":[23.7,51.3,52.3,9.9],"eye-round":[24.7,48.7,50.3,15.6],"eye-shield":[24.0,48.7,51.8,13.3],"eye-square":[24.7,50.3,50.3,12.8],"eye-star":[24.7,45.6,50.3,19.8],"eye-threed":[24.5,49.2,50.8,12.2],"eye-tiny":[22.7,52.9,54.4,35.7],"eye-visor":[20.6,35.9,58.6,26.8],"hair-afro":[16.4,10.2,66.9,47.1],"hair-bob":[21.1,23.2,57.6,52.1],"hair-bowl":[21.4,22.9,57.0,32.3],"hair-buns":[22.4,16.1,54.4,55.2],"hair-buzz":[26.8,27.1,46.1,19.5],"hair-curly":[17.4,18.2,64.6,44.0],"hair-dreads":[19.5,23.7,60.9,62.0],"hair-flames":[20.6,0.5,59.4,56.5],"hair-long":[21.4,21.6,57.0,76.6],"hair-manbun":[23.4,11.2,52.9,40.9],"hair-messy":[19.0,19.0,58.9,33.6],"hair-mohawk":[26.8,5.2,46.1,40.9],"hair-mullet":[20.3,22.4,59.1,60.2],"hair-pigtails":[6.8,22.1,86.2,55.7],"hair-pomp":[23.7,10.7,56.5,41.4],"hair-pony":[23.4,19.0,67.2,51.3],"hair-short":[23.4,22.7,52.9,29.4],"hair-side":[24.0,23.2,52.3,28.6],"hair-spikes":[18.0,12.2,64.3,41.7],"hair-wavy":[16.9,21.4,65.9,74.0],"hat-backcap":[24.2,20.6,51.3,27.1],"hat-bandana":[23.4,23.4,60.9,29.2],"hat-bday":[26.3,0.0,47.1,75.8],"hat-beanie":[19.5,18.0,60.7,28.4],"hat-beret":[19.3,23.4,70.3,19.5],"hat-bobble":[19.5,7.0,60.7,39.3],"hat-bucket":[15.1,21.1,69.5,28.6],"hat-bunnyears":[25.0,2.3,51.3,45.3],"hat-cap":[24.5,20.6,50.8,28.1],"hat-catears":[25.0,15.1,49.7,32.6],"hat-chef":[20.6,5.5,58.6,37.8],"hat-cowboy":[6.8,17.2,86.2,25.5],"hat-crown":[15.9,3.6,68.0,42.2],"hat-fedora":[12.8,19.8,74.2,23.2],"hat-flowers":[20.1,28.4,59.1,15.1],"hat-grad":[19.8,12.2,60.2,32.3],"hat-halo":[18.0,3.1,63.5,22.4],"hat-hardhat":[19.5,16.7,60.7,27.6],"hat-headband":[23.2,34.6,53.4,10.2],"hat-headphones":[16.4,20.1,66.9,45.1],"hat-horns":[27.3,10.9,45.1,21.4],"hat-jester":[12.2,7.8,75.3,41.4],"hat-party":[26.3,0.0,47.1,75.8],"hat-pirate":[8.3,18.8,83.1,24.2],"hat-propeller":[24.5,12.8,50.8,35.9],"hat-sombrero":[5.5,14.6,88.8,28.1],"hat-straw":[9.9,23.7,79.9,20.3],"hat-tophat":[13.8,6.0,72.1,37.0],"hat-ushanka":[18.8,21.1,62.2,46.1],"hat-viking":[5.7,7.8,88.3,38.3],"hat-wizard":[9.9,12.2,79.9,32.0]}/*END*/;   // B: where each item sits in the picture: x, y, width, height
  const own = (o, k) => typeof k === "string" && Object.prototype.hasOwnProperty.call(o, k), num = (v, max, d) => { v = v === "" || v == null ? NaN : +v; return v >= 0 && v <= max && v % 1 === 0 ? v : d; };
  const src = (n) => (window.ART && window.ART[n]) || `art/${n}.webp`, pic = (n) => `<image href="${src(n)}" width="100" height="100"/>`;
  const OPEN = "headband headphones party catears bunnyears flowers horns halo bday".split(" "), FREE = { hair: AV.free.hair, beard: AV.free.beard };
  const known = (k, id) => own(AV.items[k], id) || (FREE[k] && FREE[k].includes(id) && id !== "none") || (k === "hat" && id === "bday");
  // "id.colour", or just "id" for the free ones, which use the hair colour
  const read = (k, v, hc) => { const a = String(v || "").split("."); return known(k, a[0]) ? [a[0], num(a[1], 11, k === "hat" || k === "eye" ? 0 : hc)] : null; };
  const file = (k, [id, c], under) => (k === "hat" && id === "bday" ? "hat-bday" : `${k}-${id}-${c}${under ? "u" : ""}`);
  // legendary things twinkle
  const STAR = "M0-5C.6-1 1-.6 5 0C1 .6 .6 1 0 5C-.6 1-1 .6-5 0C-1-.6-.6-1 0-5Z";
  const twinkle = (key) => { const b = B[key]; if (!b) return ""; const [x, y, w, h] = b; return [[.12, .22, 1, 0], [.86, .16, 1.25, .9], [.68, .78, .8, 1.7], [.34, .06, .7, 2.5]].map(([u, v, s, d]) => `<g transform="translate(${(x + w * u).toFixed(1)} ${(y + h * v).toFixed(1)}) scale(${s})"><path class="twk" style="animation-delay:${d}s" d="${STAR}"/></g>`).join(""); };
  const rare = (k, id) => own(AV.items[k] || {}, id) && AV.items[k][id][1] === 4;
  const wrap = (s, box = "0 0 100 100", cls = "") => `<svg class="avs toy ${cls}" viewBox="${box}" aria-hidden="true">${s}</svg>`, disc = '<circle cx="50" cy="50" r="50" fill="#8c8c9c" opacity=".2"/>';
  AV.svg = (look) => {
    const l = look && typeof look === "object" ? look : {}; if (l.b === "vedant" && !own(AV.items.ch, l.ch)) return flat.svg(l);
    const b = l.b === "girl" ? "girl" : "boy", s = num(l.s, 7, 2), hc = num(l.hc, 11, 0), hat = read("hat", l.hat, 0), eye = read("eye", l.eye, 0), over = [];
    const add = (k, it, under) => { if (it) { over.push(pic(file(k, it, under))); if (rare(k, it[0])) tw += twinkle(k + "-" + it[0]); } }; let tw = "";
    if (own(AV.items.ch, l.ch)) { over.push(pic("ch-" + l.ch)); if (rare("ch", l.ch)) tw += twinkle("ch-" + l.ch); }
    if (own(AV.items.ch, l.ch) && l.on) {   // a character is a body too: hair and beards go on top once they're picked for it
      add("beard", l.f && l.f !== "none" ? read("beard", l.f, hc) : null); add("eye", eye); add("hair", l.h && l.h !== "none" ? read("hair", l.h, hc) : null, hat && !OPEN.includes(hat[0])); add("hat", hat); return wrap(disc + over.join("") + tw);
    }
    if (!own(AV.items.ch, l.ch)) {
      over.push(pic(`${b}-${s}`)); add("beard", l.f && l.f !== "none" ? read("beard", l.f, hc) : null);
      const h = l.h === "none" ? null : read("hair", l.h, hc) || ["short", hc]; add("eye", eye); add("hair", h, hat && !OPEN.includes(hat[0])); add("hat", hat); return wrap(disc + over.join("") + tw);
    }
    add("eye", eye); add("hat", hat); return wrap(disc + over.join("") + tw);
  };
  // prize cards: the item on a plain clay figure, framed so it fills the card
  AV.item = (kind, id, colour) => {
    if (kind === "pass") return wrap(pic("misc-ticket"));
    if (!["hat", "eye", "hair", "beard", "ch"].includes(kind) || !known(kind, id)) return flat.item(kind, id, colour);
    if (kind === "ch") return wrap(pic("ch-" + id) + (rare(kind, id) ? twinkle("ch-" + id) : ""));
    const c = num(colour, 11, 0), key = kind + "-" + id, b = B[key] || [20, 5, 60, 60]; let [x, y, w, h] = b;
    if (kind === "hat") h += 13; if (kind === "eye") { y -= 14; h += 26; } if (kind === "beard") { y -= 10; h += 12; }
    const q = Math.min(100, Math.max(w, h, 50) + 4), X = Math.max(0, Math.min(100 - q, x + w / 2 - q / 2)), Y = Math.max(0, Math.min(100 - q, y + h / 2 - q / 2));
    return wrap(pic("clay") + pic(file(kind, [id, c])) + (rare(kind, id) ? twinkle(key) : ""), [X, Y, q, q].map((v) => +v.toFixed(1)).join(" "), "bust");
  };
  AV.best = {short:1,buzz:0,side:2,curly:5,messy:1,bob:11,long:5,pony:2,mohawk:11,spikes:9,afro:0,dreads:1,manbun:1,wavy:2,mullet:6,pigtails:2,buns:11,bowl:1,pomp:0,flames:6,cap:5,backcap:9,beanie:6,bobble:5,bucket:8,cowboy:1,tophat:0,fedora:4,beret:5,straw:2,sombrero:5,headband:9,bandana:5,headphones:9,party:9,chef:3,hardhat:2,grad:0,propeller:9,catears:0,bunnyears:3,flowers:11,ushanka:1,pirate:0,wizard:10,jester:10,viking:5,horns:5,crown:10,halo:2,bday:11,round:0,aviator:2,classic:0,square:1,cateye:11,heart:5,star:2,shield:6,pixel:0,threed:3,goggles:7,monocle:2,visor:8,tiny:9,stubble:0,moustache:1,goatee:0,full:1,handlebar:1,vandyke:0,chops:6,wizbeard:3,braided:6,soul:0,walrus:4,pencil:0};   // the colour each item looks best in, for the catalogue
  AV.items.eye.tiny[0] = "Diamond shades";
})();
