// A light copy of a dressed person for when they stand further away: one mesh of about two thousand triangles in place of a dozen
// detailed layers. Up close the same copy only casts the shadow, so the detailed layers need not be drawn twice.
import * as THREE from 'three';

const farMat = new THREE.MeshLambertMaterial({ vertexColors: true }), ghostMat = new THREE.MeshLambertMaterial({ colorWrite: false, depthWrite: false });
const PM = [0, 0.26, 0.34, 0.2, 0.08, 0.07, 0.3, 0.07, 0.08];   // how much of the second colour each printed pattern shows
const TOP = new THREE.Color(0.32, 0.36, 0.42), LOW = new THREE.Color(0.045, 0.05, 0.062);   // where no dress covers a grown woman she wears a tank top and leggings, also far away
// the same cut-outs the cloth shader makes
function clipped(f, x, y, z, dy) {
  if (y < f.lo || y > f.hi) return true; const u = Math.abs(x);
  if (f.clip === 1) { const fr = z > -0.045, d = Math.abs((y - 1.45) - 1.286 * (x - 0.17)) / 1.63; return fr ? (d > 0.1 || y < 0.95) : (x < 0 || x > 0.2 || y < 0.62); }
  if (f.clip === 2) { const fr = z > -0.045; return u > 0.18 || (fr ? (y < 1.18 + 6.4 * u * u || y > 1.35 + 5.6 * u * u) : (u < 0.04 || y < 0.8)); }
  if (f.clip === 3) return z > 0 && (x / 0.064) ** 2 + ((y - dy - 1.642) / 0.086) ** 2 < 1;
  if (f.clip === 4) return z > -0.01 && (x / 0.086) ** 2 + ((y - dy - 1.6) / 0.15) ** 2 < 1;
  return false;
}
export function farPerson(av) {
  const body = av.bodyMesh, cut = body.material.userData.cut ? body.material.userData.cut.value : { x: 0, y: 0 }, cell = new Map(), pos = [], col = [], si = [], sw = [], cnt = [], own = [], tris = [], seen = new Set();
  const key = (x, y, z) => { const s = y > 1.5 ? 0.036 : 0.05; return Math.round(x / s) + '|' + (y > 1.5 ? 'h' : '') + Math.round(y / s) + '|' + Math.round(z / s); };
  const list = [...av.layers.map((m, i) => ({ m, p: 10 + i })), ...av.hairMeshes.map((m) => ({ m: m.userData.far || m, p: 5 })), ...av.hairFx.map((m) => m.userData.far || m).filter((m) => !m.material.transparent).map((m) => ({ m, p: 4 })), { m: body, p: 0 }].sort((a, b) => b.p - a.p);
  const c1 = new THREE.Color(), c2 = new THREE.Color(), c3 = new THREE.Color();
  for (const { m, p } of list) {
    if (!m.isSkinnedMesh || m.userData.small) continue;
    const g = m.geometry, P = g.attributes.position, N = g.attributes.normal, I = g.attributes.skinIndex, W = g.attributes.skinWeight, ix = g.index, f = m.userData.fab, look = m.userData.look || {}, dy = m.userData.shift ? m.userData.shift.value : 0, n = P.count, id = new Int32Array(n).fill(-2);
    const hair = p === 5 || p === 4, brim = av.capped ? av.brim : 9;
    if (p === 0) c1.set(av.skin).multiplyScalar(0.8); else { c1.copy(m.material.color); if (look.pat && look.c2) c1.lerp(c2.set(look.c2), PM[look.pat] || 0); if (f) { c1.multiplyScalar(0.93); c3.set(f.hemC).multiplyScalar(0.93); } }
    // a different skeleton order would need mapping by name; every mesh of a person shares one skeleton
    const at = (i) => {
      if (id[i] !== -2) return id[i]; const x = P.getX(i), y = P.getY(i), z = P.getZ(i); 
      if (f ? clipped(f, x, y, z, dy) : p === 0 ? (y > cut.x && y < cut.y && Math.abs(x) < 0.26) : hair && y > brim) return id[i] = -1;
      const q = key(x, y, z); let o = cell.get(q);
      if (o === undefined && p < 10) { const u = cell.get(key(x + N.getX(i) * 0.032, y + N.getY(i) * 0.032, z + N.getZ(i) * 0.032)); if (u !== undefined && own[u] >= 10) o = u; }
      if (o === undefined && p === 0 && av.grown && y > 1.52) for (const d of [0.007, 0.015, 0.024]) { const u = cell.get(key(x + N.getX(i) * d, y + N.getY(i) * d, z + N.getZ(i) * d)); if (u !== undefined && own[u] === 5) { o = u; break; } }   // a grown woman's hair lies close: the head below it must not come through
      if (o === undefined) { o = cnt.length; cell.set(q, o); own.push(p); cnt.push(0); pos.push(0, 0, 0); const c = f && y < f.hemY ? c3 : p === 0 && av.grown && Math.abs(x) < 0.2 && y > 0.1 && y < 1.4 ? (y > 0.98 ? TOP : LOW) : c1; col.push(c.r, c.g, c.b); for (let j = 0; j < 4; j++) { si.push(I.getComponent(i, j)); sw.push(W.getComponent(i, j)); } }
      if (own[o] === p) { cnt[o]++; pos[o * 3] += x; pos[o * 3 + 1] += y; pos[o * 3 + 2] += z; }
      return id[i] = o; };
    const nt = ix ? ix.count : n; for (let i = 0; i < nt; i += 3) { const a = at(ix ? ix.getX(i) : i), b = at(ix ? ix.getX(i + 1) : i + 1), c = at(ix ? ix.getX(i + 2) : i + 2); if (a < 0 || b < 0 || c < 0 || a === b || b === c || a === c) continue;
      const lo = Math.min(a, b, c), hi = Math.max(a, b, c), k = lo * 4e6 * 4 + (a + b + c - lo - hi) * 4000 + hi; if (seen.has(k)) continue; seen.add(k); tris.push(a, b, c); }
  }
  for (let i = 0; i < cnt.length; i++) for (let c = 0; c < 3; c++) pos[i * 3 + c] /= cnt[i] || 1;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.setIndex(tris); g.computeVertexNormals();
  const m = new THREE.SkinnedMesh(g, farMat); m.bind(body.skeleton, body.bindMatrix); m.frustumCulled = false; m.castShadow = true; m.userData.farMat = farMat; m.userData.ghost = ghostMat; return m;
}

// ---- a whole person sitting still, as one light mesh with the real face: skin, lips, brows and eyes are read from their pictures into the
// corners of the mesh. Used for everybody who sits in a bus, a taxi or on a bike (riders.js), so that nobody has a plain face.
const pix = new Map();
function pixels(t) { let p = pix.get(t); if (p) return p; const n = Math.min(512, t.image.width || 512), c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(t.image, 0, 0, n, n); p = { n, d: x.getImageData(0, 0, n, n).data }; if (t.matrixAutoUpdate) t.updateMatrix(); pix.set(t, p); return p; }
const UV = new THREE.Vector2(); function texel(t, U, i, out) { const p = pixels(t); UV.set(U.getX(i), U.getY(i)).applyMatrix3(t.matrix); const f = (v) => Math.min(p.n - 1, Math.max(0, Math.floor((v - Math.floor(v)) * p.n))), k = (f(UV.y) * p.n + f(UV.x)) * 4; out[0] = p.d[k] / 255; out[1] = p.d[k + 1] / 255; out[2] = p.d[k + 2] / 255; return out; }
export const seatMat = new THREE.MeshLambertMaterial({ vertexColors: true });
// first half: fewer corners, all still in the standing shape. Done a little in each picture: every `yield` is a place to rest
export function* seatShape(av) {
  const body = av.bodyMesh, cut = body.material.userData.cut ? body.material.userData.cut.value : { x: 0, y: 0 }, veil = av.hideHair === 'veil', cell = new Map(), pos = [], col = [], cnt = [], first = [], own = [], tris = [], seen = new Set(), c1 = new THREE.Color(), c2 = new THREE.Color(), c3 = new THREE.Color(), T = [0, 0, 0], brim = av.capped ? av.brim : 9;
  const all = [], over = []; av.host.traverse((m) => { if (!m.isSkinnedMesh || m === av.far || m.userData.small || (m.userData && m.userData.farMat)) return; if (m.material.transparent) { if (m.material.alphaMap) over.push(m); return; } const i = av.layers.indexOf(m); all.push({ m, p: i >= 0 ? 10 + i : m === body ? 0 : m === av.eyeM ? 1 : m === av.browM ? 2 : 3 + av.hairMeshes.indexOf(m) + 1 }); }); all.sort((a, b) => b.p - a.p);
  // brows, beard and hairline lie over the skin with the same corners
  const paint = new Map(); for (const o of over) { const U = o.geometry.attributes.uv, a = o.material.alphaMap; if (!U || o.geometry.attributes.position.count !== body.geometry.attributes.position.count) continue; for (const i of new Set(o.geometry.index.array)) { const k = texel(a, U, i, T)[1] * o.material.opacity * 0.8; if (k > 0.03) { if (!paint.has(i)) paint.set(i, []); paint.get(i).push([o.material.color, k]); } } yield; }
  const size = (p, y, x, z) => p === 1 ? 0.004 : p === 2 ? 0.007 : p >= 10 ? (y > 1.5 && z > -0.02 && Math.abs(x) < 0.11 ? 0.0095 : y > 1.38 ? 0.024 : 0.036) : p === 0 ? (y > 1.52 ? (z > 0.03 && y > 1.56 ? 0.0086 : 0.018) : y > 1.4 ? 0.022 : 0.03) : 0.02;
  const key = (p, x, y, z) => { const s = size(p, y, x, z); return (p >= 10 ? 'c' : p) + '|' + s + '|' + Math.round(x / s) + '|' + Math.round(y / s) + '|' + Math.round(z / s); };
  for (const { m, p } of all) {
    const g = m.geometry, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, map = m.material.map, ix = g.index, f = m.userData.fab, look = m.userData.look || {}, dy = m.userData.shift ? m.userData.shift.value : 0, id = new Int32Array(P.count).fill(-2);
    c1.copy(m.material.color); if (p >= 10) { if (look.pat && look.c2) c1.lerp(c2.set(look.c2), PM[look.pat] || 0); if (f) c3.set(f.hemC); }
    // the cloth shader cuts exactly along a line; here the corners just outside it are pulled onto it, so the edge stays smooth
    const edge = f && new Uint8Array(P.count), at = (i) => { if (id[i] !== -2) return id[i]; let x = P.getX(i), y = P.getY(i), z = P.getZ(i) - (p === 1 ? 0.0016 : 0);
      if (f && clipped(f, x, y, z, dy)) { edge[i] = 1; if (y > f.hi && y < f.hi + 0.03) y = f.hi - 1e-5; else if (y < f.lo && y > f.lo - 0.035) y = f.lo + 1e-5; if (f.clip === 3 || f.clip === 4) { const a = f.clip === 3 ? 0.064 : 0.086, b = f.clip === 3 ? 0.086 : 0.15, h = f.clip === 3 ? 1.642 : 1.6, r = Math.hypot(x / a, (y - dy - h) / b); if (r < 1 && r > 0.5) { x /= r * 0.999; y = h + dy + (y - dy - h) / (r * 0.999); } } }
      if (f ? clipped(f, x, y, z, dy) : p === 0 ? (y > cut.x && y < cut.y && Math.abs(x) < 0.26) || (veil && y > 1.5 && z < 0.0) : p > 2 && p < 10 && y > brim) return id[i] = -1;
      const q = key(p, x, y, z); let o = cell.get(q);
      if (o === undefined && p === 0 && y < 1.36) for (const r of [0.012, 0.03]) { const u = cell.get(key(10, x + N.getX(i) * r, y + N.getY(i) * r, z + N.getZ(i) * r)); if (u !== undefined) { o = u; break; } }
      if (o === undefined) { o = cnt.length; cell.set(q, o); own.push(p); cnt.push(0); pos.push(0, 0, 0); col.push(0, 0, 0); first.push(m, i); }
      if (own[o] === p) { cnt[o]++; pos[o * 3] += x; pos[o * 3 + 1] += y; pos[o * 3 + 2] += z; c2.copy(f && y < f.hemY ? c3 : c1); if (map && map.image && U) { texel(map, U, i, T); c2.r *= T[0] ** 2.2; c2.g *= T[1] ** 2.2; c2.b *= T[2] ** 2.2; } if (p === 0 && paint.has(i)) for (const [c, k] of paint.get(i)) c2.lerp(c, k); col[o * 3] += c2.r; col[o * 3 + 1] += c2.g; col[o * 3 + 2] += c2.b; }
      return id[i] = o; };
    const nt = ix ? ix.count : P.count; for (let i = 0; i < nt; i += 3) { if (i % 3000 === 2997) yield; const a = at(ix ? ix.getX(i) : i), b = at(ix ? ix.getX(i + 1) : i + 1), c = at(ix ? ix.getX(i + 2) : i + 2); if (a < 0 || b < 0 || c < 0 || a === b || b === c || a === c || (p === 0 && own[a] >= 10 && own[b] >= 10 && own[c] >= 10) || (edge && edge[ix ? ix.getX(i) : i] && edge[ix ? ix.getX(i + 1) : i + 1] && edge[ix ? ix.getX(i + 2) : i + 2])) continue;
      const lo = Math.min(a, b, c), hi = Math.max(a, b, c), k = (lo * 65536 + (a + b + c - lo - hi)) * 65536 + hi; if (seen.has(k)) continue; seen.add(k); tris.push(a, b, c); }
  }
  for (let i = 0; i < cnt.length; i++) for (let c = 0; c < 3; c++) { pos[i * 3 + c] /= cnt[i] || 1; col[i * 3 + c] /= cnt[i] || 1; }
  return { pos, col, first, tris };
}
// second half: every corner goes to where the seated bones put it, as seen from the seat
export function seatMesh(shape, seat) {
  const { pos, col, first, tris } = shape, v = new THREE.Vector3(), out = new Float32Array(pos.length), I = new THREE.Matrix4().copy(seat.matrixWorld).invert(), B = new THREE.Vector3(), W = new THREE.Vector4(), S = new THREE.Vector4(), M = new THREE.Matrix4(), sum = new THREE.Vector3();
  for (let i = 0; i < pos.length / 3; i++) { const m = first[i * 2], k = first[i * 2 + 1], sk = m.skeleton; S.fromBufferAttribute(m.geometry.attributes.skinIndex, k); W.fromBufferAttribute(m.geometry.attributes.skinWeight, k); B.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]).applyMatrix4(m.bindMatrix); sum.set(0, 0, 0);
    for (let j = 0; j < 4; j++) { const w = W.getComponent(j); if (!w) continue; const b = S.getComponent(j); M.multiplyMatrices(sk.bones[b].matrixWorld, sk.boneInverses[b]); sum.addScaledVector(v.copy(B).applyMatrix4(M), w); } sum.applyMatrix4(I); out[i * 3] = sum.x; out[i * 3 + 1] = sum.y; out[i * 3 + 2] = sum.z; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(out, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(tris); g.computeVertexNormals(); g.computeBoundingSphere(); return g;
}
