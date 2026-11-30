/* AppleOS · Safari (iPadOS 26, dunkel) — Startseite, Tab-Leiste, Verlaufs-Seitenleiste */
(function (A) {
  const CSS = `
  .sf{position:absolute;inset:0;background:#1c1c1e;font-family:var(--font);overflow:hidden}
  .sf-side{position:absolute;left:0;top:0;bottom:0;width:328px;background:#1c2028}
  .sf-main{position:absolute;top:0;bottom:0;right:0;left:0;background:#1c1c1e;overflow:hidden}
  .sf-tb{position:absolute;left:10px;right:10px;top:33px;height:44px;display:flex;align-items:center;gap:11px;z-index:4}
  .sf-tb .btn-glass{padding:0;width:44px;flex:none}
  .sf-url{flex:1;max-width:385px;margin:0 auto;height:44px;border-radius:22px;display:flex;align-items:center;gap:8px;padding:0 14px;background:rgba(120,120,128,.26);box-shadow:var(--rim);-webkit-backdrop-filter:blur(24px);backdrop-filter:blur(24px)}
  .sf-url input{flex:1;min-width:0;background:none;border:0;outline:0;color:#fff;font:400 18px var(--font);-webkit-user-select:text;user-select:text}
  .sf-url input::placeholder{color:rgba(235,235,245,.5)}
  .sf-right{display:flex;height:44px;border-radius:22px;padding:0 6px;gap:0;background:rgba(120,120,128,.26);box-shadow:var(--rim);align-items:center;margin-left:auto}
  .sf-right span{width:44px;height:44px;display:grid;place-items:center;cursor:pointer}
  .sf-tabs{position:absolute;left:10px;right:10px;top:89px;height:34px;border-radius:17px;display:flex;background:rgba(120,120,128,.24);overflow:hidden;z-index:4;box-shadow:var(--rim)}
  .sf-tab{flex:1;min-width:0;display:flex;align-items:center;gap:7px;padding:0 10px;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;position:relative}
  .sf-tab+.sf-tab:before{content:"";position:absolute;left:0;top:7px;bottom:7px;width:.6px;background:rgba(255,255,255,.18)}
  .sf-tab i{flex:none;width:16px;height:16px;border-radius:50%;background:rgba(255,255,255,.14);font:600 10px/16px var(--font);text-align:center;font-style:normal}
  .sf-tab.on{background:rgba(255,255,255,.14);border-radius:17px;margin:2px;flex:1.1;box-shadow:inset 0 .5px 0 rgba(255,255,255,.3)}
  .sf-tab.on:before{display:none}
  .sf-vp{position:absolute;left:0;right:0;top:135px;bottom:0;overflow:hidden}
  .sf-in{padding:34px 37px 90px}
  .sf-card{position:relative;height:204px;border-radius:30px;background:#2c2c2e;display:flex;align-items:center}
  .sf-art{position:relative;width:290px;height:204px;margin-left:ceil;flex:none;margin-left:clamp(20px,16%,170px)}
  .sf-art b{position:absolute;border-radius:10px;background:linear-gradient(135deg,#ee8c8f,#68a3b0)}
  .sf-card .tx{margin-left:70px}
  .sf-card h3{margin:0 0 14px;font-size:19px;font-weight:600}
  .sf-card p{margin:0 0 22px;font-size:17px;line-height:1.35;color:rgba(235,235,245,.6);max-width:520px}
  .sf-btn{display:inline-block;padding:0 21px;height:36px;line-height:36px;border-radius:18px;background:#2f8bff;color:#fff;font-weight:600;font-size:18px}
  .sf-x{position:absolute;right:28px;top:28px;width:34px;height:34px;border-radius:50%;background:rgba(120,120,128,.5);display:grid;place-items:center}
  .sf-h{font-size:22px;font-weight:700;margin:38px 0 14px}
  .sf-fav{display:flex;gap:34px}
  .sf-fav div{width:74px;text-align:center;font-size:15px;font-weight:500}
  .sf-fav i{display:grid;place-items:center;width:74px;height:74px;border-radius:17px;margin-bottom:9px;font:700 30px var(--font);font-style:normal}
  .sf-sug{display:grid;grid-template-columns:repeat(auto-fill,178px);gap:9px}
  .sf-s{height:177px;border-radius:20px;overflow:hidden;display:flex;flex-direction:column;cursor:pointer}
  .sf-s .th{height:87px;flex:none;display:grid;place-items:center;font-weight:800}
  .sf-s .in{flex:1;padding:12px 14px 0;position:relative}
  .sf-s b{display:block;font-size:16px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .sf-s span{display:block;font-size:14.5px;opacity:.6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .sf-s em{position:absolute;left:14px;bottom:10px;font-style:normal;font-size:13px;opacity:.6}
  .sf-page{position:absolute;left:0;right:0;top:135px;bottom:0;display:none;background:#fff}
  .sf-page iframe{width:100%;height:100%;border:0}
  .sf-side .hd{position:absolute;left:10px;right:10px;top:33px;height:44px;display:flex;align-items:center;gap:11px}
  .sf-side .hd .btn-glass{padding:0;width:44px}
  .sf-side .hd .tt{flex:1;text-align:center;font-size:18px;font-weight:600}
  .sf-sq{position:absolute;left:17px;right:17px;top:88px;height:44px;border-radius:22px;background:rgba(120,120,128,.28);display:flex;align-items:center;gap:9px;padding:0 14px;font-size:18px}
  .sf-hl{position:absolute;left:0;right:0;top:146px;bottom:0;overflow:hidden}
  .sf-hl .in{padding:0 17px 80px}
  .sf-hi{display:flex;gap:14px;align-items:center;height:76px}
  .sf-hi i{width:34px;height:34px;border-radius:8px;flex:none;display:grid;place-items:center;font:700 15px var(--font);font-style:normal;background:#fff;color:#000;margin-left:4px}
  .sf-hi b{display:block;font-size:18px;font-weight:400;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;width:250px}
  .sf-hi span{display:block;font-size:15px;color:rgba(235,235,245,.5);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;width:250px}
  .sf-day{font-size:26px;font-weight:700;margin:26px 0 8px;display:flex;justify-content:space-between;align-items:center}`;
  const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);

  const FAV = [['Yahoo', '#5b2bd1', '<span style="font-size:17px">yahoo!</span>'], ['Google', '#2f7cf6', 'G'], ['Bing', '#fff', 'b', '#0a84ff'], ['Apple', '#ececf0', 'A', '#555']];
  const SUG = [['Apple', 'apple.com/de', 'Heute', '#e9e9ec', '#111', '#fff'], ['Wikipedia', 'de.wikipedia.org', 'Heute', '#e9e9ec', '#111', '#f4f4f6'], ['YouTube', 'youtube.com', 'Gestern', '#e9e9ec', '#111', '#fff'],
    ['GitHub', 'github.com', 'Vor 6 Tagen', '#1e2230', '#fff', '#2a3040'], ['Netflix', 'netflix.com', 'Heute', '#3a0d12', '#fff', '#5a1017'], ['Tagesschau', 'tagesschau.de', 'Letzte Woche', '#0f3a52', '#fff', '#172a6a']];
  const TABS = [['G', 'Google'], ['W', 'Wikipedia'], ['▶', 'YouTube'], ['G', 'Wetter heute'], ['A', 'Apple'], ['G', 'Übersetzer'], ['G', 'Karten']];
  const dl = (n) => { const d = new Date(Date.now() - n * 864e5); return d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }); };
  const HIST = [['Wikipedia – Die freie Enzyklopädie', 'de.wikipedia.org', 'W'], ['Apple (Deutschland)', 'apple.com/de', 'A'], ['__', dl(1)], ['YouTube', 'youtube.com', '▶'], ['Google', 'google.com', 'G'],
    ['__', dl(2)], ['GitHub: Let’s build from here', 'github.com', '◔'], ['Tagesschau.de', 'tagesschau.de', '▣'], ['Wetter Deutschland', 'wetter.com', '☁']];
  const ic = (d, w = 24) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

  A.registerApp({ id: 'safari', name: 'Safari', icon: 'safari', mount(root) {
    root.innerHTML = `<div class="sf">
      <div class="sf-side"><div class="hd"><span class="btn-glass sq"><svg width="14" height="22" viewBox="0 0 14 22" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M11 2L3 11l8 9"/></svg></span><span class="tt">Verlauf</span><span class="btn-glass sq">${ic('<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>')}</span><span class="btn-glass sq sf-tg">${ic('<rect x="3" y="4" width="18" height="16" rx="4"/><path d="M9 4v16"/>')}</span></div>
        <div class="sf-sq"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round"><circle cx="10" cy="10" r="6.500"/><path d="M15 15l6 6"/></svg><span style="flex:1">wetter</span><svg width="26" height="26" viewBox="0 0 26 26"><circle cx="13" cy="13" r="11" fill="#fff"/><path d="M9 9l8 8M17 9l-8 8" stroke="#222" stroke-width="2.200" stroke-linecap="round"/></svg></div>
        <div class="sf-hl"><div class="in"></div></div></div>
      <div class="sf-main">
        <div class="sf-tb"><span class="btn-glass sq sf-open">${ic('<rect x="3" y="4" width="18" height="16" rx="4"/><path d="M9 4v16"/>')}</span><span class="btn-glass sq" style="opacity:.45">${ic('<path d="M15 4l-8 8 8 8"/>')}</span>
          <div class="sf-url"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="rgba(235,235,245,.6)" stroke-width="2.200" stroke-linecap="round"><circle cx="10" cy="10" r="6.500"/><path d="M15 15l6 6"/></svg><input placeholder="Website suchen oder öffnen" spellcheck="false" autocapitalize="off"><svg width="18" height="24" viewBox="0 0 18 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><rect x="5.500" y="2" width="7" height="12" rx="3.500" fill="#fff"/><path d="M2 11a7 7 0 0 0 14 0M9 18v4"/></svg></div>
          <div class="sf-right"><span>${ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v8m-3.500-3.500L12 15l3.500-3.500"/>')}</span><span style="opacity:.45">${ic('<path d="M12 3v12M8 7l4-4 4 4M6 11H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1"/>')}</span><span>${ic('<path d="M12 4v16M4 12h16"/>')}</span><span>${ic('<rect x="7" y="3" width="14" height="14" rx="3"/><path d="M4 7v10a4 4 0 0 0 4 4h10"/>')}</span></div></div>
        <div class="sf-tabs"></div>
        <div class="sf-vp"><div class="sf-in">
          <div class="sf-card"><div class="sf-art"><b style="left:50px;top:42px;width:240px;height:130px;opacity:.55;transform:scale(.96)"></b><b style="left:30px;top:62px;width:240px;height:130px;opacity:.8;background:linear-gradient(135deg,#e99a7e,#9a7ac4)"></b><b style="left:10px;top:82px;width:240px;height:120px;background:linear-gradient(180deg,#8fa7ff,#4e8be0 60%,#2d6aa8)"></b></div>
            <div class="tx"><h3>Startseite</h3><p>Personalisiere deinen Hintergrund und die Abschnitte, die beim Erstellen neuer Tabs angezeigt werden.</p><span class="sf-btn">Startseite anpassen</span></div>
            <div class="sf-x"><svg width="14" height="14" viewBox="0 0 14 14" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M2 2l10 10M12 2L2 12"/></svg></div></div>
          <div class="sf-h">Favoriten</div><div class="sf-fav"></div>
          <div class="sf-h" style="margin-top:36px">Vorschläge</div><div class="sf-sug"></div>
          <div class="sf-h">Datenschutzbericht</div><div style="height:120px;border-radius:24px;background:#2c2c2e;margin-bottom:20px"></div>
        </div></div>
        <div class="sf-page"><iframe sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe></div>
      </div></div>`;
    const $ = (q) => root.querySelector(q), main = $('.sf-main');
    $('.sf-fav').innerHTML = FAV.map(([n, bg, t, col]) => `<div><i style="background:${bg};color:${col || '#fff'}">${t}</i>${n}</div>`).join('');
    $('.sf-sug').innerHTML = SUG.map(([t, u, d, bg, fg, thb]) => `<div class="sf-s" style="background:${bg};color:${fg}"><div class="th" style="background:${thb}">${t.split(' ')[0].slice(0, 9)}</div><div class="in"><b>${t}</b><span>${u}</span><em>${d}</em></div></div>`).join('');
    $('.sf-tabs').innerHTML = TABS.map(([f, t]) => `<div class="sf-tab"><i>${f}</i>${t}</div>`).join('') + '<div class="sf-tab on"><i>✕</i>Startseite</div>';
    $('.sf-hl .in').innerHTML = HIST.map(([t, u, f]) => t === '__' ? `<div class="sf-day">${u}<svg width="16" height="10" viewBox="0 0 16 10" fill="none" stroke="rgba(235,235,245,.5)" stroke-width="2" stroke-linecap="round"><path d="M2 2l6 6 6-6"/></svg></div>` : `<div class="sf-hi"><i>${f}</i><div><b>${t}</b><span>${u}</span></div></div>`).join('');
    new A.Scroller($('.sf-vp'), { axis: 'y', content: $('.sf-in') });
    new A.Scroller($('.sf-hl'), { axis: 'y', content: $('.sf-hl .in'), max: () => Math.max(0, $('.sf-hl .in').offsetHeight - 688) });
    // Seitenleiste ein/aus mit Feder
    let open = false, x = 0, an;
    const apply = (v) => { x = v; main.style.left = v + 'px'; main.style.boxShadow = v > 2 ? '-10px 0 40px rgba(0,0,0,.45)' : 'none'; $('.sf-open').style.display = v > 150 ? 'none' : ''; };
    const toggle = () => { open = !open; if (an) an.stop(); an = A.spring({ from: x, to: open ? 328 : 0, response: 0.46, damping: 0.88, eps: 0.05, onUpdate: apply }); };
    $('.sf-open').addEventListener('click', toggle); $('.sf-tg').addEventListener('click', toggle);
    root.querySelector('.sf-side .hd .btn-glass').addEventListener('click', toggle);
    // URL öffnen (viele Seiten verbieten Einbettung)
    const input = $('.sf-url input'), page = $('.sf-page'), frame = page.firstChild, vp = $('.sf-vp');
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key !== 'Enter') return;
      let v = input.value.trim(); if (!v) return;
      if (!/^https?:\/\//.test(v)) v = v.includes('.') && !v.includes(' ') ? 'https://' + v : 'https://duckduckgo.com/?q=' + encodeURIComponent(v);
      frame.src = v; page.style.display = 'block'; vp.style.display = 'none'; input.blur();
    });
    $('.sf-tab.on').addEventListener('click', () => { page.style.display = 'none'; vp.style.display = ''; input.value = ''; });
  } });
})(window.AOS);
