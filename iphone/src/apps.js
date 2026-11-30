/* =====================================================================
   apps.js — Demo-Apps: Notizen (Liste), Fotos (Pinch/Pan/Blättern), Optionen (Stapel + Sheet), Uhr (Island)
   ===================================================================== */
'use strict';
const SCR_TOP = 112;

/* ---------- allgemeine Hilfe: vertikale Liste mit Nachlauf und Gummiband ---------- */
function vList(host, ct, extra = 0) {
  host.dataset.claim = 'all'; host.style.touchAction = 'none';
  const sc = new Scroller({ axis: 'y', rubber: CFG.rubber.scroll, max: () => Math.max(0, ct.offsetHeight + extra - host.clientHeight), render: (p) => { ct.style.transform = `translate3d(0,${-p}px,0)`; } });
  let g = null;
  host.addEventListener('pointerdown', (e) => { if (g) return; g = { id: e.pointerId, y0: e.clientY, on: false }; sc.halt(); host.setPointerCapture(e.pointerId); });
  host.addEventListener('pointermove', (e) => { if (!g || e.pointerId !== g.id) return; const dy = (e.clientY - g.y0) / SC; if (!g.on) { if (Math.abs(dy) < CFG.slop) return; g.on = true; suppressClick = true; sc.begin(); g.oy = dy; } sc.to(-(dy - g.oy), e.timeStamp / 1000); });
  const end = (e) => { if (!g || e.pointerId !== g.id) return; const on = g.on; g = null; if (on) sc.end(e.timeStamp / 1000); setTimeout(() => (suppressClick = false), 30); };
  host.addEventListener('pointerup', end); host.addEventListener('pointercancel', end);
  return sc;
}
const hdr = (t) => `<header><h1>${t}</h1></header>`;

/* ---------- Standard für App ohne eigene Oberfläche ---------- */
APPS.__gen = {
  build(root, w) { root.innerHTML = `<div class="app"><div style="position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:14px;text-align:center"><div style="width:96px;height:96px;border-radius:22px;overflow:hidden">${iconSVG(w.id)}</div><div style="font-size:22px;font-weight:700">${w.name}</div><div style="color:var(--ink2);font-size:14px;max-width:240px">Platzhalter. Hier zählen nur Öffnen, Schließen und Umschalten.</div></div></div>`; },
};

/* ---------- Notizen: lange scrollbare Liste ---------- */
APPS.notes = {
  build(root) {
    root.innerHTML = `<div class="app">${hdr('Notizen')}<div class="vp" id="nVp"><div class="ct" id="nCt" style="padding-top:112px;padding-bottom:50px"></div></div></div>`;
    const ct = $('#nCt', root); const cols = ['#ffb347', '#4fd1c5', '#8b7cf6', '#ff7eb6', '#7be08a'];
    for (let i = 0; i < 40; i++) { const r = el('div', 'row', `<div class="dot" style="background:${cols[i % 5]}"></div><div>Notiz ${i + 1}<small>Gestenlabor · ${10 + (i % 50)} Minuten her</small></div><span class="chev">›</span>`); ct.appendChild(r); }
    vList($('#nVp', root), ct, 0);
  },
};

/* ---------- Fotos: Raster → Betrachter mit Pinch-Zoom, Pan und Blättern ---------- */
const photoSVG = (i) => { const h = (i * 47) % 360; return `<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" width="100%" height="100%"><defs><linearGradient id="p${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h} 70% 55%)"/><stop offset="1" stop-color="hsl(${(h + 70) % 360} 65% 32%)"/></linearGradient></defs><rect width="400" height="400" fill="url(#p${i})"/><g stroke="rgba(255,255,255,.35)" stroke-width="1">${Array.from({ length: 20 }, (_, k) => `<path d="M${k * 20} 0V400M0 ${k * 20}H400"/>`).join('')}</g><circle cx="${120 + (i * 37) % 160}" cy="${130 + (i * 53) % 120}" r="60" fill="rgba(255,255,255,.75)"/><path d="M0 330Q100 250 200 320T400 290V400H0z" fill="rgba(0,0,0,.35)"/><text x="200" y="215" text-anchor="middle" fill="#fff" font-size="28" font-weight="700" font-family="sans-serif">Foto ${i + 1}</text></svg>`; };
APPS.photos = {
  build(root, w) {
    root.innerHTML = `<div class="app">${hdr('Fotos')}<div class="vp" id="pVp"><div class="ct" id="pCt" style="padding-top:104px;display:grid;grid-template-columns:repeat(3,1fr);gap:2px;padding-bottom:40px"></div></div><div id="pView" style="position:absolute;inset:0;background:#000;display:none"></div></div>`;
    const ct = $('#pCt', root), N = 24; for (let i = 0; i < N; i++) { const t = el('div', '', photoSVG(i)); t.style.cssText = 'aspect-ratio:1;overflow:hidden;cursor:pointer'; t.dataset.i = i; t.addEventListener('click', () => { if (!suppressClick) openViewer(i, t); }); ct.appendChild(t); }
    vList($('#pVp', root), ct, 0);
    const view = $('#pView', root); let open = false;
    function openViewer(i0, srcTile) {
      view.style.display = 'block'; view.innerHTML = '<div id="vT" style="position:absolute;left:0;top:0;height:100%"></div><button class="pill" style="position:absolute;left:16px;top:60px;z-index:3" id="vX">‹ Raster</button>'; view.dataset.claim = 'all';
      const trk = $('#vT', view); trk.style.width = N * W + 'px'; const imgs = [];
      for (let i = 0; i < N; i++) { const f = el('div', '', ''); f.style.cssText = `position:absolute;left:${i * W}px;top:0;width:${W}px;height:${H}px;overflow:hidden`; const im = el('div', '', photoSVG(i)); im.style.cssText = `position:absolute;left:0;top:${(H - W) / 2}px;width:${W}px;height:${W}px;transform-origin:0 0;will-change:transform`; f.appendChild(im); trk.appendChild(f); imgs.push(im); }
      let cur = i0; const pager = new Scroller({ axis: 'x', rubber: CFG.rubber.page, max: () => (N - 1) * W, pos: i0 * W, render: (p) => { trk.style.transform = `translate3d(${-p}px,0,0)`; }, snap: (pos, v, start) => { const s0 = Math.round(start / W); return clamp(Math.round((pos + v * CFG.project) / W), Math.max(0, s0 - 1), Math.min(N - 1, s0 + 1)) * W; } });
      pager.set(i0 * W);
      // Zoom-Zustand pro sichtbarem Bild
      const Z = { s: new Spring(1, ap, 0.0005), x: new Spring(0, ap, 0.05), y: new Spring(0, ap, 0.05), im: imgs[i0] };
      function ap() { Z.im.style.transform = `translate3d(${Z.x.x}px,${Z.y.x}px,0) scale(${Z.s.x})`; }
      const TOP = (H - W) / 2, yRange = (s) => { if (W * s <= H) { const c = -W * (s - 1) / 2; return [c, c]; } return [H - TOP - W * s, -TOP]; };
      const bounds = (s) => { const m = (W * s - W) / 2; return { mx: m, my: Math.max(0, (W * s - H) / 2 + (H - W) / 2 * 0) }; };
      const pts = new Map(); let mode = null, g = null;
      const clampPan = (x, y, s) => { const mx = W * (s - 1) / 2 + 0, my = W * (s - 1) / 2; return [x, y]; };
      const limit = (s) => ({ lo: -W * (s - 1), hi: 0, ylo: -W * (s - 1) - (H - W) / 2 * 0, yhi: 0 });
      view.addEventListener('pointerdown', (e) => {
        if (e.target.closest('#vX')) return; view.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX / SC, y: e.clientY / SC });
        if (pts.size === 2) beginPinch(); else if (pts.size === 1) beginOne(e);
      });
      const mid = () => { const a = [...pts.values()]; return { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2, d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) }; };
      const local = (m) => { const r = view.getBoundingClientRect(); return { x: m.x - r.left / SC, y: m.y - r.top / SC }; };
      function beginPinch() {
        pager.halt(); [Z.s, Z.x, Z.y].forEach((s) => s.grab()); const m = mid(), l = local(m); g = { pinch: true, d0: m.d, s0: Z.s.x, ax: (l.x - Z.x.x) / Z.s.x, ay: (l.y - (H - W) / 2 - Z.y.x) / Z.s.x }; mode = 'pinch';
      }
      function beginOne(e) {
        pager.halt(); [Z.s, Z.x, Z.y].forEach((s) => s.grab()); const p = pts.get(e.pointerId); g = { x0: p.x, y0: p.y, on: false, ox: Z.x.x, oy: Z.y.x, tr: new Tracker(), z0: Z.s.x, t0: e.timeStamp }; mode = 'one';
        if (g.last && e.timeStamp - g.last < 300) {}
      }
      view.addEventListener('pointermove', (e) => {
        if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX / SC, y: e.clientY / SC });
        if (mode === 'pinch' && pts.size >= 2) {
          const m = mid(), l = local(m); let s = g.s0 * (m.d / g.d0);
          s = s < 1 ? 1 - rub(1 - s, CFG.rubber.zoom) : s > 5 ? 5 + rub(s - 5, 1) : s;                       // weicher Anschlag des Zooms
          Z.s.x = s; Z.s.t = s; Z.x.x = l.x - g.ax * s; Z.x.t = Z.x.x; Z.y.x = l.y - (H - W) / 2 - g.ay * s; Z.y.t = Z.y.x; ap();           // Bildpunkt unter der Fingermitte bleibt stabil
        } else if (mode === 'one' && g) {
          const p = pts.get(e.pointerId), dx = p.x - g.x0, dy = p.y - g.y0; g.tr.add(e.timeStamp / 1000, dx, dy);
          if (!g.on) { if (Math.hypot(dx, dy) < CFG.slop) return; g.on = true; suppressClick = true; if (Z.s.x <= 1.02) { g.pager = true; pager.begin(); g.px = dx; } }
          if (g.pager) pager.to(-(dx - g.px), e.timeStamp / 1000);
          else {
            const s = Z.s.x, [ylo, yhi] = yRange(s);
            Z.x.x = bound(g.ox + dx, -W * (s - 1), 0, CFG.rubber.sheet); Z.x.t = Z.x.x;
            Z.y.x = bound(g.oy + dy, ylo, yhi, CFG.rubber.sheet); Z.y.t = Z.y.x; ap();
          }
        }
      });
      const up = (e) => {
        if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId);
        if (mode === 'pinch') {
          if (pts.size === 1) { const id = [...pts.keys()][0], p = pts.get(id); g = { x0: p.x, y0: p.y, on: true, ox: Z.x.x, oy: Z.y.x, tr: new Tracker(), z0: Z.s.x }; mode = 'one'; return; }       // verbleibenden Finger neu verankern
          settleZoom(); mode = null; return;
        }
        if (mode === 'one' && g) {
          const v = g.tr.vel(e.timeStamp / 1000); if (g.pager) { pager.end(e.timeStamp / 1000); mode = null; setTimeout(() => { const n = Math.round(pager.spr.t / W); }, 0); watchPage(); }
          else if (g.on) { settleZoom(v); mode = null; }
          else { const now2 = e.timeStamp; if (view._lt && now2 - view._lt < 320) { doubleTap(e); view._lt = 0; } else view._lt = now2; mode = null; }
        }
        setTimeout(() => (suppressClick = false), 30);
      };
      view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
      function settleZoom(v) {
        const s = clamp(Z.s.x, 1, 5), [ylo, yhi] = yRange(s), lo = -W * (s - 1), pr = CFG.project * 0.8;
        Z.s.to(s, { om: 16, ze: 1 });
        Z.x.to(clamp(Z.x.x + (v ? v.x * pr : 0), lo, 0), { om: 15, ze: 1, v: v ? v.x : 0 });
        Z.y.to(clamp(Z.y.x + (v ? v.y * pr : 0), ylo, yhi), { om: 15, ze: 1, v: v ? v.y : 0 });
      }
      function doubleTap(e) { const l = local({ x: e.clientX / SC, y: e.clientY / SC }), big = Z.s.x < 1.5, s = big ? 2.6 : 1; const ax = (l.x - Z.x.x) / Z.s.x, ay = (l.y - (H - W) / 2 - Z.y.x) / Z.s.x; Z.s.to(s, { om: 15, ze: 0.9 }); Z.x.to(big ? clamp(l.x - ax * s, -W * (s - 1), 0) : 0, { om: 15, ze: 0.9 }); Z.y.to(big ? l.y - (H - W) / 2 - ay * s : 0, { om: 15, ze: 0.9 }); }
      function watchPage() { const chk = setInterval(() => { if (pager.spr.on || pager.stopFling) return; clearInterval(chk); const n = clamp(Math.round(pager.pos / W), 0, N - 1); if (n !== cur) { cur = n; Z.s.set(1); Z.x.set(0); Z.y.set(0); Z.im = imgs[n]; imgs.forEach((im, k) => { if (k !== n) im.style.transform = ''; }); } }, 60); }
      $('#vX', view).addEventListener('click', () => { view.style.display = 'none'; view.innerHTML = ''; });
    }
  },
};

/* ---------- Optionen: Navigationsstapel mit Rückwärts-Wischen + Sheet mit Rastpunkten ---------- */
APPS.options = {
  build(root, w) {
    root.innerHTML = '<div class="app" id="oApp"><div id="oStack" style="position:absolute;inset:0;overflow:hidden"></div></div>';
    const stack = $('#oStack', root), st = { pages: [] };
    const mkPage = (title, body, depth) => {
      const pg = el('div', 'app'); pg.style.cssText = 'position:absolute;inset:0;background:#0f121c;will-change:transform'; pg.innerHTML = `${hdr(title)}${depth ? `<button class="pill" style="position:absolute;left:14px;top:60px;z-index:7;height:32px" data-back>‹ Zurück</button>` : ''}<div class="vp" style="top:0"><div class="ct" style="padding-top:${depth ? 130 : 112}px;padding-bottom:60px"></div></div>`;
      const ct = $('.ct', pg); body(ct); vList($('.vp', pg), ct, 0); const x = new Spring(0, () => { pg.style.transform = `translate3d(${x.x}px,0,0)`; }, 0.05); const sh = el('div', ''); sh.style.cssText = 'position:absolute;inset:0;background:#000;opacity:0;pointer-events:none'; pg.appendChild(sh); pg._x = x; pg._sh = sh; stack.appendChild(pg); return pg;
    };
    const rows = (ct, n, label, cb) => { for (let i = 0; i < n; i++) { const r = el('div', 'row', `<div class="dot" style="background:hsl(${i * 53},65%,58%)"></div><div>${label} ${i + 1}<small>Untermenü</small></div><span class="chev">›</span>`); if (cb) r.addEventListener('click', () => { if (!suppressClick) cb(i); }); ct.appendChild(r); } };
    const push = (title, depth, bodyFn) => {
      const prev = st.pages[st.pages.length - 1], pg = mkPage(title, bodyFn, depth); st.pages.push(pg); pg._x.set(W); pg._x.to(0, { om: 15, ze: 1 });
      if (prev) { prev._x.to(-W * 0.3, { om: 15, ze: 1 }); prev._sh.style.opacity = 0.4; }
      const b = $('[data-back]', pg); if (b) b.addEventListener('click', () => pop());
    };
    const pop = (v = 0) => { if (st.pages.length < 2) return; const top = st.pages.pop(), prev = st.pages[st.pages.length - 1]; top._x.to(W, { om: 15, ze: 1, v, cb: () => top.remove() }); prev._x.to(0, { om: 15, ze: 1 }); prev._sh.style.opacity = 0; };
    const root0 = mkPage('Optionen', (ct) => {
      rows(ct, 4, 'Bereich', (i) => push('Bereich ' + (i + 1), 1, (c2) => { rows(c2, 6, 'Detail', (j) => push('Detail ' + (j + 1), 2, (c3) => { for (let k = 0; k < 14; k++) c3.appendChild(el('div', 'row', `Wert ${k + 1}<span class="chev">${(k * 7) % 100}</span>`)); })); }));
      const b = el('div', '', '<button class="btn" id="oSheetBtn" style="margin:22px 20px">Blatt öffnen</button>'); ct.appendChild(b);
    }, 0); st.pages.push(root0);
    // Rückwärts-Wischen: interaktiv, mit Abbruch aus der Zwischenposition
    this.canBack = () => st.pages.length > 1;
    this.backBegin = () => { const t = st.pages[st.pages.length - 1], p = st.pages[st.pages.length - 2]; t._x.grab(); p._x.grab(); };
    this.backMove = (w2, dx) => { const t = st.pages[st.pages.length - 1], p = st.pages[st.pages.length - 2], d = dx < 0 ? -rub(-dx, 40) : dx; t._x.x = d; t._x.t = d; t._x.touch(); const q = -W * 0.3 + clamp(d, 0, W) * 0.3; p._x.x = q; p._x.t = q; p._x.touch(); p._sh.style.opacity = 0.4 * (1 - clamp(d / W, 0, 1)); };
    this.backEnd = (w2, vx, cancel) => { const t = st.pages[st.pages.length - 1], p = st.pages[st.pages.length - 2], proj = t._x.x + vx * CFG.project; if (!cancel && proj > W * 0.45) { st.pages.pop(); t._x.to(W, { om: 16, ze: 1, v: vx, cb: () => t.remove() }); p._x.to(0, { om: 16, ze: 1 }); p._sh.style.opacity = 0; } else { t._x.to(0, { om: 16, ze: 1, v: vx }); p._x.to(-W * 0.3, { om: 16, ze: 1 }); p._sh.style.opacity = 0.4; } };
    // Sheet mit eingebetteter Liste (Übergabe zwischen Liste und Sheet)
    const sheet = el('div', 'sheet'); sheet.innerHTML = '<div class="grab"></div><div style="padding:30px 22px 6px;font-size:21px;font-weight:700">Blatt</div><div id="sHost" style="position:absolute;left:0;right:0;top:78px;bottom:0;overflow:hidden"><div class="ct" id="sCt"></div></div>'; sheet.dataset.claim = 'all'; root.querySelector('.app').appendChild(sheet);
    const sCt = $('#sCt', sheet); for (let i = 0; i < 24; i++) sCt.appendChild(el('div', 'row', `<div class="dot" style="background:hsl(${i * 31},60%,58%)"></div>Eintrag ${i + 1}`));
    const topY = () => H * CFG.sheet.full, halfY = () => H * (1 - CFG.sheet.half), dimEl = el('div', ''); dimEl.style.cssText = 'position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;z-index:19'; root.querySelector('.app').insertBefore(dimEl, sheet);
    const sy = new Spring(H, () => { sheet.style.transform = `translate3d(0,${sy.x}px,0)`; dimEl.style.opacity = 0.45 * clamp((H - sy.x) / (H - halfY()), 0, 1); sheet.style.pointerEvents = sy.x > H - 4 ? 'none' : 'auto'; dimEl.style.pointerEvents = sy.x < H - 4 ? 'auto' : 'none'; }, 0.05);
    const ls = new Scroller({ axis: 'y', rubber: CFG.rubber.scroll, max: () => Math.max(0, sCt.offsetHeight - ($('#sHost', sheet).clientHeight - (H - sy.x < H ? 0 : 0)) + 60), render: (p) => { sCt.style.transform = `translate3d(0,${-p}px,0)`; } });
    const detents = () => [topY(), halfY(), H];
    const goDet = (y, v) => sy.to(y, { om: CFG.sheet.omega, ze: CFG.sheet.zeta, v });
    this.openSheet = () => { sy.set(H); sy.to(halfY(), { om: CFG.sheet.omega, ze: 0.95 }); };
    dimEl.addEventListener('click', () => goDet(H, 0));
    let sg = null;
    sheet.addEventListener('pointerdown', (e) => { if (sg) return; sg = { id: e.pointerId, y0: e.clientY, last: e.clientY, trS: new Tracker(), trL: new Tracker(), on: false, lraw: ls.pos }; sy.grab(); ls.halt(); sheet.setPointerCapture(e.pointerId); });
    sheet.addEventListener('pointermove', (e) => {
      if (!sg || e.pointerId !== sg.id) return; const dy = (e.clientY - sg.y0) / SC; if (!sg.on) { if (Math.abs(dy) < CFG.slop) return; sg.on = true; suppressClick = true; sg.last = e.clientY - Math.sign(dy) * CFG.slop * SC * 0; sg.last = e.clientY; }
      const inc = (e.clientY - sg.last) / SC; sg.last = e.clientY; const t = e.timeStamp / 1000; const m = ls.max();
      if (inc > 0) { let left = inc; if (sg.lraw > 0) { const take = Math.min(sg.lraw, left); sg.lraw -= take; left -= take; } else if (sg.lraw < 0) { sg.lraw += left; left = 0; } if (left > 0) sy.x += left; }
      else if (inc < 0) { let left = -inc; if (sy.x > topY()) { const take = Math.min(sy.x - topY(), left); sy.x -= take; left -= take; } if (left > 0) sg.lraw += left; }
      if (sy.x < topY()) sy.x = topY(); sy.t = sy.x; sy.v = 0; sy.touch(); ls.pos = bound(sg.lraw, 0, m, CFG.rubber.scroll); ls.spr.x = ls.pos; ls.spr.t = ls.pos; ls.render(ls.pos); sg.trS.add(t, sy.x); sg.trL.add(t, ls.pos);
    });
    const send = (e) => {
      if (!sg || e.pointerId !== sg.id) return; const c = sg; sg = null; setTimeout(() => (suppressClick = false), 30); if (!c.on) return;
      const t = e.timeStamp / 1000, vs = c.trS.vel(t).x, vl = c.trL.vel(t).x;
      if (Math.abs(vl) > Math.abs(vs) && Math.abs(vl) > 30) { ls.start = ls.pos; ls.fling(vl); return; }                     // Liste behält den freien Nachlauf
      if (ls.pos < 0 || ls.pos > ls.max()) ls.fling(0);
      const proj = sy.x + vs * CFG.project, ds = detents(); let best = ds[0]; ds.forEach((d) => { if (Math.abs(d - proj) < Math.abs(best - proj)) best = d; }); goDet(best, vs);
    };
    sheet.addEventListener('pointerup', send); sheet.addEventListener('pointercancel', send);
    root.addEventListener('click', (e) => { if (e.target.id === 'oSheetBtn') this.openSheet(); });
  },
};

/* ---------- Uhr: startet Island-Aktivitäten ---------- */
APPS.clock = {
  build(root) {
    root.innerHTML = `<div class="app">${hdr('Uhr')}<div style="position:absolute;left:0;right:0;top:220px;text-align:center"><div id="cT" style="font-size:72px;font-weight:700;letter-spacing:-2px">00:00</div><div style="color:var(--ink2);margin:6px 0 26px">Timer</div><div style="display:flex;gap:10px;justify-content:center"><button class="btn" id="cStart">Timer starten</button><button class="btn sec" id="cMusic">Musik-Aktivität</button></div><div style="color:var(--ink3);font-size:12px;margin:22px 40px;line-height:1.5">Aktivität am oberen Anker: lange drücken oder von innen nach außen ziehen = erweitern · nach oben ziehen = verkleinern · bei zwei Aktivitäten seitlich wischen = tauschen</div></div></div>`;
    $('#cStart', root).addEventListener('click', () => ISLAND.start('timer')); $('#cMusic', root).addEventListener('click', () => ISLAND.start('music'));
  },
};
