// How a grown woman sits on a chair: the trunk upright, both feet flat on the floor, the hands on the thighs.
// The skin of hips and knees bends round the joint and keeps its distance from it, so the seat stays round and the thighs full; where she touches the chair it is pressed flat.
// That shape is worked out once for each body, the first time it sits, and is kept as a shape key: standing, it is switched off and nothing of it is there.
import { BufferAttribute, BufferGeometry, Matrix4, Quaternion, Vector3 } from 'three';
import { topology, weldPoints, weldNormals, smooth } from './bodyfit.js?v=306';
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
const made = new WeakMap();   // body -> what it looks like on a chair
function turnOf(m, q) { const p = V(), s = V(); m.decompose(p, q, s); return q; }
// for each body and height: a small and a tall woman hold the thighs a little differently
function shape(av, geo) {
  const sc = av.fit ? av.group.scale.y : 1, key = Math.round(sc * 40), own0 = made.get(geo), all = own0 || new Map(); if (!own0) made.set(geo, all); let G = all.get(key); if (G) return G; geo = all.base || (all.base = geo); const mesh = av.bodyMesh, sk = mesh.skeleton, R = rest(av), T = topology(geo, sk.bones), O = geo.attributes, q = weldPoints(T, O.position), m = T.m;
  // the bones of the chair pose, from rest to the space of the avatar
  const n0 = av.stance ? av.stance.keep.length : 0, own = sk.bones.map((b) => [b, b.quaternion.clone(), b.position.clone()]); pose(av, 1, HY0 + SEAT / sc - SEAT, 0, 0, 1); { const inv = av.group.matrixWorld.clone().invert(); G = { M: sk.bones.map((b, i) => inv.clone().multiply(b.matrixWorld).multiply(sk.boneInverses[i]).multiply(mesh.bindMatrix)) }; } av.stance.keep.length = n0; for (const [b, a, p] of own) { b.quaternion.copy(a); b.position.copy(p); } av.body.updateMatrixWorld(true);
  const M = G.M, no = (n) => sk.bones.findIndex((b) => b.name === n), I = O.skinIndex, W = O.skinWeight, E = [];
  for (let c = 0; c < 16; c++) E.push(new Float32Array(m)); { const done = new Uint8Array(m); for (let i = 0; i < T.n; i++) { const v = T.id[i]; if (done[v]) continue; done[v] = 1; for (let k = 0; k < 4; k++) { const a = W.getComponent(i, k); if (a > 0) { const el = M[I.getComponent(i, k)].elements; for (let c = 0; c < 16; c++) E[c][v] += el[c] * a; } } } }
  const lin = (v, x, y, z, o, i) => { for (let c = 0; c < 3; c++) o[i + c] = E[c][v] * x + E[4 + c][v] * y + E[8 + c][v] * z + E[12 + c][v]; }, now = new Float32Array(m * 3), p = new Float32Array(m * 3); for (let v = 0; v < m; v++) lin(v, q[v * 3], q[v * 3 + 1], q[v * 3 + 2], now, v * 3); p.set(now);
  const qp = turnOf(M[no('pelvis')], new Quaternion()), side = {}; for (const s of ['l', 'r']) { const h = R.p['thigh_' + s], k = R.p['calf_' + s], th = M[no('thigh_' + s)]; side[s] = { h, k, H0: h.clone().applyMatrix4(M[no('pelvis')]), H: h.clone().applyMatrix4(th), K: k.clone().applyMatrix4(th), K1: k.clone().applyMatrix4(M[no('calf_' + s)]), t: turnOf(th, new Quaternion()), c: turnOf(M[no('calf_' + s)], new Quaternion()) }; }
  const deg = 180 / Math.PI, ang = (a, b) => { const f = Math.atan2(a, b) * deg; return f < -100 ? f + 360 : f; };
  const bend = (S, x, y, z, o) => { if (y > 0.73) { const dy = y - S.h.y, dz = z - S.h.z, a = ang(-dy, -dz), d = Math.hypot(dy, dz), f0 = sm(-30, 64, a) * (1 - sm(128, 232, a)), f1 = mix(sm(0.055, -0.055, dy), f0, sm(0.02, 0.08, d)), f = f1; return o.set(x - S.h.x, dy, dz).applyQuaternion(e.copy(qp).slerp(S.t, f)).add(P.copy(S.H0).lerp(S.H, f)); }
    const dy = y - S.k.y, dz = z - S.k.z, a = ang(-dy, dz), d = Math.hypot(dy, dz), f0 = sm(-48, 48, a) * (1 - sm(128, 232, a)), f = mix(sm(0.04, -0.04, dy), f0, sm(0.012, 0.05, d)); return o.set(x - S.k.x, dy, dz).applyQuaternion(e.copy(S.t).slerp(S.c, f)).add(P.copy(S.K).lerp(S.K1, f)); };
  const Z = new Float32Array(m), Q = new Float32Array(m), reg = T.reg;
  for (let v = 0; v < m; v++) { const i = v * 3, x = q[i], y = q[i + 1], z = q[i + 2]; if (y > 1.13 || y < 0.2 || reg.uarm[v] + reg.larm[v] + reg.hand[v] > 0.05) continue; const k = (1 - sm(1.03, 1.13, y)) * sm(0.2, 0.3, y), l = y < 0.8 ? (x > 0 ? 1 : 0) : sm(-0.03, 0.03, x); A.set(0, 0, 0); if (l > 0) A.addScaledVector(bend(side.l, x, y, z, C), l); if (l < 1) A.addScaledVector(bend(side.r, x, y, z, C), 1 - l);
    for (let c = 0; c < 3; c++) p[i + c] += (A.getComponent(c) - p[i + c]) * k; Q[v] = k;
    Z[v] = Math.max(sm(0.76, 0.84, y) * (1 - sm(1.02, 1.09, y)), 0.9 * sm(0.42, 0.47, y) * (1 - sm(0.66, 0.73, y))) * 0.5; }
  const Z2 = Z.map((k) => -k * 1.04); for (let n = 0; n < 9; n++) { smooth(T, p, Z, 1); smooth(T, p, Z2, 1); }   // soft, without losing volume
  // between the thighs: one plain, soft surface
  { const L = new Float32Array(m); for (let v = 0; v < m; v++) { const i = v * 3, y = q[i + 1]; if (Q[v] > 0.9) L[v] = 0.62 * (1 - sm(0.035, 0.075, Math.abs(q[i]))) * sm(0.77, 0.81, y) * (1 - sm(0.95, 1.0, y)) * sm(-0.115, -0.07, q[i + 2]); } smooth(T, p, L, 45); }
  // the weight spreads the seat to the sides
  { let l = 9; for (let v = 0; v < m; v++) if (Q[v] > 0.99 && q[v * 3 + 1] > 0.7) l = Math.min(l, p[v * 3 + 1]); for (let v = 0; v < m; v++) { const i = v * 3, h = p[i + 1] - l, y = q[i + 1]; if (Q[v] > 0 && y > 0.62 && y < 1.08) p[i] += Math.sign(p[i]) * SPREAD * sm(0.03, 0.13, Math.abs(p[i])) * (1 - sm(0.03, 0.17, h)) * sm(0.62, 0.74, y) * (1 - sm(0.12, 0.3, p[i + 2] - side.l.H.z)); }
    const L = new Float32Array(m); for (let v = 0; v < m; v++) L[v] = Q[v] > 0.99 && q[v * 3 + 1] > 0.7 ? 0.55 * (1 - sm(0.09, 0.16, p[v * 3 + 1] - l)) * sm(0.05, 0.08, Math.abs(p[v * 3])) : 0; smooth(T, p, L, 14);
    for (let v = 0; v < m; v++) { const i = v * 3, h = p[i + 1] - l; if (Q[v] > 0.99 && q[i + 1] > 0.75 && h > 0) p[i + 1] -= h * 0.95 * (1 - sm(0.03, 0.065, Math.abs(p[i]))) * (1 - sm(0.025, 0.075, h)); } }   // the cleft closes where she sits
  // the chair: what would go into it is pressed flat
  let low = 9; for (let v = 0; v < m; v++) if (Q[v] > 0.99 && q[v * 3 + 1] > 0.7) low = Math.min(low, p[v * 3 + 1]); const top = low + PRESS; let back = 9; for (let v = 0; v < m; v++) if (q[v * 3 + 1] > 0.7 && q[v * 3 + 1] < 1.1 && Q[v] > 0) back = Math.min(back, p[v * 3 + 2]);
  for (let v = 0; v < m; v++) { const i = v * 3 + 1; if (Q[v] > 0 && q[i] > 0.5 && p[i + 1] < side.l.K.z - 0.02) { const d = (p[i] - top) / 0.004; if (d < 6) p[i] = top + 0.004 * Math.log(1 + Math.exp(d)); } }
  // back to the resting body: the shape key is what the bones turn into that shape
  const N1 = weldNormals(T, p), N0 = weldNormals(T, now), dp = new Float32Array(T.n * 3), dn = new Float32Array(T.n * 3), m3 = new Matrix4(), dP = new Float32Array(m * 3), dN = new Float32Array(m * 3);
  for (let v = 0; v < m; v++) { if (!Q[v]) continue; const i = v * 3; for (let c = 0; c < 16; c++) m3.elements[c] = E[c][v]; m3.elements[15] = 1; m3.invert(); A.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(m3); const el = m3.elements, t = (N, o) => o.set(el[0] * N[i] + el[4] * N[i + 1] + el[8] * N[i + 2], el[1] * N[i] + el[5] * N[i + 1] + el[9] * N[i + 2], el[2] * N[i] + el[6] * N[i + 1] + el[10] * N[i + 2]).normalize(); t(N1, C); t(N0, D); for (let c = 0; c < 3; c++) { dP[i + c] = A.getComponent(c) - q[i + c]; dN[i + c] = C.getComponent(c) - D.getComponent(c); } }
  for (let i = 0; i < T.n; i++) for (let c = 0; c < 3; c++) { dp[i * 3 + c] = dP[T.id[i] * 3 + c]; dn[i * 3 + c] = dN[T.id[i] * 3 + c]; }
  const o = new BufferGeometry(); for (const k in geo.attributes) o.setAttribute(k, geo.attributes[k]); o.setIndex(geo.index); o.userData = geo.userData; o.morphAttributes.position = [new BufferAttribute(dp, 3)]; o.morphAttributes.normal = [new BufferAttribute(dn, 3)]; o.morphTargetsRelative = true;
  G = { geo: o, top, back }; all.set(key, G); made.set(o, all); return G;
}
// k: how far she has sat down (0 to 1); legs 0: the feet hang (swing)
export function herSit(av, k, time, legs = 1) {
  const mesh = av.bodyMesh; if (!mesh || !av.bones.pelvis || k < 0.01) return; const S = shape(av, mesh.geometry); if (mesh.geometry !== S.geo) { mesh.geometry = S.geo; mesh.updateMorphTargets(); } mesh.morphTargetInfluences[0] = k;
  const sc = av.fit ? av.group.scale.y : 1; pose(av, k, HY0 + SEAT / sc - SEAT + SEAT / sc - S.top, BACK - S.back, time, legs);
}
export function herStand(av) { const f = av.bodyMesh && av.bodyMesh.morphTargetInfluences; if (f && f.length) f[0] = 0; }
// where the hands go before they are laid down: on the thighs, a hand's breadth behind the knees
export function sitHands(av) { const B = av.bones, H = av.hands; for (const [s, sg] of [['l', 1], ['r', -1]]) { if (!H.h[s]) continue; at(av, B['calf_' + s], P); P.set(P.x + sg * 0.012, P.y + 0.13, P.z - 0.2); av.group.localToWorld(P); av.reach(B['upperarm_' + s], B['lowerarm_' + s], B['hand_' + s], P.clone(), sg * 0.5, -0.5, -0.75); H.orient(s, H.turn(s, [-sg * 0.22, -0.12, 1], [0, -1, 0.05])); } }
