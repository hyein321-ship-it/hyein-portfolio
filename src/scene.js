// The locket: a heart frame with double doors and a lock, three silver keys,
// and the drag → magnet → insert → turn → open choreography.
import * as THREE from 'three';
import { HEART, heartXY, heartEven } from './heart.js';
import { createHeart25 } from './heart25.js';

const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const damp = (k, dt) => 1 - Math.exp(-k * dt);
const E = {
  inOutCubic: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  inOutQuint: t => (t < 0.5 ? 16 * t ** 5 : 1 - Math.pow(-2 * t + 2, 5) / 2),
  outCubic: t => 1 - Math.pow(1 - t, 3),
  inCubic: t => t * t * t,
  outBack: (t, s = 1.4) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2)
};

/* ───────────────────────── materials & light ───────────────────────── */

function rng(seed) { return () => ((seed = Math.imul(seed ^ (seed >>> 15), 1 | seed) + 0x6d2b79f5 | 0), ((seed ^ (seed >>> 7)) >>> 0) / 4294967296); }

function wearTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'), id = x.createImageData(256, 256), r = rng(11);
  for (let i = 0; i < id.data.length; i += 4) { const v = 175 + r() * 80; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
  x.putImageData(id, 0, 0);
  x.lineWidth = 0.7;
  for (let i = 0; i < 140; i++) {
    x.strokeStyle = `rgba(${r() > 0.5 ? 255 : 120},${r() > 0.5 ? 255 : 120},${r() > 0.5 ? 255 : 120},0.35)`;
    const px = r() * 256, py = r() * 256, a = r() * TAU, l = 6 + r() * 30;
    x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

function makeMaterials() {
  const wear = wearTexture();
  const metal = (color, roughness, extra = {}) => new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness, roughnessMap: wear, envMapIntensity: 1, ...extra });
  return {
    wear,
    frame: metal(0xe3d4de, 0.07, { vertexColors: true, roughnessMap: null, clearcoat: 1, clearcoatRoughness: 0.015 }),   // polished sterling, cool pink
    antique: metal(0xe8dbe4, 0.06, { roughnessMap: null, clearcoat: 0.9, clearcoatRoughness: 0.02 }),
    polished: metal(0xeee5ec, 0.035, { roughnessMap: null, clearcoat: 0.9, clearcoatRoughness: 0.015 }),
    satin: metal(0xdde1e5, 0.2),
    chrome: metal(0xf0f2f5, 0.07, { roughnessMap: null }),
    plate: metal(0xf0d4dc, 0.09, { clearcoat: 0.5, clearcoatRoughness: 0.05, emissive: new THREE.Color(0x9cc6de), emissiveIntensity: 0 }),
    pearl: new THREE.MeshPhysicalMaterial({ color: 0xf3f5f7, metalness: 0, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.06, iridescence: 0.6, iridescenceIOR: 1.35, sheen: 0.5, sheenColor: new THREE.Color(0xcfe6f3), envMapIntensity: 1.25 }),
    opal: new THREE.MeshPhysicalMaterial({ color: 0xf4f8ff, metalness: 0, roughness: 0.03, ior: 2.2, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.8, iridescenceThicknessRange: [180, 620], envMapIntensity: 2.4 }),
    void: new THREE.MeshBasicMaterial({ color: 0x0c1117 })
  };
}

// A jewellery-photography light tent baked into an environment map:
// bright soft boxes, an ice-blue strip, and black cards so the silver has edges.
function buildEnvironment(renderer) {
  const s = new THREE.Scene();
  const geo = new THREE.SphereGeometry(20, 64, 32), pos = geo.attributes.position, col = [];
  const top = new THREE.Color('#f5f9fc'), mid = new THREE.Color('#c6d6e2'), low = new THREE.Color('#3e4752'), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 20;
    if (y > 0) c.copy(mid).lerp(top, Math.pow(y, 0.6)); else c.copy(mid).lerp(low, Math.pow(-y, 0.7));
    col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  s.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const card = (w, h, x, y, z, color, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  card(16, 3, 0, 12, 4, '#ffffff', 4.2);
  card(3, 13, -12, 2, 7, '#ffffff', 2.8);
  card(2.2, 11, 11, 1, 8, '#d7ebf7', 3.4);
  card(9, 6, 0, 3, -14, '#e8f2f9', 1.7);
  card(7, 3, 0, -3, 13, '#ffffff', 1.3);
  card(5, 13, -14, 0, -6, '#0e1216', 1);
  card(5, 13, 14, -1, -4, '#0e1216', 1);
  card(18, 2.4, 0, -11, 2, '#1b2128', 1);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(s, 0.035).texture;
  pm.dispose();
  return tex;
}

// Keys only: a darker, higher-contrast light tent so they read as polished sterling silver.
function buildKeyEnvironment(renderer) {
  const s = new THREE.Scene();
  const geo = new THREE.SphereGeometry(20, 64, 32), pos = geo.attributes.position, col = [];
  const top = new THREE.Color('#ffffff'), mid = new THREE.Color('#5f6a75'), low = new THREE.Color('#101317'), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 20;
    if (y > 0) c.copy(mid).lerp(top, Math.pow(y, 0.8)); else c.copy(mid).lerp(low, Math.pow(-y, 0.5));
    col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  s.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const card = (w, h, x, y, z, color, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  card(18, 2.2, 0, 12, 3, '#ffffff', 6);
  card(1.6, 14, -11, 1, 9, '#ffffff', 4.5);
  card(1.4, 12, 10, 0, 10, '#e2f0fa', 4);
  card(22, 9, 0, -3, 15, '#14181d', 1);       // dark card behind the viewer: gives flat faces their depth
  card(22, 0.7, 0, 1.6, 14.6, '#ffffff', 5);  // thin highlight line across it
  card(0.6, 9, 4.5, -3, 14.6, '#dfeefa', 3.5);
  card(6, 16, -15, 0, -2, '#06080a', 1);
  card(6, 16, 15, 0, 0, '#06080a', 1);
  card(4, 16, 0, 0, -16, '#0a0d10', 1);
  card(20, 3, 0, -12, 4, '#0b0e11', 1);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(s, 0.02).texture;
  pm.dispose();
  return tex;
}

/* ───────────────────────── geometry helpers ───────────────────────── */

const mirror = pts => pts.map(([x, y, z]) => [-x, y, z]);

// lead-in points, then an inward spiral around centre c ending at radius r1
function scroll(lead, c, r1, turns, dir, z0 = 0, z1 = 0, n = 44) {
  const last = lead[lead.length - 1];
  const r0 = Math.hypot(last[0] - c[0], last[1] - c[1]);
  const a0 = Math.atan2(last[1] - c[1], last[0] - c[0]);
  const pts = lead.slice(0, -1).map(p => [p[0], p[1], p[2] ?? z0]);
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = a0 + dir * u * turns * TAU, r = lerp(r0, r1, Math.pow(u, 0.9));
    pts.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, lerp(z0, z1, u)]);
  }
  return pts;
}

function tube(pts, r, mat, { closed = false, endBall = 1.55, startBall = 0, seg: segs } = {}) {
  const g = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2] || 0)), closed, 'centripetal');
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, segs || Math.max(48, pts.length * 5), r, 12, closed), mat));
  if (!closed) {
    if (endBall) g.add(ball(r * endBall, curve.getPoint(1), mat));
    if (startBall) g.add(ball(r * startBall, curve.getPoint(0), mat));
  }
  return g;
}

function ball(r, p, mat) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat);
  if (Array.isArray(p)) m.position.set(p[0], p[1], p[2] || 0); else m.position.copy(p);
  return m;
}

function lathe(profile, mat, segs = 40) {
  const pts = profile.slice().sort((a, b) => a[1] - b[1]).map(([r, y]) => new THREE.Vector2(Math.max(r, 1e-4), y));
  return new THREE.Mesh(new THREE.LatheGeometry(pts, segs), mat);
}

function extrude(pts, depth, mat, bevel = 0.008) {
  const shape = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 6 });
  g.translate(0, 0, -depth / 2);
  return new THREE.Mesh(g, mat);
}

function torus(R, r, pos, mat, rotY = 0) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(R, r, 14, 48), mat);
  m.position.set(pos[0], pos[1], pos[2] || 0); m.rotation.y = rotY; return m;
}

/* ───────────────────────── the heart locket ───────────────────────── */

// Carved picture-frame moulding swept between the inner and outer heart.
function frameBody(mat) {
  const ctrl = [[0, -0.07], [0.012, 0.04], [0.04, 0.12], [0.075, 0.15], [0.11, 0.135], [0.16, 0.1], [0.26, 0.075], [0.4, 0.07], [0.55, 0.085], [0.68, 0.12], [0.78, 0.17], [0.85, 0.215], [0.9, 0.232], [0.94, 0.21], [0.975, 0.13], [0.995, 0.03], [1.0, -0.15]];
  const prof = new THREE.SplineCurve(ctrl.map(p => new THREE.Vector2(p[0], p[1]))).getSpacedPoints(130);
  const M = prof.length, N = 360;
  const shade = prof.map((p, j) => {
    if (j === 0 || j === M - 1) return 0.5;
    const curv = prof[j - 1].y + prof[j + 1].y - 2 * p.y;
    return clamp(1 - Math.max(0, curv) * 230, 0.3, 1);
  });
  const pos = new Float32Array(N * M * 3), uv = new Float32Array(N * M * 2), col = new Float32Array(N * M * 3);
  for (let i = 0; i < N; i++) {
    const t = (i / N) * TAU;
    for (let j = 0; j < M; j++) {
      const k = HEART.K_IN + (1 - HEART.K_IN) * clamp(prof[j].x);
      const [x, y] = heartXY(t, k), n = i * M + j;
      pos.set([x, y, prof[j].y], n * 3);
      uv.set([(i / N) * 12, (j / M) * 1.5], n * 2);
      col.set([shade[j], shade[j], shade[j] * 1.02], n * 3);
    }
  }
  const idx = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < M - 1; j++) {
    const a = i * M + j, b = ((i + 1) % N) * M + j;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const probe = (Math.round(N / 4) * M + Math.round(M * 0.55)) * 3 + 2;
  if (g.attributes.normal.array[probe] < 0) {
    for (let i = 0; i < idx.length; i += 3) { const s = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = s; }
    g.setIndex(idx); g.computeVertexNormals();
  }
  return { mesh: new THREE.Mesh(g, mat), profileAt: u => { const p = prof.reduce((best, q) => (Math.abs(q.x - u) < Math.abs(best.x - u) ? q : best)); return p.y; } };
}

function beadRing(points, r, z, mat) {
  const geo = new THREE.SphereGeometry(r, 16, 12);
  const im = new THREE.InstancedMesh(geo, mat, points.length), m = new THREE.Matrix4();
  points.forEach(([x, y, zz], i) => { m.makeTranslation(x, y, zz ?? z); im.setMatrixAt(i, m); });
  return im;
}

function rose(c, z, R, M) {
  const g = new THREE.Group();
  g.add(tube(scroll([[c[0] + R, c[1]], [c[0] + R * 0.99, c[1] + 0.001]], c, R * 0.12, 2.3, 1, z, z + R * 0.75), R * 0.2, M.polished, { endBall: 1.8 }));
  g.add(ball(R * 0.22, [c[0], c[1], z + R * 0.8], M.pearl));
  return g;
}

function leaf(x, y, z, rot, s, mat) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), mat);
  m.scale.set(s, s * 0.38, s * 0.22); m.position.set(x, y, z); m.rotation.z = rot; return m;
}

// scallop shell: ribs fanning from a hinge bead
function fanShell(c, z, s, ang, M) {
  const g = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const a = ang + (i - 3) * 0.27;
    g.add(tube([[c[0], c[1], z], [c[0] + Math.cos(a) * s * 0.55, c[1] + Math.sin(a) * s * 0.55, z + s * 0.28], [c[0] + Math.cos(a) * s, c[1] + Math.sin(a) * s, z + 0.012]], s * 0.1, M.polished, { endBall: 1.35 }));
  }
  g.add(ball(s * 0.22, [c[0], c[1], z + 0.01], M.antique));
  return g;
}

// fleur-de-lis: spear petal, two curled side petals, a band and a short tail; dir 1 points up, -1 down
function fleur(cx, cy, z, s, dir, M, gem = false) {
  const g = new THREE.Group(), half = [];
  for (let i = 0; i <= 24; i++) { const u = i / 24; half.push([Math.sin(Math.PI * Math.pow(u, 0.75)) * 0.2 * s * (1 - 0.35 * u), 0.08 * s + u * 0.85 * s]); }
  const outline = half.concat(half.slice(1, -1).reverse().map(([w, y]) => [-w, y]));
  if (gem && M.diamond) {
    // a faceted pear-cut diamond in a fine silver bezel, in place of the centre petal
    const stone = new THREE.Mesh(new THREE.LatheGeometry([[0, 0.07], [0.06, 0.11], [0.11, 0.2], [0.145, 0.31], [0.158, 0.42], [0.15, 0.53], [0.125, 0.65], [0.09, 0.76], [0.05, 0.86], [0, 0.95]].map(([r, y]) => new THREE.Vector2(r * s, y * s)), 12), M.diamond);
    stone.scale.set(1.45, 1, 0.62); stone.position.set(0, -0.1 * s, 0.06 * s); g.add(stone);
    M.gemAnchor = new THREE.Vector3(cx, cy + 0.4 * s * dir, z + 0.07 * s);
    const rim = []; for (let i = 0; i <= 40; i++) { const u = i / 40, y = (0.07 + 0.88 * u - 0.1) * s, r = Math.sin(Math.PI * Math.pow(u, 0.8)) * 0.158 * 1.45 * s; rim.push([r, y, 0.045 * s]); }
    g.add(tube(rim.concat(mirror(rim).reverse().slice(1)), 0.011 * s, M.polished, { endBall: 0 }));
    for (const [px, py] of [[0, 0.85], [0.222, 0.3], [-0.222, 0.3], [0, -0.03]]) g.add(ball(0.022 * s, [px * s, py * s, 0.07 * s], M.polished));
  } else {
    const petal = extrude(outline, 0.07 * s, M.antique, 0.02 * s); petal.position.z = 0.02 * s; g.add(petal);
    g.add(tube([[0, 0.12 * s, 0.07 * s], [0, 0.5 * s, 0.075 * s], [0, 0.85 * s, 0.05 * s]], 0.012 * s, M.polished, { endBall: 0 }));
  }
  const side = scroll([[0.05 * s, 0.06 * s], [0.18 * s, 0.2 * s], [0.34 * s, 0.32 * s]], [0.36 * s, 0.17 * s], 0.025 * s, 0.95, -1, 0.02 * s, 0.06 * s);
  g.add(tube(side, 0.045 * s, M.polished), tube(mirror(side), 0.045 * s, M.polished));
  g.add(tube([[-0.17 * s, 0.05 * s, 0.05 * s], [0, 0.04 * s, 0.08 * s], [0.17 * s, 0.05 * s, 0.05 * s]], 0.035 * s, M.antique, { endBall: 1.3, startBall: 1.3 }));
  g.add(ball(0.05 * s, [0, 0.05 * s, 0.09 * s], M.polished));
  const tail = scroll([[0.03 * s, -0.02 * s], [0.12 * s, -0.12 * s]], [0.2 * s, -0.08 * s], 0.02 * s, 0.85, 1, 0.03 * s, 0.05 * s);
  g.add(tube(tail, 0.03 * s, M.polished), tube(mirror(tail), 0.03 * s, M.polished));
  const tip = lathe([[0, -0.36 * s], [0.03 * s, -0.3 * s], [0.06 * s, -0.18 * s], [0.045 * s, -0.08 * s], [0.02 * s, -0.02 * s], [0, 0]], M.antique);
  tip.position.z = 0.04 * s; g.add(tip);
  g.position.set(cx, cy, z); if (dir < 0) g.rotation.z = Math.PI;
  return g;
}

function frameOrnaments(M) {
  const g = new THREE.Group(), Z = 0.27;
  // crest over the cleft
  const crest = scroll([[0.0, 0.84], [0.06, 0.89], [0.126, 1.0]], [0.2, 1.13], 0.026, 1.05, 1, Z, Z + 0.06);
  g.add(tube(crest, 0.026, M.polished), tube(mirror(crest), 0.026, M.polished));
  for (const sx of [1, -1]) {
  }
  // roses on the lobes
  for (const sx of [1, -1]) {
    const cx = 0.593 * sx, cy = 1.626;
    // tip scrolls
    const tip = scroll([[0, -1.64], [0.06 * sx, -1.56]], [0.12 * sx, -1.47], 0.016, 0.95, sx, Z - 0.03, Z);
    g.add(tube(tip, 0.018, M.polished));
  }
  // carved shells at the tip and under the cleft
  const shell = (cx, cy, z, size, dir) => {
    const sg = new THREE.Group(), tips = [];
    for (let i = 0; i <= 6; i++) {
      const a = -Math.PI / 2 * dir + (i / 6 - 0.5) * 2.2, ex = cx + Math.cos(a) * size, ey = cy + Math.sin(a) * size;
      tips.push([ex, ey, z + 0.01]);
      sg.add(tube([[cx, cy, z + 0.03], [cx + Math.cos(a) * size * 0.55, cy + Math.sin(a) * size * 0.55, z + 0.035], [ex, ey, z + 0.01]], 0.011, M.polished, { endBall: 1.3 }));
    }
    sg.add(tube(tips, 0.008, M.polished, { endBall: 0 }), ball(0.022, [cx, cy, z + 0.03], M.polished));
    return sg;
  };
  g.add(fleur(0, 0.96, Z + 0.06, 0.62, 1, M, true), fleur(0, -1.6, Z - 0.02, 0.32, -1, M), fleur(0, 0.76, Z + 0.02, 0.2, -1, M));
  // leafy scrolls flanking the fleur-de-lis along the top
  for (const sx of [1, -1]) {
    const big = scroll([[0.17 * sx, 1.22], [0.3 * sx, 1.38], [0.44 * sx, 1.49]], [0.5 * sx, 1.41], 0.016, 1.05, -sx, Z + 0.02, Z + 0.07);
    const small = scroll([[0.53 * sx, 1.6], [0.63 * sx, 1.65]], [0.69 * sx, 1.58], 0.012, 0.95, -sx, Z + 0.01, Z + 0.05);
    g.add(tube(big, 0.028, M.polished), tube(small, 0.02, M.polished), ball(0.022, [0.42 * sx, 1.58, Z + 0.04], M.polished));
  }
  // pendant
  g.add(torus(0.05, 0.014, [0, -1.99, 0.02], M.polished));
  g.add(ball(0.03, [0, -2.08, 0.02], M.pearl));
  const drop = lathe([[0, -0.34], [0.03, -0.31], [0.07, -0.24], [0.086, -0.16], [0.07, -0.08], [0.04, -0.03], [0.02, 0], [0, 0.012]], M.antique);
  drop.position.set(0, -2.11, 0.02); g.add(drop);
  g.add(ball(0.04, [0, -2.49, 0.02], M.polished));
  return g;
}

function doorTexture(art) {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d');
  const P = (hx, hy) => [(hx / 3.5 + 0.5) * S, (0.5 - hy / 3.5) * S];
  const g = x.createLinearGradient(0, 0, S, S);
  g.addColorStop(0, '#e6ebf0'); g.addColorStop(0.5, '#bec7d0'); g.addColorStop(1, '#d9dfe5');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  // gothic lattice, engraved (light edge + dark edge)
  for (const [off, colr] of [[0, 'rgba(255,255,255,0.55)'], [2, 'rgba(60,72,86,0.22)']]) {
    x.strokeStyle = colr; x.lineWidth = 1.6;
    for (let i = -S; i < 2 * S; i += 58) {
      x.beginPath(); x.moveTo(i + off, 0); x.lineTo(i + S + off, S); x.stroke();
      x.beginPath(); x.moveTo(i + off, S); x.lineTo(i + S + off, 0); x.stroke();
    }
  }
  // lattice rivets with four-point glints
  const star = (cx, cy, r, a) => {
    x.fillStyle = `rgba(255,255,255,${a})`;
    x.beginPath(); x.moveTo(cx, cy - r); x.quadraticCurveTo(cx, cy, cx + r * 0.9, cy); x.quadraticCurveTo(cx, cy, cx, cy + r); x.quadraticCurveTo(cx, cy, cx - r * 0.9, cy); x.quadraticCurveTo(cx, cy, cx, cy - r); x.fill();
  };
  for (let i = 0; i < S; i += 58) for (let j = 29; j < S; j += 58) star(i + 29 * ((j / 58) % 2), j, 9, 0.75);
  // beaded engraved borders following the heart
  for (const [k, w, a] of [[0.76, 3, 0.75], [0.715, 1.4, 0.55]]) {
    x.strokeStyle = `rgba(255,255,255,${a})`; x.lineWidth = w; x.beginPath();
    for (let i = 0; i <= 400; i++) { const [px, py] = P(...heartXY((i / 400) * TAU, k)); i ? x.lineTo(px, py) : x.moveTo(px, py); }
    x.stroke();
  }
  heartEven(0.738, 120).forEach(([hx, hy]) => {
    const [px, py] = P(hx, hy);
    x.fillStyle = 'rgba(50,62,76,0.35)'; x.beginPath(); x.arc(px + 1.4, py + 1.4, 4.2, 0, TAU); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.9)'; x.beginPath(); x.arc(px, py, 4, 0, TAU); x.fill();
  });
  // rosette engraved round the lock
  const [cx, cy] = P(0, 0.04);
  for (const [r, w, a] of [[150, 2, 0.6], [138, 1, 0.4], [176, 1.2, 0.45]]) { x.strokeStyle = `rgba(255,255,255,${a})`; x.lineWidth = w; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.stroke(); }
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU;
    x.save(); x.translate(cx + Math.cos(a) * 163, cy + Math.sin(a) * 163); x.rotate(a);
    x.fillStyle = 'rgba(255,255,255,0.6)'; x.beginPath(); x.ellipse(0, 0, 9, 4, 0, 0, TAU); x.fill(); x.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(1 / 3.5, 1 / 3.5); t.offset.set(0.5, 0.5);
  t.anisotropy = 4;
  if (art) new THREE.TextureLoader().load(art, img => { x.globalAlpha = 0.85; x.drawImage(img.image, 0, 0, S, S); t.needsUpdate = true; });
  return t;
}

function halfHeartShape(k, side) {
  const pts = [];
  for (let i = 0; i <= 160; i++) { const [x, y] = heartXY((i / 160) * Math.PI, k); pts.push(new THREE.Vector2(side * (x + 0.004), y)); }
  return new THREE.Shape(pts);
}

// Escutcheon split down the seam; each half rides on its own door.
function plateHalf(side) {
  const rx = 0.24, ry = 0.36, pts = [];
  for (let i = 0; i <= 48; i++) { const a = Math.PI / 2 - (i / 48) * Math.PI; pts.push([rx * Math.cos(a), ry * Math.sin(a)]); }
  pts.push([0, -0.2], [0.035, -0.2], [0.02, 0.018]);
  const a0 = Math.atan2(0.018 - 0.08, 0.02);
  for (let i = 1; i <= 20; i++) { const a = lerp(a0, Math.PI / 2, i / 20); pts.push([0.065 * Math.cos(a), 0.08 + 0.065 * Math.sin(a)]); }
  return pts.map(([x, y]) => [side * (x + 0.004), y]);
}
function keyholeHalf(side) {
  const pts = [[0, -0.2], [0.035, -0.2], [0.02, 0.018]];
  const a0 = Math.atan2(0.018 - 0.08, 0.02);
  for (let i = 1; i <= 20; i++) { const a = lerp(a0, Math.PI / 2, i / 20); pts.push([0.065 * Math.cos(a), 0.08 + 0.065 * Math.sin(a)]); }
  return pts.map(([x, y]) => [side * x, y]);
}

const PLATE_SCALE = 1.2, DOOR_FRONT = -0.1, KY = 0.0;

function contactShade(group, M) {
  const shadedMats = new Map(), v = new THREE.Vector3();
  const shaded = m => { if (!shadedMats.has(m)) { const c = m.clone(); c.vertexColors = true; shadedMats.set(m, c); } return shadedMats.get(m); };
  group.updateMatrixWorld(true);
  group.traverse(o => {
    if (!o.isMesh || (o.material !== M.antique && o.material !== M.polished)) return;
    const pos = o.geometry.attributes.position, zs = new Float32Array(pos.count);
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < pos.count; i++) { const z = v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld).z; zs[i] = z; lo = Math.min(lo, z); hi = Math.max(hi, z); }
    const span = Math.max(hi - lo, 0.02) * 0.7, col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) { const c = 0.4 + 0.6 * smooth(0, 1, (zs[i] - lo) / span); col[i * 3] = c; col[i * 3 + 1] = c; col[i * 3 + 2] = c * 1.01; }
    o.geometry.setAttribute('color', new THREE.BufferAttribute(col, 3));
    o.material = shaded(o.material);
  });
  return group;
}

function buildHeart(M, doorArt) {
  const group = new THREE.Group();
  const body = frameBody(M.frame);
  group.add(body.mesh);
  group.add(beadRing(heartEven(0.958, 96), 0.03, 0.245, M.polished));
  group.add(beadRing(heartEven(0.822, 230), 0.011, 0.155, M.polished));
  group.add(contactShade(frameOrnaments(M), M));

  // Everything behind the opening is drawn only through it: a stencil cut in the heart's shape.
  const openingPts = []; for (let i = 0; i < 240; i++) { const [x, y] = heartXY((i / 240) * TAU, HEART.K_IN + 0.004); openingPts.push(new THREE.Vector2(x, y)); }
  const stencilMask = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(openingPts)), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp }));
  stencilMask.position.z = 0.02; stencilMask.renderOrder = -10; group.add(stencilMask);
  const inside = m => { const c = m.clone(); Object.assign(c, { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc, stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp, stencilZPass: THREE.KeepStencilOp }); return c; };
  const plateMat = inside(M.plate), pearlIn = inside(M.pearl), voidIn = inside(M.void);
  const tex = doorTexture(doorArt);
  const doorMat = inside(new THREE.MeshPhysicalMaterial({ map: tex, bumpMap: tex, bumpScale: 3, color: 0xf3d3dc, metalness: 0.95, roughness: 0.18, clearcoat: 0.45, clearcoatRoughness: 0.08, envMapIntensity: 1.1 }));
  const hinge = 16 * HEART.S * HEART.K_DOOR;
  const doors = [1, -1].map(side => {
    const geo = new THREE.ExtrudeGeometry(halfHeartShape(HEART.K_DOOR, side), { depth: 0.04, bevelEnabled: false, curveSegments: 1 });
    geo.translate(-side * hinge, 0, DOOR_FRONT - 0.04);
    const pivot = new THREE.Group(); pivot.position.x = side * hinge;
    pivot.add(new THREE.Mesh(geo, doorMat));
    // lock half
    const lock = new THREE.Group(); lock.position.set(-side * hinge, KY, DOOR_FRONT); lock.scale.setScalar(PLATE_SCALE);
    const plate = extrude(plateHalf(side), 0.035, plateMat, 0.012); plate.position.z = 0.0295; lock.add(plate);
    const hole = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(keyholeHalf(side).map(([a, b]) => new THREE.Vector2(a, b)))), voidIn);
    hole.position.z = 0.003; lock.add(hole);
    const beads = [];
    for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU + 0.05; const bx = 0.205 * Math.cos(a), by = 0.315 * Math.sin(a); if (Math.sign(bx) === side) beads.push([bx, by, 0.066]); }
    lock.add(beadRing(beads, 0.016, 0, pearlIn));
    if (side === 1) lock.add(ball(0.03, [0.004, 0.39, 0.05], pearlIn));
    pivot.traverse(o => { o.renderOrder = 1; });
    pivot.add(lock);
    group.add(pivot);
    return { pivot, side };
  });

  // the room behind the doors
  const cc = document.createElement('canvas'); cc.width = cc.height = 1024;
  const chamberTex = new THREE.CanvasTexture(cc); chamberTex.colorSpace = THREE.SRGBColorSpace;
  const chamber = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), inside(new THREE.MeshBasicMaterial({ map: chamberTex })));
  chamber.renderOrder = 1;
  chamber.position.z = -2.4; chamber.visible = false; group.add(chamber);
  const drawChamber = (title, numeral) => {
    const x = cc.getContext('2d'), S = 1024;
    const g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S * 0.5);
    g.addColorStop(0, '#f4f9fc'); g.addColorStop(0.35, '#d8e8f2'); g.addColorStop(1, '#9fb1c0');
    x.fillStyle = g; x.fillRect(0, 0, S, S);
    x.fillStyle = 'rgba(120,150,175,0.28)';
    for (let i = 0; i < S; i += 7) for (let j = (i / 7) % 2 ? 3 : 0; j < S; j += 7) x.fillRect(i, j, 1.2, 1.2);
    x.textAlign = 'center'; x.fillStyle = '#1b2129';
    x.font = 'italic 500 22px "Bodoni Moda", Georgia, serif';
    x.fillText(`Key ${numeral}`, S / 2, S / 2 - 96);
    x.font = '70px "Jacquard 24", Georgia, serif';
    const words = title.split(' ');
    words.forEach((w, i) => x.fillText(w, S / 2, S / 2 - 8 + i * 62 - (words.length - 1) * 20));
    chamberTex.needsUpdate = true;
  };
  return { group, doors, drawChamber, chamber, plateMat };
}

/* ───────────────────────── the keys ───────────────────────── */

function keyCouronne(M) { // crowned bow, after an antique skeleton key
  const g = new THREE.Group(), m = M.antique;
  const side = scroll([[0, 0.05], [-0.1, 0.085], [-0.21, 0.18], [-0.3, 0.33]], [-0.18, 0.49], 0.03, 1.1, -1, 0, 0.01);
  g.add(tube(side, 0.03, m), tube(mirror(side), 0.03, m));
  g.add(tube([[-0.16, 0.27], [-0.08, 0.245], [0, 0.24], [0.08, 0.245], [0.16, 0.27]], 0.018, m, { endBall: 1.2 }));
  g.add(tube([[-0.06, 0.25], [-0.055, 0.34], [-0.03, 0.42], [0, 0.455], [0.03, 0.42], [0.055, 0.34], [0.06, 0.25]], 0.016, m, { endBall: 0 }));
  const arch = [[-0.16, 0.27], [-0.16, 0.33], [-0.13, 0.37], [-0.09, 0.35], [-0.07, 0.29]];
  g.add(tube(arch, 0.014, m, { endBall: 0 }), tube(mirror(arch), 0.014, m, { endBall: 0 }));
  g.add(ball(0.026, [0, 0.48, 0], M.polished), ball(0.019, [-0.13, 0.385, 0], M.polished), ball(0.019, [0.13, 0.385, 0], M.polished));
  for (let i = -3; i <= 3; i++) g.add(ball(0.012, [i * 0.04, 0.222, 0.01], M.polished));
  g.add(ball(0.05, [0, 0.69, 0], M.opal), torus(0.056, 0.012, [0, 0.69, 0], M.polished), torus(0.05, 0.014, [0, 0.8, 0], m, Math.PI / 2));
  const tie = [[-0.05, 0.7], [-0.1, 0.715], [-0.14, 0.69], [-0.15, 0.65]];
  g.add(tube(tie, 0.014, m), tube(mirror(tie), 0.014, m));
  const fl = scroll([[0, 0.06], [-0.05, 0.1]], [-0.06, 0.15], 0.01, 0.9, -1);
  g.add(tube(fl, 0.016, m), tube(mirror(fl), 0.016, m));
  g.add(lathe([[0, 0.065], [0.05, 0.06], [0.07, 0.03], [0.07, 0.0], [0.05, -0.02], [0.045, -0.04], [0.06, -0.06], [0.06, -0.09], [0.042, -0.11], [0.042, -0.42], [0.058, -0.44], [0.058, -0.47], [0.045, -0.49], [0.068, -0.53], [0.073, -0.57], [0.068, -0.61], [0.045, -0.65], [0.058, -0.67], [0.058, -0.7], [0.042, -0.72], [0.042, -1.02], [0.055, -1.04], [0.055, -1.07], [0.035, -1.1], [0, -1.11]], m));
  g.add(extrude([[0.03, -0.74], [0.24, -0.74], [0.24, -0.79], [0.19, -0.79], [0.19, -0.83], [0.24, -0.83], [0.24, -0.9], [0.14, -0.9], [0.14, -0.86], [0.1, -0.86], [0.1, -0.95], [0.03, -0.95]], 0.05, m));
  return g;
}

function keyAtelier(M) { // sleek pinched-oval bow, after a polished door key
  const g = new THREE.Group(), m = M.satin, ring = [];
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * TAU;
    const d1 = Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2)), d2 = Math.atan2(Math.sin(a + Math.PI / 2), Math.cos(a + Math.PI / 2));
    const pinch = 1 - 0.13 * (Math.exp(-(d1 * d1) / 0.12) + Math.exp(-(d2 * d2) / 0.12));
    ring.push([0.255 * Math.cos(a), 0.385 + 0.3 * Math.sin(a) * pinch, 0]);
  }
  g.add(tube(ring, 0.052, m, { closed: true, seg: 220 }));
  g.add(lathe([[0, 0.13], [0.03, 0.13], [0.055, 0.115], [0.072, 0.09], [0.06, 0.065], [0.074, 0.04], [0.062, 0.012], [0.05, -0.005], [0.05, -0.04], [0.045, -0.3], [0.041, -0.74], [0.062, -0.755], [0.068, -0.775], [0.062, -0.795], [0.043, -0.81], [0.043, -1.0], [0.036, -1.04], [0.022, -1.062], [0, -1.068]], m, 48));
  g.add(extrude([[0.03, -0.83], [0.205, -0.83], [0.205, -1.0], [0.16, -1.0], [0.16, -0.955], [0.115, -0.955], [0.115, -1.0], [0.03, -1.0]], 0.055, m, 0.01));
  return g;
}

function keyFiligrane(M) { // open heart of scrolls, after a filigree key
  const g = new THREE.Group(), m = M.chrome, r = 0.024;
  const big = scroll([[0, 0.05], [-0.05, 0.11], [-0.15, 0.22], [-0.25, 0.35], [-0.29, 0.49], [-0.25, 0.62], [-0.15, 0.68]], [-0.11, 0.55], 0.012, 1.0, -1, 0, 0.015);
  const inner = scroll([[0, 0.17], [-0.05, 0.23], [-0.1, 0.32], [-0.1, 0.41]], [-0.06, 0.41], 0.008, 0.9, -1, 0, 0.01);
  const side = scroll([[-0.2, 0.27], [-0.29, 0.255], [-0.37, 0.28]], [-0.37, 0.35], 0.012, 1.0, -1);
  const low = scroll([[0, 0.06], [-0.06, 0.07], [-0.13, 0.09]], [-0.13, 0.15], 0.01, 0.95, -1);
  for (const [p, rr] of [[big, r], [inner, r * 0.8], [side, r * 0.85], [low, r * 0.8]]) g.add(tube(p, rr, m), tube(mirror(p), rr, m));
  g.add(torus(0.04, 0.012, [0, 0.66, 0], m, Math.PI / 2), ball(0.03, [0, 0.47, 0.01], M.pearl), ball(0.022, [0, 0.13, 0.01], M.pearl));
  g.add(lathe([[0, 0.08], [0.03, 0.08], [0.045, 0.06], [0.045, 0.035], [0.03, 0.02], [0.028, -1.1], [0.022, -1.13], [0, -1.14]], m, 32));
  g.add(extrude([[0.02, -0.94], [0.14, -0.94], [0.14, -0.985], [0.07, -0.985], [0.07, -1.035], [0.14, -1.035], [0.14, -1.08], [0.02, -1.08]], 0.04, m, 0.006));
  return g;
}

function starPts(R, r, n = 5) { const p = []; for (let i = 0; i < n * 2; i++) { const a = Math.PI / 2 + (i * Math.PI) / n, rr = i % 2 ? r : R; p.push([Math.cos(a) * rr, Math.sin(a) * rr]); } return p; }
function ovalPts(rx, ry, n = 40) { return Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU; return [Math.cos(a) * rx, Math.sin(a) * ry]; }); }

function keySignature(M) { // signature key: H monogram in a heart of scrolls, on a keyring with charms
  const g = new THREE.Group(), m = M.antique, p = M.polished;
  const side = scroll([[0, 0.1], [-0.08, 0.16], [-0.2, 0.26], [-0.29, 0.4], [-0.29, 0.55], [-0.22, 0.66], [-0.11, 0.68]], [-0.08, 0.6], 0.012, 0.95, -1, 0, 0.01);
  const top = scroll([[0, 0.565], [-0.04, 0.585]], [-0.07, 0.555], 0.008, 0.85, 1);
  const bot = scroll([[0, 0.27], [-0.05, 0.25]], [-0.08, 0.28], 0.008, 0.85, -1);
  const mid = scroll([[-0.125, 0.42], [-0.17, 0.37]], [-0.2, 0.42], 0.008, 0.9, -1);
  for (const [pts, rr] of [[side, 0.028], [top, 0.016], [bot, 0.016], [mid, 0.016]]) g.add(tube(pts, rr, m), tube(mirror(pts), rr, m));
  const H = [[-0.09, 0.1], [-0.02, 0.1], [-0.02, 0.085], [-0.035, 0.085], [-0.035, 0.015], [0.035, 0.015], [0.035, 0.085], [0.02, 0.085], [0.02, 0.1], [0.09, 0.1], [0.09, 0.085], [0.075, 0.085], [0.075, -0.085], [0.09, -0.085], [0.09, -0.1], [0.02, -0.1], [0.02, -0.085], [0.035, -0.085], [0.035, -0.015], [-0.035, -0.015], [-0.035, -0.085], [-0.02, -0.085], [-0.02, -0.1], [-0.09, -0.1], [-0.09, -0.085], [-0.075, -0.085], [-0.075, 0.085], [-0.09, 0.085]];
  const mono = extrude(H.map(([a, b]) => [a * 1.15, b * 1.15]), 0.045, p, 0.008); mono.position.set(0, 0.42, 0.005); g.add(mono);
  g.add(torus(0.045, 0.014, [0, 0.735, 0], m));
  g.add(lathe([[0, 0.1], [0.05, 0.1], [0.075, 0.08], [0.07, 0.05], [0.055, 0.03], [0.06, 0.0], [0.05, -0.04], [0.045, -0.12], [0.06, -0.14], [0.06, -0.16], [0.045, -0.18], [0.042, -0.5], [0.06, -0.52], [0.066, -0.545], [0.06, -0.57], [0.066, -0.595], [0.06, -0.62], [0.042, -0.64], [0.042, -1.06], [0.03, -1.09], [0, -1.1]], m, 48));
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, c = Math.cos(a), sn = Math.sin(a); g.add(tube([[0.056 * c, 0.0, 0.056 * sn], [0.052 * c, -0.06, 0.052 * sn], [0.047 * c, -0.12, 0.047 * sn]], 0.007, p, { endBall: 0 })); }
  g.add(extrude([[0.03, -0.8], [0.2, -0.8], [0.2, -0.86], [0.16, -0.86], [0.16, -0.9], [0.2, -0.9], [0.2, -0.99], [0.12, -0.99], [0.12, -0.95], [0.08, -0.95], [0.08, -0.99], [0.03, -0.99]], 0.05, m));
  // keyring
  g.add(torus(0.035, 0.011, [0, 0.8, 0], p, Math.PI / 2));
  g.add(torus(0.13, 0.02, [0, 0.94, 0], p));
  g.add(ball(0.022, [0.092, 1.032, 0], p), ball(0.022, [-0.092, 1.032, 0], p));
  // charms: each hangs from the ring on its own pivot and swings with its own spring
  const charms = [];
  const hang = (stiff, damp, build) => { const pv = new THREE.Group(); pv.position.set(0, 0.83, 0.02); build(pv); g.add(pv); charms.push({ pivot: pv, stiff, damp, ax: 0, az: 0, vx: 0, vz: 0, ph: charms.length * 1.3 }); };
  hang(42, 5, c => { c.add(torus(0.022, 0.007, [0.07, -0.035, 0], p), ball(0.055, [0.13, -0.1, 0], p)); });
  hang(30, 4, c => {
    c.add(torus(0.022, 0.007, [-0.07, -0.035, 0], p));
    const tag = new THREE.Group(); tag.position.set(-0.15, -0.14, 0); tag.rotation.z = 0.4;
    tag.add(extrude(ovalPts(0.1, 0.075), 0.016, m, 0.006));
    [[-0.05, 0.03], [0.05, -0.03], [0.04, 0.035]].forEach(([sx, sy]) => { const st = extrude(starPts(0.014, 0.006), 0.006, p, 0); st.position.set(sx, sy, 0.012); tag.add(st); });
    const ih = extrude(H.map(([a, b]) => [a * 0.42, b * 0.42]), 0.006, p, 0); ih.position.z = 0.012; tag.add(ih);
    c.add(tag);
  });
  hang(22, 3.2, c => {
    c.add(tube([[-0.04, -0.02], [-0.12, -0.16], [-0.2, -0.3]], 0.0045, p, { endBall: 0 }));
    const ac = new THREE.Group(); ac.position.set(-0.24, -0.5, 0); ac.rotation.z = 0.12;
    ac.add(new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.38, 0.02), M.acrylic));
    ac.add(ball(0.012, [0, 0.165, 0.012], p));
    const tc = document.createElement('canvas'); tc.width = 128; tc.height = 320;
    const tt = new THREE.CanvasTexture(tc); tt.colorSpace = THREE.SRGBColorSpace;
    const draw = () => { const x = tc.getContext('2d'); x.clearRect(0, 0, 128, 320); x.save(); x.translate(64, 160); x.rotate(-Math.PI / 2); x.fillStyle = 'rgba(255,255,255,0.95)'; x.textAlign = 'center'; x.font = 'italic 500 22px "Bodoni Moda", Georgia, serif'; x.fillText('unlock the next', 0, -6); x.fillText('chapter', 0, 22); x.restore(); x.font = '18px Georgia'; x.fillText('\u2726', 92, 296); tt.needsUpdate = true; };
    draw(); if (document.fonts) document.fonts.ready.then(draw);
    const lbl = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.38), new THREE.MeshBasicMaterial({ map: tt, transparent: true, depthWrite: false })); lbl.position.z = 0.0115; ac.add(lbl);
    c.add(ac);
  });
  hang(13, 2.4, c => {
    c.add(tube([[-0.02, -0.02], [-0.035, -0.5], [-0.05, -1.24]], 0.0045, p, { endBall: 0 }));
    c.add(ball(0.032, [-0.033, -0.45, 0], p), ball(0.032, [-0.042, -0.8, 0], p));
    const star = new THREE.Group(); star.position.set(-0.05, -1.34, 0);
    star.add(extrude(starPts(0.1, 0.046), 0.024, p, 0.006));
    const enamel = extrude(starPts(0.074, 0.034), 0.012, M.enamel, 0.004); enamel.position.z = 0.014; star.add(enamel);
    starPts(0.087, 0.04).forEach(([sx, sy]) => star.add(ball(0.007, [sx, sy, 0.018], p)));
    c.add(star);
  });
  hang(16, 2.6, c => {
    c.add(tube([[0.02, -0.02], [0.09, -0.45], [0.16, -0.98]], 0.0045, p, { endBall: 0 }));
    [[0.058, -0.28], [0.108, -0.6], [0.16, -1.02]].forEach(([sx, sy]) => { const st = extrude(starPts(0.036, 0.016), 0.01, p, 0.003); st.position.set(sx, sy, 0); c.add(st); });
    [[0.074, -0.36], [0.08, -0.4], [0.126, -0.72], [0.132, -0.77]].forEach(b => c.add(ball(0.011, b, p)));
  });
  // more charms, on chains of different lengths for a loose, asymmetric silhouette
  hang(34, 4.5, c => { // short curb chain with a puffy star
    for (let i = 0; i < 5; i++) c.add(torus(0.018, 0.006, [0.05 + i * 0.012, -0.05 - i * 0.045, 0], p, i % 2 ? Math.PI / 2 : 0));
    const st = extrude(starPts(0.07, 0.032), 0.03, p, 0.014); st.position.set(0.11, -0.33, 0); st.rotation.z = 0.25; c.add(st);
  });
  hang(10, 2, c => { // long ball chain ending in a small silver whistle
    for (let i = 0; i <= 34; i++) { const u = i / 34; c.add(ball(0.009, [0.03 + 0.2 * u + 0.05 * Math.sin(u * Math.PI), -0.03 - 1.0 * u, 0], p)); }
    c.add(torus(0.022, 0.006, [0.28, -1.06, 0], p, Math.PI / 2));
    const wh = lathe([[0, -0.3], [0.03, -0.3], [0.035, -0.285], [0.035, -0.07], [0.04, -0.06], [0.04, -0.045], [0.036, -0.04], [0.04, -0.03], [0.04, -0.015], [0.032, -0.005], [0, 0]], p, 32);
    wh.position.set(0.28, -1.08, 0); c.add(wh);
  });
  hang(15, 2.6, c => { // medium chain: a bead, then a small pink star
    c.add(tube([[-0.06, -0.02], [-0.11, -0.45], [-0.16, -0.86]], 0.004, p, { endBall: 0 }));
    c.add(ball(0.026, [-0.11, -0.44, 0], p), ball(0.012, [-0.13, -0.62, 0], p), ball(0.012, [-0.14, -0.66, 0], p));
    const st = new THREE.Group(); st.position.set(-0.165, -0.93, 0); st.rotation.z = -0.3;
    st.add(extrude(starPts(0.064, 0.03), 0.02, p, 0.005));
    const en = extrude(starPts(0.047, 0.022), 0.01, M.enamel, 0.003); en.position.z = 0.012; st.add(en);
    c.add(st);
  });
  hang(38, 5, c => { // short drop of graduated beads
    c.add(tube([[-0.01, -0.02], [-0.02, -0.16], [-0.025, -0.24]], 0.004, p, { endBall: 0 }));
    c.add(ball(0.018, [-0.018, -0.15, 0], p), ball(0.03, [-0.026, -0.27, 0], p));
  });
  g.userData.charms = charms;
  return g;
}

const KEY_BUILDERS = [keyCouronne, keyAtelier, keyFiligrane, keySignature];

/* ───────────────────────── the stage ───────────────────────── */

export function createScene({ container, overlayEl, keys: KEYCFG, sceneConfig = {}, getLabels, onPhase, onReady, onClick, reducedMotion }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, stencil: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  const canvas = renderer.domElement;
  canvas.className = 'stage-canvas';
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  scene.environment = buildEnvironment(renderer);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.04, 60);
  scene.add(new THREE.HemisphereLight(0xeef6fb, 0x5d6772, 0.35));
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.4); keyLight.position.set(3, 5, 7); scene.add(keyLight);
  const rim = new THREE.DirectionalLight(0xcfe6f5, 0.9); rim.position.set(-5, 2, -3); scene.add(rim);
  // a soft spotlight from above the centre, aimed at the heart: top of the frame catches the light, the tip falls off
  const topSpot = new THREE.SpotLight(0xfff6fa, 190, 14, 0.44, 0.9, 1.6);
  topSpot.position.set(0, 5.6, 3.4); topSpot.target.position.set(0, 0.2, 0); scene.add(topSpot, topSpot.target);

  const M = makeMaterials();
  const keyEnv = buildKeyEnvironment(renderer);
  const silver = (color, roughness, extra = {}) => new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness, envMap: keyEnv, envMapIntensity: 1.35, clearcoat: 0.35, clearcoatRoughness: 0.08, ...extra });
  const KM = { ...M,
    antique: silver(0xe8c6d0, 0.2, { roughnessMap: M.wear }),   // pink silver
    satin: silver(0xeecfd8, 0.13),
    chrome: silver(0xf3d8e0, 0.05),
    polished: silver(0xf2d5de, 0.1),
    acrylic: new THREE.MeshPhysicalMaterial({ color: 0xf4f8fb, metalness: 0, roughness: 0.32, transparent: true, opacity: 0.42, clearcoat: 1, clearcoatRoughness: 0.1, envMap: keyEnv, envMapIntensity: 1.2, depthWrite: false }),
    enamel: new THREE.MeshPhysicalMaterial({ color: 0xe98fac, metalness: 0, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.04, envMap: keyEnv, envMapIntensity: 0.7 })
  };
  for (const m of [M.frame, M.antique, M.polished]) { m.envMap = keyEnv; m.envMapIntensity = 1.42; m.needsUpdate = true; }
  M.diamond = new THREE.MeshPhysicalMaterial({ color: 0x5d4979, specularColor: new THREE.Color(0xa79cba), sheen: 0.4, sheenColor: new THREE.Color(0x9a86b8), metalness: 0, roughness: 0, ior: 2.42, specularIntensity: 1, clearcoat: 1, clearcoatRoughness: 0, iridescence: 0.18, iridescenceIOR: 2.0, iridescenceThicknessRange: [250, 650], envMap: keyEnv, envMapIntensity: 1.12, flatShading: true, emissive: new THREE.Color(0x9f72f0), emissiveIntensity: 0 });   // dusty amethyst; glows when the cursor touches it
  const heart = buildHeart(M, sceneConfig.doorArt);
  // light falling from above the centre: brighter at the top of the heart, easing off toward the tip
  {
    const done = new Set();
    heart.group.traverse(o => {
      const m = o.material; if (!m || !m.isMeshStandardMaterial || done.has(m)) return; done.add(m);
      m.onBeforeCompile = sh => {
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTopWorld;')
          .replace('#include <project_vertex>', '#include <project_vertex>\nvTopWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTopWorld;')
          .replace('#include <opaque_fragment>', 'float topK = 0.6 + 0.5 * smoothstep(-2.3, 1.6, vTopWorld.y) + 0.24 * exp(-(vTopWorld.x * vTopWorld.x) / 1.0 - (vTopWorld.y - 1.0) * (vTopWorld.y - 1.0) / 1.4);\noutgoingLight *= topK;\n#include <opaque_fragment>');
      };
      m.customProgramCacheKey = () => 'toplight';
      m.needsUpdate = true;
    });
  }
  scene.add(heart.group);

  // glints that wander over the frame
  const gc = document.createElement('canvas'); gc.width = gc.height = 128;
  { const x = gc.getContext('2d'); const rg = x.createRadialGradient(64, 64, 0, 64, 64, 64); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.18, 'rgba(235,246,255,0.55)'); rg.addColorStop(1, 'rgba(235,246,255,0)'); x.fillStyle = rg; x.fillRect(0, 0, 128, 128);
    x.fillStyle = '#fff'; for (const r of [0, Math.PI / 2]) { x.save(); x.translate(64, 64); x.rotate(r); x.beginPath(); x.moveTo(-64, 0); x.quadraticCurveTo(0, -3, 64, 0); x.quadraticCurveTo(0, 3, -64, 0); x.fill(); x.restore(); } }
  const glintTex = new THREE.CanvasTexture(gc); glintTex.colorSpace = THREE.SRGBColorSpace;
  const glints = heartEven(0.93, 11).map(([gx, gy], i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    s.position.set(gx, gy, 0.42); s.userData.ph = i * 1.7; scene.add(s); return s;
  });
  const gemHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex, color: 0xc9a8ff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
  if (M.gemAnchor) { gemHalo.position.copy(M.gemAnchor).add(new THREE.Vector3(0, 0, 0.05)); scene.add(gemHalo); }
  let gemGlow = 0;
  const lockGlint = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
  lockGlint.position.set(0, KY + 0.1, 0.05); scene.add(lockGlint);

  // keys
  const P2 = new THREE.Vector3(0, KY + 0.08 * PLATE_SCALE, DOOR_FRONT + 0.08);
  const P1 = P2.clone().add(new THREE.Vector3(0, 0, 1.3));

  // Image heart (2.5D): when SCENE.heartImage is set, the image frame and CSS doors replace the 3D heart.
  // The keyhole, the magnet target and the insertion point move to the keyhole found in the image.
  const h25 = sceneConfig.heartImage ? createHeart25({ host: container.parentElement, before: container, src: sceneConfig.heartImage, width: sceneConfig.heartWidth || 4.25, centerY: sceneConfig.heartCenterY ?? -0.05, tint: sceneConfig.heartTint ?? 0.28, THREE }) : null;
  if (h25) {
    heart.group.visible = false;
    glints.forEach(s => { s.visible = false; });
    h25.ready.then(geo => {
      P2.set(geo.keyhole.x, geo.keyhole.y, 0.02);
      P1.copy(P2).add(new THREE.Vector3(0, 0, 1.3));
      lockGlint.position.set(geo.keyhole.x, geo.keyhole.y, 0.06);
      // invisible depth plate in the opening: hides the part of the key that has gone into the lock
      const ow = Math.abs(geo.opening.b.x - geo.opening.a.x), oh = Math.abs(geo.opening.b.y - geo.opening.a.y);
      const occ = new THREE.Mesh(new THREE.PlaneGeometry(ow, oh), new THREE.MeshBasicMaterial({ colorWrite: false }));
      occ.position.set((geo.opening.a.x + geo.opening.b.x) / 2, (geo.opening.a.y + geo.opening.b.y) / 2, 0); occ.renderOrder = -5;
      scene.add(occ);
    }).catch(err => { console.warn('Heart image did not load, keeping the 3D heart.', err); heart.group.visible = true; glints.forEach(s => { s.visible = true; }); });
  }
  const qPitch = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);
  const zAxis = new THREE.Vector3(0, 0, 1);
  const qInsert = (turn, out = new THREE.Quaternion()) => out.setFromAxisAngle(zAxis, turn).multiply(qPitch);

  const keys = KEYCFG.map((cfg, i) => {
    const root = new THREE.Group(), spin = new THREE.Group(), model = new THREE.Group();
    const built = (KEY_BUILDERS[i] || KEY_BUILDERS[i % 3])(KM);
    model.add(built);
    const proxy = new THREE.Mesh(new THREE.BoxGeometry(0.95, i === 3 ? 2.4 : 2.05, 0.5), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }));
    proxy.position.y = i === 3 ? 0.0 : -0.17; proxy.userData.key = i;
    spin.add(model, proxy); root.add(spin); scene.add(root);
    if (cfg.model) {
      import('three/addons/loaders/GLTFLoader.js').then(({ GLTFLoader }) => new GLTFLoader().load(cfg.model, gl => {
        model.clear(); gl.scene.scale.setScalar(cfg.modelScale || 1); model.add(gl.scene);
      }, undefined, err => console.warn('Key model did not load, keeping the built-in key.', err)));
    }
    return { i, cfg, root, spin, model, proxy, p: new THREE.Vector3(), v: new THREE.Vector3(), q: new THREE.Quaternion(), home: new THREE.Vector3(), scale: 1, hover: 0, hoverT: 0, spinA: i * 2.1, ph: i * 1.9, state: 'idle', grab: new THREE.Vector2(), magnet: 0, charms: built.userData.charms || null, prevP: null, vel: new THREE.Vector3() };
  });

  /* layout & camera */
  const FOV = 32, tanH = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  let W = 1, H = 1, portrait = false;
  const BASE = { tx: 0, ty: 0, tz: 0, d: 10, yaw: 0, pitch: 0 };
  let INSERT = {}, NEAR = {}, CHAMBER = { tx: 0, ty: 0, tz: -2.4, d: 2.5, yaw: 0, pitch: 0 };
  const cam = { ...BASE };
  const parallax = { x: 0, y: 0 };

  function layout() {
    W = container.clientWidth || window.innerWidth; H = container.clientHeight || window.innerHeight;
    renderer.setSize(W, H);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    const aspect = W / H; portrait = aspect < 0.95;
    if (!portrait) {
      const d = Math.max(6.5 / (2 * tanH), 9.6 / (2 * tanH * aspect));
      Object.assign(BASE, { tx: 0, ty: -0.2, tz: 0, d });
      const xs = Math.min(3.85, d * tanH * aspect - 0.8);
      const homes = [[-xs, 0.5], [xs, 1.05], [xs * 0.7, -1.3], [-xs * 0.55, -1.2]];
      keys.forEach((k, i) => { k.home.set(homes[i][0], homes[i][1], 0.45); k.scale = i === 3 ? 0.86 : 0.95; });
      INSERT = { tx: 0, ty: KY, tz: 0.25, d: 4.3, yaw: 0.62, pitch: 0.2 };
    } else {
      const d = Math.max(8.4 / (2 * tanH), 4.9 / (2 * tanH * aspect));
      Object.assign(BASE, { tx: 0, ty: -0.85, tz: 0, d });
      const gap = Math.min(1.6, d * tanH * aspect * 0.66);
      keys.forEach((k, i) => { if (i === 3) { k.home.set(-gap, -1.5, 0.45); k.scale = 0.6; return; } k.home.set((i - 1) * gap, i === 1 ? -3.7 : -3.2, 0.45); k.scale = 0.76; });
      INSERT = { tx: 0, ty: KY, tz: 0.25, d: 5.6, yaw: 0.55, pitch: 0.2 };
    }
    NEAR = { ...BASE, d: BASE.d * 0.9, ty: portrait ? -0.3 : -0.1 };
    if (h25) CHAMBER = { tx: 0, ty: sceneConfig.heartCenterY ?? -0.05, tz: 0, d: BASE.d * (portrait ? 0.3 : 0.42), yaw: 0, pitch: 0 };
    if (phase === 'select') Object.assign(cam, BASE);
  }

  function applyCamera() {
    const yaw = cam.yaw + parallax.x, pitch = cam.pitch + parallax.y;
    camera.position.set(cam.tx + cam.d * Math.sin(yaw) * Math.cos(pitch), cam.ty + cam.d * Math.sin(pitch), cam.tz + cam.d * Math.cos(yaw) * Math.cos(pitch));
    camera.lookAt(cam.tx, cam.ty, cam.tz);
    if (shake > 0) { camera.position.x += (Math.random() - 0.5) * shake * 0.02; camera.position.y += (Math.random() - 0.5) * shake * 0.02; }
  }
  const mixCam = (a, b, e) => { for (const k in a) cam[k] = lerp(a[k], b[k], e); };

  /* input */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -1.0), hit = new THREE.Vector3();
  const ptr = { x: 0, y: 0, inside: false };
  let dragging = null, hovered = -1, labelHover = -1;

  function setNDC(e) { const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ptr.x = ndc.x; ptr.y = ndc.y; }
  function pickKey() { ray.setFromCamera(ndc, camera); const hits = ray.intersectObjects(keys.map(k => k.proxy), false); return hits.length ? hits[0].object.userData.key : -1; }
  function planePoint() { ray.setFromCamera(ndc, camera); return ray.ray.intersectPlane(dragPlane, hit) ? hit : null; }

  canvas.addEventListener('pointerdown', e => {
    if (phase !== 'select') return;
    setNDC(e);
    const i = pickKey(); if (i < 0) return;
    const k = keys[i], pp = planePoint(); if (!pp) return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    dragging = k; k.state = 'drag'; k.target = pp.clone();
    k.grab.set(k.p.x - pp.x, k.p.y - pp.y).multiplyScalar(0.6);
    k.spinA = Math.round(k.spinA / TAU) * TAU;
    canvas.style.cursor = 'grabbing';
  });
  canvas.addEventListener('pointermove', e => {
    setNDC(e); ptr.inside = true;
    if (dragging) { const pp = planePoint(); if (pp) dragging.target.copy(pp); return; }
    if (phase === 'select' && e.pointerType === 'mouse') { hovered = pickKey(); canvas.style.cursor = hovered >= 0 ? 'grab' : 'default'; }
  });
  const release = e => {
    if (!dragging) return;
    const k = dragging; dragging = null;
    try { canvas.releasePointerCapture(e.pointerId); } catch (_) { /* already released */ }
    canvas.style.cursor = 'default';
    if (k.state === 'drag') { if (k.magnet > 0.22) unlock(k, false); else k.state = 'idle'; }
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('pointerleave', () => { ptr.inside = false; if (!dragging) { hovered = -1; } });

  /* choreography */
  let phase = 'loading', tl = null, renderOn = true, shake = 0, plateFlash = 0, activeKey = null;
  const setPhase = (p, i) => { phase = p; onPhase && onPhase(p, i); };
  const speed = reducedMotion ? 1.8 : 1;

  function idleQuat(k, out) { return out.setFromEuler(new THREE.Euler(0, k.spinA, 0, 'YXZ')); }

  function unlock(k, auto) {
    if (phase !== 'select') return;
    activeKey = k; k.state = 'scripted';
    heart.drawChamber(k.cfg.title, k.cfg.numeral);
    if (h25) h25.setTitle(k.cfg.title, k.cfg.numeral);
    setPhase('unlocking', k.i);
    const p0 = k.p.clone(), q0 = k.q.clone(), from = { ...cam };
    const pre = auto ? 1.05 : 0.5, qA = qInsert(0), qB = qInsert(Math.PI / 2), qTmp = new THREE.Quaternion();
    const T = { push: pre, turn: pre + 0.75, turnEnd: pre + 1.6, out: pre + 1.8, home: pre + 2.4, homeEnd: pre + 3.5, door: pre + 2.05, doorEnd: pre + 3.8, dolly: pre + 3.25, dollyEnd: pre + 4.65, veil: pre + 4.05, veilEnd: pre + 5.05 };
    let clicked = false, veil = null;
    k.spinA = Math.round(k.spinA / TAU) * TAU;
    tl = t => {
      // key
      if (t < T.push) {
        const e = E.inOutCubic(t / pre);
        k.p.lerpVectors(p0, P1, e); if (auto) k.p.y += Math.sin(e * Math.PI) * 0.5;
        k.q.slerpQuaternions(q0, qA, e);
      } else if (t < T.turn) {
        k.p.lerpVectors(P1, P2, E.inOutCubic(seg(t, T.push, T.turn - 0.1))); k.q.copy(qA);
      } else if (t < T.out) {
        const u = seg(t, T.turn, T.turnEnd);
        k.p.copy(P2); qInsert(E.outBack(u, 1.9) * Math.PI / 2, k.q);
        if (!clicked && u > 0.62) { clicked = true; shake = 1; plateFlash = 1; if (h25) h25.flash(); onClick && onClick(); try { navigator.vibrate && navigator.vibrate(14); } catch (_) { /* no haptics */ } }
      } else if (t < T.home) {
        k.p.lerpVectors(P2, P1, E.inOutCubic(seg(t, T.out, T.home))); k.q.copy(qB);
      } else if (t < T.homeEnd) {
        const e = E.inOutCubic(seg(t, T.home, T.homeEnd));
        k.p.lerpVectors(P1, k.home, e); k.p.y += Math.sin(e * Math.PI) * 0.7;
        k.q.slerpQuaternions(qB, idleQuat(k, qTmp), e);
      } else if (k.state === 'scripted') { k.state = 'idle'; k.v.set(0, 0, 0); }
      // camera
      if (reducedMotion) { mixCam(from, NEAR, E.inOutCubic(seg(t, 0, 1))); if (t > T.dolly) mixCam(NEAR, CHAMBER, E.inOutQuint(seg(t, T.dolly, T.dollyEnd))); }
      else if (t < T.push + 0.9) mixCam(from, INSERT, E.inOutCubic(t / (T.push + 0.9)));
      else if (t < T.out) mixCam(INSERT, INSERT, 1);
      else if (t < T.dolly) mixCam(INSERT, NEAR, E.inOutCubic(seg(t, T.out, T.out + 1.15)));
      else mixCam(NEAR, CHAMBER, E.inOutQuint(seg(t, T.dolly, T.dollyEnd)));
      // doors
      setDoors(E.inOutCubic(seg(t, T.door, T.doorEnd)));
      // page reveal
      if (t >= T.veil) {
        if (!veil) { veil = heartRect(); overlayEl.style.display = 'block'; overlayEl.style.opacity = '1'; overlayEl.scrollTop = 0; }
        const e = E.inOutCubic(seg(t, T.veil, T.veilEnd)), big = Math.max(W, H) * 9;
        setMask(veil.cx, veil.cy, lerp(veil.w, big, e));
      }
      if (t >= T.veilEnd) { clearMask(); renderOn = false; tl = null; setPhase('open', k.i); }
    };
    tlStart = performance.now();
  }

  function close() {
    if (phase !== 'open') return;
    renderOn = true; setPhase('closing', activeKey ? activeKey.i : -1);
    const big = Math.max(W, H) * 9, small = Math.min(W, H) * 0.42;
    tl = t => {
      const u = seg(t, 0, 0.75);
      setMask(W / 2, H * 0.48, lerp(big, small, E.inCubic(u)));
      overlayEl.style.opacity = String(1 - seg(t, 0.5, 0.8));
      if (t > 0.8 && overlayEl.style.display !== 'none') { overlayEl.style.display = 'none'; clearMask(); }
      mixCam(CHAMBER, BASE, E.inOutCubic(seg(t, 0.15, 1.65)));
      setDoors(1 - E.inOutCubic(seg(t, 0.5, 1.55)));
      if (t >= 1.7) { tl = null; activeKey = null; setPhase('select', -1); }
    };
    tlStart = performance.now();
  }

  function setDoors(f) {
    if (h25) h25.setOpen(f);
    const a = f * THREE.MathUtils.degToRad(98);
    heart.doors.forEach(d => { d.pivot.rotation.y = -d.side * a; });
    heart.chamber.visible = f > 0.001;
  }
  function heartRect() {
    const r = h25 && h25.rect(); if (r) return r;
    const v = new THREE.Vector3(), b = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity };
    for (let i = 0; i < 64; i++) {
      const [x, y] = heartXY((i / 64) * TAU, HEART.K_IN); v.set(x, y, DOOR_FRONT).project(camera);
      const sx = (v.x * 0.5 + 0.5) * W, sy = (-v.y * 0.5 + 0.5) * H;
      b.minX = Math.min(b.minX, sx); b.maxX = Math.max(b.maxX, sx); b.minY = Math.min(b.minY, sy); b.maxY = Math.max(b.maxY, sy);
    }
    return { cx: (b.minX + b.maxX) / 2, cy: (b.minY + b.maxY) / 2, w: b.maxX - b.minX };
  }
  const HR = (() => { let mnx = 1e9, mxx = -1e9, mny = 1e9, mxy = -1e9; for (let i = 0; i < 720; i++) { const [x, y] = heartXY((i / 720) * TAU); mnx = Math.min(mnx, x); mxx = Math.max(mxx, x); mny = Math.min(mny, y); mxy = Math.max(mxy, y); } return (mxy - mny) / (mxx - mnx); })();
  function setMask(cx, cy, w) {
    const h = w * HR, s = overlayEl.style;
    s.webkitMaskSize = s.maskSize = `${w}px ${h}px`;
    s.webkitMaskPosition = s.maskPosition = `${cx - w / 2}px ${cy - h / 2}px`;
    overlayEl.classList.add('is-masked');
  }
  function clearMask() { overlayEl.classList.remove('is-masked'); const s = overlayEl.style; s.webkitMaskSize = s.maskSize = s.webkitMaskPosition = s.maskPosition = ''; }

  /* frame loop */
  let last = performance.now(), time = 0, tlStart = 0, raf = 0;
  const tgt = new THREE.Vector3(), qT = new THREE.Quaternion(), eul = new THREE.Euler(), proj = new THREE.Vector3();
  const motion = reducedMotion ? 0.25 : 1;

  function spring(k, target, stiff, drag, dt) {
    k.v.addScaledVector(tgt.copy(target).sub(k.p), stiff * dt);
    k.v.multiplyScalar(Math.exp(-drag * dt));
    k.p.addScaledVector(k.v, dt);
  }

  const charmVel = new THREE.Vector3(), charmEul = new THREE.Euler();
  const charmQ = new THREE.Quaternion(), charmG = new THREE.Vector3(), charmV = new THREE.Vector3();
  function swingCharms(k, dt, t) {
    if (!k.charms) return;
    if (!k.prevP) k.prevP = k.p.clone();
    const inv = 1 / Math.max(dt, 1e-3);
    k.vel.lerp(charmVel.set((k.p.x - k.prevP.x) * inv, (k.p.y - k.prevP.y) * inv, (k.p.z - k.prevP.z) * inv), 0.35);
    k.prevP.copy(k.p);
    // gravity and motion seen from the key's own frame, so spinning never flips the charms
    const qi = charmQ.copy(k.q).invert();
    const gl = charmG.set(0, -1, 0).applyQuaternion(qi), vl = charmV.copy(k.vel).applyQuaternion(qi);
    const hangZ = Math.atan2(gl.x, -gl.y), hangX = Math.atan2(-gl.z, -gl.y);
    for (const c of k.charms) {
      const idle = Math.sin(t * 1.3 + c.ph) * 0.05 * motion;
      const tz = clamp(hangZ - vl.x * 0.22, -1.1, 1.1) + idle;
      const tx = clamp(hangX + vl.z * 0.15 + vl.y * 0.03, -0.9, 0.9);
      c.vz += (-(c.az - tz) * c.stiff - c.vz * c.damp) * dt; c.az += c.vz * dt;
      c.vx += (-(c.ax - tx) * c.stiff - c.vx * c.damp) * dt; c.ax += c.vx * dt;
      c.pivot.rotation.set(c.ax, 0, c.az);
    }
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now; time += dt; // the first rAF stamp can be earlier than setup time
    if (!renderOn) return;

    if (tl) tl(((now - tlStart) / 1000) * speed);

    parallax.x = lerp(parallax.x, phase === 'select' && ptr.inside && !dragging ? ptr.x * 0.04 : 0, damp(3, dt));
    parallax.y = lerp(parallax.y, phase === 'select' && ptr.inside && !dragging ? ptr.y * 0.03 : 0, damp(3, dt));

    let magnet = 0;
    keys.forEach(k => {
      const isHover = phase === 'select' && !dragging && (hovered === k.i || labelHover === k.i);
      k.hover = lerp(k.hover, isHover ? 1 : 0, damp(9, dt));
      if (k.state === 'idle') {
        tgt.set(k.home.x, k.home.y + Math.sin(time * 0.9 + k.ph) * 0.07 * motion, k.home.z + k.hover * 0.25);
        spring(k, tgt, 34, 9, dt);
        k.spinA += dt * (0.42 - 0.36 * k.hover) * motion;
        let yaw = k.spinA, rx = Math.sin(time * 0.7 + k.ph) * 0.07 * motion, rz = Math.sin(time * 0.5 + k.ph) * 0.07 * motion;
        if (k.hover > 0.01) {
          k.spinA = lerp(k.spinA, Math.round(k.spinA / TAU) * TAU, damp(2.2, dt) * k.hover);
          yaw = k.spinA + Math.sin(time * 1.4) * 0.35 * k.hover;
          rx += 0.28 * k.hover; rz += -0.12 * k.hover;
        }
        k.q.slerp(qT.setFromEuler(eul.set(rx, yaw, rz, 'YXZ')), damp(8, dt));
      } else if (k.state === 'drag') {
        tgt.set(k.target.x + k.grab.x, k.target.y + k.grab.y, 1.0);
        const d = Math.hypot(tgt.x - P1.x, tgt.y - P1.y);
        k.magnet = 1 - smooth(0.42, 1.55, d); magnet = k.magnet;
        tgt.lerp(P1, E.inOutCubic(k.magnet) * 0.82);
        spring(k, tgt, 240, 26, dt);
        qT.setFromEuler(eul.set(clamp(k.v.y * 0.05, -0.5, 0.5), 0, clamp(-k.v.x * 0.07, -0.6, 0.6), 'YXZ'));
        qT.slerp(qInsert(0), E.inOutCubic(k.magnet));
        k.q.slerp(qT, damp(14, dt));
        if (d < 0.38) { dragging = null; canvas.style.cursor = 'default'; unlock(k, false); }
      }
      k.root.position.copy(k.p);
      k.spin.quaternion.copy(k.q);
      k.model.scale.setScalar(k.scale * (1 + 0.12 * k.hover + 0.06 * (k.state === 'drag' ? 1 : 0)));
      swingCharms(k, dt, time);
    });

    shake = Math.max(0, shake - dt * 6);
    plateFlash = Math.max(0, plateFlash - dt * 1.6);
    heart.plateMat.emissiveIntensity = Math.max(magnet * 0.25, plateFlash * 0.3);
    lockGlint.material.opacity = Math.max(plateFlash * 0.8, magnet * 0.45);
    lockGlint.scale.setScalar(0.2 + plateFlash * 0.8 + magnet * 0.2);
    glints.forEach(s => {
      const p = Math.pow(Math.max(0, Math.sin(time * 0.55 + s.userData.ph)), 14);
      s.material.opacity = (phase === 'select' ? p : p * 0.3) * motion;
      s.scale.setScalar(0.08 + p * 0.32);
    });

    applyCamera();
    if (M.gemAnchor) {
      const gp = proj.copy(M.gemAnchor).project(camera);
      const near = phase === 'select' && ptr.inside && !dragging && Math.hypot((ptr.x - gp.x) * 0.5 * W, (ptr.y - gp.y) * 0.5 * H) < 44;
      gemGlow = lerp(gemGlow, near ? 1 : 0, damp(near ? 7 : 4, dt));
      const pulse = 0.85 + 0.15 * Math.sin(time * 5);
      M.diamond.emissiveIntensity = gemGlow * 0.7 * pulse;
      gemHalo.material.opacity = gemGlow * 0.55 * pulse;
      gemHalo.scale.setScalar(0.35 + gemGlow * 0.45);
    }
    if (h25) { camera.updateMatrixWorld(); h25.update(camera, W, H); }
    renderer.render(scene, camera);

    // name tags follow their keys
    const labels = getLabels();
    keys.forEach((k, i) => {
      const el = labels[i]; if (!el) return;
      proj.set(k.home.x, k.home.y - 1.22 * k.scale - 0.02, k.home.z).project(camera);
      const sx = (proj.x * 0.5 + 0.5) * W, sy = (-proj.y * 0.5 + 0.5) * H;
      el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translateX(-50%)`;
      el.classList.toggle('is-hot', k.hover > 0.5);
    });
  }

  const ro = new ResizeObserver(() => layout());
  ro.observe(container);
  layout();
  keys.forEach(k => { k.p.copy(k.home).add(new THREE.Vector3(0, -0.6, 0)); idleQuat(k, k.q); });
  Object.assign(cam, BASE);
  setPhase('select', -1);
  raf = requestAnimationFrame(frame);
  if (document.fonts) document.fonts.ready.then(() => activeKey && heart.drawChamber(activeKey.cfg.title, activeKey.cfg.numeral));
  onReady && onReady();

  return {
    open(i) { if (phase === 'select' && keys[i]) unlock(keys[i], true); },
    close,
    setLabelHover(i) { labelHover = i; },
    get phase() { return phase; },
    dispose() { cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); canvas.remove(); if (h25) h25.dispose(); }
  };
}
