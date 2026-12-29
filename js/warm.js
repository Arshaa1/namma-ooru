// Gets the drawing programs of everything in the village ready ahead of time, a few in every picture, soon after the game has opened.
// Without this the phone builds them the moment a new street comes into view, and a ride by taxi or scooter stops for a second or two.
export function createWarm(renderer, scene, camera) {
  renderer.debug.checkShaderErrors = false; const done = new WeakSet(); let list = [], wait = 1.2, total = 0;
  const collect = () => { const seen = new Set(); scene.traverse((o) => { if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite) || !o.material) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (!done.has(m) && !seen.has(m)) { seen.add(m); list.push([o, m]); } }); };
  const some = { traverseVisible() {}, traverse(fn) { const t = performance.now(); let n = 0; while (list.length && (n < 1 || performance.now() - t < 4)) { const [o, m] = list.pop(); if (done.has(m) || !(o.material === m || Array.isArray(o.material))) continue; done.add(m); n++; total++; fn(o); } } };
  return { add(g) { g.traverse((o) => { if (o.isMesh || o.isPoints || o.isSprite) for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (!done.has(m)) list.push([o, m]); }); }, get left() { return list.length; }, get total() { return total; }, update(dt, off) { if (off) return; if (!list.length) { if ((wait -= dt) > 0) return; wait = 10; collect(); return; } renderer.compile(some, camera, scene); } };
}
