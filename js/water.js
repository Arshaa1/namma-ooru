// Running water: a tap with splashes, and the shower with its frosted glass. Both move by themselves while they are shown and cost nothing while they are hidden.
import * as THREE from 'three';
const M = new THREE.Matrix4(), P = new THREE.Vector3(), S = new THREE.Vector3(), Q = new THREE.Quaternion(), rnd = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }, now = () => performance.now() / 1000;
let drop, wat; const mats = () => { drop = drop || new THREE.SphereGeometry(1, 6, 5); wat = wat || new THREE.MeshStandardMaterial({ color: 0xb9e0f2, roughness: 0.05, transparent: true, opacity: 0.86, emissive: 0x4f8aa6, emissiveIntensity: 0.4, depthWrite: false }); };
// put(x, y, z, bottom): water from the mouth of the tap down to the bowl; hands in between break the stream
export function makeTap(scene) {
  mats(); const g = new THREE.Group(), st = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.8, 1, 10, 6, true), wat), N = 48, W = new THREE.InstancedMesh(drop, wat, N); W.frustumCulled = false; W.instanceMatrix.setUsage(THREE.DynamicDrawUsage); st.geometry.translate(0, -0.5, 0); g.add(st, W); g.visible = false; scene.add(g); let H = 0.2, hands = 0.09;
  W.onBeforeRender = () => { const t = now(); st.scale.set(0.0105 + 0.0009 * Math.sin(t * 31), hands, 0.0105 + 0.0007 * Math.cos(t * 27));
    for (let i = 0; i < N; i++) { const low = i % 3 > 0, u = (t * (low ? 3.2 : 2.6) + rnd(i, 1)) % 1, a = rnd(i, 2) * 6.283, r = low ? 0.02 + 0.03 * rnd(i, 3) : 0.012 + 0.075 * rnd(i, 3) * u, y = low ? -hands - (H - hands) * u * u : -hands + 0.045 * Math.sin(u * 3.1) * rnd(i, 4) - 0.05 * u; W.setMatrixAt(i, M.compose(P.set(Math.cos(a) * r, y, Math.sin(a) * r), Q, S.set(0.005, low ? 0.018 : 0.0055, 0.005))); } W.instanceMatrix.needsUpdate = true; };
  return { g, put(x, y, z, bottom) { g.position.set(x, y, z); H = Math.max(0.1, y - bottom); hands = Math.min(H * 0.62, 0.115); g.visible = true; }, off() { g.visible = false; } };
}
function frost() { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = 'rgba(226,238,237,0.8)'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) { x.fillStyle = 'rgba(' + (rnd(i, 1) > 0.5 ? '255,255,255' : '196,214,214') + ',' + (0.1 + 0.16 * rnd(i, 2)).toFixed(2) + ')'; x.beginPath(); x.arc(rnd(i, 3) * 256, rnd(i, 4) * 256, 0.6 + 2.2 * rnd(i, 5), 0, 7); x.fill(); }
  for (let i = 0; i < 26; i++) { const a = rnd(i, 6) * 256, b = rnd(i, 7) * 200, h = 20 + 60 * rnd(i, 8), q = x.createLinearGradient(0, b, 0, b + h); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(255,255,255,.4)'); x.fillStyle = q; x.fillRect(a, b, 1.6, h); x.beginPath(); x.arc(a + 0.8, b + h, 2, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function shade() { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'), blob = (a, b, r, k, sy) => { x.save(); x.translate(a, b); x.scale(1, sy); const q = x.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, 'rgba(92,76,68,' + k + ')'); q.addColorStop(1, 'rgba(92,76,68,0)'); x.fillStyle = q; x.fillRect(-r, -r, 2 * r, 2 * r); x.restore(); };
  blob(32, 20, 14, 0.75, 1.1); for (let k = 0; k < 6; k++) blob(32, 42 + k * 14, 21 - k * 0.8, 0.55, 1.1); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
// a frosted box round the shower. Behind it: falling water and only a soft shadow of somebody. head = [x, y, z] of the shower rose
export function makeShower({ x0, x1, z0, z1, h = 2.12, y0 = 0.09, head }) {
  mats(); const g = new THREE.Group(), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, tex = frost(), glass = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.55, depthWrite: false });
  const box = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, h, z1 - z0), glass); box.position.set(cx, y0 + h / 2, cz); box.renderOrder = 6; g.add(box);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: shade(), transparent: true, depthWrite: false, opacity: 0.5 })); sp.position.set(head[0], y0 + 0.86, cz); sp.renderOrder = 8; g.add(sp);
  const N = 110, W = new THREE.InstancedMesh(drop, wat, N); W.frustumCulled = false; W.instanceMatrix.setUsage(THREE.DynamicDrawUsage); W.renderOrder = 5; g.add(W);
  // the same water runs down on the outside of the glass as a few beads, so that it can be seen
  const B = new THREE.InstancedMesh(drop, wat, 46); B.frustumCulled = false; B.instanceMatrix.setUsage(THREE.DynamicDrawUsage); B.renderOrder = 7; g.add(B);
  W.onBeforeRender = () => { const t = now(); sp.position.x = head[0] + 0.05 * Math.sin(t * 0.9); sp.scale.set(0.95 + 0.05 * Math.sin(t * 1.7), 1.8 + 0.03 * Math.sin(t * 2.3), 1);
    for (let i = 0; i < N; i++) { const u = (t * 1.9 + rnd(i, 1)) % 1, a = rnd(i, 2) * 6.283, r = Math.sqrt(rnd(i, 3)) * (0.1 + 0.26 * u), y = head[1] - (head[1] - y0) * u * (0.45 + 0.55 * u); W.setMatrixAt(i, M.compose(P.set(head[0] + Math.cos(a) * r, y, head[2] + Math.sin(a) * r), Q, S.set(0.004, 0.035 + 0.03 * u, 0.004))); }
    for (let i = 0; i < 46; i++) { const w = 0.05 + 0.12 * rnd(i, 1), n = t * w + rnd(i, 2), u = n % 1, k = rnd(i + Math.floor(n) * 7, 3), f = i % 2; B.setMatrixAt(i, M.compose(f ? P.set(x0 + (x1 - x0) * k, y0 + h * (1 - u), z1 + 0.004) : P.set(cx < 0 ? x1 + 0.004 : x0 - 0.004, y0 + h * (1 - u), z0 + (z1 - z0) * k), Q, S.set(0.0045, 0.009, 0.0045))); }
    W.instanceMatrix.needsUpdate = B.instanceMatrix.needsUpdate = true; };
  g.visible = false; g.userData.curtain = true; return g;
}
