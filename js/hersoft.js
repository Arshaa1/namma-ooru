// The trunk, neck and arms of the grown woman, the very last step on the finer mesh: soft belly and back without lines of muscle, a fuller neck, longer arms.
// LOCKED, never moved here: the head and everything below the hip line (HIP). The one exception is the hollow at the front of the pelvis.
import { LONG } from './herform.js?v=306';
const G = (v, m, s) => Math.exp(-(((v - m) / s) ** 2)), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const by = (g, a, b, c) => g <= 1 ? mix(a, b, g) : mix(b, c, Math.min(1, (g - 1) / 2));   // slimmest, normal, biggest
const HIP = 1.05, ZC = -0.05, Y0 = 0.96, DY = 0.006, NY = 92, NA = 90, TAU = Math.PI * 2;
const armOf = (R, v) => Math.min(1, R.uarm[v] + R.larm[v] + R.hand[v]);
// the trunk as a net of distances from its middle line, evened out; left and right get the same
function round(T, q, sy, sa) {
  const R = T.reg, S = new Float32Array(NY * NA), W = new Float32Array(NY * NA);
  for (let v = 0; v < T.m; v++) { const x = q[v * 3], y = q[v * 3 + 1], z = q[v * 3 + 2] - ZC; if (y < Y0 || y > Y0 + (NY - 1) * DY || armOf(R, v) > 0.3) continue; const cup = z + ZC > 0.02 ? 1 - 0.95 * sm(1.19, 1.21, y) * (1 - sm(0.125, 0.145, Math.abs(x))) : 1, r = Math.hypot(x, z), a = Math.atan2(Math.abs(x), z), fy = (y - Y0) / DY, j = Math.floor(fy);
    for (const s of [a, -a]) { const fa = ((s / TAU + 1) % 1) * NA, i = Math.floor(fa); for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) { const w = (b ? fy - j : 1 - fy + j) * (c ? fa - i : 1 - fa + i) * cup, k = Math.min(NY - 1, j + b) * NA + (i + c) % NA; S[k] += w * r; W[k] += w; } } }
  // even weight for every filled cell, empty ones are filled from around; then a soft blur
  const D = new Float32Array(NY * NA), F = new Float32Array(NY * NA); for (let k = 0; k < D.length; k++) if (W[k] > 0.004) { D[k] = S[k] / W[k]; const y = Y0 + Math.floor(k / NA) * DY, a = Math.min(k % NA, NA - k % NA) / NA * TAU; F[k] = a < 1.15 ? 1 - 0.95 * sm(1.185, 1.21, y) : 1; }   // the chest itself hardly counts, so that it does not run down into the ribs
  const blur = (A, sig, step, n, m, around) => { const O = new Float32Array(A.length), h = Math.ceil(sig * 2.6); const w = Array.from({ length: h * 2 + 1 }, (_, i) => Math.exp(-(((i - h) / sig) ** 2) / 2)); for (let u = 0; u < m; u++) for (let i = 0; i < n; i++) { let s = 0; for (let d = -h; d <= h; d++) { const e = around ? (i + d + n) % n : Math.min(n - 1, Math.max(0, i + d)); s += w[d + h] * A[step === 1 ? u * n + e : e * m + u]; } O[step === 1 ? u * n + i : i * m + u] = s; } return O; };
  const soft = (A, a, b) => blur(blur(A, a, 1, NA, NY, true), b, 0, NY, NA, false);
  const f1 = soft(F, 1, 1), d1 = soft(D, 1, 1), full = D.map((d, k) => F[k] ? d : f1[k] > 1e-4 ? d1[k] / f1[k] : 0), have = full.map((d, k) => d > 0 ? F[k] || 0.3 : 0), fd = soft(full.map((d, k) => d * have[k]), sa, sy), fh = soft(have, sa, sy), Z = fd.map((d, k) => fh[k] > 1e-4 ? d / fh[k] : 0);
  return (x, y, z) => { const fy = Math.min(NY - 1.001, Math.max(0, (y - Y0) / DY)), fa = ((Math.atan2(x, z - ZC) / TAU + 1) % 1) * NA, j = Math.floor(fy), i = Math.floor(fa) % NA, u = fy - j, w = fa - Math.floor(fa), at = (b, c) => Z[(j + b) * NA + (i + c) % NA]; return mix(mix(at(0, 0), at(0, 1), w), mix(at(1, 0), at(1, 1), w), u); };
}
// the front of the pelvis: the hollow between belly and thighs is filled softly, only outwards
const FILL = [[0.87, 0], [0.885, 0.0025], [0.9, 0.0075], [0.92, 0.0135], [0.94, 0.0145], [0.96, 0.0085], [0.975, 0.0035], [0.995, 0]];
function hollow(T, q, big) { for (let v = 0; v < T.m; v++) { const i = v * 3, ax = Math.abs(q[i]), y = q[i + 1], z = q[i + 2]; if (y <= 0.87 || y >= 0.995 || z < 0 || ax > 0.105 || armOf(T.reg, v) > 0.05) continue; let k = 1; while (y > FILL[k][0]) k++; const f = mix(FILL[k - 1][1], FILL[k][1], sm(FILL[k - 1][0], FILL[k][0], y)); q[i + 2] += f * (1 - 0.25 * big) * (1 - sm(0.035, 0.1, ax)) * sm(0, 0.02, z); } }
export function herSoft(T, q, build, smooth) {
  const R = T.reg, big = Math.min(1, Math.max(0, (build - 1) / 2)), M = new Float32Array(T.m);
  // 1. the trunk
  const at = round(T, q, 3.2 + 2.2 * big, 3.4 + big);
  for (let v = 0; v < T.m; v++) { const i = v * 3, x = q[i], y = q[i + 1], z = q[i + 2], ax = Math.abs(x), arm = armOf(R, v); if (y < HIP || y > 1.47 || arm > 0.5) continue;
    const front = sm(-0.05, 0.0, z), top = mix(1 - sm(1.38, 1.46, y), 1 - sm(1.182 + 0.004 * big + 0.03 * sm(0.085, 0.125, ax), 1.212 + 0.006 * big + 0.045 * sm(0.085, 0.125, ax), y), front), side = (1 - sm(1.24, 1.32, y) * sm(0.105, 0.15, ax)) * (1 - 0.85 * sm(1.155, 1.215, y) * sm(0.085, 0.125, ax) * sm(-0.1, -0.06, z)), on = sm(HIP, HIP + 0.028, y) * top * side * (1 - sm(0.05, 0.4, arm)); if (on <= 0) continue;
    const r = Math.hypot(x, z - ZC), a = Math.atan2(ax, z - ZC), low = sm(HIP, HIP + mix(0.06, 0.1, big), y);
    let to = at(x, y, z);
    to += low * (1 - sm(1.12, 1.2, y)) * (by(build, 0.001, 0.0035, 0.0135) * G(a, 0, 0.9)) + sm(HIP, HIP + 0.05, y) * (1 - sm(1.12, 1.2, y)) * by(build, 0.001, 0.003, 0.006) * G(a, 1.5, 0.6);                                    // a soft belly and soft sides
    to -= low * 0.0034 * (1 - 0.5 * big) * G(ax, 0, 0.014) * sm(-0.06, -0.1, z) * (1 - sm(1.34, 1.42, y));                                                                      // a gentle line along the spine
    const k = 1 + (to / r - 1) * on; q[i] = x * k; q[i + 2] = ZC + (z - ZC) * k; }
  // the navel, small and soft
  for (let v = 0; v < T.m; v++) { const i = v * 3; if (q[i + 2] > 0 && Math.abs(q[i]) < 0.03) q[i + 2] -= 0.0045 * Math.exp(-((q[i] / 0.008) ** 2) - ((q[i + 1] - 1.094) / 0.0105) ** 2); }
  hollow(T, q, big);
  // on the biggest size the fold under the chest is filled softly
  if (big > 0) { for (let v = 0; v < T.m; v++) { const i = v * 3, ax = Math.abs(q[i]), y = q[i + 1]; M[v] = q[i + 2] > 0 && y > 1.14 && y < 1.27 && ax < 0.17 && armOf(R, v) < 0.1 ? 0.6 * big * G(y, 1.198, 0.024) * sm(0, 0.03, q[i + 2]) * (1 - sm(0.13, 0.17, ax)) : 0; } smooth(T, q, M, 34); }
  // 2. the arms: wrists a little stronger, and longer by the same amounts as the bones
  const Y = T.arm.y, Z = T.arm.z, S = 0.16, E = 0.4095, W = 0.6655, wr = by(build, 0.045, 0.04, 0.085);
  for (let v = 0; v < T.m; v++) { const i = v * 3, ax = Math.abs(q[i]), arm = armOf(R, v); if (arm < 0.05 || ax < S) continue; const k = 1 + wr * G(ax, 0.648, 0.035) * (1 - sm(0.3, 0.9, R.hand[v])); q[i + 1] = Y + (q[i + 1] - Y) * k; q[i + 2] = Z + (q[i + 2] - Z) * k;
    q[i] += Math.sign(q[i]) * sm(0.05, 0.4, arm) * (ax < E ? LONG[1] * (ax - S) / (E - S) : ax < W ? mix(LONG[1], LONG[2], (ax - E) / (W - E)) : LONG[2]); }
}
// the neck: fuller all round, running out under the jaw and into the shoulders. Called by js/face.js after the face is on, so that the head above the jaw line (y 1.533 in front, 1.568 at the back)  stays exactly as it is
export function herNeck(q, m, reg, build, moved) { const n = by(build, 0.105, 0.135, 0.17); for (let v = 0; v < m; v++) { const i = v * 3, ax = Math.abs(q[i]), y = q[i + 1]; const top = mix(1.568, 1.533, sm(-0.04, 0.03, q[i + 2])); if (y < 1.43 || y > top || ax > 0.12 || armOf(reg, v) > 0.3) continue; const zc = -0.055 + 0.25 * (y - 1.49), on = sm(1.435, 1.474, y) * (1 - sm(top - 0.03, top, y)) * (1 - sm(0.07, 0.11, ax)) * (1 - 0.6 * sm(-0.03, 0.02, q[i + 2]) * (1 - sm(1.47, 1.51, y))); if (on <= 0) continue; q[i] *= 1 + n * on; q[i + 2] = zc + (q[i + 2] - zc) * (1 + n * on); moved[v] = 1; } }
