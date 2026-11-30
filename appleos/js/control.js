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
  .cc-a svg{width:56px;height:56px}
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
  #cc .top{color:#fff}
  #cc .side{position:absolute;right:-86px;width:50px;text-align:center;opacity:.7}
  #dimmer{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;z-index:65}`;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const dimmer = document.createElement('div'); dimmer.id = 'dimmer'; screen.appendChild(dimmer);

  const g = (n, px = 56, st = '') => A.sym(n, px, st);
  const G = { plane: g('airplane'), airdrop: g('airplayaudio'), wifi: g('wifi'), cell: g('cellularbars.dim', 30), bt: g('bluetooth', 30), globe: g('globe', 30), rot: g('lock.rotation'), mirror: g('rectangle.on.rectangle'),
    moon: g('moon.fill', 46, 'color:#7b5cf0'), bell: g('bell.slash.fill'), cam: g('camera.fill'), calc: g('calculator'), stage: g('stage.manager'), rec: g('record.circle'), torch: g('sun.horizon'), dots: g('circle.grid.2x4'), shot: g('rectangle.dashed'),
    sun: g('sun.max.fill', 56, 'color:#f7c946'), vol: g('speaker.wave.3.fill', 56, 'color:#3b8cf5') };
  const topI = { plus: g('plus', 30), power: g('power', 30) };

  let cc, panel, open = false, anim, t = 0;
  function build() {
    cc = document.createElement('div'); cc.id = 'cc';
    const a = (x, y, d, g, cls = '', on = false) => `<div class="cc-a cc-g ${cls}${on ? ' on' : ''}" data-t style="left:${x}px;top:${y}px;width:${d}px;height:${d}px">${g}</div>`;
    const n = A.config.battery;
    cc.innerHTML = `<div class="dim"></div><div class="panel"><div class="in">
      <div class="top cc-g" style="left:62px;top:20px">${topI.plus}</div><div class="top cc-g" style="left:592px;top:20px">${topI.power}</div>
      <div class="txt" style="left:76px;top:135px">${g('wifi', 34)}</div>
      <div class="txt" style="right:62px;top:118px;height:48px;display:flex;gap:16px;align-items:center;font-size:30px;font-weight:600">${g('moon.fill', 30)}${g('lock.rotation', 32)}<span style="margin-left:2px">${n} %</span>
        <div style="position:relative;width:60px;height:28px;border-radius:9px;background:rgba(255,255,255,.34);overflow:hidden"><div style="width:${n}%;height:100%;background:#fff"></div></div></div>
      <div class="cc-t cc-g" style="left:62px;top:212px;width:285px;height:280px;border-radius:56px"></div>
      ${a(90, 237, 100, G.plane, 'orange')}${a(218, 237, 100, G.airdrop)}${a(90, 367, 100, G.wifi, 'blue', true)}
      <div class="cc-a cc-g" data-t style="left:218px;top:367px;width:47px;height:47px;opacity:.7">${g('cellularbars.dim', 28)}</div>
      <div class="cc-a cc-g blue on" data-t style="left:274px;top:367px;width:47px;height:47px">${g('bluetooth', 28)}</div>
      <div class="cc-a cc-g" data-t style="left:218px;top:420px;width:47px;height:47px;opacity:.7">${g('globe', 28)}</div>
      <div class="cc-t cc-g" style="left:367px;top:212px;width:281px;height:280px"></div>
      <div style="position:absolute;left:394px;top:258px;width:100px;height:56px;border-radius:12px;background:linear-gradient(135deg,#7a8a9a,#3a4654)"></div>
      <div class="cc-a cc-g" style="left:546px;top:238px;width:77px;height:77px">${g('airplayaudio', 40)}</div>
      <div class="txt" style="left:398px;top:340px;font-size:28px;font-weight:700">Kein Titel</div><div class="txt" style="left:398px;top:376px;font-size:28px;color:rgba(235,235,245,.5)">Musik</div>
      <div class="txt cc-play" style="left:408px;top:414px;font-size:0;display:flex;align-items:center;gap:40px">${g('gobackward.10', 50)}<span class="pp">${g('play.fill', 54)}</span>${g('goforward.10', 50)}</div>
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
    cc.querySelector('.pp').addEventListener('click', () => { const p = cc.querySelector('.pp'); p.dataset.p = p.dataset.p ? '' : '1'; p.innerHTML = p.dataset.p ? '<svg viewBox="0 0 24 24" width="54" height="54"><rect x="6" y="4.500" width="4.200" height="15" rx="1.300" fill="currentColor"/><rect x="13.800" y="4.500" width="4.200" height="15" rx="1.300" fill="currentColor"/></svg>' : g('play.fill', 54); });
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
