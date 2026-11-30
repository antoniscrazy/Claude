/* =====================================================================
   core.js — Fenster, Home, App-Umschalter und der Gesten-Arbiter
   ===================================================================== */
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const screen = $('#screen');
let SC = 1;                                          // Skalierung des simulierten Geräts
const pt = (e) => { const r = screen.getBoundingClientRect(); return { x: (e.clientX - r.left) / SC, y: (e.clientY - r.top) / SC }; };
const rectOf = (e) => { const s = screen.getBoundingClientRect(), r = e.getBoundingClientRect(); return { x: (r.left - s.left) / SC, y: (r.top - s.top) / SC, w: r.width / SC, h: r.height / SC }; };
const S = { mode: 'home', locked: false };            // 'home' | 'app' | 'switcher' | 'lock' | 'gesture' | 'anim'
const PANELS = {};                                    // cc, notif, spot (in panels.js)
const APPS = {};                                      // in apps.js
let LOCK = null;                                      // in panels.js
let suppressClick = false;

/* ---------- Icons (eigene Gestaltung) ---------- */
let gid = 0;
const META = {
  notes: ['Notizen', '#ffd86b', '#ff9f43', '<path d="M19 21h22M19 30h22M19 39h13" stroke="#fff" stroke-width="3.4" stroke-linecap="round" fill="none"/>'],
  photos: ['Fotos', '#ff7eb6', '#7a5af8', '<circle cx="24" cy="30" r="11" fill="#fff" opacity=".9"/><circle cx="37" cy="30" r="11" fill="#fff" opacity=".55"/>'],
  options: ['Optionen', '#8e9bb4', '#4a5570', '<path d="M17 24h26M17 37h26" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/><circle cx="25" cy="24" r="5.5" fill="#fff"/><circle cx="36" cy="37" r="5.5" fill="#fff"/>'],
  clock: ['Uhr', '#2b3250', '#10131f', '<circle cx="30" cy="30" r="16" fill="none" stroke="#fff" stroke-width="3"/><path d="M30 21v10l7 4" stroke="#4fd1c5" stroke-width="3" stroke-linecap="round" fill="none"/>'],
  weather: ['Wetter', '#5fd0ff', '#2f7bf5', '<circle cx="24" cy="26" r="8" fill="#ffe27a"/><path d="M22 41a8 8 0 0 1 2-15 10 10 0 0 1 19 3 6.5 6.5 0 0 1-1 12z" fill="#fff"/>'],
  music: ['Musik', '#ff6d7a', '#d11f5a', '<path d="M25 40V20l16-4v20" stroke="#fff" stroke-width="3.2" fill="none" stroke-linejoin="round"/><circle cx="21" cy="40" r="4.5" fill="#fff"/><circle cx="37" cy="36" r="4.5" fill="#fff"/>'],
  maps: ['Karten', '#7be08a', '#1f9d62', '<path d="M30 15a10 10 0 0 0-10 10c0 8 10 20 10 20s10-12 10-20a10 10 0 0 0-10-10z" fill="#fff"/><circle cx="30" cy="25" r="4" fill="#1f9d62"/>'],
  camera: ['Kamera', '#aab2c5', '#5e667c', '<rect x="14" y="21" width="32" height="22" rx="6" fill="#fff"/><circle cx="30" cy="32" r="7" fill="#5e667c"/><circle cx="30" cy="32" r="3.4" fill="#aab2c5"/>'],
  mail: ['Post', '#6ec6ff', '#3558e8', '<rect x="14" y="19" width="32" height="23" rx="5" fill="#fff"/><path d="M16 22l14 11 14-11" stroke="#3558e8" stroke-width="2.8" fill="none" stroke-linejoin="round"/>'],
  chat: ['Chat', '#7af08e', '#14b85a', '<path d="M30 17c-9 0-15 5.500-15 12 0 3.800 2 6.800 5 9l-1 6 7-3.500c1.300.3 2.600.5 4 .5 9 0 15-5.500 15-12S39 17 30 17z" fill="#fff"/>'],
  shop: ['Laden', '#ffc372', '#ff6f3c', '<path d="M17 24h26l-2 18H19z" fill="#fff"/><path d="M24 24c0-9 12-9 12 0" stroke="#fff" stroke-width="3" fill="none"/>'],
  game: ['Spiel', '#b490ff', '#5b2fd0', '<rect x="16" y="16" width="28" height="28" rx="7" fill="#fff"/><circle cx="24" cy="24" r="2.800" fill="#5b2fd0"/><circle cx="36" cy="36" r="2.800" fill="#5b2fd0"/><circle cx="30" cy="30" r="2.800" fill="#5b2fd0"/>'],
};
function iconSVG(id, big) {
  const m = META[id] || META.game, g = 'g' + ++gid;
  return `<svg viewBox="0 0 60 60"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${m[1]}"/><stop offset="1" stop-color="${m[2]}"/></linearGradient></defs><rect width="60" height="60" fill="url(#${g})"/>${m[3]}</svg>`;
}
const mkIcon = (id) => { const d = el('div', 'ico', iconSVG(id)); d.dataset.app = id; return d; };

/* =====================================================================
   Fenster: Pose = Mittelpunkt, Skalierung, Radius, Deckkraft, Zuschnitt (Icon-Quadrat)
   ===================================================================== */
const FULL = { cx: W / 2, cy: H / 2, sc: 1, r: R_SCR, o: 1, k: 0 };
class Win {
  constructor(id) {
    this.id = id; this.name = META[id] ? META[id][0] : id;
    this.el = el('div', 'win'); this.wc = el('div', 'wc'); this.cover = el('div', 'wcover', iconSVG(id)); this.cover.style.background = `linear-gradient(135deg,${META[id][1]},${META[id][2]})`;
    this.el.append(this.wc, this.cover); $('#apps').appendChild(this.el);
    const u = () => this.render();
    this.cx = new Spring(W / 2, u, 0.05); this.cy = new Spring(H / 2, u, 0.05); this.sc = new Spring(1, u, 0.0005);
    this.r = new Spring(R_SCR, u, 0.05); this.o = new Spring(0, u, 0.002); this.k = new Spring(0, u, 0.002);
    this.trk = { cx: new Tracker(), cy: new Tracker(), sc: new Tracker() }; this.slot = new Spring(0, () => layoutCards(), 0.001);
    this.app = APPS[id] || APPS.__gen; this.app.build(this.wc, this);
    this.render();
  }
  render() {
    const sc = Math.max(0.02, this.sc.x), k = clamp(this.k.x, 0, 1), crop = ((H - W) / 2) * k, o = clamp(this.o.x, 0, 1);
    this.el.style.display = o < 0.004 ? 'none' : 'block';
    this.el.style.transform = `translate3d(${this.cx.x - W / 2}px,${this.cy.x - H / 2}px,0) scale(${sc})`;
    this.el.style.clipPath = `inset(${crop}px 0 ${crop}px 0 round ${Math.max(0, this.r.x) / sc}px)`;
    this.el.style.opacity = o; this.cover.style.opacity = clamp(k * 1.25 - 0.1, 0, 1);
    this.wc.style.pointerEvents = (k > 0.01 || sc < 0.97 || S.mode === 'switcher') ? 'none' : 'auto';
    markDirty(homeFx);
  }
  pose() { return { cx: this.cx.x, cy: this.cy.x, sc: this.sc.x, r: this.r.x, o: this.o.x, k: this.k.x }; }
  set(p) { for (const n of ['cx', 'cy', 'sc', 'r', 'o', 'k']) if (p[n] != null) this[n].set(p[n]); }
  /** aktuell sichtbaren Zustand übernehmen (laufende Animationen anhalten, Position bleibt) */
  grab() { const v = {}; for (const n of ['cx', 'cy', 'sc', 'r', 'o', 'k']) v[n] = this[n].grab(); return v; }
  drive(p) { for (const n of ['cx', 'cy', 'sc', 'r', 'o', 'k']) if (p[n] != null) { const s = this[n]; s.x = p[n]; s.t = p[n]; s.v = 0; s.touch(); } const t = now(); this.trk.cx.add(t, this.cx.x); this.trk.cy.add(t, this.cy.x); this.trk.sc.add(t, this.sc.x); }
  visVel() { return { cx: this.trk.cx.vel().x, cy: this.trk.cx === undefined ? 0 : this.trk.cy.vel().x, sc: this.trk.sc.vel().x }; }
  /** animiert alle Kanäle zur Zielpose; Position und Tempo bleiben erhalten */
  go(p, o = {}) {
    const om = o.om || CFG.panel.omega * 0.9, ze = o.ze == null ? 0.92 : o.ze, v = o.v || {};
    if (CFG.reduced) { this.set({ ...p, o: this.o.x }); this.o.to(p.o, { om: 30, ze: 1, cb: o.cb }); return; }
    const names = ['cx', 'cy', 'sc', 'r', 'o', 'k']; let n = names.length;
    const done = o.cb ? () => { if (--n === 0) o.cb(); } : null;
    for (const nm of names) { const s = this[nm]; s.to(p[nm] != null ? p[nm] : s.x, { om: nm === 'o' ? om * 1.3 : om, ze: nm === 'o' ? 1 : ze, v: v[nm] != null ? v[nm] : (nm === 'o' || nm === 'r' || nm === 'k' ? 0 : s.v), cb: done, rm: false }); }
  }
}
const wins = new Map(); let mru = [], fwd = [];         // mru[0] = vorderste App
const getWin = (id) => { let w = wins.get(id); if (!w) { w = new Win(id); wins.set(id, w); } return w; };
const front = () => (mru.length ? wins.get(mru[0]) : null);
function iconPose(id) {
  const e = $(`#home [data-app="${id}"]`);
  if (e) { const pg = e.closest('.page'); if (pg && home.pager) home.pager.set(+pg.dataset.i * W); const r = rectOf(e); return { cx: r.x + r.w / 2, cy: r.y + r.h / 2, sc: r.w / W, r: r.w * 0.225, o: 1, k: 1 }; }
  return { cx: W / 2, cy: H * 0.7, sc: 60 / W, r: 13.5, o: 1, k: 1 };
}
/* Das Home-Bild reagiert auf die Fensterabdeckung (Tiefenwechsel) */
function homeFx() {
  let cover = 0; for (const w of wins.values()) if (w.o.x > 0.01) cover = Math.max(cover, clamp((w.sc.x - 0.3) / 0.7, 0, 1) * clamp(w.o.x, 0, 1));
  const h = $('#home'), f = CFG.reduced ? 0 : cover;
  h.style.transform = `scale(${1 - 0.07 * f})`; h.style.filter = f > 0.01 ? `brightness(${1 - 0.5 * f})` : '';
  h.style.visibility = cover > 0.995 && S.mode === 'app' ? 'hidden' : 'visible';
}

/* ---------- App öffnen / schließen ---------- */
function openApp(id, from) {
  if (!['home', 'switcher'].includes(S.mode) && !from) return;
  const w = getWin(id); const hadFront = front(); mru = [id, ...mru.filter((x) => x !== id)]; fwd = []; zOrder();
  const p0 = iconPose(id);
  if (S.mode === 'home' || !w.o.x) { w.set({ ...p0 }); }
  S.mode = 'anim'; setStatusApp(w.name);
  w.go({ ...FULL }, { om: 15, ze: 0.9, cb: () => { if (front() === w) S.mode = 'app'; homeFx(); } });
  if (S.mode === 'anim') S.mode = 'app';
  $('#hb').style.opacity = 0.9;
}
function goHome(w, vel) {
  S.mode = 'anim'; setStatusApp('');
  w.go(iconPose(w.id), { om: 15, ze: 0.92, v: vel, cb: () => { w.set({ ...iconPose(w.id), o: 0 }); S.mode = 'home'; homeFx(); } });
  // beim Rückflug blendet das Fenster erst am Ende zum Symbol aus
  w.o.to(1, { om: 20, ze: 1, rm: false });
}
function zOrder() { mru.forEach((id, i) => { wins.get(id).el.style.zIndex = 100 - i; }); }
function setStatusApp(n) { const e = $('#statusApp'); if (e) e.textContent = n || ''; }

/* =====================================================================
   Home: Seiten, Dock, Spotlight-Eintritt, Ordner
   ===================================================================== */
const home = { pager: null, dots: [] };
const cxOf = (c) => 57 + c * 93, cyOf = (r) => 138 + r * 100;
const P1 = [['notes', 0, 0], ['photos', 1, 0], ['options', 2, 0], ['clock', 3, 0], ['weather', 0, 1], ['maps', 1, 1], ['game', 2, 1], ['shop', 3, 1], ['music', 0, 2], ['camera', 1, 2]];
const P2 = [['mail', 0, 0], ['chat', 1, 0], ['shop', 2, 0], ['game', 3, 0], ['weather', 0, 1], ['maps', 1, 1]];
function buildHome() {
  const h = $('#home'); h.innerHTML = '';
  const pages = el('div', 'pages'), track = el('div', 'track'); pages.appendChild(track); track.style.width = W * 4 + 'px'; h.appendChild(pages);
  for (let i = 0; i < 4; i++) { const pg = el('div', 'page'); pg.style.left = i * W + 'px'; pg.dataset.i = i; track.appendChild(pg); }
  const pg = (i) => track.children[i];
  // Seite 0: Heute
  const t0 = pg(0);
  t0.innerHTML = `<div class="widget" style="left:18px;right:18px;top:96px;height:148px"><h4>Heute</h4><div style="font-size:46px;font-weight:700;letter-spacing:-1px" id="wClock">12:00</div><div style="color:var(--ink2);font-size:14px" id="wDate"></div></div>
    <div class="widget" style="left:18px;top:258px;width:168px;height:168px"><h4>Aktivität</h4><svg viewBox="0 0 80 80" width="96" height="96" style="margin:6px auto 0;display:block"><circle cx="40" cy="40" r="32" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="9"/><circle cx="40" cy="40" r="32" fill="none" stroke="#4fd1c5" stroke-width="9" stroke-linecap="round" stroke-dasharray="130 201" transform="rotate(-90 40 40)"/></svg></div>
    <div class="widget" style="right:18px;top:258px;width:168px;height:168px"><h4>Termine</h4><div style="font-size:15px;line-height:1.5">10:30 Entwurf<br><span style="color:var(--ink2)">13:00 Mittag</span><br><span style="color:var(--ink2)">16:15 Review</span></div></div>
    <div class="widget" style="left:18px;right:18px;top:440px;height:118px"><h4>Musik</h4><div style="font-size:17px;font-weight:600">Nachtfahrt</div><div style="color:var(--ink2);font-size:13px">Demo-Titel · 2:41</div><div style="height:4px;border-radius:2px;background:rgba(255,255,255,.2);margin-top:14px"><div style="width:42%;height:100%;border-radius:2px;background:#fff"></div></div></div>`;
  // Seite 1 + 2: Symbole
  const place = (page, list) => list.forEach(([id, c, r]) => {
    const i = mkIcon(id); i.style.left = cxOf(c) - 30 + 'px'; i.style.top = cyOf(r) - 30 + 'px'; i.addEventListener('click', () => { if (suppressClick) return; openApp(id, i); });
    page.appendChild(i); const l = el('div', 'lbl', META[id][0]); l.style.left = cxOf(c) - 30 + 'px'; l.style.top = cyOf(r) + 34 + 'px'; page.appendChild(l);
  });
  place(pg(1), P1); place(pg(2), P2);
  // Ordner "Extras" auf Seite 1
  const f = el('div', 'ico', ''); f.dataset.folder = 1; f.style.cssText = `left:${cxOf(2) - 30}px;top:${cyOf(2) - 30}px;background:var(--glass);box-shadow:var(--rim);display:grid;grid-template-columns:1fr 1fr 1fr;gap:3px;padding:7px`;
  ['mail', 'chat', 'shop', 'game', 'weather', 'maps'].forEach((id) => { const m = el('div', '', iconSVG(id)); m.style.cssText = 'border-radius:4px;overflow:hidden;aspect-ratio:1'; f.appendChild(m); });
  pg(1).appendChild(f); const fl = el('div', 'lbl', 'Extras'); fl.style.left = cxOf(2) - 30 + 'px'; fl.style.top = cyOf(2) + 34 + 'px'; pg(1).appendChild(fl);
  f.addEventListener('click', () => { if (!suppressClick) openFolder(f); });
  // Seite 3: App-Mediathek
  const t3 = pg(3); const sb = el('div', 'glass', '<span style="opacity:.7">Mediathek durchsuchen</span>'); sb.style.cssText = 'position:absolute;left:18px;right:18px;top:92px;height:44px;border-radius:22px;display:flex;align-items:center;justify-content:center;font-size:15px'; t3.appendChild(sb);
  [['Vorschläge', ['notes', 'photos', 'clock', 'camera']], ['Neu', ['music', 'maps', 'game', 'shop']], ['Kommunikation', ['mail', 'chat', 'weather', 'notes']], ['Kreativ', ['photos', 'camera', 'music', 'game']]].forEach(([n, ids], i) => {
    const tile = el('div', 'libtile'); tile.style.left = 18 + (i % 2) * 193 + 'px'; tile.style.top = 156 + ((i / 2) | 0) * 192 + 'px';
    ids.forEach((id) => { const m = mkIcon(id); m.addEventListener('click', () => { if (!suppressClick) openApp(id, m); }); tile.appendChild(m); }); t3.appendChild(tile);
    const l = el('div', 'lbl', n); l.style.left = 18 + (i % 2) * 193 + 40 + 'px'; l.style.top = 156 + ((i / 2) | 0) * 192 + 170 + 'px'; l.style.width = '100px'; t3.appendChild(l);
  });
  // Dock, Punkte, Suchpille
  const dock = el('div', 'dock'); h.appendChild(dock);
  ['chat', 'mail', 'music', 'camera'].forEach((id, i) => { const ic = mkIcon(id); ic.style.left = 17 + i * 84 + 'px'; ic.style.top = '17px'; ic.addEventListener('click', () => { if (!suppressClick) openApp(id, ic); }); dock.appendChild(ic); });
  const dots = el('div', 'dots', '<i></i><i></i><i></i><i></i>'); h.appendChild(dots); home.dots = [...dots.children];
  const sp = el('div', 'searchpill', '<svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><circle cx="6" cy="6" r="4.5"/><path d="M9.5 9.5L13 13"/></svg>Suchen'); h.appendChild(sp); home.pill = sp;
  sp.addEventListener('click', () => { if (!suppressClick) PANELS.spot.openTo(); }); sp.setAttribute('aria-label', 'Suche öffnen');
  // Pager
  home.track = track;
  home.pager = new Scroller({
    axis: 'x', rubber: CFG.rubber.page, max: () => W * 3, pos: W,
    snap: (pos, v, start) => { const sp0 = Math.round(start / W); return clamp(Math.round((pos + v * CFG.project) / W), Math.max(0, sp0 - 1), Math.min(3, sp0 + 1)) * W; },
    render: (pos) => { track.style.transform = `translate3d(${-pos}px,0,0)`; const n = clamp(Math.round(pos / W), 0, 3); home.dots.forEach((d, i) => d.classList.toggle('on', i === n)); dots.style.opacity = clamp(1 - (pos - 2 * W) / (W * 0.7), 0.0, 1); home.pill.style.opacity = clamp(1 - (pos - 2 * W) / (W * 0.7), 0, 1) * clamp(1 - Math.abs(pos - W * 2) / (W * 2), 0, 1) + 0; },
  });
  home.pager.set(W);
  // Rechtsklick/langer Druck auf Symbole: kleines Kontextmenü am Ursprungsort
  $('#home').addEventListener('contextmenu', (e) => e.preventDefault());
}
/* Ordner: wächst aus seinem Symbol */
const EXP = { open: false, node: null };
function openExpander(src, w, h, html, onBuilt) {
  if (EXP.open) return; EXP.open = true;
  const layer = $('#exp'), dim = el('div', 'dimlayer'), box = el('div', 'xp'), xc = el('div', 'xc', html); box.appendChild(xc); layer.append(dim, box); layer.style.pointerEvents = 'auto';
  const s = rectOf(src); const tx = (W - w) / 2, ty = Math.max(80, (H - h) / 2 - 40);
  const sx = new Spring(s.x, up, 0.05), sy = new Spring(s.y, up, 0.05), sw = new Spring(s.w, up, 0.05), sh = new Spring(s.h, up, 0.05), sr = new Spring(14, up, 0.05), sp = new Spring(0, up, 0.001);
  function up() { box.style.cssText = `left:${sx.x}px;top:${sy.x}px;width:${sw.x}px;height:${sh.x}px;border-radius:${sr.x}px`; dim.style.opacity = clamp(sp.x, 0, 1) * 0.5; xc.style.opacity = clamp((sp.x - 0.45) / 0.4, 0, 1); xc.style.transform = `scale(${lerp(0.94, 1, clamp(sp.x, 0, 1))})`; }
  const go = (to, cb) => { const o = { om: 17, ze: 0.88 }; sx.to(to ? tx : s.x, o); sy.to(to ? ty : s.y, o); sw.to(to ? w : s.w, o); sh.to(to ? h : s.h, o); sr.to(to ? 34 : 14, o); sp.to(to ? 1 : 0, { om: 17, ze: 1, cb }); };
  up(); go(true); EXP.node = { close() { go(false, () => { layer.innerHTML = ''; layer.style.pointerEvents = 'none'; EXP.open = false; EXP.node = null; }); } };
  dim.addEventListener('pointerdown', () => EXP.node && EXP.node.close()); if (onBuilt) onBuilt(xc, EXP.node);
}
function openFolder(src) {
  openExpander(src, 300, 300, '<div style="font-size:16px;font-weight:600;text-align:center;margin-bottom:14px">Extras</div><div class="fg" style="display:grid;grid-template-columns:repeat(3,1fr);gap:18px 10px"></div>', (xc, node) => {
    const g = $('.fg', xc); ['mail', 'chat', 'shop', 'game', 'weather', 'maps'].forEach((id) => { const c = el('div', ''); c.style.cssText = 'text-align:center;font-size:11px'; const i = mkIcon(id); i.style.position = 'relative'; i.style.margin = '0 auto 5px'; c.append(i, document.createTextNode(META[id][0])); i.addEventListener('click', () => { node.close(); setTimeout(() => openApp(id, src), 120); }); g.appendChild(c); });
  });
}

/* =====================================================================
   App-Umschalter
   ===================================================================== */
const SW = { on: false, scroller: null, bg: null, labels: new Map() };
const cardW = () => W * CFG.switcher.cardW, cardStep = () => cardW() + CFG.switcher.gap;
const cardPose = (slot, pos) => ({ cx: W / 2 - slot * cardStep() + pos, cy: H * 0.5 - 14, sc: CFG.switcher.cardW, r: 26, o: 1, k: 0 });
function swMax() { return Math.max(0, (mru.length - 1) * cardStep()); }
function layoutCards() {
  if (!SW.on) return;
  mru.forEach((id, i) => { const w = wins.get(id); if (!w || w.dying) return; if (w.drag) return; const p = cardPose(w.slot.x, SW.scroller.pos); w.cx.x = p.cx; w.cx.t = p.cx; w.cx.touch(); placeLabel(w); });
}
function placeLabel(w) { const l = SW.labels.get(w.id); if (!l) return; l.style.transform = `translate3d(${w.cx.x - cardW() / 2 + 4}px,${w.cy.x - (H * CFG.switcher.cardW) / 2 - 34}px,0)`; l.style.opacity = clamp(w.o.x, 0, 1) * clamp((w.sc.x - 0.3) / 0.28, 0, 1); }
function enterSwitcher(vel) {
  if (!mru.length) { S.mode = 'home'; return; }
  S.mode = 'anim'; SW.on = true; setStatusApp('');
  if (!SW.scroller) SW.scroller = new Scroller({ axis: 'x', rubber: CFG.rubber.page, max: swMax, render: () => layoutCards(), snap: (pos, v, start) => { const st = cardStep(); const sp0 = Math.round(start / st); return clamp(Math.round((pos + v * CFG.project) / st), Math.max(0, sp0 - 2), Math.min(mru.length - 1, sp0 + 2)) * st; } });
  SW.scroller.set(0); $('#swlbls').innerHTML = ''; SW.labels.clear();
  mru.forEach((id, i) => { const w = wins.get(id); w.slot.set(i); w.dying = false; w.drag = 0; const l = el('div', 'swlbl'); l.appendChild(mkIcon(id)); l.appendChild(document.createTextNode(w.name)); $('#swlbls').appendChild(l); SW.labels.set(id, l); });
  if (!SW.bg) SW.bg = new Spring(0, () => { $('#swbg').style.opacity = clamp(SW.bg.x, 0, 1); }, 0.002);
  SW.bg.to(1, { om: 16, ze: 1 });
  let n = mru.length;
  mru.forEach((id, i) => { const w = wins.get(id), tp = cardPose(i, 0); const was = w.o.x > 0.5; if (!was) w.set({ ...tp, o: 0, cx: tp.cx + 30 });
    w.go(tp, { om: 15, ze: 0.9, v: i === 0 ? vel : undefined, cb: () => { if (--n === 0) { S.mode = 'switcher'; } } }); });
  $('#hb').style.opacity = 0.9; markDirty(() => mru.forEach((id) => placeLabel(wins.get(id))));
  onFrame(function keep() { mru.forEach((id) => placeLabel(wins.get(id))); if (!SW.on) { hooks.delete(keep); } });
}
function leaveSwitcherUI() { SW.on = false; SW.bg.to(0, { om: 18, ze: 1 }); SW.labels.forEach((l) => (l.style.opacity = 0)); }
function exitSwitcherTo(id) {
  if (!SW.on) return; leaveSwitcherUI(); S.mode = 'anim'; const w = wins.get(id);
  mru = [id, ...mru.filter((x) => x !== id)]; zOrder(); setStatusApp(w.name);
  mru.slice(1).forEach((x) => { const o = wins.get(x); o.go({ ...o.pose(), o: 0 }, { om: 20, ze: 1 }); });
  w.go({ ...FULL }, { om: 15, ze: 0.92, cb: () => { S.mode = 'app'; homeFx(); } });
}
function exitSwitcherHome() {
  if (!SW.on) return; leaveSwitcherUI(); S.mode = 'anim'; setStatusApp('');
  let n = mru.length; mru.forEach((id) => { const w = wins.get(id), p = w.pose(); w.go({ ...p, sc: p.sc * 0.7, cy: p.cy + 40, o: 0 }, { om: 16, ze: 1, cb: () => { if (--n === 0) { S.mode = 'home'; homeFx(); } } }); });
}
function killCard(w, vy) {
  w.dying = true; w.drag = 0; mru = mru.filter((x) => x !== w.id); wins.delete(w.id);
  w.go({ ...w.pose(), cy: -H * 0.4, o: 0 }, { om: 15, ze: 1, v: { cy: clamp(vy, -3000, 0) }, cb: () => { w.el.remove(); } });
  const l = SW.labels.get(w.id); if (l) l.style.opacity = 0; SW.labels.delete(w.id);
  mru.forEach((id, i) => wins.get(id).slot.to(i, { om: 16, ze: 1 }));
  const m = swMax(); if (SW.scroller.pos > m) SW.scroller.moveTo(m);
  if (!mru.length) setTimeout(exitSwitcherHome, 200);
}

/* =====================================================================
   Gesten-Arbiter: Startzone + Richtung + UI-Zustand → genau ein Handler
   ===================================================================== */
const G = { c: null };
const zoneOf = (p) => (p.y < CFG.edge.top ? (p.x > W * CFG.edge.topSplit ? 'tr' : 'tm') : p.y > H - CFG.edge.bottom ? 'b' : p.x < CFG.edge.back ? 'l' : 'mid');
function onDown(e) {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  if (G.c) return;
  if (EXP.open) return;
  const p = pt(e), z = zoneOf(p), claim = e.target.closest('[data-claim]');
  const grabbing = [PANELS.cc, PANELS.notif, PANELS.spot].some((P) => P && P.busy());
  if (grabbing) e.stopPropagation();
  if (!grabbing && claim && z === 'mid') return;                                // Inhalte mit eigener Geste (Slider, Listen, Karten …)
  if (!grabbing && claim && claim.dataset.claim === 'all') return;
  const c = { id: e.pointerId, x0: p.x, y0: p.y, z, tr: new Tracker(), h: null, dead: false, ox: 0, oy: 0, tx: 0, ty: 0 };
  c.tr.add(e.timeStamp / 1000, p.x, p.y); G.c = c; suppressClick = false;
  addEventListener('pointermove', onMove, { passive: false }); addEventListener('pointerup', onUp); addEventListener('pointercancel', onCancel); addEventListener('blur', onCancel);
}
function onMove(e) {
  const c = G.c; if (!c || e.pointerId !== c.id) return;
  const p = pt(e); c.tr.add(e.timeStamp / 1000, p.x, p.y); c.tx = p.x - c.x0; c.ty = p.y - c.y0;
  if (!c.h) {
    if (c.dead || Math.hypot(c.tx, c.ty) < CFG.slop) return;
    const h = pick(c, c.tx, c.ty); if (!h) { c.dead = true; return; }
    c.h = h; c.ox = p.x; c.oy = p.y; suppressClick = true; if (h.start) h.start(c); return;
  }
  e.preventDefault(); c.h.move(p.x - c.ox, p.y - c.oy, c, e);
}
function finish(cancel) {
  const c = G.c; if (!c) return; removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onCancel); removeEventListener('blur', onCancel);
  G.c = null; if (c.h) { const v = cancel ? { x: 0, y: 0 } : c.tr.vel(); c.h.end(v.x, v.y, c, cancel); } setTimeout(() => { suppressClick = false; }, 30);
}
const onUp = (e) => { if (G.c && e.pointerId === G.c.id) finish(false); };
const onCancel = () => finish(true);
screen.addEventListener('pointerdown', onDown, true);
screen.addEventListener('click', (e) => { if (suppressClick) { e.stopPropagation(); e.preventDefault(); } }, true);

const openPanel = () => [PANELS.cc, PANELS.notif, PANELS.spot].find((P) => P && P.isOpen());
function pick(c, dx, dy) {
  const vert = Math.abs(dy) > Math.abs(dx), down = dy > 0, up = dy < 0;
  for (const P of [PANELS.cc, PANELS.notif, PANELS.spot]) if (P && P.busy()) return new PanelDrag(P);            // laufende Bewegung übernehmen
  const op = openPanel();
  if (op) { if ((c.z === 'b' || c.y0 > H * (1 - CFG.edge.closeFrac)) && up && vert) return new PanelDrag(op); if (op === PANELS.cc && vert && c.z === 'mid') return new GroupDrag(); if (op === PANELS.spot && up && vert && c.z === 'mid') return new PanelDrag(op); return null; }
  if (S.mode === 'lock') {
    if (c.z === 'tr' && down && vert) return new PanelDrag(PANELS.cc, true);
    if (c.z === 'tm' && down && vert) return new PanelDrag(PANELS.notif, true);
    if (up && vert && (c.z === 'b' || (c.z === 'mid' && !c.claimedList))) return LOCK.unlockDrag(c);
    return null;
  }
  if (c.z === 'tr' && down && vert) return new PanelDrag(PANELS.cc, true);
  if (c.z === 'tm' && down && vert) return new PanelDrag(PANELS.notif, true);
  if (S.mode === 'home') {
    if (c.z === 'b' && up && vert) return mru.length ? new HomeEdge() : null;
    if (c.z === 'mid' || c.z === 'l') { if (!vert) return new PagerDrag(); if (down && c.y0 > CFG.edge.midTop && c.y0 < H - CFG.edge.midBottom) return new PanelDrag(PANELS.spot, true); }
    return null;
  }
  if (S.mode === 'app') {
    if (c.z === 'b') return new HomeEdge();
    if (c.z === 'l' && dx > 0 && !vert) { const w = front(); return w && w.app && w.app.canBack && w.app.canBack(w) ? new BackDrag(w) : null; }
    return null;
  }
  if (S.mode === 'switcher') return new SwitcherDrag(c, dx, dy);
  return null;
}

/* ---------- Handler: Systempanels ---------- */
class PanelDrag {
  constructor(P, fresh) { this.P = P; this.fresh = fresh; }
  start() { this.P.begin(); }
  move(dx, dy, c) { this.P.drag(dy, now()); }
  end(vx, vy, c, cancel) { this.P.release(); }
}
/* ---------- Handler: Home-Seiten ---------- */
class PagerDrag {
  start() { home.pager.begin(); }
  move(dx) { home.pager.to(-dx, now()); }
  end() { home.pager.end(); }
}
/* ---------- Handler: unterer Rand (Home / Umschalter / Schnellwechsel), mit Umlenken ---------- */
class HomeEdge {
  start(c) {
    this.fw = front(); this.fromHome = !this.fw;
    mru.forEach((id) => wins.get(id).grab());
    this.m = Math.abs(c.tx) > Math.abs(c.ty) * 1.4 && -c.ty < 24 ? 'h' : 'v'; S.mode = 'gesture'; this.n = null; this.pause = 0; this.vis = new Tracker();
    if (this.fw) { this.base = this.fw.pose(); this.fw.drive(this.base); }
    if (this.fromHome) { this.prev = mru.map((id) => wins.get(id)); }
  }
  neighbor(dx) { return dx > 0 ? (mru[1] ? wins.get(mru[1]) : null) : (fwd.length ? wins.get(fwd[fwd.length - 1]) : null); }
  move(dx, dy, c) {
    const up = -dy, w = this.fw; if (!w) { this.homeRise(up); return; }
    if (this.m === 'v' && up < 26 && Math.abs(dx) > 30 && Math.abs(dx) > up * 1.8) this.m = 'h';
    else if (this.m === 'h' && up > 70 && up > Math.abs(dx) * 0.75) this.m = 'v';
    if (this.m === 'h') this.quick(dx, dy); else this.vertical(dx, up);
  }
  homeRise(up) { /* vom Home-Bildschirm: nur Vorschau, Entscheidung beim Loslassen */ this.rise = up; }
  vertical(dx, up) {
    const w = this.fw, t = (up / (H * 0.36)), g = clamp(t, 0, 1);
    const sc = up < H * 0.36 ? lerp(1, CFG.switcher.cardW, smooth(g)) : lerp(CFG.switcher.cardW, 0.34, clamp((up - H * 0.36) / (H * 0.4), 0, 1));
    const cy = H / 2 - Math.min(up, H * 0.36) * 0.62 - Math.max(0, up - H * 0.36) * 0.95 + (1 - smooth(g)) * 0;
    const cx = W / 2 + dx * 0.7 * (1 - 0.3 * g), r = lerp(R_SCR, 28, smooth(g));
    w.drive({ cx, cy, sc, r, o: 1, k: 0 });
    // Pause erkennen: beim deutlichen Abbremsen erscheinen die Nachbarkarten
    this.vis.add(now(), cy, 0); const sp = Math.abs(this.vis.vel().x);
    const target = up > CFG.home.minUp * 0.7 ? clamp(1 - sp / CFG.home.vPause, 0, 1) : 0; this.pause = lerp(this.pause, target, 0.35);
    const nb = mru[1] ? wins.get(mru[1]) : null;
    if (nb) { const o = this.pause * smooth((up - 40) / 60) * 0.95; if (o > 0.01) { nb.drive({ cx: cx - cardStep(), cy: cy, sc: Math.max(sc, CFG.switcher.cardW) * 1, r: 26, o, k: 0 }); } else if (nb.o.x > 0) nb.drive({ o: 0 }); }
  }
  quick(dx, dy) {
    const w = this.fw; const nb = this.neighbor(dx);
    const dxv = nb ? dx : rub(dx, CFG.rubber.page), a = clamp(Math.abs(dxv) / W, 0, 1);
    const sc = lerp(1, 0.9, smooth(a)), r = lerp(R_SCR, 34, smooth(a)); const gap = 30;
    const cx = W / 2 + dxv, cy = H / 2 + Math.min(0, dy) * 0.25;
    w.drive({ cx, cy, sc, r, o: 1, k: 0 });
    if (nb) { const side = dx > 0 ? -1 : 1; nb.drive({ cx: cx + side * (W * sc + gap), cy, sc, r, o: 1, k: 0 }); }
    if (this.n && this.n !== nb) this.n.drive({ o: 0 }); this.n = nb;
  }
  end(vx, vy, c, cancel) {
    const w = this.fw;
    if (!w) { if (-c.ty > 80 && !cancel) enterSwitcher(0); else S.mode = 'home'; return; }
    const nb = this.m === 'h' ? this.neighbor(c.tx) : null, vis = w.visVel();
    if (this.m === 'h') {
      const dx = w.cx.x - W / 2, proj = dx + vx * CFG.project;
      if (nb && Math.abs(proj) > W * CFG.home.quick && !cancel) return this.commitQuick(w, nb, dx > 0 ? 1 : -1);
      w.go({ ...FULL }, { om: CFG.quick.omega, ze: CFG.quick.zeta, v: { cx: vx } });
      if (nb) nb.go({ ...nb.pose(), o: 0, cx: nb.cx.x + (dx > 0 ? -60 : 60) }, { om: 20, ze: 1, cb: () => {} });
      S.mode = 'app'; return;
    }
    const up = -c.ty, vyUp = -vy, speed = Math.hypot(vx, vy), proj = up + vyUp * CFG.project;
    const v = { cy: vis.cy, sc: vis.sc, cx: vis.cx };
    if (!cancel && (vyUp > CFG.home.vFast || proj > H * CFG.home.projHome)) { this.hideNeighbors(); goHome(w, v); return; }
    if (!cancel && (up >= CFG.home.minUp || proj >= CFG.home.minUp) && vyUp > -300) { enterSwitcher(0); return; }
    this.hideNeighbors(); w.go({ ...FULL }, { om: CFG.panel.omega, ze: 0.95, v, cb: () => { S.mode = 'app'; } });
  }
  hideNeighbors() { mru.slice(1).forEach((id) => { const n = wins.get(id); if (n.o.x > 0) n.go({ ...n.pose(), o: 0 }, { om: 20, ze: 1 }); }); }
  commitQuick(w, nb, dir) {
    if (dir > 0) { fwd.push(w.id); mru = [nb.id, ...mru.filter((x) => x !== nb.id)]; } else { fwd.pop(); mru = [nb.id, ...mru.filter((x) => x !== nb.id)]; }
    zOrder(); setStatusApp(nb.name); const side = dir > 0 ? 1 : -1; const vv = {};
    w.go({ ...w.pose(), cx: W / 2 + side * (W * 0.9 + 30), o: 0 }, { om: CFG.quick.omega, ze: 1 });
    nb.go({ ...FULL }, { om: CFG.quick.omega, ze: CFG.quick.zeta, cb: () => { S.mode = 'app'; } });
  }
}
/* ---------- Handler: Rückwärts-Wischen (Navigationsstapel) ---------- */
class BackDrag {
  constructor(w) { this.w = w; }
  start() { this.w.app.backBegin(this.w); }
  move(dx) { this.w.app.backMove(this.w, dx); }
  end(vx, vy, c, cancel) { this.w.app.backEnd(this.w, vx, cancel); }
}
/* ---------- Handler: Umschalter (Blättern, Karte schließen, Antippen) ---------- */
class SwitcherDrag {
  constructor(c, dx, dy) {
    this.axis = null; const p = { x: c.x0, y: c.y0 };
    this.card = [...mru].map((id) => wins.get(id)).find((w) => { const s = w.sc.x, hw = (W * s) / 2, hh = (H * s) / 2; return Math.abs(p.x - w.cx.x) < hw && Math.abs(p.y - w.cy.x) < hh && w.o.x > 0.3; }) || null;
    if (c.z === 'b' && dy < 0 && Math.abs(dy) > Math.abs(dx)) this.axis = 'home';
    else this.axis = this.card && dy < 0 && Math.abs(dy) > Math.abs(dx) * 1.1 ? 'close' : 'scroll';
  }
  start(c) {
    if (this.axis === 'scroll') SW.scroller.begin();
    if (this.axis === 'close') { this.card.grab(); this.card.drag = 1; this.by = this.card.cy.x; this.ctr = new Tracker(); }
    if (this.axis === 'home') { this.hp = 0; }
  }
  move(dx, dy, c) {
    if (this.axis === 'scroll') { SW.scroller.to(dx, now()); const nb = Math.abs(c.ty) > Math.abs(c.tx) * 1.2 && c.ty < -40 && this.card; if (nb && Math.abs(dx) < 14 && Math.abs(c.tx) < 14) { /* wechselt zu close */ } }
    if (this.axis === 'close') { const w = this.card, d = Math.min(dy, rub(dy, 60)); w.cy.x = this.by + d; w.cy.t = w.cy.x; w.o.x = clamp(1 + Math.min(0, d) / 460, 0.3, 1); w.o.t = w.o.x; this.ctr.add(now(), d); w.cy.touch(); w.o.touch(); }
    if (this.axis === 'home') { this.hp = -dy; const g = clamp(this.hp / 260, 0, 1); mru.forEach((id) => { const w = wins.get(id); w.sc.x = lerp(CFG.switcher.cardW, 0.5, g); w.sc.t = w.sc.x; w.sc.touch(); }); }
  }
  end(vx, vy, c, cancel) {
    if (this.axis === 'scroll') { if (!c.h || Math.hypot(c.tx, c.ty) < CFG.slop) return; SW.scroller.end(); return; }
    if (this.axis === 'close') {
      const w = this.card, up = -(w.cy.x - this.by), v = this.ctr.vel().x;
      if (!cancel && (up > CFG.switcher.closeDist || -v > CFG.switcher.closeV)) { killCard(w, v); return; }
      w.drag = 0; w.cy.to(this.by, { om: 17, ze: 1, v }); w.o.to(1, { om: 17, ze: 1 }); return;
    }
    if (this.axis === 'home') { if (!cancel && (this.hp > 90 || -vy > 700)) exitSwitcherHome(); else mru.forEach((id) => wins.get(id).sc.to(CFG.switcher.cardW, { om: 17, ze: 1 })); }
  }
}
/* Tippen im Umschalter: Karte öffnen / Hintergrund → Home */
screen.addEventListener('click', (e) => {
  if (S.mode !== 'switcher' || suppressClick) return;
  const p = pt(e); const w = [...mru].map((id) => wins.get(id)).find((x) => Math.abs(p.x - x.cx.x) < (W * x.sc.x) / 2 && Math.abs(p.y - x.cy.x) < (H * x.sc.x) / 2);
  if (w) exitSwitcherTo(w.id); else exitSwitcherHome();
});
