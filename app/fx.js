"use strict";
// Everything that moves: ring, rolling numbers, celebration, glass lens.
const FX = (() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => calm.matches;
  const SPRING = "cubic-bezier(.3,1.45,.5,1)", OUT = "cubic-bezier(.2,.8,.2,1)";
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const isDark = () => document.documentElement.dataset.theme === "dark";
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const hex = (h) => { const n = parseInt(h.length < 5 ? h.replace(/[^#]/g, "$&$&").slice(1) : h.slice(1), 16) || 0; return [n >> 16, (n >> 8) & 255, n & 255]; };   // --me is always #rgb or #rrggbb
  const rgb = (c, a = 1) => `rgba(${c.map((v) => Math.round(v)).join(",")},${a})`;

  /* ---------- the ring ---------- */
  const lit = [];   // per canvas: { n, shown, to, t0, from }
  function makeRing(box) {
    const main = box.querySelector(".seg-c"), glow = box.querySelector(".glow-c"), S = { n: 0, shown: 0, raf: 0 };
    lit.push(S);
    function draw(cv, R0, bloom) {
      const x = cv.getContext("2d"), W = cv.width, k = W / 300, n = Math.max(1, S.n);
      x.clearRect(0, 0, W, W); x.save(); x.scale(k, k); x.translate(150, 150); if (!bloom) THEMES.inRing(x, S.n ? S.shown / S.n : 0); x.rotate(-Math.PI / 2);
      const R = 132, w = bloom ? 14 : 12, step = (2 * Math.PI) / n, room = step * R;
      const gap = n > 200 ? 0.9 : Math.min(6, Math.max(1.5, room * 0.24)), len = room - gap;
      x.lineCap = "round";
      const seg = (i, col) => {   // a soft capsule: lies along the ring while there's room, stands up when there isn't
        const t = (i + 0.5) * step; x.strokeStyle = col; x.beginPath();
        if (n === 1) { x.lineWidth = w; x.arc(0, 0, R, 0, 2 * Math.PI); }
        else if (len > w) { const h = (len - w) / 2 / R; x.lineWidth = w; x.arc(0, 0, R, t - h, t + h); }
        else { const h = (w - len) / 2 + 0.01; x.lineWidth = len; x.moveTo((R - h) * Math.cos(t), (R - h) * Math.sin(t)); x.lineTo((R + h) * Math.cos(t), (R + h) * Math.sin(t)); }
        x.stroke();
      };
      const me = css("--me"), c = hex(me), c2 = hex(css("--me2") || me), off = css("--track") || css("--well");   // --me2: optional second colour, the ring fades from --me to it
      for (let i = 0; i < n; i++) {
        const on = Math.max(0, Math.min(1, S.shown - i));
        if (!bloom && on < 1) seg(i, off);
        if (!on) continue;
        const fresh = S.raf ? Math.exp(-(S.shown - i - 1) / Math.max(2, n / 22)) : 0;
        x.globalAlpha = on; const k = mix(c, c2, i / n); seg(i, rgb(mix(k, [Math.min(255, k[0] + 122), Math.min(255, k[1] + 122), Math.min(255, k[2] + 128)], fresh * 0.85))); x.globalAlpha = 1;
      }
      x.restore();
    }
    const both = () => { draw(main); draw(glow, 0, true); };
    function size() { const px = Math.round(box.clientWidth * Math.min(3, devicePixelRatio || 1)); if (px && main.width !== px) { main.width = main.height = px; } glow.width = glow.height = 150; }
    return {
      state: S,
      // onStep gets the whole number of lit segments, so the figure in the middle counts with them
      to(n, done, onStep, onEnd) {
        const cap = Math.min(done, n); size(); cancelAnimationFrame(S.raf); S.raf = 0;
        if (S.n !== n) { S.n = n; if (S.shown > n) S.shown = 0; }
        const from = S.shown, gapN = Math.abs(cap - from);
        if (!gapN || still()) { S.shown = cap; both(); onStep(done); onEnd && onEnd(); return; }
        const ms = Math.min(1900, 650 + gapN * 32), t0 = performance.now() + (from ? 0 : 260);
        const tick = (t) => {
          const p = Math.max(0, Math.min(1, (t - t0) / ms)); S.shown = from + (cap - from) * ease(p);
          both(); onStep(p === 1 ? done : Math.round(S.shown));
          if (p < 1) S.raf = requestAnimationFrame(tick); else { S.raf = 0; both(); onEnd && onEnd(); }
        };
        S.raf = requestAnimationFrame(tick);
      },
      redraw() { if (!S.raf) { size(); both(); } },
    };
  }

  /* ---------- numbers ---------- */
  function roll(el, text) {   // each digit slides only when it changes
    text = String(text);
    if (el._t === text) return;
    const first = el._t === undefined;
    if (first || el.children.length !== text.length) el.innerHTML = [...text].map((c) => `<span class="cell"><i>${c}</i></span>`).join("");
    else [...text].forEach((c, i) => {
      if (el._t[i] === c) return;
      const cell = el.children[i], neu = document.createElement("i"); neu.textContent = c;
      while (cell.children.length > 1) cell.firstChild.remove();
      const old = cell.firstChild;
      if (still() || document.hidden) { cell.replaceChildren(neu); return; }
      cell.append(neu); old.className = "old";
      old.animate([{ transform: "none", opacity: 1 }, { transform: "translateY(-45%)", opacity: 0 }], { duration: 300, easing: OUT, fill: "forwards" });
      neu.animate([{ transform: "translateY(45%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 420, easing: SPRING }).onfinish = () => old.remove();
    });
    el._t = text;
  }
  function countUp(el) {
    const m = el.textContent.match(/^([\d,]+)$/); if (!m || still()) return;
    const end = +m[1].replace(/,/g, ""), t0 = performance.now(); if (end < 2) return;
    const step = (t) => { if (!el.isConnected) return; const p = Math.min(1, Math.max(0, (t - t0) / 1000)); el.textContent = Math.round(end * ease(p)).toLocaleString("en"); if (p < 1) requestAnimationFrame(step); };
    step(t0); requestAnimationFrame(step);
  }
  const barAt = new Map();
  function bars(root) {   // fills from wherever that bar last was
    root.querySelectorAll("[data-bar]").forEach((b) => {
      const p = +b.dataset.p, was = barAt.get(b.dataset.bar) || 0, at = (v) => `translateX(${v - 100}%)`; barAt.set(b.dataset.bar, p);
      b.style.transform = at(p);
      if (was !== p && !still()) b.animate([{ transform: at(was) }, { transform: at(p) }], { duration: 1100, delay: was ? 0 : 350, easing: OUT, fill: "backwards" });
    });
  }

  /* ---------- entrances ---------- */
  let io;
  const seen = (el, fn) => { const o = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); fn(); } }, { threshold: 0.15 }); o.observe(el); };
  function enter(root, dir = 0) {
    if (io) io.disconnect(); if (still()) return;
    const els = [...root.querySelectorAll("#mates,.top,.ring,.clock,.card,h2,.enter,[data-act=record]")].filter((e) => !e.parentElement.closest(".card"));
    io = new IntersectionObserver((es) => es.filter((e) => e.isIntersecting).forEach((e, i) => {
      io.unobserve(e.target); e.target.style.opacity = "";
      const hero = e.target.matches(".ring");
      e.target.animate([{ opacity: 0, transform: hero ? "scale(.86)" : `translate(${dir * 26}px,${dir ? 10 : 26}px) scale(.965)` }, { opacity: 1, transform: "none" }],
        { duration: hero ? 900 : 620, delay: i * 55, easing: hero ? OUT : "cubic-bezier(.25,1.25,.4,1)", fill: "backwards" });
    }), { rootMargin: "0px 0px 40px 0px" });
    els.forEach((e) => { e.style.opacity = 0; io.observe(e); });
  }
  const pop = (el) => { if (el && !still()) el.animate([{ transform: "scale(1)" }, { transform: "scale(1.13)" }, { transform: "scale(1)" }], { duration: 480, easing: SPRING }); };

  /* ---------- celebration ---------- */
  function burst(box, big) {
    if (still() || !box) return;
    const r = box.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width * 0.44;
    const cv = document.createElement("canvas"), k = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    cv.className = "fx"; cv.width = W * k; cv.height = H * k; document.body.append(cv);
    const x = cv.getContext("2d"); x.scale(k, k);
    const own = css("--burst"), cols = own ? own.split(",") : isDark() ? ["#ffffff", "#d6d6dc", "#ffffff", "#9a9aa2", "#f2f2f5"] : ["#000000", "#3c3c42", "#000000", "#77777f", "#1c1c20"], N = big ? 130 : 26, ps = [];
    for (let i = 0; i < N; i++) {
      const a = Math.random() * 6.283, v = (big ? 190 : 90) + Math.random() * (big ? 420 : 130);
      ps.push({ x: cx + R * Math.cos(a), y: cy + R * Math.sin(a), vx: Math.cos(a) * v, vy: Math.sin(a) * v - (big ? 140 : 30), s: 3 + Math.random() * (big ? 7 : 3), q: Math.random() * 6, w: (Math.random() - 0.5) * 14, c: cols[i % 5], l: 0.7 + Math.random() * 0.5 });
    }
    const life = big ? 2.3 : 1; let t0 = 0, p0 = 0;
    const step = (now) => {
      t0 ||= now; const t = (now - t0) / 1000, dt = Math.min(0.04, p0 ? (now - p0) / 1000 : 0); p0 = now; x.clearRect(0, 0, W, H);
      for (let j = 0; j < (big ? 3 : 1); j++) {   // rings of light
        const q = (t - j * 0.16) / 0.95; if (q <= 0 || q >= 1) continue;
        x.globalAlpha = (1 - q) * 0.55; x.lineWidth = 12 * (1 - q) + 0.5; x.strokeStyle = cols[j]; x.beginPath(); x.arc(cx, cy, R + ease(q) * (big ? 300 : 70), 0, 7); x.stroke();
      }
      for (const p of ps) {
        const drag = Math.pow(0.22, dt); p.vx *= drag; p.vy = p.vy * drag + 520 * dt * (big ? 1 : 0.4); p.x += p.vx * dt; p.y += p.vy * dt; p.q += p.w * dt;
        const al = Math.max(0, 1 - t / (life * p.l)); if (!al) continue;
        x.globalAlpha = al; x.fillStyle = p.c; x.save(); x.translate(p.x, p.y); x.rotate(p.q); x.scale(1, Math.abs(Math.cos(p.q * 1.7)) * 0.85 + 0.15);
        x.beginPath(); x.moveTo(-p.s, p.s * 0.6); x.lineTo(0, -p.s); x.lineTo(p.s, p.s * 0.7); x.fill(); x.restore();
      }
      if (t < life) requestAnimationFrame(step); else cv.remove();
    };
    requestAnimationFrame(step); try { navigator.vibrate && navigator.vibrate(big ? [30, 60, 30, 60, 90] : 20); } catch {}
  }

  /* ---------- glass lens for the tab bar: bends what scrolls under its rim (Chromium only) ---------- */
  function lens(el) {
    const chromium = (navigator.userAgentData && navigator.userAgentData.brands.some((b) => b.brand === "Chromium")) || (window.chrome && !/iP(hone|ad)/.test(navigator.userAgent));
    if (!chromium || !CSS.supports("backdrop-filter", "blur(1px)")) return;
    const w = el.offsetWidth, h = el.offsetHeight; if (!w || (el._w === w && el._h === h)) return; el._w = w; el._h = h;
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const x = cv.getContext("2d"), im = x.createImageData(w, h), r = Math.min(h / 2, 32), rim = 22;
    for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) {
      const px = X + 0.5 - w / 2, py = y + 0.5 - h / 2, qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r), ax = Math.max(qx, 0), ay = Math.max(qy, 0), len = Math.hypot(ax, ay);
      const inside = r - len - Math.min(Math.max(qx, qy), 0); let nx, ny;
      if (len > 0) { nx = (ax / len) * Math.sign(px); ny = (ay / len) * Math.sign(py); } else if (qx > qy) { nx = Math.sign(px); ny = 0; } else { nx = 0; ny = Math.sign(py); }
      const m = Math.pow(Math.max(0, 1 - inside / rim), 2), i = (y * w + X) * 4;
      im.data[i] = 128 - nx * m * 127; im.data[i + 1] = 128 - ny * m * 127; im.data[i + 2] = 128; im.data[i + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    document.getElementById("defs").innerHTML = `<svg width="0" height="0"><filter id="lens" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB">
      <feImage href="${cv.toDataURL()}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/><feDisplacementMap in="SourceGraphic" in2="map" scale="58" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`;
    el.classList.add("lens");
  }

  return {
    still, enter, seen, roll, countUp, bars, burst, pop, lens, makeRing, SPRING, OUT, ease,
  };
})();
