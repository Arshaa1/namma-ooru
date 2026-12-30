// Realistic greenery without any image files: one picture sheet of leaves is painted once at start, and every palm, tree, shrub,
// banana, flower bed and grass tuft is made of leafy cards cut out of it. Shapes only: where plants stand is decided elsewhere.
import * as THREE from 'three';
import { grit } from './surface.js?v=1001';
export const MEAT = { value: 0 };   // how far away from the eye we stand

const W = 2048, H = 1024, CELL = { frond: [0, 0, 1024, 256], banana: [1024, 0, 1024, 256], leaf: [0, 256, 512, 512], broad: [512, 256, 512, 512], bloom: [1024, 256, 512, 512], needle: [1536, 256, 512, 512], grass: [0, 768, 512, 256], marigold: [512, 768, 256, 256], hibiscus: [768, 768, 256, 256], jasmine: [1024, 768, 256, 256], reed: [1280, 768, 512, 256], fan: [1792, 768, 256, 256] };
const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hsl = (h, s, l) => `hsl(${h},${s}%,${l}%)`;
function paint(x, mask) {   // draws the sheet; as a mask everything is white on black
  let r = rng(77); const F = (c) => { x.fillStyle = mask ? '#fff' : c; }, L = (c, w) => { x.strokeStyle = mask ? '#fff' : c; x.lineWidth = w; };
  const cell = (n, bg, fn) => { const [cx, cy, w, h] = CELL[n]; r = rng(77 + cx * 3 + cy * 7); x.save();   // the picture and its cut-out must use the same random numbers
    x.beginPath(); x.rect(cx, cy, w, h); x.clip(); x.fillStyle = mask ? '#000' : bg; x.fillRect(cx, cy, w, h); x.translate(cx, cy); fn(w, h); x.restore(); };
  const leaf = (px, py, len, wd, a, c, rib, k = 0.4) => { x.save(); x.translate(px, py); x.rotate(a); F(c); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(len * k * 0.5, -wd, len * (k + 0.25), -wd * 0.8, len, 0); x.bezierCurveTo(len * (k + 0.25), wd * 0.8, len * k * 0.5, wd, 0, 0); x.fill(); if (rib && !mask) { x.strokeStyle = rib; x.lineWidth = Math.max(1, wd * 0.16); x.beginPath(); x.moveTo(0, 0); x.lineTo(len * 0.92, 0); x.stroke(); } x.restore(); };
  x.lineCap = 'round';
  cell('frond', '#4f7a2c', (w, h) => { const m = h / 2, n = 60;   // a coconut frond: a rib with long narrow leaflets sweeping to the tip
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const t = (i + (s > 0 ? 0.5 : 0)) / n, X = 30 + t * (w - 110), len = (0.45 + 0.75 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.16))) * m * 1.02, a = s * (1.12 - t * 0.62 + (r() - 0.5) * 0.12); leaf(X, m, len, 5.4 - t * 2 + r() * 1.6, a, hsl(78 + r() * 22, 40 + r() * 16, 23 + r() * 15 + t * 5), hsl(72, 45, 46), 0.3); }
    L(hsl(62, 42, 50), 7); x.beginPath(); x.moveTo(0, m); x.lineTo(w * 0.55, m); x.stroke(); L(hsl(66, 42, 46), 3.5); x.beginPath(); x.moveTo(w * 0.5, m); x.lineTo(w - 24, m); x.stroke(); });
  cell('banana', '#5f9434', (w, h) => { const m = h / 2; F(hsl(88, 50, 38)); x.beginPath(); x.moveTo(10, m); x.bezierCurveTo(w * 0.12, -8, w * 0.7, 2, w - 14, m); x.bezierCurveTo(w * 0.7, h - 2, w * 0.12, h + 8, 10, m); x.fill();
    if (!mask) for (let i = 0, r = rng(5); i < 150; i++) { const X = 40 + i / 150 * (w - 70), s = i % 2 ? 1 : -1; x.strokeStyle = hsl(80 + r() * 20, 48, 30 + r() * 20); x.lineWidth = 1.5 + r() * 3; x.beginPath(); x.moveTo(X, m); x.quadraticCurveTo(X + 22, m + s * m * 0.5, X + 34, m + s * m); x.stroke(); }
    for (let i = 0; i < 15; i++) { const X = 70 + r() * (w - 160), s = r() < 0.5 ? 1 : -1; x.fillStyle = mask ? '#000' : '#4c7a2a'; x.beginPath(); x.moveTo(X, m + s * m * (0.25 + r() * 0.35)); x.lineTo(X + 20, m + s * m); x.lineTo(X + 34 + r() * 14, m + s * m); x.fill(); }   // wind-torn edges
    L(hsl(74, 46, 56), 9); x.beginPath(); x.moveTo(0, m); x.lineTo(w - 40, m); x.stroke(); });
  const clump = (n, bg, count, len, wd, hue, sat, lig, extra) => cell(n, bg, (w, h) => { const c = w / 2;
    for (let i = 0; i < 12; i++) { L(hsl(34, 26, 24 + r() * 10), 4 + r() * 4); const a = r() * 6.28; x.beginPath(); x.moveTo(c, c); x.quadraticCurveTo(c + Math.cos(a + 0.4) * w * 0.2, c + Math.sin(a + 0.4) * w * 0.2, c + Math.cos(a) * w * 0.38, c + Math.sin(a) * w * 0.38); x.stroke(); }
    for (let i = 0; i < count; i++) { const f = i / count, a = r() * 6.28, d = Math.sqrt(r()) * w * 0.4, l = len * (0.7 + r() * 0.6), px = c + Math.cos(a) * d, py = c + Math.sin(a) * d, dir = a + (r() - 0.5) * 1.9; leaf(px, py, Math.min(l, (w * 0.485 - d) * 1.25 + 6), wd * (0.75 + r() * 0.5), dir, hsl(hue + (r() - 0.5) * 22, sat + (r() - 0.5) * 14, lig[0] + (lig[1] - lig[0]) * f + (r() - 0.5) * 7), hsl(hue - 8, sat, lig[1] + 12), 0.45); }
    if (extra) extra(w, c); });
  clump('leaf', '#3f6b27', 330, 58, 10, 92, 42, [15, 38]);
  clump('broad', '#35652a', 120, 96, 25, 104, 42, [14, 34]);
  clump('bloom', '#3f5a28', 190, 58, 13, 96, 40, [16, 34], (w, c) => { for (let i = 0; i < 74; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * w * 0.4, X = c + Math.cos(a) * d, Y = c + Math.sin(a) * d, h0 = 322 + r() * 16; for (let k = 0; k < 3; k++) leaf(X, Y, 25, 12, k * 2.1 + a, hsl(h0, 74, 42 + r() * 16), hsl(h0, 60, 68)); F('#fff6da'); x.beginPath(); x.arc(X, Y, 3, 0, 7); x.fill(); } });
  cell('needle', '#4a6a3c', (w, h) => { const c = w / 2; for (let i = 0; i < 520; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 5, d = r() * w * 0.3, l = Math.min(w * 0.2 * (0.6 + r()), w * 0.48 - d), X = c + Math.cos(a) * d, Y = c + Math.sin(a) * d; L(hsl(96 + r() * 26, 24 + r() * 12, 17 + r() * 22), 1.6 + r() * 1.8); x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + Math.cos(a) * l * 0.6, Y + Math.sin(a) * l * 0.6, X + Math.cos(a) * l, Y + Math.sin(a) * l + l * 0.35); x.stroke(); } });
  const blades = (n, bg, count, hue, sat, lig, heads) => cell(n, bg, (w, h) => { for (let i = 0; i < count; i++) { const b = w * 0.5 + (r() - 0.5) * w * 0.5, tx = b + (r() - 0.5) * w * 0.52, ty = h * (0.04 + r() * 0.55), bw = 3 + r() * 5; F(hsl(hue + (r() - 0.5) * 24, sat + r() * 12, lig + r() * 20)); x.beginPath(); x.moveTo(b - bw, h); x.quadraticCurveTo((b * 2 + tx) / 3, h * 0.5, tx, ty); x.quadraticCurveTo((b * 2 + tx) / 3 + bw * 1.4, h * 0.55, b + bw, h); x.fill(); if (heads && r() < 0.45) { F(hsl(36, 38, 34 + r() * 18)); x.beginPath(); x.ellipse(tx, ty + 14, 5, 20, (tx - b) * 0.004, 0, 7); x.fill(); } } });
  blades('grass', '#7d8a42', 95, 72, 34, 30); blades('reed', '#6a7a3c', 80, 80, 30, 28, true);
  // a palmyra leaf: one stiff round fan, split into points at the rim
  cell('fan', '#5a6b34', (w, h) => { const cx = w / 2, cy = h * 0.93, n = 34; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / (n - 1) - 0.5) * 3.7, len = h * (0.5 + 0.38 * Math.cos((i / (n - 1) - 0.5) * 2.2)) * (0.94 + r() * 0.1), k = 0.074, m = len * 0.7, L2 = (i % 2 ? 26 : 33) + r() * 6; F(hsl(80 + r() * 12, 26 + r() * 8, L2)); x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a - k) * m, cy + Math.sin(a - k) * m); x.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len); x.lineTo(cx + Math.cos(a + k) * m, cy + Math.sin(a + k) * m); x.fill(); } });
  const bed = (n, bg, col, petals, rad, sat, lig, cen) => cell(n, bg, (w, h) => { for (let i = 0; i < 44; i++) leaf(w / 2 + (r() - 0.5) * w * 0.5, h * (0.98 - r() * 0.3), h * (0.24 + r() * 0.2), 9, -Math.PI / 2 + (r() - 0.5) * 2, hsl(104 + r() * 16, 36, 18 + r() * 18), null);
    for (let i = 0; i < 11; i++) { const X = w * (0.14 + 0.72 * ((i * 0.7549 + 0.3) % 1)), Y = h * (0.16 + 0.4 * ((i * 0.5698 + 0.2) % 1)); L(hsl(100, 36, 28), 3); x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X, h * 0.7, w / 2 + (X - w / 2) * 0.5, h); x.stroke(); }
    for (let i = 0; i < 11; i++) { const X = w * (0.14 + 0.72 * ((i * 0.7549 + 0.3) % 1)), Y = h * (0.16 + 0.4 * ((i * 0.5698 + 0.2) % 1)); for (let k = 0; k < petals; k++) leaf(X, Y, rad, rad * 0.36, k / petals * 6.283 + i, hsl(col + (r() - 0.5) * 10, sat, lig + r() * 12), hsl(col - 6, sat, Math.max(20, lig - 9)), 0.6); F(cen); x.beginPath(); x.arc(X, Y, rad * 0.24, 0, 7); x.fill(); } });
  bed('marigold', '#4f6a26', 36, 14, 21, 92, 48, '#b85a10'); bed('hibiscus', '#40602a', 354, 5, 25, 78, 44, '#f0c040'); bed('jasmine', '#4f6e34', 60, 6, 16, 30, 90, '#f3e6a0');
}
let sheet = null; const uT = { value: 0 };
export const plantTime = (t) => { uT.value = t; };
function leafSheet() {
  if (sheet) return sheet; const pic = (mask) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = mask ? '#000' : '#55752f'; x.fillRect(0, 0, W, H); paint(x, mask); return x.getImageData(0, 0, W, H); };
  const a = pic(false), m = pic(true).data, d = a.data; for (let i = 0; i < d.length; i += 4) d[i + 3] = m[i];
  sheet = new THREE.DataTexture(new Uint8Array(d.buffer), W, H, THREE.RGBAFormat); sheet.colorSpace = THREE.SRGBColorSpace; sheet.generateMipmaps = true; sheet.minFilter = THREE.LinearMipmapLinearFilter; sheet.magFilter = THREE.LinearFilter; sheet.anisotropy = 4; sheet.needsUpdate = true; return sheet;
}
let lm = null;
export const BLOOM_AT = { value: 0 };   // up to this distance real flowers stand on the plants and the painted ones turn into leaves (js/blooms.js)
export function leafMat() {
  if (lm) return lm; lm = new THREE.MeshLambertMaterial({ map: leafSheet(), alphaTest: 0.42, side: THREE.DoubleSide, vertexColors: true });
  lm.onBeforeCompile = (sh) => { sh.uniforms.uT = uT;
    sh.uniforms.uMe = MEAT; sh.uniforms.uBl = BLOOM_AT; sh.vertexShader = 'attribute float sway; uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec4 o = vec4(0.0, 0.0, 0.0, 1.0);
      #ifdef USE_INSTANCING
        o = instanceMatrix * o;
      #endif
        o = modelMatrix * o; float ph = o.x * 0.31 + o.z * 0.23 + position.x * 1.7 + position.z * 1.3, gust = 0.55 + 0.45 * sin(uT * 0.37 + o.x * 0.02);
        transformed += sway * gust * vec3(sin(uT * 1.3 + ph), 0.45 * sin(uT * 1.9 + ph * 1.4), cos(uT * 1.1 + ph)); }`);
    // the leaf cards are lit as one rounded crown, and thin leaves do not melt away far off
    sh.fragmentShader = 'uniform float uMe; uniform float uBl;\n' + sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
      .replace('#include <map_fragment>', `#include <map_fragment>
      { vec2 k = vMapUv * vec2(${W}.0, ${H}.0); if (uBl > 0.5 && ((k.y > 768.0 && k.x > 512.0 && k.x < 1280.0) || (k.y > 256.0 && k.y < 768.0 && k.x > 1024.0 && k.x < 1536.0))) { float fl = 1.0 - smoothstep(0.0, 0.035, diffuseColor.g - max(diffuseColor.r, diffuseColor.b)), l = dot(diffuseColor.rgb, vec3(0.4)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.055, 0.125, 0.028) * (0.75 + 0.6 * l), fl * (1.0 - smoothstep(uBl - 1.6, uBl, length(vViewPosition)))); } }`)
      .replace('#include <alphatest_fragment>', `{ float q = length(vViewPosition); float ax = length(vViewPosition.xy) / max(0.1, abs(vViewPosition.z)); if (q < uMe - 0.45 && ax < 0.2 && fract(37.3 * fract(dot(gl_FragCoord.yx, vec2(0.0671, 0.00584)))) > smoothstep(0.1, 0.2, ax) + 0.12) discard; if (q < 1.0 && fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))) > (q - 0.35) / 0.65) discard; }   // only leaves between the eye and us, or right on the eye, give way; plants beside and behind us stay whole
      { vec2 a = dFdx(vMapUv) * vec2(${W}.0, ${H}.0), b = dFdy(vMapUv) * vec2(${W}.0, ${H}.0); float mip = max(0.0, 0.5 * log2(max(dot(a, a), dot(b, b)))); diffuseColor.a *= 1.0 + mip * (vMapUv.y < 0.25 && vMapUv.x < 0.5 ? 0.1 : 0.17); }\n#include <alphatest_fragment>`); };
  lm.customProgramCacheKey = () => 'leaf5'; return lm;
}
// ---- building blocks ----
class Mesher { constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.s = []; this.i = []; }
  v(p, n, u, c, s = 0) { this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.u.push(u[0], u[1]); this.c.push(c[0], c[1], c[2]); this.s.push(s); return this.p.length / 3 - 1; }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('sway', new THREE.Float32BufferAttribute(this.s, 1)); g.setIndex(this.i); g.computeBoundingSphere(); return g; } }
const uvOf = (cell, u, v) => { const [x, y, w, h] = CELL[cell], m = 4; return [(x + m + u * (w - 2 * m)) / W, (y + m + v * (h - 2 * m)) / H]; };
const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
// a leaf card: centre, facing direction, size; lit as part of a ball around `core`
function card(M, cell, at, dir, size, core, tint, sway, roll = 0, flat = 1) {
  const f = dir.clone().normalize(), rx = V().crossVectors(Math.abs(f.y) > 0.95 ? V(1, 0, 0) : UP, f).normalize(), ry = V().crossVectors(f, rx), c = Math.cos(roll), s = Math.sin(roll), a = rx.clone().multiplyScalar(c).addScaledVector(ry, s), b = ry.clone().multiplyScalar(c).addScaledVector(rx, -s), k = [];
  for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const p = at.clone().addScaledVector(a, (u - 0.5) * size).addScaledVector(b, (0.5 - v) * size * flat), n = p.clone().sub(core).normalize().addScaledVector(UP, 0.25).normalize(), sh = tint[3] ? Math.min(1.25, 0.6 + 0.65 * Math.max(0, (p.y - tint[3]) / tint[4])) : 1.1; k.push(M.v(p, n, uvOf(cell, u, v), [tint[0] * sh, tint[1] * sh, tint[2] * sh], sway)); }
  M.i.push(k[0], k[2], k[1], k[0], k[3], k[2]);
}
// a tapering wooden limb between points
// The same tree seen from far away (js/thin.js puts it there): every leaf and nut in its own place, only the round parts have fewer sides
let LITE = false; const both = (make) => { const near = make(); LITE = true; let far; try { far = make(); } finally { LITE = false; } near.forEach((g, i) => { if (far[i].index.count < g.index.count * 0.8) g.userData.far = far[i]; }); return near; };
function limb(M, pts, r0, r1, col, sides = 7) {
  if (LITE) sides = sides > 6 ? 5 : 3; let prev = null; pts.forEach((p, i) => { const t = i / (pts.length - 1), d = (pts[i + 1] || p).clone().sub(pts[i - 1] || p).normalize(), a = V().crossVectors(d, Math.abs(d.x) > 0.8 ? V(0, 0, 1) : V(1, 0, 0)).normalize(), b = V().crossVectors(d, a), r = r0 + (r1 - r0) * t, ring = []; for (let k = 0; k <= sides; k++) { const g = k / sides * 6.2832, n = a.clone().multiplyScalar(Math.cos(g)).addScaledVector(b, Math.sin(g)); ring.push(M.v(p.clone().addScaledVector(n, r), n, [k / sides, p.y], col)); }
    if (prev) for (let k = 0; k < sides; k++) M.i.push(prev[k], prev[k + 1], ring[k], prev[k + 1], ring[k + 1], ring[k]); prev = ring; });
}
const ribbonLeaf = (M, cell, o, len, wd, a, up, droop, col, sway, seg = 7, v = 0.22) => { // a frond or banana leaf: a curved rib with both halves folded down a little
  const dx = Math.cos(a), dz = Math.sin(a), sx = -dz, sz = dx; let prev = null; const at = (t) => V(o.x + dx * len * (t - 0.18 * t * t * droop), o.y + len * (up * t - droop * t * t), o.z + dz * len * (t - 0.18 * t * t * droop));
  for (let i = 0; i <= seg; i++) { const t = i / seg, p = at(t), q = at(Math.min(1, t + 0.02)), e = at(Math.max(0, t - 0.02)), tan = q.sub(e).normalize(), side = V(sx, 0, sz), nor = V().crossVectors(side, tan).normalize(); if (nor.y < 0) nor.negate(); const w = wd * (0.86 + 0.14 * Math.sin(t * 3.1)), row = [], sh = 0.72 + 0.42 * t;
    for (const s of [-1, 0, 1]) { const pt = p.clone().addScaledVector(side, s * w).addScaledVector(nor, -Math.abs(s) * w * v), n = nor.clone().addScaledVector(side, s * 0.45).addScaledVector(UP, 0.3).normalize(); row.push(M.v(pt, n, uvOf(cell, t, 0.5 + s * 0.5), [col[0] * sh, col[1] * sh, col[2] * sh], sway * t * t)); }
    if (prev) for (let k = 0; k < 2; k++) M.i.push(prev[k], prev[k + 1], row[k], prev[k + 1], row[k + 1], row[k]); prev = row; } };
// ---- the plants ----
export const barkMat = (() => { let m = null; return () => m || (m = grit(new THREE.MeshLambertMaterial({ vertexColors: true }), { s: 3.2, k: 0.34, rings: true })); })();
const plainBark = (() => { let m = null; return () => m || (m = grit(new THREE.MeshLambertMaterial({ vertexColors: true }), { s: 5, k: 0.36 })); })();
export const palmGeos = (k = 0) => both(() => palm(k)), palmyraGeos = () => both(palmyra), treeGeos = (o = {}) => both(() => tree(o)), casuarinaGeos = (k = 0) => both(() => casuarina(k));
function palm(k) { // [trunk with coconuts, crown]
  const r = rng(31 + k * 17), T = new Mesher(), C = new Mesher(), top = V(0.45, 7.25, 0), pts = []; for (let i = 0; i <= 9; i++) { const t = i / 9; pts.push(V(Math.sin(t * 2.2) * 0.55 * t, t * 7.25, 0)); }
  limb(T, [V(0, -0.1, 0), V(0, 0.18, 0)], 0.42, 0.3, [0.4, 0.33, 0.26], 9); limb(T, pts, 0.24, 0.135, [0.5, 0.43, 0.35], 9);
  for (let j = 0; j < 9; j++) { const g = new THREE.SphereGeometry(0.15, LITE ? 5 : 7, LITE ? 3 : 6), a = j * 0.7 + r(), o = V(top.x + Math.cos(a) * (0.24 + 0.1 * (j % 2)), top.y - 0.12 - (j % 3) * 0.16, top.z + Math.sin(a) * (0.24 + 0.1 * (j % 2))), b = T.p.length / 3, c = j % 3 ? [0.33, 0.42, 0.13] : [0.52, 0.42, 0.14]; g.scale(0.92, 1.15, 0.92); for (let i = 0; i < g.attributes.position.count; i++) T.v(V().fromBufferAttribute(g.attributes.position, i).add(o), V().fromBufferAttribute(g.attributes.normal, i), [0, 0], c); g.index.array.forEach((q) => T.i.push(q + b)); }
  const whorl = (n, len, up, droop, col, off) => { for (let i = 0; i < n; i++) { const a = off + i / n * 6.283 + (r() - 0.5) * 0.35, l = len * (0.88 + r() * 0.24); ribbonLeaf(C, 'frond', top, l, 0.5, a, up + (r() - 0.5) * 0.16, droop + (r() - 0.5) * 0.14, col, 0.1, LITE ? 4 : 7, 0.55); } };
  whorl(4, 2.6, 1.15, 0.75, [1.12, 1.12, 0.92], 0.3); whorl(6, 3.3, 0.62, 0.95, [1, 1, 1], 0.8); whorl(6, 3.2, 0.12, 0.85, [0.82, 0.84, 0.8], 0.1); whorl(3, 2.5, -0.3, 0.75, [1.35, 0.95, 0.62], 1.4);
  return [T.geo(), C.geo()];
}
// a palmyra palm: a straight dark trunk and a round head of stiff fan leaves, with dry ones hanging below and dark fruit in between
function palmyra() {
  const r = rng(812), T = new Mesher(), C = new Mesher(), H = 9.2, top = V(0.1, H, 0.05), bark = [0.3, 0.27, 0.24]; limb(T, [V(0, -0.1, 0), V(0, 0.5, 0), V(0.03, H * 0.35, 0), V(0.06, H * 0.7, 0.03), top], 0.34, 0.2, bark, 9);
  for (let j = 0; j < 9; j++) { const a = j * 2.4, o = V(top.x + Math.cos(a) * 0.36, H - 0.18 - (j % 3) * 0.12, top.z + Math.sin(a) * 0.36), g = new THREE.SphereGeometry(0.13, LITE ? 5 : 7, LITE ? 3 : 5), b = T.p.length / 3; for (let i = 0; i < g.attributes.position.count; i++) T.v(V().fromBufferAttribute(g.attributes.position, i).add(o), V().fromBufferAttribute(g.attributes.normal, i), [0, 0], [0.16, 0.11, 0.12]); g.index.array.forEach((q) => T.i.push(q + b)); }
  for (let i = 0; i < 34; i++) { const dry = i > 27, y = dry ? -0.75 - r() * 0.2 : 0.98 - i / 27 * 1.45, a = i * 2.399 + r() * 0.3, q = Math.sqrt(Math.max(0.03, 1 - Math.min(1, y * y))), d = V(Math.cos(a) * q, y, Math.sin(a) * q).normalize(), stem = dry ? 0.5 : 0.85 + r() * 0.25, len = dry ? 1.1 : 1.35 + r() * 0.2, base = top.clone().addScaledVector(d, stem), sd = V().crossVectors(d, Math.abs(d.y) > 0.9 ? V(1, 0, 0) : UP).normalize(), up = V().crossVectors(sd, d).normalize(), w = len * 0.56, roll = (r() - 0.5) * 1.1, s2 = sd.clone().multiplyScalar(Math.cos(roll)).addScaledVector(up, Math.sin(roll)), n2 = V().crossVectors(s2, d).normalize(), tip = base.clone().addScaledVector(d, len), sh = 0.8 + 0.4 * Math.max(0, y), col = dry ? [1.35, 1.02, 0.62] : [sh, sh, sh * 0.96];
    limb(T, [top.clone(), base.clone().addScaledVector(d, 0.1)], 0.045, 0.02, dry ? [0.42, 0.34, 0.22] : [0.36, 0.4, 0.2], 4);
    const nn = d.clone().multiplyScalar(0.7).addScaledVector(UP, 0.5).normalize(), k = []; for (const [p, u, v] of [[base, 0.5, 1], [base.clone().addScaledVector(s2, w).addScaledVector(n2, 0.22), 1, 1], [tip.clone().addScaledVector(s2, w).addScaledVector(n2, 0.22), 1, 0], [tip, 0.5, 0], [tip.clone().addScaledVector(s2, -w).addScaledVector(n2, 0.22), 0, 0], [base.clone().addScaledVector(s2, -w).addScaledVector(n2, 0.22), 0, 1]]) k.push(C.v(p, nn, uvOf('fan', u, v), col, 0.03)); C.i.push(k[0], k[1], k[2], k[0], k[2], k[3], k[0], k[3], k[4], k[0], k[4], k[5]); }
  return [T.geo(), C.geo()];
}
export function bushGeo(cell = 'leaf', k = 0, n = 15) { const r = rng(91 + k * 13), M = new Mesher(), core = V(0, 0.12, 0); for (let i = 0; i < n; i++) { const a = i * 2.399 + r() * 0.5, h = i / n, d = V(Math.cos(a) * (1.1 - h * 0.9), 0.12 + h * 1.1, Math.sin(a) * (1.1 - h * 0.9)).normalize(), at = V(d.x * 0.46, 0.34 + d.y * 0.26, d.z * 0.42); card(M, cell, at, d.clone().add(V((r() - 0.5) * 0.8, (r() - 0.2) * 0.5, (r() - 0.5) * 0.8)), 0.82 + r() * 0.24, core, [1, 1, 1, 0.02, 0.62], 0.02, r() * 6.28); } return M.geo(); }
function tree(o) { // [wood, leaves]: a spreading shade tree such as a neem or an almond
  const r = rng(o.seed || 5), T = new Mesher(), C = new Mesher(), cell = o.cell || 'leaf', h = o.h || 4.8, R = o.r || 2.2, wood = [0.42, 0.35, 0.28], hub = V(0.12, h * 0.42, 0.05); limb(T, [V(0, -0.1, 0), V(0.05, h * 0.1, 0), V(0.1, h * 0.26, 0.03), hub], 0.27 * (o.t || 1), 0.17 * (o.t || 1), wood, 8);
  const tops = []; const nb = o.limbs || 6; for (let i = 0; i < nb; i++) { const a = i / nb * 6.283 + r() * 0.5, up = i === 0 ? 1 : 0.45 + r() * 0.4, e = V(Math.cos(a) * R * (i ? 0.62 + r() * 0.24 : 0.1), h * (0.48 + up * 0.3), Math.sin(a) * R * (i ? 0.62 + r() * 0.24 : 0.1)); limb(T, [hub, hub.clone().lerp(e, 0.5).add(V(0, -0.12, 0)), e], 0.12, 0.045, wood, 5); tops.push(e); }
  const base = h * 0.46, span = h * 0.55; tops.forEach((e, i) => { const core = e.clone().add(V(0, 0.05, 0)), rr = R * (i ? 0.44 + 0.2 * r() : 0.6), n = o.cards || 11; for (let j = 0; j < n; j++) { const y = 1 - (j + 0.5) / n * 1.55, a = j * 2.399 + i, q = Math.sqrt(Math.max(0, 1 - y * y)), d = V(Math.cos(a) * q, y, Math.sin(a) * q); card(C, cell, core.clone().addScaledVector(d, rr * 0.6), d.clone().add(V((r() - 0.5) * 0.7, (r() - 0.5) * 0.5, (r() - 0.5) * 0.7)), rr * (1.0 + r() * 0.6), V(0, h * 0.55, 0), [1, 1, 1, base, span], 0.035, r() * 6.28); } });
  return [T.geo(), C.geo()];
}
function casuarina(k) { const r = rng(400 + k), T = new Mesher(), C = new Mesher(), h = 8.4; limb(T, [V(0, -0.1, 0), V(0.06, h * 0.4, 0), V(0, h * 0.92, 0)], 0.2, 0.03, [0.4, 0.33, 0.28], 6); for (let i = 0; i < 24; i++) { const t = 0.3 + 0.7 * i / 24, a = i * 2.399, w = Math.min(0.95, (1.05 - t) * 1.7) + 0.3, d = V(Math.cos(a), 0.15, Math.sin(a)); card(C, 'needle', V(d.x * w * 0.55, h * t, d.z * w * 0.55), d.clone().add(V((r() - 0.5) * 0.9, 0.2, (r() - 0.5) * 0.9)), w * 1.35 + 0.5, V(0, h * t - 0.8, 0), [1, 1, 1, 0.8, h], 0.05, (r() - 0.5) * 0.5, 1.2); } return [T.geo(), C.geo()]; }
export function bananaGeo() { const M = new Mesher(), r = rng(8), T = V(0, 1.55, 0); limb(M, [V(0, -0.05, 0), V(0.02, 0.8, 0), T], 0.13, 0.075, [1, 1, 1], 7); for (let i = 0; i < M.u.length; i += 2) { const q = uvOf('banana', 0.2 + (i % 14) / 60, 0.5); M.u[i] = q[0]; M.u[i + 1] = q[1]; } for (let i = 0; i < 8; i++) ribbonLeaf(M, 'banana', T, 1.5 + r() * 0.45, 0.27, i * 2.399, 1.05 - i * 0.1, 0.8 + r() * 0.3, [1, 1, 1], 0.07, 6, 0.3); return M.geo(); }
export function tuftGeo(cell = 'grass', n = 3, w = 0.9, h = 0.5) { const M = new Mesher(); for (let i = 0; i < n; i++) { const a = i / n * Math.PI + 0.2, dx = Math.cos(a) * w / 2, dz = Math.sin(a) * w / 2, k = [[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([s, t]) => M.v(V(dx * s, t * h, dz * s), V(0, 1, 0), uvOf(cell, (s + 1) / 2, 1 - t), t ? [1, 1, 1] : [0.55, 0.55, 0.5], t * 0.03)); M.i.push(k[0], k[1], k[2], k[0], k[2], k[3]); } return M.geo(); }
// a rose bush: a few upright stems, open below, leaves above
function roseGeo() { const r = rng(61), M = new Mesher(), core = V(0, 0.3, 0); for (let i = 0; i < 12; i++) { const a = i * 2.399, q = 0.06 + 0.18 * Math.sqrt(i / 12), d = V(Math.cos(a), 0.7, Math.sin(a)).normalize(); card(M, 'leaf', V(Math.cos(a) * q, 0.12 + (i % 4) * 0.13, Math.sin(a) * q), d.add(V((r() - 0.5) * 0.8, 0, (r() - 0.5) * 0.8)), 0.42 + r() * 0.12, core, [1, 1, 1, 0.1, 0.7], 0.02, r() * 6.28); } return M.geo(); }
// a single plant as a normal mesh (gardens that move with a house)
export function plantMesh(kind, size = 1) {
  const g = new THREE.Group(), add = (geo, m) => { const q = new THREE.Mesh(geo, m); q.castShadow = true; q.userData.live = true; g.add(q); }, K = kinds();
  const d = K[kind]; if (d.wood) add(d.wood, plainBark()); add(d.leaf, leafMat()); g.scale.setScalar(size); noteFlowers(g, kind, [[0, 0, 0, 0, 1, 1]]); return g;
}
let KS = null; const kinds = () => KS || (KS = { bush: { leaf: bushGeo('leaf', 1) }, shrub: { leaf: bushGeo('broad', 2, 13) }, bougain: { leaf: bushGeo('bloom', 3, 17) }, marigold: { leaf: tuftGeo('marigold', 3, 0.62, 0.56) }, hibiscus: { leaf: tuftGeo('hibiscus', 3, 0.66, 0.62) }, jasmine: { leaf: tuftGeo('jasmine', 3, 0.62, 0.56) }, rose: { leaf: roseGeo() }, grass: { leaf: tuftGeo() }, reed: { leaf: tuftGeo('reed', 3, 1.2, 1.3) }, tops: { leaf: tuftGeo('needle', 3, 0.5, 0.5) }, millet: { leaf: tuftGeo('reed', 4, 0.7, 1.05) }, banana: { leaf: bananaGeo() }, ...(() => { const [w0, l0] = palmyraGeos(); return { palmyra: { wood: w0, leaf: l0 } }; })(), ...(() => { const [w, l] = treeGeos({ seed: 5 }), [w2, l2] = treeGeos({ seed: 9, cell: 'broad', h: 4.2, r: 1.8, limbs: 5, cards: 10 }), [w3, l3] = casuarinaGeos(); return { neem: { wood: w, leaf: l }, almond: { wood: w2, leaf: l2 }, casuarina: { wood: w3, leaf: l3 } }; })() });
// many plants of one kind; `list` = [x, y, z, turn, scale, height scale, tint]. Split by area so what is behind you is not drawn.
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
export function plantMany(parent, geos, mats, list, cell = 95, shadow = true) {
  const parts = new Map(); list.forEach((l) => { const k = Math.floor(l[0] / cell) + '_' + Math.floor(l[2] / cell); if (!parts.has(k)) parts.set(k, []); parts.get(k).push(l); });
  parts.forEach((L) => geos.forEach((geo, gi) => { const im = new THREE.InstancedMesh(geo, mats[gi], L.length); L.forEach((l, i) => { _q.setFromAxisAngle(UP, l[3] || 0); im.setMatrixAt(i, _m.compose(_p.set(l[0], l[1] || 0, l[2]), _q, _s.set(l[4], l[4] * (l[5] || 1), l[4]))); if (l[6] !== undefined && mats[gi] === leafMat()) im.setColorAt(i, _c.set(l[6])); }); im.castShadow = shadow; im.computeBoundingSphere(); im.boundingSphere.radius += 1; parent.add(im); }));
}
export const FLOWERS = [];   // where the butterflies can sit
const BLOOM = { hibiscus: [0.5, 0.12], marigold: [0.46, 0.14], jasmine: [0.44, 0.12], bougain: [0, 0.18], rose: [0.68, 0.2] };
// own = the name of a plant of our own garden (js/greens.js)
export function noteFlowers(parent, kind, list, own) { if (!BLOOM[kind]) return; const B = BLOOM[kind]; if (!B[0]) { const l = kinds()[kind].leaf; l.computeBoundingBox(); B[0] = l.boundingBox.max.y * 0.9; } list.forEach((q, i) => FLOWERS.push({ parent, q, kind, own: own && own[i], h: B[0] * (q[5] || q[4] || 1), r: B[1] * (q[4] || 1) })); }
export function dropFlowers(parent) { for (let i = FLOWERS.length - 1; i >= 0; i--) if (FLOWERS[i].parent === parent) FLOWERS.splice(i, 1); FLOWERS.v = (FLOWERS.v || 0) + 1; }
export const plantKind = (parent, kind, list, cell, shadow, own) => { const d = kinds()[kind]; noteFlowers(parent, kind, list, own); plantMany(parent, d.wood ? [d.wood, d.leaf] : [d.leaf], d.wood ? [plainBark(), leafMat()] : [leafMat()], list, cell, shadow); };
