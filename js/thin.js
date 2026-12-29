// Trees, posts, fences and flowers stand in big groups, one group for the whole village. Only the ones we can see are sent to the
// screen: not those behind us, not those lost in the haze, not specks smaller than a dot. Nothing is removed: the full groups stay
// untouched for every other part of the game, the short lists are put in only while the picture is drawn.
import * as THREE from 'three';
import { still } from './fastmatrix.js?v=295';
const CELL = 16, SHADE = 46;
export function createThin(scene, camera) {
  const cells = new Map(), all = new Map(), M = new THREE.Matrix4(), S = new THREE.Sphere(), F = new THREE.Frustum(), PM = new THREE.Matrix4(), dir = new THREE.Vector3(), oldD = new THREE.Vector3(9, 0, 0), oldP = new THREE.Vector3(1e9, 0, 0); let age = 1e9, list = [], fogWas = 0, beings = [], lodT = 0, kept = 0, total = 0;
  const cellAt = (x, z) => { const i = Math.floor(x / CELL), j = Math.floor(z / CELL), k = i * 10007 + j; let c = cells.get(k); if (!c) cells.set(k, c = { x: (i + 0.5) * CELL, z: (j + 0.5) * CELL, id: cells.size + 1, low: false, tall: false, d: 0 }); return c; };
  function prep(o, r) {
    const n = o.count, src = o.instanceMatrix.array, W = o.matrixWorld, g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
    const at = new Array(n), key = new Map(); let big = 0, top = 0;
    for (let i = 0; i < n; i++) { M.fromArray(src, i * 16).premultiply(W); S.copy(g.boundingSphere).applyMatrix4(M); const c = cellAt(S.center.x, S.center.z); at[i] = c; let q = key.get(c); if (!q) key.set(c, q = []); q.push(i); if (S.radius > big) big = S.radius; top = Math.max(top, S.center.y + S.radius); }
    r.o = o; r.v = o.instanceMatrix.version; r.cv = o.instanceColor ? o.instanceColor.version : -1; r.n = n; r.src = src; r.w = W.elements.slice(); r.big = big; r.tall = top > 11; r.max = Math.max(45, big * 650); r.hash = -1; r.k = 0;
    r.m = new Float32Array(n * 16); r.c = o.instanceColor ? new Float32Array(n * 3) : null; r.runs = []; let k = 0;
    for (const [c, q] of key) { r.runs.push([c, k, q.length]); for (const i of q) { r.m.set(src.subarray(i * 16, i * 16 + 16), k * 16); if (r.c) r.c.set(o.instanceColor.array.subarray(i * 3, i * 3 + 3), k * 3); k++; } }
    if (r.im && r.im.array.length === n * 16 && !!r.ic === !!r.c) return r;
    r.im = new THREE.InstancedBufferAttribute(new Float32Array(n * 16), 16); r.im.setUsage(THREE.DynamicDrawUsage); r.ic = r.c ? new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3) : null; if (r.ic) r.ic.setUsage(THREE.DynamicDrawUsage); return r;
  }
  // house blocks: the smallest parts (bars, handles, pot rims) are put at the end of the list, and left out where they are smaller than a dot or two
  const SIZE = [0.12, 0.2, 0.3, 0.45, 0.65], fine = new Map(), todo = [];
  function sortParts(o) {
    const g = o.geometry, ix = g.index, X = g.attributes.position.array, I = ix.array, n = ix.count / 3, V = X.length / 3, up = new Int32Array(V), A = new Float32Array(V); for (let i = 0; i < V; i++) up[i] = i;
    const f = (x) => { while (up[x] !== x) { up[x] = up[up[x]]; x = up[x]; } return x; };
    for (let k = 0; k < n * 3; k += 3) { const a = f(I[k]); up[f(I[k + 1])] = a; up[f(I[k + 2])] = a; }
    for (let k = 0; k < n * 3; k += 3) { const a = I[k] * 3, b = I[k + 1] * 3, c = I[k + 2] * 3, ux = X[b] - X[a], uy = X[b + 1] - X[a + 1], uz = X[b + 2] - X[a + 2], vx = X[c] - X[a], vy = X[c + 1] - X[a + 1], vz = X[c + 2] - X[a + 2]; A[f(I[k])] += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2; }
    const B = SIZE.map(() => []), out = new I.constructor(I.length); let w = 0;
    for (let k = 0; k < n * 3; k += 3) { const s = Math.sqrt(A[f(I[k])]), j = s < 0.12 ? 0 : s < 0.2 ? 1 : s < 0.3 ? 2 : s < 0.45 ? 3 : s < 0.65 ? 4 : 5; if (j < 5) B[j].push(k); else { out[w++] = I[k]; out[w++] = I[k + 1]; out[w++] = I[k + 2]; } }
    const cut = [0, 0, 0, 0, 0]; for (let j = 4; j >= 0; j--) { cut[j] = w; for (const k of B[j]) { out[w++] = I[k]; out[w++] = I[k + 1]; out[w++] = I[k + 2]; } }   // cut[j]: how many remain when size j and smaller are left out
    I.set(out); ix.needsUpdate = true; fine.set(o, { cut, all: w, at: -2 });
  }
  const parts = (o) => o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !Array.isArray(o.material) && o.geometry.index && o.geometry.attributes.info && !o.geometry.groups.length && o.geometry.drawRange.count === Infinity && o.geometry.index.count > 6000;
  function lookParts() { for (const [o, r] of fine) { const s = S.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld), d = s.center.distanceTo(camera.position) - s.radius; let j = -1; if (!window.__nofine) for (let i = 0; i < 5; i++) if (SIZE[i] * 330 < d + 8) j = i; if (j !== r.at) { r.at = j; o.geometry.setDrawRange(0, j < 0 ? Infinity : r.cut[j]); } } }
  const fits = (o) => o.isInstancedMesh && o.count > 1 && !o.morphTexture && o.instanceMatrix.usage === THREE.StaticDrawUsage && !Object.values(o.geometry.attributes).some((a) => a.isInstancedBufferAttribute);
  const moved = (r) => { const a = r.w, b = r.o.matrixWorld.elements; for (let i = 0; i < 16; i++) if (a[i] !== b[i]) return true; return false; };
  // people and animals: `skin` meshes are never left out by the engine itself, so whole persons are left out here
  // one person or one animal, never the room or the crowd they are standing in: those have their own place at 0, 0, 0 far away from it
  const root = (o) => { for (let a = o; a && a !== scene; a = a.parent) if (a.userData.av) return a; const e = o.matrixWorld.elements; let b = o; for (let a = o.parent; a && a !== scene; a = a.parent) { const w = a.matrixWorld.elements; if (a.userData.herd || (!w[12] && !w[14]) || Math.hypot(w[12] - e[12], w[14] - e[14]) > 4) break; b = a; } return b; };
  function collect() { const seen = new Set(), who = new Set(); scene.traverse((o) => { if (o.isSkinnedMesh && !o.frustumCulled) who.add(root(o)); if (!o.isInstancedMesh) { if (!o.userData.fine && parts(o)) { o.userData.fine = 1; todo.push(o); } return; } seen.add(o); if (!all.has(o) && fits(o)) all.set(o, prep(o, { edits: 0 })); }); for (const o of all.keys()) if (!seen.has(o)) all.delete(o); list = [...all.values()].filter((r) => !r.alive); total = list.reduce((a, r) => a + r.n, 0); beings = [...who]; }
  function look() { lookParts();
    const f = scene.fog, far = f ? f.far : 1e9, P = camera.position; F.setFromProjectionMatrix(PM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); const [R, L, , , , N] = F.planes;
    for (const c of cells.values()) {
      const dx = c.x - P.x, dz = c.z - P.z, d = Math.hypot(dx, dz), y = Math.min(Math.max(P.y, 0), 6), r = 15 + d * 0.2, side = (p) => p.normal.x * c.x + p.normal.y * y + p.normal.z * c.z + p.constant > -r;
      c.d = d - 12; const near = d < 24 || (d < SHADE && dx * dir.x + dz * dir.z > -12), face = near || (side(R) && side(L) && side(N)); c.low = face && dx * dir.x + dz * dir.z < far + 15 + d * 0.1; c.tall = face && d < far * 1.5 + 20; }
    kept = 0;
    for (const r of list) {
      let h = 0; const t = r.tall; for (const [c] of r.runs) if ((t ? c.tall : c.low) && c.d < r.max) h = (h * 31 + c.id) | 0;
      if (h !== r.hash) { r.hash = h; let k = 0; const A = r.im.array, B = r.ic && r.ic.array; for (const [c, a, n] of r.runs) if ((t ? c.tall : c.low) && c.d < r.max) { A.set(r.m.subarray(a * 16, (a + n) * 16), k * 16); if (B) B.set(r.c.subarray(a * 3, (a + n) * 3), k * 3); k += n; }
        r.k = k; if (k) { r.im.clearUpdateRanges(); r.im.addUpdateRange(0, k * 16); r.im.needsUpdate = true; if (r.ic) { r.ic.clearUpdateRanges(); r.ic.addUpdateRange(0, k * 3); r.ic.needsUpdate = true; } } }
      kept += r.k; }
  }
  const outside = (o) => { const e = o.matrixWorld.elements, dx = e[12] - camera.position.x, dz = e[14] - camera.position.z, d = Math.hypot(dx, dz); if (d < 12) return false; if (d > 105) return true; const a = dx * dir.x + dz * dir.z; if (a < -4) return true;
    const y = e[13] + 1, m = -(3.5 + d * 0.06), [R, L] = F.planes; return R.normal.x * e[12] + R.normal.y * y + R.normal.z * e[14] + R.constant < m || L.normal.x * e[12] + L.normal.y * y + L.normal.z * e[14] + L.constant < m; };
  function crowd(dt) { F.setFromProjectionMatrix(PM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); lodT -= dt; const step = lodT <= 0; if (step) lodT = 0.25; const off = [];
    for (const o of beings) { if (!o.visible) continue; o.updateWorldMatrix(true, false); if (outside(o)) { off.push(o); continue; } if (!step) continue; const av = o.userData.av; if (av && av.lod && !av.star && !av.group.userData.lodBy) av.lod(Math.hypot(o.matrixWorld.elements[12] - camera.position.x, o.matrixWorld.elements[14] - camera.position.z)); } return off; }
  return { get info() { return { groups: list.length, total, kept }; },
    // draw the picture with the short lists in place
    draw(dt, render, open) {
      age += dt; camera.updateMatrixWorld(); const f = scene.fog ? scene.fog.far : 0, jump = oldP.distanceToSquared(camera.position) > 900; if (open) { if (!this.was) { this.was = true; for (const [o, r] of fine) { r.at = -2; o.geometry.setDrawRange(0, Infinity); } } const tiny = beings.filter((o) => { if (!o.visible) return false; const e = o.matrixWorld.elements, P = camera.position; return Math.hypot(e[12] - P.x, e[13] - P.y, e[14] - P.z) > 230; }); tiny.forEach((o) => { o.visible = false; }); try { return render(); } finally { tiny.forEach((o) => { o.visible = true; }); } } if (this.was) { this.was = false; oldP.x = 1e9; }
      if (age > 4 || jump) { age = 0; scene.updateMatrixWorld(); collect(); oldP.x = 1e9; }
      if (todo.length && age > 0.3 && age % 0.3 < dt) { sortParts(todo.shift()); oldP.x = 1e9; }
      let stale = false; for (const r of list) { const o = r.o; if (o.instanceMatrix.version !== r.v || o.count !== r.n || o.instanceMatrix.array !== r.src || (o.instanceColor ? o.instanceColor.version : -1) !== r.cv || moved(r)) { if (++r.edits > 12) { r.alive = true; stale = true; continue; } prep(o, r); oldP.x = 1e9; } }   // something that keeps changing is left alone
      if (stale) list = list.filter((r) => !r.alive);
      camera.getWorldDirection(dir); const off = crowd(dt); off.forEach((o) => { o.visible = false; }); if (dir.dot(oldD) < 0.9945 || oldP.distanceToSquared(camera.position) > 6 || Math.abs(f - fogWas) > 4) { oldD.copy(dir); oldP.copy(camera.position); fogWas = f; look(); }
      for (const r of list) { const o = r.o; r.k0 = o.count; r.im0 = o.instanceMatrix; r.ic0 = o.instanceColor; r.l0 = o.layers.mask; o.instanceMatrix = r.im; o.instanceColor = r.ic; o.count = r.k; if (!r.k) o.layers.mask = 0; }
      still.on = true; try { render(); } finally { still.on = false; off.forEach((o) => { o.visible = true; }); for (const r of list) { const o = r.o; o.instanceMatrix = r.im0; o.instanceColor = r.ic0; o.count = r.k0; o.layers.mask = r.l0; } }
    } };
}
