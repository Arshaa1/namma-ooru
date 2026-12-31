// The soft end of the hair in the neck of a grown woman: single fine hairs that run out over the skin below the hairline and lead to the middle.
// It is a thin see-through layer made of the triangles of her own neck, so it follows every turn of the head. The picture is drawn once.
import * as THREE from 'three';
import { hairTone } from './hergroom.js?v=306';

const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const SPAN = 1.75, TOP = -0.025, LOW = -0.165;   // angle from the middle of the neck to each side; heights measured from the middle of the head
let pic = null;
function picture(line) {
  if (pic) return pic; const W = 2048, H = 1024, Z = 2, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); let s = 77; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) r();
  const X = (t) => (t / SPAN * 0.5 + 0.5) * W, Y = (y) => (TOP - y) / (TOP - LOW) * H, edge = (t) => line(Math.PI - Math.abs(t)); x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.lineCap = 'round';
  // thin growth on the skin: a shade that runs out below the edge
  for (let i = 0; i < W; i += 2) { const t = ((i + 1) / W * 2 - 1) * SPAN, y = Y(edge(t)), fd = 1 - sm(0.68, 1.0, Math.abs(t)), up = 0.034 / (TOP - LOW) * H, d = (0.0125 + 0.005 * Math.exp(-(((Math.abs(t) - 0.72) / 0.3) ** 2)) + 0.0025 * Math.sin(t * 23) * Math.sin(t * 9 + 1)) / (TOP - LOW) * H, g = x.createLinearGradient(0, y - up, 0, y + d); g.addColorStop(0, 'rgba(255,255,255,' + 0.9 * fd + ')'); g.addColorStop(0.62, 'rgba(255,255,255,' + 0.86 * fd + ')'); g.addColorStop(0.74, 'rgba(255,255,255,' + 0.52 * fd + ')'); g.addColorStop(0.86, 'rgba(255,255,255,' + 0.2 * fd + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(i, y - up, 2, d + up); }
  const hair = (t, y, L, lean, curl, w, al) => { let px = X(t), py = Y(y), an = lean; const n = 14, st = L / (TOP - LOW) * H / n; for (let k = 0; k < n; k++) { const v = k / n, qx = px + Math.sin(an) * st, qy = py + Math.cos(an) * st; an += curl / n * (0.4 + 1.2 * v); x.strokeStyle = 'rgba(255,255,255,' + (al * (1 - v ** 1.6)).toFixed(3) + ')'; x.lineWidth = Z * 0.8 * w * (1 - 0.7 * v); x.beginPath(); x.moveTo(px, py); x.lineTo(qx, qy); x.stroke(); px = qx; py = qy; } };
  for (let i = 0; i < 3600; i++) { const t = (r() * 2 - 1) * 1.45, a = Math.abs(t), q = -Math.sign(t) * sm(0, 0.3, a); hair(t, edge(t) + (i % 3 ? 0.013 : 0.036) * r() - 0.002, 0.007 + 0.011 * r() * r() + 0.007 * Math.exp(-(((a - 0.72) / 0.28) ** 2)) * r(), q * (0.35 + 0.5 * r()) + (r() - 0.5) * 0.5, (r() - 0.5) * 1.3, 0.9 + 0.7 * r(), (0.45 + 0.45 * r()) * (1 - 0.8 * sm(0.75, 1.1, a)) * (1 - sm(1.2, 1.35, a)) * sm(0.006, 0.03, TOP - edge(t))); }   // short ones, close together
  for (let i = 0; i < 620; i++) { const t = (i % 5 < 3 ? (i % 2 ? 1 : -1) * (0.3 + 0.92 * r()) : (r() * 2 - 1) * 0.5), a = Math.abs(t), q = -Math.sign(t) * sm(0, 0.25, a); hair(t, edge(t) + 0.004 * r() - 0.003, 0.012 + 0.016 * r() + 0.014 * r() ** 3, q * (0.15 + 0.7 * r()) + (r() - 0.5) * 0.9, (r() - 0.45) * 2.6 * (t < 0 ? -1 : 1), 0.62 + 0.4 * r(), (0.3 + 0.35 * r()) * sm(0.012, 0.04, TOP - edge(t))); }   // long loose ones, thin and uneven: the edge has no line
  for (let i = 0; i < 130; i++) { const t = i % 3 ? (i % 2 ? 1 : -1) * (0.4 + 0.55 * r()) : (r() + r() - 1), a = Math.abs(t), q = -Math.sign(t) * sm(0, 0.25, a); hair(t, edge(t) - 0.002, 0.013 + 0.021 * r() * r() + 0.004 * r(), q * (0.2 + 0.5 * r()) + (r() - 0.5) * 0.6, (r() - 0.35) * 2.4 * (t < 0 ? -1 : 1), 0.9 + 0.5 * r(), 0.42 + 0.3 * r()); }   // wisps
  for (let i = 0; i < 30; i++) { const t = (r() - 0.5) * 0.6; hair(t, edge(t) - 0.001, 0.012 + 0.02 * r(), -t * 2.2, t * 2.8 + (r() - 0.5) * 1.2, 0.9 + 0.4 * r(), 0.35 + 0.25 * r()); }   // the point in the middle
  pic = new THREE.CanvasTexture(c); pic.anisotropy = 8; return pic;
}
const parts = new WeakMap();
export function napeHair(body, C, line, color) {
  const G = body.geometry, P = G.attributes.position; let o = parts.get(G);
  if (!o) { const uv = new Float32Array(P.count * 2), on = new Uint8Array(P.count), ix = [], I = G.index; for (let i = 0; i < P.count; i++) { const y = P.getY(i) - C[1], z = P.getZ(i) - C[2], t = Math.atan2(P.getX(i), -z); uv[i * 2] = t / SPAN * 0.5 + 0.5; uv[i * 2 + 1] = 1 - (TOP - y) / (TOP - LOW); on[i] = y < TOP + 0.012 && y > LOW - 0.012 && Math.abs(t) < SPAN + 0.15 && Math.hypot(P.getX(i), z) < 0.13 ? 1 : 0; }
    for (let i = 0; i < Math.min(I.count, G.drawRange.count); i += 3) { const a = I.getX(i), b = I.getX(i + 1), c = I.getX(i + 2); if (on[a] && on[b] && on[c]) ix.push(a, b, c); } parts.set(G, o = { uv, ix }); }
  const g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'skinIndex', 'skinWeight']) g.setAttribute(k, G.attributes[k]); g.setAttribute('uv', new THREE.BufferAttribute(o.uv, 2)); g.setIndex(o.ix);
  const m = new THREE.SkinnedMesh(g, new THREE.MeshLambertMaterial({ color: hairTone(color, 0.42), transparent: true, alphaMap: picture(line), depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })); m.bind(body.skeleton, body.bindMatrix); m.frustumCulled = false; m.castShadow = false; m.userData.small = m.userData.fine = true; return m;
}
