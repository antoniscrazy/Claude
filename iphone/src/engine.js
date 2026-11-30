/* =====================================================================
   engine.js — Bewegungsphysik für den iPhone-Gestenprototyp
   Einheiten: logische Punkte (pt) und Sekunden. Kein Framework.
   ===================================================================== */
'use strict';
const W = 393, H = 852;                       // simuliertes Display (iPhone, Hochformat)
const R_SCR = 47;                             // Displayradius

/* ---------------------------------------------------------------------
   Zentrale Konfiguration. Kennzeichnung:
   [S] vorläufiger Startwert aus dem Auftrag · [M] eigene Messung (noch leer)
   [D] von Apple dokumentiert (nur das Prinzip, nicht die Zahl)
   --------------------------------------------------------------------- */
const CFG = {
  slop: 8,                                    // [S] Bewegungstoleranz in pt
  velWindow: 0.06,                            // [S] Fenster der Geschwindigkeitsschätzung in s
  project: 0.16,                              // [S] Vorschauzeit für die Zielwahl in s
  holdMs: 500,                                // [S] langer Druck
  edge: { top: 48, bottom: 34, back: 22, topSplit: 0.58, midTop: 120, midBottom: 190, closeFrac: 0.2 }, // [S] Randzonen
  panel: { omega: 18, zeta: 1.0, mid: 0.5, maxOver: 0.04 },                              // [S] große Panels
  cc: { travel: 470, blurMax: 26, dimMax: 0.5 },
  notif: { travel: 660 },
  spot: { travel: 230 },
  rubber: { panel: 60, scroll: 130, page: 90, zoom: 0.35, sheet: 50 },                   // [S] D = max. Überzug
  scroll: { lambda: 2.2, stopV: 8, maxOver: 70, springOmega: 14, springZeta: 1.0 },      // [S] freier Nachlauf
  home: { vFast: 1100, vPause: 460, minUp: 92, projHome: 0.6, quick: 0.34, shrink: 0.5 },// [S] unterer Rand
  switcher: { cardW: 0.58, gap: 26, closeV: 600, closeDist: 130 },
  sheet: { half: 0.52, full: 0.08, omega: 16, zeta: 1.0 },
  quick: { omega: 17, zeta: 1.0 },
  reduced: false,                             // wird aus prefers-reduced-motion gesetzt
};

/* ---------- kleine Helfer ---------- */
const now = () => performance.now() / 1000;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const sign = (v) => (v < 0 ? -1 : 1);
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
/** weicher Anschlag: sichtbarerÜberzug = D·d / (D + |d|) */
const rub = (d, D) => (d === 0 ? 0 : sign(d) * (D * Math.abs(d)) / (D + Math.abs(d)));
/** Position mit Anschlägen [lo,hi] und Gummiband */
const bound = (raw, lo, hi, D) => (raw < lo ? lo - rub(lo - raw, D) : raw > hi ? hi + rub(raw - hi, D) : raw);

/* ---------- Frame-Schleife ---------- */
const springs = new Set(), hooks = new Set(), dirty = new Set();
let raf = 0, lastT = 0;
function kick() { if (!raf) { lastT = now(); raf = requestAnimationFrame(loop); } }
function loop() {
  const t = now(); const dt = Math.min(t - lastT, 0.05); lastT = t;
  for (const s of [...springs]) s.step(dt);
  for (const h of [...hooks]) h(dt);
  for (const d of [...dirty]) d(); dirty.clear();
  raf = springs.size || hooks.size ? requestAnimationFrame(loop) : 0;
}
const onFrame = (fn) => { hooks.add(fn); kick(); return () => hooks.delete(fn); };
const markDirty = (fn) => { dirty.add(fn); kick(); };

/* ---------- Feder ----------------------------------------------------
   a = -ω²(x - Ziel) - 2ζω·v   · Position und Geschwindigkeit bleiben bei jedem
   Zielwechsel erhalten. Abschluss-Callbacks sind an ein Token gebunden: ein
   inzwischen überholtes Ziel feuert seinen alten Callback nie. */
let TOKEN = 0;
class Spring {
  constructor(x = 0, upd = null, eps = 0.01) { this.x = x; this.v = 0; this.t = x; this.om = 18; this.ze = 1; this.on = false; this.upd = upd; this.eps = eps; this.tok = 0; this.cb = null; }
  to(target, o = {}) {
    if (CFG.reduced && o.rm !== false) { o = { ...o, om: Math.max(o.om || this.om, 30) }; }
    this.t = target; if (o.om) this.om = o.om; if (o.ze != null) this.ze = o.ze; if (o.v != null) this.v = o.v;
    this.tok = ++TOKEN; this.cb = o.cb ? { tok: this.tok, fn: o.cb } : null;
    this.on = true; springs.add(this); kick(); this.touch(); return this;
  }
  set(x) { this.x = x; this.t = x; this.v = 0; this.on = false; springs.delete(this); this.tok = ++TOKEN; this.cb = null; this.touch(); return this; }
  grab() { this.on = false; springs.delete(this); this.tok = ++TOKEN; this.cb = null; const v = this.v; this.v = 0; this.t = this.x; return v; }
  touch() { if (this.upd) markDirty(this.upd); }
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

/* ---------- Geschwindigkeitsschätzung aus Samples ---------- */
class Tracker {
  constructor() { this.s = []; }
  add(t, x, y = 0) { this.s.push([t, x, y]); while (this.s.length > 2 && t - this.s[0][0] > 0.25) this.s.shift(); }
  /** pt/s; nach Stillstand vor dem Loslassen ≈ 0 */
  vel(tNow = now()) {
    const s = this.s; if (s.length < 2) return { x: 0, y: 0 };
    const b = s[s.length - 1]; if (tNow - b[0] > CFG.velWindow * 1.2) return { x: 0, y: 0 };
    let i = s.length - 1; while (i > 0 && b[0] - s[i - 1][0] <= CFG.velWindow) i--;
    const a = s[Math.min(i, s.length - 2)], dt = Math.max(b[0] - a[0], 1 / 120);
    return { x: (b[1] - a[1]) / dt, y: (b[2] - a[2]) / dt };
  }
  reset() { this.s.length = 0; }
}

/* ---------- Scroller: Drag mit Gummiband, freier Nachlauf, Rückfeder, optionales Einrasten ---------- */
class Scroller {
  constructor(o) {
    this.axis = o.axis || 'y'; this.max = o.max || (() => 0); this.render = o.render || (() => {}); this.snap = o.snap || null;
    this.D = o.rubber || CFG.rubber.scroll; this.pos = o.pos || 0; this.tr = new Tracker();
    this.spr = new Spring(this.pos, () => { this.pos = this.spr.x; this.render(this.pos, this); }, 0.05); this.stopFling = null; this.drag = false; this.onEnd = o.onEnd || null;
  }
  set(p) { this.halt(); this.pos = p; this.spr.set(p); this.render(p, this); }
  halt() { if (this.stopFling) { this.stopFling(); this.stopFling = null; } if (this.spr.on) this.spr.grab(); this.drag = false; }
  begin() { this.halt(); this.start = this.pos; this.drag = true; this.tr.reset(); this.tr.add(now(), this.pos); }
  /** d: Fingerweg seit begin() in Richtung wachsender pos (also: -Fingerdelta) */
  to(d, t = now()) { if (!this.drag) return; const raw = this.start + d; this.pos = bound(raw, 0, this.max(), this.D); this.spr.x = this.pos; this.spr.t = this.pos; this.tr.add(t, this.pos); this.render(this.pos, this); }
  /** hängt eine bereits laufende Verschiebung an (für Übergaben): Fingerdelta seit begin() */
  end(t = now()) {
    this.drag = false; const v = this.tr.vel(t).x; this.fling(v);
  }
  fling(v) {
    const m = this.max();
    if (this.snap) { const tgt = this.snap(this.pos, v, this.start); this.spr.x = this.pos; this.spr.to(tgt, { om: 15, ze: 1, v, cb: () => this.onEnd && this.onEnd() }); return; }
    if (this.pos < 0 || this.pos > m) { this.spr.x = this.pos; this.spr.to(clamp(this.pos, 0, m), { om: CFG.scroll.springOmega, ze: CFG.scroll.springZeta, v }); return; }
    if (Math.abs(v) < CFG.scroll.stopV) { this.onEnd && this.onEnd(); return; }
    const lam = CFG.scroll.lambda; let vv = v;
    this.stopFling = onFrame((dt) => {
      this.pos += vv * dt; vv *= Math.exp(-lam * dt); const mm = this.max();
      if (this.pos < 0 || this.pos > mm) {                       // am Anschlag: Übergabe an die Rückstellfeder mit sichtbarem Tempo
        this.stopFling(); this.stopFling = null; this.spr.x = this.pos;
        this.spr.to(clamp(this.pos, 0, mm), { om: CFG.scroll.springOmega, ze: CFG.scroll.springZeta, v: clamp(vv, -1500, 1500) }); this.render(this.pos, this); return;
      }
      this.render(this.pos, this);
      if (Math.abs(vv) < CFG.scroll.stopV) { this.stopFling(); this.stopFling = null; this.onEnd && this.onEnd(); }
    });
  }
  moveTo(p, v = 0) { this.halt(); this.spr.x = this.pos; this.spr.to(p, { om: 15, ze: 1, v }); }
}
