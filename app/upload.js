/* Plus One: library videos, and clips waiting for internet */
const UP = (() => {
const MB = 1048576, D = document, make = (t) => D.createElement(t), now = () => performance.now();
const css = "position:fixed;left:0;top:0;width:2px;height:2px;overflow:hidden;opacity:.01;pointer-events:none";

let shut;
const pick = () => new Promise((ok) => {
  shut?.([]);
  const i = make("input"), t0 = Date.now(), all = () => done([...i.files]);
  const done = (r) => { if (shut === done) shut = null; D.removeEventListener("pointerdown", tap, true); i.remove(); ok(r); };
  const tap = () => Date.now() - t0 > 1000 && setTimeout(all, 1000);   // if no cancel event
  shut = done; i.type = "file"; i.accept = "video/*"; i.multiple = true; i.style.cssText = css;
  i.onchange = all; i.addEventListener("cancel", () => done([]));
  D.addEventListener("pointerdown", tap, true); D.body.append(i); i.click();
});

async function kind(f) {   // from the first bytes
  const s = String.fromCharCode(...new Uint8Array(await f.slice(0, 12).arrayBuffer()));
  return s.startsWith("\x1aE\xdf\xa3") ? "webm" : /^(ftypqt|moov|mdat|wide|free|skip)/.test(s.slice(4)) ? "mov" : s.slice(4, 8) === "ftyp" ? "mp4" : "";
}
async function merge(files, kbps, tell, stop) {
  files = [...files];
  const n = files.length, f = files[0], H = kbps < 300 ? 360 : 480, W = H / 3 * 4, gap = H < 480 ? 66 : 41;
  if (!n) throw new Error("Pick a video first.");
  const box = make("div"), v = make("video"), c = make("canvas"), g = c.getContext("2d"), lens = [], parts = [];
  box.style.cssText = css; c.width = W; c.height = H;
  v.muted = v.playsInline = true; v.setAttribute("muted", "");
  box.append(v, c); D.body.append(box);
  v.play().catch(() => {});   // in the tap, for iOS
  let abort, url, rec, lock, kin, over, want, vfc = !!v.requestVideoFrameCallback, label = "Opening";
  let rate = 2, secs = 0, t0 = 0, due = 0, drawn = 0, ticks = 0, total = 0, before = 0, best = 0, pos = 0, last = Date.now(), mark = last;
  const bad = new Promise((_, no) => { abort = no; }), or = (p) => Promise.race([bad, p]); bad.catch(() => {});
  const on = (el, name) => or(new Promise((ok) => el.addEventListener(name, ok, { once: true })));
  const say = (p) => tell?.(best = Math.max(best, p), label);
  const play = () => v.play().catch((e) => { e.name === "AbortError" || D.hidden || abort(); });
  const seen = () => {
    mark = Date.now(); ticks = drawn = 0;
    if (D.hidden) return v.pause();
    if (want) play();
    navigator.wakeLock?.request("screen").then((l) => { over ? l.release() : (lock = l); }).catch(() => {});
  };
  const draw = () => {
    const a = v.videoWidth, b = v.videoHeight, k = Math.min(W / a, H / b), w = a * k, h = b * k;
    g.fillRect(0, 0, W, H); g.drawImage(v, (W - w) / 2, (H - h) / 2, w, h);
  };
  const next = () => (vfc ? v.requestVideoFrameCallback(frame) : requestAnimationFrame(frame));
  const frame = () => {
    const t = now(); if (over) return;
    if (want && !v.paused && t >= due) { due = Math.max(due + gap, t - gap); draw(); drawn++; }
    next();
  };
  const load = async (x) => {
    URL.revokeObjectURL(url); v.src = url = URL.createObjectURL(x);
    await on(v, "loadedmetadata"); v.videoWidth || abort();
  };
  const tick = setInterval(() => {
    const t = Date.now(), p = v.currentTime, moved = p !== pos;
    if (D.hidden || moved || t - last > 2000) mark = t;
    last = t; pos = p;
    if (stop?.aborted || t - mark > 8000) return abort();
    if (!want || D.hidden) return;
    if (v.paused && !v.ended) return void play();
    if (moved && ++ticks > 7) {   // every 2 s
      if (!drawn && vfc) { vfc = false; next(); } else if (drawn < 16 && rate > 1) v.playbackRate = rate = 1;
      ticks = drawn = 0;
    }
    say(Math.min(0.99, (before + p) / total));
  }, 250);
  v.onerror = abort;
  v.onplaying = () => { if (rec && want) { draw(); rec.resume(); t0 = t0 || now(); } };
  v.onpause = () => { if (t0) { rec.pause(); secs += (now() - t0) / 1000; t0 = 0; } };
  D.addEventListener("visibilitychange", seen);
  const taken = Math.max(...files.map((x) => x.lastModified));
  const same = () => { say(1); return { blob: new Blob([f], { type: "video/" + (kin === "mov" ? "quicktime" : kin) }), ext: kin, secs: lens[0] || 0, taken }; };
  try {
    if (stop?.aborted) throw 0;
    seen(); say(0); kin = await or(kind(f));
    for (const x of files) {
      await load(x);
      if (v.duration > 1e6) { v.currentTime = 1e7; await on(v, "seeked"); }
      const d = Math.min(v.duration, v.currentTime || 1e6); lens.push(d); total += d;
    }
    if (n < 2 && kin && (f.size < 3 * MB || f.size <= total * kbps * 200)) return same();
    const type = ["mp4;codecs=avc1.42E01E", "mp4", "webm;codecs=vp8", "webm"].map((t) => "video/" + t).find((t) => MediaRecorder.isTypeSupported(t));
    for (let i = 0; i < n; i++) {
      label = n > 1 ? `Video ${i + 1} of ${n}` : "Making it smaller";
      await load(files[i]);
      try { v.playbackRate = rate; } catch {}
      const was = secs, end = on(v, "ended"); end.catch(() => {});
      want = true; if (!D.hidden) play();
      await on(v, "playing");
      if (!rec) {
        draw();   // iOS needs a frame first
        rec = new MediaRecorder(c.captureStream(), { mimeType: type, videoBitsPerSecond: kbps * 1000 });
        rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
        rec.onerror = rec.onstop = abort;
        rec.start(); t0 = now(); draw(); next(); if (v.paused) v.onpause();
      }
      await end; want = false; before += lens[i]; if (secs - was < lens[i] * 0.4 - 0.3) throw 0;   // cut off
    }
    v.onpause(); rec.onstop = null; rec.stop(); await on(rec, "stop");
    const ext = /webm/.test(rec.mimeType || type) ? "webm" : "mp4", blob = new Blob(parts, { type: "video/" + ext });
    if (!blob.size || blob.size > 50 * MB || (n < 2 && blob.size >= f.size)) throw 0;
    say(1); return { blob, ext, secs, taken };
  } catch {
    if (stop?.aborted) throw new DOMException("Cancelled", "AbortError");
    if (n < 2 && kin && f.size < 50 * MB) return same();
    throw new Error(n > 1 ? "Couldn't join them. Send one at a time." : kin ? "Can't shrink that one. Pick one under 50 MB." : "That video won't open. Pick another one.");
  } finally {
    over = true; clearInterval(tick); D.removeEventListener("visibilitychange", seen);
      v.onerror = v.onplaying = v.onpause = null;
    if (rec) { rec.onstop = null; rec.stream.getTracks().forEach((t) => t.stop()); }
    v.pause(); v.removeAttribute("src"); v.load(); URL.revokeObjectURL(url);
    box.remove(); c.width = c.height = 0; lock?.release();
  }
}

const mem = new Map();   // if the phone won't store it
let seq = 0, busy;
async function tx(mode, run) {   // iOS drops old connections
  const db = await new Promise((ok, no) => { const r = indexedDB.open("plusone-q", 1); r.onupgradeneeded = () => r.result.createObjectStore("q", { keyPath: "id" }); r.onsuccess = () => ok(r.result); r.onerror = no; });
  try { return await new Promise((ok, no) => { const t = db.transaction("q", mode), r = run(t.objectStore("q")); t.oncomplete = () => ok(r.result); t.onabort = no; }); } finally { db.close(); }
}
const pack = async ({ blob, ...o }) => (blob ? { ...o, buf: await blob.arrayBuffer(), type: blob.type } : o);   // iOS can lose stored Blobs
const read = (run, or) => tx("readonly", run).catch(() => or), write = (run) => tx("readwrite", run);
const keys = async () => [...(await read((s) => s.getAllKeys(), [])), ...mem.keys()].sort();
const get = async (id) => { const { buf, type, ...o } = mem.get(id) || (await read((s) => s.get(id))) || {}; return buf && { ...o, blob: new Blob([buf], { type }) }; };
const queue = {
  async add(item) {
    const at = item.at || Date.now(), id = [+new Date(at), 1e6 + ++seq, Math.random()].join("-");   // sorts oldest first
    const r = await pack({ set: null, ...item, at, id });
    try { await write((s) => s.add(r)); } catch { mem.set(id, r); }
    return id;
  },
  all: async () => (await Promise.all((await keys()).map(get))).filter(Boolean),
  async patch(id, fields) {
    const p = await pack({ ...fields, id }), m = mem.get(id);
    if (m) mem.set(id, { ...m, ...p });
    else await write((s) => { const r = s.get(id); r.onsuccess = () => r.result && s.put({ ...r.result, ...p }); return r; });
  },
  async remove(id) { if (!mem.delete(id)) await write((s) => s.delete(id)); },
  flush(send) {
    const run = async (lock) => {   // null: another window is sending
      const tried = new Set(); let sent = 0, id;
      while (lock !== null && (id = (await keys()).find((k) => !tried.has(k)))) {
        tried.add(id); const item = await get(id);
        try { if (item) { await send(item); sent++; await queue.remove(id); } } catch (e) {
          const error = String(e?.message || e);
          if (/Failed to fetch|Load failed|NetworkError/.test(error)) break;
          await queue.patch(id, { error }).catch(() => {});
        }
      }
      return { sent, left: (await keys()).length };
    };
    return busy = busy || navigator.locks.request("plusone-q", { ifAvailable: true }, run).finally(() => { busy = null; });
  },
};
// When a video was really filmed, read from inside the file. The file's own date is no good: phones often reset it when a video is picked.
async function filmed(f) {
  const ok = (t) => (t > Date.UTC(2015, 0) && t < Date.now() + 864e5 ? t : null);
  try {
    if ((await kind(f)) === "webm") {   // DateUTC: nanoseconds since 2001
      const b = new DataView(await f.slice(0, 65536).arrayBuffer()); for (let i = 0; i < b.byteLength - 11; i++) if (b.getUint16(i) === 0x4461 && b.getUint8(i + 2) === 0x88) return ok(Date.UTC(2001, 0) + Number(b.getBigInt64(i + 3) / 1000000n));
      return null;
    }
    for (let at = 0, n = 0; at < f.size - 8 && n < 60; n++) {   // walk the boxes to "moov"
      const h = new DataView(await f.slice(at, at + 16).arrayBuffer()); let size = h.getUint32(0); const name = String.fromCharCode(h.getUint8(4), h.getUint8(5), h.getUint8(6), h.getUint8(7));
      if (size === 1) size = Number(h.getBigUint64(8)); if (!size) size = f.size - at; if (size < 8) break;
      if (name === "moov") {
        const u = new Uint8Array(await f.slice(at, at + Math.min(size, 16 * MB)).arrayBuffer()), v = new DataView(u.buffer), text = new TextDecoder("latin1").decode(u);
        // iPhones write it out in full, and it survives sharing. A copy can carry its own date as well: the earliest one is the filming.
        const own = [...text.matchAll(/(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d)(?:\.\d+)?(Z|[+-]\d\d:?\d\d)/g)].map((x) => ok(Date.parse(x[1] + x[2].replace(/^([+-]\d\d)(\d\d)$/, "$1:$2")))).filter(Boolean);
        if (own.length) return Math.min(...own);
        const m = text.indexOf("mvhd"); if (m < 0) return null; const s = u[m + 4] === 1 ? Number(v.getBigUint64(m + 8)) : v.getUint32(m + 8);
        return s ? ok((s - 2082844800) * 1000) : null;   // seconds since 1904
      }
      at += size;
    }
  } catch {}
  return null;
}
return { pick, merge, queue, filmed };
})();
