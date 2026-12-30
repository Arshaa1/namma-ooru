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
}
// on a chair the soles lie level, not toes down
const flatOf = (av) => { const sk = av.bodyMesh.skeleton, p = (n) => { const i = sk.bones.findIndex((b) => b.name === n); return new Vector3().setFromMatrixPosition(sk.boneInverses[i].clone().invert()); }, a = p('foot_l'), b = p('ball_l'); return Math.atan2(b.y - a.y, b.z - a.z); };
export function flatFeet(av, k = 1) {
  const S = av.stance || (av.stance = { side: 1, keep: [] }); if (S.flat === undefined) S.flat = flatOf(av); av.group.updateWorldMatrix(true, false); av.body.updateMatrixWorld(true);
  for (const s of ['l', 'r']) { const f = av.bones['foot_' + s], b = av.bones['ball_' + s]; if (!f || !b) continue; at(av, f, A); at(av, b, T); T.sub(A); if (T.z < 0.03) continue; S.keep.push([f, f.quaternion.clone(), null]); about(av, f, X, Math.max(-0.6, Math.min(0.6, Math.atan2(T.y, T.z) - S.flat)) * k); }
}
export function endStance(av) { const S = av.stance; if (!S) return; for (const [b, r, p] of S.keep) { b.quaternion.copy(r); if (p) b.position.copy(p); } S.keep.length = 0; }
