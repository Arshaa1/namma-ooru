// Sky dome, sun and moon, stars, clouds, and weather (clear / cloudy / rain / fog).
// Weather is a pure function of the clock, so both phones always see the same sky and crops grow identically.
import * as THREE from 'three';

const SLOT = 3 * 3600e3;
function hash(n) { let x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
export function weatherAt(ms) { const r = hash(Math.floor(ms / SLOT)); return r < 0.58 ? 'clear' : r < 0.8 ? 'cloudy' : r < 0.95 ? 'rain' : 'fog'; }
// milliseconds of rain between two times (rain waters the crops, so they grow 50% faster in it)
export function rainMs(t0, t1) {
  let s = 0; for (let t = Math.floor(t0 / SLOT) * SLOT, n = 0; t < t1 && n < 600; t += SLOT, n++) if (weatherAt(t + 1) === 'rain') s += Math.min(t1, t + SLOT) - Math.max(t0, t);
  return s;
}
export const weatherLabel = (w) => ({ clear: 'Clear', cloudy: 'Cloudy', rain: 'Rain', fog: 'Fog' }[w]);

const C = (h) => new THREE.Color(h);
// hour, zenith, horizon, sun light colour, sun intensity, hemisphere intensity
const KEYS = [
  [0, 0x050818, 0x16204a, 0x6677aa, 0.25, 0.62], [4.8, 0x0a1030, 0x24305c, 0x6677aa, 0.25, 0.62], [5.8, 0x3a4a86, 0xf2a86a, 0xffb37a, 0.9, 0.7], [7, 0x5a9be0, 0xcfe6f5, 0xfff0d0, 1.7, 0.95],
  [12, 0x2f7fe0, 0xbfe0f7, 0xffffff, 2.0, 1.2], [16.5, 0x4f8fd8, 0xe3dcc0, 0xfff0d0, 1.8, 1.05], [18.3, 0x3b4a88, 0xf08a5a, 0xff9a60, 1.0, 0.8], [19.4, 0x141c40, 0x4a3a66, 0x8a77aa, 0.4, 0.65], [21, 0x050818, 0x16204a, 0x6677aa, 0.25, 0.62], [24, 0x050818, 0x16204a, 0x6677aa, 0.25, 0.62],
].map(([h, a, b, c, si, hi]) => ({ h, a: C(a), b: C(b), c: C(c), si, hi }));
function keyAt(hour) {
  let i = 0; while (i < KEYS.length - 2 && hour >= KEYS[i + 1].h) i++; const A = KEYS[i], B = KEYS[i + 1], f = Math.min(1, Math.max(0, (hour - A.h) / (B.h - A.h)));
  return { a: A.a.clone().lerp(B.a, f), b: A.b.clone().lerp(B.b, f), c: A.c.clone().lerp(B.c, f), si: A.si + (B.si - A.si) * f, hi: A.hi + (B.hi - A.hi) * f };
}
function softTex(inner, outer) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, inner); g.addColorStop(1, outer); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
}
// ---- the sea: colour by depth, moving waves, the sky and the sun or moon glittering on it, foam at the shore ----
export const SEAU = { t: { value: 0 }, top: { value: C(0x3d8be0) }, hor: { value: C(0xbfe0f7) }, dir: { value: new THREE.Vector3(0, 1, 0) }, glit: { value: C(0xffffff) }, lit: { value: 1 }, bio: { value: 0 } };
export function makeSea(coast) {
  const off = [0, 1.5, 4, 9, 18, 35, 70, 200], pts = [[-500, coast[0][1]], ...coast, [700, coast[coast.length - 1][1]]], pos = [], dep = [], idx = [], n = off.length; pts.forEach(([x, z], k) => { off.forEach((o, i) => { pos.push(x, 0.02, i === n - 1 ? 440 : z + o); dep.push(o); }); if (k) for (let i = 0; i < n - 1; i++) { const a = (k - 1) * n + i, b = k * n + i; idx.push(a, a + 1, b, b, a + 1, b + 1); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('dep', new THREE.Float32BufferAttribute(dep, 1)); g.setIndex(idx); g.computeBoundingSphere();
  return new THREE.Mesh(g, waterMat());
}
export function waterMat(calm) {
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, fog: true, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...SEAU, calm: { value: calm ? 1 : 0 }, lay: { value: 0 } },
    vertexShader: `uniform float lay; attribute float dep; varying float vD; varying vec3 vW;
#include <fog_pars_vertex>
void main(){ vD = dep; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition; gl_Position.z += lay * gl_Position.w;
#include <fog_vertex>
}`,
    fragmentShader: `uniform float t, lit, bio, calm; uniform vec3 top, hor, dir, glit; varying float vD; varying vec3 vW;
#include <common>
#include <fog_pars_fragment>
float h2(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
void main(){
  vec3 V = cameraPosition - vW; float dist = length(V); V /= dist; vec2 p = vW.xz; float far = clamp(dist / 130.0, 0.0, 1.0), k = mix(1.0, 0.35, calm), pix = length(fwidth(p)), fine = 1.0 - smoothstep(0.12, 0.6, pix), wide = 1.0 - smoothstep(0.5, 2.2, pix);   // ripples smaller than a pixel melt away, or they would sparkle
  vec2 g = vec2(0.0); g += vec2(0.25, 0.97) * cos(dot(p, vec2(0.25, 0.97)) * 0.9 + t * 1.3) * 0.055; g += vec2(-0.55, 0.83) * cos(dot(p, vec2(-0.55, 0.83)) * 1.7 + t * 1.9) * 0.045; g += vec2(0.9, 0.43) * cos(dot(p, vec2(0.9, 0.43)) * 2.9 - t * 2.3) * 0.03;
  float a = ns(p * 1.6 + t * vec2(0.5, 0.35)), b = ns(p * 1.6 + vec2(0.35, 0.0) + t * vec2(0.5, 0.35)), c = ns(p * 1.6 + vec2(0.0, 0.35) + t * vec2(0.5, 0.35)); g = g * wide + vec2(b - a, c - a) * 0.42 * fine; g *= k;
  vec3 N = normalize(vec3(-g.x, 1.0, -g.y)); float nv = max(dot(N, V), 0.0), fr = 0.03 + 0.97 * pow(1.0 - nv, 4.0); fr = min(fr, 0.62);
  float d = calm > 0.5 ? 14.0 : vD; vec3 deep = calm > 0.5 ? vec3(0.03, 0.11, 0.11) : vec3(0.006, 0.075, 0.15), mid = calm > 0.5 ? deep : vec3(0.02, 0.24, 0.29), sand = vec3(0.42, 0.44, 0.33); vec3 w = mix(sand, mid, smoothstep(0.0, 9.0, d)); w = mix(w, deep, smoothstep(8.0, 48.0, d)); w *= lit;
  vec3 R = reflect(-V, N); vec3 sky = mix(hor, top, pow(clamp(R.y * 1.5, 0.0, 1.0), 0.7)); vec3 col = mix(w, sky, fr);
  vec3 H = normalize(V + dir); float s = pow(max(dot(N, H), 0.0), 260.0) * 2.2 + pow(max(dot(N, H), 0.0), 40.0) * 0.18; col += glit * s;
  if (calm < 0.5) { float q = ns(vec2(p.x * 0.12, t * 0.12)) * 3.0, line = sin(vD * 0.85 + t * 0.75 + q * 2.0), br = smoothstep(0.86, 1.0, line) * smoothstep(15.0, 3.0, vD), tex = ns(p * 3.2 + t * 0.4) * 0.6 + mix(0.5, ns(p * 8.0), 1.0 - smoothstep(0.04, 0.2, pix)) * 0.4; float fo = br * smoothstep(0.35, 0.7, tex) + smoothstep(1.6 + sin(t * 0.7 + p.x * 0.15) * 0.8, 0.0, vD) * smoothstep(0.2, 0.55, tex);
    col = mix(col, vec3(0.86, 0.91, 0.92) * (0.12 + lit * 0.88), clamp(fo, 0.0, 0.85)); col += vec3(0.02, 0.5, 0.9) * bio * br * tex * 1.3; }
  gl_FragColor = vec4(col, 1.0);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}` });
}
// the real moon: how far it is in its month (0 new, 0.5 full)
export const moonPhase = (ms) => { const p = ((ms - Date.UTC(2000, 0, 6, 18, 14)) / 86400000 / 29.530588853) % 1; return p < 0 ? p + 1 : p; };
function moonCanvas() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const base = document.createElement('canvas'); base.width = base.height = 256; const b = base.getContext('2d'); let sd = 77; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  b.beginPath(); b.arc(128, 128, 118, 0, 7); b.clip(); b.fillStyle = '#f3efe2'; b.fillRect(0, 0, 256, 256); for (const [x, y, r, a] of [[95, 85, 34, 0.3], [140, 78, 26, 0.3], [165, 100, 22, 0.28], [88, 130, 40, 0.26], [70, 105, 26, 0.24], [180, 130, 18, 0.22], [120, 165, 24, 0.14]]) { const g = b.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, `rgba(120,122,135,${a * 2})`); g.addColorStop(0.7, `rgba(130,132,142,${a * 1.5})`); g.addColorStop(1, 'rgba(130,132,142,0)'); b.fillStyle = g; b.fillRect(0, 0, 256, 256); }
  for (let k = 0; k < 60; k++) { const x = 20 + R() * 216, y = 20 + R() * 216, r = 1.5 + R() * 5; b.fillStyle = 'rgba(255,255,250,.35)'; b.beginPath(); b.arc(x, y, r, 0, 7); b.fill(); b.fillStyle = 'rgba(120,120,130,.25)'; b.beginPath(); b.arc(x + r * 0.3, y + r * 0.3, r * 0.7, 0, 7); b.fill(); }
  // lit side to the right; the sprite is turned so that it always faces the sun
  return { t, draw(p) { const x = c.getContext('2d'); x.clearRect(0, 0, 256, 256); x.drawImage(base, 0, 0); const im = x.getImageData(0, 0, 256, 256), D = im.data, k = Math.cos(p * Math.PI * 2); for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const q = (j * 256 + i) * 4; if (!D[q + 3]) continue; const yy = (j - 128) / 118, w = Math.sqrt(Math.max(0, 1 - yy * yy)), e = (i - 128) / 118 - w * k, l = Math.max(0.035, Math.min(1, e * 14 + 0.5)); D[q + 3] = Math.round(D[q + 3] * l); } x.putImageData(im, 0, 0); t.needsUpdate = true; } };
}
function cloudTex(seed) {
  // heaped puffs, white on top and grey-blue underneath
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); let sd = seed * 7919 + 11; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, puffs = [];
  for (let k = 0; k < 90; k++) { const u = R() * 2 - 1, top = (1 - u * u) * (90 + 40 * Math.sin(u * 5 + seed)), y = 190 - R() * R() * top - (R() < 0.4 ? top * 0.5 * R() : 0), r = 16 + R() * 30 * (1 - Math.abs(u) * 0.5); puffs.push([256 + u * 200, y, r]); } puffs.sort((a, b) => a[1] - b[1]);
  puffs.forEach(([px, py, r]) => { const s = Math.min(1, Math.max(0, (py - 70) / 130)), v = Math.round(255 - s * 62), g = x.createRadialGradient(px - r * 0.2, py - r * 0.3, 1, px, py, r); g.addColorStop(0, `rgba(${v},${v},${Math.min(255, v + 8)},.62)`); g.addColorStop(0.55, `rgba(${v - 6},${v - 4},${Math.min(255, v + 6)},.34)`); g.addColorStop(1, `rgba(${v - 10},${v - 6},${v},0)`); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createSky(scene, lights, camera) {
  const group = new THREE.Group(); scene.add(group);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(320, 24, 14), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: C(0x3d8be0) }, hor: { value: C(0xbfe0f7) }, dir: { value: new THREE.Vector3(0, 1, 0) }, glow: { value: C(0xffffff) }, gs: { value: 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform vec3 top, hor, dir, glow; uniform float gs; varying vec3 vP; void main(){ vec3 q = normalize(vP); float t = clamp(q.y * 1.6, 0.0, 1.0); vec3 c = mix(hor, top, pow(t, 0.7)); float d = max(dot(q, dir), 0.0), low = 1.0 - clamp(q.y * 2.2, 0.0, 1.0);
      c += glow * gs * (pow(d, 6.0) * 0.45 * low + pow(d, 40.0) * 0.5 + pow(d, 350.0) * 0.5); c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.004; gl_FragColor = vec4(max(c, 0.0), 1.0);
      #include <colorspace_fragment>
    }`,
  })); dome.renderOrder = -10; group.add(dome);
  const spr = (map, sc, add) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, toneMapped: false, fog: false, depthWrite: false, transparent: true, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); s.scale.set(sc, sc, 1); group.add(s); return s; };
  const discTex = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, '#fff'); g.addColorStop(0.86, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); };
  const sunG = spr(softTex('rgba(255,250,225,.8)', 'rgba(255,220,150,0)'), 110, true), sunS = spr(discTex(), 19), moonG = spr(softTex('rgba(205,218,255,.5)', 'rgba(190,205,255,0)'), 70, true), MC = moonCanvas(), moonS = spr(MC.t, 19); let mPh = -1; sunS.renderOrder = moonS.renderOrder = -8; sunG.renderOrder = moonG.renderOrder = -9;
  // stars of many sizes that twinkle, thicker along the Milky Way
  const NS = 1700, sp = new Float32Array(NS * 3), sz = new Float32Array(NS), sph = new Float32Array(NS), sc = new Float32Array(NS * 3), mw = new THREE.Vector3(0.55, 0.45, 0.7).normalize();
  for (let i = 0; i < NS; i++) { const v = new THREE.Vector3(); let n = 0; do { const u = Math.random() * 6.283, y = Math.random() * 0.98 + 0.02, q = Math.sqrt(1 - y * y); v.set(Math.cos(u) * q, y, Math.sin(u) * q); n++; } while (i > 750 && Math.abs(v.dot(mw)) > 0.05 + Math.random() * 0.17 && n < 60); sp.set([v.x * 300, v.y * 300, v.z * 300], i * 3); const big = i > 750 ? 0 : Math.pow(Math.random(), 9); sz[i] = i > 750 ? 0.9 + Math.random() * 0.8 : 1.3 + Math.random() * 1.1 + big * 3.4; sph[i] = Math.random() * 6.28; const w = Math.random(); sc.set(w < 0.15 ? [1, 0.82, 0.66] : w < 0.4 ? [0.76, 0.86, 1] : [1, 1, 1], i * 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('sz', new THREE.BufferAttribute(sz, 1)); sg.setAttribute('ph', new THREE.BufferAttribute(sph, 1)); sg.setAttribute('col', new THREE.BufferAttribute(sc, 3));
  const stars = new THREE.Points(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, o: { value: 1 }, pr: { value: Math.min(2, window.devicePixelRatio || 1) } },
    vertexShader: 'attribute float sz, ph; attribute vec3 col; uniform float t, pr; varying vec4 vC; void main(){ float k = 0.72 + 0.28 * sin(t * (1.5 + fract(ph) * 3.0) + ph * 7.0); vC = vec4(col, min(1.0, sz * 0.42) * k * smoothstep(0.0, 60.0, position.y)); gl_PointSize = sz * 1.35 * pr; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float o; varying vec4 vC; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vC.rgb, vC.a * o * smoothstep(1.0, 0.1, d)); }' })); stars.renderOrder = -9; group.add(stars);
  // a shooting star now and then, and the rainbow when the sun comes back after rain
  const shg = new THREE.BufferGeometry(); shg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.5, 0, 0, -0.5, 0, -34, 0, 0], 3)); shg.setAttribute('color', new THREE.Float32BufferAttribute([1, 1, 1, 1, 1, 1, 0, 0, 0], 3)); const shoot = new THREE.Mesh(shg, new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide })); shoot.visible = false; group.add(shoot); let shT = 8, shV = new THREE.Vector3(), shLife = 0;
  const bow = new THREE.Mesh(new THREE.RingGeometry(178, 214, 90, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, uniforms: { o: { value: 0 } }, vertexShader: 'varying float vR; varying float vY; void main(){ vR = length(position.xy); vec4 w = modelMatrix * vec4(position, 1.0); vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'uniform float o; varying float vR; varying float vY; vec3 hue(float h){ return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); } void main(){ float u = (vR - 188.0) / 19.0, a = smoothstep(0.0, 0.18, u) * smoothstep(1.0, 0.82, u); vec3 c = mix(vec3(1.0), hue((1.0 - clamp(u, 0.0, 1.0)) * 0.78), 0.88); gl_FragColor = vec4(c, a * o * smoothstep(-4.0, 46.0, vY)); }' })); bow.visible = false; bow.renderOrder = -7; bow.frustumCulled = false; group.add(bow);
  const cts = [1, 2, 3, 4].map(cloudTex), clouds = [];
  for (let i = 0; i < 24; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: cts[i % 4], toneMapped: false, fog: false, depthWrite: false, transparent: true })), low = i % 3 === 2, a = i * 2.39996 + Math.random() * 0.5, d = low ? 270 : 110 + Math.random() * 150; m.userData = { a, d, h: low ? 22 + Math.random() * 26 : 62 + Math.random() * 62, sp: (low ? 0.0002 : 0.0005) + Math.random() * 0.0005, sc: low ? 42 + Math.random() * 26 : 52 + Math.random() * 56, rank: i / 24 }; m.scale.set(m.userData.sc * 2.1 * (i % 2 ? 1 : -1), m.userData.sc, 1); m.renderOrder = -5; group.add(m); clouds.push(m); }
  // rain streaks around the camera
  const RN = 700, rp = new Float32Array(RN * 6), rv = []; for (let i = 0; i < RN; i++) { const x = (Math.random() - 0.5) * 36, y = Math.random() * 22, z = (Math.random() - 0.5) * 36; rv.push([x, y, z]); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  const rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: 0xb8cde0, transparent: true, opacity: 0, fog: false, depthWrite: false })); rain.frustumCulled = false; scene.add(rain);

  const st = { cloud: 0, rain: 0, fog: 0, w: 'clear' }, tmp = new THREE.Color(), grey = C(0x7d8794), dark = C(0x4b5360), warm = new THREE.Color(), moonDir = new THREE.Vector3(), vA = new THREE.Vector3(), vB = new THREE.Vector3(); let T = 0;
  function update(dt, hour, inside, now = Date.now()) {
    group.visible = !inside; rain.visible = !inside && st.rain > 0.02; const w = window.__forceRain ? 'rain' : window.__weather || weatherAt(now); st.w = w;
    const tgt = { cloud: w === 'clear' ? 0.28 : w === 'cloudy' ? 0.85 : w === 'rain' ? 1 : 0.5, rain: w === 'rain' ? 1 : 0, fog: w === 'fog' ? 1 : 0 }, k = Math.min(1, dt * 0.35);
    for (const n in tgt) st[n] += (tgt[n] - st[n]) * k;
    if (inside) return st;
    const key = keyAt(hour), a = ((hour - 6) / 12) * Math.PI, dir = new THREE.Vector3(Math.cos(a) * 0.92, Math.sin(a), 0.38).normalize(); T += dt;
    // the moon follows the sun by its age: a thin crescent stands over the sunset, the full moon rises when the sun goes down
    const ph = window.__moon ?? moonPhase(now), ma = a - ph * Math.PI * 2; moonDir.set(Math.cos(ma) * 0.92, Math.sin(ma), 0.3).normalize(); if (Math.abs(ph - mPh) > 0.004) { mPh = ph; MC.draw(ph); }
    const gray = Math.min(1, st.cloud * 0.55 + st.rain * 0.35 + st.fog * 0.5), dl = Math.max(0.05, Math.min(1, Math.sin(a) * 2.5 + 0.12)), gz = tmp.copy(grey).lerp(dark, st.rain * 0.75).multiplyScalar(dl), top = key.a.clone().lerp(gz, Math.min(0.92, gray * 0.8 + st.rain * 0.15)), hor = key.b.clone().lerp(gz.lerp(warm.copy(grey).multiplyScalar(dl), 0.5), Math.min(0.9, gray * 0.8));
    dome.material.uniforms.top.value.copy(top); dome.material.uniforms.hor.value.copy(hor); group.position.copy(camera.position);
    const dayF = Math.max(0, Math.min(1, dir.y * 4 + 0.3)), nightF = 1 - dayF, lowSun = Math.max(0, 1 - Math.abs(dir.y - 0.04) * 3.2), clear = 1 - st.cloud * 0.8;
    warm.set(0xffc27a).lerp(tmp.set(0xffffff), Math.min(1, Math.max(0, dir.y * 2.4))); const U = dome.material.uniforms; U.dir.value.copy(dir); U.glow.value.copy(warm); U.gs.value = Math.max(0, Math.min(1, dir.y * 4 + 0.9)) * (0.35 + lowSun * 0.75) * (1 - gray * 0.75) * (1 - st.rain * 0.6);
    sunS.position.copy(dir).multiplyScalar(284); sunG.position.copy(dir).multiplyScalar(282); const big = 1 + lowSun * 0.5; sunS.scale.set(19 * big, 19 * big, 1); sunS.material.color.set(0xfffbe8).lerp(tmp.set(0xffb258), lowSun * 0.9); sunG.material.color.copy(warm); sunS.visible = sunG.visible = dir.y > -0.09; sunS.material.opacity = Math.max(0, 1 - st.cloud * 1.02 - st.fog * 0.6); sunG.material.opacity = Math.max(0, Math.min(1, dir.y * 3 + 0.35)) * clear;
    const mUp = Math.max(0, Math.min(1, moonDir.y * 8 + 0.6)), full = (1 - Math.cos(ph * Math.PI * 2)) / 2; moonS.position.copy(moonDir).multiplyScalar(283); moonG.position.copy(moonDir).multiplyScalar(284); moonS.visible = moonDir.y > -0.09 && full > 0.004; moonG.visible = moonS.visible && nightF > 0.05; moonS.material.opacity = mUp * clear * (0.22 + nightF * 0.78); moonG.material.opacity = nightF * full * mUp * clear * 0.9;
    if (moonS.visible) { vA.copy(moonDir).transformDirection(camera.matrixWorldInverse); vB.copy(dir).sub(moonDir).transformDirection(camera.matrixWorldInverse); moonS.material.rotation = Math.atan2(vB.y, vB.x); }
    stars.material.uniforms.t.value = T; const so = Math.max(0, Math.min(1, (-dir.y - 0.1) * 3.6)) * (1 - st.cloud * 0.9) * (1 - st.fog) * (1 - full * mUp * 0.35) * (st.beach ? 1.15 : 0.85); stars.material.uniforms.o.value = so; stars.visible = so > 0.02;
    shT -= dt; if (shT < 0) { shT = 14 + Math.random() * 26; if (so > 0.3) { const q = Math.random() * 6.283, y = 0.45 + Math.random() * 0.3; shoot.position.set(Math.cos(q) * 200, y * 200, Math.sin(q) * 200); shV.set(-Math.sin(q), -0.45, Math.cos(q)).normalize().multiplyScalar(Math.random() < 0.5 ? 150 : -150); if (shV.y > 0) shV.y *= -1; vA.copy(shV).normalize(); vB.copy(shoot.position).normalize(); const up = new THREE.Vector3().crossVectors(vB, vA).normalize(); shoot.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(vA, up, new THREE.Vector3().crossVectors(vA, up))); shLife = 0.9; st.shot = Date.now(); } }
    shoot.visible = shLife > 0; if (shLife > 0) { shLife -= dt; shoot.position.addScaledVector(shV, dt); shoot.material.opacity = Math.min(1, shLife * 2.2) * so; }
    // rainbow: within 50 minutes after rain, opposite the sun, when the sun is not too high
    const since = now - Math.floor(now / SLOT) * SLOT, after = window.__rainbow || (w !== 'rain' && since < 50 * 60000 && weatherAt(now - SLOT) === 'rain'), bo = after && dir.y > 0.06 ? (1 - st.cloud * 0.35) * Math.min(1, dir.y * 6) * 0.5 : 0; st.bow = (st.bow || 0) + (bo - (st.bow || 0)) * Math.min(1, dt * 0.4); bow.visible = st.bow > 0.01; if (bow.visible) { vA.set(-dir.x, Math.max(-0.42, -dir.y), -Math.abs(dir.z)).normalize(); bow.position.copy(vA).multiplyScalar(205); bow.lookAt(camera.position); bow.material.uniforms.o.value = st.bow; }
    const lit = Math.max(0.1, dayF);
    clouds.forEach((m) => { const u = m.userData; u.a += u.sp * dt * 8; m.position.set(Math.cos(u.a) * u.d, u.h, Math.sin(u.a) * u.d); m.material.opacity = Math.max(0, Math.min(1, (st.cloud * 1.5 - u.rank * 1.1) * 1.4)) * 0.95; const near = Math.max(0, vA.copy(m.position).normalize().dot(dir)); tmp.set(0xffffff).lerp(dark, st.rain * 0.65 + st.cloud * 0.12).multiplyScalar(0.05 + lit * 0.95); if (lowSun > 0) tmp.lerp(warm.set(near > 0.4 ? 0xff9a58 : 0xe89aa0), lowSun * (0.35 + near * 0.5) * (1 - st.rain * 0.7)); m.material.color.copy(tmp); });
    // what the sea mirrors
    SEAU.t.value = T; SEAU.top.value.copy(top); SEAU.hor.value.copy(hor); SEAU.lit.value = Math.max(0.05, dayF) * (1 - gray * 0.3); if (dir.y > -0.02) { SEAU.dir.value.copy(dir); SEAU.glit.value.set(0xfff4d8).lerp(tmp.set(0xff9040), lowSun).multiplyScalar(clear * Math.min(1, dir.y * 5 + 0.3) * 1.4); } else { SEAU.dir.value.copy(moonDir); SEAU.glit.value.set(0xcfdcff).multiplyScalar(clear * full * mUp * 0.7); }
    // light
    const cov = 1 - st.cloud * 0.55 - st.rain * 0.15 - st.fog * 0.35; lights.sun.color.copy(key.c); lights.sun.intensity = key.si * cov; lights.hemi.intensity = key.hi * (1 - gray * 0.15);
    // thunderstorms: now and then a lightning flash lights the whole village, and thunder rolls in a moment later
    st.flash = Math.max(0, (st.flash || 0) - dt * 3.2); st.nextBolt = (st.nextBolt ?? 12) - dt;
    if (st.rain > 0.8 && !inside && st.nextBolt <= 0) { st.nextBolt = 14 + Math.random() * 30; st.flash = 1; setTimeout(() => st.onThunder && st.onThunder(), 600 + Math.random() * 1800); setTimeout(() => { st.flash = 0.7; }, 160); }
    if (st.flash > 0.02) { lights.hemi.intensity += st.flash * 2.2; lights.sun.intensity += st.flash * 0.8; }
    const sd = dir.y > 0 ? dir.clone() : moonDir.y > 0.25 ? moonDir.clone() : dir.clone().multiplyScalar(-1); lights.sun.position.copy(sd.multiplyScalar(70)).add(new THREE.Vector3(camera.position.x, 0, camera.position.z)); if (lights.sun.target) { lights.sun.target.position.set(camera.position.x, 0, camera.position.z); lights.sun.target.updateMatrixWorld(); }
    // fog follows the horizon colour; thicker in rain, thick in fog
    const near = 60 - st.rain * 35 - st.fog * 52, far = 150 - st.rain * 55 - st.fog * 100; scene.background = hor.clone(); if (!scene.fog) scene.fog = new THREE.Fog(hor, near, far); scene.fog.color.copy(hor); scene.fog.near = near; scene.fog.far = far;
    // rain
    if (rain.visible) {
      rain.material.opacity = Math.min(0.6, st.rain * 0.6); const p = rg.attributes.position.array, cx = camera.position.x, cy = camera.position.y - 8, cz = camera.position.z;
      for (let i = 0; i < RN; i++) { const r = rv[i]; r[1] -= 26 * dt; if (r[1] < 0) { r[1] += 22; r[0] = (Math.random() - 0.5) * 36; r[2] = (Math.random() - 0.5) * 36; } const x = cx + r[0], y = cy + r[1], z = cz + r[2]; p[i * 6] = x; p[i * 6 + 1] = y; p[i * 6 + 2] = z; p[i * 6 + 3] = x - 0.04; p[i * 6 + 4] = y + 0.7; p[i * 6 + 5] = z; }
      rg.attributes.position.needsUpdate = true;
    }
    return st;
  }
  return { update, state: st, group };
}
