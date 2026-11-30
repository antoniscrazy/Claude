/* AppleOS · Kontrollzentrum (Wisch von oben rechts herunter oder Tippen auf die Statusleiste rechts) */
(function (A) {
  const W = 1210, H = 834, { clamp, lerp } = A;
  const screen = document.getElementById('screen');
  const U = 0.6;                       // Design in 750px-Raster (Vorlage), skaliert auf Panelgröße
  const CSS = `
  #cc{position:absolute;inset:0;z-index:70;opacity:0;pointer-events:none}
  #cc .dim{position:absolute;inset:0;background:rgba(0,0,0,.35);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}
  #cc .panel{position:absolute;right:14px;top:34px;width:${750 * U}px;height:${1133 * U}px;transform-origin:100% 0}
  #cc .in{position:absolute;left:0;top:0;width:750px;height:1133px;transform:scale(${U});transform-origin:0 0}
  .cc-g{background:rgba(72,72,76,.58);-webkit-backdrop-filter:blur(40px) saturate(1.8);backdrop-filter:blur(40px) saturate(1.8);box-shadow:inset 0 0 0 2px rgba(255,255,255,.13),inset 0 3px 0 rgba(255,255,255,.18),0 10px 30px rgba(0,0,0,.25)}
  .cc-a{position:absolute;display:grid;place-items:center;border-radius:50%;cursor:pointer;transition:transform .38s cubic-bezier(.3,1.7,.5,1),background .2s;color:#fff}
  .cc-a:active{transform:scale(.9);transition-duration:.08s}
  .cc-a svg{width:56px;height:56px;fill:none;stroke:currentColor;stroke-width:4;stroke-linecap:round;stroke-linejoin:round}
  .cc-a.on{background:#f5f5f7;color:#222}
  .cc-a.blue.on{background:#2f7cf6;color:#fff}.cc-a.orange.on{background:#ff9f0a;color:#fff}
  .cc-a.red.on{color:#f0605e}.cc-a.bl.on{color:#3b8cf5}.cc-a.rd{color:#f0605e}
  .cc-t{position:absolute;border-radius:56px}
  .cc-sl{position:absolute;width:130px;height:253px;border-radius:65px;overflow:hidden;touch-action:none;cursor:pointer}
  .cc-sl .f{position:absolute;left:0;right:0;bottom:0;background:#fafafb}
  .cc-sl .gl{position:absolute;left:0;right:0;bottom:30px;display:grid;place-items:center;pointer-events:none}
  .cc-sl svg{width:56px;height:56px}
  #cc .txt{position:absolute;color:#fff;white-space:nowrap}
  #cc .top{position:absolute;display:grid;place-items:center;border-radius:50%;width:58px;height:58px;cursor:pointer}
  #cc .top svg{width:30px;height:30px;fill:none;stroke:#fff;stroke-width:3.6;stroke-linecap:round}
  #cc .side{position:absolute;right:-86px;width:50px;text-align:center;opacity:.7}
  #dimmer{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;z-index:65}`;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const dimmer = document.createElement('div'); dimmer.id = 'dimmer'; screen.appendChild(dimmer);

  const S = (d, fill) => `<svg viewBox="0 0 48 48" ${fill ? 'style="fill:currentColor;stroke:none"' : ''}>${d}</svg>`;
  const G = {
    plane: S('<path d="M43 29v-3L28 16V8a4 4 0 0 0-8 0v8L5 26v3l15-4.500V34l-5 3.500V41l9-2.500 9 2.500v-3.500L28 34v-9.500z"/>', 1),
    airdrop: S('<circle cx="24" cy="24" r="4" /><path d="M16 24a8 8 0 0 1 16 0M10 24a14 14 0 0 1 28 0M4 24a20 20 0 0 1 40 0" style="stroke-width:4" />'),
    wifi: S('<path d="M4 18a28 28 0 0 1 40 0M10 25a19 19 0 0 1 28 0M16 32a10 10 0 0 1 16 0"/><circle cx="24" cy="38.500" r="2" fill="currentColor"/>'),
    cell: S('<path d="M10 36V30M18 36V24M26 36V18M34 36V12" style="stroke-width:5"/>'),
    bt: S('<path d="M14 15l20 18-10 8V7l10 8-20 18"/>'),
    globe: S('<circle cx="24" cy="24" r="16"/><path d="M8 24h32M24 8c-8 9-8 23 0 32M24 8c8 9 8 23 0 32"/>'),
    rot: S('<path d="M24 8a16 16 0 1 0 14 9" /><path d="M32 8l6 9-10 2"/><rect x="18" y="22" width="12" height="10" rx="2.500" fill="currentColor" stroke="none"/><path d="M20.500 22v-3a3.500 3.500 0 0 1 7 0v3"/>'),
    mirror: S('<rect x="14" y="8" width="26" height="20" rx="4"/><rect x="6" y="16" width="26" height="22" rx="4" style="fill:rgba(60,60,64,.9)"/>'),
    moon: S('<path d="M38 28A15 15 0 0 1 20 10a15 15 0 1 0 18 18z" style="fill:#7b5cf0;stroke:none"/>'),
    bell: S('<path d="M12 34V22a12 12 0 0 1 24 0v12l3 3H9zM20 41h8M8 8l32 32" style="stroke-width:4.500"/>'),
    cam: S('<path d="M14 15l3-5h14l3 5h6a3 3 0 0 1 3 3v18a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V18a3 3 0 0 1 3-3z" style="fill:currentColor;stroke:none"/><circle cx="24" cy="26" r="7" style="stroke:#444;fill:#444" />'),
    calc: S('<rect x="9" y="4" width="30" height="40" rx="5" style="fill:currentColor;stroke:none"/><rect x="14" y="9" width="20" height="8" rx="2" style="fill:#444;stroke:none"/>' + [0, 1, 2].map((r) => [0, 1, 2].map((c) => `<circle cx="${17 + c * 7}" cy="${24 + r * 7}" r="2" style="fill:#444;stroke:none"/>`).join('')).join('')),
    stage: S('<rect x="6" y="8" width="22" height="12" rx="3"/><rect x="6" y="26" width="22" height="12" rx="3"/><rect x="32" y="8" width="10" height="30" rx="3"/>'),
    rec: S('<circle cx="24" cy="24" r="18" style="stroke-width:5"/><circle cx="24" cy="24" r="9" style="fill:currentColor;stroke:none"/>'),
    torch: S('<path d="M10 40h28M6 28h8M34 28h8M13 16l5 5M35 16l-5 5M24 8v8"/>'),
    dots: S('<g style="fill:currentColor;stroke:none">' + [0, 1, 2, 3].map((r) => [0, 1].map((c) => `<circle cx="${17 + c * 14}" cy="${11 + r * 9.500}" r="2.800"/>`).join('')).join('') + '</g>'),
    shot: S('<path d="M7 18V9a2 2 0 0 1 2-2h9M30 7h9a2 2 0 0 1 2 2v9M41 30v9a2 2 0 0 1-2 2h-9M18 41H9a2 2 0 0 1-2-2v-9" style="stroke-width:5"/>'),
    sun: S('<circle cx="24" cy="24" r="8" style="fill:#f7c946;stroke:none"/><path d="M24 6v6M24 36v6M6 24h6M36 24h6M11 11l4 4M33 33l4 4M11 37l4-4M33 15l4-4" style="stroke:#f7c946;stroke-width:3.500"/>'),
    vol: S('<path d="M6 19h8l10-8v26l-10-8H6z" style="fill:#3b8cf5;stroke:none"/><path d="M30 17a10 10 0 0 1 0 14M35 12a17 17 0 0 1 0 24" style="stroke:#3b8cf5;stroke-width:4"/>'),
  };
  const topI = { plus: '<svg viewBox="0 0 30 30"><path d="M15 5v20M5 15h20"/></svg>', power: '<svg viewBox="0 0 30 30"><path d="M15 4v10M9 8a9 9 0 1 0 12 0"/></svg>' };

  let cc, panel, open = false, anim, t = 0;
  function build() {
    cc = document.createElement('div'); cc.id = 'cc';
    const a = (x, y, d, g, cls = '', on = false) => `<div class="cc-a cc-g ${cls}${on ? ' on' : ''}" data-t style="left:${x}px;top:${y}px;width:${d}px;height:${d}px">${g}</div>`;
    const n = A.config.battery;
    cc.innerHTML = `<div class="dim"></div><div class="panel"><div class="in">
      <div class="top cc-g" style="left:62px;top:20px">${topI.plus}</div><div class="top cc-g" style="left:592px;top:20px">${topI.power}</div>
      <div class="txt" style="left:76px;top:135px">${G.wifi.replace('<svg', '<svg width="34" height="34"')}</div>
      <div class="txt" style="right:225px;top:127px;font-size:30px;font-weight:600;display:flex;gap:14px;align-items:center"><svg width="26" height="26" viewBox="0 0 13 14" fill="#fff"><path d="M12 9.600A6 6 0 0 1 4.300.900a.4.4 0 0 0-.5-.5A6.600 6.600 0 1 0 12.500 10a.4.4 0 0 0-.5-.4z"/></svg><span>${n} %</span></div>
      <div class="txt" style="left:560px;top:130px"><div style="width:56px;height:26px;border-radius:9px;background:rgba(255,255,255,.35);overflow:hidden"><div style="width:${n}%;height:100%;background:#fff"></div></div></div>
      <div class="cc-t cc-g" style="left:62px;top:212px;width:285px;height:280px;border-radius:56px"></div>
      ${a(90, 237, 100, G.plane, 'orange')}${a(218, 237, 100, G.airdrop)}${a(90, 367, 100, G.wifi, 'blue', true)}
      <div class="cc-a cc-g" data-t style="left:218px;top:367px;width:47px;height:47px;opacity:.7">${G.cell.replace('<svg', '<svg style="width:28px;height:28px"')}</div>
      <div class="cc-a cc-g blue on" data-t style="left:274px;top:367px;width:47px;height:47px">${G.bt.replace('<svg', '<svg style="width:28px;height:28px"')}</div>
      <div class="cc-a cc-g" data-t style="left:218px;top:420px;width:47px;height:47px;opacity:.7">${G.globe.replace('<svg', '<svg style="width:28px;height:28px"')}</div>
      <div class="cc-t cc-g" style="left:367px;top:212px;width:281px;height:280px"></div>
      <div style="position:absolute;left:394px;top:258px;width:100px;height:56px;border-radius:12px;background:linear-gradient(135deg,#7a8a9a,#3a4654)"></div>
      <div class="cc-a cc-g" style="left:546px;top:238px;width:77px;height:77px">${G.airdrop.replace('<svg', '<svg style="width:40px;height:40px"')}</div>
      <div class="txt" style="left:398px;top:340px;font-size:28px;font-weight:700">Kein Titel</div><div class="txt" style="left:398px;top:376px;font-size:28px;color:rgba(235,235,245,.5)">Musik</div>
      <div class="txt cc-play" style="left:408px;top:418px;font-size:0;display:flex;align-items:center;gap:44px"><svg width="46" height="46" viewBox="0 0 46 46" fill="none" stroke="#fff" stroke-width="3.500"><path d="M23 6a17 17 0 1 0 17 17M23 2l-6 4 6 4" stroke-linecap="round" stroke-linejoin="round"/><text x="23" y="29" font-size="14" font-weight="700" fill="#fff" stroke="none" text-anchor="middle">10</text></svg><svg class="pp" width="50" height="54" viewBox="0 0 50 54" fill="#fff"><path d="M8 4l38 23L8 50z"/></svg><svg width="46" height="46" viewBox="0 0 46 46" fill="none" stroke="#fff" stroke-width="3.500"><path d="M23 6a17 17 0 1 1-17 17M23 2l6 4-6 4" stroke-linecap="round" stroke-linejoin="round"/><text x="23" y="29" font-size="14" font-weight="700" fill="#fff" stroke="none" text-anchor="middle">10</text></svg></div>
      ${a(62, 515, 131, G.rot, 'red', true)}${a(215, 515, 131, G.mirror)}
      <div class="cc-t cc-g" style="left:62px;top:668px;width:283px;height:129px;border-radius:65px"></div>
      <div class="cc-a" data-t style="left:90px;top:696px;width:75px;height:75px;background:#f5f5f7">${G.moon}</div><div class="txt" style="left:184px;top:700px;font-size:25px;font-weight:500;line-height:32px;white-space:normal;width:110px">Nicht<br>stören</div>
      <div class="cc-sl cc-g" id="slB" style="left:367px;top:515px"><div class="f"></div><div class="gl">${G.sun}</div></div>
      <div class="cc-sl cc-g" id="slV" style="left:519px;top:515px"><div class="f"></div><div class="gl">${G.vol}</div></div>
      ${a(62, 820, 131, G.bell, 'rd', true)}${a(215, 820, 131, G.cam)}${a(367, 820, 131, G.calc)}${a(519, 820, 131, G.stage, 'bl', true)}
      ${a(62, 970, 131, G.rec)}${a(215, 970, 131, G.torch, 'bl', true)}${a(367, 970, 131, G.dots)}${a(519, 970, 131, G.shot)}
    </div></div>`;
    screen.appendChild(cc); panel = cc.querySelector('.panel');
    cc.querySelector('.dim').addEventListener('pointerdown', (e) => { e.stopPropagation(); close(); });
    cc.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => b.classList.toggle('on')));
    cc.querySelector('.pp').parentNode.addEventListener('click', (e) => { const p = cc.querySelector('.pp'); p.innerHTML = p.dataset.p ? '<path d="M8 4l38 23L8 50z"/>' : '<rect x="9" y="5" width="11" height="44" rx="3"/><rect x="30" y="5" width="11" height="44" rx="3"/>'; p.dataset.p = p.dataset.p ? '' : '1'; });
    slider(cc.querySelector('#slB'), 0.85, (v) => { dimmer.style.opacity = (1 - v) * 0.5; });
    slider(cc.querySelector('#slV'), 0.3, () => {});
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
  function go(to, vel, resp, damp) {
    if (anim) anim.stop(); open = to === 1;
    anim = A.spring({ from: t, to, velocity: vel || 0, response: resp, damping: damp, eps: 0.001, onUpdate: setT, onEnd: () => { anim = null; } });
  }
  function openCC() { if (!cc) build(); go(1, 0, 0.5, 0.78); }
  function close() { if (cc) go(0, 0, 0.38, 1); }
  A.openCC = openCC; A.closeCC = close;

  screen.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const r = screen.getBoundingClientRect(), k = r.width / W, x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k;
    if (open) { if (!e.target.closest('.panel')) { e.stopImmediatePropagation(); e.preventDefault(); close(); } return; }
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
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { e.stopImmediatePropagation(); close(); } }, true);
})(window.AOS);
