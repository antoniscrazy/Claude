/* =====================================================================
   panels.js — Kontrollzentrum, Mitteilungen, Spotlight, Sperrbildschirm, Dynamic Island
   ===================================================================== */
'use strict';

/* ---------- Basisklasse: ein vertikales Panel mit Fortschritt p ∈ [0,1] ----------
   Tracking:  p = p0 + Fingerweg / travel (Gummiband an den Enden)
   Loslassen: Ziel = (p + v·Vorschauzeit > Schwelle) ? offen : zu
   Danach:    gedämpfte Feder aus sichtbarer Position + sichtbarem Tempo */
class Panel {
  constructor(name, travelFn, apply) {
    this.name = name; this.travelFn = travelFn; this.applyFn = apply; this.dragging = false;
    this.p = new Spring(0, () => this.render(), 0.0006); this.vt = new Tracker(); this.render();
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
    this.p.x = v; this.p.t = v; this.p.v = 0; this.p.touch(); this.vt.add(t, v);
  }
  release() {
    this.dragging = false; const pv = this.vt.vel().x, proj = this.p.x + pv * CFG.project;
    const tgt = proj > CFG.panel.mid ? 1 : 0; if (this.onRelease) this.onRelease(tgt);
    this.p.to(tgt, { om: CFG.panel.omega, ze: CFG.panel.zeta, v: pv, cb: () => { if (this.onSettled) this.onSettled(tgt); } });
  }
  openTo() { this.p.to(1, { om: CFG.panel.omega, ze: CFG.panel.zeta }); }
  closeTo() { this.p.to(0, { om: CFG.panel.omega, ze: CFG.panel.zeta }); }
}

/* ---------- Glas-Reaktion: Randlicht folgt dem Finger ---------- */
function glassTouch(node) {
  node.addEventListener('pointerdown', (e) => { const r = node.getBoundingClientRect(); const mv = (ev) => { node.style.setProperty('--gx', ((ev.clientX - r.left) / r.width * 100) + '%'); node.style.setProperty('--gy', ((ev.clientY - r.top) / r.height * 100) + '%'); }; mv(e); node.classList.add('pressed'); const up = () => { node.classList.remove('pressed'); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); });
}
const ICON = {
  plane: '<path d="M21 14v-2l-7-4V4a2 2 0 0 0-4 0v4l-7 4v2l7-2v4l-2 1.500V20l4-1 4 1v-1.500L14 17v-4z"/>',
  wifi: '<path d="M4 9a12 12 0 0 1 16 0M7 12.500a8 8 0 0 1 10 0M10 16a4 4 0 0 1 4 0"/><circle cx="12" cy="19" r=".8"/>',
  bt: '<path d="M7 7.500l10 9-5 4.500V3l5 4.500-10 9"/>',
  sig: '<path d="M5 19v-3M10 19v-6M15 19v-9M20 19V6"/>',
  lock: '<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M9 11V8a3 3 0 0 1 6 0v3"/>',
  mirror: '<rect x="4" y="6" width="12" height="9" rx="2"/><rect x="9" y="10" width="11" height="8" rx="2"/>',
  moon: '<path d="M20 14.500A8 8 0 0 1 9.500 4 8 8 0 1 0 20 14.500z"/>',
  torch: '<path d="M8 3h8l-1 6H9zM9 9l-1 12h8l-1-12"/>',
  timer: '<circle cx="12" cy="13" r="7"/><path d="M12 9v4l3 2M9 3h6"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8 7h8M8 12h2M12 12h2M16 12h0M8 16h2M12 16h2"/>',
  cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
  vol: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/>',
  play: '<path d="M8 5l11 7-11 7z"/>',
};
const ico = (n) => `<svg viewBox="0 0 24 24">${ICON[n]}</svg>`;

/* =====================================================================
   Kontrollzentrum
   ===================================================================== */
const CC = { gp: null, groupH: 540, strip: null, state: {}, dim: 0 };
function buildCC() {
  const root = $('#cc'); root.innerHTML = '<div class="dimlayer" id="ccDim"></div><div class="curtain" id="ccCurtain"><div class="ccp"><div class="gtrack" id="ccTrack"></div></div><div class="strip" id="ccStrip"><i class="on"></i><i></i><i></i></div></div>';
  const track = $('#ccTrack'); const g0 = el('div', 'ccgrp'), g1 = el('div', 'ccgrp'), g2 = el('div', 'ccgrp'); g1.style.top = '540px'; g2.style.top = '1080px'; track.append(g0, g1, g2);
  const tile = (par, cls, x, y, w, h, inner = '') => { const t = el('div', 'glass cctile ' + cls, inner); t.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${Math.min(30, w / 2)}px`; par.appendChild(t); glassTouch(t); return t; };
  // Verbindungen (2×2) mit langem Druck → Detailfläche, die aus der Kachel wächst
  const conn = tile(g0, '', 0, 0, 170, 170); conn.style.borderRadius = '34px'; conn.dataset.claim = 'all'; conn.style.display = 'block'; conn.innerHTML = '';
  [['plane', 10, 10], ['wifi', 90, 10], ['bt', 10, 90], ['sig', 90, 90]].forEach(([n, x, y], i) => { const b = el('div', 'cctile round', ico(n)); b.style.cssText = `left:${x}px;top:${y}px;width:70px;height:70px;background:rgba(255,255,255,.16)`; if (n === 'wifi' || n === 'bt') { b.classList.add('on'); b.style.background = 'var(--acc)'; b.querySelector('svg').style.stroke = '#06201f'; } b.addEventListener('click', () => { const on = b.style.background !== 'var(--acc)'; b.style.background = on ? 'var(--acc)' : 'rgba(255,255,255,.16)'; b.querySelector('svg').style.stroke = on ? '#06201f' : '#fff'; }); conn.appendChild(b); });
  holdPress(conn, () => openExpander(conn, 330, 300, '<div style="font-size:15px;font-weight:600;margin-bottom:12px">Verbindungen</div>' + ['Flugmodus · Aus', 'WLAN · Heimnetz', 'Bluetooth · Ein', 'Mobilfunk · 5G'].map((t) => `<div style="padding:13px 0;border-bottom:.5px solid rgba(255,255,255,.12);font-size:15px">${t}</div>`).join('')));
  // Musik
  const mus = tile(g0, '', 187, 0, 170, 170); mus.style.display = 'block'; mus.style.borderRadius = '34px'; mus.innerHTML = '<div style="position:absolute;left:16px;top:16px;width:44px;height:44px;border-radius:10px;background:linear-gradient(135deg,#ff8f6b,#b04fd8)"></div><div style="position:absolute;left:16px;top:78px;font-size:15px;font-weight:600">Nachtfahrt</div><div style="position:absolute;left:16px;top:98px;font-size:12.5px;color:var(--ink2)">Demo-Titel</div><div class="cctile" id="ccPlay" style="position:absolute;left:62px;top:122px;width:46px;height:36px;border-radius:18px;background:rgba(255,255,255,.16)">' + ico('play') + '</div>'; $('#ccPlay', mus).querySelector('svg').style.cssText = 'fill:#fff;width:18px;height:18px';
  // Reihe 2
  const lk = tile(g0, '', 0, 186, 80, 80, ico('lock')); lk.classList.add('round', 'on'); lk.style.borderRadius = '50%'; lk.addEventListener('click', () => lk.classList.toggle('on'));
  tile(g0, '', 90, 186, 80, 80, ico('mirror')).style.borderRadius = '50%';
  const fok = tile(g0, '', 0, 276, 170, 80, ico('moon') + '<span class="nm" style="position:absolute;left:62px;bottom:auto;top:30px;font-size:14px">Fokus</span>'); fok.style.borderRadius = '40px'; fok.querySelector('svg').style.cssText += 'position:absolute;left:24px;top:25px'; fok.addEventListener('click', () => fok.classList.toggle('on'));
  const mkSlider = (x, icon, v0, cb) => {
    const s = el('div', 'glass slider', '<div class="fill"></div><div class="gi">' + ico(icon) + '</div>'); s.style.cssText = `left:${x}px;top:186px;width:80px;height:170px`; s.dataset.claim = 'all'; g0.appendChild(s);
    const f = $('.fill', s); let v = v0; const set = (nv) => { v = clamp(nv, 0, 1); f.style.height = v * 100 + '%'; cb(v); }; set(v0);
    s.addEventListener('pointerdown', (e) => { e.stopPropagation(); s.setPointerCapture(e.pointerId); const y0 = e.clientY, v00 = v; s.classList.add('pressed');
      const mv = (ev) => set(v00 - (ev.clientY - y0) / SC / 170);                 // nur die vertikale Achse zählt
      const up = () => { s.classList.remove('pressed'); s.removeEventListener('pointermove', mv); s.removeEventListener('pointerup', up); s.removeEventListener('pointercancel', up); };
      s.addEventListener('pointermove', mv); s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up); });
    s.setAttribute('role', 'slider'); s.tabIndex = 0; return s;
  };
  mkSlider(187, 'sun', 0.8, (v) => { $('#bright').style.opacity = (1 - v) * 0.55; });
  mkSlider(277, 'vol', 0.35, () => {});
  // Reihe 3
  [['torch', 0], ['timer', 92], ['calc', 184], ['cam', 277]].forEach(([n, x]) => { const t = tile(g0, '', x, 372, 80, 80, ico(n)); t.classList.add('round'); t.style.borderRadius = '50%'; t.addEventListener('click', () => { t.classList.toggle('on'); if (n === 'timer') ISLAND.start('timer'); }); });
  tile(g0, '', 0, 466, 357, 66, '<span style="font-size:14px;font-weight:600">Helligkeit · Lautstärke · Gruppen: weiter ziehen</span>').style.borderRadius = '33px';
  // Gruppe 2: Musik groß
  const big = tile(g1, '', 0, 0, 357, 340); big.style.display = 'block'; big.style.borderRadius = '36px'; big.innerHTML = '<div style="position:absolute;left:24px;top:24px;width:96px;height:96px;border-radius:20px;background:linear-gradient(135deg,#ff8f6b,#b04fd8)"></div><div style="position:absolute;left:136px;top:44px;font-size:20px;font-weight:700">Nachtfahrt</div><div style="position:absolute;left:136px;top:74px;font-size:14px;color:var(--ink2)">Demo-Titel · Eigenes Album</div><div style="position:absolute;left:24px;right:24px;top:170px;height:6px;border-radius:3px;background:rgba(255,255,255,.2)"><div style="width:42%;height:100%;border-radius:3px;background:#fff"></div></div><div style="position:absolute;left:24px;right:24px;top:240px;display:flex;justify-content:space-around;font-size:30px"><span>⏮</span><span>⏵</span><span>⏭</span></div>';
  // Gruppe 3: Szenen
  ['Morgen', 'Arbeit', 'Abend', 'Nacht', 'Kino', 'Gäste'].forEach((n, i) => { const t = tile(g2, '', (i % 2) * 187, 0 + ((i / 2) | 0) * 126, 170, 110, `<span class="nm" style="font-size:15px">${n}</span>`); t.style.borderRadius = '30px'; t.addEventListener('click', () => t.classList.toggle('on')); });
  // Gruppenpositionen
  CC.gp = new Spring(0, () => { track.style.transform = `translate3d(0,${-CC.gp.x * CC.groupH}px,0)`; const n = clamp(Math.round(CC.gp.x), 0, 2); [...$('#ccStrip').children].forEach((d, i) => d.classList.toggle('on', i === n)); }, 0.002);
  [...$('#ccStrip').children].forEach((d, i) => { d.addEventListener('click', () => CC.gp.to(i, { om: 15, ze: 1 })); d.setAttribute('aria-label', 'Gruppe ' + (i + 1)); });
  $('#ccStrip').dataset.claim = 'all';
  // seitlicher Gruppenstreifen: ziehen = Gruppe wechseln
  const strip = $('#ccStrip'); strip.style.height = '240px'; strip.addEventListener('pointerdown', (e) => { strip.setPointerCapture(e.pointerId); const mv = (ev) => { const r = strip.getBoundingClientRect(); CC.gp.grab(); const g = clamp(((ev.clientY - r.top) / r.height) * 2.4 - 0.2, 0, 2); CC.gp.x = g; CC.gp.t = g; CC.gp.touch(); }; const up = () => { CC.gp.to(clamp(Math.round(CC.gp.x), 0, 2), { om: 15, ze: 1 }); strip.removeEventListener('pointermove', mv); strip.removeEventListener('pointerup', up); }; strip.addEventListener('pointermove', mv); strip.addEventListener('pointerup', up); });
}
function holdPress(node, fn) {
  node.addEventListener('pointerdown', (e) => { const x0 = e.clientX, y0 = e.clientY; let held = false; const t = setTimeout(() => { held = true; fn(); suppressClick = true; }, CFG.holdMs); const mv = (ev) => { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) > CFG.slop * SC) clear(); }; const clear = () => { clearTimeout(t); removeEventListener('pointermove', mv); removeEventListener('pointerup', clear); removeEventListener('pointercancel', clear); }; addEventListener('pointermove', mv); addEventListener('pointerup', clear); addEventListener('pointercancel', clear); });
}
function makeCC() {
  const P = new Panel('cc', () => CFG.cc.travel, (p) => {
    const curtain = $('#ccCurtain'), dim = $('#ccDim'), root = $('#cc'), t = clamp(p, 0, 1);
    curtain.style.transform = `translate3d(0,${(p - 1) * CFG.cc.travel}px,0)`;
    dim.style.opacity = CFG.cc.dimMax * Math.pow(t, 1.15);                                   // eigene Kurve: Abdunklung
    dim.style.webkitBackdropFilter = dim.style.backdropFilter = t > 0.004 ? `blur(${(CFG.cc.blurMax * Math.pow(smooth(t), 1.3)).toFixed(1)}px)` : 'none'; // eigene Kurve: Unschärfe
    root.style.visibility = p > 0.002 ? 'visible' : 'hidden'; root.style.pointerEvents = p > 0.02 ? 'auto' : 'none';
    curtain.style.pointerEvents = p > 0.5 ? 'auto' : 'none';
  });
  // fortgesetzter Zug nach unten: nur der verbleibende Weg wandert in die Gruppenbewegung
  P.over = (extra) => { const g = clamp(extra / CC.groupH, 0, 2.3); CC.gp.grab(); CC.gp.x = g; CC.gp.t = g; CC.gp.touch(); };
  P.onBegin = () => { CC.gp.grab(); P.gp0 = CC.gp.x; };
  const rel = P.release.bind(P);
  P.release = function () { const gv = CC.gp.x; if (gv > 0.01) { CC.gp.to(clamp(Math.round(gv), 0, 2), { om: 15, ze: 1 }); } rel(); };
  P.onSettled = (tgt) => { if (!tgt) CC.gp.set(0); };
  return P;
}
/* Zwischengeste im offenen CC: vertikales Ziehen auf freier Fläche wechselt die Gruppe */
class GroupDrag {
  start() { CC.gp.grab(); this.g0 = CC.gp.x; this.tr = new Tracker(); this.tr.add(now(), CC.gp.x); }
  move(dx, dy) { const g = bound(this.g0 - dy / CC.groupH, 0, 2, 0.5); CC.gp.x = g; CC.gp.t = g; CC.gp.touch(); this.tr.add(now(), g); }
  end() { const v = this.tr.vel().x; CC.gp.to(clamp(Math.round(CC.gp.x + v * CFG.project), 0, 2), { om: 15, ze: 1, v }); }
}

/* =====================================================================
   Mitteilungen (Vorhang) + Liste mit Wischaktionen, Scroll-Nachlauf, langem Druck
   ===================================================================== */
const NOTES = [['mail', 'Post', 'Nina: Entwurf ist fertig, schau bitte kurz drauf.'], ['chat', 'Chat', 'Jonas: Treffen wir uns um 13 Uhr?'], ['clock', 'Uhr', 'Timer abgelaufen'], ['weather', 'Wetter', 'Ab 16 Uhr Regen in deiner Nähe.'], ['notes', 'Notizen', 'Erinnerung: Gestenlabor testen'], ['shop', 'Laden', 'Deine Bestellung wurde zugestellt.'], ['music', 'Musik', 'Neu für dich: Nachtfahrt'], ['maps', 'Karten', 'Stau auf der A9, +12 Min.'], ['game', 'Spiel', 'Tagesbelohnung wartet.'], ['photos', 'Fotos', 'Erinnerung: Ein Jahr zuvor']];
function makeNoteList(host, items, opts = {}) {
  host.dataset.claim = 'all'; host.style.overflow = 'hidden'; host.style.position = 'absolute'; const ct = el('div', 'ct'); host.appendChild(ct);
  const cards = items.map(([id, t, m]) => {
    const c = el('div', 'ncard glass'); c.innerHTML = `<div class="act"><button style="background:#ff6b6b;color:#fff">Löschen</button><button style="background:#5b8cff;color:#fff">Öffnen</button></div><div class="front glass" style="background:rgba(40,44,62,.88)"><b>${t}</b><span>${m}</span></div>`;
    const ic = mkIcon(id); ic.style.pointerEvents = 'none'; c.appendChild(ic); ct.appendChild(c); c._front = $('.front', c); c._x = new Spring(0, () => { c._front.style.transform = `translate3d(${c._x.x}px,0,0)`; }, 0.05); c._id = id; return c;
  });
  const total = () => cards.length * 86 + 20;
  const sc = new Scroller({ axis: 'y', rubber: CFG.rubber.scroll, max: () => Math.max(0, total() - host.clientHeight), render: (p) => { ct.style.transform = `translate3d(0,${-p}px,0)`; } });
  let g = null;
  host.addEventListener('pointerdown', (e) => {
    if (g) return; const card = e.target.closest('.ncard'); if (e.target.closest('.act button')) return;
    g = { id: e.pointerId, x0: e.clientX, y0: e.clientY, axis: null, card, tr: new Tracker(), t0: e.timeStamp }; sc.halt(); host.setPointerCapture(e.pointerId);
    g.hold = setTimeout(() => { if (g && !g.axis && card) { suppressClick = true; opts.onHold && opts.onHold(card); } }, CFG.holdMs);
  });
  host.addEventListener('pointermove', (e) => {
    if (!g || e.pointerId !== g.id) return; const dx = (e.clientX - g.x0) / SC, dy = (e.clientY - g.y0) / SC; g.tr.add(e.timeStamp / 1000, dx, dy);
    if (!g.axis) { if (Math.hypot(dx, dy) < CFG.slop) return; clearTimeout(g.hold); g.axis = Math.abs(dx) > Math.abs(dy) * 1.2 && g.card ? 'x' : 'y'; suppressClick = true; if (g.axis === 'y') { sc.begin(); g.oy = dy; } else { g.card._x.grab(); g.bx = g.card._x.x; g.ox = dx; } }
    if (g.axis === 'y') sc.to(-(dy - g.oy), e.timeStamp / 1000);
    else { const raw = g.bx + (dx - g.ox), v = bound(raw, -150, 0, 40); g.card._x.x = v; g.card._x.t = v; g.card._x.v = 0; g.card._x.touch(); }
  });
  const end = (e) => {
    if (!g || e.pointerId !== g.id) return; clearTimeout(g.hold); const c = g; g = null;
    if (c.axis === 'y') sc.end(e.timeStamp / 1000);
    else if (c.axis === 'x') { const v = c.tr.vel().x, proj = c.card._x.x + v * CFG.project; c.card._x.to(proj < -75 ? -150 : 0, { om: 17, ze: 0.9, v }); }
    else if (c.card && e.type === 'pointerup') { const r = c.card.getBoundingClientRect(); opts.onTap && opts.onTap(c.card); }
  };
  host.addEventListener('pointerup', end); host.addEventListener('pointercancel', end);
  cards.forEach((c) => { const [del, open] = c.querySelectorAll('.act button'); del.addEventListener('click', () => { c.style.transition = 'height .3s,opacity .25s,margin .3s'; c.style.height = '0'; c.style.opacity = '0'; c.style.margin = '0'; setTimeout(() => { c.remove(); cards.splice(cards.indexOf(c), 1); }, 320); }); open.addEventListener('click', () => opts.onTap && opts.onTap(c)); });
  return { sc, cards };
}
function makeNotif() {
  const root = $('#notif'); root.innerHTML = '<div class="dimlayer" id="nDim"></div><div class="curtain" id="nCur" style="height:852px;background:linear-gradient(#0d1020,#111426);box-shadow:0 20px 60px rgba(0,0,0,.5)"><div style="position:absolute;left:0;right:0;top:66px;text-align:center"><div class="d" id="nDate" style="font-size:15px;color:var(--ink2)"></div><div id="nTime" style="font-size:56px;font-weight:700;letter-spacing:-2px"></div></div><div id="nList" style="left:14px;right:14px;top:176px;bottom:76px"></div><div style="position:absolute;left:0;right:0;bottom:22px;text-align:center;font-size:12px;color:var(--ink3)">Zum Schließen vom unteren Rand nach oben wischen</div></div>';
  const list = makeNoteList($('#nList'), NOTES, { onTap: (c) => { const id = c._id; PANELS.notif.closeTo(); setTimeout(() => { if (S.mode === 'home' || S.mode === 'app' || S.mode === 'switcher') { if (S.mode === 'app') { const f = front(); f && goHome(f, {}); setTimeout(() => openApp(id, null), 500); } else openApp(id, null); } }, 420); }, onHold: (c) => openExpander(c, 340, 230, `<div style="font-size:12px;color:var(--ink2);margin-bottom:6px">${c.querySelector('b').textContent}</div><div style="font-size:17px;line-height:1.4">${c.querySelector('span').textContent}</div><div style="margin-top:20px;display:flex;gap:10px"><button class="pill">Antworten</button><button class="pill">Später</button></div>`) });
  const P = new Panel('notif', () => H, (p) => {
    const t = clamp(p, 0, 1); $('#nCur').style.transform = `translate3d(0,${(p - 1) * H}px,0)`; $('#nDim').style.opacity = 0.55 * Math.pow(t, 1.1);
    root.style.visibility = p > 0.002 ? 'visible' : 'hidden'; root.style.pointerEvents = p > 0.02 ? 'auto' : 'none';
  });
  P.list = list; return P;
}

/* =====================================================================
   Spotlight
   ===================================================================== */
function makeSpot() {
  const root = $('#spot'); root.innerHTML = '<div class="bg" id="spBg"></div><div id="spBox" style="position:absolute;left:16px;right:16px;top:70px"><div class="glass" style="height:48px;border-radius:24px;display:flex;align-items:center;gap:10px;padding:0 16px"><svg width="16" height="16" viewBox="0 0 14 14" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><circle cx="6" cy="6" r="4.500"/><path d="M9.500 9.500L13 13"/></svg><input id="spIn" placeholder="Suchen" style="flex:1;background:none;border:0;outline:0;color:#fff;font-size:17px;-webkit-user-select:text;user-select:text"></div><div id="spRes" style="margin-top:16px"></div></div>';
  const render = (q) => { const res = $('#spRes'); res.innerHTML = ''; Object.keys(META).filter((id) => META[id][0].toLowerCase().includes(q.toLowerCase())).slice(0, 8).forEach((id) => { const r = el('div', 'row'); r.style.cssText += ';border:0;height:56px;padding:0 6px'; const i = mkIcon(id); i.style.cssText = 'position:relative;width:38px;height:38px;border-radius:9px'; r.append(i, document.createTextNode(META[id][0])); r.addEventListener('click', () => { P.closeTo(); setTimeout(() => { if (S.mode === 'home') openApp(id, null); }, 260); }); res.appendChild(r); }); };
  $('#spIn').addEventListener('input', (e) => render(e.target.value)); render('');
  const P = new Panel('spot', () => CFG.spot.travel, (p) => {
    const t = clamp(p, 0, 1); root.style.opacity = t; $('#spBg').style.webkitBackdropFilter = $('#spBg').style.backdropFilter = t > 0.004 ? `blur(${(26 * smooth(t)).toFixed(1)}px)` : 'none'; $('#spBg').style.opacity = t;
    $('#spBox').style.transform = `translate3d(0,${(1 - t) * 34}px,0) scale(${lerp(0.96, 1, t)})`; root.style.visibility = p > 0.002 ? 'visible' : 'hidden'; root.style.pointerEvents = p > 0.02 ? 'auto' : 'none';
    $('#home').style.setProperty('--sp', t);
  });
  P.onSettled = (tgt) => { if (tgt) $('#spIn').focus({ preventScroll: true }); else $('#spIn').blur(); };
  return P;
}

/* =====================================================================
   Sperrbildschirm
   ===================================================================== */
function makeLock() {
  const root = $('#lock'); root.innerHTML = '<div class="bigclock"><div class="d" id="lDate"></div><div class="t" id="lTime"></div></div><div id="lList" style="left:14px;right:14px;top:290px;bottom:120px"></div><div id="lFace" style="position:absolute;left:0;right:0;top:56px;text-align:center;font-size:13px;color:var(--ink2)">🔒 Face ID …</div><button class="pill" id="lUn" style="position:absolute;left:50%;bottom:50px;margin-left:-62px;width:124px">Entsperren</button><div style="position:absolute;left:28px;bottom:50px" class="glass pill" id="lTorch" aria-label="Taschenlampe">' + '<span style="width:22px;display:block">' + ico('torch') + '</span></div><div style="position:absolute;right:28px;bottom:50px" class="glass pill" id="lCam" aria-label="Kamera"><span style="width:22px;display:block">' + ico('cam') + '</span></div><div class="hint" id="lHint">Vom unteren Rand nach oben wischen</div>';
  root.querySelectorAll('svg').forEach((s) => (s.style.cssText = 'width:22px;height:22px;fill:none;stroke:#fff;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round'));
  makeNoteList($('#lList'), NOTES.slice(0, 7), { onTap: () => {}, onHold: () => {} });
  const lp = new Spring(1, () => lockRender(), 0.0006);
  function lockRender() { const u = clamp(lp.x, 0, 1.02), b = u; root.style.transform = `translate3d(0,${-(u) * H * 0.9}px,0)`; root.style.opacity = clamp(1 - u * 1.15, 0, 1); root.style.visibility = u > 0.995 ? 'hidden' : 'visible'; root.style.pointerEvents = u > 0.5 ? 'none' : 'auto'; const h = $('#home'); h.style.opacity = clamp(u * 1.4, 0, 1); }
  const L = {
    lp, locked: false,
    lock() { S.locked = true; S.mode = 'anim'; mru.forEach((id) => wins.get(id).set({ o: 0 })); root.style.visibility = 'visible'; lp.set(1); lp.to(0, { om: 14, ze: 0.9, cb: () => { S.mode = 'lock'; } }); setStatusApp(''); },
    unlock() { if (S.mode !== 'lock') return; S.mode = 'anim'; lp.to(1, { om: 15, ze: 1, cb: () => { S.mode = 'home'; S.locked = false; } }); },
    unlockDrag(c) {
      const self = this; const tr = new Tracker();
      return { start() { lp.grab(); self.b = lp.x; tr.reset(); tr.add(now(), lp.x); S.mode = 'gesture'; }, move(dx, dy) { const raw = self.b + (-dy) / (H * 0.62); const v = raw < 0 ? -rub(-raw * H, 50) / H : raw; lp.x = v; lp.t = v; lp.v = 0; lp.touch(); tr.add(now(), v); },
        end(vx, vy, c2, cancel) { const pv = tr.vel().x, proj = lp.x + pv * CFG.project; const to = !cancel && proj > 0.5 ? 1 : 0; lp.to(to, { om: 15, ze: 1, v: pv, cb: () => { S.mode = to ? 'home' : 'lock'; if (to) S.locked = false; } }); } };
    },
  };
  $('#lUn').addEventListener('click', () => L.unlock());
  lp.x = 1; lp.t = 1; lockRender(); return L;
}

/* =====================================================================
   Dynamic Island — stabiler oberer Anker, Zustände: ruhig · kompakt · erweitert · parallel
   ===================================================================== */
const ISLAND = {
  state: 'idle', acts: [], w: null, h: null, r: null, s2: null, t0: 0,
  build() {
    const root = $('#island'); root.innerHTML = '<div class="isl" id="isl" data-claim="all"><div class="ic" id="iA" style="left:14px;top:9px;width:20px;height:20px"></div><div class="ic" id="iB" style="right:16px;top:9px;font-size:14px;font-weight:600;color:#4fd1c5"></div><div class="ic" id="iX" style="left:22px;right:22px;top:46px"></div></div><div class="isl2" id="isl2" data-claim="all"></div>';
    const upd = () => this.render(); this.w = new Spring(126, upd, 0.05); this.h = new Spring(37, upd, 0.05); this.r = new Spring(20, upd, 0.05); this.s2 = new Spring(0, upd, 0.002);
    const isl = $('#isl'); let g = null;
    isl.addEventListener('pointerdown', (e) => { if (this.state === 'idle') return; g = { id: e.pointerId, x0: e.clientX, y0: e.clientY, mv: false }; isl.setPointerCapture(e.pointerId); g.hold = setTimeout(() => { if (g && !g.mv) { g.done = true; this.set(this.state === 'expanded' ? 'compact' : 'expanded'); } }, CFG.holdMs); });
    isl.addEventListener('pointermove', (e) => { if (!g || e.pointerId !== g.id || g.done) return; const dx = (e.clientX - g.x0) / SC, dy = (e.clientY - g.y0) / SC; if (Math.hypot(dx, dy) < CFG.slop) return; g.mv = true; clearTimeout(g.hold);
      if (Math.abs(dy) >= Math.abs(dx)) { g.done = true; if (dy > 12 && this.state !== 'expanded') this.set('expanded'); else if (dy < -12 && this.state === 'expanded') this.set('compact'); }
      else if (Math.abs(dx) > 24 && this.acts.length > 1) { g.done = true; this.acts.reverse(); this.set(this.state === 'expanded' ? 'expanded' : 'dual', true); } });
    const up = (e) => { if (!g || e.pointerId !== g.id) return; clearTimeout(g.hold); const was = g; g = null; if (!was.mv && !was.done && this.state === 'compact') this.set('expanded'); };
    isl.addEventListener('pointerup', up); isl.addEventListener('pointercancel', () => { if (g) clearTimeout(g.hold); g = null; });
    this.render();
  },
  start(kind) {
    if (this.acts.find((a) => a.kind === kind)) { this.stop(kind); return; }
    const a = { kind, t0: now() }; this.acts.unshift(a); this.set(this.acts.length > 1 ? 'dual' : 'compact');
    if (!this.tick) this.tick = setInterval(() => this.render(true), 200);
  },
  stop(kind) { this.acts = this.acts.filter((a) => a.kind !== kind); this.set(this.acts.length ? (this.acts.length > 1 ? 'dual' : 'compact') : 'idle'); if (!this.acts.length) { clearInterval(this.tick); this.tick = 0; } },
  set(st, quick) {
    this.state = st; const om = CFG.reduced ? 30 : 17, ze = CFG.reduced ? 1 : 0.74, o = { om, ze };
    const dim = { idle: [126, 37, 20], compact: [210, 37, 20], dual: [168, 37, 20], expanded: [361, 164, 40] }[st];
    this.w.to(dim[0], o); this.h.to(dim[1], o); this.r.to(dim[2], { om, ze: ze + 0.1 }); this.s2.to(st === 'dual' ? 1 : 0, { om: 16, ze: 1 }); this.render(true);
  },
  render(content) {
    const isl = $('#isl'), i2 = $('#isl2'); if (!isl) return; const w = this.w.x, h = this.h.x;
    isl.style.width = w + 'px'; isl.style.height = h + 'px'; isl.style.borderRadius = Math.min(this.r.x, h / 2 + (h > 60 ? 0 : 0)) + 'px';
    if (h > 60) isl.style.borderRadius = this.r.x + 'px';
    const a = this.acts[0], b = this.acts[1];
    const secs = a ? Math.floor(now() - a.t0) : 0, txt = a ? (a.kind === 'timer' ? `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}` : '♪ läuft') : '';
    const cOp = clamp((w - 140) / 60, 0, 1) * clamp(1 - (h - 37) / 14, 0, 1), xOp = clamp((h - 70) / 70, 0, 1);       // gestaffeltes Erscheinen
    $('#iA').style.opacity = cOp; $('#iB').style.opacity = cOp; $('#iX').style.opacity = xOp; $('#iA').innerHTML = a ? `<svg viewBox="0 0 24 24" fill="none" stroke="#4fd1c5" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 8v5l3 2"/></svg>` : ''; $('#iB').textContent = txt;
    $('#iX').innerHTML = a ? `<div style="font-size:13px;color:var(--ink2)">${a.kind === 'timer' ? 'Timer' : 'Musik'}</div><div style="font-size:34px;font-weight:700;letter-spacing:-1px;margin:2px 0 8px">${txt}</div><div style="display:flex;gap:10px"><button class="pill" style="height:32px" onclick="ISLAND.stop('${a.kind}')">Beenden</button></div>` : '';
    i2.style.opacity = clamp(this.s2.x, 0, 1); i2.style.left = 393 / 2 + w / 2 + 8 + 'px'; i2.style.transform = `scale(${lerp(0.6, 1, clamp(this.s2.x, 0, 1))})`; i2.innerHTML = b ? `<svg viewBox="0 0 24 24" style="position:absolute;left:8px;top:8px;width:21px;height:21px" fill="none" stroke="#ff7a8a" stroke-width="2.4" stroke-linecap="round"><path d="M9 18V6l10-2v12"/></svg>` : '';
    isl.style.left = '50%'; isl.style.transform = 'translateX(-50%)';
  },
};

/* ---------- Statusleiste, Uhr ---------- */
function buildStatus() {
  $('#status').innerHTML = '<div class="tm" id="sTm">9:41</div><div class="rt"><svg width="18" height="12" viewBox="0 0 18 12" fill="#fff"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5" width="3" height="7" rx="1"/><rect x="10" y="2" width="3" height="10" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><svg width="17" height="12" viewBox="0 0 17 12" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M1.500 4.500a10 10 0 0 1 14 0M4 7.500a6.500 6.500 0 0 1 9 0"/><circle cx="8.500" cy="10.300" r="1" fill="#fff"/></svg><svg width="26" height="12" viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3.500" fill="none" stroke="#fff" opacity=".45"/><rect x="2" y="2" width="16" height="8" rx="2" fill="#fff"/><rect x="24" y="4" width="1.600" height="4" rx=".8" fill="#fff" opacity=".5"/></svg></div><span id="statusApp" style="position:absolute;left:100px;top:19px;font-size:13px;color:var(--ink2)"></span>';
}
function tickClock() {
  const d = new Date(), t = `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`, ds = d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
  const s = (id, v) => { const e = $('#' + id); if (e) e.textContent = v; }; s('sTm', t); s('lTime', t); s('lDate', ds); s('nTime', t); s('nDate', ds); s('wClock', t); s('wDate', ds);
}
