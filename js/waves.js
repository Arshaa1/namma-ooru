// The water of the village: waves that roll in, break and run up the sand, the lake with its shallow edge, and how deep it is everywhere.
// The same wave is worked out in the picture (shader) and in the game (heightAt), so boats and swimmers really ride on it.
import * as THREE from 'three';
import { SEAU } from './sky.js?v=296';
import { COAST, coastZ, LAGOON, SHORE, inPoly } from './mapdata.js?v=296';
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, J = SHORE.jettyX.toFixed(1);
const phase = (x, d, t) => d / 15 + t / 7 + Math.sin(x * 0.045) * 0.16 + Math.sin(x * 0.11 + 1.7) * 0.08 + Math.sin(x * 0.021 + 0.6) * 0.2;
// height of the sea, d metres out from the edge of the sand
export function wave(x, d, t = SEAU.t.value) {
  if (d <= 0) return 0; const j = (x - SHORE.jettyX) / 9, A = 0.52 * ss(0.3, 8, d) * (1 - 0.72 * ss(13, 52, d)) * (1 - 0.72 * Math.exp(-j * j)), p = phase(x, d, t), n = Math.floor(p), u = p - n, f = 0.25 - 0.14 * ss(15, 5, d), s = 0.64 + 0.36 * Math.sin(n * 2.39 + x * 0.035);
  return A * s * (u < f ? ss(0, f, u) : Math.pow(1 - (u - f) / (1 - f), 1.7)); }
// ---- the lake: metres to its bank, from a small table that the picture uses as well ----
const BOX = { x0: -112, z0: -200, x1: 402, z1: -70 }, TW = 257, TH = 66, FAR = 24; let table = null, tex = null;
function bank() { if (table) return table; table = new Uint8Array(TW * TH); const E = []; LAGOON.forEach((a, i) => { const b = LAGOON[(i + 1) % LAGOON.length]; if (!(a[0] === b[0] && (a[0] === 400 || a[0] === -110))) E.push([a[0], a[1], b[0] - a[0], b[1] - a[1]]); });
  for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) { const x = BOX.x0 + (BOX.x1 - BOX.x0) * i / (TW - 1), z = BOX.z0 + (BOX.z1 - BOX.z0) * j / (TH - 1); let m = 1e9; for (const [ax, az, dx, dz] of E) { const u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), ex = x - ax - dx * u, ez = z - az - dz * u; m = Math.min(m, ex * ex + ez * ez); } table[j * TW + i] = inPoly(x, z, LAGOON) ? Math.min(255, Math.sqrt(m) / FAR * 255) : 0; } return table; }
export function lakeIn(x, z) { if (z > -70 || !inPoly(x, z, LAGOON)) return 0; const T = bank(), u = Math.max(0, Math.min(TW - 1.001, (x - BOX.x0) / (BOX.x1 - BOX.x0) * (TW - 1))), v = Math.max(0, Math.min(TH - 1.001, (z - BOX.z0) / (BOX.z1 - BOX.z0) * (TH - 1))), i = u | 0, j = v | 0, a = u - i, b = v - j, g = (p, q) => T[(j + q) * TW + i + p]; return ((g(0, 0) * (1 - a) + g(1, 0) * a) * (1 - b) + (g(0, 1) * (1 - a) + g(1, 1) * a) * b) / 255 * FAR; }
// metres from the edge: of the sea, or of the lake. 0 on land.
export const seaIn = (x, z) => Math.max(0, z - coastZ(x));
export const depthAt = (x, z) => (z > 100 ? Math.min(4, seaIn(x, z) * 0.2) : Math.min(4, lakeIn(x, z) * 0.3));
export const heightAt = (x, z) => (z > 100 ? 0.02 + wave(x, seaIn(x, z)) : 0.05);
// up to two swimmers: rings and white water round them (x, z, how much)
export const SWIMMERS = { value: [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 0)] };

const WAVE = `
float ph(float x, float d){ return d / 15.0 + t / 7.0 + sin(x * 0.045) * 0.16 + sin(x * 0.11 + 1.7) * 0.08 + sin(x * 0.021 + 0.6) * 0.2; }
float jet(float x){ float j = (x - ${J}) / 9.0; return 1.0 - 0.72 * exp(-j * j); }
float size(float n, float x){ return 0.64 + 0.36 * sin(n * 2.39 + x * 0.035); }
float front(float d){ return 0.25 - 0.14 * (1.0 - smoothstep(5.0, 15.0, d)); }
float wv(float x, float d){ float A = 0.52 * smoothstep(0.3, 8.0, d) * (1.0 - 0.72 * smoothstep(13.0, 52.0, d)) * jet(x), p = ph(x, d), n = floor(p), u = p - n, f = front(d); return A * size(n, x) * (u < f ? smoothstep(0.0, f, u) : pow(max(0.0, 1.0 - (u - f) / (1.0 - f)), 1.7)); }`;
const NOISE = `
float h2(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float lace(vec2 p){ float a = abs(ns(p) - 0.5), b = abs(ns(p * 2.1 + 7.0) - 0.5); return 1.0 - smoothstep(0.0, 0.13, min(a, b * 1.2)); }`;   // the net that white water leaves behind
const uni = (o) => ({ ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...SEAU, sw: SWIMMERS, lay: { value: 0 }, ...o });
const VERT = (rolls) => `uniform float lay, t; attribute float dep; varying float vD; varying vec3 vW;
#include <fog_pars_vertex>
${rolls ? WAVE : ''}
void main(){ vD = dep; vec4 w = modelMatrix * vec4(position, 1.0); ${rolls ? 'w.y += wv(w.x, dep);' : ''} vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition; gl_Position.z += lay * gl_Position.w;
#include <fog_vertex>
}`;
const END = `
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`;
// kind: 0 the sea, 1 a small pond, 2 the lake
export function waterMat(kind = 0) {
  kind = +kind; const sea = !kind, lake = kind === 2; if (lake && !tex) { tex = new THREE.DataTexture(bank(), TW, TH, THREE.RedFormat); tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.unpackAlignment = 1; tex.needsUpdate = true; }
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, fog: true, uniforms: uni(lake ? { bankT: { value: tex } } : {}), vertexShader: VERT(sea),
    fragmentShader: `uniform float t, lit, bio; uniform vec3 top, hor, dir, glit; uniform vec3 sw[2]; ${lake ? 'uniform sampler2D bankT;' : ''} varying float vD; varying vec3 vW;
#include <common>
#include <fog_pars_fragment>
${NOISE}${sea ? WAVE : ''}
void main(){
  vec3 V = cameraPosition - vW; float dist = length(V); V /= dist; vec2 p = vW.xz; float pix = length(fwidth(p)), fine = 1.0 - smoothstep(0.12, 0.6, pix), wide = 1.0 - smoothstep(0.5, 2.2, pix);   // ripples smaller than a pixel melt away, or they would sparkle
  vec2 g = vec2(0.25, 0.97) * cos(dot(p, vec2(0.25, 0.97)) * 0.9 + t * 1.3) * 0.05 + vec2(-0.55, 0.83) * cos(dot(p, vec2(-0.55, 0.83)) * 1.7 + t * 1.9) * 0.045 + vec2(0.9, 0.43) * cos(dot(p, vec2(0.9, 0.43)) * 2.9 - t * 2.3) * 0.03;
  float a = ns(p * 1.6 + t * vec2(0.5, 0.35)), b = ns(p * 1.6 + vec2(0.35, 0.0) + t * vec2(0.5, 0.35)), c = ns(p * 1.6 + vec2(0.0, 0.35) + t * vec2(0.5, 0.35)); g = g * wide + vec2(b - a, c - a) * 0.42 * fine;
  ${sea ? '' : 'float gust = smoothstep(0.35, 0.7, ns(p * 0.045 + t * vec2(0.05, 0.02))); g *= mix(0.12, 0.42, gust);'}   // on still water the wind goes over in patches
  float white = 0.0; for (int i = 0; i < 2; i++) { vec2 q = p - sw[i].xy; float r = length(q); if (sw[i].z > 0.0 && r < 6.0) { g += q / max(r, 0.05) * sin(r * 6.5 - t * 7.0) * exp(-r * 0.75) * 0.3 * sw[i].z; white += (1.0 - smoothstep(0.2, 0.95, r + ns(p * 4.0 - t) * 0.35)) * smoothstep(0.38, 0.8, ns(p * 13.0 + t * 1.9) * 0.6 + ns(p * 29.0 - t * 2.3) * 0.4) * sw[i].z * 0.85; } }
  float d = ${sea ? 'vD' : lake ? `texture2D(bankT, ((p - vec2(${BOX.x0}.0, ${BOX.z0}.0)) / vec2(${BOX.x1 - BOX.x0}.0, ${BOX.z1 - BOX.z0}.0) * vec2(${TW - 1}.0, ${TH - 1}.0) + 0.5) / vec2(${TW}.0, ${TH}.0)).r * ${FAR}.0` : '14.0'};
  ${sea ? 'float H = wv(p.x, d), dz = (wv(p.x, d + 0.3) - H) / 0.3, dx = (wv(p.x + 0.4, d) - H) / 0.4; g += vec2(dx, dz) * 1.25;' : ''}
  vec3 N = normalize(vec3(-g.x, 1.0, -g.y)); float nv = max(dot(N, V), 0.0), fr = min(0.03 + 0.97 * pow(1.0 - nv, 4.0), ${sea ? '0.62' : '0.72'});
  ${sea ? 'vec3 w = mix(vec3(0.40, 0.38, 0.25), vec3(0.03, 0.26, 0.29), smoothstep(0.0, 8.0, d)); w = mix(w, vec3(0.006, 0.075, 0.15), smoothstep(8.0, 48.0, d)); w += vec3(0.0, 0.2, 0.17) * smoothstep(0.12, 0.5, H) * smoothstep(0.03, 0.3, dz + 0.1);'
    : 'vec3 w = mix(vec3(0.30, 0.27, 0.15), vec3(0.07, 0.15, 0.09), smoothstep(0.0, 4.5, d + ns(p * 0.8) * 0.9 - 0.4)); w = mix(w, vec3(0.018, 0.08, 0.085), smoothstep(3.0, 13.0, d));'} w *= lit;
  vec3 R = reflect(-V, N); vec3 sky = mix(hor, top, pow(clamp(R.y * 1.5, 0.0, 1.0), 0.7));
  ${lake ? 'float bz = R.z < -0.05 ? (p.y + 198.0) / -R.z : 400.0, bx = p.x + R.x * bz, tr = (5.5 + 5.0 * ns(vec2(bx * 0.09, 3.0)) + 2.5 * ns(vec2(bx * 0.4, 8.0))) / max(bz, 4.0); sky = mix(mix(vec3(0.045, 0.10, 0.04), vec3(0.10, 0.17, 0.13), smoothstep(40.0, 130.0, bz)) * lit, sky, smoothstep(tr * 0.7, tr * 1.15 + 0.01, R.y));' : ''}   // palms and trees of the far bank stand in the water upside down
  vec3 col = mix(w, sky, fr); vec3 hv = normalize(V + dir); float nh = max(dot(N, hv), 0.0); col += glit * (pow(nh, 260.0) * 2.2 + pow(nh, 40.0) * 0.18);
  ${sea ? `float q = ph(p.x, d), n = floor(q), u = q - n, f = front(d), sz = size(n, p.x) * jet(p.x), brk = (1.0 - smoothstep(9.0, 17.0, d)) * smoothstep(0.2, 2.0, d) * smoothstep(0.18, 0.55, sz + 0.25 * ns(vec2(p.x * 0.14, n)));
  float t2 = mix(0.5, ns(p * 7.0 + vec2(0.0, t * 2.0)), fine), t3 = mix(0.5, ns(p * vec2(17.0, 21.0) + vec2(0.0, t * 3.0)), 1.0 - smoothstep(0.02, 0.1, pix)), tx = ns(p * vec2(1.6, 2.6) + vec2(0.0, t * 1.3)) * 0.45 + t2 * 0.33 + t3 * 0.22, roll = smoothstep(f * 0.12, f * 0.5, u) * (1.0 - smoothstep(f * 1.2, f * 2.2 + 0.05, u));
  float fo = brk * roll * smoothstep(0.26, 0.52, tx + 0.16 * smoothstep(f * 0.5, f * 0.9, u)), tail = (1.0 - smoothstep(5.0, 19.0, d)) * smoothstep(f, f + 0.12, u) * (1.0 - smoothstep(0.4, 0.95, u)) * lace(p * vec2(1.7, 2.6) + vec2(t * 0.06, 0.0)) * (0.35 + 0.65 * ns(p * 0.5)) * wide; fo = max(fo, tail * 0.6 * smoothstep(0.35, 0.8, sz));
  fo = max(fo, (1.0 - smoothstep(0.0, 1.5, d)) * smoothstep(0.25, 0.6, tx) * 0.7); fo = max(fo, smoothstep(0.86, 0.97, ns(p * 0.35 + t * 0.12)) * smoothstep(25.0, 60.0, d) * lace(p * 1.2) * 0.45 * wide);`
    : 'float fo = 0.0;'}
  fo = clamp(max(fo, white), 0.0, 0.92); col = mix(col, vec3(0.86, 0.91, 0.92) * (0.12 + lit * 0.88)${sea ? ' * (0.78 + 0.3 * tx + 0.06 * t3) * (1.0 - 0.22 * smoothstep(0.02, 0.35, dz))' : ''}, fo); ${sea ? 'col += vec3(0.02, 0.5, 0.9) * bio * brk * roll * tx * 1.6;' : ''}
  gl_FragColor = vec4(col, 1.0);` + END });
}
const strip = (off, y, step) => { const pos = [], dep = [], idx = [], n = off.length, X = [[-500, 60], [-140, 6], [-80, step], [335, step], [420, 6], [700, 60]], xs = []; for (let i = 0; i < X.length - 1; i++) for (let x = X[i][0]; x < X[i + 1][0]; x += X[i][1]) xs.push(x); xs.push(700);
  xs.forEach((x, k) => { const z = coastZ(x); off.forEach((o, i) => { pos.push(x, y, o > 150 ? 440 : z + o); dep.push(o); if (k && i < n - 1) { const a = (k - 1) * n + i, b = k * n + i; idx.push(a, a + 1, b, b, a + 1, b + 1); } }); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('dep', new THREE.Float32BufferAttribute(dep, 1)); g.setIndex(idx); g.computeBoundingSphere(); return g; };
export function makeSea() {
  const off = [0, 0.4]; for (let d = 1; d < 15; d += 0.6) off.push(d); for (let d = 15; d < 33; d += 1.6) off.push(d); off.push(36, 42, 50, 62, 80, 120, 200);
  const g = new THREE.Group(); g.userData.live = true; const sea = new THREE.Mesh(strip(off, 0.02, 2.4), waterMat(0)); sea.userData.live = true; sea.frustumCulled = false; g.add(sea);
  // the thin sheet that runs up the sand after every wave, with its lip of foam, and slides back
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true, uniforms: uni({}), vertexShader: VERT(true), fragmentShader: `uniform float t, lit, bio; uniform vec3 top, hor, dir, glit; varying float vD; varying vec3 vW;
#include <common>
#include <fog_pars_fragment>
${NOISE}${WAVE}
void main(){ vec2 p = vW.xz; float q = ph(p.x, 0.0), n = floor(q), u = q - n, up = smoothstep(0.03, 0.3, u) * (1.0 - smoothstep(0.36, 1.0, u)), s = size(n, p.x) * jet(p.x);
  float R = up * (4.9 * s + 0.35 * sin(p.x * 0.9 + n * 1.7) + 0.16 * sin(p.x * 2.3 + n)) + 0.62 + 0.32 * sin(p.x * 0.8 + 0.6 * sin(p.x * 0.23)) + 0.16 * sin(p.x * 2.1 + t * 0.25), e = vD + R; if (e < 0.0) discard;
  float pix = length(fwidth(p)), tx = ns(p * 3.4) * 0.6 + ns(p * 9.0) * 0.4, back = smoothstep(0.36, 0.6, u), lip = (1.0 - smoothstep(0.1, 0.55, e)) * mix(1.0, 0.45, back), net = lace(p * vec2(2.3, 3.4) + vec2(0.0, back * u * 1.5)) * (0.3 + 0.7 * ns(p * 0.7 + 3.0)) * smoothstep(0.0, 0.5, e) * (1.0 - smoothstep(0.35, 0.95, u)) * up * (1.0 - smoothstep(0.1, 0.4, pix));
  float foam = clamp(max(lip * smoothstep(0.2, 0.42, tx), net * 0.75), 0.0, 0.92); vec3 V = normalize(cameraPosition - vW), N = normalize(vec3((ns(p * 2.0 + t) - 0.5) * 0.12, 1.0, (ns(p * 2.0 - t + 9.0) - 0.5) * 0.12)); float fr = 0.04 + 0.8 * pow(1.0 - max(dot(N, V), 0.0), 4.0);
  vec3 sky = mix(hor, top, 0.4), film = mix(vec3(0.40, 0.38, 0.25) * lit, sky, fr) + glit * pow(max(dot(N, normalize(V + dir)), 0.0), 120.0) * 0.8; float a = clamp(0.34 + fr * 0.5 + smoothstep(-0.4, 1.2, vD) * 0.2, 0.0, 0.85) * smoothstep(0.0, 0.25, e) * (1.0 - smoothstep(0.7, 2.0, vD)); a = mix(a, 0.9, smoothstep(-2.6, 0.0, vD) * smoothstep(0.0, 1.2, e) * (1.0 - smoothstep(0.4, 2.0, vD)));
  vec3 col = mix(film, vec3(0.88, 0.92, 0.93) * (0.12 + lit * 0.88), foam) + vec3(0.02, 0.5, 0.9) * bio * lip; gl_FragColor = vec4(col, mix(a, 0.95, foam) * (1.0 - smoothstep(1.4, 2.2, vD)));` + END });
  const sheet = new THREE.Mesh(strip([-6.2, -4.8, -3.4, -2, -0.8, 0, 0.8, 1.6, 2.2], 0.035, 2.4), m); sheet.userData.live = true; sheet.renderOrder = 1; sheet.frustumCulled = false; g.add(sheet); return g;
}
