// Android-App: grosse Karte oben auf der Startseite (ueber dem Adventskalender) und eine eigene Seite zum Herunterladen der APK.
// Erreichbar ueber moki.html#/app oder die Adresse /mokihandyapp. Die APK liegt als Moki.apk neben der Seite (oder MOKI_CFG.apkUrl).
// In der App selbst (WebView) bleibt die Karte weg.
(function () {
  "use strict";
  const CFG = window.MOKI_CFG || {};
  const BR = () => window.MokiApp || null;   // Schnittstelle der Android-App (nur dort vorhanden)
  const inApp = () => /MokiApp/i.test(navigator.userAgent || "");   // nur die eigene App (User-Agent-Zusatz)
  const APK = CFG.apkUrl || (location.protocol === "file:" ? "Moki.apk" : "/Moki.apk");
  const PATHS = /^\/(mokihandyapp|app)\/?$/i;
  const wants = () => PATHS.test(location.pathname) || /^#\/app\/?$/.test(location.hash);
  const ico = {
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    dl: '<path d="M12 3v12m0 0l-4.5-4.5M12 15l4.5-4.5M4 19.5h16"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    bolt: '<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',
    tap: '<path d="M9 11V5.5a1.8 1.8 0 013.6 0V11m0-1.5a1.8 1.8 0 013.6 0V12m0-1a1.8 1.8 0 013.4.8V15c0 3.5-2.5 6-6 6h-1.5c-2 0-3.4-1-4.4-2.6L4.4 14.6a1.7 1.7 0 012.8-1.9L9 15"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 21c.8-4 3.7-6 7.5-6s6.700 2 7.500 6"/>',
    shield: '<path d="M12 2.500l8 3v6c0 5-3.500 8.500-8 10.500-4.500-2-8-5.500-8-10.500v-6z"/><path d="M8.500 12l2.500 2.500 4.500-5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M18.700 5.300l-2.100 2.100M7.400 16.600l-2.100 2.100"/>',
    ok: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
    bell: '<path d="M6 16v-5a6 6 0 0112 0v5l1.500 2h-15z"/><path d="M10 21h4"/>',
    trophy: '<path d="M7 4h10v6a5 5 0 0 1-10 0z"/><path d="M7 6H4v1.500A3.500 3.500 0 0 0 7.500 11M17 6h3v1.500a3.500 3.500 0 0 1-3.500 3.500M12 15v4M8.500 20h7"/>',
    gem: '<path d="M7 3.500h10l4 5L12 20.500 3 8.500z"/><path d="M3 8.500h18M9.500 8.500 12 20.500l2.500-12M7 3.500l2.500 5M17 3.500l-2.500 5"/>',
    home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
    search: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>'
  };
  const I = (n, s) => `<svg viewBox="0 0 24 24" width="${s || 22}" height="${s || 22}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ico[n]}</svg>`;
  // Echtes Moki-Logo aus der Kopfzeile (mit eigener Verlaufs-Kennung, damit es auch ohne sichtbare Kopfzeile farbig bleibt)
  let lgN = 0;
  const logoSvg = () => { try { const l = document.querySelector("header .logo svg"); return l ? l.outerHTML.replace(/mlg/g, "mlgp" + (++lgN)) : ""; } catch (e) { return ""; } };
  const PICK = ["crossy-road", "drive-mad", "2048-merge", "cookie-clicker", "doodle-jump", "angry-birds", "cut-the-rope", "eggy-car", "block-blast"];
  const shots = n => { const all = (window.MOKI_GAMES || []).filter(g => g.image); const pick = PICK.map(id => all.find(g => g.id === id)).filter(Boolean); return pick.concat(all.filter(g => !pick.includes(g))).slice(0, n); };
  const phone = () => { const L = shots(10), esc2 = x => String(x).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])), hero = L[0], tiles = L.slice(1, 10);
    const chips = ["Alle", "Fahren", "Sport", "Strategie", "Kampf"].map((c, i) => `<em${i ? "" : ' class="on"'}>${c}</em>`).join("");
    return `<div class="ap-phone" aria-hidden="true"><div class="ap-notch"></div><div class="ap-scr">
      <div class="ap-top"><span class="ap-logo">${logoSvg()}</span><span class="ap-srch">${I("search", 10)}<i>Spiele suchen</i></span><span class="ap-av">${I("user", 10)}</span></div>
      <div class="ap-chips">${chips}</div>
      ${hero ? `<div class="ap-hero" style="--hi:url('${esc2(hero.image)}');background-image:linear-gradient(90deg,#0a0d2bee 38%,#0a0d2b22),url('${esc2(hero.image)}')"><small>Spiel des Tages</small><b>${esc2(hero.title)}</b><i>Jetzt spielen</i></div>` : ""}
      <div class="ap-sec"><b>Beliebt</b><span>Alle</span></div>
      <div class="ap-grid">${tiles.map((g, i) => `<u style="animation-delay:${i * .2}s"><img src="${esc2(g.image)}" alt=""><b>${esc2(g.title)}</b></u>`).join("")}</div>
      <div class="ap-bar"><span class="on">${I("home", 14)}</span><span>${I("trophy", 14)}</span><span>${I("gem", 14)}</span><span>${I("user", 14)}</span></div></div></div>`; };

  const css = `
.apn{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:-6px 0 22px;padding:14px 18px;border-radius:20px;background:linear-gradient(125deg,#0b3b34,#0e2a5c 70%);border:1px solid #3ddc8455;color:#fff}.apn>div{flex:1 1 200px;min-width:0}.apn b{display:block;font-size:16px}.apn small{color:#b9cdf0;font-size:13.5px}.apn-i{display:grid;place-items:center;width:44px;height:44px;border-radius:14px;color:#00e5a8;background:#00e5a81c;border:1px solid #00e5a855}.apn .apb{display:inline-flex;align-items:center;gap:9px;border:0;border-radius:999px;font:inherit;font-weight:900;color:#032015;cursor:pointer;background:linear-gradient(135deg,#6af5a3,#00e5a8);padding:10px 20px;font-size:15px}
.aps{padding:26px 24px 22px;color:#fff;max-width:480px}.aps h3{margin:0 0 4px;font-size:24px;font-weight:900;color:#fff;display:block;text-align:left}.aps-p{margin:0 0 16px;color:#9fb0d8;font-size:14px}
.aps-w{display:flex;flex-direction:column;gap:6px;align-items:flex-start;padding:14px 16px;margin-bottom:14px;border-radius:16px;background:#ffd23f14;border:1px solid #ffd23f55;color:#ffe9a3;font-size:14px}.aps-w .apb{margin-top:6px;padding:9px 16px;font-size:14px}
.aps-l{display:flex;flex-direction:column;gap:8px}.aps-r{position:relative;display:flex;align-items:center;gap:14px;padding:12px 14px;border-radius:14px;background:#ffffff0d;border:1px solid #ffffff18;cursor:pointer}.aps-r.dis{opacity:.45}.aps-r span{flex:1;min-width:0}.aps-r b{display:block;font-size:15px}.aps-r small{color:#9fb0d8;font-size:12.5px}
.aps-r input{position:absolute;opacity:0;inset:0;width:100%;height:100%;cursor:pointer;margin:0}.aps-r i{flex:none;position:relative;width:46px;height:26px;border-radius:14px;background:#3a4390;transition:background .2s}.aps-r i::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .2s}.aps-r input:checked+i{background:#00e5a8}.aps-r input:checked+i::after{transform:translateX(20px)}.aps-r input:focus-visible+i{outline:2px solid #fff;outline-offset:2px}
.aps-a{display:flex;gap:10px;margin-top:18px;flex-wrap:wrap}.aps .apb{display:inline-flex;align-items:center;justify-content:center;gap:9px;padding:12px 20px;border:0;border-radius:999px;font:inherit;font-weight:900;font-size:15px;color:#032015;cursor:pointer;background:linear-gradient(135deg,#6af5a3,#00e5a8)}.aps .apb.sec{background:#ffffff1c;color:#fff}
.apc{position:relative;display:flex;align-items:center;gap:26px;flex-wrap:wrap;margin:-6px 0 28px;padding:26px 30px;border-radius:28px;overflow:hidden;color:#fff;background:linear-gradient(125deg,#0b3b34 0%,#0e2a5c 55%,#1b1659 100%);border:1px solid #3ddc8455;box-shadow:0 18px 44px #0007}
.apc::before{content:"";position:absolute;inset:0;background:radial-gradient(520px 200px at 12% -10%,#3ddc8433,transparent 70%),radial-gradient(420px 240px at 100% 120%,#00e5a833,transparent 70%);pointer-events:none}
.apc>*{position:relative}.apc .apt{flex:1 1 320px;min-width:0}
.apc .chip{display:inline-flex;align-items:center;gap:7px;padding:5px 12px;border-radius:999px;background:#3ddc8426;border:1px solid #3ddc8488;color:#9dfac4;font-weight:800;font-size:12.5px;letter-spacing:.06em;text-transform:uppercase}
.apc h2{margin:10px 0 6px;font-size:clamp(22px,3.6vw,32px);line-height:1.12;font-weight:900;letter-spacing:-.01em}
.apc p{margin:0 0 16px;color:#cfe0f7;font-size:15.5px;line-height:1.5;max-width:520px}
.apc .apb{display:inline-flex;align-items:center;gap:9px;padding:13px 24px;border:0;border-radius:999px;font:inherit;font-weight:900;font-size:16px;color:#032015;cursor:pointer;background:linear-gradient(135deg,#6af5a3,#00e5a8);box-shadow:0 8px 24px #00e5a855;transition:transform .15s}
.apc .apb:hover{transform:translateY(-2px) scale(1.02)}
.apc .ap-phone{flex:0 0 auto;width:112px;height:206px;border-radius:20px;transform:rotate(6deg);margin-right:6px}
.ap-phone{position:relative;border-radius:36px;padding:9px;background:linear-gradient(160deg,#2a315f,#0b0f2e);box-shadow:0 20px 50px #000a,inset 0 0 0 2px #4a5290,0 0 60px #00e5a833;animation:apfl 5s ease-in-out infinite}
.ap-phone .ap-notch{position:absolute;top:9px;left:50%;transform:translateX(-50%);width:34%;height:12px;border-radius:0 0 10px 10px;background:#0b0f2e;z-index:2}
.ap-scr{height:100%;border-radius:28px;overflow:hidden;background:radial-gradient(120% 60% at 80% 0,#23307a,#0a0d2b 70%);display:flex;flex-direction:column;gap:2.6%;padding:10% 5.5% 0}
.ap-top{display:flex;align-items:center;gap:4%;flex:0 0 auto}.ap-logo{flex:0 0 30%;display:block}.ap-logo svg{width:100%;height:auto;display:block}
.ap-srch{flex:1;display:flex;align-items:center;gap:4px;height:18px;padding:0 7px;border-radius:12px;background:#ffffff1c;color:#9fb0d8;min-width:0}.ap-srch svg{flex:none}.ap-srch i{font-style:normal;font-size:6.5px;font-weight:600;white-space:nowrap;overflow:hidden}
.ap-av{flex:0 0 18px;width:18px;height:18px;border-radius:50%;display:grid;place-items:center;background:#00e5a8;color:#032015}
.ap-chips{display:flex;gap:4px;overflow:hidden;flex:0 0 auto}.ap-chips em{font-style:normal;font-size:6.5px;font-weight:800;padding:3px 8px;border-radius:10px;background:#ffffff1a;color:#c3cdf0;white-space:nowrap}.ap-chips em.on{background:#00e5a8;color:#032015}
.ap-hero{position:relative;flex:0 0 19%;border-radius:12px;background-size:cover;background-position:center;padding:5% 6%;display:flex;flex-direction:column;justify-content:flex-end;gap:1px;overflow:hidden;box-shadow:0 4px 12px #0006}
.ap-hero small{font-size:5.5px;font-weight:800;color:#ffd23f;letter-spacing:.05em;text-transform:uppercase}.ap-hero b{font-size:11px;font-weight:900;line-height:1.1}.ap-hero i{align-self:flex-start;margin-top:3px;font-style:normal;font-weight:900;font-size:5.5px;color:#032015;background:#00e5a8;border-radius:10px;padding:2px 7px}
.ap-sec{display:flex;justify-content:space-between;align-items:baseline;flex:0 0 auto;font-size:8px}.ap-sec b{font-weight:900}.ap-sec span{font-size:6px;color:#00e5a8;font-weight:800}
.ap-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:4%;flex:1 1 0;align-content:start;min-height:0;overflow:hidden}.ap-grid u{position:relative;display:block;aspect-ratio:1;border-radius:14%;overflow:hidden;animation:aptile 2.6s ease-in-out infinite;box-shadow:0 4px 10px #0007}.ap-grid img{width:100%;height:100%;object-fit:cover;display:block}
.ap-grid b{position:absolute;left:0;right:0;bottom:0;padding:16% 5% 5%;font-size:5.5px;line-height:1.1;font-weight:800;text-align:center;background:linear-gradient(0deg,#000d,#0000);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ap-bar{display:flex;justify-content:space-around;align-items:center;flex:0 0 auto;margin:0 -5.5%;padding:7px 4% 9px;background:#0d1236;border-top:1px solid #ffffff14}.ap-bar span{display:grid;place-items:center;width:28px;height:22px;color:#7f8dc4}.ap-bar span.on{color:#00e5a8}
@keyframes apfl{0%,100%{transform:translateY(0) rotate(var(--r,0deg))}50%{transform:translateY(-8px) rotate(var(--r,0deg))}}
@keyframes aptile{0%,100%{transform:scale(1)}50%{transform:scale(.9);filter:brightness(1.25)}}
.apc .ap-phone{--r:6deg}.apc .ap-hero small,.apc .ap-hero b,.apc .ap-hero i,.apc .ap-grid b,.apc .ap-chips,.apc .ap-sec,.apc .ap-srch i,.apc .ap-bar{display:none}.apc .ap-srch,.apc .ap-av{height:10px}.apc .ap-av{display:none}.apc .ap-hero{background-image:var(--hi)!important}
#mapp{position:fixed;inset:0;z-index:940000;overflow:auto;overscroll-behavior:contain;color:#fff;font-family:inherit;background:radial-gradient(900px 520px at 85% -5%,#3ddc8430,transparent 60%),radial-gradient(800px 500px at -5% 35%,#8b5cf630,transparent 60%),#070a24;opacity:0;transition:opacity .3s}
#mapp.in{opacity:1}#mapp *{box-sizing:border-box}
#mapp .mw{max-width:1040px;margin:0 auto;padding:0 20px 56px}
#mapp .mt{position:sticky;top:0;z-index:3;background:#070a24dd;backdrop-filter:blur(10px)}#mapp .mti{max-width:1040px;margin:0 auto;display:flex;align-items:center;gap:12px;padding:14px 20px}
#mapp .mb{display:inline-flex;align-items:center;gap:8px;padding:9px 16px 9px 12px;border:1px solid #ffffff2a;border-radius:999px;background:#ffffff10;color:#fff;font:inherit;font-weight:800;cursor:pointer}
#mapp .mb:hover{background:#ffffff1c}
#mapp .mlogo{margin-left:auto;display:block;width:96px}#mapp .mlogo svg{width:100%;height:auto;display:block}
#mapp .mh{display:grid;grid-template-columns:1.1fr .9fr;gap:30px;align-items:center;padding:34px 0 20px}
#mapp .chip{display:inline-flex;align-items:center;gap:7px;padding:6px 14px;border-radius:999px;background:#3ddc8426;border:1px solid #3ddc8488;color:#9dfac4;font-weight:800;font-size:13px;letter-spacing:.06em;text-transform:uppercase}
#mapp h1{margin:14px 0 12px;font-size:clamp(34px,6vw,60px);line-height:1.04;font-weight:900;letter-spacing:-.02em;background:linear-gradient(135deg,#fff 30%,#9dfac4);-webkit-background-clip:text;background-clip:text;color:transparent}
#mapp .lead{margin:0 0 22px;color:#c3cdf0;font-size:clamp(16px,2.2vw,19px);line-height:1.55;max-width:520px}
#mapp .dl{display:inline-flex;align-items:center;gap:12px;padding:17px 30px;border-radius:999px;border:0;font:inherit;font-weight:900;font-size:18px;color:#032015;cursor:pointer;text-decoration:none;background:linear-gradient(135deg,#6af5a3,#00e5a8 60%,#18c7c0);box-shadow:0 12px 34px #00e5a866,inset 0 -3px 0 #0003;transition:transform .15s}
#mapp .dl:hover{transform:translateY(-3px) scale(1.02)}#mapp .dl.off{background:#2a3068;color:#aab4e6;box-shadow:none;cursor:default;transform:none}
#mapp .meta{margin-top:14px;display:flex;flex-wrap:wrap;gap:8px 18px;color:#9fb0d8;font-size:14px}#mapp .meta span{display:inline-flex;align-items:center;gap:6px}
#mapp .mph{position:relative;display:grid;place-items:center;padding:20px 30px}#mapp .mph::before{content:"";position:absolute;width:min(380px,80vw);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,#00e5a838,#8b5cf61f 55%,transparent 70%);animation:apfl 6s ease-in-out infinite}#mapp .ap-phone{position:relative;width:min(290px,64vw);aspect-ratio:9/19;--r:-4deg}#mapp .ap-phone .ap-notch{width:30%}
#mapp .fl{position:absolute;z-index:2;display:flex;align-items:center;gap:8px;padding:9px 14px 9px 10px;border-radius:16px;background:#141a4af0;border:1px solid #3a4390;box-shadow:0 10px 26px #0008;font-weight:800;font-size:13.5px;animation:apfl 5s ease-in-out infinite}#mapp .fl svg{color:#00e5a8}#mapp .fl.a{left:-8px;top:14%;--r:-3deg}#mapp .fl.b{right:-6px;top:40%;animation-delay:.8s;--r:3deg}#mapp .fl.c{left:2px;bottom:12%;animation-delay:1.6s;--r:-2deg}#mapp .fl.b svg{color:#ffd23f}#mapp .fl.c svg{color:#8ea0ff}
#mapp .stats{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}#mapp .stats div{padding:12px 18px;border-radius:16px;background:#ffffff0d;border:1px solid #ffffff1c;min-width:116px}#mapp .stats b{display:block;font-size:24px;font-weight:900;color:#fff;line-height:1.1}#mapp .stats span{font-size:12.5px;color:#9fb0d8}
#mapp h2{margin:48px 0 18px;font-size:clamp(24px,3.6vw,34px);font-weight:900;letter-spacing:-.01em}
#mapp .fg{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}
#mapp .fc{padding:20px;border-radius:20px;background:linear-gradient(160deg,#171d54,#10143f);border:1px solid #2b3270}
#mapp .fc .fi{width:46px;height:46px;display:grid;place-items:center;border-radius:14px;margin-bottom:12px;color:#00e5a8;background:#00e5a81c;border:1px solid #00e5a855}
#mapp .fc h3{margin:0 0 6px;font-size:18px;font-weight:800}#mapp .fc p{margin:0;color:#b4c0ea;font-size:14.5px;line-height:1.55}
#mapp .sg{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;counter-reset:s}
#mapp .sc{position:relative;padding:22px 20px 20px;border-radius:20px;background:#10143f;border:1px solid #2b3270;counter-increment:s}
#mapp .sc::before{content:counter(s);display:grid;place-items:center;width:38px;height:38px;border-radius:50%;margin-bottom:12px;font-weight:900;color:#032015;background:linear-gradient(135deg,#6af5a3,#00e5a8)}
#mapp .sc b{display:block;font-size:17px;margin-bottom:5px}#mapp .sc span{color:#b4c0ea;font-size:14.5px;line-height:1.55}
#mapp .note{margin-top:16px;padding:16px 18px;border-radius:16px;background:#ffd23f14;border:1px solid #ffd23f55;color:#ffe9a3;font-size:14.5px;line-height:1.55}
#mapp details{border-radius:16px;background:#10143f;border:1px solid #2b3270;margin-bottom:10px;overflow:hidden}
#mapp summary{cursor:pointer;padding:16px 18px;font-weight:800;font-size:16px;list-style:none;display:flex;align-items:center;justify-content:space-between;gap:12px}
#mapp summary::-webkit-details-marker{display:none}#mapp summary::after{content:"+";font-size:22px;color:#00e5a8;font-weight:700;transition:transform .2s}#mapp details[open] summary::after{transform:rotate(45deg)}
#mapp details p{margin:0;padding:0 18px 16px;color:#b4c0ea;font-size:14.5px;line-height:1.6}
#mapp .end{margin-top:46px;text-align:center;padding:34px 20px;border-radius:26px;background:linear-gradient(125deg,#0b3b34,#0e2a5c 60%,#1b1659);border:1px solid #3ddc8455}
#mapp .end h2{margin:0 0 8px}#mapp .end p{margin:0 0 20px;color:#cfe0f7}
@media (max-width:760px){#mapp .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#mapp .stats div{min-width:0;padding:10px 6px;text-align:center}#mapp .stats b{font-size:19px}#mapp .stats span{font-size:11.5px}#mapp .fl.c{display:none}#mapp .fl{font-size:12px;padding:7px 11px 7px 8px}#mapp .mh{grid-template-columns:1fr;text-align:center}#mapp .lead{margin-left:auto;margin-right:auto}#mapp .meta{justify-content:center}.apc{padding:22px 20px}.apc .ap-phone{display:none}#mapp .mph{order:2}#mapp .ap-phone{width:min(210px,56vw)}#mapp .mh{padding-top:22px}}
`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  // ---------- Karte auf der Startseite ----------
  window.MOKI_APP_CARD = () => inApp() ? (BR() ? appSetCard() : "") : `<section class="apc" aria-label="Moki für Android">${phone()}<div class="apt"><span class="chip">${I("phone", 15)}Neu für Android</span>
    <h2>Moki gibt es jetzt als Android-App</h2><p>Einmal installieren und immer auf dem neuesten Stand. Die App holt sich alles live von Moki, du musst nie wieder etwas aktualisieren.</p>
    <button type="button" class="apb" data-moki-app>${I("dl", 20)}Zur App-Seite</button></div></section>`;
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-moki-app]"); if (b) { e.preventDefault(); open(); } const c = e.target.closest && e.target.closest("[data-moki-appset]"); if (c) { e.preventDefault(); appSettings(); } });

  // ---------- Nur in der Android-App: Einstellungen fuer Benachrichtigungen und Ton ----------
  const appSetCard = () => `<section class="apn" aria-label="App-Einstellungen"><span class="apn-i">${I("bell", 22)}</span><div><b>Benachrichtigungen und Ton</b><small>Sag der App, worüber sie dich informieren soll.</small></div><button type="button" class="apb" data-moki-appset>Einstellungen</button></section>`;
  const SW = [["push", "Benachrichtigungen", "Alle Meldungen der App ein oder aus."], ["updates", "Neue Updates", "Wenn es ein neues Update von Moki gibt."], ["games", "Neue Spiele", "Wenn neue Spiele dazukommen."], ["announce", "Ankündigungen", "Wichtige Mitteilungen von uns."], ["sound", "Ton", "Meldungen mit Ton abspielen."], ["vibrate", "Vibration", "Beim Eintreffen kurz vibrieren."]];
  function appSettings() {
    const br = inApp() ? BR() : null; if (!br || !window.MOKI_SOCIAL) return;
    const get = () => { try { return JSON.parse(br.getSettings() || "{}"); } catch (e) { return {}; } };
    const perm = () => { try { return String(br.getPermission ? br.getPermission() : "granted"); } catch (e) { return "granted"; } };
    const html = () => { const st = get(), pm = perm();
      return `<button class="pm-x" data-a="close" aria-label="Schließen">✕</button><div class="aps"><h3>App-Einstellungen</h3><p class="aps-p">Diese Einstellungen gibt es nur in der Moki-App.</p>
        ${pm !== "granted" ? `<div class="aps-w"><b>Benachrichtigungen sind noch nicht erlaubt.</b><span>Ohne Erlaubnis kann die App dir nichts schicken.</span><button type="button" class="apb" data-ap="perm">${pm === "denied" ? "In den Android-Einstellungen erlauben" : "Jetzt erlauben"}</button></div>` : ""}
        <div class="aps-l">${SW.map(r => `<label class="aps-r${r[0] !== "push" && st.push === false ? " dis" : ""}"><span><b>${r[1]}</b><small>${r[2]}</small></span><input type="checkbox" data-k="${r[0]}"${st[r[0]] !== false ? " checked" : ""}${r[0] !== "push" && st.push === false ? " disabled" : ""}><i aria-hidden="true"></i></label>`).join("")}</div>
        <div class="aps-a"><button type="button" class="apb sec" data-ap="test">Test-Meldung senden</button><button type="button" class="apb" data-a="close">Fertig</button></div></div>`; };
    const o = MOKI_SOCIAL.modal(html(), "pmm"); const box = o.querySelector(".box"); box.style.position = "relative";
    const redraw = () => { box.innerHTML = html(); };
    o.addEventListener("change", e => { const k = e.target.dataset && e.target.dataset.k; if (!k) return; const st = get(); st[k] = e.target.checked; try { br.setSettings(JSON.stringify(st)); } catch (x) {} if (k === "push") redraw(); });
    o.addEventListener("click", e => { const a = e.target.closest && e.target.closest("[data-ap]"); if (!a) return;
      try { if (a.dataset.ap === "perm") { if (perm() === "denied" && br.openSystemSettings) br.openSystemSettings(); else if (br.requestPermission) br.requestPermission(); setTimeout(redraw, 1500); } else if (a.dataset.ap === "test" && br.testNotification) br.testNotification(); } catch (x) {} });
    window.addEventListener("moki-app-permission", redraw, { once: true });
  }
  window.MOKI_APP_SETTINGS = appSettings;

  // ---------- Seite zum Herunterladen ----------
  let el = null, onKey = null;
  const logo = () => { try { return (typeof MOKI_ICON_SVG === "string") ? MOKI_ICON_SVG.replace(/ id="mig"/g, "").replace(/url\(#mig\)/g, "#00e5a8") : ""; } catch (e) { return ""; } };
  const page = () => `<div class="mt"><div class="mti"><button type="button" class="mb" data-x>${I("back", 18)}Zurück zu Moki</button><div class="mlogo">${logoSvg()}</div></div></div><div class="mw">
    <section class="mh"><div><span class="chip">${I("phone", 15)}Für Android</span><h1>Moki in deiner Hosentasche</h1>
      <p class="lead">Alle Spiele, dein Konto und Premium als App auf deinem Handy. Einmal installieren, danach ist sie automatisch immer auf dem neuesten Stand.</p>
      <a class="dl off" id="ap-dl" href="#" aria-disabled="true">${I("dl", 22)}<span>Wird geprüft ...</span></a>
      <div class="meta"><span>${I("ok", 16)}Kostenlos</span><span>${I("ok", 16)}Android 7 oder neuer</span><span id="ap-sz"></span></div>
      <div class="stats"><div><b>${Math.floor(((window.MOKI_GAMES || []).length || 100) / 10) * 10}+</b><span>Spiele</span></div><div><b>0</b><span>Updates nötig</span></div><div><b>Gratis</b><span>für alle</span></div></div></div>
      <div class="mph">${phone()}<div class="fl a">${I("trophy", 18)}Bestenliste</div><div class="fl b">${I("gem", 18)}Moki Premium</div><div class="fl c">${I("bolt", 18)}Immer aktuell</div></div></section>
    <h2>Das bringt dir die App</h2>
    <div class="fg">
      <div class="fc"><div class="fi">${I("bolt")}</div><h3>Immer aktuell</h3><p>Die App lädt Moki live. Neue Spiele und neue Funktionen sind sofort da, ohne dass du etwas installierst.</p></div>
      <div class="fc"><div class="fi">${I("tap")}</div><h3>Ein Fingertipp</h3><p>Ein Icon auf deinem Startbildschirm. Moki startet im Vollbild, wie eine richtige App.</p></div>
      <div class="fc"><div class="fi">${I("user")}</div><h3>Dein Konto dabei</h3><p>Melde dich an, und deine Spielstände, dein Profil und Premium sind da wie im Browser.</p></div>
      <div class="fc"><div class="fi">${I("shield")}</div><h3>Schlank und sicher</h3><p>Die App braucht nur Internet. Kein Zugriff auf Kamera, Kontakte oder Standort.</p></div>
    </div>
    <h2>So installierst du sie</h2>
    <div class="sg">
      <div class="sc"><b>Herunterladen</b><span>Tippe oben auf den grünen Knopf. Die Datei heißt Moki.apk.</span></div>
      <div class="sc"><b>Datei öffnen</b><span>Öffne die Datei aus der Benachrichtigung oder aus dem Ordner „Downloads“.</span></div>
      <div class="sc"><b>Installation erlauben</b><span>Android fragt einmal nach, ob dein Browser Apps installieren darf. Tippe auf „Einstellungen“ und erlaube es.</span></div>
      <div class="sc"><b>Installieren und öffnen</b><span>Tippe auf „Installieren“, danach auf „Öffnen“. Fertig.</span></div>
    </div>
    <div class="note">Android zeigt bei Apps, die nicht aus dem Play Store kommen, eine Warnung. Das ist normal. Die App lädt nur Moki und sonst nichts.</div>
    <h2>Fragen</h2>
    <details><summary>Muss ich die App später aktualisieren?</summary><p>Nein. Die App zeigt immer die aktuelle Version von Moki. Eine neue APK brauchst du nur, falls sich an der App selbst etwas Grundsätzliches ändert. Dann sagen wir es hier.</p></details>
    <details><summary>Geht Moki in der App auch ohne Internet?</summary><p>Nein, Moki und die Spiele brauchen eine Internetverbindung. Ohne Verbindung zeigt die App eine Hinweis-Seite mit einem Knopf zum erneuten Versuchen.</p></details>
    <details><summary>Kostet die App etwas?</summary><p>Nein, die App ist kostenlos. Moki Premium ist ein eigener Kauf und funktioniert in der App genauso wie im Browser.</p></details>
    <details><summary>Gibt es die App auch für iPhone?</summary><p>Noch nicht. Auf dem iPhone kannst du Moki im Browser öffnen und über „Teilen“ und „Zum Home-Bildschirm“ als Symbol ablegen.</p></details>
    <div class="end"><h2>Bereit für Moki auf dem Handy?</h2><p>Ein Download, eine Installation, und du hast alle Spiele immer dabei.</p><a class="dl off" id="ap-dl2" href="#" aria-disabled="true">${I("dl", 22)}<span>Wird geprüft ...</span></a></div></div>`;

  function setDl(url, size) {
    ["ap-dl", "ap-dl2"].forEach(id => {
      const a = document.getElementById(id); if (!a) return; const s = a.querySelector("span");
      if (url) { a.classList.remove("off"); a.removeAttribute("aria-disabled"); a.href = url; a.setAttribute("download", "Moki.apk"); s.textContent = "Moki für Android herunterladen"; a.onclick = () => { try { if (window.mokiStat) window.mokiStat("app", "download"); } catch (e) {} }; }
      else { a.classList.add("off"); a.setAttribute("aria-disabled", "true"); a.removeAttribute("href"); s.textContent = "Download folgt in Kürze"; a.onclick = e => e.preventDefault(); }
    });
    const sz = document.getElementById("ap-sz"); if (sz && size) sz.innerHTML = I("ok", 16) + size;
  }
  // ---------- Spass: Apple-Geraet versucht die Android-APK zu laden ----------
  const isApple = () => /iPhone|iPad|iPod|Macintosh|Mac OS X/i.test(navigator.userAgent || "") || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  function iqScreen() {
    if (document.getElementById("iqs")) return;
    const st = document.createElement("style"); st.textContent = "#iqs{position:fixed;inset:0;z-index:2147483000;background:radial-gradient(circle at 50% 35%,#2a1030,#0a0d2b 70%);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:28px;color:#fff;animation:iqin .35s ease}#iqs svg{width:120px;height:120px;margin-bottom:18px;animation:iqs 1.6s ease-in-out infinite}#iqs h2{margin:0 0 12px;font-size:clamp(22px,5.5vw,38px);font-weight:900;line-height:1.2;max-width:640px}#iqs p{margin:0 0 26px;color:#b4c0ea;font-size:15px;max-width:460px}#iqs button{background:#00e5a8;color:#06231b;border:0;border-radius:999px;padding:14px 30px;font-weight:800;font-size:16px;cursor:pointer}@keyframes iqin{from{opacity:0;transform:scale(1.06)}to{opacity:1;transform:none}}@keyframes iqs{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}"; document.head.appendChild(st);
    const d = document.createElement("div"); d.id = "iqs"; d.setAttribute("role", "dialog");
    d.innerHTML = '<svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M32 6C18 6 9 16 9 28c0 8 4 13 9 16v8h28v-8c5-3 9-8 9-16C55 16 46 6 32 6z"/><circle cx="23" cy="29" r="5.5" fill="#fff"/><circle cx="41" cy="29" r="5.5" fill="#fff"/><path d="M32 36l-3 6h6z" fill="#fff"/><path d="M25 52v-6M32 52v-6M39 52v-6"/></svg><h2>Du hast wirklich versucht, eine ANDROID-App auf einem Apple-Gerät herunterzuladen?</h2><p>Du solltest vielleicht mal einen IQ-Test machen.</p><button type="button">Okay, ich schäme mich</button>';
    d.querySelector("button").onclick = () => d.remove(); document.body.appendChild(d);
  }
  document.addEventListener("click", e => { const a = e.target.closest && e.target.closest("#ap-dl, #ap-dl2"); if (a && isApple()) { e.preventDefault(); e.stopImmediatePropagation(); iqScreen(); } }, true);
  window.MOKI_APPLE_TEST = iqScreen;

  async function check() {
    try {   // Die APK steckt in der Seite selbst (base64), daraus wird beim Oeffnen ein Download gebaut
      const t = document.getElementById("moki-apk");
      if (t && t.textContent.length > 1000) {
        if (!window.__mokiApkUrl) { const b = atob(t.textContent.trim()), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); window.__mokiApkUrl = URL.createObjectURL(new Blob([u], { type: "application/vnd.android.package-archive" })); window.__mokiApkMb = (u.length / 1048576).toFixed(1).replace(".", ",") + " MB"; }
        return setDl(window.__mokiApkUrl, window.__mokiApkMb);
      }
    } catch (e) {}
    try {
      const r = await fetch(APK, { method: "HEAD", cache: "no-store" });
      const ct = (r.headers.get("content-type") || "").toLowerCase(), len = +r.headers.get("content-length") || 0;
      // Netlify liefert bei fehlender Datei die Startseite (HTML) mit 200 aus, das zaehlt nicht als APK
      if (r.ok && !/html/.test(ct)) return setDl(APK, len ? (len / 1048576).toFixed(1).replace(".", ",") + " MB" : "");
    } catch (e) {}
    setDl(null);
  }
  function open() {
    if (inApp()) return;   // In der App gibt es keine Download-Seite
    if (el) return;
    el = document.createElement("div"); el.id = "mapp"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Moki für Android");
    el.innerHTML = page(); document.body.appendChild(el); document.documentElement.style.overflow = "hidden";
    if (!wants()) { try { history.pushState(null, "", location.pathname + location.search + "#/app"); } catch (e) {} }
    requestAnimationFrame(() => el.classList.add("in"));
    el.addEventListener("click", e => { if (e.target.closest("[data-x]")) close(); });
    onKey = e => { if (e.key === "Escape") close(); }; addEventListener("keydown", onKey);
    check(); try { if (window.mokiStat) window.mokiStat("app", "view"); } catch (e) {}
  }
  function close() {
    if (!el) return; const e2 = el; el = null; removeEventListener("keydown", onKey); document.documentElement.style.overflow = "";
    e2.classList.remove("in"); setTimeout(() => e2.remove(), 300);
    try { history.replaceState(null, "", (PATHS.test(location.pathname) ? "/" : location.pathname) + location.search); } catch (e) {}
  }
  addEventListener("hashchange", () => { if (wants()) open(); else if (el) { const e2 = el; el = null; removeEventListener("keydown", onKey); document.documentElement.style.overflow = ""; e2.remove(); } });
  const boot = () => { try { if (typeof home === "function" && typeof category !== "undefined" && category === "Alle") home(); } catch (e) {} if (wants()) open(); };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", boot); else boot();
  window.MOKI_APP_PAGE = { open, close };
})();
