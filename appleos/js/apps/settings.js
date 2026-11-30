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
  .tile svg{width:19px;height:19px;fill:#fff}
  .st-det{position:absolute;left:317px;right:0;top:0;bottom:0;overflow:hidden;background:#000}
  .st-pg{position:absolute;inset:0;background:#000;overflow:hidden}
  .st-in{padding:116px 34px 80px;width:100%}
  .st-nav{position:absolute;left:0;right:0;top:0;height:92px;z-index:5;pointer-events:none;background:linear-gradient(#000 40%,transparent)}
  .st-nav .t{position:absolute;left:0;right:0;top:44px;text-align:center;font-size:18px;font-weight:600;opacity:0}
  .st-back{position:absolute;left:24px;top:40px;z-index:6;color:#0a84ff;font-size:18px;display:flex;align-items:center;gap:4px;cursor:pointer}
  .st-hd{background:#1c1c1e;border-radius:34px;padding:26px 30px 28px;margin-bottom:34px}
  .st-hd .big{width:100px;height:100px;border-radius:22px;margin-bottom:22px;display:grid;place-items:center}
  .st-hd .big svg{width:62px;height:62px;fill:#fff}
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

  const G = {
    gear: '<circle cx="12" cy="12" r="8" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2.6 2.6"/><circle cx="12" cy="12" r="5.5"/>',
    plane: '<path d="M21 14v-2l-8-5V3.500a1.500 1.500 0 0 0-3 0V7l-8 5v2l8-2.500V17l-2 1.500V20l3.500-1 3.500 1v-1.500L13 17v-5.500z"/>',
    wifi: '<path d="M12 6c3.400 0 6.400 1.300 8.600 3.500l1.400-1.500A14 14 0 0 0 12 4 14 14 0 0 0 2 8l1.400 1.500A12 12 0 0 1 12 6zm0 5c2.100 0 4 .8 5.400 2.100l1.400-1.500A9.500 9.500 0 0 0 12 9a9.500 9.500 0 0 0-6.800 2.600l1.400 1.500A7.500 7.500 0 0 1 12 11zm0 5a3.800 3.800 0 0 1 2.400 1l-2.400 2.500L9.600 17A3.800 3.800 0 0 1 12 16z"/>',
    bt: '<path d="M7 7l10 10-5 4V3l5 4L7 17" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>',
    batt: '<rect x="2" y="7" width="18" height="10" rx="3"/><rect x="21" y="10" width="2" height="4" rx="1"/>',
    access: '<circle cx="12" cy="12" r="9.500" fill="none" stroke="#fff" stroke-width="2"/><circle cx="12" cy="7.500" r="1.600"/><path d="M6.500 10h11M12 10v4l-2.500 4.500M12 14l2.500 4.500" fill="none" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900l2 2M17 17l2 2M4.900 19l2-2M17 7l2-2" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
    pencil: '<path d="M4 20l1-5L16 4l4 4L9 19z"/>',
    cam: '<path d="M8 6l1.500-2h5L16 6h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/><circle cx="12" cy="13" r="3.500" fill="#555"/>',
    ctrl: '<rect x="3" y="5" width="18" height="5" rx="2.500"/><rect x="3" y="14" width="18" height="5" rx="2.500"/><circle cx="16" cy="7.500" r="1.800" fill="#555"/><circle cx="8" cy="16.500" r="1.800" fill="#555"/>',
    grid: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M7.500 10V7.500a4.500 4.500 0 0 1 9 0V10" fill="none" stroke="#fff" stroke-width="2"/>',
    hand: '<path d="M12 22c-4 0-7-3-7-7V9l2-1v-3a1.500 1.500 0 0 1 3 0V4a1.500 1.500 0 0 1 3 0v1a1.500 1.500 0 0 1 3 0v6l1.500-2.500 1.500 1c-1 2-1.500 4-1.500 6 0 4-2.500 6.500-5.500 6.500z"/>',
    info: '<rect x="6" y="2" width="12" height="20" rx="2.500" fill="none" stroke="#fff" stroke-width="2"/>',
    dl: '<path d="M12 3v12m-4-4l4 4 4-4M4 20h16" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>',
    disk: '<rect x="3" y="8" width="18" height="10" rx="3"/><path d="M6 5h12l3 3H3z"/>',
    dot: '<circle cx="12" cy="12" r="6"/>',
  };
  const tile = (c, g) => `<div class="tile" style="background:${c}"><svg viewBox="0 0 24 24">${G[g] || G.dot}</svg></div>`;
  const chev = '<span class="chev"><svg width="10" height="17" viewBox="0 0 10 17" fill="none" stroke="rgba(235,235,245,.35)" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M2 2l6.500 6.500L2 15"/></svg></span>';
  const gray = 'linear-gradient(#a0a0a6,#7a7a80)';

  const SIDE = [
    [{ id: 'airplane', t: 'Flugmodus', c: '#ff9f0a', g: 'plane', toggle: 1 }, { id: 'wifi', t: 'WLAN', c: '#0a84ff', g: 'wifi', val: 'Heim-WLAN' }, { id: 'bt', t: 'Bluetooth', c: '#0a84ff', g: 'bt', val: 'Ein' }, { id: 'battery', t: 'Batterie', c: '#30d158', g: 'batt' }],
    [{ id: 'general', t: 'Allgemein', c: gray, g: 'gear' }, { id: 'access', t: 'Bedienungshilfen', c: '#0a84ff', g: 'access' }, { id: 'display', t: 'Anzeige & Helligkeit', c: '#0a84ff', g: 'sun' }, { id: 'pencil', t: 'Apple Pencil', c: gray, g: 'pencil' },
      { id: 'camera', t: 'Kamera', c: gray, g: 'cam' }, { id: 'control', t: 'Kontrollzentrum', c: gray, g: 'ctrl' }, { id: 'home', t: 'Home-Bildschirm & App-Mediathek', c: '#0a84ff', g: 'grid' }, { id: 'touchid', t: 'Touch ID & Code', c: '#ff453a', g: 'lock' }, { id: 'privacy', t: 'Datenschutz & Sicherheit', c: '#0a84ff', g: 'hand' }],
  ];
  const PAGES = {
    general: { head: { c: gray, g: 'gear', t: 'Allgemein', d: 'Verwalte Konfiguration und Einstellungen allgemein für das iPad, wie Softwareupdates, Gerätesprache, AirDrop und mehr.' },
      groups: [[{ t: 'Info', c: gray, g: 'info', to: 'info' }, { t: 'Softwareupdate', c: gray, g: 'gear', to: 'update' }, { t: 'iPad-Speicher', c: gray, g: 'disk', to: 'storage' }],
        [{ t: 'AppleCare & Garantie', c: '#ff3b30', g: 'dot' }], [{ t: 'AirDrop', c: '#0a84ff', g: 'wifi' }, { t: 'AirPlay & Integration', c: '#0a84ff', g: 'grid' }, { t: 'Bildschirmfoto', c: gray, g: 'cam' }],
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

  A.registerApp({ id: 'settings', name: 'Einstellungen', icon: 'settings', mount(root) {
    root.innerHTML = `<div class="st"><div class="st-side"><div class="st-sl">
      <div class="st-search"><svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round"><circle cx="9.500" cy="9.500" r="6.500"/><path d="M14.500 14.500L20 20"/></svg><span style="flex:1">Suchen</span><svg width="16" height="22" viewBox="0 0 16 22" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><rect x="4.500" y="1.500" width="7" height="12" rx="3.500" fill="#fff"/><path d="M1.500 10a6.500 6.500 0 0 0 13 0M8 16.500V20"/></svg></div>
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
      if (!isRoot) pg.insertAdjacentHTML('beforeend', `<div class="st-nav"><div class="t">${spec.title}</div></div><div class="st-back"><svg width="12" height="20" viewBox="0 0 12 20" fill="none" stroke="#0a84ff" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2L2 10l8 8"/></svg>Zurück</div>`);
      pg.scroller = new A.Scroller(pg, { axis: 'y', content: inn });
      return pg;
    }
    function push(spec) {
      if (!spec) return; const old = stack[stack.length - 1], pg = renderPage(spec, null, false); stack.push(pg); det.appendChild(pg);
      pg.querySelector('.st-back').addEventListener('click', pop);
      pg.style.boxShadow = '-12px 0 30px rgba(0,0,0,.5)';
      A.spring({ from: 0, to: 1, response: 0.5, damping: 0.95, eps: 0.0005, onUpdate: (t) => { pg.style.transform = `translateX(${(1 - t) * 893}px)`; old.style.transform = `translateX(${-t * 280}px)`; } });
    }
    function pop() {
      if (stack.length < 2) return; const pg = stack.pop(), old = stack[stack.length - 1];
      A.spring({ from: 1, to: 0, response: 0.45, damping: 1, eps: 0.0005, onUpdate: (t) => { pg.style.transform = `translateX(${(1 - t) * 893}px)`; old.style.transform = `translateX(${-t * 280}px)`; }, onEnd: () => pg.remove() });
    }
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
