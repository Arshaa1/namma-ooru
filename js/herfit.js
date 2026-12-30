// The grown woman's build: a mature, fit body instead of a youthful one. The last step of the shape, on the straight rest pose (js/herform.js):
// fuller at the top of the thigh and thinner towards the knee, arms that taper, a firm shoulder, wrists and ankles that carry, waist into hip and seat into thigh in one curve.
// Both sides go by the same rule (distance from the middle), so left and right stay alike. Checked with tools/body.
const G = (v, m, s) => Math.exp(-(((v - m) / s) ** 2)), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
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
const EGG = { x: 0.08, y: 0.914, z: -0.066, in: 0.0785, out: 0.104, up: 0.14, down: 0.077, deep: 0.112, soft: 0.34, firm: 0.1 };
export function herSeat(T, q, k, smooth) { const M = new Float32Array(T.m), B = EGG;
  for (let v = 0; v < T.m; v++) { const i = v * 3, ax = Math.abs(q[i]), y = q[i + 1], z = q[i + 2]; if (z > 0 && y > 0.84 && y < 1.06 && ax < 0.2) q[i + 2] += k * sm(0.01, 0.04, z) * (0.0095 * G(y, 0.994, 0.03) * G(ax, 0.07, 0.06) - 0.003 * G(y, 0.942, 0.018) * G(ax, 0.1, 0.045));   // the bend of the hip in front is no notch
    if (y < 0.78 || y > 1.09 || z > -0.03 || ax > 0.2) continue; const back = sm(-0.03, -0.07, z) * k, X = ax - B.x, Y = y - B.y, Z = z - B.z;
    const u = Math.hypot(X / (X < 0 ? B.in : B.out), Y / (Y > 0 ? B.up : B.down), Z / B.deep) || 1, low = Math.max(sm(0.01, -0.03, Y) * (1 - sm(0.0, 0.065, X)), sm(-0.02, -0.055, X) * (1 - sm(0.05, 0.11, Y))), e = B.soft + (B.firm - B.soft) * low;
    const h = Math.min(1, Math.max(0, 0.5 + (1 - u) / (2 * e))), g = 1 + ((u + (1 - u) * h + e * h * (1 - h) * 0.5) / u - 1) * back;
    if (g > 1) { q[i] = Math.sign(q[i] || 1) * Math.max(Math.min(ax, 0.001), B.x + X * g); q[i + 1] = B.y + Y * g; q[i + 2] = B.z + Z * g; } M[v] = 0.35 * back * (1 - 0.6 * low) * sm(0.8, 0.83, y) * (1 - sm(1.05, 1.08, y)) * (1 - sm(0.16, 0.19, ax)); }
  smooth(T, q, M, 2); }
// the small forms on the finer mesh: line of the spine, shoulder blades, a soft lower belly, kneecaps
export function herForms(T, q, k) {
  let X = 0, n = 0; for (let v = 0; v < T.m; v++) { const y = q[v * 3 + 1]; if (y > 0.51 && y < 0.56) { X += Math.abs(q[v * 3]); n++; } } X = n ? X / n : 0.11;
  for (let v = 0; v < T.m; v++) { const i = v * 3, ax = Math.abs(q[i]), y = q[i + 1], z = q[i + 2]; let d = 0;
    if (z < -0.03 && y > 1.0 && y < 1.46 && ax < 0.17) { const b = sm(-0.03, -0.06, z); d += b * (0.0052 * G(ax, 0, 0.013) - 0.003 * G(ax, 0.034, 0.017)) * sm(1.0, 1.07, y) * (1 - 0.5 * sm(1.2, 1.28, y)) * (1 - sm(1.38, 1.45, y));
      const edge = 0.062 + 0.1 * Math.max(0, 1.36 - y); d += b * sm(1.24, 1.29, y) * (1 - sm(1.38, 1.43, y)) * (0.0035 * G(ax, edge - 0.016, 0.012) - 0.0045 * G(ax, edge + 0.018, 0.022)); }   // blade: its inner edge stands out, a hollow beside it
    if (z > 0.02 && y > 0.9 && y < 1.2 && ax < 0.16) { const f = sm(0.02, 0.06, z); d += f * (0.0075 * G(y, 1.035, 0.05) * G(ax, 0, 0.075) - 0.0022 * G(y, 1.1, 0.022) * G(ax, 0, 0.012) - 0.0012 * sm(1.09, 1.13, y) * G(ax, 0, 0.014)); }   // belly, navel, the line above it
    if (y > 0.44 && y < 0.62 && z > -0.045) { const f = sm(-0.045, -0.015, z), x = ax - X; d += f * (0.0042 * G(y, 0.54, 0.022) * G(x, 0, 0.021) - 0.0022 * G(y, 0.54, 0.03) * (G(x, 0.036, 0.011) + G(x, -0.036, 0.011)) - 0.0024 * G(y, 0.505, 0.012) * (G(x, 0.02, 0.012) + G(x, -0.02, 0.012)) + 0.0022 * G(y, 0.482, 0.012) * G(x, 0, 0.013) - 0.0012 * G(y, 0.577, 0.016) * G(x, 0, 0.022)); }   // kneecap, hollows beside and below it
    q[i + 2] += d * k; } }
// the bend of the hip in front: the pull of thigh and pelvis passes over in one soft stretch, so no step shows when she stands
export function herBend(T, q, o) { const SI = o.attributes.skinIndex, SW = o.attributes.skinWeight, on = [], W = new Map(), at = (v) => W.get(v);
  for (let v = 0; v < T.m; v++) { const y = q[v * 3 + 1]; if (y > 0.82 && y < 1.1 && q[v * 3 + 2] > -0.03 && Math.abs(q[v * 3]) < 0.22) { on.push(v); W.set(v, null); } }
  for (let i = 0; i < T.n; i++) { const v = T.id[i]; if (!W.has(v) || W.get(v)) continue; const w = new Map(); for (let c = 0; c < 4; c++) { const a = SW.getComponent(i, c); if (a > 0) w.set(SI.getComponent(i, c), (w.get(SI.getComponent(i, c)) || 0) + a); } W.set(v, w); }
  for (let r = 0; r < 7; r++) { const N = new Map(); for (const v of on) { const y = q[v * 3 + 1], f = 0.6 * sm(0.83, 0.88, y) * (1 - sm(1.04, 1.09, y)) * sm(-0.03, 0.01, q[v * 3 + 2]); if (f <= 0) continue; const s = new Map(); let c = 0; for (let j = T.start[v]; j < T.start[v + 1]; j++) { const u = at(T.list[j]); if (!u || q[T.list[j] * 3] * q[v * 3] < -1e-6) continue; c++; for (const [b, a] of u) s.set(b, (s.get(b) || 0) + a); } if (c < 3) continue; const w = new Map(); for (const [b, a] of at(v)) w.set(b, a * (1 - f)); for (const [b, a] of s) w.set(b, (w.get(b) || 0) + a / c * f); N.set(v, w); } for (const [v, w] of N) W.set(v, w); }
  for (let i = 0; i < T.n; i++) { const w = W.get(T.id[i]); if (!w) continue; const L = [...w].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = L.reduce((a, e) => a + e[1], 0) || 1; for (let c = 0; c < 4; c++) { SI.setComponent(i, c, L[c] ? L[c][0] : 0); SW.setComponent(i, c, L[c] ? L[c][1] / sum : 0); } } }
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
  thumbs(t, q, geo, bones);
}
// the thumb is as thick as a thumb: wider round its own line
function thumbs(t, q, geo, bones) {
  const SI = geo.attributes.skinIndex, SW = geo.attributes.skinWeight, w = new Float32Array(t.m), ok = bones.map((b) => (/thumb_0[34]|thumb_leaf/.test(b.name) ? 1 : /thumb_02/.test(b.name) ? 0.75 : 0)); for (let i = 0; i < t.n; i++) { let a = 0; for (let k = 0; k < 4; k++) a += SW.getComponent(i, k) * ok[SI.getComponent(i, k)]; w[t.id[i]] = Math.max(w[t.id[i]], a); }
  for (const s of [1, -1]) { const L = []; for (let v = 0; v < t.m; v++) if (w[v] > 0.4 && q[v * 3] * s > 0) L.push(v); if (L.length < 20) continue; const c = [0, 0, 0]; for (const v of L) for (let a = 0; a < 3; a++) c[a] += q[v * 3 + a] / L.length;
    let d = [s * 0.7, 0, 0.7]; for (let n = 0; n < 12; n++) { const e = [0, 0, 0]; for (const v of L) { const p = [0, 1, 2].map((a) => q[v * 3 + a] - c[a]), o = p[0] * d[0] + p[1] * d[1] + p[2] * d[2]; for (let a = 0; a < 3; a++) e[a] += p[a] * o; } const l = Math.hypot(...e); d = e.map((x) => x / l); }
    for (const v of L) { const p = [0, 1, 2].map((a) => q[v * 3 + a] - c[a]), o = p[0] * d[0] + p[1] * d[1] + p[2] * d[2], k = 0.2 * sm(0.4, 0.75, w[v]); for (let a = 0; a < 3; a++) q[v * 3 + a] += (p[a] - d[a] * o) * k; } }
}
