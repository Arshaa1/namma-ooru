// Scooters and motorbikes the neighbours have parked beside their homes. They are the same full models as on the road,
// each melted into one coloured mesh, and only those near the player are drawn.
import * as THREE from 'three';
import { makeScooter, makeBike } from './autos.js?v=1001';
const KINDS = [['s', 0xb8322a, 'TN 65 AK 4127'], ['s', 0x2f6fbf, 'TN 65 BD 7360'], ['s', 0xe6e4dc, 'TN 65 AZ 1985'], ['s', 0x2f9d8a, 'TN 65 BM 5402'], ['s', 0x6d7278, 'TN 65 AR 8816'], ['b', 0x1f2226, 'TN 65 BC 2973'], ['b', 0x8e1f24, 'TN 65 AW 6048'], ['b', 0x24466e, 'TN 65 BK 3519']];
const SEE = 60;
function melt(g) {
  const pos = [], nor = [], col = [], plates = [], v = new THREE.Vector3(), nm = new THREE.Matrix3(); g.updateMatrixWorld(true);
  g.traverse((o) => { if (!o.isMesh || !o.visible) return; const t = o.material; if (t.map) { const q = o.geometry.clone(); q.applyMatrix4(o.matrixWorld); plates.push([q, t]); return; } if (t.transparent) return;
    const e = o.geometry, p = e.attributes.position, n = e.attributes.normal, vc = t.vertexColors && e.attributes.color, c = t.color, N = e.index ? e.index.count : p.count; nm.getNormalMatrix(o.matrixWorld);
    for (let k = 0; k < N; k++) { const i = e.index ? e.index.getX(k) : k; v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); if (vc) col.push(vc.getX(i), vc.getY(i), vc.getZ(i)); else col.push(c.r, c.g, c.b); } });
  const G = new THREE.BufferGeometry(); [['position', pos], ['normal', nor], ['color', col]].forEach(([k, a]) => G.setAttribute(k, new THREE.Float32BufferAttribute(a, 3))); return { G, plates };
}
// list: [x, z, heading, number]
export function parkBikes(parent, list, where) {
  if (!list.length) return () => {};
  const body = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.12 }), sets = KINDS.map(([k, c, n]) => { const { G, plates } = melt((k === 's' ? makeScooter : makeBike)(c, null, n)); return { mine: [], im: null, G, plates }; });
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  list.forEach((b) => { const [x, z, ry, i] = b; e.set(0, ry, 0.1, 'YXZ'); q.setFromEuler(e); sets[i % sets.length].mine.push([x, z, m.compose(p.set(x, 0.02, z), q, one).clone(), b]); });   // leaning on its stand
  sets.forEach((s) => { s.im = [[s.G, body], ...s.plates].map(([g, t], k) => { const im = new THREE.InstancedMesh(g, t, Math.max(1, s.mine.length)); im.castShadow = !k; im.receiveShadow = !k; im.frustumCulled = false; im.count = 0; im.visible = false; parent.add(im); return im; }); });
  let lx = 1e9, lz = 1e9;
  const draw = () => { const w = where(); if (!w || Math.hypot(w.x - lx, w.z - lz) < 5) return; lx = w.x; lz = w.z;
    sets.forEach((s) => { let n = 0; for (const [x, z, M, b] of s.mine) if (!b.away && Math.hypot(x - lx, z - lz) < SEE) { for (const im of s.im) im.setMatrixAt(n, M); n++; } for (const im of s.im) { im.count = n; im.visible = n > 0; im.instanceMatrix.needsUpdate = true; } }); };
  draw.again = () => { lx = 1e9; }; return draw;
}
export const bikeKind = (i) => { const k = KINDS[i % KINDS.length]; return { kind: k[0] === 's' ? 'scooter' : 'bike', color: k[1], plate: k[2] }; };
