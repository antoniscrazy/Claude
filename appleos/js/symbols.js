/* =====================================================================
   AppleOS · symbols.js — selbst gezeichnete UI-Symbole im Stil von SF Symbols
   24×24-Raster · Strichstärke ~1.8 (Regular) · runde Enden · currentColor
   Benutzung:  A.sym('wifi', 17)   → <svg> als String
               A.symInner('wifi')  → nur der Inhalt (für eigene <svg>)
   ===================================================================== */
window.AOS = window.AOS || {};
(function (A) {
  const f2 = (n) => +n.toFixed(2);
  const pol = (cx, cy, r, deg) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
  // Kreisbogen (Winkel in Grad, y nach unten; wachsender Winkel = im Uhrzeigersinn)
  const arc = (cx, cy, r, a0, a1) => {
    const [x0, y0] = pol(cx, cy, r, a0), [x1, y1] = pol(cx, cy, r, a1);
    return `M${f2(x0)} ${f2(y0)}A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${f2(x1)} ${f2(y1)}`;
  };
  const O = (d, w = 1.8) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const F = (d, j = 0) => `<path d="${d}" fill="currentColor" stroke="currentColor" stroke-width="${j}" stroke-linejoin="round"/>`;
  const R = (x, y, w, h, r, o) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${o || 'fill="currentColor"'}/>`;
  const RO = (x, y, w, h, r, sw = 1.8) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="currentColor" stroke-width="${sw}"/>`;
  const C = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor"/>`;
  const CO = (cx, cy, r, sw = 1.8) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-width="${sw}"/>`;

  // Mondsichel = große Scheibe minus verschobene Scheibe (Schnittpunkte exakt berechnet)
  function crescent(c1, r1, c2, r2) {
    const dx = c2[0] - c1[0], dy = c2[1] - c1[1], d = Math.hypot(dx, dy);
    const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(r1 * r1 - a * a);
    const mx = c1[0] + (a * dx) / d, my = c1[1] + (a * dy) / d;
    const p1 = [mx + (h * dy) / d, my - (h * dx) / d], p2 = [mx - (h * dy) / d, my + (h * dx) / d];
    return `M${f2(p1[0])} ${f2(p1[1])}A${r1} ${r1} 0 1 0 ${f2(p2[0])} ${f2(p2[1])}A${r2} ${r2} 0 0 1 ${f2(p1[0])} ${f2(p1[1])}Z`;
  }
  // Aus Rechteck-Kreis-Mix: Segmente der WLAN-Anzeige
  const wifi = (dim = 1) => {
    const cx = 12, cy = 19.6, s = (r, op) => `<path d="${arc(cx, cy, r, -135, -45)}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" opacity="${op}"/>`;
    const [x0, y0] = pol(cx, cy, 3.3, -135), [x1, y1] = pol(cx, cy, 3.3, -45);
    return s(11.6, dim) + s(7.3, 1) + `<path d="M${cx} ${cy}L${f2(x0)} ${f2(y0)}A3.3 3.3 0 0 1 ${f2(x1)} ${f2(y1)}Z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`;
  };
  // Zeiger-Ring mit Pfeil (lock.rotation)
  const rotLock = () => {
    const cx = 12, cy = 12, r = 8.7, e = 8, [ex, ey] = pol(cx, cy, r, e), th = (e * Math.PI) / 180;
    const dir = [-Math.sin(th), Math.cos(th)], nrm = [Math.cos(th), Math.sin(th)];
    const tip = [ex + dir[0] * 2.6, ey + dir[1] * 2.6], b0 = [ex - dir[0] * 0.6 + nrm[0] * 2.9, ey - dir[1] * 0.6 + nrm[1] * 2.9], b1 = [ex - dir[0] * 0.6 - nrm[0] * 2.9, ey - dir[1] * 0.6 - nrm[1] * 2.9];
    return O(arc(cx, cy, r, 58, e + 360), 1.8) + F(`M${f2(tip[0])} ${f2(tip[1])}L${f2(b0[0])} ${f2(b0[1])}L${f2(b1[0])} ${f2(b1[1])}Z`, 0.8) +
      R(8.6, 11.3, 6.8, 5.4, 1.3) + O('M9.9 11.3V9.9a2.1 2.1 0 0 1 4.2 0V11.3', 1.4);
  };
  const bars = () => [0, 1, 2, 3].map((i) => R(3.2 + i * 4.6, 17 - (i + 1) * 3.2 - 0.6, 3, (i + 1) * 3.2 + 0.6, 1.1)).join('');
  const sun = (rays = 1.8, rr = 4.9) => C(12, 12, rr) + Array.from({ length: 8 }, (_, i) => { const a = i * 45, [x0, y0] = pol(12, 12, 8, a), [x1, y1] = pol(12, 12, 10, a); return `<line x1="${f2(x0)}" y1="${f2(y0)}" x2="${f2(x1)}" y2="${f2(y1)}" stroke="currentColor" stroke-width="${rays}" stroke-linecap="round"/>`; }).join('');
  const goTen = (back) => {
    const ring = O(arc(12, 13.3, 7.6, -90, 235), 1.7) + O('M12 2.6L8.5 5.7 12 8.8', 1.7);
    const txt = `<text x="12" y="16.5" text-anchor="middle" font-family="SF Pro,-apple-system,sans-serif" font-size="7.8" font-weight="700" fill="currentColor">10</text>`;
    return (back ? `<g>${ring}</g>` : `<g transform="translate(24 0) scale(-1 1)">${ring}</g>`) + txt;
  };

  const S = {
    /* --- Statusleiste & Sperrbildschirm --- */
    'moon.fill': F(crescent([12.2, 12.2], 9.4, [17.4, 7.6], 8.3)),
    'lock.rotation': rotLock(),
    wifi: wifi(1),
    'wifi.dim': wifi(0.35),
    'lock.fill': R(4.6, 10.2, 14.8, 11.4, 3) + O('M7.7 10.2V7.6a4.3 4.3 0 0 1 8.6 0V10.2', 2.2),
    /* --- allgemein --- */
    'chevron.right': O('M9 4.8L16.2 12 9 19.2', 2.3),
    'chevron.left': O('M15 4.8L7.8 12 15 19.2', 2.3),
    'chevron.down': O('M4.8 9L12 16.2 19.2 9', 2.3),
    plus: O('M12 4.6V19.4M4.6 12H19.4', 2.1),
    xmark: O('M6 6L18 18M18 6L6 18', 2.1),
    magnifyingglass: CO(10.3, 10.3, 6.5, 2) + O('M15.2 15.2L20.2 20.2', 2.2),
    'mic.fill': R(8.9, 2.8, 6.2, 11.6, 3.1) + O('M5.6 11.2a6.4 6.4 0 0 0 12.8 0M12 17.6V21', 1.8),
    ellipsis: C(5.2, 12, 1.7) + C(12, 12, 1.7) + C(18.8, 12, 1.7),
    'sidebar.left': RO(3, 4.4, 18, 15.2, 3.6, 1.8) + O('M9.6 4.8V19.2', 1.8) + O('M5.4 8.6h2.2M5.4 11.2h2.2M5.4 13.8h2.2', 1.1),
    'square.and.arrow.up': O('M12 14.4V3.6M8.2 7.3L12 3.5l3.8 3.8', 1.9) + O('M8.4 10H7.2a2.4 2.4 0 0 0-2.4 2.4v6.2a2.4 2.4 0 0 0 2.4 2.4h9.6a2.4 2.4 0 0 0 2.4-2.4v-6.2a2.4 2.4 0 0 0-2.4-2.4h-1.2', 1.9),
    'square.on.square': RO(3.4, 8.2, 12.4, 12.4, 3, 1.8) + O('M8.4 8.2V7.2a3 3 0 0 1 3-3h6.4a3 3 0 0 1 3 3v6.4a3 3 0 0 1-3 3h-1.2', 1.8),
    'arrow.down.circle': CO(12, 12, 9.1, 1.8) + O('M12 7.2V16.2M8.4 12.7L12 16.3l3.6-3.6', 1.9),
    'xmark.circle.fill': C(12, 12, 10) + `<path d="M8.2 8.2l7.6 7.6M15.8 8.2l-7.6 7.6" stroke="#1c1c1e" stroke-width="2" stroke-linecap="round"/>`,
    power: O('M12 3v8.4', 2.2) + O('M7.2 6.5a8 8 0 1 0 9.6 0', 2.2),
    /* --- Einstellungen / Kontrollzentrum --- */
    airplane: F('M21.8 12C21.8 10.9 20.7 10 19.2 10H14.4L10.3 3.6C10.1 3.3 9.8 3.2 9.5 3.2H7.8L10.6 10H6.3L4.2 7.6C4 7.4 3.8 7.3 3.5 7.3H2.6L3.7 12L2.6 16.7H3.5C3.8 16.7 4 16.6 4.2 16.4L6.3 14H10.6L7.8 20.8H9.5C9.8 20.8 10.1 20.7 10.3 20.4L14.4 14H19.2C20.7 14 21.8 13.1 21.8 12Z', 0.6),
    bluetooth: O('M6.9 7.9L16.9 16.1 12.1 20.6V3.4L16.9 7.9 6.9 16.1', 1.55),
    'battery.100': R(1.8, 6.9, 18.6, 10.2, 3.2) + R(21.2, 10.2, 1.6, 3.6, 0.8),
    gearshape: `<circle cx="12" cy="12" r="9.9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="1.95 1.76"/>` + CO(12, 12, 8.6, 1.4) + CO(12, 12, 6.9, 1.3) + O('M12 12V6.2M12 12l-5 2.9M12 12l5 2.9', 1.6),
    accessibility: CO(12, 12, 9.2, 1.7) + C(12, 7.3, 1.7) + O('M6.9 10.3q5.100 1.100 10.200 0M12 11V14.600M12 14.600l-2.600 4.200M12 14.600l2.600 4.200', 1.7),
    'sun.max.fill': sun(),
    'pencil.tip': `<path d="M8.4 15.6L17.6 6.4" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" fill="none"/><path d="M4.6 19.4l1-3.8 2.8 2.8z" fill="currentColor" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/>`,
    'camera.fill': F('M8.700 5.200l.8-1.200c.2-.3.600-.5 1-.5h3c.4 0 .8.2 1 .5l.8 1.200h2.400a2.600 2.600 0 0 1 2.600 2.600v9.200a2.600 2.600 0 0 1-2.600 2.600H6.300a2.600 2.600 0 0 1-2.600-2.600V7.800a2.600 2.600 0 0 1 2.600-2.600z') + `<circle cx="12" cy="12.600" r="3.700" fill="none" stroke="#000" stroke-opacity=".55" stroke-width="1.700"/>`,
    'switch.2': R(2.600, 4.400, 18.800, 6.600, 3.300) + R(2.600, 13, 18.800, 6.600, 3.300) + `<circle cx="17.200" cy="7.700" r="2.200" fill="#000" fill-opacity=".5"/><circle cx="6.800" cy="16.300" r="2.200" fill="#000" fill-opacity=".5"/>`,
    'square.grid.2x2.fill': R(3.200, 3.200, 7.800, 7.800, 2.200) + R(13, 3.200, 7.800, 7.800, 2.200) + R(3.200, 13, 7.800, 7.800, 2.200) + R(13, 13, 7.800, 7.800, 2.200),
    'hand.raised.fill': F('M7.400 12.400V6.300a1.300 1.300 0 0 1 2.600 0v4.400V4.200a1.300 1.300 0 0 1 2.600 0v6.500V5a1.300 1.300 0 0 1 2.600 0v6.200V7.600a1.300 1.300 0 0 1 2.600 0v6.800c0 3.800-2.500 7.200-6.200 7.200-2.600 0-4.100-1.200-5.400-3.200l-2.200-3.600c-.5-.9.600-1.900 1.500-1.300z', 0.4),
    iphone: RO(6.600, 2.400, 10.800, 19.200, 2.800, 1.800) + O('M10.400 18.800h3.200', 1.5),
    ipad: RO(3.600, 3.600, 16.800, 16.800, 2.600, 1.800),
    'cellularbars': [0, 1, 2, 3].map((i) => R(3 + i * 5, 19 - (i + 1) * 3.7, 3.4, (i + 1) * 3.7, 1.2)).join(''),
    'cellularbars.dim': [0, 1, 2, 3].map((i) => R(3 + i * 5, 19 - (i + 1) * 3.7, 3.4, (i + 1) * 3.7, 1.2, 'fill="currentColor" opacity="' + (i < 1 ? 1 : 0.3) + '"')).join(''),
    globe: CO(12, 12, 9.3, 1.5) + O('M2.7 12h18.6M4.4 7.4c4.8 1.6 10.4 1.6 15.2 0M4.4 16.6c4.8-1.6 10.4-1.6 15.2 0M12 2.7c-3.6 3.2-3.6 15.4 0 18.6M12 2.7c3.6 3.2 3.6 15.4 0 18.6', 1.4),
    airplayaudio: O(arc(12, 10.6, 4, 140, 400), 1.6) + O(arc(12, 10.6, 7.2, 140, 400), 1.6) + O(arc(12, 10.6, 10.4, 140, 400), 1.6) + F('M12 13.4l5.4 6.4H6.6z', 0.8),
    'rectangle.on.rectangle': RO(2.800, 8.200, 13.600, 11.200, 2.600, 1.800) + O('M7.200 8.200V7.400a2.600 2.600 0 0 1 2.600-2.600h8.200a2.600 2.600 0 0 1 2.600 2.600v6.600a2.600 2.600 0 0 1-2.600 2.600h-1.600', 1.800),
    'bell.slash.fill': F('M12 3.600c-3.200 0-5.400 2.400-5.400 5.600 0 3.200-.8 4.600-1.900 5.800-.6.600-.1 1.600.8 1.600h13c.9 0 1.400-1 .8-1.600-1.100-1.200-1.900-2.600-1.900-5.800 0-3.200-2.200-5.600-5.400-5.600z', 0.2) + R(9.800, 18.200, 4.400, 2.200, 1.100) + `<path d="M3.600 3.600L20.400 20.400" stroke="#fff" stroke-opacity="0" stroke-width="0"/>` + O('M3.800 3.800l16.400 16.400', 2.300),
    calculator: R(4.600, 2.600, 14.800, 18.800, 3.200) + R(7.200, 5.200, 9.600, 3.600, 1, 'fill="#000" fill-opacity=".5"') + [0, 1, 2].map((r) => [0, 1, 2].map((c) => `<circle cx="${8.600 + c * 3.400}" cy="${12 + r * 3.200}" r="1.150" fill="#000" fill-opacity=".5"/>`).join('')).join(''),
    'rectangle.split.2x1': RO(3, 4.200, 18, 15.600, 3, 1.800) + O('M11.200 4.400v15.200', 1.700),
    'stage.manager': R(2.800, 5, 11.800, 5.600, 1.900) + R(2.800, 13, 11.800, 5.600, 1.900) + R(16.400, 5, 4.800, 13.600, 1.900),
    'record.circle': CO(12, 12, 9.200, 2) + C(12, 12, 5),
    'sun.horizon': O('M3 18h18M7.6 18a4.4 4.4 0 0 1 8.8 0M12 6.8V4.6M5.6 10.4L4 8.8M18.4 10.4L20 8.8M9 21h6', 1.8),
    'circle.grid.2x4': [0, 1, 2, 3].map((r) => `<circle cx="9" cy="${4.600 + r * 5.100}" r="1.700" fill="currentColor"/><circle cx="15" cy="${4.600 + r * 5.100}" r="1.700" fill="currentColor"/>`).join(''),
    'rectangle.dashed': `<rect x="3.600" y="3.600" width="16.800" height="16.800" rx="3.800" fill="none" stroke="currentColor" stroke-width="2.100" stroke-dasharray="3.600 3.100" stroke-linecap="round"/>`,
    'speaker.wave.3.fill': F('M3.600 9.600h3.200l4.600-4.100c.5-.4 1.200-.1 1.200.6v11.800c0 .7-.7 1-1.200.6l-4.600-4.100H3.600c-.6 0-1-.4-1-1v-3.800c0-.6.400-1 1-1z', 0.3) + O('M15.800 9.200a4.200 4.200 0 0 1 0 5.600M18.200 6.800a7.600 7.600 0 0 1 0 10.400M20.400 4.800a10.600 10.600 0 0 1 0 14.400', 1.800),
    'play.fill': F('M7.600 4.800c0-.9 1-1.400 1.800-.9l10.400 6.400c.7.400.7 1.500 0 1.900L9.400 18.600c-.8.500-1.800 0-1.800-.9z', 1.2),
    'gobackward.10': goTen(true),
    'goforward.10': goTen(false),
    /* --- Fotos --- */
    'photo.on.rectangle': RO(2.800, 6.800, 14.400, 12.400, 2.400, 1.700) + O('M6.400 6.800V6.200A2.400 2.400 0 0 1 8.800 3.800h10a2.400 2.400 0 0 1 2.400 2.400v8.200a2.400 2.400 0 0 1-2.400 2.400h-1.600', 1.700) + `<path d="M3.500 17.600l4.200-3.700 3 2.400 2.600-2.200 3.900 3.800v.9a1.800 1.800 0 0 1-1.800 1.800H5.300a1.800 1.800 0 0 1-1.800-1.800z" fill="currentColor"/><circle cx="13.400" cy="11.200" r="1.500" fill="currentColor"/>`,
    'rectangle.stack': RO(3.400, 9.400, 17.200, 11.200, 2.600, 1.700) + O('M6 6.300h12M8.200 3.400h7.600', 1.700),
    'line.3.horizontal.decrease': O('M3.6 6.4h16.8M7.2 12h9.6M10.8 17.6h2.4', 1.9),
    'circle.fill': C(12, 12, 6.2),
    airdrop: C(12, 12, 1.7) + O(arc(12, 12, 4.4, 128, 412), 1.6) + O(arc(12, 12, 7.7, 128, 412), 1.6) + O(arc(12, 12, 11, 128, 412), 1.6),
    network: CO(12, 9.2, 6.5, 1.4) + O('M5.6 9.2h12.8M7 5.8c3.2 1.2 6.8 1.2 10 0M7 12.6c3.2-1.2 6.8-1.2 10 0M12 2.8c-2.6 2.2-2.6 11.2 0 13.4M12 2.8c2.6 2.2 2.6 11.2 0 13.4', 1.3) + O('M12 15.8v2.8M5.4 21v-2.4h13.2V21', 1.5),
    'backward.fill': F('M12.4 6.6v10.8c0 .8-.9 1.2-1.5.8l-7.800-5.400c-.5-.4-.5-1.200 0-1.600l7.800-5.400c.6-.4 1.500 0 1.500.8z', 1.2) + F('M21 6.600v10.800c0 .8-.9 1.200-1.500.8l-7.800-5.400c-.5-.4-.5-1.200 0-1.600l7.800-5.400c.6-.4 1.500 0 1.500.8z', 1.2),
    'forward.fill': `<g transform="translate(24 0) scale(-1 1)">${F('M12.4 6.6v10.8c0 .8-.9 1.2-1.5.8l-7.800-5.400c-.5-.4-.5-1.200 0-1.600l7.800-5.400c.6-.4 1.500 0 1.500.8z', 1.2)}${F('M21 6.600v10.800c0 .8-.9 1.200-1.500.8l-7.800-5.400c-.5-.4-.5-1.200 0-1.600l7.800-5.400c.6-.4 1.500 0 1.500.8z', 1.2)}</g>`,
    'person.fill': C(12, 7.900, 4.200) + F('M4.200 20.400c0-4.200 3.400-6.600 7.800-6.600s7.800 2.400 7.800 6.600c0 .7-.5 1.100-1.100 1.100H5.300c-.6 0-1.100-.4-1.100-1.100z', 0.4),
    'chevron.up.chevron.down': O('M8.200 9.400L12 5.600l3.800 3.800M8.200 14.600L12 18.400l3.800-3.800', 1.9),
    'lock.rotation.cc': `<g opacity=".55">${O(arc(12, 12, 8.7, 58, 8 + 360), 2.1)}${F('M19.900 14.800l-3.100-2.300 3.600-1.300z', 0.2)}</g>` + R(8.300, 11, 7.400, 6, 1.400) + O('M9.700 11V9.800a2.300 2.300 0 0 1 4.600 0V11', 1.6),
    'rectangle.on.rectangle.cc': RO(3, 4.200, 12.800, 10.600, 2.400, 1.800).replace('fill="none"', 'fill="none" opacity=".5"') + RO(8.200, 9.200, 12.800, 10.600, 2.400, 2.300),
    'rectangle.3.group': RO(3, 4.400, 10.600, 6, 1.800, 1.6) + RO(3, 13.400, 10.600, 6, 1.800, 1.6) + RO(15.800, 4.400, 5.200, 15, 1.800, 1.6),
    'sun.horizon.cc': O('M12 4.200v3M6.200 6.600l1.700 2.200M17.800 6.600l-1.700 2.200M3.600 11.400l2.400.9M20.400 11.400l-2.400.9', 1.8) + O('M3 16.400h7M14 16.400h7M6 20.200h12', 1.8),
    'circle.grid.dots': [0, 1, 2, 3].map((r) => `<circle cx="7.800" cy="${4.800 + r * 4.800}" r="1.500" fill="currentColor"/><circle cx="12" cy="${4.800 + r * 4.800}" r="${r % 2 ? 1.500 : 0}" fill="currentColor"/><circle cx="16.200" cy="${4.800 + r * 4.800}" r="1.500" fill="currentColor"/>`).join(''),
    'record.circle.cc': CO(12, 12, 9.200, 2.200).replace('currentColor', 'rgba(255,255,255,.55)') + C(12, 12, 4.800),
    heart: O('M12 20.200C6.200 16.100 3.200 12.800 3.200 9.100 3.200 6.400 5.200 4.600 7.500 4.600c1.800 0 3.400 1 4.500 2.700 1.100-1.700 2.700-2.700 4.500-2.700 2.300 0 4.300 1.800 4.300 4.500 0 3.700-3 7-8.800 11.100z', 1.8),
    'tray.arrow.down.clock': O('M7.600 12.600H6.600a2.400 2.400 0 0 0-2.400 2.400v2.600a2.400 2.400 0 0 0 2.400 2.400h8.200M17.600 10.600V9.600M12 3.600v9M8.600 9.400L12 12.800l3.400-3.400', 1.7) + C(17.700, 17.700, 4.100) + O('M17.700 15.300v2.500h2', 1.4).replace('currentColor', '#1d2127'),
    map: O('M3.400 6.800l5.400-2.400 6.400 2.600 5.400-2.200v13.400l-5.400 2.200-6.400-2.600-5.400 2.400z', 1.7) + O('M8.800 4.600v13.400M15.200 7v13.400', 1.7),
    video: RO(2.800, 6.200, 13.600, 11.600, 3.200, 1.7) + O('M16.400 10.600l3.400-2.600c.7-.5 1.400 0 1.400.8v6.400c0 .8-.7 1.300-1.400.8l-3.400-2.600', 1.7),
    'camera.viewfinder': O('M3.600 8V6.400a2.800 2.800 0 0 1 2.800-2.800H8M16 3.600h1.600a2.800 2.800 0 0 1 2.800 2.800V8M20.400 16v1.600a2.800 2.800 0 0 1-2.800 2.800H16M8 20.400H6.400a2.800 2.800 0 0 1-2.800-2.800V16', 1.7) + F('M9.200 8.400l.5-.9c.2-.3.500-.5.900-.5h2.800c.4 0 .7.200.900.5l.5.900h1a1.800 1.800 0 0 1 1.800 1.800v4.200a1.800 1.800 0 0 1-1.800 1.800H8.400a1.800 1.800 0 0 1-1.800-1.800v-4.200a1.800 1.800 0 0 1 1.800-1.800z') + CO(12, 12.500, 2, 1.300).replace('currentColor', '#1d2127'),
    'person.crop.circle': CO(12, 12, 9.300, 1.800) + `<clipPath id="pcc"><circle cx="12" cy="12" r="9.300"/></clipPath><g clip-path="url(#pcc)"><circle cx="12" cy="9.600" r="3.700" fill="currentColor"/><path d="M4 21c0-4 3.600-6 8-6s8 2 8 6z" fill="currentColor"/></g>`,
    trash: O('M4.200 6.600h15.600M9.200 6.600V4.400c0-.5.4-.8.8-.8h4c.4 0 .8.3.8.8v2.200', 1.7) + O('M5.800 6.600l.8 12.800a1.800 1.800 0 0 0 1.800 1.700h7.200a1.800 1.800 0 0 0 1.800-1.700l.8-12.800', 1.7) + O('M9.700 10.200v7M12 10.200v7M14.300 10.200v7', 1.4),
  };
  A.SYMS = S;
  A.symInner = (n) => S[n] || CO(12, 12, 7, 1.8);
  A.sym = (n, px = 24, style = '') => `<svg viewBox="0 0 24 24" width="${px}" height="${px}" style="display:block;${style}" xmlns="http://www.w3.org/2000/svg">${A.symInner(n)}</svg>`;
})(window.AOS);
