// The upper body of the grown woman, done last and on the finer mesh of js/herfine.js: how it changes with the size, the back, the chest, the collarbones.
import { FRAME } from './herform.js?v=306';
const G = (v, m, s) => Math.exp(-(((v - m) / s) ** 2)), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
// a smooth curve through points that never swings past them
const curve = (T) => { const n = T.length, s = [], m = []; for (let i = 0; i < n - 1; i++) s.push((T[i + 1][1] - T[i][1]) / (T[i + 1][0] - T[i][0])); for (let i = 0; i < n; i++) m.push(i === 0 ? s[0] : i === n - 1 ? s[n - 2] : s[i - 1] * s[i] <= 0 ? 0 : 2 * s[i - 1] * s[i] / (s[i - 1] + s[i]));
  return (x) => { if (x <= T[0][0]) return T[0][1]; if (x >= T[n - 1][0]) return T[n - 1][1]; let i = 0; while (x > T[i + 1][0]) i++; const h = T[i + 1][0] - T[i][0], t = (x - T[i][0]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * T[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * T[i + 1][1] + (t3 - t2) * h * m[i + 1]; }; };
// by size: 0 slimmest, 1 normal, 3 biggest
const ARMS = curve([[0, 0.9], [1, 1], [2, 1.13], [3, 1.25]]), WIDE = curve([[0, -0.006], [1, 0], [2, 0.009], [3, 0.017]]), DEEP = curve([[0, -0.007], [1, 0], [2, 0.009], [3, 0.018]]), FULL = curve([[0, 0.72], [1, 0.9], [2, 0.98], [3, 1.06]]);
export const wideBy = (build) => WIDE(build);
const armOf = (R, v) => Math.min(1, R.uarm[v] + R.larm[v] + R.hand[v]);
export function herSize(T, q, build) { if (build === 1) return; const R = T.reg, ka = ARMS(build) - 1, wd = WIDE(build), dp = DEEP(build), Y = T.arm.y, Z = T.arm.z;
  for (let v = 0; v < T.m; v++) { const i = v * 3, ax = Math.abs(q[i]), s = q[i] < 0 ? -1 : 1, y = q[i + 1], z = q[i + 2], arm = armOf(R, v), h = 1 - sm(0.1, 0.6, R.head[v]);
    if (arm > 0.02 && y > 1.2) { const k = ka * sm(0.02, 0.6, arm) * (1 - sm(0.27, 0.48, ax) * (ka > 0 ? 0.62 : 0.75)) * (1 - sm(0.62, 0.68, ax)); q[i + 1] = Y + (y - Y) * (1 + k); q[i + 2] = Z + (z - Z) * (1 + k); }   // the arms, most at the top
    if (y > 1.1 && y < 1.56 && h > 0) { const body = 1 - sm(0.2, 0.8, arm), up = sm(1.1, 1.24, y), low = 1 - sm(1.4, 1.47, y);
      q[i] += s * wd * body * up * low * sm(0.03, 0.14, ax);                                                              // the ribs and the broad muscle of the back
      q[i + 2] -= dp * body * h * up * (1 - sm(1.42, 1.52, y)) * sm(0.0, -0.06, z) * (1 - 0.5 * sm(0.1, 0.17, ax));       // the back
      q[i + 1] += dp * 0.4 * h * sm(1.39, 1.44, y) * (1 - sm(1.5, 1.55, y)) * G(ax, 0.095, 0.05); q[i] += s * dp * 0.45 * h * sm(1.44, 1.48, y) * (1 - sm(1.54, 1.58, y)) * sm(0.01, 0.045, ax); } } }   // the top of the shoulders, the neck
export function herFrameSoft(T, q, smooth) { const k = FRAME.on; if (!k) return; const R = T.reg, Y = T.arm.y, Z = T.arm.z, M = new Float32Array(T.m);
  for (let v = 0; v < T.m; v++) { const i = v * 3, ax = Math.abs(q[i]), y = q[i + 1], z = q[i + 2], arm = armOf(R, v), h = 1 - sm(0.15, 0.7, R.head[v]);
    if (arm > 0.02 && y > 1.2) { const c = -0.085 * k * sm(0.05, 0.6, arm) * (1 - sm(0.34, 0.42, ax)); q[i + 1] = Y + (y - Y) * (1 + c); q[i + 2] = Z + (z - Z) * (1 + c); }
    if (y > 1.4 && y < 1.6 && h > 0 && arm < 0.7) { const n = 0.075 * k * h * sm(1.45, 1.5, y) * (1 - sm(1.55, 1.6, y)) * (1 - sm(0.075, 0.11, ax)); q[i] *= 1 - n; q[i + 2] = -0.03 + (q[i + 2] + 0.03) * (1 - n);
      const t = sm(0.02, -0.02, z) * h; q[i + 1] -= k * 0.0085 * t * G(ax, 0.082, 0.034) * sm(1.4, 1.45, y); q[i] -= Math.sign(q[i]) * k * 0.005 * t * G(y, 1.482, 0.02) * sm(0.03, 0.05, ax); M[v] = 0.4 * k * t * sm(1.41, 1.45, y) * (1 - sm(1.52, 1.55, y)) * (1 - sm(0.12, 0.16, ax)); } }
  smooth(T, q, M, 4); }
// the back in one soft line: the corner at the shoulder blade is evened out, the depth stays
export function herBack(T, q, smooth) { const R = T.reg, M = new Float32Array(T.m), on = (v) => q[v * 3 + 2] < -0.03 && armOf(R, v) < 0.75, w = (v) => sm(-0.03, -0.06, q[v * 3 + 2]) * sm(1.16, 1.22, q[v * 3 + 1]) * (1 - sm(1.45, 1.5, q[v * 3 + 1])) * (1 - 0.7 * sm(0.45, 0.75, armOf(R, v)));
  for (let v = 0; v < T.m; v++) if (on(v)) M[v] = 0.5 * w(v); const z0 = new Float32Array(T.m); for (let v = 0; v < T.m; v++) z0[v] = q[v * 3 + 2]; smooth(T, q, M, 8);
  let a = 0, n = 0; for (let v = 0; v < T.m; v++) if (M[v] > 0.33) { a += z0[v] - q[v * 3 + 2]; n++; } a = n ? a / n : 0; for (let v = 0; v < T.m; v++) if (M[v] > 0) q[v * 3 + 2] += a * M[v] / 0.5; }
// The chest as seen from the side, in metres: MIDDLE is the breastbone, TOP the highest line of each form: nearly straight from the collarbone, full and round below, back to the ribs in a soft curve.
const MIDDLE = curve([[1.14, 0.0955], [1.18, 0.0915], [1.22, 0.0855], [1.26, 0.0775], [1.3, 0.067], [1.34, 0.054], [1.38, 0.0385], [1.41, 0.025], [1.44, 0.006]]);
const TOP = curve([[1.18, 0.0825], [1.205, 0.0835], [1.216, 0.087], [1.226, 0.0945], [1.238, 0.104], [1.25, 0.1105], [1.262, 0.1138], [1.274, 0.1145], [1.287, 0.1122], [1.302, 0.1058], [1.32, 0.0945], [1.34, 0.0800], [1.36, 0.0650], [1.38, 0.0495], [1.4, 0.0325], [1.42, 0.016]]);
const LOW = curve([[0, 0], [0.03, 0], [0.06, 0.004], [0.09, 0.0125], [0.12, 0.034], [0.15, 0.07]]), HIGH = curve([[0, 0], [0.03, 0.0005], [0.06, 0.001], [0.09, 0.004], [0.12, 0.015], [0.15, 0.033]]);
const AT = 0.0835, HALF = 0.061, MID = 1.27;
export function herChest(T, q, build, smooth) { const R = T.reg, M = new Float32Array(T.m), full = FULL(build), wide = 1 + WIDE(build) * 4;
  // how deep and wide the ribs of this size are just under the chest
  let d = 0, n = 0; for (let v = 0; v < T.m; v++) { const i = v * 3; if (Math.abs(q[i]) < 0.03 && Math.abs(q[i + 1] - 1.165) < 0.014 && q[i + 2] > 0) { d += q[i + 2] - MIDDLE(q[i + 1]); n++; } } d = n ? d / n : 0; let g = 0; n = 0; for (let v = 0; v < T.m; v++) { const i = v * 3, ax = Math.abs(q[i]), y = q[i + 1]; if (ax < 0.09 && Math.abs(y - 1.415) < 0.012 && q[i + 2] > -0.03) { g += q[i + 2] - MIDDLE(y) + HIGH(ax / wide); n++; } } g = n && build !== 1 ? g / n : 0;   // and at the collarbones
  const wall = (ax, y) => { const h = sm(1.24, 1.4, y), x = ax / wide; return MIDDLE(y) + mix(0.5 * d, g, sm(1.2, 1.4, y)) + d * 0.5 * (1 - sm(1.16, 1.21, y)) - LOW(x) * (1 - h) - HIGH(x) * h; };
  const form = (ax, y) => { const h = Math.max(0, TOP(y) - (MIDDLE(y) - mix(LOW(AT), HIGH(AT), sm(1.24, 1.4, y)))), low = Math.min(1, Math.max(0, (MID - y) / 0.062)), half = HALF * wide * (1 + 0.06 * (full - 1)) * (y < MID ? Math.sqrt(1 - 0.72 * low * low) : 1 - 0.1 * sm(MID, 1.36, y)), u = Math.abs(ax - AT * wide) / half, e = ax > AT * wide ? 1.4 : 1.25; return u >= e ? 0 : full * h * Math.pow(1 - Math.pow(u / e, 2.3), ax > AT * wide ? 2 : 1.75); };
  // the side below the arm, where the old form bulged: a straight run from the ribs up to the armpit
  for (let v = 0; v < T.m; v++) { const i = v * 3, ax = Math.abs(q[i]), y = q[i + 1], z = q[i + 2], arm = armOf(R, v); if (y < 1.17 || y > 1.42 || z < -0.02 || ax < 0.1) continue; const on = sm(-0.02, 0.02, z) * sm(1.17, 1.22, y) * (1 - sm(1.36, 1.42, y)) * (1 - sm(0.3, 0.7, arm)), lim = 0.042 + 0.05 * sm(0.17, 0.12, ax / wide); if (z > lim) q[i + 2] = mix(z, lim + (z - lim) * 0.25, on * sm(0.11, 0.135, ax / wide)); M[v] = 0.6 * on * sm(0.105, 0.13, ax); }
  smooth(T, q, M, 10); M.fill(0);
  for (let v = 0; v < T.m; v++) { const i = v * 3, ax = Math.abs(q[i]), y = q[i + 1], z = q[i + 2], arm = armOf(R, v); if (y > 1.44 || y < 1.14 || z < 0 || ax > 0.19 || arm > 0.6) continue;
    const on = sm(0, 0.03, z) * (1 - sm(0.1, 0.55, arm)) * (1 - sm(1.4, 1.44, y)) * sm(1.14, 1.19, y) * (1 - sm(0.12, 0.168, ax / wide)); q[i + 2] = mix(z, wall(ax, y) + form(ax, y), on);
    M[v] = sm(0, 0.03, z) * (1 - sm(0.3, 0.6, arm)) * Math.max(0.1 * on, 0.6 * sm(0.105, 0.135, ax) * sm(1.17, 1.21, y) * (1 - sm(1.38, 1.42, y))); }
  smooth(T, q, M, 10);
  // bigger sizes only: the fold under the chest and the step at the collarbone are filled softly
  const big = Math.min(1, Math.max(0, (build - 1) / 2)); if (big > 0) { M.fill(0); for (let v = 0; v < T.m; v++) { const i = v * 3, ax = Math.abs(q[i]), y = q[i + 1]; if (q[i + 2] < 0 || ax > 0.19 || y < 1.12 || y > 1.5) continue; M[v] = 0.62 * big * sm(0, 0.03, q[i + 2]) * (1 - sm(0.3, 0.6, armOf(R, v))) * (1 - sm(0.15, 0.19, ax)) * Math.min(1, 1.2 * G(y, 1.2, 0.026) + 1.1 * G(y, 1.432, 0.03)); } smooth(T, q, M, 46); } }
// the collarbones: one soft line from the throat to the shoulder with a shallow hollow above it
export function herBones(T, q, k, normals) { const N = normals(T, q); for (let v = 0; v < T.m; v++) { const i = v * 3, ax = Math.abs(q[i]), y = q[i + 1]; if (y < 1.38 || y > 1.51 || ax > 0.19 || q[i + 2] < -0.07) continue; const u = ax / 0.16, line = 1.436 + 0.02 * u - 0.004 * Math.sin(u * 6.283), on = sm(0.004, 0.017, ax) * (1 - sm(0.13, 0.175, ax)) * sm(0.0, 0.35, N[i + 2]);
    const d = k * (on * (0.0058 * G(y, line, 0.0095) - 0.0042 * G(y, line + 0.022, 0.011) * (1 - 0.4 * sm(0.07, 0.12, ax))) - 0.002 * G(ax, 0, 0.011) * G(y, 1.45, 0.012) * sm(0, 0.3, N[i + 2])); for (let c = 0; c < 3; c++) q[i + c] += N[i + c] * d; } }
