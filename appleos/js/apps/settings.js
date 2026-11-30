/* AppleOS · Einstellungen (iPadOS 26, dunkel) */
(function (A) {
  const CSS = `
  .st{position:absolute;inset:0;background:#000;font-family:var(--font)}
  .st-side{position:absolute;left:0;top:0;bottom:0;width:317px;background:#14181f;overflow:hidden}
  .st-sl{padding:88px 17px 60px}
  .st-search{height:44px;border-radius:22px;background:rgba(120,120,128,.28);display:flex;align-items:center;gap:9px;padding:0 14px;font-size:18px;color:rgba(235,235,245,.5);margin-bottom:12px}
  .st-sup{font-size:13.5px;line-height:1.35;color:rgba(235,235,245,.62);padding:2px 8px 4px}.st-sup a{color:#0a84ff}
  .st-acc{display:flex;gap:12px;padding:14px 8px 16px;opacity:.55}
  .st-acc .av{width:52px;height:52px;border-radius:50%;border:2.5px dotted #0a84ff;display:grid;place-items:center;flex:none}
  .st-acc b{display:block;font-size:20px}.st-acc span{font-size:14.5px;line-height:1.3}
  .st-grp{margin-bottom:12px}
  .st-row{display:flex;align-items:center;gap:13px;height:53px;padding:0 10px;border-radius:26px;font-size:18px;cursor:pointer;position:relative}
  .st-row.sel{background:#0a9bff}
  .st-row .val{margin-left:auto;color:rgba(235,235,245,.55);font-size:17px}
  .st-row.sel .val{color:rgba(255,255,255,.85)}
  .tile{width:29px;height:29px;border-radius:7px;display:grid;place-items:center;flex:none}
  .tile svg{width:19px;height:19px;color:#fff}
  .st-det{position:absolute;left:317px;right:0;top:0;bottom:0;overflow:hidden;background:#000}
  .st-pg{position:absolute;inset:0;background:#000;overflow:hidden}
  .st-in{padding:116px 34px 80px;width:100%}
  .st-nav{position:absolute;left:0;right:0;top:0;height:92px;z-index:5;pointer-events:none;background:linear-gradient(#000 40%,transparent)}
  .st-nav .t{position:absolute;left:0;right:0;top:44px;text-align:center;font-size:18px;font-weight:600;opacity:0}
  .st-back{position:absolute;left:24px;top:40px;z-index:6;color:#0a84ff;font-size:18px;display:flex;align-items:center;gap:4px;cursor:pointer}
  .st-hd{background:#1c1c1e;border-radius:34px;padding:26px 30px 28px;margin-bottom:34px}
  .st-hd .big{width:100px;height:100px;border-radius:22px;margin-bottom:22px;display:grid;place-items:center}
  .st-hd .big svg{width:62px;height:62px;color:#fff}
  .st-hd h2{margin:0 0 6px;font-size:24px;font-weight:700}
  .st-hd p{margin:0;font-size:19px;line-height:1.35;color:rgba(235,235,245,.6)}
  .st-card{background:#1c1c1e;border-radius:28px;margin-bottom:34px;overflow:hidden}
  .st-card .st-row{border-radius:0;height:56px;padding:0 20px 0 18px;font-size:19px}
  .st-card .st-row+.st-row:before{content:"";position:absolute;left:68px;right:0;top:0;height:.6px;background:rgba(84,84,88,.7)}
  .st-card .st-row.nt+.st-row:before{left:20px}
  .st-card .st-row:active{background:rgba(255,255,255,.1)}
  .st-card .chev{margin-left:auto;display:flex}
  .st-card .val+.chev{margin-left:10px}
  .st-card .tile{width:34px;height:34px;border-radius:8px}.st-card .tile svg{width:22px;height:22px}
  .st-foot{font-size:14px;color:rgba(235,235,245,.5);padding:0 20px;margin:-22px 0 30px;line-height:1.35}`;
  const sty = document.createElement('style'); sty.textContent = CSS; document.head.appendChild(sty);

  const GMAP = { gear: 'gearshape', plane: 'airplane', wifi: 'wifi', bt: 'bluetooth', batt: 'battery.100', access: 'accessibility', sun: 'sun.max.fill', pencil: 'pencil.tip', cam: 'camera.fill', ctrl: 'switch.2', grid: 'square.grid.2x2.fill', lock: 'lock.fill', hand: 'hand.raised.fill', info: 'iphone', dl: 'arrow.down.circle', disk: 'ipad', dot: 'circle.fill', airdrop: 'airplayaudio' };
  const G = new Proxy({}, { get: (_, k) => A.symInner(GMAP[k] || 'iphone') });
  const tile = (c, g) => `<div class="tile" style="background:${c}"><svg viewBox="0 0 24 24">${G[g] || G.dot}</svg></div>`;
  const chev = '<span class="chev">' + A.sym('chevron.right', 15, 'color:rgba(235,235,245,.35)') + '</span>';
  const gray = 'linear-gradient(#a0a0a6,#7a7a80)';

  const SIDE = [
    [{ id: 'airplane', t: 'Flugmodus', c: '#ff9f0a', g: 'plane', toggle: 1 }, { id: 'wifi', t: 'WLAN', c: '#0a84ff', g: 'wifi', val: 'Heim-WLAN' }, { id: 'bt', t: 'Bluetooth', c: '#0a84ff', g: 'bt', val: 'Ein' }, { id: 'battery', t: 'Batterie', c: '#30d158', g: 'batt' }],
    [{ id: 'general', t: 'Allgemein', c: gray, g: 'gear' }, { id: 'access', t: 'Bedienungshilfen', c: '#0a84ff', g: 'access' }, { id: 'display', t: 'Anzeige & Helligkeit', c: '#0a84ff', g: 'sun' }, { id: 'pencil', t: 'Apple Pencil', c: gray, g: 'pencil' },
      { id: 'camera', t: 'Kamera', c: gray, g: 'cam' }, { id: 'control', t: 'Kontrollzentrum', c: gray, g: 'ctrl' }, { id: 'home', t: 'Home-Bildschirm & App-Mediathek', c: '#0a84ff', g: 'grid' }, { id: 'touchid', t: 'Touch ID & Code', c: '#ff453a', g: 'lock' }, { id: 'privacy', t: 'Datenschutz & Sicherheit', c: '#0a84ff', g: 'hand' }],
  ];
  const PAGES = {
    general: { head: { c: gray, g: 'gear', t: 'Allgemein', d: 'Verwalte Konfiguration und Einstellungen allgemein für das iPad, wie Softwareupdates, Gerätesprache, AirDrop und mehr.' },
      groups: [[{ t: 'Info', c: gray, g: 'info', to: 'info' }, { t: 'Softwareupdate', c: gray, g: 'gear', to: 'update' }, { t: 'iPad-Speicher', c: gray, g: 'disk', to: 'storage' }],
        [{ t: 'AppleCare & Garantie', c: '#ff3b30', g: 'dot' }], [{ t: 'AirDrop', c: '#0a84ff', g: 'airdrop' }, { t: 'AirPlay & Integration', c: '#0a84ff', g: 'grid' }, { t: 'Bildschirmfoto', c: gray, g: 'cam' }],
        [{ t: 'Hintergrundaktualisierung', c: gray, g: 'gear' }, { t: 'Datum & Uhrzeit', c: gray, g: 'dot' }, { t: 'Tastatur', c: gray, g: 'dot' }, { t: 'Sprache & Region', c: '#0a84ff', g: 'dot' }]] },
    info: { title: 'Info', groups: [[{ t: 'Name', val: 'iPad' }, { t: 'iPadOS-Version', val: '26.1' }, { t: 'Modellname', val: 'iPad Pro 11 Zoll (M4)' }, { t: 'Modellnummer', val: 'MVV93FD/A' }, { t: 'Seriennummer', val: 'F9XQ2LK7H4' }], [{ t: 'Kapazität', val: '256 GB' }, { t: 'Verfügbar', val: '131,4 GB' }]] },
    update: { title: 'Softwareupdate', groups: [[{ t: 'Automatische Updates', val: 'Ein' }], [{ t: 'iPadOS 26.1', val: 'Aktuell' }]], foot: 'iPadOS ist auf dem neuesten Stand.' },
    storage: { title: 'iPad-Speicher', groups: [[{ t: 'Apps', val: '48,2 GB' }, { t: 'Fotos', val: '12,8 GB' }, { t: 'System', val: '14,9 GB' }]] },
  };
  const pageFor = (id) => PAGES[id] || { head: { c: gray, g: 'gear', t: findName(id), d: '' }, groups: [[{ t: 'Keine weiteren Einstellungen' }]] };
  function findName(id) { for (const g of SIDE) for (const r of g) if (r.id === id) return r.t; return id; }

  function toggle(on, cb) {
    const t = document.createElement('div'); t.className = 'toggle' + (on ? ' on' : ''); t.innerHTML = '<div class="k"></div>';
    const k = t.firstChild; let x = on ? 22 : 0, an; const set = (v) => { x = v; k.style.transform = `translateX(${v}px)`; };
    set(x);
    t.addEventListener('click', (e) => { e.stopPropagation(); on = !on; t.classList.toggle('on', on); if (an) an.stop(); an = A.spring({ from: x, to: on ? 22 : 0, response: 0.34, damping: 0.62, eps: 0.05, onUpdate: set }); cb && cb(on); });
    return t;
  }

  A.registerApp({ id: 'settings', name: 'Einstellungen', icon: 'settings', mount(root, ctx) {
    root.innerHTML = `<div class="st"><div class="st-side"><div class="st-sl">
      <div class="st-search">${A.sym('magnifyingglass',22,'color:#fff')}<span style="flex:1">Suchen</span>${A.sym('mic.fill',20,'color:#fff')}</div>
      <div class="st-acc"><div class="av"><svg width="26" height="26" viewBox="0 0 24 24" fill="#0a84ff"><circle cx="12" cy="8" r="4.500"/><path d="M3.500 21c1-5 4.500-7 8.500-7s7.500 2 8.500 7z"/></svg></div><div><b>Apple Account</b><span>Melde dich an, um auf deine iCloud-Daten, den App Store, Apple-Dienste und mehr zuzugreifen.</span></div></div></div></div>
      <div class="st-det"></div></div>`;
    const sl = root.querySelector('.st-sl'), det = root.querySelector('.st-det'), sideEl = root.querySelector('.st-side');
    let cur = null, stack = [];
    function renderPage(spec, root0, isRoot) {
      const pg = document.createElement('div'); pg.className = 'st-pg';
      const inn = document.createElement('div'); inn.className = 'st-in';
      if (spec.head) inn.innerHTML = `<div class="st-hd"><div class="big" style="background:${spec.head.c}"><svg viewBox="0 0 24 24">${G[spec.head.g] || G.dot}</svg></div><h2>${spec.head.t}</h2>${spec.head.d ? `<p>${spec.head.d}</p>` : ''}</div>`;
      else inn.innerHTML = `<h2 style="margin:0 0 26px;font-size:34px;font-weight:800">${spec.title}</h2>`;
      spec.groups.forEach((g) => {
        const c = document.createElement('div'); c.className = 'st-card';
        g.forEach((r) => {
          const row = document.createElement('div'); row.className = 'st-row' + (r.c ? '' : ' nt');
          row.innerHTML = `${r.c ? tile(r.c, r.g) : ''}<span>${r.t}</span>${r.val ? `<span class="val">${r.val}</span>` : ''}${r.to ? chev : ''}`;
          if (r.to) row.addEventListener('click', () => push(PAGES[r.to]));
          c.appendChild(row);
        });
        inn.appendChild(c);
      });
      if (spec.foot) inn.insertAdjacentHTML('beforeend', `<div class="st-foot">${spec.foot}</div>`);
      pg.appendChild(inn);
      if (!isRoot) pg.insertAdjacentHTML('beforeend', `<div class="st-nav"><div class="t">${spec.title}</div></div><div class="st-back">${A.sym('chevron.left',22)}Zurück</div>`);
      pg.scroller = new A.Scroller(pg, { axis: 'y', content: inn });
      pg._x = new A.Spring(0, () => { pg.style.transform = pg._x.x ? `translate3d(${pg._x.x}px,0,0)` : ''; }, 0.05);
      return pg;
    }
    const DW = 893;                                                      // Breite der Detailspalte
    function push(spec) {
      if (!spec) return; const old = stack[stack.length - 1], pg = renderPage(spec, null, false); stack.push(pg); det.appendChild(pg);
      pg.querySelector('.st-back').addEventListener('click', () => pop(0));
      pg.style.boxShadow = '-12px 0 30px rgba(0,0,0,.5)'; pg._x.set(DW); pg._x.to(0, { om: 15, ze: 1 }); old._x.to(-DW * 0.3, { om: 15, ze: 1 });
    }
    function pop(v) {
      if (stack.length < 2) return; const pg = stack.pop(), old = stack[stack.length - 1];
      pg._x.to(DW, { om: 15, ze: 1, v: v || 0, cb: () => pg.remove() }); old._x.to(0, { om: 15, ze: 1 });
    }
    /* Rückwärts-Wischen vom linken Rand: interaktiv, mit Abbruch aus der Zwischenposition */
    if (ctx && ctx.win) ctx.win.subtitle = () => findName(cur || 'general');
    if (ctx && ctx.win) ctx.win.api = {
      canBack: () => stack.length > 1,
      backBegin() { stack[stack.length - 1]._x.grab(); stack[stack.length - 2]._x.grab(); },
      backMove(dx) { const t = stack[stack.length - 1], p = stack[stack.length - 2], d = dx < 0 ? -A.rub(-dx, 40) : dx; t._x.drive(d); p._x.drive(-DW * 0.3 + A.clamp(d, 0, DW) * 0.3); },
      backEnd(vx, cancel) {
        const t = stack[stack.length - 1], p = stack[stack.length - 2], proj = t._x.x + vx * A.CFG.project;
        if (!cancel && proj > DW * 0.4) { stack.pop(); t._x.to(DW, { om: 16, ze: 1, v: vx, cb: () => t.remove() }); p._x.to(0, { om: 16, ze: 1 }); }
        else { t._x.to(0, { om: 16, ze: 1, v: vx }); p._x.to(-DW * 0.3, { om: 16, ze: 1 }); }
      },
    };
    function select(id) {
      if (cur === id) return; cur = id; stack = []; det.innerHTML = '';
      const pg = renderPage(pageFor(id), null, true); stack.push(pg); det.appendChild(pg);
      sl.querySelectorAll('.st-row').forEach((r) => r.classList.toggle('sel', r.dataset.id === id));
    }
    SIDE.forEach((grp) => {
      const g = document.createElement('div'); g.className = 'st-grp';
      grp.forEach((r) => {
        const row = document.createElement('div'); row.className = 'st-row'; row.dataset.id = r.id;
        row.innerHTML = `${tile(r.c, r.g)}<span>${r.t}</span>${r.val ? `<span class="val">${r.val}</span>` : ''}`;
        if (r.toggle) { row.appendChild(toggle(false)); row.lastChild.style.marginLeft = 'auto'; }
        row.addEventListener('click', () => select(r.id)); g.appendChild(row);
      });
      sl.appendChild(g);
    });
    new A.Scroller(sideEl, { axis: 'y', content: sl, max: () => Math.max(0, sl.offsetHeight - 834) });
    select('general');
  } });
})(window.AOS);
