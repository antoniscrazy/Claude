// Moki: ohne Internet wird Startseite oder Spiel sofort durch einen Hinweis-Bildschirm ersetzt, damit keine Spieldaten
// verloren gehen. Sobald die Verbindung wieder da ist, zeigt er kurz "Wieder online" und verschwindet von selbst.
(function () {
  "use strict";
  const ID = "moki-offline";
  let el = null, since = 0, tClock = 0, tHide = 0, tCount = 0, nextCheck = 0;

  const CSS = `
#${ID}{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:16px 16px 18vh;overflow:auto;color:#eaf0ff;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:linear-gradient(180deg,#070a1c 0%,#0d1233 38%,#1a1b4a 62%,#0f3340 100%);animation:mof-in .3s ease both}
#${ID}.mof-out{animation:mof-out .45s ease both}
@keyframes mof-in{from{opacity:0}to{opacity:1}}@keyframes mof-out{to{opacity:0;transform:scale(1.02)}}
#${ID} .mof-bg{position:absolute;inset:0;overflow:hidden;pointer-events:none}
#${ID} .mof-star{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff;opacity:0;animation:mof-tw 4s ease-in-out infinite}
@keyframes mof-tw{0%,100%{opacity:0;transform:scale(.6)}50%{opacity:.9;transform:scale(1.2)}}
#${ID} .mof-moon{position:absolute;right:9%;top:7%;width:clamp(54px,9vw,96px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fffbe0,#ffe58a 60%,#ffd23f);box-shadow:0 0 60px 18px #ffd23f40,0 0 140px 50px #ffd23f1c;animation:mof-fl 7s ease-in-out infinite}
#${ID} .mof-moon::after{content:"";position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 62% 30%,#e2c05c55 0 9%,transparent 10%),radial-gradient(circle at 40% 66%,#e2c05c44 0 12%,transparent 13%),radial-gradient(circle at 74% 62%,#e2c05c44 0 6%,transparent 7%)}
#${ID} .mof-cloud{position:absolute;height:26px;border-radius:30px;background:#ffffff0d;filter:blur(1px);animation:mof-cl linear infinite}
#${ID} .mof-cloud::before,#${ID} .mof-cloud::after{content:"";position:absolute;bottom:8px;border-radius:50%;background:inherit}
#${ID} .mof-cloud::before{width:44%;height:150%;left:14%}#${ID} .mof-cloud::after{width:34%;height:120%;right:12%}
@keyframes mof-cl{from{transform:translateX(-30vw)}to{transform:translateX(130vw)}}
#${ID} .mof-garden{position:absolute;left:0;right:0;bottom:0;width:100%;height:min(46vh,430px);display:block}
#${ID} .mof-sway{transform-box:fill-box;transform-origin:50% 100%;animation:mof-sw 4s ease-in-out infinite}
@keyframes mof-sw{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
#${ID} .mof-bob{transform-box:fill-box;transform-origin:50% 100%;animation:mof-bb 3s ease-in-out infinite}
@keyframes mof-bb{0%,100%{transform:scale(1,1)}50%{transform:scale(1.06,.94)}}
#${ID} .mof-ff{position:absolute;width:6px;height:6px;border-radius:50%;background:#ffe98a;box-shadow:0 0 10px 4px #ffd23f99;opacity:0;animation:mof-ffa ease-in-out infinite}
@keyframes mof-ffa{0%{opacity:0;transform:translate(0,0)}15%{opacity:1}50%{transform:translate(28px,-34px);opacity:.4}75%{opacity:1}100%{opacity:0;transform:translate(-14px,-70px)}}
#${ID} .mof-box{position:relative;width:min(520px,100%);text-align:center;animation:mof-up .6s cubic-bezier(.2,.9,.3,1) both}
@keyframes mof-up{from{opacity:0;transform:translateY(18px) scale(.97)}to{opacity:1;transform:none}}
#${ID} .mof-mascot{display:block;width:min(310px,80%);height:auto;margin:0 auto 2px;overflow:visible}
#${ID} .mof-m{display:flex;align-items:center;justify-content:center;gap:10px;font:800 .78rem/1 system-ui,sans-serif;letter-spacing:.26em;text-transform:uppercase;background:linear-gradient(90deg,#00e5a8,#ffd23f);-webkit-background-clip:text;background-clip:text;color:transparent;margin:4px 0 8px}
#${ID} .mof-m u{display:block;width:34px;height:2px;background:linear-gradient(90deg,transparent,#00e5a8);border-radius:2px}
#${ID} .mof-m u:last-child{background:linear-gradient(90deg,#ffd23f,transparent)}
#${ID} h1{font-size:clamp(1.8rem,6vw,2.5rem);font-weight:800;margin:0 0 8px;line-height:1.1;text-shadow:0 2px 18px #000a}
#${ID} .mof-lead{margin:0 0 8px;color:#f0f4ff;font-weight:600;font-size:1.1rem;text-shadow:0 2px 12px #000a}
#${ID} .mof-sub{margin:0 auto 6px;max-width:410px;color:#c3cdea;line-height:1.5;font-size:.95rem;text-shadow:0 2px 12px #000a}
#${ID} .mof-st{display:inline-flex;align-items:center;gap:9px;margin-top:12px;padding:9px 16px;border-radius:999px;background:#0b1030b3;border:1px solid #ffffff2a;font-size:.88rem;color:#d7def5;backdrop-filter:blur(6px)}
#${ID} .mof-st i{width:9px;height:9px;border-radius:50%;background:#ffb35c;animation:mof-pu 1.4s infinite}
@keyframes mof-pu{0%{box-shadow:0 0 0 0 #ffb35c99}70%{box-shadow:0 0 0 9px #ffb35c00}100%{box-shadow:0 0 0 0 #ffb35c00}}
#${ID} .mof-btn{position:relative;margin-top:16px;font:inherit;font-weight:700;padding:11px 24px;border:0;border-radius:13px;background:linear-gradient(90deg,#00e5a8,#ffd23f);color:#06231c;cursor:pointer;overflow:hidden;box-shadow:0 8px 24px -8px #00e5a8aa;transition:transform .1s,filter .15s}
#${ID} .mof-btn:hover{filter:brightness(1.07)}#${ID} .mof-btn:active{transform:scale(.97)}
#${ID} .mof-btn::after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 30%,#ffffff66 50%,transparent 70%);transform:translateX(-120%);animation:mof-sh 3.4s ease-in-out infinite}
@keyframes mof-sh{0%,55%{transform:translateX(-120%)}100%{transform:translateX(120%)}}
#${ID} .mof-time{margin-top:12px;color:#9fb0d4;font-size:.8rem}
#${ID} .mof-time b{color:#dbe3fa;font-variant-numeric:tabular-nums}
/* Maskottchen */
#${ID} .mof-fl{animation:mof-fl 3.6s ease-in-out infinite}
@keyframes mof-fl{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
#${ID} .mof-eye{transform-box:fill-box;transform-origin:50% 50%;animation:mof-bl 5s infinite}
@keyframes mof-bl{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.08)}}
#${ID} .mof-pup{animation:mof-lk 6s ease-in-out infinite}
@keyframes mof-lk{0%,15%,100%{transform:translate(0,0)}30%,45%{transform:translate(-4px,1px)}60%,75%{transform:translate(4px,0)}}
#${ID} .mof-spr{transform-box:fill-box;transform-origin:50% 100%;animation:mof-sw 3s ease-in-out infinite}
#${ID} .mof-arm{transform-box:fill-box;transform-origin:0% 50%;animation:mof-wv 2.4s ease-in-out infinite}
@keyframes mof-wv{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(8deg)}}
#${ID} .mof-spark{transform-box:fill-box;transform-origin:center;animation:mof-sp 1.2s ease-in-out infinite}
#${ID} .mof-spark.s2{animation-delay:.4s}#${ID} .mof-spark.s3{animation-delay:.8s}
@keyframes mof-sp{0%,100%{opacity:0;transform:scale(.4)}40%{opacity:1;transform:scale(1.2) rotate(20deg)}70%{opacity:.3}}
#${ID} .mof-sweat{animation:mof-sd 2.6s ease-in infinite}
@keyframes mof-sd{0%{opacity:0;transform:translateY(-6px)}20%{opacity:.9}100%{opacity:0;transform:translateY(14px)}}
#${ID} .mof-dot3::after{content:"";display:inline-block;width:1.1em;text-align:left;animation:mof-dt 1.4s steps(4,end) infinite}
@keyframes mof-dt{0%{content:""}25%{content:"."}50%{content:".."}75%{content:"..."}}
/* Wieder online: Tag bricht an */
#${ID} .mof-day{position:absolute;inset:0;opacity:0;transition:opacity 1.8s ease;background:linear-gradient(180deg,#2d8fe0 0%,#6fcdf0 45%,#ffe7a0 78%,#ffd9a0 100%)}
#${ID} .mof-sun{position:absolute;left:14%;top:64%;width:clamp(64px,10vw,110px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,#fffbe0,#ffe46b 55%,#ffc93a);box-shadow:0 0 70px 26px #ffe46b88,0 0 180px 70px #ffd23f55;transition:top 2.2s cubic-bezier(.2,.8,.3,1),opacity .6s;opacity:0}
#${ID} .mof-sun::before{content:"";position:absolute;inset:-70%;border-radius:50%;background:repeating-conic-gradient(#fff6b855 0 6deg,transparent 6deg 20deg);-webkit-mask-image:radial-gradient(circle,transparent 24%,#000 26%,transparent 70%);mask-image:radial-gradient(circle,transparent 24%,#000 26%,transparent 70%);animation:mof-ro 24s linear infinite}
@keyframes mof-ro{to{transform:rotate(360deg)}}
#${ID} .mof-moon,#${ID} .mof-star,#${ID} .mof-cloud,#${ID} .mof-garden{transition:opacity 1.2s,transform 1.8s ease-in,filter 1.8s}
#${ID}.mof-ok .mof-day{opacity:1}
#${ID}.mof-ok .mof-sun{top:9%;opacity:1}
#${ID}.mof-ok .mof-moon{animation:none;transform:translateY(70vh);opacity:0}
#${ID}.mof-ok .mof-star{animation:none;opacity:0}
#${ID}.mof-ok .mof-cloud{background:#ffffffcc}
#${ID}.mof-ok .mof-garden{filter:brightness(1.55) saturate(1.2)}
#${ID}.mof-ok .mof-ff{display:none}
#${ID}.mof-ok .mof-spark{display:none}
#${ID} .mof-plug{transform:translate(222px,146px);transition:transform .7s cubic-bezier(.3,1.4,.5,1) .5s}
#${ID}.mof-ok .mof-plug{transform:translate(240px,150px)}
#${ID} .mof-smile,#${ID} .mof-happy{display:none}
#${ID}.mof-ok .mof-smile,#${ID}.mof-ok .mof-happy{display:inline}
#${ID}.mof-ok .mof-frown,#${ID}.mof-ok .mof-sweat,#${ID}.mof-ok .mof-eye,#${ID}.mof-ok .mof-brow{display:none}
#${ID}.mof-ok .mof-cheek{opacity:.6}
#${ID}.mof-ok .mof-jump{animation:mof-jp .7s .9s ease-out 2}
@keyframes mof-jp{0%,100%{transform:translateY(0)}40%{transform:translateY(-16px)}}
#${ID}.mof-ok .mof-spr{animation-duration:.8s}
#${ID} .mof-okbox{display:none;text-align:center;animation:mof-up .5s .5s cubic-bezier(.2,.9,.3,1) both}
#${ID}.mof-ok .mof-okbox{display:block}#${ID}.mof-ok .mof-main{display:none}
#${ID}.mof-ok h1,#${ID}.mof-ok .mof-lead{text-shadow:0 2px 14px #0a3a66cc}
#${ID} .mof-conf{position:absolute;left:50%;top:22%;width:8px;height:8px;border-radius:2px;opacity:0;animation:mof-cf 1.3s ease-out forwards}
@keyframes mof-cf{0%{opacity:1;transform:translate(0,0) rotate(0)}100%{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(var(--r))}}
@media (prefers-reduced-motion:reduce){#${ID} *{animation-duration:.01s!important;animation-iteration-count:1!important}}`;

  const MASCOT = `<svg class="mof-mascot" viewBox="0 0 320 210" aria-hidden="true">
  <defs>
    <linearGradient id="mof-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#00e5a8"/><stop offset="1" stop-color="#ffd23f"/></linearGradient>
    <linearGradient id="mof-body" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#00e5a8"/><stop offset=".6" stop-color="#7be08a"/><stop offset="1" stop-color="#ffd23f"/></linearGradient>
    <radialGradient id="mof-shine" cx=".32" cy=".25" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse cx="160" cy="196" rx="84" ry="9" fill="#000" opacity=".28"/>
  <!-- Kabel + Steckdose rechts -->
  <path d="M262 168C236 190 214 176 206 186C196 198 150 204 90 196" stroke="#2b3566" stroke-width="7" stroke-linecap="round" fill="none"/>
  <path d="M262 168C236 190 214 176 206 186C196 198 150 204 90 196" stroke="#46548f" stroke-width="2" stroke-linecap="round" fill="none" opacity=".7"/>
  <g transform="translate(262 140)"><rect x="0" y="0" width="34" height="52" rx="9" fill="#26305e" stroke="#ffffff30" stroke-width="2"/><rect x="9" y="14" width="5" height="11" rx="2" fill="#0a0d2b"/><rect x="20" y="14" width="5" height="11" rx="2" fill="#0a0d2b"/><path d="M10 36q7 6 14 0" stroke="#0a0d2b" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="17" cy="-8" r="0" fill="#ffd23f"/></g>
  <!-- Funken in der Luecke -->
  <g stroke="#ffd23f" stroke-width="3" stroke-linecap="round" fill="none"><g class="mof-spark"><path d="M246 150v-9M241 154l-7-6M251 154l7-6"/></g><g class="mof-spark s2"><path d="M238 164l-9 2M242 170l-7 7"/></g><g class="mof-spark s3"><path d="M252 160l9-3M248 146l4-8"/></g></g>
  <!-- Stecker in der Hand -->
  <g class="mof-plug"><g class="mof-arm"><rect x="-14" y="-9" width="26" height="18" rx="5" fill="#46548f"/><rect x="10" y="-6" width="10" height="3" rx="1.5" fill="#d7def5"/><rect x="10" y="3" width="10" height="3" rx="1.5" fill="#d7def5"/></g></g>
  <g class="mof-fl">
    <!-- Sprosse -->
    <g class="mof-spr"><path d="M158 44c0-12 2-20 4-26" stroke="#2fbf72" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M162 22c-14-12-30-6-32 4 14 6 26 4 32-4z" fill="#00e5a8"/><path d="M162 20c12-14 30-10 32 0-12 8-24 8-32 0z" fill="#ffd23f"/></g>
    <!-- Koerper -->
    <g class="mof-jump"><g class="mof-bob">
      <path d="M160 42C214 42 240 86 237 132C235 168 205 188 160 188C115 188 85 168 83 132C80 86 106 42 160 42Z" fill="url(#mof-body)"/>
      <path d="M160 42C214 42 240 86 237 132C235 168 205 188 160 188C115 188 85 168 83 132C80 86 106 42 160 42Z" fill="url(#mof-shine)"/>
      <!-- Fuesse -->
      <ellipse cx="128" cy="188" rx="20" ry="9" fill="#12b890"/><ellipse cx="192" cy="188" rx="20" ry="9" fill="#12b890"/>
      <!-- Bauch-Ring wie das Moki-Logo -->
      <circle cx="160" cy="158" r="13" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="5"/>
      <!-- Augen -->
      <g class="mof-happy"><path d="M120 112q16-22 32 0M170 112q16-22 32 0" stroke="#0a0d2b" stroke-width="5" stroke-linecap="round" fill="none"/></g><g class="mof-eye"><ellipse cx="136" cy="108" rx="17" ry="21" fill="#fff"/><g class="mof-pup"><ellipse cx="138" cy="112" rx="8" ry="10" fill="#0a0d2b"/><circle cx="141" cy="107" r="3" fill="#fff"/></g></g>
      <g class="mof-eye"><ellipse cx="186" cy="108" rx="17" ry="21" fill="#fff"/><g class="mof-pup"><ellipse cx="184" cy="112" rx="8" ry="10" fill="#0a0d2b"/><circle cx="187" cy="107" r="3" fill="#fff"/></g></g>
      <path class="mof-brow" d="M118 84q16-10 32-2M170 82q16-8 32 2" stroke="#0a0d2b" stroke-width="4" stroke-linecap="round" fill="none" opacity=".75"/>
      <circle class="mof-cheek" cx="116" cy="136" r="8" fill="#ff6b9a" opacity=".35"/><circle class="mof-cheek" cx="206" cy="136" r="8" fill="#ff6b9a" opacity=".35"/>
      <path class="mof-frown" d="M146 146q14-12 30 0" stroke="#0a0d2b" stroke-width="4.5" stroke-linecap="round" fill="none"/><path class="mof-smile" d="M138 138q22 30 44 0z" fill="#0a0d2b"/><path class="mof-smile" d="M148 150q12 8 24 0" stroke="#ff6b9a" stroke-width="5" stroke-linecap="round" fill="none"/>
      <path class="mof-sweat" d="M214 78c6 9 8 14 3 18-5 3-10-2-3-18z" fill="#9fe7ff"/>
      <!-- linke Hand -->
      <ellipse cx="82" cy="140" rx="12" ry="18" transform="rotate(14 82 140)" fill="#27d6a2"/>
      <!-- rechte Hand zum Stecker -->
      <path d="M232 128q-6 10 -10 16" stroke="#27d6a2" stroke-width="16" stroke-linecap="round" fill="none"/>
    </g></g>
  </g>
</svg>`;

  function gardenSvg() {
    const rnd = (a, b) => a + Math.random() * (b - a), W = 1200;
    const col = ["#ff6b9a", "#ffd23f", "#00e5a8", "#8f7bff", "#ffffff"];
    let o = '<svg class="mof-garden" viewBox="0 0 1200 430" preserveAspectRatio="xMidYMax slice" aria-hidden="true">'
      + '<defs><linearGradient id="mof-h1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c6b6a"/><stop offset="1" stop-color="#0d3a45"/></linearGradient><linearGradient id="mof-h2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12534f"/><stop offset="1" stop-color="#0a2c3a"/></linearGradient><linearGradient id="mof-h3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c3d3b"/><stop offset="1" stop-color="#061f2c"/></linearGradient></defs>'
      + '<path d="M0 190Q160 110 340 170T700 150T1000 160T1200 130V430H0Z" fill="url(#mof-h3)" opacity=".9"/>'
      + '<path d="M0 240Q220 160 470 230T900 210T1200 200V430H0Z" fill="url(#mof-h2)"/>';
    // Baeume auf den hinteren Huegeln
    [[120, 200, 1], [980, 190, 1.15], [1110, 180, .8], [420, 232, .7]].forEach(t => {
      o += '<g transform="translate(' + t[0] + ' ' + t[1] + ') scale(' + t[2] + ')"><rect x="-5" y="-6" width="10" height="46" rx="4" fill="#0b2a2e"/><g class="mof-sway"><circle cx="0" cy="-26" r="34" fill="#0f6a5a"/><circle cx="-22" cy="-10" r="24" fill="#12806a"/><circle cx="22" cy="-8" r="26" fill="#0e5f55"/><circle cx="-8" cy="-34" r="6" fill="#ffd23f" opacity=".85"/><circle cx="18" cy="-22" r="5" fill="#ff6b9a" opacity=".85"/></g></g>';
    });
    o += '<path d="M0 300Q260 230 560 290T1200 270V430H0Z" fill="url(#mof-h1)"/>';
    // Zaun
    for (let x = 40; x < W; x += 52) if (x < 300 || x > 900) o += '<rect x="' + x + '" y="' + (262 + (x < 300 ? (300 - x) * 0.05 : 0)) + '" width="9" height="40" rx="3" fill="#2a3f63" opacity=".8"/>';
    o += '<rect x="30" y="274" width="270" height="6" rx="3" fill="#2a3f63" opacity=".8"/><rect x="900" y="274" width="290" height="6" rx="3" fill="#2a3f63" opacity=".8"/>';
    // Pilze
    [[250, 346, 1], [940, 352, .85], [560, 372, .7]].forEach(m => { o += '<g transform="translate(' + m[0] + ' ' + m[1] + ') scale(' + m[2] + ')"><rect x="-6" y="-2" width="12" height="22" rx="5" fill="#f4ead2"/><path d="M-24 0a24 20 0 0 1 48 0z" fill="#ff6b9a"/><circle cx="-8" cy="-8" r="3" fill="#fff"/><circle cx="8" cy="-5" r="2.5" fill="#fff"/></g>'; });
    // Gras + Blumen im Vordergrund
    o += '<path d="M0 360Q300 320 640 352T1200 336V430H0Z" fill="#0a3340"/>';
    for (let i = 0; i < 90; i++) { const x = rnd(0, W), y = rnd(346, 430), h = rnd(14, 34); o += '<path class="mof-sway" style="animation-delay:' + (-Math.random() * 4).toFixed(2) + 's" d="M' + x.toFixed(0) + ' ' + y.toFixed(0) + 'q' + rnd(-6, 6).toFixed(0) + ' -' + (h / 2).toFixed(0) + ' ' + rnd(-9, 9).toFixed(0) + ' -' + h.toFixed(0) + '" stroke="' + (i % 3 ? "#1fae7a" : "#12805f") + '" stroke-width="3" stroke-linecap="round" fill="none"/>'; }
    for (let i = 0; i < 26; i++) {
      const x = rnd(10, W - 10), y = rnd(352, 424), h = rnd(30, 62), c = col[i % 5], sc = rnd(.8, 1.25);
      o += '<g class="mof-sway" style="animation-delay:' + (-Math.random() * 4).toFixed(2) + 's;animation-duration:' + rnd(3, 5).toFixed(1) + 's"><path d="M' + x.toFixed(0) + ' ' + y.toFixed(0) + 'v-' + h.toFixed(0) + '" stroke="#1fae7a" stroke-width="3" stroke-linecap="round"/><g transform="translate(' + x.toFixed(0) + ' ' + (y - h).toFixed(0) + ') scale(' + sc.toFixed(2) + ')" fill="' + c + '"><circle cx="0" cy="-8" r="6"/><circle cx="8" cy="-2" r="6"/><circle cx="5" cy="7" r="6"/><circle cx="-5" cy="7" r="6"/><circle cx="-8" cy="-2" r="6"/><circle cx="0" cy="0" r="4.5" fill="' + (c === "#ffd23f" ? "#ff9f2e" : "#ffd23f") + '"/></g></g>';
    }
    return o + '</svg>';
  }

  function fmt(sec) { const m = Math.floor(sec / 60), s = sec % 60; return m + ":" + String(s).padStart(2, "0"); }

  function build() {
    if (!document.getElementById("moki-offline-css")) {
      const st = document.createElement("style"); st.id = "moki-offline-css"; st.textContent = CSS; document.head.appendChild(st);
    }
    el = document.createElement("div"); el.id = ID; el.setAttribute("role", "alertdialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Kein Internet");
    let sky = ""; for (let i = 0; i < 40; i++) sky += '<i class="mof-star" style="left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (Math.random() * 55).toFixed(1) + '%;animation-delay:' + (Math.random() * 4).toFixed(2) + 's;animation-duration:' + (3 + Math.random() * 3).toFixed(1) + 's"></i>';
    for (let i = 0; i < 3; i++) sky += '<i class="mof-cloud" style="width:' + (110 + i * 40) + 'px;top:' + (10 + i * 11) + '%;animation-duration:' + (70 + i * 30) + 's;animation-delay:' + (-i * 35) + 's"></i>';
    let ff = ""; for (let i = 0; i < 16; i++) ff += '<i class="mof-ff" style="left:' + (Math.random() * 98).toFixed(1) + '%;bottom:' + (3 + Math.random() * 26).toFixed(1) + '%;animation-delay:' + (-Math.random() * 8).toFixed(1) + 's;animation-duration:' + (6 + Math.random() * 6).toFixed(1) + 's"></i>';
    el.innerHTML = '<div class="mof-bg"><div class="mof-day"></div><i class="mof-sun"></i>' + sky + '<i class="mof-moon"></i>' + gardenSvg() + ff + '</div>'
      + '<div class="mof-box">' + MASCOT + '<div class="mof-main">'
      + '<div class="mof-m"><u></u>moki<u></u></div><h1>Kein Internet</h1>'
      + '<p class="mof-lead">Bitte schalte dein Internet wieder an.</p>'
      + '<p class="mof-sub">Moki speichert deinen Spielstand online. Ohne Verbindung könnten deine Spieldaten verloren gehen, deshalb geht es erst weiter, wenn du wieder online bist.</p>'
      + '<div class="mof-st"><i></i><span class="mof-stx">Warte auf Verbindung</span><span class="mof-dot3"></span></div><div><button type="button" class="mof-btn">Erneut prüfen</button></div>'
      + '<div class="mof-time">Offline seit <b class="mof-clock">0:00</b></div></div>'
      + '<div class="mof-okbox"><div class="mof-m"><u></u>moki<u></u></div><h1>Wieder online</h1><p class="mof-lead">Alles gut, es geht gleich weiter.</p></div></div>';
    el.querySelector(".mof-btn").onclick = () => { const b = el && el.querySelector(".mof-stx"); if (b) b.textContent = "Prüfe Verbindung"; setTimeout(update, 600); };
    document.body.appendChild(el);
    since = Date.now();
    clearInterval(tClock); tClock = setInterval(() => { const c = el && el.querySelector(".mof-clock"); if (c) c.textContent = fmt(Math.round((Date.now() - since) / 1000)); }, 1000);
  }

  function show() {
    clearTimeout(tHide);
    if (el && el.isConnected) { el.classList.remove("mof-out", "mof-ok"); el.querySelectorAll(".mof-conf").forEach(n => n.remove()); return; }
    build();
    // Tastatur aus dem Spiel nehmen, sonst laeuft die Eingabe hinter dem Hinweis weiter
    try { const a = document.activeElement; if (a && a !== document.body && a.blur) a.blur(); el.querySelector(".mof-btn").focus({ preventScroll: true }); } catch (e) {}
  }
  function hide() {
    if (!el || !el.isConnected || el.classList.contains("mof-ok")) return;
    const e = el; clearInterval(tClock);
    e.classList.add("mof-ok");                                  // kurz "Wieder online" mit Haken und Konfetti
    const cols = ["#00e5a8", "#ffd23f", "#6a5cff", "#ff6b6b"];
    for (let i = 0; i < 22; i++) { const c = document.createElement("i"); c.className = "mof-conf"; const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 150; c.style.cssText = "background:" + cols[i % 4] + ";--dx:" + Math.round(Math.cos(a) * d) + "px;--dy:" + Math.round(Math.sin(a) * d - 30) + "px;--r:" + Math.round(Math.random() * 540 - 270) + "deg;animation-delay:" + (1.1 + Math.random() * 0.2).toFixed(2) + "s"; e.appendChild(c); }
    tHide = setTimeout(() => { e.classList.add("mof-out"); setTimeout(() => { try { e.remove(); } catch (x) {} if (el === e) el = null; }, 450); }, 3200);
  }
  function update() { if (navigator.onLine === false) show(); else hide(); }

  addEventListener("offline", update);
  addEventListener("online", update);
  setInterval(update, 2000);      // Sicherheitsnetz, falls ein Browser das Ereignis verpasst
  if (document.body) update(); else addEventListener("DOMContentLoaded", update);
  window.MOKI_OFFLINE_CHECK = update;
})();
