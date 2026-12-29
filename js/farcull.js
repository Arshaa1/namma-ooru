// What the haze has swallowed need not be drawn. Fog is solid from fog.far on, so still things beyond it (and low on the horizon) are left out.
// Only the drawing layer is switched, never `visible`, so every other part of the game keeps its own on and off.
import * as THREE from 'three';
export function createFarCull(scene, camera) {
  let list = [], at = 0, age = 1e9, off = 0; const w = new THREE.Sphere(), last = new THREE.Vector3(1e9, 0, 0);
  const collect = () => { list = []; scene.updateMatrixWorld();   // on the very first picture things do not know their place yet: without this our own home counted as far away
    const hazy = (o) => { const m = Array.isArray(o.material) ? o.material[0] : o.material; return m && m.fog === true; }; scene.traverse((o) => { if ((o.isMesh || o.isSprite) && !o.isSkinnedMesh && o.frustumCulled && hazy(o) && (o.layers.mask === 1 || o.userData.hazed)) list.push(o); }); at = 0; };
  // seen from the sky (3D map): what would be smaller than one dot of the screen is left out
  let dots = 0; const big = (o) => { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); if (o.userData.big === undefined) { const a = o.instanceMatrix.array, n = Math.min(o.instanceMatrix.count, 12); let k = 0; for (let i = 0; i < n; i++) k = Math.max(k, Math.hypot(a[i * 16], a[i * 16 + 1], a[i * 16 + 2]), Math.hypot(a[i * 16 + 4], a[i * 16 + 5], a[i * 16 + 6])); o.userData.big = k * 1.3; } return g.boundingSphere.radius * o.userData.big; };
  const check = (o, far) => {
    let s; if (o.isSprite) s = w.set(w.center.setFromMatrixPosition(o.matrixWorld), 3); else { const g = o.geometry; if (o.isInstancedMesh) { if (!o.boundingSphere) o.computeBoundingSphere(); s = o.boundingSphere; } else { if (!g.boundingSphere) g.computeBoundingSphere(); s = g.boundingSphere; } s = w.copy(s).applyMatrix4(o.matrixWorld); }
    const d = s.center.distanceTo(camera.position) - s.radius, gone = dots ? (o.isInstancedMesh ? big(o) : s.radius) * dots < Math.max(1, d) * 1.1 : d > far && (s.center.y + Math.min(s.radius, 9) - camera.position.y) / d < 0.075 && s.radius < 120;
    if (gone !== !!o.userData.hazed) { o.userData.hazed = gone; o.layers.mask = gone ? 0 : 1; off += gone ? 1 : -1; } };
  // fog counts the depth into the picture, which at the edges of a wide screen is only two thirds of the distance: hence 1.5
  return { get hidden() { return off; }, get size() { return list.length; }, all(far) { collect(); for (const o of list) check(o, far); },
    update(dt, open) { dots = open && innerHeight ? innerHeight / Math.tan(camera.fov * Math.PI / 360) : 0; const f = scene.fog, far = open || !f ? 1e9 : f.far * 1.5 + 4; age += dt; const jump = last.distanceToSquared(camera.position) > 900; if (jump || open !== this.was) { const again = open && this.was; this.was = open; last.copy(camera.position); if (!again) collect(); for (const o of list) check(o, far); age = 0; return; }
      if (age > 6 && at >= list.length) { age = 0; collect(); } if (at >= list.length) { at = 0; last.copy(camera.position); } const n = Math.min(list.length, at + Math.ceil(list.length / (open ? 8 : 40))); for (; at < n; at++) check(list[at], far); } };
}
