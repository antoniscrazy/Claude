// Moki: ohne Internet wird Startseite oder Spiel sofort durch einen Hinweis-Bildschirm ersetzt, damit keine Spieldaten
// verloren gehen. Sobald die Verbindung wieder da ist, verschwindet er von selbst.
(function () {
  "use strict";
  const ID = "moki-offline";
  let el = null;

  function build() {
    if (!document.getElementById("moki-offline-css")) {
      const st = document.createElement("style"); st.id = "moki-offline-css";
      st.textContent = `
#${ID}{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;color:#eaf0ff;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  background:radial-gradient(900px 520px at 15% 0%,#1b2a52 0%,transparent 60%),radial-gradient(800px 480px at 100% 100%,#3a2a5a 0%,transparent 60%),#0a0d1b;animation:mof-in .25s ease both}
#${ID}.mof-out{animation:mof-out .35s ease both}
@keyframes mof-in{from{opacity:0}to{opacity:1}}@keyframes mof-out{to{opacity:0}}
#${ID} .mof-box{max-width:460px}
#${ID} .mof-ic{width:96px;height:96px;margin:0 auto 14px;fill:none;stroke:url(#mof-g);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;animation:mof-fl 3.2s ease-in-out infinite}
@keyframes mof-fl{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
#${ID} .mof-m{font:800 .8rem/1 system-ui,sans-serif;letter-spacing:.22em;text-transform:uppercase;background:linear-gradient(90deg,#00e5a8,#ffd23f);-webkit-background-clip:text;background-clip:text;color:transparent;margin-bottom:8px}
#${ID} h1{font-size:clamp(1.6rem,5vw,2.3rem);font-weight:800;margin:0 0 10px;line-height:1.15}
#${ID} p{margin:0 0 8px;color:#b4bfdc;line-height:1.5;font-size:1.02rem}
#${ID} .mof-st{display:inline-flex;align-items:center;gap:8px;margin-top:14px;padding:8px 16px;border-radius:999px;background:#ffffff12;border:1px solid #ffffff22;font-size:.88rem;color:#d7def5}
#${ID} .mof-st i{width:9px;height:9px;border-radius:50%;background:#ffb35c;animation:mof-pu 1.4s infinite}
@keyframes mof-pu{0%{box-shadow:0 0 0 0 #ffb35c88}70%{box-shadow:0 0 0 8px #ffb35c00}100%{box-shadow:0 0 0 0 #ffb35c00}}
#${ID} button{margin-top:18px;font:inherit;font-weight:700;padding:11px 22px;border:0;border-radius:12px;background:linear-gradient(90deg,#00e5a8,#ffd23f);color:#06231c;cursor:pointer}
#${ID} button:active{transform:scale(.97)}`;
      document.head.appendChild(st);
    }
    el = document.createElement("div"); el.id = ID; el.setAttribute("role", "alertdialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Kein Internet");
    el.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="mof-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#00e5a8"/><stop offset="1" stop-color="#ffd23f"/></linearGradient></defs></svg>'
      + '<div class="mof-box"><svg class="mof-ic" viewBox="0 0 24 24"><path d="M2.5 9a15 15 0 0 1 19 0"/><path d="M5.7 12.6a10 10 0 0 1 12.6 0"/><path d="M9 16.1a5 5 0 0 1 6 0"/><circle cx="12" cy="19.6" r="1.1"/><path d="M3.5 3.5l17 17"/></svg>'
      + '<div class="mof-m">moki</div><h1>Kein Internet</h1>'
      + '<p>Bitte schalte dein Internet wieder an.</p>'
      + '<p>Moki speichert deinen Spielstand online. Ohne Verbindung könnten deine Spieldaten verloren gehen, deshalb geht es erst weiter, wenn du wieder online bist.</p>'
      + '<div class="mof-st"><i></i><span>Warte auf Verbindung …</span></div><div><button type="button">Erneut prüfen</button></div></div>';
    el.querySelector("button").onclick = () => { update(); };
    document.body.appendChild(el);
  }

  function show() {
    if (el && el.isConnected) { el.classList.remove("mof-out"); return; }
    build();
    // Tastatur aus dem Spiel nehmen, sonst laeuft die Eingabe hinter dem Hinweis weiter
    try { const a = document.activeElement; if (a && a !== document.body && a.blur) a.blur(); el.querySelector("button").focus({ preventScroll: true }); } catch (e) {}
  }
  function hide() {
    if (!el || !el.isConnected) return;
    const e = el; el = null;
    const st = e.querySelector(".mof-st span"); if (st) st.textContent = "Wieder online";
    e.classList.add("mof-out"); setTimeout(() => { try { e.remove(); } catch (x) {} }, 350);
  }
  function update() { if (navigator.onLine === false) show(); else hide(); }

  addEventListener("offline", update);
  addEventListener("online", update);
  setInterval(update, 2000);      // Sicherheitsnetz, falls ein Browser das Ereignis verpasst
  if (document.body) update(); else addEventListener("DOMContentLoaded", update);
  window.MOKI_OFFLINE_CHECK = update;
})();
