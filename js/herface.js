// The face of a grown woman: a last change of the space round her head, after the face she chose (js/face.js). Skin, eyes, lashes and hair go through the same change.
// Smaller eyes that lie deeper and closer together, slimmer below the cheekbones, a chin that carries, a higher bridge of the nose, a narrower mouth. Girls keep the round face.
const G = (v, m, s) => Math.exp(-(((v - m) / s) ** 2)), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const EYE = { x: 0.0343, y: 1.6562, z: 0.0592, size: 0.9, in: 0.0028 };
// the fit to the reference picture (tools/face/blender) moves each eye in one piece: outwards, up, forwards. The skin round it has the same step in face_g.bin
export const EYE_STEP = [0.001717, 0.0001, 0.001791];
// how much narrower the face is at each height
const SLIM = [[1.5, 0], [1.525, 0.03], [1.55, 0.1], [1.575, 0.098], [1.595, 0.08], [1.615, 0.058], [1.64, 0.042], [1.68, 0.03], [1.73, 0.012], [1.77, 0]];
const slim = (y) => { if (y <= SLIM[0][0]) return 0; for (let i = 1; i < SLIM.length; i++) if (y <= SLIM[i][0]) { const [a, p] = SLIM[i - 1], [b, q] = SLIM[i]; return p + (q - p) * sm(a, b, y); } return 0; };
export function grownFace(p) {
  let [x, y, z] = p; if (y < 1.49 || y > 1.8 || z < -0.09) return p; const X = Math.abs(x), s = x < 0 ? -1 : 1, front = sm(0.015, 0.04, z); let dx = 0, dy = 0, dz = 0;
  { const ax = X - EYE.x, ay = y - EYE.y, k = (1 - sm(0.0185, 0.036, Math.hypot(ax, ay))) * front * sm(0, 0.009, X), c = EYE.size - 1; dx += s * (ax * c - EYE.in) * k; dy += ay * c * k; dz += (z - EYE.z) * c * k; }
  dx -= x * slim(y) * sm(-0.07, 0.0, z);
  { const k = sm(0.02, 0.06, z); dz += 0.0052 * G(y, 1.553, 0.019) * G(X, 0, 0.03) * k; dy -= 0.003 * (1 - sm(1.543, 1.58, y)) * sm(1.5, 1.525, y) * G(X, 0, 0.045) * sm(0.0, 0.05, z); }   // the chin
  dz -= 0.0014 * G(X, 0.044, 0.018) * G(y, 1.597, 0.018) * front; dz += 0.0016 * G(X, 0.05, 0.014) * G(y, 1.632, 0.011) * front; dx += s * 0.0012 * G(X, 0.058, 0.014) * G(y, 1.632, 0.012) * front;   // no baby cheeks: a hollow below the cheekbone
  dz += 0.003 * G(X, 0, 0.0105) * sm(1.624, 1.645, y) * (1 - sm(1.668, 1.692, y)) * sm(0.06, 0.08, z); dy -= 0.0012 * G(X, 0, 0.014) * G(y, 1.618, 0.012) * sm(0.085, 0.1, z);   // the nose
  dx -= x * 0.09 * G(y, 1.585, 0.013) * G(X, 0.015, 0.024) * sm(0.05, 0.07, z);   // the mouth
  dy -= G(y, 1.6865, 0.0125) * front * (0.0034 * G(X, 0.016, 0.017) + 0.0012 * G(X, 0.05, 0.016));   // the brows
  return [X < 0.0015 && y > 1.6 && y < 1.71 && z > 0.05 ? 0 : x + dx, y + dy, z + dz];   // the middle line of the nose is one line
}
// the upper lid of a grown woman lies over the top of the iris. rim: the points round the opening of one eye (js/face.js), one: a list of places [x, y, z] by point
export function restLid(q, m, rim, drop = 0.0014, corner = null) {
  const at = (v) => [q[v * 3], q[v * 3 + 1], q[v * 3 + 2]], up = [rim[rim.length - 1], ...rim.slice(0, 8)].map(at).sort((a, b) => Math.abs(a[0]) - Math.abs(b[0])), x0 = Math.abs(up[0][0]), x1 = Math.abs(up[up.length - 1][0]), s = up[0][0] < 0 ? -1 : 1, cx = (x0 + x1) / 2, cy = EYE.y, cz = EYE.z;
  const line = (X) => { for (let i = 1; i < up.length; i++) if (X <= Math.abs(up[i][0])) { const a = up[i - 1], b = up[i], k = (X - Math.abs(a[0])) / (Math.abs(b[0]) - Math.abs(a[0]) || 1); return a[1] + (b[1] - a[1]) * k; } return up[up.length - 1][1]; };
  for (let v = 0; v < m; v++) { const i = v * 3, X = q[i] * s, y = q[i + 1]; let z = q[i + 2]; if ((!corner && (X <= x0 || X >= x1)) || z < 0.05 || Math.abs(y - cy) > 0.022) continue; const h = y - line(X), inside = X > x0 && X < x1; let k = inside ? sm(-0.0035, -0.0008, h) * (1 - sm(0.0015, 0.0095, h)) * Math.sin(Math.PI * (X - x0) / (x1 - x0)) ** 0.8 : 0;
    if (corner) { const near = (p, w) => Math.exp(-((X - Math.abs(p[0])) ** 2 + ((y - p[1]) * 1.15) ** 2) / (w * w)); k += (corner[0] * near(up[up.length - 1], 0.0082) + corner[1] * near(up[0], 0.0062)) / drop; k -= corner[2] / drop * (inside ? sm(-0.0125, -0.0085, h) * (1 - sm(-0.0065, -0.004, h)) * Math.sin(Math.PI * (X - x0) / (x1 - x0)) : 0); }   // the photo: both corners lower, the lower lid a little higher
    if (corner && corner[3]) { const p = up[up.length - 1], g = Math.exp(-((Math.max(0, Math.abs(p[0]) - 0.0015 - X) / 0.0085) ** 2 + (Math.max(0, X - Math.abs(p[0]) - 0.001) / 0.0105) ** 2 + ((y - p[1]) / 0.0125) ** 2)); z -= corner[3] * g; q[i + 2] = z; }   // from the side: the outer corner lies further back than the middle of the lid
    if (Math.abs(k) < 0.002) continue;
    const d2 = (X - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2, Y = y - drop * k, Z = cz + Math.sqrt(Math.max(1e-6, d2 - (X - cx) ** 2 - (Y - cy) ** 2)); q[i + 1] = Y; q[i + 2] = z + (inside || !corner ? Math.max(0, Z - z) * (1 - sm(0.002, 0.007, h)) * (corner ? sm(0, 0.004, Math.min(X - x0, x1 - X)) : 1) : 0); }   // it slides over the ball of the eye
}
// the side and the back of the neck had a small ridge all round where head and body meet, it showed as a band: the points there move to the middle of their neighbours a few times. Below 1.49 m nothing changes
export const neckWeight = (x, y, z) => sm(1.492, 1.512, y) * (1 - sm(1.562, 1.584, y)) * (1 - sm(0.012, 0.04, z - Math.max(0, 1.545 - y) * 1.2));
export function neckSoft(q, m, idx, id, moved) {
  const near = new Map(), W = new Float32Array(m); for (let v = 0; v < m; v++) { W[v] = Math.abs(q[v * 3]) < 0.09 ? neckWeight(q[v * 3], q[v * 3 + 1], q[v * 3 + 2]) : 0; if (W[v] > 0.01) near.set(v, new Set()); }
  for (let i = 0; i < idx.length; i += 3) for (let k = 0; k < 3; k++) { const a = id[idx[i + k]], b = id[idx[i + (k + 1) % 3]]; near.get(a)?.add(b); near.get(b)?.add(a); }
  for (let k = 0; k < 40; k++) { const to = new Map(); for (const [v, S] of near) { let x = 0, y = 0, z = 0, n = 0; for (const o of S) if (o !== v) { x += q[o * 3]; y += q[o * 3 + 1]; z += q[o * 3 + 2]; n++; } if (n > 2) to.set(v, [x / n, y / n, z / n]); } for (const [v, p] of to) { moved[v] = 1; for (let c = 0; c < 3; c++) q[v * 3 + c] += (p[c] - q[v * 3 + c]) * 0.55 * W[v]; } }
}
// the middle line of the nose holds a few triangles without width, their light came from the side: every point there looks straight ahead like its neighbour
export function noseLine(pos, nor, n) {
  const L = []; for (let i = 0; i < n; i++) if (Math.abs(pos[i * 3]) < 0.0015 && pos[i * 3 + 1] > 1.6 && pos[i * 3 + 1] < 1.71 && pos[i * 3 + 2] > 0.085) L.push(i);
  const good = L.filter((i) => nor[i * 3 + 2] > 0.6).map((i) => [pos[i * 3 + 1], nor[i * 3 + 1], nor[i * 3 + 2]]); if (!good.length) return;
  for (const i of L) { let y = nor[i * 3 + 1], z = nor[i * 3 + 2]; if (Math.abs(nor[i * 3]) > 0.5) { const g = good.reduce((a, b) => Math.abs(b[0] - pos[i * 3 + 1]) < Math.abs(a[0] - pos[i * 3 + 1]) ? b : a); y = g[1]; z = g[2]; } const l = Math.hypot(y, z) || 1; nor[i * 3] = 0; nor[i * 3 + 1] = y / l; nor[i * 3 + 2] = z / l; }
}
// those triangles are pressed flat (some tenths of a millimetre), so nothing stands out along the line. q: places, idx: corners, id: point of each corner
export function noseFlat(q, idx, id, moved) {
  const mid = (v) => Math.abs(q[v * 3]) < 1e-5 && q[v * 3 + 1] > 1.622 && q[v * 3 + 1] < 1.69 && q[v * 3 + 2] > 0.085, T = [];
  for (let i = 0; i < idx.length; i += 3) { const t = [id[idx[i]], id[idx[i + 1]], id[idx[i + 2]]]; if (t.every(mid) && new Set(t).size === 3) T.push(t); }
  for (let k = 0; k < 12; k++) for (const t of T) { const [a, b, c] = t.slice().sort((m, n) => q[m * 3 + 1] - q[n * 3 + 1]), y = (v) => q[v * 3 + 1];
    const one = (m, n) => { for (const j of [1, 2]) q[m * 3 + j] = q[n * 3 + j] = (q[m * 3 + j] + q[n * 3 + j]) / 2; };
    if (y(b) - y(a) < 0.0006) one(a, b); else if (y(c) - y(b) < 0.0006) one(b, c); else q[b * 3 + 2] = q[a * 3 + 2] + (q[c * 3 + 2] - q[a * 3 + 2]) * (y(b) - y(a)) / (y(c) - y(a));
    moved[a] = moved[b] = moved[c] = 1; }
}
