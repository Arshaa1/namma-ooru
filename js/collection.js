// The dress collection: real sewn clothes with their own cut, cloth, borders, dupatta or pallu and matching scarf.
// Cloth pictures come from fabrics.js; the garments are cut from the body or hung on it here, so they move with her.
import * as THREE from 'three';
import { topology } from './bodyfit.js?v=306';
import { boutique, westernHat } from './boutique.js?v=306';
import { royal, crown } from './royal.js?v=306';
import { fashion, FASHION } from './fashion.js?v=306';
import { headOf } from './wearables.js?v=306';
import { clothReach } from './outfits.js?v=306';
import { fabric, trims, yoke, piece, BORDER as B, YOKE as Y } from './fabrics.js?v=306';

const TAU = Math.PI * 2, sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t, bell = (x, w) => Math.exp(-(x * x) / (w * w));
const GOLD = '#d9b24a', SILVER = '#dfe3ea';

// ---- the dresses ----
// fab: cloth; cut: gown | kurti | abaya | saree | jacket | tee; hem/sleeve lengths in metres of the standing figure
// bands: [where, from, to, row of `trim`, repeats]
export const DRESSES = [
  { id: 'c01', name: 'Crimson belted maxi', cut: 'gown', fab: ['plain', '#8e142b'], sat: 0.25, hem: 0.05, flare: 0.36, sleeve: 0.62, gather: 0.7, trim: [B.solid('#7c0e25')], bands: [['waist', 1.03, 1.075, 0, 1]], yoke: ['side', Y.side()], sash: '#83102a' },
  { id: 'c02', name: 'Olive silk anarkali', cut: 'gown', fab: ['sprig'], sat: 0.45, hem: 0.2, flare: 0.46, sleeve: 0.5, trim: [B.blockprint('#efe9d2', '#a8955a')], bands: [['hem', 0.2, 0.34, 0, 5], ['cuff', 0.41, 0.5, 0, 1]], yoke: ['olive', Y.panel('#a3952a', '#efe9d2')], neck: 1, legs: ['plain', '#f3f1ec'], jewel: 1, far: '#e8e1c4' },
  { id: 'c03', name: 'Navy satin abaya', cut: 'abaya', fab: ['plain', '#131b40'], sat: 0.8, hem: 0.05, flare: 0.38, sleeve: 0.6, yoke: ['tonal', Y.tonal('#36478f'), 'long'] },
  { id: 'c04', name: 'Teal bib-work set', cut: 'gown', fab: ['star', '#2a6f8b'], sat: 0.2, hem: 0.2, flare: 0.4, sleeve: 0.56, trim: [B.floral('#2a7391', '#f0e8cc', GOLD), B.floral('#262b52', '#f0e2b4', '#d0a55a', 7)], bands: [['hem', 0.2, 0.3, 0, 5], ['cuff', 0.505, 0.56, 0, 1]], yoke: ['teal', Y.bib('#2a7391', '#f1ead2', GOLD, 0.34, 0.95)], neck: 1, legs: ['plain', '#2f7f9c'], jewel: 1, far: '#8fa7a0' },
  { id: 'c05', name: 'Garden print with silver yoke', cut: 'gown', fab: ['garden'], hem: 0.06, flare: 0.4, sleeve: 0.43, gather: 1.3, trim: [B.sequin()], bands: [['waist', 1.1, 1.145, 0, 5]], yoke: ['spear', Y.spear()], neck: 1, jewel: 1 },
  { id: 'c06', name: 'Pink bear lounge tee', cut: 'tee', fab: ['plain', '#ee918f'], hem: 0.62, flare: 0.265, sleeve: 0.57, yoke: ['bear', Y.bear(), 'chest'], trim: [B.solid('#e58482')], bands: [['hem', 0.62, 0.632, 0, 1], ['cuff', 0.555, 0.57, 0, 1]], legs: ['plain', '#17171b'], loose: 1 },
  { id: 'c07', name: 'Black abaya, pink piping', cut: 'abaya', fab: ['plain', '#101014'], sat: 0.2, hem: 0.05, flare: 0.4, sleeve: 0.6, trim: [B.piping('#101014', '#d8368c'), B.solid('#d8368c')], bands: [['hem', 0.13, 0.2, 0, 2], ['hem2', 0.25, 0.32, 0, 2], ['cuff', 0.594, 0.6, 1, 1]] },
  { id: 'c08', name: 'Green dress, floral jacket', cut: 'jacket', fab: ['plain', '#4c8b78'], outer: ['water'], hem: 0.26, flare: 0.33, sleeve: 0.5, yoke: ['shell', Y.buttons('#f2f2ea', '#2f6355')], neck: 1, legs: ['plain', '#f5f4f0'], jewel: 1, tie: '#ecebe4' },
  { id: 'c09', name: 'Midnight embroidered kurti', cut: 'kurti', fab: ['jaal'], sat: 0.15, hem: 0.27, flare: 0.33, sleeve: 0.48, yoke: ['dark', Y.neck('#2a2d47', 10)], neck: 1, legs: ['plain', '#14151f'], jewel: 1 },
  { id: 'c10', name: 'Black abaya, sequin lines', cut: 'abaya', fab: ['plain', '#0e0e12'], sat: 0.15, hem: 0.045, flare: 0.36, sleeve: 0.61, yoke: ['sparks', Y.sparks(), 'long'] },
  { id: 'c11', name: 'Pink Kanchipuram saree', cut: 'saree', fab: ['kanchi'], sat: 0.55, trim: [B.zari('#c58645', '#7c2a1c')], bands: [['hem', 0.06, 0.2, 0, 7]], blouse: { fab: ['glitter', '#2d6a66'], sleeve: 0.4, trim: [B.zari('#c58645', '#7c2a1c')], bands: [['cuff', 0.32, 0.4, 0, 1]] }, pallu: { mid: 'kanchi', c: '#d41f5e', b: '#c58645', i: '#7c2a1c' }, jewel: 1, far: '#b9763f' },
  { id: 'c12', name: 'Taupe abaya, tucked cuffs', cut: 'abaya', fab: ['plain', '#857a6d'], hem: 0.05, flare: 0.41, sleeve: 0.61, puff: 1 },
  { id: 'c13', name: 'White gown, silver sleeves', cut: 'gown', fab: ['plain', '#eceef1'], hem: 0.045, flare: 0.46, sleeve: 0.45, gather: 1.1, trim: [B.silverweave()], bands: [['cuff', 0.2, 0.45, 0, 1]], frill: '#f3f4f6', yoke: ['silverneck', Y.scallopneck('#6f747e')], neck: 1, jewel: 1 },
  { id: 'c14', name: 'Black stone-work saree', cut: 'saree', fab: ['dots', '#0b0b0f', SILVER, 8], trim: [B.stonelace('#161c40')], bands: [['hem', 0.06, 0.19, 0, 6]], blouse: { fab: ['dots', '#1b2350', SILVER, 12], sleeve: 0.38, trim: [B.stonelace('#1b2350', SILVER, 7)], bands: [['cuff', 0.34, 0.38, 0, 1]] }, pallu: { mid: 'dots', c: '#0e0f1c', b: '#161c40', i: SILVER, lace: 1 }, jewel: 1, far: '#4a5170' },
  { id: 'c15', name: 'Green lotus silk saree', cut: 'saree', fab: ['lotus'], sat: 0.8, trim: [B.zari('#b98a5e', '#2f74a8')], bands: [['hem', 0.06, 0.17, 0, 6]], blouse: { fab: ['plain', '#2b78ad'], sleeve: 0.41, trim: [B.zari('#c99a74', '#2f74a8', 7)], bands: [['cuff', 0.31, 0.41, 0, 1]] }, pallu: { mid: 'wave', c: '#33679a', b: '#2b78ad', i: '#c79a78' }, jewel: 1, far: '#a58765' },
  { id: 'c16', name: 'Maroon bandhani set', cut: 'kurti', fab: ['bandhani'], hem: 0.47, flare: 0.31, sleeve: 0.45, yoke: ['bneck', Y.neck('#5d2a33', 9)], neck: 1, legs: ['rows'], wide: 1, jewel: 1 },
  { id: 'c17', name: 'Mauve satin saree', cut: 'saree', fab: ['plain', '#86325f'], sat: 1, trim: [B.lines('#8d3468', '#e6c680', 6)], bands: [['hem', 0.08, 0.26, 0, 3]], blouse: { fab: ['plain', '#8a3166'], sleeve: 0.38 }, pallu: { mid: 'lines', c: '#8f366b', b: '#b8839c', i: '#e6c680' }, jewel: 1, tassel: '#7c3470' },
  { id: 'c18', name: 'Cream gold tissue saree', cut: 'saree', fab: ['tissue'], sat: 1, trim: [B.zari('#d3bf83', '#a98f4e', 9)], bands: [['hem', 0.06, 0.2, 0, 5]], blouse: { fab: ['tissue'], sleeve: 0.38 }, pallu: { mid: 'tissue', c: '#d9cfae', b: '#d3bf83', i: '#a98f4e' }, jewel: 1, far: '#cdbd88' },
  { id: 'c19', name: 'Red anarkali with bib work', cut: 'gown', fab: ['plain', '#8b1b2f'], sat: 0.2, hem: 0.24, flare: 0.46, sleeve: 0.58, trim: [B.floral('#6f1d2c', '#eadfd0', '#8fb0ba', 9)], bands: [['hem', 0.24, 0.34, 0, 5]], yoke: ['red', Y.bib('#7e1f33', '#eadfd0', '#7fa9b8', 0.74, 0.97)], neck: 1, legs: ['plain', '#8b1b2f'], legBand: 1, jewel: 1, far: '#b09a94' },
  { id: 'c20', name: 'Gunmetal bead-work saree', cut: 'saree', fab: ['beads'], sat: 1, trim: [B.lines('#3c454f', '#b98a4a', 2)], bands: [['hem', 0.06, 0.1, 0, 4]], blouse: { fab: ['plain', '#39434e'], sleeve: 0.38, sat: 1 }, pallu: { mid: 'beads', c: '#3c454f', b: '#4a2418', i: '#d79a45', bead: 1 }, jewel: 1 },
  { id: 'c21', name: 'Everyday black abaya', cut: 'abaya', fab: ['plain', '#131316'], hem: 0.05, flare: 0.35, sleeve: 0.61, bag: 'sling' },
  { id: 'c22', name: 'Mauve bloom belted maxi', cut: 'gown', fab: ['cutout'], sat: 0.35, hem: 0.05, flare: 0.4, sleeve: 0.6, gather: 1.1, trim: [B.solid('#a583b3')], bands: [['waist', 1.045, 1.085, 0, 1]], buckle: 1, jewel: 2 },
  { id: 'c23', name: 'Cream blossom long dress', cut: 'gown', fab: ['spray'], hem: 0.07, flare: 0.42, sleeve: 0.52, trim: [B.blockprint('#f1efe6', '#d8d3c2')], bands: [['cuff', 0.5, 0.52, 0, 1]] },
  { id: 'c24', name: 'Black and white striped kurti', cut: 'kurti', fab: ['stripes'], hem: 0.4, flare: 0.28, sleeve: 0.5, trim: [B.solid('#1a1512'), B.solid('#eeebf0')], bands: [['cuff', 0.445, 0.465, 0, 1], ['cuff2', 0.465, 0.5, 1, 1]], neck: 1, legs: ['plain', '#e9e7ee'], jewel: 1 },
  { id: 'c25', name: 'Midnight posy gown', cut: 'gown', fab: ['posy'], hem: 0.17, flare: 0.42, sleeve: 0.45, gather: 1.4, trim: [B.crochet('#12162b', '#58b53a', '#d98a3a')], bands: [['waist', 1.1, 1.13, 0, 3]], yoke: ['green', Y.vee('#58b53a', '#d98a3a')], neck: 2, legs: ['plain', '#caa044'], jewel: 1 },
  { id: 'c26', name: 'Brown brocade gown', cut: 'gown', fab: ['lattice'], sat: 0.5, hem: 0.05, flare: 0.42, sleeve: 0.45 },
  { id: 'c27', name: 'Royal blue satin saree', cut: 'saree', fab: ['plain', '#1f1e76'], sat: 1, trim: [B.solid('#201f7c')], bands: [['hem', 0.06, 0.075, 0, 1]], blouse: { fab: ['gilt'], sleeve: 0.47 }, pallu: { mid: 'plain', c: '#1f1e76', b: '#1f1e76', i: '#1f1e76' }, jewel: 1 },
  { id: 'c28', name: 'Yellow rose chiffon maxi', cut: 'gown', fab: ['melt'], hem: 0.05, flare: 0.43, sleeve: 0.61, puff: 2, gather: 1.2 },
  { id: 'c29', name: 'Mauve abaya, puff sleeves', cut: 'abaya', fab: ['plain', '#8b6a70'], hem: 0.05, flare: 0.4, sleeve: 0.61, puff: 1 },
];
export const SCARVES = [
  { id: 's01', name: 'Ivory satin hijab', fab: ['plain', '#efe8d6'], sat: 0.8, front: 0.2, folds: 1.3 },
  { id: 's03', name: 'White embroidered hijab', fab: ['threadwork'], front: 0.42, point: 1 },
  { id: 's07', name: 'Red and blue brush hijab', fab: ['brush'], front: 0.3, point: 1, side: 0.24 },
  { id: 's09', name: 'Black shimmer scarf', fab: ['bandhej', '#191a22', '#8b8fa0'], front: 0.14, back: 0.5 },
  { id: 's10', name: 'Red lattice hijab', fab: ['waves'], front: 0.34, point: 1 },
  { id: 's11', name: 'Teal glitter hijab', fab: ['glitter', '#1c4757'], front: 0.3, folds: 1.3 },
  { id: 's12', name: 'Plum stone hijab', fab: ['stones', '#47252e'], front: 0.4, point: 1 },
  { id: 's21', name: 'Pink cotton hijab', fab: ['crinkle', '#e79dab'], front: 0.28, back: 0.42, fringe: '#eab0bb' },
  { id: 's22', name: 'Mauve fringed hijab', fab: ['crinkle', '#bd9dbb'], front: 0.24, fringe: '#c9aec8' },
  { id: 's23', name: 'Leaf green cotton scarf', fab: ['crinkle', '#6ea22f'], front: 0.33, folds: 1.5 },
  { id: 's26', name: 'Golden beige scarf', fab: ['crinkle', '#cdae70'], front: 0.27, folds: 1.5 },
  { id: 's28', name: 'Yellow rose chiffon scarf', fab: ['melt'], front: 0.42, folds: 1.2, skew: 0.5 },
  { id: 's29', name: 'Mauve scarf', fab: ['plain', '#8d6c72'], front: 0.28, back: 0.5 },
  { id: 's04', name: 'Navy leaf dupatta', fab: ['creeper'], edge: 1, col: '#262b52', front: 0.36, folds: 1.3 },
  { id: 's16', name: 'Maroon cloud scarf', fab: ['cloud'], front: 0.34, folds: 1.5, fringe: '#7a3a40' },
  { id: 's19', name: 'Red bandhani shawl', fab: ['bandhej', '#a4243c'], front: 0.36, folds: 1.3 },
  { id: 's25', name: 'Olive green shawl', fab: ['crinkle', '#6d8f2e'], front: 0.36, folds: 1.5 },
];
// sold in the clothes shops, in any colour
export const SHOPWEAR = [
  { id: 'n01', name: 'One-shoulder wrap maxi', make: 'wrap' }, { id: 'n02', name: 'Sundress with tied straps', make: 'sun' },
  { id: 'n03', name: 'Pleated maxi with loose top', make: 'pleat' }, { id: 'n04', name: 'Western set with fringes', make: 'west' },
  { id: 'n05', name: 'Star print playsuit', cut: 'halter', print: 'starlet', hem: 0.44, flare: 0.275, bands: [['waist', 1.06, 1.069, 0, 1]] },
  { id: 'n06', name: 'Royal coat with half cape', make: 'coat', royal: 1 }, { id: 'n07', name: 'Parade uniform with long cape', make: 'parade', royal: 1 },
  { id: 'n08', name: "King's robe with fur edge", make: 'robe', royal: 1 }, { id: 'n09', name: 'Court tunic with gold sleeves', make: 'court', royal: 1 },
  ...FASHION.map((d) => d.cut ? d : { ...d, make: 'fashion' }),
];
export { FASHION };
export const isShopwear = (id) => /^n\d\d$/.test(id || '');
export const SUNHAT = { id: 'sunhat', name: 'White sun hat' };   // o.sunhat: over the hair or over a scarf
const byId = new Map([...DRESSES, ...SCARVES, ...SHOPWEAR].map((d) => [d.id, d]));
export const dressOf = (id) => id && byId.get(id), isDress = (id) => /^c\d\d$/.test(id || ''), isScarf = (id) => /^s\d\d$/.test(id || '');
// the little picture on a wardrobe card: one place in img/dresses.webp, seven across and seven down, drawn by the game itself
export const dressPic = (d) => { const i = d === SUNHAT ? DRESSES.length + SCARVES.length : DRESSES.includes(d) ? DRESSES.indexOf(d) : DRESSES.length + SCARVES.indexOf(d); return `${(i % 7) / 6 * 100}% ${Math.floor(i / 7) / 6 * 100}%`; };
export const dressColor = (id) => fabric(...byId.get(id).fab).t.userData.avg;
// slips a dress on. What is on the head stays as it is: scarf, hijab and hat are chosen by themselves
export function wearDress(o, id) { const d = byId.get(id); o.full = id; o.shawl = 'none'; o.jewel = d.jewel ? 'heart' : o.jewel || 'none'; if (d.bag) o.bag = d.bag; return o; }

// cloth of a grown woman: where it is pulled (bust, armpit, waist, crotch, knee, ankle) the folds begin, and they fade on the way. b: place on the figure in metres
export const PULL = `float ray(vec2 p, vec2 o, vec2 d, float w, float L, float f, float ph){ vec2 r = p - o; float t = dot(r, d), s = dot(r, vec2(-d.y, d.x)), v = w * (0.3 + max(t, 0.0) / L); return smoothstep(0.0, 0.025, t) * (1.0 - smoothstep(L * 0.45, L, t)) * exp(-s * s / (v * v)) * cos(s / v * f + ph); }
      float hump(float x, float c, float w){ float q = (x - c) / w; return exp(-q * q); }
      float pullA(vec3 b){ float ax = abs(b.x), sd = b.x > 0.0 ? 1.0 : -1.0, h = 0.0; vec2 p = vec2(ax, b.y); float fr = smoothstep(-0.04, 0.0, b.z), bk = 1.0 - smoothstep(-0.07, -0.03, b.z);
        if (ax > 0.2 && b.y > 1.15) { float a = atan(b.z + 0.055, b.y - 1.4); return smoothstep(0.2, 0.222, ax) * (0.5 * sin((ax - 0.2) * 62.0 + 1.7 * sin(a + 0.6) + sd) * hump(ax, 0.235, 0.05) * smoothstep(0.6, 2.2, abs(a)) + 0.22 * sin(ax * 34.0 - 1.3 * cos(a))); }
        if (b.y > 0.98) { h += fr * (0.55 * ray(p, vec2(0.092, 1.262), normalize(vec2(-0.22, -1.0)), 0.045, 0.24, 3.4, 0.4 * sd) + 0.5 * ray(p, vec2(0.15, 1.335), normalize(vec2(-0.75, -0.55)), 0.03, 0.12, 3.0, 0.3)); h += bk * (0.5 * ray(p, vec2(0.145, 1.34), normalize(vec2(-0.45, -1.0)), 0.04, 0.26, 3.2, 0.6 * sd)); h += 0.08 * sin(b.y * 118.0 + 1.6 * sin(ax * 21.0 + sd) + sd) * hump(b.y, 1.115, 0.036) * smoothstep(0.03, 0.12, ax); }
        else { vec2 l = vec2(ax, b.y); h += 0.6 * fr * ray(l, vec2(0.012, 0.862), normalize(vec2(1.0, 0.34)), 0.035, 0.13, 3.2, 0.5 * sd) + 0.4 * fr * ray(l, vec2(0.015, 0.85), normalize(vec2(1.0, -0.42)), 0.03, 0.11, 2.8, 0.0) + 0.45 * bk * ray(l, vec2(0.02, 0.83), normalize(vec2(1.0, 0.1)), 0.04, 0.13, 3.4, 0.2 * sd);
          h += (0.14 * bk + 0.03) * sin(b.y * 128.0 + 1.4 * sin(ax * 40.0) + sd * 0.7) * hump(b.y, 0.492, 0.042); h += 0.5 * sin(b.y * 122.0 + 2.2 * sin(atan(b.z + 0.02, ax - 0.095)) + sd) * (1.0 - smoothstep(0.09, 0.2, b.y)); }
        return b.y > 1.15 ? h * (1.0 - smoothstep(0.172, 0.198, ax)) : h; }
      float pull(vec3 b){ return pullA(b); }
      // how far a point lies outside the neckline, in metres: W half width, F depth in front, B depth behind
      float neckE(vec3 b, float W, float F, float B){ float D = mix(B, F, smoothstep(-0.1, -0.035, b.z)), y = max(0.0, 1.497 - b.y) / D, x = abs(b.x) / W; return (sqrt(x * x + y * y) - 1.0) * min(W, D); }
`;
// ---- the cloth material: picture by the metre, borders, yoke, neckline, folds, satin shine and glittering work ----
let blank = null; const none = () => blank || (blank = (() => { const t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 0]), 1, 1); t.needsUpdate = true; return t; })());
const pad4 = (a, f) => { const r = a.slice(0, 4); while (r.length < 4) r.push(f()); return r; };
export function dye(m, p) {
  const F = m.userData.fab = Object.assign({ lo: -9, hi: 9, clip: 0, hemY: -9, hemC: '#000', cutX: 9 }, m.userData.fab), T = p.trim, bands = (p.bands || []).map((b) => F.her && F.slim && /^cuff/.test(b[0]) ? [b[0], b[1] - F.slim, b[2] - F.slim, ...b.slice(3)] : b); m.userData.look = {}; m.castShadow = true;
  m.material.color.set(p.fab.t.userData.avg); m.material.roughness = p.rough ?? mix(0.92, 0.46, p.sat || 0); if (p.far) { const h = bands.find((b) => b[0] === 'hem'); if (h) { F.hemY = h[2]; F.hemC = p.far; } }
  const U = { uFab: { value: p.fab.t }, uFS: { value: new THREE.Vector2(p.fab.w, p.fab.h) }, uMap: { value: p.map || 0 }, uGore: { value: p.gore || 12 }, uTrim: { value: T ? T.t : none() }, uTN: { value: T ? T.n : 1 }, uBand: { value: pad4(bands.map((b) => new THREE.Vector4(/^cuff/.test(b[0]) ? 2 : /^end/.test(b[0]) ? 3 : 1, b[1], b[2], b[3])), () => new THREE.Vector4()) }, uBR: { value: pad4(bands.map((b) => b[4]), () => 0) },
    uYoke: { value: p.yoke || none() }, uYR: { value: new THREE.Vector4(...(p.yr || [0, 0, 0, 0])) }, uNeck: { value: p.neck || 0 }, uUp: { value: p.up || 0 }, uOpen: { value: p.open || 0 }, uSlit: { value: p.slit || 0 }, uSat: { value: p.sat || 0 }, uFold: { value: p.fold ?? 1 }, uCutY: { value: new THREE.Vector2(F.lo, F.hi) }, uCutX: { value: F.cutX || 9 }, uFace: { value: F.clip === 3 ? 1 : 0 }, uDy: m.userData.shift = { value: p.up || 0 }, uTuck: { value: p.tuck || 0 }, uHalt: { value: p.halter || 0 }, uDrape: { value: p.drape || 0 }, uVent: { value: p.vent || 0 }, uNk: { value: new THREE.Vector4(...(p.cutout || [1, 0, 0, 0])) }, uNe: { value: p.cutout ? p.cutout[4] : 2 }, uLace: { value: p.lace ? p.lace.t : none() }, uLaceOn: { value: p.lace ? 1 : 0 } };
  m.material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vB; varying vec2 vU; attribute float ao; varying float vAo;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvB = position; vU = uv; vAo = ao;');
    sh.fragmentShader = `${F.her ? '#define HER\n' : ''}varying vec3 vB; varying vec2 vU; varying float vAo; uniform sampler2D uFab, uTrim, uYoke; uniform vec2 uFS, uCutY; uniform float uMap, uGore, uTN, uNeck, uUp, uOpen, uSlit, uSat, uFold, uCutX, uFace, uDy, uTuck, uHalt, uDrape, uVent, uNe, uLaceOn; uniform sampler2D uLace; uniform vec4 uNk; uniform vec4 uBand[4], uYR; uniform float uBR[4];
      // halter neck: how far a point is inside the cut edge, in metres. The back is open above the waist, the front closes at the neck band
      float haltE(vec3 b){ float y = b.y - uUp, ax = abs(b.x), th = atan(ax, b.z + 0.03);
        // a jacket: open in a V down to the button, and cut away below it
        if (uHalt > 7.5) return b.z < 0.0 || ax > 0.2 ? 0.1 : y > 1.13 ? ax - 0.078 * pow(clamp((y - 1.13) / 0.33, 0.0, 1.3), 0.85) : ax - 0.3 * max(0.0, 1.02 - y);
        // bare shoulders with a band round each arm
        if (uHalt > 6.5) { if (ax > 0.2) return min(ax - 0.215, 0.3 - ax); return mix(1.385, 1.335, smoothstep(0.6, 1.5, th)) - y; }
        if (uHalt > 5.5) { float H = 1.53 - (b.z > -0.045 ? uNk.z : uNk.w), r = pow(pow(ax / uNk.x, uNe) + pow(max(0.0, 1.53 - y) / H, uNe), 1.0 / uNe), e = (r - 1.0) * H * 0.6; return uNk.y > 0.0 ? min(e, mix(0.19, uNk.y, smoothstep(1.31, 1.4, y)) - ax) : e; }
        if (uHalt > 4.5) return y > 1.3 ? 0.176 - ax : 0.1;
        if (uHalt > 3.5) return ax - 0.072 - 0.1 * smoothstep(0.62, 1.0, y) - 0.012 * smoothstep(0.5, 0.1, y);
        if (uHalt > 2.5) { float t = mix(1.385, 1.325, smoothstep(0.6, 1.5, th)); t = mix(t, 1.3, smoothstep(1.6, 2.6, th)) - 0.02 * exp(-pow(ax / 0.032, 2.0)) * step(0.0, b.z); return min(t - y, 0.19 - ax); }
        if (uHalt > 1.5) { if (b.x < -0.2) return min(ax - 0.222, 0.298 - ax); float t = 1.342 + 0.155 * smoothstep(-0.2, 0.1, b.x) ; return min(b.x > 0.09 ? 0.1 : (t - y) * 0.85, 0.246 - b.x); }
        float o = y < 1.185 ? 3.1416 + (1.185 - y) * 8.0 : 3.1416 - 1.56 * pow(clamp((y - 1.185) / 0.17, 0.0, 1.0), 0.5); float e = (o - th) * 0.13; if (y > 1.29) e = min(e, mix(0.176, 0.052, smoothstep(1.335, 1.51, y)) - ax); if (y > 1.36) { e = min(e, b.z + 0.03); e = min(e, (ax - (y - 1.405) * 0.42) * 0.9 + (y < 1.405 ? 1.0 : 0.0)); } return e; }
      float ch(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float cn(vec2 x){ vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(ch(i), ch(i + vec2(1, 0)), f.x), mix(ch(i + vec2(0, 1)), ch(i + vec2(1, 1)), f.x), f.y); }
      float f2(vec2 u){ return cn(u + 11.0) + 0.45 * cn(u * 2.3 + 3.0); }
      ${F.her ? PULL : ''}float wrapX(float y){ return mix(0.015, 0.135, pow(clamp((y - 0.46) / 0.62, 0.0, 1.0), 0.8)); }
      float foldH(vec3 b){ if (uDrape > 0.5) { vec2 d = b.xy - vec2(0.13, 1.1); float r = length(d), a = atan(d.y, -d.x), w = smoothstep(0.015, 0.07, r) * (1.0 - smoothstep(0.22, 0.46, r)) * smoothstep(-0.06, 0.02, b.z) * (b.y < 1.1 && b.x > wrapX(b.y) ? 0.0 : 1.0); float s = sin(a * 13.0 + 0.9 * sin(r * 11.0)); return mix(0.62, 0.62 + 0.6 * s * abs(s), w); } if (uMap > 1.5) return 0.45 + 0.3 * cn(vec2(vU.x * 60.0, vU.y * 7.0)); float a = atan(abs(b.x), b.z + 0.03) * 1.3 + b.x * 2.2, k = uMap < 0.5 ? smoothstep(0.17, 0.25, abs(b.x)) * step(1.15, b.y) : 0.0; float t = f2(vec2(a * 3.4 + b.y * 1.5, b.y * 3.6)); 
#ifdef HER
      if (uMap < 0.5) return 0.72 + (t - 0.72) * 0.25 + 0.55 * pull(b);
#endif
      return k > 0.0 ? mix(t, f2(vec2(b.x * 24.0, atan(b.z + 0.055, b.y - 1.413) * 1.2)), k) : t; }
      ` + sh.fragmentShader.replace('void main() {', `void main() {
      if (vB.y < uCutY.x || vB.y > uCutY.y || abs(vB.x) > uCutX) discard;
#ifdef HER
      if (uNeck > 0.5 && (uNeck < 1.5 || vB.z < -0.05) && neckE(vB, uNeck < 1.5 ? 0.088 : 0.08, 0.094, 0.052) < 0.0) discard;
      if (uNeck < -0.5 && vB.y > 1.508 - 0.3 * (vB.z + 0.045) && abs(vB.x) < 0.12) discard;   // a low standing collar, cut clean
      if (uNeck > 1.5 && vB.z > -0.05)
#else
      if (uNeck > 0.5 && vB.z > -0.05)
#endif
      { float X = abs(vB.x), Yn = 1.497 + uUp - vB.y; if (uNeck < 1.5 ? (X * X / 0.0075 + Yn * Yn / 0.0082 < 1.0 && Yn > -0.1) : (Yn < 0.098 - X * 1.36)) discard; }
      if (uOpen > 0.0 && vB.z > 0.0 && abs(vB.x) < uOpen * mix(1.0, 1.55, smoothstep(1.2, 0.3, vB.y))) discard;
      if (uSlit > 0.0 && vB.y < uSlit && abs(vB.z + 0.03) < 0.012 + (uSlit - vB.y) * 0.05) discard;
if (uHalt > 0.5) { if (haltE(vB) < 0.0) discard; }
      if (uVent > 0.5 && vB.z > 0.0 && vB.y < 0.46 && abs(vB.x - 0.015) < (0.46 - vB.y) * 0.17) discard;
      if (uFace > 0.5 && vB.z > 0.0) { vec2 e = vec2(vB.x / 0.061, (vB.y - uDy - 1.643) / 0.083); if (dot(e, e) < 1.0) discard; }`).replace('#include <color_fragment>', `#include <color_fragment>
      float zari = 0.0; bool armP = uMap < 0.5 && abs(vB.x) > 0.21 && vB.y > 1.15; float fh = foldH(vB);
      {
        vec3 b = vB, dx = dFdx(vB), dy = dFdy(vB); vec2 q, qx, qy, uv, gx, gy; float R = 0.17;
        if (armP) { q = vec2(b.y - 1.418 - uUp, b.z + 0.056); qx = dx.yz; qy = dy.yz; } else if (uMap < 0.5) { q = vec2(b.x, (b.z + 0.03) * 1.5); qx = vec2(dx.x, dx.z * 1.5); qy = vec2(dy.x, dy.z * 1.5); } else { q = vec2(b.x, b.z + 0.03); qx = dx.xz; qy = dy.xz; }
        float ang = atan(q.y, q.x), l2 = max(dot(q, q), 1e-5), ax = (q.x * qx.y - q.y * qx.x) / l2, ay = (q.x * qy.y - q.y * qy.x) / l2;
        if (uMap > 1.5) { uv = vU; gx = dFdx(vU); gy = dFdy(vU); }
        else if (armP) { R = 0.062; uv = vec2(ang * R, b.x); gx = vec2(ax * R, dx.x); gy = vec2(ay * R, dy.x); }
        else if (uMap < 0.5) { uv = vec2(-ang * R, b.y); gx = vec2(-ax * R, dx.y); gy = vec2(-ay * R, dy.y); }
        else { float st = 6.28319 / uGore, k = floor(ang / st); R = sqrt(l2); uv = vec2(-(ang - (k + 0.5) * st) * R + k * uFS.x * 0.37, b.y); gx = vec2(-ax * R, dx.y); gy = vec2(-ay * R, dy.y); }
        vec4 c = textureGrad(uFab, uv / uFS, gx / uFS, gy / uFS); float seam = 0.0;
        if (uMap > 0.5 && uMap < 1.5) { float st = 6.28319 / uGore, e = abs(fract(ang / st + 0.5) - 0.5) * st * sqrt(l2); seam = 1.0 - smoothstep(0.0006, 0.0016, e); }
        if (uYR.x > 0.0 && b.z > -0.045 && !armP) { vec2 y = vec2(b.x / (2.0 * uYR.x) + 0.5, (b.y - uYR.z) / (uYR.y - uYR.z)); if (uYR.w > 0.0) y.y = fract((b.y) / uYR.w); if (y.x > 0.002 && y.x < 0.998 && y.y > 0.0 && y.y < 1.0) { vec2 s = vec2(1.0 / (2.0 * uYR.x), 1.0 / (uYR.w > 0.0 ? uYR.w : uYR.y - uYR.z)); vec4 t = textureGrad(uYoke, y, vec2(dx.x, dx.y) * s, vec2(dy.x, dy.y) * s); c = mix(c, vec4(t.rgb, max(t.a, 0.5)), smoothstep(0.12, 0.4, t.a)); } }
        if (uLaceOn > 0.5 && !armP) { float yy = b.y, w = 0.62 + 0.3 * exp(-pow((yy - 1.08) / 0.12, 2.0)) + 0.05 * sin(yy * 42.0), e = abs(ang < 1.5708 && ang > -1.5708 ? ang : 3.14159 - abs(ang)); if (yy > 0.8 && yy < 1.31 && e < w) c = mix(textureGrad(uLace, uv / 0.09, gx / 0.09, gy / 0.09), vec4(c.rgb * 0.5, c.a), step(w - 0.05, e)); }
        for (int i = 0; i < 4; i++) { vec4 B = uBand[i]; if (B.x < 0.5) continue; float s, d1, d2, w = B.z - B.y; if (B.x < 1.5) { if (armP) continue; s = (b.y - B.y) / w; d1 = dx.y / w; d2 = dy.y / w; } else if (B.x < 2.5) { if (b.y < 1.15 || abs(b.x) < 0.2) continue; s = (B.z - abs(b.x)) / w; d1 = dx.x / w; d2 = dy.x / w; } else { s = (vU.y - B.y) / w; d1 = dFdx(vU.y) / w; d2 = dFdy(vU.y) / w; }
          if (s < 0.0 || s > 1.0) continue; float n = uBR[i] / 6.28319; vec2 t = vec2(-ang * n, 1.0 - (B.w + 1.0 - mix(0.015, 0.985, s)) / uTN); vec2 t1 = vec2(-ax * n, d1 / uTN), t2 = vec2(-ay * n, d2 / uTN); if (B.x > 2.5) { t.x = vU.x * uBR[i]; t1.x = gx.x * uBR[i]; t2.x = gy.x * uBR[i]; } c = i == 0 ? textureGrad(uTrim, t, t1, t2) : i == 1 ? textureGrad(uTrim, t, t1, t2) : textureGrad(uTrim, t, t1, t2); }
        zari = clamp((c.a - 0.52) * 2.1, 0.0, 1.0); diffuseColor.rgb = c.rgb; if (uHalt > 0.5) diffuseColor.rgb = mix(uOpen < 0.0 ? diffuseColor.rgb * 0.5 : vec3(0.008), diffuseColor.rgb, smoothstep(0.0026, 0.004, haltE(b) + (uHalt > 1.5 ? 1.0 : 0.0))); if (uHalt > 1.5) diffuseColor.rgb *= mix(0.72, 1.0, smoothstep(0.0055, 0.0075, haltE(b)));
        if (uMap < 1.5) { diffuseColor.rgb *= 1.0 - 0.28 * seam; } if (uVent > 0.5 && b.z > 0.0 && b.y > 0.46) diffuseColor.rgb *= mix(0.45, 1.0, smoothstep(0.0006, 0.0028, abs(b.x - wrapX(b.y))));
        if (armP && uTuck > 0.0 && abs(b.x) > 0.44) { float k = (abs(b.x) - 0.44) / 0.17; float r = k < 0.62 ? abs(fract(k * 6.5 + 0.12 * sin(ang * 2.0)) - 0.5) : 0.5 + 0.4 * sin(ang * 26.0) * step(uTuck, 1.5); diffuseColor.rgb *= 0.72 + 0.56 * r; }
        vec2 wv = uv * 900.0; float near = 1.0 / (1.0 + 0.5 * dot(vViewPosition, vViewPosition)); diffuseColor.rgb *= 1.0 - 0.05 * near * (1.0 - sin(wv.x) * sin(wv.y));
        float sh = smoothstep(0.25, 1.15, fh); diffuseColor.rgb *= mix(1.0, 0.76 + 0.34 * fh, min(1.0, uFold)) * mix(1.0, 0.66 + 0.95 * sh * sh, uSat * min(1.0, uFold) * 0.75);
        diffuseColor.rgb *= 1.0 - vAo;   // deep in a pleat it is darker
        // stones and zari catch the light in turn as she moves
        vec2 cell = floor(uv * 420.0); float g = fract(ch(cell) * 7.0 + dot(normalize(vViewPosition), vec3(3.1, 5.3, 2.7)) * 2.0); diffuseColor.rgb *= 1.0 + zari * (0.12 + 1.1 * step(0.9, g) * near * 2.0);
      }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.34, zari * 0.85);').replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float amp = 0.013 * uFold * (1.0 + uSat * 0.7) / (1.0 + 0.12 * length(vViewPosition)); vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float dt = dot(sx, r1); vec2 dh = vec2(dFdx(fh), dFdy(fh)) * amp; if (abs(dh.x) + abs(dh.y) < 0.02) { vec3 gr = sign(dt) * (dh.x * r1 + dh.y * r2)${F.her ? ' * smoothstep(0.05, 0.4, abs(dot(normal, normalize(vViewPosition))))' : ''}; normal = normalize(abs(dt) * normal - gr); } }`);
  };
  m.material.customProgramCacheKey = () => F.her ? 'dress5h' : 'dress5'; return m;
}

// ---- the dressed body as a height map, so a pallu, dupatta or scarf lies on what is worn underneath ----
class Relief {
  constructor(body, layers) {
    const D = this.D = 0.02, X = this.X = 40, Yn = this.Y = 84, Zn = this.Z = 40; this.f = new Float32Array(X * Yn).fill(-9); this.b = new Float32Array(X * Yn).fill(9); this.t = new Float32Array(X * Zn).fill(-9); this.pts = [];
    for (const m of [body, ...layers]) { const P = m.geometry.attributes.position, ix = m.geometry.index.array, seen = new Uint8Array(P.count), a = new Float32Array(9);
      for (let k = 0; k < ix.length; k += 3) { let far = false; for (let c = 0; c < 3; c++) { const i = ix[k + c]; a[c * 3] = P.getX(i); a[c * 3 + 1] = P.getY(i); a[c * 3 + 2] = P.getZ(i); if (Math.abs(a[c * 3]) > 0.4 || a[c * 3 + 1] > 1.58) far = true; else if (!seen[i]) { seen[i] = 1; if (m !== body || a[c * 3 + 1] > 1.35) this.pts.push(a[c * 3], a[c * 3 + 1], a[c * 3 + 2], m, i); } }
        if (far) continue; for (let u = 0; u <= 3; u++) for (let v = 0; v <= 3 - u; v++) { const w = 3 - u - v, x = (a[0] * u + a[3] * v + a[6] * w) / 3, y = (a[1] * u + a[4] * v + a[7] * w) / 3, z = (a[2] * u + a[5] * v + a[8] * w) / 3; this.put(x, y, z); } } }
    const fill = (A, w, h, e) => { for (let r = 0; r < 2; r++) { const c = A.slice(); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (c[j * w + i] === e) { let s = 0, n = 0; for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + p, b = j + q; if (a >= 0 && b >= 0 && a < w && b < h && c[b * w + a] !== e) { s += c[b * w + a]; n++; } } if (n > 1) A[j * w + i] = s / n; } } }; fill(this.f, X, Yn, -9); fill(this.b, X, Yn, 9); fill(this.t, X, Zn, -9);
  }
  put(x, y, z) { const i = Math.round(x / this.D) + 20, j = Math.round(y / this.D), k = Math.round(z / this.D) + 20; if (i < 0 || i >= this.X || k < 0 || k >= this.Z || j < 0 || j >= this.Y) return; const a = j * this.X + i, c = k * this.X + i; if (z > this.f[a]) this.f[a] = z; if (z < this.b[a]) this.b[a] = z; if (y > this.t[c]) this.t[c] = y; }
  read(A, w, h, u, v, e) { u = Math.min(w - 1.001, Math.max(0, u)); v = Math.min(h - 1.001, Math.max(0, v)); const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; let s = 0, n = 0; for (const [p, q, k] of [[0, 0, (1 - a) * (1 - b)], [1, 0, a * (1 - b)], [0, 1, (1 - a) * b], [1, 1, a * b]]) { const z = A[(j + q) * w + i + p]; if (z !== e) { s += z * k; n += k; } } return n > 0.15 ? s / n : null; }
  front(x, y) { return this.read(this.f, this.X, this.Y, x / this.D + 20, y / this.D, -9); }
  back(x, y) { return this.read(this.b, this.X, this.Y, x / this.D + 20, y / this.D, 9); }
  top(x, z) { return this.read(this.t, this.X, this.Z, x / this.D + 20, z / this.D + 20, -9); }
}
// a sheet of cloth from rows of points; it takes the movement of whatever lies nearest below it
function follow(body, rel, P, headW, seat) {   // seat: gives back the skin on a chair and how far the clothes below move there
  const off = seat && new Float32Array(P.length);
  const n = P.length / 3, I = new Uint16Array(n * 4), W = new Float32Array(n * 4), S = rel.pts, bone = (s) => body.skeleton.bones.findIndex((b) => b.name === s), head = bone('Head'), acc = new Map(), o = { headW };
  const cells = new Map(), H = 0.05, key = (x, y, z) => Math.floor(x / H) * 73856093 ^ Math.floor(y / H) * 19349663 ^ Math.floor(z / H) * 83492791; for (let q = 0; q < S.length; q += 5) { const k = key(S[q], S[q + 1], S[q + 2]); let l = cells.get(k); if (!l) cells.set(k, l = []); l.push(q); }
  for (let v = 0; v < n; v++) { const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2], hw = o.headW ? o.headW(v, x, y, z) : 0; acc.clear(); if (hw > 0) acc.set(head, hw);
    if (hw < 1) { let best = []; for (let R = 1; R < 4 && !best.length; R++) for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) for (let c = -R; c <= R; c++) { const l = cells.get(key(x + a * H, y + b * H, z + c * H)); if (l) for (const q of l) { const d = (S[q] - x) ** 2 + (S[q + 1] - y) ** 2 + (S[q + 2] - z) ** 2; if (best.length < 5) best.push([d, q]); else { let m = 0; for (let e = 1; e < 5; e++) if (best[e][0] > best[m][0]) m = e; if (d < best[m][0]) best[m] = [d, q]; } } }
      let s = 0; for (const b of best) s += b[2] = 1 / (b[0] + 1e-4); for (const [, q, k] of best) { const ud = S[q + 3].userData, i = S[q + 4], A = S[q + 3].geometry.attributes, sk = seat && ud.sit ? ud.sit.skin : seat && ud.skins ? ud.skins[1] : [A.skinIndex, A.skinWeight]; if (seat && ud.sit) for (let c = 0; c < 3; c++) off[v * 3 + c] += (ud.sit.seat[0].array[i * 3 + c] - ud.sit.stand[0].array[i * 3 + c]) * k / s; for (let c = 0; c < 4; c++) { const w = sk[1].getComponent(i, c) * k / s * (1 - hw); if (w > 0) { const bi = sk[0].getComponent(i, c); acc.set(bi, (acc.get(bi) || 0) + w); } } } if (!best.length) acc.set(bone('spine_03'), 1 - hw); }
    const L = [...acc].sort((a, b) => b[1] - a[1]).slice(0, 4), t = L.reduce((a, b) => a + b[1], 0) || 1; L.forEach(([b, w], c) => { I[v * 4 + c] = b; W[v * 4 + c] = w / t; }); }
  return [I, W, off];
}
function drapeMesh(body, rel, nu, nv, P, uv, o = {}) {
  const idx = [], [I, W] = follow(body, rel, P, o.headW);
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  if (o.even) for (let r = 0; r < o.even; r++) blur(I, W, nu, nv);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); g.setIndex(idx); g.computeVertexNormals();
  if (o.loop) { const N = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, v = new THREE.Vector3(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); } }
  const m = new THREE.SkinnedMesh(g, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, metalness: 0 })); m.bind(body.skeleton, body.bindMatrix); m.frustumCulled = false; m.castShadow = true; return m;
}
function blur(I, W, nu, nv) { const I2 = I.slice(), W2 = W.slice(), a = new Map(); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { a.clear(); for (const [p, q, k] of [[0, 0, 2], [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1]]) { const x = i + p, y = j + q; if (x < 0 || y < 0 || x > nu || y > nv) continue; const v = y * (nu + 1) + x; for (let c = 0; c < 4; c++) if (W2[v * 4 + c] > 0) a.set(I2[v * 4 + c], (a.get(I2[v * 4 + c]) || 0) + W2[v * 4 + c] * k); } const v = j * (nu + 1) + i, L = [...a].sort((x, y) => y[1] - x[1]).slice(0, 4), t = L.reduce((x, y) => x + y[1], 0); for (let c = 0; c < 4; c++) { I[v * 4 + c] = L[c] ? L[c][0] : 0; W[v * 4 + c] = L[c] ? L[c][1] / t : 0; } } }
// smooths a grid of points, then lifts it clear of the clothes below
function settle(rel, P, nu, nv, times, off, fixed) { const S = nu + 1; for (let r = 0; r < times; r++) { const o = P.slice(); for (let j = 1; j < nv; j++) for (let i = 1; i < nu; i++) { const v = (j * S + i) * 3; if (fixed && fixed(j)) continue; for (let c = 0; c < 3; c++) P[v + c] = o[v + c] * 0.5 + (o[v + c - 3] + o[v + c + 3] + o[v + c - S * 3] + o[v + c + S * 3]) * 0.125; } }
  if (off) for (let v = 0; v < P.length; v += 3) { if (fixed && fixed(Math.floor(v / 3 / S))) continue; const x = P[v], y = P[v + 1], z = P[v + 2]; if (y > 1.52) continue; if (z > -0.03) { const f = rel.front(x, y); if (f !== null && z < f + off) P[v + 2] = f + off; } else { const b = rel.back(x, y); if (b !== null && z > b - off) P[v + 2] = b - off; } } return P; }

// lays a sheet on the clothes themselves, not on the coarse height map: everywhere at least `off` clear of them, and along the chest, the shoulder and both edges not further away than that. The free end only hangs.
function hug(body, rel, P, nu, nv, off) {
  const Q = rel.pts, n = Q.length / 5, S = nu + 1, H = 0.03, cells = new Map(), key = (a, b, c) => (a + 64) * 65536 + (b + 64) * 256 + c + 64, fl = (v) => Math.floor(v / H);
  for (let q = 0; q < n; q++) { if (Math.abs(Q[q * 5]) > 0.23) continue; const k = key(fl(Q[q * 5]), fl(Q[q * 5 + 1]), fl(Q[q * 5 + 2])); let l = cells.get(k); if (!l) cells.set(k, l = []); l.push(q); }
  const out = (x, y, z) => { let w = 0, sx = 0, sy = 0, sz = 0, s = 0, any = false; const a = fl(x), b = fl(y), c = fl(z); for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) { const l = cells.get(key(a + i, b + j, c + k)); if (l) for (const q of l) { const N = Q[q * 5 + 3].geometry.attributes.normal, e = Q[q * 5 + 4], nx = N.getX(e), ny = N.getY(e), nz = N.getZ(e), dx = x - Q[q * 5], dy = y - Q[q * 5 + 1], dz = z - Q[q * 5 + 2], h = dx * nx + dy * ny + dz * nz, side = dx * dx + dy * dy + dz * dz - h * h; if (side > 0.0009 || Math.abs(h) > 0.06) continue; const g = Math.exp(-side / 0.00012) * Math.exp(-h * 170) * (Q[q * 5 + 3] === body ? 0.02 : 1); w += g; s += g * h; sx += g * nx; sy += g * ny; sz += g * nz; any = true; } } if (!any || w < 1e-14) return null; const l = Math.hypot(sx, sy, sz) || 1; return [s / w, sx / l, sy / l, sz / l]; };
  const M = new Float32Array(P.length);
  for (let r = 0; r < 4; r++) { M.fill(0);
    for (let j = 0; j <= nv; j++) { const v = j / nv, lie = sm(0.04, 0.12, v) * (1 - sm(0.6, 0.7, v)), tight = sm(0.3, 0.42, v); for (let i = 0; i <= nu; i++) { const u = i / nu, q = (j * S + i) * 3, d = out(P[q], P[q + 1], P[q + 2]); if (!d) continue; const edge = 1 - sm(0, 0.3, Math.min(u, 1 - u)), pull = lie * Math.max(edge, mix(0.35, 0.85, tight)), wst = sm(0.98, 1.02, P[q + 1]) * (1 - sm(1.1, 1.14, P[q + 1])), o = off * (1 - 0.6 * edge * lie * (1 - wst)) + 0.004 * wst, need = d[0] < o ? o - d[0] : (o - d[0]) * pull; if (v < 0.04 && need > 0) continue; for (let c = 0; c < 3; c++) M[q + c] = d[c + 1] * need; } }
    if (r < 3) for (let t = 0; t < (r ? 1 : 3); t++) { const o = M.slice(); for (let j = 1; j < nv; j++) for (let i = 0; i <= nu; i++) for (let c = 0; c < 3; c++) { const v = (j * S + i) * 3 + c, a = i ? o[v - 3] : o[v], b = i < nu ? o[v + 3] : o[v]; M[v] = o[v] * 0.5 + (a + b + o[v - S * 3] + o[v + S * 3]) * 0.125; } }
    for (let v = 0; v < P.length; v++) P[v] += M[v]; }
}
// a long cloth that goes over her left shoulder: a hanging dupatta
function overShoulder(body, rel, up, k) {
  const nu = 30, nv = 84, P = new Array((nu + 1) * (nv + 1) * 3), uv = new Array((nu + 1) * (nv + 1) * 2); let L = 0, prev = null;
  // [part of the way, inner edge x, y, outer edge x, y, side(1 front, 0 top, -1 back)]
  const A = [[0, 0.02, k.low, 0.2, k.low + 0.03, 1], [0.12, 0.03, mix(k.low, 1.0, 0.45), 0.19, mix(k.low, 1.0, 0.45), 1], [0.26, 0.05, 1.12, 0.165, 1.1, 1], [0.36, 0.055, 1.33, 0.16, 1.3, 1], [0.44, 0.052, 1.45, 0.16, 1.4, 1]];
  const Bk = [[0.56, 0.055, 1.44, 0.165, 1.41, -1], [0.66, 0.045, 1.3, 0.18, 1.28, -1], [0.8, 0.01, mix(k.low2, 1.2, 0.5), 0.205, mix(k.low2, 1.2, 0.5), -1], [1, -0.02, k.low2, 0.23, k.low2 + 0.02, -1]];
  const at = (T, u) => { let i = 1; while (i < T.length - 1 && u > T[i][0]) i++; const a = T[i - 1], b = T[i], g = T[Math.max(0, i - 2)], h = T[Math.min(T.length - 1, i + 1)], t = (u - a[0]) / (b[0] - a[0]); return [1, 2, 3, 4].map((c) => { const m1 = (b[c] - g[c]) / 2, m2 = (h[c] - a[c]) / 2, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * b[c] + (t3 - t2) * m2; }); };
  for (let j = 0; j <= nv; j++) { const v = j / nv, top = v > 0.44 && v < 0.56; let e; if (!top) e = at(v <= 0.44 ? A : Bk, v); else { const a = at(A, 0.44), b = at(Bk, 0.56), t = (v - 0.44) / 0.12; e = a.map((q, c) => mix(q, b[c], t)); }
    const row = []; for (let i = 0; i <= nu; i++) { const u = i / nu, x = mix(e[0], e[2], u), y0 = mix(e[1], e[3], u) + up * sm(1.0, 1.3, mix(e[1], e[3], u)), nar = Math.hypot(e[0] - e[2], e[1] - e[3]), tight = Math.min(1, 0.16 / nar), pl = (0.5 + 0.5 * Math.sin(u * TAU * 6.5 + 0.6 * Math.sin(v * 9))) * (0.005 + 0.011 * tight) + 0.005 * Math.sin(u * 9 + v * 7); let y = y0, z;
      if (!top) { const f = v <= 0.44 ? rel.front(x, y) : rel.back(x, y), s = v <= 0.44 ? 1 : -1; z = (f === null ? s * 0.03 - 0.03 : f) + s * (0.011 + pl); } else { const t = (v - 0.44) / 0.12, zf = (rel.front(x, 1.4 + up) ?? 0.04) + 0.014, zb = (rel.back(x, 1.41 + up) ?? -0.11) - 0.014; z = mix(zf, zb, t); const h = rel.top(x, z); y = Math.max(mix(e[1], e[3], u) + up, h === null ? 0 : Math.min(h, 1.53 + up) + 0.012 + pl * 0.8); }
      row.push([x, y, z]); }
    if (prev) L += Math.hypot(row[15][0] - prev[0], row[15][1] - prev[1], row[15][2] - prev[2]); prev = row[15]; row.forEach((p, i) => { const q = j * (nu + 1) + i; P[q * 3] = p[0]; P[q * 3 + 1] = p[1]; P[q * 3 + 2] = p[2]; uv[q * 2] = i / nu; uv[q * 2 + 1] = L; }); }
  settle(rel, P, nu, nv, 2, 0.008); return { m: drapeMesh(body, rel, nu, nv, P, uv, { even: 2 }), L };
}

// open over both shoulders: round the back of the neck, one end down each side of the front
function overBoth(body, rel, up, k) {
  const nu = 26, nv = 120, S = nu + 1, P = new Array(S * (nv + 1) * 3), uv = new Array(S * (nv + 1) * 2); let L = 0, prev = null;
  // way, inner edge x y, outer edge x y, side; from the hem of one end to the middle of the back
  const T = [[0, 0.075, k.low, 0.19, k.low + 0.01, 1], [0.3, 0.07, 0.95, 0.18, 0.95, 1], [0.48, 0.07, 1.2, 0.175, 1.18, 1], [0.6, 0.066, 1.38, 0.172, 1.34, 1], [0.66, 0.062, 1.45, 0.172, 1.4, 1], [0.76, 0.055, 1.462, 0.17, 1.39, -1], [0.88, 0.032, 1.458, 0.11, 1.25, -1], [1, 0, 1.452, 0, 1.2, -1]];
  for (let j = 0; j <= nv; j++) { const v = j / nv, sd = v < 0.5 ? 1 : -1, w = 1 - Math.abs(2 * v - 1); let i0 = 1; while (i0 < T.length - 1 && w > T[i0][0]) i0++; const a = T[i0 - 1], b = T[i0], t = (w - a[0]) / (b[0] - a[0]), e = [1, 2, 3, 4].map((c) => mix(a[c], b[c], t)), over = w > 0.66 && w < 0.76, front = w <= 0.66, row = [];
    for (let i = 0; i <= nu; i++) { const u = i / nu, x = mix(e[0], e[2], u) * sd, h = mix(e[1], e[3], u); let y = h + up * sm(1.0, 1.3, h), z; const pl = (0.5 + 0.5 * Math.sin(u * TAU * 5 + 0.6 * Math.sin(v * 11))) * 0.011 + 0.003 * Math.sin(u * 8 + v * 9);
      if (over) { const q = (w - 0.66) / 0.1, zf = (rel.front(x, 1.4 + up) ?? 0.04) + 0.014, zb = (rel.back(x, 1.41 + up) ?? -0.11) - 0.014; z = mix(zf, zb, q); const p = rel.top(x, z); y = Math.max(y, p === null ? 0 : Math.min(p, 1.53 + up) + 0.012 + pl * 0.8); } else { const f = front ? rel.front(x, y) : rel.back(x, y), s = front ? 1 : -1; z = (f === null ? s * 0.03 - 0.03 : f) + s * (0.011 + pl); }
      row.push([x, y, z]); }
    if (prev) L += Math.hypot(row[13][0] - prev[0], row[13][1] - prev[1], row[13][2] - prev[2]); prev = row[13]; row.forEach((p, i) => { const q = j * S + i; for (let c = 0; c < 3; c++) P[q * 3 + c] = p[c]; uv[q * 2] = sd > 0 ? i / nu : 1 - i / nu; uv[q * 2 + 1] = L; }); }
  // the inner edge changes sides at the middle of the back only by sign of x, so the sheet stays whole
  settle(rel, P, nu, nv, 4, 0.008); return { m: drapeMesh(body, rel, nu, nv, P, uv, { even: 2 }), nu, nv };
}
// a hanging cloth keeps to the shoulder when the arm moves, and on a chair it lies in the lap; the end behind her stops on the seat
function shawlSeat(body, rel, m, nu, nv, back) {
  const S = nu + 1, bn = body.skeleton.bones, g = m.geometry, A = g.attributes, P = A.position.array, n = A.position.count, pb = bn.findIndex((b) => /^pelvis/.test(b.name)), sp = bn.findIndex((b) => b.name === 'spine_03'), cl = { l: bn.findIndex((b) => /^clavicle_l/.test(b.name)), r: bn.findIndex((b) => /^clavicle_r/.test(b.name)) };
  const calm = (I) => { for (let v = 0; v < n; v++) for (let c = 0; c < 4; c++) { const q = /^(upperarm|lowerarm|hand).*_(l|r)$/.exec(bn[I.getComponent(v, c)].name); if (q) I.setComponent(v, c, P[v * 3 + 1] > 1.36 && cl[q[2]] >= 0 ? cl[q[2]] : sp); } };
  calm(A.skinIndex); const [i2, w2, off] = follow(body, rel, P, null, true); for (let r = 0; r < 3; r++) blur(i2, w2, nu, nv); const I2 = new THREE.BufferAttribute(i2, 4), W2 = new THREE.BufferAttribute(w2, 4); calm(I2);
  if (back) for (let v = 0; v < n; v++) if (Math.floor(v / S) > nv * 0.55) for (let c = 0; c < 4; c++) if (/^(thigh|calf|foot)/.test(bn[I2.getComponent(v, c)].name)) I2.setComponent(v, c, pb);
  m.userData.shawl = 1; m.userData.skins = [[A.skinIndex, A.skinWeight], [I2, W2]]; seatEnd(m, nu, back ? nv : 0, 0.55); const u = m.userData.sit, Q = u.seat[0].array;
  if (!back) { u.skin = [I2, W2]; for (let c = 0; c < P.length; c++) Q[c] = P[c]; }
  for (let r = 0; r < 3; r++) { const o = off.slice(); for (let j = 1; j < nv; j++) for (let i = 1; i < nu; i++) for (let c = 0; c < 3; c++) { const v = (j * S + i) * 3 + c; off[v] = (2 * o[v] + o[v - 3] + o[v + 3] + o[v - S * 3] + o[v + S * 3]) / 6; } }
  for (let v = 0; v < n; v++) if (!back || Math.floor(v / S) < nv * 0.5) for (let c = 0; c < 3; c++) Q[v * 3 + c] += off[v * 3 + c];
  const q = new THREE.BufferGeometry(); q.setAttribute('position', u.seat[0]); q.setIndex(g.index); q.computeVertexNormals(); u.seat[1] = q.attributes.normal; return m;
}
// the ways to wear a scarf. o.wear: hijab (also when nothing is set), shoulder, neck, both
export const WEARS = [['hijab', 'Hijab'], ['shoulder', 'One shoulder'], ['both', 'Both shoulders'], ['neck', 'Round the neck']];
export const wearOf = (o) => isScarf(o.head) ? (WEARS.some((w) => w[0] === o.wear) ? o.wear : 'hijab') : null;
function shawlOn(body, rel, up, s, how) {
  if (how === 'neck') return scarfOn(body, rel, up, { ...s, front: 0.21, side: 0.11, back: 0.13, folds: 1.5, skew: -0.3, point: 0, fringe: s.fringe || '#' + fabric(...s.fab).t.userData.avg.toString().replace('#', '') }, true);
  const F = fabric(...s.fab), edge = s.edge && how === 'shoulder' ? piece('dup' + s.id, 512, 512, dupattaPaint(s)) : null, one = how === 'shoulder', r = one ? overShoulder(body, rel, up, { low: 0.46, low2: 0.5 }) : overBoth(body, rel, up, { low: 0.52 }); dye(r.m, { fab: edge ? { t: edge, w: 1, h: 0.62 } : { t: F.t, w: 0.7, h: F.h }, map: 2, sat: s.sat || 0.1, fold: 1, up });
  return [shawlSeat(body, rel, r.m, one ? 30 : r.nu, one ? 84 : r.nv, one)];
}

// the pallu of a saree, one length of cloth: tucked in behind, round her right hip, up across the front, in narrow pleats over the left shoulder, then hanging down her back
const PNU = 44, PNV = 100, knife = (p) => { p -= Math.floor(p); return p < 0.7 ? sm(0, 0.7, p) : 1 - sm(0.7, 1, p); };   // one pleat: a long rise and a short fall
function pallu(body, rel, up, nu = PNU, nv = PNV, OFF = 0.013) {
  const S = nu + 1, B = new Array(S * (nv + 1) * 3), at = (T, v) => { let i = 1; while (i < T.length - 1 && v > T[i][0]) i++; const a = T[i - 1], b = T[i], g = T[Math.max(0, i - 2)], h = T[Math.min(T.length - 1, i + 1)], w = b[0] - a[0], t = Math.min(1, Math.max(0, (v - a[0]) / w)), t2 = t * t, t3 = t2 * t; return [1, 2, 3, 4].map((c) => { const m1 = i > 1 ? (b[c] - g[c]) / (b[0] - g[0]) * w : b[c] - a[c], m2 = i < T.length - 1 ? (h[c] - a[c]) / (h[0] - a[0]) * w : b[c] - a[c]; return (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * b[c] + (t3 - t2) * m2; }); };
  // how far the dressed body reaches in every direction, stretched taut like cloth
  const NB = 72, NH = 50, y0 = 0.42, dy = 0.02, H = new Float32Array(NB * NH), Q = rel.pts, bin = (a) => (a / TAU + 2) * NB;
  for (let q = 0; q < Q.length; q += 5) { const x = Q[q], y = Q[q + 1], z = Q[q + 2] + 0.03, h = Math.round((y - y0) / dy); if (h < 0 || h >= NH || (y > 1.3 && Math.abs(x) > 0.155)) continue; const r = Math.hypot(x, z), b = Math.round(bin(Math.atan2(x, z))); for (let d = -1; d <= 1; d++) { const c = h * NB + (b + d) % NB; H[c] = Math.max(H[c], r - 0.002 * Math.abs(d)); } }
  for (let h = 0; h < NH; h++) for (let k = 0; k < 10; k++) { const c = H.slice(h * NB, h * NB + NB); for (let b = 0; b < NB; b++) { const m = (c[(b + 1) % NB] + c[(b + NB - 1) % NB]) / 2; if (!c[b] || k < 5) H[h * NB + b] = Math.max(c[b], c[b] ? m : Math.max(c[(b + 1) % NB], c[(b + NB - 1) % NB])); } }
  { const c = H.slice(), g = (h, b) => c[Math.min(NH - 1, Math.max(0, h)) * NB + b]; for (let h = 0; h < NH; h++) for (let b = 0; b < NB; b++) H[h * NB + b] = Math.max(g(h, b), Math.min(Math.max(g(h - 1, b), g(h - 2, b)), Math.max(g(h + 1, b), g(h + 2, b)))); }   // the rows of the skirt lie further apart than ours
  const reach = (a, y) => { const h = Math.min(NH - 1.001, Math.max(0, (y - y0) / dy)), j = Math.floor(h), u = h - j, g = bin(a), b = Math.floor(g), w = g - b, L = (k) => H[k * NB + b % NB] * (1 - w) + H[k * NB + (b + 1) % NB] * w; return L(j) * (1 - u) + L(j + 1) * u; };
  // [part of the way, upper edge: direction (0 = front, minus = her right) and height, lower edge the same], later the same edges as places on the front, the shoulder and the back
  const own = !!body.geometry.userData.grown, A = [...(own ? [[0, -4.05, 1.085, -4.05, 0.985], [0.1, -2.85, 1.088, -2.8, 0.935], [0.19, -1.78, 1.105, -1.62, 0.885]] : [[0, -2.95, 1.09, -2.95, 1.065], [0.1, -2.3, 1.1, -2.2, 0.985], [0.19, -1.55, 1.12, -1.45, 0.885]]), [0.28, -0.95, 1.185, -0.72, 0.915], [0.36, -0.47, 1.3, 0.02, 1.06], [0.42, 0.0, 1.39, 0.6, 1.23]];
  const Fr = [[0.28, -0.13, 1.185, -0.1, 0.915], [0.36, -0.06, 1.3, 0.003, 1.06], [0.42, 0.012, 1.385, 0.08, 1.23], [0.48, 0.068, 1.465, 0.137, 1.43]], Bk = [[0.55, 0.068, 1.465, 0.139, 1.435], [0.64, 0.06, 1.33, 0.143, 1.32], [0.8, 0.032, 0.98, 0.172, 0.975], [1, 0.006, 0.54, 0.2, 0.55]], lift = (y) => y + up * sm(1.0, 1.3, y), hang = new Float32Array(S).fill(9), py = new Float32Array(S);
  for (let j = 0; j <= nv; j++) { const v = j / nv; for (let i = 0; i <= nu; i++) { const u = i / nu, q = (j * S + i) * 3; let p;
    const round = () => { const e = at(A, v), a = mix(e[0], e[2], u), y = lift(mix(e[1], e[3], u)), r = reach(a, y) + mix(-0.014, OFF, sm(0, 0.09, v)); return [Math.sin(a) * r, y, Math.cos(a) * r - 0.03]; }, front = () => { const e = at(Fr, v), x = mix(e[0], e[2], u), y = lift(mix(e[1], e[3], u)); return [x, y, (rel.front(x, y) ?? 0.03) + OFF]; };
    if (v <= 0.48) { const k = sm(0.29, 0.41, v); if (k <= 0) p = round(); else if (k >= 1) p = front(); else { const a = round(), b = front(); p = a.map((c, n) => mix(c, b[n], k)); } }
    else if (v < 0.55) { const t = (v - 0.48) / 0.07, a = at(Fr, 0.48), b = at(Bk, 0.55), x = mix(mix(a[0], a[2], u), mix(b[0], b[2], u), t), ya = lift(mix(a[1], a[3], u)), yb = lift(mix(b[1], b[3], u)), z = mix((rel.front(x, ya) ?? 0.02) + OFF, (rel.back(x, yb) ?? -0.1) - OFF, t), h = rel.top(x, z), cap = 1.505 + up - 0.32 * (x - 0.066); p = [x, Math.max(mix(ya, yb, t), Math.min(h ?? 0, cap) + OFF), z]; }
    else { const e = at(Bk, v), x = mix(e[0], e[2], u), y = lift(mix(e[1], e[3], u)); let z = (rel.back(x, y) ?? 9) - OFF - (own ? 0.011 : 0) * sm(0.93, 1.0, y) * (1 - sm(1.12, 1.2, y)); if (hang[i] < 9) z = Math.min(z, hang[i] + 0.1 * (py[i] - y)); hang[i] = z > 1 ? hang[i] : z; py[i] = y; p = [x, y, z > 1 ? -0.1 : z]; }
    B[q] = p[0]; B[q + 1] = p[1]; B[q + 2] = p[2]; } }
  settle(rel, B, nu, nv, 7, 0); if (own) hug(body, rel, B, nu, nv, OFF < 0.015 ? 0.0045 : 0.009);
  for (let j = Math.round(nv * 0.4); j <= nv * 0.64; j++) { const v = j / nv, k = sm(0.4, 0.46, v) * (1 - sm(0.58, 0.64, v)); for (let i = 0; i <= nu; i++) { const u = i / nu, e = 1 - sm(0, 0.16, Math.min(u, 1 - u)), q = (j * S + i) * 3, h = rel.top(B[q], B[q + 2]); if (h !== null && h < 1.54 + up) B[q + 1] = mix(B[q + 1], Math.min(B[q + 1], h + 0.004), e * k * sm(1.4, 1.43, B[q + 1] - up)); } }   // both edges lie down on the blouse
  // then the pleats, laid on along the way the cloth faces: loose round the hip, narrow and sharp on the shoulder, opening again towards the end
  const P = B.slice(), uv = new Array(S * (nv + 1) * 2), ao = new Float32Array(S * (nv + 1)), g3 = (j, i, c) => B[(Math.min(nv, Math.max(0, j)) * S + Math.min(nu, Math.max(0, i))) * 3 + c]; let L = 0;
  for (let j = 0; j <= nv; j++) { const v = j / nv, wide = Math.hypot(g3(j, 0, 0) - g3(j, nu, 0), g3(j, 0, 1) - g3(j, nu, 1), g3(j, 0, 2) - g3(j, nu, 2)), sharp = sm(0.24, 0.44, v), amp = mix(0.0045, 0.0085, sharp) + 0.007 * sm(0.62, 1, v); if (j) L += Math.hypot(...[0, 1, 2].map((c) => g3(j, nu >> 1, c) - g3(j - 1, nu >> 1, c)));
    for (let i = 0; i <= nu; i++) { const u = i / nu, a = [0, 1, 2].map((c) => g3(j, i + 1, c) - g3(j, i - 1, c)), b = [0, 1, 2].map((c) => g3(j + 1, i, c) - g3(j - 1, i, c)); let n = [b[1] * a[2] - b[2] * a[1], b[2] * a[0] - b[0] * a[2], b[0] * a[1] - b[1] * a[0]]; const l = Math.hypot(...n) || 1; n = n.map((c) => c / l); { const o = v > 0.47 && v < 0.56 ? n[1] : v < 0.47 ? n[0] * g3(j, i, 0) + n[2] * (g3(j, i, 2) + 0.03) : -n[2]; if (o < 0) n = n.map((c) => -c); }
      const loose = 0.5 + 0.5 * Math.sin(u * 15 + 1.1 * Math.sin(v * 13) + 0.8 * Math.sin(u * 7 + v * 5)), k = mix(loose, knife(u * 6 + 0.05 * Math.sin(v * 11)), sharp), q = (j * S + i) * 3, d = amp * k * sm(0, 0.06, v) * mix(1, sm(0, 0.07, Math.min(u, 1 - u)), (own ? Math.max(sharp, sm(0.2, 0.3, v)) : sharp) * (1 - sm(0.6, 0.75, v))); for (let c = 0; c < 3; c++) P[q + c] += n[c] * d; ao[j * S + i] = (1 - k) * (1 - k) * mix(0.24, 0.4, sharp) * sm(0, 0.06, v); uv[(j * S + i) * 2] = u; uv[(j * S + i) * 2 + 1] = L; } }
  const m = drapeMesh(body, rel, nu, nv, P, uv, { even: 5 }), bn = body.skeleton.bones, I = m.geometry.attributes.skinIndex, cl = bn.findIndex((b) => /^clavicle_l/.test(b.name)), sp = bn.findIndex((b) => b.name === 'spine_03');
  for (let v = 0; v < I.count; v++) for (let c = 0; c < 4; c++) { const b = bn[I.getComponent(v, c)].name; if (/^(upperarm|lowerarm|hand)/.test(b)) I.setComponent(v, c, P[v * 3 + 1] > 1.36 && cl >= 0 ? cl : sp); }   // the cloth lies on the shoulder, the arm moves below it
  // seated: the end behind her falls straight down from the waist, it does not go forward with the legs
  const W = m.geometry.attributes.skinWeight, pb = bn.findIndex((b) => /^pelvis/.test(b.name)), I2 = I.clone(), W2 = W.clone(), leg = (b) => /^(thigh|calf|foot)/.test(bn[b].name); for (let v = 0; v < I.count; v++) if (Math.floor(v / S) > nv * 0.55) for (let c = 0; c < 4; c++) if (leg(I2.getComponent(v, c))) I2.setComponent(v, c, pb); m.userData.skins = [[I, W], [I2, W2]]; if (own) seatEnd(m, nu, nv, 0.55);
  m.geometry.setAttribute('ao', new THREE.BufferAttribute(ao, 1)); return { m, L };
}
// On a chair the cloth that hangs down her back ends on the seat: every thread is taken in a little from the shoulder blades down, and the last bit lies on the seat behind her. SEAT is the height of the seat as her resting pose sees it.
const SEAT = 0.864, LIE = 0.045;
function seatEnd(m, nu, nv, from) {
  const S = nu + 1, g = m.geometry, A = g.attributes.position, [I, W] = m.userData.skins[1], n = A.count, Q = new Float32Array(A.array), I2 = I.clone(), W2 = W.clone(), j0 = Math.ceil(from * nv), Y0 = 1.3;
  for (let i = 0; i <= nu; i++) { const at = (j) => j * S + i, yE = A.getY(at(nv)); if (yE > SEAT) continue; const f = (Y0 - SEAT + LIE) / (Y0 - yE); let k = j0;
    for (let j = j0; j <= nv; j++) { const y = A.getY(at(j)); if (y >= Y0) continue; const y1 = Y0 - (Y0 - y) * f, yy = Math.max(SEAT, y1), v = at(j); while (k < nv - 1 && A.getY(at(k + 1)) > yy) k++; const a = at(k), b = at(k + 1), u = Math.min(1, Math.max(0, (A.getY(a) - yy) / Math.max(1e-5, A.getY(a) - A.getY(b)))), d = yy - y1;
      Q[v * 3] = mix(A.getX(a), A.getX(b), u); Q[v * 3 + 1] = yy + 0.004 * sm(0, 0.02, d); Q[v * 3 + 2] = mix(A.getZ(a), A.getZ(b), u) - d; const c0 = u < 0.5 ? a : b; for (let c = 0; c < 4; c++) { I2.setComponent(v, c, I.getComponent(c0, c)); W2.setComponent(v, c, W.getComponent(c0, c)); } } }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(Q, 3)); q.setIndex(g.index); q.computeVertexNormals(); m.userData.sit = { stand: [A, g.attributes.normal], seat: [q.attributes.position, q.attributes.normal], skin: [I2, W2] };
}
// the same drape for the plain sarees of the village: one colour with a zari border, no picture needed
export function plainPallu(body, layers, color, zari, silk) {
  const { m } = pallu(body, reliefOf(body, layers), topology(body.geometry, body.skeleton.bones).dh, 36, 64, 0.019), c = new THREE.Color(color), z = new THREE.Color(zari), U = m.geometry.attributes.uv, A = m.geometry.attributes.ao, C = new Float32Array(U.count * 3); m.material.color.copy(c); m.material.vertexColors = true; m.material.roughness = silk ? 0.55 : 0.9;
  for (let v = 0; v < U.count; v++) { const u = U.getX(v), e = Math.floor(v / 37) >= 58 || u < 0.08 || u > 0.92, k = 1 - A.getX(v); for (const [j, n] of ['r', 'g', 'b'].entries()) C[v * 3 + j] = k * (e ? z[n] / Math.max(0.01, c[n]) : 1); } m.geometry.setAttribute('color', new THREE.BufferAttribute(C, 3)); m.geometry.deleteAttribute('ao'); m.geometry.deleteAttribute('uv'); return m;
}

// ---- scarves: over the head, round the neck and falling on chest, shoulders and back ----
function scarfOn(body, rel, up, s, wrapOnly) {
  const H = headOf(body), nu = 96, hv = wrapOnly ? 0 : 14, nk = 5, dv = 26, nv = hv + nk + dv, P = [], uv = [], cz = -0.035, rows = [];
  const wa = (a) => Math.atan2(Math.sin(a), Math.cos(a)), q0 = (a) => { const f = Math.cos(a); return f > 0 ? mix(2.28, 2.52, f * f) : mix(2.28, 2.1, f * f); };
  const len = (a) => { const f = wa(a - (s.skew || 0) * 0.5), side = s.side || (wrapOnly ? 0.36 : 0.15), front = s.front - side * (s.point ? 1 : 0.0); let L = side; if (s.point) L += Math.max(0, front) * Math.pow(Math.max(0, 1 - Math.abs(f) / 1.15), 1.25); else L = mix(side, s.front, bell(f, 0.95)); if (s.back) L = Math.max(L, side + (s.back - side) * Math.pow(Math.max(0, 1 - Math.abs(wa(a - Math.PI)) / 1.2), 1.15)); return L; };
  const fo = s.folds || 1;
  for (let i = 0; i <= nu; i++) { const a = i / nu * TAU, sa = Math.sin(a), ca = Math.cos(a), col = [];
    for (let j = 0; j < hv; j++) { const q = q0(a) * Math.pow(j / (hv - 0.0), 0.92), k = sm(0.6, 1.6, q), bun = 0.02 * Math.max(0, -ca) * bell(q - 1.35, 0.55), wr = 0.0022 * Math.sin(q * 17 + sa * 5) * sm(0.35, 1.2, Math.abs(wa(a))); col.push(H.at(a, q, 0.0135 + bun + wr * k)); }
    const p1 = [sa * 0.092, 1.497 + up - 0.012 * Math.max(0, ca), cz + ca * (ca > 0 ? 0.105 : 0.088)];
    if (hv) { const e = H.at(a, q0(a), 0.0135); for (let j = 0; j < nk; j++) { const t = j / nk, b = 0.006 * Math.sin(t * Math.PI * 2.2 + a * 2 + 1) * fo; col.push([mix(e[0], p1[0], t) + sa * b, mix(e[1], p1[1], t), mix(e[2], p1[2], t) + ca * b]); } } else for (let j = 0; j < nk; j++) { const t = j / nk; col.push([p1[0] * (0.8 + 0.2 * t), p1[1] + 0.035 * (1 - t), cz + (p1[2] - cz) * (0.8 + 0.2 * t)]); }
    // stretch the cloth over chest or shoulder: the taut line above the body, then a free fall
    const h0 = Math.hypot(p1[0], p1[2] - cz), pts = [[h0, p1[1]]]; for (let h = h0 + 0.012; h < 0.36; h += 0.012) { const y = rel.top(sa * h, cz + ca * h); if (y === null || y < 1.0) break; pts.push([h, Math.min(y, 1.5 + up) + 0.011]); }
    const hull = [pts[0]]; for (let q = 0; q < pts.length - 1;) { let b = q + 1, bs = -9; for (let w = q + 1; w < pts.length; w++) { const sl = (pts[w][1] - pts[q][1]) / (pts[w][0] - pts[q][0]); if (sl > bs) { bs = sl; b = w; } } if (bs < -2.6) break; hull.push(pts[b]); q = b; }
    const tail = hull[hull.length - 1], path = [...hull, [tail[0] + 0.006, tail[1] - 0.03], [tail[0] + 0.004, tail[1] - 0.9]], Lc = len(a), cum = [0]; for (let q = 1; q < path.length; q++) cum.push(cum[q - 1] + Math.hypot(path[q][0] - path[q - 1][0], path[q][1] - path[q - 1][1]));
    for (let j = 0; j <= dv; j++) { const S = j / dv * Lc; let q = 1; while (q < path.length - 1 && cum[q] < S) q++; const u = (S - cum[q - 1]) / (cum[q] - cum[q - 1]), h = mix(path[q - 1][0], path[q][0], u); const x = sa * h; col.push([x, Math.max(mix(path[q - 1][1], path[q][1], u), mix(0, 1.43 + up, sm(0.12, 0.18, Math.abs(x)))), cz + ca * h]); }
    rows.push(col); }
  // even it out all round, then lay in the folds: soft loops under the chin that run across to one shoulder, and waves towards the edge
  for (let r = 0; r < 7; r++) for (let j = hv; j <= nv; j++) { const L = rows.slice(0, nu).map((c) => c[j].slice()); for (let i = 0; i < nu; i++) { const a = L[(i + nu - 1) % nu], b = L[i], c = L[(i + 1) % nu]; for (let k = 0; k < 3; k++) rows[i][j][k] = (a[k] + 2 * b[k] + c[k]) / 4; } }
  for (let i = 0; i < nu; i++) { const a = i / nu * TAU, sa = Math.sin(a), ca = Math.cos(a), w = wa(a), fr = sm(-0.35, 0.55, ca), Lc = len(a); for (let j = hv; j <= nv; j++) { const t = Math.max(0, (j - hv - nk) / dv), S = t * Lc + (j < hv + nk ? (j - hv - nk) * 0.012 : 0), env = sm(-0.05, 0.03, S) * sm(1, 0.55, t), ph = S * 74 + w * 1.5 + 0.9 * Math.sin(w * 2 + 0.6), loop = Math.pow(0.5 + 0.5 * Math.sin(ph), 1.4) * 0.0125 * fo * fr * env, back = 0.004 * (1 - fr) * Math.sin(S * 60 + w * 2) * env, rad = 0.0075 * (0.6 * Math.sin(a * 9 + 1.5 * Math.sin(a * 2)) + 0.4 * Math.sin(a * 17 + 1)) * sm(0.3, 1, t); const d = loop + back + rad + 0.003, p = rows[i][j]; p[0] += sa * d; p[2] += ca * d; p[1] += loop * 0.35; } }
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(...rows[i % nu][j]);
  let v = 0; for (let j = 0; j <= nv; j++) { if (j) { let d = 0; for (let i = 0; i < nu; i += 6) { const a = rows[i][j - 1], b = rows[i][j]; d += Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); } v += d / (nu / 6); } for (let i = 0; i <= nu; i++) uv.push(i / nu * 0.92, v); }
  settle(rel, P, nu, nv, 1, 0.007, (j) => j < hv + 2); for (let j = 0; j <= nv; j++) for (let c = 0; c < 3; c++) P[(j * (nu + 1) + nu) * 3 + c] = P[j * (nu + 1) * 3 + c];
  const m = drapeMesh(body, rel, nu, nv, P, uv, { loop: true, even: 5, headW: wrapOnly ? null : (q) => { const j = Math.floor(q / (nu + 1)); return j <= hv ? 1 : 1 - sm(hv, hv + nk + 1, j); } });
  m.userData.fab = { clip: wrapOnly ? 0 : 3 }; const F = fabric(...s.fab); dye(m, { fab: F, map: 2, sat: s.sat, up: H.dh, fold: 0.8 }); const out = [m];
  if (!wrapOnly) { // the folded edge round the face
    const pts = [], N = 48; for (let i = 0; i <= N; i++) { const t = i / N * TAU, x = Math.cos(t) * 0.0625, y = 1.643 + H.dh + Math.sin(t) * 0.0845; let z = 0.09; for (let r = 0; r < 5; r++) { const d = [x - H.C[0], y - H.C[1], z - H.C[2]], l = Math.hypot(...d), a = Math.atan2(d[0], d[2]), q = Math.acos(d[1] / l), R = H.R(a, q) + 0.0135; z = H.C[2] + Math.sqrt(Math.max(0.0001, R * R - d[0] * d[0] - d[1] * d[1])); } pts.push(new THREE.Vector3(x, y, z)); }
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.slice(0, -1), true), 64, 0.0042, 6, true); out.push(ride(body, g, 'Head', F.t.userData.avg)); }
  if (s.fringe || wrapOnly) { const c = new THREE.Color(s.fringe || s.col), last = nv * (nu + 1), gp = [], gi = []; for (let i = 0; i < nu * 2; i++) { const a = last + (i >> 1), b = a + 1, t = (i & 1) / 2, x = mix(P[a * 3], P[b * 3], t), y = mix(P[a * 3 + 1], P[b * 3 + 1], t), z = mix(P[a * 3 + 2], P[b * 3 + 2], t), l = 0.022 + 0.008 * Math.sin(i * 7.3), n = gp.length / 3, r = Math.hypot(x, z - cz) || 1, tx = (z - cz) / r * 0.0011, tz = -x / r * 0.0011; gp.push(x - tx, y + 0.002, z - tz, x + tx, y + 0.002, z + tz, x + tx * 0.5 + tx * Math.sin(i * 3), y - l, z + tz); gi.push(n, n + 1, n + 2); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3)); G.setIndex(gi); G.computeVertexNormals(); const I = [], W = []; for (let i = 0; i < nu * 2; i++) for (let k = 0; k < 3; k++) for (let e = 0; e < 4; e++) { const a = last + (i >> 1); I.push(m.geometry.attributes.skinIndex.getComponent(a, e)); W.push(m.geometry.attributes.skinWeight.getComponent(a, e)); }
    G.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(I, 4)); G.setAttribute('skinWeight', new THREE.Float32BufferAttribute(W, 4)); const f = new THREE.SkinnedMesh(G, new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, side: THREE.DoubleSide })); f.bind(body.skeleton, body.bindMatrix); f.frustumCulled = false; f.userData.small = true; out.push(f); }
  return out;
}
// geometry carried by one bone
function ride(body, g, bone, color, o = {}) { const n = g.attributes.position.count, b = body.skeleton.bones.findIndex((q) => q.name === bone); g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(n * 4).map((_, i) => i % 4 ? 0 : b), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Float32Array(n * 4).map((_, i) => i % 4 ? 0 : 1), 4)); const m = new THREE.SkinnedMesh(g, new THREE.MeshStandardMaterial({ color, roughness: 0.85, side: THREE.DoubleSide, ...o })); m.bind(body.skeleton, body.bindMatrix); m.frustumCulled = false; m.castShadow = true; m.userData.small = !o.map; return m; }
// small things lying on the clothes: they move with the cloth under them
function cling(body, rel, g, color, o) { const [I, W] = follow(body, rel, g.attributes.position.array), m = ride(body, g, 'Head', color, o); g.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); return m; }
const lathe = (nu, nv, f) => { const p = [], uv = [], ix = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...f(i / nu * TAU, j / nv)); uv.push(i / nu, j / nv); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1; ix.push(a, c, b, b, c, c + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; };
let knit = null; const knitMap = () => knit || (knit = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#d5d2cb'; x.fillRect(0, 0, 128, 128); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { x.save(); x.translate(i * 16 + 8 + s * 3.6, j * 16 + 8); x.rotate(s * 0.55); x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(0, 0, 3.4, 8, 0, 0, TAU); x.fill(); x.fillStyle = 'rgba(150,145,135,.35)'; x.fillRect(-0.4, -6, 0.8, 12); x.restore(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })());
let leafy = null; const ribbonMap = () => leafy || (leafy = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#f0e9e4'; x.fillRect(0, 0, 256, 64); let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 60; i++) { x.save(); x.translate(r() * 256, r() * 64); x.rotate(r() * 6); x.fillStyle = ['#c58a94', '#8fa58a', '#b3a0bd', '#cbb487', '#8aa3b5'][i % 5]; x.beginPath(); x.ellipse(0, 0, 8, 2.8, 0, 0, TAU); x.fill(); x.restore(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; })());
// a wide white knitted hat with a printed ribbon tied in a bow behind
export function sunHat(body) {
  const H = headOf(body), y0 = H.C[1] + 0.048, rx = 0.101, rz = 0.118, c = -0.016, tilt = (p) => { const z = p[2] - c; return [p[0], p[1] - z * 0.02, p[2]]; };
  const crown = lathe(64, 14, (a, v) => { const q = v * 1.5708, r = Math.pow(Math.sin(q), 0.72), h = 0.106 * Math.pow(Math.max(0, Math.cos(q)), 0.62); return tilt([Math.sin(a) * rx * r, y0 + h, c + Math.cos(a) * rz * r]); });
  const brim = (dy) => lathe(96, 10, (a, v) => { const k = v * 0.118, w = 0.013 * v * v * Math.sin(a * 4 + 0.7) + 0.007 * v * v * Math.sin(a * 7), dr = -0.034 * Math.pow(v, 1.3); return tilt([Math.sin(a) * (rx + k), y0 + dr + w + dy, c + Math.cos(a) * (rz + k)]); });
  const band = lathe(64, 2, (a, v) => tilt([Math.sin(a) * (rx + 0.004), y0 + 0.002 + v * 0.034, c + Math.cos(a) * (rz + 0.004) - 0])), K = () => { const t = knitMap().clone(); t.needsUpdate = true; return t; }, k1 = K(), k2 = K(), rb = ribbonMap().clone(); rb.needsUpdate = true; k1.repeat.set(9, 2.4); k2.repeat.set(16, 2.6); rb.repeat.set(4, 1);
  const bow = []; for (const s of [-1, 1]) { bow.push(new THREE.SphereGeometry(1, 14, 10).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(s * 0.034, y0 + 0.028, c - rz - 0.012), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, s * 0.35)), new THREE.Vector3(0.034, 0.019, 0.011)))); bow.push(new THREE.PlaneGeometry(0.024, 0.1, 1, 6).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(s * 0.026, y0 + 0.004, c - rz - 0.052), new THREE.Quaternion().setFromEuler(new THREE.Euler(1.72, 0, s * 0.35)), new THREE.Vector3(1, 1, 1)))); } bow.push(new THREE.SphereGeometry(0.0125, 10, 8).translate(0, y0 + 0.026, c - rz - 0.014));
  return [ride(body, crown, 'Head', '#fbfaf6', { map: k1 }), ride(body, brim(0), 'Head', '#fbfaf6', { map: k2 }), ride(body, band, 'Head', '#ffffff', { map: rb }), ...bow.map((g) => ride(body, g, 'Head', '#efe6e2', { map: rb }))];
}

// ---- gold: a fine chain with an open heart, two bangles and a thin bracelet ----
export function jewels(body, rel, long, bare) {
  const up = topology(body.geometry, body.skeleton.bones).dh, M = { metalness: 0.35, roughness: 0.28, emissive: '#5a3a06', emissiveIntensity: 0.5 }, out = [], yb = long ? 1.16 : 1.3, z = (x, y) => (rel.front(x, y) ?? 0.05) + 0.005, pts = []; for (let i = 0; i <= 22; i++) { const t = i / 22 * 2 - 1, x = Math.sin(t * 1.5708) * 0.07 * Math.pow(Math.abs(t), 0.35), y = yb + 0.035 + up + (1.475 - yb - 0.035) * Math.pow(Math.abs(t), 1.25); pts.push(new THREE.Vector3(x, y, z(x, y))); }
  const chain = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.0017, 5), heart = (s) => { const q = []; for (let i = 0; i < 26; i++) { const t = i / 26 * TAU, x = 16 * Math.sin(t) ** 3 * s, y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s; q.push(new THREE.Vector3(x, yb + 0.017 + up + y, z(0, yb + up) + 0.004)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q, true), 52, 0.0024, 6, true); };
  if (!bare) out.push(cling(body, rel, chain, '#e2b13c', M), cling(body, rel, heart(0.00105), '#e8b840', M));
  const arm = topology(body.geometry, body.skeleton.bones).arm, bangle = (x, r, w, bone) => { const g = new THREE.TorusGeometry(r, w, 8, 36); g.rotateY(Math.PI / 2); g.scale(1, 0.86, 1.12); g.translate(x, arm.y, arm.z + 0.003); return ride(body, g, bone, '#e2b13c', M); }, wrist = Math.abs(new THREE.Vector3().setFromMatrixPosition(body.skeleton.boneInverses[body.skeleton.bones.findIndex((b) => b.name === 'hand_l')].clone().invert()).x) - 0.035, l = new THREE.Vector3().setFromMatrixPosition(body.skeleton.boneInverses[body.skeleton.bones.findIndex((b) => b.name === 'hand_l')].clone().invert()).x > 0 ? 1 : -1;
  out.push(bangle(-l * wrist, 0.0335, 0.0022, 'lowerarm_r'), bangle(-l * (wrist - 0.012), 0.0338, 0.0022, 'lowerarm_r'), bangle(l * wrist, 0.0325, 0.0016, 'lowerarm_l')); return out;
}

// ---- sewing it all together ----
const gathers = (amp, n, own) => (a, t) => { if (own) { const w = a + 0.18 * Math.sin(a * 3 + 1), s = Math.sin(w * n) * 0.6 + Math.sin(w * Math.round(n * 1.7) + 2) * 0.25 + Math.sin(w * Math.round(n * 0.43)) * 0.4; return amp * (0.3 + 0.6 * s) * sm(0, 0.6, t) * (0.5 + 0.5 * t); }   // closed all round, no step at her side
  const w = a + 0.18 * Math.sin(a * 3 + 1), s = Math.sin(w * n) * 0.6 + Math.sin(w * n * 1.7 + 2) * 0.3 + Math.sin(w * n * 0.43) * 0.5; return amp * (0.35 + 0.65 * s) * sm(0, 0.55, t) * (0.55 + 0.45 * t) + 0.004 * Math.sin(a * 5 + t * 4) * t; };
// the bunch of pleats tucked in at the front of a saree: seven sharp ones falling straight from the waist, the rest of the cloth lies smooth with a few soft folds
export const sareeBunch = (a) => Math.exp(-Math.pow((a - 1.5) / 0.4, 6)), sareePleat = (a) => knife((a - 1.1) * 8.6), softFolds = (a, t) => { const b = sareeBunch(a), k = 0.5 - 0.5 * Math.cos((a - 1.1) * 8.6 * TAU), p = mix(sareePleat(a), k, 0.45 + 0.25 * t); return b * (0.004 + p * (0.01 + 0.015 * t)) * sm(0.02, 0.2, t) + (0.007 * Math.sin(a * 7 + 1 + t * 1.6) + 0.004 * Math.sin(a * 12 + 2)) * sm(0.25, 1, t) * (1 - b); }, sareeFolds = (a, t) => { const b = sareeBunch(a); return b * (0.006 + sareePleat(a) * (0.013 + 0.02 * t)) * sm(0.0, 0.1, t) + (0.005 * Math.sin(a * 8 + t * 5) + 0.004 * Math.sin(a * 13 + 2)) * sm(0.2, 0.9, t) * (1 - b); };
// the top of a skirt moves with the bodice it is sewn to, so no gap opens at the waist when she bends
export function waist(top, sk) { if (!top) return sk; const P = sk.geometry.attributes.position, I = sk.geometry.attributes.skinIndex, W = sk.geometry.attributes.skinWeight, Q = top.geometry.attributes.position, TI = top.geometry.attributes.skinIndex, TW = top.geometry.attributes.skinWeight, V = [...new Set(top.geometry.index.array)].filter((v) => Q.getY(v) > 1.0 && Q.getY(v) < 1.13), a = new Map();
  for (let v = 0; v < P.count; v++) { const x = P.getX(v), y = P.getY(v), z = P.getZ(v), k = sm(0.9, 1.045, y); if (k <= 0) continue; let b = -1, d = 9; for (const q of V) { const e = (Q.getX(q) - x) ** 2 + (Q.getY(q) - y) ** 2 + (Q.getZ(q) - z) ** 2; if (e < d) { d = e; b = q; } } if (b < 0) continue; a.clear(); for (let c = 0; c < 4; c++) { a.set(I.getComponent(v, c), (a.get(I.getComponent(v, c)) || 0) + W.getComponent(v, c) * (1 - k)); a.set(TI.getComponent(b, c), (a.get(TI.getComponent(b, c)) || 0) + TW.getComponent(b, c) * k); }
    if (sk.userData.fall) { a.clear(); const near = []; for (const q of V) { const e = (Q.getX(q) - x) ** 2 + (Q.getY(q) - y) ** 2 + (Q.getZ(q) - z) ** 2; if (e < 0.0016) near.push([q, Math.exp(-e / 0.00016)]); } if (!near.length) near.push([b, 1]); const s = near.reduce((p, q) => p + q[1], 0); for (let c = 0; c < 4; c++) { a.set(I.getComponent(v, c), (a.get(I.getComponent(v, c)) || 0) + W.getComponent(v, c) * (1 - k)); for (const [q, w] of near) a.set(TI.getComponent(q, c), (a.get(TI.getComponent(q, c)) || 0) + TW.getComponent(q, c) * k * w / s); } }   // an even mix of the cloth round it: no small tears at the seam
    const L = [...a].filter((q) => q[1] > 0).sort((p, q) => q[1] - p[1]).slice(0, 4), t = L.reduce((p, q) => p + q[1], 0); for (let c = 0; c < 4; c++) { I.setComponent(v, c, L[c] ? L[c][0] : 0); W.setComponent(v, c, L[c] ? L[c][1] / t : 0); } } return sk; }
// the upper edge of the cloth round the waist lies down on the blouse, so there is no step
export function meet(wrap, top) { const R = clothReach(top, 1.05), P = wrap.geometry.attributes.position; if (!R) return; for (let v = 0; v < P.count; v++) { const y = P.getY(v), k = sm(1.07, 1.122, y); if (k <= 0 || y > 1.2) continue; const x = P.getX(v), z = P.getZ(v) + 0.03, r = Math.hypot(x, z), q = mix(r, Math.min(r, R(Math.atan2(z, x), y) + 0.0022), k); P.setXYZ(v, x / r * q, y, z / r * q - 0.03); } wrap.geometry.computeVertexNormals(); }
// outfits refitted to her new body so far
const FALL = new Set(['c18', 'c01', 'n05', 'c11', 'c14', 'c15', 'c17', 'c20', 'c27']);
// a hanging sash moves with the skirt under it, also on a chair
function alongSkirt(m, sk) { const P = m.geometry.attributes.position, Q = sk.geometry.attributes.position, near = []; if (!sk.userData.skins || P.count > 400) return; m.geometry.computeBoundingBox(); if (m.geometry.boundingBox.min.y > 0.9) return;
  for (let i = 0; i < P.count; i++) { let b = 0, d = 9; for (let q = 0; q < Q.count; q++) { const e = (P.getX(i) - Q.getX(q)) ** 2 + (P.getY(i) - Q.getY(q)) ** 2 + (P.getZ(i) - Q.getZ(q)) ** 2; if (e < d) { d = e; b = q; } } near.push(b); }
  m.userData.skins = sk.userData.skins.map((s) => s.map((a) => { const A = new THREE.BufferAttribute(new a.array.constructor(P.count * 4), 4); near.forEach((q, i) => A.setXYZW(i, a.getX(q), a.getY(q), a.getZ(q), a.getW(q))); return A; })); m.userData.robe = 1; m.geometry.setAttribute('skinIndex', m.userData.skins[0][0]); m.geometry.setAttribute('skinWeight', m.userData.skins[0][1]); }
const kurtiCut = (d) => d.cut === 'kurti' || d.cut === 'tee';
// a dark cloth gets light flowers, a light cloth gets dark ones
const inks = (c) => { const k = new THREE.Color(c), g = { h: 0, s: 0, l: 0 }; k.getHSL(g); const dark = '#' + k.clone().multiplyScalar(g.l > 0.3 ? 0.55 : 0.85).getHexString(); return g.l > 0.72 ? [c, '#2a2d3a'] : [dark, '#e9e6de']; };
export function sew(kit, body, o) {
  const { cloth, robe, G, rigid } = kit, own = byId.get(o.full), her = !!body.geometry.userData.grown, fall = her && FALL.has(own.id), d = own.make ? { ...own, fab: ['plain', kit.color] } : own.solid ? { ...own, fab: [own.print, kit.color] } : own.print ? { ...own, fab: [own.print, ...inks(kit.color)], trim: [B.solid(inks(kit.color)[0])] } : own, up = topology(body.geometry, body.skeleton.bones).dh, out = [], fab = fabric(...d.fab), trim = d.trim && trims(d.id + (own.print ? kit.color : ''), d.trim), hand = /^(hand|thumb_01|index_01|middle_01|ring_01|pinky_01)/;
  const long = d.yoke && d.yoke[2] === 'long', chest = d.yoke && d.yoke[2] === 'chest', yk = d.yoke && yoke(d.yoke[0], d.fab[0] === 'plain' ? d.fab[1] : fab.t.userData.avg, d.yoke[1], 512, long ? 256 : 512), yr = !d.yoke ? null : long ? [0.14, 1.4, 0, 0.14] : chest ? [0.15, 1.37 + up, 1.07, 0] : [0.14, 1.5 + up, 1.5 + up - (d.id === 'c19' || d.id === 'c04' ? 0.34 : 0.28), 0];
  const mat = (x = {}) => ({ fab, trim, bands: d.bands, yoke: yk, yr, neck: d.neck || (fall && d.cut === 'gown' ? -1 : 0), up, sat: d.sat, far: d.far, ...x }), sleeveR = d.cut === 'abaya' ? 0.076 : d.loose ? 0.066 : 0.06;
  const puff = d.puff === 1 ? (ax) => mix(1, 1.18, sm(0.3, 0.46, ax)) * mix(1, 0.5, sm(0.535, 0.575, ax)) : d.puff === 2 ? (ax) => mix(1, 1.25, sm(0.3, 0.5, ax)) * mix(1, 0.52, sm(0.55, 0.58, ax)) : null;
  // leggings, pants or a churidar first
  if (d.legs) { const L = fabric(...d.legs), leg = cloth(body, [[G.waist, 0.01], [G.pelvis, 0.012], [G.thigh, d.wide ? 0.022 : 0.009], [G.calf, d.wide ? 0.036 : 0.008], [G.foot, 0.02]], '#fff', null, null, { lo: 0.075, hi: d.hem + (kurtiCut(d) ? 0.15 : 0.06), leg: d.wide ? [0.1, 0.105] : d.cut === 'tee' ? [0.09, 0.07] : [0.078, 0.05], soft: 6 }); out.push(dye(leg, { fab: L, map: 0, fold: d.wide ? 1.3 : 0.9, trim: d.legBand ? trim : null, bands: d.legBand ? [['hem', 0.08, 0.13, 0, 2]] : [] })); }
  const top = (sl, x = {}) => { const m = cloth(body, [[G.torso, x.t ?? 0.016], [G.arm, 0.014 + (x.e || 0)], [G.fore, 0.013 + (x.e || 0)], [hand, 0.016 + (x.e || 0)], [G.pelvis, (x.t ?? 0.016) + 0.008], ...(body.geometry.userData.grown && (x.neck ?? (d.make ? 0 : d.neck || (fall && d.cut === 'gown'))) ? [[/neck/, 0.01]] : [])], '#fff', (X) => Math.abs(X) < sl + 0.12, null, { lo: 1.03, drape: x.drape ?? 0.92, sleeve: x.r ?? sleeveR, soft: x.soft ?? 6, cutX: sl + up * 0.35, puff: x.puff || puff }); return m; };
  const skirt = (ring, p, over = null) => waist(over, robe(body, { color: '#fff', yTop: 1.085, tuck: 0.024, rTop: 0.235, pad: 0.018, join: true, over: 0.004, ring, S: 112, J: 20, legFollow: 0.7, fall, onto: over, seat: d.legs ? 0.024 : 0.011, ...p }));
  if (d.cut === 'saree') {
    const b = d.blouse, bf = fabric(...b.fab), bt = b.trim && trims(d.id + 'b', b.trim), bl = top(b.sleeve, { neck: 1, t: 0.012, r: 0.058, drape: 0.88 }); dye(bl, { fab: bf, trim: bt, bands: b.bands, sat: b.sat ?? 0.3, neck: 1, up, fold: 0.7 }); out.push(bl);
    const wrap = cloth(body, [[G.torso, 0.02], [G.pelvis, 0.024]], '#fff', null, null, { lo: 1.03, hi: 1.13, drape: 0.93 }); if (fall) meet(wrap, bl); const sk = skirt(wrap.userData.ring, { yHem: 0.06, rHem: fall ? 0.325 : 0.29, yTop: 1.095, S: 264, J: 22, fold: fall ? softFolds : sareeFolds, room: 0.012, legFollow: 0.96, quick: 0.42, over: 0.006 }, wrap); { const n = sk.geometry.attributes.position.count, ao = new Float32Array(n); for (let i = 0; i < n; i++) { const a = (i % 265) / 264 * TAU, t = Math.floor(i / 265) / 22; ao[i] = 0.5 * sareeBunch(a) * Math.pow(1 - sareePleat(a), 2) * sm(0, 0.12, t); } sk.geometry.setAttribute('ao', new THREE.BufferAttribute(ao, 1)); }
    out.push(dye(wrap, mat({ map: 0, bands: [], yr: null, neck: 0, fold: 0.6 })), dye(sk, mat({ map: 1, gore: 2, yr: null, neck: 0, fold: 0.45 })));
    const rel = new Relief(body, out), p = d.pallu, W = 512, HH = 512, g = piece('pal' + d.id, W, HH, palluPaint(p)), sh = pallu(body, rel, up); dye(sh.m, { fab: { t: g, w: 1, h: 0.36 }, map: 2, sat: d.sat, fold: 0.5, far: d.far, trim: trims('end' + d.id, [p.bead ? B.beadwork(p.b) : p.lace ? B.stonelace(p.b) : p.mid === 'plain' ? B.solid(p.c) : B.lines(p.c, p.i, 8)]), bands: [['end', sh.L - 0.16, sh.L, 0, 1]] }); out.push(sh.m); if (d.tassel) out.push(...tassels(body, sh.m, PNU, PNV, d.tassel));
    return finish(body, o, d, out, new Relief(body, out), up);
  }
  if (d.make) return (d.make === 'fashion' ? fashion : d.royal ? royal : boutique)(kit, body, d, { mat, top, skirt, dye, up, out, gathers, fabric, lathe, ride: (...a) => ride(...a), cling: (b, rel, g, c, q) => cling(b, rel, g, c, q), follow: (rel, P) => follow(body, rel, P), relief: () => new Relief(body, out), sheet: (rel, nu, nv, p, uv) => drapeMesh(body, rel, nu, nv, p, uv, { even: 2 }) });
  if (d.cut === 'halter') return halter(kit, body, o, d, { mat, top, skirt, up, out, fall });
  const abaya = d.cut === 'abaya', t = top(d.sleeve, abaya ? { t: 0.024, drape: 1, e: 0.006, soft: 9 } : d.loose ? { drape: 1, t: 0.018 } : { drape: d.cut === 'kurti' ? 0.95 : 0.9 }), kurti = d.cut === 'kurti' || d.cut === 'tee';
  dye(t, mat({ map: 0, tuck: d.puff === 1 ? 1 : d.puff === 2 ? 2 : 0 })); out.push(t);
  const g = d.gather || 1, sk = skirt(t.userData.ring, { yHem: d.hem, rHem: d.flare, legFollow: abaya ? 0.55 : kurti ? 0.9 : d.legs ? 0.85 : 0.72, pad: abaya ? 0.024 : kurti ? 0.02 : 0.016, fold: kurti ? gathers(0.005, 7) : abaya ? gathers(0.017, 8) : gathers((fall ? 0.026 : 0.021) * g, 12, fall), flare: kurti ? 0.7 : 0.6 }, t);
  dye(sk, mat({ map: kurti || abaya ? 0 : 1, gore: 12, neck: 0, yr: long ? yr : d.yoke && !chest && !kurti ? null : yr, slit: kurti ? d.hem + (d.cut === 'tee' ? 0.07 : 0.12) : 0 })); out.push(sk);
  if (d.cut === 'jacket') { const of = fabric(...d.outer), j = top(0.5, { t: 0.027, e: 0.01, drape: 1, r: 0.07, soft: 7 }); j.material.side = THREE.DoubleSide; dye(j, { fab: of, map: 0, open: 0.062, up }); const js = skirt(j.userData.ring, { yHem: 0.19, rHem: 0.4, pad: 0.036, over: body.geometry.userData.grown ? 0.03 : 0.012, fold: gathers(0.016, 11) }, j); if (body.geometry.userData.grown) { const P = js.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), k = 0.014 * Math.exp(-(((y - 1.045) / 0.022) ** 2)) * Math.max(0, Math.min(1, -P.getZ(i) / 0.05)), r = Math.hypot(P.getX(i), P.getZ(i) + 0.03) || 1; P.setX(i, P.getX(i) * (1 + k / r)); P.setZ(i, (P.getZ(i) + 0.03) * (1 + k / r) - 0.03); } js.geometry.computeVertexNormals(); }   /* room for the bodice below it at the back */ dye(js, { fab: of, map: 1, gore: 10, open: 0.062, up }); out.push(j, js); }
  let rel = new Relief(body, out);
  if (d.sash || d.tie || d.buckle) { const ties = waistTies(body, rel, d); if (fall) ties.forEach((m) => alongSkirt(m, sk)); out.push(...ties); }
  if (d.frill) out.push(...frills(body, d.sleeve, d.frill, up));
  if (d.dupatta) { const p = d.dupatta, DF = fabric(...p.fab), sh = overShoulder(body, rel, up, { low: p.full ? 0.24 : 0.36, low2: p.full ? 0.4 : 0.5 }), edge = p.edge ? piece('dup' + d.id, 512, 512, dupattaPaint(p)) : null; dye(sh.m, { fab: edge ? { t: edge, w: 1, h: 0.62 } : { t: DF.t, w: 0.7, h: DF.h }, map: 2, sat: 0.1, fold: 1 }); out.push(sh.m); rel = new Relief(body, out); }
  if (d.wrap) { out.push(...scarfOn(body, rel, up, { ...d.wrap, front: 0.36, side: 0.34, back: 0.4, folds: 1.7, skew: -0.4 }, true)); rel = new Relief(body, out); }
  return finish(body, o, d, out, rel, up);
}
// a playsuit with a halter neck: open back, gathered waist, wide knee-length legs that hang like a skirt, tied with a bow at the nape
function halter(kit, body, o, d, { mat, top, skirt, up, out, fall }) {
  const t = top(0.3, { t: 0.011, drape: 0.9, soft: 5 }); dye(t, mat({ map: 0, halter: 1, open: d.solid ? -1 : 0, fold: 0.8, drape: d.drape || 0 })); t.material.side = THREE.DoubleSide; out.push(t);
  const sk = skirt(t.userData.ring, { yHem: d.hem, rHem: d.flare, legFollow: fall ? 0.8 : 0.92, pad: 0.016, fold: gathers(0.008, 9, fall), flare: 0.62 }, t); dye(sk, mat({ map: d.drape ? 0 : 1, gore: 4, neck: 0, fold: 0.8, drape: d.drape || 0 })); out.push(sk);
  const rel = new Relief(body, out), F = fabric(...d.fab), cl = (g) => { const m = ride(body, g, 'spine_03', '#fff'); dye(m, { fab: F, map: 2, fold: 0.3 }); return m; };
  const P = body.geometry.attributes.position, near = []; for (let i = 0; i < P.count; i++) { const y = P.getY(i) - up, x = P.getX(i), z = P.getZ(i) + 0.045; if (Math.abs(y - 1.503) < 0.02 && Math.hypot(x, z) < 0.095) near.push([Math.atan2(x, z), Math.hypot(x, z)]); }
  const R = (a) => { let w = 0, r = 0; for (const [b, q] of near) { const e = Math.atan2(Math.sin(a - b), Math.cos(a - b)), k = Math.exp(-e * e / 0.04); w += k; r += k * q; } return w > 1e-3 ? r / w : 0.066; };
  // the neck band: open in front, lower there, closed under the bow behind
  const nu = 60, nv = 4, p = [], uv = [], ix = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = 0.5 + (i / nu) * (TAU - 1), r = R(a) + 0.006 + 0.002 * Math.sin(j / nv * Math.PI); p.push(Math.sin(a) * r, up + 1.503 - 0.012 * Math.cos(a) - 0.02 * Math.exp(-(((Math.min(a, TAU - a) - 0.5) / 0.55) ** 2)) + (j / nv - 0.5) * 0.02, -0.045 + Math.cos(a) * r); uv.push(a * 0.066, j / nv * 0.02); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, c = a + nu + 1; ix.push(a, c, a + 1, a + 1, c, c + 1); }
  const sheet = (q, u, x) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(x); g.computeVertexNormals(); return g; }; out.push(cl(sheet(p, uv, ix)));
  // the bow: two loops and two ends, flat ribbons of the same cloth
  const y0 = up + 1.514, z0 = -0.045 - R(Math.PI) - 0.012, tape = (pts, w, W = () => 1) => { const c = new THREE.CatmullRomCurve3(pts.map((v) => new THREE.Vector3(...v))), n = 26, q = [], u = [], x = []; for (let j = 0; j <= n; j++) { const s = j / n, v = c.getPointAt(s), tg = c.getTangentAt(s), sd = new THREE.Vector3(0, 0, 1).cross(tg).normalize(), h = w * W(s) / 2; for (const e of [-1, 0, 1]) { q.push(v.x + sd.x * h * e, v.y + sd.y * h * e, v.z - (e ? 0 : 0.0025)); u.push(e * w / 2, s * 0.12); } } for (let j = 0; j < n; j++) for (let k = 0; k < 2; k++) { const a = j * 3 + k, b = a + 3; x.push(a, b, a + 1, a + 1, b, b + 1); } return cl(sheet(q, u, x)); }, loop = (s) => 0.55 + 0.6 * Math.sin(s * Math.PI);
  for (const s of [-1, 1]) { out.push(tape([[0, y0, z0], [s * 0.026, y0 + 0.016, z0 - 0.012], [s * 0.054, y0 + 0.006, z0 - 0.012], [s * 0.052, y0 - 0.012, z0 - 0.008], [s * 0.026, y0 - 0.012, z0 - 0.003], [0, y0, z0]], 0.014, loop)); const e = (y, x) => [s * x, up + y, (rel.back(s * x, up + y) ?? z0) - 0.008]; out.push(tape([[0, y0, z0], [s * 0.01, y0 - 0.018, z0 - 0.007], e(1.47, 0.015), e(1.44, 0.017), e(1.405, 0.021)], 0.013)); }
  const k = new THREE.SphereGeometry(1, 12, 8); k.scale(0.0085, 0.009, 0.007); k.translate(0, y0, z0 - 0.004); out.push(cl(k));
  return { layers: out, rel, long: false, bare: 1 };
}
function finish(body, o, d, out, rel) { return { layers: out, rel, long: d.cut !== 'kurti' && d.cut !== 'tee' }; }
export function scarfFor(body, id, layers, how) { const s = byId.get(id), up = topology(body.geometry, body.skeleton.bones).dh; const rel = new Relief(body, layers.filter((m) => m.geometry && m.geometry.index)); return how && how !== 'hijab' ? shawlOn(body, rel, up, s, how) : scarfOn(body, rel, up, s); }
export const cowHat = (body, color) => westernHat(body, headOf(body), ride, lathe, color);
export const crownOn = (body, color) => crown(body, headOf(body), ride, lathe, color);
export const reliefOf = (body, layers) => new Relief(body, layers.filter((m) => m.geometry && m.geometry.index));

// the pallu: a border along both long sides and its own ground between them
function palluPaint(p) { return (q) => { const w = q.w, h = q.h, X = q.x, bw = p.bead ? 84 : p.lace ? 96 : p.mid === 'plain' ? 0 : p.mid === 'lines' ? 40 : 66; q.bg(p.c, p.mid === 'tissue' ? 0.45 : 0.1);
  if (p.mid === 'kanchi') for (let j = 0; j < 20; j++) for (let i = 0; i < 20; i++) q.at(i * 25.6 + (j % 2) * 12.8, j * 25.6 + 12, 16, 0, 1, () => q.mango(0, 0, 0.8, 0.3, '#e7b451', 0.9)); else if (p.mid === 'dots') { for (let j = 0; j < 16; j++) for (let i = 0; i < 14; i++) q.at((i + (j % 2) * 0.5) * 36.6, j * 32 + 8, 6, 0, 1, () => q.dot(0, 0, 3, SILVER, 1)); } else if (p.mid === 'lines') for (let y = 6; y < h; y += 28.44) for (let x = 0; x < w; x += 9) { q.rect(x, y, 7, 3.4, p.i, 0.95); q.rect(x, y + 6, 7, 1.6, p.i, 0.95); } else if (p.mid === 'tissue') { for (let i = 0; i < 128; i++) q.rect(0, i * 4, w, 1.5, i % 2 ? '#efe7cf' : '#c2b387', 0.6); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) if ((i + j) % 2) q.rect(i * 64 + 14, j * 64 + 14, 36, 36, '#c7b98e', 0.8); } else if (p.mid === 'wave') for (let i = 0; i < 9; i++) { X.beginPath(); for (let y = 0; y <= h; y += 8) X[y ? 'lineTo' : 'moveTo'](i * 64 + 26 * Math.sin(y / h * TAU * 2), y); q.line(p.i, 5, 0.85); X.beginPath(); for (let x = 0; x <= w; x += 8) X[x ? 'lineTo' : 'moveTo'](x, i * 64 + 26 * Math.sin(x / w * TAU * 2)); q.line(p.i, 3, 0.85); } else if (p.mid === 'beads') for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) q.at((i + (j % 2) * 0.5) * 85, (j + 0.5) * 73, 26, 0, 1, () => { q.round(0, 0, 6, 9, 4.6, 0, '#c98a35', 0.9); q.dot(0, 0, 4, '#f3d98a', 1); });
  if (bw) for (const s of [0, 1]) { X.save(); if (s) { X.translate(w, 0); X.rotate(Math.PI / 2); } else { X.translate(0, h); X.rotate(-Math.PI / 2); } // the border runs along the length, its fine edge outside
    const y = 0; q.rect(0, y, w, bw, p.b, p.lace || p.bead ? 0 : 0.8); const f = p.bead ? B.beadwork(p.b, 9) : p.lace ? B.stonelace(p.b, SILVER, 9) : p.mid === 'lines' ? B.solid(p.b, 0.4) : B.zari(p.b, p.i, 10); X.translate(0, s ? 0 : 0); if (p.lace) { X.translate(0, bw); X.scale(1, -1); } f(q, 0, bw); X.restore(); } }; }
function dupattaPaint(p) { return (q) => { const w = q.w, h = q.h, X = q.x; q.bg(p.col); const c = document.createElement('canvas'); X.save(); X.scale(1, 1); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) for (const [x, y, a] of [[40, 40, 0.4], [70, 78, 2.4], [48, 118, -0.8], [92, 150, 0.9], [70, 196, 2.7], [120, 214, 0.2], [150, 60, 1.6], [176, 104, -0.4], [150, 146, 2.2], [196, 180, 0.6]]) q.leaf(i * 200 + 60 + x, j * 256 + y, 20, 7, a, '#e9e3cf', 0.7); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) for (const s of [0, 100]) { X.beginPath(); X.moveTo(i * 200 + 90 + s, j * 256); X.bezierCurveTo(i * 200 + 150 + s, j * 256 + 70, i * 200 + 40 + s, j * 256 + 170, i * 200 + 90 + s, j * 256 + 256); q.line('#e9e3cf', 3, 0.5); } X.restore();
  for (const s of [0, 1]) { X.save(); if (s) { X.translate(w, 0); X.rotate(Math.PI / 2); } else { X.translate(0, h); X.rotate(-Math.PI / 2); } B.floral(p.col, '#f0e2b4', '#d0a55a', 10)(q, 8, 52); for (let i = 0; i < 22; i++) { X.beginPath(); X.arc((i + 0.5) * w / 22, 8, 9, Math.PI, TAU); q.line('#f0e2b4', 4, 0.9); } X.restore(); } }; }
// little thread tassels at the end of a pallu
function tassels(body, m, nu, nv, color) {
  const I = m.geometry.attributes.skinIndex, W = m.geometry.attributes.skinWeight, gi = [], make = (P, I, W, lie) => { const gp = [], si = [], sw = []; for (let i = 0; i <= nu; i++) for (let s = 0; s < 3; s++) { const a = nv * (nu + 1) + i, x = P.getX(a) + (s - 1) * 0.0025, y = P.getY(a), z = P.getZ(a), n = gp.length / 3, l = 0.05 + 0.008 * Math.sin(i * 5 + s); gp.push(x - 0.0014, y, z, x + 0.0014, y, z, x + (s - 1) * 0.002, lie ? y - 0.002 : y - l, lie ? z - l * 0.6 : z - 0.002); if (!lie) gi.push(n, n + 1, n + 2); for (let k = 0; k < 3; k++) for (let c = 0; c < 4; c++) { si.push(I.getComponent(a, c)); sw.push(W.getComponent(a, c)); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.setIndex(gi); g.computeVertexNormals(); return g; };
  const g = make(m.geometry.attributes.position, I, W, 0), t = new THREE.SkinnedMesh(g, new THREE.MeshStandardMaterial({ color, roughness: 0.8, side: THREE.DoubleSide })), S = m.userData.sit; t.bind(body.skeleton, body.bindMatrix); t.frustumCulled = false; t.userData.small = true;
  if (S) { const q = make(S.seat[0], S.skin[0], S.skin[1], 1), A = g.attributes, own = [A.skinIndex, A.skinWeight]; t.userData.skins = [own, own]; t.userData.sit = { stand: [A.position, A.normal], seat: [q.attributes.position, q.attributes.normal], skin: [q.attributes.skinIndex, q.attributes.skinWeight] }; }
  return [t]; }
// hanging belt end, a bow with cords, or a belt loop
function waistTies(body, rel, d) {
  const out = [], strip = (x0, x1, y0, y1, w, color, sw = 0) => { const nu = 3, nv = 24, P = [], uv = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const t = j / nv, x = mix(x0, x1, t) + (i / nu - 0.5) * w * (1 + 0.15 * t) + sw * Math.sin(t * 5), y = mix(y0, y1, t); P.push(x, y, (rel.front(x, y) ?? 0.08) + 0.007 + 0.003 * Math.sin(i * 2 + t * 6)); uv.push(i / nu * w, y); } const m = drapeMesh(body, rel, nu, nv, P, uv, { even: 1 }); m.material.color.set(color); m.material.roughness = 0.8; return m; };
  if (d.sash) { out.push(strip(0.1, 0.115, 1.06, 0.56, 0.05, d.sash), strip(0.13, 0.15, 1.05, 0.66, 0.045, d.sash)); const z = (rel.front(0.112, 1.05) ?? 0.09) + 0.012, g = new THREE.SphereGeometry(1, 14, 10); g.scale(0.026, 0.03, 0.013); g.translate(0.112, 1.052, z); out.push(ride(body, g, 'spine_01', d.sash)); }
  if (d.tie) { const y = 1.085, z = (rel.front(0, y) ?? 0.1) + 0.008, T = (q, r = 0.0032) => ride(body, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q.map((p) => new THREE.Vector3(...p))), 24, r, 6), 'spine_01', d.tie); for (const s of [-1, 1]) { out.push(T([[0, y, z], [s * 0.03, y + 0.02, z + 0.006], [s * 0.052, y + 0.006, z + 0.006], [s * 0.03, y - 0.01, z + 0.005], [0, y, z]])); out.push(T([[0, y, z], [s * 0.012, y - 0.05, z + 0.006], [s * 0.01, y - 0.12, z + 0.012], [s * 0.02, y - 0.17, z + 0.016]])); out.push(T([[0, y, z], [s * 0.05, y + 0.004, z - 0.002], [s * 0.075, y + 0.004, (rel.front(s * 0.075, y) ?? 0.08) + 0.004]])); } out.push(ride(body, new THREE.SphereGeometry(0.007, 8, 6).translate(0, y, z + 0.003), 'spine_01', d.tie)); }
  if (d.buckle) { const z = (rel.front(0.03, 1.065) ?? 0.1) + 0.005, g = new THREE.TorusGeometry(0.0215, 0.0028, 6, 4); g.rotateZ(Math.PI / 4); g.scale(1, 1.05, 1); g.translate(0.03, 1.065, z); out.push(ride(body, g, 'spine_01', '#cdbb8a', { metalness: 0.4, roughness: 0.35 })); }
  return out;
}
// a pleated frill at the end of the sleeves
function frills(body, sx, color, up) { const arm = topology(body.geometry, body.skeleton.bones).arm, l = new THREE.Vector3().setFromMatrixPosition(body.skeleton.boneInverses[body.skeleton.bones.findIndex((b) => b.name === 'hand_l')].clone().invert()).x > 0 ? 1 : -1; return [-1, 1].map((s) => ride(body, lathe(72, 6, (a, v) => { const r = 0.05 + 0.02 * v + 0.006 * v * Math.sin(a * 14); return [s * (sx - 0.008 + 0.055 * v), arm.y + Math.cos(a) * r * 0.95, arm.z + Math.sin(a) * r]; }), s * l > 0 ? 'lowerarm_l' : 'lowerarm_r', color)); }
