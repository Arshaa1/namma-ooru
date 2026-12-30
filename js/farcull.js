// What the haze has swallowed need not be drawn. Fog is solid from fog.far on, so still things beyond it (and low on the horizon) are left out,
// and so is what would be smaller than one dot of the screen, and big flat pieces (the sea, the roads) while none of them is in the view.
// Only the drawing layer is switched, never `visible`, so every other part of the game keeps its own on and off.
import * as THREE from 'three';
export function createFarCull(scene, camera, screenHigh = () => innerHeight) {
  let list = [], ball = new Float64Array(0), box = [], at = 0, age = 1e9, off = 0; const w = new THREE.Sphere(), last = new THREE.Vector3(1e9, 0, 0), dir = new THREE.Vector3(), F = new THREE.Frustum(), PM = new THREE.Matrix4();
  const hazy = (o) => { const m = Array.isArray(o.material) ? o.material[0] : o.material; return !!m && m.fog === true; };
  const collect = () => { list = []; scene.updateMatrixWorld();   // on the very first picture things do not know their place yet: without this our own home counted as far away
    scene.traverse((o) => { if ((o.isMesh || o.isSprite) && !o.isSkinnedMesh && (o.frustumCulled || o.userData.wide) && (hazy(o) || (o.isMesh && !o.isInstancedMesh && o.geometry.boundingSphere && o.geometry.boundingSphere.radius > WIDE)) && (o.layers.mask === 1 || o.userData.hazed)) list.push(o); }); ball = new Float64Array(list.length * 4); box = new Array(list.length); at = 0; };
  // seen from the sky (3D map): what would be smaller than one dot of the screen is left out
  const WIDE = 40; let dots = 0; const big = (o) => { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); if (o.userData.big === undefined) { const a = o.instanceMatrix.array, n = Math.min(o.instanceMatrix.count, 12); let k = 0; for (let i = 0; i < n; i++) k = Math.max(k, Math.hypot(a[i * 16], a[i * 16 + 1], a[i * 16 + 2]), Math.hypot(a[i * 16 + 4], a[i * 16 + 5], a[i * 16 + 6])); o.userData.big = k * 1.3; } return g.boundingSphere.radius * o.userData.big; };
  const put = (o, gone) => { if (gone !== !!o.userData.hazed) { o.userData.hazed = gone; o.layers.mask = gone ? 0 : 1; off += gone ? 1 : -1; } };
  const low = (y, r, d) => (y + Math.min(r, 9) - camera.position.y) / d < 0.075 && r < 120;
  // where a thing is and how big: looked up again now and then, for the few that move
  const check = (i, far) => { const o = list[i];
    let s; if (o.isSprite) s = w.set(w.center.setFromMatrixPosition(o.matrixWorld), 3); else { const g = o.geometry; if (o.isInstancedMesh) { if (!o.boundingSphere) o.computeBoundingSphere(); s = o.boundingSphere; } else { if (!g.boundingSphere) g.computeBoundingSphere(); s = g.boundingSphere; } s = w.copy(s).applyMatrix4(o.matrixWorld); }
    const c = s.center, r = s.radius; ball[i * 4] = c.x; ball[i * 4 + 1] = c.y; ball[i * 4 + 2] = c.z; ball[i * 4 + 3] = r;
    if (r > WIDE && o.isMesh && !o.isInstancedMesh) { const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); box[i] = (box[i] || new THREE.Box3()).copy(g.boundingBox).applyMatrix4(o.matrixWorld).expandByScalar(3); }
    if (dots) put(o, (o.isInstancedMesh ? big(o) : r) * dots < Math.max(1, c.distanceTo(camera.position) - r) * 1.1);
    else if (window.__nofar) { const d = c.distanceTo(camera.position) - r; put(o, hazy(o) && d > far && low(c.y, r, d)); } };
  // every picture: how deep into the picture it lies is what the haze counts, not how far it is
  function sift(f) {
    const P = camera.position, haze = f ? f.far + 6 : 1e9, dot = 0.65 / (screenHigh() / 2 / Math.tan(camera.fov * Math.PI / 360)); camera.updateMatrixWorld(); camera.getWorldDirection(dir); F.setFromProjectionMatrix(PM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    for (let i = 0, n = list.length; i < n; i++) { const j = i * 4, o = list[i], r = ball[j + 3], x = ball[j] - P.x, y = ball[j + 1] - P.y, z = ball[j + 2] - P.z, d = Math.sqrt(x * x + y * y + z * z) - r; let gone = false;
      if (box[i]) { const b = box[i]; if (!F.intersectsBox(b)) gone = !o.castShadow || Math.hypot(Math.max(b.min.x - P.x, 0, P.x - b.max.x), Math.max(b.min.z - P.z, 0, P.z - b.max.z)) > 75; }
      if (!gone && d > 12) gone = r < d * dot || (x * dir.x + y * dir.y + z * dir.z - r > haze && low(ball[j + 1], r, d) && hazy(o));
      put(o, gone); } }
  // fog counts the depth into the picture, which at the edges of a wide screen is only two thirds of the distance: hence 1.5
  return { get hidden() { return off; }, get size() { return list.length; }, all(far) { collect(); for (let i = 0; i < list.length; i++) check(i, far); },
    update(dt, open) { dots = open && innerHeight ? innerHeight / Math.tan(camera.fov * Math.PI / 360) : 0; const f = scene.fog, far = open || !f ? 1e9 : f.far * 1.5 + 4; age += dt; const jump = last.distanceToSquared(camera.position) > 900;
      if (jump || open !== this.was) { const again = open && this.was; this.was = open; last.copy(camera.position); if (!again) collect(); for (let i = 0; i < list.length; i++) check(i, far); age = 0; }
      else { if (age > 6 && at >= list.length) { age = 0; collect(); for (let i = 0; i < list.length; i++) check(i, far); } if (at >= list.length) { at = 0; last.copy(camera.position); } const n = Math.min(list.length, at + Math.ceil(list.length / (open ? 8 : 40))); for (; at < n; at++) check(at, far); }
      if (!open && !window.__nofar) sift(f); } };
}
