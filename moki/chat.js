// Moki: Nachrichten vom Admin ("Anton") erscheinen als Chat-Fenster auf dem Bildschirm, man kann zurueckschreiben.
// Laeuft ueber den Render-Server (nur im Arbeitsspeicher, nicht in der Datenbank). Das Geraet darf erst antworten, wenn Anton zuerst geschrieben hat.
(function () {
  "use strict";
  const RELAY = "https://game-gate-mjng.onrender.com";
  const DID = window.MOKI_DID;
  if (!DID || !window.fetch) return;
  const ID = "moki-chat";
  let last = 0, thread = [], el = null, list = null, input = null, fab = null, open = false, unread = 0, fails = 0, timer = 0, seen = new Set(), ac = null;

  const CSS = `
#${ID}{position:fixed;right:14px;bottom:14px;z-index:2147482000;width:min(360px,calc(100vw - 28px));max-height:min(480px,calc(100vh - 28px));display:none;flex-direction:column;border-radius:22px;overflow:hidden;color:#eaf0ff;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:linear-gradient(180deg,#171e45f6,#0c1030fa);border:1px solid #ffffff2e;box-shadow:0 24px 70px #000c,0 0 50px #00e5a828}
#${ID}.on{display:flex;animation:mkc-in .35s cubic-bezier(.2,.9,.3,1.2) both}
@keyframes mkc-in{from{opacity:0;transform:translateY(26px) scale(.94)}to{opacity:1;transform:none}}
#${ID} .h{display:flex;align-items:center;gap:10px;padding:10px 12px;background:linear-gradient(90deg,#00e5a826,#ffd23f1c);border-bottom:1px solid #ffffff1a}
#${ID} .av{width:38px;height:38px;flex:none;border-radius:50%;background:#0d1233;border:2px solid #00e5a8aa;display:grid;place-items:center;overflow:hidden}
#${ID} .av svg{width:30px;height:auto}
#${ID} .t{flex:1;min-width:0;line-height:1.2}#${ID} .t b{display:block;font-size:.98rem}#${ID} .t span{font-size:.72rem;color:#9fe9cf}
#${ID} .t span::before{content:"";display:inline-block;width:7px;height:7px;border-radius:50%;background:#34d399;margin-right:5px;animation:mkc-p 2s infinite}
@keyframes mkc-p{0%{box-shadow:0 0 0 0 #34d39988}70%{box-shadow:0 0 0 6px #34d39900}100%{box-shadow:0 0 0 0 #34d39900}}
#${ID} .x{border:0;background:#ffffff14;color:#fff;width:30px;height:30px;border-radius:50%;font-size:15px;cursor:pointer}
#${ID} .x:hover{background:#ffffff26}
#${ID} .ls{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px;min-height:110px;overscroll-behavior:contain}
#${ID} .m{max-width:84%;padding:8px 12px;border-radius:16px;font-size:.95rem;line-height:1.35;word-break:break-word;animation:mkc-m .25s cubic-bezier(.2,.9,.3,1.3) both}
@keyframes mkc-m{from{opacity:0;transform:translateY(10px) scale(.9)}to{opacity:1;transform:none}}
#${ID} .m small{display:block;font-size:.65rem;opacity:.6;margin-top:3px}
#${ID} .m.a{align-self:flex-start;background:#ffffff16;border:1px solid #ffffff22;border-bottom-left-radius:5px}
#${ID} .m.u{align-self:flex-end;background:linear-gradient(90deg,#00e5a8,#ffd23f);color:#06231c;border-bottom-right-radius:5px}
#${ID} .f{display:flex;gap:8px;padding:10px;border-top:1px solid #ffffff1a}
#${ID} input{flex:1;min-width:0;font:inherit;font-size:16px;padding:10px 12px;border-radius:13px;border:1px solid #ffffff2a;background:#ffffff10;color:#fff;outline:none}
#${ID} input:focus{border-color:#00e5a8}
#${ID} .s{border:0;border-radius:13px;padding:0 16px;font:inherit;font-weight:800;color:#06231c;cursor:pointer;background:linear-gradient(90deg,#00e5a8,#ffd23f)}
#${ID} .n{padding:0 14px 8px;font-size:.7rem;color:#8f9bc0}
#${ID}-fab{position:fixed;right:14px;bottom:14px;z-index:2147482000;width:54px;height:54px;border-radius:50%;border:2px solid #00e5a8;background:#0d1233;display:none;place-items:center;cursor:pointer;box-shadow:0 10px 30px #000a,0 0 24px #00e5a855;font-size:24px;color:#fff}
#${ID}-fab.on{display:grid;animation:mkc-in .3s ease both}
#${ID}-fab i{position:absolute;top:-6px;right:-6px;min-width:22px;height:22px;padding:0 5px;border-radius:11px;background:#ff4d6d;color:#fff;font:800 .75rem/22px system-ui,sans-serif;text-align:center;font-style:normal;display:none;animation:mkc-b 1.2s infinite}
@keyframes mkc-b{0%,100%{transform:scale(1)}50%{transform:scale(1.18)}}
@media (prefers-reduced-motion:reduce){#${ID} *,#${ID}-fab *{animation:none!important}}`;

  function build() {
    if (el) return;
    const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    el = document.createElement("div"); el.id = ID; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Nachricht von Anton");
    el.innerHTML = '<div class="h"><div class="av"></div><div class="t"><b>Anton</b><span>schreibt dir</span></div><button type="button" class="x" title="Schließen" aria-label="Schließen">✕</button></div>'
      + '<div class="ls"></div><div class="n">Nur Anton sieht deine Antwort.</div>'
      + '<form class="f" autocomplete="off"><input type="text" maxlength="300" placeholder="Antworten …" aria-label="Antwort"><button type="submit" class="s">Senden</button></form>';
    document.body.appendChild(el);
    list = el.querySelector(".ls"); input = el.querySelector("input");
    try { if (window.MokiGhost) { el.querySelector(".av").innerHTML = MokiGhost.svg({ mood: "idle" }); } } catch (e) {}
    ["keydown", "keyup", "keypress"].forEach(t => input.addEventListener(t, e => e.stopPropagation()));   // Spiel soll beim Tippen nicht mitlaufen
    el.querySelector(".x").onclick = () => setOpen(false);
    el.querySelector("form").onsubmit = e => { e.preventDefault(); send(); };
    fab = document.createElement("button"); fab.id = ID + "-fab"; fab.type = "button"; fab.setAttribute("aria-label", "Chat öffnen"); fab.innerHTML = '💬<i></i>';
    fab.onclick = () => setOpen(true); document.body.appendChild(fab);
  }
  function fmt(t) { const d = new Date(t); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
  function render() {
    if (!list) return; list.innerHTML = "";
    thread.forEach(m => { const b = document.createElement("div"); b.className = "m " + (m.f === "a" ? "a" : "u"); const x = document.createElement("span"); x.textContent = m.x; const s = document.createElement("small"); s.textContent = fmt(m.t); b.appendChild(x); b.appendChild(s); list.appendChild(b); });
    list.scrollTop = list.scrollHeight;
  }
  function badge() { if (!fab) return; const b = fab.querySelector("i"); b.textContent = unread; b.style.display = unread ? "block" : "none"; }
  function setOpen(v) {
    build(); open = v; el.classList.toggle("on", v); fab.classList.toggle("on", !v && thread.length > 0);
    if (v) { unread = 0; badge(); render(); schedule(1500); try { setTimeout(() => { if (open) input.focus({ preventScroll: true }); }, 60); } catch (e) {} }
    else schedule();
  }
  function ping() {
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); const o = ac.createOscillator(), g = ac.createGain(); o.type = "sine"; o.frequency.value = 880; g.gain.value = .0001; o.connect(g); g.connect(ac.destination); const t = ac.currentTime; g.gain.exponentialRampToValueAtTime(.1, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .35); o.start(t); o.frequency.setValueAtTime(1175, t + .12); o.stop(t + .4); } catch (e) {}
    try { navigator.vibrate && navigator.vibrate([120, 60, 120]); } catch (e) {}
  }
  function add(m, fromPoll) {
    if (seen.has(m.n)) return; seen.add(m.n); thread.push({ n: m.n, f: m.f, t: m.t, x: String(m.x).slice(0, 300) }); thread.sort((a, b) => a.n - b.n);
    if (m.n > last) last = m.n;
    if (m.f === "a" && fromPoll) { build(); if (!open) { setOpen(true); } ping(); }
    render();
  }
  async function poll() {
    timer = 0;
    if (navigator.onLine === false) return schedule();
    try {
      const r = await fetch(RELAY + "/moki/msg?d=" + encodeURIComponent(DID) + "&s=" + last, { cache: "no-store" });
      if (!r.ok) throw 0;
      const j = await r.json(); fails = 0;
      (j.m || []).forEach(m => add(m, true));
    } catch (e) { fails = Math.min(fails + 1, 6); }
    schedule();
  }
  function schedule(ms) {
    clearTimeout(timer);
    const base = ms || (open ? 1500 : document.hidden ? 15000 : 5000);
    timer = setTimeout(poll, base * (1 + fails * .8));
  }
  async function send() {
    const x = input.value.trim(); if (!x) return; input.value = "";
    try {
      const r = await fetch(RELAY + "/moki/msg?d=" + encodeURIComponent(DID), { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ x }) });
      if (!r.ok) throw 0;
      const j = await r.json(); add({ n: j.n, f: "u", t: Date.now(), x }, false);
    } catch (e) { input.value = x; input.placeholder = "Senden hat nicht geklappt, nochmal versuchen"; setTimeout(() => { if (input) input.placeholder = "Antworten …"; }, 3000); }
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) schedule(500); });
  addEventListener("online", () => schedule(500));
  setTimeout(poll, 4000);
  window.MOKI_CHAT = { open: () => setOpen(true) };
})();
