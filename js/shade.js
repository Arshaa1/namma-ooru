// Real shadows outdoors: the sun (and faintly the moon) throws the shadow of people, animals, vehicles, trees and houses near us.
// The shadow picture moves with us in whole steps of its own grain and the sun turns in small steps, so that no edge ever trembles.
import * as THREE from 'three';
{ const k = 'shadowmap_pars_fragment', a = 'return mix( 1.0, shadow, shadowIntensity );', c = THREE.ShaderChunk[k];   // shadows fade out towards the end of the picture, and their soft edge has no moving grain
  if (c.includes(a)) THREE.ShaderChunk[k] = c.replace('float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;', 'float phi = 0.6;').replace(a, 'vec2 edge = abs( shadowCoord.xy - 0.5 ); shadowIntensity *= 1.0 - smoothstep( 0.4, 0.49, max( edge.x, edge.y ) );\n\t\t\t' + a); }
const LEVEL = [null, { size: 1024, half: 24, every: 3 }, { size: 2048, half: 30, every: 2 }];
export function createShade({ sun, scene, renderer }) {
  const key = 'namma.shadow', saved = +(localStorage.getItem(key) ?? -1), auto = +(localStorage.getItem(key + 'Auto') ?? 9), low = () => /low|eco/.test(localStorage.getItem('namma.gfx'));
  let level = saved >= 0 ? saved : Math.min(auto, low() ? 1 : 2), n = 0, slow = 0, seen = 0, first = 0; const D = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), C = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), P = sun.shadow;
  scene.add(sun.target); P.bias = -0.0006; P.normalBias = 0.035; P.radius = 1.6;
  function set(l) { level = l; const L = LEVEL[l]; sun.castShadow = !!L; if (P.map) { P.map.dispose(); P.map = null; } if (!L) return; P.mapSize.set(L.size, L.size); Object.assign(P.camera, { left: -L.half, right: L.half, top: L.half, bottom: -L.half, near: 1, far: 190 }); P.camera.updateProjectionMatrix(); renderer.shadowMap.needsUpdate = true; }
  set(level);
  return {
    get level() { return level; }, set(l) { localStorage.setItem(key, l); seen = slow = 0; set(l); },
    update(dt, { x, z, yaw, inside, sky, off }) {
      const L = LEVEL[level]; if (inside) { renderer.shadowMap.autoUpdate = false; if (first || n++ % 2 === 0) renderer.shadowMap.needsUpdate = true; first = 0; return; } renderer.shadowMap.autoUpdate = false; if (!L) return;
      dir.copy(sun.position).sub(sun.target.position).normalize(); const high = dir.y; if (dir.y < 0.3) { dir.y = 0.3; dir.normalize(); }   // near sunset the shadows stay within reach
      if (dir.angleTo(D) > 0.003) D.copy(dir);
      const h = Math.max(0, Math.min(1, high / 0.12)); P.intensity = off ? 0 : h * (1 - Math.min(1, sky.cloud * 0.45 + sky.rain * 0.7 + sky.fog * 0.75)) * 0.92 * (sky.shade ?? 1);
      // the middle lies a little ahead of us, on a whole step of the shadow picture
      C.set(x - Math.sin(yaw) * L.half * 0.35, 0, z - Math.cos(yaw) * L.half * 0.35); X.crossVectors(UP, D).normalize(); Y.crossVectors(D, X); const g = L.half * 2 / L.size, u = Math.round(C.dot(X) / g) * g, v = Math.round(C.dot(Y) / g) * g, w = C.dot(D);
      C.set(0, 0, 0).addScaledVector(X, u).addScaledVector(Y, v).addScaledVector(D, Math.round(w)); sun.target.position.copy(C); sun.position.copy(C).addScaledVector(D, 95); sun.target.updateMatrixWorld(); sun.updateMatrixWorld();
      if (P.intensity > 0.02 && n++ % L.every === 0) renderer.shadowMap.needsUpdate = true;
      // a phone that cannot keep up gets lighter shadows by itself
      if (saved < 0 && !document.hidden && dt > 0 && (first += dt) > 12) { seen += dt; if (dt > (level > 1 ? 0.042 : 0.066)) slow += dt; if (seen > 8) { if (slow > seen * 0.7) { set(level - 1); localStorage.setItem(key + 'Auto', level); }   /* remembered, so that the change (a short stop) never comes again */ seen = slow = 0; } }
    },
  };
}
