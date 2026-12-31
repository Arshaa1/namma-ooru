// The collarbones of the grown woman need more points than the body has there (one in two centimetres). Only that part of the skin is made finer:
// new points are added at the end of the lists, so every old point keeps its number and the clothes, the face and the skin work as before.
import { BufferAttribute } from 'three';
import { wideBy, herSize, herBack, herChest, herBones, herFrameSoft } from './herchest.js?v=306';
import { herSoft } from './hersoft.js?v=306';
import { herSeat, herForms, herLine, herBend } from './herfit.js?v=306';
const G = (v, m, s) => Math.exp(-(((v - m) / s) ** 2)), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const plans = new WeakMap();
const SOFT = [[0.033, 1.566, 1.604, 0.0715], [0.023, 1.602, 1.632, 0.07]];   // lips and the end of the nose: half width, from, to, in front of
// which edges are halved: worked out once on the untouched body
function plan(base, t) {
  let p = plans.get(base); if (p) return p; const P = base.attributes.position, pos = Array.from({ length: P.count * 3 }, (_, i) => P.getComponent((i / 3) | 0, i % 3)), id = Array.from(t.id), pair = [], near = []; let ix = Array.from(base.index.array), m = t.m, core = 0;
  const more = (i, r) => { const ax = Math.abs(pos[i * 3]), y = pos[i * 3 + 1], z = pos[i * 3 + 2]; return r === 2 ? y > 1.12 && y < 1.4 && ax < 0.19 : y > 1.18 && y < 1.39 && ax < 0.17 && z > 0.015; };   // the chest, twice; the lines are cut after all others, because the file of the face goes by the numbers of the points
  const inside = (i, r) => { const ax = Math.abs(pos[i * 3]), y = pos[i * 3 + 1], z = pos[i * 3 + 2]; if (ax < 0.165 && y > 1.385 && y < 1.5 && z > -0.045) return true; if (z < -0.02 && y > 0.81 && y < 1.02 && ax < 0.21) return true;
    return r === 0 && (ax < 0.25 && (y > 0.27 && y < 0.62 || y > 0.015 && y < 0.2 && z < -0.055 || y > 0.6 && y < 1.09 || y > 1.05 && y < 1.2 && z > 0.02 && ax < 0.16 || y > 1.05 && y < 1.47 && z < -0.03 && ax < 0.17) || y > 1.2 && ax > 0.32 && ax < 0.48 || y > 1.4 && y < 1.52 && ax > 0.05 && ax < 0.24); };   // once: knees and calves, heels, under the seat, elbows, the top of the shoulders. twice: the collarbones
  // the outline of the head and the face: only the long edges there; not the eyes, the lips and the ears, which have their own fine net
  const face = (i) => { const X = Math.abs(pos[i * 3]), y = pos[i * 3 + 1], z = pos[i * 3 + 2]; return y > 1.5 && X < 0.1 && !(z > 0.045 && Math.hypot(X - 0.032, (y - 1.656) * 1.2) < 0.023) && !(z > 0.05 && X < 0.032 && Math.abs(y - 1.585) < 0.014) && !(X > 0.064 && z < 0.012 && z > -0.05 && y > 1.59 && y < 1.7); }, soft = (i) => { const X = Math.abs(pos[i * 3]), y = pos[i * 3 + 1], z = pos[i * 3 + 2]; return SOFT.some((b) => X < b[0] && y > b[1] && y < b[2] && z > b[3]); }, line = (i) => Math.abs(pos[i * 3]) < 0.0015 && pos[i * 3 + 1] > 1.6 && pos[i * 3 + 1] < 1.71 && pos[i * 3 + 2] > 0.05, far = (a, b) => Math.hypot(pos[a * 3] - pos[b * 3], pos[a * 3 + 1] - pos[b * 3 + 1], pos[a * 3 + 2] - pos[b * 3 + 2]);
  for (let r = 0; r < 4; r++) { const seen = new Map(), weld = new Map(), yes = new Map(), out = [], cut = (a, b) => { const e = id[a] < id[b] ? id[a] + '_' + id[b] : id[b] + '_' + id[a]; if (!yes.has(e)) yes.set(e, r > 1 ? more(a, r) && more(b, r) : inside(a, r) && inside(b, r) || face(a) && face(b) && !(line(a) && line(b)) && far(a, b) > (r ? 0.0115 : 0.0075) || r === 0 && soft(a) && soft(b) && !(line(a) && line(b)) && far(a, b) > 0.0026); if (!yes.get(e)) return -1; const k = a < b ? a + '_' + b : b + '_' + a; let v = seen.get(k); if (v !== undefined) return v; const lo = Math.min(a, b), hi = Math.max(a, b); v = pos.length / 3; for (let c = 0; c < 3; c++) pos.push((pos[lo * 3 + c] + pos[hi * 3 + c]) / 2); pair.push([lo, hi]); const w = id[a] < id[b] ? id[a] + '_' + id[b] : id[b] + '_' + id[a]; if (!weld.has(w)) weld.set(w, m++); id.push(weld.get(w)); seen.set(k, v); return v; };
    for (let i = 0; i < ix.length; i += 3) { let a = ix[i], b = ix[i + 1], c = ix[i + 2], x = cut(a, b), y = cut(b, c), z = cut(c, a), n = (x >= 0) + (y >= 0) + (z >= 0);
      if (!n) { out.push(a, b, c); continue; } if (n === 3) { out.push(a, x, z, x, b, y, z, y, c, x, y, z); continue; }
      while (n === 1 ? x < 0 : z >= 0) { [a, b, c] = [b, c, a]; [x, y, z] = [y, z, x]; }   // turned so that the halved edges come first
      if (n === 1) out.push(a, x, c, x, b, c); else out.push(x, b, y, a, x, y, a, y, c); }
    ix = out; if (r === 1) core = m; }
  const fine = grow(base, pair, ix); for (let i = 0; i < id.length; i++) near.push(i >= t.n || inside(i, 0) || pos[i * 3 + 1] > 0.4 && pos[i * 3 + 1] < 1.56 ? 1 : 0); p = { fine, pair, ix, near, core }; plans.set(base, p); return p;
}
// a mesh with the added points; every value halfway between its two parents, the bones as well
function grow(g, pair, ix) {
  const o = g.clone(), n0 = g.attributes.position.count, n = n0 + pair.length;
  for (const k in g.attributes) { if (k === 'skinIndex' || k === 'skinWeight') continue; const A = g.attributes[k], s = A.itemSize, a = new Float32Array(n * s); for (let i = 0; i < n0; i++) for (let c = 0; c < s; c++) a[i * s + c] = A.getComponent(i, c); pair.forEach(([p, q], j) => { for (let c = 0; c < s; c++) a[(n0 + j) * s + c] = (a[p * s + c] + a[q * s + c]) / 2; }); o.setAttribute(k, new BufferAttribute(a, s)); }
  const SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, I = new Uint16Array(n * 4), W = new Float32Array(n * 4); for (let i = 0; i < n0 * 4; i++) { I[i] = SI.getComponent(i >> 2, i & 3); W[i] = SW.getComponent(i >> 2, i & 3); }
  pair.forEach(([p, q], j) => { const w = new Map(); for (const v of [p, q]) for (let k = 0; k < 4; k++) if (W[v * 4 + k] > 0) w.set(I[v * 4 + k], (w.get(I[v * 4 + k]) || 0) + W[v * 4 + k]); const L = [...w].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = L.reduce((a, e) => a + e[1], 0) || 1; L.forEach((e, k) => { I[(n0 + j) * 4 + k] = e[0]; W[(n0 + j) * 4 + k] = e[1] / sum; }); });
  o.setAttribute('skinIndex', new BufferAttribute(I, 4)); o.setAttribute('skinWeight', new BufferAttribute(W, 4)); o.setIndex(ix.slice()); return o;
}
// g: the finished body. topology, weldPoints, weldNormals come from bodyfit.js
export function herCollar(g, t, bones, kit, build) {
  const { fine, pair, ix, near, core } = plan(g.userData.base, t), n0 = t.n, o = grow(g, pair, ix), P = o.attributes.position, N = o.attributes.normal, p = P.array, nn = N.array, slim = 1 - 0.6 * Math.min(1, Math.max(0, build - 1));
  o.userData = { ...g.userData, base: fine, wideBy: wideBy(build), girth: build };   // wideBy: how much further out the side of the chest is than at normal size, for the cut of the clothes
  const T = kit.topology(o, bones); T.arm = t.arm; T.dh = t.dh; T.set = 1; T.of = t.m; T.core = core;   // core: the points the files of the face and the ears know
  { const seen = new Set(); T.halves = []; pair.forEach(([a, b], j) => { const v = T.id[n0 + j]; if (!seen.has(v)) { seen.add(v); T.halves.push([v, T.id[a], T.id[b]]); } }); o.userData.halves = T.halves; }
  // the new points lie on the round of the skin, not on the flat of the old triangles
  pair.forEach(([a, b], j) => { const v = (n0 + j) * 3, d = [0, 1, 2].map((c) => p[b * 3 + c] - p[a * 3 + c]); let wa = 0, wb = 0; for (let c = 0; c < 3; c++) { wa += d[c] * nn[a * 3 + c]; wb -= d[c] * nn[b * 3 + c]; } for (let c = 0; c < 3; c++) p[v + c] = (p[a * 3 + c] + p[b * 3 + c]) / 2 - (wa * nn[a * 3 + c] + wb * nn[b * 3 + c]) / 8; let l = 0; for (let c = 0; c < 3; c++) { nn[v + c] = nn[a * 3 + c] + nn[b * 3 + c]; l += nn[v + c] ** 2; } l = Math.sqrt(l) || 1; for (let c = 0; c < 3; c++) nn[v + c] /= l; });
  // the bone: a soft S from the notch of the throat to the shoulder, a shallow hollow above it
  const q = kit.weldPoints(T, P), S = new Float32Array(T.m); for (let v = 0; v < T.m; v++) { const ax = Math.abs(q[v * 3]), y = q[v * 3 + 1], z = q[v * 3 + 2]; S[v] = 0.6 * sm(1.385, 1.405, y) * (1 - sm(1.485, 1.5, y)) * (1 - sm(0.13, 0.165, ax)) * sm(-0.04, -0.025, z); if (y < 0.95 && z < -0.04) S[v] = 0.6 * Math.max(G(y, 0.85, 0.035), 0.7 * G(y, 0.92, 0.05)) * sm(-0.045, -0.08, z); else if (y > 0.85 && y < 1.06 && z > 0.01) S[v] = 0.6 * G(y, 0.955, 0.04); if (y > 0.55 && y < 0.84) S[v] = Math.max(S[v], 0.45 * sm(0.57, 0.64, y) * (1 - sm(0.78, 0.83, y))); } kit.smooth(T, q, S, 9);
  herSeat(T, q, 1, kit.smooth); herForms(T, q, slim); herLine(T, q, slim, kit.weldNormals, kit.smooth); herBend(T, q, o);
  herSize(T, q, build); herFrameSoft(T, q, kit.smooth); herBack(T, q, kit.smooth); herChest(T, q, build, kit.smooth); herBones(T, q, slim, kit.weldNormals); herSoft(T, q, build, kit.smooth);
  const L = kit.weldNormals(T, q); for (let i = 0; i < T.n; i++) if (near[i]) { const v = T.id[i] * 3, f = q[v + 1] > 1.3 && Math.abs(q[v]) < 0.2 ? 1 - sm(1.46, 1.492, q[v + 1]) : 1; let l = 0; for (let c = 0; c < 3; c++) { p[i * 3 + c] = q[v + c]; nn[i * 3 + c] += (L[v + c] - nn[i * 3 + c]) * f; l += nn[i * 3 + c] ** 2; } l = Math.sqrt(l) || 1; for (let c = 0; c < 3; c++) nn[i * 3 + c] /= l; }
  return o;
}
