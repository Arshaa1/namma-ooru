// How a grown woman sits on a chair: the trunk upright, both feet flat on the floor, the hands on the thighs.
// The skin of hips and knees bends round the joint and keeps its distance from it, so the seat stays round and the thighs full; where she touches the chair it is pressed flat.
// That shape is worked out once for each body, the first time it sits, and is kept as a shape key: standing, it is switched off and nothing of it is there.
import { BufferAttribute, BufferGeometry, Matrix4, Quaternion, Vector3 } from 'three';
import { topology, weldPoints, weldNormals } from './bodyfit.js?v=306';
const V = () => new Vector3(), A = V(), B0 = V(), C = V(), D = V(), P = V(), g = new Quaternion(), w = new Quaternion(), u = new Quaternion(), r = new Quaternion(), e = new Quaternion(), X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), DOWN = V();
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
export const SEAT = 0.46;                 // the chairs of the village are this high
const PRESS = 0.014, SPREAD = 0.03, HY0 = 0.577, BACK = -0.162, FOOT = 0.071, BARE = 0.008, KNEE = 0.105;
const at = (av, b, o) => av.group.worldToLocal(b.getWorldPosition(o));
// the resting place and turn of a bone
function rest(av) { const k = av.bodyMesh.skeleton; if (av.sitRest && av.sitRest.k === k) return av.sitRest; const R = { k, q: {}, p: {} }; k.bones.forEach((b, i) => { const m = k.boneInverses[i].clone().invert(); R.p[b.name] = V().setFromMatrixPosition(m); R.q[b.name] = new Quaternion().setFromRotationMatrix(m); }); return av.sitRest = R; }
// gives a bone a turn in the space of the avatar
function put(av, n, q, k) { const b = av.bones[n]; if (!b) return; av.group.getWorldQuaternion(g); b.parent.getWorldQuaternion(w); u.copy(w.invert()).multiply(g).multiply(q); b.quaternion.slerp(u, k); b.updateMatrixWorld(true); }
const TRUNK = [['pelvis', -0.05], ['spine_01', -0.02], ['spine_02', 0], ['spine_03', 0.02], ['neck_01', 0.02], ['clavicle_l', 0], ['clavicle_r', 0]];
function pose(av, k, hy, hz, time, legs) {
  const B = av.bones, R = rest(av), S = av.stance || (av.stance = { side: 1, keep: [] }), br = Math.sin((time || 0) * 1.5) * 0.006;
  const keep = (n) => { const b = B[n]; if (b) S.keep.push([b, ((av.kept && av.kept.get(b)) || b.quaternion).clone(), n === 'pelvis' ? b.position.clone() : null]); };
  av.group.updateWorldMatrix(true, false); av.body.updateMatrixWorld(true); const head = B.Head && av.group.getWorldQuaternion(g).clone().invert().multiply(B.Head.getWorldQuaternion(new Quaternion()));
  for (const [n, a] of TRUNK) { if (!B[n]) continue; keep(n); put(av, n, r.setFromAxisAngle(X, a + (n === 'spine_03' ? -br : n === 'neck_01' ? br * 0.5 : 0)).multiply(R.q[n]), k); }
  if (B.Head) { keep('Head'); put(av, 'Head', e.copy(R.q.Head).slerp(head, 0.3), k); }
  at(av, B.thigh_l, A); at(av, B.thigh_r, B0); at(av, B.pelvis, P); P.x -= (A.x + B0.x) / 2 * k; P.y += (hy - (A.y + B0.y) / 2) * k; P.z += (hz - (A.z + B0.z) / 2) * k; av.group.localToWorld(P); B.pelvis.parent.worldToLocal(P); B.pelvis.position.copy(P); B.pelvis.updateMatrixWorld(true);
  const fy = FOOT + (av.unshod || !av.layers.some((m) => m.userData.shoe && m.visible) ? BARE : 0);
  for (const [s, sg] of [['l', 1], ['r', -1]]) { const th = 'thigh_' + s, ca = 'calf_' + s, fo = 'foot_' + s; keep(th); keep(ca); keep(fo);
    at(av, B[th], A); at(av, B[ca], C); at(av, B[fo], B0); const L1 = A.distanceTo(C), L2 = C.distanceTo(B0);
    // the knee: over the ankle, as high as the shin; a chair that is too high or too low is met by the thigh
    const dx = sg * KNEE - A.x, ky = legs ? Math.max(A.y - 0.3, Math.min(A.y + 0.3, fy + L2 * 0.9995)) : A.y - 0.02, dy = ky - A.y, dz = Math.sqrt(Math.max(0.01, L1 * L1 - dx * dx - dy * dy)); D.set(dx, dy, dz).normalize(); DOWN.copy(R.p[ca]).sub(R.p[th]).normalize();
    put(av, th, r.setFromUnitVectors(DOWN, D).multiply(R.q[th]), k); at(av, B[ca], A); D.set(sg * (KNEE + 0.004), legs ? fy : A.y - L2, A.z + 0.012).sub(A).normalize(); DOWN.copy(R.p[fo]).sub(R.p[ca]).normalize();
    put(av, ca, r.setFromUnitVectors(DOWN, D).multiply(R.q[ca]), k); put(av, fo, r.setFromAxisAngle(Y, sg * 0.1).multiply(R.q[fo]), k); }
}
// the outline of the seat on a chair, over the height above it: how far the back line lies in front of its fullest place, and how wide she is there (1: widest)
const REAR = [[0, 0.049], [0.014, 0.028], [0.026, 0.018], [0.038, 0.012], [0.05, 0.007], [0.062, 0.003], [0.08, 0.0005], [0.095, 0], [0.11, 0.001], [0.122, 0.003], [0.134, 0.007], [0.146, 0.011], [0.158, 0.015], [0.17, 0.02], [0.182, 0.027], [0.194, 0.033], [0.206, 0.039], [0.218, 0.044], [0.242, 0.053], [0.266, 0.059], [0.3, 0.061]];
const SIDES = [[0, 0.825], [0.014, 0.905], [0.026, 0.948], [0.038, 0.971], [0.05, 0.988], [0.062, 0.997], [0.074, 1], [0.086, 0.993], [0.098, 0.98], [0.11, 0.963], [0.122, 0.95], [0.134, 0.93], [0.146, 0.912], [0.158, 0.893], [0.17, 0.87], [0.182, 0.848], [0.194, 0.823], [0.206, 0.8], [0.22, 0.775]];
const curve = (L, x) => { let n = 1; while (n < L.length - 1 && L[n][0] < x) n++; const [a, y] = L[n - 1], [b, w] = L[n]; return mix(y, w, Math.min(1, Math.max(0, (x - a) / (b - a)))); };
// like smooth() of the body, but it only walks over the points that are to move
let list = new Int32Array(0), next = new Float32Array(0);
function smooth(T, q, mask, times) {
  if (list.length < T.m) { list = new Int32Array(T.m); next = new Float32Array(T.m * 3); } let n = 0; const S = T.start, N = T.list; for (let v = 0; v < T.m; v++) if (mask[v] && S[v + 1] - S[v] > 2) list[n++] = v;
  for (let r = 0; r < times; r++) { for (let a = 0; a < n; a++) { const v = list[a], e = S[v + 1]; let x = 0, y = 0, z = 0; for (let j = S[v]; j < e; j++) { const u = N[j] * 3; x += q[u]; y += q[u + 1]; z += q[u + 2]; } const c = 1 / (e - S[v]), k = mask[v], i = v * 3, o = a * 3; next[o] = q[i] + (x * c - q[i]) * k; next[o + 1] = q[i + 1] + (y * c - q[i + 1]) * k; next[o + 2] = q[i + 2] + (z * c - q[i + 2]) * k; }
    for (let a = 0; a < n; a++) { const i = list[a] * 3, o = a * 3; q[i] = next[o]; q[i + 1] = next[o + 1]; q[i + 2] = next[o + 2]; } }
}
const made = new WeakMap();   // body -> what it looks like on a chair
function turnOf(m, q) { const p = V(), s = V(); m.decompose(p, q, s); return q; }
// for each body and height: a small and a tall woman hold the thighs a little differently
function* work(av, geo) {
  const sc = av.fit ? av.group.scale.y : 1, key = Math.round(sc * 40), own0 = made.get(geo), all = own0 || new Map(); if (!own0) made.set(geo, all); let G = all.get(key); if (G) return G; geo = all.base || (all.base = geo); const mesh = av.bodyMesh, sk = mesh.skeleton, R = rest(av), T = topology(geo, sk.bones), O = geo.attributes, q = weldPoints(T, O.position), m = T.m;
  // a pose (all of it, or half of the way) and the skin bent into it: p; now: what the bones alone make of it
  const n0 = av.stance ? av.stance.keep.length : 0, own = sk.bones.map((b) => [b, b.quaternion.clone(), b.position.clone()]), I = O.skinIndex, W = O.skinWeight, reg = T.reg, Z = new Float32Array(m), Q = new Float32Array(m);
  const posed = (half) => { pose(av, 1, HY0 + SEAT / sc - SEAT, 0, 0, 1); if (half) for (const b of sk.bones) if (/^(pelvis|thigh|calf|foot)/.test(b.name)) { const t = b.parent.isBone && R.q[b.parent.name] ? r.copy(R.q[b.parent.name]).invert().multiply(R.q[b.name]) : null; if (t) b.quaternion.slerp(t, 0.5); b.updateMatrixWorld(true); }; if (!half) armsDown(av);
    const inv = av.group.matrixWorld.clone().invert(), M = sk.bones.map((b, i) => inv.clone().multiply(b.matrixWorld).multiply(sk.boneInverses[i]).multiply(mesh.bindMatrix)), el = ['l', 'r'].map((x) => at(av, av.bones['lowerarm_' + x], V())); for (const [b, a, p] of own) { b.quaternion.copy(a); b.position.copy(p); } av.stance.keep.length = n0; av.body.updateMatrixWorld(true); return bent(M, el); };
  const bent = (M, elbow) => { const no = (n) => sk.bones.findIndex((b) => b.name === n), E = [];
  for (let c = 0; c < 16; c++) E.push(new Float32Array(m)); { const done = new Uint8Array(m); for (let i = 0; i < T.n; i++) { const v = T.id[i]; if (done[v]) continue; done[v] = 1; for (let k = 0; k < 4; k++) { const a = W.getComponent(i, k); if (a > 0) { const el = M[I.getComponent(i, k)].elements; for (let c = 0; c < 16; c++) E[c][v] += el[c] * a; } } } }
  const lin = (v, x, y, z, o, i) => { for (let c = 0; c < 3; c++) o[i + c] = E[c][v] * x + E[4 + c][v] * y + E[8 + c][v] * z + E[12 + c][v]; }, now = new Float32Array(m * 3), p = new Float32Array(m * 3); for (let v = 0; v < m; v++) lin(v, q[v * 3], q[v * 3 + 1], q[v * 3 + 2], now, v * 3); p.set(now);
  const qp = turnOf(M[no('pelvis')], new Quaternion()), side = {}; for (const s of ['l', 'r']) { const h = R.p['thigh_' + s], k = R.p['calf_' + s], th = M[no('thigh_' + s)]; side[s] = { h, k, H0: h.clone().applyMatrix4(M[no('pelvis')]), H: h.clone().applyMatrix4(th), K: k.clone().applyMatrix4(th), K1: k.clone().applyMatrix4(M[no('calf_' + s)]), t: turnOf(th, new Quaternion()), c: turnOf(M[no('calf_' + s)], new Quaternion()) }; }
  const deg = 180 / Math.PI, ang = (a, b) => { const f = Math.atan2(a, b) * deg; return f < -100 ? f + 360 : f; };
  const bend = (S, x, y, z, o) => { if (y > 0.73) { const dy = y - S.h.y, dz = z - S.h.z, a = ang(-dy, -dz), d = Math.hypot(dy, dz), f0 = sm(-30, 64, a) * (1 - sm(128, 232, a)), f1 = mix(sm(0.055, -0.055, dy), f0, sm(0.02, 0.08, d)), f = f1; return o.set(x - S.h.x, dy, dz).applyQuaternion(e.copy(qp).slerp(S.t, f)).add(P.copy(S.H0).lerp(S.H, f)); }
    const dy = y - S.k.y, dz = z - S.k.z, a = ang(-dy, dz), d = Math.hypot(dy, dz), f0 = sm(-48, 48, a) * (1 - sm(128, 232, a)), f = mix(sm(0.04, -0.04, dy), f0, sm(0.012, 0.05, d)); return o.set(x - S.k.x, dy, dz).applyQuaternion(e.copy(S.t).slerp(S.c, f)).add(P.copy(S.K).lerp(S.K1, f)); };
  for (let v = 0; v < m; v++) { const i = v * 3, x = q[i], y = q[i + 1], z = q[i + 2]; if (y > 1.13 || y < 0.2 || reg.uarm[v] + reg.larm[v] + reg.hand[v] > 0.05) continue; const k = (1 - sm(1.03, 1.13, y)) * sm(0.2, 0.3, y), l = y < 0.8 ? (x > 0 ? 1 : 0) : sm(-0.03, 0.03, x); A.set(0, 0, 0); if (l > 0) A.addScaledVector(bend(side.l, x, y, z, C), l); if (l < 1) A.addScaledVector(bend(side.r, x, y, z, C), 1 - l);
    for (let c = 0; c < 3; c++) p[i + c] += (A.getComponent(c) - p[i + c]) * k; Q[v] = k;
    Z[v] = Math.max(sm(0.76, 0.84, y) * (1 - sm(1.02, 1.09, y)), 0.9 * sm(0.42, 0.47, y) * (1 - sm(0.66, 0.73, y))) * 0.5; }
  const Z2 = Z.map((k) => -k * 1.04); for (let n = 0; n < 9; n++) { smooth(T, p, Z, 1); smooth(T, p, Z2, 1); }   // soft, without losing volume
    return { E, now, p, side, elbow }; };
  yield; const F = posed(0), { E, now, p, side } = F;
  yield;
  // between the thighs: one plain, soft surface
  { const L = new Float32Array(m); for (let v = 0; v < m; v++) { const i = v * 3, y = q[i + 1]; if (Q[v] > 0.9) L[v] = 0.62 * (1 - sm(0.035, 0.075, Math.abs(q[i]))) * sm(0.77, 0.81, y) * (1 - sm(0.95, 1.0, y)) * sm(-0.115, -0.07, q[i + 2]); } smooth(T, p, L, 45); }
  // the weight spreads the seat to the sides
  { let l = 9; for (let v = 0; v < m; v++) if (Q[v] > 0.99 && q[v * 3 + 1] > 0.7) l = Math.min(l, p[v * 3 + 1]); for (let v = 0; v < m; v++) { const i = v * 3, h = p[i + 1] - l, y = q[i + 1]; if (Q[v] > 0 && y > 0.62 && y < 1.08) p[i] += Math.sign(p[i]) * SPREAD * sm(0.03, 0.13, Math.abs(p[i])) * (1 - sm(0.03, 0.17, h)) * sm(0.62, 0.74, y) * (1 - sm(0.12, 0.3, p[i + 2] - side.l.H.z)); }
    const L = new Float32Array(m); for (let v = 0; v < m; v++) L[v] = Q[v] > 0.99 && q[v * 3 + 1] > 0.7 ? 0.55 * (1 - sm(0.09, 0.16, p[v * 3 + 1] - l)) * sm(0.05, 0.08, Math.abs(p[v * 3])) : 0; smooth(T, p, L, 14);
    for (let v = 0; v < m; v++) { const i = v * 3, h = p[i + 1] - l; if (Q[v] > 0.99 && q[i + 1] > 0.75 && h > 0) p[i + 1] -= h * 0.95 * (1 - sm(0.03, 0.065, Math.abs(p[i]))) * (1 - sm(0.025, 0.075, h)); } }   // the cleft closes where she sits
  // the chair: what would go into it is pressed flat
  const seat = (v) => Q[v] > 0.99 && q[v * 3 + 1] > 0.7; let low = 9; for (let v = 0; v < m; v++) if (seat(v)) low = Math.min(low, p[v * 3 + 1]); const top = low + PRESS;
  const press = () => { for (let v = 0; v < m; v++) { const i = v * 3 + 1; if (Q[v] > 0 && q[i] > 0.5 && p[i + 1] < side.l.K.z - 0.02) { const d = (p[i] - top) / 0.004; if (d < 6) p[i] = top + 0.004 * Math.log(1 + Math.exp(d)); } } }; press();
  // the outlines, line by line: along one axis (a) the outermost place (of b), over the edges of the skin
  const line = (a, a0, da, N, b, sg, use) => { const L = new Float32Array(N).fill(-9), on = new Uint8Array(m), hi = a0 + N * da; for (let v = 0; v < m; v++) if (Q[v] > 0 && p[v * 3 + a] > a0 - 0.03 && p[v * 3 + a] < hi + 0.03 && use(v)) on[v] = 1; for (let v = 0; v < m; v++) { if (!on[v]) continue; for (let j = T.start[v]; j < T.start[v + 1]; j++) { const u = T.list[j]; if (!on[u]) continue; const y0 = p[v * 3 + a], y1 = p[u * 3 + a]; if (y1 < y0) continue; for (let n = Math.max(0, Math.ceil((y0 - a0) / da)); n < N && a0 + n * da <= y1; n++) { const t = y1 > y0 ? (a0 + n * da - y0) / (y1 - y0) : 0, w0 = p[v * 3 + b], w1 = p[u * 3 + b], w = sg ? sg * mix(w0, w1, t) : Math.abs(mix(w0, w1, t)); if (w > L[n]) L[n] = w; } } }
    if (a === 1) { L[0] = -9; for (let v = 0; v < m; v++) if (on[v] && p[v * 3 + 1] < a0 + 0.002) L[0] = Math.max(L[0], sg ? sg * p[v * 3 + b] : Math.abs(p[v * 3 + b])); }
    for (let n = 1; n < N; n++) if (L[n] < -8) L[n] = L[n - 1]; for (let n = N - 2; n >= 0; n--) if (L[n] < -8) L[n] = L[n + 1]; return (x) => { const f = Math.min(N - 1.001, Math.max(0, (x - a0) / da)), n = f | 0; return mix(L[n], L[n + 1], f - n); }; };
  const hz = side.l.H.z, hw = side.l.H.y - top, back0 = () => { let b = 9; for (let v = 0; v < m; v++) if (Q[v] > 0 && q[v * 3 + 1] > 0.7 && q[v * 3 + 1] < 1.1) b = Math.min(b, p[v * 3 + 2]); return b; }, full = back0(); let wide = 0; for (let v = 0; v < m; v++) if (seat(v) && p[v * 3 + 2] < hz + 0.1) wide = Math.max(wide, Math.abs(p[v * 3]));
  // the seat: full and round down to the chair. Its outline is led to the one it should have, and the skin goes along softly
  const soft = new Float32Array(m), body = (v) => Q[v] > 0 && q[v * 3 + 1] > 0.7, behind = (v) => seat(v) && p[v * 3 + 2] < hz - 0.02, floor = () => { for (let v = 0; v < m; v++) { const i = v * 3 + 1; if (Q[v] > 0 && q[i] > 0.5 && p[i + 1] < side.l.K.z - 0.02 && p[i] < top) p[i] = top; } };
  const RE = () => line(1, top, 0.004, 76, 2, -1, body), WD = () => line(1, top, 0.004, 60, 0, 0, (v) => body(v) && p[v * 3 + 2] < hz + 0.03), rear0 = RE(), wd0 = WD();   // from the waist up the lines stay what they are
  // the fold in the middle: first pulled out flat, later one soft line is laid in
  for (let v = 0; v < m; v++) { const i = v * 3; soft[v] = seat(v) ? 0.6 * (1 - sm(0.03, 0.06, Math.abs(p[i]))) * (1 - sm(-0.06, 0.0, p[i + 2] - hz)) * (1 - sm(0.15, 0.2, p[i + 1] - top)) : 0; } smooth(T, p, soft, 70);
  for (let v = 0; v < m; v++) { const i = v * 3, h = p[i + 1] - top, z = p[i + 2] - hz; soft[v] = seat(v) ? 0.5 * sm(0.08, 0.13, Math.abs(p[i])) * sm(-0.14, -0.08, z) * (1 - sm(0.08, 0.16, z)) * (1 - sm(0.15, 0.22, h)) : 0; } smooth(T, p, soft, 40);
  for (let r = 0; r < 6; r++) { yield; for (let v = 0; v < m; v++) { const i = v * 3, h = p[i + 1] - top; soft[v] = seat(v) ? 0.5 * (1 - sm(0.0, 0.07, p[i + 2] - hz - 0.09 * sm(0.07, 0.11, Math.abs(p[i])))) * (1 - sm(0.1, 0.2, h)) : 0; } smooth(T, p, soft, r < 5 ? 8 : 2); floor();
    { const lo = line(0, -0.07, 0.004, 36, 1, -1, behind); for (let v = 0; v < m; v++) { if (!behind(v)) continue; const i = v * 3, x = p[i], b = -lo(x) - top, h = p[i + 1] - top; if (Math.abs(x) < 0.07) p[i + 1] -= Math.max(0, b - 0.006 * Math.exp(-((x / 0.007) ** 2))) * (1 - sm(0, 0.09, h - b)) * (1 - sm(0.055, 0.07, Math.abs(x))); } }
    for (let n = 0; n < 2; n++) { const rear = RE(), wd = WD();
      for (let v = 0; v < m; v++) { if (!body(v)) continue; const i = v * 3, h = p[i + 1] - top; if (h > 0.25) continue; const zc = -rear(p[i + 1]), xc = wd(p[i + 1]), z = p[i + 2], x = Math.abs(p[i]), up = 1 - sm(0.15, 0.24, h), zt = mix(-rear0(p[i + 1]), full + curve(REAR, h), up), xt = mix(wd0(p[i + 1]), wide * curve(SIDES, h), up), lim = (d) => Math.max(-0.03, Math.min(0.03, d));
        let dz = lim(zt - zc) * sm(0, 0.85, (hz - z) / (hz - zc)); if (x < 0.06 && z < hz - 0.05) dz = mix(dz, zt + 0.014 * (1 - x / 0.06) ** 2 * (1 - sm(0.06, 0.15, h)) - z, 1 - (1 - (1 - sm(0.035, 0.06, x)) * sm(-0.05, -0.09, z - hz) * (1 - sm(0.1, 0.18, h))) ** 0.2);
        p[i + 2] += dz * Q[v]; p[i] += Math.sign(p[i]) * lim(xt - xc) * sm(0.3, 0.8, x / xc) * sm(0.7, 0.8, q[i + 1]) * (1 - sm(0.03, 0.17, z - hz)) * Q[v]; } }
    floor(); }
  yield;
  // the thighs: soft round the knees, a plain line on top from the hip to the knee, and they lie against each other
  { const kz = side.l.K.z, ky = side.l.K.y; for (let r = 0; r < 5; r++) for (const f of [0.55, -0.57]) { for (let v = 0; v < m; v++) { const i = v * 3, y = q[i + 1]; soft[v] = Q[v] > 0.99 ? f * sm(0.36, 0.44, y) * (1 - sm(0.66, 0.74, y)) : 0; } smooth(T, p, soft, 1); }
    const thigh = (v) => Q[v] > 0.99 && q[v * 3 + 1] < 1.0 && q[v * 3 + 1] > 0.5 && Math.abs(p[v * 3]) > 0.04, z0 = hz + 0.045, z1 = kz - 0.01, len = z1 - z0; let y0 = 0;
    for (let r = 0; r < 2; r++) { const up = line(2, z0 - 0.04, 0.01, 50, 1, 1, thigh), y1 = up(z1); if (!r) for (let z = z0; z < z0 + 0.12; z += 0.01) y0 = Math.max(y0, up(z)); for (let v = 0; v < m; v++) { if (!(Q[v] > 0.99)) continue; const i = v * 3, t = (p[i + 2] - z0) / len; if (t <= 0 || t >= 1) continue; const yc = up(p[i + 2]), mid = (top + yc) / 2; p[i + 1] += (mix(y0, y1, t) + 0.05 * t * (1 - t) - yc) * sm(0, 0.8, (p[i + 1] - mid) / (yc - mid)) * (1 - sm(0.94, 1.0, q[i + 1])); } }
    for (let r = 0; r < 2; r++) { const inn = line(2, hz + 0.03, 0.01, 34, 0, -1, (v) => Q[v] > 0.99 && q[v * 3 + 1] < 0.95 && q[v * 3 + 1] > 0.5 && q[v * 3] > 0.004 && p[v * 3 + 1] > top + 0.03); for (let v = 0; v < m; v++) { const i = v * 3, z = p[i + 2]; if (!(Q[v] > 0.99) || q[i + 1] > 0.86) continue; const w = sm(0.03, 0.07, z - hz) * (1 - sm(0.17, 0.33, z - hz)), x = Math.abs(p[i]), xi = -inn(z); if (xi < 0.05) p[i] -= Math.sign(q[i]) * Math.max(0, xi - 0.0015) * w * (1 - sm(0, 0.06, x - xi)); } }
    for (let v = 0; v < m; v++) { const i = v * 3; soft[v] = Q[v] > 0.99 && p[i + 1] > top + 0.09 ? 0.5 * (1 - sm(0.03, 0.07, Math.abs(p[i + 2] - z0))) * sm(0.03, 0.05, Math.abs(p[i])) : 0; } smooth(T, p, soft, 10); floor(); }
  for (let v = 0; v < m; v++) { const i = v * 3, h = p[i + 1] - top; soft[v] = body(v) && p[i + 2] < hz - 0.03 ? 0.5 * Q[v] * sm(0.13, 0.17, h) * (1 - sm(0.23, 0.27, h)) * (1 - sm(0.07, 0.11, Math.abs(p[i]))) : 0; } smooth(T, p, soft, 14);   // the small of the back, plain
  const back = back0();
  // back to the resting body: a shape key is what the bones turn into that shape
  const key1 = ({ E, now, p }, Q, finish) => { const N1 = weldNormals(T, p), N0 = weldNormals(T, now), dp = new Float32Array(T.n * 3), dn = new Float32Array(T.n * 3), m3 = new Matrix4(), dP = new Float32Array(m * 3), dN = new Float32Array(m * 3); if (finish) finish(N1);
    for (let v = 0; v < m; v++) { if (!Q[v]) continue; const i = v * 3; for (let c = 0; c < 16; c++) m3.elements[c] = E[c][v]; m3.elements[15] = 1; m3.invert(); A.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(m3); const el = E, t = (N, o) => o.set(el[0][v] * N[i] + el[1][v] * N[i + 1] + el[2][v] * N[i + 2], el[4][v] * N[i] + el[5][v] * N[i + 1] + el[6][v] * N[i + 2], el[8][v] * N[i] + el[9][v] * N[i + 1] + el[10][v] * N[i + 2]).normalize(); t(N1, C); t(N0, D); for (let c = 0; c < 3; c++) { dP[i + c] = A.getComponent(c) - q[i + c]; dN[i + c] = C.getComponent(c) - D.getComponent(c); } }
    for (let i = 0; i < T.n; i++) for (let c = 0; c < 3; c++) { dp[i * 3 + c] = dP[T.id[i] * 3 + c]; dn[i * 3 + c] = dN[T.id[i] * 3 + c]; } return [new BufferAttribute(dp, 3), new BufferAttribute(dn, 3)]; };
  yield; const K1 = key1(F, Q, (N1) => { for (let v = 0; v < m; v++) { const y = q[v * 3 + 1]; soft[v] = Q[v] * (0.6 * sm(0.36, 0.44, y) * (1 - sm(0.68, 0.76, y)) + (0.3 + 0.35 * (1 - sm(0.05, 0.08, Math.abs(p[v * 3]))) * (1 - sm(0.05, 0.09, p[v * 3 + 1] - top))) * sm(0.74, 0.8, y) * (1 - sm(0.96, 1.02, y))); } smooth(T, N1, soft, 14); for (let v = 0; v < m; v++) { const i = v * 3, h = p[i + 1] - top; if (seat(v) && p[i + 2] < hz - 0.05 && Math.abs(p[i]) < 0.02) N1[i + 1] -= 0.45 * Math.exp(-((p[i] / 0.0055) ** 2)) * (1 - sm(0.07, 0.15, h)); } });
  // half of the way down, and the elbow bent on the thigh: round, without a point
  yield; const F2 = posed(1); yield; const K2 = key1(F2, Q), L = new Float32Array(m), e0 = { E, now, p: now.slice() }; for (let v = 0; v < m; v++) if (reg.uarm[v] + reg.larm[v] > 0.5) { const i = v * 3, b = F.elbow[now[i] > 0 ? 0 : 1]; L[v] = 0.6 * (1 - sm(0.055, 0.115, Math.hypot(now[i] - b.x, now[i + 1] - b.y, now[i + 2] - b.z))); }
  const L2 = L.map((k) => -k * 0.85); for (let n = 0; n < 60; n++) { smooth(T, e0.p, L, 1); smooth(T, e0.p, L2, 1); } smooth(T, e0.p, L, 9); const K3 = key1(e0, L, (N1) => smooth(T, N1, L, 30));
  const o = new BufferGeometry(); for (const k in geo.attributes) o.setAttribute(k, geo.attributes[k]); o.setIndex(geo.index); o.userData = geo.userData; o.morphAttributes.position = [K1[0], K2[0], K3[0]]; o.morphAttributes.normal = [K1[1], K2[1], K3[1]]; o.morphTargetsRelative = true;
  G = { geo: o, top, back }; all.set(key, G); made.set(o, all); return G;
}
function shape(av, geo) { const w = av.sitWork && av.sitWork.geo === geo ? av.sitWork.w : work(av, geo); av.sitWork = null; let g; do g = w.next(); while (!g.done); return g.value; }
// worked out ahead in small steps while she stands about, so that the first sitting down does not stop the game
export function herReady(av) { const geo = av.bodyMesh && av.bodyMesh.geometry; if (!geo || !av.bones.pelvis || av.sitWork === null && av.sitGeo === geo) return; if (!av.sitWork || av.sitWork.geo !== geo) { av.sitGeo = geo; av.sitWork = { geo, w: work(av, geo) }; } if (av.sitWork.w.next().done) av.sitWork = null; }
// k: how far she has sat down (0 to 1); legs 0: the feet hang (swing)
export function herSit(av, k, time, legs = 1) {
  const mesh = av.bodyMesh; if (!mesh || !av.bones.pelvis || k < 0.01) return; const S = shape(av, mesh.geometry); if (mesh.geometry !== S.geo) { mesh.geometry = S.geo; mesh.updateMorphTargets(); }
  const sc = av.fit ? av.group.scale.y : 1; pose(av, k, HY0 + SEAT / sc - SEAT + SEAT / sc - S.top, BACK - S.back, time, legs);
  // the shape follows the bend of the hips, not the clock: straight 0, half way the second shape, on the chair the first
  const f = mesh.morphTargetInfluences, hip = (hipOf(av, 'l') + hipOf(av, 'r')) / 2; if (k > 0.99) S.hip = Math.max(S.hip || 0, hip); const t = k > 0.99 ? 1 : Math.min(1, Math.max(0, (hip - 0.12) / ((S.hip || 1.4) - 0.14))) * Math.min(1, k * 6), h = t < 0.5 ? 0 : t * 2 - 1; f[0] = h; f[1] = t < 0.5 ? t * 2 : 1 - h; f[2] = 0;
}
// how far the thigh is bent up from the trunk
function hipOf(av, s) { const B = av.bones; at(av, B['thigh_' + s], A); at(av, B['calf_' + s], C); C.sub(A).normalize(); return Math.acos(Math.max(-1, Math.min(1, -C.y))); }
// the arms are down: how far the elbows are bent gives them their round shape
export function sitArms(av) { const f = av.bodyMesh && av.bodyMesh.morphTargetInfluences; if (!f || f.length < 3) return; let b = 0; for (const s of ['l', 'r']) { at(av, av.bones['upperarm_' + s], A); at(av, av.bones['lowerarm_' + s], C); at(av, av.bones['hand_' + s], D); A.sub(C); D.sub(C); b += (Math.PI - A.angleTo(D)) / 2; } f[2] = Math.min(1.1, Math.max(0, (b - 0.15) / 1.05)) * Math.min(1, (av.satK || 0) * 2); }
export function herStand(av) { const f = av.bodyMesh && av.bodyMesh.morphTargetInfluences; if (f && f.length) f.fill(0); }
// where the hands go before they are laid down: on the thighs, a hand's breadth behind the knees
const POLE = [0.2, -0.35, -1];
// the hands go to the middle of the thigh, over it all the way down
function armsDown(av, k = 1) { const B = av.bones; for (const [s, sg] of [['l', 1], ['r', -1]]) { if (!B['hand_' + s]) continue; at(av, B['calf_' + s], P); at(av, B['thigh_' + s], A); C.copy(P).sub(A).normalize(); P.lerp(A, 0.5); const n = 0.165 + 0.04 * (1 - k); P.set(P.x + sg * (0.02 + 0.1 * (1 - k)), P.y + C.z * n, P.z - C.y * n); av.group.localToWorld(P); av.reach(B['upperarm_' + s], B['lowerarm_' + s], B['hand_' + s], P.clone(), sg * POLE[0], POLE[1], POLE[2], k); } }
export function sitHands(av) { const H = av.hands, k = sm(0.05, 0.95, av.satK || 0); if (!H.h.l || !H.h.r) return; armsDown(av, k); for (const [s, sg] of [['l', 1], ['r', -1]]) { at(av, av.bones['calf_' + s], P); at(av, av.bones['thigh_' + s], A); P.sub(A).normalize(); H.orient(s, H.turn(s, [-sg * 0.2, P.y, P.z], [0, -P.z, P.y]), k); } }
