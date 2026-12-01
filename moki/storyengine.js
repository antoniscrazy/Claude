// Moki Weihnachten: Zwischensequenz-Engine fuer die Adventsgeschichte "Der Funke von Moki-Nordpol".
// Buehne 960x540. Figuren sind Skelett-Rigs (storyrig.js), Kulissen haben Tiefe (storybg.js). Ablauf = async-Funktion (storyscenes.js).
// Die Szenen sind nicht ueberspringbar.
(function () {
  "use strict";
  const W = 960, H = 540, ST = window.MOKI_STORY = { scenes: {}, chapters: [], bonus: [] };
  const RG = window.MOKI_RIG, BGS = window.MOKI_BG; if (!RG || !BGS) return;
  const SPEED = Math.max(1, +new URLSearchParams(location.search).get("storyspeed") || 1);   // nur zum Testen: ?storyspeed=20
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const T = ms => ms / SPEED, sleep = ms => new Promise(r => setTimeout(r, T(ms)));
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const ease = (p, how) => how === "fly" ? (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2) : (p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
  let UID = 0;

  // ---------- Figuren und Requisiten ----------
  const SPARK = { w: 90, h: 90, anchor: .5, svg: () => `<svg viewBox="0 0 100 100"><defs><radialGradient id="sg${++UID}"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#ffd23f" stop-opacity=".85"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="50" r="48" fill="url(#sg${UID})" class="halo"/><path class="core" d="M50 18 L58 40 L82 42 L63 57 L70 80 L50 67 L30 80 L37 57 L18 42 L42 40Z" fill="#fff6c0" stroke="#ffd23f" stroke-width="2" stroke-linejoin="round"/></svg>` };
  const STAR = { w: 220, h: 220, anchor: .5, svg: () => `<svg viewBox="0 0 100 100"><defs><radialGradient id="sh${++UID}"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#ffd23f" stop-opacity=".7"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="50" r="49" fill="url(#sh${UID})" class="halo"/><path class="core" d="M50 12 L60 38 L88 40 L66 58 L74 86 L50 70 L26 86 L34 58 L12 40 L40 38Z" fill="#fff6c0" stroke="#ffd23f" stroke-width="2.4" stroke-linejoin="round"/></svg>` };
  const ART = Object.assign({ spark: SPARK, star: STAR }, RG.ART);
  const VOICE = { Pip: "#8dffb8", Hela: "#a8dcff", Blitzi: "#ffc07a", Karl: "#ffffff", Graupel: "#cfa8ff", Weihnachtsmann: "#ff9a9a", Erzähler: "#ffe3a0" };
  const NAMES = { pip: "Pip", hela: "Hela", blitzi: "Blitzi", karl: "Karl", graupel: "Graupel", santa: "Weihnachtsmann", spark: "Funke", star: "Stern" };
  // ---------- Klang: echte Sprachaufnahmen (voices/) und Samples (sfx/) statt Synthesizer-Toenen ----------
  // Die Stimmen wurden einmalig mit Cartesia erzeugt (tools/make_voices.py) und liegen im Repo. Hier wird nichts generiert und kein Schluessel benoetigt.
  let AC = null, MASTER = null, GM = null, GS = null, GV = null;
  const muted = () => { try { return localStorage.getItem("moki-story-mute") === "1"; } catch (e) { return false; } };
  const BUF = {};
  function ensureAC() {
    try { if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); MASTER = AC.createGain(); GM = AC.createGain(); GS = AC.createGain(); GV = AC.createGain(); GM.gain.value = .22; GS.gain.value = .75; GV.gain.value = 1; [GM, GS, GV].forEach(g => g.connect(MASTER)); MASTER.connect(AC.destination); }
      MASTER.gain.value = muted() ? 0 : 1; if (AC.state === "suspended") AC.resume(); } catch (e) { AC = null; }
  }
  const decode = arr => new Promise((res, rej) => { try { const p = AC.decodeAudioData(arr, res, rej); if (p && p.catch) p.catch(rej); } catch (e) { rej(e); } });
  const b64buf = u => { const bin = atob(u.slice(u.indexOf(",") + 1)), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a.buffer; };
  function bufSfx(name) { const k = "s:" + name; if (!BUF[k]) { const u = (window.MOKI_SFXDATA || {})[name]; BUF[k] = u && AC ? decode(b64buf(u)).then(x => { const t = window.__AUDSTAT || (window.__AUDSTAT = { v: 0, f: 0, s: 0 }); t.s++; return x; }).catch(() => null) : Promise.resolve(null); } return BUF[k]; }
  function bufVoice(file) { const k = "v:" + file; if (!BUF[k]) BUF[k] = AC ? fetch((window.MOKI_VOICE_BASE || "voices/") + file).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(decode).then(b => { const t = window.__AUDSTAT || (window.__AUDSTAT = { v: 0, f: 0, s: 0 }); t.v++; return b; }).catch(() => { const t = window.__AUDSTAT || (window.__AUDSTAT = { v: 0, f: 0, s: 0 }); t.f++; return null; }) : Promise.resolve(null); return BUF[k]; }
  const VIDX = () => window.MOKI_VOICEIDX || { v: {}, c: {} };
  function playBuf(buf, node, vol = 1, rate = 1) { if (!buf || !AC) return null; const src = AC.createBufferSource(), g = AC.createGain(); src.buffer = buf; src.playbackRate.value = rate; g.gain.value = vol; src.connect(g); g.connect(node); src.start(); return src; }
  const SMAP = { chime: ["chime", .8], spark: ["spark", .7], boing: ["boing", .6], thump: ["thump", .9], whoosh: ["whoosh", .6], crash: ["crash", .85], sad: ["sad", .8], happy: ["happy", .7], freeze: ["freeze", .7], bell: ["bell", .8], blip: ["blip", .35] };
  const SFX = {}; Object.keys(SMAP).forEach(k => { SFX[k] = () => { bufSfx(SMAP[k][0]).then(b => playBuf(b, GS, SMAP[k][1], 1)); }; });
  SFX.step = () => { bufSfx("step" + (1 + Math.floor(Math.random() * 3))).then(b => playBuf(b, GS, .28 + Math.random() * .12, .92 + Math.random() * .16)); };
  const MUS = { cur: null };
  function musicStart(kind) { if (!AC) return; bufSfx("music_" + kind).then(b => { if (!b || !AC) return; musicStop(.8); const g = AC.createGain(), s = AC.createBufferSource(); g.gain.value = 0; s.buffer = b; s.loop = true; s.connect(g); g.connect(GM); s.start(); g.gain.linearRampToValueAtTime(1, AC.currentTime + 2.5); MUS.cur = { s, g }; }); }
  function musicStop(sec = 1.4) { const c = MUS.cur; if (!c || !AC) return; MUS.cur = null; try { c.g.gain.cancelScheduledValues(AC.currentTime); c.g.gain.setValueAtTime(c.g.gain.value, AC.currentTime); c.g.gain.linearRampToValueAtTime(0, AC.currentTime + sec); setTimeout(() => { try { c.s.stop(); } catch (e) {} }, sec * 1000 + 100); } catch (e) {} }
  function duck(on) { if (!AC) return; try { GM.gain.cancelScheduledValues(AC.currentTime); GM.gain.setValueAtTime(GM.gain.value, AC.currentTime); GM.gain.linearRampToValueAtTime(on ? .09 : .22, AC.currentTime + (on ? .25 : .8)); } catch (e) {} }
  // ---------- Buehne ----------
  let live = null;
  function play(opts) {
    if (live) return Promise.resolve(false);
    return new Promise(resolve => {
      ensureAC();
      const root = el("div", "stv"); root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", "Zwischensequenz: " + (opts.title || ""));
      root.innerHTML = `<div class="stv-fit"><div class="stv-shk"><div class="stv-cam"><div class="stv-bg"></div><div class="stv-bg"></div><div class="stv-act"></div><div class="stv-fgl"></div><canvas class="stv-snow" width="${W}" height="${H}"></canvas><div class="stv-fx"></div></div></div><div class="stv-vig"></div><div class="stv-grain"></div><div class="stv-dark"></div><div class="stv-hud"></div><div class="stv-title"></div></div><div class="stv-bar t"></div><div class="stv-bar b"></div><div class="stv-sub"><b class="who"></b><span class="txt"></span></div><button type="button" class="stv-mute" aria-label="Ton an oder aus">🔊</button>`;
      document.body.appendChild(root); document.documentElement.classList.add("stv-open");
      root.__a = []; const q = s => root.querySelector(s), fit = q(".stv-fit"), cam = q(".stv-cam"), actL = q(".stv-act"), fxL = q(".stv-fx"), fgl = q(".stv-fgl"), bgs = root.querySelectorAll(".stv-bg"), dark = q(".stv-dark"), sub = q(".stv-sub"), who = q(".who"), txt = q(".txt"), hud = q(".stv-hud"), ttl = q(".stv-title"), shk = q(".stv-shk");
      const mb = q(".stv-mute"); mb.textContent = muted() ? "🔇" : "🔊"; mb.onclick = () => { try { localStorage.setItem("moki-story-mute", muted() ? "0" : "1"); } catch (e) {} if (MASTER) MASTER.gain.value = muted() ? 0 : 1; mb.textContent = muted() ? "🔇" : "🔊"; };
      const resize = () => { fit.style.setProperty("--k", Math.min(innerWidth / W, innerHeight / H)); }; resize(); addEventListener("resize", resize);
      const stop = e => { if (e.target.closest && e.target.closest(".stv-mute")) return; e.preventDefault(); e.stopPropagation(); };
      ["click", "pointerdown", "contextmenu", "dblclick"].forEach(t => root.addEventListener(t, stop, true));
      const kb = e => { e.preventDefault(); e.stopPropagation(); }; addEventListener("keydown", kb, true);
      const sfx = n => { if (!muted() && AC && SFX[n]) { try { SFX[n](); } catch (e) {} } };
      const ivs = [], actors = []; root.__a = actors; let manualCam = false, curBg = 0, frozen = false, snowOn = false, dead = false, last = performance.now(), simT = 0, raf = 0;
      const layers = [[], []];

      // Kamera: weiche Bewegung, leichtes Handkamera-Wackeln, Parallaxe fuer die Kulissen
      const C = { x: W / 2, y: H / 2, z: 1, tw: null, bx: 0, by: 0 };
      const clampCam = (x, y, z) => ({ x: cl(x, W / (2 * z), W - W / (2 * z)), y: cl(y, H / (2 * z), H - H / (2 * z)), z });
      function camTo(x, y, z, ms = 1800) { const t = clampCam(x, y, z); return new Promise(res => { if (C.tw) C.tw.res(); C.tw = { x0: C.x, y0: C.y, z0: C.z, x1: t.x, y1: t.y, z1: t.z, t0: performance.now(), dur: Math.max(1, T(ms)), res }; setTimeout(() => { if (C.tw && C.tw.res === res) { C.x = t.x; C.y = t.y; C.z = t.z; C.tw = null; res(); } }, T(ms) + 40); }); }
      function applyCam(now) {
        if (C.tw) { const p = Math.min(1, (now - C.tw.t0) / C.tw.dur), e = p * p * (3 - 2 * p); C.x = lerp(C.tw.x0, C.tw.x1, e); C.y = lerp(C.tw.y0, C.tw.y1, e); C.z = lerp(C.tw.z0, C.tw.z1, e); if (p >= 1) { const r = C.tw.res; C.tw = null; r(); } }
        const sx = Math.sin(simT * .55) * 2.2 + Math.sin(simT * 1.3) * .8, sy = Math.cos(simT * .47) * 1.6, z = C.z * (1 + Math.sin(simT * .4) * .004), cx = C.x + sx, cy = C.y + sy;
        const tx = W / 2 - cx * z, ty = H / 2 - cy * z; cam.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${z.toFixed(4)})`;
        for (const set of layers) for (const l of set) { const ex = l.par < .6 ? (l.par - 1) * tx / z : 0; l.g.setAttribute("transform", `translate(${ex.toFixed(1)} 0)`); }
        const fx2 = (1.35 - 1) * tx / z; fgl.style.transform = `translate(${fx2.toFixed(1)}px,0)`;
      }
      // Partikel
      function puff(x, y) { const p = el("i", "pf"); p.style.cssText = `left:${x}px;top:${y - 4}px`; fxL.appendChild(p); p.animate([{ transform: "translate(0,0) scale(.4)", opacity: .7 }, { transform: `translate(${(Math.random() - .5) * 26}px,-16px) scale(1.6)`, opacity: 0 }], { duration: T(600) }).finished.then(() => p.remove()).catch(() => p.remove()); }
      function trail(x, y, col, r) { const p = el("i", "tr"); p.style.cssText = `left:${x}px;top:${y}px;width:${r}px;height:${r}px;margin:${-r / 2}px;background:${col};box-shadow:0 0 ${r * 2}px ${col}`; fxL.appendChild(p); p.animate([{ transform: "scale(1)", opacity: .9 }, { transform: "scale(0)", opacity: 0 }], { duration: T(650) }).finished.then(() => p.remove()).catch(() => p.remove()); }
      function burst(x, y, color = "#ffd23f", n = 18, spread = 120) { for (let i = 0; i < n; i++) { const p = el("i", "pt"); p.style.cssText = `left:${x}px;top:${y}px;background:${Array.isArray(color) ? color[i % color.length] : color}`; fxL.appendChild(p); const ang = Math.random() * 6.283, d = spread * (.4 + Math.random() * .6); p.animate([{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: `translate(${Math.cos(ang) * d}px,${Math.sin(ang) * d - 20}px) scale(0)`, opacity: 0 }], { duration: T(700 + Math.random() * 500), easing: "ease-out" }).finished.then(() => p.remove()).catch(() => p.remove()); } }
      function floatTxt(text, x, y, size = 40) { const f = el("div", "stv-ft", text); f.style.cssText = `left:${x}px;top:${y}px;font-size:${size}px`; fxL.appendChild(f); f.animate([{ transform: "translate(-50%,0) scale(.5)", opacity: 0 }, { transform: "translate(-50%,-30px) scale(1.15)", opacity: 1, offset: .25 }, { transform: "translate(-50%,-70px) scale(1)", opacity: 0 }], { duration: T(1800), easing: "ease-out" }).finished.then(() => f.remove()).catch(() => f.remove()); }
      // Schnee
      const sc = q(".stv-snow").getContext("2d"); let flakes = [];
      function snowDraw() {
        sc.clearRect(0, 0, W, H); if (!snowOn && !flakes.length) return;
        if (snowOn && !frozen && flakes.length < 120) for (let i = 0; i < 2; i++) { const fg = Math.random() < .14; flakes.push({ x: Math.random() * W, y: -10, r: fg ? 4 + Math.random() * 4 : .8 + Math.random() * 2.6, v: fg ? 130 + Math.random() * 70 : 40 + Math.random() * 80, p: Math.random() * 6, fg }); }
        sc.fillStyle = "#fff"; flakes = flakes.filter(f => { if (!frozen) { f.y += f.v / 60 * Math.min(SPEED, 3); f.x += Math.sin(f.p += .03) * .6; } sc.globalAlpha = f.fg ? .32 : .5 + f.r / 6; sc.beginPath(); sc.arc(f.x, f.y, f.r, 0, 7); sc.fill(); return f.y < H + 6; });
      }

      // ---------- Akteure ----------
      function actor(kind, o = {}) {
        const art = ART[kind], prop = !art && RG.PROPS[o.emoji], a = { kind, name: o.name != null ? o.name : (NAMES[kind] || ""), x: o.x || 0, y: o.y || 0, s: o.s == null ? 1 : o.s, flip: !!o.flip, mood: "n", emoji: !art, tw: null, fx: {}, tiltC: 0, tiltT: 0, sv: 0, dist: 0, fxT: 0, o };
        const outer = el("div", "act k-" + kind), sc2 = el("div", "sc"), bob = el("div", "bob");
        if (art) { sc2.style.width = art.w + "px"; sc2.style.height = art.h + "px"; sc2.style.left = (-art.w / 2) + "px"; sc2.style.top = (-art.h * (art.anchor == null ? 1 : art.anchor)) + "px"; bob.innerHTML = art.svg(Object.assign({ id: ++UID }, o)); a.shadow = bob.querySelector('ellipse[fill="#000"]'); if (art.up) { a.R = new RG.Rig(bob.querySelector("svg")); a.st = RG.base(); a.up = art.up; } }
        else { const sz = o.size || 64; bob.innerHTML = prop ? prop() : ""; if (!prop) { bob.textContent = o.emoji || "❓"; bob.style.fontSize = sz + "px"; bob.style.lineHeight = "1"; } sc2.style.width = sz + "px"; sc2.style.height = sz + "px"; sc2.style.left = (-sz / 2) + "px"; sc2.style.top = (-sz * (prop ? .97 : .9)) + "px"; }
        sc2.appendChild(bob); outer.appendChild(sc2); actL.appendChild(outer); a.el = outer; a.sc = sc2; a.bob = bob; actors.push(a);
        const place = () => { outer.style.transform = `translate(${a.x.toFixed(1)}px,${a.y.toFixed(1)}px)`; outer.style.zIndex = Math.round(a.y) - (a.kind === "blitzi" ? 6 : 0); sc2.style.transform = `scale(${a.flip ? -a.s : a.s},${a.s})`; }; a.place = place; place();
        sc2.animate([{ opacity: 0, transform: `scale(${(a.flip ? -a.s : a.s) * .55},${a.s * .55})` }, { opacity: 1, transform: `scale(${(a.flip ? -a.s : a.s) * 1.06},${a.s * 1.06})`, offset: .7 }, { opacity: 1, transform: `scale(${a.flip ? -a.s : a.s},${a.s})` }], { duration: T(460), easing: "ease-out" });
        a.mood = m => { if (a.st) { const ch = a.st.mood !== m; a.st.mood = m; if (ch && art && art.w && kind !== "spark" && kind !== "star") { if (m === "s") { floatTxt("!", a.x, a.y - art.h * a.s * .95 - 4, 38); sfx("blip"); if (!a.fx.jump) startJump(.34, 18, true); } if (m === "a") { floatTxt("💢", a.x, a.y - art.h * a.s * .95 - 4, 34); sfx("blip"); a.fx.shake = { t: 0, dur: .3 }; } if (m === "h" && !a.fx.jump) startJump(.4, 12, true); } } return a; };
        function startJump(dur, h, quiet) { a.fx.jump = { t: 0, dur, h, quiet }; }
        a.to = (p, ms = 1200, how) => new Promise(res => { if (a.tw) a.tw.res(); const x1 = p.x == null ? a.x : p.x, y1 = p.y == null ? a.y : p.y, s1 = p.s == null ? a.s : p.s; if (p.x != null && how !== "stay" && !p.noflip && art && art.w && kind !== "spark" && kind !== "star" && Math.abs(x1 - a.x) > 20 && !o.noturn) a.flip = x1 < a.x; a.tw = { x0: a.x, y0: a.y, s0: a.s, x1, y1, s1, t0: performance.now(), dur: Math.max(1, T(ms)), how, res }; setTimeout(() => { if (a.tw && a.tw.res === res) { a.x = x1; a.y = y1; a.s = s1; a.tw = null; a.sv = 0; place(); res(); } }, T(ms) + 40); });
        a.jump = (h = 50) => { sfx("boing"); return new Promise(res => { a.fx.jump = { t: 0, dur: .62, h, res }; setTimeout(() => { if (a.fx.jump && a.fx.jump.res === res) { a.fx.jump = null; res(); } }, T(900)); }); };
        a.shake = () => new Promise(res => { a.fx.shake = { t: 0, dur: .42 }; setTimeout(res, T(450)); });
        a.spin = () => new Promise(res => { a.fx.spin = { t: 0, dur: .7 }; setTimeout(res, T(720)); });
        a.pop = () => new Promise(res => { a.fx.pop = { t: 0, dur: .4 }; setTimeout(res, T(420)); });
        a.tilt = (deg, ms = 500) => { a.tiltT = deg; return sleep(ms); };
        a.turn = f => { a.flip = f == null ? !a.flip : f; place(); return a; };
        a.hide = (ms = 400) => new Promise(res => { sc2.animate([{ opacity: 1 }, { opacity: 0 }], { duration: T(ms), fill: "forwards" }); setTimeout(() => { outer.remove(); const i = actors.indexOf(a); if (i >= 0) actors.splice(i, 1); res(); }, T(ms)); });
        a.say = t => say(a, t); a.fade = o2 => { outer.style.opacity = o2; return a; };
        a.wave = ms => { if (a.st) { a.st.rk = "wave"; setTimeout(() => { if (a.st.rk === "wave") a.st.rk = ""; }, T(ms || 1600)); } return sleep(ms || 1600); };
        a.cheer = ms => { if (a.st) { a.st.rk = "cheer"; setTimeout(() => { if (a.st.rk === "cheer") a.st.rk = ""; }, T(ms || 1400)); } a.jump(30); return sleep(ms || 1400); };
        if (kind === "spark" || kind === "star") bob.classList.add("glow");
        if (kind === "hela") ivs.push(setInterval(() => { if (!outer.isConnected || frozen) return; trail(a.x + (Math.random() - .5) * 90 * a.s, a.y - 20 - Math.random() * art.h * a.s * .9, "#dff3ff", 3 + Math.random() * 4); }, T(260)));
        return a;
      }
      function stepActor(a, dt, now) {
        const st = a.st; let vx = 0, vy = 0;
        if (a.tw) { const tw = a.tw, p = Math.min(1, (now - tw.t0) / tw.dur), e = ease(p, tw.how), nx = lerp(tw.x0, tw.x1, e), ny = lerp(tw.y0, tw.y1, e); vx = (nx - a.x) / dt; vy = (ny - a.y) / dt; a.x = nx; a.y = ny; a.s = lerp(tw.s0, tw.s1, e); if (p >= 1) { const r = tw.res; a.tw = null; r(); } }
        a.sv = lerp(a.sv, vx, Math.min(1, dt * 10)); const spd = Math.hypot(a.sv, vy * .6);
        // Effekte (Sprung, Wackeln, Drehen, Plopp) auf die Huelle
        let dx = 0, dy = 0, rot = 0, sx = 1, sy = 1, hy = 0;
        const f = a.fx; if (f.jump) { const j = f.jump; j.t += dt; const u = Math.min(1, j.t / j.dur), A = .2; if (u < A) { const k = u / A; sy = 1 - .2 * k; sx = 1 + .12 * k; } else { const v = (u - A) / (1 - A); dy = -j.h * 4 * v * (1 - v); hy = -j.h * 4 * (1 - 2 * v) / j.dur; sy = 1 + .12 * Math.sin(Math.PI * v) - (v > .88 ? .2 * (v - .88) / .12 : 0); sx = 1 - .06 * Math.sin(Math.PI * v) + (v > .88 ? .14 * (v - .88) / .12 : 0); } if (u >= 1) { f.jump = null; if (j.res) j.res(); } }
        if (f.shake) { f.shake.t += dt; const u = f.shake.t / f.shake.dur; dx = Math.sin(f.shake.t * 70) * 7 * (1 - u); if (u >= 1) f.shake = null; }
        if (f.spin) { f.spin.t += dt; const u = Math.min(1, f.spin.t / f.spin.dur); rot += 360 * (u * u * (3 - 2 * u)); if (u >= 1) f.spin = null; }
        if (f.pop) { f.pop.t += dt; const u = Math.min(1, f.pop.t / f.pop.dur), k = 1 + .25 * Math.sin(Math.PI * u); sx *= k; sy *= k; if (u >= 1) f.pop = null; }
        a.tiltC += (a.tiltT - a.tiltC) * Math.min(1, dt * 7); rot += a.tiltC;
        if (a.kind === "hela") dy += Math.sin((st ? st.t : 0) * 1.7) * -1.2 - 1;
        if (st) {
          st.t += dt; st.hy = hy; const dir = a.flip ? -1 : 1; st.vx = lerp(st.vx, a.sv * dir, Math.min(1, dt * 12)); const target = cl(spd / 210, 0, 1); st.sp = lerp(st.sp, target, Math.min(1, dt * 9));
          st.lean = cl(Math.abs(a.sv) * .014, 0, 6) * (a.kind === "hela" ? .5 : 1) * (st.sp > .05 ? 1 : 0);
          if (st.sp > .03) st.phase += spd * dt / (30 * a.s); st.lookX = lerp(st.lookX, st.lookT || 0, Math.min(1, dt * 6));
          if (a.kind === "hela") { st.vx *= 1; }
          a.up(a.R, a, st, Math.min(dt, .05));
          if (st.sp > .35 && a.kind !== "hela" && a.kind !== "graupel" && a.tw && a.tw.how !== "fly") { a.dist += spd * dt; if (a.dist > 46 * a.s) { a.dist = 0; puff(a.x, a.y); sfx("step"); } }
        }
        if (a.kind === "spark" && a.tw) { a.fxT += dt; if (a.fxT > .04) { a.fxT = 0; trail(a.x, a.y, "#ffd23f", 7); } }
        else if (a.emoji && a.tw && a.tw.how === "fly") { a.fxT += dt; if (a.fxT > .06) { a.fxT = 0; trail(a.x, a.y - 16, "#fff", 5); } }
        if (a.shadow) a.shadow.style.opacity = a.y < 395 ? 0 : a.y < 430 ? (a.y - 395) / 35 * .25 : "";
        a.bob.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
        a.place();
      }
      function loop(now) { if (dead) return; raf = requestAnimationFrame(loop); const dt = Math.max(.001, Math.min(.05, (now - last) / 1000)); last = now; if (!frozen) simT += dt; for (const a of actors.slice()) { if (frozen && !a.tw) { continue; } stepActor(a, dt, now); } applyCam(now); snowDraw(); }
      raf = requestAnimationFrame(loop);

      // Untertitel mit Schreibmaschine; Kamera fokussiert die sprechende Figur
      let talker = null;
      async function say(a, text) {
        const nm = typeof a === "string" ? a : a.name; who.textContent = nm; who.style.color = VOICE[nm] || "#fff"; sub.classList.remove("narr"); if (nm === "Erzähler") sub.classList.add("narr"); sub.classList.add("on"); txt.textContent = "";
        const isA = a && typeof a === "object" && a.el;
        if (window.__SAYREC) window.__SAYREC.push([nm, text]);
        if (!manualCam) { if (isA && !a.emoji) camTo(Math.max(300, Math.min(660, a.x)), a.y - 130 * a.s, 1.15, 1000); else camTo(W / 2, H / 2, 1.02, 1400); }
        actors.forEach(b => { if (b.st) b.st.lookT = isA && b !== a && !b.emoji ? Math.sign(a.x - b.x) * (b.flip ? -1 : 1) * .9 : 0; });
        if (isA && a.st) { talker = a; a.st.talk = true; } else if (isA) { a.fx.pop = { t: 0, dur: .3 }; }
        const ent = VIDX().v[nm + "|" + text]; let vb = null, vsrc = null;
        if (ent && AC && !muted()) vb = await Promise.race([bufVoice(ent.f), new Promise(r => setTimeout(() => r(null), 4000))]);
        const dur = vb ? vb.duration : 0; if (vb) { vsrc = playBuf(vb, GV, 1); duck(true); }
        const step = vb ? Math.max(14, dur * 1000 * .9 / Math.ceil(text.length / 2)) : 40;
        for (let i = 1; i <= text.length; i++) { txt.textContent = text.slice(0, i); if (i % 2 === 0) await sleep(step); }
        const spent = Math.ceil(text.length / 2) * step;
        await sleep(vb ? Math.max(420, dur * 1000 - spent + 520) : Math.max(1000, text.length * 40));
        if (vb) duck(false);
        if (talker) { talker.st.talk = false; talker = null; }
        sub.classList.remove("on"); actors.forEach(b => { if (b.st) b.st.lookT = 0; }); await sleep(160);
      }
      const narr = t => say("Erzähler", t);
      // Kulisse wechseln: Kreis-Blende, Ebenen mit Tiefe, Vordergrund
      function bgSet(kind, ms = 800, ...args) {
        const mk = BGS.BG[kind] || BGS.BG.dark, nxt = bgs[1 - curBg], cur = bgs[curBg]; nxt.innerHTML = mk(...args); nxt.style.zIndex = 2; cur.style.zIndex = 1;
        layers[1 - curBg] = [...nxt.querySelectorAll(".px")].map(g => ({ g, par: +g.dataset.par || 1 }));
        const ff = BGS.BGF[kind]; fgl.innerHTML = ff ? ff(...args) : ""; if (ff) fgl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: T(Math.max(300, ms)), fill: "forwards" });
        if (ms >= 600) nxt.animate([{ clipPath: "circle(0% at 50% 62%)" }, { clipPath: "circle(78% at 50% 62%)" }], { duration: T(ms), fill: "forwards", easing: "ease-in-out" }); else nxt.animate([{ opacity: 0 }, { opacity: 1 }], { duration: T(ms), fill: "forwards" });
        return sleep(ms).then(() => { cur.innerHTML = ""; layers[curBg] = []; cur.getAnimations().forEach(x => x.cancel()); nxt.getAnimations().forEach(x => x.cancel()); nxt.style.opacity = 1; nxt.style.clipPath = "none"; curBg = 1 - curBg; });
      }
      function flash(color = "#fff") { const f = el("div", "stv-flash"); f.style.background = color; fit.appendChild(f); f.animate([{ opacity: 0 }, { opacity: .75 }, { opacity: 0 }], { duration: T(700) }).finished.then(() => f.remove()).catch(() => f.remove()); }
      function shake(ms = 600) { shk.animate([{ transform: "translate(0,0)" }, { transform: "translate(-9px,5px)" }, { transform: "translate(8px,-6px)" }, { transform: "translate(-6px,-4px)" }, { transform: "translate(5px,5px)" }, { transform: "translate(0,0)" }], { duration: T(ms) }); return sleep(ms); }
      function fade(to, ms = 800) { dark.animate([{ opacity: dark.style.opacity || (to ? 0 : 1) }, { opacity: to }], { duration: T(ms), fill: "forwards" }); dark.style.opacity = to; return sleep(ms); }
      function snow(on) { snowOn = on; }
      function freeze(on) { frozen = on; fit.classList.toggle("frozen", on); }
      function tint(color, a = .25, ms = 1200) { let t = fit.querySelector(".stv-tint"); if (!t) { t = el("div", "stv-tint"); fit.insertBefore(t, fit.querySelector(".stv-vig")); } t.style.background = color; t.style.transition = `opacity ${T(ms)}ms`; t.style.opacity = a; return sleep(ms); }
      function mkHud(n, lost) { hud.innerHTML = Array.from({ length: 24 }, (_, i) => `<i class="${i < n ? "on" : ""}${lost && lost.includes(i + 1) ? " lost" : ""}" data-n="${i + 1}"></i>`).join(""); }
      mkHud(Math.max(0, (opts.num || 1) - 1), opts.lost || []);
      async function collect(n, from) {
        const slot = hud.querySelector(`[data-n="${n}"]`); const sp = actor("spark", { x: from ? from.x : W / 2, y: from ? from.y : H / 2, s: 1.2 }); sfx("spark"); await sleep(500);
        const r = slot.getBoundingClientRect(), fr = fit.getBoundingClientRect(), k = fr.width / W, tx = (r.left + r.width / 2 - fr.left) / k, ty = (r.top + r.height / 2 - fr.top) / k + 30;
        const inv = C.z; await camReset0(); await sp.to({ x: tx, y: ty + 10, s: .25 }, 1300, "fly"); sp.hide(250); slot.classList.remove("lost"); slot.classList.add("on", "new"); sfx("chime"); burst(tx, ty, "#ffd23f", 14, 40);
      }
      function camReset0() { return camTo(W / 2, H / 2, 1, 700); }
      const title = async (num, t, prev, kicker) => {
        ttl.innerHTML = `<small>${kicker || "Kapitel " + num + " von 24"}</small><h2>${[...t].map((ch, i) => `<span style="animation-delay:${i * 45}ms">${ch === " " ? "&nbsp;" : ch}</span>`).join("")}</h2>${prev ? `<p>Zuvor: ${prev}</p>` : ""}`; ttl.classList.add("on"); await sleep(prev ? 3800 : 2800); ttl.classList.remove("on"); await sleep(600);
      };
      const api = { actor, say, narr, say2: narr, wait: sleep, bg: bgSet, cam: (x, y, z, ms) => { manualCam = z > 1.04; return camTo(x, y, z, ms); }, camTo: (x, y, z, ms) => { manualCam = z > 1.04; return camTo(x, y, z, ms); }, camReset: ms => { manualCam = false; return camTo(W / 2, H / 2, 1, ms || 900); }, burst, flash, shake, fade, snow, freeze, sfx, collect, title, floatTxt, tint, look: (cls, on) => fit.classList.toggle(cls, on), hud: mkHud, W, H, par: (...p) => Promise.all(p), root, sleep };
      const finish = ok => { if (dead) return; dead = true; musicStop(.8); clearTimeout(wd); ivs.forEach(clearInterval); removeEventListener("keydown", kb, true); removeEventListener("resize", resize); cancelAnimationFrame(raf); root.classList.add("out"); setTimeout(() => { root.remove(); document.documentElement.classList.remove("stv-open"); live = null; resolve(ok); }, T(700)); };
      const wd = setTimeout(() => finish(false), 300000);
      live = root;
      (async () => {
        try {
          await bgSet(opts.bg || "dark", 10, ...(opts.bgArg || [])); await fade(1, 1); musicStart(opts.music || "warm"); const pre = ((VIDX().c || {})[opts.vkey] || []).map(k => VIDX().v[k] && bufVoice(VIDX().v[k].f)); const preload = Promise.all(pre); await sleep(200);
          if (opts.title) await title(opts.num, opts.title, opts.prev, opts.kicker); await Promise.race([preload, new Promise(r => setTimeout(r, 9000))]);
          await fade(0, 900);
          await opts.run(api);
          await fade(1, 1000); musicStop(1.2); finish(true);
        } catch (e) { try { console.error("Szene", e); } catch (x) {} finish(false); }
      })();
    });
  }
  ST.play = play; ST.ART = ART;
})();
