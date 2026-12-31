// Turns the base character meshes into ordinary village people: soft slim, medium or heavier bodies instead of muscles,
// level eyebrows, a relaxed way of standing. Also the shared mesh helpers the wardrobe uses to hang cloth loosely on them.
import * as THREE from 'three';
import { herBody } from './herbody.js?v=307';
import { herForm, herRest } from './herform.js?v=307';
import { herFit } from './herfit.js?v=307';
import { herCollar } from './herfine.js?v=307';
import { herHands, herFeet, herSkin, instep } from './herlimbs.js?v=307';

const topo = new WeakMap();
// welded points, neighbours and body regions of a mesh (worked out once per character model)
export function topology(geo, bones) {
  const base = geo.userData.base || geo; if (topo.has(base)) return topo.get(base);
  const P = base.attributes.position, n = P.count, id = new Int32Array(n), seen = new Map(); let m = 0;
  for (let i = 0; i < n; i++) { const k = Math.round(P.getX(i) * 5e3) + '_' + Math.round(P.getY(i) * 5e3) + '_' + Math.round(P.getZ(i) * 5e3); let v = seen.get(k); if (v === undefined) { v = m++; seen.set(k, v); } id[i] = v; }
  const nb = Array.from({ length: m }, () => new Set()), ix = base.index.array;
  for (let i = 0; i < ix.length; i += 3) { const a = id[ix[i]], b = id[ix[i + 1]], c = id[ix[i + 2]]; if (a === b || b === c || a === c) continue; nb[a].add(b).add(c); nb[b].add(a).add(c); nb[c].add(a).add(b); }
  const start = new Int32Array(m + 1), list = []; nb.forEach((s, i) => { s.forEach((v) => list.push(v)); start[i + 1] = list.length; });
  const RE = { torso: /spine|clavicle/, pelvis: /pelvis/, uarm: /upperarm/, larm: /lowerarm/, hand: /hand|index|middle|pinky|ring|thumb/, thigh: /thigh/, calf: /calf/, foot: /foot|ball/, neck: /neck/, head: /Head/ }, reg = {}; for (const k in RE) reg[k] = new Float32Array(m);
  const SI = base.attributes.skinIndex, SW = base.attributes.skinWeight, kind = bones.map((b) => Object.keys(RE).find((k) => RE[k].test(b.name)));
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const w = SW.getComponent(i, k), r = kind[SI.getComponent(i, k)]; if (w > 0 && r) reg[r][id[i]] = Math.max(reg[r][id[i]], w); }
  let ay = 0, az = 0, ac = 0, top = -9; for (let i = 0; i < n; i++) { if (Math.abs(Math.abs(P.getX(i)) - 0.45) < 0.03) { ay += P.getY(i); az += P.getZ(i); ac++; } top = Math.max(top, P.getY(i)); }   // the arms point straight out sideways in the rest pose
  const t = { n, m, id, start, list: new Int32Array(list), reg, index: ix, arm: { y: ay / ac, z: az / ac }, dh: top - 1.767, base }; topo.set(base, t); return t;
}
export function weldPoints(t, A) { const q = new Float32Array(t.m * 3); for (let i = 0; i < t.n; i++) { const v = t.id[i]; q[v * 3] = A.getX(i); q[v * 3 + 1] = A.getY(i); q[v * 3 + 2] = A.getZ(i); } return q; }
// moves every point part of the way to the middle of its neighbours; mask 0 keeps it still, points outside `on` are ignored
export function smooth(t, q, mask, times, on) {
  const o = new Float32Array(q.length);
  for (let r = 0; r < times; r++) { o.set(q);
    for (let v = 0; v < t.m; v++) { const k = mask[v]; if (!(k > 0)) continue; let x = 0, y = 0, z = 0, c = 0; for (let j = t.start[v]; j < t.start[v + 1]; j++) { const u = t.list[j]; if (on && !on[u]) continue; x += o[u * 3]; y += o[u * 3 + 1]; z += o[u * 3 + 2]; c++; } if (c < 3) continue;
      q[v * 3] += (x / c - o[v * 3]) * k; q[v * 3 + 1] += (y / c - o[v * 3 + 1]) * k; q[v * 3 + 2] += (z / c - o[v * 3 + 2]) * k; } }
  return q;
}
export function weldNormals(t, q, index = t.index) {
  const N = new Float32Array(t.m * 3);
  for (let i = 0; i < index.length; i += 3) { const a = t.id[index[i]] * 3, b = t.id[index[i + 1]] * 3, c = t.id[index[i + 2]] * 3, ux = q[b] - q[a], uy = q[b + 1] - q[a + 1], uz = q[b + 2] - q[a + 2], vx = q[c] - q[a], vy = q[c + 1] - q[a + 1], vz = q[c + 2] - q[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const p of [a, b, c]) { N[p] += nx; N[p + 1] += ny; N[p + 2] += nz; } }
  for (let v = 0; v < t.m; v++) { const l = Math.hypot(N[v * 3], N[v * 3 + 1], N[v * 3 + 2]) || 1; N[v * 3] /= l; N[v * 3 + 1] /= l; N[v * 3 + 2] /= l; }
  return N;
}
// The figures themselves: real human shapes (made with MakeHuman, CC0) laid onto the points of the character meshes, so the skin picture,
// the bones, the faces and the hands stay as they are. One file holds for the man and the woman: medium, slim, fuller, heavy, strong, child.
const SHAPES = ['g1', 'g0', 'g2', 'g3', 'fit', 'kid'], FIG = {};
export function readBodies(buf) {
  const D = new DataView(buf); let at = 48;
  ['man', 'woman'].forEach((s, w) => { const m = D.getUint32(w * 24, true), o = FIG[s] = { m }; let cur = new Float32Array(m * 3), q = new Int16Array(buf, at, m * 3); at += m * 6;
    for (let c = 0; c < 3; c++) for (let v = 0; v < m; v++) cur[v * 3 + c] = q[c * m + v] / 16000; o.g1 = cur;
    for (let k = 1; k < 6; k++) { const st = D.getFloat32(w * 24 + k * 4, true), d = new Int8Array(buf, at, m * 3), p = new Float32Array(m * 3); at += m * 3; for (let c = 0; c < 3; c++) for (let v = 0; v < m; v++) p[v * 3 + c] = o.g1[v * 3 + c] + d[c * m + v] * st; o[SHAPES[k]] = p; } });
}

// build: 0 slim, 1 medium, 2 fuller, 3 heavy, or anything between. strong: broad shoulders and firm arms
const cache = new Map();
export function villagerBody(geo, bones, woman, build = 1, child = false, strong = false) {
  const key = (woman ? 'w' : 'm') + build + (child ? 'c' : '') + (strong ? 's' : ''); if (cache.has(key)) return cache.get(key);
  const t = topology(geo, bones), N0 = geo.attributes.normal, R = t.reg, F = FIG[woman ? 'woman' : 'man'], q = weldPoints(t, geo.attributes.position), g3 = Math.max(0, Math.min(3, build)), i0 = Math.min(2, Math.floor(g3)), A = child ? F.kid : F['g' + i0], B = child ? F.kid : F['g' + (i0 + 1)], f = g3 - i0, st = strong && !child ? 0.8 : 0;
  if (!t.set) { t.set = 1; let y = 0, z = 0, c = 0; for (let v = 0; v < t.m; v++) if (Math.abs(Math.abs(F.g1[v * 3]) - 0.4) < 0.1) { y += F.g1[v * 3 + 1]; z += F.g1[v * 3 + 2]; c++; } t.arm = { y: y / c, z: z / c }; }
  const mask = new Float32Array(t.m);
  for (let v = 0; v < t.m; v++) { mask[v] = Math.min(1, 1.6 * Math.max(0, 1 - Math.max(R.head[v] * 1.6, R.hand[v], R.foot[v])));
    for (let c = 0; c < 3; c++) { const i = v * 3 + c, p = A[i] + (B[i] - A[i]) * f; q[i] = p + (F.fit[i] + (p - F.g1[i]) * 0.5 - p) * st; } }
  if (child) for (let v = 0; v < t.m; v++) { const i = v * 3, a = Math.min(1, R.uarm[v] + R.larm[v]) * (1 - R.hand[v]), b = Math.min(1, R.torso[v] + R.pelvis[v]) * (1 - R.neck[v]) * (1 - R.head[v]); q[i] *= 1 - 0.1 * b * (1 - R.uarm[v]); q[i + 1] = t.arm.y + (q[i + 1] - t.arm.y) * (1 - 0.2 * a); q[i + 2] = t.arm.z + (q[i + 2] - t.arm.z) * (1 - 0.2 * a); }   // children have thin arms and a narrow chest
  if (woman) for (let v = 0; v < t.m; v++) { const i = v * 3, ax = Math.abs(q[i]), h = q[i + 1] - t.arm.y; if (ax < 0.08 || ax > 0.4 || R.neck[v] > 0.3) continue; const k = Math.exp(-(((ax - 0.175) / (ax < 0.175 ? 0.045 : 0.11)) ** 2)); if (h > 0) q[i + 1] -= h * 0.22 * k; q[i + 2] = t.arm.z + (q[i + 2] - t.arm.z) * (1 - 0.1 * k * R.uarm[v]); }   // soft, sloping shoulders
  if (!child) { const G = (v, m, s) => Math.exp(-(((v - m) / s) ** 2)), up = woman ? 0 : 0.045;
    // the back of the neck: in under the skull, then out again in one soft line to the shoulders
    const M = new Float32Array(t.m); for (let v = 0; v < t.m; v++) { const i = v * 3, y = q[i + 1] - up, z = q[i + 2], ax = Math.abs(q[i]); if (ax > 0.16 || y < 1.3 || y > 1.64 || R.uarm[v] > 0.2) continue; const back = Math.max(0, Math.min(1, (0.0 - z) / 0.06)), on = back * back * (3 - 2 * back);
      q[i + 2] += on * ((woman ? 0.017 : 0.01) * G(y, 1.553, 0.034) * G(ax, 0, 0.06) - (woman ? 0.021 : 0.012) * G(y, 1.435, 0.05) * G(ax, 0, 0.085)); M[v] = on * Math.max(0, Math.min(1, (y - 1.4) / 0.05, (1.6 - y) / 0.03)) * 0.5; } smooth(t, q, M, 5);
    // a grown woman's chest: fuller, rounder below than above
    if (woman) for (let v = 0; v < t.m; v++) { const i = v * 3, ax = Math.abs(q[i]), y = q[i + 1], z = q[i + 2]; if (z < 0.02 || y < 1.12 || y > 1.46 || R.uarm[v] > 0.6) continue; const k = G(ax, 0.086, ax < 0.086 ? 0.054 : 0.066) * G(y, 1.285, y > 1.285 ? 0.085 : 0.06) * Math.min(1, (z - 0.02) / 0.05) * (1 - R.uarm[v]); q[i + 2] += 0.006 * k; q[i] += Math.sign(q[i]) * 0.003 * k; q[i + 1] -= 0.004 * k; } if (woman) { herBody(t, q, g3, smooth); herForm(t, q, g3, smooth); herHands(t, q); herFeet(t, q, smooth); herRest(t, q, smooth); herFit(t, q, g3, smooth, geo, bones); } }
  const N = weldNormals(t, q); if (woman && !child) instep(t.m, q, N);
  const pos = new Float32Array(t.n * 3), nor = new Float32Array(t.n * 3);
  for (let i = 0; i < t.n; i++) { const v = t.id[i] * 3, k = woman && !child && !(R.head[t.id[i]] > 0.2) ? 1 : mask[t.id[i]]; for (let c = 0; c < 3; c++) { pos[i * 3 + c] = q[v + c]; nor[i * 3 + c] = N0.getComponent(i, c) * (1 - k) + N[v + c] * k; } }
  let g = geo.clone(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.userData = { base: geo, grown: woman && !child, wide: child ? 0 : Math.max(0, build - 1) * 0.055 + (strong ? 0.07 : 0) }; g.boundingSphere = null; if (woman && !child) { herSkin(g, t, weldPoints(t, geo.attributes.position), bones); g = herCollar(g, t, bones, { topology, weldPoints, weldNormals, smooth }, g3); } cache.set(key, g); return g;
}
// takes the angry slant out of the eyebrows
export function softBrows(geo) {
  const P = geo.attributes.position, lash = lashes(geo), hair = []; let n = 0, sx = 0, sy = 0, sxx = 0, sxy = 0; for (let i = 0; i < P.count; i++) { const x = Math.abs(P.getX(i)), y = P.getY(i); n++; sx += x; sy += y; sxx += x * x; sxy += x * y; if (!lash[i]) hair.push(i); }
  const b = (n * sxy - sx * sy) / (n * sxx - sx * sx || 1), mx = sx / n; geo.userData.lash = lash; for (const i of hair) { const x = Math.abs(P.getX(i)) - mx; P.setY(i, P.getY(i) - b * x * 1.15 - x * x * 5 + 0.002); } P.needsUpdate = true;
}
// the eyelashes are in the same mesh as the eyebrows: the lower one of the two loose parts on each side
function lashes(geo) {
  const P = geo.attributes.position, I = geo.index.array, par = Int32Array.from({ length: P.count }, (_, i) => i), at = new Map(), find = (a) => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; };
  for (let i = 0; i < P.count; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map((v) => Math.round(v * 1e5)).join(); if (at.has(k)) par[find(i)] = find(at.get(k)); else at.set(k, i); } for (let i = 0; i < I.length; i += 3) { par[find(I[i])] = find(I[i + 1]); par[find(I[i + 1])] = find(I[i + 2]); }
  const sum = new Map(); for (let i = 0; i < P.count; i++) { const r = find(i), q = sum.get(r) || [0, 0]; q[0] += P.getY(i); q[1]++; sum.set(r, q); } const ys = [...sum.values()].map((q) => q[0] / q[1]), mid = (Math.min(...ys) + Math.max(...ys)) / 2; return Uint8Array.from({ length: P.count }, (_, i) => { const q = sum.get(find(i)); return q[0] / q[1] < mid ? 1 : 0; });
}
// arms hang by the sides, feet closer together, fingers half open, instead of a hero stance
export function relaxClips(clips, model) {
  model.updateMatrixWorld(true); const bones = {}; model.traverse((o) => { if (o.isBone) bones[o.name] = o; });
  const wq = new THREE.Quaternion(), k = new THREE.Quaternion(), off = (name, axis, ang) => { const b = bones[name]; if (!b) return null; b.parent.getWorldQuaternion(wq); return wq.clone().invert().multiply(k.setFromAxisAngle(axis, ang)).multiply(wq); };
  const Z = new THREE.Vector3(0, 0, 1), set = { Idle_Loop: [0.21, 0.17], Walk_Loop: [0.2, 0.06], Idle_Talking_Loop: [0.14, 0.16], Jog_Fwd_Loop: [0.1, 0.03] }, q = new THREE.Quaternion(), r = new THREE.Quaternion();
  clips.forEach((c) => { const s = set[c.name] || [0, 0], calm = /Jog|Sprint/.test(c.name) ? 0.35 : set[c.name] ? 0.75 : 0.62; if (c.userData_relaxed) return; c.userData_relaxed = true; c.tracks = c.tracks.filter((t) => !/hand_[lr]\.scale$/.test(t.name)); const leftSign = 1;
    const adj = !set[c.name] ? {} : { upperarm_l: off('upperarm_l', Z, -s[0] * leftSign), upperarm_r: off('upperarm_r', Z, s[0]), thigh_l: off('thigh_l', Z, -s[1]), thigh_r: off('thigh_r', Z, s[1]), foot_l: null, foot_r: null };
    c.tracks.forEach((t) => { if (!/\.quaternion$/.test(t.name)) return; const bn = t.name.replace(/\.quaternion$/, '').replace(/^.*[\/\]]/, ''), a = adj[bn], v = t.values;
      if (a) for (let i = 0; i < v.length; i += 4) { q.set(v[i], v[i + 1], v[i + 2], v[i + 3]).premultiply(a); v[i] = q.x; v[i + 1] = q.y; v[i + 2] = q.z; v[i + 3] = q.w; }
      else if (/^(index|middle|pinky|ring|thumb)_0[123]/.test(bn) && bones[bn]) { r.copy(bones[bn].quaternion); for (let i = 0; i < v.length; i += 4) { q.set(v[i], v[i + 1], v[i + 2], v[i + 3]).slerp(r, bn[0] === 't' ? Math.min(0.85, calm + 0.2) : calm); v[i] = q.x; v[i + 1] = q.y; v[i + 2] = q.z; v[i + 3] = q.w; } } }); });
  clips.forEach((c) => { const k = { Idle_Loop: [0.74, 0.8], Idle_Talking_Loop: [0.62, 0.72], Walk_Loop: [0.45, 0] }[c.name]; if (k && !c.userData_up) { c.userData_up = true; standUp(c, bones, model, k[0], k[1]); } });
}
// people stand upright: the back and the knees go most of the way to straight, and the feet stay where they were on the ground
function standUp(c, bones, model, back, legs) {
  const T = {}; c.tracks.forEach((t) => { const m = /([^\/.\]]+)\.(quaternion|position)$/.exec(t.name); if (m) T[m[1] + '.' + m[2][0]] = t; });
  const rest = new Map(), names = Object.keys(bones).filter((n) => /spine|pelvis|neck|Head|thigh|calf|foot|root|clavicle|upperarm|lowerarm/.test(n)); names.forEach((n) => rest.set(n, [bones[n].quaternion.clone(), bones[n].position.clone()]));
  const pt = T['pelvis.p'], f = new THREE.Vector3(), g = new THREE.Vector3(), q = new THREE.Quaternion(), low = [], at = (t) => { names.forEach((n) => { if (T[n + '.q']) { const v = (T[n + '.q'].I ||= T[n + '.q'].createInterpolant(new Float32Array(4))).evaluate(t); bones[n].quaternion.fromArray(v).normalize(); } if (T[n + '.p']) bones[n].position.fromArray((T[n + '.p'].J ||= T[n + '.p'].createInterpolant(new Float32Array(3))).evaluate(t)); }); model.updateMatrixWorld(true); bones.foot_l.getWorldPosition(f); bones.foot_r.getWorldPosition(g); return new THREE.Vector3((f.x + g.x) / 2, Math.min(f.y, g.y), (f.z + g.z) / 2); };
  if (pt) for (const t of pt.times) low.push(at(t));
  const arms = !/Talking/.test(c.name) ? [['upperarm_l', -0.12], ['upperarm_r', 0.12], ['lowerarm_l', 0.07], ['lowerarm_r', -0.07]].filter(([n]) => T[n + '.q']).map(([n, a]) => { const e = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), a); return [n, T[n + '.q'], Array.from(T[n + '.q'].times, (t) => { at(t); return bones[n].getWorldQuaternion(new THREE.Quaternion()).premultiply(e); })]; }) : [];   // the arms keep hanging straight down, the elbows close to the body
  names.forEach((n) => { const k = /thigh|calf|foot/.test(n) ? legs : /neck|Head/.test(n) ? back * 0.8 : /spine|pelvis/.test(n) ? back : 0, t = T[n + '.q']; if (!k || !t) return; const v = t.values, r = rest.get(n)[0]; for (let i = 0; i < v.length; i += 4) { q.set(v[i], v[i + 1], v[i + 2], v[i + 3]).slerp(r, k); v[i] = q.x; v[i + 1] = q.y; v[i + 2] = q.z; v[i + 3] = q.w; } });
  for (const [n, a] of [['clavicle_l', 0.035], ['clavicle_r', -0.035]]) { const t = T[n + '.q']; if (!t) continue; const turn = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), a), pw = bones[n].parent.getWorldQuaternion(new THREE.Quaternion()), k = pw.clone().invert().multiply(turn).multiply(pw), v = t.values; for (let i = 0; i < v.length; i += 4) { q.set(v[i], v[i + 1], v[i + 2], v[i + 3]).premultiply(k); v[i] = q.x; v[i + 1] = q.y; v[i + 2] = q.z; v[i + 3] = q.w; } }   // the shoulders rest level, not drawn up and not hanging
  if (pt) { const mv = Array.from(pt.times, (t, i) => { const d = low[i].sub(at(t)); if (!legs) d.set(0, 0, 0); return d.applyQuaternion(bones.pelvis.parent.getWorldQuaternion(q).invert()); }); mv.forEach((d, i) => { pt.values[i * 3] += d.x; pt.values[i * 3 + 1] += d.y; pt.values[i * 3 + 2] += d.z; }); }
  arms.forEach(([n, t, w]) => { const o = w.map((k, i) => { at(t.times[i]); return bones[n].parent.getWorldQuaternion(q).invert().multiply(k).toArray(); }); o.forEach((k, i) => t.values.set(k, i * 4)); });
  c.tracks.forEach((t) => { delete t.I; delete t.J; }); names.forEach((n) => { bones[n].quaternion.copy(rest.get(n)[0]); bones[n].position.copy(rest.get(n)[1]); }); model.updateMatrixWorld(true);
}
