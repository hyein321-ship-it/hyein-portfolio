// Fairy cursor: an original lace-winged fairy built from twinkling glitter,
// with a pink rim and a stream of falling stardust. The wand tip is the pointer.
// Mouse and trackpad only; touch screens keep their usual behaviour.
const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (fine.matches) {
  const SIZE = 64;            // fairy height in CSS px
  const U = SIZE / 64;        // px per drawing unit
  const PAD = 8, R = 3;       // padding (units) and supersampling for the baked layers
  const PINK = '#e8679f', PINK_SOFT = 'rgba(240,140,190,';
  const HOT = { x: 4, y: 4 }; // wand star centre = click point (units)

  const style = document.createElement('style');
  style.textContent = `
    html.fairy-on, html.fairy-on * { cursor: none !important; }
    .fairy-dust { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 1000; }`;
  document.head.appendChild(style);
  const dust = document.createElement('canvas');
  dust.className = 'fairy-dust'; dust.setAttribute('aria-hidden', 'true');
  const mount = () => { document.body.append(dust); document.documentElement.classList.add('fairy-on'); };
  if (document.body) mount(); else addEventListener('DOMContentLoaded', mount);

  /* ── the fairy, as two layers: wings (they flutter) and body ── */
  const WINGS = `
    <path d="M38 27 C33 16 37 5 47 4 C56 3 59 12 53 19 C49 24 43 26 38 27 Z"/>
    <path d="M39 29 C46 28 55 30 57 36 C58 41 52 43 47 40 C43 37 40 33 39 29 Z"/>`;
  const BODY = `
    <path d="M7 7 L24 25" stroke-width="1.4" stroke-linecap="round" fill="none"/>
    <path d="M24 25 C27 27 30 28 33 28" stroke-width="2.6" stroke-linecap="round" fill="none"/>
    <path d="M37 18 C43 18 46 24 44 31 C43 35 46 40 50 43 C45 43 41 38 41 33 C41 28 39 24 37 22 Z"/>
    <circle cx="36" cy="21.5" r="4.6"/>
    <path d="M33 29 C36 27 40 28 41 31 L43 38 C46 43 50 48 55 51 C49 54 41 54 35 51 C37 47 36 42 35 38 C34 35 33 32 33 29 Z"/>
    <path d="M4 -1 Q4.6 3.4 9 4 Q4.6 4.6 4 9 Q3.4 4.6 -1 4 Q3.4 3.4 4 -1 Z"/>`;
  const box = 64 + PAD * 2, px = Math.round(box * U * R);
  const svg = (inner, paint) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-PAD} ${-PAD} ${box} ${box}" width="${px}" height="${px}"><g ${paint}>${inner}</g></svg>`;
  const load = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src); });
  const layer = () => { const c = document.createElement('canvas'); c.width = c.height = px; return c; };

  const fairy = { wings: null, body: null, ptsW: [], ptsB: [] };
  function bake(l, fill, halo) {
    const c = layer(), x = c.getContext('2d');
    x.save(); x.filter = `blur(${3.2 * R}px)`; x.globalAlpha = halo; x.drawImage(l.pink, 0, 0); x.restore(); // soft pink halo
    x.drawImage(l.rim, 0, 0);                                                                                // pink rim
    x.globalAlpha = fill; x.drawImage(l.white, 0, 0); x.globalAlpha = 1;                                      // pale fill
    return c;
  }
  // points inside the silhouette, in CSS px from the layer's top-left
  function sample(img, step, keep) {
    const c = layer(), x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, px, px).data, out = [];
    const s = Math.max(1, Math.round(step * R));
    for (let j = 0; j < px; j += s) for (let i = 0; i < px; i += s) {
      if (d[(j * px + i) * 4 + 3] > 90 && Math.random() < keep) {
        out.push({ x: (i + (Math.random() - 0.5) * s) / R, y: (j + (Math.random() - 0.5) * s) / R, ph: Math.random() * 6.28, sp: 2 + Math.random() * 5, s: 0.8 + Math.random() * 1.4, flare: Math.random() < 0.06 });
      }
    }
    return out;
  }
  (async () => {
    const make = async (inner, rim) => ({
      white: await load(svg(inner, 'fill="#fff" stroke="#fff"')),
      pink: await load(svg(inner, `fill="${PINK}" stroke="${PINK}"`)),
      rim: await load(svg(inner, `fill="none" stroke="${PINK}" stroke-width="${rim}" stroke-linejoin="round"`))
    });
    const w = await make(WINGS, 1.1), b = await make(BODY, 1.3);
    if (!w.white || !b.white) return;
    fairy.wings = bake(w, 0.38, 0.4);
    fairy.body = bake(b, 0.9, 0.7);
    fairy.ptsW = sample(w.white, 1.7, 0.5);
    fairy.ptsB = sample(b.white, 1.5, 0.75);
  })();

  /* ── sprites ── */
  function sprite(size, draw) { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size / 2); return c; }
  const DOT = sprite(32, (x, h) => { const g = x.createRadialGradient(h, h, 0, h, h, h); g.addColorStop(0, '#fff'); g.addColorStop(0.22, '#fff'); g.addColorStop(0.45, PINK_SOFT + '0.55)'); g.addColorStop(1, PINK_SOFT + '0)'); x.fillStyle = g; x.fillRect(0, 0, h * 2, h * 2); });
  const PINKDOT = sprite(32, (x, h) => { const g = x.createRadialGradient(h, h, 0, h, h, h); g.addColorStop(0, '#ffe3f0'); g.addColorStop(0.3, '#f39cc6'); g.addColorStop(1, PINK_SOFT + '0)'); x.fillStyle = g; x.fillRect(0, 0, h * 2, h * 2); });
  const CROSS = sprite(64, (x, h) => {
    const g = x.createRadialGradient(h, h, 0, h, h, h * 0.45); g.addColorStop(0, '#fff'); g.addColorStop(0.35, PINK_SOFT + '0.6)'); g.addColorStop(1, PINK_SOFT + '0)');
    x.fillStyle = g; x.fillRect(0, 0, h * 2, h * 2);
    for (const [len, wid, a] of [[h, 1.6, 0], [h * 0.55, 1.1, Math.PI / 4]]) {
      x.save(); x.translate(h, h); x.rotate(a);
      for (const r of [0, Math.PI / 2]) {
        x.save(); x.rotate(r);
        const lg = x.createLinearGradient(-len, 0, len, 0);
        lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, '#fff'); lg.addColorStop(1, 'rgba(255,255,255,0)');
        x.fillStyle = lg; x.beginPath(); x.moveTo(-len, 0); x.quadraticCurveTo(0, -wid, len, 0); x.quadraticCurveTo(0, wid, -len, 0); x.fill();
        x.restore();
      }
      x.restore();
    }
  });

  /* ── canvas ── */
  const x = dust.getContext('2d');
  let W = 0, H = 0, dpr = 1;
  const resize = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; dust.width = W * dpr; dust.height = H * dpr; };
  resize(); addEventListener('resize', resize);

  /* ── stardust ── */
  const parts = [], MAX = reduced ? 80 : 420;
  let mx = -200, my = -200, lx = -200, ly = -200, vx = 0, tilt = 0, scale = 1, inside = false, hot = false, down = false, drip = 0;
  const lerp = (a, b, t) => a + (b - a) * t;

  function spawn(sx, sy, burst = 0) {
    if (parts.length >= MAX) parts.splice(0, parts.length - MAX + 1);
    const r = Math.random();
    const kind = r < 0.12 ? 'cross' : r < 0.3 ? 'pink' : 'dot';
    const a = Math.random() * Math.PI * 2, sp = burst ? 50 + Math.random() * 150 : Math.random() * 18;
    parts.push({
      x: sx, y: sy,
      vx: Math.cos(a) * sp - vx * 0.03, vy: Math.sin(a) * sp * (burst ? 1 : 0.4) + (burst ? -20 : 8 + Math.random() * 22),
      life: 0, max: (burst ? 0.6 : 0.9) + Math.random() * 1.1,
      size: kind === 'cross' ? 9 + Math.random() * 9 : 2.6 + Math.random() * 3.6,
      kind, tw: Math.random() * 6.28, tws: 10 + Math.random() * 18
    });
  }

  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    mx = e.clientX; my = e.clientY;
    if (!inside) { inside = true; lx = mx; ly = my; }
    const t = e.target;
    hot = !!(t && t.closest && (t.closest('button, a, [role="button"]') || (t.classList && t.classList.contains('stage-canvas') && /grab/.test(t.style.cursor))));
  }, { passive: true });
  addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    down = true;
    for (let i = 0; i < (reduced ? 8 : 26); i++) spawn(mx, my, 1);
  });
  addEventListener('pointerup', () => { down = false; });
  document.addEventListener('mouseleave', () => { inside = false; });
  addEventListener('blur', () => { inside = false; });

  // where dust falls from: mostly the wand, some from the wings and hem
  const SOURCES = [[HOT.x, HOT.y, 0.55], [14, 14, 0.15], [45, 51, 0.15], [50, 22, 0.15]];
  function emitPoint() {
    let r = Math.random(), s = SOURCES[0];
    for (const src of SOURCES) { if ((r -= src[2]) <= 0) { s = src; break; } }
    const ux = (s[0] - HOT.x) * U * scale, uy = (s[1] - HOT.y) * U * scale, c = Math.cos(tilt), sn = Math.sin(tilt);
    return [mx + ux * c - uy * sn + (Math.random() - 0.5) * 8, my + ux * sn + uy * c + (Math.random() - 0.5) * 8];
  }

  function glitter(pts, t, k) {
    const off = -PAD * U;
    for (const p of pts) {
      const tw = Math.pow(Math.max(0, Math.sin(p.ph + t * p.sp)), 3);
      x.globalAlpha = (0.25 + 0.75 * tw) * k;
      const gx = off + p.x, gy = off + p.y;
      if (p.flare && tw > 0.6) { const s = 4 + tw * 5; x.drawImage(CROSS, gx - s, gy - s, s * 2, s * 2); }
      else { const s = p.s * (0.7 + tw * 0.6); x.drawImage(DOT, gx - s, gy - s, s * 2, s * 2); }
    }
    x.globalAlpha = 1;
  }

  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = now / 1000;
    const dist = Math.hypot(mx - lx, my - ly);
    vx = lerp(vx, (mx - lx) / Math.max(dt, 0.001), 0.15);
    tilt = lerp(tilt, Math.max(-0.24, Math.min(0.24, vx * 0.0002)), 0.2);
    scale = lerp(scale, down ? 0.9 : hot ? 1.12 : 1, 0.2);
    if (inside) {
      drip += dist / (reduced ? 24 : 4.5) + dt * (reduced ? 4 : hot ? 46 : 26);
      while (drip >= 1) { drip -= 1; const [sx, sy] = emitPoint(); spawn(sx, sy); }
    }
    lx = mx; ly = my;

    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, W, H);

    // falling stardust, behind the fairy
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life += dt;
      if (p.life >= p.max) { parts.splice(i, 1); continue; }
      p.vx *= Math.exp(-1.8 * dt); p.vy = p.vy * Math.exp(-1.2 * dt) + 34 * dt;
      p.x += p.vx * dt + Math.sin(p.tw + p.life * 3) * 6 * dt; p.y += p.vy * dt;
      const u = p.life / p.max, fade = u < 0.1 ? u / 0.1 : Math.pow(1 - (u - 0.1) / 0.9, 1.3);
      const tw = p.kind === 'cross' ? Math.pow(Math.max(0, Math.sin(p.tw + p.life * p.tws * 0.5)), 2) : 0.55 + 0.45 * Math.sin(p.tw + p.life * p.tws);
      x.globalAlpha = Math.max(0, fade * tw);
      const s = p.size * (p.kind === 'cross' ? 0.6 + tw * 0.6 : 1), img = p.kind === 'cross' ? CROSS : p.kind === 'pink' ? PINKDOT : DOT;
      x.drawImage(img, p.x - s, p.y - s, s * 2, s * 2);
    }
    x.globalAlpha = 1;

    // the fairy
    if (inside && fairy.body) {
      const bob = reduced ? 0 : Math.sin(t * 2.4) * 0.8;
      x.translate(mx, my + bob); x.rotate(tilt); x.scale(scale, scale); x.translate(-HOT.x * U, -HOT.y * U);
      const off = -PAD * U, sz = box * U;
      const flap = reduced ? 1 : 0.78 + 0.22 * Math.abs(Math.sin(t * 13));
      x.save();
      x.translate(38 * U, 28 * U); x.scale(flap, 0.94 + flap * 0.06); x.translate(-38 * U, -28 * U);
      x.drawImage(fairy.wings, off, off, sz, sz);
      glitter(fairy.ptsW, t, 0.8);
      x.restore();
      x.drawImage(fairy.body, off, off, sz, sz);
      glitter(fairy.ptsB, t, 1);
      const f = 0.6 + 0.4 * Math.sin(t * (hot ? 14 : 5)), fs = (hot ? 16 : 12) * f;
      x.globalAlpha = 0.9; x.drawImage(CROSS, HOT.x * U - fs, HOT.y * U - fs, fs * 2, fs * 2); x.globalAlpha = 1;
    }
  }
  requestAnimationFrame(frame);
}
