// Light snowfall in the room: drifts behind the locket and keys, in front of the curtains.
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const c = document.createElement('canvas');
  c.setAttribute('aria-hidden', 'true');
  // Sits in the room's own layer: above the painted backdrop (z 0, earlier in the page),
  // below the curtains (z 1), the 3D locket and keys (z 3) and all text.
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0';
  const place = () => { const app = document.querySelector('.app'); if (app && app.querySelector('.room')) { app.appendChild(c); return true; } return false; };
  const watch = () => { if (place()) return; const mo = new MutationObserver(() => { if (place()) mo.disconnect(); }); mo.observe(document.body, { childList: true, subtree: true }); };
  if (document.body) watch(); else addEventListener('DOMContentLoaded', watch);

  const x = c.getContext('2d');
  let W = 0, H = 0, dpr = 1, flakes = [];
  const sprite = document.createElement('canvas'); sprite.width = sprite.height = 32;
  { const s = sprite.getContext('2d'), g = s.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.9)'); g.addColorStop(0.7, 'rgba(190,210,226,0.35)'); g.addColorStop(1, 'rgba(190,210,226,0)');
    s.fillStyle = g; s.fillRect(0, 0, 32, 32); }

  const make = (y) => ({ x: Math.random() * W, y: y ?? Math.random() * H, r: 1.2 + Math.random() * 2.6, vy: 14 + Math.random() * 22, sway: 8 + Math.random() * 18, ph: Math.random() * 6.28, a: 0.45 + Math.random() * 0.45 });
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    c.width = W * dpr; c.height = H * dpr;
    const n = Math.round((W * H) / (reduced ? 26000 : 9000));
    flakes = Array.from({ length: Math.min(n, 220) }, () => make());
  }
  resize(); addEventListener('resize', resize);

  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = now / 1000, speed = reduced ? 0.4 : 1;
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.y += f.vy * dt * speed;
      const fx = f.x + Math.sin(t * 0.6 + f.ph) * f.sway;
      if (f.y > H + 6) Object.assign(f, make(-6));
      x.globalAlpha = f.a; x.drawImage(sprite, fx - f.r * 2, f.y - f.r * 2, f.r * 4, f.r * 4);
    }
    x.globalAlpha = 1;
  }
  requestAnimationFrame(frame);
})();
