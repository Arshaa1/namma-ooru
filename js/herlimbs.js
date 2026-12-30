// The grown woman's hands and feet, brought to human proportions: slimmer fingers that narrow to a round tip, knuckles and hollows between
// them; a narrower foot with a round heel, an arch, ankle bones and a level sole. Points only move; only the ten toes are a small shape of their own.
import { BufferAttribute, BufferGeometry, Float32BufferAttribute, SkinnedMesh, Vector3 } from 'three';
const G = (v, m, s) => Math.exp(-(((v - m) / s) ** 2)), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const table = (T) => (x) => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * sm(T[i - 1][0], T[i][0], x); return T[T.length - 1][1]; };
// Each finger along the hand, measured from its knuckle: where it starts (x, z), how far the second joint, the third joint, the last bone and the
// tip were, and how far they are now. With a palm of 8.7 cm: middle 1, index 0.9, ring 0.93, little 0.72; the free thumb 0.67.
const PALM = 0.087, made = (n, x, z, z4, y, d, k, w) => ({ n, x, z, z4, y, w, was: d, now: [k * PALM * 0.43, k * PALM * 0.72, 0, k * PALM] });
const FIN = [made('index', 0.7299, -0.0168, -0.0191, 1.4139, [0.0317, 0.0588, 0.0823, 0.0867], 0.9, 1), made('middle', 0.7276, -0.0423, -0.0457, 1.4162, [0.0364, 0.0657, 0.0953, 0.1068], 1, 1), made('ring', 0.7213, -0.0667, -0.0674, 1.4159, [0.035, 0.0626, 0.0909, 0.1011], 0.93, 0.98), made('pinky', 0.7105, -0.0867, -0.0903, 1.4143, [0.0308, 0.0574, 0.0783, 0.0918], 0.72, 0.93)];
const THUMB = { p: [0.6672, 1.3908, -0.0085], a: [0.7967, -0.4828, 0.3632], was: [0.0356, 0.0356, 0.0669, 0.0735], now: [0.031, 0.031, 0, 0.67 * PALM], w: 1 };
for (const f of [...FIN, THUMB]) f.now[2] = f.now[1] + (f.was[2] - f.was[1]) * (f.now[3] - f.now[1]) / (f.was[3] - f.was[1]);
// a place along the finger, before and after
const along = (f, d) => { if (d <= 0) return d; const A = f.was, B = f.now; if (d < A[0]) return d * B[0] / A[0]; if (d < A[1]) return B[0] + (d - A[0]) * (B[1] - B[0]) / (A[1] - A[0]); return B[1] + (d - A[1]) * (B[3] - B[1]) / (A[3] - A[1]); };
const WIDE = table([[0, 0.98], [0.2, 0.92], [0.42, 0.94], [0.58, 0.88], [0.75, 0.92], [0.92, 0.95], [1.02, 0.9]]), DEEP = table([[0, 1], [0.2, 0.95], [0.42, 0.97], [0.58, 0.9], [0.75, 0.93], [0.92, 0.98], [1.02, 0.92]]);
// the finger a point of the hand belongs to, and how far along it lies; -1: the palm
const whose = (x, y, z) => { if (x < 0.7 || y < 1.385) return -1; let b = -1, d = 0.017; FIN.forEach((f, k) => { const e = Math.abs(z - f.z - (f.z4 - f.z) * (x - f.x) / f.was[2]); if (e < d) { d = e; b = k; } }); return b; };
export function herHands(t, q) {
  const H = t.reg.hand, m = t.m, own = t.finger || (t.finger = new Int8Array(m)), T = THUMB, C = FIN.map(() => [0, 1, 2, 3].map(() => [0, 0, 0]));
  for (let v = 0; v < m; v++) { own[v] = -1; if (H[v] < 0.3) continue; const i = v * 3, x = Math.abs(q[i]), k = whose(x, q[i + 1], q[i + 2]); own[v] = k; if (k < 0) continue; const u = (x - FIN[k].x) / FIN[k].was[2]; if (u > 0.22) { const c = C[k][(q[i] > 0 ? 0 : 2) + (u > 0.6 ? 1 : 0)]; c[0] += q[i + 1]; c[1] += q[i + 2]; c[2]++; } }
  C.forEach((c) => c.forEach((e) => { if (e[2]) { e[0] /= e[2]; e[1] /= e[2]; } }));
  for (let v = 0; v < m; v++) {
    if (H[v] < 0.3) continue; const i = v * 3, s = q[i] < 0 ? -1 : 1, x = Math.abs(q[i]), y = q[i + 1], z = q[i + 2], k = own[v];
    if (k >= 0) { const f = FIN[k], d = x - f.x, u = d / f.was[3], o = s > 0 ? 0 : 2, a = C[k][o], b = C[k][o + 1]; if (a[2] && b[2] && d > 0) { const w = Math.min(1.2, Math.max(0, (d / f.was[2] - 0.41) / 0.38)), cy = a[0] + (b[0] - a[0]) * w, cz = a[1] + (b[1] - a[1]) * w, up = y > cy ? 1 : 0, thin = 1 + (f.w - 1) * sm(0, 0.2, u);
      q[i + 2] = cz + (z - cz) * WIDE(u) * thin; q[i + 1] = cy + (y - cy) * DEEP(u) * thin + up * (0.0007 * G(u, f.was[0] / f.was[3], 0.05) + 0.0004 * G(u, f.was[1] / f.was[3], 0.04)); q[i] = s * (f.x + along(f, d)); } }
    else { const e = [x - T.p[0], y - T.p[1], z - T.p[2]], d = e[0] * T.a[0] + e[1] * T.a[1] + e[2] * T.a[2]; if (d > 0) { const r = Math.hypot(e[0] - d * T.a[0], e[1] - d * T.a[1], e[2] - d * T.a[2]), g = (along(T, d) - d) * (1 - sm(0.017, 0.024, r)); q[i] += s * g * T.a[0]; q[i + 1] += g * T.a[1]; q[i + 2] += g * T.a[2]; } }
    if (y > 1.405 && x > 0.68 && x < 0.76) { let d = 0; FIN.forEach((f) => { d += 0.0022 * G(x, f.x + 0.002, 0.008) * G(z, f.z, 0.0065); }); FIN.forEach((f, j) => { if (j) d -= 0.0016 * G(x, f.x - 0.006, 0.013) * G(z, (f.z + FIN[j - 1].z) / 2, 0.005); }); q[i + 1] += d; }                                      // knuckles
    if (x < 0.735 && x > 0.63 && k !== 0 || x < 0.725 && k === 0) { const under = sm(1.414, 1.402, y); q[i + 1] += under * (-0.0052 * G(x, 0.668, 0.022) * G(z, -0.024, 0.015) - 0.0055 * G(x, 0.672, 0.026) * G(z, -0.077, 0.013) + 0.0042 * G(x, 0.692, 0.017) * G(z, -0.052, 0.013) - 0.0022 * G(x, 0.721, 0.007) * sm(-0.1, -0.09, z)); q[i + 2] -= 0.0022 * G(x, 0.675, 0.024) * sm(-0.078, -0.09, z) * under; }   // the pads of the thumb and of the little finger, the hollow between them
  }
}
// the bones of the fingers move to the new joints; the skeleton the others share stays as it is
export function herBones(bones, sk) {
  sk.boneInverses = sk.boneInverses.slice();   // our own list: the copies share one
  const at = (n) => sk.bones.findIndex((b) => b.name === n);
  for (const s of ['l', 'r']) for (const [n, f, names] of [...FIN.map((f) => [f.n, f, ['02', '03', '04_leaf']]), ['thumb', THUMB, ['03', '04_leaf']]]) {
    let was = 0, now = 0; const A = n === 'thumb' ? f.was.slice(1) : f.was, B = n === 'thumb' ? f.now.slice(1) : f.now;
    names.forEach((k, j) => { const b = bones[n + '_' + k + '_' + s], i = at(n + '_' + k + '_' + s); if (b) b.position.multiplyScalar((B[j] - now) / (A[j] - was)); was = A[j]; now = B[j];
      if (i >= 0) { const M = sk.boneInverses[i].clone(), g = B[j] - A[j], sg = s === 'l' ? 1 : -1, ax = n === 'thumb' ? [THUMB.a[0] * sg, THUMB.a[1], THUMB.a[2]] : [sg, 0, 0], e = M.elements; for (let r = 0; r < 3; r++) e[12 + r] -= g * (e[r] * ax[0] + e[4 + r] * ax[1] + e[8 + r] * ax[2]); sk.boneInverses[i] = M; } });
  }
}
// which bones carry the skin: a finger only listens to its own bones, the heel and the sole only to the foot, just like the shoe. Never more than four, always one in all
export function herSkin(g, t, q0, bones) {
  const SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, n = t.n, I = new Uint16Array(n * 4), W = new Float32Array(n * 4), id = {}, name = bones.map((b) => b.name); name.forEach((k, i) => { id[k] = i; });
  // around the armpit the pull of the arm fades out over more skin, so that the chest runs into the arm without a crease
  const near = new Map(), pull = (v) => near.get(v);
  { const raw = new Map(), seen = new Uint8Array(t.m); for (let i = 0; i < n; i++) { const v = t.id[i], ax = Math.abs(q0[v * 3]), y = q0[v * 3 + 1]; if (seen[v] || !(y > 1.24 && y < 1.5 && ax > 0.08 && ax < 0.28 || y > 1.43 && y < 1.62 && ax < 0.1)) continue; seen[v] = 1; const w = new Map(); for (let k = 0; k < 4; k++) { const e = SW.getComponent(i, k), b = SI.getComponent(i, k); if (e > 0) w.set(b, (w.get(b) || 0) + e); } raw.set(v, w); }
    let cur = raw; for (let r = 0; r < 8; r++) { const next = new Map(); for (const [v, w] of cur) { const ax = Math.abs(q0[v * 3]), y = q0[v * 3 + 1], k = Math.max(r < 5 ? 0.6 * G(ax, 0.17, 0.035) * sm(1.27, 1.31, y) * (1 - sm(1.4, 1.44, y)) : 0, 0.6 * sm(1.465, 1.5, y) * (1 - sm(1.565, 1.6, y)) * (1 - sm(0.075, 0.095, ax)) * (1 - sm(0.018, 0.035, q0[v * 3 + 2])) * (t.reg.head[v] < 0.97 ? 1 : 0));   // the second: the head sinks a little into the neck, which must not fold under the jaw
      if (k < 0.02) { next.set(v, w); continue; } const L = []; for (let j = t.start[v]; j < t.start[v + 1]; j++) if (cur.has(t.list[j])) L.push(cur.get(t.list[j])); if (L.length < 3) { next.set(v, w); continue; }
      const o = new Map(); for (const [b, e] of w) o.set(b, e * (1 - k)); for (const u of L) for (const [b, e] of u) o.set(b, (o.get(b) || 0) + e * k / L.length); next.set(v, o); } cur = next; }
    for (const [v, w] of cur) if (w !== raw.get(v)) near.set(v, w); }
  for (let i = 0; i < n; i++) {
    const v = t.id[i], x = q0[v * 3], y = q0[v * 3 + 1], z = q0[v * 3 + 2], s = x > 0 ? 'l' : 'r', w = new Map(); for (let k = 0; k < 4; k++) { const e = SW.getComponent(i, k); if (e > 0) w.set(SI.getComponent(i, k), (w.get(SI.getComponent(i, k)) || 0) + e); }
    if (pull(v)) { w.clear(); for (const [b, e] of pull(v)) w.set(b, e); }
    const f = t.finger && t.reg.hand[v] >= 0.3 ? t.finger[v] : -1;
    if (f >= 0) { const u = (Math.abs(x) - FIN[f].x) / FIN[f].was[3], keep = 1 - sm(0.02, 0.13, u); for (const [b, e] of [...w]) { const nm = name[b]; if (/^(index|middle|ring|pinky|thumb)_/.test(nm) && !nm.startsWith(FIN[f].n)) { w.set(b, e * keep); w.set(id[FIN[f].n + '_01_' + s], (w.get(id[FIN[f].n + '_01_' + s]) || 0) + e * (1 - keep)); } } }
    else if (y < 0.15 && t.reg.hand[v] < 0.01) { const c = sm(0.07, 0.128, y - 0.3 * (z + 0.077)), k = tread(z); w.clear(); w.set(id['calf_' + s], c); w.set(id['foot_' + s], (1 - c) * (1 - k)); w.set(id['ball_' + s], (1 - c) * k); }
    const L = [...w].filter((e) => e[1] > 1e-4).sort((a, b) => b[1] - a[1]).slice(0, 4), sum = L.reduce((a, e) => a + e[1], 0) || 1; L.forEach((e, k) => { I[i * 4 + k] = e[0]; W[i * 4 + k] = e[1] / sum; });
  }
  g.setAttribute('skinIndex', new BufferAttribute(I, 4)); g.setAttribute('skinWeight', new BufferAttribute(W, 4));
}
// one point of the left foot [x, y, z], as it should be
export function herFoot(p) {
  let [x, y, z] = p; const low = 1 - sm(0.05, 0.1, y), mx = 0.124, heel = 1 - sm(-0.06, 0.02, z);
  x = mx + (x - mx) * (1 - low * (0.11 + 0.09 * heel));                                                                                                                       // narrower, most of all at the heel
  const back = sm(-0.075, -0.1, z); z += back * (0.007 * G(y, 0.098, 0.03) - 0.003 * G(y, 0.034, 0.02) - 0.0085 * G(y, 0.03, 0.026)); if (y < 0.03) z += back * 0.005 * sm(0.022, 0, y);                      // the heel is round, with the tendon above it
  if (x > mx) x -= 0.0032 * low * sm(0.02, 0.028, x - mx) * G(z, -0.074, 0.02);
  const inner = x < mx, by = inner ? 0.083 : 0.071, bz = inner ? -0.056 : -0.068; x += (inner ? -1 : 1) * 0.0055 * G(y, by, 0.015) * G(z, bz, 0.017) * sm(0.012, 0.025, Math.abs(x - mx));   // the ankle bones
  y += 0.003 * G(x, 0.112, 0.014) * G(z, -0.005, 0.03) * sm(0.03, 0.045, y);                                                                                               // the ridge of the instep
  if (y < 0.012) { const g = -0.003, k = 1 - sm(0.004, 0.012, y); y = y < g ? g + (y - g) * 0.15 : y - (y - g) * k * 0.6; }                                              // the sole is level
  if (y < 0.03) y += 0.011 * sm(0.125, 0.092, x) * G(z, -0.018, 0.032) * (1 - sm(0.012, 0.03, y));                                                                          // the arch
  return [x, y, z];
}
export function herFeet(t, q, smooth) { const R = t.reg, M = new Float32Array(t.m); for (let v = 0; v < t.m; v++) { const i = v * 3; if (q[i + 1] > 0.135 || R.hand[v] > 0) continue; const s = q[i] < 0 ? -1 : 1, r = herFoot([Math.abs(q[i]), q[i + 1], q[i + 2]]); q[i] = s * r[0]; q[i + 1] = r[1]; q[i + 2] = r[2]; }
  for (let v = 0; v < t.m; v++) { const i = v * 3, y = q[i + 1], z = q[i + 2]; if (y < 0.2 && !(R.hand[v] > 0)) M[v] = Math.max(0.55 * G(y, 0.105, 0.026) * sm(-0.065, -0.035, z), 0.5 * G(y, 0.11, 0.035) * sm(-0.07, -0.09, z)); } smooth(t, q, M, 4);   // the foot runs softly into the shin
  for (let v = 0; v < t.m; v++) { const i = v * 3, x = Math.abs(q[i]), y = q[i + 1], z = q[i + 2]; M[v] = y < 0.06 && z > 0.01 && z < 0.062 && !(R.hand[v] > 0) ? 0.5 * sm(0.157, 0.168, x) * sm(0.01, 0.022, z) * (1 - sm(0.05, 0.062, z)) : 0; } smooth(t, q, M, 3);   // one line along the outside to the little toe
  for (let v = 0; v < t.m; v++) { const i = v * 3; if (q[i + 1] > 0.05 || q[i + 2] < 0.035 || R.hand[v] > 0) continue; const s = q[i] < 0 ? -1 : 1, ax = Math.abs(q[i]), lim = 0.1665, r = herToe([ax > lim ? lim + (ax - lim) * 0.15 : ax, q[i + 1], q[i + 2]]); q[i] = s * r[0]; q[i + 1] = r[1]; q[i + 2] = r[2]; }
}
// Standing and going: the sole lies flat on the ground while it carries her, rolls over the ball of the foot, and the lifted foot does not hang down.
// The clips hold her two centimetres too high, on her toes; so she comes down by that much. All in the space of the avatar, in metres and radians.
const REST = 0.3853, LEN = 0.1503, BALL = 0.0135, HEEL = 0.0805, HA = 0.42, sq = (x) => x * x;
export function sinkOf(w, step) { const x = (step % 0.5) * 2, s = sq(Math.sin(Math.PI * Math.pow(x, 0.68))); return (w.Idle_Loop || 0) * 0.019 + (w.Walk_Loop || 0) * (0.012 + 0.019 * s) + (w.Jog_Fwd_Loop || 0) * 0.021 - (w.Sprint_Loop || 0) * 0.014; }
const X = new Vector3(), A = new Vector3(), B = new Vector3(), C = new Vector3(), D = new Vector3();
// takes the sideways tilt out of a bone of the foot
function level(av, bone, hx, hz, k) {
  const S = av.bodyMesh.skeleton, K = av.sideOf || (av.sideOf = new Map()); let e = K.get(bone); if (!e) K.set(bone, e = new Vector3(1, 0, 0).transformDirection(S.boneInverses[S.bones.indexOf(bone)]));
  const G = av.group.matrixWorld.elements, L = Math.hypot(G[4], G[5], G[6]); X.copy(e).transformDirection(bone.matrixWorld); const up = Math.max(-1, Math.min(1, (X.x * G[4] + X.y * G[5] + X.z * G[6]) / L)); if (Math.abs(up) > 0.004) av.twist(bone, hx, 0, hz, -Math.asin(up) * k);
}
export function herSteps(av) {
  const g = av.group, b = av.bones; g.updateWorldMatrix(true, false); av.body.updateMatrixWorld(true);
  for (const [s, sg] of [['l', 1], ['r', -1]]) {
    const foot = b['foot_' + s], ball = b['ball_' + s], calf = b['calf_' + s], tip = ball && ball.children.find((o) => o.isBone); if (!foot || !tip || !calf) continue;
    g.worldToLocal(calf.getWorldPosition(A)); g.worldToLocal(foot.getWorldPosition(B)); g.worldToLocal(ball.getWorldPosition(C)); g.worldToLocal(tip.getWorldPosition(D));
    const hx = 0.12 * sg, hz = 0.993, down = (p, q) => Math.atan2(p.y - q.y, (q.x - p.x) * hx + (q.z - p.z) * hz), p0 = down(B, C), t0 = down(C, D); let p = p0, shin = down(A, B); if (shin < -1) shin += 6.2832;
    const low = 1 - sm(0.02, 0.09, B.y - LEN * Math.sin(p0)); if (low > 0.01) { level(av, foot, hx, hz, low); level(av, ball, hx, hz, low); }   // no standing on the edge of the foot
    { const bend = p - (shin - 1.667 + REST), lim = 0.2; if (bend > lim) p -= (bend - lim) * 0.8; }                                                          // a lifted foot keeps its angle to the shin
    if (B.y < HEEL) { const most = Math.max(0, HA - Math.acos(Math.min(1, Math.max(0.2, B.y / HEEL)))); p = Math.max(p, REST - most); }          // the heel stays above the ground
    { const most = Math.asin(Math.min(1, Math.max(0.05, (B.y - BALL) / LEN))); if (B.y - BALL < LEN && p < 1.75 && p > most) p = most; }                         // so does the ball of the foot
    if (Math.abs(p - p0) > 1e-3) av.twist(foot, hz, 0, -hx, p - p0);
    const by = B.y - LEN * Math.sin(p) - BALL, on = 1 - sm(0.004, 0.03, by); let t = t0 + p - p0; t += (0 - t) * on; if (by < 0.068) t = Math.min(t, Math.asin(Math.max(0, by) / 0.068)); const turn = t - (t0 + p - p0); if (Math.abs(turn) > 1e-3) av.twist(ball, hz, 0, -hx, turn);   // the toes bend on the ground
  }
}
// Five round toes of their own on each foot: x and z of the root and of the tip, half the width, and the height of the upper side at the root,
// at the bent joint, before the nail and on the nail. The toes of the old skin are too coarse; they stay inside as a thin core.
const TOE = [[0.0958, 0.083, 0.0932, 0.1295, 0.0128, 0.0325, 0.029, 0.0245, 0.0225], [0.1168, 0.083, 0.1155, 0.1205, 0.0087, 0.0285, 0.0265, 0.0205, 0.0175], [0.1332, 0.077, 0.1323, 0.111, 0.0083, 0.0262, 0.025, 0.0192, 0.0165], [0.1488, 0.068, 0.148, 0.0985, 0.0078, 0.0238, 0.0232, 0.018, 0.0155], [0.1625, 0.054, 0.1622, 0.0805, 0.0073, 0.0195, 0.0205, 0.0166, 0.0145]];
const FLOOR = -0.003, BACK = 0.45, axisOf = (T, u) => [T[0] + (T[2] - T[0]) * u, T[1] + (T[3] - T[1]) * u], topOf = (T) => table([[-BACK, T[5] - 0.006], [0, T[5] - 0.002], [0.18, (T[5] + T[6]) / 2 - 0.0006], [0.4, T[6]], [0.72, T[7]], [0.95, T[8]]]);
// a point on the skin of toe T: u from the root (0) to the tip (1), a round it (0 on top)
function onToe(T, u, a) {
  const L = T[3] - T[1], r = 0.0095 / L, e = Math.max(0, (u - 1 + r) / r), cap = Math.sqrt(Math.max(0, 1 - Math.pow(e, 2.3))), top = topOf(T)(u), mid = (top + FLOOR) / 2, c = Math.cos(a), s = Math.sin(a), pow = (v, k) => Math.sign(v) * Math.pow(Math.abs(v), k), [x, z] = axisOf(T, u);
  const flare = 1 - sm(-0.1, 0.42, u), out = T === TOE[0] && s < 0 ? 0.55 : 0.12, w = T[4] * (1 + out * flare) * (0.94 + 0.06 * G(u, 0.8, 0.2) - 0.05 * G(u, 0.58, 0.12)) * cap, h = (top - FLOOR) / 2 * (0.25 + 0.75 * cap) * (cap > 0.02 ? 1 : 0); return [x + pow(s, 0.88) * w, mid - (1 - cap) * 0.0015 + pow(c, 0.88) * h * (cap < 0.02 ? 0 : 1), z];
}
const tread = (z) => sm(0.04, 0.084, z);   // how much a place of the sole follows the toe bone, the same for skin and shoe
let toeShape = null;
// the ten toes as one mesh shape; the shoes measure themselves on it too
export function toeForm() {
  if (toeShape) return toeShape; const nu = 16, nv = 18, pos = [], ix = [];
  for (const s of [1, -1]) for (const T of TOE) { const b = pos.length / 3; for (let j = 0; j <= nv; j++) { const f = j / nv, u = f < 0.6 ? -BACK + f / 0.6 * (BACK + 0.72) : 0.72 + 0.28 * Math.sin((f - 0.6) / 0.4 * Math.PI / 2); for (let i = 0; i < nu; i++) { const p = onToe(T, u, i / nu * 6.28319); pos.push(s * p[0], p[1], p[2]); } }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = b + j * nu + i, k1 = b + j * nu + (i + 1) % nu; if (s > 0) ix.push(k, k + nu, k1, k1, k + nu, k1 + nu); else ix.push(k, k1, k + nu, k1, k1 + nu, k + nu); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return toeShape = g;
}
// where the toes grow out of the foot both skins shine alike, so the join does not show: the way the upper side of the foot looks, blended in
export function instep(n, q, N, only) { for (let v = 0; v < n; v++) { const i = v * 3, x = q[i], ax = Math.abs(x), y = q[i + 1], z = q[i + 2]; if (y > 0.05 || y < 0.012 || z < 0.03 || ax > 0.19) continue; const root = 0.1 - 0.62 * Math.max(0, ax - 0.108), k = sm(0.03, 0.048, z) * (1 - sm(root - 0.012, root + 0.004, z)) * sm(0.15, 0.6, N[i + 1]); if (!(k > 0)) continue;
    const u = (ax - 0.112) / 0.055, nx = Math.sign(x) * (u > 0 ? 0.55 * u : 0.6 * u), nz = 0.26, l = Math.hypot(nx, 1, nz), a = [nx / l, 1 / l, nz / l]; let s = 0; for (let c = 0; c < 3; c++) { N[i + c] += (a[c] - N[i + c]) * k; s += N[i + c] ** 2; } s = Math.sqrt(s) || 1; for (let c = 0; c < 3; c++) N[i + c] /= s; } }
let toeSkin = null;
export function toesOn(body) {
  const sk = body.skeleton, at = (n) => sk.bones.findIndex((b) => b.name === n);
  if (!toeSkin) { const g = toeSkin = toeForm().clone(), P = g.attributes.position, _n = instep(P.count, P.array, g.attributes.normal.array), n = P.count, I = new Uint16Array(n * 4), W = new Float32Array(n * 4), U = new Float32Array(n * 2), K = new Float32Array(n * 3), B = body.geometry.attributes, Q = B.position; let best = 0, d = 9; for (let i = 0; i < Q.count; i++) { const e = Math.hypot(Q.getX(i) - 0.124, Q.getY(i) - 0.036, Q.getZ(i) - 0.04); if (e < d) { d = e; best = i; } }
    for (let i = 0; i < n; i++) { const s = P.getX(i) > 0 ? 'l' : 'r', k = tread(P.getZ(i)); I[i * 4] = at('foot_' + s); I[i * 4 + 1] = at('ball_' + s); W[i * 4] = 1 - k; W[i * 4 + 1] = k; const z = P.getZ(i), f = z < 0.046 ? z : 0.046 - (z - 0.046) * 0.45; U[i * 2] = 0.7 - 0.82 * f; U[i * 2 + 1] = 0.3735 + 0.85 * (Math.abs(P.getX(i)) - 0.128); for (let c = 0; c < 3; c++) K[i * 3 + c] = B.color ? B.color.getComponent(best, c) : 1; }   // the skin picture of the top of the foot goes on over the toes
    g.setAttribute('skinIndex', new BufferAttribute(I, 4)); g.setAttribute('skinWeight', new BufferAttribute(W, 4)); g.setAttribute('uv', new BufferAttribute(U, 2)); g.setAttribute('color', new BufferAttribute(K, 3)); g.setAttribute('aJaw', new BufferAttribute(new Float32Array(n * 2), 2)); }   // aJaw: the skin asks how far a point belongs to the mouth
  const m = new SkinnedMesh(toeSkin, body.material); m.bind(sk, body.bindMatrix); m.frustumCulled = false; m.userData.small = m.userData.shared = true; return m;
}
// the old toes draw in along the new ones
function herToe(p) {
  const [x, y, z] = p; let T = null, d = 9, U = 0; for (const t of TOE) { const u = (z - t[1]) / (t[3] - t[1]), e = Math.abs(x - axisOf(t, Math.max(0, Math.min(1, u)))[0]) / t[4]; if (e < d) { d = e; T = t; U = u; } } const k = T === TOE[0] ? sm(0.1, 0.75, U) : sm(0.16, 0.46, U); if (k <= 0) return p;
  const c = axisOf(T, U)[0], m = (topOf(T)(Math.min(1, U)) + FLOOR) / 2; return [x + ((c + (x - c) * 0.3) - x) * k, y + ((m + (y - m) * 0.4) - y) * k, z - k * 0.93 * (z - axisOf(T, 0.3)[1])];
}
// where the toenails lie (left foot): middle of the nail, half width, half length
export const TOES = TOE.map((T, i) => { const L = T[3] - T[1], l = i ? 0.0042 - i * 0.0003 : 0.0068, p = axisOf(T, 1 - (l + 0.0036) / L); return [p[0], p[1], T[4] * 0.62, l]; });
