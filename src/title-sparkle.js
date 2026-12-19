// Sparkle on the "Portfolio" title: as the cursor nears the lettering, a soft shine follows it
// across the metal and small stars twinkle on the letter shapes around the cursor.
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const c = document.createElement('canvas');
  c.setAttribute('aria-hidden', 'true');
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:6';
  const x = c.getContext('2d');
  let W = 0, H = 0, dpr = 1, img = null, wrap = null, pts = [], mx = -999, my = -999, prox = 0, inside = false;
  const resize = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; };

  // star sprite: white core, lavender glow, four long rays
  const S = document.createElement('canvas'); S.width = S.height = 64;
  { const s = S.getContext('2d'), h = 32, g = s.createRadialGradient(h, h, 0, h, h, h * 0.5);
    g.addColorStop(0, '#fff'); g.addColorStop(0.3, 'rgba(226,214,255,.7)'); g.addColorStop(1, 'rgba(226,214,255,0)');
    s.fillStyle = g; s.fillRect(0, 0, 64, 64);
    for (const [len, wid, a] of [[h, 1.5, 0], [h * 0.5, 1, Math.PI / 4]]) for (const r of [0, Math.PI / 2]) {
      s.save(); s.translate(h, h); s.rotate(a + r);
      const lg = s.createLinearGradient(-len, 0, len, 0); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, '#fff'); lg.addColorStop(1, 'rgba(255,255,255,0)');
      s.fillStyle = lg; s.beginPath(); s.moveTo(-len, 0); s.quadraticCurveTo(0, -wid, len, 0); s.quadraticCurveTo(0, wid, -len, 0); s.fill(); s.restore();
    } }

  function sample() {
    const k = document.createElement('canvas'), w = img.naturalWidth, h = img.naturalHeight; k.width = w; k.height = h;
    const kx = k.getContext('2d'); kx.drawImage(img, 0, 0);
    const d = kx.getImageData(0, 0, w, h).data, out = [];
    for (let i = 0; i < 6000 && out.length < 1600; i++) {
      const px = (Math.random() * w) | 0, py = (Math.random() * h) | 0, o = (py * w + px) * 4;
      if (d[o + 3] > 200 && d[o] + d[o + 1] + d[o + 2] > 520) out.push([px / w, py / h]);
    }
    pts = out;
  }

  function attach() {
    img = document.querySelector('.wordmark-img'); wrap = img && img.parentElement;
    if (!img) return false;
    document.body.appendChild(c); resize(); addEventListener('resize', resize);
    if (img.complete && img.naturalWidth) sample(); else img.addEventListener('load', sample, { once: true });
    requestAnimationFrame(frame);
    return true;
  }
  const mo = new MutationObserver(() => { if (attach()) mo.disconnect(); });
  if (!attach()) mo.observe(document.documentElement, { childList: true, subtree: true });

  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; inside = true; }, { passive: true });
  document.addEventListener('mouseleave', () => { inside = false; });

  const stars = [];
  function spawn(r, near) {
    if (!pts.length) return;
    for (let tries = 0; tries < 24; tries++) {
      const p = pts[(Math.random() * pts.length) | 0], sx = r.left + p[0] * r.width, sy = r.top + p[1] * r.height;
      if (!near || Math.hypot(sx - mx, sy - my) < 80) {
        stars.push({ x: sx, y: sy, life: 0, max: 0.45 + Math.random() * 0.5, size: 6 + Math.random() * 10, rot: Math.random() * 0.6 - 0.3 });
        return;
      }
    }
  }

  let last = performance.now(), carry = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    if (!img || !img.isConnected) { const n = document.querySelector('.wordmark-img'); if (n) { img = n; wrap = n.parentElement; } else return; }
    const r = img.getBoundingClientRect();
    const dx = Math.max(r.left - mx, 0, mx - r.right), dy = Math.max(r.top - my, 0, my - r.bottom);
    const target = inside && r.width ? Math.max(0, 1 - Math.hypot(dx, dy) / 130) : 0;
    prox += (target - prox) * Math.min(1, dt * 8);
    if (wrap) {
      wrap.style.setProperty('--shine', prox.toFixed(3));
      wrap.style.setProperty('--sx', (((mx - r.left) / r.width) * 100).toFixed(1) + '%');
      wrap.style.setProperty('--sy', (((my - r.top) / r.height) * 100).toFixed(1) + '%');
    }
    if (prox > 0.02) {
      carry += dt * prox * (reduced ? 6 : 34);
      while (carry >= 1) { carry -= 1; spawn(r, Math.random() < 0.8); }
    }
    for (let i = stars.length - 1; i >= 0; i--) {
      const s = stars[i]; s.life += dt;
      if (s.life >= s.max) { stars.splice(i, 1); continue; }
      const u = s.life / s.max, k = Math.sin(Math.PI * u), sz = s.size * (0.4 + 0.6 * k);
      if (!reduced) s.y -= dt * 6;
      x.globalAlpha = k; x.save(); x.translate(s.x, s.y); x.rotate(s.rot); x.drawImage(S, -sz, -sz, sz * 2, sz * 2); x.restore();
    }
    x.globalAlpha = 1;
  }
})();
