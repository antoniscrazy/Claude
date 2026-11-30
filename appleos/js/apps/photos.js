/* AppleOS · Fotos (iPadOS 26, dunkel) */
(function (A) {
  const CSS = `
  .ph{position:absolute;inset:0;background:#000;font-family:var(--font)}
  .ph-side{position:absolute;left:0;top:0;bottom:0;width:328px;background:#1d2127;overflow:hidden}
  .ph-top{position:absolute;left:17px;right:17px;top:33px;display:flex;justify-content:space-between;z-index:3}
  .ph-list{position:absolute;left:0;right:0;top:0;padding:92px 20px 40px}
  .ph-it{display:flex;align-items:center;gap:13px;height:48px;padding:0 15px;border-radius:16px;font-size:18px;cursor:pointer;color:#fff}
  .ph-it.sel{background:rgba(255,255,255,.1)}
  .ph-it svg{width:26px;height:26px;flex:none;color:#0a84ff}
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
  const st = document.createElement('style'); st.textContent = CSS + `.ph-view{position:absolute;inset:0;background:#000;z-index:30;touch-action:none}.pvt{position:absolute;left:0;top:0;height:100%;will-change:transform}.pvi{position:absolute;transform-origin:0 0;border-radius:6px;overflow:hidden;will-change:transform}.pvg{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.28) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.28) 1px,transparent 1px);background-size:50px 50px}.pvi span{position:absolute;left:0;right:0;top:44%;text-align:center;font:700 54px var(--font);color:#fff;text-shadow:0 2px 12px rgba(0,0,0,.4)}.pvx{position:absolute;left:20px;top:44px;z-index:3;height:40px;padding:0 18px;border-radius:20px;border:0;background:rgba(255,255,255,.16);color:#fff;font:600 16px var(--font);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px)}`; document.head.appendChild(st);

  const ic = (d) => `<svg viewBox="0 0 26 26">${d}</svg>`;
  const SIDE = [
    ['Mediathek', A.sym('photo.on.rectangle', 26)],
    ['Sammlungen', A.sym('rectangle.stack', 26)],
    ['__', 'Angepinnt'],
    ['Favoriten', A.sym('heart', 26)],
    ['Zuletzt gesichert', A.sym('tray.arrow.down.clock', 26)],
    ['Karte', A.sym('map', 26)],
    ['Videos', A.sym('video', 26)],
    ['Bildschirmfotos', A.sym('camera.viewfinder', 26)],
    ['Personen & Haustiere', A.sym('person.crop.circle', 26)],
    ['Zuletzt gelöscht', A.sym('trash', 26), true],
    ['__', 'Alben', 1], ['__', 'Medienarten', 1], ['__', 'Sonstige', 1],
  ];
  const lockI = A.sym('lock.fill', 16, 'margin-left:auto;color:rgba(235,235,245,.5)');
  const chev = A.sym('chevron.down', 15, 'color:rgba(235,235,245,.5)');

  function tileBg(n) {
    let s = (n * 9301 + 49297) % 233280; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const h = Math.floor(r() * 360), h2 = (h + 30 + r() * 60) % 360, kind = n % 5;
    if (kind === 0) return `radial-gradient(circle at ${20 + r() * 60}% ${20 + r() * 60}%,hsl(${h} 60% 62%),hsl(${h2} 50% 18%))`;
    if (kind === 1) return `linear-gradient(${r() * 360}deg,hsl(${h} 35% 22%),hsl(${h2} 45% 42%))`;
    if (kind === 2) return `linear-gradient(180deg,hsl(${200 + r() * 30} 65% 70%) 0 52%,hsl(${h} 15% 85%) 52%)`;
    if (kind === 3) return `radial-gradient(circle at 50% 120%,hsl(${h} 70% 55%),transparent 60%),hsl(${h2} 30% 12%)`;
    return `linear-gradient(135deg,hsl(${h} 70% 55%),hsl(${h2} 70% 35%))`;
  }

  A.registerApp({ id: 'photos', name: 'Fotos', icon: 'photos', mount(root, ctx) {
    if (ctx && ctx.win) ctx.win.subtitle = () => 'Mediathek';
    root.innerHTML = `<div class="ph">
      <div class="ph-side"><div class="ph-list"></div>
        <div class="ph-top"><span class="btn-glass">Bearbeiten</span><span class="btn-glass sq">${A.sym('sidebar.left',24,'color:#0a84ff')}</span></div></div>
      <div class="ph-main"><div class="ph-vp"><div class="ph-grid"></div></div><div class="ph-fade"></div>
        <div class="ph-title"><h1>Mediathek</h1><p>98 Fotos</p></div>
        <div class="ph-tools"><span class="btn-glass sq">${A.sym('line.3.horizontal.decrease',24,'color:#0a84ff')}</span><span class="btn-glass">Auswählen</span><span class="btn-glass sq">${A.sym('magnifyingglass',24,'color:#0a84ff')}</span></div>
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
    const vpS = new A.Scroller(vp, { axis: 'y', content: grid });
    /* ---------- Betrachter: Pinch-Zoom um die Fingermitte, Pan mit Anschlag, Blättern mit Einrasten ---------- */
    const VW = 1210, VH = 834, IW = 1000, IH = 667, IL = (VW - IW) / 2, IT = (VH - IH) / 2, N = 98;
    const rng = (size, start, view, sc) => { if (size * sc <= view) { const c = -size * (sc - 1) / 2; return [c, c]; } return [view - start - size * sc, -start]; };
    function openViewer(i0) {
      const view = document.createElement('div'); view.className = 'ph-view'; view.dataset.claim = 'all'; root.querySelector('.ph').appendChild(view);
      view.innerHTML = '<div class="pvt"></div><button class="pvx">‹ Mediathek</button>'; const trk = view.firstChild, imgs = []; trk.style.width = N * VW + 'px';
      for (let i = 0; i < N; i++) { const f = document.createElement('div'); f.style.cssText = `position:absolute;left:${i * VW}px;top:0;width:${VW}px;height:${VH}px;overflow:hidden`; const im = document.createElement('div'); im.className = 'pvi'; im.style.cssText = `left:${IL}px;top:${IT}px;width:${IW}px;height:${IH}px;background:${tileBg(i)}`; im.innerHTML = `<div class="pvg"></div><span>Foto ${i + 1}</span>`; f.appendChild(im); trk.appendChild(f); imgs.push(im); }
      let cur = i0; const ap = () => { imgs[cur].style.transform = `translate3d(${Zx.x}px,${Zy.x}px,0) scale(${Zs.x})`; };
      const Zs = new A.Spring(1, ap, 0.0005), Zx = new A.Spring(0, ap, 0.05), Zy = new A.Spring(0, ap, 0.05);
      const pager = new A.Scroller(view, { axis: 'x', manual: true, rubber: A.CFG.rubber.page, max: () => (N - 1) * VW, pos: i0 * VW, render: (p) => { trk.style.transform = `translate3d(${-p}px,0,0)`; },
        snap: (pos, v, start) => { const s0 = Math.round(start / VW); return A.clamp(Math.round((pos + v * A.CFG.project) / VW), Math.max(0, s0 - 1), Math.min(N - 1, s0 + 1)) * VW; },
        onEnd: () => { const n = A.clamp(Math.round(pager.pos / VW), 0, N - 1); if (n !== cur) { imgs[cur].style.transform = ''; cur = n; Zs.set(1); Zx.set(0); Zy.set(0); } } });
      pager.set(i0 * VW);
      const pts = new Map(); let mode = null, g = null, lastTap = 0;
      const loc = (e) => { const r = view.getBoundingClientRect(); return { x: (e.clientX - r.left) / A.scale, y: (e.clientY - r.top) / A.scale }; };
      const mid = () => { const a = [...pts.values()]; return { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2, d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) }; };
      const grabAll = () => { pager.halt(); Zs.grab(); Zx.grab(); Zy.grab(); };
      view.addEventListener('pointerdown', (e) => {
        if (e.target.closest('.pvx')) return; view.setPointerCapture(e.pointerId); pts.set(e.pointerId, loc(e)); grabAll();
        if (pts.size === 2) { const m = mid(); g = { d0: m.d, s0: Zs.x, ax: (m.x - IL - Zx.x) / Zs.x, ay: (m.y - IT - Zy.x) / Zs.x }; mode = 'pinch'; }
        else if (pts.size === 1) { const p = pts.get(e.pointerId); g = { x0: p.x, y0: p.y, on: false, ox: Zx.x, oy: Zy.x, tr: new A.Tracker() }; mode = 'one'; }
      });
      view.addEventListener('pointermove', (e) => {
        if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, loc(e));
        if (mode === 'pinch' && pts.size >= 2) {
          const m = mid(); let sc = g.s0 * (m.d / g.d0); sc = sc < 1 ? 1 - A.rub(1 - sc, A.CFG.rubber.zoom) : sc > 5 ? 5 + A.rub(sc - 5, 1) : sc;      // weicher Anschlag des Zooms
          Zs.drive(sc); Zx.drive(m.x - IL - g.ax * sc); Zy.drive(m.y - IT - g.ay * sc);                                                  // Bildpunkt unter der Fingermitte bleibt stabil
        } else if (mode === 'one' && g) {
          const p = pts.get(e.pointerId), dx = p.x - g.x0, dy = p.y - g.y0; g.tr.add(e.timeStamp / 1000, dx, dy);
          if (!g.on) { if (Math.hypot(dx, dy) < A.CFG.slop) return; g.on = true; if (Zs.x <= 1.02) { g.pager = true; pager.beginDrag(); g.px = dx; } }
          if (g.pager) pager.dragTo(dx - g.px, e.timeStamp / 1000);
          else { const sc = Zs.x, [xl, xh] = rng(IW, IL, VW, sc), [yl, yh] = rng(IH, IT, VH, sc); Zx.drive(A.bound(g.ox + dx, xl, xh, 60)); Zy.drive(A.bound(g.oy + dy, yl, yh, 60)); }
        }
      });
      const settle = (v) => {
        const sc = A.clamp(Zs.x, 1, 5), [xl, xh] = rng(IW, IL, VW, sc), [yl, yh] = rng(IH, IT, VH, sc), pr = A.CFG.project * 0.8;
        Zs.to(sc, { om: 16, ze: 1 }); Zx.to(A.clamp(Zx.x + (v ? v.x * pr : 0), xl, xh), { om: 15, ze: 1, v: v ? v.x : 0 }); Zy.to(A.clamp(Zy.x + (v ? v.y * pr : 0), yl, yh), { om: 15, ze: 1, v: v ? v.y : 0 });
      };
      const up = (e) => {
        if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId);
        if (mode === 'pinch') { if (pts.size === 1) { const p = [...pts.values()][0]; g = { x0: p.x, y0: p.y, on: true, ox: Zx.x, oy: Zy.x, tr: new A.Tracker() }; mode = 'one'; return; } settle(); mode = null; return; }       // verbleibender Finger: Anker neu aus sichtbarer Position
        if (mode === 'one' && g) {
          if (g.pager) pager.endDrag(e.timeStamp / 1000);
          else if (g.on) settle(g.tr.vel(e.timeStamp / 1000));
          else { const t = e.timeStamp; if (t - lastTap < 320) { const l = loc(e), big = Zs.x < 1.5, sc = big ? 2.6 : 1, ax = (l.x - IL - Zx.x) / Zs.x, ay = (l.y - IT - Zy.x) / Zs.x; Zs.to(sc, { om: 15, ze: 0.9 }); const [xl, xh] = rng(IW, IL, VW, sc), [yl, yh] = rng(IH, IT, VH, sc); Zx.to(A.clamp(l.x - IL - ax * sc, xl, xh), { om: 15, ze: 0.9 }); Zy.to(A.clamp(l.y - IT - ay * sc, yl, yh), { om: 15, ze: 0.9 }); lastTap = 0; } else lastTap = t; }
          mode = null;
        }
      };
      view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
      view.querySelector('.pvx').addEventListener('click', () => view.remove());
    }
    grid.querySelectorAll('i').forEach((t, i) => t.addEventListener('click', () => { if (!vpS.suppress) openViewer(i); }));

    const seg = root.querySelector('.ph-seg'), pill = seg.querySelector('b'), items = [...seg.querySelectorAll('span')];
    let px = 232, anim;
    const to = (i) => { if (anim) anim.stop(); items.forEach((s, j) => s.classList.toggle('on', j === i));
      anim = A.spring({ from: px, to: i * 116, response: 0.4, damping: 0.72, eps: 0.1, onUpdate: (x) => { px = x; pill.style.transform = `translateX(${x}px)`; } }); };
    pill.style.transform = 'translateX(232px)';
    items.forEach((s, i) => s.addEventListener('click', () => to(i)));
  } });
})(window.AOS);
