// Now and then a crab comes out of the sand, looks at us with its claws up and runs sideways into the water. At night seldom, by day very seldom.
import { makeCatch } from './creatures.js?v=1001';
export function createBeachCrab({ scene, state, coastZ, groundY, night, free, puff }) {
  let g = null, A = null, wait = 25, ox = state.x, oz = state.z, walked = 0;
  function start(dx = Math.sin(state.ry), dz = Math.cos(state.ry)) {
    const s = Math.random() < 0.5 ? -1 : 1, d = 3.6 + Math.random() * 1.8, x = state.x + dx * d + dz * s * 0.8, z = Math.min(coastZ(x) - 1.6, state.z + dz * d - dx * s * 0.8); if (x < -70 || x > 330 || coastZ(x) - z > 13 || !free(x, z)) return false;
    if (!g) { g = makeCatch('crab'); g.userData.live = true; g.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.castShadow = false; } }); scene.add(g); }
    const k = night() ? 1.9 : 1; g.traverse((o) => { if (o.isMesh) o.material.color.setScalar(k); }); A = { t: 0, x, z, s: Math.random() < 0.5 ? -1 : 1, a: (Math.random() - 0.5) * 0.7, dig: 0 }; g.visible = true; return true; }
  function tick(dt, on) {
    if (A) { A.t += dt; const look = 0.9 + 0.5 * (A.s > 0 ? 1 : 0), run = A.t > look, c = coastZ(A.x);
      if (run) { const stop = Math.sin(A.t * 1.7 + A.a * 9) > 0.93, v = stop ? 0 : 1.9; A.x += Math.sin(A.a) * v * dt; A.z += Math.cos(A.a) * v * dt; if (v && (A.dig += dt) > 0.3 && A.z < c - 1) { A.dig = 0; puff(A.x, groundY(A.x, A.z) + 0.03, A.z); } }
      const up = Math.min(1, A.t / 0.45), sink = Math.max(0, A.z - c) * 0.16, w = run ? Math.sin(A.t * 34) : 0;   // out of its hole; at the end the water closes over it
      g.position.set(A.x, groundY(A.x, A.z) - 0.05 * (1 - up) + 0.008 + Math.abs(w) * 0.007 - sink, A.z); g.rotation.set(run ? 0.02 : -0.22 * up, A.a + A.s * Math.PI / 2 + w * 0.05, w * 0.07);   // a crab runs sideways
      if (A.z > c + 1.1 || A.t > 14) { A = null; g.visible = false; wait = 60; walked = 0; } return; }
    const m = Math.hypot(state.x - ox, state.z - oz); ox = state.x; oz = state.z; if (!on || m > 2) return; walked += m; if ((wait -= dt) > 0 || walked < 12) return; walked = 0;   // one chance for every 12 metres along the beach
    if (coastZ(state.x) - state.z < 11 && state.z < coastZ(state.x) - 0.5 && Math.random() < (night() ? 0.07 : 0.012)) start(); }
  return { tick, start, get on() { return !!A; }, get at() { return A; } };
}
