// The grown woman's body, brought to measured human proportions: a waist and neck that are not too thin, a chest without a shelf,
// a softer curve in the lower back, fuller arms, knees with a kneecap and ankles that carry the weight. Points only move, nothing is added.
const G = (v, m, s) => Math.exp(-(((v - m) / s) ** 2)), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const table = (T) => (x) => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * sm(T[i - 1][0], T[i][0], x); return T[T.length - 1][1]; };
// how much wider at each height (or, for the arm, at each distance from the middle)
const LEG = table([[0.085, 0], [0.13, 0.11], [0.2, 0.075], [0.3, 0.045], [0.4, 0.045], [0.52, 0.055], [0.66, 0.05], [0.8, 0.045], [0.9, 0]]);
const ARM = table([[0.17, 0], [0.24, 0.13], [0.33, 0.13], [0.42, 0.07], [0.5, 0.05], [0.58, 0.07], [0.625, 0]]);
export function herBody(t, q, build, smooth) {
  const R = t.reg, m = t.m, big = Math.max(0, build - 1), slim = Math.min(1, build), M = new Float32Array(m);
  // the middle of each leg at each height
  const D = 0.02, cx = new Float32Array(60), cz = new Float32Array(60), cn = new Float32Array(60); for (let v = 0; v < m; v++) { const i = v * 3, b = Math.floor(q[i + 1] / D); if (b < 0 || b > 49 || R.hand[v] > 0 || R.larm[v] > 0) continue; cx[b] += Math.abs(q[i]); cz[b] += q[i + 2]; cn[b]++; } const mid = (A, y) => { const f = Math.max(0, Math.min(48.9, y / D - 0.5)), b = Math.floor(f), g = (k) => (cn[k] ? A[k] / cn[k] : cn[k + 1] ? A[k + 1] / cn[k + 1] : 0); return g(b) * (1 - (f - b)) + g(b + 1) * (f - b); };
  for (let v = 0; v < m; v++) {
    const i = v * 3, x = q[i], y = q[i + 1], z = q[i + 2], ax = Math.abs(x), s = x < 0 ? -1 : 1, arm = Math.min(1, R.uarm[v] + R.larm[v]), hand = R.hand[v], body = (1 - sm(0.1, 0.5, arm)) * (1 - R.head[v]);
    if (arm > 0.05 && ax > 0.16 && y > 1.2) { const k = ARM(ax) * arm * (1 - hand) * (1 - 0.35 * Math.min(1, big)); q[i + 1] = t.arm.y + (y - t.arm.y) * (1 + k); q[i + 2] = t.arm.z + (z - t.arm.z) * (1 + k); }
    if (y < 0.92 && hand < 0.01 && arm < 0.01) { const k = LEG(y) * (1 - 0.4 * Math.min(1, big)), X = mid(cx, y), Z = mid(cz, y); q[i] = s * Math.max(Math.min(ax, 0.003), X + (ax - X) * (1 + k)); q[i + 2] = Z + (z - Z) * (1 + k);
      const front = sm(0, 0.03, z - Z); q[i + 2] += front * (0.0055 * G(y, 0.522, 0.026) * G(ax, X, 0.026) - 0.002 * G(y, 0.468, 0.02) * G(ax, X, 0.03)); }   // the kneecap
    if (body > 0 && y > 0.8 && y < 1.5) { const front = sm(-0.01, 0.05, z), back = sm(0.0, -0.06, z);
      q[i] += body * x * ((0.115 + 0.022 * big) * G(y, 1.145, y > 1.145 ? 0.085 : 0.052) + 0.02 * G(y, 1.27, 0.05));                      // waist
      let d = front * ((0.006 + 0.006 * big) * G(y, 1.13, 0.06) + (0.004 + 0.009 * big) * G(y, 1.02, 0.07)) * G(ax, 0, 0.13);                       // belly
      d -= back * (0.009 + 0.004 * big) * G(y, 1.13, 0.065) * G(ax, 0, 0.14); d += back * (0.013 + 0.002 * big) * G(y, 0.955, 0.062);                // lower back and seat
      d += back * (0.0045 * G(ax, 0, 0.017) * sm(1.0, 1.08, y) * (1 - sm(1.36, 1.42, y)) - 0.0035 * G(ax, 0.082, 0.032) * G(y, 1.335, 0.05));        // the furrow of the spine, the shoulder blades
      d += front * (1 - R.uarm[v]) * (0.0075 * G(y, 1.247, 0.028) - 0.0035 * G(y, 1.315, 0.035)) * G(ax, 0.086, 0.055); q[i + 2] += d * body;         // under the chest
      M[v] = body * front * G(ax, 0.08, 0.07) * G(y, 1.27, 0.05) * 0.5; }
    if (R.uarm[v] < 0.5 && y > 1.38 && y < 1.6 && ax < 0.2) { const h = 1 - sm(0.15, 0.75, R.head[v]), up = 1 - sm(1.55, 1.6, y), k = 0.1 * h * sm(1.45, 1.51, y) * up, f = sm(-0.03, 0.01, z); q[i] += x * k; q[i + 2] = -0.028 + (q[i + 2] + 0.028) * (1 + k * (1 - 0.6 * f)); q[i + 2] -= 0.007 * h * f * G(y, 1.468, 0.02) * G(ax, 0, 0.045);   // neck
      q[i + 1] += 0.009 * G(ax, 0.078, 0.034) * sm(1.4, 1.44, y) * h * sm(0.03, -0.02, z);                                                          // from the neck to the shoulder in one line
      q[i + 2] += 0.006 * h * G(y, 1.436 - 0.05 * Math.max(0, ax - 0.1), 0.011) * sm(0.02, 0.04, ax) * (1 - sm(0.12, 0.15, ax)) * sm(-0.02, 0.0, z); }   // collarbone
  }
  smooth(t, q, M, 4);
}
