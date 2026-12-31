// Real ears for a grown woman: rim, inner fold, hollow and lobe. Her body has only about a hundred points in each ear, so a fine sheet of its own takes their place.
// It starts exactly on a closed line of edges of her head and hangs on the points of the old ear, so it goes along with every face shape. The old ear stays in the body
// (scarves and helmets are fitted to it, the far-away person uses it); it is only not drawn. Made by tools/face/blender/ear.py.
import * as THREE from 'three';

let EAR = null;
export const loadEars = () => fetch('models/characters/ear_g.bin?v=306').then((r) => { if (!r.ok) throw new Error('ear_g ' + r.status); return r.arrayBuffer(); }).then(readEars).catch(() => {});
export function readEars(buf) { const [m, nu, nr, ni] = new Uint16Array(buf, 0, 4), n = nu * nr + 1, S = []; let o = 8;
  const take = (T, k) => { const a = new T(buf.slice(o, o + k * T.BYTES_PER_ELEMENT)); o += k * T.BYTES_PER_ELEMENT; return a; };
  for (let s = 0; s < 2; s++) S.push({ gone: take(Uint16Array, ni), id: take(Uint16Array, n * 4), off: take(Int16Array, n * 3), uv: take(Uint16Array, n * 2), w: take(Uint8Array, n * 4) }); EAR = { m, nu, nr, n, S }; }

// the triangles of the old ears go to the end of the list and are left out when the body is drawn; t: the points of the body (bodyfit.js)
const orders = new WeakMap(); export function hideOldEars(g, t) {
  if (!EAR || EAR.m !== (t.core || t.m) || !g.index) return; let q = orders.get(g.index);
  if (!q) { const ix = g.index.array, gone = new Uint8Array(t.m), a = [], b = []; for (const s of EAR.S) for (const v of s.gone) gone[v] = 1; for (let i = 0; i < ix.length; i += 3) (gone[t.id[ix[i]]] || gone[t.id[ix[i + 1]]] || gone[t.id[ix[i + 2]]] ? b : a).push(ix[i], ix[i + 1], ix[i + 2]); q = { n: a.length, index: new THREE.BufferAttribute(new ix.constructor([...a, ...b]), 1) }; orders.set(g.index, q); }
  g.setIndex(q.index); g.setDrawRange(0, q.n); g.userData.ears = 1; }

const firsts = new WeakMap(), corner = (t) => { let f = firsts.get(t); if (!f) { f = new Int32Array(t.m).fill(-1); for (let i = 0; i < t.id.length; i++) if (f[t.id[i]] < 0) f[t.id[i]] = i; firsts.set(t, f); } return f; };
export function earShape(g, t) {
  if (!g.userData.ears) return null; const { nu, nr, n, S } = EAR, at = corner(t), P = g.attributes.position, N = g.attributes.normal, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, pos = new Float32Array(n * 6), nor = new Float32Array(n * 6), uv = new Float32Array(n * 4), si = new Uint16Array(n * 8), sw = new Float32Array(n * 8), idx = [];
  S.forEach((s, e) => { const b = e * n; for (let i = 0; i < n; i++) { const q = (b + i) * 3, bones = new Map(); for (let k = 0; k < 4; k++) { const w = s.w[i * 4 + k] / 255; if (!w) continue; const c = at[s.id[i * 4 + k]]; pos[q] += w * P.getX(c); pos[q + 1] += w * P.getY(c); pos[q + 2] += w * P.getZ(c); if (i < nu) { nor[q] += w * N.getX(c); nor[q + 1] += w * N.getY(c); nor[q + 2] += w * N.getZ(c); } for (let j = 0; j < 4; j++) { const v = SW.getComponent(c, j) * w; if (v > 0) { const x = SI.getComponent(c, j); bones.set(x, (bones.get(x) || 0) + v); } } }
      for (let c = 0; c < 3; c++) pos[q + c] += s.off[i * 3 + c] * 2e-6; uv[(b + i) * 2] = s.uv[i * 2] / 160000; uv[(b + i) * 2 + 1] = s.uv[i * 2 + 1] / 160000;
      const top = [...bones].sort((x, y) => y[1] - x[1]).slice(0, 4), sum = top.reduce((x, y) => x + y[1], 0) || 1; top.forEach(([x, v], j) => { si[(b + i) * 4 + j] = x; sw[(b + i) * 4 + j] = v / sum; }); }
    const tri = (x, y, z) => e ? idx.push(b + x, b + y, b + z) : idx.push(b + x, b + z, b + y); for (let r = 0; r < nr - 1; r++) for (let j = 0; j < nu; j++) { const k = (j + 1) % nu, a = r * nu; tri(a + j, a + k, a + nu + j); tri(a + k, a + nu + k, a + nu + j); } for (let j = 0; j < nu; j++) tri((nr - 1) * nu + j, (nr - 1) * nu + (j + 1) % nu, nr * nu); });
  const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.BufferAttribute(pos, 3)); h.setIndex(idx); h.computeVertexNormals(); const M = h.attributes.normal.array;
  // at the seam the light is that of the head
  for (let e = 0; e < 2; e++) for (let r = 0; r < 3; r++) for (let j = 0; j < nu; j++) { const a = (e * n + j) * 3, q = a + r * nu * 3, k = 1 - r / 3; let l = 0; for (let c = 0; c < 3; c++) { M[q + c] = M[q + c] * (1 - k) + nor[a + c] * k; l += M[q + c] ** 2; } l = Math.sqrt(l) || 1; for (let c = 0; c < 3; c++) M[q + c] /= l; }
  // the soft shade that her body carries in its corners: at the seam the same, on the ear itself the picture has its own
  const K = g.attributes.color; if (K) { const c = K.itemSize, col = new Float32Array(n * 2 * c).fill(1), v = (s, i, q) => { let x = 0; for (let k = 0; k < 4; k++) if (s.w[i * 4 + k]) x += s.w[i * 4 + k] / 255 * K.getComponent(at[s.id[i * 4 + k]], q); return x; }; S.forEach((s, e) => { for (let q = 0; q < 3; q++) for (let j = 0, X = Array.from({ length: nu }, (_, j) => v(s, j, q)); j < nu; j++) for (let r = 0; r < 8; r++) { let x = 0; const R = r * 2; for (let d = -R; d <= R; d++) x += X[(j + d + nu) % nu] / (2 * R + 1); col[(e * n + r * nu + j) * c + q] = x + (1 - x) * (r / 8) ** 2; } }); h.setAttribute('color', new THREE.BufferAttribute(col, c)); }
  h.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); h.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); h.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); return h;
}
// the skin round the ear moves a little when the mouth opens
export function earJaw(h, g, t) { const J = g.attributes.aJaw; if (!J || h.attributes.aJaw) return; const { n, S } = EAR, at = corner(t), A = new Float32Array(n * 4); S.forEach((s, e) => { for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const w = s.w[i * 4 + k] / 255, c = at[s.id[i * 4 + k]]; A[(e * n + i) * 2] += w * J.getX(c); A[(e * n + i) * 2 + 1] += w * J.getY(c); } }); h.setAttribute('aJaw', new THREE.BufferAttribute(A, 2)); }
