// Interactive lace curtains. The painted curtains stay the source image; each frame they are redrawn
// row by row into a live layer, with every row gathered toward the window edge by a different amount.
// That gives a breeze, a push where the cursor touches the cloth, a grab-and-pull, an elastic return,
// and a stage-curtain sweep while a key unlocks the heart. The rod and the top hem never move.
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ROD = 34;                       // px kept rigid at the top (rod + gathered heading)
  const sides = [];
  let phase = 'select', openTarget = 0, openTimer = 0;
  const ptr = { x: -999, y: -999, px: -999, py: -999, vx: 0, vy: 0, inside: false };

  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function setup() {
    const app = document.querySelector('.app');
    const srcs = app && [...app.querySelectorAll('canvas.curtain')];
    if (!srcs || srcs.length < 2) return false;
    for (const src of srcs) {
      const left = src.classList.contains('curtain--l');
      const live = document.createElement('canvas');
      live.className = 'curtain-live';
      live.setAttribute('aria-hidden', 'true');
      live.style.cssText = `position:fixed;top:0;${left ? 'left' : 'right'}:0;height:100%;z-index:1;pointer-events:none`;
      src.after(live);
      src.style.visibility = 'hidden';
      sides.push({ src, live, x: live.getContext('2d'), left, w: 0, h: 0, dpr: 1,
        push: 0, pushV: 0, pushY: 0, pull: 0, pullV: 0, pullY: 0, grabbing: false, grabX: 0, open: 0, openV: 0, ripple: 0 });
    }
    // follow the page phase: unlocking sweeps the curtains aside, back on the main screen they return
    const watch = new MutationObserver(() => {
      const m = /phase-(\w+)/.exec(app.className); const p = m ? m[1] : 'select';
      if (p === phase) return; phase = p;
      clearTimeout(openTimer);
      if (p === 'unlocking') openTimer = setTimeout(() => { openTarget = 1; }, reduced ? 600 : 1700);
      else if (p === 'open') openTarget = 1;
      else openTarget = 0;
    });
    watch.observe(app, { attributes: true, attributeFilter: ['class'] });
    requestAnimationFrame(frame);
    return true;
  }
  const mo = new MutationObserver(() => { if (setup()) mo.disconnect(); });
  if (!setup()) mo.observe(document.documentElement, { childList: true, subtree: true });

  // the curtain's inner edge at a given height, in screen px from its own window edge
  const reach = s => s.w * 0.86;
  const inCloth = (s, x, y) => y > ROD && y < s.h && (s.left ? x < reach(s) : x > innerWidth - reach(s));
  const depth = (s, x) => s.left ? reach(s) - x : x - (innerWidth - reach(s));

  addEventListener('pointermove', e => {
    ptr.x = e.clientX; ptr.y = e.clientY; ptr.inside = true;
    for (const s of sides) if (s.grabbing) {
      const d = s.left ? s.grabX - e.clientX : e.clientX - s.grabX;   // outward drag is positive
      s.pullTarget = Math.max(-s.w * 0.08, Math.min(s.w * 0.75, d));
      s.pullY = e.clientY;
    }
  }, { passive: true });
  // grab the cloth only where nothing else took the press (keys call preventDefault, buttons are skipped)
  addEventListener('pointerdown', e => {
    if (e.defaultPrevented || phase !== 'select') return;
    const t = e.target;
    if (t && t.closest && t.closest('button, a, input, [role="button"], .overlay')) return;
    for (const s of sides) if (inCloth(s, e.clientX, e.clientY)) {
      s.grabbing = true; s.grabX = e.clientX; s.pullY = e.clientY; s.pullTarget = 0;
    }
  });
  const letGo = () => { for (const s of sides) if (s.grabbing) { s.grabbing = false; s.pullTarget = 0; } };
  addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo); addEventListener('blur', letGo);
  document.addEventListener('mouseleave', () => { ptr.inside = false; });

  function resize(s) {
    const r = s.src.getBoundingClientRect(), dpr = s.src.width / Math.max(1, r.width);
    if (s.live.width !== s.src.width || s.live.height !== s.src.height) { s.live.width = s.src.width; s.live.height = s.src.height; }
    s.live.style.width = r.width + 'px';
    s.w = r.width; s.h = r.height; s.dpr = dpr;
  }

  // damped springs: a touch under-damped, so the cloth overshoots a little on release
  const spring = (s, key, vel, target, k, d, dt) => { s[vel] += ((target - s[key]) * k - s[vel] * d) * dt; s[key] += s[vel] * dt; };

  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.033, (now - last) / 1000); last = now;
    const t = now / 1000;
    ptr.vx += ((ptr.x - ptr.px) / Math.max(dt, 1e-3) - ptr.vx) * 0.2; ptr.vy += ((ptr.y - ptr.py) / Math.max(dt, 1e-3) - ptr.vy) * 0.2;
    ptr.px = ptr.x; ptr.py = ptr.y;
    for (const s of sides) {
      if (!s.src.isConnected) continue;
      resize(s);
      if (!s.w) continue;
      // cursor pushing into the cloth
      const touching = phase === 'select' && ptr.inside && !s.grabbing && inCloth(s, ptr.x, ptr.y);
      const pushTarget = touching ? Math.min(s.w * 0.45, (depth(s, ptr.x) + 24) * 0.75) : 0;
      if (touching) s.pushY += (ptr.y - s.pushY) * Math.min(1, dt * 10);
      spring(s, 'push', 'pushV', pushTarget, 70, 9, dt);
      // moving across the cloth leaves a ripple in the folds
      s.ripple += ((touching ? Math.min(1, Math.hypot(ptr.vx, ptr.vy) / 900) : 0) - s.ripple) * Math.min(1, dt * 4);
      spring(s, 'pull', 'pullV', s.pullTarget || 0, s.grabbing ? 160 : 85, s.grabbing ? 20 : 7, dt);
      spring(s, 'open', 'openV', openTarget, 26, reduced ? 10 : 7.5, dt);
      draw(s, t);
    }
  }

  function draw(s, t) {
    const { x, src, w, h, dpr } = s, W = src.width, H = src.height;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
    x.drawImage(src, 0, 0, W, Math.ceil(ROD * dpr), 0, 0, W, Math.ceil(ROD * dpr)); // rigid rod and heading
    const step = Math.max(2, Math.round(3 * dpr)), sigma = 110, sway = reduced ? 0 : 1;
    const dirX = s.left ? 1 : -1;
    for (let py = Math.ceil(ROD * dpr); py < H; py += step) {
      const y = py / dpr, anchor = smooth(ROD, ROD + 140, y), low = y / h;
      // breeze: a slow travelling wave, stronger toward the hem
      const breeze = sway * anchor * (0.018 + 0.022 * low) * (0.5 + 0.5 * Math.sin(t * 0.55 + y * 0.0045 + (s.left ? 0 : 2.1)))
        + sway * anchor * 0.006 * Math.sin(t * 1.7 + y * 0.02);
      const g = Math.exp(-(((y - s.pushY) / sigma) ** 2));
      const pushPx = s.push * g * anchor;
      const gp = 0.45 + 0.55 * Math.exp(-(((y - s.pullY) / (h * 0.3)) ** 2));
      const pullPx = s.pull * gp * anchor;
      const openPx = s.open * w * 0.6 * anchor * (0.55 + 0.45 * low);
      const ripple = s.ripple * Math.exp(-(((y - s.pushY) / (sigma * 1.6)) ** 2)) * 0.04 * Math.sin((y - s.pushY) * 0.06 - t * 9);
      let k = 1 - breeze - (pushPx + pullPx + openPx) / w + ripple;
      k = Math.max(0.22, Math.min(1.1, k));
      // a little sideways drift so the hem trails the movement
      const drift = (sway * Math.sin(t * 0.8 + y * 0.01) * 2.2 * anchor * low - (s.left ? 1 : -1) * Math.min(0, s.pull) * 0.2 * anchor) * dpr;
      const dw = W * k, dx = s.left ? drift : W - dw + drift * dirX;
      x.drawImage(src, 0, py, W, step, dx, py, dw, step);
    }
  }
})();
