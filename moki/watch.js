// Moki: einfache Live-Anwesenheit fuer das Admin-Panel (game-gate, "Wer ist da"). Meldet alle 5 Sekunden Geraetetyp,
// Name (Konto oder Tester, falls vorhanden) und die aktuelle Seite/das aktuelle Spiel an moki_watch_push (Supabase).
// Dazu ein Bild vom laufenden Spiel: app.js traegt dafuer einen Patch (mokiCanvasPatch) in jede Spiel-Ebene, der
// die Zeichenflaeche liest oder, bei nicht-Canvas-Spielen, html2canvas direkt in der Spiel-Ebene laedt.
// Dauerhaft sichtbarer Hinweis auf der Seite: "Anton schaut zu". Es wird nichts heimlich aufgenommen.
(function () {
  "use strict";
  const CFG = window.MOKI_CFG || {};
  if (!CFG.sbUrl || !CFG.sbKey) return;
  const DKEY = "moki-watch-device";

  function rpc(fn, args) {
    return fetch(CFG.sbUrl + "/rest/v1/rpc/" + fn, { method: "POST", headers: { "Content-Type": "application/json", apikey: CFG.sbKey, Authorization: "Bearer " + CFG.sbKey }, body: JSON.stringify(args) })
      .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); });
  }

  function deviceId() {
    try {
      let d = localStorage.getItem(DKEY);
      if (!d || d.length < 10) { d = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, "0")).join(""); localStorage.setItem(DKEY, d); }
      return d;
    } catch (e) { return "mem-" + Math.random().toString(16).slice(2) + Date.now().toString(16); }
  }
  const DID = deviceId();

  function deviceType() {
    const ua = navigator.userAgent || "", plat = navigator.platform || "";
    const os = /iPad/.test(ua) ? "iPad" : /iPhone/.test(ua) ? "iPhone" : /Android/.test(ua) ? (/Mobile/.test(ua) ? "Android-Handy" : "Android-Tablet") : /Mac/.test(plat) ? "Mac" : /Win/.test(plat) ? "Windows-PC" : /Linux/.test(plat) && !/Android/.test(ua) ? "Linux-PC" : "Unbekanntes Gerät";
    const br = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox/.test(ua) ? "Firefox" : /CriOS|Chrome/.test(ua) ? "Chrome" : /Safari/.test(ua) ? "Safari" : "Browser";
    return os + " · " + br;
  }
  const DTYPE = deviceType();

  function who() {
    try { if (window.MOKI_ACC && MOKI_ACC.name) return MOKI_ACC.name; } catch (e) {}
    try { if (window.MOKI_TESTER_NAME) { const n = MOKI_TESTER_NAME(); if (n) return n + " (Tester)"; } } catch (e) {}
    return "";
  }
  function current() {
    // games/category sind normale Variablen in app.js, nicht auf window - der sichtbare Titel wird stattdessen
    // direkt aus der Seite gelesen (Spielname steht als #moki-gt im Spieler, die Kategorie ist der markierte Knopf).
    try {
      const h = location.hash || "";
      if (h.indexOf("#/play/") === 0) {
        const id = decodeURIComponent(h.slice(7).split("/")[0]);
        let title = id;
        try { const fr = document.querySelector("#player iframe"); const t = fr && fr.contentDocument && fr.contentDocument.querySelector("#moki-gt"); if (t && t.textContent) title = t.textContent; } catch (e) {}
        return { page: "Spielt", game: title };
      }
      if (h.indexOf("#/geschenk/") === 0) return { page: "Geschenk auspacken", game: "" };
      const lbl = document.querySelector(".cat.on .lbl");
      if (lbl && lbl.textContent && lbl.textContent !== "Alle") return { page: "Kategorie: " + lbl.textContent, game: "" };
    } catch (e) {}
    return { page: "Startseite", game: "" };
  }

  // ---------- Bild der Moki-Oberflaeche (ohne Spiel-Iframes) ----------
  let h2cP = null;
  function loadH2C() {
    if (h2cP) return h2cP;
    h2cP = new Promise(res => {
      if (window.html2canvas) return res(window.html2canvas);
      const s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";
      s.onload = () => res(window.html2canvas); s.onerror = () => res(null);
      document.head.appendChild(s);
    });
    return h2cP;
  }
  // Laeuft gerade ein Spiel: direkt dessen Zeichenflaeche lesen, oder - wenn es keine gibt (z.B. Flappy Bird
  // laeuft nur mit HTML/CSS) - html2canvas IN der Spiel-Ebene selbst (app.js traegt mokiCanvasPatch dafuer in
  // jede verschachtelte Ebene). Mit Zeitlimit, falls ein Versuch haengen bleibt.
  const withTimeout = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);
  async function findSnap(win, depth) {
    if (!win || depth > 4) return null;
    try {
      const frames = win.document.querySelectorAll("iframe");
      for (let i = frames.length - 1; i >= 0; i--) {
        let cw; try { cw = frames[i].contentWindow; } catch (e) { continue; }
        const deeper = await findSnap(cw, depth + 1);
        if (deeper) return deeper;
      }
    } catch (e) {}
    try { if (win.__mokiSnap) { const r = await withTimeout(Promise.resolve(win.__mokiSnap()), 3500); if (r) return r; } } catch (e) {}
    return null;
  }
  async function snapshot() {
    try {
      const fr = document.querySelector("#player iframe");
      if (fr && fr.contentWindow) { const s = await findSnap(fr.contentWindow, 0); if (s) return s; }
    } catch (e) {}
    return loadH2C().then(h2c => {
      if (!h2c || document.hidden) return null;
      // nur der sichtbare Ausschnitt (sonst nimmt html2canvas die ganze, oft sehr lange Seite)
      return h2c(document.body, { logging: false, backgroundColor: "#15121f", scale: Math.max(.08, 220 / innerWidth), x: scrollX, y: scrollY, width: innerWidth, height: innerHeight, windowWidth: innerWidth, windowHeight: innerHeight, useCORS: false, allowTaint: false, imageTimeout: 2500, ignoreElements: el => el.tagName === "IFRAME" || el.id === "watch-banner" })
        .then(cv => { try { return cv.toDataURL("image/jpeg", .45); } catch (e) { return null; } })
        .catch(() => null);
    }).catch(() => null);
  }

  // ---------- Hinweis: immer sichtbar, solange gemeldet wird ----------
  function banner() {
    if (document.getElementById("watch-banner")) return;
    const b = document.createElement("div"); b.id = "watch-banner";
    b.textContent = "👀 Anton schaut zu";
    b.style.cssText = "position:fixed;left:8px;bottom:8px;z-index:99999;padding:5px 10px;border-radius:999px;background:#000a;color:#fff;font:600 11px system-ui,sans-serif;pointer-events:none;opacity:.78;backdrop-filter:blur(2px)";
    document.body.appendChild(b);
  }
  if (document.body) banner(); else addEventListener("DOMContentLoaded", banner);

  // ---------- Meldeschleife ----------
  let tick = 0;
  function report() {
    if (document.hidden) return;
    const c = current();
    const sendImg = tick % 1 === 0;   // jedes Mal ein neues Bild (ersetzt das alte, es sammelt sich nichts an)
    tick++;
    const after = img => rpc("moki_watch_push", { p_device: DID, p_type: DTYPE, p_who: who(), p_page: c.page, p_game: c.game, p_img: img || null }).catch(() => {});
    if (sendImg) snapshot().then(after); else after(null);
  }
  report(); setInterval(report, 5000);
})();
