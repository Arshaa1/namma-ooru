// How a grown woman stands: the weight on one leg, the hip on that side a little higher, the shoulders tilted the other way, the other knee loose.
// The feet stay where they stand; the legs are worked out from the hip down to them, so nothing slides. All in the space of the avatar.
import { Quaternion, Vector3 } from 'three';
const V = () => new Vector3(), H = V(), K = V(), A = V(), T = V(), P = V(), D = V(), E = V(), q = new Quaternion(), g = new Quaternion(), w = new Quaternion(), u = new Quaternion();
const at = (av, b, o) => av.group.worldToLocal(b.getWorldPosition(o));
// turns a bone by r, given in the space of the avatar
function turn(av, b, r) { av.group.getWorldQuaternion(g); b.parent.getWorldQuaternion(w); b.getWorldQuaternion(u); q.copy(g).multiply(r).multiply(g.invert()).multiply(u); b.quaternion.copy(w.invert().multiply(q)); b.updateMatrixWorld(true); }
const r1 = new Quaternion(), r2 = new Quaternion(), f1 = new Quaternion(), X = V().set(1, 0, 0), Y = V().set(0, 1, 0), Z = V().set(0, 0, 1);
const about = (av, b, ax, a) => { if (b && Math.abs(a) > 1e-4) turn(av, b, r2.setFromAxisAngle(ax, a)); };
export function herStance(av, k, time) {
  const B = av.bones; if (!B.pelvis || !B.foot_l || k < 0.01) return; av.group.updateWorldMatrix(true, false); av.body.updateMatrixWorld(true);
  const S = av.stance || (av.stance = { side: 1, keep: [] }), sd = S.side, slow = Math.sin((time || 0) * 0.5) * 0.12, L = {};
  for (const n of ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'thigh_l', 'thigh_r', 'calf_l', 'calf_r', 'foot_l', 'foot_r', 'clavicle_l', 'clavicle_r', 'lowerarm_l', 'lowerarm_r']) if (B[n]) S.keep.push([B[n], ((av.kept && av.kept.get(B[n])) || B[n].quaternion).clone(), n === 'pelvis' ? B[n].position.clone() : null]);
  for (const s of ['l', 'r']) L[s] = { foot: at(av, B['foot_' + s], V()), turn: B['foot_' + s].getWorldQuaternion(new Quaternion()) };
  // where the feet stand: under the hips, the free one a little forward and turned out
  for (const [s, sg] of [['l', 1], ['r', -1]]) { const rest = sg === sd, f = L[s].foot, wx = sg * (rest ? 0.082 : 0.1), wz = rest ? -0.05 : av.longDress ? -0.034 : -0.028; f.x += (wx - f.x) * k; f.z += (wz - f.z) * k; }
  // the pelvis goes over the standing leg, tips to the free side and a little forward: that makes the hollow of the back
  const p = B.pelvis, up = av.body.scale.y || 1; at(av, p, P); P.x += (sd * 0.021 - P.x) * k + slow * 0.006 * k; at(av, B.thigh_l, H); at(av, B.thigh_r, K); P.z += ((-0.048) - (H.z + K.z) / 2) * k; av.group.localToWorld(P); p.parent.worldToLocal(P); p.position.copy(P); p.updateMatrixWorld(true);
  about(av, p, Z, sd * 0.021 * k); about(av, p, X, 0.01 * k); about(av, p, Y, -sd * 0.05 * k);
  about(av, B.spine_01, Z, -sd * 0.035 * k); about(av, B.spine_01, X, -0.022 * k); about(av, B.spine_02, Z, -sd * 0.028 * k); about(av, B.spine_02, X, -0.008 * k); about(av, B.spine_03, X, 0.022 * k); about(av, B.spine_03, Y, sd * 0.05 * k); about(av, B.neck_01, Z, sd * 0.045 * k);
  // as tall as before: the standing leg is almost straight, the pelvis is as high as that allows
  { const s = sd > 0 ? 'l' : 'r', f = L[s].foot; at(av, B['thigh_' + s], H); at(av, B['calf_' + s], K); at(av, B['foot_' + s], A); const reach = (H.distanceTo(K) + K.distanceTo(A)) * 0.9997, dx = H.x - f.x, dz = H.z - f.z, y = f.y + Math.sqrt(Math.max(0.01, reach * reach - dx * dx - dz * dz)), dy = Math.max(-0.05, Math.min(0.03, y - H.y)) * k; at(av, p, P); P.y += dy; av.group.localToWorld(P); p.parent.worldToLocal(P); p.position.copy(P); p.updateMatrixWorld(true); }
  for (const [s, sg] of [['l', 1], ['r', -1]]) {
    const th = B['thigh_' + s], ca = B['calf_' + s], fo = B['foot_' + s], rest = sg === sd; T.copy(L[s].foot);
    for (let n = 0; n < 2; n++) { at(av, th, H); at(av, ca, K); at(av, fo, A); const a = H.distanceTo(K), b = K.distanceTo(A), d = Math.min(a + b - 1e-4, H.distanceTo(T)); D.copy(T).sub(H).normalize(); E.set(sg * (rest ? 0.1 : 0.26), 0, 1).addScaledVector(D, -(sg * (rest ? 0.1 : 0.26) * D.x + D.z)).normalize(); const c = (a * a + d * d - b * b) / (2 * a * d), h = Math.sqrt(Math.max(0, 1 - c * c)); P.copy(H).addScaledVector(D, a * c).addScaledVector(E, a * h);
      turn(av, th, r1.setFromUnitVectors(K.clone().sub(H).normalize(), P.clone().sub(H).normalize())); at(av, ca, K); at(av, fo, A); turn(av, ca, r1.setFromUnitVectors(A.sub(K).normalize(), T.clone().sub(K).normalize())); }
    // the kneecap looks where the foot points
    fo.parent.getWorldQuaternion(w); fo.quaternion.copy(w.invert().multiply(f1.copy(L[s].turn))); fo.updateMatrixWorld(true); if (!rest) about(av, fo, Y, sg * 0.12 * k);
  }
    for (const s of ['l', 'r']) if (B['upperarm_' + s]) { S.keep.push([B['upperarm_' + s], ((av.kept && av.kept.get(B['upperarm_' + s])) || B['upperarm_' + s].quaternion).clone(), null]); about(av, B['upperarm_' + s], Z, sd * 0.03 * k); about(av, B['upperarm_' + s], X, -(s === 'l' ? 0.1 : 0.17) * k); }
  for (const [s, sg] of [['l', 1], ['r', -1]]) { about(av, B['clavicle_' + s], Z, sg * 0.05 * k); about(av, B['lowerarm_' + s], X, (sg === sd ? 0.06 : 0.12) * k); about(av, B['lowerarm_' + s], Z, sg * (sg === sd ? 0.0 : -0.1) * k); }
  evenUp(av, k);
}
// Left and right belong together: the recorded pose turns the chest, pushes it to one side and holds one arm further out. The chest looks ahead over the feet, and both arms hang almost alike.
const DIR = { u: { l: V(), r: V() }, f: { l: V(), r: V() } }, M = V(), ARMS = [['u', 'upperarm_', 'lowerarm_'], ['f', 'lowerarm_', 'hand_']];
function evenUp(av, k) {
  const B = av.bones, sd = av.stance.side; if (!B.upperarm_l || !B.upperarm_r || !B.spine_01) return;
  for (let n = 0; n < 2; n++) { at(av, B.upperarm_l, H); at(av, B.upperarm_r, K); about(av, B.spine_02, Y, (-sd * 0.03 - Math.atan2(K.z - H.z, H.x - K.x)) * k);
    at(av, B.upperarm_l, H); at(av, B.upperarm_r, K); at(av, B.spine_01, P); about(av, B.spine_01, Z, -(sd * 0.008 - (H.x + K.x) / 2) / Math.max(0.2, (H.y + K.y) / 2 - P.y) * k); }
  at(av, B.upperarm_l, H); at(av, B.upperarm_r, K); about(av, B.spine_03, Z, (-sd * 0.012 - Math.atan2(H.y - K.y, H.x - K.x)) * k);   // the shoulder over the standing leg a touch lower
  if (B.neck_01 && B.Head) { at(av, B.neck_01, H); at(av, B.Head, K); about(av, B.neck_01, Z, Math.atan2(K.x - H.x, K.y - H.y) * 0.7 * k); }
  for (const [q, a, b] of ARMS) for (const s of ['l', 'r']) { at(av, B[a + s], H); at(av, B[b + s], K); DIR[q][s].copy(K).sub(H).normalize(); }
  for (const [q, a, b] of ARMS) { M.copy(DIR[q].r); M.x = -M.x; M.add(DIR[q].l).normalize(); for (const [s, sg] of [['l', 1], ['r', -1]]) { at(av, B[a + s], H); at(av, B[b + s], K); K.sub(H).normalize(); D.set(M.x * sg, M.y, M.z).lerp(DIR[q][s], 0.15).normalize(); turn(av, B[a + s], r2.identity().slerp(r1.setFromUnitVectors(K, D), k)); } }
}
// walking hands: the fingers hang on from the forearm, the palms look at the body
export function herWalkHands(av, k) {
  const go = k * Math.max(0, 1 - Math.max(0, av.speed - 1.9) / 0.9); if (go < 0.03) return; const B = av.bones; av.group.updateWorldMatrix(true, false); av.body.updateMatrixWorld(true);
  for (const [s, sg] of [['l', 1], ['r', -1]]) { const h = av.hands.h[s]; if (!h) continue; at(av, B['lowerarm_' + s], A); at(av, B['hand_' + s], T); T.sub(A).normalize(); av.hands.orient(s, av.hands.turn(s, [T.x * 0.7 + sg * 0.02, T.y - 0.25, T.z * 0.8], [-sg, 0, -0.22]), go * 0.92); av.hands.set(s, 'relax', go * 0.7); }
}
// hands in the lap lie on what is really there: the height of the cloth (or the thigh) is measured once for every outfit
const GX = 90, GZ = 100, C = 0.01, X0 = -0.45, Z0 = -0.2, JOINT = /^(hand|index_0[123]|middle_0[123]|ring_0[123]|pinky_0[123]|thumb_0[23])_/;
function lapMap(av) {
  const H = new Float32Array(GX * GZ).fill(-1), v = V(), inv = av.group.matrixWorld.clone().invert();
  for (const m of [av.bodyMesh, ...av.layers]) { if (!m.isSkinnedMesh || !m.visible) continue; const P = m.geometry.attributes.position, bind = m.userData.sit ? m.userData.sit.stand[0] : P, ix = m.geometry.index, n = P.count, X = new Float32Array(n * 3), ok = new Uint8Array(n); m.skeleton.update();
    for (let i = 0; i < n; i++) if (bind.getY(i) < 1.0 && bind.getY(i) > 0.3 && Math.abs(bind.getX(i)) < 0.45) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld).applyMatrix4(inv); ok[i] = 1; X[i * 3] = (v.x - X0) / C; X[i * 3 + 1] = v.y; X[i * 3 + 2] = (v.z - Z0) / C; }
    const N = ix ? ix.count : n; for (let t = 0; t < N; t += 3) { const a = ix ? ix.getX(t) : t, b = ix ? ix.getX(t + 1) : t + 1, c = ix ? ix.getX(t + 2) : t + 2; if (!ok[a] || !ok[b] || !ok[c]) continue;
      const ax = X[a * 3], az = X[a * 3 + 2], bx = X[b * 3] - ax, bz = X[b * 3 + 2] - az, cx = X[c * 3] - ax, cz = X[c * 3 + 2] - az, d = bx * cz - cx * bz; if (Math.abs(d) < 1e-5) continue;
      const x0 = Math.max(0, Math.ceil(ax + Math.min(0, bx, cx))), x1 = Math.min(GX - 1, Math.floor(ax + Math.max(0, bx, cx))), z0 = Math.max(0, Math.ceil(az + Math.min(0, bz, cz))), z1 = Math.min(GZ - 1, Math.floor(az + Math.max(0, bz, cz)));
      for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { const px = x - ax, pz = z - az, u = (px * cz - cx * pz) / d, w = (bx * pz - px * bz) / d; if (u < -0.01 || w < -0.01 || u + w > 1.01) continue; const y = X[a * 3 + 1] * (1 - u - w) + X[b * 3 + 1] * u + X[c * 3 + 1] * w, q = z * GX + x; if (y > H[q]) H[q] = y; } } }
  return (x, z) => { const i = Math.round((x - X0) / C), j = Math.round((z - Z0) / C); return i < 0 || j < 0 || i >= GX || j >= GZ ? -1 : H[j * GX + i]; };
}
export function lapHands(av, dt) {
  const B = av.bones, HS = av.hands; if (!HS.h.l || !HS.h.r) return;
  if (!av.lapFit) { if ((av.w.Sitting_Idle_Loop || 0) < 0.985 || av.sitK < 0.99) { av.lapK = 0; return; }
    av.group.updateWorldMatrix(true, true); const map = lapMap(av), F = av.lapFit = {}; av.lapK = 0;
    for (const s of ['l', 'r']) { at(av, B['hand_' + s], A); at(av, B['middle_01_' + s], T); const f = T.clone().sub(A).normalize(), c = A.clone().lerp(T, 0.8); let sx = 0, sz = 0, sxx = 0, szz = 0, sxz = 0, sy = 0, sxy = 0, szy = 0, n = 0; const top = map(c.x, c.z);
      for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) { const y = map(c.x + i * C, c.z + j * C); if (y < 0 || Math.abs(y - top) > 0.06) continue; n++; sx += i; sz += j; sxx += i * i; szz += j * j; sxz += i * j; sy += y; sxy += i * y; szy += j * y; }
      let gx = 0, gz = 0; if (n > 60) { const a = sxx - sx * sx / n, b = szz - sz * sz / n, e = sxz - sx * sz / n, p = sxy - sx * sy / n, r = szy - sz * sy / n, d = a * b - e * e; gx = (p * b - r * e) / d / C; gz = (r * a - p * e) / d / C; }
      const lim = (g) => Math.max(-0.6, Math.min(0.6, g)), nn = [-lim(gx), 1, -lim(gz)], L = Math.hypot(...nn); nn.forEach((v, i) => { nn[i] = v / L; }); const dd = f.x * nn[0] + f.y * nn[1] + f.z * nn[2], ff = [f.x - nn[0] * dd, f.y - nn[1] * dd, f.z - nn[2] * dd], q0 = HS.turn(s, ff, nn.map((v) => -v));
      HS.orient(s, q0); HS.set(s, 'flat', 0.6); B['hand_' + s].updateWorldMatrix(false, true); let up = -0.08, hit = 0; B['hand_' + s].traverse((b) => { if (!b.isBone) return; if (/^(hand|\w+_01)_/.test(b.name)) { at(av, b, P); const y = map(P.x, P.z); if (y > 0.2) { hit = 1; up = Math.max(up, y + (/^hand/.test(b.name) ? 0.022 : /_01_/.test(b.name) ? 0.014 : 0.0095) - P.y); } } });
      F[s] = { q: q0, up: hit ? Math.min(0.2, up) : 0, bend: [] };
      // every finger is laid down on what is under it, joint by joint
      at(av, B['hand_' + s], P); P.y += F[s].up; av.group.localToWorld(P); av.reach(B['upperarm_' + s], B['lowerarm_' + s], B['hand_' + s], P.clone(), (s === 'l' ? 1 : -1) * 0.2, -0.35, -1); HS.orient(s, q0); HS.set(s, 'flat', 0.6); B['hand_' + s].updateWorldMatrix(false, true);
      for (const f of ['index', 'middle', 'ring', 'pinky', 'thumb']) for (let j = f === 'thumb' ? 2 : 1; j < 4; j++) { const b = B[f + '_0' + j + '_' + s]; if (!b) continue; const c = b.children.find((o) => o.isBone); if (!c) continue; for (let n = 0; n < 4; n++) { at(av, b, H); at(av, c, K); D.copy(K).sub(H); const L = D.length(), y = map(K.x, K.z); if (y < 0.2 || L < 0.004) break; const to = Math.asin(Math.max(-0.9, Math.min(0.9, (y + (f === 'thumb' ? 0.014 : [0, 0.0135, 0.012, 0.0115][j]) - H.y) / L))) - Math.asin(D.y / L); E.set(D.z, 0, -D.x).normalize(); turn(av, b, r2.setFromAxisAngle(E, -Math.max(-0.35, Math.min(0.35, to)))); } F[s].bend.push([b, b.quaternion.clone()]); } } }
  av.lapK = Math.min(1, (av.lapK || 0) + dt * 5); const k = av.lapK * av.lapK * (3 - 2 * av.lapK);
  for (const [s, sg] of [['l', 1], ['r', -1]]) { const F = av.lapFit[s]; av.group.updateWorldMatrix(true, true); at(av, B['hand_' + s], A); A.y += F.up * k; av.group.localToWorld(A); av.reach(B['upperarm_' + s], B['lowerarm_' + s], B['hand_' + s], A.clone(), sg * 0.2, -0.35, -1); HS.orient(s, F.q, k); HS.set(s, 'flat', 0.6 * k); for (const [b, q] of F.bend) b.quaternion.slerp(q, k); }
}
export function endStance(av) { const S = av.stance; if (!S) return; for (const [b, r, p] of S.keep) { b.quaternion.copy(r); if (p) b.position.copy(p); } S.keep.length = 0; }
