// Wardrobe: every garment is cut from the body mesh (so it bends with the animations) or built rigidly on the head and feet.
import * as THREE from 'three';
import { topology, weldPoints, smooth, weldNormals } from './bodyfit.js?v=306';
import { glasses, ghutra, cap, footwear, bagOn } from './wearables.js?v=306';
export { hairExtra, flowerHair } from './wearables.js?v=306';
import { PULL, softFolds, waist, meet, sew, plainPallu, scarfFor, reliefOf, jewels, cowHat, crownOn, FASHION, isShopwear, isDress, isScarf, dressOf, sunHat, wearOf, strapWay } from './collection.js?v=306';
export { FASHION, isShopwear, DRESSES, SCARVES, isDress, isScarf, dressOf, wearDress, SUNHAT, WEARS, wearOf, dressPic, dressColor } from './collection.js?v=306';

export const COLORS = ['#3b7dd8', '#e56b9a', '#2f9e6b', '#e9a23b', '#8a5ad6', '#d94f4f', '#f5f0e6', '#1c1c1f', '#7a5a3a', '#1f3b6b', '#c9a227', '#6b1f2a', '#8a9aa8', '#f08a4b', '#2e3b54', '#1f7a7a', '#d8c9a0', '#3f3a58', '#8e2f5c', '#7c8f3c', '#c4705a', '#a7c4b5', '#f2c4c9', '#b7a6cf', '#5e1f3f', '#0f4c4a', '#e2b04a', '#94624a'];
export const ITEMS = {
  top: [['tshirt', 'T-shirt', 0], ['shirt', 'Full-sleeve shirt', 0], ['halfshirt', 'Half-sleeve shirt', 0], ['sleeveless', 'Sleeveless top', 12], ['kurta', 'Kurta', 30], ['blazer', 'Blazer', 60]],
  bottom: [['jeans', 'Jeans / pants', 0], ['shorts', 'Shorts', 0], ['longskirt', 'Long skirt', 20], ['dhoti', 'Dhoti / lungi', 20], ['lungi', 'Lungi, folded up', 15], ['palazzo', 'Palazzo pants', 25]],
  full: [['', 'None (mix top and bottom)', 0], ['saree', 'Cotton saree with blouse', 50], ['silk', 'Kanchipuram silk saree', 110], ['abaya', 'Abaya', 45], ['abayae', 'Abaya with embroidery', 70], ['kandura', 'Kandura (thobe)', 50], ['suit', 'Business suit and tie', 90], ['vetti', 'Vetti and sattai', 40], ['salwar', 'Salwar kameez', 45], ['patiala', 'Patiala salwar', 55], ['sherwani', 'Sherwani (Eid)', 85], ['anarkali', 'Anarkali gown (Eid)', 75], ['n01', 'One-shoulder wrap maxi', 85], ['n02', 'Sundress with tied straps', 55], ['n03', 'Pleated maxi with loose top', 65], ['n04', 'Western set with fringes', 95], ['n05', 'Star print playsuit', 60], ['n06', 'Royal coat with half cape', 140], ['n07', 'Parade uniform with long cape', 160], ['n08', "King's robe with fur edge", 120], ['n09', 'Court tunic with gold sleeves', 110], ...FASHION.map((d) => [d.id, d.name, d.price])],
  shoes: [['none', 'Barefoot', 0], ['slippers', 'Slippers', 8], ['sandal', 'Paadham leather sandals', 16], ['kolha', 'Paadham village chappals', 20], ['flat', 'Malli flats with a bow', 22], ['jutti', 'Malli gold-work juttis', 28], ['shoes', 'Shoes', 30], ['canvas', 'Siragu canvas high-tops', 38], ['loafer', 'Thoni loafers', 45], ['runner', 'Siragu running shoes', 55], ['formal', 'Thoni leather shoes', 65], ['boot', 'Malai ankle boots', 75]],
  head: [['none', 'Nothing', 0], ['cap', 'Cap', 8], ['western', 'Western hat', 24], ['crown', 'Golden crown', 60], ['topi', 'Prayer cap (topi)', 5], ['turban', 'Head towel', 4], ['veil', 'Pallu over the head', 0], ['hijab', 'Hijab / headscarf', 12], ['khimar', 'Long hijab (khimar)', 18], ['ghutra', 'Ghutra and agal', 18]],
  glasses: [['none', 'None', 0], ['round', 'Round glasses', 12], ['square', 'Reading glasses', 15], ['sun', 'Sunglasses', 20], ['avi', 'Gold-frame sunglasses', 30]],
  bag: [['pack', 'Backpack', 0], ['jola', 'Cloth shoulder bag', 12], ['sling', 'Black quilted sling bag', 0], ['school', 'Siragu school backpack', 25], ['messenger', 'Siragu messenger bag', 32], ['bucket', 'Malli bucket bag', 34], ['tote', 'Malli shoulder tote', 38], ['round', 'Malli round cane bag', 42], ['laptop', 'Thoni office backpack', 45], ['satchel', 'Thoni handbag', 58], ['trek', 'Malai trekking backpack', 70], ['leather', 'Thoni leather backpack', 90], ['none', 'No bag on the back', 0]],
  shawl: [['none', 'None', 0], ['shawl', 'Shawl / dupatta', 14]],
  jewel: [['none', 'None', 0], ['heart', 'Gold heart chain and bangles', 0]],
  hair: [['auto', 'Default for my look', 0], ['short', 'Short, side parted', 0], ['buzzed', 'Buzz cut', 0], ['plait', 'One long plait', 0], ['plaits', 'Two plaits with ribbons', 0], ['sideplait', 'Side plait over the shoulder', 0], ['bun', 'Kondai (low bun)', 0], ['topbun', 'High bun', 0], ['verylong', 'Very long, open', 0], ['waves', 'Long waves', 0], ['long', 'Shoulder length, open', 0], ['pony', 'Ponytail', 0], ['highpony', 'High ponytail', 0], ['buns', 'Two buns', 0], ['crew', 'Crew cut', 0], ['fade', 'Fade, thick on top', 0], ['quiff', 'Quiff, swept up', 0], ['thickwave', 'Thick and wavy', 0], ['slick', 'Combed back', 0], ['spiky', 'Spiky', 0], ['shaggy', 'Medium, over the ears', 0], ['curly', 'Curly / afro', 0], ['thin', 'Thin on top', 0], ['bald', 'Bald', 0]],
  beard: [['none', 'Clean shaven', 0], ['stubble', 'Light stubble', 0], ['mustache', 'Moustache', 0], ['goatee', 'Goatee', 0], ['full', 'Full beard', 0], ['bigfull', 'Full beard and moustache', 0]],
};
export const HAIRCOLS = ['#1b1210', '#3b2a20', '#6b4a2b', '#a0522d', '#c9a227', '#8a8a8a', '#e8e4dc', '#7a1f1f', '#2d4fa0', '#c2539a'];
export const SLOT_LABEL = { top: 'Top', bottom: 'Bottom', full: 'Outfits', shoes: 'Footwear', head: 'Head', glasses: 'Glasses', bag: 'Bag', shawl: 'Shawl', jewel: 'Gold', hair: 'Hair', beard: 'Beard' };
export const defaultOutfit = (shirt = 0) => ({ top: 'tshirt', topC: shirt, bottom: 'jeans', bottomC: 14, full: '', fullC: 5, shoes: 'none', shoeC: 7, head: 'none', headC: 7, glasses: 'none', shawl: 'none', shawlC: 1, hair: 'auto', hairC: null, beard: 'none', beardC: null });
// what clothes cost before (they were on another scale than the rest): used once, to give the difference back
export const WAS = {sleeveless:40,kurta:120,blazer:180,longskirt:80,dhoti:100,lungi:90,palazzo:110,saree:250,silk:600,abaya:200,abayae:320,kandura:220,suit:350,vetti:180,salwar:220,patiala:260,sherwani:300,anarkali:280,slippers:30,shoes:120,cap:40,topi:20,turban:15,hijab:60,khimar:90,ghutra:90,round:50,square:60,sun:80,avi:120,jola:60,shawl:70};
export const itemPrice = (slot, id) => (ITEMS[slot].find((i) => i[0] === id) || [0, 0, 0])[2];
export const FREE = new Set(Object.entries(ITEMS).flatMap(([s, a]) => a.filter((i) => !i[2]).map((i) => s + ':' + i[0])));

// grows towards the hem so long garments fall like a skirt or robe
const R = (s) => new RegExp('^(' + s + ')');
const NECK = /neck/, HAND = /^(hand|thumb_01|index_01|middle_01|ring_01|pinky_01)/;
export const G = { torso: R('spine|clavicle'), arm: R('upperarm'), fore: R('lowerarm'), pelvis: R('pelvis'), thigh: R('thigh'), calf: R('calf'), foot: R('foot|ball'), waist: R('spine_01') };

// cut a garment from the body: groups = [[regex, grow], ...]; pred(x,y,z) filters by position in the bind pose.
// o: lo/hi = clean cut heights (done per pixel), drape = how straight the cloth falls from the chest (0 snug, 1 hangs),
// sleeve = smallest sleeve radius, leg = [thigh, ankle] smallest trouser radius, soft = smoothing passes, clip = shape cut in the shader
const boneGroup = (sk, groups) => sk.bones.map((b) => groups.findIndex((q) => q[0].test(b.name)));
const sm01 = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function cloth(body, groups, color, pred, hem, o = {}) {
  const g = body.geometry, sk = body.skeleton, ix = g.getAttribute('skinIndex'), wt = g.getAttribute('skinWeight'), P = g.getAttribute('position'), n = P.count, t = topology(g, sk.bones), ARM = t.arm, her = t.dh < 0.01, grown = !!g.userData.grown, near = (q) => !grown ? q : q <= 0.016 ? Math.max(0.0042, q * 0.45) : 0.0072 + (q - 0.016) * 0.8; let slim = 0; if (o.drape && o.lo === 1.03 && her) o = { ...o, lo: 1.068 };   // on a woman the seam sits at the waist, above the curve of the hips
  if (!o.cutX && groups.some((q) => q[0] === G.fore) && !groups.some((q) => q[0] === HAND)) { groups = [...groups, [HAND, groups.find((q) => q[0] === G.fore)[1]]]; o = { ...o, cutX: her ? 0.622 : 0.686 }; } else if (her && o.cutX && o.cutX < 0.45) { slim = o.cutX * 0.08; o = { ...o, cutX: o.cutX * 0.92 }; } if (grown && o.leg && o.leg[1] === 0.066) o = { ...o, leg: [0.074, 0.056], lo: 0.078 }; if (grown && o.leg && o.leg[0] === 0.115) o = { ...o, leg: [0.082, 0.122] }; if (grown && o.lo === 0.52 && !groups.some((q) => q[0] === G.calf)) { groups = [...groups, [G.calf, 0.016]]; o = { ...o, leg: [0.092, 0.092] }; }   // sleeves end in a clean edge
  const bg = boneGroup(sk, groups);
  const grow = new Float32Array(n).fill(-1), acc = new Float32Array(groups.length);
  for (let v = 0; v < n; v++) { acc.fill(0); let best = -1, bs = 0.4; for (let k = 0; k < 4; k++) { const w = wt.getComponent(v, k); if (w > 0) { const gi = bg[ix.getComponent(v, k)]; if (gi >= 0) acc[gi] += w; } } for (let gi = 0; gi < acc.length; gi++) if (acc[gi] > bs) { bs = acc[gi]; best = gi; }
    if (best < 0) { let sum = 0, mx = 0; for (let gi = 0; gi < acc.length; gi++) { sum += acc[gi]; if (acc[gi] > mx) { mx = acc[gi]; if (sum > 0) best = gi; } } if (sum < 0.55) best = -1; }
    if (best >= 0) { const g1 = groups[best][1]; grow[v] = near(typeof g1 === 'function' ? g1(P.getY(v)) : g1) * (her && (groups[best][0] === G.arm || groups[best][0] === G.fore) ? 0.72 : 1); } }
  const src = g.index.array, out = [], lo = o.lo ?? -9, hi = o.hi ?? 9;
  for (let i = 0; i < src.length; i += 3) { const a = src[i], b = src[i + 1], c = src[i + 2]; if (grow[a] < 0 || grow[b] < 0 || grow[c] < 0) continue;
    const ya = P.getY(a), yb = P.getY(b), yc = P.getY(c); if (Math.max(ya, yb, yc) < lo - (grown ? (o.hang ? 0.012 : o.leg ? 0.022 : 0.035) : 0) || Math.min(ya, yb, yc) > hi + (grown ? 0.03 : 0)) continue;   // some cloth beyond the cut, so the edge is the clean cut and never the last triangles
    if (pred && !pred((P.getX(a) + P.getX(b) + P.getX(c)) / 3, (ya + yb + yc) / 3, (P.getZ(a) + P.getZ(b) + P.getZ(c)) / 3)) continue;
    out.push(a, b, c); }
  // work on welded points so seams stay closed
  const p0 = weldPoints(t, P), N0 = weldPoints(t, g.getAttribute('normal')), on = new Uint8Array(t.m), gw = new Float32Array(t.m), q = p0.slice(), mask = new Float32Array(t.m), Rg = t.reg;
  for (const i of out) { const v = t.id[i]; on[v] = 1; gw[v] = Math.max(gw[v], grow[i]); }
  for (let v = 0; v < t.m; v++) if (on[v]) { mask[v] = 0.5; for (let c = 0; c < 3; c++) q[v * 3 + c] += N0[v * 3 + c] * gw[v]; }
  smooth(t, q, mask, o.soft ?? 5, on);
  if (o.drape) { // the shirt falls from the chest and the shoulder blades: it goes in towards the waist only slowly and then runs over the hips
    const NB = 48, NH = 28, y0 = 1.34, dy = 0.02, zc = -0.03, H = new Float32Array(NB * NH), her = t.dh < 0.01, slope = (her ? 0.3 : 0.14) + (1 - o.drape) * 1.6, at = (x, z) => (Math.atan2(z - zc, x) / 6.2832 + 1) * NB - 0.5;
    for (let v = 0; v < t.m; v++) { const i = v * 3; if (Rg.uarm[v] + Rg.larm[v] + Rg.hand[v] > 0.3 || Rg.head[v] > 0) continue; const gr = on[v] ? gw[v] : o.ease ?? 0.02, x = p0[i] + N0[i] * gr, z = p0[i + 2] + N0[i + 2] * gr, h = (y0 - p0[i + 1]) / dy; if (h < -0.6 || h > NH) continue; const r = Math.hypot(x, z - zc), b = Math.round(at(x, z)) % NB; for (let k = Math.max(0, Math.floor(h - 0.4)); k <= Math.min(NH - 1, Math.ceil(h + 0.4)); k++) for (let d = -1; d <= 1; d++) { const c = k * NB + (b + d + NB) % NB; H[c] = Math.max(H[c], r - 0.003 * Math.abs(d)); } }
    for (let k = 0; k < NH; k++) for (let p = 0; p < 12; p++) for (let b = 0; b < NB; b++) { const c = k * NB; if (!H[c + b]) H[c + b] = Math.max(H[c + (b + 1) % NB], H[c + (b + NB - 1) % NB]); }
    for (let k = 1; k < NH; k++) for (let b = 0; b < NB; b++) H[k * NB + b] = Math.max(H[k * NB + b], H[(k - 1) * NB + b] - slope * dy);
    for (let p = 0; p < 4; p++) { const c = H.slice(), g = (k, b) => c[Math.min(NH - 1, Math.max(0, k)) * NB + (b + NB) % NB]; for (let k = 0; k < NH; k++) for (let b = 0; b < NB; b++) H[k * NB + b] = (g(k, b) * 4 + g(k, b - 1) * 2 + g(k, b + 1) * 2 + g(k - 1, b) + g(k + 1, b)) / 10; }
    for (let v = 0; v < t.m; v++) if (on[v] && Rg.uarm[v] < 0.35) { const i = v * 3, x = q[i], y = q[i + 1], z = q[i + 2]; if (y > 1.33) continue; const r = Math.hypot(x, z - zc) || 0.01, h = Math.min(NH - 1.001, Math.max(0, (y0 - y) / dy)), k0 = Math.floor(h), u = h - k0, a = at(x, z), b0 = Math.floor(a), w = a - b0, L = (k) => H[k * NB + (b0 + NB) % NB] * (1 - w) + H[k * NB + (b0 + 1) % NB] * w, want = L(k0) * (1 - u) + L(k0 + 1) * u + (o.hang ? (her ? 0.022 : 0.017) * sm01(1.03, 0.94, y) : 0), nr = r + (want - r) * sm01(1.33, 1.24, y) * (1 - Rg.uarm[v] * 2); if (y < 0.97) q[i + 1] -= 0.11 * sm01(0.8, 0.5, r / want); q[i] = x / r * nr; q[i + 2] = zc + (z - zc) / r * nr; }
  }
  if (o.sleeve) for (let v = 0; v < t.m; v++) if (on[v] && Rg.uarm[v] + Rg.larm[v] > 0.45) { const y = q[v * 3 + 1] - ARM.y, z = q[v * 3 + 2] - ARM.z, r = Math.hypot(y, z) || 0.01, ax = Math.abs(q[v * 3]), want = o.sleeve * (her ? 0.76 : 0.92) * (o.puff ? o.puff(ax) : 1 - 0.18 * sm01(0.4, 0.62, ax)) * sm01(0.19, 0.34, ax), nr = Math.max(r, want); q[v * 3 + 1] = ARM.y + y / r * nr; q[v * 3 + 2] = ARM.z + z / r * nr; }
  if (o.leg) { const B = 30, x0 = [new Float32Array(B).fill(9), new Float32Array(B).fill(9)], x1 = [new Float32Array(B).fill(-9), new Float32Array(B).fill(-9)], z0 = [new Float32Array(B).fill(9), new Float32Array(B).fill(9)], z1 = [new Float32Array(B).fill(-9), new Float32Array(B).fill(-9)], bi = (y) => Math.max(0, Math.min(B - 1, Math.floor(y / 0.03)));
    const legOn = (v) => on[v] && Rg.thigh[v] + Rg.calf[v] + Rg.foot[v] > 0.6 && q[v * 3 + 1] < 0.8 && p0[v * 3 + 1] > 0.045;
    for (let v = 0; v < t.m; v++) if (legOn(v)) { const s = q[v * 3] > 0 ? 1 : 0, b = bi(q[v * 3 + 1]); x0[s][b] = Math.min(x0[s][b], q[v * 3]); x1[s][b] = Math.max(x1[s][b], q[v * 3]); z0[s][b] = Math.min(z0[s][b], q[v * 3 + 2]); z1[s][b] = Math.max(z1[s][b], q[v * 3 + 2]); }
    for (let v = 0; v < t.m; v++) if (legOn(v)) { const s = q[v * 3] > 0 ? 1 : 0, y = q[v * 3 + 1], b = bi(y); if (x1[s][b] < x0[s][b]) continue; const cx = (x0[s][b] + x1[s][b]) / 2, cz = (z0[s][b] + z1[s][b]) / 2, x = q[v * 3] - cx, z = q[v * 3 + 2] - cz, r = Math.hypot(x, z) || 0.01, want = (o.leg[1] + (o.leg[0] - o.leg[1]) * sm01(0.05, 0.7, y)) * sm01(0.82, 0.66, y), nr = Math.max(r, want); q[v * 3] = cx + x / r * nr; q[v * 3 + 2] = cz + z / r * nr; } }
  smooth(t, q, mask, 2, on);
  // never let the cloth sink into the body
  for (let v = 0; v < t.m; v++) if (on[v]) { const a = v * 3, d = (q[a] - p0[a]) * N0[a] + (q[a + 1] - p0[a + 1]) * N0[a + 1] + (q[a + 2] - p0[a + 2]) * N0[a + 2], need = gw[v] * 0.8; if (d < need) for (let c = 0; c < 3; c++) q[a + c] += N0[a + c] * (need - d); }
  let ring = null; if (o.drape) { const NB = 48, r = new Float32Array(NB); for (let v = 0; v < t.m; v++) if (on[v] && Rg.uarm[v] < 0.35 && Math.abs(q[v * 3 + 1] - (o.lo === 1.068 ? 1.09 : 1.055)) < 0.018) { const x = q[v * 3], z = q[v * 3 + 2] + 0.03, b = Math.floor((Math.atan2(z, x) / 6.2832 + 1) * NB) % NB; r[b] = Math.max(r[b], Math.hypot(x, z)); }
    for (let k = 0; k < 4; k++) for (let b = 0; b < NB; b++) if (!r[b]) r[b] = Math.max(r[(b + 1) % NB], r[(b + NB - 1) % NB]); for (let k = 0; k < 2; k++) { const c = r.slice(); for (let b = 0; b < NB; b++) r[b] = Math.max(c[b], (c[(b + NB - 1) % NB] + c[(b + 1) % NB]) / 2); } if (r.every((v) => v > 0)) ring = r; }
  if (her && (o.drape || o.bridge)) for (let v = 0; v < t.m; v++) if (on[v] && q[v * 3 + 2] > 0) q[v * 3 + 2] += (o.bridge ? 0.014 : 0.009) * sm01(0.05, 0.015, Math.abs(q[v * 3])) * sm01(1.2, 1.28, q[v * 3 + 1]) * (o.bridge ? sm01(1.475, 1.44, q[v * 3 + 1]) : sm01(1.45, 1.38, q[v * 3 + 1]));   // bridges the hollow at the breastbone
  const N = weldNormals(t, q, out), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const v = t.id[i] * 3; for (let c = 0; c < 3; c++) { pos[i * 3 + c] = q[v + c]; nor[i * 3 + c] = N[v + c]; } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('skinIndex', ix); geo.setAttribute('skinWeight', wt); geo.setIndex(out);
  const m = new THREE.SkinnedMesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, side: THREE.DoubleSide }));
  m.bind(sk, body.bindMatrix); m.frustumCulled = false; m.castShadow = true; m.userData.fab = { lo, hi, clip: o.clip || 0, cutX: o.cutX || 9, silk: o.silk || 0, hemY: hem ? hem.y : -9, hemC: hem ? hem.color : '#000', fold: o.fold ?? 1, her: grown ? 1 : 0, slim, crew: grown && o.crew ? 1 : 0 }; m.userData.ring = ring;
  if (o.hang) { const pb = sk.bones.findIndex((b) => /^pelvis/.test(b.name)), I = new ix.array.constructor(n * 4), W = new Float32Array(n * 4); for (let i = 0; i < n; i++) { let give = 0, slot = -1, low = 0; for (let k = 0; k < 4; k++) { let w = wt.getComponent(i, k); const b = ix.getComponent(i, k); I[i * 4 + k] = b; if (/^thigh/.test(sk.bones[b].name)) { give += w * 0.35; w *= 0.65; } if (b === pb && w > 0) slot = k; W[i * 4 + k] = w; if (W[i * 4 + k] < W[i * 4 + low]) low = k; } if (give > 0) { if (slot < 0) { slot = low; give += W[i * 4 + slot]; I[i * 4 + slot] = pb; W[i * 4 + slot] = 0; } W[i * 4 + slot] += give; } }
    // seated: the shirt hangs from the hips and ends in the lap
    const W2 = new Float32Array(n * 4), I2 = new ix.array.constructor(n * 4), GP = geo.attributes.position; for (let i = 0; i < n; i++) { const back = 0.96 - 0.36 * sm01(0, -0.06, GP.getZ(i)); let give = 0, slot = -1, low = 0; for (let k = 0; k < 4; k++) { let w = wt.getComponent(i, k); const b = ix.getComponent(i, k); I2[i * 4 + k] = b; if (back > 0 && /^thigh/.test(sk.bones[b].name)) { give += w * back; w *= 1 - back; } if (b === pb && w > 0) slot = k; W2[i * 4 + k] = w; if (w < W2[i * 4 + low]) low = k; } if (give > 0) { if (slot < 0) { slot = low; give += W2[i * 4 + slot]; I2[i * 4 + slot] = pb; W2[i * 4 + slot] = 0; } W2[i * 4 + slot] += give; } }
    m.userData.skins = [[new THREE.BufferAttribute(I, 4), new THREE.BufferAttribute(W, 4)], [new THREE.BufferAttribute(I2, 4), new THREE.BufferAttribute(W2, 4)]]; geo.setAttribute('skinIndex', m.userData.skins[0][0]); geo.setAttribute('skinWeight', m.userData.skins[0][1]); }
  return m;
}
// a free-hanging robe / skirt: a round tube from the waist down to the hem that follows the hips and swings with the legs
const profs = new WeakMap();
function bodyProfile(body) { // half widths of the body at each height (bind pose)
  if (profs.has(body.geometry)) return profs.get(body.geometry);
  const bp0 = body.geometry.attributes.position, ST = 0.03, NB = 46, rx = new Float32Array(NB).fill(-1), z0 = new Float32Array(NB).fill(9), z1 = new Float32Array(NB).fill(-9);
  for (let i = 0; i < bp0.count; i++) { const x = bp0.getX(i), y = bp0.getY(i), z = bp0.getZ(i); if (Math.abs(x) > 0.32 || y < 0 || y >= NB * ST) continue; const k = Math.floor(y / ST); if (k < 4 && z > 0.02) continue; rx[k] = Math.max(rx[k], Math.abs(x)); z0[k] = Math.min(z0[k], z); z1[k] = Math.max(z1[k], z); }
  for (let k = 0; k < NB; k++) if (rx[k] < 0) { rx[k] = 0.12; z0[k] = -0.09; z1[k] = 0.09; }
  for (let pass = 0; pass < 3; pass++) for (let k = 1; k < NB - 1; k++) { rx[k] = (rx[k - 1] + rx[k] * 2 + rx[k + 1]) / 4; z0[k] = (z0[k - 1] + z0[k] * 2 + z0[k + 1]) / 4; z1[k] = (z1[k - 1] + z1[k] * 2 + z1[k + 1]) / 4; }
  const f = (y) => { const h = Math.min(NB - 1.001, Math.max(0, y / ST)), k = Math.floor(h), u = h - k; const L = (A) => A[k] + (A[k + 1] - A[k]) * u; return { rx: L(rx), zc: (L(z0) + L(z1)) / 2, rz: (L(z1) - L(z0)) / 2 }; };
  profs.set(body.geometry, f); return f;
}
// how far the body really reaches at each height and direction, so a hanging piece never cuts into the seat or the hips
const reaches = new WeakMap(), RB = 48;
function bodyReach(body) {
  if (reaches.has(body.geometry)) return reaches.get(body.geometry);
  const P = body.geometry.attributes.position, t = topology(body.geometry, body.skeleton.bones), H = 26, y0 = 0.44, dy = 0.028, A = new Float32Array(H * RB);
  for (let i = 0; i < P.count; i++) { const v = t.id[i], y = P.getY(i), x = P.getX(i), z = P.getZ(i) + 0.03; if (t.reg.uarm[v] + t.reg.larm[v] + t.reg.hand[v] > 0.3 || y < y0 - dy || y > y0 + dy * H) continue; const r = Math.hypot(x, z), b = Math.floor((Math.atan2(z, x) / 6.2832 + 1) * RB) % RB, h = (y - y0) / dy; for (let j = Math.max(0, Math.floor(h - 0.4)); j <= Math.min(H - 1, Math.ceil(h + 0.4)); j++) for (let d = -1; d <= 1; d++) { const q = j * RB + (b + d + RB) % RB; A[q] = Math.max(A[q], r - 0.004 * Math.abs(d)); } }
  const f = (a, y) => { const h = Math.min(H - 1.001, Math.max(0, (y - y0) / dy)), j = Math.floor(h), u = h - j, g = (a / 6.2832 + 1) * RB - 0.5, b = Math.floor(g), w = g - b, L = (k) => A[k * RB + (b + RB) % RB] * (1 - w) + A[k * RB + (b + 1) % RB] * w; return L(j) * (1 - u) + L(j + 1) * u; };
  reaches.set(body.geometry, f); return f;
}
// how far a piece of cloth reaches round her waist, by direction and height
export function clothReach(m, y0 = 1.03) {
  const P = m.geometry.attributes.position, N = 48, H = 10, dy = 0.01, V = [...new Set(m.geometry.index.array)].filter((v) => P.getY(v) > 1.0 && P.getY(v) < 1.15 && Math.abs(P.getX(v)) < 0.26).map((v) => [Math.atan2(P.getZ(v) + 0.03, P.getX(v)), P.getY(v), Math.hypot(P.getX(v), P.getZ(v) + 0.03)]), A = new Float32Array(N * H); if (V.length < 40) return null;
  for (let h = 0; h < H; h++) for (let b = 0; b < N; b++) { const a0 = b / N * 6.2832, y = y0 + h * dy; let s = 0, w = 0; for (const [a, vy, r] of V) { const da = Math.atan2(Math.sin(a - a0), Math.cos(a - a0)) * 0.13 / 0.02, dh = (vy - y) / 0.011, e = da * da + dh * dh; if (e > 14) continue; const k = Math.exp(-e); s += r * k; w += k; } A[h * N + b] = w > 1e-7 ? s / w : -1; }
  for (let n = 0; n < 8; n++) for (let h = 0; h < H; h++) for (let b = 0; b < N; b++) if (A[h * N + b] < 0) A[h * N + b] = Math.max(A[h * N + (b + 1) % N], A[h * N + (b + N - 1) % N]);
  return (a, y) => { const h = Math.max(0, Math.min(H - 1.001, (y - y0) / dy)), j = Math.floor(h), u = h - j, g = (a / 6.2832 + 2) * N, b = Math.floor(g), w = g - b, L = (k) => A[k * N + b % N] * (1 - w) + A[k * N + (b + 1) % N] * w; return L(j) * (1 - u) + L(j + 1) * u; };
}
export function robe(body, p) {
  if (p.ring && topology(body.geometry, body.skeleton.bones).dh < 0.01) p = { ...p, tuck: p.tuck || 0.009, yTop: Math.max(p.yTop, 1.115) };   // a woman's waist is narrower than her hips: the lower part begins under the upper one
  const slim = topology(body.geometry, body.skeleton.bones).dh < 0.01, own = !!body.geometry.userData.grown, fall = own && p.fall;   // own: the top edge stays tucked in, no shelf at her waist. fall: the cloth hangs straight down from the widest place of the hips, and the skirt closes over the bodice
  if (fall) p = { ...p, yTop: 1.092 };
  const reach = topology(body.geometry, body.skeleton.bones).dh < 0.01 && p.ring ? bodyReach(body) : null;
  const prof = bodyProfile(body), sk = body.skeleton, find = (re) => sk.bones.findIndex((b) => re.test(b.name)), bp = find(/^pelvis/), bl = find(/^thigh_l/), br = find(/^thigh_r/), cl = find(/^calf_l/), cr = find(/^calf_r/);
  const lx = new THREE.Vector3().setFromMatrixPosition(sk.boneInverses[bl].clone().invert()).x, leftSign = lx >= 0 ? 1 : -1, yTop = p.yTop + (p.ring ? 0 : 0.02), flare = (p.rHem - p.rTop) * (p.flare ?? 0.55), J = p.J || 16, S = p.S || 64, pos = [], si = [], sw = [], idx = [], sm = sm01;
  // cloth hanging from the hips keeps at least the hip width on the way down, so it never sucks in at the knees
  const hipR = prof(0.9), folds = (a, t) => p.fold ? p.fold(a, t) : (p.pleats ? p.pleats * (Math.sin(a * 11 + 0.7 * Math.sin(a * 2)) * 0.6 + Math.sin(a * 23 + 1.3) * 0.25 + (p.front ? 1.3 * gaussA(a) * Math.sin(a * 34) : 0)) : 0) * sm(0.02, 0.5, t) + 0.006 * Math.sin(a * 7 + t * 2) * t;
  const row = (j) => { if (!fall || !j) return j / J; const a = 0.01 / (yTop - p.yHem); return j < 4 ? a * j : a * 3 + (1 - a * 3) * (j - 3) / (J - 3); };   // more rows at the seam
  for (let j = 0; j <= J; j++) { const t = row(j), y = yTop + (p.yHem - yTop) * t, pf = prof(y), pad = (p.pad ?? 0.014) * (slim ? 0.4 : 1) * sm(0.05, 0.25, t), gap = (slim ? 0.008 : 0.016) - (p.under || 0) * (1 - sm(0, 0.2, t)) + pad + flare * Math.pow(t, 0.9), k = sm(0.15, 0.5, t), bx = Math.max(pf.rx, hipR.rx * 0.97 * k), bz = Math.max(pf.rz, hipR.rz * 0.94 * k), zc = pf.zc * (1 - k) + (hipR.zc * 0.7 + pf.zc * 0.3) * k;
    for (let i = 0; i <= S; i++) { const a = i / S * Math.PI * 2, fo = fall ? 0 : folds(a, t); let x = Math.cos(a) * (bx + gap + fo), z = zc + Math.sin(a) * (bz + gap * 0.95 + fo);
      if (p.ring) { const r0 = Math.hypot(x, z + 0.03), f = (Math.atan2(z + 0.03, x) / 6.2832 + 1) * 48 - 0.5, b0 = Math.floor(f), u = f - b0, rr = p.ring[(b0 + 48) % 48] * (1 - u) + p.ring[(b0 + 49) % 48] * u, d = yTop - y, k = sm(0.03, 0.12, d), r1 = Math.max(rr + 0.001, r0 * k + rr * (1 - k)) + (p.over || 0) * k - (fall ? 0.011 * (1 - sm(0.002, 0.018, d)) : p.tuck ? p.tuck * (1 - sm(0.012, 0.05, d)) : 0.008 * (1 - sm(0, 0.03, d))) + (fall ? 0.12 * Math.min(d, 0.03) : 0); x *= r1 / r0; z = -0.03 + (z + 0.03) * r1 / r0; }
      if (reach && y > 0.46) { const r0 = Math.hypot(x, z + 0.03) || 0.01, up = fall ? 0.03 * (1 - sm(0.004, 0.024, yTop - y)) : own && p.ring ? 0.02 * (1 - sm(0.02, 0.065, yTop - y)) : 0, r1 = Math.max(r0, reach(Math.atan2(z + 0.03, x), y) - up + 0.006 + 0.007 * sm(1.06, 0.98, y) + 0.008 * sm(0.96, 0.89, y) + (p.room || 0.004) * sm(0.92, 0.8, y) - 0.05 * sm(0.58, 0.46, y)); x *= r1 / r0; z = -0.03 + (z + 0.03) * r1 / r0; }
      pos.push(x, y, z);
      const hang = fall && p.quick ? sm(0.02, -0.1, z) : 0, wl = sm(0.0, p.quick || 0.9, t) * (p.legFollow ?? 0.85) * (1 + 0.12 * sm(0.45, 0.2, y)) * (1 - 0.04 * hang), lw = fall && p.quick ? 0.19 : 0.13, left = fall && p.quick ? Math.min(1, Math.max(0, 0.5 + x * leftSign / 0.33)) : sm(-lw, lw, x * leftSign), cf = sm(0.52, 0.28, y) * 0.8 * wl * (1 - 0.35 * hang),   /* behind, a saree falls from the thigh: a lifted heel does not throw the hem */ th = wl - cf;
      if (cf > 0.01) { const major = left > 0.5; si.push(bp, major ? bl : br, major ? cl : cr, major ? br : bl); const lm = major ? left : 1 - left; sw.push(1 - wl, th * lm, cf * lm, wl * (1 - lm)); } else { si.push(bp, bl, br, 0); sw.push(1 - wl, wl * left, wl * (1 - left), 0); } } }
  for (let j = 0; j < J; j++) for (let i = 0; i < S; i++) { const a = j * (S + 1) + i, b = a + 1, c = a + S + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  if (fall) { const top = p.onto && clothReach(p.onto), W = S + 1, R = new Float32Array(W * (J + 1)); for (let v = 0; v < R.length; v++) R[v] = Math.hypot(pos[v * 3], pos[v * 3 + 2] + 0.03);
    for (let j = 1; j <= J; j++) for (let i = 0; i <= S; i++) if (pos[(j * W + i) * 3 + 1] < 0.98) R[j * W + i] = Math.max(R[j * W + i], R[(j - 1) * W + i] + 0.0008);
    for (let n = 0; n < 6; n++) { const c = R.slice(); for (let j = 0; j <= J; j++) for (let i = 0; i < S; i++) R[j * W + i] = (c[j * W + i] * 2 + c[j * W + (i + 1) % S] + c[j * W + (i + S - 1) % S]) / 4; if (n < 3) for (let j = 3; j < J; j++) for (let i = 0; i < S; i++) R[j * W + i] = R[j * W + i] / 2 + (c[(j - 1) * W + i] + c[(j + 1) * W + i]) / 4; for (let j = 0; j <= J; j++) R[j * W + S] = R[j * W]; }
    for (let v = 0; v < R.length; v++) { const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2] + 0.03, r = Math.hypot(x, z), i = v % W, t = row(Math.floor(v / W)), a = Math.atan2(z, x); let q = R[v] + folds(i / S * Math.PI * 2, t) + (p.quick ? 0.022 * sm(0.34, 0.1, y) * sm(0.0, -0.09, z) : 0);   /* room for the heel behind */ if (reach && y > 0.5) q = Math.max(q, reach(a, y) + 0.007 + 0.006 * sm(1.06, 0.98, y) - 0.03 * (1 - sm(0.004, 0.024, yTop - y))); if (top && y > 1.0) { const k = sm(1.0, 1.055, y); q = q * (1 - k) + (top(a, y) + 0.0022 - 0.007 * (1 - sm(0.004, 0.016, yTop - y))) * k; } pos[v * 3] = x / r * q; pos[v * 3 + 2] = z / r * q - 0.03; } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); geo.setIndex(idx); geo.computeVertexNormals();
  { const N = geo.attributes.normal; for (let j = 0; j <= J; j++) { const a = j * (S + 1), b = a + S, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } }
  const m = new THREE.SkinnedMesh(geo, new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.9, metalness: 0, side: THREE.DoubleSide }));
  // on a chair or a seat the cloth lies along the thighs and falls from the knees
  { const n = pos.length / 3, I = new Uint16Array(n * 4), W = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const y = pos[i * 3 + 1], h = sm(0.98, 0.84, y), bk = fall ? sm(-0.03, -0.12, pos[i * 3 + 2]) : 0, kn = sm(0.57 + 0.17 * bk, 0.43 - 0.05 * bk, y), l = sm(-0.08, 0.08, pos[i * 3] * leftSign); if (kn < 0.001) { I.set([bp, bl, br, 0], i * 4); W.set([1 - h, h * l, h * (1 - l), 0], i * 4); } else { I.set([bl, br, cl, cr], i * 4); W.set([(1 - kn) * l, (1 - kn) * (1 - l), kn * l, kn * (1 - l)], i * 4); } }
    m.userData.skins = [[geo.attributes.skinIndex, geo.attributes.skinWeight], [new THREE.BufferAttribute(I, 4), new THREE.BufferAttribute(W, 4)]]; }
  // a short skirt on a seat: the cloth lies on the thighs, flat under them, and bends down round the knees
  if (own && p.ring && p.yHem > 0.33) { const n = pos.length / 3, Q = new Float32Array(pos), I = new Uint16Array(n * 4), W = new Float32Array(n * 4), g = p.seat || 0.024;
    for (let i = 0; i < n; i++) { const x = pos[i * 3], y0 = pos[i * 3 + 1], z = pos[i * 3 + 2], a = (i % (S + 1)) / S * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), rr = Math.pow(Math.pow(Math.abs(ca), 3.6) + Math.pow(Math.abs(sa), 3.6), -1 / 3.6), y = y0 + Math.max(0, 0.545 - p.yHem) * Math.pow(Math.min(1, Math.max(0, 0.5 - 0.5 * sa * rr)), 1.5) * sm(0.8, p.yHem, y0), k = sm(1.0, 0.86, y), f = prof(y), h = sm(0.98, 0.84, y), kn = sm(0.54, 0.4, y), X = ca * rr * (f.rx + g), Z = f.zc + sa * rr * (f.rz + g), l = sm(-0.09, 0.09, x + (X - x) * k) , ll = leftSign > 0 ? l : 1 - l;
      Q[i * 3] = x + (X - x) * k; Q[i * 3 + 1] = y; Q[i * 3 + 2] = z + (Z - z) * k; if (kn < 0.001) { I.set([bp, bl, br, 0], i * 4); W.set([1 - h, h * ll, h * (1 - ll), 0], i * 4); } else { I.set([bl, br, cl, cr], i * 4); W.set([(1 - kn) * ll, (1 - kn) * (1 - ll), kn * ll, kn * (1 - ll)], i * 4); } }
    const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.BufferAttribute(Q, 3)); s.setIndex(idx); s.computeVertexNormals(); m.userData.lap = undefined; m.userData.sit = { stand: [geo.attributes.position, geo.attributes.normal], seat: [s.attributes.position, s.attributes.normal], skin: [new THREE.BufferAttribute(I, 4), new THREE.BufferAttribute(W, 4)] }; m.userData.short = 1; }
  m.bind(sk, body.bindMatrix); m.frustumCulled = false; m.castShadow = true; m.userData.long = p.yHem < 0.25; m.userData.wrapped = fall && !!p.quick; m.userData.fall = fall; m.userData.hem = p.yHem; m.userData.robe = 1; m.userData.fab = { lo: -9, hi: 9, clip: 0, silk: p.silk || 0, hemY: p.hemY ?? -9, hemC: p.hemColor || '#000', fold: p.pleats ? 0.6 : 1.1 }; return m;
}
const gaussA = (a) => Math.exp(-Math.pow((a - Math.PI / 2) / 0.35, 2));   // the bunch of pleats at the front of a saree
// printed patterns, borders, buttons, belts, folds and weave, drawn in the shader from the bind-pose position (crisp at any size)
export { patPic, seenOn } from './patpic.js?v=306';
export const PATS = ['Plain', 'Stripes', 'Bands', 'Checks', 'Dots', 'Pinstripe', 'Lungi checks', 'Flowers', 'Leaf print', 'Woven mangoes', 'Madras checks', 'Ikat', 'Block print', 'Roses', 'Tie and dye'];
function decorate(m, pat, c2, det) {
  const F = m.userData.fab = Object.assign({ lo: -9, hi: 9, clip: 0, hemY: -9, hemC: '#000', fold: 1 }, m.userData.fab); m.userData.look = { pat, c2 }; m.userData.cut = F.crew ? { top: 1 } : null;
  m.material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uC2: { value: new THREE.Color(c2 || '#fff') }, uPat: { value: pat || 0 }, uDet: { value: det || 0 }, uSilk: { value: F.silk || 0 }, uCutY: { value: new THREE.Vector2(F.lo, F.hi) }, uClip: { value: F.clip }, uCutX: { value: F.cutX || 9 }, uHem: { value: new THREE.Vector4(...new THREE.Color(F.hemC).toArray(), F.hemY) }, uFold: { value: F.fold }, vLift: { value: m.userData.long ? 0 : 0.014 }, uLap: m.userData.lap = m.userData.lap || { value: new THREE.Vector4(0, 1, 0, 0) }, uPool: m.userData.pool = m.userData.pool || { value: new THREE.Vector4() }, uDy: m.userData.shift = { value: m.userData.shift ? m.userData.shift.value : 0 } });
    sh.vertexShader = 'varying vec3 vB; uniform vec4 uPool, uLap; uniform float vLift;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvB = position;').replace('#include <project_vertex>', `vec4 wq = modelMatrix * vec4(transformed, 1.0);
      if (uLap.z > 0.0) { // sitting: the skirt lies over the lap and falls to the floor around it
        float s = clamp((0.95 - vB.y) / 0.88, 0.0, 1.0), a = atan(vB.z + 0.02, vB.x), ca = cos(a), sa = sin(a), bk = max(0.0, -sa), g = pow(s, 0.75), w = smoothstep(1.02, 0.88, vB.y) * uLap.z, ph = a * 15.0 + 1.6 * sin(a * 3.0) + s * 2.0, fo = sin(ph) * 0.013 * smoothstep(0.15, 0.8, s);
        float X = ca * (mix(0.16, mix(0.25, 0.43, uLap.w), g) + fo), Z = sa * (sa > 0.0 ? mix(0.12, 0.56, g) : mix(0.13, 0.25, g)) + sign(sa) * fo;
        float kx = (abs(X) - mix(0.1, 0.27, uLap.w)) / 0.13, kz = (Z - mix(0.3, 0.2, uLap.w)) / 0.2, knee = exp(-kx * kx - kz * kz), top = mix(0.2, 0.13, smoothstep(0.0, 0.4, s)) + knee * 0.075;
        float H = top * (1.0 - smoothstep(0.62 - 0.55 * bk, 1.0, s)) + 0.02 + fo * 0.7 + uLap.z * vLift;
        vec2 fw = uLap.xy; vec3 q = vec3(uPool.x + fw.y * X + fw.x * Z, uPool.y + H, uPool.z - fw.x * X + fw.y * Z); wq.xyz = mix(wq.xyz, q, w);
        float sd = smoothstep(0.55 - 0.4 * bk, 0.9, s), tw = -cos(ph) * 0.55 * smoothstep(0.1, 0.7, s); vec2 n2 = vec2(ca - sa * tw, sa + ca * tw) + vec2(sign(X) * kx, kz) * knee * 0.5;
        vNormal = normalize(mix(vNormal, (viewMatrix * vec4(normalize(vec3(fw.y * n2.x + fw.x * n2.y, 1.7 - 1.3 * sd, -fw.x * n2.x + fw.y * n2.y)), 0.0)).xyz, w)); }
      if (uPool.w > 0.5 && wq.y < uPool.y) { float dp = uPool.y - wq.y; vec2 r = wq.xz - uPool.xz; float l = max(length(r), 0.02), a = atan(r.y, r.x); wq.xz += r / l * dp * 0.55; wq.y = uPool.y + 0.012 * min(1.0, dp * 8.0) * (1.0 + sin(a * 13.0 + dp * 9.0)); vNormal = normalize(mix(vNormal, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz, min(1.0, dp * 6.0) * 0.8)); }
      vec4 mvPosition = viewMatrix * wq; gl_Position = projectionMatrix * mvPosition;${F.near ? ' { vec4 nq = projectionMatrix * vec4(mvPosition.xyz * (1.0 - 0.035 * smoothstep(1.52, 1.46, vB.y) / max(0.3, length(mvPosition.xyz))), 1.0); gl_Position.z = nq.z / nq.w * gl_Position.w; }' : F.under ? ` { vec4 nq = projectionMatrix * vec4(mvPosition.xyz * (1.0 + 0.032 * smoothstep(${(F.under - 0.04).toFixed(4)}, ${(F.under - 0.02).toFixed(4)}, vB.y) / max(0.3, length(mvPosition.xyz))), 1.0); gl_Position.z = nq.z / nq.w * gl_Position.w; }` : ''}`);
    const amp = F.her ? '0.019' : '0.013'; sh.fragmentShader = `${F.her ? '#define HER\n' : ''}${F.crew ? '#define CREW\n' : ''}varying vec3 vB; uniform vec3 uC2; uniform float uCutX, uPat, uDet, uClip, uFold, uSilk; uniform vec2 uCutY; uniform vec4 uHem; uniform float uDy;
      float ch(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float cn(vec2 x){ vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(ch(i), ch(i + vec2(1, 0)), f.x), mix(ch(i + vec2(0, 1)), ch(i + vec2(1, 1)), f.x), f.y); }
      float pu(float x, float d){ float w = max(fwidth(x), 1e-4), f = fract(x); return mix(smoothstep(0.0, w, f) * (1.0 - smoothstep(d, d + w, f)), d, clamp(w * 2.0 - 0.5, 0.0, 1.0)); }
      ${F.her ? PULL : ''}float foldH(vec3 b){ bool arm = abs(b.x) > 0.21 && b.y > 1.15; float a = atan(abs(b.x), b.z + 0.03) * 1.3 + b.x * 2.2; vec2 u = arm ? vec2(b.x * 17.0 + atan(b.z + 0.055, b.y - 1.413) * 0.5, atan(b.z + 0.055, b.y - 1.413) * 0.7) : vec2(a * 3.4 + b.y * 1.5, b.y * 4.5); float n = cn(u + 11.0) + 0.45 * cn(u * 2.3 + 3.0); 
#ifdef HER
      return 0.72 + (n - 0.72) * (b.y > 1.15 ? 0.22 * (1.0 - smoothstep(0.17, 0.205, abs(b.x))) : 0.22) + 0.6 * pull(b);
#endif
      return 0.72 + (n - 0.72) * (arm ? 0.62 : mix(1.0, 0.25, smoothstep(1.24, 1.4, b.y))); }
      ` + sh.fragmentShader.replace('void main() {', `void main() {
      if (vB.y < uCutY.x || vB.y > uCutY.y || abs(vB.x) > uCutX) discard;
#ifdef CREW
      if (neckE(vB, 0.076, 0.07, 0.036) < 0.0) discard;
#endif
      if (uClip > 0.5) { float u = abs(vB.x);
        if (uClip < 1.5) { bool fr = vB.z > -0.045; float d = abs((vB.y - 1.45) - 1.286 * (vB.x - 0.17)) / 1.63; if (fr ? (d > 0.088 || vB.y < 0.95) : (vB.x < 0.015 || vB.x > 0.19 || vB.y < 0.62)) discard; }
        else if (uClip < 2.5) { bool fr = vB.z > -0.045; if (fr ? (vB.y < 1.2 + 6.4 * u * u || vB.y > 1.33 + 5.6 * u * u) : (u < 0.055 || u > 0.17 || vB.y < 0.8)) discard; if (u > 0.165) discard; }
        else if (uClip < 3.5) { if (vB.z > 0.0) { float hy = vB.y - uDy, hw = hy < 1.632 ? 0.0705 * sqrt(max(0.0, 1.0 - pow((1.632 - hy) / 0.077, 2.0))) : 0.0705 * pow(max(0.0, 1.0 - (hy - 1.632) / 0.096), 0.66); if (abs(vB.x) < hw) discard; } }
        else if (uClip > 4.5) { if (abs((vB.y - 1.45) - 1.286 * (vB.x - 0.15)) / 1.63 > 0.078) discard; }
        else if (vB.z > -0.01) { vec2 e = vec2(vB.x / 0.086, (vB.y - uDy - 1.6) / 0.15); if (dot(e, e) < 1.0) discard; } }`).replace('#include <color_fragment>', `#include <color_fragment>
      float fh = foldH(vB), zari = 0.0; const vec3 GOLD = vec3(0.62, 0.36, 0.05);
      {
        vec3 b = vB; bool arm = abs(b.x) > 0.21 && b.y > 1.15; float cx = 0.0;
        vec2 uv = arm ? vec2(atan(b.z + 0.055, b.y - 1.413) * 0.06, b.x) : vec2(atan(b.z + 0.03, b.x - cx) * 0.17, b.y);
        float m = 0.0;
        if (uPat > 0.5 && uPat < 1.5) m = pu(uv.x * 26.0, 0.4) * 0.8;
        else if (uPat > 1.5 && uPat < 2.5) m = pu(uv.y * 16.0, 0.45);
        else if (uPat > 2.5 && uPat < 3.5) m = (pu(uv.x * 22.0, 0.35) + pu(uv.y * 22.0, 0.35)) * 0.4;
        else if (uPat > 3.5 && uPat < 4.5) { vec2 q = fract(vec2(uv.x * 45.0, uv.y * 32.0 + floor(uv.x * 45.0) * 0.5)) - 0.5; m = step(length(q), 0.22); }
        else if (uPat > 4.5 && uPat < 5.5) m = pu(uv.x * 38.0, 0.16) * 0.7;
        else if (uPat > 5.5 && uPat < 6.5) { float a = pu(uv.x * 13.0, 0.36), c = pu(uv.y * 13.0, 0.36), l = max(pu(uv.x * 13.0 + 0.4, 0.07), pu(uv.y * 13.0 + 0.4, 0.07)); m = min(1.0, (a + c) * 0.38 + l * 0.6); }
        else if (uPat > 6.5 && uPat < 7.5) { vec2 g = vec2(uv.x * 22.0, uv.y * 18.0 + mod(floor(uv.x * 22.0), 2.0) * 0.5), q = fract(g) - 0.5; float r = length(q), an = atan(q.y, q.x) + ch(floor(g)) * 6.0; m = step(r, 0.2 + 0.1 * cos(an * 5.0)) * (1.0 - step(r, 0.06)); }
        else if (uPat > 7.5 && uPat < 8.5) { vec2 g = vec2(uv.x * 26.0, uv.y * 20.0), q = fract(g) - 0.5; float an = ch(floor(g)) * 6.28; q = mat2(cos(an), -sin(an), sin(an), cos(an)) * q; m = step(abs(q.y), 0.17 * (1.0 - 5.5 * q.x * q.x)) * step(0.02, abs(q.y)); }
        else if (uPat > 8.5 && uPat < 9.5) { vec2 g = vec2(uv.x * 17.0, uv.y * 13.0 + mod(floor(uv.x * 17.0), 2.0) * 0.5), q = fract(g) - 0.5; vec2 e = q + vec2(0.0, 0.05), k = q - vec2(0.1, 0.15); float a = smoothstep(0.2, 0.17, length(e * vec2(1.15, 1.0))) + smoothstep(0.1, 0.08, length(k)); m = min(1.0, a) * (1.0 - smoothstep(0.09, 0.07, length(e)) * step(0.04, length(e))); zari = m; }
        else if (uPat > 9.5 && uPat < 10.5) { float a = pu(uv.x * 10.0, 0.42), c = pu(uv.y * 10.0, 0.42), l = max(pu(uv.x * 10.0 + 0.62, 0.05), pu(uv.y * 10.0 + 0.62, 0.05)), d = max(pu(uv.x * 10.0 + 0.45, 0.09), pu(uv.y * 10.0 + 0.45, 0.09)); m = (a + c) * 0.42; diffuseColor.rgb = mix(diffuseColor.rgb, uC2, m); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.8, 0.72, 0.5), l * 0.8); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.3, d * 0.7); m = 0.0; }
        else if (uPat > 10.5 && uPat < 11.5) { vec2 g = vec2(uv.x * 11.0, uv.y * 8.0); float fz = (cn(vec2(uv.x * 420.0, uv.y * 24.0)) - 0.5) * 0.16; vec2 q = abs(fract(g) - 0.5); float d = q.x + q.y + fz; m = smoothstep(0.47, 0.44, d) - smoothstep(0.33, 0.3, d) + smoothstep(0.17, 0.14, d); }
        else if (uPat > 11.5 && uPat < 12.5) { vec2 g = vec2(uv.x * 16.0, uv.y * 12.0), id = floor(g), q = fract(g) - 0.5; float r = length(q), an = atan(q.y, q.x); m = mod(id.x + id.y, 2.0) < 0.5 ? step(r, 0.24 + 0.12 * cos(an * 8.0)) * step(0.1, r) + step(r, 0.05) : step(abs(r - 0.12), 0.03) + step(abs(abs(q.x) + abs(q.y) - 0.3), 0.025); m = min(m, 1.0); }
        else if (uPat > 12.5 && uPat < 13.5) { vec2 g = vec2(uv.x * 9.0, uv.y * 7.0 + mod(floor(uv.x * 9.0), 2.0) * 0.5), id = floor(g), q = fract(g) - 0.5 + (vec2(ch(id), ch(id + 7.0)) - 0.5) * 0.25; float r = length(q), an = atan(q.y, q.x) + ch(id) * 6.0; float leaf = step(length((q - vec2(0.2, -0.17)) * mat2(0.7, 0.7, -0.7, 0.7) * vec2(1.0, 2.2)), 0.11) + step(length((q + vec2(0.21, 0.16)) * mat2(0.7, 0.7, -0.7, 0.7) * vec2(1.0, 2.2)), 0.11); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.07, 0.2, 0.06), min(1.0, leaf) * 0.85); float s = step(r, 0.2 + 0.03 * cos(an * 5.0)); diffuseColor.rgb = mix(diffuseColor.rgb, uC2 * (0.62 + 0.5 * smoothstep(-0.4, 0.6, sin(r * 62.0 + an * 2.0))), s); }
        else if (uPat > 13.5) { vec2 g = vec2(uv.x * 40.0, uv.y * 30.0), id = floor(g), q = fract(g) - 0.5; float r = length(q), z = step(0.45, cn(uv * vec2(20.0, 14.0))); m = (step(r, 0.3) - step(r, 0.12) * 0.8) * z + smoothstep(0.52, 0.7, cn(uv * vec2(9.0, 7.0) + 4.0)) * 0.35; }
        // far away a small print is finer than one dot of the screen: there it melts into its average colour and does not sparkle
        { float fq = uPat < 3.5 ? 0.0 : uPat < 4.5 ? 45.0 : uPat < 5.5 ? 0.0 : uPat < 6.5 ? 0.0 : uPat < 7.5 ? 22.0 : uPat < 8.5 ? 26.0 : uPat < 9.5 ? 17.0 : uPat < 10.5 ? 0.0 : uPat < 11.5 ? 11.0 : uPat < 12.5 ? 16.0 : uPat < 13.5 ? 9.0 : 40.0; vec2 fu = fwidth(uv); m = mix(m, 0.2, smoothstep(0.28, 0.6, max(fu.x, fu.y) * fq)); }
        diffuseColor.rgb = mix(diffuseColor.rgb, uSilk > 0.5 && uPat > 8.5 && uPat < 9.5 ? GOLD : uC2, clamp(m, 0.0, 1.0) * 0.9);
        if (uSilk > 0.5) { // zari border with temple points, on the hem and along the pallu
          float e = 9.0, along = uv.x; if (uClip > 0.5 && uClip < 1.5) { bool fr = b.z > -0.045; float d = abs((b.y - 1.45) - 1.286 * (b.x - 0.17)) / 1.63; e = fr ? 0.088 - d : min(b.x - 0.015, 0.19 - b.x); along = b.y * 0.8; if (!fr && b.y < 0.86) { e = min(e, 0.0); e = fract(b.y * 26.0) < 0.6 ? 0.004 : 0.02; } e *= 1.7; } else if (uClip > 4.5) { e = 0.078 - abs((b.y - 1.45) - 1.286 * (b.x - 0.15)) / 1.63; along = b.y * 0.8; e *= 1.9; } else if (uHem.w > 0.0) e = b.y - uHem.w + 0.055;
          float tri = 1.0 - abs(fract(along * 26.0) - 0.5) * 2.0; if (e < 0.055 + 0.03 * tri && e > -0.2) { zari = 1.0; vec3 base = uC2; bool g2 = e < 0.008 || abs(e - 0.045) < 0.006 || e > 0.055 || (e < 0.04 && length(vec2(fract(along * 40.0) - 0.5, (e - 0.026) * 32.0)) < 0.34); diffuseColor.rgb = g2 ? GOLD * (0.8 + 0.4 * fract(along * 300.0)) : base; } }
        else if (b.y < uHem.w) { zari = 1.0; float w = uHem.w - b.y; diffuseColor.rgb = uHem.rgb * (0.86 + 0.28 * step(0.5, fract(uv.x * 34.0)) * step(0.012, w)); }
        float f = b.z > -0.02 ? 1.0 : 0.0;
        if (uDet > 0.5 && uDet < 1.5 && f > 0.5) { // shirt / kurta: placket, buttons and a chest pocket
          if (abs(abs(b.x) - 0.011) < 0.0014) diffuseColor.rgb *= 0.72;
          vec2 q = vec2(b.x, (fract(b.y * 11.0) - 0.5) * 0.09); if (b.y > 0.92 && b.y < 1.42 && length(q) < 0.0046) diffuseColor.rgb = vec3(0.86, 0.83, 0.76);
          vec2 k = abs(vec2(b.x - 0.078, b.y - 1.265)) - vec2(0.036, 0.042); float e = max(k.x, k.y); if (abs(e) < 0.0014 || (e < 0.0 && abs(b.y - 1.297) < 0.0012)) diffuseColor.rgb *= 0.7;
        }
        if (uDet > 1.5 && uDet < 2.5) { if (b.y > 0.985 && b.y < 0.99) { diffuseColor.rgb = vec3(0.13, 0.085, 0.06); if (f > 0.5 && abs(b.x) < 0.02) diffuseColor.rgb = vec3(0.7, 0.62, 0.42); } else if (abs(abs(b.x) - 0.17) < 0.0012 && b.y > 0.1) diffuseColor.rgb *= 0.8; }
        if (uDet > 5.5) { // embroidered vine down the front and round the cuffs
          float s = b.y * 9.0, wv2 = sin(s * 6.283) * 0.012, x = abs(b.x) - 0.034, on = 0.0; if (f > 0.5 && !arm) { on = step(abs(x - wv2 * 0.6), 0.0022) + step(length(vec2(x + wv2 * 0.9, (fract(s * 2.0) - 0.5) * 0.055)), 0.009) + step(abs(abs(b.x) - 0.058), 0.0016) + step(abs(b.x), 0.0012); }
          if (arm && abs(b.x) > 0.56) { float a = uv.x * 60.0, q = abs(b.x) - 0.6; on = step(abs(q + 0.024), 0.002) + step(length(vec2((fract(a) - 0.5) * 0.02, q)), 0.0075) + step(abs(q - 0.02 + 0.006 * sin(a * 6.283)), 0.002); } if (b.y < 0.115) on = step(abs(b.y - 0.1), 0.0022) + step(length(vec2((fract(uv.x * 26.0) - 0.5) * 0.045, b.y - 0.078)), 0.011); on = min(on, 1.0); diffuseColor.rgb = mix(diffuseColor.rgb, uC2, on * 0.92); zari = max(zari, on); }
        else if (uDet > 4.5) { if (arm && abs(b.x) > 0.375) { zari = 1.0; diffuseColor.rgb = mix(GOLD, uC2, step(0.5, fract(b.x * 70.0)) * 0.6); } }
        else if (uDet > 3.5 && f > 0.5 && b.y > 1.08 && b.y < 1.5) { float w = (b.y - 1.08) * 0.2; if (abs(b.x) < w) diffuseColor.rgb = abs(b.x) < 0.012 + (1.42 - b.y) * 0.03 ? vec3(0.42, 0.05, 0.07) : vec3(0.86, 0.85, 0.82); else if (abs(b.x) < w + 0.035 - abs(b.y - 1.3) * 0.12) diffuseColor.rgb *= 1.35; }
        else if (uDet > 2.5 && f > 0.5 && b.y > 1.0 && b.y < 1.46) { float w = (1.46 - b.y) * 0.34; if (abs(abs(b.x) - w) < 0.007) diffuseColor.rgb *= 0.55; }
        vec2 wv = uv * 900.0; diffuseColor.rgb *= 0.965 + 0.035 * sin(wv.x) * sin(wv.y);
        diffuseColor.rgb *= mix(1.0, 0.74 + 0.36 * fh, min(1.0, uFold));
#ifdef HER
        { float e = min(b.y - uCutY.x, b.y > 1.15 ? uCutX - abs(b.x) : 9.0); diffuseColor.rgb *= 1.0 - 0.2 * step(abs(e - 0.015), 0.0008) - 0.12 * (1.0 - smoothstep(0.0, 0.0025, e)); }   // a stitched hem
#endif
#ifdef CREW
        { float e = neckE(b, 0.076, 0.07, 0.036); float an = atan(b.x, b.z + 0.045); diffuseColor.rgb *= e < 0.015 ? 0.9 + 0.05 * sin(an * 260.0) : 1.0 - 0.25 * (1.0 - smoothstep(0.015, 0.0175, e)); }   // a knitted band round the neck
#endif
      }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(mix(roughnessFactor, 0.5, uSilk), 0.34, zari * 0.8);').replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float amp = ${amp} * uFold * (vB.y > 1.13 ? smoothstep(0.0, 0.02, abs(abs(vB.x) - 0.21)) : 1.0) / (1.0 + 0.12 * length(vViewPosition)); vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float dt = dot(sx, r1); vec2 dh = vec2(dFdx(fh), dFdy(fh)) * amp; vec3 gr = sign(dt) * (dh.x * r1 + dh.y * r2)${F.her ? ' * smoothstep(0.05, 0.4, abs(dot(normal, normalize(vViewPosition))))' : ''}; normal = normalize(abs(dt) * normal - gr); }`);
  };
  m.material.customProgramCacheKey = () => (F.near ? 'cloth11n' : 'cloth11') + (F.her ? 'h' : '') + (F.crew ? 'c' : '') + (F.under || '');
  return m;
}
// geometry fixed to one bone (head, feet): all vertices weighted 100% to it
export function rigid(body, geo, boneName, color, opts = {}) {
  const sk = body.skeleton, bi = sk.bones.findIndex((b) => b.name === boneName), n = geo.attributes.position.count;
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(n * 4).map((_, i) => (i % 4 ? 0 : bi)), 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(new Float32Array(n * 4).map((_, i) => (i % 4 ? 0 : 1)), 4));
  const m = new THREE.SkinnedMesh(geo, new THREE.MeshStandardMaterial({ color, roughness: opts.rough ?? 0.7, metalness: opts.metal ?? 0, side: THREE.DoubleSide, transparent: !!opts.alpha, opacity: opts.alpha ?? 1 }));
  m.bind(sk, body.bindMatrix); m.frustumCulled = false; m.castShadow = true; return m;
}
export const T = (geo, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { geo.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz))); return geo; };
const merge = (geos) => { // tiny merge for non-indexed or indexed geos
  const pos = [], nor = [], idx = []; let off = 0;
  for (const g0 of geos) { const g = g0.index ? g0 : g0; const p = g.attributes.position, nn = g.attributes.normal; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(nn.getX(i), nn.getY(i), nn.getZ(i)); } if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(g.index.array[i] + off); else for (let i = 0; i < p.count; i++) idx.push(i + off); off += p.count; }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); r.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); r.setIndex(idx); return r;
};

// the lower half of a top: one hanging piece that carries on from the chest, so a shirt never follows the legs
const DRAPE = { fall: true, fold: (a, t) => softFolds(a, t), S: 112, J: 18, room: 0.012, rHem: 0.325, tuck: 0.024, over: 0.006, yTop: 1.095 };   // the plain sarees on a grown woman hang like the ones of the collection
const tail = (color, yHem, x = {}) => ({ robe: { color, yTop: 1.06, yHem, rTop: 0.235, rHem: 0.25, pad: 0.014, legFollow: 0.8, join: true, over: 0.004, ...x } });
const topDefs = {
  tshirt: (c) => [[[[G.torso, 0.014], [G.arm, 0.014], [G.fore, 0.014], [G.pelvis, 0.016]], c, (x) => Math.abs(x) < 0.45, null, 0, { lo: 1.03, drape: 0.94, sleeve: 0.068, cutX: 0.375 }], tail(c, 0.87, { pad: 0.024 })],
  shirt: (c) => [[[[G.torso, 0.016], [G.arm, 0.014], [G.fore, 0.012], [G.pelvis, 0.018]], c, null, null, 0, { lo: 1.03, drape: 0.95, sleeve: 0.062 }], tail(c, 0.84), { collar: c }],
  halfshirt: (c) => [[[[G.torso, 0.016], [G.arm, 0.014], [G.fore, 0.014], [G.pelvis, 0.018]], c, (x) => Math.abs(x) < 0.47, null, 0, { lo: 1.03, drape: 0.95, sleeve: 0.072, cutX: 0.4 }], tail(c, 0.84, { pad: 0.024 }), { collar: c }],
  sleeveless: (c) => [[[[G.torso, 0.014], [G.pelvis, 0.016]], c, null, null, 0, { lo: 1.03, drape: 0.9 }], tail(c, 0.88)],
  kurta: (c) => [[[[G.torso, 0.02], [G.arm, 0.018], [G.fore, 0.016], [G.pelvis, 0.026]], c, null, null, 0, { lo: 1.03, drape: 0.97, sleeve: 0.066 }], tail(c, 0.5, { rHem: 0.29, pad: 0.028, legFollow: 0.85, hemColor: '#c9a227', hemY: 0.525 }), { collar: c, band: true }],
  blazer: (c) => [[[[G.torso, 0.03], [G.arm, 0.026], [G.fore, 0.022], [G.pelvis, 0.032]], c, null, null, 0, { lo: 1.03, drape: 0.96, sleeve: 0.064 }], tail(c, 0.8, { pad: 0.022 }), { collar: c }],
};
const bottomDefs = {
  jeans: (c, hi) => [[[[G.waist, 0.01], [G.pelvis, 0.012], [G.thigh, 0.012], [G.calf, 0.012], [G.foot, 0.02]], c, null, null, 0, { lo: 0.06, hi: hi || 0.96, leg: hi && hi < 0.7 ? [0.08, 0.062] : [0.0785, 0.066], fold: 0.7, soft: 7 }]],
  shorts: (c, hi) => [[[[G.waist, 0.012], [G.pelvis, 0.014], [G.thigh, 0.016]], c, null, null, 0, { lo: 0.52, hi: hi || 0.96, leg: [0.1, 0.1] }]],
  longskirt: (c) => [{ robe: { color: c, yTop: 1.03, yHem: 0.1, rTop: 0.235, rHem: 0.33, pleats: 0.016, hemColor: '#c9a227', hemY: 0.15 } }],
  lungi: (c) => [{ robe: { color: c, yTop: 1.03, yHem: 0.47, rTop: 0.235, rHem: 0.25, legFollow: 0.9, pleats: 0.006, pad: 0.012 } }, { robe: { color: c, yTop: 1.035, yHem: 0.56, rTop: 0.235, rHem: 0.268, legFollow: 0.9, pleats: 0.008, pad: 0.019 } }],
  palazzo: (c, hi) => [[[[G.waist, 0.012], [G.pelvis, 0.016], [G.thigh, 0.024], [G.calf, 0.04], [G.foot, 0.02]], c, null, null, 0, { lo: 0.06, hi: hi || 0.96, leg: [0.115, 0.13], fold: 1.5, soft: 7 }]],
  dhoti: (c) => [{ robe: { color: c, yTop: 1.03, yHem: 0.1, rTop: 0.235, rHem: 0.27, legFollow: 0.9, pleats: 0.008, hemColor: '#c9a227', hemY: 0.115 } }],
};
function fullDefs(o, C) {
  const c = C[o.fullC % C.length], acc = C[(o.fullC + 6) % 18], blouse = C[o.topC % C.length], white = '#f1ece0', bottom = C[o.bottomC % C.length], zari = '#c9a227';
  switch (o.full) {
    // only for looking at the figure in the wardrobe: plain close-fitting training clothes, never worn outside
    case 'bodyview': return o.him ? [[[[G.waist, 0.007], [G.pelvis, 0.008], [G.thigh, 0.01]], '#4a5159', null, null, 0, { lo: 0.58, hi: 1.0, fold: 0.25 }], [[[G.torso, 0.007], [G.arm, 0.007], [G.pelvis, 0.021], [G.thigh, 0.026]], '#a9adb0', (x) => Math.abs(x) < 0.27, null, 0, { lo: 0.92, cutX: 0.2, fold: 0.25 }]]
      : [[[[G.waist, 0.006], [G.pelvis, 0.007], [G.thigh, 0.007], [G.calf, 0.007], [G.foot, 0.02]], '#4a5159', null, null, 0, { lo: 0.09, hi: 1.02, fold: 0.2 }], [[[G.torso, 0.007], [G.arm, 0.008], [G.pelvis, 0.02], [G.thigh, 0.024]], '#a9adb0', (x) => Math.abs(x) < 0.4, null, 0, { lo: 0.92, bridge: 1, cutX: 0.33, fold: 0.25, soft: 8 }]];
    case 'saree': return [[[[G.torso, 0.012], [G.arm, 0.012]], blouse, null, null, 0, { lo: 1.068, sleeve: 0.06, drape: 0.88, cutX: 0.4, fold: 0.6 }], [[[G.torso, 0.024], [G.pelvis, 0.026]], c, null, null, 0, { lo: 1.03, hi: 1.13, drape: 0.92 }], tail(c, 0.07, { yTop: 1.07, rHem: 0.3, pleats: 0.017, front: true, legFollow: 0.96, quick: 0.42, own: DRAPE, hemColor: zari, hemY: 0.125 }), { pallu: [c, zari, 0] }];
    case 'abaya': return [[[[G.torso, 0.024], [G.arm, 0.022], [G.fore, 0.022], [G.pelvis, 0.032]], c, null, null, 0, { lo: 1.03, drape: 1, sleeve: 0.078, soft: 9 }], tail(c, 0.045, { rHem: 0.38, pad: 0.024, pleats: 0.012, legFollow: 0.55 })];
    case 'silk': { const si = { silk: 1, fold: 0.7 }; return [[[[G.torso, 0.012], [G.arm, 0.012]], blouse, null, null, 5, { lo: 1.068, sleeve: 0.06, drape: 0.88, cutX: 0.4, fold: 0.5 }], [[[G.torso, 0.024], [G.pelvis, 0.026]], c, null, null, 0, { lo: 1.03, hi: 1.13, drape: 0.92, ...si }], tail(c, 0.06, { yTop: 1.07, rHem: 0.31, pleats: 0.02, front: true, legFollow: 0.96, quick: 0.42, own: DRAPE, hemColor: zari, hemY: 0.12, silk: 1 }), { pallu: [c, zari, 1] }]; }
    case 'abayae': return [[[[G.torso, 0.024], [G.arm, 0.022], [G.fore, 0.022], [G.pelvis, 0.032]], c, null, null, 6, { lo: 1.03, drape: 1, sleeve: 0.08, soft: 9 }], tail(c, 0.045, { rHem: 0.39, pad: 0.024, pleats: 0.014, legFollow: 0.55, det: 6 })];
    case 'patiala': return [[[[G.waist, 0.01], [G.pelvis, 0.014], [G.thigh, 0.03], [G.calf, 0.03], [G.foot, 0.02]], acc, null, null, 0, { lo: 0.08, hi: 0.63, leg: [0.108, 0.085], fold: 1.6, soft: 7 }], [[[G.torso, 0.018], [G.arm, 0.016], [G.pelvis, 0.026]], c, null, null, 0, { lo: 1.03, drape: 0.95, sleeve: 0.07 }], tail(c, 0.56, { rHem: 0.33, pad: 0.034, pleats: 0.008, legFollow: 0.8, hemColor: zari, hemY: 0.59 })];
    case 'kandura': return [[[[G.torso, 0.02], [G.arm, 0.018], [G.fore, 0.018], [G.pelvis, 0.03]], c, null, null, 0, { lo: 1.03, drape: 1, sleeve: 0.07 }], tail(c, 0.06, { rHem: 0.31, pad: 0.022, legFollow: 0.7 }), { collar: c, band: true }];
    case 'suit': return [...bottomDefs.jeans(bottom, 0.94), [[[G.torso, 0.03], [G.arm, 0.024], [G.fore, 0.02], [G.pelvis, 0.032]], c, null, null, 'suit', { lo: 1.03, drape: 0.95, sleeve: 0.062 }], tail(c, 0.8, { pad: 0.022 }), { collar: white }];
    case 'vetti': return [...topDefs.halfshirt(white), { robe: { under: 0.012, color: white, yTop: 0.94, yHem: 0.08, rTop: 0.235, rHem: 0.27, legFollow: 0.9, pleats: 0.009, hemColor: zari, hemY: 0.115 } }];
    // the Poosari: a red silk vetti with a gold border, a printed cloth round the hips, a gold sash and a shawl over the left shoulder. Only for them, not in the shops
    case 'poosari': { const si = { silk: 1, fold: 0.9 }; return [{ robe: { under: 0.012, color: c, yTop: 0.98, yHem: 0.1, rTop: 0.225, rHem: 0.25, legFollow: 0.95, pleats: 0.016, front: true, hemColor: zari, hemY: 0.15, silk: 1 } }, { robe: { pad: 0.042, color: '#cbb288', pat: 9, yTop: 1.0, yHem: 0.6, rTop: 0.255, rHem: 0.285, legFollow: 0.9, pleats: 0.009, hemColor: '#7c2430', hemY: 0.625 } },
      [[[G.torso, 0.03], [G.pelvis, 0.05]], '#c98f35', null, null, 0, { lo: 0.985, hi: 1.1, drape: 0.9, ...si }], [[[G.torso, 0.038], [G.arm, 0.03], [G.pelvis, 0.056]], '#c08a30', null, null, 'sash', { lo: 1.0, clip: 5, cutX: 0.2, soft: 9, drape: 0.95, ...si }]]; }
    case 'sherwani': return [...bottomDefs.jeans(white, 0.6), [[[G.torso, 0.024], [G.arm, 0.022], [G.fore, 0.018], [G.pelvis, 0.03]], c, null, null, 0, { lo: 1.03, drape: 0.97, sleeve: 0.066 }], tail(c, 0.42, { rHem: 0.29, pad: 0.028, legFollow: 0.85, hemColor: zari, hemY: 0.46 }), { collar: c, band: true }];
    case 'anarkali': return [[[[G.torso, 0.016], [G.arm, 0.014], [G.fore, 0.014], [G.pelvis, 0.02]], c, null, null, 0, { lo: 1.03, sleeve: 0.06, drape: 0.88 }], tail(c, 0.07, { yTop: 1.08, rHem: 0.44, pleats: 0.018, legFollow: 0.65, hemColor: zari, hemY: 0.16 })];
    case 'salwar': return [...bottomDefs.jeans(acc, 0.6), [[[G.torso, 0.018], [G.arm, 0.016], [G.fore, 0.014], [G.pelvis, 0.026]], c, null, null, 0, { lo: 1.03, drape: 0.95, sleeve: 0.062 }], tail(c, 0.44, { rHem: 0.31, pad: 0.026, pleats: 0.006, legFollow: 0.85, hemColor: zari, hemY: 0.47 })];
    case 'frock': return [[[[G.torso, 0.014], [G.arm, 0.014], [G.pelvis, 0.02]], c, null, null, 0, { lo: 1.05, sleeve: 0.066, drape: 0.95 }], tail(c, 0.4, { yTop: 1.1, rHem: 0.44, pleats: 0.02, legFollow: 0.4, hemColor: '#f5f0e6', hemY: 0.43 })];
  } return null;
}
// collars: a folded shirt collar, or a stand-up band for kurta, kandura and sherwani
function collar(body, color, band, thick = 0) {
  const up = topology(body.geometry, body.skeleton.bones).dh * 0.8;
  const pos = [], idx = [], S = 28, prof = band ? [[0.034, 1.452], [0.01, 1.472], [0.002, 1.49], [0.001, 1.506]] : [[0.003, 1.462], [0.004, 1.5], [0.009, 1.503], [0.019, 1.478], [0.031, 1.452]];
  // a stand-up band follows the neck of this body all the way round
  const near = [], P = body.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i) - up, z = P.getZ(i) + 0.045; if (y > 1.39 && y < 1.56 && Math.hypot(x, z / 1.05) < 0.094) near.push([Math.atan2(z / 1.05, x), y, Math.hypot(x, z / 1.05)]); }
  const neck = (a, y) => { let w = 0, r = 0; for (const [b, v, q] of near) { const d = Math.atan2(Math.sin(a - b), Math.cos(a - b)), k = Math.exp(-d * d / 0.03 - (v - y) ** 2 / 0.00012); w += k; r += k * q; } return w > 1e-4 ? Math.min(0.09, r / w) : 0.07; };
  for (let j = 0; j < prof.length; j++) for (let i = 0; i <= S; i++) { const a = -Math.PI / 2 + (i / S - 0.5) * (Math.PI * 2 - 0.34), fr = (Math.sin(a) + 1) / 2, dip = 0.03 * fr * fr, side = !band && j > 2 ? Math.cos(a) ** 2 : 0, r = prof[j][0] + 0.016 * side + (band ? neck(a, prof[j][1] - dip) + [0.008, 0.016, 0.009, 0.004][j] * Math.cos(a) ** 2 - (j ? 0 : 0.03 * fr * fr) : neck(a, 1.522 - dip * 0.6) + 0.004 + thick * j / 4); pos.push(Math.cos(a) * r, up + prof[j][1] - dip - (!band && j > 2 ? 0.016 * fr : 0) - 0.006 * side - (band && !j ? 0.026 * (1 - fr) : 0), -0.045 + Math.sin(a) * r * 1.05); }
  for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < S; i++) { const a = j * (S + 1) + i, b = a + 1, c = a + S + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return rigid(body, g, 'spine_03', color, { rough: 0.9 });
}

// what a Poosari wears on the skin: a long string of beads, ash lines and a red dot on the forehead, ash lines on the upper arms
function poosariMarks(body) {
  const P = body.geometry.attributes.position, dh = topology(body.geometry, body.skeleton.bones).dh, front = (x, y, r) => { let z = -1; for (let i = 0; i < P.count; i++) if (Math.abs(P.getX(i) - x) < r && Math.abs(P.getY(i) - y) < r) z = Math.max(z, P.getZ(i)); return z; }, beads = [], N = 58, line = (gs) => { const pos = [], nor = [], idx = []; let b = 0; for (const g of gs) { pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); g.index.array.forEach((q) => idx.push(q + b)); b += g.attributes.position.count; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g; };
  for (let i = 0; i <= N; i++) { const a = i / N * Math.PI, x = Math.cos(a) * 0.07, y = dh * 0.8 + 1.485 - Math.sin(a) ** 0.8 * 0.235, z = front(x, y, 0.022); if (z > -0.2) beads.push(new THREE.SphereGeometry(0.0056, 7, 5).translate(x, y, z + 0.005)); }
  const E = 1.665 + dh, ash = [], fz = (x, y) => front(x, y, 0.011); for (let k = 0; k < 3; k++) for (let i = -5; i <= 5; i++) { const x = i * 0.0062, y = E + k * 0.0085, z = fz(x, y); if (z > 0) ash.push(new THREE.SphereGeometry(0.0042, 6, 4).scale(1, 0.55, 0.4).translate(x, y, z + 0.0006)); }
  const dot = new THREE.SphereGeometry(0.0062, 10, 8).scale(1, 1.1, 0.4).translate(0, E - 0.001, fz(0, E) + 0.0022), out = [rigid(body, line(beads), 'spine_03', '#6a3a1e', { rough: 0.5 })]; if (ash.length) out.push(rigid(body, line(ash), 'Head', '#efe9dc', { rough: 0.95 })); out.push(rigid(body, dot, 'Head', '#b01522', { rough: 0.8 })); return out;
}

// returns { layers: [SkinnedMesh], hideHair: bool }
export function buildOutfit(body, o) {
  if (o.full === 'c30') o = { ...o, full: 'n05', fullC: 7 };   // it was in her own wardrobe for a day
  if (/^n0[6-9]$/.test(o.full)) o = { ...o, shawl: 'none', shoes: 'boot', shoeC: 7 };   // the royal clothes come with their black boots
  const C = COLORS, out = [], col = (i) => C[i % C.length];
  let legCut = [0.1, 1.034]; if (!o.full && o.bottom === 'shorts') legCut = [0.66, 1.034]; if (!o.full && o.bottom === 'lungi') legCut = [0.6, 1.034]; if (o.full === 'bodyview' && o.him) legCut = [0.62, 1.034]; if (o.full === 'frock') legCut = [0.6, 1.034]; const addDefs = (defs, ex = {}) => { const tl = defs.findIndex((d) => d.robe && d.robe.join && d.robe.yHem >= 0.79); if (tl > 0) { const h = Math.max(topology(body.geometry, body.skeleton.bones).dh < 0.01 ? 0.884 : 0.87, defs[tl].robe.yHem), up = defs[tl - 1]; defs = defs.filter((d, i) => i !== tl); defs[tl - 1] = [[...up[0], [G.thigh, up[0].find((q) => q[0] === G.pelvis)[1]]], ...up.slice(1, 5), { ...up[5], lo: h, hang: 1 }]; }   // short tops are one piece down to the hem
    defs.forEach((d) => {
    if (d.robe) { const last = out[out.length - 1], rg = d.robe.join && last && last.userData.ring; if (rg && d.robe.own && body.geometry.userData.grown) { meet(last, out[out.length - 2]); return out.push(decorate(waist(last, robe(body, { ...d.robe, ...d.robe.own, ring: rg, onto: last })), d.robe.pat ?? ((!ex.only || d.robe.color === ex.only) ? ex.pat : 0), ex.c2, 0)); } return out.push(decorate(robe(body, rg ? { ...d.robe, ring: rg } : d.robe), d.robe.pat ?? ((!ex.only || d.robe.color === ex.only) ? ex.pat : 0), ex.c2, d.robe.det || (d.robe.join && ex.det === 1 ? 1 : 0))); }
    if (d.pallu) return out.push(plainPallu(body, out, ...d.pallu));
    if (d.collar) return out.push(collar(body, d.collar, d.band, o.full === 'suit' ? 0.004 : o.top === 'blazer' && !o.full ? 0.022 : 0));
    let [gr, color, pred, hem, kind, op] = d; if (gr[0][0] === G.torso && defs.some((e) => e.collar)) { gr = [...gr, [NECK, 0.01]]; const yN = 1.526 + topology(body.geometry, body.skeleton.bones).dh * 0.8, was = pred; pred = (x, y, z) => (!was || was(x, y, z)) && (y < yN - 0.024 * sm01(-0.1, 0.03, z) || Math.abs(x) > 0.08); } if (body.geometry.userData.grown && gr[0][0] === G.torso && !defs.some((e) => e.collar) && (o.full ? /^(saree|silk|salwar|patiala|anarkali|frock)$/.test(o.full) && !(op && op.hi) : /^(tshirt|sleeveless)$/.test(o.top))) { gr = [...gr, [NECK, 0.01]]; op = { ...op, crew: 1 }; } out.push(decorate(cloth(body, gr, color, pred, hem, op), (!ex.only || color === ex.only) ? ex.pat : 0, ex.c2, kind === 'sash' ? 0 : kind === 'suit' ? 4 : kind || ex.det)); }); };
  const her = isDress(o.full) || isShopwear(o.full) ? sew({ cloth, robe, G, rigid, collar, color: col(o.fullC ?? 0) }, body, o) : null, fd = o.full && !her ? fullDefs(o, C) : null;
  if (her && her.cut) legCut = her.cut; else if (her && her.bare) legCut = [0.6, 1.034];
  if (body.geometry.userData.grown && legCut[1] === 1.034 && (!o.full || her && dressOf(o.full).cut === 'saree')) legCut = [legCut[0], !o.full && o.top === 'sleeveless' ? 1.29 : 1.395];   // the skin under a closed top is not drawn
  if (her) out.push(...her.layers);
  else if (fd) addDefs(fd, { pat: o.fullP, c2: col(o.full2 ?? 6), only: o.full === 'vetti' ? null : C[o.fullC % C.length], det: o.full === 'vetti' ? 1 : 0 });
  else {
    addDefs((bottomDefs[o.bottom] || bottomDefs.jeans)(col(o.bottomC), (o.top === 'kurta' ? 0.64 : 0.945)).map((d) => d.robe ? { robe: { ...d.robe, yTop: 0.94, under: 0.012 } } : d), { pat: o.bottomP, c2: col(o.bottom2 ?? 6), det: o.bottom === 'jeans' ? 2 : 0 });
    addDefs((topDefs[o.top] || topDefs.tshirt)(col(o.topC)), { pat: o.topP, c2: col(o.top2 ?? 6), det: { shirt: 1, halfshirt: 1, kurta: 1, blazer: 3 }[o.top] || 0 });
  }
  if (body.geometry.userData.grown && !o.full && out.length > 1) { const J = out[0].userData, t = out.slice(1).find((m) => m.userData.fab && m.userData.fab.lo > 0.8), r = out.slice(1).find((m) => m.userData.robe); if (J.fab && !J.robe && t) J.fab.under = r ? r.userData.hem + 0.045 : t.userData.fab.lo; }   // what a top covers of the trousers always lies behind it
  if (o.shawl && o.shawl !== 'none' && !her) {
    out.push(decorate(cloth(body, [[G.torso, 0.034], [G.arm, 0.028], [G.pelvis, 0.04]], col(o.shawlC), (x, y) => y > 0.75 && Math.abs(x) < 0.26, null, { clip: 2, soft: 10, drape: 1 }), o.shawlP || 0, col(o.shawl2 ?? 6), 0));
  }
  if (o.full === 'poosari') out.push(...poosariMarks(body));
  const worn = out.slice(); if (o.jewel === 'heart') out.push(...jewels(body, her ? her.rel : reliefOf(body, worn), dressOf(o.full) && dressOf(o.full).jewel === 2, /hijab|neck/.test(wearOf(o)) || o.head === 'hijab' || o.head === 'khimar'));   // the chain lies hidden under a hijab
  // footwear
  const nf = out.length; if (o.shoes === 'slippers') out.push(...footwear(body, 'slippers', col(o.shoeC), col(o.shoeC + 3))); else if (o.shoes === 'shoes') out.push(...footwear(body, 'shoes', col(o.shoeC), '#ece8de')); else if (o.shoes && o.shoes !== 'none') out.push(...footwear(body, o.shoes, col(o.shoeC), col(o.shoeC + 3))); for (const m of out.slice(nf)) m.userData.shoe = 1;
  // head: hats, scarves and glasses follow the height of the head
  const dh = topology(body.geometry, body.skeleton.bones).dh, headFrom = out.length, fitted = []; let hideHair = false; const hc = col(o.headC);
  if (o.head === 'cap') { hideHair = 'short';
    fitted.push(...cap(body, hc));
  } else if (o.head === 'western') { hideHair = 'short'; fitted.push(...cowHat(body, hc));
  } else if (o.head === 'crown') { fitted.push(...crownOn(body, hc));
  } else if (o.head === 'topi') { hideHair = 'short'; // crocheted prayer cap
    const g = T(new THREE.LatheGeometry([[0.092, 1.716], [0.0945, 1.722], [0.0935, 1.758], [0.084, 1.774], [0.045, 1.782], [0.0, 1.784]].map(([r, y]) => new THREE.Vector2(r, y)), 28), 0, 0, -0.012, 0, 0, 0, 1, 1, 1.1); const m = rigid(body, g, 'Head', hc, { rough: 0.95 }); m.userData.fab = { fold: 0 }; out.push(decorate(m, 4, '#d9d2c2', 0));
  } else if (o.head === 'turban') { // a cotton towel tied round the head, as fishermen and porters wear it
    hideHair = 'short';
    const g = merge([0, 1, 2].map((k) => T(new THREE.TorusGeometry(0.096 - k * 0.006, 0.017, 8, 26), 0, 1.7 + k * 0.021, -0.012, Math.PI / 2 + 0.12 * (k - 1), 0, 0.1 * k, 1, 1.12, 1)).concat([T(new THREE.SphereGeometry(0.094, 20, 8, 0, Math.PI * 2, 0, Math.PI * 0.42), 0, 1.71, -0.012, 0, 0, 0, 1, 0.84, 1.08), T(new THREE.SphereGeometry(0.03, 10, 8), 0.055, 1.735, -0.1, 0, 0, 0, 1, 1.5, 0.7)])); out.push(rigid(body, g, 'Head', hc, { rough: 0.95 }));
  } else if (o.head === 'ghutra') {
    hideHair = true;
    fitted.push(...ghutra(body, hc));
  } else if (o.head === 'hijab' || o.head === 'veil' || o.head === 'khimar') {
    const veil = o.head === 'veil', pos = [], idx = [], S = 40, prof = veil ? [[0.002, 1.806], [0.05, 1.796], [0.088, 1.765], [0.11, 1.71], [0.118, 1.64], [0.122, 1.57], [0.135, 1.5], [0.18, 1.44], [0.215, 1.38]] : [[0.002, 1.79], [0.05, 1.781], [0.085, 1.755], [0.104, 1.705], [0.107, 1.65], [0.1, 1.59], [0.093, 1.545], [0.108, 1.5], [0.158, 1.452], [0.205, 1.395], ...(o.head === 'khimar' ? [[0.232, 1.33], [0.25, 1.24], [0.262, 1.14], [0.27, 1.05]] : [[0.222, 1.325]])];
    for (let j = 0; j < prof.length; j++) for (let i = 0; i <= S; i++) { const a = i / S * Math.PI * 2, low = j > (o.head === 'khimar' ? 6 : prof.length - 5), r = prof[j][0] * (low ? 1 + (body.geometry.userData.wide || 0) : 1) * (1 + (low ? 0.035 * Math.sin(a * 9 + j) : 0)), fr = Math.max(0, Math.sin(a)), sh = low ? Math.cos(a) ** 2 : 0; pos.push(Math.cos(a) * r * (1 + (topology(body.geometry, body.skeleton.bones).dh < 0.01 ? 0.12 : 0.06) * sh), prof[j][1] + 0.016 * sh - (j === prof.length - 1 ? 0.05 * fr : 0), -0.014 + Math.sin(a) * r * (low ? 0.92 : 1.06) - (low ? 0.012 - 0.022 * fr : 0)); }
    for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < S; i++) { const a = j * (S + 1) + i, b = a + 1, c = a + S + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); hideHair = veil ? 'veil' : true;
    const m = rigid(body, g, 'Head', veil && o.full ? col(o.fullC) : hc, { rough: 0.92 }); m.userData.fab = { clip: veil ? 4 : 3, fold: 0.8, near: 1 }; out.push(decorate(m, veil && o.full ? o.fullP : 0, col(o.full2 ?? 6), 0));
  }
  if (isScarf(o.head)) { const how = wearOf(o); hideHair = how === 'hijab'; fitted.push(...scarfFor(body, o.head, worn, how)); }
  if (o.sunhat && (!o.head || o.head === 'none' || isScarf(o.head))) { hideHair = hideHair || 'short'; fitted.push(...sunHat(body)); }
  // glasses
  if (o.glasses && o.glasses !== 'none') fitted.push(...glasses(body, o.glasses));
  if (Math.abs(dh) > 0.002) for (let i = headFrom; i < out.length; i++) { out[i].geometry.translate(0, dh, 0); if (out[i].userData.shift) out[i].userData.shift.value = dh; }
  out.push(...fitted);
  // the bag is taken off at home, so it is a part of its own that can be hidden
  let bag = []; if (o.bag && o.bag !== 'none') { bag = bagOn(body, o.bag, col(o.bagC ?? 3), col((o.bagC ?? 3) + 9), o.bagL || 0, /^(abaya|abayae|kandura|suit|[cn]\d\d)$/.test(o.full) || o.top === 'blazer' ? 0.014 : o.head === 'khimar' || (o.shawl && o.shawl !== 'none') ? 0.03 : 0, body.geometry.userData.grown && ((way, off) => strapWay(body, worn, way, off))); }
  if (legCut[0] === 0.1 && out.some((m) => m.userData.robe && m.userData.long)) legCut = [0.18, legCut[1]];   // under a long skirt the ankle shows when the heel comes up
  return { layers: out, bag, hideHair, legCut, bare: her && her.bare, brim: 1.712 + dh, footCut: /^(shoes|runner|canvas|loafer|formal|boot)$/.test(o.shoes) ? 0.082 : /^(jutti|flat)$/.test(o.shoes) ? 0.014 : -9 };
}

// hair styles that have no model file (rigid on the Head bone)

// the styles shown first for him and for her; everything else still works if it was chosen before
export const HAIRFOR = { m: ['auto', 'short', 'crew', 'fade', 'thickwave', 'quiff', 'slick', 'spiky', 'shaggy', 'curly', 'buzzed', 'long', 'pony', 'topbun', 'thin', 'bald'], f: ['auto', 'plait', 'plaits', 'sideplait', 'bun', 'topbun', 'verylong', 'waves', 'long', 'pony', 'highpony', 'buns', 'curly', 'short', 'buzzed', 'bald'] };
export const HAIRSLOT = new Set(['hair', 'beard']);
