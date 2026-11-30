/* =====================================================================
   AppleOS · os.js — iPadOS-Shell: Sperrbildschirm, Homescreen, App-Fenster,
   Gesten (Home-Wisch, Entsperren, App-Wechsler), Statusleiste
   ===================================================================== */
window.AOS = window.AOS || {};
(function (A) {
  const W = 1210, H = 834, ICON_R = 15.7, SCR_R = 24;
  const { clamp, lerp, rub, CFG } = A;
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const $ = (s) => document.querySelector(s);
  A.W = W; A.H = H;

  /* ----- Konfiguration (einfach anpassen) ----- */
  A.config = { lockFooter: '', battery: 28, dnd: true };
  A.apps = {};
  A.registerApp = (d) => { A.apps[d.id] = d; };
  const NAMES = { files: 'Dateien', reminders: 'Erinnerungen', maps: 'Karten', photos: 'Fotos', camera: 'Kamera', settings: 'Einstellungen', safari: 'Safari', weather: 'Wetter', clock: 'Uhr', calculator: 'Rechner', notes: 'Notizen', music: 'Musik', mail: 'Mail', calendar: 'Kalender', store: 'App Store',
    messages: 'Nachrichten', facetime: 'FaceTime', contacts: 'Kontakte', tips: 'Tipps', translate: 'Übersetzen', magnifier: 'Lupe', shortcuts: 'Kurzbefehle', books: 'Bücher', podcasts: 'Podcasts', tv: 'TV', stocks: 'Aktien', voice: 'Sprachmemos', health: 'Health' };
  A.NAMES = NAMES;
  const nameOf = (id) => (A.apps[id] && A.apps[id].name) || NAMES[id] || id;

  let screen, homeEl, appsEl, switcherEl, lockEl, lockUI, lockBg, pager, track, dotsEl;
  let mode = 'lock', active = null, order = [];
  const wins = new Map();

  /* ============================ Hilfen ============================ */
  function rectOf(e) {
    const s = screen.getBoundingClientRect(), r = e.getBoundingClientRect(), k = s.width / W;
    return { x: (r.left - s.left) / k, y: (r.top - s.top) / k, w: r.width / k, h: r.height / k };
  }
  function fit() {
    const dev = $('#device'), bare = document.body.classList.contains('bare'), bz = bare ? 0 : 22, pad = bare ? 0 : 26;
    const k = Math.min((innerWidth - pad * 2) / (W + bz * 2), (innerHeight - pad * 2) / (H + bz * 2));
    dev.style.transform = `translate(-50%,-50%) scale(${k})`; A.scale = k;
  }
  /* ============================ Statusleiste ============================ */
  const SVG = { moon: A.sym('moon.fill', 14), rot: A.sym('lock.rotation', 17), wifi: A.sym('wifi.dim', 19) };
  function buildStatus() {
    const sb = $('#statusbar');
    sb.innerHTML = `<div class="l"><span id="sbT"></span><span id="sbD"></span><span id="sbA"></span></div>
      <div class="r">${A.config.dnd ? SVG.moon : ''}${SVG.rot}${SVG.wifi}<div class="batt-wrap"><div class="batt"><i id="bFill"></i><b id="bNum"></b></div></div></div>`;
    setBattery(A.config.battery);
    if (navigator.getBattery) navigator.getBattery().then((b) => { const u = () => setBattery(Math.round(b.level * 100)); u(); b.addEventListener('levelchange', u); }).catch(() => {});
  }
  function setBattery(n) { A.config.battery = n; const f = $('#bFill'), b = $('#bNum'); if (f) { f.style.width = n + '%'; b.textContent = n; } const w = $('#bw'); if (w) w.textContent = n + ' %'; }
  const pad2 = (n) => String(n).padStart(2, '0');
  function dateStr(d) { const p = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'short' }).formatToParts(d), g = (t) => p.find((x) => x.type === t).value; return `${g('weekday')} ${g('day')}. ${g('month')}`; }
  function tick() {
    const d = new Date(), t = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
    $('#sbT').textContent = t; $('#sbD').textContent = dateStr(d);
    const c = $('.lk-clock'); if (c && c.textContent !== t) c.textContent = t;
  }
  function setSbApp(n) { const a = $('#sbA'); if (a) a.textContent = n || ''; }

  /* ============================ Sperrbildschirm ============================ */
  function buildLock() {
    lockEl.innerHTML = `<div class="lk-bg"></div><div class="lk-ui">
      <div class="touchid"><i></i><span>Touch ID</span></div>
      ${A.sym('lock.fill', 22, 'position:absolute;left:50%;top:24px;margin-left:-11px')}
      <div class="lk-hint">Zum Entsperren nach oben streichen</div>
      <div class="lk-clock"></div>
      <div class="lk-dnd">${A.sym('moon.fill', 22)}Nicht stören</div>
      <div class="lk-sup">${A.config.lockFooter}</div>
      <div class="lk-bar"></div></div>`;
    lockUI = lockEl.querySelector('.lk-ui'); lockBg = lockEl.querySelector('.lk-bg');
    if (!A.config.dnd) lockEl.querySelector('.lk-dnd').style.display = 'none';
    const clock = lockEl.querySelector('.lk-clock'), top = 80;
    clock.style.backgroundImage = 'linear-gradient(180deg,rgba(255,255,255,.66),rgba(255,255,255,.24)),url(assets/wallpaper.jpg)';
    clock.style.backgroundSize = `100% 100%,${W * 1.18}px ${H * 1.18}px`;
    clock.style.backgroundPosition = `0 0,${-0.09 * W}px ${-0.09 * H - top}px`;
    lockEl.querySelector('.touchid i').addEventListener('click', () => unlock(0));
  }
  const lp = new A.Spring(0, () => setLock(lp.x), 0.1);          // Entsperr-Fortschritt in pt (0 = gesperrt)
  function setLock(up) {
    const u = clamp(up / (H * 0.6), 0, 1);
    lockUI.style.transform = `translate3d(0,${-up}px,0) scale(${1 - 0.04 * u})`;
    lockUI.style.opacity = 1 - u;
    lockBg.style.opacity = 1 - clamp((u - 0.15) / 0.6, 0, 1);
    homeEl.style.opacity = u; homeEl.style.transform = `scale(${lerp(1.12, 1, u)})`;
    lockEl.style.pointerEvents = u > 0.98 ? 'none' : 'auto';
  }
  function unlock() {
    if (mode !== 'lock') return; mode = 'anim';
    lp.to(H * 0.85, { om: 15, ze: 1, cb: () => { lockEl.style.display = 'none'; mode = 'home'; } });
  }
  function lockBounce() { lp.set(0); lp.v = 520; lp.to(0, { om: 15, ze: 0.42 }); }
  A.lock = function () {
    if (mode === 'lock') return;
    wins.forEach((w) => w.set({ o: 0 })); setSbApp(''); mru = []; fwd = [];
    lockEl.style.display = 'block'; lp.set(H * 0.85); mode = 'anim';
    lp.to(0, { om: 14, ze: 0.9, cb: () => { mode = 'lock'; } });
  };

  /* ============================ Homescreen ============================ */
  const cx = (c) => 184 + c * 168.2, cy = (r) => 112 + r * 165.7;
  const PAGES = [
    { w: [{ t: 'cal', c: 0, r: 0, cw: 2, rh: 2 }, { t: 'batt', c: 5, r: 0, cw: 1, rh: 1 }],
      a: [[2, 0, 'files'], [3, 0, 'maps'], [4, 0, 'camera'], [2, 1, 'weather'], [3, 1, 'clock'], [4, 1, 'notes'], [5, 1, 'settings'],
        [0, 2, 'calculator'], [1, 2, 'store'], [2, 2, 'contacts'], [3, 2, 'tips'], [4, 2, 'translate'], [5, 2, 'magnifier'], [0, 3, 'shortcuts'], [1, 3, 'books']] },
    { w: [], a: [[0, 0, 'podcasts'], [1, 0, 'tv'], [2, 0, 'stocks'], [3, 0, 'voice'], [0, 1, 'facetime'], [1, 1, 'health']] },
    { w: [], a: [] },
    { lib: true },
  ];
  const LIB = [['Vorschläge', ['files', 'camera', 'settings', 'notes']], ['Zuletzt hinzugefügt', ['tips', 'translate', 'magnifier', 'shortcuts']], ['Dienstprogramme', ['calculator', 'clock', 'voice', 'magnifier']], ['Soziale Netze', ['messages', 'facetime', 'mail', 'contacts']],
    ['Produktivität & Finanzen', ['notes', 'reminders', 'calendar', 'stocks']], ['Kreativität', ['photos', 'camera', 'music', 'shortcuts']], ['Informationen & Lesen', ['weather', 'maps', 'books', 'stocks']], ['Unterhaltung', ['music', 'podcasts', 'tv', 'store']], ['Ausgeblendet', null]];
  function appEl(id) {
    const a = el('div', 'app'); a.dataset.id = id;
    a.innerHTML = `<div class="ic ">${A.icon(id)}</div><div class="lb">${nameOf(id)}</div>`;
    a.addEventListener('click', () => A.openApp(id, a.querySelector('.ic')));
    return a;
  }
  function buildHome() {
    const pagesEl = el('div', 'pages'); track = el('div', 'track'); pagesEl.appendChild(track);
    PAGES.forEach((p, i) => {
      const pg = el('div', 'page'); pg.style.left = i * W + 'px'; pg.dataset.i = i;
      if (p.lib) { buildLib(pg); track.appendChild(pg); return; }
      p.w.forEach((w) => pg.appendChild(widget(w)));
      p.a.forEach(([c, r, id]) => { const a = appEl(id); a.style.left = cx(c) - 35 + 'px'; a.style.top = cy(r) - 35 + 'px'; pg.appendChild(a); });
      track.appendChild(pg);
    });
    dotsEl = el('div', 'dots', '<i class="on"></i><i></i><i></i>');
    const dock = el('div', 'dock');
    ['messages', 'safari', 'music', 'mail', 'calendar', 'reminders', 'photos'].forEach((id) => dock.appendChild(appEl(id)));
    dock.appendChild(el('div', 'div'));
    const rec = el('div', 'app'); rec.innerHTML = `<div class="recents">${['files', 'settings', 'camera', 'notes'].map((i) => `<div>${A.icon(i)}</div>`).join('')}</div>`;
    rec.addEventListener('click', () => A.toggleSwitcher()); dock.appendChild(rec);
    homeEl.append(pagesEl, dotsEl, dock);
    pager = new A.Scroller(pagesEl, {
      axis: 'x', content: track, manual: true, rubber: CFG.rubber.page, max: () => (PAGES.length - 1) * W, pageSize: W,
      snap: (pos, v, start) => { const sp = Math.round(start / W); return clamp(Math.round((pos + v * CFG.project) / W), Math.max(0, sp - 1), Math.min(PAGES.length - 1, sp + 1)) * W; },
      onScroll: (p) => { const n = clamp(Math.round(p / W), 0, PAGES.length - 1); [...dotsEl.children].forEach((d, i) => d.classList.toggle('on', i === n)); dotsEl.style.opacity = clamp(1 - (p - (PAGES.length - 2) * W) / (W * 0.6), 0, 1); },
    });
  }
  function buildLib(pg) {
    pg.innerHTML = '<div class="lib-bg"></div><div class="lib-search glass"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round"><circle cx="10" cy="10" r="6.500"/><path d="M15 15l6 6"/></svg>App-Mediathek</div>';
    LIB.forEach(([t, ids], i) => {
      const f = el('div', 'lib-f'); f.style.left = 305 + (i % 4) * 200 - 81 + 'px'; f.style.top = 148 + ((i / 4) | 0) * 208 + 'px';
      f.innerHTML = `<div class="box${ids ? '' : ' dim'}"></div><div class="lb">${t}</div>`;
      const box = f.firstChild;
      (ids || ['x', 'x', 'x', 'x']).forEach((id) => { const a = el('div', 'li' + (ids ? '' : ' ph'), ids ? A.icon(id) : ''); if (ids) a.addEventListener('click', () => A.openApp(id, a)); box.appendChild(a); });
      pg.appendChild(f);
    });
  }
  function widget(w) {
    const d = el('div', 'widget w-' + w.t), x = cx(w.c) - 70, y = cy(w.r) - 70;
    d.style.cssText = `left:${x}px;top:${y}px;width:${(w.cw - 1) * 168.2 + 140}px;height:${(w.rh - 1) * 165.7 + 140}px`;
    if (w.t === 'cal') {
      const n = new Date(), wd = n.toLocaleDateString('de-DE', { weekday: 'long' }), mo = n.toLocaleDateString('de-DE', { month: 'long' });
      d.innerHTML = `<div class="d1">${wd}</div><div class="d2">${n.getDate()}</div><div class="d3">${mo}</div>
        <div class="panel"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#d5dbe0" stroke-width="1.6"><circle cx="12" cy="12" r="9.5"/><path d="M12 7v5.5l3.5 2"/></svg><b>Keine Termine</b><span>Heute ist nichts geplant.</span></div>`;
    } else {
      const C = 2 * Math.PI * 21, n = A.config.battery;
      d.innerHTML = `<svg class="ring" viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="5"/><circle id="bRing" cx="24" cy="24" r="21" fill="none" stroke="#30d158" stroke-width="5" stroke-linecap="round" stroke-dasharray="${C * n / 100} ${C}" transform="rotate(-90 24 24)"/><rect x="17.5" y="14" width="13" height="20" rx="3" fill="none" stroke="#fff" stroke-width="1.8"/></svg><div class="pct" id="bw">${n} %</div>`;
    }
    return d;
  }

  /* =====================================================================
     Fenster: Pose = Mittelpunkt, Skalierung, Radius, Deckkraft, Zuschnitt (Icon-Quadrat).
     Jeder Kanal ist eine eigene Feder: Position und Tempo bleiben bei jedem Zielwechsel erhalten.
     ===================================================================== */
  const FULL = { cx: W / 2, cy: H / 2, sc: 1, r: SCR_R, o: 1, k: 0 };
  const CH = ['cx', 'cy', 'sc', 'r', 'o', 'k'];
  class Win {
    constructor(id) {
      this.id = id; this.name = nameOf(id); this.dying = false; this.drag = 0;
      this.el = el('div', 'win'); this.wc = el('div', 'wc'); this.li = el('div', 'li', A.icon(id));
      this.li.style.cssText = `left:${(W - H) / 2}px;top:0;width:${H}px;height:${H}px;display:none`;
      const root = el('div', 'app-root'); root.style.cssText = 'position:absolute;inset:0;background:#000'; this.wc.appendChild(root); this.root = root;
      this.el.append(this.wc, this.li); appsEl.appendChild(this.el);
      const u = () => this.render();
      this.cx = new A.Spring(W / 2, u, 0.05); this.cy = new A.Spring(H / 2, u, 0.05); this.sc = new A.Spring(1, u, 0.0005);
      this.r = new A.Spring(SCR_R, u, 0.05); this.o = new A.Spring(0, u, 0.002); this.k = new A.Spring(0, u, 0.002);
      this.slot = new A.Spring(0, () => layoutCards(), 0.001); this.trk = { cx: new A.Tracker(), cy: new A.Tracker(), sc: new A.Tracker() };
      const def = A.apps[id];
      if (def && def.mount) def.mount(root, { os: A, win: this });
      else root.innerHTML = `<div style="position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:18px;background:#0a0a0c;text-align:center">
        <div style="width:120px;height:120px;border-radius:27px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,.5)">${A.icon(id)}</div>
        <div style="font-size:28px;font-weight:700">${this.name}</div><div style="font-size:16px;color:rgba(235,235,245,.6)">Diese App ist im Prototyp noch nicht verfügbar.</div></div>`;
      this.render();
    }
    render() {
      const sc = Math.max(0.02, this.sc.x), k = clamp(this.k.x, 0, 1), crop = ((W - H) / 2) * k, o = clamp(this.o.x, 0, 1);
      const st = this.el.style; st.display = o < 0.004 ? 'none' : 'block';
      st.transform = `translate3d(${this.cx.x - W / 2}px,${this.cy.x - H / 2}px,0) scale(${sc})`;
      st.clipPath = `inset(0px ${crop}px 0px ${crop}px round ${Math.max(0, this.r.x) / sc}px)`; st.opacity = o;
      const io = clamp((k - 0.45) / 0.4, 0, 1); this.li.style.opacity = io; this.li.style.display = io > 0 ? 'block' : 'none';
      this.wc.style.pointerEvents = k > 0.01 || sc < 0.97 || mode === 'switcher' ? 'none' : 'auto';
      A.markDirty(homeFx);
    }
    pose() { return { cx: this.cx.x, cy: this.cy.x, sc: this.sc.x, r: this.r.x, o: this.o.x, k: this.k.x }; }
    set(p) { for (const n of CH) if (p[n] != null) this[n].set(p[n]); }
    /** sichtbaren Zustand übernehmen: Animationen halten an, Position bleibt */
    grab() { for (const n of CH) this[n].grab(); }
    /** Finger führt: Kanäle direkt setzen, Tempo für die spätere Übergabe mitschreiben */
    drive(p) { for (const n of CH) if (p[n] != null) this[n].drive(p[n]); const t = A.now(); this.trk.cx.add(t, this.cx.x); this.trk.cy.add(t, this.cy.x); this.trk.sc.add(t, this.sc.x); }
    visVel() { return { cx: this.trk.cx.vel().x, cy: this.trk.cy.vel().x, sc: this.trk.sc.vel().x }; }
    go(p, o = {}) {
      const om = o.om || CFG.panel.omega * 0.9, ze = o.ze == null ? 0.92 : o.ze, v = o.v || {};
      if (CFG.reduced) { this.set({ ...p, o: this.o.x }); this.o.to(p.o, { om: 30, ze: 1, cb: o.cb }); return; }
      let n = CH.length; const done = o.cb ? () => { if (--n === 0) o.cb(); } : null;
      for (const nm of CH) { const s = this[nm]; s.to(p[nm] != null ? p[nm] : s.x, { om: nm === 'o' ? om * 1.3 : om, ze: nm === 'o' ? 1 : ze, v: v[nm] != null ? v[nm] : (nm === 'cx' || nm === 'cy' || nm === 'sc' ? s.v : 0), cb: done, rm: false }); }
    }
  }
  let mru = [], fwd = []; A.getMru = () => mru;              // mru[0] = vorderste App
  const getWin = (id) => { let w = wins.get(id); if (!w) { w = new Win(id); wins.set(id, w); } return w; };
  const front = () => (mru.length ? wins.get(mru[0]) : null);
  function iconPose(w) {
    let e = w.fromEl && document.contains(w.fromEl) ? w.fromEl : document.querySelector(`#home .page .app[data-id="${w.id}"] .ic`) || document.querySelector(`#home .dock .app[data-id="${w.id}"] .ic`);
    if (e) { const pg = e.closest('.page'); if (pg && pager) pager.set(+pg.dataset.i * W); const r = rectOf(e); return { cx: r.x + r.w / 2, cy: r.y + r.h / 2, sc: r.w / H, r: r.w * 0.225, o: 1, k: 1 }; }
    return { cx: W / 2, cy: H * 0.8, sc: 70 / H, r: ICON_R, o: 1, k: 1 };
  }
  /* Home reagiert auf die Fensterabdeckung (Tiefenwechsel) */
  function homeFx() {
    if (mode === 'lock' || (mode === 'anim' && lp.x < H * 0.85 - 1 && !wins.size)) return;
    let cover = 0; for (const w of wins.values()) if (w.o.x > 0.01) cover = Math.max(cover, clamp((w.sc.x - 0.3) / 0.7, 0, 1) * clamp(w.o.x, 0, 1));
    const swf = SW.bg ? clamp(SW.bg.x, 0, 1) : 0; const f = CFG.reduced ? 0 : Math.max(cover, swf * 0.55); if (lp.x < H * 0.84) return;
    homeEl.style.transform = f > 0.001 ? `scale(${1 - 0.1 * f})` : ''; homeEl.style.opacity = 1 - 0.65 * f; homeEl.style.filter = swf > 0.01 ? `saturate(${1 + 0.4 * swf})` : '';
    homeEl.style.visibility = cover > 0.995 && mode === 'app' ? 'hidden' : 'visible';
  }
  function zOrder() { mru.forEach((id, i) => { wins.get(id).el.style.zIndex = 100 - i; }); }

  /* ----- App öffnen / schließen ----- */
  A.openApp = function (id, fromEl) {
    if (mode !== 'home') return;
    const w = getWin(id); mru = [id, ...mru.filter((x) => x !== id)]; fwd = []; zOrder(); w.fromEl = fromEl || null; w.dying = false;
    const p0 = iconPose(w); w.set({ ...p0 }); mode = 'anim'; setSbApp(w.name); $('#grip').style.opacity = 0.9; homeEl.style.visibility = 'visible';
    w.go({ ...FULL }, { om: 15, ze: 0.9, cb: () => { if (front() === w) mode = 'app'; homeFx(); } }); mode = 'app';
  };
  function goHome(w, vel) {
    mode = 'anim'; setSbApp(''); $('#grip').style.opacity = 0; homeEl.style.visibility = 'visible';
    if (dockP) dockP.p.to(0, { om: 20, ze: 1 });
    w.go(iconPose(w), { om: 15, ze: 0.92, v: vel, cb: () => { w.set({ ...iconPose(w), o: 0 }); mode = 'home'; homeFx(); } });
  }
  A.goHome = function () { const op = openPanel(); if (op) { op.closeTo(); return; } if (mode === 'app' && front()) { front().grab(); goHome(front(), {}); } else if (mode === 'switcher') exitSwitcherHome(); };

  /* =====================================================================
     App-Umschalter (iPad): Karten waagerecht, ältere links
     ===================================================================== */
  let adock = null, dockP = null; const DOCK_H = 126;
  const SW = { on: false, scroller: null, bg: null, labels: new Map() };
  const cardW = () => W * CFG.switcher.cardW, cardH = () => H * CFG.switcher.cardW, cardStep = () => cardW() + CFG.switcher.gap;
  /* iPadOS-Raster: Spalten mit je zwei Karten, waagerecht scrollbar; Zwischenwerte der Position (beim Nachrücken) werden gemischt */
  function slotPos(i) {
    const n = mru.length, cw = cardW(), step = cardStep(), cols = Math.ceil(n / 2), total = cols * step - CFG.switcher.gap;
    if (n === 1) return { x: W / 2, y: H * 0.43 };
    const x0 = total < W - 100 ? (W - total) / 2 : 76, col = Math.floor(i / 2), row = i % 2;
    return { x: x0 + col * step + cw / 2, y: row ? CFG.switcher.row1 : CFG.switcher.row0 };
  }
  function gridXY(sl) { const i0 = Math.max(0, Math.floor(sl)), i1 = Math.max(0, Math.ceil(sl)), t = clamp(sl - i0, 0, 1), a = slotPos(i0), b = slotPos(i1); return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) }; }
  const cardPose = (slot, pos) => { const g = gridXY(slot); return { cx: g.x - pos, cy: g.y, sc: CFG.switcher.cardW, r: 18, o: 1, k: 0 }; };
  const swMax = () => Math.max(0, (Math.ceil(mru.length / 2) - 3) * cardStep());
  function placeLabel(w) {
    const l = SW.labels.get(w.id); if (!l) return;
    l.style.transform = `translate3d(${w.cx.x - cardW() / 2}px,${w.cy.x + (H * w.sc.x) / 2}px,0)`; l.style.opacity = clamp(w.o.x, 0, 1) * clamp((0.46 - w.sc.x) / 0.16, 0, 1);
  }
  function layoutCards() {
    if (!SW.on) return;
    mru.forEach((id) => { const w = wins.get(id); if (!w || w.dying || w.drag || w.cx.on || w.cy.on) return; const p = cardPose(w.slot.x, SW.scroller.pos); w.cx.drive(p.cx); w.cy.drive(p.cy); placeLabel(w); });
  }
  function enterSwitcher(vel) {
    if (!mru.length) { mode = 'home'; return; }
    mode = 'anim'; SW.on = true; setSbApp(''); $('#grip').style.opacity = 0; homeEl.style.visibility = 'visible';
    if (!SW.scroller) SW.scroller = new A.Scroller(appsEl, { axis: 'x', manual: true, rubber: CFG.rubber.page, max: swMax, render: () => layoutCards(), snap: (pos, v, start) => { const st = cardStep(), s0 = Math.round(start / st), mx = swMax() / st; return clamp(Math.round((pos + v * CFG.project) / st), Math.max(0, s0 - 3), Math.min(mx, s0 + 3)) * st; } });
    SW.scroller.set(0); switcherEl.classList.add('on'); SW.labels.clear(); $('#swlbls').innerHTML = '';
    if (!SW.bg) SW.bg = new A.Spring(0, () => { switcherEl.style.opacity = clamp(SW.bg.x, 0, 1); }, 0.002);
    SW.bg.to(1, { om: 16, ze: 1 }); if (dockP) dockP.p.to(1, { om: 17, ze: 0.95 });
    let n = mru.length;
    mru.forEach((id, i) => {
      const w = wins.get(id), tp = cardPose(i, 0); w.slot.set(i); w.dying = false; w.drag = 0;
      const sub = w.subtitle ? w.subtitle() : ''; const l = el('div', 'swl', `<div class="swi">${A.icon(id)}</div><b>${w.name}</b><small>${sub}</small>`); $('#swlbls').appendChild(l); SW.labels.set(id, l);
      if (w.o.x < 0.5) w.set({ ...tp, o: 0, cx: tp.cx + 40 });
      w.go(tp, { om: 15, ze: 0.9, v: i === 0 && vel ? vel : undefined, cb: () => { if (--n === 0) { mode = 'switcher'; appsEl.classList.add('switching'); } } });
    });
    const keep = A.onFrame(() => { mru.forEach((id) => { const w = wins.get(id); w && placeLabel(w); }); if (!SW.on && switcherEl.style.opacity < 0.01) keep(); });
  }
  A.openWhenHome = function (id) { let n = 0; const t = setInterval(() => { if (mode === 'home') { clearInterval(t); A.openApp(id, null); } else if (++n > 60) clearInterval(t); }, 60); };
  function buildAppDock() {
    adock = el('div', ''); adock.id = 'appdock'; const d = el('div', 'dock'); adock.appendChild(d); $('#screen').appendChild(adock);
    ['messages', 'safari', 'music', 'mail', 'calendar', 'reminders', 'photos'].forEach((id) => { const a = el('div', 'app'); a.dataset.id = id; a.innerHTML = `<div class="ic">${A.icon(id)}</div>`; a.addEventListener('click', () => dockTap(id)); d.appendChild(a); });
    d.appendChild(el('div', 'div')); const rec = el('div', 'app'); rec.innerHTML = `<div class="recents">${['files', 'settings', 'camera', 'notes'].map((i) => `<div>${A.icon(i)}</div>`).join('')}</div>`; rec.addEventListener('click', () => { dockP.closeTo(); A.switcher(); }); d.appendChild(rec);
    dockP = new A.Panel('dock', () => DOCK_H, (p) => { const t = clamp(p, 0, 1.04); adock.style.transform = `translate3d(0,${(1 - t) * (DOCK_H + 14)}px,0)`; adock.style.visibility = p > 0.002 ? 'visible' : 'hidden'; adock.style.pointerEvents = p > 0.5 ? 'auto' : 'none'; });
  }
  function dockTap(id) { dockP.closeTo(); if (mode === 'switcher') { exitSwitcherHome(); A.openWhenHome(id); return; } const f = front(); if (!f || f.id === id || mode !== 'app') return; f.grab(); goHome(f, {}); A.openWhenHome(id); }
  A.toggleSwitcher = function () { if (mode === 'home') { if (mru.length) enterSwitcher(); } else if (mode === 'switcher') exitSwitcherHome(); };
  function leaveSwitcherUI() { SW.on = false; if (dockP) dockP.p.to(0, { om: 18, ze: 1 }); appsEl.classList.remove('switching'); SW.bg.to(0, { om: 18, ze: 1 }); SW.labels.forEach((l) => (l.style.opacity = 0)); setTimeout(() => { if (!SW.on) switcherEl.classList.remove('on'); }, 450); }
  function exitSwitcherTo(id) {
    if (!SW.on) return; leaveSwitcherUI(); mode = 'anim'; const w = wins.get(id);
    mru = [id, ...mru.filter((x) => x !== id)]; zOrder(); setSbApp(w.name);
    mru.slice(1).forEach((x) => { const o = wins.get(x); o.go({ ...o.pose(), o: 0 }, { om: 20, ze: 1 }); });
    w.go({ ...FULL }, { om: 15, ze: 0.92, cb: () => { mode = 'app'; homeFx(); $('#grip').style.opacity = 0.9; } });
  }
  function exitSwitcherHome() {
    if (!SW.on) return; leaveSwitcherUI(); mode = 'anim'; setSbApp(''); let n = mru.length;
    mru.forEach((id) => { const w = wins.get(id), p = w.pose(); w.go({ ...p, sc: p.sc * 0.7, cy: p.cy + 50, o: 0 }, { om: 16, ze: 1, cb: () => { if (--n === 0) { mode = 'home'; homeFx(); } } }); });
  }
  function killCard(w, vy) {
    w.dying = true; w.drag = 0; mru = mru.filter((x) => x !== w.id); wins.delete(w.id);
    w.go({ ...w.pose(), cy: -H * 0.4, o: 0 }, { om: 15, ze: 1, v: { cy: clamp(vy, -3000, 0) }, cb: () => { w.el.remove(); } });
    const l = SW.labels.get(w.id); if (l) l.style.opacity = 0; SW.labels.delete(w.id);
    mru.forEach((id, i) => wins.get(id).slot.to(i, { om: 16, ze: 1 }));
    const m = swMax(); if (SW.scroller.pos > m) SW.scroller.springTo(m, 0, 0.4, 1);
    if (!mru.length) setTimeout(exitSwitcherHome, 200);
  }

  /* =====================================================================
     Gesten-Arbiter: Startzone + Richtung + UI-Zustand → genau ein Handler
     ===================================================================== */
  const G = { c: null }; let suppress = false; A.suppress = () => suppress;
  const zoneOf = (p) => (p.y < CFG.edge.top ? (p.x > W * CFG.edge.topSplit ? 'tr' : 'tm') : p.y > H - CFG.edge.bottom ? 'b' : p.x < CFG.edge.back ? 'l' : 'mid');
  const P = () => A.panels || {};
  const allPanels = () => [P().cc, P().notif, P().spot].filter(Boolean);
  const openPanel = () => allPanels().find((x) => x.isOpen());
  A.openPanel = openPanel;
  const pt = (e) => { const r = screen.getBoundingClientRect(); return { x: (e.clientX - r.left) / A.scale, y: (e.clientY - r.top) / A.scale }; };
  function onDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (G.c || (A.expander && A.expander.open)) return;
    if (dockP && dockP.p.x > 0.5 && mode === 'app' && !e.target.closest('#appdock')) dockP.closeTo();
    const p = pt(e), z = zoneOf(p), claim = e.target.closest('[data-claim]'), grabbing = allPanels().some((x) => x.busy());
    if (grabbing) e.stopPropagation();                                   // laufendes Panel: Greifen hat Vorrang, Bedienelemente sehen das Ereignis nicht
    else if (claim && z === 'mid') return;                               // Inhalte mit eigener Geste: Listen, Regler, Karten …
    else if (claim && claim.dataset.claim === 'all' && z !== 'b' && z !== 'l') return;
    const c = { id: e.pointerId, x0: p.x, y0: p.y, t0: e.timeStamp / 1000, z, tr: new A.Tracker(), h: null, dead: false, ox: 0, oy: 0, tx: 0, ty: 0 };
    c.tr.add(e.timeStamp / 1000, p.x, p.y); G.c = c; suppress = false;
    addEventListener('pointermove', onMove, { passive: false }); addEventListener('pointerup', onUp); addEventListener('pointercancel', onCancel); addEventListener('blur', onCancel);
  }
  function onMove(e) {
    const c = G.c; if (!c || e.pointerId !== c.id) return;
    const p = pt(e); c.tr.add(e.timeStamp / 1000, p.x, p.y); c.tx = p.x - c.x0; c.ty = p.y - c.y0;
    if (!c.h) {
      if (c.dead || Math.hypot(c.tx, c.ty) < CFG.slop) return;
      const h = pick(c, c.tx, c.ty); if (!h) { c.dead = true; return; }
      c.h = h; c.ox = p.x; c.oy = p.y; suppress = true; if (h.start) h.start(c); return;          // Übernahme: Wege zählen ab hier
    }
    e.preventDefault(); c.h.move(p.x - c.ox, p.y - c.oy, c, e);
  }
  function finish(cancel) {
    const c = G.c; if (!c) return; removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onCancel); removeEventListener('blur', onCancel); G.c = null;
    if (c.h) { const v = cancel ? { x: 0, y: 0 } : c.tr.vel(); c.h.end(v.x, v.y, c, cancel); }
    else if (!cancel && mode === 'lock' && Math.hypot(c.tx, c.ty) < CFG.slop) lockBounce();           // Tippen: Hüpfer
    setTimeout(() => { suppress = false; }, 30);
  }
  const onUp = (e) => { if (G.c && e.pointerId === G.c.id) finish(false); };
  const onCancel = () => finish(true);

  function pick(c, dx, dy) {
    const vert = Math.abs(dy) > Math.abs(dx), down = dy > 0, up = dy < 0, pn = P();
    for (const x of allPanels()) if (x.busy()) return new PanelDrag(x);                         // laufende Bewegung übernehmen
    const op = openPanel();
    if (op) { if ((c.z === 'b' || c.y0 > H * (1 - CFG.edge.closeFrac)) && up && vert) return new PanelDrag(op); if (op === pn.spot && up && vert && c.z === 'mid') return new PanelDrag(op); return null; }
    if (mode === 'lock') {
      if (c.z === 'tr' && down && vert && pn.cc) return new PanelDrag(pn.cc);
      if (c.z === 'tm' && down && vert && pn.notif) return new PanelDrag(pn.notif);
      if (up && vert) return new UnlockDrag();
      return null;
    }
    if (c.z === 'tr' && down && vert && pn.cc) return new PanelDrag(pn.cc);
    if (c.z === 'tm' && down && vert && pn.notif) return new PanelDrag(pn.notif);
    if (mode === 'home') {
      if (c.z === 'b' && up && vert) return mru.length ? new HomeEdge() : null;
      if (c.z === 'mid' || c.z === 'l') { if (!vert) return new PagerDrag(); if (down && c.y0 > CFG.edge.midTop && c.y0 < H - CFG.edge.midBottom && pn.spot) return new PanelDrag(pn.spot); }
      return null;
    }
    if (mode === 'app') {
      if (dockP && dockP.p.x > 0.02 && (c.z === 'b' || c.y0 > H - DOCK_H - 14) && down && vert) return new DockDrag();
      if (c.z === 'b' || (dockP && dockP.p.x > 0.5 && c.y0 > H - DOCK_H - 14 && up && vert)) return new HomeEdge();
      if (c.z === 'l' && dx > 0 && !vert) { const w = front(); return w && w.api && w.api.canBack && w.api.canBack() ? new BackDrag(w) : null; }
      return null;
    }
    if (mode === 'switcher') return new SwitcherDrag(c, dx, dy);
    return null;
  }
  class PanelDrag { constructor(x) { this.P = x; } start() { this.P.begin(); } move(dx, dy) { this.P.drag(dy, A.now()); } end() { this.P.release(); } }
  class PagerDrag { start() { pager.beginDrag(); } move(dx) { pager.dragTo(dx, A.now()); } end() { pager.endDrag(); } }
  class UnlockDrag {
    start() { lp.grab(); this.b = lp.x; this.vt = new A.Tracker(); this.vt.add(A.now(), lp.x); mode = 'gesture'; }
    move(dx, dy) { const raw = this.b - dy, v = raw < 0 ? -rub(-raw, 60) : raw; lp.drive(v); this.vt.add(A.now(), v); }
    end(vx, vy, c, cancel) {
      const pv = this.vt.vel().x, proj = lp.x + pv * CFG.project, to = !cancel && proj > H * 0.3;
      lp.to(to ? H * 0.85 : 0, { om: 15, ze: to ? 1 : 0.85, v: pv, cb: () => { if (to) { lockEl.style.display = 'none'; mode = 'home'; } else mode = 'lock'; } });
    }
  }
  /* Unterer Rand: ein Zug, drei Ziele – Home, Umschalter, Schnellwechsel; Umlenken vor dem Loslassen */
  class HomeEdge {
    start(c) {
      this.fw = mode === 'app' ? front() : null; mru.forEach((id) => wins.get(id).grab()); dockP.p.grab(); this.base = dockP.p.x > 0.5 ? DOCK_H : 0;       // Dock schon offen: Zug zählt ab Dock-Oberkante
      this.m = Math.abs(c.tx) > Math.abs(c.ty) * 1.4 && -c.ty < 24 ? 'h' : 'v'; mode = 'gesture'; this.n = null; this.pause = 0; this.vis = new A.Tracker(); this.ft = new A.Tracker(); this.dsm = clamp(1 - Math.abs(c.tr.vel().y) / CFG.home.vDock, 0, 1);
      if (this.fw) this.fw.drive(this.fw.pose());
    }
    neighbor(dx) { return dx > 0 ? (mru[1] ? wins.get(mru[1]) : null) : (fwd.length ? wins.get(fwd[fwd.length - 1]) : null); }
    move(dx, dy) {
      const up = -dy, w = this.fw; if (!w) { homeEl.style.transform = `scale(${1 - 0.06 * clamp(up / 220, 0, 1)})`; return; }
      if (this.m === 'v' && up < 26 && Math.abs(dx) > 30 && Math.abs(dx) > up * 1.8) this.m = 'h';
      else if (this.m === 'h' && up > 70 && up > Math.abs(dx) * 0.75) this.m = 'v';
      if (this.m === 'h') { if (!this.base) dockP.p.drive(0); this.quick(dx, dy); } else this.vertical(dx, up);
    }
    vertical(dx, upRaw) {
      const w = this.fw, upT = upRaw + this.base, up = Math.max(0, upT - DOCK_H), lim = H * 0.36, g = clamp(up / lim, 0, 1), cw = CFG.switcher.cardW;
      // Dock: folgt dem Finger nur bei langsamem Zug; bei schnellem Wisch bleibt er verborgen
      this.ft.add(A.now(), upRaw, 0); const fs = Math.abs(this.ft.vel().x); this.dsm = lerp(this.dsm, clamp(1 - fs / CFG.home.vDock, 0, 1), 0.3);
      dockP.p.drive(clamp(upT / DOCK_H, 0, 1) * (this.base ? 1 : this.dsm));
      const sc = up < lim ? lerp(1, cw, A.smooth(g)) : lerp(cw, 0.3, clamp((up - lim) / (H * 0.4), 0, 1));
      const cy = H / 2 - Math.min(up, lim) * 0.62 - Math.max(0, up - lim) * 0.95;
      const cx = W / 2 + dx * 0.7 * (1 - 0.3 * g), r = lerp(SCR_R, 30, A.smooth(g));
      w.drive({ cx, cy, sc, r, o: 1, k: 0 });
      this.vis.add(A.now(), cy, 0); const sp = Math.abs(this.vis.vel().x);                          // Pause erkennen: beim Abbremsen erscheinen die Nachbarkarten
      const target = up > CFG.home.minUp * 0.35 ? clamp(1 - sp / CFG.home.vPause, 0, 1) : 0; this.pause = lerp(this.pause, target, 0.35);
      const nb = mru[1] ? wins.get(mru[1]) : null;
      if (nb) { const o = this.pause * A.smooth((up - 30) / 60) * 0.95; if (o > 0.01) nb.drive({ cx: cx - cardStep(), cy, sc: Math.max(sc, cw), r: 30, o, k: 0 }); else if (nb.o.x > 0) nb.drive({ o: 0 }); }
    }
    quick(dx, dy) {
      const w = this.fw, nb = this.neighbor(dx), dxv = nb ? dx : rub(dx, CFG.rubber.page), a = clamp(Math.abs(dxv) / W, 0, 1);
      const sc = lerp(1, 0.9, A.smooth(a)), r = lerp(SCR_R, 34, A.smooth(a)), gap = 36, cx = W / 2 + dxv, cy = H / 2 + Math.min(0, dy) * 0.25;
      w.drive({ cx, cy, sc, r, o: 1, k: 0 });
      if (nb) nb.drive({ cx: cx + (dx > 0 ? -1 : 1) * (W * sc + gap), cy, sc, r, o: 1, k: 0 });
      if (this.n && this.n !== nb) this.n.drive({ o: 0 }); this.n = nb;
    }
    end(vx, vy, c, cancel) {
      const w = this.fw; if (!w) { const upH = -c.ty; if (!cancel && mru.length && (upH > 90 || -vy > 600)) enterSwitcher(0); else { homeEl.style.transform = ''; mode = 'home'; } return; }
      const nb = this.m === 'h' ? this.neighbor(c.tx) : null, vis = w.visVel();
      if (this.m === 'h') {
        const dx = w.cx.x - W / 2, proj = dx + vx * CFG.project;
        if (nb && Math.abs(proj) > W * CFG.home.quick && !cancel) { dockP.p.to(0, { om: 20, ze: 1 }); return this.commitQuick(w, nb, dx > 0 ? 1 : -1); }
        w.go({ ...FULL }, { om: 17, ze: 1, v: { cx: vx } }); if (nb) nb.go({ ...nb.pose(), o: 0, cx: nb.cx.x + (dx > 0 ? -60 : 60) }, { om: 20, ze: 1 });
        dockP.p.to(this.base ? 1 : 0, { om: 18, ze: 1 }); mode = 'app'; return;
      }
      const upT = -c.ty + this.base, vyUp = -vy, dur = Math.max(A.now() - c.t0, 0.05), avg = -c.ty / dur, projT = upT + vyUp * CFG.project, v = { cy: vis.cy, sc: vis.sc, cx: vis.cx }, dv = dockP.vt ? 0 : 0;
      if (!cancel && (vyUp > CFG.home.vFast || projT > H * CFG.home.projHome || (avg > 800 && -c.ty > 160 && vyUp > 250))) { this.hideNb(); dockP.p.to(0, { om: 20, ze: 1 }); goHome(w, v); return; }             // schneller Wisch: App schließen
      if (!cancel && projT >= CFG.home.minUp && vyUp > -300) { this.hideNb(); dockP.p.to(0, { om: 20, ze: 1 }); enterSwitcher(vis.cy); return; }                      // hochziehen & abbremsen: Umschalter
      this.hideNb(); w.go({ ...FULL }, { om: CFG.panel.omega, ze: 0.95, v, cb: () => { mode = 'app'; } });
      const keep = !cancel && vyUp < CFG.home.vDock && avg < CFG.home.vDock * 1.3 && (upT > DOCK_H * 0.45 || projT > DOCK_H * 0.55 || (this.base && upT > DOCK_H * 0.55));                          // langsam & weit genug: Dock bleibt sichtbar
      dockP.p.to(keep ? 1 : 0, { om: 17, ze: 0.9, v: A.clamp(vyUp / DOCK_H, -6, 6) * (keep ? 1 : 0) });
    }
    hideNb() { mru.slice(1).forEach((id) => { const n = wins.get(id); if (n.o.x > 0) n.go({ ...n.pose(), o: 0 }, { om: 20, ze: 1 }); }); }
    commitQuick(w, nb, dir) {
      if (dir > 0) fwd.push(w.id); else fwd.pop(); mru = [nb.id, ...mru.filter((x) => x !== nb.id)]; zOrder(); setSbApp(nb.name);
      w.go({ ...w.pose(), cx: W / 2 + (dir > 0 ? 1 : -1) * (W * 0.9 + 36), o: 0 }, { om: 17, ze: 1 }); nb.go({ ...FULL }, { om: 17, ze: 1, cb: () => { mode = 'app'; } });
    }
  }
  /* Dock in der App: nach unten ziehen (oder tippen außerhalb) versteckt ihn wieder */
  class DockDrag { start() { dockP.begin(); } move(dx, dy) { dockP.drag(-dy, A.now()); } end() { dockP.release(); } }
  /* Rückwärts-Wischen: aktuelle Seite fährt zur Seite, Vorgänger kommt hervor; Abbruch aus der Zwischenposition */
  class BackDrag { constructor(w) { this.w = w; } start() { this.w.api.backBegin(); } move(dx) { this.w.api.backMove(dx); } end(vx, vy, c, cancel) { this.w.api.backEnd(vx, cancel); } }
  /* Umschalter: Blättern mit Schwung, Karte hochwischen, vom unteren Rand nach Home */
  class SwitcherDrag {
    constructor(c, dx, dy) {
      this.card = mru.map((id) => wins.get(id)).find((w) => Math.abs(c.x0 - w.cx.x) < (W * w.sc.x) / 2 && Math.abs(c.y0 - w.cy.x) < (H * w.sc.x) / 2 && w.o.x > 0.3) || null;
      const vert = Math.abs(dy) > Math.abs(dx);
      this.axis = c.z === 'b' && dy < 0 && vert ? 'home' : this.card && dy < 0 && vert && Math.abs(dy) > Math.abs(dx) * 1.1 ? 'close' : 'scroll';
    }
    start() {
      if (this.axis === 'scroll') SW.scroller.beginDrag();
      if (this.axis === 'close') { this.card.grab(); this.card.drag = 1; this.by = this.card.cy.x; this.ctr = new A.Tracker(); }
      if (this.axis === 'home') this.hp = 0;
    }
    move(dx, dy) {
      if (this.axis === 'scroll') SW.scroller.dragTo(dx, A.now());
      if (this.axis === 'close') { const w = this.card, d = dy < 0 ? dy : rub(dy, 60); w.cy.drive(this.by + d); w.o.drive(clamp(1 + Math.min(0, d) / 460, 0.3, 1)); this.ctr.add(A.now(), d); }
      if (this.axis === 'home') { this.hp = -dy; const g = clamp(this.hp / 260, 0, 1); mru.forEach((id) => wins.get(id).sc.drive(A.lerp(CFG.switcher.cardW, 0.5, g))); }
    }
    end(vx, vy, c, cancel) {
      if (this.axis === 'scroll') { SW.scroller.endDrag(); return; }
      if (this.axis === 'close') {
        const w = this.card, upd = -(w.cy.x - this.by), v = this.ctr.vel().x;
        if (!cancel && (upd > 130 || -v > 600)) { killCard(w, v); return; }
        w.drag = 0; w.cy.to(this.by, { om: 17, ze: 1, v }); w.o.to(1, { om: 17, ze: 1 }); return;
      }
      if (!cancel && (this.hp > 90 || -vy > 700)) exitSwitcherHome(); else mru.forEach((id) => wins.get(id).sc.to(CFG.switcher.cardW, { om: 17, ze: 1 }));
    }
  }
  /* Tippen im Umschalter */
  function swClick(e) {
    if (mode !== 'switcher' || suppress) return; const p = pt(e);
    const w = mru.map((id) => wins.get(id)).find((x) => Math.abs(p.x - x.cx.x) < (W * x.sc.x) / 2 && Math.abs(p.y - x.cy.x) < (H * x.sc.x) / 2);
    if (w) exitSwitcherTo(w.id); else exitSwitcherHome();
  }

  /* Bedienung ohne Randswipe: Schnellwechsel per Taste/Knopf */
  A.quick = function (dir) {
    if (mode !== 'app') return; const w = front(), nb = dir > 0 ? (mru[1] ? wins.get(mru[1]) : null) : (fwd.length ? wins.get(fwd[fwd.length - 1]) : null); if (!w || !nb) return;
    nb.set({ cx: W / 2 - dir * (W * 0.9 + 36), cy: H / 2, sc: 0.9, r: 34, o: 1, k: 0 }); w.grab(); const h = new HomeEdge(); h.fw = w; mode = 'gesture'; h.commitQuick(w, nb, dir);
  };
  A.switcher = function () { if (mode === 'switcher') exitSwitcherHome(); else if (['app', 'home'].includes(mode) && mru.length) { const f = front(); if (f && mode === 'app') f.grab(); enterSwitcher(0); } };
  A.toggleLock = function () { if (mode === 'lock') unlock(); else if (['home', 'app'].includes(mode)) A.lock(); };
  A.state = () => ({ mode, mru: mru.slice(), fwd: fwd.slice(), lock: lp.x, dock: dockP ? dockP.p.x : 0, gesture: G.c && G.c.h ? G.c.h.constructor.name : G.c ? 'wartet' : '-', pager: pager ? pager.pos : 0 });
  A.winOf = (id) => wins.get(id); A.front = front; A.pager = () => pager;

  /* ============================ Start ============================ */
  A.boot = function () {
    const coarse = matchMedia('(pointer:coarse)').matches;
    if (/[?&]bare/.test(location.search) || innerWidth < 800 || (coarse && innerWidth >= 900)) document.body.classList.add('bare');
    const mq = matchMedia('(prefers-reduced-motion: reduce)'); CFG.reduced = mq.matches; mq.addEventListener && mq.addEventListener('change', () => { CFG.reduced = mq.matches; });
    screen = $('#screen'); homeEl = $('#home'); appsEl = $('#apps'); switcherEl = $('#switcher'); lockEl = $('#lock');
    appsEl.style.pointerEvents = 'none'; switcherEl.style.pointerEvents = 'none';
    buildStatus(); buildHome(); buildLock(); buildAppDock(); tick(); setInterval(tick, 1000);
    setLock(0); fit(); addEventListener('resize', fit);
    if (A.initPanels) A.initPanels();
    screen.addEventListener('pointerdown', onDown, true);
    screen.addEventListener('click', (e) => { if (suppress) { e.stopPropagation(); e.preventDefault(); } }, true);
    screen.addEventListener('click', swClick);
    addEventListener('keydown', (e) => {
      if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      if (e.key === 'Enter' && mode === 'lock') unlock();
      else if (e.key === 'Escape') { if (A.expander && A.expander.node) A.expander.node.close(); else A.goHome(); }
      else if (k === 'l' && !e.ctrlKey && !e.metaKey) A.toggleLock();
      else if (k === 'c' && A.panels) togglePanel(A.panels.cc); else if (k === 'n' && A.panels) togglePanel(A.panels.notif); else if (k === 's' && A.panels && mode === 'home') { e.preventDefault(); togglePanel(A.panels.spot); }
      else if (k === 'a') A.switcher(); else if (k === 'h') A.goHome(); else if (e.key === 'ArrowLeft') A.quick(1); else if (e.key === 'ArrowRight') A.quick(-1);
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) finish(true); });
    A.mode = () => mode; A.S = { get mode() { return mode; } };
  };
  function togglePanel(x) { if (!x) return; if (x.isOpen()) x.closeTo(); else if (!openPanel() && ['home', 'app', 'lock', 'switcher'].includes(mode)) x.openTo(); }
})(window.AOS);
