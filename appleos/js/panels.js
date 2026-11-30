/* =====================================================================
   AppleOS · panels.js — Mitteilungen (Vorhang), Spotlight, Aufklapp-Fläche (Expander)
   Alle Panels sind A.Panel: Zug folgt dem Finger, Loslassen wählt nach Weg + Tempo,
   danach läuft eine gedämpfte Feder aus sichtbarer Position und sichtbarem Tempo.
   ===================================================================== */
window.AOS = window.AOS || {};
(function (A) {
  const { clamp, lerp, CFG, rub, bound, smooth } = A;
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const $ = (s, r = document) => r.querySelector(s);
  const W = 1210, H = 834;

  /* ---------- Aufklapp-Fläche: wächst aus ihrem Ursprung (Position, Größe, Rundung gemeinsam) ---------- */
  A.expander = { open: false, node: null };
  A.openExpander = function (src, w, h, html, onBuilt) {
    if (A.expander.open) return; A.expander.open = true;
    const layer = $('#exp'), dim = el('div', 'dimlayer'), box = el('div', 'xp2'), xc = el('div', 'xc2', html); box.appendChild(xc); layer.append(dim, box); layer.style.pointerEvents = 'auto';
    const sr = src.getBoundingClientRect(), s0 = $('#screen').getBoundingClientRect(), k = A.scale, s = { x: (sr.left - s0.left) / k, y: (sr.top - s0.top) / k, w: sr.width / k, h: sr.height / k };
    const tx = (W - w) / 2, ty = Math.max(80, (H - h) / 2 - 30), up = () => {
      box.style.cssText = `left:${sx.x}px;top:${sy.x}px;width:${sw.x}px;height:${sh.x}px;border-radius:${sr2.x}px`; dim.style.opacity = clamp(sp.x, 0, 1) * 0.5;
      xc.style.opacity = clamp((sp.x - 0.45) / 0.4, 0, 1); xc.style.transform = `scale(${lerp(0.94, 1, clamp(sp.x, 0, 1))})`;
    };
    const sx = new A.Spring(s.x, up, 0.05), sy = new A.Spring(s.y, up, 0.05), sw = new A.Spring(s.w, up, 0.05), sh = new A.Spring(s.h, up, 0.05), sr2 = new A.Spring(24, up, 0.05), sp = new A.Spring(0, up, 0.001);
    const go = (on, cb) => { const o = { om: 17, ze: 0.88 }; sx.to(on ? tx : s.x, o); sy.to(on ? ty : s.y, o); sw.to(on ? w : s.w, o); sh.to(on ? h : s.h, o); sr2.to(on ? 34 : 24, o); sp.to(on ? 1 : 0, { om: 17, ze: 1, cb }); };
    up(); go(true); const node = { close() { go(false, () => { layer.innerHTML = ''; layer.style.pointerEvents = 'none'; A.expander.open = false; A.expander.node = null; }); } }; A.expander.node = node;
    dim.addEventListener('pointerdown', () => node.close()); if (onBuilt) onBuilt(xc, node);
  };

  /* ---------- Mitteilungsliste: Scrollen mit Nachlauf, waagerechtes Freilegen von Aktionen, langer Druck ---------- */
  const NOTES = [['mail', 'Post', 'Nina: Der Entwurf ist fertig, schau bitte kurz drauf.'], ['messages', 'Nachrichten', 'Jonas: Treffen wir uns um 13 Uhr?'], ['clock', 'Uhr', 'Timer abgelaufen'], ['weather', 'Wetter', 'Ab 16 Uhr Regen in deiner Nähe.'], ['notes', 'Notizen', 'Erinnerung: Bewegungsphysik testen'], ['store', 'App Store', 'Dein Update ist installiert.'], ['music', 'Musik', 'Neu für dich: Nachtfahrt'], ['maps', 'Karten', 'Stau auf der A9, +12 Min.'], ['calendar', 'Kalender', 'Review um 16:15'], ['photos', 'Fotos', 'Erinnerung: Ein Jahr zuvor']];
  function noteList(host, items, opts = {}) {
    host.dataset.claim = 'all'; host.style.overflow = 'hidden'; const ct = el('div', 'nct'); host.appendChild(ct);
    const cards = items.map(([id, t, m]) => {
      const c = el('div', 'ncard2'); c.innerHTML = `<div class="nact"><button style="background:#ff6b6b">Löschen</button><button style="background:#5b8cff">Öffnen</button></div><div class="nfront"><div class="nic">${A.icon(id)}</div><div class="ntx"><b>${t}</b><span>${m}</span></div></div>`;
      ct.appendChild(c); c._f = c.querySelector('.nfront'); c._id = id; c._x = new A.Spring(0, () => { c._f.style.transform = `translate3d(${c._x.x}px,0,0)`; }, 0.05); return c;
    });
    const total = () => cards.reduce((a, c) => a + (c.isConnected && c.style.height !== '0px' ? 96 : 0), 24);
    const sc = new A.Scroller(host, { axis: 'y', manual: true, rubber: CFG.rubber.scroll, max: () => Math.max(0, total() - host.clientHeight), render: (p) => { ct.style.transform = `translate3d(0,${-p}px,0)`; } });
    let g = null;
    host.addEventListener('pointerdown', (e) => {
      if (g || e.target.closest('.nact button')) return; const card = e.target.closest('.ncard2');
      g = { id: e.pointerId, x0: e.clientX, y0: e.clientY, axis: null, card, tr: new A.Tracker() }; sc.halt(); host.setPointerCapture(e.pointerId);
      g.hold = setTimeout(() => { if (g && !g.axis && card) { opts.onHold && opts.onHold(card); g.held = true; } }, CFG.holdMs);
    });
    host.addEventListener('pointermove', (e) => {
      if (!g || e.pointerId !== g.id) return; const k = A.scale, dx = (e.clientX - g.x0) / k, dy = (e.clientY - g.y0) / k; g.tr.add(e.timeStamp / 1000, dx, dy);
      if (!g.axis) { if (Math.hypot(dx, dy) < CFG.slop) return; clearTimeout(g.hold); g.axis = Math.abs(dx) > Math.abs(dy) * 1.2 && g.card ? 'x' : 'y'; if (g.axis === 'y') { sc.beginDrag(); g.oy = dy; } else { g.card._x.grab(); g.bx = g.card._x.x; g.ox = dx; } }
      if (g.axis === 'y') sc.dragTo(dy - g.oy, e.timeStamp / 1000); else g.card._x.drive(bound(g.bx + (dx - g.ox), -170, 0, 40));
    });
    const end = (e) => {
      if (!g || e.pointerId !== g.id) return; clearTimeout(g.hold); const c = g; g = null;
      if (c.axis === 'y') sc.endDrag(e.timeStamp / 1000);
      else if (c.axis === 'x') { const v = c.tr.vel(e.timeStamp / 1000).x; c.card._x.to(c.card._x.x + v * CFG.project < -85 ? -170 : 0, { om: 17, ze: 0.9, v }); }
      else if (c.card && e.type === 'pointerup' && !c.held) opts.onTap && opts.onTap(c.card);
    };
    host.addEventListener('pointerup', end); host.addEventListener('pointercancel', end);
    cards.forEach((c) => { const [del, open] = c.querySelectorAll('.nact button'); del.addEventListener('click', () => { c.style.transition = 'height .3s,opacity .25s,margin .3s'; c.style.height = '0px'; c.style.opacity = '0'; c.style.margin = '0'; setTimeout(() => c.remove(), 320); }); open.addEventListener('click', () => opts.onTap && opts.onTap(c)); });
    return { sc, cards };
  }
  function openAppFromPanel(id, panel) {
    panel.closeTo();
    setTimeout(() => { const m = A.mode(); const f = A.front(); if (m === 'app' && f) { A.goHome(); A.openWhenHome(id); } else if (m === 'home') A.openApp(id, null); }, 420);
  }

  /* ---------- Mitteilungen: Vorhang von oben ---------- */
  function makeNotif() {
    const root = $('#notif'); root.innerHTML = '<div class="dimlayer" id="nDim"></div><div class="curtain" id="nCur"><div class="ntop"><div id="nDate"></div><div id="nTime"></div></div><div id="nList"></div><div class="nhint">Zum Schließen vom unteren Rand nach oben wischen</div></div>';
    const Pn = new A.Panel('notif', () => H, (p) => {
      const t = clamp(p, 0, 1); $('#nCur').style.transform = `translate3d(0,${(p - 1) * H}px,0)`; $('#nDim').style.opacity = 0.55 * Math.pow(t, 1.1);
      root.style.visibility = p > 0.002 ? 'visible' : 'hidden'; root.style.pointerEvents = p > 0.02 ? 'auto' : 'none';
    });
    noteList($('#nList'), NOTES, {
      onTap: (c) => openAppFromPanel(c._id, Pn),
      onHold: (c) => A.openExpander(c, 520, 220, `<div style="font-size:13px;color:var(--label2);margin-bottom:6px">${c.querySelector('b').textContent}</div><div style="font-size:19px;line-height:1.4">${c.querySelector('span').textContent}</div><div style="margin-top:22px;display:flex;gap:10px"><button class="pill2">Antworten</button><button class="pill2">Später</button></div>`),
    });
    A.panels.notif = Pn;
  }

  /* ---------- Spotlight: Suche, die auf den Zug reagiert ---------- */
  function makeSpot() {
    const root = $('#spot'); root.innerHTML = '<div class="spbg" id="spBg"></div><div class="spbox" id="spBox"><div class="spfield">' + A.sym('magnifyingglass', 22, 'color:rgba(235,235,245,.6)') + '<input id="spIn" placeholder="Suchen" autocomplete="off"></div><div id="spRes"></div></div>';
    const render = (q) => {
      const res = $('#spRes'); res.innerHTML = ''; const names = A.NAMES || {};
      Object.keys(names).filter((id) => names[id].toLowerCase().includes(q.toLowerCase())).slice(0, 7).forEach((id) => { const r = el('div', 'sprow', `<div class="spic">${A.icon(id)}</div><span>${names[id]}</span>`); r.addEventListener('click', () => openAppFromPanel(id, Ps)); res.appendChild(r); });
    };
    $('#spIn').addEventListener('input', (e) => render(e.target.value)); render('');
    const Ps = new A.Panel('spot', () => CFG.spot.travel, (p) => {
      const t = clamp(p, 0, 1), bg = $('#spBg'); root.style.visibility = p > 0.002 ? 'visible' : 'hidden'; root.style.pointerEvents = p > 0.02 ? 'auto' : 'none';
      bg.style.opacity = t; bg.style.webkitBackdropFilter = bg.style.backdropFilter = t > 0.004 ? `blur(${(26 * smooth(t)).toFixed(1)}px)` : 'none';
      $('#spBox').style.transform = `translate3d(0,${(1 - t) * 40}px,0) scale(${lerp(0.96, 1, t)})`; $('#spBox').style.opacity = clamp(t * 1.3, 0, 1);
    });
    Ps.onSettled = (tgt) => { if (tgt) $('#spIn').focus({ preventScroll: true }); else { $('#spIn').blur(); $('#spIn').value = ''; render(''); } };
    root.addEventListener('pointerdown', (e) => { if (e.target === root || e.target.id === 'spBg') Ps.closeTo(); });
    A.panels.spot = Ps;
  }
  A.initPanels = function () { A.panels = A.panels || {}; A.initCC(); makeNotif(); makeSpot(); tickPanelClock(); setInterval(tickPanelClock, 1000); };
  function tickPanelClock() { const d = new Date(), t = `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`, ds = d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }); const a = $('#nTime'), b = $('#nDate'); if (a) a.textContent = t; if (b) b.textContent = ds; }
})(window.AOS);
