// Butterflies of the south Indian garden. Real wing shapes, painted wings with a different underside, a furry body with feelers.
// They flutter in short bursts, glide, come down on a real flower, open and close the wings, and leave when you come too close.
import * as THREE from 'three';
import { FLOWERS } from './plants.js?v=1001';

// fore wing and hind wing outlines, root at 0,0; x goes out, y goes to the head
const FORE = [[0, 0.1], [0.3, 0.36], [0.62, 0.6], [0.88, 0.72], [0.98, 0.7], [1.0, 0.6], [0.93, 0.42], [0.86, 0.22], [0.8, 0.02], [0.6, -0.03], [0.3, -0.03], [0.02, -0.02]];
const HIND = [[0.02, 0.05], [0.3, 0.06], [0.58, 0.03], [0.74, -0.08], [0.79, -0.25], [0.74, -0.42], [0.62, -0.57], [0.46, -0.66], [0.3, -0.67], [0.16, -0.55], [0.07, -0.3], [0.0, -0.06]];
const TAIL = [[0.02, 0.05], [0.3, 0.06], [0.58, 0.03], [0.74, -0.08], [0.79, -0.25], [0.73, -0.43], [0.62, -0.57], [0.58, -0.7], [0.56, -0.86], [0.49, -0.88], [0.47, -0.7], [0.34, -0.66], [0.2, -0.56], [0.07, -0.3], [0.0, -0.06]];
const CW = 176, CH = 304, N = 7, BH = 48, X = (x) => 6 + x * 164, Y = (y) => 6 + (0.8 - y) * 170;
function smooth(P, n = 3) { const o = []; const L = P.length; for (let i = 0; i < L; i++) { const a = P[(i + L - 1) % L], b = P[i], c = P[(i + 1) % L], d = P[(i + 2) % L]; for (let k = 0; k < n; k++) { const t = k / n, f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); o.push([f(0), f(1)]); } } return o; }

// name, size (half span in metres), colours for the top, colours for the underside
const KINDS = [
  { n: 'Plain Tiger', s: 0.052, top: { f: '#d9701c', h: '#e08a2c', rim: '#1c120c', tip: 1, dots: '#fff' }, un: { f: '#e09a4a', h: '#e8c27a', rim: '#241810', tip: 1, dots: '#fff' } },
  { n: 'Blue Tiger', s: 0.056, top: { f: '#1d1a1c', h: '#1d1a1c', rays: '#a9d4e6', spots: '#c9e6f0' }, un: { f: '#4a3a2c', h: '#5a4632', rays: '#c4e2ea', spots: '#dcf0f4' } },
  { n: 'Common Mormon', s: 0.06, tail: 1, top: { f: '#17161a', h: '#17161a', band: '#f6f2e2', edge: '#e9e3cf' }, un: { f: '#2a2628', h: '#26222a', band: '#f0ead6', edge: '#e9e3cf', moons: '#c8542c' } },
  { n: 'Jezebel', s: 0.05, top: { f: '#f4f2ea', h: '#f6f3e8', veins: '#2a2826', rim: '#2a2826' }, un: { f: '#f2eee0', h: '#f2bf1e', veins: '#1c1a18', rim: '#1c1a18', moons: '#d8381c' } },
  { n: 'Lime', s: 0.054, top: { f: '#1e1a14', h: '#1e1a14', patches: '#f3e7a6', moons: '#c8451c' }, un: { f: '#f0e4ac', h: '#f3e9b8', veins: '#2a2418', moons: '#dd7a2a' } },
  { n: 'Grass Yellow', s: 0.032, top: { f: '#f7dc2a', h: '#f7e04a', rim: '#241c0c', tip: 1 }, un: { f: '#f5e25a', h: '#f3e378', freckle: '#8a6a1c' } },
  { n: 'Crimson Rose', s: 0.062, tail: 1, top: { f: '#1a1719', h: '#17141a', band2: '#efe9e2', moons: '#c41f2c' }, un: { f: '#252024', h: '#1e1a20', band2: '#efe9e2', moons: '#d62a34' } },
];
function paint() {
  const W = CW * N, H = CH * 2 + BH, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  KINDS.forEach((K, i) => { for (let side = 0; side < 2; side++) { const P = side ? K.un : K.top, ox = i * CW, oy = side * CH; g.save(); g.translate(ox, oy); g.beginPath(); g.rect(0, 0, CW, CH); g.clip(); g.fillStyle = P.h; g.fillRect(0, 0, CW, CH);
    const path = (O) => { g.beginPath(); O.forEach((p, k) => (k ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1])))); g.closePath(); };
    for (const hind of [1, 0]) { const O = smooth(hind ? (K.tail ? TAIL : HIND) : FORE, 4), root = hind ? [0.05, -0.03] : [0.02, 0.04]; g.save(); path(O); g.clip(); g.fillStyle = hind ? P.h : P.f; g.fillRect(0, 0, CW, CH);
      const gr = g.createRadialGradient(X(0), Y(0), 4, X(0), Y(0), 150); gr.addColorStop(0, 'rgba(30,18,8,.45)'); gr.addColorStop(0.3, 'rgba(30,18,8,.06)'); gr.addColorStop(1, 'rgba(255,255,255,.07)'); g.fillStyle = gr; g.fillRect(0, 0, CW, CH);
      const tips = O.filter((p) => p[0] > 0.45 || (hind && p[1] < -0.35)), ray = (p, a, b, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(X(root[0] + (p[0] - root[0]) * a), Y(root[1] + (p[1] - root[1]) * a)); g.lineTo(X(root[0] + (p[0] - root[0]) * b), Y(root[1] + (p[1] - root[1]) * b)); g.stroke(); };
      const along = tips.filter((_, k) => k % 3 === 0), at = (p, u) => [X(root[0] + (p[0] - root[0]) * u), Y(root[1] + (p[1] - root[1]) * u)], dot = (p, u, r, col, e = 1) => { const [x, y] = at(p, u); g.fillStyle = col; g.beginPath(); g.ellipse(x, y, r * e, r, Math.atan2(p[1] - root[1], root[0] - p[0]), 0, 7); g.fill(); };
      if (P.rays) { along.forEach((p, k) => { ray(p, 0.16, 0.52, hind ? 7 : 6, P.rays); if (!hind || k % 2) dot(p, 0.68, 5, P.rays, 1.5); }); tips.forEach((p, k) => { if (k % 2 === 0) dot(p, 0.9, 2.4, P.spots); }); }
      if (P.patches) { along.forEach((p, k) => { dot(p, 0.34, 7, P.patches, 1.4); dot(p, 0.58, 7.5, P.patches, 1.3); dot(p, 0.8, 4, P.patches); }); }
      if (P.band && hind) { along.forEach((p) => dot(p, 0.6, 10, P.band, 1.5)); } if (P.band && !hind) tips.forEach((p, k) => { if (k % 2 === 0 && p[1] < 0.66) dot(p, 0.95, 3, P.edge); });
      if (P.band2 && !hind) { along.forEach((p, k) => { if (p[1] > 0.05) ray(p, 0.5, 0.78, 6, P.band2); }); } if (P.band2 && hind) along.slice(2, 7).forEach((p) => dot(p, 0.5, 7, P.band2, 1.5));
      if (P.freckle) for (let k = 0; k < 14; k++) dot([R(), R() * 1.2 - 0.6], 1, 1.4, P.freckle);
      // the fine veins every wing has
      along.forEach((p) => ray(p, 0.1, 1, P.veins ? 2.6 : 1, P.veins || 'rgba(20,12,6,.38)')); if (P.veins) { const q = O.map((p) => [root[0] + (p[0] - root[0]) * 0.48, root[1] + (p[1] - root[1]) * 0.48]); path(q); g.strokeStyle = P.veins; g.lineWidth = 2; g.stroke(); }
      if (P.moons && hind) along.forEach((p) => { if (p[1] < 0) dot(p, 0.86, 5.5, P.moons, 0.7); });
      if (P.rim) { path(O); g.strokeStyle = P.rim; g.lineWidth = hind ? 13 : 12; g.stroke(); if (P.tip && !hind) { g.fillStyle = P.rim; g.beginPath(); g.moveTo(X(0.5), Y(0.75)); g.quadraticCurveTo(X(0.7), Y(0.42), X(1.1), Y(0.2)); g.lineTo(X(1.1), Y(0.9)); g.fill(); if (P.dots) { [[0.68, 0.53], [0.74, 0.47], [0.8, 0.4], [0.86, 0.34]].forEach((p, k) => { g.fillStyle = P.dots; g.beginPath(); g.ellipse(X(p[0]), Y(p[1]), 6, 3.6, 0.7, 0, 7); g.fill(); }); } } if (P.dots) tips.forEach((p, k) => { if (k % 2) dot(p, 0.955, 1.7, P.dots); }); }
      for (let k = 0; k < 260; k++) { g.fillStyle = R() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.06)'; g.fillRect(R() * CW, R() * CH, 3, 1.5); }
      g.restore(); path(O); g.strokeStyle = P.rim || 'rgba(25,16,10,.8)'; g.lineWidth = 2; g.stroke(); } g.restore(); }
    const ox = i * CW, oy = CH * 2, dark = ['#2a1a10', '#201c1c', '#1a181a', '#4a4844', '#3a3020', '#8a7a2a', '#1c1618'][i], tail = ['#c98a3c', '#6a5038', '#1e1a1e', '#d8d2c4', '#d8c880', '#d8c84a', '#b8242e'][i]; const gr = g.createLinearGradient(ox, 0, ox + CW, 0); gr.addColorStop(0, tail); gr.addColorStop(0.5, tail); gr.addColorStop(0.6, dark); gr.addColorStop(1, dark); g.fillStyle = gr; g.fillRect(ox, oy, CW, BH); for (let k = 0; k < 9; k++) { g.fillStyle = 'rgba(20,12,8,.45)'; g.fillRect(ox + 6 + k * 9, oy, 2.5, BH); } for (let k = 0; k < 5; k++) { g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(ox + 100 + k * 9, oy + 8 + (k % 2) * 20, 3, 3); } });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.flipY = false; return t;
}
// one geometry for every kind: wings bend in the shader. aW: side (-1 left, 1 right, 0 body), how far out, lag of the hind wing, tail part
function geometry() {
  const p = [], uv = [], w = [], n = [], idx = [], H = CH * 2 + BH;
  for (const s of [1, -1]) for (const hind of [0, 1]) { const O = smooth(hind ? HIND : FORE, 2), b = p.length / 3, c = hind ? [0.4, -0.27] : [0.55, 0.26], add = (q) => { const x = Math.max(0, q[0]); p.push(x, (hind ? -0.012 : 0.004) + 0.035 * Math.sin(Math.min(1, x) * 3), q[1]); uv.push(X(x) / CW, Y(q[1]) / H); w.push(s, x, hind, 0); n.push(0, 1, 0); }; add(c); O.forEach(add); for (let k = 0; k < O.length; k++) { const a = b + 1 + k, d = b + 1 + (k + 1) % O.length; if (s > 0) idx.push(b, a, d); else idx.push(b, d, a); } }
  const tube = (P, rad) => { const m = 6, b = p.length / 3; P.forEach(([x, y, z], k) => { for (let j = 0; j < m; j++) { const a = j / m * 6.2832; p.push(x + Math.cos(a) * rad[k], y + Math.sin(a) * rad[k], z); n.push(Math.cos(a), Math.sin(a), 0); uv.push(0.02 + 0.96 * Math.max(0, Math.min(1, (z + 0.62) / 1.0)), (CH * 2 + 6 + (BH - 12) * j / m) / H); w.push(0, 0, 0, 0); } }); for (let k = 0; k < P.length - 1; k++) for (let j = 0; j < m; j++) { const a = b + k * m + j, c = b + k * m + (j + 1) % m, d = a + m, e = c + m; idx.push(a, d, c, c, d, e); } };
  tube([[0, -0.05, -0.62], [0, -0.035, -0.5], [0, -0.015, -0.3], [0, 0, -0.1], [0, 0.012, 0.0], [0, 0.015, 0.14], [0, 0.01, 0.24], [0, 0.008, 0.27], [0, 0.008, 0.33], [0, 0.0, 0.38]], [0.006, 0.036, 0.048, 0.036, 0.058, 0.066, 0.046, 0.03, 0.042, 0.008]);
  for (const s of [-1, 1]) { tube([[s * 0.015, 0.03, 0.35], [s * 0.09, 0.1, 0.55], [s * 0.17, 0.15, 0.74]], [0.006, 0.005, 0.005]); tube([[s * 0.165, 0.147, 0.73], [s * 0.18, 0.155, 0.77], [s * 0.188, 0.16, 0.8]], [0.006, 0.014, 0.004]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aW', new THREE.Float32BufferAttribute(w, 4)); g.setIndex(idx); return g;
}
export function createButterflies(scene, count = 22) {
  const geo = geometry(), inst = new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3); inst.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aF', inst);   // wing angle, speed of the wing, kind
  const mat = new THREE.MeshLambertMaterial({ map: paint(), side: THREE.DoubleSide, emissive: 0x111111 });
  mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aW;attribute vec3 aF;varying float vK;varying float vWing;').replace('#include <beginnormal_vertex>', `float wa=aF.x*(1.0-aW.z*0.12)-aF.y*0.16*aW.y*aW.y-aF.y*aW.z*0.12;vec3 objectNormal=normal;if(aW.x!=0.0)objectNormal=vec3(-aW.x*sin(wa),cos(wa),0.0);vK=aF.z;vWing=abs(aW.x);`)
      .replace('#include <begin_vertex>', `vec3 transformed=position;if(aW.x!=0.0){float d=position.x,h=position.y;transformed=vec3(aW.x*(d*cos(wa)-h*sin(wa)+0.03),d*sin(wa)+h*cos(wa)+0.02,position.z);}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vK;varying float vWing;').replace('#include <map_fragment>', `vec2 bu=vec2((clamp(vMapUv.x,0.01,0.99)+floor(vK+0.5))/${N}.0,vMapUv.y+((vWing>0.5&&!gl_FrontFacing)?${(CH / (CH * 2 + BH)).toFixed(5)}:0.0));vec4 bt=texture2D(map,bu);diffuseColor*=vec4(bt.rgb,1.0);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance=diffuseColor.rgb*(vWing>0.5?0.2:0.05)*uDay;').replace('void main() {', 'uniform float uDay;\nvoid main() {'); s.uniforms.uDay = uDay;
  };
  const uDay = { value: 1 }, mesh = new THREE.InstancedMesh(geo, mat, count); mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.userData.live = true; mesh.count = 0; mesh.name = 'butterflies'; scene.add(mesh);
  const list = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), P = new THREE.Vector3(), V3 = new THREE.Vector3(), rnd = (a, b) => a + Math.random() * (b - a); let sites = null, near = [], nearT = 0, seenV = 0;
  const wake = () => { const w = new THREE.Vector3(); sites = FLOWERS.map((f) => { f.parent.updateWorldMatrix(true, false); w.set(f.q[0], (f.q[1] || 0), f.q[2]).applyMatrix4(f.parent.matrixWorld); return { x: w.x, y: w.y + f.h, z: w.z, r: f.r, used: 0 }; }); };
  const goto_ = (b) => { if (b.f) b.f.used = 0; const free = near.filter((f) => !f.used && f !== b.f), c = free.sort((p, q) => Math.hypot(p.x - b.x, p.z - b.z) - Math.hypot(q.x - b.x, q.z - b.z)), f = c[Math.floor(Math.random() ** 1.6 * Math.min(14, c.length))]; b.f = f || null; if (f) { f.used = 1; const a = Math.random() * 6.28; b.tx = f.x + Math.cos(a) * f.r; b.tz = f.z + Math.sin(a) * f.r; b.ty = f.y; } b.st = 'fly'; b.t = 0; b.wander = rnd(0.5, 3.5); };
  function spawn(b, first) { if (!near.length) return false; const f = near[Math.floor(Math.random() * near.length)]; Object.assign(b, { x: f.x + rnd(-1.5, 1.5), y: f.y + rnd(0.3, 1.4), z: f.z + rnd(-1.5, 1.5), vx: 0, vy: 0, vz: 0, ry: Math.random() * 6.28, ph: Math.random() * 6, hz: 1, glide: 0, alive: 1, roll: 0, k: Math.floor(Math.random() * N), f: null, wa: 0, wv: 0 }); b.s = KINDS[b.k].s * rnd(1.3, 1.6); goto_(b); return true; }
  function update(dt, t, c) { // c: x, z of the player, hour, rain, on
    if (!sites || seenV !== (FLOWERS.v || 0)) { if (!FLOWERS.length) return; wake(); seenV = FLOWERS.v || 0; } nearT -= dt; if (nearT <= 0) { nearT = 1.2; near = c.on ? sites.filter((f) => Math.abs(f.x - c.x) < 17 && Math.abs(f.z - c.z) < 17) : []; }
    const day = c.hour > 6.3 && c.hour < 18.3 && c.rain < 0.15 && c.on, want = day ? Math.min(count, Math.ceil(near.length / 3)) : 0; uDay.value = Math.max(0.15, Math.min(1, Math.sin((c.hour - 6) / 12.5 * Math.PI) * 1.4)); while (list.length < count) list.push({ alive: 0 });
    let n = 0, live = 0; for (const b of list) { if (b.alive && (Math.hypot(b.x - c.x, b.z - c.z) > 24 || !c.on)) { b.alive = 0; if (b.f) b.f.used = 0; } if (b.alive) live++; }
    for (const b of list) {
      if (!b.alive) { if (live < want && spawn(b)) live++; else continue; } b.t += dt; const pd = Math.hypot(b.x - c.x, b.z - c.z);
      if (b.st === 'sit') { // on the flower: wings closed, now and then slowly opened to the sun
        b.o = 0.5 + 0.5 * Math.sin(b.t * b.slow + b.ph); const e = b.bask ? 0.25 + 1.1 * Math.pow(b.o, 1.5) : 1.42 - 0.85 * Math.pow(b.o, 8); b.wa += (e - b.wa) * Math.min(1, dt * 7); b.wv = 0; b.y = b.ty + 0.012; b.pitch += (-0.12 - b.pitch) * Math.min(1, dt * 5); b.roll *= 0.9; if (b.t > b.stay || pd < 0.9 || !day) { b.vy = 1.1; goto_(b); b.wander = pd < 0.9 ? 3 : b.wander; }
      } else {
        let tx = b.tx, ty = b.ty, tz = b.tz; const far = Math.hypot(tx - b.x, tz - b.z); if (!b.f || b.t < b.wander) { const a = b.ph + b.t * 1.1; tx = (b.f ? b.tx : b.x) + Math.cos(a) * 2.4; tz = (b.f ? b.tz : b.z) + Math.sin(a * 1.3) * 2.4; ty = (b.f ? b.ty : 1) + 0.7 + 0.5 * Math.sin(a * 2.1); } else if (far > 0.35) ty += Math.min(0.55, far * 0.4);
        if (!day) ty = 5; const dx = tx - b.x, dy = ty - b.y, dz = tz - b.z, l = Math.hypot(dx, dy, dz) || 1, sp = b.f && b.t > b.wander ? Math.min(1.5, 0.35 + l * 1.5) : 1.45, jit = l < 0.3 && b.t > b.wander ? 0.4 : 4.2;
        b.jt = (b.jt || 0) - dt; if (b.jt <= 0) { b.jt = rnd(0.08, 0.24); b.jx = rnd(-1, 1); b.jy = rnd(-0.8, 1); b.jz = rnd(-1, 1); if (b.glide > 0) b.glide = 0; else if (Math.random() < 0.13 && l > 1) b.glide = 1, b.jt = rnd(0.2, 0.45); }
        const k = Math.min(1, dt * 4.5); b.vx += (dx / l * sp - b.vx) * k + b.jx * jit * dt; b.vy += (dy / l * sp - b.vy) * k + (b.glide ? -1.2 : b.jy * jit) * dt; b.vz += (dz / l * sp - b.vz) * k + b.jz * jit * dt; if (pd < 1.1) { b.vx += (b.x - c.x) / pd * 6 * dt; b.vz += (b.z - c.z) / pd * 6 * dt; }
        b.ph += dt * (b.k === 5 ? 78 : 58) * (b.glide ? 0 : 1); const fl = Math.sin(b.ph); if (b.glide) { b.wa += (0.32 - b.wa) * Math.min(1, dt * 14); b.wv = 0; } else { b.wa = 0.42 + 0.95 * fl; b.wv = Math.cos(b.ph); } b.x += b.vx * dt; b.y += b.vy * dt + (b.glide ? 0 : -Math.cos(b.ph) * 0.35 * dt); b.z += b.vz * dt; b.y = Math.max(0.12, b.y);
        const h = Math.atan2(b.vx, b.vz), d = Math.atan2(Math.sin(h - b.ry), Math.cos(h - b.ry)); if (Math.hypot(b.vx, b.vz) > 0.12) { b.ry += d * Math.min(1, dt * 7); b.roll += (Math.max(-0.6, Math.min(0.6, -d * 0.9)) - b.roll) * Math.min(1, dt * 6); } b.pitch = (b.pitch ?? 0) + (-0.32 - (b.pitch ?? 0)) * Math.min(1, dt * 5);
        if (day && b.f && b.t > b.wander && l < 0.045) { b.st = 'sit'; b.t = 0; b.x = b.tx; b.z = b.tz; b.stay = rnd(4, 13); b.slow = rnd(0.9, 1.9); b.bask = Math.random() < 0.55; } else if (b.t > 14) goto_(b); if (!day && b.y > 4.2) { b.alive = 0; if (b.f) b.f.used = 0; }
      }
      E.set(b.pitch || 0, b.ry, b.roll || 0); Q.setFromEuler(E); P.set(b.x, b.y, b.z); V3.setScalar(b.s); M.compose(P, Q, V3); mesh.setMatrixAt(n, M); inst.setXYZ(n, b.wa, b.wv, b.k); n++;
    }
    mesh.count = n; mesh.visible = n > 0; if (n) { mesh.instanceMatrix.needsUpdate = true; inst.needsUpdate = true; }
  }
  return { update, list, mesh, KINDS };
}
