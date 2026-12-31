// The shape of the face: one smooth change of the space round the head. Skin, eyes, eyebrows, beard and hair all go through the same change, so they stay together.
import * as THREE from 'three';
import { skinZones, skinOil } from './living.js?v=306';
import { topology, weldPoints, weldNormals } from './bodyfit.js?v=306';
import { herNeck } from './hersoft.js?v=306';
import { loadEars, hideOldEars, earShape, earJaw } from './herear.js?v=306';
import { grownFace, restLid, noseLine, noseFlat, EYE_STEP, neckSoft, neckWeight } from './herface.js?v=306';

// every part from -1 to 1, 0 is the face as it was made
export const FACE_PARTS = [['w', 'Face', 'Narrow', 'Wide'], ['fw', 'Forehead', 'Narrow', 'Wide'], ['l', 'Length', 'Short', 'Long'], ['c', 'Cheeks', 'Thin', 'Full'], ['j', 'Jaw', 'Narrow', 'Wide'], ['h', 'Chin', 'Small', 'Long'], ['cw', 'Chin width', 'Pointed', 'Broad'], ['n', 'Nose', 'Small', 'Big'], ['nb', 'Nose bridge', 'Thin', 'Broad'], ['nw', 'Nose width', 'Narrow', 'Wide'], ['nt', 'Nose tip', 'Fine', 'Round'], ['li', 'Lips', 'Thin', 'Full'], ['mw', 'Mouth', 'Small', 'Wide'], ['s', 'Smile', 'None', 'More'], ['e', 'Eyes', 'Small', 'Big'], ['eh', 'Eye opening', 'Soft', 'Open'], ['es', 'Eye distance', 'Close', 'Apart'], ['b', 'Eyebrows', 'Thin', 'Thick'], ['bt', 'Brow shape', 'Straight', 'Curved'], ['by', 'Brow height', 'Low', 'High']];
const KEYS = FACE_PARTS.map((p) => p[0]), F = (o) => o;
export const FACES = {
  m: [F({}), F({ w: 0.5, l: -0.3, c: 0.6, h: -0.2, nw: 0.3, li: 0.1, s: 0.2, e: 0.1 }), F({ w: -0.5, l: 0.6, c: -0.3, j: -0.2, h: 0.2, n: 0.3, nw: -0.2 }), F({ w: 0.2, j: 0.9, h: 0.3, c: -0.3, n: 0.2, nw: 0.2, mw: 0.3, b: 0.3 }), F({ w: -0.1, l: -0.2, c: 0.2, j: -0.3, h: -0.2, n: -0.3, li: 0.3, s: 0.3, e: 0.4, b: -0.3 }), F({ l: 0.3, h: 0.3, n: 0.9, nw: 0.4, es: -0.2, b: 0.2 }), F({ w: 0.7, c: 0.3, j: 0.5, n: 0.2, nw: 0.8, li: 0.5, s: 0.2, es: 0.3, b: 0.2 }), F({ w: -0.4, c: -0.7, j: 0.2, h: 0.1, n: 0.1, mw: -0.2, e: 0.1 })],
  f: [F({}), F({ w: 0.4, l: -0.3, c: 0.6, h: -0.2, s: 0.2, e: 0.2 }), F({ w: -0.3, l: 0.3, c: -0.2, j: -0.3, nw: -0.2, s: 0.1 }), F({ c: 0.3, h: -0.2, n: -0.3, li: 0.4, s: 0.3, e: 0.35, bt: 0.1 }), F({ w: 0.4, j: 0.5, n: 0.2, nw: 0.5, li: 0.3, mw: 0.4, b: 0.3 }), F({ l: 0.6, c: -0.3, h: 0.3, n: 0.6, nw: 0.1, es: -0.2, b: 0.2 }), F({ w: 0.6, l: -0.2, c: 0.9, j: 0.3, nw: 0.6, li: 0.4, s: 0.2, es: 0.3, b: 0.2 }), F({ j: -0.6, h: 0.1, n: -0.1, mw: -0.3, s: 0.2, e: 0.3, b: -0.2 })],
};
export const FACE_NAMES = { m: ['Classic', 'Round', 'Long', 'Strong jaw', 'Young', 'Big nose', 'Broad', 'Thin'], f: ['Classic', 'Round', 'Oval', 'Soft', 'Broad', 'Long', 'Full cheeks', 'Heart shape'] };
// what everybody starts from: open eyes, a finer nose, level brows and a friendly mouth
const BASE = { m: { e: 0.4, n: -0.35, nw: -0.45, s: 0.6, li: 0.1, c: 0.1, j: 0.15 }, f: { e: 0.85, n: -0.6, nw: -0.52, s: 0.75, li: 0.35, c: 0.3, j: -0.45, l: -0.1, h: -0.1 } };
// only known parts, only sensible numbers: what comes from the other phone goes through here too
export function cleanFace(o) { if (!o || typeof o !== 'object') return null; const r = {}; let any = false; for (const k of KEYS) { const v = Number(o[k]); if (Number.isFinite(v) && Math.abs(v) > 0.004) { r[k] = Math.round(Math.max(-1.6, Math.min(1.6, v)) * 100) / 100; any = true; } } return any ? r : null; }
export const faceKey = (f) => f ? KEYS.map((k) => f[k] || 0).join() : '';

const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, gs = (d, w) => Math.exp(-d * d / (2 * w * w));
// where the point goes. Heights are those of her head; his is dh higher
function warper(f, dh) {
  const B = BASE[dh > 0.01 ? 'm' : 'f'], g = (k) => ((f && f[k]) || 0) + (B[k] || 0), w = g('w'), l = g('l'), c = g('c'), j = g('j'), h = g('h'), n = g('n'), nw = g('nw'), li = g('li'), mw = g('mw'), s = g('s'), e = g('e'), es = g('es'), m0 = dh > 0.01 ? 1.5815 : 1.585;
  const fw = g('fw'), eh = g('eh'), nb = g('nb'), grin = Math.max(0, s - 0.5) * (dh > 0.01 ? 1 : 0.5);
  return (p) => { let x = p[0], u = p[1] - dh, z = p[2]; if (u < 1.49 || z < -0.2 || Math.abs(x) > 0.2) return p; const X = Math.abs(x), sx = x < 0 ? -1 : 1; let dx = 0, dy = 0, dz = 0;
    const head = Math.max(sm(1.55, 1.6, u), sm(0, 0.045, z) * sm(1.51, 1.54, u)), front = sm(-0.05, 0.03, z);
    if (w) dx += x * 0.1 * w * head * (1 - 0.65 * sm(1.67, 1.75, u));
    if (j) dx += x * 0.18 * j * head * gs(u - 1.562, 0.026) * sm(-0.05, 0, z);
    if (l && u < 1.656) dy += (u - 1.656) * 0.12 * l * head * front;
    if (c) { const k = gs(X - 0.047, 0.017) * gs(u - 1.602, 0.02) * sm(0, 0.04, z); dx += sx * 0.008 * c * k; dz += 0.0045 * c * k; }
    if (h) { const k = gs(x, 0.022) * gs(u - 1.55, 0.015) * sm(0.02, 0.06, z); dy -= 0.0085 * h * k; dz += 0.004 * h * k; }
    const nose = gs(x, 0.0125) * sm(1.592, 1.606, u) * (1 - sm(1.63, 1.668, u)) * sm(0.082, 0.094, z);
    if (n) { dz += (z - 0.089) * 0.34 * n * nose; dy += (u - 1.632) * 0.2 * n * nose; dx += x * 0.1 * n * nose; }
    if (fw) dx += x * 0.09 * fw * sm(1.655, 1.69, u) * (1 - 0.6 * sm(1.73, 1.79, u)) * sm(-0.1, 0, z);
    const nt = g('nt'), cw = g('cw'); if (nt) { const k = gs(x, 0.013) * gs(u - 1.618, 0.0095) * sm(0.092, 0.106, z); dx += x * 0.32 * nt * k; dy += (u - 1.618) * 0.22 * nt * k; }
    if (cw) dx += x * 0.26 * cw * gs(u - 1.549, 0.016) * gs(x, 0.034) * sm(0.02, 0.055, z);
    if (nw) dx += x * 0.46 * nw * gs(X - 0.012, 0.011) * gs(u - 1.612, 0.011) * sm(0.078, 0.092, z);
    const mouth = gs(x, 0.019) * sm(0.05, 0.072, z), q = u - m0; if (dh > 0.01) dy += 0.0024 * gs(x, 0.0014) * gs(q + 0.0025, 0.0016) * sm(0.05, 0.072, z);
    if (nb) dx += x * 0.42 * nb * gs(X - 0.008, 0.0095) * sm(1.612, 1.626, u) * (1 - sm(1.648, 1.668, u)) * sm(0.066, 0.08, z);
    // a real smile lifts the cheeks and presses them forward, with a soft fold beside the mouth
    if (grin) { const k = gs(X - 0.043, 0.013) * gs(u - 1.614, 0.012) * sm(0.02, 0.05, z); dy += 0.003 * grin * k; dz += 0.0022 * grin * k; const t = (1.612 - u) / 0.03, fx = 0.0205 + 0.0125 * Math.min(1, Math.max(0, t)); dz -= 0.0022 * grin * gs(X - fx, 0.0035) * sm(-0.1, 0.15, t) * (1 - sm(0.85, 1.15, t)) * sm(0.04, 0.06, z); }
    if (li) { const k = mouth * gs(q, 0.0105); dy += q * 0.42 * li * k; dz += 0.0022 * li * k * sm(0.0008, 0.005, Math.abs(q)); }
    if (mw) dx += x * 0.2 * mw * gs(q, 0.011) * gs(x, 0.026) * sm(0.05, 0.072, z);
    if (s) { const k = gs(q, 0.012) * sm(0.045, 0.07, z), r = X / 0.024; dy += 0.0034 * s * k * (r * r * gs(X - 0.02, 0.013) - 0.2 * gs(x, 0.012)); dx += sx * 0.0012 * s * k * gs(X - 0.022, 0.011); dy += 0.0016 * s * gs(X - 0.044, 0.012) * gs(u - 1.612, 0.012) * sm(0.03, 0.055, z); }
    if (e || es || eh) { const ax = X - 0.031, ay = u - 1.656, k = gs(Math.hypot(ax, ay), 0.0155) * sm(0.03, 0.055, z); dx += sx * ax * 0.2 * e * k; dy += ay * (0.26 * e + 0.24 * eh) * k; dx += sx * 0.0036 * es * gs(ax, 0.02) * gs(ay, 0.022) * sm(0.03, 0.055, z); }
    return [x + dx, u + dy + dh, z + dz]; };
}
// ---- the grown shape of her face: how far each point of the skin moves on top of everything above (eyelids, nose, lips, jaw, ears, neck).
// Only the woman's model has it. The points round the opening of the eye come along in order, since the eyelashes grow from them.
let HER = null;
export function readFace(buf) { const D = new DataView(buf), n = D.getUint16(0, true), r = D.getUint16(2, true), q = new Int16Array(buf, 4 + r * 4 + n * 2, n * 3); HER = { n, r, rim: new Uint16Array(buf, 4, r * 2), id: new Uint16Array(buf, 4 + r * 4, n), d: Float32Array.from(q, (v) => v / 1e5) }; }
let GROWN = null;
export function readGrown(buf) { const D = new DataView(buf), m = D.getUint16(0, true), n = D.getUint16(2, true); GROWN = { m, n, id: new Uint16Array(buf, 4, n), d: Float32Array.from(new Int16Array(buf, 4 + n * 2, n * 3), (v) => v / 1e6) }; }
const isHer = (t) => HER && (t.of || t.m) === 6408 && Math.abs(t.dh) < 0.01;
export const herPics = {}; const loadGrown = () => fetch('models/characters/face_g.bin?v=306').then((r) => { if (!r.ok) throw new Error('face_g ' + r.status); return r.arrayBuffer(); }).then(readGrown).catch(() => {});
export const loadFace = () => Promise.all([Promise.all([loadGrown(), loadEars()]), fetch('models/characters/face_w.bin?v=306').then((r) => { if (!r.ok) throw new Error('face ' + r.status); return r.arrayBuffer(); }), ...['face_w', 'face_wn', 'eye_w', 'iris_w', 'face_g', 'face_gn'].map((n) => new THREE.TextureLoader().loadAsync('img/' + n + '.webp?v=306').then((t) => { t.flipY = false; t.anisotropy = 4; if (!n.endsWith('n')) t.colorSpace = THREE.SRGBColorSpace; return [n, t]; }))]).then(([, b, ...t]) => { t.forEach(([n, x]) => { herPics[n] = x; }); readFace(b); }).catch(() => {});   // without these files she simply keeps the plain face
// a grown woman's skin: pores and fine lines in the relief and in the shine, and light that goes a little way into the skin, so the edge of a shadow is warm and soft instead of grey
function livingSkin(sh) {
  sh.fragmentShader = `float sk1(vec3 p){ p = fract(p * vec3(0.1031, 0.103, 0.0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
    float skn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); vec2 e = vec2(0, 1); return mix(mix(mix(sk1(i), sk1(i + e.yxx), f.x), mix(sk1(i + e.xyx), sk1(i + e.yyx), f.x), f.y), mix(mix(sk1(i + e.xxy), sk1(i + e.yxy), f.x), mix(sk1(i + e.xyy), sk1(i + e.yyy), f.x), f.y), f.z); }
` + sh.fragmentShader
    .replace('#include <roughnessmap_fragment>', skinZones + `
    #include <roughnessmap_fragment>
    float skNear = 1.0 - smoothstep(1.2, 4.0, length(vViewPosition)), skFace = smoothstep(1.4, 1.55, vBp.y); roughnessFactor = clamp(roughnessFactor + (skNear > 0.0 ? (skn(vBp * 900.0) - 0.5) * 0.14 * skNear : 0.0) - 0.05 * (1.0 - skFace), 0.3, 1.0);`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    if (skNear > 0.0) { float h = skn(vBp * 1500.0) * 0.6 + skn(vBp * vec3(520.0, 760.0, 520.0)) * 0.9; h *= mix(1.0, 0.3, skFace) * skNear; vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float dt = dot(sx, r1); vec2 dh = clamp(vec2(dFdx(h), dFdy(h)), -0.6, 0.6) * 0.00012; normal = normalize(abs(dt) * normal - sign(dt) * (dh.x * r1 + dh.y * r2)); }`)
    .replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>' + skinOil + `
    #if NUM_DIR_LIGHTS > 0
    { float nl = dot(normal, directLight.direction); vec3 w = vec3(0.42, 0.13, 0.06), deep = max(vec3(0.0), (nl + w) / (1.0 + w)); deep *= deep; reflectedLight.directDiffuse += directLight.color * diffuseColor.rgb * RECIPROCAL_PI * max(vec3(0.0), deep - max(0.0, nl)) * 1.25; }
    #endif
    { float rim = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0); reflectedLight.indirectDiffuse += irradiance * diffuseColor.rgb * RECIPROCAL_PI * vec3(0.3, 0.12, 0.06) * rim * rim; }`);
}
// the wet surface of the eyes, a clear layer of its own over the painted eyeball: rounder over the iris, with the line of tears along the lower lid. It only adds light
export function wetEyes(eyes, geo, bones) {
  const t = topology(geo, bones); if (!isHer(t) || !eyes.index) return null; const P = eyes.attributes.position, n = P.count, pos = Array.from(P.array), idx = Array.from(eyes.index.array), nor = [], mid = [], hd = bones.findIndex((b) => b.name === 'Head');
  for (const s of [-1, 1]) { let a = [9, 9, -9], b = [-9, -9]; for (let i = 0; i < n; i++) if (pos[i * 3] * s > 0) { a = [Math.min(a[0], pos[i * 3]), Math.min(a[1], pos[i * 3 + 1]), Math.max(a[2], pos[i * 3 + 2])]; b = [Math.max(b[0], pos[i * 3]), Math.max(b[1], pos[i * 3 + 1])]; } const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2; mid.push([cx, cy]); for (let i = 0; i < n; i++) if (pos[i * 3] * s > 0) { const r = Math.hypot(pos[i * 3] - cx, pos[i * 3 + 1] - cy); pos[i * 3 + 2] += 0.00004; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); nor.push(...g.attributes.normal.array); g.dispose();
  for (let i = 0; i < n; i++) { const [cx, cy] = mid[pos[i * 3] > 0 ? 1 : 0], x = (pos[i * 3] - cx) / 0.02, y = (pos[i * 3 + 1] - cy) / 0.02, r = Math.hypot(x, y), b = r < 0.31 ? 1.25 : 1; nor[i * 3] = x * b; nor[i * 3 + 1] = y * b; nor[i * 3 + 2] = 1; }   // one smooth ball, not the flat pieces of the model
  const c = pos.length / 3, J = new Uint16Array(c * 4), W = new Float32Array(c * 4), k = new Float32Array(c); for (let i = 0; i < c; i++) { J[i * 4] = hd; W[i * 4] = 1; k[i] = i < n ? 0 : 1; }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute('aTear', new THREE.BufferAttribute(k, 1)); G.setAttribute('skinIndex', new THREE.BufferAttribute(J, 4)); G.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); G.setIndex(idx); return G;
}
export function wetMat() { const m = new THREE.MeshStandardMaterial({ color: 0, roughness: 0.09, metalness: 0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => { sh.vertexShader = 'attribute float aTear; varying float vTear;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTear = aTear;'); sh.fragmentShader = 'varying float vTear;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `{ float g = clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0); outgoingLight = irradiance * RECIPROCAL_PI * (0.006 + 0.03 * pow(1.0 - g, 3.0) * smoothstep(0.02, 0.3, g)); }   // a thin moist film, brighter towards the edge, nothing over the outline\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'wet4'; return m; }
// the face has a sharper picture of its own: colour, and the fine relief with the shine in blue. It takes the place of that corner of the body picture
export function herSkin(sh, grown) { if (grown) livingSkin(sh); if (!HER) return; sh.uniforms.uFaceC = { value: grown ? herPics.face_g : herPics.face_w }; sh.uniforms.uFaceN = { value: grown ? herPics.face_gn : herPics.face_wn };
  const at = (tex, uv, own) => `(${uv}.x < 0.375 && ${uv}.y < 0.375 ? textureGrad(${own}, ${uv} / 0.375, dFdx(${uv}) / 0.375, dFdy(${uv}) / 0.375) : textureGrad(${tex}, ${uv}, dFdx(${uv}), dFdy(${uv})))`, C = THREE.ShaderChunk, put = (n, a, b) => { sh.fragmentShader = sh.fragmentShader.replace('#include <' + n + '>', C[n].replace(a, b)); };
  sh.fragmentShader = 'uniform sampler2D uFaceC, uFaceN;\n' + sh.fragmentShader;
  put('map_fragment', 'texture2D( map, vMapUv )', at('map', 'vMapUv', 'uFaceC'));
  put('normal_fragment_maps', 'texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;', at('normalMap', 'vNormalMapUv', 'uFaceN') + '.xyz * 2.0 - 1.0; if (vNormalMapUv.x < 0.375 && vNormalMapUv.y < 0.375) mapN.z = sqrt(max(0.05, 1.0 - dot(mapN.xy, mapN.xy)));');
  put('roughnessmap_fragment', 'roughnessFactor *= texelRoughness.g;', 'roughnessFactor *= vRoughnessMapUv.x < 0.375 && vRoughnessMapUv.y < 0.375 ? textureGrad(uFaceN, vRoughnessMapUv / 0.375, dFdx(vRoughnessMapUv) / 0.375, dFdy(vRoughnessMapUv) / 0.375).b : texelRoughness.g;'); }
// the sides of the eyeballs, which nobody sees, stay well behind the lids
export function herEyes(geo, f, dh, grown) { const g = warpGeo(geo, f, dh, false, grown), P = g.attributes.position; if (!HER) return g; if (grown && GROWN) for (let i = 0; i < P.count; i++) P.setXYZ(i, P.getX(i) + Math.sign(P.getX(i)) * EYE_STEP[0], P.getY(i) + EYE_STEP[1], P.getZ(i) + EYE_STEP[2]); for (const s of [-1, 1]) { let a = [9, 9], b = [-9, -9]; for (let i = 0; i < P.count; i++) if (P.getX(i) * s > 0) { const x = P.getX(i), y = P.getY(i); a = [Math.min(a[0], x), Math.min(a[1], y)]; b = [Math.max(b[0], x), Math.max(b[1], y)]; } const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, R = (b[0] - a[0]) / 2;
  for (let i = 0; i < P.count; i++) if (P.getX(i) * s > 0) { const x = P.getX(i) - cx, y = P.getY(i) - cy, k = sm(0.55, 0.95, Math.hypot(x, y) / R); P.setXYZ(i, cx + x * (1 - 0.035 * k), cy + y * (1 - 0.035 * k), P.getZ(i) - 0.0015 * k); } } return grown ? ballEyes(g) : g; }
// a grown woman's eyes: a round ball with the clear dome of the cornea in front, so the iris is seen from the side too. The picture is laid on from the front, the light still sees the plain ball (js/living.js bends it for the dome)
const IRIS = 0.0061, DOME = 0.0015;
function ballEyes(old) { const P = old.attributes.position, pos = [], nor = [], uv = [], idx = [], J = [], W = [], nu = 44, nv = 26, sj = old.attributes.skinIndex, sw = old.attributes.skinWeight;
  for (const s of [-1, 1]) { let a = [9, 9, 9], b = [-9, -9, -9], any = 0; for (let i = 0; i < P.count; i++) if (P.getX(i) * s > 0) { any = i; const p = [P.getX(i), P.getY(i), P.getZ(i)]; a = a.map((v, k) => Math.min(v, p[k])); b = b.map((v, k) => Math.max(v, p[k])); } const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, R = (b[0] - a[0]) / 2, cz = b[2] - 0.0009 - R, first = pos.length / 3;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const v = j / nv, th = (v < 0.62 ? v / 0.62 * 0.56 : 0.56 + (v - 0.62) / 0.38 * 1.3), w = i / nu * 6.28319, d = Math.sin(th) * R, x = Math.cos(w) * d, y = Math.sin(w) * d, q = Math.min(1, d / (IRIS * 1.07)); pos.push(cx + x, cy + y, cz + Math.cos(th) * R + DOME * (1 - q * q) ** 1.25 - 0.0040 * Math.exp(-((Math.max(0, R - 0.0018 - x * s) / 0.0085) ** 2))); nor.push(x / R, y / R, Math.cos(th)); uv.push(0.4932 + x / IRIS * 0.0765, 0.4985 + (y + 0.0003) / IRIS * 0.0765); J.push(sj.getX(any), sj.getY(any), sj.getZ(any), sj.getW(any)); W.push(sw.getX(any), sw.getY(any), sw.getZ(any), sw.getW(any)); if (i && j) { const c = first + j * (nu + 1) + i; idx.push(c, c - nu - 2, c - 1, c, c - nu - 1, c - nu - 2); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(pos.length).fill(1), 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(J, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(W, 4)); g.setIndex(idx); return g; }
// eyelashes one by one along the edge of the lids, and the thin dark line at their roots
export function lashesOn(geo, bones, old) {
  const t = topology(geo, bones); if (!isHer(t)) return null; const P = geo.attributes.position, one = t.one ||= (() => { const o = new Int32Array(t.m); for (let i = 0; i < t.n; i++) o[t.id[i]] = i; return o; })(), pos = [], idx = [], n = HER.r, hd = bones.findIndex((b) => b.name === 'Head'), gr = !!geo.userData.grown;   // a grown woman: no drawn line, softer and finer lashes
  const V = (k) => { const i = one[k]; return [P.getX(i), P.getY(i), P.getZ(i)]; }, add = (p) => { pos.push(p[0], p[1], p[2]); return pos.length / 3 - 1; };
  for (let e = 0; e < 2; e++) { const sx = e ? -1 : 1, R = Array.from(HER.rim.subarray(e * n, e * n + n), V), up = [R[n - 1], ...R.slice(0, 8)], lo = R.slice(7, n).concat([R[0]]), on = (L, u) => { const x = u * (L.length - 1), i = Math.min(L.length - 2, Math.floor(x)), f = x - i, a = L[Math.max(0, i - 1)], b = L[i], c = L[i + 1], d = L[Math.min(L.length - 1, i + 2)]; return [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f)); };
    const N = 22; for (let i = 0; i <= N; i++) { const u = i / N, p = on(up, 0.05 + 0.95 * u), w = (gr ? 0.0002 : 0.00115) * Math.min(1, u * 3 + 0.12) * (1 - 0.55 * sm(0.88, 1, u)); const a = add([p[0], p[1] - w * 0.3, p[2] + 0.0003]), b = add([p[0] + sx * w * 0.3 * u, p[1] + w * 0.7, p[2] + 0.0003 + w * 0.7]); if (i) { const c = a - 2, d = b - 2; e ? idx.push(c, d, a, a, d, b) : idx.push(c, a, d, a, b, d); } }
    const hair = (p, dir, len, curl, wd) => { const wl = Math.hypot(dir[1], dir[0] * 0.75 - sx * dir[2] * 0.65) || 1, wx = dir[1] * 0.75 / wl, wy = (sx * dir[2] * 0.65 - dir[0] * 0.75) / wl, wz = -sx * dir[1] * 0.65 / wl, q = (f) => [p[0] + dir[0] * len * f, p[1] + dir[1] * len * f + curl * len * f * f, p[2] + dir[2] * len * f * (1 - 0.25 * f)], m = q(0.5), z = q(1), at = (o, k) => add([o[0] + wx * k, o[1] + wy * k, o[2] + wz * k]), a = at(p, -wd), b = at(p, wd), c = at(m, -wd * 0.6), d = at(m, wd * 0.6), k = add(z); idx.push(a, b, c, b, d, c, c, d, k); };
    if (gr) { pos.length = idx.length = 0; pos.push(0, 1.65, 0.05, 0, 1.65, 0.05, 0, 1.65, 0.05); idx.push(0, 1, 2); continue; }   // hers are drawn: lashCards
    for (let i = 0, m = 34; i < m; i++) { const u = 0.13 + 0.86 * (i + 0.35 * Math.sin(i * 7.3)) / (m - 1), p = on(up, Math.min(1, u)), o = (u - 0.42); p[2] += 0.0004; hair(p, [sx * (o * 0.95 + 0.1 * Math.sin(i * 5.1)), 0.16, 0.8], (0.0044 + 0.0034 * sm(0.2, 0.85, u)) * (0.86 + 0.14 * Math.sin(i * 3.7)), 0.62, 0.00017); }
    for (let i = 0, m = 17; i < m; i++) { const u = 0.06 + 0.68 * i / (m - 1), p = on(lo, u), o = 0.5 - u; p[2] += 0.0004; hair(p, [sx * (o * 0.9 + 0.12 * Math.sin(i * 4.3)), -0.5, 0.62], 0.0023 * (0.8 + 0.2 * Math.sin(i * 2.9)), -0.1, 0.00007); } }
  const c = pos.length / 3, g = new THREE.BufferGeometry(), J = new Uint16Array(c * 4), W = new Float32Array(c * 4), M = new Float32Array(c * 3); for (let i = 0; i < c; i++) { J[i * 4] = hd; W[i * 4] = 1; M[i * 3 + 1] = 0.5; M[i * 3 + 2] = 0.86; }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(M, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(c * 2).fill(0.4), 2)); g.setAttribute('skinIndex', new THREE.BufferAttribute(J, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); g.setIndex(idx); return g;
}
// the lashes of a grown woman: a thin curved strip along each lid with the hairs drawn on it, so they stay soft from near and far
let lashPic = null; function drawLashes() {   // upper lashes 0-300, lower lashes 310-560, soft shade 570-760, moist parts 780-1020
  if (lashPic) return lashPic; const W = 1024, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); let s = 91; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) r(); x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.lineCap = 'round';
  const hair = (px, y0, L, lean, w, al) => { let qx = px, qy = y0; const n = 18; for (let k = 0; k < n; k++) { const v = (k + 1) / n, nx = px + lean * v ** 1.5, ny = y0 - L * (v - 0.12 * v * v); x.strokeStyle = 'rgba(255,255,255,' + (al * (1 - v ** 3 * 0.7)).toFixed(3) + ')'; x.lineWidth = Math.max(0.7, w * (1 - 0.86 * v)); x.beginPath(); x.moveTo(qx, qy); x.lineTo(nx, ny); x.stroke(); qx = nx; qy = ny; } };
  for (let i = 0; i < 128; i++) { const u = (i + r()) / 128, g = (Math.round(u * 27 + 0.35 * Math.sin(u * 40)) + 0.2 * Math.sin(u * 91)) / 27, L = i % 4 ? 110 + 100 * r() : 200 + 70 * r(); hair(20 + u * 984, 296, L, (g - u) * 1024 * 0.8 + (r() - 0.5) * 16, 4 + 2.6 * r(), 0.62 + 0.34 * r()); }
  for (let i = 0; i < 58; i++) { const u = (i + r()) / 58, g = Math.round(u * 24) / 24; hair(16 + u * 990, 556, 90 + 140 * r(), (g - u) * 500 + (r() - 0.5) * 44, 3 + 1.8 * r(), 0.5 + 0.4 * r()); }
  const band = (y0, y1, st) => { const g = x.createLinearGradient(0, y0, 0, y1); st.forEach(([o, a]) => g.addColorStop(o, 'rgba(255,255,255,' + a + ')')); x.fillStyle = g; x.fillRect(0, y0, W, y1 - y0); };
  band(570, 760, [[0, 0], [0.25, 0.1], [0.5, 0.42], [0.68, 0.8], [0.8, 0.86], [0.9, 0.5], [1, 0]]); x.globalCompositeOperation = 'multiply'; { const g = x.createLinearGradient(0, 0, W, 0); [[0, 0], [0.12, 120], [0.35, 205], [0.6, 225], [0.85, 255], [1, 255]].forEach(([o, v]) => g.addColorStop(o, 'rgb(' + [v, v, v] + ')')); x.fillStyle = g; x.fillRect(0, 565, W, 200); } x.globalCompositeOperation = 'source-over';
  { const g = x.createLinearGradient(0, 0, W, 0); [[0, 1], [0.3, 0.92], [0.6, 0.42], [0.9, 0]].forEach(([o, a]) => g.addColorStop(o, 'rgba(255,255,255,' + a + ')')); x.fillStyle = g; x.fillRect(0, 780, W, 110); }   // the inner corner
  band(905, 1020, [[0, 0], [0.22, 0.85], [0.8, 0.9], [1, 0.55]]);   // the moist rim of the lower lid
  lashPic = new THREE.CanvasTexture(c); lashPic.anisotropy = 8; return lashPic;
}
// everything along the edge of the lids of a grown woman: lashes drawn on curved strips, the soft shade at their roots, the pink inner corner and the moist rim below
export function lashCards(geo, bones) {
  const t = topology(geo, bones); if (!isHer(t)) return null; t.one ||= (() => { const o = new Int32Array(t.m); for (let i = 0; i < t.n; i++) o[t.id[i]] = i; return o; })(); const P = geo.attributes.position, n = HER.r, hd = bones.findIndex((b) => b.name === 'Head'), V = (k) => { const i = t.one[k]; return [P.getX(i), P.getY(i), P.getZ(i)]; }, pos = [], uv = [], col = [], idx = [], mix = (a, b, f) => a.map((v, k) => v + (b[k] - v) * f);
  const grid = (nu, nv, f) => { const first = pos.length / 3; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const [p, u, v, c] = f(i / nu, j / nv); pos.push(...p); uv.push(u, 1 - v / 1024); col.push(...c); if (i && j) { const a = first + i * (nv + 1) + j; idx.push(a, a - 1, a - nv - 2, a, a - nv - 2, a - nv - 1); } } };
  for (let e = 0; e < 2; e++) { const sx = e ? -1 : 1, R = Array.from(HER.rim.subarray(e * n, e * n + n), V), up = [R[n - 1], ...R.slice(0, 8)], lo = R.slice(7, n).concat([R[0]]), on = (L, u) => { const x = u * (L.length - 1), i = Math.min(L.length - 2, Math.floor(x)), f = x - i, a = L[Math.max(0, i - 1)], b = L[i], c = L[i + 1], d = L[Math.min(L.length - 1, i + 2)]; return [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f)); };
    const soft = (L) => (u) => { let p = [0, 0, 0], w = 0; for (let k = -3; k <= 3; k++) { const v = u + k * 0.028; if (v < 0 || v > 1) continue; const g = Math.exp(-k * k / 4), q = on(L, v); p = p.map((x, i) => x + q[i] * g); w += g; } const m = p.map((x) => x / w), q = on(L, u), f = Math.min(1, Math.min(u, 1 - u) / 0.09); return mix(q, m, f); }, U = soft(up), D = soft(lo);   // the edge without the corners of the net
    // the moist rim: from the edge of the lower lid back to the ball
    grid(26, 3, (w, f) => { const p = D(0.02 + 0.8 * w), h = 0.00095 * Math.sin(Math.PI * Math.min(1, 0.12 + w * 0.86)) ** 0.6; return [[p[0], p[1] - 0.00012 + h * f, p[2] + 0.00015 - 0.0005 * f * f], 0.5, 1016 - f * 108, mix([0.6, 0.27, 0.2], [0.8, 0.5, 0.42], f)]; });
    // the pink inner corner: a small moist hill that runs out over the ball
    grid(12, 8, (w, f) => { const a = U(0.002 + 0.34 * w), b = D(0.998 - 0.34 * w), k = Math.sin(Math.PI * f), hill = Math.exp(-(((w - 0.3) / 0.24) ** 2)); return [mix(a, b, f).map((v, i) => v + (i === 2 ? 0.0002 + k * (0.0006 + 0.0019 * hill + 0.0016 * w) : 0)), 0.01 + 0.98 * w, 835, mix(mix([0.5, 0.17, 0.13], [0.68, 0.3, 0.25], k * (0.4 + 0.6 * hill)), [0.72, 0.5, 0.46], sm(0.5, 1, w))]; });
    // the shade at the roots of the upper lashes, soft on the lid and on the ball
    grid(30, 5, (w, f) => { const p = U(0.06 + 0.94 * w), wd = 0.0023 * (0.6 + 0.4 * sm(0.2, 0.9, w)), h = wd * (f - 0.36), out = sm(0.8, 1, w) * 0.0012; return [[p[0] + sx * (h * 0.3 * w + out * f), p[1] + h - out * 0.25, p[2] + 0.0003 + Math.max(0, h) * 0.35], w, 758 - f * 186, mix([0.075, 0.034, 0.02], [0.02, 0.0095, 0.006], sm(0.25, 0.95, w))]; });
    // and a lighter one below, only towards the outer corner
    grid(18, 4, (w, f) => { const p = D(0.005 + 0.5 * w), h = 0.0019 * (1 - 0.45 * w) * (f - 0.62); return [[p[0] + sx * 0.0004 * (1 - w), p[1] + h, p[2] + 0.00035], 0.3 - 0.28 * w, 758 - f * 186, [0.16, 0.08, 0.055]]; });
    for (const low of [1, 0]) grid(28, 7, (w, f) => { const u = low ? 0.02 + 0.76 * w : 0.13 + 0.87 * w, p = (low ? D : U)(u), o = low ? (0.52 - u) * 0.95 : (u - 0.4) * 0.95, L = low ? 0.0047 * (0.62 + 0.38 * Math.sin(Math.PI * (0.35 + 0.65 * (1 - w)))) : (0.0044 + 0.0036 * sm(0.15, 0.85, u)) * (1 - 0.3 * sm(0.93, 1, u)), k = f * f;
      return [low ? [p[0] + sx * o * L * f, p[1] - 0.00025 - L * (0.62 * f + 0.12 * k), p[2] + 0.0004 + L * (0.62 * f - 0.3 * k)] : [p[0] + sx * o * L * f, p[1] + L * (-0.16 * f + 0.98 * k), p[2] + 0.0006 + L * (0.98 * f - 0.42 * k)], w, low ? 558 - f * 246 : 298 - f * 296, low ? [0.03, 0.016, 0.011] : [0.01, 0.006, 0.0045]]; }); }
  const c = pos.length / 3, g = new THREE.BufferGeometry(), J = new Uint16Array(c * 4), S = new Float32Array(c * 4); for (let i = 0; i < c; i++) { J[i * 4] = hd; S[i * 4] = 1; }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(J, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(S, 4)); g.setIndex(idx); g.computeVertexNormals(); const N = g.attributes.normal; for (let i = 0; i < c; i++) { if (col[i * 3] < 0.2) N.setXYZ(i, 0, 0.5, 0.86); else if (N.getZ(i) < 0) N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i)); } return g;
}
export const lashMat = () => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, transparent: true, alphaMap: drawLashes(), depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4, side: THREE.DoubleSide }); m.userData.shut = { value: 0 }; m.onBeforeCompile = (sh) => { sh.uniforms.uShut = m.userData.shut; sh.fragmentShader = 'uniform float uShut;\n' + sh.fragmentShader.replace('#include <alphamap_fragment>', 'if (uShut > 0.5 && abs(vAlphaMapUv.y - 0.575) > 0.12) discard;   // closed eyes: only the lower row, over the edge of the closed lid\n#include <alphamap_fragment>').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n float wetP = smoothstep(0.2, 0.4, vColor.r); roughnessFactor = mix(1.0, 0.3, wetP);').replace('#include <opaque_fragment>', ' outgoingLight = mix(diffuseColor.rgb * irradiance * RECIPROCAL_PI, diffuseColor.rgb * irradiance * RECIPROCAL_PI * 1.05 + reflectedLight.directSpecular * 0.55 + reflectedLight.directDiffuse, wetP);\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'lashg3'; m.forceSinglePass = true; return m; };
// a mesh that belongs to the head (eyes, hair, beard): moved in the same way
export function warpGeo(geo, f, dh, keep, grown) { const g = keep ? geo : new THREE.BufferGeometry(); if (!keep) { for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); g.setIndex(geo.index); } const P = geo.attributes.position, A = new Float32Array(P.count * 3), W0 = warper(f, dh), W = grown && HER ? (p) => grownFace(W0(p)) : W0; for (let i = 0; i < P.count; i++) A.set(W([P.getX(i), P.getY(i), P.getZ(i)]), i * 3); g.setAttribute('position', new THREE.BufferAttribute(A, 3)); return g; }
// the eyelashes follow the eye and lose their long painted wing; the solid eyebrows of the model are left out (drawn ones take their place)
export function warpLashes(geo, f, dh) {
  const g = warpGeo(geo, f, dh), P = g.attributes.position, lash = geo.userData.lash || [], I = geo.index.array, keep = [], e = 0.0515 * (1 + 0.05 * ((f && f.w) || 0));
  for (let i = 0; i < P.count; i++) if (lash[i]) { const X = Math.abs(P.getX(i)); if (X > e) { const k = X - e; P.setX(i, Math.sign(P.getX(i)) * (e + k * 0.3)); P.setY(i, P.getY(i) - k * 0.42); } }
  for (let i = 0; i < I.length; i += 3) if (lash[I[i]]) keep.push(I[i], I[i + 1], I[i + 2]); g.setIndex(keep); return g;
}

// moustache and chin beard grow out of the skin: a thin raised patch that follows the lip or the chin
const patches = new Map();
function patch(geo, f, dh, kind) {
  const key = geo.uuid + kind; let d = patches.get(key); if (!d) {
    const P = geo.attributes.position, I = geo.index.array, T = []; for (let i = 0; i < I.length; i += 3) { const t = [I[i], I[i + 1], I[i + 2]].map((v) => [P.getX(v), P.getY(v) - dh, P.getZ(v)]); if (t.every((q) => q[2] > 0.025 && q[1] > 1.51 && q[1] < 1.63 && Math.abs(q[0]) < 0.06)) T.push(t); }
    const skin = (x, u) => { let z = -9; for (const [a, b, c] of T) { const D = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(D) < 1e-12) continue; const p = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (u - c[1])) / D, q = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (u - c[1])) / D, r = 1 - p - q; if (p > -1e-4 && q > -1e-4 && r > -1e-4) z = Math.max(z, p * a[2] + q * b[2] + r * c[2]); } return z; };
    const lip = kind !== 'chin', nu = lip ? 28 : 16, nv = lip ? 6 : 10, pos = [], idx = []; let last = 0.08;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = i / nu * 2 - 1, b = j / nv * 2 - 1, r = Math.abs(a); let x, u, th; if (lip) { const W = kind === 'lip2' ? 0.031 : 0.0275, h = 0.0046 * Math.pow(1 - r * r * 0.97, 0.6) * (1 - 0.28 * gs(r, 0.12)); x = a * W; u = 1.5955 - 0.0095 * Math.pow(r, 2.2) + b * h; th = 0.0034 * Math.pow(Math.max(0, 1 - b * b), 0.6) * (1 - 0.7 * r ** 4) * (0.86 + 0.14 * Math.sin(i * 2.6 + j)); } else { const big = false, s = Math.sqrt(1 - b * b * 0.98); x = a * (big ? 0.03 : 0.0165) * s; u = (big ? 1.546 : 1.555) + b * (big ? 0.016 : 0.0135); th = (big ? 0.013 : 0.006) * Math.sqrt(Math.max(0, 1 - a * a)) * s * (0.88 + 0.12 * Math.sin(i * 2.3 + j * 0.8)); }
      let z = skin(x, u); if (z < 0) z = last; last = z; pos.push(x, u - (lip ? 0 : th * 0.7) + dh, z - 0.0006 + th); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1; idx.push(a, b, c, b, c + 1, c); } patches.set(key, d = { pos, idx }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(d.pos, 3)); g.setIndex(d.idx); warpGeo(g, f, dh, true); g.computeVertexNormals(); return g;
}
// beard and hairline are drawn hair by hair in small pictures that lie on the skin like the skin picture does
const TX = {}; export const loadHairPics = () => Promise.all(['beard', 'stubble', 'hairline_m', 'hairline_w', 'brow_m', 'brow_w', 'brow_g', 'smile', 'smile_w'].map((n) => new THREE.TextureLoader().loadAsync('img/' + n + '.webp?v=306').then((t) => { t.flipY = false; if (n === 'brow_g') { t.repeat.set(1 / 0.225, 1 / 0.225); t.offset.set(-0.075 / 0.225, -0.0479 / 0.225); } else if (n.startsWith('brow')) { t.repeat.set(1 / 0.1875, 1 / 0.1875); t.offset.set(-0.0933 / 0.1875, -0.0667 / 0.1875); } else t.repeat.set(1 / 0.375, 1 / 0.375); t.anisotropy = 4; TX[n] = t; }).catch(() => {})));
const overlays = new Map();
function overlay(body, plain, pic, color, dh, lift) {
  if (!TX[pic]) return null; const top = pic.startsWith('hairline'), brow = pic.startsWith('brow'), key = plain.uuid + (top ? 't' : brow ? 'e' : 'b'); let o = overlays.get(key), P = plain.attributes.position; const G = body.geometry;
  if (!o) { const U = plain.attributes.uv, ix = plain.index.array, keep = [], far = [], w = new Float32Array(P.count), inn = (i) => { const u = P.getY(i) - dh; return U.getX(i) < 0.375 && U.getY(i) < 0.375 && (brow ? u > 1.64 && u < 1.7 && P.getZ(i) > 0.02 : top ? u > 1.6 && u < 1.78 : u > 1.49 && u < 1.7); };
    for (let i = 0; i < P.count; i++) { const X = Math.abs(P.getX(i)), u = P.getY(i) - dh, z = P.getZ(i); w[i] = sm(1.53, 1.545, u) * (1 - sm(1.555 + 0.03 * sm(0.03, 0.06, X), 1.575 + 0.035 * sm(0.03, 0.06, X), u)) * sm(-0.01, 0.02, z); }
    for (let i = 0; i < ix.length; i += 3) { const t = [ix[i], ix[i + 1], ix[i + 2]]; if (t.every(inn)) { keep.push(...t); if (t.every((v) => w[v] > 0.3)) far.push(...t); } } overlays.set(key, o = { keep, far, w }); }
  const g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv', 'skinIndex', 'skinWeight']) g.setAttribute(k, G.attributes[k]); g.setIndex(o.keep);
  if (lift) { const Q = G.attributes.position, N = G.attributes.normal, A = new Float32Array(Q.array); for (let i = 0; i < Q.count; i++) if (o.w[i]) { const k = o.w[i] * (0.0012 + lift * Math.exp(-(P.getX(i) ** 2) / 0.0013) * (1 - sm(1.55, 1.566, P.getY(i) - dh))); A[i * 3] += N.getX(i) * k; A[i * 3 + 1] += N.getY(i) * k - k * 0.5; A[i * 3 + 2] += N.getZ(i) * k; } g.setAttribute('position', new THREE.BufferAttribute(A, 3)); }
  const m = new THREE.SkinnedMesh(g, new (pic === 'brow_g' ? THREE.MeshLambertMaterial : THREE.MeshStandardMaterial)({ color, ...(pic === 'brow_g' ? {} : { roughness: 0.95 }), transparent: true, alphaMap: TX[pic], depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); if (pic === 'brow_g') m.material.color.multiplyScalar(0.62); m.bind(body.skeleton, body.bindMatrix); m.frustumCulled = false;
  if (lift) { const fg = new THREE.BufferGeometry(); for (const k in g.attributes) fg.setAttribute(k, g.attributes[k]); fg.setIndex(o.far); const fm = new THREE.SkinnedMesh(fg, new THREE.MeshStandardMaterial({ color })); fm.bind(body.skeleton, body.bindMatrix); m.userData.far = fm; } return m;
}
// the shadow of the smile lines
export function smileOn(body, plain, skin, f, dh) { const s = ((f && f.s) || 0) + BASE[dh > 0.01 ? 'm' : 'f'].s; if (s < 1.15) return null; const m = overlay(body, plain, dh > 0.01 ? 'smile' : 'smile_w', new THREE.Color(skin).multiplyScalar(0.42), dh, 0); if (m) m.material.opacity = Math.min(0.75, (s - 0.7) * 0.6) * (dh > 0.01 ? 1 : 0.55); return m; }
export const hairlineOn = (body, plain, color, dh) => overlay(body, plain, dh > 0.01 ? 'hairline_m' : 'hairline_w', color, dh, 0);
// thickness and slant only change where the picture of the brow is read
export function browsOn(body, plain, color, f, dh) {
  const m = overlay(body, plain, dh > 0.01 ? 'brow_m' : body.geometry.userData.grown && TX.brow_g ? 'brow_g' : 'brow_w', color, dh, 0); if (!m) return null; const b = (f && f.b) || 0, t = (f && f.bt) || 0, by = (f && f.by) || 0, U = plain.attributes.uv, P = plain.attributes.position, A = new Float32Array(U.count * 2), mid = 0.1483, k = 1 + (b < 0 ? 0.4 : 0.5) * b;
  for (const i of m.geometry.index.array) { const v = (Math.abs(P.getX(i)) - 0.034) / 0.022; A[i * 2] = U.getX(i); A[i * 2 + 1] = mid + (U.getY(i) - mid) / k - (t * 0.0045 + 0.0018) * v + by * 0.0055; } m.geometry.setAttribute('uv', new THREE.BufferAttribute(A, 2)); return m;
}
export function beardOn(body, plain, style, color, f, dh, rigid) {
  const out = []; if (style === 'stubble') out.push(overlay(body, plain, 'stubble', color, dh, 0)); else if (style === 'full' || style === 'bigfull') out.push(overlay(body, plain, 'beard', color, dh, style === 'full' ? 0.0035 : 0.015));
  for (const k of { mustache: ['lip2'], goatee: ['lip', 'chin'] }[style] || []) out.push(rigid(body, patch(plain, f, dh, k), 'Head', color, { rough: 1 })); return out.filter(Boolean);
}

const cache = new Map();
// the body with another face; ready-made faces are kept, since many people share them
export const earsOf = (g, plain, bones) => earShape(g, topology(plain, bones)), earsJaw = (h, g, plain, bones) => earJaw(h, g, topology(plain, bones));
export function faceBody(geo, bones, f, share) {
  const key = share && geo.uuid + faceKey(f); if (key && cache.has(key)) return cache.get(key);
  const t = topology(geo, bones), W = warper(f, t.dh), P = geo.attributes.position, N0 = geo.attributes.normal, q = weldPoints(t, P), before = weldNormals(t, q), moved = new Uint8Array(t.m);
  for (let v = 0; v < t.m; v++) { if (t.reg.head[v] + t.reg.neck[v] < 0.2) continue; const r = W([q[v * 3], q[v * 3 + 1], q[v * 3 + 2]]); if (Math.abs(r[0] - q[v * 3]) + Math.abs(r[1] - q[v * 3 + 1]) + Math.abs(r[2] - q[v * 3 + 2]) > 1e-6) { moved[v] = 1; q[v * 3] = r[0]; q[v * 3 + 1] = r[1]; q[v * 3 + 2] = r[2]; } }
  if (isHer(t)) for (let i = 0; i < HER.n; i++) { const v = HER.id[i]; moved[v] = 1; for (let c = 0; c < 3; c++) q[v * 3 + c] += HER.d[c * HER.n + i]; }
  if (isHer(t) && t.halves) { const D = new Float32Array(t.m * 3); for (let i = 0; i < HER.n; i++) for (let c = 0; c < 3; c++) D[HER.id[i] * 3 + c] = HER.d[c * HER.n + i]; for (const [v, a, b] of t.halves) for (let c = 0; c < 3; c++) { const d = D[v * 3 + c] = (D[a * 3 + c] + D[b * 3 + c]) / 2; if (d) { q[v * 3 + c] += d; moved[v] = 1; } } }   // the added points go along with their neighbours
  if (geo.userData.grown && isHer(t)) { for (let v = 0; v < t.m; v++) { if (t.reg.head[v] + t.reg.neck[v] < 0.2) continue; const a = v * 3, r = grownFace([q[a], q[a + 1], q[a + 2]]); if (Math.abs(r[0] - q[a]) + Math.abs(r[1] - q[a + 1]) + Math.abs(r[2] - q[a + 2]) > 1e-6) { moved[v] = 1; q[a] = r[0]; q[a + 1] = r[1]; q[a + 2] = r[2]; } }
    for (let e = 0; e < 2; e++) restLid(q, t.m, Array.from(HER.rim.subarray(e * HER.r, (e + 1) * HER.r)), 0.0011, [0.0019, 0.0011, 0.0005, 0.0034]); noseFlat(q, geo.index.array, t.id, moved); neckSoft(q, t.m, geo.index.array, t.id, moved);
    if (GROWN && GROWN.m === (t.core || t.m)) for (let i = 0; i < GROWN.n; i++) { const v = GROWN.id[i]; moved[v] = 1; for (let c = 0; c < 3; c++) q[v * 3 + c] += GROWN.d[i * 3 + c]; } }   // lips, nose, ears and the skin round the mouth of a grown woman, sculpted by tools/face/grown.py
  if (geo.userData.grown && isHer(t)) herNeck(q, t.m, t.reg, geo.userData.girth ?? 1, moved);
  const neck = geo.userData.grown && isHer(t), after = weldNormals(t, q), pos = new Float32Array(P.array), nor = new Float32Array(t.n * 3);
  for (let i = 0; i < t.n; i++) { const v = t.id[i], a = v * 3; let x = N0.getX(i), y = N0.getY(i), z = N0.getZ(i); if (moved[v]) { pos[i * 3] = q[a]; pos[i * 3 + 1] = q[a + 1]; pos[i * 3 + 2] = q[a + 2]; } x += after[a] - before[a]; y += after[a + 1] - before[a + 1]; z += after[a + 2] - before[a + 2]; if (neck) { const w = Math.abs(q[a]) < 0.09 ? neckWeight(q[a], q[a + 1], q[a + 2]) : 0; if (w > 0) { x += (after[a] - x) * w; y += (after[a + 1] - y) * w; z += (after[a + 2] - z) * w; } } const L = Math.hypot(x, y, z) || 1; nor[i * 3] = x / L; nor[i * 3 + 1] = y / L; nor[i * 3 + 2] = z / L; }
  if (geo.userData.grown && isHer(t)) noseLine(pos, nor, t.n);
  const g = new THREE.BufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); g.setIndex(geo.index); const fine = geo.userData.grown && isHer(t) && GROWN && GROWN.m === (t.core || t.m); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.userData = { ...geo.userData, bridge: 0.0022 * (((f && f.n) || 0) + BASE[t.dh > 0.01 ? 'm' : 'f'].n) }; if (fine) hideOldEars(g, t); if (key) cache.set(key, g); return g;
}

// everybody in the village has a face and a hair style of their own, always the same one
export function villager(p) {
  let h = 2166136261; for (const ch of [p.skin, p.hair, p.girth, (p.scale || 1).toFixed(3), p.build, p.kid ? 1 : 0].join('|')) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 13; h = Math.imul(h, 1540483477) >>> 0; h ^= h >>> 15; h >>>= 0;
  const set = FACES[p.build === 1 ? 'f' : 'm'], face = p.kid ? [set[1], set[4], set[6], set[7]][h % 4] : set[1 + h % 7], o = p.outfit || {}, k = (h >>> 8) % 100; let hair = o.hair;
  if (!hair || hair === 'auto') hair = p.build === 1 ? (p.kid ? (k < 55 ? 'plaits' : k < 80 ? 'plait' : 'auto') : k < 38 ? 'plait' : k < 66 ? 'bun' : k < 76 ? 'sideplait' : 'long') : p.kid ? (k < 50 ? 'crew' : 'auto') : p.elder && k < 45 ? 'thin' : k < 25 ? 'crew' : k < 45 ? 'fade' : k < 58 ? 'slick' : 'auto';
  return p.outfit ? { face, outfit: { ...o, hair } } : { face };
}
