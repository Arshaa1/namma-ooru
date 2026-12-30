// The grown woman's hands and feet, brought to human proportions: slimmer fingers that narrow to a round tip, knuckles and hollows between
// them; a narrower foot with a round heel, an arch, ankle bones and a level sole. Points only move, nothing is added.
const G = (v, m, s) => Math.exp(-(((v - m) / s) ** 2)), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const table = (T) => (x) => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * sm(T[i - 1][0], T[i][0], x); return T[T.length - 1][1]; };
// each finger: knuckle, tip bone and height of the skeleton (x, z, y), and where the two joints are along it
const FIN = [['i', 0.7299, -0.0168, 0.8122, -0.0191, 1.4139], ['m', 0.7276, -0.0423, 0.8229, -0.0457, 1.4162], ['r', 0.7213, -0.0667, 0.8122, -0.0674, 1.4159], ['p', 0.7105, -0.0867, 0.7888, -0.0903, 1.4143]];
const WIDE = table([[0, 1], [0.18, 0.93], [0.38, 0.93], [0.6, 0.88], [0.74, 0.88], [0.95, 0.82], [1.1, 0.72]]), DEEP = table([[0, 1], [0.2, 0.96], [0.38, 0.97], [0.55, 0.91], [0.74, 0.92], [0.92, 0.9], [1.1, 0.74]]);
export function herHands(t, q) {
  const H = t.reg.hand, m = t.m, own = new Int8Array(m).fill(-1);
  // which finger a point belongs to, and the true middle of that finger near its root and near its tip
  const C = FIN.map(() => [[0, 0, 0], [0, 0, 0]].concat([[0, 0, 0], [0, 0, 0]]));
  for (let v = 0; v < m; v++) { if (H[v] < 0.3) continue; const i = v * 3, x = Math.abs(q[i]), y = q[i + 1], z = q[i + 2]; if (x < 0.7 || y < 1.385) continue; let b = -1, d = 9; FIN.forEach((f, k) => { const u = (x - f[1]) / (f[3] - f[1]), e = Math.abs(z - f[2] - (f[4] - f[2]) * u); if (e < d) { d = e; b = k; } }); if (d > 0.017) continue; own[v] = b; const f = FIN[b], u = (x - f[1]) / (f[3] - f[1]), o = (q[i] > 0 ? 0 : 2) + (u > 0.6 ? 1 : 0); if (u > 0.22) { const c = C[b][o]; c[0] += y; c[1] += z; c[2]++; } }
  C.forEach((c) => c.forEach((e) => { if (e[2]) { e[0] /= e[2]; e[1] /= e[2]; } }));
  for (let v = 0; v < m; v++) {
    if (H[v] < 0.3) continue; const i = v * 3, s = q[i] < 0 ? -1 : 1, x = Math.abs(q[i]), y = q[i + 1], z = q[i + 2], k = own[v];
    if (k >= 0) { const f = FIN[k], L = f[3] - f[1], u = (x - f[1]) / L, o = s > 0 ? 0 : 2, a = C[k][o], b = C[k][o + 1]; if (!a[2] || !b[2]) continue; const w = Math.min(1.2, Math.max(0, (u - 0.41) / 0.38)), cy = a[0] + (b[0] - a[0]) * w, cz = a[1] + (b[1] - a[1]) * w, up = y > cy ? 1 : 0;
      if (u > 0) { q[i + 2] = cz + (z - cz) * WIDE(u); q[i + 1] = cy + (y - cy) * DEEP(u) + up * (0.0007 * G(u, k === 3 ? 0.4 : 0.39, 0.05) + 0.0004 * G(u, 0.7, 0.04)); q[i] = s * (x - 0.036 * L * sm(0.05, 1.1, u) * u); } }
    if (y > 1.405 && x > 0.68 && x < 0.76) { let d = 0; FIN.forEach((f) => { d += 0.0022 * G(x, f[1] + 0.002, 0.008) * G(z, f[2], 0.0065); }); FIN.forEach((f, j) => { if (j) d -= 0.0016 * G(x, f[1] - 0.006, 0.013) * G(z, (f[2] + FIN[j - 1][2]) / 2, 0.005); }); q[i + 1] += d; }                                              // knuckles
  }
}
// one point of the left foot [x, y, z], as it should be
export function herFoot(p) {
  let [x, y, z] = p; const low = 1 - sm(0.05, 0.1, y), mx = 0.124, heel = 1 - sm(-0.06, 0.02, z);
  x = mx + (x - mx) * (1 - low * (0.11 + 0.09 * heel));                                                                                                                       // narrower, most of all at the heel
  const back = sm(-0.075, -0.1, z); z += back * (0.007 * G(y, 0.098, 0.03) - 0.003 * G(y, 0.034, 0.02)); if (y < 0.03) z += back * 0.005 * sm(0.022, 0, y);                      // the heel is round, with the tendon above it
  if (x > mx) x -= 0.0032 * low * sm(0.02, 0.028, x - mx) * G(z, -0.074, 0.02);
  const inner = x < mx, by = inner ? 0.083 : 0.071, bz = inner ? -0.056 : -0.068; x += (inner ? -1 : 1) * 0.0055 * G(y, by, 0.015) * G(z, bz, 0.017) * sm(0.012, 0.025, Math.abs(x - mx));   // the ankle bones
  y += 0.003 * G(x, 0.112, 0.014) * G(z, -0.005, 0.03) * sm(0.03, 0.045, y);                                                                                               // the ridge of the instep
  if (y < 0.012) { const g = -0.003, k = 1 - sm(0.004, 0.012, y); y = y < g ? g + (y - g) * 0.15 : y - (y - g) * k * 0.6; }                                              // the sole is level
  if (y < 0.03) y += 0.011 * sm(0.125, 0.092, x) * G(z, -0.018, 0.032) * (1 - sm(0.012, 0.03, y));                                                                          // the arch
  return [x, y, z];
}
export function herFeet(t, q, smooth) { const R = t.reg, M = new Float32Array(t.m); for (let v = 0; v < t.m; v++) { const i = v * 3; if (q[i + 1] > 0.135 || R.hand[v] > 0) continue; const s = q[i] < 0 ? -1 : 1, r = herFoot([Math.abs(q[i]), q[i + 1], q[i + 2]]); q[i] = s * r[0]; q[i + 1] = r[1]; q[i + 2] = r[2]; }
  for (let v = 0; v < t.m; v++) { const i = v * 3, y = q[i + 1], z = q[i + 2]; if (y < 0.2 && !(R.hand[v] > 0)) M[v] = 0.55 * G(y, 0.105, 0.026) * sm(-0.065, -0.035, z); } smooth(t, q, M, 4);   // the foot runs softly into the shin
}
// where the toenails lie (left foot): middle of the nail, half width, half length
export const TOES = [[0.0845, 0.113, 0.0068, 0.0066], [0.1155, 0.106, 0.0042, 0.0042], [0.1385, 0.0945, 0.0038, 0.0038], [0.1605, 0.0755, 0.0033, 0.0032], [0.173, 0.0535, 0.0028, 0.0027]].map(([x, z, w, l]) => { const p = herFoot([x, 0.02, z]); return [p[0], p[2], w, l]; });
