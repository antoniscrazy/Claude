/* =====================================================================
   AppleOS · os.js — iPadOS-Shell: Sperrbildschirm, Homescreen, App-Fenster,
   Gesten (Home-Wisch, Entsperren, App-Wechsler), Statusleiste
   ===================================================================== */
window.AOS = window.AOS || {};
(function (A) {
  const W = 1210, H = 834, ICON_R = 15.7, SCR_R = 24;
  const { clamp, lerp } = A;
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const $ = (s) => document.querySelector(s);
  A.W = W; A.H = H;

  /* ----- Konfiguration (einfach anpassen) ----- */
  A.config = { lockFooter: '', battery: 28, dnd: true };
  A.apps = {};
  A.registerApp = (d) => { A.apps[d.id] = d; };
  const NAMES = { files: 'Dateien', reminders: 'Erinnerungen', maps: 'Karten', photos: 'Fotos', camera: 'Kamera', settings: 'Einstellungen', safari: 'Safari', weather: 'Wetter', clock: 'Uhr', calculator: 'Rechner', notes: 'Notizen', music: 'Musik', mail: 'Mail', calendar: 'Kalender', store: 'App Store',
    messages: 'Nachrichten', facetime: 'FaceTime', contacts: 'Kontakte', tips: 'Tipps', translate: 'Übersetzen', magnifier: 'Lupe', shortcuts: 'Kurzbefehle', books: 'Bücher', podcasts: 'Podcasts', tv: 'TV', stocks: 'Aktien', voice: 'Sprachmemos', health: 'Health' };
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
  /** Pointer-Drag-Helfer mit Geschwindigkeit (px/ms in Bildschirm-Punkten) */
  function drag(e, fn) {
    const id = e.pointerId, x0 = e.clientX, y0 = e.clientY, k = () => A.scale;
    const S = [{ t: e.timeStamp, x: x0, y: y0 }];
    try { screen.setPointerCapture(id); } catch (_) {}
    const mv = (ev) => {
      if (ev.pointerId !== id) return;
      S.push({ t: ev.timeStamp, x: ev.clientX, y: ev.clientY });
      while (S.length > 2 && ev.timeStamp - S[0].t > 100) S.shift();
      fn.move && fn.move((ev.clientX - x0) / k(), (ev.clientY - y0) / k(), ev);
    };
    const up = (ev) => {
      if (ev.pointerId !== id) return;
      screen.removeEventListener('pointermove', mv); screen.removeEventListener('pointerup', up); screen.removeEventListener('pointercancel', up);
      const a = S[0], b = S[S.length - 1], dt = Math.max(1, b.t - a.t);
      let vx = (b.x - a.x) / k() / dt, vy = (b.y - a.y) / k() / dt;
      if (ev.timeStamp - b.t > 90) { vx = 0; vy = 0; }
      fn.end && fn.end(vx, vy, (ev.clientX - x0) / k(), (ev.clientY - y0) / k());
    };
    screen.addEventListener('pointermove', mv); screen.addEventListener('pointerup', up); screen.addEventListener('pointercancel', up);
  }

  /* ============================ Statusleiste ============================ */
  const SVG = {
    moon: '<svg width="13" height="14" viewBox="0 0 13 14"><path d="M12 9.6A6 6 0 0 1 4.3.9a.4.4 0 0 0-.5-.5A6.6 6.6 0 1 0 12.5 10a.4.4 0 0 0-.5-.4z"/></svg>',
    rot: '<svg width="17" height="17" viewBox="0 0 17 17"><path d="M8.5 1.2a7.3 7.3 0 1 0 5.2 12.5l-1.2-1.2A5.6 5.6 0 1 1 8.5 2.9c1 0 1.9.3 2.7.7L9.9 5l5 .6-.6-5-1.5 1.4A7.2 7.2 0 0 0 8.5 1.2z" opacity=".95"/><rect x="6.2" y="7.9" width="4.6" height="3.7" rx=".9"/><path d="M7.1 7.9V6.8a1.4 1.4 0 0 1 2.8 0v1.1" fill="none" stroke="#fff" stroke-width="1"/></svg>',
    wifi: '<svg width="18" height="13" viewBox="0 0 18 13"><path d="M9 2.6c2.6 0 4.9 1 6.6 2.7l1.1-1.2A11.3 11.3 0 0 0 9 .9C6 .9 3.3 2 1.3 4.1l1.1 1.2A9.3 9.3 0 0 1 9 2.6z"/><path d="M9 6.3c1.6 0 3 .6 4.1 1.7l1.1-1.2A7.6 7.6 0 0 0 9 4.6c-2.1 0-4 .8-5.2 2.2L4.9 8A5.7 5.7 0 0 1 9 6.3z"/><path d="M9 10c.8 0 1.5.3 2.1.8L9 13 6.9 10.8c.6-.5 1.3-.8 2.1-.8z"/></svg>',
  };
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
      <svg class="lk-lock" viewBox="0 0 18 22"><rect x="1.5" y="9" width="15" height="12" rx="3" fill="#fff"/><path d="M4.6 9V6.2a4.4 4.4 0 0 1 8.8 0V9" fill="none" stroke="#fff" stroke-width="2"/></svg>
      <div class="lk-hint">Zum Entsperren nach oben streichen</div>
      <div class="lk-clock"></div>
      <div class="lk-dnd"><svg width="22" height="22" viewBox="0 0 13 14" fill="#fff"><path d="M12 9.6A6 6 0 0 1 4.3.9a.4.4 0 0 0-.5-.5A6.6 6.6 0 1 0 12.5 10a.4.4 0 0 0-.5-.4z"/></svg>Nicht stören</div>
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
  let lockAnim = null;
  function setLock(up) {
    const u = clamp(up / (H * 0.6), 0, 1);
    lockUI.style.transform = `translate3d(0,${-up}px,0) scale(${1 - 0.04 * u})`;
    lockUI.style.opacity = 1 - u;
    lockBg.style.opacity = 1 - clamp((u - 0.15) / 0.6, 0, 1);
    homeEl.style.opacity = u; homeEl.style.transform = `scale(${lerp(1.12, 1, u)})`;
    lockEl.style.pointerEvents = u > 0.98 ? 'none' : 'auto';
    lockEl._up = up;
  }
  function lockSpring(to, vel, resp, damp, done) {
    if (lockAnim) lockAnim.stop();
    lockAnim = A.spring({ from: lockEl._up || 0, to, velocity: vel, response: resp, damping: damp, eps: 0.1, onUpdate: setLock, onEnd: () => { lockAnim = null; done && done(); } });
  }
  function unlock(vy) {
    if (mode !== 'lock') return; mode = 'anim';
    lockSpring(H * 0.85, Math.max(0, -vy * 1000), 0.46, 1, () => { lockEl.style.display = 'none'; mode = 'home'; });
  }
  function relock(vy) { lockSpring(0, -vy * 1000, 0.5, 0.82, () => { mode = 'lock'; }); }
  A.lock = function () {
    if (mode === 'lock') return;
    wins.forEach((w) => { w.el.style.display = 'none'; }); active = null; setSbApp('');
    lockEl.style.display = 'block'; lockEl._up = H * 0.85; setLock(H * 0.85); mode = 'anim';
    lockSpring(0, 0, 0.5, 0.9, () => { mode = 'lock'; });
  };
  function lockGesture(e) {
    e.stopPropagation(); if (lockAnim) { lockAnim.stop(); lockAnim = null; }
    drag(e, {
      move(dx, dy) { setLock(Math.max(0, -dy)); },
      end(vx, vy, dx, dy) {
        const up = -dy;
        if (up < 6 && Math.abs(dx) < 6) { lockSpring(0, 520, 0.42, 0.42); return; }       // Tippen: Hüpfer
        if (up > H * 0.26 || (-vy > 0.5 && up > 30)) unlock(vy); else relock(vy);
      },
    });
  }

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
      axis: 'x', content: track, max: () => (PAGES.length - 1) * W, pageSize: W,
      snap: (pos, v, start) => { const sp = Math.round(start / W); return clamp(Math.round((pos + v * 220) / W), Math.max(0, sp - 1), Math.min(PAGES.length - 1, sp + 1)) * W; },
      onScroll: (p) => { const n = Math.round(p / W); [...dotsEl.children].forEach((d, i) => d.classList.toggle('on', i === n)); dotsEl.style.opacity = clamp(1 - (p - (PAGES.length - 2) * W) / (W * 0.6), 0, 1); },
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

  /* ============================ Fenster / Posen ============================ */
  const FULL = { x: 0, y: 0, w: W, h: H, r: SCR_R, c: 0, op: 1 };
  const lerpPose = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t), r: Math.max(0, lerp(a.r, b.r, t)), c: lerp(a.c, b.c, t), op: clamp(lerp(a.op, b.op, t), 0, 1) });
  function setPose(w, p) {
    w.pose = p;
    const c = clamp(p.c, 0, 1), lx = lerp(0, (W - H) / 2, c), lw = lerp(W, H, c), s = Math.max(0.001, p.w / lw), lh = p.h / s;
    w.el.style.transform = `translate3d(${p.x - lx * s}px,${p.y}px,0) scale(${s})`;
    w.el.style.clipPath = `inset(0px ${W - lx - lw}px ${Math.max(0, H - lh)}px ${lx}px round ${p.r / s}px)`;
    w.el.style.opacity = p.op;
    const io = clamp((c - 0.45) / 0.4, 0, 1);
    w.li.style.cssText = `left:${lx}px;top:0;width:${lw}px;height:${lh}px;opacity:${io};display:${io > 0 ? 'block' : 'none'}`;
  }
  function animatePose(w, to, o = {}) {
    if (w.anim) w.anim.stop();
    const from = { ...w.pose };
    w.anim = A.spring({ from: 0, to: 1, velocity: o.velocity || 0, response: o.response || 0.5, damping: o.damping == null ? 0.88 : o.damping, eps: 0.0008,
      onUpdate: (t) => { setPose(w, lerpPose(from, to, t)); o.onUpdate && o.onUpdate(w.pose); },
      onEnd: () => { w.anim = null; o.done && o.done(); } });
  }
  function homeFx(p) {
    const f = clamp((p.w - 70) / (W - 70), 0, 1);
    homeEl.style.transform = `scale(${lerp(1, 0.9, f)})`; homeEl.style.opacity = lerp(1, 0.35, f);
  }
  function zOrder() { order.forEach((id, i) => { wins.get(id).el.style.zIndex = order.length - i; }); }
  function createWin(id) {
    const def = A.apps[id], e = el('div', 'win'), wc = el('div', 'wc'), li = el('div', 'li', A.icon(id));
    const root = el('div', 'app-root'); root.style.cssText = 'position:absolute;inset:0;background:#000'; wc.appendChild(root); e.append(wc, li); appsEl.appendChild(e);
    const w = { id, el: e, li, root, name: nameOf(id), pose: { ...FULL }, anim: null, slot: 0, dragY: 0 };
    if (def && def.mount) def.mount(root, { os: A, win: w });
    else root.innerHTML = `<div style="position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:18px;background:#0a0a0c;text-align:center">
      <div style="width:120px;height:120px;border-radius:27px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,.5)">${A.icon(id)}</div>
      <div style="font-size:28px;font-weight:700">${nameOf(id)}</div><div style="font-size:16px;color:rgba(235,235,245,.6)">Diese App ist im Prototyp noch nicht verfügbar.</div></div>`;
    return w;
  }

  /* ----- App öffnen / schließen ----- */
  A.openApp = function (id, fromEl) {
    if (mode !== 'home') return;
    mode = 'app';
    let w = wins.get(id);
    if (!w) { w = createWin(id); wins.set(id, w); }
    order = [id, ...order.filter((x) => x !== id)]; zOrder();
    w.from = fromEl; active = w;
    const r = fromEl ? rectOf(fromEl) : { x: W / 2 - 35, y: H / 2 - 35, w: 70, h: 70 };
    w.el.style.display = 'block'; setPose(w, { ...r, r: ICON_R, c: 1, op: 1 });
    setSbApp(w.name); $('#grip').style.opacity = 0.9;
    animatePose(w, FULL, { response: 0.5, damping: 0.88, onUpdate: homeFx, done: () => { homeEl.style.visibility = 'hidden'; } });
  };
  function iconPose(w) {
    let r = { x: W / 2 - 35, y: H / 2 - 35, w: 70, h: 70 };
    if (w.from && document.contains(w.from)) {
      const pg = w.from.closest('.page'); if (pg) pager.scrollTo(+pg.dataset.i * W, false);
      r = rectOf(w.from);
    }
    return { ...r, r: ICON_R, c: 1, op: 1 };
  }
  function goHome(w, vel) {
    mode = 'anim'; setSbApp(''); $('#grip').style.opacity = 0; homeEl.style.visibility = 'visible';
    animatePose(w, iconPose(w), { response: 0.46, damping: 0.9, velocity: vel || 0, onUpdate: homeFx, done: () => { w.el.style.display = 'none'; homeEl.style.transform = ''; homeEl.style.opacity = 1; active = null; mode = 'home'; } });
  }
  A.goHome = function () { if (mode === 'app' && active) goHome(active, 0); else if (mode === 'switcher') exitSwitcher(); };

  function homeGesture(e) {
    const w = active; if (!w) return;
    e.stopPropagation(); e.preventDefault();
    if (w.anim) { w.anim.stop(); w.anim = null; }
    homeEl.style.visibility = 'visible'; mode = 'gesture';
    drag(e, {
      move(dx, dy) {
        const up = clamp(-dy, 0, H), g = clamp(up / (H * 0.55), 0, 1), s = 1 - 0.5 * g, ww = W * s, hh = H * s;
        setPose(w, { x: (W - ww) / 2 + dx * 0.8, y: (H - hh) * 0.62 - up * 0.12, w: ww, h: hh, r: lerp(SCR_R, 40, g), c: 0, op: 1 });
        homeFx(w.pose);
      },
      end(vx, vy, dx, dy) {
        const up = -dy;
        if (-vy > 0.55 || up > H * 0.5) goHome(w, clamp(-vy * 0.6, 0, 3));
        else if (up > H * 0.12) enterSwitcher();
        else { mode = 'app'; animatePose(w, FULL, { response: 0.45, damping: 0.85, onUpdate: homeFx, done: () => { homeEl.style.visibility = 'hidden'; } }); }
      },
    });
  }
  function homeSwipe(e) {
    e.stopPropagation(); e.preventDefault();
    drag(e, { end(vx, vy, dx, dy) { if (-dy > 60 && order.length) enterSwitcher(); } });
  }

  /* ============================ App-Wechsler ============================ */
  const CW = W * 0.46, CH = (CW * H) / W, GAP = 64;
  let sw = null;
  const cardPose = (w) => ({ x: (W - CW) / 2 + w.slot * (CW + GAP) - sw.scroller.pos, y: (H - CH) / 2 + 12 + w.dragY, w: CW, h: CH, r: 30, c: 0, op: clamp(1 + Math.min(0, w.dragY) / 380, 0, 1) });
  function layoutCards() {
    order.forEach((id) => {
      const w = wins.get(id); if (!w) return;
      const p = cardPose(w); if (!w.anim) setPose(w, p);
      const q = w.anim ? w.pose : p;
      w.lbl.style.transform = `translate3d(${q.x + 6}px,${q.y - 38}px,0)`; w.lbl.style.opacity = q.op;
    });
  }
  function enterSwitcher() {
    if (!order.length) { mode = 'home'; return; }
    mode = 'anim'; $('#grip').style.opacity = 0; setSbApp('');
    homeEl.style.visibility = 'visible';
    if (!sw) sw = { scroller: new A.Scroller(appsEl, { axis: 'x', manual: true, max: () => Math.max(0, (order.length - 1) * (CW + GAP)), render: () => layoutCards() }) };
    sw.scroller.stop(); sw.scroller.pos = 0;
    switcherEl.innerHTML = ''; switcherEl.classList.add('on');
    order.forEach((id, i) => {
      const w = wins.get(id); w.slot = i; w.dragY = 0;
      w.lbl = el('div', 'lbl', `<span>${A.icon(id)}</span>${w.name}`); switcherEl.appendChild(w.lbl);
      const target = cardPose(w);
      if (w !== active) { w.el.style.display = 'block'; setPose(w, { ...target, op: 0, x: target.x + 40 }); }
      animatePose(w, target, { response: 0.52, damping: 0.88, onUpdate: () => layoutCards(), done: () => { if (i === order.length - 1) { mode = 'switcher'; appsEl.classList.add('switching'); } } });
    });
    homeEl.style.transform = 'scale(.94)'; homeEl.style.opacity = 1;
    active = null;
  }
  A.toggleSwitcher = function () { if (mode === 'home') enterSwitcher(); else if (mode === 'switcher') exitSwitcher(); };
  function leaveSwitcherUI() { switcherEl.classList.remove('on'); appsEl.classList.remove('switching'); setTimeout(() => { if (mode !== 'switcher') switcherEl.innerHTML = ''; }, 380); }
  function exitSwitcher() {
    mode = 'anim'; leaveSwitcherUI(); homeEl.style.transform = ''; homeEl.style.opacity = 1;
    let n = order.length; if (!n) { mode = 'home'; return; }
    order.forEach((id) => { const w = wins.get(id), p = w.pose;
      animatePose(w, { ...p, x: p.x + p.w * 0.1, y: p.y + p.h * 0.1, w: p.w * 0.8, h: p.h * 0.8, op: 0 }, { response: 0.4, damping: 1, done: () => { w.el.style.display = 'none'; if (--n === 0) mode = 'home'; } }); });
  }
  function selectCard(w) {
    mode = 'anim'; leaveSwitcherUI();
    order = [w.id, ...order.filter((x) => x !== w.id)]; zOrder(); active = w; w.from = w.from && document.contains(w.from) ? w.from : null;
    order.forEach((id) => { const o = wins.get(id); if (o !== w) animatePose(o, { ...o.pose, op: 0 }, { response: 0.3, damping: 1, done: () => { o.el.style.display = 'none'; } }); });
    setSbApp(w.name);
    animatePose(w, FULL, { response: 0.5, damping: 0.9, onUpdate: homeFx, done: () => { mode = 'app'; $('#grip').style.opacity = 0.9; homeEl.style.visibility = 'hidden'; } });
  }
  function killCard(w, vy) {
    order = order.filter((x) => x !== w.id); wins.delete(w.id);
    animatePose(w, { ...w.pose, y: -H * 0.7, op: 0 }, { response: 0.42, damping: 1, velocity: clamp(-vy * 0.8, 0, 6), done: () => { w.el.remove(); w.lbl.remove(); } });
    order.forEach((id, i) => { const o = wins.get(id); if (o.slotAnim) o.slotAnim.stop(); o.slotAnim = A.spring({ from: o.slot, to: i, response: 0.45, damping: 0.9, eps: 0.001, onUpdate: (x) => { o.slot = x; layoutCards(); } }); });
    const m = Math.max(0, (order.length - 1) * (CW + GAP)); if (sw.scroller.pos > m) sw.scroller.springTo(m, 0, 0.45, 1);
    if (!order.length) setTimeout(exitSwitcher, 260);
  }
  function swDown(e) {
    e.stopPropagation(); e.preventDefault();
    const cardEl = e.target.closest('.win'); const w = cardEl ? [...wins.values()].find((x) => x.el === cardEl) : null;
    let axis = null; const k = A.scale; let started = false;
    drag(e, {
      move(dx, dy, ev) {
        if (!axis) {
          if (Math.hypot(dx, dy) < 6) return;
          axis = w && dy < 0 && Math.abs(dy) > Math.abs(dx) ? 'v' : 'h';
          if (axis === 'h') sw.scroller.beginDrag();
        }
        if (axis === 'h') sw.scroller.dragTo(dx, ev.timeStamp);
        else { w.dragY = dy; layoutCards(); }
      },
      end(vx, vy, dx, dy) {
        if (!axis) { if (w) selectCard(w); else exitSwitcher(); return; }
        if (axis === 'h') { sw.scroller.endDrag(); return; }
        if (dy < -130 || vy < -0.45) killCard(w, vy);
        else { const from = w.dragY; if (w.slotAnim) w.slotAnim.stop(); w.slotAnim = A.spring({ from, to: 0, velocity: 0, response: 0.4, damping: 0.8, eps: 0.05, onUpdate: (x) => { w.dragY = x; layoutCards(); } }); }
      },
    });
  }

  /* ============================ Start ============================ */
  A.boot = function () {
    const coarse = matchMedia('(pointer:coarse)').matches;
    if (/[?&]bare/.test(location.search) || innerWidth < 800 || (coarse && innerWidth >= 900)) document.body.classList.add('bare');
    screen = $('#screen'); homeEl = $('#home'); appsEl = $('#apps'); switcherEl = $('#switcher'); lockEl = $('#lock');
    appsEl.style.pointerEvents = 'none'; // Fenster selbst fangen Eingaben (CSS: .win)
    buildStatus(); buildHome(); buildLock(); tick(); setInterval(tick, 1000);
    setLock(0); fit(); addEventListener('resize', fit);
    screen.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      const s = screen.getBoundingClientRect(), y = (e.clientY - s.top) / (s.width / W);
      if (mode === 'lock') lockGesture(e);
      else if (mode === 'switcher') swDown(e);
      else if (mode === 'app' && y > H - 40) homeGesture(e);
      else if (mode === 'home' && y > H - 40) homeSwipe(e);
    }, true);
    switcherEl.style.pointerEvents = 'none';
    new MutationObserver(() => {}).observe(document.body, { childList: true });
    addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && mode === 'lock') unlock(0);
      else if (e.key === 'Escape') A.goHome();
      else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); A.lock(); }
    });
    A.mode = () => mode;
  };
})(window.AOS);
