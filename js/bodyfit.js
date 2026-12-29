// Turns the base character meshes into ordinary village people: soft slim, medium or heavier bodies instead of muscles,
// level eyebrows, a relaxed way of standing. Also the shared mesh helpers the wardrobe uses to hang cloth loosely on them.
import * as THREE from 'three';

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
const gauss = (x, c, w) => Math.exp(-((x - c) * (x - c)) / (2 * w * w));

// build: 0 slim, 1 medium, 2 heavier with a belly, anything between or a little beyond. strong: broad shoulders and firm arms. child: narrow shoulders and a flat, straight body
const between = (a, g) => { const i = g < 1 ? 0 : g < 2 ? 1 : 2; return a[i] + (a[i + 1] - a[i]) * (g - i); };
const cache = new Map();
export function villagerBody(geo, bones, woman, build = 1, child = false, strong = false) {
  const key = (woman ? 'w' : 'm') + build + (child ? 'c' : '') + (strong ? 's' : ''); if (cache.has(key)) return cache.get(key);
  const t = topology(geo, bones), ARM = t.arm, up = t.dh * 0.85, P = geo.attributes.position, N0 = geo.attributes.normal, R = t.reg, q = weldPoints(t, P), mask = new Float32Array(t.m), soft = new Float32Array(t.m);
  for (let v = 0; v < t.m; v++) { const keep = Math.max(R.head[v], R.neck[v] * 0.8, R.hand[v], R.foot[v]); mask[v] = 0.55 * Math.max(0, 1 - keep); const y = q[v * 3 + 1], z = q[v * 3 + 2]; soft[v] = R.torso[v] * (z > -0.02 ? 1 : 0.4) * gauss(y, 1.28 + up, 0.1) * 0.6; }
  smooth(t, q, mask, strong ? (woman ? 6 : 3) : 9); smooth(t, q, soft, woman || child ? 60 : strong ? 6 : 26);
  const st = strong ? 1 : 0, pick = (kid, three, firm) => child ? kid : between(three, build) * (1 - 0.75 * st) + Math.max(firm, between(three, build)) * 0.75 * st;
  const armU = pick(0.7, woman ? [0.74, 0.81, 0.92, 1.08] : [0.76, 0.86, 0.95, 1.08], woman ? 0.9 : 1.15), armL = pick(0.76, woman ? [0.86, 0.93, 1, 1.1] : [0.88, 0.96, 1.02, 1.12], woman ? 1 : 1.12), wx = pick(0.8, woman ? [0.88, 0.94, 1.03, 1.2] : [0.92, 1.0, 1.06, 1.2], woman ? 0.99 : 1.14), wz = pick(0.84, [0.86, 0.93, 1.06, 1.26], woman ? 0.96 : 1.08), th = pick(0.76, [0.8, 0.86, 0.97, 1.12], woman ? 0.92 : 1), hip = pick(0.84, woman ? [0.86, 0.92, 1.02, 1.2] : [0.88, 0.94, 1.04, 1.2], woman ? 0.92 : 0.95), belly = child ? 0 : between([0, 0.012, 0.075, 0.125], build) * (woman ? 0.7 : 1) * (1 - 0.45 * st);
  for (let v = 0; v < t.m; v++) { const i = v * 3; let x = q[i], y = q[i + 1], z = q[i + 2]; const ua = R.uarm[v], la = R.larm[v], to = R.torso[v], pe = R.pelvis[v], tg = R.thigh[v], ca = R.calf[v];
    const ka = 1 - ua * (1 - armU) - la * (1 - armL) * (1 - R.hand[v]); y = ARM.y + (y - ARM.y) * (ua + la > 0.3 ? ka : 1); z = ARM.z + (z - ARM.z) * (ua + la > 0.3 ? ka : 1);
    if (to > 0) { const k = to * (1 - R.neck[v]) * (1 - ua) * (y > 1.38 + up ? Math.max(0, 1 - (y - 1.38 - up) / 0.08) : 1); x *= 1 - k * (1 - wx); z = -0.03 + (z + 0.03) * (1 - k * (1 - wz)); }
    if (!woman && !child && R.neck[v] > 0 && R.head[v] < 0.5) x *= 1 + 0.09 * R.neck[v];   // a sturdy neck
    if (pe + tg > 0) { const k = Math.min(1, pe + tg * 0.6); x *= 1 - k * (1 - hip); z = -0.02 + (z + 0.02) * (1 - k * (1 - hip)); }
    if (tg + ca > 0.3) { const s = Math.sign(q[i]) || 1, cx = s * (0.1 + (0.9 - y) * 0.03), k = tg * th + ca * (th + 0.06) + Math.max(0, 1 - tg - ca), kk = Math.min(1, k); x = cx + (x - cx) * kk; z = -0.02 + (z + 0.02) * kk; }
    if (!child && to + pe > 0.2 && ua < 0.4) { const c = woman ? 1.13 : 1.1 + up * 0.5, w = between(woman ? [0.15, 0.14, 0.08, 0.02] : [0.05, 0.05, 0.01, 0], build), k = w * gauss(y, c, 0.075) * (1 - ua); x *= 1 - k; z = -0.03 + (z + 0.03) * (1 - k * 0.5); }   // a natural waist
    if (belly && y > 0.85 && y < 1.35) { const b = gauss(y, 1.06, 0.09); if (z > -0.03) z += belly * b * Math.max(0, 1 - Math.abs(x) / 0.2); x *= 1 + belly * b * 1.3; }
    q[i] = x; q[i + 1] = y; q[i + 2] = z; }
  if (woman && !child) { // a grown woman's natural figure: soft bust, waist, hips and seat, all flowing into each other
    const B = between([0.044, 0.054, 0.062, 0.07], build) * (1 - 0.2 * st), S = between([0.036, 0.043, 0.048, 0.054], build), W = between([0.13, 0.14, 0.12, 0.09], build), yb = 1.255 + up;
    for (let v = 0; v < t.m; v++) { const i = v * 3, ax = Math.abs(q[i]), y = q[i + 1], z = q[i + 2], arm = Math.min(1, R.uarm[v] * 1.6), pe = Math.min(1, R.pelvis[v] + R.thigh[v] + R.torso[v]);
      if (R.torso[v] > 0.2 && z > -0.02) q[i + 2] += B * (1 - arm) * Math.min(1, (z + 0.02) / 0.06) * Math.exp(-(((y - yb) / (y > yb ? 0.085 : 0.058)) ** 2) / 2) * (0.25 + 0.75 * gauss(ax, 0.075, 0.045));
      if (pe > 0.3 && y > 0.6) { const h = gauss(y, 0.9, 0.085) * (1 - arm); q[i] *= 1 + W * h; if (z < -0.02) q[i + 2] -= S * (1 - arm) * Math.min(1, (-0.02 - z) / 0.06) * gauss(y, 0.905, 0.066) * (0.45 + 0.55 * gauss(ax, 0.075, 0.05)); } } }
  smooth(t, q, mask, 2);
  const N = weldNormals(t, q), pos = new Float32Array(t.n * 3), nor = new Float32Array(t.n * 3);
  for (let i = 0; i < t.n; i++) { const v = t.id[i] * 3, k = Math.min(1, mask[t.id[i]] * 2.4); for (let c = 0; c < 3; c++) { pos[i * 3 + c] = q[v + c]; nor[i * 3 + c] = N0.getComponent(i, c) * (1 - k) + N[v + c] * k; } }
  const g = geo.clone(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.userData = { base: geo, wide: child ? 0 : Math.max(0, build - 1) * 0.055 + st * 0.07 }; g.boundingSphere = null; cache.set(key, g); return g;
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
}
