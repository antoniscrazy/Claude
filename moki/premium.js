// Moki Premium: einmaliger Kauf (0,50 €), Freigabe durch das Admin-Dashboard. Es gibt keine Zahlungsart im Spiel:
// die Bestellung geht als Anfrage an den Admin, der sie genehmigt oder ablehnt (nach Ablehnung 24 Stunden Pause).
// Vorteile: Designs und animierte Hintergruende, animierte Profilrahmen, Premium-Leiste im Spiel, kein Offline-Bildschirm,
// exklusive Spiele, Fruehzugriff, 50 MB Cloud-Speicher, Spiele-Wuensche.
(function () {
  "use strict";
  const A = window.MOKI_ACC, S = window.MOKI_SOCIAL;
  if (!A || !S) return;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const toast = m => { if (typeof mtoast === "function") mtoast(m); };
  const LSG = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
  const LSS = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const PRICE = "0,50 €";

  const BEN = [
    ["pal", "Zusätzliche Designs", "10 Farbwelten für ganz Moki, dazu 7 animierte Hintergründe."],
    ["img", "Animierte Profilrahmen", "10 aufwendig animierte Rahmen, Namensfarben und exklusive Titel."],
    ["crown", "Premium-Leiste im Spiel", "Zeigt dir in der Mitte, wenn jemand zuschaut, dazu deine Spielzeit."],
    ["wifi", "Kein Offline-Bildschirm", "Ohne Internet bekommst du nur einen Hinweis und spielst ohne Unterbrechung weiter."],
    ["gamepad", "Exklusive Spiele", "Spiele, die nur Premium-Mitglieder spielen können."],
    ["fwd", "Frühzugriff", "Neue Spiele früher spielen, bevor sie für alle erscheinen."],
    ["cloud", "50 MB Cloud-Speicher", "Mehr als doppelt so viel Platz für deine Spielstände (statt 20 MB)."],
    ["bulb", "Spiele-Wünsche", "Schlage Spiele vor, die wir uns als Erstes ansehen."]
  ];
  const THEMES = [
    { id: "", n: "Standard", c: ["#0a0d2b", "#00e5a8"] },
    { id: "aurora", n: "Polarlicht", v: { bg: "#04121c", panel: "#0b2335", panel2: "#12405a", accent: "#3dffb0", accent2: "#b48cff", muted: "#9ad0cf", hdr: "rgba(4,18,28,.97)", img: "radial-gradient(1100px 600px at 85% -10%,#3dffb035,transparent 60%),radial-gradient(900px 520px at -10% 40%,#b48cff30,transparent 60%)" } },
    { id: "sunset", n: "Abendrot", v: { bg: "#1b0a1c", panel: "#2e1230", panel2: "#4a1a42", accent: "#ff7a59", accent2: "#ffd166", muted: "#e0a9bd", hdr: "rgba(27,10,28,.97)", img: "radial-gradient(1100px 600px at 80% -10%,#ff7a5938,transparent 60%),radial-gradient(900px 500px at -10% 40%,#ffd16626,transparent 60%)" } },
    { id: "sakura", n: "Kirschblüte", v: { bg: "#1e0c18", panel: "#321529", panel2: "#4d1f3f", accent: "#ff8fc2", accent2: "#ffe0ef", muted: "#e3a9c7", hdr: "rgba(30,12,24,.97)", img: "radial-gradient(1000px 600px at 85% -10%,#ff8fc230,transparent 60%),radial-gradient(800px 500px at 0% 50%,#ffe0ef18,transparent 60%)" } },
    { id: "lava", n: "Lava", v: { bg: "#130706", panel: "#281210", panel2: "#3f1a14", accent: "#ff5a1f", accent2: "#ffc233", muted: "#d9a590", hdr: "rgba(19,7,6,.97)", img: "radial-gradient(1100px 600px at 80% 110%,#ff5a1f3a,transparent 60%),radial-gradient(800px 500px at 0% 0%,#ffc23322,transparent 60%)" } },
    { id: "ocean", n: "Ozean", v: { bg: "#041428", panel: "#0a2547", panel2: "#103a6b", accent: "#2ec8ff", accent2: "#7ff0e0", muted: "#8fb7e0", hdr: "rgba(4,20,40,.97)", img: "radial-gradient(1100px 600px at 70% -10%,#2ec8ff30,transparent 60%),radial-gradient(900px 500px at 0% 100%,#7ff0e022,transparent 60%)" } },
    { id: "neon", n: "Neon-Nacht", v: { bg: "#09051a", panel: "#170d2e", panel2: "#27154d", accent: "#ff2bd6", accent2: "#00f0ff", muted: "#b9a0e0", hdr: "rgba(9,5,26,.97)", img: "radial-gradient(1000px 600px at 85% -10%,#ff2bd633,transparent 60%),radial-gradient(900px 520px at -10% 60%,#00f0ff26,transparent 60%)" } },
    { id: "gold", n: "Gold-Luxus", v: { bg: "#0d0a04", panel: "#1c1608", panel2: "#2f250c", accent: "#ffd23f", accent2: "#fff1b0", muted: "#cdbd8a", hdr: "rgba(13,10,4,.97)", img: "radial-gradient(1000px 560px at 80% -10%,#ffd23f2c,transparent 60%),radial-gradient(800px 480px at 0% 50%,#fff1b014,transparent 60%)" } },
    { id: "forest", n: "Wald", v: { bg: "#06130b", panel: "#0f2618", panel2: "#173a20", accent: "#6ee26e", accent2: "#e8d56a", muted: "#9cc6a3", hdr: "rgba(6,19,11,.97)", img: "radial-gradient(1000px 580px at 85% -10%,#6ee26e26,transparent 60%),radial-gradient(800px 500px at -10% 60%,#e8d56a1c,transparent 60%)" } },
    { id: "ice", n: "Eis", v: { bg: "#09151f", panel: "#12273a", panel2: "#1b3b58", accent: "#8fdcff", accent2: "#ffffff", muted: "#a7c8dd", hdr: "rgba(9,21,31,.97)", img: "radial-gradient(1000px 580px at 80% -10%,#8fdcff30,transparent 60%),radial-gradient(800px 500px at 0% 60%,#ffffff12,transparent 60%)" } }
  ];
  THEMES.forEach(t => { if (!t.v) return; t.c = [t.v.bg, t.v.accent]; });
  const BGS = [
    { id: "", n: "Kein Hintergrund", i: "ban" }, { id: "stars", n: "Sternenhimmel", i: "star" }, { id: "aurora", n: "Polarlicht-Wellen", i: "wave" }, { id: "grid", n: "Synthwave", i: "grid" },
    { id: "sakura", n: "Kirschblüten", i: "flower" }, { id: "embers", n: "Glut", i: "flame" }, { id: "matrix", n: "Code-Regen", i: "code" }, { id: "bubbles", n: "Blasen", i: "bubble" }
  ];

  // ---------- Stil ----------
  let css = THEMES.filter(t => t.v).map(t => `html[data-pt="${t.id}"]{--bg:${t.v.bg};--panel:${t.v.panel};--panel2:${t.v.panel2};--accent:${t.v.accent};--accent2:${t.v.accent2};--muted:${t.v.muted};--bgimg:${t.v.img};--hdr:${t.v.hdr}}`).join("\n");
  css += `
html[data-pt] header{background:var(--hdr)}
#prem{background:linear-gradient(90deg,#ffd23f26,#ff7a5922);border:1px solid #ffd23f66;color:#ffe9a0}#prem:hover{background:linear-gradient(90deg,#ffd23f,#ffb347);color:#3a2a00}#prem .i{fill:currentColor;stroke:none}
.tile .xbadge.prm{background:linear-gradient(135deg,#ffd23f,#ff9f1a);border-color:#fff3b0;color:#3a2a00}
#pbg{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden}#pbg canvas{position:absolute;inset:0;width:100%;height:100%}
html.player-open #pbg{display:none}
#pbg .au{position:absolute;inset:-20%;background:radial-gradient(40% 30% at 30% 40%,#3dffb04a,transparent 70%),radial-gradient(35% 28% at 70% 30%,#b48cff44,transparent 70%),radial-gradient(40% 30% at 55% 70%,#00b8ff3a,transparent 70%);filter:blur(34px);animation:pm-au 16s ease-in-out infinite alternate}
@keyframes pm-au{0%{transform:translate(-4%,-2%) rotate(-3deg) scale(1)}100%{transform:translate(5%,3%) rotate(4deg) scale(1.15)}}
#pbg .gd{position:absolute;left:-50%;right:-50%;bottom:0;height:60%;transform-origin:50% 100%;transform:perspective(420px) rotateX(62deg);background:linear-gradient(#ff2bd655 2px,transparent 2px) 0 0/60px 60px,linear-gradient(90deg,#00f0ff55 2px,transparent 2px) 0 0/60px 60px;animation:pm-gd 1.6s linear infinite;-webkit-mask-image:linear-gradient(transparent,#000 40%);mask-image:linear-gradient(transparent,#000 40%)}
@keyframes pm-gd{to{background-position:0 60px,0 0}}
#pbg .sn{position:absolute;left:0;right:0;bottom:24%;height:26vh;background:radial-gradient(circle at 50% 100%,#ff2bd666,#ff7a5933 45%,transparent 70%);-webkit-mask-image:linear-gradient(#000,transparent);mask-image:linear-gradient(#000,transparent)}
@media (prefers-reduced-motion:reduce){#pbg .au,#pbg .gd{animation:none}}
/* Fenster */
.pmm .box{width:min(560px,100%);max-height:92vh;overflow:auto;padding:0;border-radius:26px}
.pm-hero{position:relative;padding:34px 24px 20px;text-align:center;background:radial-gradient(120% 140% at 50% -20%,#ffd23f44,transparent 60%),linear-gradient(180deg,#2a1d52,var(--panel));overflow:hidden}
.pm-crown{display:block;width:86px;height:86px;margin:0 auto 6px;filter:drop-shadow(0 6px 22px #ffd23faa);animation:pm-fl 3s ease-in-out infinite}
.pm-crown path{fill:url(#pmg)}
@keyframes pm-fl{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-6px) rotate(3deg)}}
.pm-hero h3{font-size:30px;margin:6px 0 4px;background:linear-gradient(90deg,#ffe9a0,#ffd23f,#ff9f1a);-webkit-background-clip:text;background-clip:text;color:transparent}
.pm-hero p{color:#cfd6ff;font-size:15px;line-height:1.45}
.pm-sp{position:absolute;width:6px;height:6px;border-radius:50%;background:#fff;opacity:0;animation:pm-tw 3s ease-in-out infinite}
@keyframes pm-tw{0%,100%{opacity:0;transform:scale(.4)}50%{opacity:1;transform:scale(1.2)}}
.pm-body{padding:16px 22px 22px}
.pm-list{display:grid;gap:10px;margin:4px 0 16px}
.pm-it{display:flex;gap:12px;align-items:flex-start;padding:11px 13px;border-radius:15px;background:#ffffff0d;border:1px solid #ffffff12}
.pm-it .ic{flex:none;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;font-size:20px;background:linear-gradient(135deg,#ffd23f33,#ff7a5933)}
.pm-it b{display:block;font-size:15px}.pm-it small{color:var(--muted);font-size:13px;line-height:1.35}
.pm-price{display:flex;align-items:baseline;justify-content:center;gap:10px;margin:2px 0 14px}
.pm-price b{font-size:40px;color:var(--accent2)}.pm-price span{color:var(--muted);font-size:14px}
.pm-cta{display:block;width:100%;padding:15px;border:0;border-radius:16px;font:800 17px "Segoe UI",system-ui,sans-serif;cursor:pointer;color:#3a2a00;background:linear-gradient(90deg,#ffd23f,#ffb347);box-shadow:0 8px 26px #ffb34755;position:relative;overflow:hidden}
.pm-cta:disabled{filter:grayscale(.7) brightness(.8);cursor:not-allowed;box-shadow:none}
.pm-cta::after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 30%,#fff9 50%,transparent 70%);transform:translateX(-120%);animation:pm-sh 3.2s ease-in-out infinite}
.pm-cta:disabled::after{display:none}
@keyframes pm-sh{0%,55%{transform:translateX(-120%)}100%{transform:translateX(120%)}}
.pm-sub{text-align:center;color:var(--muted);font-size:13px;margin-top:10px;line-height:1.45}
.pm-x{position:absolute;right:12px;top:12px;z-index:3;width:34px;height:34px;border-radius:50%;border:0;background:#0007;color:#fff;font-size:16px;cursor:pointer}
/* Kasse */
.pm-co{display:grid;gap:12px}
.pm-box{padding:14px 16px;border-radius:16px;background:#ffffff0d;border:1px solid #ffffff14}
.pm-box h4{font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-bottom:8px}
.pm-line{display:flex;justify-content:space-between;gap:10px;padding:5px 0;font-size:15px}.pm-line.t{border-top:1px solid #ffffff1f;margin-top:6px;padding-top:10px;font-weight:800;font-size:18px}.pm-line.t b{color:var(--accent2)}
.pm-prod{display:flex;gap:12px;align-items:center}.pm-prod .ic{flex:none;width:52px;height:52px;border-radius:14px;display:grid;place-items:center;font-size:26px;background:linear-gradient(135deg,#ffd23f,#ff9f1a)}
.pm-prod b{display:block}.pm-prod small{color:var(--muted)}
.pm-chk{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.4;color:#dfe5ff;cursor:pointer}.pm-chk input{width:20px;height:20px;margin-top:2px;accent-color:var(--accent2);flex:none}
.pm-step{display:flex;gap:8px;justify-content:center;margin-bottom:12px}.pm-step i{width:34px;height:5px;border-radius:3px;background:#ffffff26}.pm-step i.on{background:var(--accent2)}
.pm-ok{text-align:center;padding:10px 0}.pm-ok .big{font-size:58px;display:block;animation:pm-fl 3s ease-in-out infinite}
.pm-pend{display:inline-flex;align-items:center;gap:9px;padding:9px 16px;border-radius:999px;background:#ffd23f22;border:1px solid #ffd23f55;color:#ffe9a0;font-weight:700;margin:6px 0}
.pm-pend i{width:9px;height:9px;border-radius:50%;background:#ffd23f;animation:pm-pu 1.4s infinite}
@keyframes pm-pu{0%{box-shadow:0 0 0 0 #ffd23f99}70%{box-shadow:0 0 0 9px #ffd23f00}100%{box-shadow:0 0 0 0 #ffd23f00}}
.pm-cf{position:absolute;left:50%;top:30%;width:9px;height:9px;border-radius:2px;opacity:0;animation:pm-cf 1.6s ease-out forwards;pointer-events:none}
@keyframes pm-cf{0%{opacity:1;transform:translate(0,0) rotate(0)}100%{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(var(--r))}}
/* Premium-Seite */
.pmx{max-width:1000px}
.pmx .hero2{position:relative;display:flex;gap:18px;align-items:center;padding:24px;border-radius:26px;margin-bottom:22px;background:radial-gradient(120% 160% at 0 -30%,#ffd23f40,transparent 55%),linear-gradient(135deg,#2a1d52,var(--panel));border:1px solid #ffd23f44;overflow:hidden}
.pmx .hero2 .pm-crown{margin:0;width:78px;height:78px;flex:none}
.pmx .hero2 h2{margin:0 0 4px;background:linear-gradient(90deg,#ffe9a0,#ffd23f,#ff9f1a);-webkit-background-clip:text;background-clip:text;color:transparent}
.pmx .hero2 p{color:#d8defa}
.pmx h3.sec{font-size:20px;margin:26px 0 4px}.pmx p.hint{color:var(--muted);margin-bottom:12px;font-size:14px}
.pmx .opts{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:12px}
.pmx .opt{position:relative;padding:0;border-radius:18px;border:3px solid transparent;overflow:hidden;background:var(--panel);cursor:pointer;color:var(--text);font:700 14px "Segoe UI",system-ui,sans-serif;text-align:center;transition:transform .15s}
.pmx .opt:hover{transform:translateY(-3px)}.pmx .opt.on{border-color:var(--accent2);box-shadow:0 0 0 3px #ffd23f33}
.pmx .opt{display:flex;flex-direction:column}.pmx .opt .sw{display:block;height:64px;flex:none}.pmx .opt span.l{display:grid;place-items:center;flex:1;padding:8px 6px 9px;min-height:2.7em;line-height:1.15}
.pmx .opt .tick{position:absolute;right:8px;top:8px;width:22px;height:22px;border-radius:50%;background:var(--accent2);color:#3a2a00;display:none;place-items:center;font-size:13px;font-weight:900}.pmx .opt.on .tick{display:grid}
.pmx .opt .bi{display:grid;place-items:center;height:64px;flex:none;font-size:30px;background:linear-gradient(135deg,#ffffff12,#ffffff05)}
.pmx .row{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}
.pmx .gm{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:var(--gap)}
.pmx .lockt{position:relative;display:block;border-radius:var(--r);overflow:hidden;aspect-ratio:1;box-shadow:0 6px 18px #0007;filter:saturate(.7)}
.pmx .lockt .em{position:absolute;inset:0;display:grid;place-items:center;font-size:64px;opacity:.55}.pmx .lockt .nm{position:absolute;left:0;right:0;bottom:0;padding:30px 12px 11px;font-weight:800;background:linear-gradient(transparent,#000d)}
.pmx .lockt .lk{position:absolute;inset:0;display:grid;place-items:center;align-content:center;gap:6px;background:#000a;color:#ffe9a0;font-weight:800;text-align:center;padding:10px;font-size:14px}.pmx .lockt .lk b{font-size:30px}
.pmx .wish{display:flex;gap:10px;flex-wrap:wrap}.pmx .wish textarea{flex:1 1 280px;min-height:60px;padding:11px 13px;border-radius:14px;border:1px solid #ffffff22;background:var(--bg);color:var(--text);font:15px "Segoe UI",system-ui,sans-serif;resize:vertical}
.pmx .meter{height:12px;border-radius:99px;background:#ffffff18;overflow:hidden;margin:8px 0 4px}.pmx .meter i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#ffd23f,#ff9f1a)}
.pmx .benc{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}
@media (max-width:560px){.pmx .hero2{flex-direction:column;text-align:center}}
/* Premium-Leiste im Spiel: Hinweis bei Offline unten */
#moki-offsoft{position:fixed;left:50%;bottom:16px;z-index:2147483000;transform:translateX(-50%);max-width:min(560px,calc(100vw - 24px));padding:10px 18px;border-radius:999px;background:#10183fee;border:1px solid #ffd23f77;color:#ffe9a0;font:700 14px system-ui,sans-serif;display:flex;align-items:center;gap:10px;box-shadow:0 10px 30px #000a;pointer-events:none;animation:pm-in .35s ease both}
#moki-offsoft i{flex:none;width:9px;height:9px;border-radius:50%;background:#ffb35c;animation:pm-pu 1.4s infinite}
#moki-offsoft.ok i{background:#34d399;animation:none}#moki-offsoft.ok{border-color:#34d39988;color:#bff5dc}
@keyframes pm-in{from{opacity:0;transform:translate(-50%,14px)}to{opacity:1;transform:translate(-50%,0)}}
html.player-open.mk-prem #watch-banner{display:none!important}`;
  (function () { const st = document.createElement("style"); st.id = "moki-premium-css"; st.textContent = css; document.head.appendChild(st); })();

  // ---------- Zustand ----------
  const st = () => { const p = A.p || {}; const left = p.wait ? Math.max(0, p.wait - Math.floor((Date.now() - (p.waitAt || Date.now())) / 1000)) : 0; return { logged: !!A.name, prem: !!p.prem, req: p.req || "", wait: left }; };
  const fmtWait = s => { const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? h + " Std " + m + " Min" : m + " Min"; };
  const CROWN_SVG = '<svg class="pm-crown" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="pmg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b0"/><stop offset="1" stop-color="#ff9f1a"/></linearGradient></defs><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z"/></svg>';
  const sparks = n => Array.from({ length: n }, (_, i) => `<i class="pm-sp" style="left:${(8 + Math.random() * 84).toFixed(0)}%;top:${(6 + Math.random() * 70).toFixed(0)}%;animation-delay:${(Math.random() * 3).toFixed(1)}s"></i>`).join("");
  function modal(html) {
    const o = S.modal(html, "pmm"); o.querySelector(".box").style.position = "relative"; return o;
  }
  function confetti(o) {
    const cols = ["#ffd23f", "#ff7a59", "#00e5a8", "#8f7bff", "#fff"], box = o.querySelector(".box");
    for (let i = 0; i < 40; i++) { const c = document.createElement("i"); c.className = "pm-cf"; const a = Math.random() * 6.283, d = 110 + Math.random() * 200; c.style.cssText = `background:${cols[i % 5]};--dx:${Math.round(Math.cos(a) * d)}px;--dy:${Math.round(Math.sin(a) * d)}px;--r:${Math.round(Math.random() * 720 - 360)}deg;animation-delay:${(Math.random() * .25).toFixed(2)}s`; box.appendChild(c); }
  }

  // ---------- Fenster: Kein Konto / Vorteile / Kasse / Bestellung ----------
  function needAccount() {
    const o = modal(`<button class="pm-x" data-a="close" aria-label="Schließen">✕</button><div class="pm-hero">${sparks(10)}${CROWN_SVG}<h3>Moki Premium</h3><p>Premium hängt an deinem Moki-Konto.</p></div>
      <div class="pm-body"><p style="text-align:center;line-height:1.5;margin-bottom:16px">Dafür brauchst du ein Moki-Konto. Damit kann Moki deine Spielstände sichern und Premium deinem Konto zuordnen. Das Konto ist kostenlos.</p>
      <button class="pm-cta" data-a="up">Konto erstellen</button><p class="pm-sub"><a href="#" data-a="in" style="text-decoration:underline">Ich habe schon ein Konto</a></p></div>`);
    o.addEventListener("click", e => { const a = e.target.dataset && e.target.dataset.a; if (a === "up" || a === "in") { e.preventDefault(); o.close(); A.auth(a); } });
  }
  function offer() {
    const s = st();
    if (!s.logged) return needAccount();
    let label = "Premium kaufen · " + PRICE, dis = false, sub = "Einmaliger Kauf, kein Abo. Premium gilt für immer für dein Konto.";
    if (s.req === "pending") { label = "Anfrage wartet auf Freigabe"; dis = true; sub = "Dein Kauf ist beim Moki-Team eingegangen. Sobald er genehmigt wird, bekommst du Premium."; }
    else if (s.wait > 0) { label = "Neue Anfrage in " + fmtWait(s.wait); dis = true; sub = "Deine letzte Anfrage wurde abgelehnt. Nach 24 Stunden kannst du es erneut versuchen."; }
    const o = modal(`<button class="pm-x" data-a="close" aria-label="Schließen">✕</button><div class="pm-hero">${sparks(14)}${CROWN_SVG}<h3>Moki Premium</h3><p>Mehr Moki für dein Konto: Aussehen, Spiele und Komfort.</p></div>
      <div class="pm-body"><div class="pm-list">${BEN.map(b => `<div class="pm-it"><span class="ic">${S.ico(b[0], 22)}</span><div><b>${b[1]}</b><small>${b[2]}</small></div></div>`).join("")}</div>
      <div class="pm-price"><b>${PRICE}</b><span>einmalig</span></div><button class="pm-cta" data-a="buy"${dis ? " disabled" : ""}>${label}</button><p class="pm-sub">${sub}</p></div>`);
    o.addEventListener("click", e => { if (e.target.dataset && e.target.dataset.a === "buy" && !e.target.disabled) { o.close(); checkout(); } });
  }
  function checkout() {
    const s = st(); if (!s.logged) return needAccount();
    const o = modal(`<button class="pm-x" data-a="close" aria-label="Schließen">✕</button><div class="pm-body" style="padding-top:22px">
      <div class="pm-step"><i class="on"></i><i class="on"></i><i></i></div><h3 style="font-size:24px;margin-bottom:12px;color:var(--text)">Kasse</h3>
      <div class="pm-co">
        <div class="pm-box"><h4>Deine Bestellung</h4><div class="pm-prod"><span class="ic">${S.ico("crown", 28)}</span><div><b>Moki Premium</b><small>Einmalkauf · gilt für immer</small></div><b style="margin-left:auto">${PRICE}</b></div></div>
        <div class="pm-box"><h4>Konto</h4><div class="pm-line"><span>Premium geht an</span><b>${esc(A.name)}</b></div></div>
        <div class="pm-box"><h4>Zusammenfassung</h4><div class="pm-line"><span>Moki Premium</span><span>${PRICE}</span></div><div class="pm-line"><span>Lieferung</span><span>sofort nach Freigabe</span></div><div class="pm-line t"><span>Gesamt</span><b>${PRICE}</b></div></div>
        <div class="pm-box"><h4>Bezahlung</h4><p style="font-size:14px;line-height:1.45;color:#dfe5ff">Es gibt keine Online-Zahlung. Deine Bestellung geht an das Moki-Team, das sie prüft und genehmigt oder ablehnt. Bei Genehmigung bekommt dein Konto sofort Premium.</p></div>
        <label class="pm-chk"><input type="checkbox" id="pm-agree"><span>Ich habe die Nutzungsbedingungen gelesen. Wenn ich unter 18 bin, habe ich die Erlaubnis meiner Eltern.</span></label>
        <div class="tf-err" id="pm-e" role="alert"></div>
        <button class="pm-cta" id="pm-go" disabled>Jetzt kaufen · ${PRICE}</button>
        <p class="pm-sub">Einmaliger Kauf, kein Abo. Du kannst die Kasse jederzeit schließen.</p></div></div>`);
    const chk = o.querySelector("#pm-agree"), go = o.querySelector("#pm-go");
    chk.onchange = () => { go.disabled = !chk.checked; };
    go.onclick = async () => {
      go.disabled = true; go.textContent = "Wird gesendet …"; const er = o.querySelector("#pm-e"); er.textContent = "";
      let r; try { r = await A.call("moki_prem_request"); } catch (e) { r = { err: "net" }; }
      if (r.ok) { await A.refresh(); o.close(); sent(); return; }
      go.disabled = false; go.textContent = "Jetzt kaufen · " + PRICE;
      er.textContent = r.err === "pending" ? "Du hast schon eine offene Anfrage." : r.err === "wait" ? "Deine letzte Anfrage wurde abgelehnt. Neue Anfrage in " + fmtWait(r.wait | 0) + "." : r.err === "already" ? "Du hast Premium schon." : r.err === "busy" ? "Gerade sind viele Anfragen offen. Versuche es später." : r.err === "session" ? "Bitte melde dich neu an." : "Das hat nicht geklappt. Prüfe dein Internet.";
    };
  }
  function sent() {
    LSS("moki-prem-last", "pending");
    const o = modal(`<button class="pm-x" data-a="close" aria-label="Schließen">✕</button><div class="pm-body" style="padding-top:22px"><div class="pm-step"><i class="on"></i><i class="on"></i><i class="on"></i></div>
      <div class="pm-ok"><span class="big">${S.ico("mail", 56)}</span><h3 style="font-size:24px;margin:8px 0;color:var(--text)">Bestellung eingegangen</h3><div class="pm-pend"><i></i>Wird vom Moki-Team geprüft</div>
      <p style="line-height:1.5;color:#dfe5ff;margin:8px 0 16px">Du musst nichts weiter tun. Sobald deine Bestellung genehmigt wird, bekommt dein Konto Premium und du siehst hier eine Meldung. Wird sie abgelehnt, kannst du nach 24 Stunden eine neue Anfrage senden.</p></div><button class="pm-cta" data-a="close">Alles klar</button></div>`);
  }
  function welcome() {
    LSS("moki-prem-last", "prem");
    const o = modal(`<div class="pm-hero">${sparks(16)}${CROWN_SVG}<h3>Willkommen bei Premium!</h3><p>Deine Bestellung wurde genehmigt. Dein Konto ist jetzt Premium, für immer.</p></div>
      <div class="pm-body"><div class="pm-list">${BEN.slice(0, 4).map(b => `<div class="pm-it"><span class="ic">${S.ico(b[0], 22)}</span><div><b>${b[1]}</b><small>${b[2]}</small></div></div>`).join("")}</div><button class="pm-cta" data-a="go">Premium entdecken</button></div>`);
    confetti(o); o.addEventListener("click", e => { if (e.target.dataset && e.target.dataset.a === "go") { o.close(); openPage(); } });
  }
  function rejected() {
    LSS("moki-prem-last", "rejected");
    const o = modal(`<button class="pm-x" data-a="close" aria-label="Schließen">✕</button><div class="pm-body" style="padding-top:26px"><div class="pm-ok"><span class="big">${S.ico("frown", 56)}</span><h3 style="font-size:24px;margin:8px 0;color:var(--text)">Anfrage abgelehnt</h3>
      <p style="line-height:1.5;color:#dfe5ff;margin:8px 0 16px">Deine Premium-Anfrage wurde leider abgelehnt. In 24 Stunden kannst du eine neue Anfrage senden.</p></div><button class="pm-cta" data-a="close">Okay</button></div>`);
  }

  // ---------- Aussehen ----------
  const root = document.documentElement;
  let look = { pt: LSG("moki-pt", ""), bg: LSG("moki-pbg", "") };
  function applyLook() {
    const on = A.prem;
    if (on && look.pt && THEMES.some(t => t.id === look.pt)) root.setAttribute("data-pt", look.pt); else root.removeAttribute("data-pt");
    root.classList.toggle("mk-prem", !!on);
    bgSet(on ? look.bg : "");
  }
  // Hintergrund-Maschine: eine Leinwand, Teilchen je nach Art; steht still, wenn die Seite verdeckt ist oder ein Spiel laeuft
  let bgEl = null, cv = null, ctx = null, kind = "", parts = [], raf = 0, lastT = 0, W = 0, H = 0, colX = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  function bgSet(k) {
    if (k === kind && (k === "" || bgEl)) return;
    kind = k; cancelAnimationFrame(raf); raf = 0;
    if (bgEl) { bgEl.remove(); bgEl = null; cv = ctx = null; }
    if (!k) return;
    bgEl = document.createElement("div"); bgEl.id = "pbg"; bgEl.setAttribute("aria-hidden", "true");
    if (k === "aurora") bgEl.innerHTML = '<i class="au"></i>';
    else if (k === "grid") bgEl.innerHTML = '<i class="sn"></i><i class="gd"></i>';
    else { cv = document.createElement("canvas"); bgEl.appendChild(cv); ctx = cv.getContext("2d"); fit(); init(k); raf = requestAnimationFrame(loop); }
    document.body.appendChild(bgEl);
  }
  function fit() { if (!cv) return; W = cv.width = Math.min(innerWidth, 1400); H = cv.height = Math.min(innerHeight, 900); }
  addEventListener("resize", () => { if (cv) { fit(); init(kind); } });
  function init(k) {
    parts = [];
    if (k === "stars") for (let i = 0; i < 130; i++) parts.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(.4, 1.8), p: rnd(0, 6.28), s: rnd(.6, 2.2), v: rnd(2, 9) });
    else if (k === "sakura") for (let i = 0; i < 38; i++) parts.push({ x: rnd(0, W), y: rnd(-H, H), r: rnd(5, 10), a: rnd(0, 6.28), v: rnd(22, 48), sw: rnd(.6, 1.8), p: rnd(0, 6.28) });
    else if (k === "embers") for (let i = 0; i < 80; i++) parts.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(1, 3.2), v: rnd(24, 90), sw: rnd(.5, 2), p: rnd(0, 6.28), h: rnd(8, 48) });
    else if (k === "bubbles") for (let i = 0; i < 34; i++) parts.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(6, 34), v: rnd(14, 46), sw: rnd(.4, 1.2), p: rnd(0, 6.28) });
    else if (k === "matrix") { const n = Math.ceil(W / 18); colX = []; for (let i = 0; i < n; i++) colX.push({ y: rnd(-H, 0), v: rnd(60, 190), l: Math.floor(rnd(8, 22)) }); }
  }
  const GL = "01アイウエオカキクケコサシスセソタチツテトナニヌネ".split("");
  let shoot = null;
  function loop(t) {
    raf = requestAnimationFrame(loop);
    if (document.hidden || root.classList.contains("player-open")) { lastT = t; return; }
    if (t - lastT < 33) return; const dt = Math.min(.1, (t - lastT) / 1000); lastT = t;
    ctx.clearRect(0, 0, W, H);
    if (kind === "stars") {
      parts.forEach(s => { s.p += dt * s.s; s.x -= dt * s.v * .15; if (s.x < 0) s.x = W; ctx.globalAlpha = .35 + .65 * Math.abs(Math.sin(s.p)); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill(); });
      if (!shoot && Math.random() < .004) shoot = { x: rnd(W * .3, W), y: rnd(0, H * .4), l: 0 };
      if (shoot) { shoot.l += dt * 900; shoot.x -= dt * 700; shoot.y += dt * 380; ctx.globalAlpha = Math.max(0, 1 - shoot.l / 420); const g = ctx.createLinearGradient(shoot.x, shoot.y, shoot.x + 90, shoot.y - 50); g.addColorStop(0, "#fff"); g.addColorStop(1, "#fff0"); ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(shoot.x, shoot.y); ctx.lineTo(shoot.x + 90, shoot.y - 50); ctx.stroke(); if (shoot.l > 420) shoot = null; }
    } else if (kind === "sakura") {
      parts.forEach(s => { s.y += dt * s.v; s.p += dt * s.sw; s.x += Math.sin(s.p) * 24 * dt; s.a += dt * s.sw; if (s.y > H + 20) { s.y = -20; s.x = rnd(0, W); }
        ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.a); ctx.globalAlpha = .75; ctx.fillStyle = "#ffb7d5"; ctx.beginPath(); ctx.ellipse(0, 0, s.r, s.r * .55, 0, 0, 6.283); ctx.fill(); ctx.fillStyle = "#ff8fc2"; ctx.beginPath(); ctx.ellipse(s.r * .25, 0, s.r * .45, s.r * .25, 0, 0, 6.283); ctx.fill(); ctx.restore(); });
    } else if (kind === "embers") {
      parts.forEach(s => { s.y -= dt * s.v; s.p += dt * s.sw; s.x += Math.sin(s.p) * 18 * dt; if (s.y < -10) { s.y = H + 10; s.x = rnd(0, W); } const a = Math.max(0, Math.min(1, s.y / H)); ctx.globalAlpha = .25 + .75 * a; ctx.fillStyle = `hsl(${s.h + 10} 100% ${50 + a * 20}%)`; ctx.shadowColor = "#ff7a1a"; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill(); }); ctx.shadowBlur = 0;
    } else if (kind === "bubbles") {
      parts.forEach(s => { s.y -= dt * s.v; s.p += dt * s.sw; s.x += Math.sin(s.p) * 14 * dt; if (s.y < -40) { s.y = H + 40; s.x = rnd(0, W); } ctx.globalAlpha = .55; ctx.strokeStyle = "#bfefff"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.stroke(); ctx.globalAlpha = .12; ctx.fillStyle = "#8fdcff"; ctx.fill(); ctx.globalAlpha = .6; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(s.x - s.r * .35, s.y - s.r * .35, s.r * .16, 0, 6.283); ctx.fill(); });
    } else if (kind === "matrix") {
      ctx.font = "16px monospace";
      colX.forEach((c, i) => { c.y += dt * c.v; if (c.y - c.l * 16 > H) { c.y = rnd(-200, 0); c.v = rnd(60, 190); } for (let k = 0; k < c.l; k++) { const yy = c.y - k * 16; if (yy < 0 || yy > H) continue; ctx.globalAlpha = k === 0 ? .95 : Math.max(.05, .55 - k * .035); ctx.fillStyle = k === 0 ? "#d8ffe4" : "#1fe36e"; ctx.fillText(GL[(i * 7 + k * 3 + (Math.floor(t / 180) + k)) % GL.length], i * 18, yy); } });
    }
    ctx.globalAlpha = 1;
  }

  // ---------- Premium-Leiste im Spiel ----------
  const BARCSS = "#bar{border-bottom:1px solid #ffd23f66!important;box-shadow:0 2px 14px #ffd23f22!important}#moki-wt{flex:1;display:flex;justify-content:center;align-items:center;min-width:0}#moki-wt b{display:inline-flex;align-items:center;gap:8px;padding:5px 14px;border-radius:999px;background:#ffffff14;border:1px solid #ffffff22;color:#d9e1ff;font:700 13px 'Segoe UI',system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;font-variant-numeric:tabular-nums}#moki-wt.w b{background:#ff4d6d33;border-color:#ff4d6d99;color:#ffd0d8;animation:wtp 1.6s ease-in-out infinite}@keyframes wtp{0%,100%{box-shadow:0 0 0 0 #ff4d6d66}50%{box-shadow:0 0 0 8px #ff4d6d00}}@media(max-width:520px){#moki-wt b{font-size:11px;padding:4px 9px}}";
  let barStart = 0;
  function bar(html) {
    if (!/<span id="moki-gt">/.test(html)) return html;
    barStart = Date.now();
    return html.replace(/(<span id="moki-gt">[^<]*<\/span>)/, '$1<span id="moki-wt"><b>⏱ 0:00</b></span>').replace("</head>", () => "<style>" + BARCSS + "</style></head>");
  }
  setInterval(() => {
    try {
      const f = document.querySelector("#player iframe"); if (!f || !f.contentDocument) return;
      const el = f.contentDocument.getElementById("moki-wt"); if (!el) return;
      const w = window.MOKI_WATCHED && window.MOKI_WATCHED(), b = el.firstElementChild, sec = Math.floor((Date.now() - barStart) / 1000);
      el.classList.toggle("w", !!w);
      const txt = w ? "Du wirst gerade beobachtet" : "Zeit " + Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");
      if (b && b.textContent !== txt) b.textContent = txt;
    } catch (e) {}
  }, 1000);

  // ---------- Premium-Seite ----------
  CATLABEL.__prem = "Premium"; CATICON.__prem = "crown"; SVG.crown = '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z"/>';
  window.MOKI_EXT_CATS = ["__prem"].concat((window.MOKI_EXT_CATS || []).filter(c => c !== "__prem"));
  (function () { const prev = window.MOKI_EXT_COUNT; window.MOKI_EXT_COUNT = c => c === "__prem" ? "" : (prev ? prev(c) : null); })();
  const fmtMB = n => (n / 1e6).toFixed(1).replace(".0", "") + " MB";
  function gameLocked(pg) {
    const rel = pg.release ? new Date(pg.release + "T12:00:00").toLocaleDateString("de-DE", { day: "numeric", month: "long" }) : "";
    return `<div class="lockt" style="background:linear-gradient(135deg,${(pg.colors || ["#333", "#111"])[0]},${(pg.colors || ["#333", "#111"])[1]})">${pg.image ? `<img class="em" src="${pg.image}" alt="" style="width:100%;height:100%;object-fit:cover;opacity:.55">` : ""}<span class="nm">${esc(pg.title)}</span><div class="lk">${S.ico("lock", 26)}${pg.early ? "Frühzugang" + (rel ? "<br>für alle ab " + rel : "") : "Nur mit Premium"}</div></div>`;
  }
  function pageView() {
    const app = document.getElementById("app"); if (!app) return; if (!app.querySelector(".pmx")) { try { scrollTo({ top: 0 }); } catch (e) {} }
    const s = st(), prem = s.prem, pgs = window.MOKI_PRIVATE_GAMES || [];
    const excl = pgs.filter(g => g.access === "premium"), early = pgs.filter(g => g.early && !(typeof releasedPrivate === "function" && releasedPrivate(g)));
    const gl = g => { const x = games.find(y => y.id === g.id); return x ? tile(x) : gameLocked(g); };
    const q = A.quota || 20000000, b = A.bytes || 0;
    app.innerHTML = `<section class="pmx"><div class="hero2">${CROWN_SVG}<div><h2>Moki Premium</h2><p>${prem ? "Du bist Premium-Mitglied. Danke für deine Unterstützung!" : "Mehr Moki für dein Konto: Aussehen, exklusive Spiele und Komfort. Einmalig " + PRICE + "."}</p>
      ${prem ? "" : `<div class="row"><button class="pm-cta" style="width:auto;padding:12px 26px" id="pmx-buy">${!s.logged ? "Konto erstellen & Premium holen" : s.req === "pending" ? "Anfrage wartet auf Freigabe" : s.wait > 0 ? "Neue Anfrage in " + fmtWait(s.wait) : "Premium holen · " + PRICE}</button></div>`}</div></div>
      ${prem ? `<h3 class="sec">Design</h3><p class="hint">Ändert die Farben von ganz Moki. Gilt auf allen deinen Geräten, sobald du angemeldet bist.</p>
        <div class="opts" data-g="pt">${THEMES.map(t => `<button type="button" class="opt${look.pt === t.id ? " on" : ""}" data-v="${t.id}"><span class="sw" style="background:linear-gradient(135deg,${t.c[0]} 55%,${t.c[1]})"></span><span class="l">${esc(t.n)}</span><i class="tick">✓</i></button>`).join("")}</div>
        <h3 class="sec">Hintergrund</h3><p class="hint">Animierte Hintergründe. Sie pausieren im Spiel und wenn der Tab im Hintergrund ist.</p>
        <div class="opts" data-g="bg">${BGS.map(t => `<button type="button" class="opt${look.bg === t.id ? " on" : ""}" data-v="${t.id}"><span class="bi">${S.ico(t.i, 30)}</span><span class="l">${esc(t.n)}</span><i class="tick">✓</i></button>`).join("")}</div>
        <h3 class="sec">Profil</h3><p class="hint">Animierte Rahmen, Namensfarben und Titel gibt es nur für Premium.</p><div class="row"><button class="btn go" id="pmx-prof" type="button">Profil gestalten</button><button class="btn" id="pmx-me" type="button">Mein Profil ansehen</button></div>`
      : `<h3 class="sec">Das bekommst du</h3><div class="benc">${BEN.map(x => `<div class="pm-it"><span class="ic">${x[0] ? S.ico(x[0], 22) : ""}</span><div><b>${x[1]}</b><small>${x[2]}</small></div></div>`).join("")}</div>`}
      <h3 class="sec">Exklusive Premium-Spiele</h3><p class="hint">Diese Spiele gibt es nur mit Premium.</p><div class="gm">${excl.map(gl).join("") || '<p class="hint">Bald mehr.</p>'}</div>
      ${early.length ? `<h3 class="sec">Frühzugriff</h3><p class="hint">Neue Spiele, die Premium-Mitglieder vor allen anderen spielen.</p><div class="gm">${early.map(gl).join("")}</div>` : ""}
      <h3 class="sec">Cloud-Speicher</h3><p class="hint">${prem ? "Deine Spielstände haben bis zu 50 MB Platz." : "Mit Premium bekommst du 50 MB statt 20 MB."}</p>
      ${s.logged ? `<div class="meter"><i style="width:${Math.min(100, Math.round(b / (prem ? 50000000 : q) * 100))}%"></i></div><small style="color:var(--muted)">${fmtMB(b)} von ${prem ? "50 MB" : fmtMB(q)} genutzt</small>` : '<p class="hint">Melde dich an, um den Speicher zu sehen.</p>'}
      ${prem ? `<h3 class="sec">Spiele-Wunsch</h3><p class="hint">Welches Spiel soll als Nächstes auf Moki? Wir sehen uns die Wünsche von Premium-Mitgliedern zuerst an. Bis zu 3 pro Tag.</p>
        <div class="wish"><textarea id="pmx-w" maxlength="200" placeholder="Zum Beispiel: Ein Rennspiel mit Drift …"></textarea><button class="btn go" id="pmx-ws" type="button">Wunsch senden</button></div><div class="tf-err" id="pmx-we" role="alert"></div>` : ""}</section>`;
    const buy = app.querySelector("#pmx-buy"); if (buy) buy.onclick = offer;
    app.querySelectorAll(".opts").forEach(g => g.querySelectorAll(".opt").forEach(b2 => b2.onclick = () => {
      const k = g.dataset.g; look[k] = b2.dataset.v; LSS(k === "pt" ? "moki-pt" : "moki-pbg", look[k]); applyLook(); g.querySelectorAll(".opt").forEach(x => x.classList.toggle("on", x === b2));
    }));
    const pr = app.querySelector("#pmx-prof"); if (pr) pr.onclick = () => S.edit(); const me = app.querySelector("#pmx-me"); if (me) me.onclick = () => S.me();
    const ta = app.querySelector("#pmx-w"); if (ta) ["keydown", "keyup", "keypress"].forEach(t => ta.addEventListener(t, e => e.stopPropagation()));
    const ws = app.querySelector("#pmx-ws"); if (ws) ws.onclick = async () => {
      const er = app.querySelector("#pmx-we"), txt = ta.value.trim(); er.textContent = ""; if (txt.length < 3) { er.textContent = "Schreib bitte ein paar Worte."; return; }
      ws.disabled = true; let r; try { r = await A.call("moki_wish_add", { p_txt: txt }); } catch (e) { r = { err: "net" }; } ws.disabled = false;
      if (r.ok) { ta.value = ""; toast("Danke! Dein Wunsch ist angekommen."); } else er.textContent = r.err === "limit" ? "Du hast heute schon 3 Wünsche gesendet." : r.err === "prem" ? "Wünsche gibt es nur mit Premium." : r.err === "len" ? "Der Wunsch braucht 3 bis 200 Zeichen." : "Das hat nicht geklappt.";
    };
  }
  window.MOKI_EXT_VIEW = Object.assign(window.MOKI_EXT_VIEW || {}, { __prem: pageView });
  function openPage() { category = "__prem"; home(); try { scrollTo({ top: 0 }); } catch (e) {} }

  // ---------- Kopfzeile ----------
  (function () {
    const hd = document.querySelector("header"), acc = document.getElementById("acc"); if (!hd || !acc || document.getElementById("prem")) return;
    const b = document.createElement("button"); b.id = "prem"; b.type = "button"; b.className = "rndbtn"; b.title = "Moki Premium";
    b.innerHTML = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z"/></svg><span>Premium</span>'; acc.parentNode.insertBefore(b, acc);
  })();
  function open() { const s = st(); if (!s.logged) return needAccount(); if (s.prem) return openPage(); offer(); }
  document.addEventListener("click", e => { if (e.target.closest && e.target.closest("#prem")) { e.preventDefault(); open(); } });

  // ---------- Statuswechsel (Genehmigt / Abgelehnt) ----------
  let lastSeen = null;
  function onAcc() {
    applyLook();
    const s = st(), p = A.p;
    if (!p) { lastSeen = null; return; }
    const prevStored = LSG("moki-prem-last", "");
    const was = prevStored;
    if (s.prem) { if (was === "pending") welcome(); else if (was !== "prem") LSS("moki-prem-last", "prem"); }
    else if (s.req === "pending") LSS("moki-prem-last", "pending");
    else if (s.req === "rejected" && was === "pending") rejected();
    else if (was === "prem") LSS("moki-prem-last", "");
    if (document.querySelector(".pmx") && category === "__prem") pageView();
    updBtn();
  }
  function updBtn() { const b = document.getElementById("prem"); if (b) b.classList.toggle("on", A.prem); }
  addEventListener("moki-acc", onAcc);
  setInterval(() => { const s = st(); if (s.logged && !s.prem && (s.req === "pending" || LSG("moki-prem-last", "") === "pending") && !document.hidden) A.refresh(); }, 25000);
  setTimeout(() => { if (A.name) { A.refresh(); } applyLook(); }, 2500);
  applyLook();

  window.MOKI_PREMIUM = { open, bar, active: () => A.prem, offer, checkout, page: openPage, THEMES, BGS };
})();
