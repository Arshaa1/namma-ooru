// A light copy of a dressed person for when they stand further away: one mesh of about two thousand triangles in place of a dozen
// detailed layers. Up close the same copy only casts the shadow, so the detailed layers need not be drawn twice.
import * as THREE from 'three';

const farMat = new THREE.MeshLambertMaterial({ vertexColors: true }), ghostMat = new THREE.MeshLambertMaterial({ colorWrite: false, depthWrite: false });
const PM = [0, 0.26, 0.34, 0.2, 0.08, 0.07, 0.3, 0.07, 0.08];   // how much of the second colour each printed pattern shows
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
  const list = [...av.layers.map((m, i) => ({ m, p: 10 + i })), ...av.hairMeshes.map((m) => ({ m, p: 5 })), ...av.hairFx.map((m) => m.userData.far || m).filter((m) => !m.material.transparent).map((m) => ({ m, p: 4 })), { m: body, p: 0 }].sort((a, b) => b.p - a.p);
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
      if (o === undefined) { o = cnt.length; cell.set(q, o); own.push(p); cnt.push(0); pos.push(0, 0, 0); const c = f && y < f.hemY ? c3 : c1; col.push(c.r, c.g, c.b); for (let j = 0; j < 4; j++) { si.push(I.getComponent(i, j)); sw.push(W.getComponent(i, j)); } }
      if (own[o] === p) { cnt[o]++; pos[o * 3] += x; pos[o * 3 + 1] += y; pos[o * 3 + 2] += z; }
      return id[i] = o; };
    const nt = ix ? ix.count : n; for (let i = 0; i < nt; i += 3) { const a = at(ix ? ix.getX(i) : i), b = at(ix ? ix.getX(i + 1) : i + 1), c = at(ix ? ix.getX(i + 2) : i + 2); if (a < 0 || b < 0 || c < 0 || a === b || b === c || a === c) continue;
      const lo = Math.min(a, b, c), hi = Math.max(a, b, c), k = lo * 4e6 * 4 + (a + b + c - lo - hi) * 4000 + hi; if (seen.has(k)) continue; seen.add(k); tris.push(a, b, c); }
  }
  for (let i = 0; i < cnt.length; i++) for (let c = 0; c < 3; c++) pos[i * 3 + c] /= cnt[i] || 1;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.setIndex(tris); g.computeVertexNormals();
  const m = new THREE.SkinnedMesh(g, farMat); m.bind(body.skeleton, body.bindMatrix); m.frustumCulled = false; m.castShadow = true; m.userData.farMat = farMat; m.userData.ghost = ghostMat; return m;
}
