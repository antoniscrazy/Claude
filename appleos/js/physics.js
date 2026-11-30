/* =====================================================================
   AppleOS · physics.js
   Apple-artige Physik:
   - Feder (UISpringTimingParameters): response + dampingFraction
   - Rubber-Band (UIScrollView): (1 - 1/(x*0.55/d + 1)) * d
   - Momentum (UIScrollView.DecelerationRate.normal = 0.998 pro ms)
   - Paging mit Projektion
   ===================================================================== */
window.AOS = window.AOS || {};
(function (A) {
  A.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  A.lerp = (a, b, t) => a + (b - a) * t;
  A.scale = 1;

  /** UIScrollView-Rubber-Band. x = Überdehnung, dim = Viewport-Größe */
  A.rubber = (x, dim, c = 0.55) => (1 - 1 / ((x * c) / dim + 1)) * dim;

  /**
   * Gedämpfte Feder, Masse 1.
   * response  = Periodendauer der ungedämpften Schwingung (s)
   * damping   = dampingFraction (1 = kritisch, <1 = Überschwingen)
   * velocity  = Einheiten pro Sekunde
   */
  A.spring = function (o) {
    let x = o.from, v = o.velocity || 0;
    const to = o.to, resp = o.response || 0.5, damp = o.damping == null ? 0.8 : o.damping;
    const w = (2 * Math.PI) / resp, k = w * w, c = 2 * damp * w;
    const eps = o.eps || 0.01, veps = o.veps || eps * 20;
    let last = performance.now(), raf = 0, dead = false;
    function step(now) {
      if (dead) return;
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
      for (let i = 0; i < n; i++) { v += (-k * (x - to) - c * v) * h; x += v * h; }
      if (Math.abs(x - to) < eps && Math.abs(v) < veps) {
        o.onUpdate(to, 0); dead = true; o.onEnd && o.onEnd(); return;
      }
      o.onUpdate(x, v);
      raf = requestAnimationFrame(step);
    }
    o.onUpdate(x, v);
    raf = requestAnimationFrame(step);
    return { stop() { dead = true; cancelAnimationFrame(raf); } };
  };

  /**
   * Scroller – Finger-Drag mit Rubber-Band, Momentum, Bounce, optionalem Snap (Paging).
   * o.content  : Element, das verschoben wird (sonst o.render(pos) benutzen)
   * o.axis     : 'y' | 'x'
   * o.max      : () => Maximalposition
   * o.snap     : (pos, v, startPos) => Zielposition (Paging)
   * o.onScroll : (pos) => void
   * o.manual   : keine eigenen Pointer-Handler (Switcher steuert selbst)
   */
  A.Scroller = class {
    constructor(vp, o) {
      this.vp = vp; this.o = o; this.axis = o.axis || 'y'; this.pos = 0;
      this.anim = null; this.raf = 0; this.suppress = false; this.wheelTarget = null;
      if (!o.manual) this.attach();
    }
    get dim() { return this.axis === 'y' ? this.vp.clientHeight : this.vp.clientWidth; }
    get max() {
      if (this.o.max) return this.o.max();
      const c = this.o.content;
      return Math.max(0, this.axis === 'y' ? c.offsetHeight - this.vp.clientHeight : c.offsetWidth - this.vp.clientWidth);
    }
    set(p) {
      this.pos = p;
      if (this.o.render) this.o.render(p);
      else if (this.o.content) {
        this.o.content.style.transform = this.axis === 'y' ? `translate3d(0,${-p}px,0)` : `translate3d(${-p}px,0,0)`;
      }
      this.o.onScroll && this.o.onScroll(p);
    }
    stop() {
      if (this.anim) this.anim.stop(); this.anim = null;
      cancelAnimationFrame(this.raf); this.wheelTarget = null;
    }
    beginDrag() { this.stop(); this.startPos = this.pos; this.samples = []; }
    dragTo(d, t) {
      const raw = this.startPos - d, m = this.max, dim = this.dim || 600;
      let p = raw;
      if (raw < 0) p = -A.rubber(-raw, dim);
      else if (raw > m) p = m + A.rubber(raw - m, dim);
      this.set(p);
      const now = t == null ? performance.now() : t;
      this.samples.push({ t: now, p });
      while (this.samples.length > 2 && now - this.samples[0].t > 100) this.samples.shift();
    }
    endDrag() {
      const s = this.samples; let v = 0;
      if (s && s.length > 1) {
        const a = s[0], b = s[s.length - 1];
        if (performance.now() - b.t < 90) v = (b.p - a.p) / Math.max(1, b.t - a.t);
      }
      this.fling(v);
    }
    /** v in px/ms */
    fling(v) {
      const m = this.max;
      if (this.o.snap) { this.springTo(this.o.snap(this.pos, v, this.startPos), v * 1000, 0.5, 0.86); return; }
      if (this.pos < 0 || this.pos > m) { this.springTo(A.clamp(this.pos, 0, m), v * 1000, 0.42, 1); return; }
      const K = 0.998, lnK = Math.log(K);
      let last = performance.now();
      const tick = (now) => {
        const dt = Math.min(now - last, 34); last = now;
        const f = Math.pow(K, dt);
        let p = this.pos + (v * (1 - f)) / -lnK; v *= f;
        const mm = this.max;
        if (p < 0 || p > mm) { this.set(p); this.springTo(A.clamp(p, 0, mm), v * 1000, 0.42, 1); return; }
        this.set(p);
        if (Math.abs(v) < 0.02) return;
        this.raf = requestAnimationFrame(tick);
      };
      if (Math.abs(v) > 0.02) this.raf = requestAnimationFrame(tick);
    }
    springTo(to, vel, response = 0.45, damping = 0.9) {
      this.stop();
      this.anim = A.spring({ from: this.pos, to, velocity: vel || 0, response, damping, eps: 0.05, onUpdate: (x) => this.set(x), onEnd: () => (this.anim = null) });
    }
    scrollTo(to, animated) {
      this.stop();
      if (animated) this.springTo(to, 0, 0.5, 1); else this.set(to);
    }
    attach() {
      const vp = this.vp, ax = this.axis; let track = null;
      vp.style.touchAction = 'none';
      vp.addEventListener('click', (e) => { if (this.suppress) { e.stopPropagation(); e.preventDefault(); this.suppress = false; } }, true);
      vp.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || (this.o.ignore && e.target.closest(this.o.ignore))) return;
        this.suppress = false;
        track = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false };
        if (this.anim || this.raf) { this.stop(); }
      });
      vp.addEventListener('pointermove', (e) => {
        if (!track || e.pointerId !== track.id) return;
        const k = A.scale, dx = (e.clientX - track.x) / k, dy = (e.clientY - track.y) / k;
        const d = ax === 'y' ? dy : dx, cross = ax === 'y' ? dx : dy;
        if (!track.on) {
          if (Math.abs(d) < 6 && Math.abs(cross) < 6) return;
          if (Math.abs(cross) > Math.abs(d)) { track = null; return; }
          track.on = true; this.suppress = true; vp.setPointerCapture(e.pointerId); this.beginDrag();
          track.x = e.clientX; track.y = e.clientY; return;
        }
        this.dragTo(ax === 'y' ? (e.clientY - track.y) / k : (e.clientX - track.x) / k, e.timeStamp);
      });
      const up = (e) => {
        if (!track || e.pointerId !== track.id) return;
        const was = track.on; track = null;
        if (was) this.endDrag();
      };
      vp.addEventListener('pointerup', up); vp.addEventListener('pointercancel', up);
      vp.addEventListener('wheel', (e) => {
        const d = ax === 'y' ? e.deltaY : (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : 0);
        if (!d) return; e.preventDefault();
        if (this.o.snap) {
          const now = performance.now(); if (now - (this._wt || 0) < 450) return; this._wt = now;
          if (Math.abs(d) < 12) return;
          const pg = this.o.pageSize; const cur = Math.round(this.pos / pg);
          this.springTo(A.clamp((cur + Math.sign(d)) * pg, 0, this.max), 0, 0.5, 0.86); return;
        }
        const base = this.wheelTarget == null ? this.pos : this.wheelTarget;
        this.wheelTarget = A.clamp(base + d * (e.deltaMode === 1 ? 32 : 1), 0, this.max);
        if (this.anim) this.anim.stop();
        this.anim = A.spring({ from: this.pos, to: this.wheelTarget, velocity: 0, response: 0.28, damping: 1, eps: 0.05, onUpdate: (x) => this.set(x), onEnd: () => { this.anim = null; this.wheelTarget = null; } });
      }, { passive: false });
    }
  };
})(window.AOS);
