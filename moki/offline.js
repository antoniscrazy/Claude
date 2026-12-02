// Moki: ohne Internet wird Startseite oder Spiel sofort durch einen Hinweis-Bildschirm ersetzt, damit keine Spieldaten
// verloren gehen. Sobald die Verbindung wieder da ist, zeigt er kurz "Wieder online" und verschwindet von selbst.
(function () {
  "use strict";
  const ID = "moki-offline";
  let el = null, since = 0, tClock = 0, tHide = 0, tCount = 0, nextCheck = 0;

  const CSS = `
#${ID}{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:20px;overflow:auto;color:#eaf0ff;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#080b17;animation:mof-in .3s ease both}
#${ID}.mof-out{animation:mof-out .45s ease both}
@keyframes mof-in{from{opacity:0}to{opacity:1}}@keyframes mof-out{to{opacity:0;transform:scale(1.02)}}
/* Hintergrund: Nordlicht-Flecken, Raster, Sterne */
#${ID} .mof-bg{position:absolute;inset:0;overflow:hidden;pointer-events:none}
#${ID} .mof-bl{position:absolute;border-radius:50%;filter:blur(70px);opacity:.55;will-change:transform}
#${ID} .mof-b1{width:46vmax;height:46vmax;left:-14vmax;top:-18vmax;background:radial-gradient(circle,#00e5a855,transparent 65%);animation:mof-d1 16s ease-in-out infinite}
#${ID} .mof-b2{width:42vmax;height:42vmax;right:-14vmax;bottom:-16vmax;background:radial-gradient(circle,#ffd23f40,transparent 65%);animation:mof-d2 19s ease-in-out infinite}
#${ID} .mof-b3{width:36vmax;height:36vmax;right:8vmax;top:-12vmax;background:radial-gradient(circle,#6a5cff55,transparent 65%);animation:mof-d1 22s ease-in-out infinite reverse}
@keyframes mof-d1{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(6vmax,5vmax) scale(1.15)}}
@keyframes mof-d2{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(-7vmax,-4vmax) scale(1.1)}}
#${ID} .mof-grid{position:absolute;inset:0;background-image:linear-gradient(#ffffff0a 1px,transparent 1px),linear-gradient(90deg,#ffffff0a 1px,transparent 1px);background-size:44px 44px;-webkit-mask-image:radial-gradient(70% 60% at 50% 45%,#000 20%,transparent 75%);mask-image:radial-gradient(70% 60% at 50% 45%,#000 20%,transparent 75%);animation:mof-gr 30s linear infinite}
@keyframes mof-gr{to{background-position:44px 44px,44px 44px}}
#${ID} .mof-star{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff;opacity:0;animation:mof-tw 4s ease-in-out infinite}
@keyframes mof-tw{0%,100%{opacity:0;transform:scale(.6)}50%{opacity:.85;transform:scale(1.2)}}
/* Inhalt */
#${ID} .mof-box{position:relative;width:min(560px,100%);text-align:center;animation:mof-up .6s cubic-bezier(.2,.9,.3,1) both}
@keyframes mof-up{from{opacity:0;transform:translateY(18px) scale(.97)}to{opacity:1;transform:none}}
#${ID} .mof-scene{display:block;width:min(430px,92%);height:auto;margin:0 auto 4px;overflow:visible}
#${ID} .mof-m{font:800 .78rem/1 system-ui,sans-serif;letter-spacing:.26em;text-transform:uppercase;background:linear-gradient(90deg,#00e5a8,#ffd23f);-webkit-background-clip:text;background-clip:text;color:transparent;margin:6px 0 8px}
#${ID} h1{font-size:clamp(1.9rem,6vw,2.7rem);font-weight:800;margin:0 0 8px;line-height:1.1;letter-spacing:-.01em}
#${ID} .mof-lead{margin:0 auto 18px;max-width:420px;color:#c3cdea;line-height:1.5;font-size:1.05rem}
#${ID} .mof-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:0 0 18px;text-align:left}
#${ID} .mof-c{padding:12px 12px 13px;border-radius:16px;background:linear-gradient(180deg,#ffffff12,#ffffff06);border:1px solid #ffffff1c;backdrop-filter:blur(6px);animation:mof-up .6s cubic-bezier(.2,.9,.3,1) both}
#${ID} .mof-c:nth-child(1){animation-delay:.12s}#${ID} .mof-c:nth-child(2){animation-delay:.22s}#${ID} .mof-c:nth-child(3){animation-delay:.32s}
#${ID} .mof-c svg{width:24px;height:24px;fill:none;stroke:url(#mof-g);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;margin-bottom:6px;display:block}
#${ID} .mof-c b{display:block;font-size:.88rem;margin-bottom:2px}#${ID} .mof-c span{display:block;color:#a9b4d6;font-size:.76rem;line-height:1.35}
#${ID} .mof-row{display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap}
#${ID} .mof-st{display:inline-flex;align-items:center;gap:9px;padding:9px 16px;border-radius:999px;background:#ffffff12;border:1px solid #ffffff22;font-size:.88rem;color:#d7def5}
#${ID} .mof-st i{width:9px;height:9px;border-radius:50%;background:#ffb35c;animation:mof-pu 1.4s infinite}
@keyframes mof-pu{0%{box-shadow:0 0 0 0 #ffb35c99}70%{box-shadow:0 0 0 9px #ffb35c00}100%{box-shadow:0 0 0 0 #ffb35c00}}
#${ID} .mof-btn{position:relative;font:inherit;font-weight:700;padding:11px 22px;border:0;border-radius:13px;background:linear-gradient(90deg,#00e5a8,#ffd23f);color:#06231c;cursor:pointer;overflow:hidden;transition:transform .1s,filter .15s}
#${ID} .mof-btn:hover{filter:brightness(1.07)}#${ID} .mof-btn:active{transform:scale(.97)}
#${ID} .mof-btn::after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 30%,#ffffff66 50%,transparent 70%);transform:translateX(-120%);animation:mof-sh 3.4s ease-in-out infinite}
@keyframes mof-sh{0%,55%{transform:translateX(-120%)}100%{transform:translateX(120%)}}
#${ID} .mof-time{margin-top:14px;color:#8f9bc0;font-size:.8rem;letter-spacing:.02em}
#${ID} .mof-time b{color:#cfd8f4;font-variant-numeric:tabular-nums}
/* Szene */
#${ID} .mof-dash{stroke-dasharray:6 8;animation:mof-dash 1.1s linear infinite}
@keyframes mof-dash{to{stroke-dashoffset:-14}}
#${ID} .mof-pkt{animation:mof-pk 2.4s ease-in infinite}
#${ID} .mof-pkt.p2{animation-delay:.8s}#${ID} .mof-pkt.p3{animation-delay:1.6s}
@keyframes mof-pk{0%{transform:translateX(0);opacity:0}12%{opacity:1}70%{transform:translateX(86px);opacity:1}78%,100%{transform:translateX(94px);opacity:0}}
#${ID} .mof-spark{transform-origin:center;transform-box:fill-box;animation:mof-sp 1.3s ease-in-out infinite}
@keyframes mof-sp{0%,100%{opacity:.15;transform:scale(.6) rotate(0)}45%{opacity:1;transform:scale(1.15) rotate(25deg)}60%{opacity:.5}}
#${ID} .mof-w1,#${ID} .mof-w2,#${ID} .mof-w3{animation:mof-wf 2.2s ease-in-out infinite;opacity:.25}
#${ID} .mof-w2{animation-delay:.25s}#${ID} .mof-w1{animation-delay:.5s}
@keyframes mof-wf{0%,100%{opacity:.18}40%{opacity:1}}
#${ID} .mof-ring{transform-origin:center;transform-box:fill-box;animation:mof-rg 2.6s ease-out infinite;opacity:0}
#${ID} .mof-ring.r2{animation-delay:1.3s}
@keyframes mof-rg{0%{opacity:.7;transform:scale(.5)}100%{opacity:0;transform:scale(2.4)}}
#${ID} .mof-float{animation:mof-fl 4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
#${ID} .mof-float.f2{animation-delay:-2s}
@keyframes mof-fl{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
#${ID} .mof-dot3::after{content:"";display:inline-block;width:1.1em;text-align:left;animation:mof-dt 1.4s steps(4,end) infinite}
@keyframes mof-dt{0%{content:""}25%{content:"."}50%{content:".."}75%{content:"..."}}
/* Wieder online */
#${ID}.mof-ok .mof-bl{filter:blur(70px) hue-rotate(0)}
#${ID} .mof-okbox{display:none;text-align:center;animation:mof-up .5s cubic-bezier(.2,.9,.3,1) both}
#${ID}.mof-ok .mof-okbox{display:block}#${ID}.mof-ok .mof-main{display:none}
#${ID} .mof-okbox svg{width:120px;height:120px;display:block;margin:0 auto 10px}
#${ID} .mof-okc{stroke:#00e5a8;stroke-width:3;fill:none;stroke-dasharray:289;stroke-dashoffset:289;animation:mof-dr .6s .05s ease forwards}
#${ID} .mof-okt{stroke:#ffd23f;stroke-width:5;fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:60;stroke-dashoffset:60;animation:mof-dr .45s .55s ease forwards}
@keyframes mof-dr{to{stroke-dashoffset:0}}
#${ID} .mof-conf{position:absolute;left:50%;top:44%;width:8px;height:8px;border-radius:2px;opacity:0;animation:mof-cf 1.1s .5s ease-out forwards}
@keyframes mof-cf{0%{opacity:1;transform:translate(0,0) rotate(0)}100%{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(var(--r))}}
@media (max-width:520px){#${ID} .mof-cards{grid-template-columns:1fr}#${ID} .mof-c{display:flex;gap:10px;align-items:flex-start}#${ID} .mof-c svg{margin:2px 0 0;flex:none}}
@media (prefers-reduced-motion:reduce){#${ID} *{animation-duration:.01s!important;animation-iteration-count:1!important}}`;

  const SCENE = `<svg class="mof-scene" viewBox="0 0 430 190" aria-hidden="true">
  <defs>
    <linearGradient id="mof-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#00e5a8"/><stop offset="1" stop-color="#ffd23f"/></linearGradient>
    <linearGradient id="mof-g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#26335f"/><stop offset="1" stop-color="#151c38"/></linearGradient>
  </defs>
  <!-- Wlan-Signal ueber der Mitte -->
  <g transform="translate(215 34)" fill="none" stroke="url(#mof-g)" stroke-width="5" stroke-linecap="round">
    <circle class="mof-ring" r="14" stroke-width="2"/><circle class="mof-ring r2" r="14" stroke-width="2"/>
    <path class="mof-w3" d="M-34 -2a48 48 0 0 1 68 0"/><path class="mof-w2" d="M-23 9a31 31 0 0 1 46 0"/><path class="mof-w1" d="M-12 20a15 15 0 0 1 24 0"/>
    <circle cx="0" cy="30" r="3.2" fill="url(#mof-g)" stroke="none"/>
  </g>
  <!-- Verbindungslinie mit Datenpaketen, die vor der Luecke verschwinden -->
  <path class="mof-dash" d="M96 128H190" stroke="#ffffff55" stroke-width="3" stroke-linecap="round" fill="none"/>
  <path d="M240 128H334" stroke="#ffffff22" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 9" fill="none"/>
  <g fill="url(#mof-g)"><rect class="mof-pkt" x="96" y="124" width="9" height="8" rx="2"/><rect class="mof-pkt p2" x="96" y="124" width="9" height="8" rx="2"/><rect class="mof-pkt p3" x="96" y="124" width="9" height="8" rx="2"/></g>
  <!-- Funken an der Luecke -->
  <g transform="translate(215 128)" stroke="#ffd23f" stroke-width="3" stroke-linecap="round" fill="none"><g class="mof-spark"><path d="M0 -14V-4M0 4V14M-14 0H-4M4 0H14M-9 -9L-5 -5M5 5L9 9M9 -9L5 -5M-5 5L-9 9"/></g></g>
  <!-- Controller links -->
  <g transform="translate(30 98)"><g class="mof-float">
    <rect x="0" y="6" width="68" height="46" rx="20" fill="url(#mof-g2)" stroke="#ffffff33" stroke-width="2"/>
    <path d="M16 22v14M9 29h14" stroke="url(#mof-g)" stroke-width="4" stroke-linecap="round"/>
    <circle cx="48" cy="24" r="4" fill="#00e5a8"/><circle cx="57" cy="32" r="4" fill="#ffd23f"/><circle cx="39" cy="32" r="4" fill="#6a5cff"/>
  </g></g>
  <!-- Wolke rechts -->
  <g transform="translate(332 94)"><g class="mof-float f2">
    <path d="M18 56h46a18 18 0 0 0 2-35.900A24 24 0 0 0 20 28a14 14 0 0 0-2 28z" fill="url(#mof-g2)" stroke="#ffffff33" stroke-width="2"/>
    <path d="M30 40l9 9 17-18" stroke="url(#mof-g)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  </g></g>
</svg>`;

  const ICON = {
    save: '<svg viewBox="0 0 24 24"><path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 8.5a4 4 0 0 1-.5 7.9"/><path d="M12 12v7m0 0l-2.5-2.5M12 19l2.5-2.5"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/></svg>',
    auto: '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.5-5.8"/><path d="M20 4v4.5h-4.5"/></svg>'
  };

  function fmt(sec) { const m = Math.floor(sec / 60), s = sec % 60; return m + ":" + String(s).padStart(2, "0"); }

  function build() {
    if (!document.getElementById("moki-offline-css")) {
      const st = document.createElement("style"); st.id = "moki-offline-css"; st.textContent = CSS; document.head.appendChild(st);
    }
    el = document.createElement("div"); el.id = ID; el.setAttribute("role", "alertdialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Kein Internet");
    let stars = ""; for (let i = 0; i < 26; i++) stars += '<i class="mof-star" style="left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (Math.random() * 100).toFixed(1) + '%;animation-delay:' + (Math.random() * 4).toFixed(2) + 's;animation-duration:' + (3 + Math.random() * 3).toFixed(1) + 's"></i>';
    el.innerHTML = '<div class="mof-bg"><i class="mof-bl mof-b1"></i><i class="mof-bl mof-b2"></i><i class="mof-bl mof-b3"></i><div class="mof-grid"></div>' + stars + '</div>'
      + '<div class="mof-box"><div class="mof-main">' + SCENE
      + '<div class="mof-m">moki</div><h1>Kein Internet</h1>'
      + '<p class="mof-lead">Bitte schalte dein Internet wieder an. Moki speichert deinen Spielstand online, damit nichts verloren geht.</p>'
      + '<div class="mof-cards">'
      + '<div class="mof-c">' + ICON.save + '<div><b>Daten sicher</b><span>Dein Fortschritt wird nur mit Verbindung gespeichert.</span></div></div>'
      + '<div class="mof-c">' + ICON.pause + '<div><b>Pause</b><span>Spiel und Startseite warten hinter diesem Bildschirm.</span></div></div>'
      + '<div class="mof-c">' + ICON.auto + '<div><b>Weiter geht’s</b><span>Sobald du wieder online bist, verschwindet er von selbst.</span></div></div></div>'
      + '<div class="mof-row"><div class="mof-st"><i></i><span class="mof-stx">Warte auf Verbindung</span><span class="mof-dot3"></span></div><button type="button" class="mof-btn">Erneut prüfen</button></div>'
      + '<div class="mof-time">Offline seit <b class="mof-clock">0:00</b></div></div>'
      + '<div class="mof-okbox"><svg viewBox="0 0 100 100"><circle class="mof-okc" cx="50" cy="50" r="46"/><path class="mof-okt" d="M30 52l14 14 27-30"/></svg><h1>Wieder online</h1><p class="mof-lead">Alles gut, es geht gleich weiter.</p></div></div>';
    el.querySelector(".mof-btn").onclick = () => { const b = el && el.querySelector(".mof-stx"); if (b) b.textContent = "Prüfe Verbindung"; setTimeout(update, 600); };
    document.body.appendChild(el);
    since = Date.now();
    clearInterval(tClock); tClock = setInterval(() => { const c = el && el.querySelector(".mof-clock"); if (c) c.textContent = fmt(Math.round((Date.now() - since) / 1000)); }, 1000);
  }

  function show() {
    clearTimeout(tHide);
    if (el && el.isConnected) { el.classList.remove("mof-out", "mof-ok"); return; }
    build();
    // Tastatur aus dem Spiel nehmen, sonst laeuft die Eingabe hinter dem Hinweis weiter
    try { const a = document.activeElement; if (a && a !== document.body && a.blur) a.blur(); el.querySelector(".mof-btn").focus({ preventScroll: true }); } catch (e) {}
  }
  function hide() {
    if (!el || !el.isConnected || el.classList.contains("mof-ok")) return;
    const e = el; clearInterval(tClock);
    e.classList.add("mof-ok");                                  // kurz "Wieder online" mit Haken und Konfetti
    const cols = ["#00e5a8", "#ffd23f", "#6a5cff", "#ff6b6b"];
    for (let i = 0; i < 22; i++) { const c = document.createElement("i"); c.className = "mof-conf"; const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 150; c.style.cssText = "background:" + cols[i % 4] + ";--dx:" + Math.round(Math.cos(a) * d) + "px;--dy:" + Math.round(Math.sin(a) * d - 30) + "px;--r:" + Math.round(Math.random() * 540 - 270) + "deg;animation-delay:" + (0.5 + Math.random() * 0.15).toFixed(2) + "s"; e.appendChild(c); }
    tHide = setTimeout(() => { e.classList.add("mof-out"); setTimeout(() => { try { e.remove(); } catch (x) {} if (el === e) el = null; }, 450); }, 1500);
  }
  function update() { if (navigator.onLine === false) show(); else hide(); }

  addEventListener("offline", update);
  addEventListener("online", update);
  setInterval(update, 2000);      // Sicherheitsnetz, falls ein Browser das Ereignis verpasst
  if (document.body) update(); else addEventListener("DOMContentLoaded", update);
  window.MOKI_OFFLINE_CHECK = update;
})();
