// Procedural surface weathering for flat-colour materials: grain, blotches, rain streaks, grime near the ground, trunk rings.
// It works from world position, so big walls and small props get the same texture density, and it needs no image files.
import * as THREE from 'three';
export function grit(m, o = {}) {
  const k = 'grit' + (o.s || 1) + '_' + (o.k || 0.3) + '_' + (o.grime ? 1 : 0) + '_' + (o.rings ? 1 : 0) + '_' + (o.streak ? 1 : 0);
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uS = { value: o.s || 1.2 }; sh.uniforms.uK = { value: o.k || 0.3 };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vec4 gw = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n gw = instanceMatrix * gw;\n#endif\n vWP = (modelMatrix * gw).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vWP; uniform float uS; uniform float uK;
float gh(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(gh(i), gh(i + vec3(1,0,0)), f.x), mix(gh(i + vec3(0,1,0)), gh(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(gh(i + vec3(0,0,1)), gh(i + vec3(1,0,1)), f.x), mix(gh(i + vec3(0,1,1)), gh(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
 float n1 = vn(vWP * uS), n2 = vn(vWP * uS * 4.1 + 7.0), n3 = vn(vWP * uS * 0.25 + 3.0);
 float g = 0.55 * n1 + 0.3 * n2 + 0.45 * n3;
 diffuseColor.rgb *= 1.0 - uK + uK * 1.7 * g;
 ${o.streak ? 'diffuseColor.rgb *= 0.9 + 0.2 * vn(vec3(vWP.x * 2.2, vWP.y * 0.12, vWP.z * 2.2));' : ''}
 ${o.grime ? 'diffuseColor.rgb *= mix(0.72, 1.0, smoothstep(0.0, 1.3, vWP.y));' : ''}
 ${o.rings ? 'diffuseColor.rgb *= 0.74 + 0.26 * smoothstep(0.1, 0.5, abs(fract(vWP.y * 2.6) - 0.5) * 2.0);' : ''}`);
  };
  m.customProgramCacheKey = () => k; return m;
}

// Interlock paving: red, grey and buff concrete pavers in a running bond with thin joints, drawn from world position so no image file is needed.
export function paver(m) {
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vWP;
float ph(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
 vec2 pq = vec2(vWP.x / 0.22, vWP.z / 0.11); float prow = floor(pq.y); pq.x += mod(prow, 2.0) * 0.5; vec2 pc = floor(pq), pf = fract(pq);
 float pr = ph(pc); vec3 pcol = pr < 0.55 ? vec3(0.66, 0.30, 0.24) : (pr < 0.82 ? vec3(0.50, 0.46, 0.44) : vec3(0.74, 0.58, 0.42));
 pcol *= 0.88 + 0.24 * ph(pc + 7.0); float jt = step(pf.x, 0.05) + step(pf.y, 0.09); diffuseColor.rgb = mix(pcol, vec3(0.32, 0.28, 0.25), clamp(jt, 0.0, 1.0));`);
  };
  m.customProgramCacheKey = () => 'paver'; return m;
}

// ---- the ground underfoot: sand, earth and asphalt from one small picture made here ----
// R grain, G soft clouds, B little stones with a light and a dark side, A cracks. It tiles without a seam; three sizes laid over each other hide the repeat.
let GT = null;
function groundTex() {
  if (GT) return GT; const N = 512, d = new Uint8Array(N * N * 4); let s = 4711; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const lat = (n) => { const a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = R(); return (x, y) => { const X = x * n / N, Y = y * n / N, i = Math.floor(X), j = Math.floor(Y); let u = X - i, v = Y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const q = (p, r) => a[((p % n) + n) % n + (((r % n) + n) % n) * n]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; }; };
  const c1 = lat(4), c2 = lat(9), c3 = lat(23), g1 = lat(128), g2 = lat(256), stone = new Float32Array(N * N).fill(0.5), crack = new Float32Array(N * N);
  for (let k = 0; k < 520; k++) { const cx = R() * N, cy = R() * N, r = 1.4 + R() * R() * 6.5, e = 0.65 + R() * 0.35, an = R() * 3.14, ca = Math.cos(an), sa = Math.sin(an), tone = (R() - 0.45) * 0.3; for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) { const u = (x * ca + y * sa) / r, v = (-x * sa + y * ca) / (r * e), q = u * u + v * v; const i = ((Math.floor(cx) + x) % N + N) % N + (((Math.floor(cy) + y) % N + N) % N) * N; if (q < 1) stone[i] = 0.5 + tone + (-(x + y) / r) * 0.2 * Math.sqrt(q); else if (q < 2.2 && x + y > 0 && stone[i] === 0.5) stone[i] = 0.36; } }
  for (let k = 0; k < 13; k++) { let x = R() * N, y = R() * N, a = R() * 6.28; const L = 120 + R() * 260; for (let i = 0; i < L; i++) { a += (R() - 0.5) * 0.34; x += Math.cos(a); y += Math.sin(a); const w = 0.7 + 0.5 * R(); for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const j = ((Math.floor(x) + u) % N + N) % N + (((Math.floor(y) + v) % N + N) % N) * N; crack[j] = Math.max(crack[j], Math.max(0, w - Math.hypot(u, v) * 0.6)); } if (R() < 0.02) a += R() < 0.5 ? 0.9 : -0.9; } }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; d[i * 4] = 255 * Math.min(1, 0.4 * g1(x, y) + 0.3 * g2(x, y) + 0.3 * R()); d[i * 4 + 1] = 255 * (0.5 * c1(x, y) + 0.32 * c2(x, y) + 0.18 * c3(x, y)); d[i * 4 + 2] = 255 * Math.max(0, Math.min(1, stone[i])); d[i * 4 + 3] = 255 * Math.min(1, crack[i]); }
  GT = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); GT.wrapS = GT.wrapT = THREE.RepeatWrapping; GT.minFilter = THREE.LinearMipmapLinearFilter; GT.magFilter = THREE.LinearFilter; GT.generateMipmaps = true; GT.anisotropy = 4; GT.needsUpdate = true; return GT;
}
// kind: 'sand' open ground, 'beach' clean sand, 'dust' the sand that creeps over the road edge (needs aE: across -1..1, along 0..1), 'road'
export function earth(m, kind = 'sand') {
  const dust = kind === 'dust' || kind === 'slab', slab = kind === 'slab', lawn = kind === 'lawn', road = kind === 'road';
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uG = { value: groundTex() };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec2 vG;${dust ? 'attribute vec2 aE;varying vec2 vE;' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n vG = (modelMatrix * vec4(transformed, 1.0)).xz;${dust ? ' vE = aE;' : ''}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); vec3 nonPerturbedNormal = normal;');   // the ground always looks up
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vG; uniform sampler2D uG;${dust ? 'varying vec2 vE;' : ''}`).replace('#include <color_fragment>', `#include <color_fragment>
 { vec4 a = texture2D(uG, vG * 0.37), b = texture2D(uG, mat2(0.8, 0.6, -0.6, 0.8) * vG * 0.113 + 0.31), c = texture2D(uG, vG * 0.0193 + 0.7); vec3 k = diffuseColor.rgb;
 ${road ? `
   float old = smoothstep(0.42, 0.62, c.g), pat = smoothstep(0.605, 0.625, b.g);
   k *= mix(0.74, 0.98, old) * (0.72 + 0.56 * a.r); k *= 1.0 + (a.b - 0.5) * 0.9; k = mix(k, k * vec3(0.66, 0.67, 0.7), pat * 0.75);
   float cr = texture2D(uG, mat2(0.6, -0.8, 0.8, 0.6) * vG * 0.16).a * (1.0 - pat) * smoothstep(0.35, 0.6, b.g + 0.25 * old); k *= 1.0 - 0.62 * cr;
   k = mix(k, vec3(0.42, 0.36, 0.26) * (0.7 + 0.5 * a.r), 0.16 * smoothstep(0.5, 0.72, 1.0 - c.g + 0.25 * b.r - 0.12));` : lawn ? `
   vec4 e = texture2D(uG, vG * vec2(1.13, 0.61)); k *= 0.8 * (0.5 + 0.55 * a.r + 0.42 * e.r) * (0.8 + 0.42 * c.g); k = mix(k, k * vec3(1.38, 1.1, 0.72), 0.7 * smoothstep(0.5, 0.7, b.g * 0.6 + c.g * 0.42)); k = mix(k, vec3(0.56, 0.44, 0.26) * (0.6 + 0.5 * a.r), 0.55 * smoothstep(0.66, 0.74, b.g + (a.r - 0.5) * 0.12));
   k = mix(vec3(dot(k, vec3(0.3, 0.59, 0.11))) * vec3(1.12, 1.0, 0.62), k, 0.6);` : slab ? `
   vec2 q = vE / 1.8, f = abs(fract(q) - 0.5); float jo = smoothstep(0.482, 0.492, max(f.x, f.y)), h = fract(sin(dot(floor(q), vec2(12.9, 78.2))) * 43758.5); k *= 0.82 * (0.84 + 0.26 * a.r) * (0.92 + 0.13 * h) * (0.78 + 0.4 * c.g); k *= 1.0 - 0.45 * jo; k *= 1.0 - 0.5 * texture2D(uG, vG * 0.13 + 0.4).a * smoothstep(0.5, 0.6, b.g);
   float ed = min(5.4 - abs(vE.x), min(11.0 - vE.y, vE.y - 3.2)), sd = smoothstep(0.75, 0.0, ed + (b.g - 0.5) * 1.6 + (a.r - 0.5) * 0.5); k = mix(k, vec3(0.61, 0.50, 0.27) * (0.76 + 0.44 * a.r) * 0.86, sd);` : `
   k *= 0.78 * (0.76 + 0.44 * a.r) * mix(vec3(0.86, 0.84, 0.8), vec3(1.1, 1.08, 1.03), c.g * 0.6 + b.g * 0.4);
   ${kind === 'beach' ? 'k *= 1.06; k *= 1.0 + (a.b - 0.5) * 0.35;' : `k = mix(k, k * vec3(1.03, 0.86, 0.7), 0.55 * smoothstep(0.5, 0.68, texture2D(uG, vG * 0.0127 + 0.2).g));
   k *= 1.0 + (a.b - 0.5) * (0.35 + 1.1 * smoothstep(0.45, 0.62, b.g)); k *= 0.93 + 0.07 * smoothstep(0.35, 0.5, b.g);`}`}
   diffuseColor.rgb = k;
 ${kind === 'dust' ? 'float ra = b.g * 1.1 + (a.g - 0.5) * 0.35 + (a.r - 0.5) * 0.45; diffuseColor.a *= smoothstep(-0.12, 0.2, vE.x * 0.9 + (ra - 0.52) * 1.5) * (1.0 - smoothstep(0.5, 1.0, vE.x)) * vE.y;' : ''} }`);
  };
  m.customProgramCacheKey = () => 'earth-' + kind; return m;
}
