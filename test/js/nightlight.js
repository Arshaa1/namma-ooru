// Real light at night. Every street lamp, open shop and lit doorway is painted once into a small light map of the village, with the
// houses standing in the way. All materials read that map, so ground, walls, people and vehicles near a lamp are lit by it:
// one texture read for each pixel, however many lamps there are.
import * as THREE from 'three';
const N = 512, X0 = -80, Z0 = -130, SX = 500, SZ = 480, data = new Uint8Array(N * N * 4);
const tex = new THREE.DataTexture(data, N, N); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
const V4 = (a, b, c, d) => new THREE.Vector4(a, b, c, d), share = (o) => { o.clone = () => o; return o; };   // one value for all materials
const BOX = share(V4(X0, Z0, 1 / SX, 1 / SZ)), K = share(V4(0, 0, 0, 0)), HEAD = share(V4(0, 0, 0, 1)); share(tex);
export const FIREGLOW = share(V4(0, 1.05, 0, 0));   // the camp fire: place and strength. A real lamp that is switched on and off would make the phone build every material anew
for (const k of ['lambert', 'phong', 'toon', 'standard', 'physical']) { const L = THREE.ShaderLib[k]; if (!L || !L.fragmentShader.includes('#include <lights_fragment_end>')) continue;
  Object.assign(L.uniforms, { nlMap: { value: tex }, nlBox: { value: BOX }, nlK: { value: K }, nlHead: { value: HEAD }, nlFire: { value: FIREGLOW } });
  L.fragmentShader = L.fragmentShader.replace('void main() {', 'uniform sampler2D nlMap; uniform vec4 nlBox, nlK, nlHead, nlFire;\nvoid main() {').replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
	if (nlK.x + nlK.w + nlFire.w > 0.001) { mat3 nlR = mat3(viewMatrix); vec3 nlW = (-vViewPosition - viewMatrix[3].xyz) * nlR, nlN = normal * nlR, nlS = vec3(0.0);
		if (nlK.x > 0.001) { vec3 nlM = texture2D(nlMap, (nlW.xz + nlN.xz * 1.5 - nlBox.xy) * nlBox.zw).rgb * nlK.xyz; nlS = (nlM.r * vec3(1.0, 0.75, 0.43) + nlM.g * vec3(1.0, 0.92, 0.76) + nlM.b * vec3(1.0, 0.7, 0.38)) * (1.0 - smoothstep(2.6, 6.4, nlW.y)) * (0.7 + 0.3 * nlN.y) * (1.0 - smoothstep(2.3, 3.0, nlW.y) * smoothstep(0.2, 0.7, nlN.y)); }
		if (nlK.w > 0.001) { vec2 nlD = nlW.xz - nlHead.xy; float nlA = dot(nlD, nlHead.zw), nlC = (nlD.x * nlHead.w - nlD.y * nlHead.z) / (0.75 + max(nlA, 0.0) * 0.3); nlS += vec3(1.0, 0.95, 0.82) * nlK.w * smoothstep(0.1, 2.2, nlA) * exp(-max(nlA, 0.0) * 0.085) * exp(-nlC * nlC) * (1.0 - smoothstep(0.9, 2.6 + nlA * 0.08, nlW.y)) * (0.55 + 0.45 * max(nlN.y, -dot(nlN.xz, nlHead.zw))); }
		if (nlFire.w > 0.001) { vec3 nlF = nlFire.xyz - nlW; float nlL = length(nlF), nlQ = max(0.0, 1.0 - nlL / 15.0); nlS += vec3(1.0, 0.25, 0.036) * nlFire.w * nlQ * nlQ / max(1.0, nlL * nlL * 0.6) * max(0.0, dot(nlN, nlF) / max(nlL, 0.01)); }
		reflectedLight.indirectDiffuse += nlS * diffuseColor.rgb; }`); }
export function createNightLight({ scene, lights, buildings, inBuilding }) {
  // lights: { x, z, r (reach), i (strength), ch (0 lamp, 1 shop, 2 door), y (height of the lamp, for the glow round it) }
  const todo = lights.slice(); let used = false, shown = 0;
  const paint = (l) => { const near = buildings.filter((b) => b.h > 1.9 && inBuilding(b, l.x, l.z, l.r) && !inBuilding(b, l.x, l.z, 0.05)), cx = SX / N, cz = SZ / N, i0 = Math.max(1, Math.floor((l.x - l.r - X0) / cx)), i1 = Math.min(N - 2, Math.ceil((l.x + l.r - X0) / cx)), j0 = Math.max(1, Math.floor((l.z - l.r - Z0) / cz)), j1 = Math.min(N - 2, Math.ceil((l.z + l.r - Z0) / cz));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = X0 + (i + 0.5) * cx, z = Z0 + (j + 0.5) * cz, dx = x - l.x, dz = z - l.z, d = Math.hypot(dx, dz); if (d >= l.r) continue; let see = 1; if (near.length) { const n = Math.ceil(d / 0.6); for (let k = 1; k < n && see; k++) { const f = k / n; if (near.some((b) => inBuilding(b, l.x + dx * f, l.z + dz * f))) see = 0; } } if (!see) continue; const q = 1 - (d / l.r) ** 2, o = (j * N + i) * 4 + l.ch; data[o] = Math.min(255, data[o] + 255 * l.i * q * q); } };
  const work = () => { const t = performance.now(); while (todo.length && performance.now() - t < 7) { paint(todo.pop()); used = true; } if (todo.length) setTimeout(work, 24); if (!todo.length || performance.now() - shown > 1200) { shown = performance.now(); tex.needsUpdate = true; } }; setTimeout(work, 300);
  // a soft glow round each lamp
  const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), g = q.createRadialGradient(32, 32, 1, 32, 32, 31); g.addColorStop(0, 'rgba(255,240,205,1)'); g.addColorStop(0.16, 'rgba(255,220,150,.55)'); g.addColorStop(0.5, 'rgba(255,190,100,.13)'); g.addColorStop(1, 'rgba(255,170,80,0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 64);
  const halos = [0, 1].map((ch) => { const P = lights.filter((l) => l.y && l.ch === ch), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P.flatMap((l) => l.at || [l.x, l.y, l.z]), 3)); const halo = new THREE.Points(geo, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), size: 2.6, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: true })); halo.userData.live = true; halo.visible = false; scene.add(halo); return halo; });
  return { K, HEAD, scene, get ready() { return !todo.length && used; },
    // n: how much night (0 to 1), shops: are they open, ride: { x, z, ry } of our vehicle or null
    set(n, shops, ride) { K.x = n * 1.05; K.y = n * (shops ? 1.1 : 0.12); K.z = n * 0.9; halos.forEach((h, k) => { h.visible = n > 0.03 && (!k || shops); h.material.opacity = n * 0.85; }); const w = ride && n > 0.25 ? 1.25 * n : 0; K.w += (w - K.w) * 0.2; if (K.w < 0.004) K.w = 0; if (ride) HEAD.set(ride.x, ride.z, Math.sin(ride.ry), Math.cos(ride.ry)); },
    off() { K.set(0, 0, 0, 0); halos.forEach((h) => { h.visible = false; }); } };
}
