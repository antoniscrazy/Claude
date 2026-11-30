/* =====================================================================
   main.js — Start, Seitenleiste, Tastatur, reduzierte Bewegung, Debug
   ===================================================================== */
'use strict';
function fit() {
  const wrap = $('#devwrap'), bare = document.body.classList.contains('bare'), bz = bare ? 0 : 14;
  const k = Math.min((wrap.clientWidth - (bare ? 0 : 30)) / (W + 2 * bz), (wrap.clientHeight - (bare ? 0 : 30)) / (H + 2 * bz));
  SC = Math.max(0.2, k); $('#phone').style.transform = `translate(-50%,-50%) scale(${SC})`;
}
CFG.cc.travel = 62 + 540 + 30;

/* ---------- Aktionen für Bedienung ohne Randswipe ---------- */
const API = {
  cc() { const P = PANELS.cc; if (P.isOpen()) P.closeTo(); else if (!openPanel() && ['home', 'app', 'lock', 'switcher'].includes(S.mode)) P.openTo(); },
  notif() { const P = PANELS.notif; if (P.isOpen()) P.closeTo(); else if (!openPanel() && ['home', 'app', 'lock'].includes(S.mode)) P.openTo(); },
  spot() { const P = PANELS.spot; if (P.isOpen()) P.closeTo(); else if (S.mode === 'home' && !openPanel()) P.openTo(); },
  home() { const op = openPanel(); if (op) { op.closeTo(); return; } if (S.mode === 'app') goHome(front(), {}); else if (S.mode === 'switcher') exitSwitcherHome(); else if (S.mode === 'home') home.pager.moveTo(W); },
  switcher() { if (S.mode === 'switcher') exitSwitcherHome(); else if (['app', 'home'].includes(S.mode) && mru.length) { const f = front(); if (f) f.grab(); enterSwitcher(0); } },
  lock() { if (['home', 'app'].includes(S.mode)) { const f = front(); if (f && S.mode === 'app') { f.set({ ...iconPose(f.id), o: 0 }); } LOCK.lock(); } else if (S.mode === 'lock') LOCK.unlock(); },
  quick(dir) {
    if (S.mode !== 'app') return; const w = front(), nb = dir > 0 ? (mru[1] ? wins.get(mru[1]) : null) : (fwd.length ? wins.get(fwd[fwd.length - 1]) : null); if (!w || !nb) return;
    nb.set({ cx: W / 2 - dir * (W * 0.9 + 30), cy: H / 2, sc: 0.9, r: 34, o: 1, k: 0 }); w.grab(); const h = new HomeEdge(); h.fw = w; S.mode = 'gesture'; h.commitQuick(w, nb, dir);
  },
  open(id) { if (S.mode === 'home') openApp(id, $(`#home [data-app="${id}"]`)); },
};

/* ---------- Konfigurationsfelder ---------- */
const FIELDS = [
  ['panel.omega', 'Panel-Feder ω (1/s)', 8, 40, 0.5, 'S'], ['panel.zeta', 'Panel-Dämpfung ζ', 0.4, 1.4, 0.02, 'S'], ['slop', 'Bewegungstoleranz (pt)', 2, 24, 1, 'S'], ['velWindow', 'Tempo-Fenster (s)', 0.02, 0.15, 0.005, 'S'],
  ['project', 'Vorschauzeit (s)', 0.05, 0.4, 0.01, 'S'], ['scroll.lambda', 'Scroll-Nachlauf λ (1/s)', 0.8, 6, 0.1, 'S'], ['rubber.panel', 'Anschlag D Panel (pt)', 20, 160, 2, 'S'], ['rubber.scroll', 'Anschlag D Scroll (pt)', 40, 260, 5, 'S'],
  ['home.vFast', 'Home-Wisch ab (pt/s)', 400, 2400, 20, 'S'], ['home.vPause', 'Pause unter (pt/s)', 100, 1000, 10, 'S'], ['home.minUp', 'Mindestweg Umschalter (pt)', 40, 260, 2, 'S'], ['holdMs', 'langer Druck (ms)', 250, 900, 10, 'S'],
];
const getP = (path) => path.split('.').reduce((o, k) => o[k], CFG), setP = (path, v) => { const ks = path.split('.'); const l = ks.pop(); ks.reduce((o, k) => o[k], CFG)[l] = v; };
function buildSide() {
  const cf = $('#cfg'); FIELDS.forEach(([p, label, mn, mx, st, tag]) => { const l = el('label', '', `<span>${label} [${tag}]</span><input type="number" min="${mn}" max="${mx}" step="${st}" value="${getP(p)}">`); const i = $('input', l); i.addEventListener('input', () => { const v = parseFloat(i.value); if (!isNaN(v)) setP(p, v); }); cf.appendChild(l); });
  const B = [['Kontrollzentrum', () => API.cc()], ['Mitteilungen', () => API.notif()], ['Spotlight', () => API.spot()], ['Umschalter', () => API.switcher()], ['Home', () => API.home()], ['Sperren / Entsperren', () => API.lock()], ['← vorherige App', () => API.quick(1)], ['nächste App →', () => API.quick(-1)], ['Notizen', () => API.open('notes')], ['Fotos', () => API.open('photos')], ['Optionen', () => API.open('options')], ['Uhr', () => API.open('clock')]];
  B.forEach(([t, f]) => { const b = el('button', '', t); b.addEventListener('click', f); $('#btns').appendChild(b); });
  const rm = $('#rm'); rm.checked = CFG.reduced; rm.addEventListener('change', () => { CFG.reduced = rm.checked; });
  $('#reset').addEventListener('click', () => location.reload()); $('#sidebtn').addEventListener('click', () => $('#side').classList.toggle('open'));
}
function hud() {
  const f = (v) => (v == null ? '–' : v.toFixed(3));
  $('#hud').textContent = `Modus      ${S.mode}\nKontrollz. p ${f(PANELS.cc.p.x)}  Gruppe ${CC.gp.x.toFixed(2)}\nMitteil.   p ${f(PANELS.notif.p.x)}\nSpotlight  p ${f(PANELS.spot.p.x)}\nSperre     ${f(LOCK.lp.x)}\nApps       ${mru.join(', ') || '–'}\nIsland     ${ISLAND.state}\nGeste      ${G.c && G.c.h ? G.c.h.constructor.name : G.c ? 'wartet (Toleranz)' : '–'}`;
}

/* ---------- Start ---------- */
function boot() {
  const small = matchMedia('(max-width:700px)').matches || (matchMedia('(pointer:coarse)').matches && innerWidth < 900);
  if (small || /[?&]bare/.test(location.search)) document.body.classList.add('bare');
  const mq = matchMedia('(prefers-reduced-motion: reduce)'); CFG.reduced = mq.matches; mq.addEventListener && mq.addEventListener('change', () => { CFG.reduced = mq.matches; const c = $('#rm'); if (c) c.checked = CFG.reduced; });
  buildHome(); buildStatus(); buildCC(); PANELS.cc = makeCC(); PANELS.notif = makeNotif(); PANELS.spot = makeSpot(); LOCK = makeLock(); ISLAND.build();
  addEventListener('resize', fit); fit(); tickClock(); setInterval(tickClock, 1000); buildSide(); setInterval(hud, 150);
  addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') { if (e.key === 'Escape') { e.target.blur(); API.spot(); } return; }
    const k = e.key.toLowerCase();
    if (k === 'c') API.cc(); else if (k === 'n') API.notif(); else if (k === 's') { e.preventDefault(); API.spot(); } else if (k === 'a') API.switcher(); else if (k === 'h') API.home(); else if (k === 'l') API.lock();
    else if (e.key === 'ArrowLeft') API.quick(1); else if (e.key === 'ArrowRight') API.quick(-1);
    else if (e.key === 'Escape') { const op = openPanel(); if (EXP.open && EXP.node) EXP.node.close(); else if (op) op.closeTo(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { finish(true); } });
  // Rückmeldung für Tests
  window.__demo = { S, CFG, PANELS, API, wins, get mru() { return mru; }, G, ISLAND, CC, LOCK, home, SW, W, H, openApp, front, Spring, now };
}
boot();
