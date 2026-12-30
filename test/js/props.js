// Swaps the placeholder box houses and cone trees for the CC0 Kenney models, and dresses the gardens.
import * as THREE from 'three';
import { GLTFLoader } from '../lib/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from '../lib/jsm/utils/BufferGeometryUtils.js';
import { clone } from '../lib/jsm/utils/SkeletonUtils.js';
import { DRESS, HOUSE_HOOK } from './world.js?v=1001';
import { plantMesh } from './plants.js?v=1001';

const MODELS = ['path_stone', 'log_stack', 'fence_simple', 'fence_gate', 'log_large', 'sign'].map((n) => 'nature/' + n);
const store = {}; let ready = false, loading = null;
export function loadProps() {
  if (loading) return loading;
  const L = new GLTFLoader(), load = (u) => new Promise((res, rej) => L.load('./models/world/' + u + '.glb', res, undefined, rej));
  loading = Promise.all(MODELS.map((u) => load(u).then((g) => { store[u] = g; }))).then(() => { ready = true; });
  return loading;
}
const inst = (u) => { const o = clone(store[u].scene); o.traverse((m) => { if (m.isMesh) { m.castShadow = true; } }); return o; };
// uniform scale so the longest horizontal side is `w`; base on the ground, centred
function fit(o, w) {
  o.updateMatrixWorld(true); let b = new THREE.Box3().setFromObject(o), s = b.getSize(new THREE.Vector3()); o.scale.multiplyScalar(w / Math.max(s.x, s.z)); o.updateMatrixWorld(true);
  b = new THREE.Box3().setFromObject(o); const c = b.getCenter(new THREE.Vector3()); o.position.set(-c.x, -b.min.y, -c.z); const g = new THREE.Group(); g.add(o); return g;
}
const FLOWER = { red: 'hibiscus', yellow: 'marigold', purple: 'jasmine' };


// our own home: a few plants in pots beside the door
function dressOwnHouse(t, house) {
  [['hibiscus', -0.75, 5.35], ['jasmine', -0.2, 5.3]].concat(t > 1 ? [['marigold', 2.5, 5.45], ['tulsi', 3.3, 5.45]] : []).forEach(([n, x, z], k) => { const f = plantMesh(n === 'tulsi' ? 'shrub' : n, k % 2 ? 0.75 : 0.9); f.position.set(x, 0.05, z); house.add(f); });
}
function dressFarm(root) {
  // wooden fence round the fields with a gate on the road side
  const OX = 297.5, OZf = 96.75, x0 = -42.75, x1 = -22.5, z0 = -16.5, z1 = 3, f = (x, z, ry, gate) => { const m = fit(inst(gate ? 'nature/fence_gate' : 'nature/fence_simple'), 1.4); m.position.set(x + OX, 0, z + OZf); m.rotation.y = ry; root.add(m); };
  for (let x = x0; x <= x1; x += 1.4) { f(x, z0, 0); if (Math.abs(x + 33.5) > 1.5) f(x, z1, 0); else if (Math.abs(x + 33.5) < 0.8) f(x, z1, 0, true); }
  for (let z = z0 + 1.4; z < z1; z += 1.4) { f(x0, z, Math.PI / 2); f(x1, z, Math.PI / 2); }
  [[-20.9, -6], [-21.5, -14]].forEach(([x, z], i) => { const m = fit(inst(i ? 'nature/log_large' : 'nature/log_stack'), 1.6); m.position.set(x + OX, 0, z + OZf); m.rotation.y = i * 1.2; root.add(m); });
  const sg = fit(inst('nature/sign'), 0.9); sg.position.set(-31 + OX, 0, 4 + OZf); root.add(sg);
}

// fences, stepping stones and garden plants never move: per area and material they become one mesh, so the phone draws a few things instead of hundreds
function meltStill(root, cell) {
  root.updateMatrixWorld(true); const by = new Map(), p = new THREE.Vector3(); root.traverse((o) => { if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || Array.isArray(o.material)) return; p.setFromMatrixPosition(o.matrixWorld); const k = [o.material.name || '', o.material.type, o.material.color ? o.material.color.getHexString() : '', o.material.map ? o.material.map.source.uuid : '', o.material.customProgramCacheKey ? String(o.material.customProgramCacheKey()).length : 0, Object.keys(o.geometry.attributes).sort(), Math.floor(p.x / cell), Math.floor(p.z / cell)].join('|'); if (!by.has(k)) by.set(k, []); by.get(k).push(o); });
  by.forEach((L) => { if (L.length < 2) return; const gs = L.map((o) => { let q = o.geometry.clone(); for (const n in q.attributes) { const a = q.attributes[n]; if (a.isInterleavedBufferAttribute || a.normalized || !(a.array instanceof Float32Array)) { const f = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let c = 0; c < a.itemSize; c++) f[i * a.itemSize + c] = a.getComponent(i, c); q.setAttribute(n, new THREE.BufferAttribute(f, a.itemSize)); } } if (q.index) q = q.toNonIndexed(); q.morphAttributes = {}; return q.applyMatrix4(o.matrixWorld); }), m = mergeGeometries(gs); if (!m) return; const M = new THREE.Mesh(m, L[0].material); M.castShadow = L[0].castShadow; M.receiveShadow = L[0].receiveShadow; L.forEach((o) => o.parent.remove(o)); root.add(M); });
}

export function dressWorld(scene) {
  if (!ready) return;
  HOUSE_HOOK.fn = dressOwnHouse;
  const root = new THREE.Group(); scene.add(root);
  // houses
  for (const h of DRESS.houses) {
    const g = new THREE.Group(); g.position.set(h.x, 0, h.z); g.rotation.y = h.ry; root.add(g);
    if (h.kind === 'neigh') {
      // garden: stone path to the road, bushes, flowers, a tree and a low fence
      for (let k = 0; k < 4; k++) { const p = fit(inst('nature/path_stone'), 1.0); p.position.set(0, 0.03, 3.6 + k * 0.9); g.add(p); }
      [[-3.4, 4.6], [3.4, 4.6], [-2.4, 4.3], [2.5, 4.3]].forEach(([x, z], k) => { const b = plantMesh([['bush', 'bougain'], ['shrub', 'hibiscus']][h.i % 2][k % 2], k % 2 ? 0.8 : 0.9); b.position.set(x, 0, z); g.add(b); });
      [['red', -1.5], ['yellow', 1.6], ['purple', -2.8]].forEach(([c, x], k) => { for (let j = 0; j < 4; j++) { const f = plantMesh(FLOWER[c], 0.75); f.position.set(x + (j % 2) * 0.3, 0, 4.3 + (j >> 1) * 0.3 + k * 0.05); g.add(f); } });
      const t = plantMesh(h.i % 3 === 2 ? 'banana' : h.i % 2 ? 'neem' : 'almond', h.i % 3 === 2 ? 1.3 : 1); t.position.set(h.i % 2 ? 5.3 : -5.3, 0, 1.5); g.add(t);
    }
  }
  dressFarm(root); meltStill(root, 40);
}
