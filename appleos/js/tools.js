/* AppleOS · tools.js — Physik-Fenster (Taste P): zentrale Werte live ändern, Messwerte ansehen */
(function (A) {
  const C = A.CFG, FIELDS = [
    ['panel.omega', 'Panel-Feder ω (1/s)', 8, 40, 0.5], ['panel.zeta', 'Panel-Dämpfung ζ', 0.4, 1.4, 0.02], ['slop', 'Bewegungstoleranz (pt)', 2, 24, 1], ['velWindow', 'Tempo-Fenster (s)', 0.02, 0.15, 0.005],
    ['project', 'Vorschauzeit (s)', 0.05, 0.4, 0.01], ['scroll.lambda', 'Scroll-Nachlauf λ (1/s)', 0.8, 6, 0.1], ['rubber.panel', 'Anschlag D Panel (pt)', 20, 160, 2], ['rubber.scroll', 'Anschlag D Scroll (pt)', 40, 260, 5],
    ['rubber.page', 'Anschlag D Seiten (pt)', 40, 260, 5], ['home.vFast', 'Home-Wisch ab (pt/s)', 400, 2400, 20], ['home.vPause', 'Pause unter (pt/s)', 100, 1000, 10], ['home.minUp', 'Mindestweg Umschalter (pt)', 40, 260, 2], ['holdMs', 'langer Druck (ms)', 250, 900, 10],
  ];
  const get = (p) => p.split('.').reduce((o, k) => o[k], C), set = (p, v) => { const k = p.split('.'), l = k.pop(); k.reduce((o, x) => o[x], C)[l] = v; };
  let box = null, timer = 0;
  function build() {
    box = document.createElement('div'); box.id = 'phys'; box.innerHTML = '<b>Physik</b><span class="x" id="physx">✕</span><div class="sm">[S] Startwerte · Taste P schließt · C Kontrollzentrum · N Mitteilungen · S Spotlight · A Umschalter · H Home · L Sperren · ←/→ Schnellwechsel</div><div id="physf"></div><label><input type="checkbox" id="physrm"> Bewegung reduzieren</label><pre id="physh"></pre>';
    document.body.appendChild(box);
    FIELDS.forEach(([p, t, mn, mx, st]) => { const l = document.createElement('label'); l.innerHTML = `<span>${t}</span><input type="number" min="${mn}" max="${mx}" step="${st}" value="${get(p)}">`; l.querySelector('input').addEventListener('input', (e) => { const v = parseFloat(e.target.value); if (!isNaN(v)) set(p, v); }); box.querySelector('#physf').appendChild(l); });
    box.querySelector('#physx').addEventListener('click', toggle); const rm = box.querySelector('#physrm'); rm.checked = C.reduced; rm.addEventListener('change', () => { C.reduced = rm.checked; });
  }
  function hud() { const s = A.state(), P = A.panels || {}; const f = (v) => (v == null ? '–' : v.toFixed(3)); box.querySelector('#physh').textContent = `Modus     ${s.mode}\nGeste     ${s.gesture}\nKontrollz. ${f(P.cc && P.cc.p.x)}\nMitteil.  ${f(P.notif && P.notif.p.x)}\nSpotlight ${f(P.spot && P.spot.p.x)}\nSperre    ${(s.lock || 0).toFixed(0)}\nSeite     ${(s.pager / 1210).toFixed(2)}\nApps      ${s.mru.join(', ') || '–'}`; }
  function toggle() { if (!box) build(); const on = box.style.display !== 'block'; box.style.display = on ? 'block' : 'none'; clearInterval(timer); if (on) timer = setInterval(hud, 150); }
  addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'p' && !(e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) toggle(); });
  const st = document.createElement('style'); st.textContent = '#phys{position:fixed;right:12px;top:12px;z-index:200;width:300px;background:rgba(14,16,24,.94);color:#e9ecf5;border:1px solid rgba(255,255,255,.15);border-radius:14px;padding:12px 14px;font:12px/1.4 -apple-system,Inter,sans-serif;display:none;max-height:92vh;overflow:auto}#phys b{font-size:14px}#phys .x{float:right;cursor:pointer}#phys .sm{color:#8b90a0;margin:6px 0}#phys label{display:grid;grid-template-columns:1fr 64px;gap:6px;margin:3px 0;align-items:center}#phys input[type=number]{width:64px;background:#171a24;color:#fff;border:1px solid rgba(255,255,255,.15);border-radius:6px;padding:3px 5px}#phys pre{margin:8px 0 0;background:#0a0c12;border-radius:8px;padding:8px;color:#9fe3da;font:11px ui-monospace,monospace;white-space:pre}'; document.head.appendChild(st);
})(window.AOS);
