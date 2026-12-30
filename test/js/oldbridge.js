// The old bridge beside the new one: a low, worn concrete causeway with no railing. Sand has settled along both sides near the banks; in the
// middle the stone edge drops straight into the water, and that is where people come to fish. Vehicles use the new bridge.
import * as THREE from 'three';
import { OLD, oldPoint, oldSand, oldTop } from './mapdata.js?v=1001';
import { earth } from './surface.js?v=1001';
import { plantKind } from './plants.js?v=1001';

const rng = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const tex = (w, h, draw, rx, ry) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = rx ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.wrapT = ry ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.anisotropy = 8; return t; };
const TILE = 21;   // metres of deck on one picture
function deckPicture() {
  return tex(512, 2048, (x, W, H) => {
    const r = rng(77), wrap = (f, y, R) => { f(y); if (y < R) f(y + H); if (y > H - R) f(y - H); };
    x.fillStyle = '#a59c8b'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 420; i++) { const px = r() * W, R = 14 + r() * 80, c = ['rgba(196,186,164,.10)', 'rgba(108,99,86,.10)', 'rgba(142,122,98,.10)', 'rgba(94,92,86,.09)'][i % 4]; wrap((y) => { const g = x.createRadialGradient(px, y, 0, px, y, R); g.addColorStop(0, c); g.addColorStop(1, 'rgba(120,110,95,0)'); x.fillStyle = g; x.fillRect(px - R, y - R, 2 * R, 2 * R); }, r() * H, R); }
    for (let i = 0; i < 16000; i++) { x.fillStyle = i % 3 ? 'rgba(66,60,52,.20)' : 'rgba(224,216,198,.24)'; const s = 1 + r() * 2; x.fillRect(r() * W, r() * H, s, s); }
    for (let k = 0; k < 6; k++) { const y = (k + 0.5) * H / 6; x.fillStyle = 'rgba(60,54,46,.5)'; x.fillRect(0, y, W, 4); x.fillStyle = 'rgba(206,196,176,.3)'; x.fillRect(0, y + 4, W, 2); }   // joints between the slabs
    x.lineCap = 'round'; for (let i = 0; i < 26; i++) { let a = r() * W, b = 60 + r() * (H - 120), d = r() * 6.28; x.strokeStyle = 'rgba(52,46,40,' + (0.3 + r() * 0.35) + ')'; x.lineWidth = 1 + r() * 1.8; x.beginPath(); x.moveTo(a, b); for (let j = 0; j < 9; j++) { d += (r() - 0.5) * 1.3; a += Math.cos(d) * 22; b += Math.sin(d) * 22; x.lineTo(a, b); } x.stroke(); }
    // rain water left in the hollows: a damp ring, then the sky in it
    for (const [px, py, rx, ry] of [[170, 260, 88, 46], [330, 640, 110, 38], [140, 1010, 60, 74], [360, 1330, 84, 52], [230, 1720, 130, 40]]) { const blob = (k, c) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.2832, w = 1 + 0.16 * Math.sin(a * 3 + px) + 0.1 * Math.sin(a * 5 + py); x.lineTo(px + Math.cos(a) * rx * k * w, py + Math.sin(a) * ry * k * w); } x.fill(); }; blob(1.4, 'rgba(84,76,66,.22)'); blob(1.2, 'rgba(76,69,60,.35)'); blob(1, '#8fa0a6'); blob(0.8, '#a3b4ba'); blob(0.45, '#b4c3c8'); }
    for (const e of [0, 1]) { const g = x.createLinearGradient(e ? W : 0, 0, e ? W - 60 : 60, 0); g.addColorStop(0, 'rgba(70,64,52,.55)'); g.addColorStop(1, 'rgba(70,64,52,0)'); x.fillStyle = g; x.fillRect(e ? W - 60 : 0, 0, 60, H); }
    for (let i = 0; i < 90; i++) { const e = r() < 0.5, px = e ? r() * 26 : W - r() * 26; x.fillStyle = ['rgba(96,112,58,.55)', 'rgba(116,122,70,.45)', 'rgba(196,178,132,.6)'][i % 3]; x.beginPath(); x.ellipse(px, r() * H, 4 + r() * 12, 8 + r() * 30, 0, 0, 7); x.fill(); }
  }, false, true);
}
const stonePicture = () => tex(1024, 128, (x, W, H) => {
  const r = rng(31); x.fillStyle = '#3b352e'; x.fillRect(0, 0, W, H);
  for (let row = 0; row < 4; row++) { const h = H / 4; for (let k = -1; k < 17; k++) { const w = W / 16, px = k * w + (row % 2) * w / 2, v = 0.75 + ((k + 16) % 16 * 7 + row * 5) % 9 / 18, wet = row > 1 ? 0.62 : 1; x.fillStyle = `rgb(${132 * v * wet | 0},${108 * v * wet | 0},${82 * v * wet | 0})`; x.fillRect(px + 2, row * h + 2, w - 4, h - 4); x.fillStyle = 'rgba(230,215,185,.14)'; x.fillRect(px + 3, row * h + 3, w - 6, 4); } }
  for (let i = 0; i < 2600; i++) { x.fillStyle = i % 2 ? 'rgba(20,16,12,.25)' : 'rgba(210,195,165,.14)'; x.fillRect(r() * W, r() * H, 1 + r() * 4, 1 + r() * 3); }
  x.fillStyle = 'rgba(50,66,34,.5)'; for (let i = 0; i < 60; i++) x.fillRect(r() * W, H * 0.55 + r() * H * 0.2, 6 + r() * 26, 4 + r() * 10);
}, true, false);
const paintPicture = () => tex(512, 256, (x, W, H) => {   // white and blue wash peeling off the end walls of the new bridge
  const r = rng(9); x.fillStyle = '#c9cdd0'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { x.fillStyle = ['rgba(76,104,186,.30)', 'rgba(232,232,228,.45)', 'rgba(140,146,150,.28)', 'rgba(104,128,196,.26)'][i % 4]; x.beginPath(); const px = r() * W, py = r() * H; x.moveTo(px, py); for (let j = 0; j < 6; j++) x.lineTo(px + (r() - 0.5) * 70, py + (r() - 0.5) * 60); x.fill(); }
  for (let i = 0; i < 40; i++) { const px = r() * W; x.fillStyle = 'rgba(78,74,66,.16)'; x.fillRect(px, 0, 2 + r() * 7, 30 + r() * H); }
  const g = x.createLinearGradient(0, H * 0.7, 0, H); g.addColorStop(0, 'rgba(96,84,62,0)'); g.addColorStop(1, 'rgba(96,84,62,.75)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
}, false, false);

export function buildOldBridge(g, { BRIDGE, VILLAGE, label }) {
  const strip = (rows, uv) => { const P = [], U = [], I = [], n = rows[0].length; rows.forEach((row, i) => row.forEach((p, j) => { P.push(p[0], p[1], p[2]); U.push(...uv(i, j, p)); if (i && j) { const a = (i - 1) * n + j - 1, b = a + 1, c = i * n + j - 1, d = c + 1; I.push(a, b, c, b, d, c); } })); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); q.setIndex(I); q.computeVertexNormals(); return q; };
  const add = (geo, m) => { const q = new THREE.Mesh(geo, m); q.castShadow = false; q.receiveShadow = true; g.add(q); return q; };
  const SS = []; for (let s = OLD.a; s < OLD.b; s += 0.6) SS.push(s); SS.push(OLD.b);
  // averaged direction, so the strip bends smoothly where the road bends
  const frame = (s) => { const a = oldPoint(s - 0.8), b = oldPoint(s + 0.8), p = oldPoint(s), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0], p[1], (b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const at = (s, d, y) => { const f = frame(s); return [f[0] - f[3] * d, y, f[1] + f[2] * d]; };
  const out = (s, side) => { const f = frame(s); return [-f[3] * side, f[2] * side]; };
  add(strip(SS.map((s) => [-OLD.half, 0, OLD.half].map((d) => at(s, d, 0.062 + oldTop(s, 0, 1) - (d ? 0.02 : 0)))), (i, j) => [j / 2, SS[i] / TILE]), new THREE.MeshStandardMaterial({ map: deckPicture(), roughness: 0.82, side: THREE.DoubleSide }));
  const stone = new THREE.MeshLambertMaterial({ map: stonePicture(), side: THREE.DoubleSide }), sand = earth(new THREE.MeshLambertMaterial({ color: 0xd3c08e, side: THREE.DoubleSide }), 'sand');
  const grass = [], reeds = [], r = rng(4021);
  for (const side of [-1, 1]) {
    // the stone edge, a little broken along the top
    add(strip(SS.map((s) => { const h = oldTop(s, 0, 1) + 0.042; return [at(s, side * OLD.half, h), at(s, side * (OLD.half + 0.03), h - 0.62)]; }), (i, j) => [SS[i] / 6.4, 1 - j]), stone);
    // the sand beside it
    for (const [a, b] of [[OLD.a, (OLD.s0 + OLD.s1) / 2], [(OLD.s0 + OLD.s1) / 2, OLD.b]]) { const S = SS.filter((s) => s >= a && s <= b && oldSand(s, side) > 0.04); if (S.length > 1) add(strip(S.map((s) => { const w = oldSand(s, side); return [0, 0.2, 0.42, 0.64, 0.84, 1].map((u) => { const d = OLD.half - 0.12 + u * (w + 0.12); return at(s, side * d, (u ? oldTop(s, Math.max(OLD.half + 0.001, d), side) : oldTop(s, 0, 1)) + 0.05 - (u === 1 ? 0.12 : 0)); }); }), (i, j) => [j, i]), sand); }
    for (let s = OLD.a + 1; s < OLD.b - 1; s += 0.75) { const w = oldSand(s, side); if (w < 0.8 || r() < 0.35) continue; const u = 0.25 + r() * 0.6, d = OLD.half + u * w, p = at(s, side * d, oldTop(s, d, side)); if (u > 0.68 && r() < 0.45) reeds.push([p[0], p[1] - 0.04, p[2], r() * 6.28, 0.38 + r() * 0.3, 1, 0xe2e4b4]); else grass.push([p[0], p[1], p[2], r() * 6.28, 0.55 + r() * 0.5, 0.7 + r() * 0.5, [0xe8f0c0, 0xd8d8a0, 0xffffff][Math.floor(r() * 3)]]); }
  }
  plantKind(g, 'grass', grass, 60); plantKind(g, 'reed', reeds, 60);
  // big stones across both ends keep vehicles away; on foot you walk between them
  const rocks = [], rockG = new THREE.DodecahedronGeometry(0.3, 0), rm = new THREE.MeshLambertMaterial({ color: 0x9a907e, flatShading: true });
  for (const s of [OLD.s0 + 0.6, OLD.s1 - 0.6]) for (let k = -3; k < 3; k++) { const d = (k + 0.5) * 1.5, y = oldTop(s, d, Math.sign(d) || 1); if (y < 0.02) continue; const p = at(s, d, y); rocks.push([p[0], y + 0.16, p[2]]); VILLAGE.colliders.push({ x: p[0], z: p[2], r: 0.24 }); }
  const im = new THREE.InstancedMesh(rockG, rm, rocks.length), o = new THREE.Object3D(); rocks.forEach((p, i) => { o.position.set(...p); o.rotation.set(r() * 3, r() * 6, r() * 3); o.scale.set(0.85 + r() * 0.3, 0.8 + r() * 0.35, 0.85 + r() * 0.3); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = im.receiveShadow = true; g.add(im); im.computeBoundingSphere();
  { const s = OLD.s1 + 1.5, p = at(s, OLD.half + 1.3, 0), f = frame(s); label('Old Bridge', p[0], p[2], Math.atan2(f[2], f[3]), 2.2, '#5a4a36', 2.1, 0.52); }
  // the end walls of the new bridge, blue and white like the railing beside them
  { const pm = new THREE.MeshLambertMaterial({ map: paintPicture() }), wg = new THREE.BoxGeometry(0.42, 1.35, 3.1); for (const e of [BRIDGE.z1 + 1.65, BRIDGE.z0 - 1.65]) for (const k of [-1, 1]) { const m = new THREE.Mesh(wg, pm), x = BRIDGE.x + k * (BRIDGE.w / 2 + 0.12); m.position.set(x, 0.66, e); m.castShadow = m.receiveShadow = true; g.add(m); for (const dz of [-1.2, -0.4, 0.4, 1.2]) VILLAGE.colliders.push({ x: x + k * 0.05, z: e + dz, r: 0.24 }); } }
  // people fishing: [s, side, sitting, child, old]
  const F = [[62.5, 1, 0], [66, 1, 1, 0, 1], [70.6, -1, 0], [75.4, 1, 0, 1], [77, 1, 0], [81.5, -1, 1], [84, -1, 0, 0, 1]], pail = new THREE.CylinderGeometry(0.15, 0.11, 0.26, 10, 1, true), pails = [];
  const anglers = F.map(([s, side, sit, kid, elder]) => { const d = sit ? OLD.half - 0.1 : 1.95, p = at(s, side * d, 0), n = out(s, side), q = at(s + 0.75, side * 1.8, 0.75); pails.push(q); return { x: p[0], z: p[2], y: sit ? 0.16 : OLD.h + 0.045, ry: Math.atan2(n[0], n[1]), sit, kid, elder }; });
  { const c = [0x2f6fbf, 0xc23b3b, 0x3f8f5a, 0xe0a030]; pails.forEach((q, i) => { const m = new THREE.Mesh(pail, new THREE.MeshLambertMaterial({ color: c[i % 4], side: THREE.DoubleSide })); m.position.set(q[0], q[1], q[2]); m.castShadow = true; g.add(m); const w = new THREE.Mesh(new THREE.CircleGeometry(0.13, 10), new THREE.MeshLambertMaterial({ color: 0x6f8a90 })); w.rotation.x = -Math.PI / 2; w.position.set(q[0], q[1] + 0.05, q[2]); g.add(w); }); }
  return { anglers, out, at };
}
