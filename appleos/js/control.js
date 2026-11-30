/* =====================================================================
   AppleOS · control.js — Kontrollzentrum (iPadOS 26), nach Originalscreenshots vermessen
   Öffnen: Wisch von oben rechts nach unten, oder Tippen oben rechts.
   Lange drücken auf die Verbindungs-Kachel (HOLD_MS) → erweitertes Menü.
   Alle Maße im Raster des Originalscreenshots (697×1136 px), skaliert mit U.
   ===================================================================== */
(function (A) {
  const W = 1210, { clamp, lerp } = A;
  const screen = document.getElementById('screen');
  const U = 0.605;            // Screenshot-Pixel → Punkte (2000px-Screenshot / 1210pt)
  const HOLD_MS = 600;        // Haltedauer für das erweiterte Menü
  const BLUE = '#3b8bf2';

  const CSS = `
  #cc{position:absolute;inset:0;z-index:70;opacity:0;pointer-events:none;font-family:var(--font)}
  #cc .dim{position:absolute;inset:0;background:rgba(0,0,0,.42);-webkit-backdrop-filter:blur(20px) brightness(.8);backdrop-filter:blur(20px) brightness(.8)}
  #cc .panel{position:absolute;right:2px;top:30px;width:${697 * U}px;height:${1136 * U}px;transform-origin:92% 0}
  #cc .in{position:absolute;left:0;top:0;width:697px;height:1136px;transform:scale(${U});transform-origin:0 0;color:#fff}
  #cc .v{position:absolute;inset:0;will-change:transform,opacity}
  .cc-g{position:absolute;background:linear-gradient(180deg,rgba(84,84,88,.62),rgba(50,50,53,.66));-webkit-backdrop-filter:blur(34px) saturate(1.7);backdrop-filter:blur(34px) saturate(1.7);
    box-shadow:inset 0 0 0 1.6px rgba(255,255,255,.13),inset 0 3px 2px -1px rgba(255,255,255,.34),inset 0 -4px 8px -2px rgba(255,255,255,.07),0 10px 28px rgba(0,0,0,.3)}
  .cc-c{position:absolute;display:grid;place-items:center;border-radius:50%;background:rgba(255,255,255,.17);cursor:pointer;transition:transform .4s cubic-bezier(.3,1.7,.5,1),background .22s}
  .cc-c:active,.cc-b:active{transform:scale(.9);transition-duration:.08s}
  .cc-c.on{background:var(--on)}
  .cc-c.off svg{opacity:.4}
  .cc-b{position:absolute;display:grid;place-items:center;border-radius:50%;cursor:pointer;color:#fff;transition:transform .4s cubic-bezier(.3,1.7,.5,1),background .22s,color .22s;
    background:linear-gradient(180deg,rgba(84,84,88,.62),rgba(50,50,53,.66));box-shadow:inset 0 0 0 1.6px rgba(255,255,255,.13),inset 0 3px 2px -1px rgba(255,255,255,.34),0 10px 28px rgba(0,0,0,.3);-webkit-backdrop-filter:blur(34px) saturate(1.7);backdrop-filter:blur(34px) saturate(1.7)}
  .cc-b.on{background:#f6f8fc;color:var(--ac)}
  .cc-sl{position:absolute;border-radius:64px;overflow:hidden;touch-action:none;cursor:pointer}
  .cc-sl .f{position:absolute;left:0;right:0;bottom:0;background:#fafafb}
  .cc-sl .gl{position:absolute;left:0;right:0;bottom:24px;display:grid;place-items:center;pointer-events:none}
  .cc-t{position:absolute;white-space:nowrap}
  .xt{position:absolute;left:33px;top:172px;font-size:25px;line-height:42px;font-weight:600}
  .xt small{display:flex;align-items:center;gap:6px;font-size:25px;font-weight:400;color:rgba(255,255,255,.55)}
  .xt.off,.xp.off .xt2{opacity:.5}
  .xp .xt2{position:absolute;left:119px;top:22px;font-size:25px;line-height:42px;font-weight:600}
  .xp .xt2 small{display:block;font-size:25px;font-weight:400;color:rgba(255,255,255,.55)}
  #dimmer{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;z-index:65}`;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const dimmer = document.createElement('div'); dimmer.id = 'dimmer'; screen.appendChild(dimmer);

  const g = (n, px, c = '') => A.sym(n, px, c);
  const dimC = 'color:rgba(255,255,255,.55)';
  const heartF = '<svg viewBox="0 0 24 24" width="40" height="40"><path d="M12 20.2C6.2 16.1 3.2 12.8 3.2 9.1 3.2 6.4 5.2 4.6 7.5 4.6c1.8 0 3.4 1 4.5 2.7 1.1-1.7 2.7-2.7 4.5-2.7 2.3 0 4.3 1.8 4.3 4.5 0 3.7-3 7-8.8 11.1z" fill="currentColor"/></svg>';
  const noteI = '<svg viewBox="0 0 24 24" width="38" height="38"><path d="M9.2 17.6V6.8l9.6-2.2v10.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="6.8" cy="17.8" r="2.8" fill="currentColor"/><circle cx="16.4" cy="15.4" r="2.8" fill="currentColor"/></svg>';
  const antI = '<svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 10.2V21"/><circle cx="12" cy="8.4" r="1.7" fill="currentColor"/><path d="M8.2 12.2a5.4 5.4 0 0 1 0-7.6M15.8 12.2a5.4 5.4 0 0 0 0-7.6M5.4 15a9.4 9.4 0 0 1 0-13.2M18.6 15a9.4 9.4 0 0 0 0-13.2"/></svg>';

  // ----- Zustand (beide Ansichten teilen ihn) -----
  const S = { air: false, airdrop: false, wifi: true, cell: false, bt: true, vpn: false, rot: true, mirror: false, silent: true, cam: false, calc: false, stage: true, rec: false, torch: true, dots: false, shot: false };
  let focus = false, play = false;
  const SUB = {
    air: (v) => (v ? 'Ein' : 'Aus'), wifi: (v) => (v ? 'Heim-WLAN' : 'Aus'), airdrop: (v) => (v ? 'Nur Kontakte' : 'Empfangen aus'),
    cell: (v) => (v ? 'Ein' : 'Aus'), bt: (v) => (v ? 'Ein' : 'Aus'), vpn: (v) => (v ? 'Verbunden' : 'Aus'),
  };
  const DIMMABLE = { cell: 1, vpn: 1 };

  let cc, panel, mainV, xV, open = false, anim, t = 0, xAnim, xt = 0, xOpen = false, held = false;

  const circ = (k, x, y, d, glyph, on, extra = '') => `<div class="cc-c ${extra}" data-k="${k}" style="left:${x}px;top:${y}px;width:${d}px;height:${d}px;--on:${on}">${glyph}</div>`;
  const btn = (k, x, y, glyph, ac) => `<div class="cc-b" data-k="${k}" style="left:${x}px;top:${y}px;width:132px;height:132px;--ac:${ac || '#222'}">${glyph}</div>`;

  function build() {
    cc = document.createElement('div'); cc.id = 'cc';
    const n = A.config.battery;
    const rowBtns = [
      [9, 818, 'silent', g('bell.slash.fill', 58), '#f06a6a'], [161, 818, 'cam', g('camera.fill', 62)], [314, 818, 'calc', g('calculator', 56)], [465, 818, 'stage', g('rectangle.3.group', 62), '#5aa7f8'],
      [9, 970, 'rec', g('record.circle.cc', 62)], [161, 970, 'torch', g('sun.horizon.cc', 56), '#3b8bf2'], [314, 970, 'dots', g('circle.grid.dots', 52)], [465, 970, 'shot', g('rectangle.dashed', 56)],
    ];
    cc.innerHTML = `<div class="dim"></div><div class="panel"><div class="in">
      <div class="v" id="ccMain">
        <div class="cc-g" style="left:9px;top:46px;width:57px;height:57px;border-radius:50%;display:grid;place-items:center">${g('plus', 30)}</div>
        <div class="cc-g" style="left:540px;top:46px;width:57px;height:57px;border-radius:50%;display:grid;place-items:center">${g('power', 30)}</div>
        <div class="cc-t" style="left:20px;top:138px">${g('wifi.dim', 36)}</div>
        <div class="cc-t" style="right:112px;top:136px;display:flex;align-items:center;gap:10px;font-size:29px;font-weight:600;height:36px">${g('lock.rotation', 28)}<span>${n} %</span>
          <div style="position:relative;width:58px;height:25px;border-radius:8px;background:rgba(255,255,255,.4);margin-left:2px"><div style="width:${n}%;min-width:6px;height:100%;background:#fff;border-radius:8px 3px 3px 8px"></div><i style="position:absolute;right:-6px;top:8px;width:4px;height:9px;border-radius:0 3px 3px 0;background:rgba(255,255,255,.4)"></i></div></div>

        <div class="cc-g" id="ccConn" style="left:10px;top:210px;width:283px;height:283px;border-radius:72px">
          ${circ('air', 26, 27, 102, g('airplane', 56), '#ff9f0a')}${circ('airdrop', 155, 27, 102, g('airdrop', 50), BLUE)}${circ('wifi', 26, 156, 102, g('wifi.dim', 50), BLUE)}
          ${circ('cell', 155, 156, 46, g('cellularbars.dim', 26), '#30d158', 'off')}${circ('bt', 211, 156, 46, g('bluetooth', 24), BLUE)}${circ('vpn', 155, 212, 46, g('network', 28), BLUE, 'off')}
        </div>
        <div class="cc-g" id="ccMedia" style="left:313px;top:210px;width:284px;height:283px;border-radius:72px">
          <div style="position:absolute;left:27px;top:27px;width:100px;height:101px;border-radius:30px;background:rgba(255,255,255,.14)"></div>
          <div style="position:absolute;left:180px;top:27px;width:77px;height:77px;border-radius:50%;background:rgba(255,255,255,.14);display:grid;place-items:center">${g('airplayaudio', 40)}</div>
          <div class="cc-t" style="left:32px;top:159px;font-size:31px;font-weight:700;letter-spacing:5px;line-height:30px">- -</div>
          <div class="cc-t" style="left:44px;top:216px;opacity:.4">${g('backward.fill', 44)}</div>
          <div class="cc-t" id="ccPlay" style="left:121px;top:208px;cursor:pointer"></div>
          <div class="cc-t" style="left:192px;top:216px;opacity:.4">${g('forward.fill', 44)}</div>
        </div>

        ${btn('rot', 9, 513, g('lock.rotation.cc', 64), '#ee6a6a')}${btn('mirror', 161, 513, g('rectangle.on.rectangle.cc', 62))}
        <div class="cc-g" id="ccFocus" style="left:9px;top:666px;width:284px;height:131px;border-radius:66px;cursor:pointer">
          <div style="position:absolute;left:27px;top:27px;width:78px;height:78px;border-radius:50%;background:rgba(255,255,255,.17);display:grid;place-items:center" id="ccFi"></div>
          <div class="cc-t" style="left:122px;top:43px;font-size:25px;font-weight:500;display:flex;align-items:center;gap:7px;line-height:44px"><span id="ccFt">Fokus</span>${g('chevron.up.chevron.down', 22, dimC)}</div>
        </div>
        <div class="cc-g cc-sl" id="slB" style="left:315px;top:514px;width:128px;height:283px"><div class="f"></div><div class="gl">${g('sun.max.fill', 56, 'color:#f7c946')}</div></div>
        <div class="cc-g cc-sl" id="slV" style="left:467px;top:514px;width:128px;height:283px"><div class="f"></div><div class="gl">${g('speaker.wave.3.fill', 56, 'color:#3b8bf2')}</div></div>
        ${rowBtns.map(([x, y, k, gl, ac]) => btn(k, x, y, gl, ac)).join('')}
        <div class="cc-t" style="left:628px;top:668px;color:#fff">${heartF}</div>
        <div class="cc-t" style="left:629px;top:790px;color:rgba(255,255,255,.5)">${noteI}</div>
        <div class="cc-t" style="left:629px;top:896px;color:rgba(255,255,255,.5)">${antI}</div>
      </div>

      <div class="v" id="ccX" style="opacity:0;pointer-events:none">
        <div class="cc-g xp" data-k="air" data-x="1" style="left:9px;top:42px;width:585px;height:128px;border-radius:64px">
          ${circ('air', 25, 25, 78, g('airplane', 46), '#ff9f0a')}<div class="xt2">Flugmodus<small data-s="air"></small></div></div>
        <div class="cc-g" data-k="wifi" data-x="1" style="left:9px;top:193px;width:281px;height:279px;border-radius:72px">${circ('wifi', 26, 26, 78, g('wifi.dim', 40), BLUE)}<div class="xt">WLAN<small><span data-s="wifi"></span>${g('chevron.up.chevron.down', 22, dimC)}</small></div></div>
        <div class="cc-g" data-k="airdrop" data-x="1" style="left:312px;top:193px;width:282px;height:279px;border-radius:72px">${circ('airdrop', 26, 26, 78, g('airdrop', 42), BLUE)}<div class="xt">AirDrop<small><span data-s="airdrop"></span>${g('chevron.up.chevron.down', 22, dimC)}</small></div></div>
        <div class="cc-g" data-k="cell" data-x="1" style="left:9px;top:497px;width:281px;height:279px;border-radius:72px">${circ('cell', 26, 26, 78, g('cellularbars', 38), '#30d158', 'off')}<div class="xt">Mobile Daten<small><span data-s="cell"></span></small></div></div>
        <div class="cc-g" data-k="bt" data-x="1" style="left:312px;top:497px;width:282px;height:279px;border-radius:72px">${circ('bt', 26, 26, 78, g('bluetooth', 36), BLUE)}<div class="xt">Bluetooth<small><span data-s="bt"></span>${g('chevron.up.chevron.down', 22, dimC)}</small></div></div>
        <div class="cc-g xp" data-k="vpn" data-x="1" style="left:9px;top:800px;width:585px;height:128px;border-radius:64px">
          ${circ('vpn', 25, 25, 78, g('network', 44), BLUE, 'off')}<div class="xt2">VPN<small data-s="vpn"></small></div></div>
      </div>
    </div></div>`;
    screen.appendChild(cc); panel = cc.querySelector('.panel'); mainV = cc.querySelector('#ccMain'); xV = cc.querySelector('#ccX');
    cc.querySelector('.dim').addEventListener('pointerdown', (e) => { e.stopPropagation(); if (xOpen) showX(false); else close(); });
    xV.addEventListener('pointerdown', (e) => { if (e.target === xV) showX(false); });

    // Schalter: Klick auf Kreis/Knopf, in der erweiterten Ansicht auch auf die ganze Kachel
    cc.querySelectorAll('.cc-c[data-k], .cc-b[data-k]').forEach((el) => el.addEventListener('click', (e) => { e.stopPropagation(); S[el.dataset.k] = !S[el.dataset.k]; sync(); }));
    cc.querySelectorAll('#ccX [data-x]').forEach((el) => el.addEventListener('click', () => { S[el.dataset.k] = !S[el.dataset.k]; sync(); }));
    cc.querySelector('#ccFocus').addEventListener('click', () => { focus = !focus; A.config.dnd = focus; sync(); });
    cc.querySelector('#ccPlay').addEventListener('click', () => { play = !play; sync(); });
    // langes Drücken auf die Verbindungs-Kachel
    const conn = cc.querySelector('#ccConn'); let timer = 0, sx = 0, sy = 0;
    conn.addEventListener('pointerdown', (e) => { held = false; sx = e.clientX; sy = e.clientY; clearTimeout(timer); timer = setTimeout(() => { held = true; showX(true); }, HOLD_MS); });
    const cancel = () => clearTimeout(timer);
    conn.addEventListener('pointerup', cancel); conn.addEventListener('pointerleave', cancel); conn.addEventListener('pointercancel', cancel);
    conn.addEventListener('pointermove', (e) => { if (Math.hypot(e.clientX - sx, e.clientY - sy) > 10) cancel(); });
    conn.addEventListener('click', (e) => { if (held) { e.stopPropagation(); e.preventDefault(); held = false; } }, true);

    slider(cc.querySelector('#slB'), 0.28, (v) => { dimmer.style.opacity = (1 - v) * 0.5; });
    slider(cc.querySelector('#slV'), 0.3, () => {});
    sync();
  }

  function sync() {
    cc.querySelectorAll('.cc-c[data-k], .cc-b[data-k]').forEach((el) => el.classList.toggle('on', !!S[el.dataset.k]));
    cc.querySelectorAll('.cc-c.off, .cc-c[data-k="cell"], .cc-c[data-k="vpn"]').forEach((el) => el.classList.toggle('off', !S[el.dataset.k]));
    cc.querySelectorAll('[data-s]').forEach((el) => { el.textContent = SUB[el.dataset.s](S[el.dataset.s]); });
    cc.querySelectorAll('#ccX [data-x]').forEach((el) => { const k = el.dataset.k; el.classList.toggle('off', !S[k] && !!DIMMABLE[k]); });
    cc.querySelector('#ccFi').innerHTML = focus ? g('moon.fill', 42, 'color:#7b5cf0') : g('person.fill', 40);
    const ft = cc.querySelector('#ccFt'); ft.textContent = focus ? 'Nicht stören' : 'Fokus'; ft.style.fontSize = focus ? '23px' : '25px';
    cc.querySelector('#ccPlay').innerHTML = play
      ? '<svg viewBox="0 0 24 24" width="58" height="58"><rect x="5.2" y="4" width="5" height="16" rx="1.5" fill="#fff"/><rect x="13.8" y="4" width="5" height="16" rx="1.5" fill="#fff"/></svg>' : g('play.fill', 58);
  }

  function showX(on) {
    xOpen = on; if (xAnim) xAnim.stop();
    xAnim = A.spring({ from: xt, to: on ? 1 : 0, response: 0.46, damping: 0.86, eps: 0.001, onUpdate: (v) => {
      xt = v; mainV.style.opacity = clamp(1 - v * 1.4, 0, 1); mainV.style.transform = `scale(${lerp(1, 0.93, v)})`; mainV.style.pointerEvents = v > 0.4 ? 'none' : 'auto';
      xV.style.opacity = clamp(v * 1.2, 0, 1); xV.style.transform = `scale(${lerp(1.07, 1, v)})`; xV.style.pointerEvents = v > 0.4 ? 'auto' : 'none';
    } });
  }

  function slider(el, v0, cb) {
    const f = el.querySelector('.f'); let v = v0;
    const set = (x) => { v = clamp(x, 0, 1); f.style.height = v * 100 + '%'; cb(v); }; set(v0);
    el.addEventListener('pointerdown', (e) => {
      e.stopPropagation(); el.setPointerCapture(e.pointerId);
      const r = el.getBoundingClientRect(), at = (ev) => set(1 - (ev.clientY - r.top) / r.height);
      at(e); const mv = (ev) => at(ev), up = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); };
      el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up);
    });
  }

  function setT(v) {
    t = v; cc.style.opacity = clamp(v, 0, 1); cc.style.pointerEvents = v > 0.02 ? 'auto' : 'none';
    panel.style.transform = `scale(${lerp(0.5, 1, v)})`;
  }
  function resetX() { xOpen = false; xt = 0; if (xAnim) xAnim.stop(); mainV.style.opacity = 1; mainV.style.transform = ''; mainV.style.pointerEvents = 'auto'; xV.style.opacity = 0; xV.style.transform = ''; xV.style.pointerEvents = 'none'; }
  function go(to, vel, resp, damp) {
    if (anim) anim.stop(); open = to === 1;
    anim = A.spring({ from: t, to, velocity: vel || 0, response: resp, damping: damp, eps: 0.001, onUpdate: setT, onEnd: () => { anim = null; if (!open) resetX(); } });
  }
  function openCC() { if (!cc) build(); go(1, 0, 0.5, 0.78); }
  function close() { if (cc) go(0, 0, 0.38, 1); }
  A.openCC = openCC; A.closeCC = close;

  screen.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const r = screen.getBoundingClientRect(), k = r.width / W, x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k;
    if (open) { if (!e.target.closest('.panel')) { e.stopImmediatePropagation(); e.preventDefault(); if (xOpen) showX(false); else close(); } return; }
    const m = A.mode && A.mode();
    if (!(m === 'home' || m === 'app' || m === 'lock') || y > 26 || x < W - 330) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (!cc) build();
    const y0 = e.clientY, id = e.pointerId; screen.setPointerCapture(id); let dy = 0, last = performance.now(), lv = 0, ly = y0;
    const mv = (ev) => { if (ev.pointerId !== id) return; dy = (ev.clientY - y0) / k; const now = performance.now(); lv = (ev.clientY - ly) / k / Math.max(1, now - last); ly = ev.clientY; last = now; if (anim) { anim.stop(); anim = null; } setT(clamp(dy / 170, 0, 1)); };
    const up = (ev) => { if (ev.pointerId !== id) return; screen.removeEventListener('pointermove', mv); screen.removeEventListener('pointerup', up); screen.removeEventListener('pointercancel', up);
      if (dy < 6 || dy > 60 || lv > 0.4) go(1, lv * 1.2, 0.5, 0.78); else go(0, 0, 0.38, 1); };
    screen.addEventListener('pointermove', mv); screen.addEventListener('pointerup', up); screen.addEventListener('pointercancel', up);
  }, true);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { e.stopImmediatePropagation(); if (xOpen) showX(false); else close(); } }, true);
})(window.AOS);
