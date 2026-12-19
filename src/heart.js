// Shared heart curve. The 3D frame, the doors, the CSS masks and the page-reveal
// all use this one formula, so every heart on the site has the same silhouette.

export const HEART = {
  S: 0.13,      // world units per formula unit
  CY: 2.5,      // vertical offset that centres the shape on y = 0
  K_IN: 0.8,    // inner opening of the frame, as a fraction of the outer heart
  K_DOOR: 0.815 // doors are a hair larger than the opening so they tuck under the lip
};

export function heartXY(t, k = 1) {
  const s = Math.sin(t);
  const x = 16 * s * s * s;
  const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return [x * HEART.S * k, (y + HEART.CY) * HEART.S * k];
}

export function heartBounds(k = 1) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < 720; i++) {
    const [x, y] = heartXY((i / 720) * Math.PI * 2, k);
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  }
  return { minX, maxX, minY, maxY, w: maxX - minX, h: maxY - minY };
}

// Points spaced evenly by arc length (the formula itself bunches up at the cusps).
export function heartEven(k, count, dense = 900) {
  const pts = [], len = [0];
  for (let i = 0; i <= dense; i++) pts.push(heartXY((i / dense) * Math.PI * 2, k));
  for (let i = 1; i <= dense; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = len[dense], out = [];
  let j = 0;
  for (let n = 0; n < count; n++) {
    const target = (n / count) * total;
    while (len[j + 1] < target) j++;
    const f = (target - len[j]) / (len[j + 1] - len[j] || 1);
    out.push([pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f]);
  }
  return out;
}

let svgCache = null;
export function heartSVG() {
  if (svgCache) return svgCache;
  const b = heartBounds(1);
  const d = [];
  for (let i = 0; i < 240; i++) {
    const [x, y] = heartXY((i / 240) * Math.PI * 2, 1);
    d.push(`${i ? 'L' : 'M'}${(x - b.minX).toFixed(4)} ${(b.maxY - y).toFixed(4)}`);
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${b.w.toFixed(4)} ${b.h.toFixed(4)}" preserveAspectRatio="none"><path d="${d.join('')}Z" fill="#000"/></svg>`;
  svgCache = { uri: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`, ratio: b.w / b.h, bounds: b };
  return svgCache;
}
