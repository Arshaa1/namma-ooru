// Gets the drawing programs of everything ready ahead of time, a few in every picture, soon after the game has opened.
// Without this the phone builds them the moment a new street or a room comes into view, and the game stops for a second or two.
import * as THREE from 'three';
export const ROOM_LIGHTS = 6;   // every home is lit by the same number of lamps, so all of them can use the same programs
const mats = (o) => (Array.isArray(o.material) ? o.material : [o.material]), drawn = (o) => (o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material;
export function createWarm(renderer, scene, camera, rooms) {
  renderer.debug.checkShaderErrors = false; const done = new WeakSet(); let list = [], wait = 1.2, total = 0;
  // see-through things that are flat look the same drawn once as drawn twice
  const size = new THREE.Vector3(), flat = (o, m) => { if (!m.transparent || m.side !== THREE.DoubleSide || m.forceSinglePass || !o.geometry) return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); g.boundingBox.getSize(size); if (Math.min(size.x, size.y, size.z) < 0.02 || (m.opacity === 1 && !m.depthWrite && size.y < 3)) m.forceSinglePass = true; };
  const collect = () => { const seen = new Set(); scene.traverse((o) => { if (!drawn(o)) return; for (const m of mats(o)) if (!done.has(m) && !seen.has(m)) { seen.add(m); flat(o, m); list.push([o, m]); } }); };
  const some = { traverseVisible() {}, traverse(fn) { const t = performance.now(); let n = 0; while (list.length && (n < 1 || performance.now() - t < 4)) { const [o, m] = list.pop(); if (done.has(m) || !mats(o).includes(m)) continue; done.add(m); n++; total++; fn(o); } } };
  // the rooms of the homes: programs first, then every thing drawn once into one corner point, under lamps like the real ones
  const lit = new THREE.Scene(), eye = new THREE.OrthographicCamera(-1e4, 1e4, 1e4, -1e4, -1e4, 1e4), sun = new THREE.DirectionalLight(0xffffff, 1), vp = new THREE.Vector4(); sun.castShadow = true; lit.add(new THREE.HemisphereLight(0xffffff, 0xffffff, 1), sun); for (let i = 0; i < ROOM_LIGHTS; i++) lit.add(new THREE.PointLight(0xffffff, 1)); lit.fog = new THREE.Fog(0, 1e5, 1e6); lit.updateMatrixWorld(true); lit.matrixWorldAutoUpdate = false;
  const lamps = lit.children, seenO = new WeakMap(); let q = [], ready = [], rest = 0.4, first = true, batch = 8, seenAny = false;
  const look = () => { seenAny = true; for (const g of rooms()) if (g) g.traverse((o) => { if (drawn(o) && seenO.get(o) !== o.material) { seenO.set(o, o.material); q.push(o); } }); };
  const one = { traverseVisible() {}, traverse(fn) { const t = performance.now(); let n = 0; while (q.length && (n < 1 || performance.now() - t < 4)) { const o = q.pop(); if (!o.parent) continue; for (const m of mats(o)) flat(o, m); fn(o); ready.push([o, mats(o).map((m) => renderer.properties.get(m).currentProgram)]); n++; } } };
  function room(dt) {
    if (q.length) { renderer.compile(one, camera, lit); return true; }
    if (ready.length) { const now = [], t = performance.now(); while (ready.length && now.length < batch && performance.now() - t < 2) { const [o, P] = ready[ready.length - 1]; if (P.some((p) => p && p.isReady && !p.isReady())) { if (!now.length) { ready.unshift(ready.pop()); return false; } break; } ready.pop(); if (o.parent && !o.isSprite) now.push(o); }
      if (!now.length) return true; const vis = now.map((o) => [o.visible, o.layers.mask, o.frustumCulled]), auto = renderer.shadowMap.autoUpdate; renderer.getViewport(vp); renderer.setViewport(0, 0, 1, 1); renderer.shadowMap.autoUpdate = false; lit.children = lamps.concat(now); now.forEach((o) => { o.visible = true; o.layers.mask = 1; o.frustumCulled = false; });
      try { renderer.render(lit, eye); } finally { lit.children = lamps; now.forEach((o, i) => { [o.visible, o.layers.mask, o.frustumCulled] = vis[i]; }); renderer.setViewport(vp); renderer.shadowMap.autoUpdate = auto; } const ms = performance.now() - t; batch = ms > 6 ? Math.max(3, batch >> 1) : ms < 3 ? Math.min(60, batch + 6) : batch; return true; }
    if ((rest -= dt) < 0) { rest = 6; look(); } return false;
  }
  return { add(g) { g.traverse((o) => { if (drawn(o)) for (const m of mats(o)) if (!done.has(m)) list.push([o, m]); }); }, get left() { return list.length; }, get rooms() { return seenAny ? q.length + ready.length : -1; }, get total() { return total; },
    update(dt, off) { if (off) return; if (first) { first = false; collect(); } if (room(dt)) return; if (!list.length) { if ((wait -= dt) > 0) return; wait = 10; collect(); return; } renderer.compile(some, camera, scene); } };
}
// things of one material that need the same program are drawn one after the other
const kind = (o) => (o.isSkinnedMesh ? 1 : 0) + (o.isInstancedMesh ? 2 : 0) + (o.instanceColor ? 4 : 0);
export function drawOrder(a, b) { return a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || a.material.id - b.material.id || kind(a.object) - kind(b.object) || a.z - b.z || a.id - b.id; }
// the lamps of a room are filled up with dark ones to the same number everywhere
export function evenLamps(scene) {
  const spare = Array.from({ length: ROOM_LIGHTS }, () => { const l = new THREE.PointLight(0, 0); l.visible = false; l.userData.spare = 1; scene.add(l); return l; });
  return (groups) => { let n = 0; for (const g of groups) if (g) g.traverseVisible((o) => { if (o.isPointLight) n++; }); spare.forEach((l, i) => { l.visible = n > 0 && i < ROOM_LIGHTS - n; }); };
}
