// 2.5D heart: the frame is a real image file; the two doors and the room behind them
// are DOM layers opened with CSS 3D (perspective + rotateY). The whole plane is pinned
// to the 3D scene each frame with a projective transform, so it stays aligned with the
// keys and camera. The opening, hinges and keyhole are found from the image's alpha.

const CSS = `
.h25 { position: absolute; left: 0; top: 0; z-index: 2; transform-origin: 0 0; pointer-events: none; opacity: 0; transition: opacity .6s; }
.h25.is-ready { opacity: 1; }
.h25 > * { position: absolute; inset: 0; }
.h25-room { -webkit-mask-size: 100% 100%; mask-size: 100% 100%; -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat;
  background: radial-gradient(circle at 1px 1px, rgba(120,150,175,.28) 1px, transparent 1.3px) 0 0 / 7px 7px,
    radial-gradient(ellipse at var(--kx) var(--ky), #f4f9fc 0%, #d8e8f2 32%, #a9bac8 100%); }
.h25-depth { -webkit-mask-size: 100% 100%; mask-size: 100% 100%; -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat;
  background: radial-gradient(ellipse at var(--kx) var(--ky), rgba(40,48,58,0) 30%, rgba(40,48,58,.55) 100%); opacity: calc(1 - var(--open) * .55); }
.h25-title { position: absolute; left: var(--kx); top: var(--ky); right: auto; bottom: auto; transform: translate(-50%, -50%); text-align: center; color: #1b2129; white-space: nowrap; opacity: calc(var(--open) * 1.2 - .2); }
.h25-title small { display: block; font: italic 500 calc(var(--u) * 2.1) "Bodoni Moda", Georgia, serif; margin-bottom: calc(var(--u) * .6); }
.h25-title b { display: block; font: 400 calc(var(--u) * 7) / .86 "Jacquard 24", Georgia, serif; }
.h25-doors { -webkit-mask-size: 100% 100%; mask-size: 100% 100%; -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat; perspective: var(--persp); perspective-origin: var(--kx) var(--ky); }
.h25-door { position: absolute; inset: 0; backface-visibility: visible; will-change: transform; }
.h25-door canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.h25-door i { position: absolute; inset: 0; }
.h25-door .shade { opacity: calc(var(--open) * .85); }
.h25-l .shade { background: linear-gradient(90deg, rgba(28,34,42,.0) 0%, rgba(28,34,42,.0) 20%, rgba(28,34,42,.7) var(--seamp)); }
.h25-r .shade { background: linear-gradient(270deg, rgba(28,34,42,.0) 0%, rgba(28,34,42,.0) 20%, rgba(28,34,42,.7) calc(100% - var(--seamp))); }
.h25-door .sheen { background: linear-gradient(100deg, transparent 40%, rgba(255,250,252,.42) 50%, transparent 60%) 0 0 / 300% 100% no-repeat; opacity: calc(var(--swing) * .9); }
.h25-l .sheen { background-position-x: calc(100% - var(--open) * 100%); }
.h25-r .sheen { background-position-x: calc(var(--open) * 100%); }
.h25-cast { -webkit-mask-size: 100% 100%; mask-size: 100% 100%; -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat;
  background: linear-gradient(90deg, rgba(20,26,34,.5), transparent 22%, transparent 78%, rgba(20,26,34,.5)); opacity: var(--swing); }
.h25-frame { width: 100%; height: 100%; }
.h25-tint { -webkit-mask-size: 100% 100%; mask-size: 100% 100%; background: #f0a3bd; mix-blend-mode: color; opacity: var(--tint); }
.h25-glint { left: var(--kx) !important; top: var(--ky) !important; right: auto !important; bottom: auto !important; width: calc(var(--u) * 14); height: calc(var(--u) * 14); transform: translate(-50%, -50%);
  background: radial-gradient(circle, rgba(255,248,252,.85) 0%, rgba(240,190,210,.35) 30%, transparent 65%); opacity: 0; transition: opacity .5s; }
.h25.is-click .h25-glint { opacity: 1; transition: opacity .05s; }
`;

function loadImage(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }

// opening = transparent pixels connected to the image centre
function findOpening(img) {
  const W = img.naturalWidth, H = img.naturalHeight, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0);
  const a = x.getImageData(0, 0, W, H).data, open = new Uint8Array(W * H);
  let sx = W >> 1, sy = H >> 1;
  for (let r = 0; r < 60 && a[(sy * W + sx) * 4 + 3] > 40; r++) sy += 2;
  const st = [sy * W + sx];
  let x0 = W, x1 = 0, y0 = H, y1 = 0, n = 0, cy = 0;
  while (st.length) {
    const p = st.pop(); if (open[p]) continue;
    if (a[p * 4 + 3] > 40) continue;
    open[p] = 1; const px = p % W, py = (p / W) | 0;
    if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; n++; cy += py;
    if (px > 0) st.push(p - 1); if (px < W - 1) st.push(p + 1); if (py > 0) st.push(p - W); if (py < H - 1) st.push(p + W);
  }
  // a mask slightly larger than the opening so the doors tuck under the frame
  const m = document.createElement('canvas'); m.width = W; m.height = H;
  const mx = m.getContext('2d'), id = mx.createImageData(W, H);
  for (let i = 0; i < W * H; i++) if (open[i]) { id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = 255; id.data[i * 4 + 3] = 255; }
  mx.putImageData(id, 0, 0);
  const grow = document.createElement('canvas'); grow.width = W; grow.height = H;
  const gx = grow.getContext('2d'); gx.filter = `blur(${Math.round(W * 0.006)}px)`; gx.drawImage(m, 0, 0); gx.filter = 'none';
  const gd = gx.getImageData(0, 0, W, H); for (let i = 3; i < gd.data.length; i += 4) gd.data[i] = gd.data[i] > 8 ? 255 : 0; gx.putImageData(gd, 0, 0);
  return { W, H, x0, x1, y0, y1, cy: cy / Math.max(n, 1), mask: grow.toDataURL() };
}

function drawDoorArt(cv, g, side, keyX, keyY) {
  const { W, H } = g; cv.width = W; cv.height = H;
  const x = cv.getContext('2d'), u = W / 100;
  x.save(); x.beginPath(); side < 0 ? x.rect(0, 0, keyX, H) : x.rect(keyX, 0, W - keyX, H); x.clip();
  const bg = x.createLinearGradient(g.x0, g.y0, g.x1, g.y1);
  bg.addColorStop(0, '#f1e3e8'); bg.addColorStop(0.45, '#c3b2b9'); bg.addColorStop(0.7, '#e6d6dc'); bg.addColorStop(1, '#b4a3aa');
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  // engraved gothic lattice
  const step = u * 5.4;
  for (const [off, col] of [[0, 'rgba(255,255,255,.55)'], [1.6, 'rgba(70,58,66,.22)']]) {
    x.strokeStyle = col; x.lineWidth = u * 0.18;
    for (let i = -H; i < W + H; i += step) { x.beginPath(); x.moveTo(i + off, 0); x.lineTo(i + H + off, H); x.stroke(); x.beginPath(); x.moveTo(i + off, H); x.lineTo(i + H + off, 0); x.stroke(); }
  }
  const star = (cx, cy, r, a) => { x.fillStyle = `rgba(255,255,255,${a})`; x.beginPath(); x.moveTo(cx, cy - r); x.quadraticCurveTo(cx, cy, cx + r * .9, cy); x.quadraticCurveTo(cx, cy, cx, cy + r); x.quadraticCurveTo(cx, cy, cx - r * .9, cy); x.quadraticCurveTo(cx, cy, cx, cy - r); x.fill(); };
  for (let i = 0; i < W; i += step) for (let j = step / 2; j < H; j += step) star(i + (Math.round(j / step) % 2) * step / 2, j, u * .8, .7);
  // rosette rings round the lock
  for (const [r, w, a] of [[13, .25, .55], [12, .12, .35], [15.5, .14, .4]]) { x.strokeStyle = `rgba(255,255,255,${a})`; x.lineWidth = u * w; x.beginPath(); x.arc(keyX, keyY, r * u, 0, Math.PI * 2); x.stroke(); }
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; x.save(); x.translate(keyX + Math.cos(a) * 14.3 * u, keyY + Math.sin(a) * 14.3 * u); x.rotate(a); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(0, 0, u * .8, u * .35, 0, 0, Math.PI * 2); x.fill(); x.restore(); }
  // escutcheon, split by the seam
  const rx = u * 6.2, ry = u * 9.2;
  x.save(); x.shadowColor = 'rgba(40,30,38,.35)'; x.shadowBlur = u * 1.2; x.shadowOffsetY = u * .4;
  const pg = x.createLinearGradient(keyX - rx, keyY - ry, keyX + rx, keyY + ry); pg.addColorStop(0, '#fbf1f4'); pg.addColorStop(.5, '#d6c3ca'); pg.addColorStop(1, '#f0e2e7');
  x.fillStyle = pg; x.beginPath(); x.ellipse(keyX, keyY, rx, ry, 0, 0, Math.PI * 2); x.fill(); x.restore();
  x.strokeStyle = 'rgba(120,96,108,.55)'; x.lineWidth = u * .25; x.beginPath(); x.ellipse(keyX, keyY, rx * .9, ry * .92, 0, 0, Math.PI * 2); x.stroke();
  for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2; const bx = keyX + Math.cos(a) * rx * .78, by = keyY + Math.sin(a) * ry * .82;
    const bgr = x.createRadialGradient(bx - u * .2, by - u * .2, 0, bx, by, u * .6); bgr.addColorStop(0, '#fff'); bgr.addColorStop(1, '#cdbcc3'); x.fillStyle = bgr; x.beginPath(); x.arc(bx, by, u * .55, 0, Math.PI * 2); x.fill(); }
  const hy = keyY - u * 1.6;
  x.fillStyle = '#0c1117'; x.beginPath(); x.arc(keyX, hy, u * 1.7, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.moveTo(keyX - u * .55, hy + u * .8); x.lineTo(keyX + u * .55, hy + u * .8); x.lineTo(keyX + u * 1.05, hy + u * 5.6); x.lineTo(keyX - u * 1.05, hy + u * 5.6); x.closePath(); x.fill();
  // seam
  x.strokeStyle = 'rgba(40,30,38,.55)'; x.lineWidth = u * .22; x.beginPath(); x.moveTo(keyX, 0); x.lineTo(keyX, H); x.stroke();
  x.restore();
  return hy;
}

// projective transform taking the element's own rectangle onto 4 screen points
function adj(m) { return [m[4] * m[8] - m[5] * m[7], m[2] * m[7] - m[1] * m[8], m[1] * m[5] - m[2] * m[4], m[5] * m[6] - m[3] * m[8], m[0] * m[8] - m[2] * m[6], m[2] * m[3] - m[0] * m[5], m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3]]; }
function mm(a, b) { const c = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { let s = 0; for (let k = 0; k < 3; k++) s += a[3 * i + k] * b[3 * k + j]; c[3 * i + j] = s; } return c; }
function mv(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
function basis(p) { const m = [p[0], p[2], p[4], p[1], p[3], p[5], 1, 1, 1]; const v = mv(adj(m), [p[6], p[7], 1]); return mm(m, [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]]); }
function homography(s, d) { const t = mm(basis(d), adj(basis(s))); for (let i = 0; i < 9; i++) t[i] /= t[8]; return t; }

export function createHeart25({ host, before, src, width = 4.25, centerY = -0.05, z = 0, tint = 0.28, THREE }) {
  if (!document.getElementById('h25-css')) { const s = document.createElement('style'); s.id = 'h25-css'; s.textContent = CSS; document.head.appendChild(s); }
  const el = document.createElement('div'); el.className = 'h25'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div class="h25-room"></div><div class="h25-title"><small></small><b></b></div><div class="h25-depth"></div><div class="h25-cast"></div>
    <div class="h25-doors"><div class="h25-door h25-l"><canvas></canvas><i class="shade"></i><i class="sheen"></i></div><div class="h25-door h25-r"><canvas></canvas><i class="shade"></i><i class="sheen"></i></div></div>
    <img class="h25-frame" alt="" /><div class="h25-tint"></div><div class="h25-glint"></div>`;
  host.insertBefore(el, before);
  const $ = s => el.querySelector(s);
  let g = null, H = 0, T = null, open = 0;
  const v = new THREE.Vector3();

  const ready = loadImage(src).then(img => {
    g = findOpening(img);
    const keyX = (g.x0 + g.x1) / 2, keyY = g.cy - (g.y1 - g.y0) * 0.02;
    const hy = drawDoorArt($('.h25-l canvas'), g, -1, keyX, keyY); drawDoorArt($('.h25-r canvas'), g, 1, keyX, keyY);
    $('.h25-frame').src = src;
    el.style.width = g.W + 'px'; el.style.height = g.H + 'px';
    const S = el.style, maskUrl = `url(${g.mask})`;
    S.setProperty('--kx', keyX + 'px'); S.setProperty('--ky', keyY + 'px'); S.setProperty('--u', g.W / 100 + 'px');
    S.setProperty('--persp', g.W * 1.7 + 'px'); S.setProperty('--seamp', (keyX / g.W) * 100 + '%'); S.setProperty('--tint', tint);
    for (const s of ['.h25-room', '.h25-depth', '.h25-doors', '.h25-cast']) { $(s).style.webkitMaskImage = maskUrl; $(s).style.maskImage = maskUrl; }
    $('.h25-tint').style.webkitMaskImage = `url(${src})`; $('.h25-tint').style.maskImage = `url(${src})`;
    $('.h25-l').style.transformOrigin = `${g.x0}px 50%`; $('.h25-r').style.transformOrigin = `${g.x1}px 50%`;
    $('.h25-l').style.clipPath = `inset(0 ${g.W - keyX}px 0 0)`; $('.h25-r').style.clipPath = `inset(0 0 0 ${keyX}px)`;
    H = width * g.H / g.W;
    setOpen(0);
    el.classList.add('is-ready');
    const toWorld = (px, py) => ({ x: (px / g.W - 0.5) * width, y: centerY + (0.5 - py / g.H) * H });
    return { keyhole: toWorld(keyX, hy), opening: { a: toWorld(g.x0, g.y0), b: toWorld(g.x1, g.y1) }, height: H };
  });

  function setOpen(f) {
    open = f;
    el.style.setProperty('--open', f.toFixed(4));
    el.style.setProperty('--swing', Math.sin(Math.PI * Math.min(1, f * 1.15)).toFixed(4));
    const a = f * 100;
    $('.h25-l').style.transform = `rotateY(${a}deg)`;
    $('.h25-r').style.transform = `rotateY(${-a}deg)`;
  }

  function update(camera, W, Hs) {
    if (!g) return;
    const hw = width / 2, hh = H / 2, pts = [[-hw, hh], [hw, hh], [hw, -hh], [-hw, -hh]], d = [];
    for (const [px, py] of pts) {
      v.set(px, centerY + py, z).applyMatrix4(camera.matrixWorldInverse);
      if (v.z > -0.05) return; // a corner is behind the camera: keep the last pose
      v.applyMatrix4(camera.projectionMatrix);
      d.push((v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * Hs);
    }
    T = homography([0, 0, g.W, 0, g.W, g.H, 0, g.H], d);
    el.style.transform = `matrix3d(${T[0]},${T[3]},0,${T[6]},${T[1]},${T[4]},0,${T[7]},0,0,1,0,${T[2]},${T[5]},0,${T[8]})`;
  }

  const map = (x, y) => { const w = T[6] * x + T[7] * y + T[8]; return [(T[0] * x + T[1] * y + T[2]) / w, (T[3] * x + T[4] * y + T[5]) / w]; };
  return {
    ready,
    update,
    setOpen,
    setTitle(title, numeral) { $('.h25-title small').textContent = `Key ${numeral}`; $('.h25-title b').innerHTML = title.split(' ').map(w => w.replace(/[<&]/g, '')).join('<br>'); },
    flash() { el.classList.add('is-click'); setTimeout(() => el.classList.remove('is-click'), 420); },
    rect() {
      if (!T) return null;
      const [ax, ay] = map(g.x0, g.y0), [bx, by] = map(g.x1, g.y1);
      return { cx: (ax + bx) / 2, cy: (ay + by) / 2, w: Math.abs(bx - ax) };
    },
    dispose() { el.remove(); }
  };
}
