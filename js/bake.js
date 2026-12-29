// Fewer draw calls: small still parts are merged into a few bigger meshes that carry their colours per vertex.
// The look does not change; a phone just gets far fewer things to draw each frame.
import * as THREE from 'three';

const TEX = ['map', 'alphaMap', 'normalMap', 'emissiveMap', 'aoMap', 'roughnessMap', 'metalnessMap', 'bumpMap', 'envMap', 'lightMap'];
function eligible(m) {
  if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || m.children.length || !m.visible || m.userData.live) return false;
  const t = m.material; if (!t || Array.isArray(t) || !(t.isMeshLambertMaterial || t.isMeshStandardMaterial) || t.isMeshPhysicalMaterial) return false;
  if (t.transparent || t.opacity < 1 || t.vertexColors || t.wireframe || m.renderOrder || m.morphTargetInfluences) return false;
  const g = m.geometry; if (!g || !g.attributes.position || !g.attributes.normal || g.attributes.position.isInterleavedBufferAttribute) return false;
  return !TEX.some((k) => t[k]);
}
// loose = close shades of roughness and shine share one material (for small things such as boats, cars and animals)
function look(t, loose) {
  if (t.isMeshLambertMaterial) return 'L' + t.emissive.getHexString() + t.emissiveIntensity;
  const shiny = t.roughness < 0.3 ? 'g' : t.metalness >= 0.4 ? 'm' : 'n';
  return 'S' + t.emissive.getHexString() + t.emissiveIntensity + (loose ? shiny : t.roughness.toFixed(2) + '_' + t.metalness.toFixed(2));
}
const _m = new THREE.Matrix4(), _inv = new THREE.Matrix4(), _n = new THREE.Matrix3(), _v = new THREE.Vector3(), _n4 = new THREE.Matrix4();
function mergeInto(parent, list) {
  let nv = 0, ni = 0; for (const m of list) { const g = m.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let ov = 0, oi = 0;
  parent.updateWorldMatrix(true, false); _inv.copy(parent.matrixWorld).invert();
  for (const m of list) {
    const g = m.geometry, p = g.attributes.position, q = g.attributes.normal, c = m.material.color; _m.multiplyMatrices(_inv, m.matrixWorld); _n.getNormalMatrix(_m); const flip = _m.determinant() < 0;
    for (let i = 0; i < p.count; i++) { const k = (ov + i) * 3; _v.fromBufferAttribute(p, i).applyMatrix4(_m); pos[k] = _v.x; pos[k + 1] = _v.y; pos[k + 2] = _v.z; _v.fromBufferAttribute(q, i).applyMatrix3(_n).normalize(); nor[k] = _v.x; nor[k + 1] = _v.y; nor[k + 2] = _v.z; col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b; }
    const cnt = g.index ? g.index.count : p.count; for (let i = 0; i < cnt; i += 3) { const a = g.index ? g.index.getX(i) : i, b = g.index ? g.index.getX(i + 1) : i + 1, d = g.index ? g.index.getX(i + 2) : i + 2; idx[oi++] = ov + a; idx[oi++] = ov + (flip ? d : b); idx[oi++] = ov + (flip ? b : d); }
    ov += p.count;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere();
  const src = list[0].material, mt = src.clone(); mt.onBeforeCompile = src.onBeforeCompile; mt.customProgramCacheKey = src.customProgramCacheKey; mt.color.setHex(0xffffff); mt.vertexColors = true;   // clone() does not carry the surface shader over
  const out = new THREE.Mesh(g, mt); out.castShadow = list[0].castShadow; out.receiveShadow = list[0].receiveShadow; out.userData.baked = list.length;
  for (const m of list) { m.parent.remove(m); m.geometry.dispose(); } parent.add(out); return out;
}
function keyOf(m, loose) { const t = m.material; return [look(t, loose), t.flatShading ? 1 : 0, t.side, t.customProgramCacheKey ? t.customProgramCacheKey() : '', m.castShadow ? 1 : 0, m.receiveShadow ? 1 : 0, t.fog ? 1 : 0].join('|'); }

// still scenery: everything under root except the subtrees in live, merged per area so that off-screen areas are still skipped
export function bakeStatic(root, live = [], cell = 44) {
  const skip = new Set(live.filter(Boolean)), buckets = new Map(); root.updateMatrixWorld(true);
  (function walk(o) { if (skip.has(o) || o.userData.live || !o.visible) return; if (eligible(o)) { _v.setFromMatrixPosition(o.matrixWorld); const k = keyOf(o, false) + '|' + Math.floor(_v.x / cell) + ',' + Math.floor(_v.z / cell); if (!buckets.has(k)) buckets.set(k, []); buckets.get(k).push(o); } for (const c of o.children) walk(c); })(root);
  let before = 0, after = 0; buckets.forEach((l) => { before += l.length; after++; if (l.length > 1) mergeInto(root, l); }); return { before, after };
}
// a moving thing (boat, bus, goat): parts are merged only with parts of the same joint, so legs, heads and tails still move
export function compact(root, keep = []) {
  const skip = new Set(keep.filter(Boolean)), nodes = []; root.updateMatrixWorld(true); root.traverse((o) => { if (!o.isMesh) nodes.push(o); });
  for (const n of nodes) { const b = new Map(); for (const c of n.children) if (!skip.has(c) && eligible(c)) { const k = keyOf(c, true); if (!b.has(k)) b.set(k, []); b.get(k).push(c); } b.forEach((l) => { if (l.length > 1) mergeInto(n, l); }); }
  return root;
}
// the same plant, post or stone standing in many separate groups becomes one group for the whole village (js/thin.js then sends only what we can see)
export function joinCopies(root, live = []) {
  const skip = new Set(live.filter(Boolean)), by = new Map(), c = new THREE.Color(); root.updateMatrixWorld(true); _inv.copy(root.matrixWorld).invert();
  (function walk(o) { if (skip.has(o) || o.userData.live || !o.visible) return;
    if (o.isInstancedMesh && !o.children.length && !o.morphTexture && !Array.isArray(o.material) && !o.renderOrder && o.instanceMatrix.usage === THREE.StaticDrawUsage) { const k = [o.geometry.uuid, o.material.uuid, o.castShadow, o.receiveShadow, !!o.instanceColor].join(); if (!by.has(k)) by.set(k, []); by.get(k).push(o); }
    for (const q of o.children) walk(q); })(root);
  let less = 0; by.forEach((l) => { if (l.length < 2) return; const a = l[0], im = new THREE.InstancedMesh(a.geometry, a.material, l.reduce((s, o) => s + o.count, 0)); let k = 0;
    for (const o of l) { _n4.multiplyMatrices(_inv, o.matrixWorld); for (let i = 0; i < o.count; i++, k++) { o.getMatrixAt(i, _m); im.setMatrixAt(k, _m.premultiply(_n4)); if (o.instanceColor) { o.getColorAt(i, c); im.setColorAt(k, c); } } o.parent.remove(o); o.dispose(); }
    im.castShadow = a.castShadow; im.receiveShadow = a.receiveShadow; im.computeBoundingSphere(); im.boundingSphere.radius += 1; root.add(im); less += l.length - 1; });
  return less;
}
