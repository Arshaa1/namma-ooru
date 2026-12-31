// The grown woman's frame and muscles, on top of herbody.js. The legs of the skeleton rest bent by eight degrees and the shoulders are narrow:
// here the rest pose itself becomes straight and as wide as measured women are, skin and bones by the same amounts, so nothing slides on the bones.
// Then the soft shapes of a fit body: shoulder cap, upper and lower arm, middle line of the belly, front and back of the thigh, calf.
import { Matrix4, Quaternion, Vector3 } from 'three';
const G = (v, m, s) => Math.exp(-(((v - m) / s) ** 2)), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const table = (T) => (x) => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * sm(T[i - 1][0], T[i][0], x); return T[T.length - 1][1]; };
// rest pose of the skeleton: heights of hip, knee and ankle, how far the knee goes back; how far shoulder, elbow and wrist go out
const HIP = 0.944, KNEE = 0.535, ANKLE = 0.071, BACK = 0.027, OUT = [0.016, 0.027, 0.034], ARM = [0.152, 0.392, 0.641];
// a finer frame: narrower shoulders, slimmer neck and upper arms. WAITS for the user's yes: 0 is off, 1 is on (js/herchest.js herFrameSoft does the skin)
export const FRAME = { on: 1, in: 0.0095 };
if (FRAME.on) for (let i = 0; i < 3; i++) OUT[i] -= FRAME.in * FRAME.on;
// longer arms by measurement (ANSUR II): how much further out shoulder, elbow and wrist are. The bones get it here, the skin in js/hersoft.js
export const LONG = [0, 0.022, 0.035];
const legBack = (y) => y >= HIP || y <= ANKLE ? 0 : -BACK * (y > KNEE ? (HIP - y) / (HIP - KNEE) : (y - ANKLE) / (KNEE - ANKLE));
const armOut = (ax) => ax >= ARM[2] ? OUT[2] : ax >= ARM[1] ? OUT[1] + (OUT[2] - OUT[1]) * (ax - ARM[1]) / (ARM[2] - ARM[1]) : ax >= ARM[0] ? OUT[0] + (OUT[1] - OUT[0]) * (ax - ARM[0]) / (ARM[1] - ARM[0]) : OUT[0] * sm(0.045, 0.15, ax);

const SEAT = table([[0.7, 0.002], [0.76, 0.0065], [0.815, 0.0125], [0.85, 0.009], [0.885, 0.0], [0.93, -0.0135], [0.97, -0.0125], [1.02, -0.006], [1.07, 0]]);   // out at the back (+) or in (-)
const FRONT = table([[0.36, 0.002], [0.42, 0.008], [0.468, 0.0105], [0.505, 0.0], [0.56, 0.002], [0.66, 0.006], [0.76, 0.005], [0.86, 0]]);                      // shin, below the knee, thigh
const GIRTH = table([[0.08, 0], [0.115, 0.1], [0.16, 0.1], [0.22, 0.045], [0.34, 0.0], [0.5, 0], [0.62, 0.055], [0.76, 0.085], [0.83, 0.05], [0.89, 0]]);
const ARMR = table([[0.16, -0.02], [0.2, -0.02], [0.3, 0.02], [0.4, 0.028], [0.46, 0.05], [0.54, 0.045], [0.605, 0.085], [0.64, 0.035], [0.66, 0]]);
const WAIST = table([[0.93, 0], [0.97, -0.01], [1.01, -0.036], [1.06, -0.062], [1.11, -0.052], [1.16, -0.034], [1.21, -0.012], [1.25, 0]]);
export function herForm(t, q, build, smooth) {
  const R = t.reg, m = t.m, slim = 1 - 0.55 * Math.min(1, Math.max(0, build - 1)), M = new Float32Array(m);   // on a heavy figure the muscles hardly show
  for (let v = 0; v < m; v++) {
    const i = v * 3, x = q[i], y = q[i + 1], z = q[i + 2], ax = Math.abs(x), s = x < 0 ? -1 : 1, arm = Math.min(1, R.uarm[v] + R.larm[v] + R.hand[v]);
    if (arm > 0.05 && ax > 0.13 && y > 1.2) {
      const Y = t.arm.y, Z = t.arm.z, k = ARMR(ax) * (1 - R.hand[v]) * sm(0.05, 0.5, arm), r = Math.hypot(y - Y, z - Z) || 0.01, up = (y - Y) / r, fw = (z - Z) / r; let d = 0;
      d += 0.003 * G(ax, 0.196, 0.04) * sm(-0.2, 0.7, up) + 0.001 * G(ax, 0.2, 0.03) * Math.abs(fw) * sm(-0.3, 0.3, up) - 0.001 * G(ax, 0.262, 0.024) * sm(0.2, 0.9, up);   // the cap of the shoulder and where it ends
      d += 0.0026 * G(ax, 0.318, 0.045) * sm(0.25, 0.95, fw) + 0.0026 * G(ax, 0.285, 0.05) * sm(0.25, 0.95, -fw);                                                            // front and back of the upper arm
      d += 0.0018 * G(ax, 0.452, 0.04) * sm(0.0, 0.8, up) - 0.001 * G(ax, 0.392, 0.02) * sm(0.2, 0.9, fw);                                                               // lower arm below the elbow, the bend of the elbow
      d *= slim * (1 - R.hand[v]); q[i + 1] = Y + (y - Y) * (1 + k) + up * d; q[i + 2] = Z + (z - Z) * (1 + k) + fw * d; }
    if (arm < 0.3 && y < 1.08 && y > 0.075) {                                                                                                                              // legs and seat
      const Z = -0.05 + (y < 0.5 ? -0.024 * sm(0.5, 0.36, y) : 0), X = 0.108, on = y < 0.9 ? 1 : 0, back = sm(0.0, -0.045, z - Z), front = sm(0.0, 0.035, z - Z), k = GIRTH(y) * on * (1 - R.foot[v]) * sm(0.004, 0.03, ax);
      let nx = X + (ax - X) * (1 + k), nz = Z + (z - Z) * (1 + k);
      nz -= back * 0.0065 * G(y, 0.912, 0.04) * G(ax, 0.075, 0.045); nz -= back * SEAT(y) * (y > 0.86 ? 1 : 1 - 0.4 * sm(0.03, 0.07, Math.abs(ax - 0.1)));
      if (y < 0.88) { nz += front * FRONT(y) * G(ax, X, 0.045);
        nx += slim * 0.0045 * G(y, 0.69, 0.075) * sm(0.03, 0.06, ax - X);                                                                                                  // outer thigh
        nz += slim * front * 0.0018 * G(y, 0.575, 0.028) * G(ax, X - 0.026, 0.02);                                // above the knee on the inside
        nz -= slim * back * 0.0014 * G(y, 0.68, 0.08) * (G(ax, X - 0.024, 0.02) + G(ax, X + 0.026, 0.02));                  // the two cords at the back of the thigh
        nz += back * (0.013 * G(y, 0.33, 0.085) + 0.006 * G(y, 0.24, 0.06)); nx += slim * (ax > X ? 0.004 : -0.0035) * G(y, ax > X ? 0.39 : 0.37, 0.05) * sm(0.02, 0.045, Math.abs(ax - X)); nz += slim * back * 0.0022 * G(y, 0.36, 0.04) * G(ax, X + 0.006, 0.009); }   // calf: wider and less deep, two heads
      nz += 0.0085 * G(y, 0.135, 0.05) * (1 - sm(0.2, 0.26, y)); nz += 0.0065 * G(y, 0.925, 0.038) * sm(0.0, 0.03, z) * G(ax, 0.09, 0.055);                              // above the heel the leg goes in; the bend of the hip in front is filled
      q[i] = s * nx; q[i + 2] = nz; }
    if (arm < 0.35 && y > 0.93 && y < 1.25) q[i] *= 1 + WAIST(y) * (1 - 0.6 * (1 - slim));                                                                               // the waist, in one curve into the hips
    if (arm < 0.35 && y > 0.98 && y < 1.27 && z > 0) { const f = sm(0.02, 0.06, z) * slim, on = sm(1.0, 1.05, y) * (1 - sm(1.2, 1.25, y)); q[i + 2] += f * on * (-0.001 * G(ax, 0, 0.013) + 0.0008 * G(ax, 0.034, 0.024) - 0.0011 * G(ax, 0.07, 0.02)); }   // belly: a middle line and two soft edges
    if (y > 1.36 && y < 1.6 && R.head[v] < 0.6 && ax < 0.23) { const h = 1 - sm(0.2, 0.6, R.head[v]), bk = sm(0.02, -0.03, q[i + 2]), a = sm(0.35, 0.9, R.uarm[v]);
      q[i + 1] += h * (0.0115 * bk * G(ax, 0.096, 0.032) + 0.008 * G(ax, 0.145, 0.038) * (1 - 0.5 * a)) * sm(1.395, 1.44, y);                                               // from the neck to the shoulder: higher and rounder
      q[i] += s * h * 0.003 * G(y, 1.466, 0.016) * sm(0.03, 0.055, ax) * (0.35 + 0.65 * bk);
      const line = 1.442 - 0.004 * (ax / 0.14); q[i + 2] += h * sm(-0.03, 0.0, z) * sm(0.012, 0.03, ax) * (1 - sm(0.12, 0.155, ax)) * (0.0062 * G(y, line, 0.0085) - 0.0065 * G(y, line + 0.021, 0.0095) * (1 - sm(0.09, 0.125, ax)) - 0.0022 * G(y, line - 0.018, 0.009)); }   // collarbone
    M[v] = arm < 0.2 && y > 1.49 && y < 1.56 && z < 0.03 && R.head[v] < 0.95 ? 0.4 : arm < 0.2 ? Math.max(0.45 * G(y, 0.865, 0.05) * sm(-0.05, -0.09, z), 0.6 * G(y, 0.87, 0.04) * (1 - sm(0.03, 0.065, ax))) + 0.35 * G(y, 0.455, 0.03) : 0.3 * G(ax, 0.17, 0.03) * sm(1.42, 1.4, y);
  }
  smooth(t, q, M, 4);
  // the back: a shallow line down the middle between two soft cords, the edges of the shoulder blades
  for (let v = 0; v < m; v++) { const i = v * 3, ax = Math.abs(q[i]), y = q[i + 1], z = q[i + 2]; if (y < 0.98 || y > 1.45 || R.uarm[v] > 0.5 || z > -0.03) continue; const on = sm(-0.03, -0.055, z) * slim * (1 - R.uarm[v]), len = sm(0.99, 1.06, y) * (1 - sm(1.38, 1.44, y));
    q[i + 2] += on * (len * (0.005 * G(ax, 0, 0.013) - 0.0016 * sm(1.22, 1.28, y) * G(ax, 0.03, 0.015)) - 0.005 * G(ax, 0.072 + 0.12 * Math.max(0, 1.36 - y), 0.02) * G(y, 1.335, 0.05) + 0.003 * G(ax, 0.045, 0.014) * G(y, 1.335, 0.05) + 0.002 * G(ax, 0.09, 0.03) * G(y, 1.255, 0.018)); }
  // the arm without lumps: the skin is evened out, then each stretch gets its old thickness back; the fold from the chest to the armpit is evened out too
  const size = () => { const r = new Float32Array(30), c = new Float32Array(30); for (let v = 0; v < m; v++) { if (R.uarm[v] + R.larm[v] < 0.75 || R.hand[v] > 0.2) continue; const i = v * 3, b = Math.min(29, Math.floor(Math.abs(q[i]) / 0.025)); r[b] += Math.hypot(q[i + 1] - t.arm.y, q[i + 2] - t.arm.z); c[b]++; } return r.map((a, b) => (c[b] > 5 ? a / c[b] : 0)); }, was = size();
  for (let v = 0; v < m; v++) { const i = v * 3, ax = Math.abs(q[i]), y = q[i + 1], a = Math.min(1, R.uarm[v] + R.larm[v]); M[v] = Math.max(0.6 * sm(0.15, 0.19, ax) * (1 - sm(0.585, 0.625, ax)) * sm(0.1, 0.6, a) * (1 - sm(0, 0.2, R.hand[v])), y > 1.28 && y < 1.43 && ax < 0.23 ? 0.6 * G(ax, 0.165, 0.035) * sm(1.29, 1.33, y) * (1 - sm(1.395, 1.42, y)) : 0); }
  smooth(t, q, M, 7);
  const now = size(), back = now.map((a, b) => (a > 0 && was[b] > 0 ? Math.min(1.45, was[b] / a) : 1)), at = (ax) => { const f = Math.max(0, Math.min(28.9, ax / 0.025 - 0.5)), b = Math.floor(f); return back[b] * (1 - f + b) + back[b + 1] * (f - b); };
  for (let v = 0; v < m; v++) { const i = v * 3, a = sm(0.5, 0.9, R.uarm[v] + R.larm[v]) * (1 - sm(0, 0.2, R.hand[v])); if (!(a > 0)) continue; const k = 1 + (at(Math.abs(q[i])) - 1) * a; q[i + 1] = t.arm.y + (q[i + 1] - t.arm.y) * k; q[i + 2] = t.arm.z + (q[i + 2] - t.arm.z) * k; }
}
// the skin of the straight rest pose; after the hands and feet are shaped, for those are measured on the old one
export function herRest(t, q, smooth) { const R = t.reg, M = new Float32Array(t.m); for (let v = 0; v < t.m; v++) { const i = v * 3, ax = Math.abs(q[i]); if (R.hand[v] > 0.3 && !(t.finger && t.finger[v] > 0)) M[v] = 0.42 * sm(0.655, 0.672, ax) * (1 - sm(0.716, 0.728, ax)) * sm(-0.034, -0.018, q[i + 2]); } smooth(t, q, M, 5);   // the ball of the thumb runs into the palm
  for (let v = 0; v < t.m; v++) { const i = v * 3, ax = Math.abs(q[i]), y = q[i + 1], arm = Math.min(1, R.uarm[v] + R.larm[v] + R.hand[v]); if (y < HIP && arm < 0.5) q[i + 2] += legBack(y); if (y > 1.1 && ax > 0.045 && R.head[v] < 0.5) q[i] += Math.sign(q[i]) * armOut(ax) * Math.max(sm(1.12, 1.4, y), sm(0.1, 0.5, arm)); } }
// the same for the bones (the list of rest matrices is already her own)
export function herFrame(bones, sk) {
  const at = (n) => sk.bones.findIndex((b) => b.name === n), I = sk.boneInverses, W = (i) => I[i].clone().invert(), P = (i) => new Vector3().setFromMatrixPosition(W(i)), T = (v, k = 1) => new Matrix4().makeTranslation(v.x * k, v.y * k, v.z * k);
  for (const s of ['l', 'r']) {
    const h = at('thigh_' + s), k = at('calf_' + s), f = at('foot_' + s), H = P(h), K = P(k), F = P(f), N = K.clone(); N.z -= BACK;
    for (const [i, a, b, na, nb] of [[h, H, K, H, N], [k, K, F, N, F]]) { const r = new Quaternion().setFromUnitVectors(nb.clone().sub(na).normalize(), b.clone().sub(a).normalize()); I[i] = I[i].clone().multiply(T(a)).multiply(new Matrix4().makeRotationFromQuaternion(r)).multiply(T(na, -1)); }
    if (bones['calf_' + s]) bones['calf_' + s].position.multiplyScalar(H.distanceTo(N) / H.distanceTo(K)); if (bones['foot_' + s]) bones['foot_' + s].position.multiplyScalar(N.distanceTo(F) / K.distanceTo(F));
    const sg = s === 'l' ? 1 : -1, by = (n) => /^upperarm/.test(n) ? OUT[0] : /^lowerarm/.test(n) ? OUT[1] + LONG[1] : OUT[2] + LONG[2]; let last = 0;
    for (const n of ['upperarm_', 'lowerarm_', 'hand_']) { const b = bones[n + s], i = at(n + s), p = b && at(b.parent.name); if (!b || p < 0) continue; b.position.add(new Vector3(sg * (by(n) - last), 0, 0).transformDirection(I[p]).multiplyScalar((by(n) - last))); last = by(n); }
    sk.bones.forEach((b, i) => { if (b.name.endsWith('_' + s) && /^(upperarm|lowerarm|hand|index|middle|ring|pinky|thumb)/.test(b.name)) I[i] = I[i].clone().multiply(T(new Vector3(-sg * by(b.name), 0, 0))); });
  }
}
