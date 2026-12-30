// The national flag as real cloth: 3 by 2, saffron, white and green with the navy 24-spoke chakra, waving from its pole.
import * as THREE from 'three';
const U = { uT: { value: 0 }, uWet: { value: 0 } }; let mat = null, geo = null;
export const flagTime = (t) => { U.uT.value = t; }; export const flagWet = (w) => { U.uWet.value = w; };
function cloth() {
  if (mat) return; const w = 768, h = 512, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  ['#f4822a', '#fbfaf6', '#12803a'].forEach((k, i) => { x.fillStyle = k; x.fillRect(0, Math.round(i * h / 3), w, Math.ceil(h / 3)); });
  const cx = w / 2, cy = h / 2, R = h / 6 * 0.9, navy = '#0a1f7a'; x.strokeStyle = navy; x.fillStyle = navy; x.lineWidth = 7; x.beginPath(); x.arc(cx, cy, R - 4, 0, 7); x.stroke();
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, p = (r, d) => [cx + Math.cos(a + d) * r, cy + Math.sin(a + d) * r]; x.beginPath(); x.moveTo(...p(8, 0)); x.lineTo(...p(R * 0.52, 0.06)); x.lineTo(...p(R - 8, 0)); x.lineTo(...p(R * 0.52, -0.06)); x.fill(); x.beginPath(); x.arc(...p(R - 10, Math.PI / 24), 3.6, 0, 7); x.fill(); } x.beginPath(); x.arc(cx, cy, 13, 0, 7); x.fill();
  x.globalAlpha = 0.05; x.strokeStyle = '#000'; x.lineWidth = 1; for (let i = 0; i < w; i += 3) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let i = 0; i < h; i += 3) { x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } x.globalAlpha = 0.5; x.fillStyle = '#fff'; x.fillRect(0, 0, 14, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  geo = new THREE.PlaneGeometry(1.5, 1, 30, 14); geo.translate(0.75, -0.5, 0);
  mat = new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide });
  mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = `uniform float uT, uWet;
    vec3 fly(vec3 p){ float u = p.x / 1.5, v = -p.y, wind = mix(0.75 + 0.25 * sin(uT * 0.37) * sin(uT * 0.23), 0.28, uWet); float ph = u * 8.0 - uT * 4.2 + v * 1.4;
      float z = (sin(ph) * 0.1 + sin(ph * 1.9 + v * 3.0 + 1.0) * 0.035) * u * (0.6 + 0.6 * wind); float droop = (1.0 - wind) * 1.25 * u * u + 0.05 * u; float shrink = 1.0 - 0.55 * (1.0 - wind) * u;
      return vec3(p.x * shrink, p.y - droop * 0.62 + sin(ph * 0.8) * 0.02 * u, z * (1.0 + 1.4 * (1.0 - wind))); }\n` + s.vertexShader
    .replace('#include <beginnormal_vertex>', 'vec3 q0 = fly(position), qa = fly(position + vec3(0.02, 0.0, 0.0)) - q0, qb = fly(position + vec3(0.0, 0.02, 0.0)) - q0; vec3 objectNormal = normalize(cross(qa, qb));')
    .replace('#include <begin_vertex>', 'vec3 transformed = q0;'); };
}
// top: height of the top hem; s: flag height in metres
export function hangFlag(parent, x, top, z, ry = 0, s = 1.05) { cloth(); const m = new THREE.Mesh(geo, mat); m.position.set(x, top, z); m.rotation.y = ry; m.scale.setScalar(s); m.userData.live = true; m.frustumCulled = true; parent.add(m); return m; }
