/* =====================================================================
   AppleOS · physics.js — vollständige Bewegungsphysik
   Einheiten: logische Punkte (pt) und Sekunden.
   Bausteine: Feder (Tempo bleibt bei Zielwechsel), Geschwindigkeitsschätzung,
   weicher Anschlag, freier Scroll-Nachlauf, Scroller, Panel (Zug → Zielwahl → Feder).
   ===================================================================== */
window.AOS = window.AOS || {};
(function (A) {
  A.scale = 1;
  const now = () => performance.now() / 1000;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const sign = (v) => (v < 0 ? -1 : 1);
  const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  A.now = now; A.clamp = clamp; A.lerp = lerp; A.smooth = smooth;

  /* ---------------------------------------------------------------------
     Zentrale Konfiguration (alle Werte live änderbar, Taste P öffnet das Physik-Fenster)
     [S] vorläufiger Startwert · [M] eigene Messung (offen) · [D] dokumentiertes Prinzip
     --------------------------------------------------------------------- */
  const CFG = A.CFG = {
    slop: 8,                         // [S] Bewegungstoleranz in pt
    velWindow: 0.06,                 // [S] Fenster der Geschwindigkeitsschätzung in s
    project: 0.16,                   // [S] Vorschauzeit für die Zielwahl in s
    holdMs: 500,                     // [S] langer Druck
    edge: { top: 36, bottom: 34, back: 22, topSplit: 0.62, midTop: 110, midBottom: 190, closeFrac: 0.2 },  // [S] Randzonen
    panel: { omega: 18, zeta: 1.0, mid: 0.5, maxOver: 0.04 },        // [S] große Panels
    cc: { blurMax: 22, dimMax: 0.5 }, notif: {}, spot: { travel: 260 },
    rubber: { panel: 70, scroll: 150, page: 110, zoom: 0.35 },       // [S] D = größter sichtbarer Überzug
    scroll: { lambda: 2.2, stopV: 8, springOmega: 14, springZeta: 1.0 },  // [S] freier Nachlauf, Rückfeder
    home: { vFast: 1100, vPause: 460, vDock: 800, minUp: 210, projHome: 0.6, quick: 0.3, shrink: 0.5 },  // [S] unterer Rand
    switcher: { cardW: 0.2628, gap: 52, row0: 198, row1: 491 },
    reduced: false,                  // aus prefers-reduced-motion
  };
  /** weicher Anschlag: sichtbarerÜberzug = D·d / (D + |d|) */
  const rub = A.rub = (d, D) => (d === 0 ? 0 : sign(d) * (D * Math.abs(d)) / (D + Math.abs(d)));
  const bound = A.bound = (raw, lo, hi, D) => (raw < lo ? lo - rub(lo - raw, D) : raw > hi ? hi + rub(raw - hi, D) : raw);
  A.rubber = (x, dim, c = 0.55) => (1 - 1 / ((x * c) / dim + 1)) * dim;     // alte Schnittstelle

  /* ---------- Frame-Schleife ---------- */
  const springs = new Set(), hooks = new Set(), dirty = new Set();
  let raf = 0, lastT = 0;
  function kick() { if (!raf) { lastT = now(); raf = requestAnimationFrame(loop); } }
  function loop() {
    const t = now(), dt = Math.min(t - lastT, 0.05); lastT = t;
    for (const s of [...springs]) s.step(dt);
    for (const h of [...hooks]) h(dt);
    const list = [...dirty]; dirty.clear(); for (const d of list) d();          // neu markierte Änderungen bleiben für den nächsten Frame erhalten
    raf = springs.size || hooks.size || dirty.size ? requestAnimationFrame(loop) : 0;
  }
  A.onFrame = (fn) => { hooks.add(fn); kick(); return () => hooks.delete(fn); };
  A.markDirty = (fn) => { dirty.add(fn); kick(); };

  /* ---------- Feder: a = -ω²(x - Ziel) - 2ζω·v ----------
     Position und Geschwindigkeit bleiben bei jedem Zielwechsel erhalten.
     Abschluss-Callbacks hängen an einem Token: überholte Ziele feuern nie. */
  let TOKEN = 0;
  class Spring {
    constructor(x = 0, upd = null, eps = 0.01) { this.x = x; this.v = 0; this.t = x; this.om = 18; this.ze = 1; this.on = false; this.upd = upd; this.eps = eps; this.tok = 0; this.cb = null; }
    to(target, o = {}) {
      if (CFG.reduced && o.rm !== false) o = { ...o, om: Math.max(o.om || this.om, 30), ze: 1 };
      this.t = target; if (o.om) this.om = o.om; if (o.ze != null) this.ze = o.ze; if (o.v != null) this.v = o.v;
      this.tok = ++TOKEN; this.cb = o.cb ? { tok: this.tok, fn: o.cb } : null; this.on = true; springs.add(this); kick(); this.touch(); return this;
    }
    set(x) { this.x = x; this.t = x; this.v = 0; this.on = false; springs.delete(this); this.tok = ++TOKEN; this.cb = null; this.touch(); return this; }
    /** hält an der sichtbaren Position an (Übernahme per Finger) */
    grab() { const v = this.v; this.on = false; springs.delete(this); this.tok = ++TOKEN; this.cb = null; this.v = 0; this.t = this.x; return v; }
    /** setzt die Position direkt (Finger führt), ohne Animation */
    drive(x) { this.x = x; this.t = x; this.v = 0; this.on = false; springs.delete(this); this.tok = ++TOKEN; this.cb = null; this.touch(); }
    touch() { if (this.upd) A.markDirty(this.upd); }
    step(dt) {
      const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n, k = this.om * this.om, c = 2 * this.ze * this.om;
      for (let i = 0; i < n; i++) { this.v += (-k * (this.x - this.t) - c * this.v) * h; this.x += this.v * h; }
      if (Math.abs(this.x - this.t) < this.eps && Math.abs(this.v) < this.eps * 20) {
        this.x = this.t; this.v = 0; this.on = false; springs.delete(this);
        const cb = this.cb; this.cb = null; if (cb && cb.tok === this.tok) cb.fn();
      }
      this.touch();
    }
  }
  A.Spring = Spring;

  /* ---------- Geschwindigkeit aus zeitgestempelten Samples (letzte velWindow Sekunden) ---------- */
  class Tracker {
    constructor() { this.s = []; }
    add(t, x, y = 0) { this.s.push([t, x, y]); while (this.s.length > 2 && t - this.s[0][0] > 0.25) this.s.shift(); }
    vel(tNow = now()) {
      const s = this.s; if (s.length < 2) return { x: 0, y: 0 };
      const b = s[s.length - 1]; if (tNow - b[0] > CFG.velWindow * 1.2) return { x: 0, y: 0 };    // Stillstand vor dem Loslassen
      let i = s.length - 1; while (i > 0 && b[0] - s[i - 1][0] <= CFG.velWindow) i--;
      const a = s[Math.min(i, s.length - 2)], dt = Math.max(b[0] - a[0], 1 / 120);
      return { x: (b[1] - a[1]) / dt, y: (b[2] - a[2]) / dt };
    }
    reset() { this.s.length = 0; }
  }
  A.Tracker = Tracker;

  /* ---------- Panel: vertikaler Fortschritt p ∈ [0,1] ----------
     Tracking:  p = p0 + Fingerweg / travel (Gummiband an den Enden)
     Loslassen: Ziel = (p + Tempo·Vorschauzeit > Schwelle) ? offen : zu
     Danach:    gedämpfte Feder aus sichtbarer Position und sichtbarem Tempo */
  class Panel {
    constructor(name, travelFn, apply) {
      this.name = name; this.travelFn = travelFn; this.applyFn = apply; this.dragging = false; this.vt = new Tracker();
      this.p = new Spring(0, () => this.render(), 0.0006); this.render();
    }
    get travel() { return this.travelFn(); }
    render() { this.applyFn(clamp(this.p.x, -0.05, 1 + CFG.panel.maxOver), this); }
    busy() { return this.p.on || this.dragging || (this.p.x > 0.002 && this.p.x < 0.998); }
    isOpen() { return !this.busy() && this.p.x >= 0.998; }
    begin() { this.p.grab(); this.p0 = this.p.x; this.vt.reset(); this.vt.add(now(), this.p.x); this.dragging = true; if (this.onBegin) this.onBegin(); }
    drag(dy, t = now()) {
      const raw = this.p0 + dy / this.travel; let v = raw;
      if (raw < 0) v = -rub(-raw * this.travel, CFG.rubber.panel) / this.travel;
      else if (raw > 1) { const extra = (raw - 1) * this.travel; if (this.over) { this.over(extra); v = 1; } else v = 1 + rub(extra, CFG.rubber.panel) / this.travel; }
      else if (this.over) this.over(0);
      this.p.drive(v); this.vt.add(t, v);
    }
    release() {
      this.dragging = false; const pv = this.vt.vel().x, proj = this.p.x + pv * CFG.project, tgt = proj > CFG.panel.mid ? 1 : 0;
      if (this.onRelease) this.onRelease(tgt);
      this.p.to(tgt, { om: CFG.panel.omega, ze: CFG.panel.zeta, v: pv, cb: () => { if (this.onSettled) this.onSettled(tgt); } });
    }
    openTo() { this.p.to(1, { om: CFG.panel.omega, ze: CFG.panel.zeta, cb: () => this.onSettled && this.onSettled(1) }); }
    closeTo() { this.p.to(0, { om: CFG.panel.omega, ze: CFG.panel.zeta, cb: () => this.onSettled && this.onSettled(0) }); }
  }
  A.Panel = Panel;

  /* ---------- Alte Spring-Schnittstelle (Schalter, Dock, einfache Animationen) ---------- */
  A.spring = function (o) {
    const s = new Spring(o.from, null, o.eps || 0.01); s.upd = null; const dead = { v: false };
    const set = () => { if (!dead.v) o.onUpdate(s.x, s.v); };
    s.upd = set; o.onUpdate(s.x, s.v);
    s.to(o.to, { om: (2 * Math.PI) / (o.response || 0.5), ze: o.damping == null ? 0.8 : o.damping, v: o.velocity || 0, rm: false, cb: () => { dead.v = true; o.onEnd && o.onEnd(); } });
    return { stop() { dead.v = true; s.grab(); } };
  };

  /* ---------- Scroller: Drag mit Gummiband, freier Nachlauf, Rückfeder, optionales Einrasten ----------
     alte Schnittstelle bleibt: set, scrollTo, springTo, stop, beginDrag, dragTo(fingerDelta), endDrag, fling, attach */
  A.Scroller = class {
    constructor(vp, o) {
      this.vp = vp; this.o = o; this.axis = o.axis || 'y'; this.pos = o.pos || 0; this.drag = false; this.tr = new Tracker(); this.stopFling = null; this.suppress = false; this.start = 0;
      this.D = o.rubber || CFG.rubber.scroll;
      this.spr = new Spring(this.pos, () => { this.pos = this.spr.x; this.paint(); }, 0.05);
      if (!o.manual) this.attach();
    }
    get dim() { return this.axis === 'y' ? this.vp.clientHeight : this.vp.clientWidth; }
    get max() { if (this.o.max) return this.o.max(); const c = this.o.content; return Math.max(0, this.axis === 'y' ? c.offsetHeight - this.vp.clientHeight : c.offsetWidth - this.vp.clientWidth); }
    paint() {
      const p = this.pos;
      if (this.o.render) this.o.render(p);
      else if (this.o.content) this.o.content.style.transform = this.axis === 'y' ? `translate3d(0,${-p}px,0)` : `translate3d(${-p}px,0,0)`;
      this.o.onScroll && this.o.onScroll(p);
    }
    set(p) { this.halt(); this.pos = p; this.spr.set(p); this.paint(); }
    halt() { if (this.stopFling) { this.stopFling(); this.stopFling = null; } if (this.spr.on) this.spr.grab(); this.drag = false; }
    stop() { this.halt(); }
    beginDrag() { this.halt(); this.start = this.pos; this.drag = true; this.tr.reset(); this.tr.add(now(), this.pos); }
    /** d: Fingerdelta seit beginDrag() in Richtung der Achse (Finger nach unten/rechts positiv) */
    dragTo(d, t = now()) { if (!this.drag) return; const raw = this.start - d; this.pos = bound(raw, 0, this.max, this.D); this.spr.x = this.pos; this.spr.t = this.pos; this.tr.add(t, this.pos); this.paint(); }
    endDrag(t = now()) { this.drag = false; this.fling(this.tr.vel(t).x); }
    fling(v) {
      const m = this.max;
      if (this.o.snap) { const tgt = this.o.snap(this.pos, v, this.start); this.spr.x = this.pos; this.spr.to(tgt, { om: 15, ze: 1, v, cb: () => this.o.onEnd && this.o.onEnd() }); return; }
      if (this.pos < 0 || this.pos > m) { this.spr.x = this.pos; this.spr.to(clamp(this.pos, 0, m), { om: CFG.scroll.springOmega, ze: CFG.scroll.springZeta, v }); return; }
      if (Math.abs(v) < CFG.scroll.stopV) { this.o.onEnd && this.o.onEnd(); return; }
      let vv = v;
      this.stopFling = A.onFrame((dt) => {
        this.pos += vv * dt; vv *= Math.exp(-CFG.scroll.lambda * dt); const mm = this.max;
        if (this.pos < 0 || this.pos > mm) {                              // am Anschlag: Übergabe an die Rückfeder mit sichtbarem Tempo
          this.stopFling(); this.stopFling = null; this.spr.x = this.pos;
          this.spr.to(clamp(this.pos, 0, mm), { om: CFG.scroll.springOmega, ze: CFG.scroll.springZeta, v: clamp(vv, -1500, 1500) }); this.paint(); return;
        }
        this.paint(); if (Math.abs(vv) < CFG.scroll.stopV) { this.stopFling(); this.stopFling = null; this.o.onEnd && this.o.onEnd(); }
      });
    }
    springTo(to, vel = 0, response = 0.45, damping = 1) { this.halt(); this.spr.x = this.pos; this.spr.to(to, { om: (2 * Math.PI) / response, ze: damping, v: vel }); }
    scrollTo(to, animated) { if (animated) this.springTo(to, 0, 0.5, 1); else this.set(to); }
    attach() {
      const vp = this.vp, ax = this.axis; let g = null; vp.style.touchAction = 'none'; vp.dataset.claim = 'all';
      vp.addEventListener('click', (e) => { if (this.suppress) { e.stopPropagation(); e.preventDefault(); this.suppress = false; } }, true);
      vp.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || g || (this.o.ignore && e.target.closest(this.o.ignore))) return;
        this.suppress = false; g = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false }; if (this.spr.on || this.stopFling) this.halt();
      });
      vp.addEventListener('pointermove', (e) => {
        if (!g || e.pointerId !== g.id) return; const k = A.scale, dx = (e.clientX - g.x) / k, dy = (e.clientY - g.y) / k, d = ax === 'y' ? dy : dx, cr = ax === 'y' ? dx : dy;
        if (!g.on) {
          if (Math.abs(d) < CFG.slop && Math.abs(cr) < CFG.slop) return;
          if (Math.abs(cr) > Math.abs(d)) { g = null; return; }
          g.on = true; this.suppress = true; try { vp.setPointerCapture(e.pointerId); } catch (_) {} this.beginDrag(); g.o = d;
        }
        this.dragTo(d - g.o, e.timeStamp / 1000);
      });
      const up = (e) => { if (!g || e.pointerId !== g.id) return; const on = g.on; g = null; if (on) this.endDrag(e.timeStamp / 1000); };
      vp.addEventListener('pointerup', up); vp.addEventListener('pointercancel', up);
      vp.addEventListener('wheel', (e) => {
        const d = ax === 'y' ? e.deltaY : (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : 0); if (!d) return; e.preventDefault();
        if (this.o.snap) { const t = performance.now(); if (t - (this._wt || 0) < 450 || Math.abs(d) < 12) return; this._wt = t; const pg = this.o.pageSize || this.dim; this.halt(); this.spr.x = this.pos; this.spr.to(clamp((Math.round(this.pos / pg) + sign(d)) * pg, 0, this.max), { om: 15, ze: 1 }); return; }
        const base = this.wheelTarget == null ? this.pos : this.wheelTarget; this.wheelTarget = clamp(base + d * (e.deltaMode === 1 ? 32 : 1), 0, this.max); this.halt(); this.spr.x = this.pos;
        this.spr.to(this.wheelTarget, { om: 22, ze: 1, v: this.spr.v, cb: () => { this.wheelTarget = null; } });
      }, { passive: false });
    }
  };
})(window.AOS);
