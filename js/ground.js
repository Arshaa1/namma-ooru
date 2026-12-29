// The ground is made of thin sheets: earth, sand, lawns, wet sand, water, roads. From some distance the phone cannot tell sheets a few
// millimetres apart, and they flicker as we move. So every sheet gets its fixed place in the pile: the lower it lies, the further back it is drawn.
import * as THREE from 'three';
const STEP = 5e-6;
function lay(m, n) {
  if (m.isShaderMaterial) { if (m.uniforms.lay) m.uniforms.lay.value = n * STEP; return; }
  if (m.userData.lay) return; m.userData.lay = n; const own = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
  m.onBeforeCompile = (sh, r) => { if (own) own.call(m, sh, r); sh.uniforms.uLay = { value: n * STEP }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uLay;').replace('#include <project_vertex>', '#include <project_vertex>\n gl_Position.z += uLay * gl_Position.w;'); };
  m.customProgramCacheKey = () => key + '|lay'; m.needsUpdate = true;
}
export function settleGround(scene) {
  scene.updateMatrixWorld(true); const box = new THREE.Box3(), list = [], used = new Map(), twins = new Map(), plain = new Map();
  scene.traverse((o) => {
    if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || Array.isArray(o.material) || o.material.polygonOffset) return;
    const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); box.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
    const h = box.max.y - box.min.y, w = Math.max(box.max.x - box.min.x, box.max.z - box.min.z); if (h > 0.02 || w < 2.5 || box.max.y > 0.075 || box.max.y < -0.3) return;
    const k = o.material.customProgramCacheKey ? String(o.material.customProgramCacheKey()) : ''; list.push([o, box.max.y + (/road|paver/.test(k) ? 0.02 : 0)]);
  });
  const levels = [...new Set(list.map((l) => l[1].toFixed(4)))].sort((a, b) => b - a);
  for (const [o, y] of list) {
    const n = levels.indexOf(y.toFixed(4)) + 1; let m = o.material;
    if (used.has(m) && used.get(m) !== n) { const key = m.uuid + n; if (!twins.has(key)) { if (m.isShaderMaterial) continue; const t = m.clone(), O = plain.get(m) || m; t.onBeforeCompile = O.onBeforeCompile; t.customProgramCacheKey = O.customProgramCacheKey; t.userData = { ...m.userData, lay: 0 }; twins.set(key, t); } m = twins.get(key); o.material = m; }
if (!plain.has(m)) plain.set(m, { onBeforeCompile: m.onBeforeCompile, customProgramCacheKey: m.customProgramCacheKey }); used.set(m, n); lay(m, n);
  }
  return { sheets: list.length, levels };
}
