// The grown woman's build: a mature, fit body instead of a youthful one. The last step of the shape, on the straight rest pose (js/herform.js):
// fuller at the top of the thigh and thinner towards the knee, arms that taper, a firm shoulder, wrists and ankles that carry, waist into hip and seat into thigh in one curve.
// Both sides go by the same rule (distance from the middle), so left and right stay alike. Checked with tools/body.
const G = (v, m, s) => Math.exp(-(((v - m) / s) ** 2)), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const table = (T) => (x) => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * sm(T[i - 1][0], T[i][0], x); return T[T.length - 1][1]; };
// how much thicker (+) or thinner (-): the leg by height, the arm by distance from the middle, the trunk by height (to the side)
const LEG = table([[0.075, 0], [0.106, 0.045], [0.2, 0.03], [0.3, 0.06], [0.37, 0.095], [0.46, 0.035], [0.535, 0.055], [0.625, 0.035], [0.74, 0.025], [0.86, 0.075], [0.9, 0.05], [0.95, 0]]);
const ARM = table([[0.15, 0.03], [0.2, 0.085], [0.273, 0.055], [0.349, -0.035], [0.419, 0.015], [0.484, 0.012], [0.58, 0.035], [0.645, 0.115], [0.672, 0.06], [0.7, 0]]);
const SIDE = table([[0.8, 0], [0.86, 0.03], [0.93, 0.045], [0.99, 0.05], [1.04, 0.03], [1.09, 0.008], [1.14, 0.004], [1.2, 0.024], [1.3, 0.03], [1.36, 0.016], [1.4, 0]]);
// the hip line in one round curve from the waist to the top of the thigh
const HIP = table([[0.8, 0], [0.9, 0.014], [0.94, 0.036], [0.98, 0.054], [1.02, 0.054], [1.06, 0.034], [1.1, 0.024], [1.13, 0.01], [1.17, 0]]);
// the seat of a grown woman: two full round forms set into the back of the hips. Works on the finer mesh of herfine.js, as its last step there.
// Every point of the back that lies inside one of the two eggs goes straight out from its middle to its skin: so the round hangs a little over the fold
// where the thigh begins, and the two meet in a thin line. melt: how softly the egg runs into the body, above and outside (soft: the fold fades out to the side), below and inside (firm)
const EGG = { x: 0.08, y: 0.93, z: -0.066, in: 0.082, out: 0.1, up: 0.126, deep: 0.1045, soft: 0.34, firm: 0.05 };
// the height of the fold by distance from the middle: a flat round bow, higher at the middle line, running out upwards at the side
const FOLD = table([[0.008, 0.852], [0.025, 0.8445], [0.05, 0.8385], [0.078, 0.837], [0.105, 0.8395], [0.13, 0.849], [0.15, 0.866], [0.168, 0.891], [0.19, 0.925]]);
export function herSeat(T, q, k, smooth) { const M = new Float32Array(T.m), B = EGG;
  const H = new Float32Array(22).fill(0); for (let v = 0; v < T.m; v++) { const b = Math.round(Math.abs(q[v * 3]) * 100), y = q[v * 3 + 1]; if (b < 22 && y > 0.795 && y < 0.83) H[b] = Math.min(H[b], q[v * 3 + 2]); } for (let r = 0; r < 3; r++) for (let b = 1; b < 21; b++) H[b] = (H[b - 1] + 2 * H[b] + H[b + 1]) / 4;   // how far back the thigh lies under the fold
  const down = (ax, X, e) => { const f = Math.min(20.9, ax * 100), b = Math.floor(f), Z = H[b] * (1 - f + b) + H[b + 1] * (f - b) - 0.004 - B.z; return (B.y - FOLD(ax)) / Math.max(0.3, 1 - Math.abs(X / (X < 0 ? B.in : B.out)) ** e - Math.abs(Z / B.deep) ** e) ** (1 / e); };   // so deep that the round meets the thigh on the line of the fold
  for (let v = 0; v < T.m; v++) { const i = v * 3, ax = Math.abs(q[i]), y = q[i + 1], z = q[i + 2]; if (z > 0 && y > 0.84 && y < 1.06 && ax < 0.2) q[i + 2] += k * sm(0.01, 0.04, z) * (0.0095 * G(y, 0.994, 0.03) * G(ax, 0.07, 0.06) - 0.003 * G(y, 0.942, 0.018) * G(ax, 0.1, 0.045));   // the bend of the hip in front is no notch
    if (y < 0.78 || y > 1.09 || z > -0.03 || ax > 0.2) continue; const back = sm(-0.03, -0.07, z) * k, X = ax - B.x, Y = y - B.y, Z = z - B.z;
    const e0 = 2 + 0.2 * sm(0.03, -0.03, Y) + 0.35 * sm(0, -0.045, X) * (1 - sm(0.0, 0.08, Y)), u = (Math.abs(X / (X < 0 ? B.in : B.out)) ** e0 + Math.abs(Y / (Y > 0 ? B.up : down(ax, X, e0))) ** e0 + Math.abs(Z / B.deep) ** e0) ** (1 / e0) || 1, low = Math.max(sm(0.01, -0.03, Y) * (1 - sm(0.035, 0.085, X)), sm(-0.02, -0.055, X) * (1 - sm(0.05, 0.11, Y))), e = B.soft + (B.firm - B.soft) * low;
    const h = Math.min(1, Math.max(0, 0.5 + (1 - u) / (2 * e))), g = 1 + ((u + (1 - u) * h + e * h * (1 - h) * 0.5) / u - 1) * back * (1 - 0.7 * sm(0.125, 0.175, ax) * sm(0.03, -0.03, Y));
    if (g > 1) { q[i] = Math.sign(q[i] || 1) * Math.max(Math.min(ax, 0.001), B.x + X * g); q[i + 1] = B.y + Y * g; q[i + 2] = B.z + Z * g; } M[v] = (0.35 + 0.3 * sm(0.1, 0.14, ax)) * back * (1 - 0.75 * low) * sm(0.8, 0.83, y) * (1 - sm(1.05, 1.08, y)) * (1 - sm(0.18, 0.2, ax)); }
  smooth(T, q, M, 4); }
// the small forms on the finer mesh: line of the spine, shoulder blades, a soft lower belly, kneecaps
export function herForms(T, q, k) {
  let X = 0, n = 0; for (let v = 0; v < T.m; v++) { const y = q[v * 3 + 1]; if (y > 0.51 && y < 0.56) { X += Math.abs(q[v * 3]); n++; } } X = n ? X / n : 0.11;
  for (let v = 0; v < T.m; v++) { const i = v * 3, ax = Math.abs(q[i]), y = q[i + 1], z = q[i + 2]; let d = 0;
    if (z < -0.03 && y > 1.0 && y < 1.46 && ax < 0.17) { const b = sm(-0.03, -0.06, z); d += b * (0.0052 * G(ax, 0, 0.013) - 0.003 * G(ax, 0.034, 0.017)) * sm(1.0, 1.07, y) * (1 - 0.5 * sm(1.2, 1.28, y)) * (1 - sm(1.38, 1.45, y));
      const edge = 0.062 + 0.1 * Math.max(0, 1.36 - y); d += b * sm(1.24, 1.29, y) * (1 - sm(1.38, 1.43, y)) * (0.0035 * G(ax, edge - 0.016, 0.012) - 0.0045 * G(ax, edge + 0.018, 0.022)); }   // blade: its inner edge stands out, a hollow beside it
    if (z < -0.03 && y > 0.99 && y < 1.12) d += sm(-0.03, -0.06, z) * 0.0026 * G(ax, 0.042, 0.013) * G(y, 1.054, 0.015);   // the two dimples of the lower back
    if (z > 0.02 && y > 0.9 && y < 1.2 && ax < 0.16) { const f = sm(0.02, 0.06, z); d += f * (0.0075 * G(y, 1.035, 0.05) * G(ax, 0, 0.075) - 0.0022 * G(y, 1.1, 0.022) * G(ax, 0, 0.012) - 0.0012 * sm(1.09, 1.13, y) * G(ax, 0, 0.014)); }   // belly, navel, the line above it
    if (y > 0.44 && y < 0.62 && z > -0.045) { const f = sm(-0.045, -0.015, z), x = ax - X; d += f * (0.0042 * G(y, 0.54, 0.022) * G(x, 0, 0.021) - 0.0022 * G(y, 0.54, 0.03) * (G(x, 0.036, 0.011) + G(x, -0.036, 0.011)) - 0.0024 * G(y, 0.505, 0.012) * (G(x, 0.02, 0.012) + G(x, -0.02, 0.012)) + 0.0022 * G(y, 0.482, 0.012) * G(x, 0, 0.013) - 0.0012 * G(y, 0.577, 0.016) * G(x, 0, 0.022)); }   // kneecap, hollows beside and below it
    q[i + 2] += d * k; } }
// the outline of the user's reference picture (tools/body/outline.py compares the two): millimetres outward (+) or inward (-), a row every 3 cm of height,
// by the direction the skin faces: front, front corner, side, back corner, back, and the inside of the leg
const LINE = { from: 0.45, step: 0.03, dir: [0, 55, 90, 125, 180], mm: [
  /*LINE*/
  [0.6, 0.3, -0.1, -0.6, -0.6, 0.0],
  [0.9, 0.5, -0.1, -0.9, -0.8, 0.0],
  [2.8, 2.1, 0.2, -0.9, -0.4, 0.0],
  [2.8, 3.9, 0.5, -0.4, 0.8, 0.2],
  [4.8, 4.3, 0.7, 0.2, 1.9, 0.1],
  [4.6, 4.6, 1.6, 1.3, 2.6, -0.4],
  [3.9, 6.3, 3.7, 3.1, 3.8, -1.4],
  [4.1, 8.0, 5.7, 5.1, 5.4, -2.5],
  [4.3, 8.8, 7.3, 6.8, 7.2, -3.4],
  [4.6, 9.0, 8.3, 8.0, 8.8, -4.0],
  [5.1, 8.8, 9.3, 8.9, 10.4, -3.9],
  [3.9, 7.7, 8.9, 9.4, 10.1, -3.6],
  [-0.2, 5.1, 7.6, 9.9, 8.3, -4.1],
  [-3.2, 3.8, 5.9, 10.1, 6.3, -4.7],
  [-1.0, 3.8, 3.8, 10.0, 4.2, -3.2],
  [1.8, 4.6, 1.8, 8.4, 2.2, -1.4],
  [2.5, 6.2, -0.3, 3.2, 0.4, -0.5],
  [4.9, 6.9, -3.5, -2.7, 0.1, 0.0],
  [9.8, 7.2, -5.3, -6.2, -0.4, 0.0],
  [8.4, 10.2, -2.5, -5.8, -0.7, 0.0],
  [5.7, 15.9, 3.0, -3.8, 0.7, 0.0],
  [3.6, 17.1, 6.3, -4.2, 2.6, 0.0],
  [2.2, 13.3, 5.5, -6.3, 5.1, 0.0],
  [2.6, 9.5, 4.0, -6.6, 6.4, 0.0],
  [1.7, 6.4, 2.7, -4.5, 4.3, 0.0],
  [0.5, 2.0, 0.8, -1.4, 1.3, 0.0],
  /*END*/] };
export function herLine(T, q, k, normals, smooth) { const { from, step, dir, mm } = LINE, n = mm.length; if (!n) return; let N = normals(T, q);
  for (let r = 0; r < 4; r++) { const A = N.slice(); for (let v = 0; v < T.m; v++) { const y = q[v * 3 + 1]; if (y < 0.4 || y > 1.3) continue; for (let j = T.start[v]; j < T.start[v + 1]; j++) for (let c = 0; c < 3; c++) A[v * 3 + c] += N[T.list[j] * 3 + c]; const l = Math.hypot(A[v * 3], A[v * 3 + 1], A[v * 3 + 2]) || 1; for (let c = 0; c < 3; c++) A[v * 3 + c] /= l; } N = A; }   // faces of a small area, not of one point
  const row = (b, c) => (b < 0 || b >= n ? 0 : mm[b][c]), at = (y, c) => { const f = (y - from) / step, b = Math.floor(f), t = f - b, p0 = row(b - 1, c), p1 = row(b, c), p2 = row(b + 1, c), p3 = row(b + 2, c); return p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0))); };
  for (let v = 0; v < T.m; v++) { const i = v * 3, y = q[i + 1]; if (y < from - step || y > from + n * step) continue; const s = q[i] < 0 ? -1 : 1, nx = N[i] * s, nz = N[i + 2], h = Math.hypot(nx, nz); if (h < 0.05) continue; const w = Math.atan2(Math.abs(nx), nz) * 57.2958; let d;
    if (nx >= 0) { let b = 0; while (b < 3 && w > dir[b + 1]) b++; const t = sm(dir[b], dir[b + 1], w); d = at(y, b) * (1 - t) + at(y, b + 1) * t; } else { const t = w < 90 ? sm(0, 90, w) : sm(180, 90, w); d = at(y, w < 90 ? 0 : 4) * (1 - t) + at(y, 5) * t; }
    d *= 0.001 * k; q[i] = s * Math.max(Math.min(Math.abs(q[i]), 0.001), Math.abs(q[i]) + nx * d); q[i + 2] += nz * d; }
  const M = new Float32Array(T.m); for (let v = 0; v < T.m; v++) { const i = v * 3, ax = Math.abs(q[i]), y = q[i + 1]; M[v] = 0.5 * sm(0.11, 0.15, ax) * sm(0.8, 0.85, y) * (1 - sm(1.05, 1.1, y)) * (1 - sm(0.24, 0.26, ax)); if (y > 0.84 && y < 0.9 && ax < 0.008 && q[i + 2] < -0.05) q[i] *= 1 - 0.95 * sm(0.848, 0.856, y) * (1 - sm(0.868, 0.892, y)) * (1 - sm(0.004, 0.008, ax)); }   // the two sides touch, also when the legs move a little
  smooth(T, q, M, 4); }
// the bend of the hip in front: the pull of thigh and pelvis passes over in one soft stretch, so no step shows when she stands
export function herBend(T, q, o) { const SI = o.attributes.skinIndex, SW = o.attributes.skinWeight, on = [], W = new Map(), at = (v) => W.get(v);
  for (let v = 0; v < T.m; v++) { const y = q[v * 3 + 1]; if (y > 0.82 && y < 1.1 && q[v * 3 + 2] > -0.03 && Math.abs(q[v * 3]) < 0.22) { on.push(v); W.set(v, null); } }
  for (let i = 0; i < T.n; i++) { const v = T.id[i]; if (!W.has(v) || W.get(v)) continue; const w = new Map(); for (let c = 0; c < 4; c++) { const a = SW.getComponent(i, c); if (a > 0) w.set(SI.getComponent(i, c), (w.get(SI.getComponent(i, c)) || 0) + a); } W.set(v, w); }
  for (let r = 0; r < 7; r++) { const N = new Map(); for (const v of on) { const y = q[v * 3 + 1], f = 0.6 * sm(0.83, 0.88, y) * (1 - sm(1.04, 1.09, y)) * sm(-0.03, 0.01, q[v * 3 + 2]); if (f <= 0) continue; const s = new Map(); let c = 0; for (let j = T.start[v]; j < T.start[v + 1]; j++) { const u = at(T.list[j]); if (!u || q[T.list[j] * 3] * q[v * 3] < -1e-6) continue; c++; for (const [b, a] of u) s.set(b, (s.get(b) || 0) + a); } if (c < 3) continue; const w = new Map(); for (const [b, a] of at(v)) w.set(b, a * (1 - f)); for (const [b, a] of s) w.set(b, (w.get(b) || 0) + a / c * f); N.set(v, w); } for (const [v, w] of N) W.set(v, w); }
  for (let i = 0; i < T.n; i++) { const w = W.get(T.id[i]); if (!w) continue; const L = [...w].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = L.reduce((a, e) => a + e[1], 0) || 1; for (let c = 0; c < 4; c++) { SI.setComponent(i, c, L[c] ? L[c][0] : 0); SW.setComponent(i, c, L[c] ? L[c][1] / sum : 0); } } }
// her chest: a wall that slopes back to the throat (`line`: the middle of it, height in m and depth in mm) with a round form on each side: soft slope above, full below, a fold under it. The size stays as before.
const LOW = table([[0, 0], [0.03, 0], [0.06, 0.004], [0.09, 0.012], [0.12, 0.034], [0.15, 0.075]]), HIGH = table([[0, 0], [0.03, 0.001], [0.06, 0.001], [0.09, 0.005], [0.12, 0.016], [0.15, 0.033]]);
const BUST = { x: 0.089, y: 1.275, z: 0.055, side: 0.061, in: 0.064, deep: 0.066, up: 0.082, down: 0.058, lean: 0.26 };
export function herChest(t, q, k, smooth) { const R = t.reg, M = new Float32Array(t.m), B = BUST, line = (y) => { const T = [[1.14, 96], [1.18, 93], [1.22, 85], [1.26, 76], [1.3, 66], [1.34, 55], [1.38, 40], [1.42, 20], [1.46, 1]], f = Math.min(7.999, Math.max(0, (y - 1.14) / 0.04)), b = Math.floor(f), u = f - b, g = (i) => T[Math.max(0, Math.min(8, i))][1]; return 0.001 * (g(b) + 0.5 * u * (g(b + 1) - g(b - 1) + u * (2 * g(b - 1) - 5 * g(b) + 4 * g(b + 1) - g(b + 2) + u * (3 * (g(b) - g(b + 1)) + g(b + 2) - g(b - 1))))); };
  const wall = (ax, y) => { const h = sm(1.24, 1.4, y); return line(y) - LOW(ax) * (1 - h) - HIGH(ax) * h; };
  for (let v = 0; v < t.m; v++) { const i = v * 3, ax = Math.abs(q[i]), y = q[i + 1], z = q[i + 2], arm = R.uarm[v] + R.larm[v] + R.hand[v]; if (y > 1.44 || y < 1.14 || z < 0 || ax > 0.19 || arm > 0.6) continue;
    const on = k * sm(0, 0.035, z) * (1 - sm(0.1, 0.6, arm)) * (1 - sm(1.405, 1.44, y)) * sm(1.14, 1.2, y), dx = ax - B.x, dy = y - B.y, dz = z + B.lean * Math.max(0, dy) - B.z, rx = dx > 0 ? B.side : B.in, ry = dy > 0 ? B.up : B.down, p = dy > 0 ? 1.6 : 2.1;
    let nx = ax, ny = y, nz = mix(wall(ax, y), z, sm(0.115, 0.15, ax)), w = 0;
    if (dz > -0.02) { let a = 0, b = 60; for (let r = 0; r < 26; r++) { const c = (a + b) / 2; if ((c * dx / rx) ** 2 + (c * Math.max(0, dz) / B.deep) ** 2 + Math.pow(c * Math.abs(dy) / ry, p) > 1) b = c; else a = c; } const sx = B.x + dx * a, sy = B.y + dy * a, sz = B.z + Math.max(0, dz) * a - B.lean * Math.max(0, dy * a), over = sz - wall(sx, sy); w = sm(-0.004, 0.009, over) * sm(-0.02, 0.0, dz); nx = mix(nx, sx, w); ny = mix(ny, sy, w); nz = mix(nz, sz, w); }
    q[i] = Math.sign(q[i]) * mix(ax, nx, on); q[i + 1] = mix(y, ny, on); q[i + 2] = mix(z, nz, on); M[v] = on * (0.12 + 0.2 * sm(0.03, 0.06, ax)); }
  smooth(t, q, M, 3);
  // the collarbones: one long soft line from the throat to the shoulder, a little higher outside, with a shallow hollow above and no dent below
  for (let v = 0; v < t.m; v++) { const i = v * 3, ax = Math.abs(q[i]), y = q[i + 1], z = q[i + 2]; if (y < 1.38 || y > 1.5 || ax > 0.17 || R.head[v] > 0.3) continue; const l = 1.434 + 0.11 * ax, e = k * sm(-0.03, -0.01, z) * sm(0.01, 0.025, ax) * (1 - sm(0.125, 0.16, ax)); q[i + 2] += e * (0.0028 * G(y, l, 0.0085) - 0.002 * G(y, l + 0.022, 0.011) + 0.0065 * G(y, 1.417, 0.013) * (1 - sm(0.08, 0.12, ax))); } }
export function herFit(t, q, build, smooth, geo, bones) {
  const R = t.reg, m = t.m, k0 = 1 - 0.5 * Math.min(1, Math.max(0, build - 1)), M = new Float32Array(m), armOf = (v) => Math.min(1, R.uarm[v] + R.larm[v] + R.hand[v]);
  // the middle of a leg at each height
  const D = 0.03, cx = new Float32Array(40), cz = new Float32Array(40), lo = new Float32Array(40).fill(9), hi = new Float32Array(40).fill(-9), zl = lo.slice(), zh = hi.slice();
  for (let v = 0; v < m; v++) { const i = v * 3, b = Math.floor(q[i + 1] / D); if (b < 0 || b > 31 || armOf(v) > 0.02) continue; const ax = Math.abs(q[i]); lo[b] = Math.min(lo[b], ax); hi[b] = Math.max(hi[b], ax); zl[b] = Math.min(zl[b], q[i + 2]); zh[b] = Math.max(zh[b], q[i + 2]); }
  for (let b = 0; b < 40; b++) { cx[b] = (lo[b] + hi[b]) / 2; cz[b] = (zl[b] + zh[b]) / 2; } const mid = (A, y) => { const f = Math.max(0, Math.min(29.9, y / D - 0.5)), b = Math.floor(f); return A[b] * (1 - f + b) + A[b + 1] * (f - b); };
  for (let v = 0; v < m; v++) { const i = v * 3, ax = Math.abs(q[i]), s = q[i] < 0 ? -1 : 1, y = q[i + 1], z = q[i + 2], arm = armOf(v), trunk = (1 - sm(0.05, 0.5, arm)) * (1 - R.head[v]) * (1 - R.neck[v]);
    if (y < 0.95 && arm < 0.02) { const k = LEG(y) * k0, X = mid(cx, y), Z = mid(cz, y), out = sm(-0.02, 0.05, ax - X); let nx = X + (ax - X) * (1 + k * (y > 0.7 ? 0.35 + 0.95 * out : 1)), nz = Z + (z - Z) * (1 + k);
      nz += k0 * 0.003 * sm(0.01, 0.045, z - Z) * G(y, 0.72, 0.09) * G(ax, X + 0.008, 0.045);                                   // the front of the thigh
      nx -= k0 * 0.003 * G(y, 0.4, 0.05) * sm(0.03, 0.055, ax - X); nz += k0 * 0.0045 * sm(0.0, -0.035, z - Z) * G(y, 0.53, 0.03) * G(ax, X, 0.028);   // the calf less to the side; the hollow behind the knee
      nz -= k0 * 0.0015 * sm(-0.01, -0.05, z - Z) * G(y, 0.8, 0.035) * sm(0.02, 0.06, ax);                                    // the seat runs out into the thigh
      q[i] = s * Math.max(Math.min(ax, 0.003), nx); q[i + 2] = nz; }
    if (trunk > 0 && y > 0.8 && y < 1.42) { const x = q[i], back = sm(0.0, -0.05, z), front = sm(0.02, 0.06, z); q[i] += trunk * k0 * x * SIDE(y);
      let d = front * (0.0015 * G(y, 1.08, 0.09) + 0.002 * G(y, 0.97, 0.06)) * G(ax, 0, 0.12); d += front * 0.0045 * G(ax, 0.088, 0.05) * G(y, 1.29, 0.05); q[i] += s * trunk * k0 * front * 0.001 * G(ax, 0.1, 0.05) * G(y, 1.29, 0.05);   // waist, chest
      d -= back * (0.001 * G(y, 1.1, 0.08) + 0.008 * G(y, 0.905, 0.045) * G(ax, 0.085, 0.05) + 0.0045 * G(ax, 0.1, 0.035) * G(y, 1.29, 0.07));   // small of the back, seat, the broad muscle of the back
      q[i + 2] += trunk * k0 * d; }
    if (arm > 0.05 && ax > 0.13 && y > 1.2) { const k = ARM(ax) * k0 * sm(0.05, 0.5, arm) * (1 - sm(0.68, 0.7, ax)), Y = t.arm.y, Z = t.arm.z, r = Math.hypot(y - Y, z - Z) || 0.01, up = (y - Y) / r; q[i + 1] = Y + (y - Y) * (1 + k); q[i + 2] = Z + (z - Z) * (1 + k);
      q[i + 1] += k0 * sm(0.1, 0.6, arm) * 0.0055 * G(ax, 0.198, 0.036) * sm(-0.1, 0.8, up); }                                  // the cap of the shoulder
    M[v] = arm < 0.1 ? Math.max(0.5 * G(y, 0.535, 0.055), 0.3 * G(y, 0.82, 0.03) * sm(-0.03, -0.08, q[i + 2]), 0.45 * G(y, 0.36, 0.06), 0.6 * G(y, 0.94, 0.05) * sm(0.0, 0.03, q[i + 2]), 0.5 * sm(0.09, 0.13, ax) * sm(0.9, 0.96, y) * (1 - sm(1.1, 1.16, y))) : 0; }
  smooth(t, q, M, 4);
  // after the smoothing: the hip line
  for (let v = 0; v < m; v++) { const i = v * 3, ax = Math.abs(q[i]), y = q[i + 1]; if (y < 0.76 || y > 1.17 || armOf(v) > 0.1) continue; q[i] *= 1 + k0 * HIP(y);
  }
  // the inner line of the legs, cut from the mesh at each centimetre: at the top the thighs come close to each other
  const H = 0.01, E = new Float32Array(20).fill(9); for (let v = 0; v < m; v++) { const y = q[v * 3 + 1]; if (y < 0.64 || y > 0.9 || armOf(v) > 0.1) continue; for (let j = t.start[v]; j < t.start[v + 1]; j++) { const u = t.list[j], w = q[u * 3 + 1]; if (w <= y || q[u * 3] * q[v * 3] < 0) continue; for (let b = Math.max(0, Math.ceil((y - 0.69) / H)); b < 20 && 0.69 + b * H <= w; b++) { const k = (0.69 + b * H - y) / (w - y); E[b] = Math.min(E[b], Math.abs(q[v * 3] + (q[u * 3] - q[v * 3]) * k)); } } }
  for (let v = 0; v < m; v++) { const i = v * 3, ax = Math.abs(q[i]), y = q[i + 1]; if (y < 0.7 || y > 0.882 || armOf(v) > 0.1 || ax < 0.004) continue; const f = Math.min(18.99, (y - 0.69) / H), b = Math.floor(f), e = E[b] * (1 - f + b) + E[b + 1] * (f - b); if (e > 1) continue; q[i] -= Math.sign(q[i]) * Math.max(0, e - 0.0235) * sm(0.7, 0.75, y) * (1 - sm(e + 0.015, e + 0.1, ax)); }
  herChest(t, q, 1, smooth);
  thumbs(t, q, geo, bones);
}
// the thumb is as thick as a thumb: wider round its own line
function thumbs(t, q, geo, bones) {
  const SI = geo.attributes.skinIndex, SW = geo.attributes.skinWeight, w = new Float32Array(t.m), ok = bones.map((b) => (/thumb_0[34]|thumb_leaf/.test(b.name) ? 1 : /thumb_02/.test(b.name) ? 0.75 : 0)); for (let i = 0; i < t.n; i++) { let a = 0; for (let k = 0; k < 4; k++) a += SW.getComponent(i, k) * ok[SI.getComponent(i, k)]; w[t.id[i]] = Math.max(w[t.id[i]], a); }
  for (const s of [1, -1]) { const L = []; for (let v = 0; v < t.m; v++) if (w[v] > 0.4 && q[v * 3] * s > 0) L.push(v); if (L.length < 20) continue; const c = [0, 0, 0]; for (const v of L) for (let a = 0; a < 3; a++) c[a] += q[v * 3 + a] / L.length;
    let d = [s * 0.7, 0, 0.7]; for (let n = 0; n < 12; n++) { const e = [0, 0, 0]; for (const v of L) { const p = [0, 1, 2].map((a) => q[v * 3 + a] - c[a]), o = p[0] * d[0] + p[1] * d[1] + p[2] * d[2]; for (let a = 0; a < 3; a++) e[a] += p[a] * o; } const l = Math.hypot(...e); d = e.map((x) => x / l); }
    for (const v of L) { const p = [0, 1, 2].map((a) => q[v * 3 + a] - c[a]), o = p[0] * d[0] + p[1] * d[1] + p[2] * d[2], k = 0.2 * sm(0.4, 0.75, w[v]); for (let a = 0; a < 3; a++) q[v * 3 + a] += (p[a] - d[a] * o) * k; } }
}
