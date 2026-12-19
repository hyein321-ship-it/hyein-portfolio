// Hand-drawn 2D ornaments: the room behind the locket, lace curtains,
// pixel flourishes (drawn as vectors at tiny size, then snapped to pixels),
// doilies for frames and the lace sheet behind each portfolio page.
import { heartSVG } from './heart.js';

const TAU = Math.PI * 2;
function rng(seed) { return () => ((seed = Math.imul(seed ^ (seed >>> 15), 1 | seed) + 0x6d2b79f5 | 0), ((seed ^ (seed >>> 7)) >>> 0) / 4294967296); }
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));

function fit(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
  canvas.width = Math.max(1, Math.round(w * dpr)); canvas.height = Math.max(1, Math.round(h * dpr));
  const x = canvas.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
  return { x, w, h };
}
function spiral(x, cx, cy, r0, r1, a0, turns, dir = 1, move = false) {
  const n = 48;
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = a0 + dir * u * turns * TAU, r = r0 + (r1 - r0) * u;
    const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
    if (i === 0 && move) x.moveTo(px, py); else x.lineTo(px, py);
  }
}
function star4(x, cx, cy, r, a) {
  x.fillStyle = `rgba(255,255,255,${a})`;
  x.beginPath(); x.moveTo(cx, cy - r);
  x.quadraticCurveTo(cx, cy, cx + r, cy); x.quadraticCurveTo(cx, cy, cx, cy + r);
  x.quadraticCurveTo(cx, cy, cx - r, cy); x.quadraticCurveTo(cx, cy, cx, cy - r); x.fill();
}

/* ── the room ─────────────────────────────────────────── */
export function drawBackdrop(canvas) {
  const { x, w, h } = fit(canvas), r = rng(4);
  const g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#e9eef2'); g.addColorStop(0.55, '#dce4ea'); g.addColorStop(1, '#c4ccd4');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  const cy = h * 0.46, rg = x.createRadialGradient(w / 2, cy, 0, w / 2, cy, Math.max(w, h) * 0.55);
  rg.addColorStop(0, 'rgba(222,238,248,1)'); rg.addColorStop(0.45, 'rgba(206,227,240,0.55)'); rg.addColorStop(1, 'rgba(206,227,240,0)');
  x.fillStyle = rg; x.fillRect(0, 0, w, h);

  // wrought-iron fence across the lower half: spear finials, arched top rail,
  // a band of back-to-back C-scrolls, heart scrolls in some panels and fleur scrolls at the foot.
  // Drawn solid on its own layer, then laid down at low opacity so joints don't double up.
  {
    const k = canvas.width / w, oc = document.createElement('canvas');
    oc.width = canvas.width; oc.height = canvas.height;
    const f = oc.getContext('2d'); f.setTransform(k, 0, 0, k, 0, 0);
    f.strokeStyle = f.fillStyle = '#6f7e8c'; f.lineCap = 'round'; f.lineJoin = 'round';
    const y0 = h * 0.6, step = Math.max(30, Math.min(46, w / 34)), first = (w / 2) % step;
    const yA = y0 + 16, yB = yA + step * 0.62, yC = yB + 5, yD = yC + step * 0.72, yE = h - 30;
    const bars = []; for (let gx = first; gx < w + step; gx += step) bars.push(gx);
    // bars and spear finials
    f.lineWidth = 2.2;
    bars.forEach(gx => {
      f.beginPath(); f.moveTo(gx, y0 + 4); f.lineTo(gx, h); f.stroke();
      f.beginPath(); f.moveTo(gx, y0 - 13); f.quadraticCurveTo(gx + 5.5, y0 - 4, gx + 1.6, y0 + 2); f.lineTo(gx - 1.6, y0 + 2); f.quadraticCurveTo(gx - 5.5, y0 - 4, gx, y0 - 13); f.fill();
      f.beginPath(); f.moveTo(gx - 5, y0 - 1); f.quadraticCurveTo(gx - 6.5, y0 - 6, gx - 3, y0 - 6.5); f.moveTo(gx + 5, y0 - 1); f.quadraticCurveTo(gx + 6.5, y0 - 6, gx + 3, y0 - 6.5); f.lineWidth = 1.2; f.stroke(); f.lineWidth = 2.2;
      f.beginPath(); f.arc(gx, y0 + 6, 2.6, 0, TAU); f.fill();
    });
    // rails
    for (const [ry, lw] of [[yA, 3], [yA + 5, 1.4], [yB, 1.4], [yC, 3], [yD, 2.4], [yE - 6, 1.4], [yE, 3]]) { f.lineWidth = lw; f.beginPath(); f.moveTo(0, ry); f.lineTo(w, ry); f.stroke(); }
    bars.forEach((gx, i) => {
      const mid = gx + step / 2, half = step / 2;
      // arches under the top rail, with a smaller arch and a bead inside
      f.lineWidth = 1.6; f.beginPath(); f.arc(mid, yB, half * 0.92, Math.PI, TAU); f.stroke();
      f.lineWidth = 1.1; f.beginPath(); f.arc(mid, yB, half * 0.55, Math.PI, TAU); f.stroke();
      f.beginPath(); f.arc(mid, yA + 5 + (yB - yA - 5) * 0.3, 1.6, 0, TAU); f.fill();
      // back-to-back C-scrolls in the band
      const cy = (yC + yD) / 2, r = Math.min(half * 0.46, (yD - yC) * 0.42);
      f.lineWidth = 1.5;
      for (const sgn of [-1, 1]) {
        f.beginPath(); spiral(f, mid + sgn * r * 0.95, cy, r, r * 0.18, sgn > 0 ? Math.PI : 0, 1.15, sgn > 0 ? 1 : -1, true); f.stroke();
      }
      f.beginPath(); f.moveTo(mid, cy - r); f.lineTo(mid, cy + r); f.lineWidth = 1; f.stroke();
      // heart scroll in every fifth panel
      if (i % 5 === 2) { f.lineWidth = 1.7; heartScroll(f, mid, (yD + yE - 40) / 2, Math.min(half * 0.55, 16)); }
      // fleur scrolls at the foot of each bar
      const fy = yE - 16, fr = Math.min(7, step * 0.18);
      f.lineWidth = 1.5;
      for (const sgn of [-1, 1]) { f.beginPath(); f.moveTo(gx, fy - 6); f.quadraticCurveTo(gx + sgn * fr * 0.4, fy - 2, gx + sgn * fr * 1.1, fy - fr * 0.6); spiral(f, gx + sgn * fr * 1.15, fy + fr * 0.25 - fr * 0.6 + fr * 0.62, fr * 0.62, fr * 0.12, -Math.PI / 2, 1.05, sgn, false); f.stroke(); }
      f.beginPath(); f.moveTo(gx, fy - 12); f.lineTo(gx + 3, fy - 8); f.lineTo(gx, fy - 4); f.lineTo(gx - 3, fy - 8); f.closePath(); f.fill();
    });
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 0.26; x.drawImage(oc, 0, 0); x.restore();
  }

  // lace valance along the top edge
  const band = 26;
  x.fillStyle = 'rgba(255,255,255,0.72)'; x.fillRect(0, 0, w, band);
  for (let sx = 0; sx < w + 18; sx += 18) { x.beginPath(); x.arc(sx, band, 9, 0, Math.PI); x.fill(); }
  x.globalCompositeOperation = 'destination-out';
  for (let sx = 0; sx < w + 18; sx += 18) { x.beginPath(); x.arc(sx, band + 2, 2.4, 0, TAU); x.fill(); x.beginPath(); x.arc(sx + 9, band - 9, 1.8, 0, TAU); x.fill(); }
  for (let sx = 4; sx < w; sx += 8) { x.beginPath(); x.arc(sx, 9, 1.1, 0, TAU); x.fill(); }
  x.globalCompositeOperation = 'source-over';

  for (let i = 0; i < 70; i++) star4(x, r() * w, 40 + r() * h * 0.55, 2 + r() * 5, 0.25 + r() * 0.45);
  const vg = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.8);
  vg.addColorStop(0, 'rgba(110,124,138,0)'); vg.addColorStop(1, 'rgba(110,124,138,0.22)');
  x.fillStyle = vg; x.fillRect(0, 0, w, h);
}

/* ── lace curtain ─────────────────────────────────────── */
function ivyLeaf(x, cx, cy, s, rot) {
  x.save(); x.translate(cx, cy); x.rotate(rot); x.beginPath();
  for (let i = 0; i <= 60; i++) { const a = (i / 60) * TAU, rr = s * (0.55 + 0.45 * Math.abs(Math.cos(2.5 * a))); const px = Math.cos(a) * rr, py = Math.sin(a) * rr * 0.95; i ? x.lineTo(px, py) : x.moveTo(px, py); }
  x.closePath(); x.fill(); x.restore();
}
function heartScroll(x, cx, cy, s) {
  x.beginPath(); x.moveTo(cx, cy + s);
  x.bezierCurveTo(cx - s * 1.1, cy + s * 0.1, cx - s * 0.9, cy - s * 0.95, cx - s * 0.25, cy - s * 0.6);
  spiral(x, cx - s * 0.36, cy - s * 0.36, s * 0.26, s * 0.05, -1.1, 0.8, 1);
  x.moveTo(cx, cy + s);
  x.bezierCurveTo(cx + s * 1.1, cy + s * 0.1, cx + s * 0.9, cy - s * 0.95, cx + s * 0.25, cy - s * 0.6);
  spiral(x, cx + s * 0.36, cy - s * 0.36, s * 0.26, s * 0.05, Math.PI + 1.1, 0.8, -1);
  x.stroke();
}
export function drawCurtain(canvas, side) {
  const { x, w, h } = fit(canvas), r = rng(side === 'left' ? 21 : 37);
  if (side === 'right') { x.translate(w, 0); x.scale(-1, 1); }
  const rod = 22, hemY = h - 18, sc = 13;
  const edge = y => w * 0.8 + Math.sin(y * 0.012 + 1.2) * w * 0.06 + Math.sin(y * 0.043) * w * 0.018;
  const path = new Path2D();
  path.moveTo(0, rod);
  for (let y = rod; y <= hemY; y += 6) path.lineTo(edge(y), y);
  for (let sx = edge(hemY); sx > -sc; sx -= sc * 2) path.arc(sx - sc, hemY, sc, 0, Math.PI, false);
  path.lineTo(0, hemY); path.closePath();

  x.save(); x.shadowColor = 'rgba(70,88,106,0.22)'; x.shadowBlur = 14; x.shadowOffsetX = 3;
  x.fillStyle = 'rgba(255,255,255,0.2)'; x.fill(path); x.restore();
  x.save(); x.clip(path);
  for (let px = 0; px < w; px += 2) {
    const fold = 0.5 + 0.5 * Math.sin((px / w) * TAU * 2.6 + 0.4);
    x.fillStyle = `rgba(255,255,255,${0.1 + fold * 0.24})`; x.fillRect(px, 0, 2, h);
    x.fillStyle = `rgba(120,140,160,${(1 - fold) * 0.07})`; x.fillRect(px, 0, 2, h);
  }
  x.fillStyle = 'rgba(255,255,255,0.5)';
  for (let y = rod; y < hemY; y += 6) for (let px = (y / 6) % 2 ? 3 : 0; px < w; px += 6) x.fillRect(px, y, 1.3, 1.3);
  // ivy vines
  const band = Math.min(220, h * 0.26), vineEnd = hemY - band;
  for (let v = 0; v < 3; v++) {
    const bx = w * (0.18 + v * 0.27), ph = r() * TAU;
    x.strokeStyle = 'rgba(255,255,255,0.65)'; x.lineWidth = 1.1; x.beginPath();
    for (let y = rod + 20; y < vineEnd; y += 4) { const vx = bx + Math.sin(y * 0.02 + ph) * w * 0.07; y === rod + 20 ? x.moveTo(vx, y) : x.lineTo(vx, y); }
    x.stroke();
    x.fillStyle = 'rgba(255,255,255,0.8)';
    for (let y = rod + 40; y < vineEnd - 10; y += 26 + r() * 14) {
      const vx = bx + Math.sin(y * 0.02 + ph) * w * 0.07, s = 5 + r() * 5, dir = r() > 0.5 ? 1 : -1;
      ivyLeaf(x, vx + dir * (s + 2), y, s, r() * TAU);
    }
  }
  // hem band: hearts, ribbon and eyelets
  const top = hemY - band;
  x.strokeStyle = 'rgba(255,255,255,0.9)'; x.lineWidth = 2;
  for (const ly of [top, top + 9]) { x.beginPath(); x.moveTo(0, ly); x.lineTo(w, ly); x.stroke(); }
  x.lineWidth = 3.2; const hs = Math.min(34, w * 0.2);
  for (let hx = hs * 1.2; hx < w; hx += hs * 2.6) heartScroll(x, hx, top + band * 0.45, hs);
  x.lineWidth = 1.2;
  for (let hx = 0; hx < w; hx += 14) { x.beginPath(); x.moveTo(hx, hemY - 26); x.lineTo(hx + 7, hemY - 34); x.lineTo(hx + 14, hemY - 26); x.stroke(); }
  x.fillStyle = 'rgba(255,255,255,0.55)'; x.fillRect(0, hemY - 22, w, 22);
  x.globalCompositeOperation = 'destination-out';
  for (let hx = 4.5; hx < w; hx += 9) { x.beginPath(); x.arc(hx, top + 4.5, 1.8, 0, TAU); x.fill(); }
  for (let sx = edge(hemY); sx > -sc; sx -= sc * 2) { x.beginPath(); x.arc(sx - sc, hemY + 3, 3, 0, TAU); x.fill(); for (const a of [0.5, 1.57, 2.64]) { x.beginPath(); x.arc(sx - sc + Math.cos(a) * 8.5, hemY + Math.sin(a) * 8.5, 1.4, 0, TAU); x.fill(); } }
  x.globalCompositeOperation = 'source-over';
  x.restore();
  // pleats at the rod and the rod itself
  x.strokeStyle = 'rgba(255,255,255,0.75)'; x.lineWidth = 1;
  for (let px = 3; px < edge(rod); px += 7) { x.beginPath(); x.moveTo(px, rod); x.quadraticCurveTo(px + 2, rod + 14, px, rod + 30); x.stroke(); }
  const rg = x.createLinearGradient(0, 10, 0, 18); rg.addColorStop(0, '#f6f8fa'); rg.addColorStop(0.5, '#9aa4ae'); rg.addColorStop(1, '#e8ecef');
  x.fillStyle = rg; x.fillRect(0, 11, w * 0.97, 7);
  x.beginPath(); x.arc(w * 0.97, 14.5, 7, 0, TAU); x.fill();
}

/* ── pixel ornaments ──────────────────────────────────── */
function pixelate(w, h, draw, color, threshold = 105) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  x.strokeStyle = '#000'; x.fillStyle = '#000'; x.lineWidth = 1.1; x.lineCap = 'round'; x.lineJoin = 'round';
  draw(x, w, h);
  const id = x.getImageData(0, 0, w, h), d = id.data, [r, g, b] = hex(color);
  for (let i = 0; i < d.length; i += 4) { const on = d[i + 3] > threshold; d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = on ? 255 : 0; }
  x.putImageData(id, 0, 0);
  return c.toDataURL();
}
function bitmap(rows, pal) {
  const h = rows.length, w = rows[0].length, c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  rows.forEach((row, j) => [...row].forEach((ch, i) => { if (pal[ch]) { x.fillStyle = pal[ch]; x.fillRect(i, j, 1, 1); } }));
  return c.toDataURL();
}

const cache = {};
const memo = (k, f) => cache[k] || (cache[k] = f());

export const PX = {
  // vine, spiral, fleur and leaves; text sits to its right
  flourish: (color = '#1b2129') => memo('fl' + color, () => pixelate(64, 40, x => {
    x.beginPath(); x.moveTo(63.5, 28.5); x.bezierCurveTo(53, 28.5, 46, 19, 37, 20); spiral(x, 30.5, 21, 6.5, 1.2, 0.15, 1.15, -1); x.stroke();
    x.beginPath(); x.moveTo(47, 24); x.bezierCurveTo(45, 30, 41, 33, 38, 33); spiral(x, 34.5, 31, 3.8, 0.8, 0.5, 1.1, -1); x.stroke();
    x.beginPath(); x.moveTo(52, 26.5); x.quadraticCurveTo(54, 19, 53.5, 13); x.stroke();
    for (const [cx, cy, rr] of [[53.5, 9, 2.4], [50.2, 12.5, 1.8], [56.8, 12.5, 1.8], [53.5, 4.2, 1.1]]) { x.beginPath(); x.arc(cx, cy, rr, 0, TAU); x.fill(); }
    for (const [cx, cy, rx, ry, rot] of [[58.5, 25, 3.2, 1.3, -0.45], [43, 26, 2.8, 1.2, 0.7], [24, 14, 2.4, 1.1, -0.8], [40, 14.5, 2.2, 1, 0.5]]) { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, TAU); x.fill(); }
    for (const [cx, cy] of [[18, 10], [45, 7], [27, 33], [61, 33]]) x.fillRect(cx, cy, 1.3, 1.3);
  }, color)),
  divider: (color = '#1b2129') => memo('dv' + color, () => pixelate(97, 13, x => {
    for (const s of [1, -1]) {
      x.save(); if (s < 0) { x.translate(97, 0); x.scale(-1, 1); }
      x.beginPath(); x.moveTo(12, 6.5); x.lineTo(40, 6.5); x.stroke();
      x.beginPath(); x.moveTo(12, 6.5); spiral(x, 8, 8.2, 4, 0.8, -0.4, 1.1, -1); x.stroke();
      x.fillRect(43, 6, 1.6, 1.6);
      x.restore();
    }
    x.beginPath(); x.moveTo(48.5, 2); x.lineTo(52.5, 6.5); x.lineTo(48.5, 11); x.lineTo(44.5, 6.5); x.closePath(); x.fill();
  }, color)),
  corner: (color = '#1b2129') => memo('co' + color, () => pixelate(22, 22, x => {
    x.beginPath(); x.moveTo(1.5, 21); x.lineTo(1.5, 1.5); x.lineTo(21, 1.5); x.stroke();
    x.beginPath(); x.moveTo(5.5, 16); x.lineTo(5.5, 5.5); x.lineTo(16, 5.5); x.stroke();
    x.beginPath(); spiral(x, 10, 10, 3.2, 0.6, 3.6, 1.1, 1, true); x.stroke();
    x.fillRect(18, 4.5, 1.4, 1.4); x.fillRect(4.5, 18, 1.4, 1.4);
  }, color)),
  flower: (petal = '#b9808e', heart = '#f4e6ea') => memo('fw' + petal, () => bitmap([
    '...###...',
    '..#####..',
    '##.###.##',
    '###.#.###',
    '####o####',
    '###.#.###',
    '##.###.##',
    '..#####..',
    '...###...'], { '#': petal, o: heart })),
  heart: (color = '#1b2129') => memo('hp' + color, () => bitmap([
    '.##...##.',
    '####.####',
    '#########',
    '#########',
    '.#######.',
    '..#####..',
    '...###...',
    '....#....'], { '#': color })),
  key: (color = '#1b2129') => memo('ky' + color, () => bitmap([
    '.##..........',
    '#..#########.',
    '#..#....#.#..',
    '.##.....#.#..'], { '#': color })),
  sparkle: (color = '#ffffff') => memo('sp' + color, () => bitmap([
    '...#...',
    '...#...',
    '..###..',
    '###.###',
    '..###..',
    '...#...',
    '...#...'], { '#': color }))
};

/* ── doilies ──────────────────────────────────────────── */
function punch(x, f) { x.globalCompositeOperation = 'destination-out'; f(); x.globalCompositeOperation = 'source-over'; }

export function doilyCircle(size = 480) {
  return memo('doily' + size, () => {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const x = c.getContext('2d'), R = size / 2, cx = R, n = 40;
    x.fillStyle = '#fbfcfd';
    x.beginPath(); x.arc(cx, cx, R * 0.88, 0, TAU); x.fill();
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU; x.beginPath(); x.arc(cx + Math.cos(a) * R * 0.88, cx + Math.sin(a) * R * 0.88, R * 0.075, 0, TAU); x.fill(); }
    punch(x, () => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU, b = a + Math.PI / n;
        x.beginPath(); x.arc(cx + Math.cos(a) * R * 0.88, cx + Math.sin(a) * R * 0.88, R * 0.022, 0, TAU); x.fill();
        x.beginPath(); x.ellipse(cx + Math.cos(b) * R * 0.78, cx + Math.sin(b) * R * 0.78, R * 0.05, R * 0.016, b, 0, TAU); x.fill();
        x.beginPath(); x.arc(cx + Math.cos(a) * R * 0.7, cx + Math.sin(a) * R * 0.7, R * 0.012, 0, TAU); x.fill();
      }
      for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU; x.beginPath(); x.arc(cx + Math.cos(a) * R * 0.85, cx + Math.sin(a) * R * 0.85, R * 0.008, 0, TAU); x.fill(); }
    });
    x.strokeStyle = 'rgba(150,170,188,0.55)'; x.lineWidth = 1;
    x.beginPath(); x.arc(cx, cx, R * 0.66, 0, TAU); x.stroke();
    return c.toDataURL();
  });
}

export function drawLaceSheet(canvas) {
  const { x, w, h } = fit(canvas);
  const m = 22, sc = 10, step = sc * 2;
  const pts = [];
  const nx = Math.max(2, Math.round((w - 2 * m) / step)), ny = Math.max(2, Math.round((h - 2 * m) / step));
  for (let i = 0; i <= nx; i++) { const px = m + ((w - 2 * m) * i) / nx; pts.push([px, m], [px, h - m]); }
  for (let j = 1; j < ny; j++) { const py = m + ((h - 2 * m) * j) / ny; pts.push([m, py], [w - m, py]); }
  x.save(); x.shadowColor = 'rgba(60,82,104,0.16)'; x.shadowBlur = 26; x.shadowOffsetY = 10;
  x.fillStyle = '#fbfcfd'; x.fillRect(m, m, w - 2 * m, h - 2 * m); x.restore();
  x.fillStyle = '#fbfcfd';
  pts.forEach(([px, py]) => { x.beginPath(); x.arc(px, py, sc, 0, TAU); x.fill(); });
  const band = 30;
  punch(x, () => {
    pts.forEach(([px, py]) => { x.beginPath(); x.arc(px, py, 2.3, 0, TAU); x.fill(); });
    const ring = (inset, gap, r) => {
      for (let px = m + inset; px <= w - m - inset; px += gap) for (const py of [m + inset, h - m - inset]) { x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); }
      for (let py = m + inset + gap; py < h - m - inset; py += gap) for (const px of [m + inset, w - m - inset]) { x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); }
    };
    ring(9, 12, 2.2);
    ring(band - 6, 6, 1.1);
    for (let px = m + 20; px < w - m - 20; px += 24) for (const py of [m + 16, h - m - 16]) { x.beginPath(); x.ellipse(px, py, 4.4, 1.6, 0, 0, TAU); x.fill(); }
    for (let py = m + 20; py < h - m - 20; py += 24) for (const px of [m + 16, w - m - 16]) { x.beginPath(); x.ellipse(px, py, 1.6, 4.4, 0, 0, TAU); x.fill(); }
  });
  x.strokeStyle = 'rgba(134,160,182,0.5)'; x.lineWidth = 1;
  x.strokeRect(m + band, m + band, w - 2 * (m + band), h - 2 * (m + band));
}

export function heartMaskVar() { return heartSVG().uri; }
export function heartRatio() { return heartSVG().ratio; }
