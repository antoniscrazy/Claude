/* AppleOS · Fotos (iPadOS 26, dunkel) */
(function (A) {
  const CSS = `
  .ph{position:absolute;inset:0;background:#000;font-family:var(--font)}
  .ph-side{position:absolute;left:0;top:0;bottom:0;width:328px;background:#1d2127;overflow:hidden}
  .ph-top{position:absolute;left:17px;right:17px;top:33px;display:flex;justify-content:space-between;z-index:3}
  .ph-list{position:absolute;left:0;right:0;top:0;padding:92px 20px 40px}
  .ph-it{display:flex;align-items:center;gap:13px;height:48px;padding:0 15px;border-radius:16px;font-size:18px;cursor:pointer;color:#fff}
  .ph-it.sel{background:rgba(255,255,255,.1)}
  .ph-it svg{width:26px;height:26px;flex:none;fill:none;stroke:#0a84ff;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
  .ph-sec{display:flex;justify-content:space-between;align-items:center;height:48px;padding:0 15px;font-size:18px;color:rgba(235,235,245,.55);font-weight:500;margin-top:8px}
  .ph-main{position:absolute;left:328px;right:0;top:0;bottom:0;overflow:hidden;background:#000}
  .ph-vp{position:absolute;inset:0;overflow:hidden}
  .ph-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:1px;padding-bottom:130px}
  .ph-grid i{display:block;aspect-ratio:1;position:relative;overflow:hidden}
  .ph-fade{position:absolute;left:0;right:0;top:0;height:150px;background:linear-gradient(rgba(0,0,0,.82),rgba(0,0,0,.45) 55%,transparent);z-index:2;pointer-events:none}
  .ph-title{position:absolute;left:34px;top:33px;z-index:3;pointer-events:none}
  .ph-title h1{margin:0;font-size:34px;font-weight:800;letter-spacing:-.6px;line-height:1.1}
  .ph-title p{margin:3px 0 0;font-size:15px;font-weight:600}
  .ph-tools{position:absolute;right:17px;top:33px;display:flex;gap:11px;z-index:3}
  .ph-seg{position:absolute;left:50%;bottom:34px;transform:translateX(-50%);height:44px;display:flex;border-radius:22px;padding:3px;z-index:3;background:rgba(40,60,100,.38);box-shadow:var(--rim),0 6px 24px rgba(0,0,0,.35);-webkit-backdrop-filter:blur(26px) saturate(1.9);backdrop-filter:blur(26px) saturate(1.9)}
  .ph-seg span{position:relative;z-index:1;width:116px;text-align:center;line-height:38px;font-size:18px;font-weight:500;color:var(--blue);cursor:pointer}
  .ph-seg span.on{color:#fff}
  .ph-seg b{position:absolute;top:3px;left:3px;width:116px;height:38px;border-radius:19px;background:rgba(255,255,255,.2);box-shadow:inset 0 .5px 0 rgba(255,255,255,.4)}
  .ph-empty{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:8px;text-align:center;color:rgba(235,235,245,.5)}
  .ph-empty b{font-size:22px;color:#fff}`;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  const ic = (d) => `<svg viewBox="0 0 26 26">${d}</svg>`;
  const SIDE = [
    ['Mediathek', ic('<rect x="3" y="5" width="16" height="13" rx="2.5"/><path d="M7 3h14a2 2 0 0 1 2 2v11M3 15l5-4 4 3 3-2 4 3"/><circle cx="8" cy="9.5" r="1.2"/>')],
    ['Sammlungen', ic('<rect x="3" y="8" width="20" height="14" rx="3"/><path d="M6 4.5h14M8 1.5h10"/>')],
    ['__', 'Angepinnt'],
    ['Favoriten', ic('<path d="M13 22S3 15.5 3 9a5 5 0 0 1 10-1.5A5 5 0 0 1 23 9c0 6.500-10 13-10 13z"/>')],
    ['Zuletzt gesichert', ic('<path d="M7 20a5 5 0 0 1-.7-9.900 6.500 6.500 0 0 1 12.500 1.500A4 4 0 0 1 18 20"/><path d="M13 10v8m-3-3l3 3 3-3"/>')],
    ['Karte', ic('<path d="M3 6l6-2.500 8 3L23 4v16l-6 2.500-8-3L3 22zM9 3.500v16M17 6.500v16"/>')],
    ['Videos', ic('<rect x="3" y="6" width="14" height="14" rx="3"/><path d="M17 11l6-3v10l-6-3"/>')],
    ['Bildschirmfotos', ic('<path d="M3 8V5a2 2 0 0 1 2-2h3M18 3h3a2 2 0 0 1 2 2v3M23 18v3a2 2 0 0 1-2 2h-3M8 23H5a2 2 0 0 1-2-2v-3"/><rect x="6" y="8" width="14" height="10" rx="2"/><circle cx="13" cy="13" r="2.500"/>')],
    ['Personen & Haustiere', ic('<circle cx="13" cy="13" r="10"/><circle cx="13" cy="10.500" r="3.500"/><path d="M6.500 19.500c1.500-3 4-4 6.500-4s5 1 6.500 4"/>')],
    ['Zuletzt gelöscht', ic('<path d="M4 7h18M10 7V4h6v3M6 7l1 15h12l1-15M10.500 11v7M15.500 11v7"/>'), true],
    ['__', 'Alben', 1], ['__', 'Medienarten', 1], ['__', 'Sonstige', 1],
  ];
  const lockI = '<svg width="16" height="16" viewBox="0 0 16 16" style="margin-left:auto;fill:rgba(235,235,245,.5)"><rect x="2" y="7" width="12" height="8" rx="2"/><path d="M4.500 7V5a3.500 3.500 0 0 1 7 0v2" fill="none" stroke="rgba(235,235,245,.5)" stroke-width="1.600"/></svg>';
  const chev = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="rgba(235,235,245,.5)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5l4 4 4-4"/></svg>';

  function tileBg(n) {
    let s = (n * 9301 + 49297) % 233280; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const h = Math.floor(r() * 360), h2 = (h + 30 + r() * 60) % 360, kind = n % 5;
    if (kind === 0) return `radial-gradient(circle at ${20 + r() * 60}% ${20 + r() * 60}%,hsl(${h} 60% 62%),hsl(${h2} 50% 18%))`;
    if (kind === 1) return `linear-gradient(${r() * 360}deg,hsl(${h} 35% 22%),hsl(${h2} 45% 42%))`;
    if (kind === 2) return `linear-gradient(180deg,hsl(${200 + r() * 30} 65% 70%) 0 52%,hsl(${h} 15% 85%) 52%)`;
    if (kind === 3) return `radial-gradient(circle at 50% 120%,hsl(${h} 70% 55%),transparent 60%),hsl(${h2} 30% 12%)`;
    return `linear-gradient(135deg,hsl(${h} 70% 55%),hsl(${h2} 70% 35%))`;
  }

  A.registerApp({ id: 'photos', name: 'Fotos', icon: 'photos', mount(root) {
    root.innerHTML = `<div class="ph">
      <div class="ph-side"><div class="ph-list"></div>
        <div class="ph-top"><span class="btn-glass">Bearbeiten</span><span class="btn-glass sq"><svg width="26" height="22" viewBox="0 0 26 22" fill="none" stroke="#0a84ff" stroke-width="2"><rect x="2" y="2" width="22" height="18" rx="4"/></svg></span></div></div>
      <div class="ph-main"><div class="ph-vp"><div class="ph-grid"></div></div><div class="ph-fade"></div>
        <div class="ph-title"><h1>Mediathek</h1><p>98 Fotos</p></div>
        <div class="ph-tools"><span class="btn-glass sq"><svg width="24" height="20" viewBox="0 0 24 20" stroke="#0a84ff" stroke-width="2" stroke-linecap="round"><path d="M3 4h18M6 10h12M10 16h4"/></svg></span><span class="btn-glass">Auswählen</span><span class="btn-glass sq"><svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="#0a84ff" stroke-width="2.200" stroke-linecap="round"><circle cx="9.500" cy="9.500" r="6.500"/><path d="M14.500 14.500L20 20"/></svg></span></div>
        <div class="ph-seg"><b></b><span>Jahre</span><span>Monate</span><span class="on">Alle Fotos</span></div></div></div>`;
    const list = root.querySelector('.ph-list'), grid = root.querySelector('.ph-grid'), vp = root.querySelector('.ph-vp');
    let g = ''; for (let i = 0; i < 98; i++) g += `<i style="background:${tileBg(i)}"></i>`; grid.innerHTML = g;
    SIDE.forEach(([t, icon, locked]) => {
      if (t === '__') { const d = document.createElement('div'); d.className = 'ph-sec'; d.innerHTML = `${icon}${locked ? chev : chev}`; list.appendChild(d); return; }
      const d = document.createElement('div'); d.className = 'ph-it' + (t === 'Mediathek' ? ' sel' : ''); d.innerHTML = `${icon}<span>${t}</span>${locked ? lockI : ''}`;
      d.addEventListener('click', () => {
        list.querySelectorAll('.ph-it').forEach((x) => x.classList.remove('sel')); d.classList.add('sel');
        const lib = t === 'Mediathek';
        vp.style.display = lib ? '' : 'none'; root.querySelector('.ph-seg').style.display = lib ? '' : 'none';
        root.querySelector('.ph-title h1').textContent = t; root.querySelector('.ph-title p').textContent = lib ? '98 Fotos' : '';
        let e = root.querySelector('.ph-empty'); if (e) e.remove();
        if (!lib) { e = document.createElement('div'); e.className = 'ph-empty'; e.innerHTML = `<b>Keine Inhalte</b><span>Hier erscheinen Fotos und Videos.</span>`; root.querySelector('.ph-main').appendChild(e); }
      });
      list.appendChild(d);
    });
    new A.Scroller(root.querySelector('.ph-side'), { axis: 'y', content: list, max: () => Math.max(0, list.offsetHeight - 834) });
    new A.Scroller(vp, { axis: 'y', content: grid });
    const seg = root.querySelector('.ph-seg'), pill = seg.querySelector('b'), items = [...seg.querySelectorAll('span')];
    let px = 232, anim;
    const to = (i) => { if (anim) anim.stop(); items.forEach((s, j) => s.classList.toggle('on', j === i));
      anim = A.spring({ from: px, to: i * 116, response: 0.4, damping: 0.72, eps: 0.1, onUpdate: (x) => { px = x; pill.style.transform = `translateX(${x}px)`; } }); };
    pill.style.transform = 'translateX(232px)';
    items.forEach((s, i) => s.addEventListener('click', () => to(i)));
  } });
})(window.AOS);
