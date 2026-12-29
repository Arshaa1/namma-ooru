// A coastal Tamil-style village, laid out from a hand-traced street plan, mirrored and renamed
// so that it feels familiar but is not the real address. Sits east of the main world, reached by a road.
import { makeFishingBoat } from './vehicles.js?v=293';
import { buildForestEnd } from './forestend.js?v=293';
import { parkBikes } from './parked.js?v=293';
import { makeBus, makeAmbulance } from './autos.js?v=293';
import { bakeStatic, compact } from './bake.js?v=293';
import { earth, grit, paver } from './surface.js?v=293';
import { hangFlag, flagTime, flagWet } from './flag.js?v=293';
import { buildRahman, rahmanY } from './rahman.js?v=293';
import { buildFountain } from './fountain.js?v=293';
import { makeSea, waterMat } from './sky.js?v=293';
import { houseBoards, shopTrades } from './housenames.js?v=293';
import { buildChathiram, buildChurch, dressStage } from './oldhalls.js?v=293';
import { buildNagar } from './nagar.js?v=293';
import { buildNooks } from './nooks.js?v=293';
import { buildDargah, buildSaukai, buildSlab } from './saukai.js?v=293';
import { buildGallery } from './gallery.js?v=293';
import { buildMarine } from './marine.js?v=293';
import { EAST, coastSown, LANDMARKS, landmarkPlots, ROAD_NET, COAST, LAGOON, LAGOON_BANK, coastZ, SHORE, FAC, isWater, OLD, oldAt, oldBridgeY } from './mapdata.js?v=293';
import { courtThings } from './court.js?v=293';
import { buildOldBridge } from './oldbridge.js?v=293';
import { HOMES, MORE_HOMES, PALMS, AFTER_HOMES, AFTER_PALMS, NEIGH } from './layout.js?v=293';
import { createPlaces } from './places.js?v=293';
import { buildKovil } from './kovil.js?v=293';
import { buildPlantStall } from './plantstall.js?v=293';
import { finishBoards, wallBoard, boardMesh } from './boards.js?v=293';
import * as THREE from 'three';
import { BUILDINGS, DRESS, NEIGHBORS, inBuilding } from './world.js?v=293';
import { HouseKit, homeGlow } from './houses.js?v=293';
import { palmGeos, leafMat, barkMat, plantMany, plantKind, plantTime } from './plants.js?v=293';
import { buildPark } from './people.js?v=293';

export const VX = 200;                      // village centre x
export const BRIDGE = { x: 172, z0: -198, z1: -124, w: 7, h: 1.5 };
// beyond the bridge the road bears north-east, like the slanted road on the real map
export const NORTH_TILT = 0.13, northRoadX = (z) => 172 + Math.max(0, -198 - z) * Math.tan(NORTH_TILT);
export const bridgeY = (x, z) => { if (Math.abs(x - BRIDGE.x) > BRIDGE.w / 2 + 0.3 || z > BRIDGE.z1 + 8 || z < BRIDGE.z0 - 8) return oldBridgeY(x, z); const d = Math.min(z - BRIDGE.z0, BRIDGE.z1 - z); const t = Math.max(0, Math.min(1, d / 10)); return BRIDGE.h * t * t * (3 - 2 * t); };
export const FOREST = { fire: { x: 194, z: -234 }, x0: 108, x1: 292, z0: -305, z1: -203 };
export const VILLAGE = { x0: 110, x1: 290, z0: -250, z1: 121, trees: [], colliders: [], park: null, spots: {}, paths: [], update() {}, seaZ: 122 };
const S = 0.2;                              // metres per traced pixel
const P = (px, py) => [VX - (px - 450) * S, (py - 1000) * S];   // mirrored east-west
const mat = (c, o = {}) => grit(new THREE.MeshLambertMaterial({ color: c, flatShading: true, ...o }), { s: 1.1, k: 0.26, grime: true, streak: true });
function rnd(seed) { let s = seed >>> 0; const f = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); f.set = (v) => { s = v >>> 0; }; return f; }

// ---- street plan: ROAD_NET in mapdata.js (traced from the satellite pictures) ----
// our own plot (house, garden, farm, coop, shop stall) keeps clear of streets and houses
// shops are spread over the village: id, name, what they sell, tabs, centre x, z, wall colour
export const SHOP_DEFS = [
  ['store', 'Village store', 'Food, groceries, feed. Sell goods.', ['food', 'sell'], FAC.store[0], FAC.store[1], 0xf4d28a],
  ['clothes', 'Clothes shop', 'Clothes and a fitting room', ['clothes'], FAC.clothes[0], FAC.clothes[1], 0xf0a6c0],
  ['furniture', 'Furniture shop', 'Furniture for the home', ['furniture'], FAC.furniture[0], FAC.furniture[1], 0xc9a374],
  ['pets', 'Pet shop', 'Pets and pet food', ['pets'], FAC.pets[0], FAC.pets[1], 0xa8d8a0],
  ['dealer', 'Vehicle dealer', 'Cycles, scooters, cars', ['cars'], FAC.dealer[0], FAC.dealer[1], 0x9fc4e8],
  ['builder', 'Builder', 'Build and upgrade your home', ['house'], FAC.builder[0], FAC.builder[1], 0xe0b080],
];
const fp = (c, hw, hd) => [c[0] - hw, c[0] + hw, c[1] - hd, c[1] + hd];
const PLOTS = [[186, 242, 77, 108], [254, 290, 76, 104], [-12, -3.8, 235.6, 249], [187, 206, 64, 73], [258, 284, -57, -33], [254, 275, -30, -17], [100, 300, -260, -126], [176, 292, -126, -94], [136, 164, -100, -73.5], [256, 282, -92, -60], fp([FAC.school[0], FAC.school[1] + 1.5], 15.2, 10.9), fp(FAC.play, 11.6, 11.6), fp(FAC.health, 9, 9), fp(FAC.masjid, 7.8, 7.8), fp(FAC.seaside, 5, 4), [64, 76.4, 170, 186], ...landmarkPlots(), ...SHOP_DEFS.map(([id, , , , x, z]) => (id === 'furniture' ? [x - 6.6, x + 6.6, z - 12, z + 4.6] : [x - 5.6, x + 5.6, z - 4.6, z + 12]))];
// three homes stood where the marine police station really is: they moved a few steps west along the same road
// small shops that looked into a neighbour's wall: turned on the spot by quarter turns, the ground they stand on stays the same
const TURNED = [[152.2, 101.3, 2], [-18.7, 201, 1], [5.8, 202.6, 2], [144, -37.8, 1], [-17.9, 220.5, 3], [8.6, 37.6, 2]];
const SLID = [[-25, 234.6, -36.6, 225.9, 0.04], [-18.2, 234.8, -43.2, 225.7, 0.02], [-10.9, 233.6, -50, 225.5, -0.03]];
const inPlot = (x, z, pad = 0) => PLOTS.some(([a, b, c, d]) => x > a - pad && x < b + pad && z > c - pad && z < d + pad);
const ROADS = []; VILLAGE.roads = ROADS;
ROAD_NET.forEach((r) => ROADS.push({ w: r.w, name: r.name, pts: r.pts.map((p) => p.slice()) }));   // joined network, no gaps
// road from the neighbourhood, along the south edge of the main world
const POND = [112, -68], FISHP = [211, -86];

// ---- spots (all positions mirrored/shifted from the traced plan) ----
const SPOTS = {
  home: P(275, 1370), school: FAC.school, play: FAC.play, health: FAC.health, masjid: FAC.masjid, seaside: FAC.seaside,
};

export const SIGN_MATS = [];
const ES = {}, turf = (c, kind = 'lawn') => ES[c + kind] || (ES[c + kind] = earth(new THREE.MeshLambertMaterial({ color: c }), kind));
function ribbon(pts, w, y) { // flat strip along a polyline
  const pos = [], idx = []; const n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dz = b[1] - a[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    pos.push(pts[i][0] - dz * w / 2, y, pts[i][1] + dx * w / 2, pts[i][0] + dz * w / 2, y, pts[i][1] - dx * w / 2);
    if (i < n - 1) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function mergeGeos(list) {
  const pos = [], nor = [], idx = []; let off = 0;
  for (const g of list) { const p = g.attributes.position, nn = g.attributes.normal; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(nn ? nn.getX(i) : 0, nn ? nn.getY(i) : 1, nn ? nn.getZ(i) : 0); } if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + off); off += p.count; }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); r.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); r.setIndex(idx); return r;
}

export function buildVillage(scene, addCollidingBox) {
  const g = new THREE.Group(); scene.add(g); const R = rnd(2024);
  const box = (w, h, d, c, x, y, z, ry = 0, parent = g, solid = false) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; parent.add(m); if (solid) rect(x, z, w, d, ry, h); return m; };
  const rect = (x, z, w, d, ry, h) => { const cs = Math.cos(ry), sn = Math.sin(ry), c = Math.abs(cs), s = Math.abs(sn), hx = (c * w + s * d) / 2, hz = (s * w + c * d) / 2, b = { x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz, h: h + 2 }; if (Math.min(w, d) <= 0.4 && h <= 2.05) b.wall = h; if (Math.min(c, s) > 0.01) b.r = { x, z, c: cs, s: sn, hw: w / 2, hd: d / 2 }; BUILDINGS.push(b); return b; };

  // ground: dry earth, the strip joining the main world, the sea and the marsh in the north
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(430, 470, 36, 39), earth(new THREE.MeshLambertMaterial({ color: 0xcdbc8e }))); ground.userData.live = true; ground.receiveShadow = true; ground.rotation.x = -Math.PI / 2; ground.position.set(110, 0.006, 35); g.add(ground);
  { const wz = COAST[0][1], west = new THREE.Mesh(new THREE.PlaneGeometry(260, wz + 60, 20, 24), ground.material); west.userData.live = true; west.rotation.x = -Math.PI / 2; west.position.set(-105 - 130, 0.006, (wz - 60) / 2); g.add(west); const east = new THREE.Mesh(new THREE.PlaneGeometry(260, 420, 22, 35), ground.material); east.userData.live = true; east.receiveShadow = true; east.rotation.x = -Math.PI / 2; east.position.set(325 + 130, 0.006, 60); g.add(east); }   // the open sand goes on to the west
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(130, 60), turf(0x86c466, 'lawn')); strip.rotation.x = -Math.PI / 2; strip.position.set(255, -0.012, 18); strip.userData.live = true; strip.receiveShadow = true; g.add(strip);
  const marsh = new THREE.Mesh(new THREE.PlaneGeometry(200, 140, 16, 12), turf(0x5e7a48, 'lawn')); marsh.rotation.x = -Math.PI / 2; marsh.position.set(VX, 0.0, -115); marsh.userData.live = true; marsh.receiveShadow = true; g.add(marsh);
  // a ribbon that follows a polyline (offsets o0..o1 in z), used for the beach, the wet sand, the surf and the lagoon bank
  const shortBits = (pts) => { const o = []; pts.forEach(([x, z], k) => { if (k) { const [a, b] = pts[k - 1], n = Math.ceil(Math.hypot(x - a, z - b) / 9); for (let i = 1; i < n; i++) o.push([a + (x - a) * i / n, b + (z - b) * i / n]); } o.push([x, z]); }); return o; };   // short pieces: very long triangles are not exact enough
  const band = (pts0, o0, o1, col, y, opt) => { const pts = shortBits(pts0), pos = [], idx = []; pts.forEach(([x, z], k) => { pos.push(x, y, z + o0, x, y, z + o1); if (k) { const a = (k - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }); const gm = new THREE.BufferGeometry(); gm.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gm.setIndex(idx); gm.computeVertexNormals(); const m = new THREE.Mesh(gm, opt || mat(col, { side: THREE.DoubleSide })); g.add(m); return m; };
  const flat = (poly, col, y, opt) => { const sh = new THREE.Shape(); poly.forEach(([x, z], k) => (k ? sh.lineTo(x, -z) : sh.moveTo(x, -z))); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), opt || mat(col, { side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.y = y; g.add(m); return m; };
  const SHOREW = [[-365, COAST[0][1]], ...COAST]; band(SHOREW, -14, 0, 0xefe0b0, 0.01, earth(new THREE.MeshLambertMaterial({ color: 0xefe0b0, side: THREE.DoubleSide }), 'beach')).userData.live = true;
  for (const [o0, o1, col, y] of [[-21, -14, 0xefe0b0, 0.0095], [-6.4, -2.2, 0xb39f70, 0.0115]]) { // the sand fades softly into the dry earth, and dry sand into wet
    const m = band(SHOREW, o0, o1, 0, y, earth(new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }), 'beach')), n = m.geometry.attributes.position.count, c = new Float32Array(n * 4), k = new THREE.Color(col); for (let i = 0; i < n; i++) c.set([k.r, k.g, k.b, i % 2], i * 4); m.geometry.setAttribute('color', new THREE.BufferAttribute(c, 4)); } band(SHOREW, -2.2, 0, 0xb39f70, 0.012, earth(new THREE.MeshLambertMaterial({ color: 0xb39f70, side: THREE.DoubleSide }), 'beach')).userData.live = true;
  { const sea = makeSea(COAST); sea.userData.live = true; g.add(sea); }
  const foam = band(COAST, -0.2, 1.4, 0xffffff, 0.04, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
  // pond (blocks walking)
  const pond = new THREE.Mesh(new THREE.CircleGeometry(17, 28), mat(0x66b27a)); pond.rotation.x = -Math.PI / 2; pond.position.set(POND[0], 0.03, POND[1]); g.add(pond);
  BUILDINGS.push({ x0: pond.position.x - 14, x1: pond.position.x + 14, z0: pond.position.z - 14, z1: pond.position.z + 14, h: 1 });
  const fish = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), mat(0x356a86)); fish.rotation.x = -Math.PI / 2; fish.position.set(FISHP[0], 0.03, FISHP[1]); g.add(fish); BUILDINGS.push({ x0: fish.position.x - 14, x1: fish.position.x + 14, z0: fish.position.z - 9, z1: fish.position.z + 9, h: 1 });

  const kit = new HouseKit(), B = createPlaces(kit, VILLAGE, rect); VILLAGE.lm = {};
  // roads
  const rg = [], lg = [];
  // interlock paving only runs along the edges of the main streets, like the real road shoulders (never across empty ground)
  const offs = (pts, d) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; let dx = b[0] - a[0], dz = b[1] - a[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; return [p[0] - dz * d, p[1] + dx * d]; });
  const fine = (pts, step) => { const o = [pts[0]]; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let k = 1; k <= n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return o; };
  const DRAWN = [...ROADS, ...EAST];   // the streets in the east are drawn like all others; traffic stays on the old net
  // each stretch of road knows the box it lies in, so far ones are passed over at once
  const BOX = new Map(DRAWN.map((q) => [q, q.pts.map((a, i) => { const b = q.pts[i + 1], m = q.w / 2 + 0.46; return b && [Math.min(a[0], b[0]) - m, Math.max(a[0], b[0]) + m, Math.min(a[1], b[1]) - m, Math.max(a[1], b[1]) + m]; })]));
  const onOther = (p, me) => DRAWN.some((q) => q !== me && q.pts.some((a, i) => { const b = q.pts[i + 1]; if (!b) return false; const B = BOX.get(q)[i]; if (p[0] < B[0] || p[0] > B[1] || p[1] < B[2] || p[1] > B[3]) return false; const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t) < q.w / 2 + 0.45; }));
  const onOld = (p) => { const q = oldAt(p[0], p[1]); return !!q && Math.abs(q.d) < 4.5 && q.s > OLD.a && q.s < OLD.b; };
  DRAWN.forEach((r, i) => { if (i === OLD.road) { const f = fine(r.pts, 0.5), k = f.findIndex(onOld); rg.push(ribbon(f.slice(0, k + 2), r.w, 0.05)); } else rg.push(ribbon(r.pts, r.w, 0.05)); if (r.w >= 6) [-1, 1].forEach((s) => { let run = []; const flush = () => { if (run.length > 1) lg.push(ribbon(run, 1.1, 0.058)); run = []; }; fine(offs(r.pts, s * (r.w / 2 + 0.55)), 0.8).forEach((p) => (onOther(p, r) ? flush() : run.push(p))); flush(); }); });
  const roadMesh = new THREE.Mesh(mergeGeos(rg), earth(new THREE.MeshLambertMaterial({ color: 0x585d63, side: THREE.DoubleSide }), 'road')); roadMesh.receiveShadow = true; g.add(roadMesh);
  // sand creeps over the edge of the tar, so no street ends in a ruled line
  { const P = [], E = [], I = []; DRAWN.forEach((r) => [-1, 1].forEach((s) => { const D = r.w / 2 + (r.w >= 6 ? 1.1 : 0), H = r.w >= 6 ? 0.45 : 0.62; let run = []; const flush = () => { if (run.length > 2) { const b = P.length / 3, n = run.length; for (let i = 0; i < n; i++) { const p = run[i], a = run[Math.max(0, i - 1)], c = run[Math.min(n - 1, i + 1)]; let dx = c[0] - a[0], dz = c[1] - a[1]; const l = Math.hypot(dx, dz) || 1, nx = -dz / l * s, nz = dx / l * s, k = i === 0 || i === n - 1 ? 0 : 1; P.push(p[0] - nx * H, 0.063, p[1] - nz * H, p[0] + nx * H, 0.063, p[1] + nz * H); E.push(-1, k, 1, k); if (i < n - 1) { const q = b + i * 2; if (s > 0) I.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); else I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } } run = []; }; const yard = (p) => Math.abs(p[0] - LANDMARKS.home.x) < 4.5 && p[1] > LANDMARKS.home.z - 10.4 && p[1] < LANDMARKS.home.z;   // not over the paving in front of our home
    fine(offs(r.pts, s * D), 1).forEach((p) => (onOther(p, r) || yard(p) || onOld(p) ? flush() : run.push(p))); flush(); }));
    // where a street simply stops, the tar breaks off unevenly under the sand
    DRAWN.forEach((r) => [0, 1].forEach((e) => { const p = r.pts[e ? r.pts.length - 1 : 0], a = r.pts[e ? r.pts.length - 2 : 1]; if (onOther(p, r) || onOld(p) || (Math.abs(p[0] - 172) < 3 && p[1] < -110)) return; const l = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, nx = (p[0] - a[0]) / l, nz = (p[1] - a[1]) / l, W = r.w / 2 + 0.7, H = 1.15, n = Math.ceil(W * 2 / 0.7), b = P.length / 3; for (let i = 0; i <= n; i++) { const w = -W + 2 * W * i / n, x = p[0] - nz * w - nx * 0.35, z = p[1] + nx * w - nz * 0.35, k = i === 0 || i === n ? 0 : 1; P.push(x - nx * H, 0.063, z - nz * H, x + nx * H, 0.063, z + nz * H); E.push(-1, k, 1, k); if (i < n) { const q = b + i * 2; I.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } } }));
    const gm = new THREE.BufferGeometry(); gm.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gm.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); gm.setAttribute('aE', new THREE.Float32BufferAttribute(E, 2)); gm.setIndex(I); const dm = new THREE.Mesh(gm, earth(new THREE.MeshLambertMaterial({ color: 0xcdbc8e, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), 'dust')); dm.receiveShadow = true; dm.userData.live = true; g.add(dm); }
  // puddles and a wet sheen on the roads in rain
  const pmat = new THREE.MeshBasicMaterial({ color: 0x6f8fa8, transparent: true, opacity: 0, depthWrite: false }), pg = []; let ps = 7;
  const prnd = () => (ps = (ps * 16807) % 2147483647) / 2147483647;
  DRAWN.forEach((r) => { if (r.w < 5) return; let next = 6; for (let i = 0; i < r.pts.length - 1; i++) { const A = r.pts[i], B = r.pts[i + 1], len = Math.hypot(B[0] - A[0], B[1] - A[1]) || 0.01, dx = (B[0] - A[0]) / len, dz = (B[1] - A[1]) / len;
    for (; next < len; next += 9 + prnd() * 12) { const side = prnd() < 0.5 ? -1 : 1, o = side * r.w * (0.22 + prnd() * 0.2), c = new THREE.CircleGeometry(0.55 + prnd() * 0.6, 12); c.scale(1.5 + prnd(), 0.8, 1); c.rotateX(-Math.PI / 2); c.rotateY(Math.atan2(-dz, dx)); c.translate(A[0] + dx * next - dz * o, 0.066, A[1] + dz * next + dx * o); pg.push(c); } next -= len; } });
  const pud = new THREE.Mesh(mergeGeos(pg), pmat); pud.visible = false; g.add(pud); VILLAGE.puddles = pg.length;
  const roadBase = roadMesh.material.color.clone(); roadMesh.userData.live = true; VILLAGE.wetRoad = (w) => { pud.visible = w > 0.02; pmat.opacity = 0.55 * w; roadMesh.material.color.copy(roadBase).multiplyScalar(1 - 0.35 * w); };
  const laneMesh = new THREE.Mesh(mergeGeos(lg), paver(new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }))); laneMesh.receiveShadow = true; g.add(laneMesh);   // interlock-paved lanes
  const lines = []; ROADS.filter((r) => r.w > 6).forEach((r) => { const f = fine(r.pts, 0.5); for (let i = 4; i + 4 < f.length; i += 8) if (!onOther(f[i + 2], r)) lines.push(ribbon(f.slice(i, i + 5), 0.14, 0.07)); });
  { // paddock for the cows, sheep and horse, with a rail fence, trough and hay
    const px = 270, pz = -45, pad = new THREE.Mesh(new THREE.CircleGeometry(11.5, 28), turf(0x8fbf6a, 'lawn')); pad.rotation.x = -Math.PI / 2; pad.position.set(px, 0.015, pz); pad.userData.live = true; pad.receiveShadow = true; g.add(pad);
    for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2; if (a > 1.45 && a < 1.7) continue; const fx = px + Math.cos(a) * 11, fz = pz + Math.sin(a) * 11; box(0.15, 1.2, 0.15, 0x7a5a3a, fx, 0.6, fz); box(2.5, 0.1, 0.1, 0x9a7a52, fx + Math.cos(a + 1.57) * 1.2, 0.95, fz + Math.sin(a + 1.57) * 1.2, -a); box(2.5, 0.1, 0.1, 0x9a7a52, fx + Math.cos(a + 1.57) * 1.2, 0.55, fz + Math.sin(a + 1.57) * 1.2, -a); }
    box(2.4, 0.5, 0.7, 0x5b3a24, px + 4, 0.3, pz - 3); box(2.2, 0.12, 0.5, 0x4a90d9, px + 4, 0.52, pz - 3);
    const hay = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 1.2, 32), (() => { const f = (side) => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#c9a553'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { x.strokeStyle = ['#e6cb82', '#a8843a', '#d8b867', '#8f6e2e', '#f0dca0'][i % 5]; x.globalAlpha = 0.55; x.beginPath(); if (side) { const y = Math.random() * 256, a = Math.random() * 256, l = 8 + Math.random() * 26; x.moveTo(a, y); x.lineTo(a + l, y + (Math.random() - 0.5) * 9); } else { const q = Math.random() * 6.28, rr = Math.random() * 126; x.arc(128, 128, rr, q, q + 0.12 + 8 / (rr + 9)); } x.stroke(); } const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; if (side) { tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(3, 1); } return new THREE.MeshLambertMaterial({ map: tx }); }; const e = f(0); return [f(1), e, e]; })()); hay.rotation.z = Math.PI / 2; hay.position.set(px - 4, 0.77, pz + 3); g.add(hay);
    B.postBoard('Cattle paddock', px, pz + 12.2, 0, 2.6, 0.6, '#7a5a3a', '#fff4d6', 2.2); }
  { // six shops of our own, each in a different part of the village; you can only buy while standing at a shop door
    const LOOK = { store: { ware: 'grocery', wall: '#f0d9a0', bg: '#8a3b12', fg: '#ffe9c9', kind: 'open' }, clothes: { ware: 'cloth', wall: '#efc3d2', bg: '#7a1f3b', fg: '#fff3d6', kind: 'glass', up: true }, furniture: { ware: 'furniture', wall: '#dcc09a', bg: '#5a3414', fg: '#ffe9a8', kind: 'glass' }, pets: { ware: 'pets', wall: '#bfe0b4', bg: '#1f7a4a', fg: '#ffffff', kind: 'glass' }, dealer: { ware: 'dealer', wall: '#c3d8ea', bg: '#1f3f7a', fg: '#ffd45a', kind: 'glass', up: true }, builder: { ware: 'hardware', wall: '#e6c49a', bg: '#b3541e', fg: '#ffffff', kind: 'open' } };
    VILLAGE.shops = SHOP_DEFS.map(([id, name, desc, tabs, x, z]) => {
      const ry = id === 'furniture' ? Math.PI : 0, o = B.shop({ x, z, ry }, 'x_' + id, name, { w: 9, d: 7, ...LOOK[id] }), f = Math.cos(ry); delete VILLAGE.lm['x_' + id];
      { const yg = new THREE.PlaneGeometry(10.8, 7.8); yg.rotateX(-Math.PI / 2); yg.translate(0, 0.035, 7.1); const pa = yg.attributes.position; yg.setAttribute('aE', new THREE.Float32BufferAttribute(Array.from({ length: pa.count * 2 }, (_, i) => (i % 2 ? pa.getZ(i >> 1) : pa.getX(i >> 1))), 2)); const yard = new THREE.Mesh(yg, turf(0xcfc6b0, 'slab')); yard.position.set(x, 0, z); yard.rotation.y = ry; yard.receiveShadow = true; yard.userData.live = true; g.add(yard); }
      if (id === 'store') { B.crate(-3.2, 5.2, ['#d8433a', '#e8792a']); B.crate(3.4, 5.1, ['#2f8a4a', '#e8b13a']); for (let k = 0; k < 3; k++) kit.box(4.2, 0.22 + k * 0.26, 4.4, 0.8, 0.26, 0.55, k % 2 ? '#e6dcc4' : '#d8c9a6'); }
      if (id === 'builder') { for (let k = 0; k < 24; k++) kit.box(-4 + (k % 4) * 0.27, 0.08 + Math.floor(k / 8) * 0.15, 5.2 + (Math.floor(k / 4) % 2) * 0.5, 0.25, 0.13, 0.46, k % 3 ? '#a8482f' : '#b8583a'); for (let k = 0; k < 6; k++) kit.box(4 - (k % 2) * 0.7, 0.14 + Math.floor(k / 2) * 0.24, 5.2, 0.66, 0.24, 0.9, '#b9b6aa'); kit.turn(2.1, 5.6, [[0, 1.0], [0.55, 0.35], [0.7, 0.05]], '#d8c08a', 12); }
      if (id === 'furniture') { for (const k of [-1, 1]) { kit.box(k * 3.2, 0.45, 5.2, 1.7, 0.4, 0.7, ['#8a3b4a', '#3a5a7a'][(k + 1) / 2]); kit.box(k * 3.2, 0.8, 4.9, 1.7, 0.6, 0.18, ['#8a3b4a', '#3a5a7a'][(k + 1) / 2]); for (const q of [-1, 1]) kit.box(k * 3.2 + q * 0.82, 0.62, 5.2, 0.16, 0.5, 0.7, ['#7a3242', '#32506e'][(k + 1) / 2]); } }
      if (id === 'pets') { for (const k of [-1, 1]) { kit.box(k * 3.3, 0.45, 5, 1.1, 0.9, 0.8, '#6f7f6a'); for (let q = 0; q < 6; q++) kit.box(k * 3.3 - 0.45 + q * 0.18, 0.45, 5.42, 0.03, 0.8, 0.03, '#dfe4e0'); } }
      return { id, name, desc, tabs, x, z: z + 5.6 * f };
    });
    const dl = SHOP_DEFS.find((d) => d[0] === 'dealer'); VILLAGE.dealerLot = { x: dl[4] + 3.4, z: dl[5] + 8.6, ry: Math.PI / 2 };
  }
  { // village stage: timber boards, a curtain, flowers, and a small hall beside it
    const RX = 258, RZ = -24.2, RH = 0.42;
    box(8, RH, 8, 0xcdbfa6, RX, RH / 2, RZ, 0, g); for (let k = 0; k < 13; k++) box(7.7, 0.03, 0.55, k % 2 ? 0x9a6b3f : 0x8c5f36, RX, RH + 0.015, RZ - 3.54 + k * 0.59, 0, g);   // timber boards
    for (const dx of [-3.7, 3.7]) for (const dz of [-3.6, 3.3]) box(0.14, 3.0, 0.14, 0x6b4526, RX + dx, RH + 1.5, RZ + dz, 0, g);
    box(7.6, 2.6, 0.08, 0x7a1f2e, RX, RH + 1.5, RZ - 3.6, 0, g); for (let k = 0; k < 19; k++) box(0.2, 2.6, 0.1, k % 2 ? 0x8a2838 : 0x6a1826, RX - 3.6 + k * 0.4, RH + 1.5, RZ - 3.55, 0, g);   // curtain at the back
    for (const [w, d, dx, dz] of [[7.7, 0.12, 0, -3.6], [7.7, 0.12, 0, 3.3], [0.12, 7, -3.7, -0.15], [0.12, 7, 3.7, -0.15]]) box(w, 0.14, d, 0x6b4526, RX + dx, RH + 3.02, RZ + dz, 0, g);
    for (let k = 0; k < 24; k++) { const u = (k + 0.5) / 24, x = RX - 3.7 + u * 7.4; box(0.09, 0.16, 0.09, [0xf2a21c, 0xf6d24a, 0xffffff][k % 3], x, RH + 2.86 - Math.abs(Math.sin(u * Math.PI * 4)) * 0.3, RZ + 3.3, 0, g); }   // flowers on the front beam
    box(2.4, 0.2, 1.2, 0xe8e2d0, RX, 0.1, RZ + 4.6, 0, g);   // step
    B.at(RX + 12, RZ, 0); kit.walls(7, 3.4, 4.5, 0, '#d98a6a', 0.62, 0.5); kit.gableEnds(7, 4.5, 3.4, 0.9, '#d98a6a', 0.62, 0.5); kit.tinGable(7, 4.5, 3.38, 0.35, 0.95, '#7a4a3a', 0.4); kit.door(0, 7, 4.5, 0.05, 1.5, 2.2, 'door1', '#5b3a24'); for (const k of [-1, 1]) kit.window(0, 7, 4.5, k * 2.3, 1.7, 1.1, 1.0, 'win4', 0.5); B.board('Village Stage', 0, 3.1, 2.5, 5.4, 0.8, '#1f4d6b', '#fff4d6'); rect(RX + 12, RZ, 7, 4.5, 0, 3.2); rect(RX, RZ, 8, 8, 0, RH);
    dressStage(B, kit, RX, RZ, RH);
    VILLAGE.boxing = { x: RX, z: RZ, door: { x: RX, z: RZ + 6.4 } };
  }
  PLOTS.slice(0, 2).forEach(([a, b, c, d]) => { const lawn = new THREE.Mesh(new THREE.PlaneGeometry(b - a, d - c), turf(0x8fbf6a, 'lawn')); lawn.rotation.x = -Math.PI / 2; lawn.position.set((a + b) / 2, 0.015, (c + d) / 2); lawn.userData.live = true; lawn.receiveShadow = true; g.add(lawn); }); 
  g.add(new THREE.Mesh(mergeGeos(lines), new THREE.MeshBasicMaterial({ color: 0xe8e1c0, side: THREE.DoubleSide })));
  // main road segments for distance tests
  const segs = []; ROADS.forEach((r) => { for (let i = 0; i < r.pts.length - 1; i++) segs.push({ a: r.pts[i], b: r.pts[i + 1], w: r.w }); });
  segs.forEach((s) => { s.x0 = Math.min(s.a[0], s.b[0]) - s.w / 2; s.x1 = Math.max(s.a[0], s.b[0]) + s.w / 2; s.z0 = Math.min(s.a[1], s.b[1]) - s.w / 2; s.z1 = Math.max(s.a[1], s.b[1]) + s.w / 2; s.dx = s.b[0] - s.a[0]; s.dz = s.b[1] - s.a[1]; s.l2 = s.dx * s.dx + s.dz * s.dz || 1; });
  let hint = null; const along = (s, x, z) => Math.max(0, Math.min(1, ((x - s.a[0]) * s.dx + (z - s.a[1]) * s.dz) / s.l2)), gap = (s, t, x, z) => Math.hypot(x - (s.a[0] + s.dx * t), z - (s.a[1] + s.dz * t)) - s.w / 2;
  // the road found last time is mostly the answer again: nothing whose box lies further away needs a closer look
  const near = (x, z) => { let best = 1e9, bs = null, bt = 0, cap = hint ? gap(hint, along(hint, x, z), x, z) + 1e-6 : 1e9; for (const s of segs) { if (s.x0 - x > cap || x - s.x1 > cap || s.z0 - z > cap || z - s.z1 > cap) continue; const t = along(s, x, z), d = gap(s, t, x, z); if (d < best) { best = d; bs = s; bt = t; if (d < cap) cap = d + 1e-6; } } hint = bs; return { d: best, s: bs, t: bt, px: bs.a[0] + bs.dx * bt, pz: bs.a[1] + bs.dz * bt }; };

  // landmarks keep an area clear
  const keep = [ [SPOTS.play, 13], [SPOTS.health, 10], [SPOTS.masjid, 9], [SPOTS.seaside, 8], [POND, 20], [FISHP, 17]];
  const blocked = (x, z, r) => inPlot(x, z, r) || keep.some(([[kx, kz], kr]) => Math.hypot(x - kx, z - kz) < kr + r);

  // ---- ordinary houses ----
  const palette = ['#f2c6a0', '#f4e1a6', '#bcd9ea', '#f0b6c8', '#e8e4d8', '#c5e0b4', '#e9a77f', '#d9c7ee', '#f7efe0'].map((c) => new THREE.Color(c));
  // the homes come from the frozen layout, never from a formula: adding a road or a shop can not move or remove one
  const houses = [], occupied = [], addHome = ([x, z, ry, w, d, h, type, ci, tank, door]) => { const tn = TURNED.find((q) => type === 5 && Math.hypot(q[0] - x, q[1] - z) < 0.3); if (tn) { ry += tn[2] * Math.PI / 2; if (tn[2] % 2) [w, d] = [d, w]; } const mv = SLID.find((q) => Math.hypot(q[0] - x, q[1] - z) < 0.3); if (mv) [, , x, z, ry] = mv; occupied.push({ x, z, r: Math.max(w, d) / 2 + 0.35 }); houses.push({ x, z, ry, w, d, h, type, c: palette[ci], tank: !!tank, door, turned: type === 5 && TURNED.some((q) => Math.hypot(q[0] - x, q[1] - z) < 0.3) }); };
  HOMES.forEach(addHome); R.set(AFTER_HOMES);
  // ---- the named neighbours: ten houses along the lanes, dressed with real models and gardens ----
  { const NAMES = ['Farzu', 'Imran', 'Jira', 'Yusuf', 'Fati', 'Hamza', 'Affu', 'Bilal', null, null];
    const picked = NEIGH.map((i) => ({ h: houses[i], i }));   // the same ten homes as always, from the frozen list
    NEIGHBORS.length = 0;
    picked.forEach((c, k) => { const hs = (c.h.neigh = true, c.h), fx = Math.sin(hs.ry), fz = Math.cos(hs.ry), x = hs.x - fx * 2.4, z = hs.z - fz * 2.4, nm = NAMES[k];
      DRESS.houses.push({ kind: 'neigh', x, z, ry: hs.ry, i: k, c: hs.c });
      rect(x, z, 6.4, 5.4, hs.ry, 6);
      if (nm) { B.postBoard(nm + "'s house", x + fx * 4.35 - fz * 2.4, z + fz * 4.35 + fx * 2.4, hs.ry, 1.9, 0.46, '#1f4d33', '#fff4d6', 1.35); NEIGHBORS.push({ name: nm, x: x + fx * 5.2 + fz * 1.8, z: z + fz * 5.2 - fx * 1.8, door: { x: x + fx * 4.1, z: z + fz * 4.1 }, fx, fz }); }
      occupied.push({ x, z, r: 4.5 }); });
    for (let i = picked.length - 1, order = picked.map((p) => p.i).sort((p, q) => q - p), n = 0; n < order.length; n++) houses.splice(order[n], 1);
  }
  MORE_HOMES.forEach(addHome);
  const N = houses.length, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), V = new THREE.Vector3(), Sc = new THREE.Vector3();
  shopTrades(houses); VILLAGE.small = houses.filter((h) => h.type === 5);
  // a house right at the road has one slim step instead of two wide ones
  houses.forEach((hs) => { const lx = hs.w * hs.door, c = Math.cos(hs.ry), n = Math.sin(hs.ry), lz = hs.d / 2 + 0.85; hs.lane = [-0.8, 0, 0.8].some((k) => near(hs.x + (lx + k) * c + lz * n, hs.z - (lx + k) * n + lz * c).d < 0.15);
    // how much room there is between the front wall and the road; verandas, balconies, awnings and goods keep inside it
    let f = 0; for (; f < 2.7; f += 0.1) if ([-0.5, -0.25, 0, 0.25, 0.5].some((k) => near(hs.x + k * hs.w * c + (hs.d / 2 + f) * n, hs.z - k * hs.w * n + (hs.d / 2 + f) * c).d < 0.12)) break; hs.front = Math.max(0, f - 0.1); });
  houses.forEach((hs, i) => { kit.home(hs, i); rect(hs.x, hs.z, hs.w * 0.95, hs.d * 0.95, hs.ry, hs.h); });
  DRESS.houses.forEach((h, k) => kit.home({ x: h.x, z: h.z, ry: h.ry, w: 6.3, d: 5.2, h: k % 3 === 1 ? 6.3 : 3.5, type: [3, 2, 1][k % 3], c: h.c, door: 0, tank: true }, 1000 + k));
  // ---- everyday dressing: pot plants by the door, satellite dishes, washing on a line, scooters parked out front ----
  { const hash = (i) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); }, ax = new THREE.Vector3(0, 1, 0), box = new THREE.BoxGeometry(1, 1, 1);
    const potG = new THREE.CylinderGeometry(0.2, 0.15, 0.32, 8), dishG = new THREE.SphereGeometry(0.4, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2.2);
    const potI = new THREE.InstancedMesh(potG, mat(0xb8603a), N * 2), dishI = new THREE.InstancedMesh(dishG, mat(0xe8e8e8), N), clothI = new THREE.InstancedMesh(box, mat(0xffffff), N * 5), lineI = new THREE.InstancedMesh(box, mat(0x6b5a45), N);
    const potted = [[], [], []], bikes = []; let np = 0, nd = 0, nc = 0, ns = 0, nl = 0; const V3 = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), M4 = new THREE.Matrix4(), C = new THREE.Color();
    const put = (mesh, idx, hs, lx, ly, lz, sx, sy, sz, hex, rx = 0, rz = 0) => { V3.set(lx, ly, lz).applyAxisAngle(ax, hs.ry).add(new THREE.Vector3(hs.x, 0, hs.z)); E.set(rx, hs.ry, rz, 'YXZ'); Q.setFromEuler(E); M4.compose(V3, Q, S.set(sx, sy, sz)); mesh.setMatrixAt(idx, M4); if (hex !== undefined) mesh.setColorAt(idx, C.setHex(hex)); };
    const wash = [0xd8433a, 0xf4efe0, 0x3b7dd8, 0xe9a23b, 0x2f8f5a, 0xe8527a];
    houses.forEach((hs, i) => { const r = hash(i), sd = Math.sign(hs.door) || 1, doorX = hs.w * hs.door;
      if (r < 0.55 && hs.type !== 5) { [-1, 1].forEach((s) => { const px = doorX + s * 1.1, pz = hs.lane ? hs.d / 2 + 0.34 : hs.d / 2 + 0.7; put(potI, np, hs, px, 0.16, pz, 1, 1, 1); V3.set(px, 0.24, pz).applyAxisAngle(ax, hs.ry); potted[(i + s + 3) % 3].push([hs.x + V3.x, 0.24, hs.z + V3.z, i, (i + s) % 3 ? 0.62 : 1.05, 1.1]); np++; }); }
      if (r > 0.62 && hs.type !== 5 && hs.type !== 4) { put(dishI, nd, hs, -hs.w * 0.3 * sd, hs.h + 0.35, -hs.d * 0.1, 1, 1, 1, undefined, -0.9, 0); nd++; }
      if (r > 0.3 && r < 0.52 && hs.type !== 5) { const x0 = hs.w / 2 + 0.2; put(lineI, nl++, hs, x0 + 0.1, 2.3, 0.6, 0.03, 0.03, 2.6, undefined); for (let k = 0; k < 4; k++) put(clothI, nc++, hs, x0 + 0.1, 2.0, -0.35 + k * 0.62, 0.04, 0.55, 0.38, wash[(i + k) % wash.length]); }
      // a scooter or motorbike stands beside the house wall, never on the road
      if (r > 0.8 && hs.type !== 5) { const at = (lx, lz) => { V3.set(lx, 0, lz).applyAxisAngle(ax, hs.ry); return [hs.x + V3.x, hs.z + V3.z]; }, free = (p, h) => [-0.95, 0, 0.95].every((k) => { const x = p[0] + Math.sin(h) * k, z = p[1] + Math.cos(h) * k; return near(x, z).d > 0.45 && !isWater(x, z) && !blocked(x, z, 0.3) && !BUILDINGS.some((q) => { const dx = x - (q.r ? q.r.x : (q.x0 + q.x1) / 2), dz = z - (q.r ? q.r.z : (q.z0 + q.z1) / 2), c = q.r ? q.r.c : 1, n = q.r ? q.r.s : 0, hw = q.r ? q.r.hw : (q.x1 - q.x0) / 2, hd = q.r ? q.r.hd : (q.z1 - q.z0) / 2; return Math.abs(dx * c - dz * n) < hw + 0.3 && Math.abs(dx * n + dz * c) < hd + 0.3; }); });
        const L = hs.w / 2 + 0.6, F = hs.d / 2 + 0.6, bx = sd * Math.min(hs.w / 2 - 1, Math.max(-hs.w / 2 + 1, Math.abs(doorX) - 2.4)), tries = [[bx, F, Math.PI / 2], [-sd * L, hs.d / 2 - 1.1, 0], [sd * L, hs.d / 2 - 1.1, 0], [-sd * L, 0, 0], [sd * L, 0, 0], [0, -F, Math.PI / 2]];
        for (const [lx, lz, h] of tries) { const p = at(lx, lz); if (free(p, hs.ry + h)) { bikes.push([p[0], p[1], hs.ry + h + (i % 2 ? Math.PI : 0), ns++]); break; } } }
    });
    VILLAGE.bikes = bikes; VILLAGE.parked = parkBikes(g, bikes, () => VILLAGE.eye); (VILLAGE.tickers = VILLAGE.tickers || []).push(VILLAGE.parked); ['shrub', 'hibiscus', 'jasmine'].forEach((k, j) => plantKind(g, k, potted[j], 95)); [[potI, np], [dishI, nd], [clothI, nc], [lineI, nl]].forEach(([m, n]) => { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.castShadow = true; g.add(m); }); }
  VILLAGE.houseList = houses;
  // what a vehicle must not touch: each house with its veranda or pillars, and the parked bikes
  VILLAGE.fronts = houses.map((h) => { const F = h.front, v = Math.max(0.55, Math.min(1.9, F)), a = h.type === 2 ? (F > 0.75 ? Math.min(1.36, F) : 0.26) : h.type === 3 ? (v >= 0.9 ? v : 0.26) : h.type === 5 ? Math.max(0.25, Math.min(0.8, F)) : h.lane ? 0.31 : 0.8, c = Math.cos(h.ry), s = Math.sin(h.ry); return { x: h.x + s * a / 2, z: h.z + c * a / 2, c, s, hw: h.w / 2 + 0.05, hd: (h.d + a) / 2 }; }).concat(VILLAGE.bikes.map((b) => ({ x: b[0], z: b[1], c: Math.cos(b[2]), s: Math.sin(b[2]), hw: 0.33, hd: 1 }))); VILLAGE.houseCount = N;

  // ---- palms and bushes ----
  const palms = PALMS.map((p) => p.slice()); R.set(AFTER_PALMS);
  // coconut palms: ringed trunk, feathered fronds that move in the breeze, coconuts and a few dry fronds; same trees on the same spots
  { const sets = [[], [], []]; palms.forEach(([x, z, s], i) => { const ry = R() * 6.28, hs = 0.9 + R() * 0.3; sets[i % 3].push([x, 0, z, ry, s, hs]); VILLAGE.trees.push({ x, z, r: 0.35 }); });
    sets.forEach((list, k) => plantMany(g, palmGeos(k), [barkMat(), leafMat()], list, 110)); }
  // grass tufts and pebbles scattered on the open ground
  { const tufts = []; const pbI = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.12, 0), grit(new THREE.MeshLambertMaterial({ color: 0x9a9488, flatShading: true }), { s: 3, k: 0.3 }), 760); let nt = 0, np = 0;
    for (let k = 0; k < 22000 && (nt < 2600 || np < 760); k++) { const x = -34 + R() * 322, z = -118 + R() * 370; if (z > coastSown(x) - 6 || isWater(x, z) || blocked(x, z, 0.6)) continue; const nd = near(x, z).d; if (nd < 3.4) continue;
      const sc = 0.7 + R() * 0.9; q.setFromEuler(e.set(0, R() * 6.28, 0)); if (R() < 0.75 && nt < 2600) { tufts.push([x, 0, z, (x * 7.3 + z) % 6.28, sc * 0.75, 0.8 + R() * 0.7, [0xffffff, 0xe6dca8, 0xd8e6b8][nt % 3]]); nt++; } else if (np < 760) { m4.compose(V.set(x, 0.04, z), q, Sc.set(sc, sc * 0.6, sc)); pbI.setMatrixAt(np++, m4); } }
    plantKind(g, 'grass', tufts.filter((q) => Math.abs(q[0] - 267) > 1.9 || Math.abs(q[2] - 190.5) > 3.8), 95, false); pbI.count = np; pbI.instanceMatrix.needsUpdate = true; g.add(pbI); }
  // marsh reeds
  { const reeds = []; for (let i = 0; i < 260; i++) { let rx = 118 + R() * 164; if (Math.abs(rx - 172) < 7.5) rx += rx < 172 ? -8 : 8; const z = -134 + R() * 12; reeds.push([rx, 0, z, i * 1.7, 0.9, 0.7 + R() * 0.7]); } plantKind(g, 'reed', reeds, 95, false); }

  // ---- landmarks ----
  // a name board on two posts, for places without a wall of their own
  const label = (text, x, z, ry = 0, w = 3, bg = '#1f4d33', y = 2.7, h = 0.62) => B.postBoard(text, x, z, ry, w, h, bg, '#fff6dc', y);

  // government health centre
  { const [x, z] = SPOTS.health, L = { x, z: z - 2.2, ry: 0 }; B.office(L, 'health', 'Government Health Centre', { w: 16, d: 8, h: 4.2, wall: '#f5f3ea', trim: '#2f9e6b', bg: '#1f7a55', porch: 5, pd: 2 }); delete VILLAGE.lm.health;
    for (const [a, b] of [[2.2, 0.62], [0.62, 2.2]]) kit.box(-5.6, 3.35, 4.1, a * 0.55, b * 0.55, 0.1, '#d8342a', ''); kit.box(4.9, 0.12, 5.6, 1.7, 0.1, 3.4, '#b9b2a4'); for (const k of [4.05, 5.75]) { kit.box(k, 0.85, 5.6, 0.05, 0.05, 3.4, '#8a9097', ''); for (let q = 0; q < 4; q++) kit.box(k, 0.45, 4.1 + q, 0.05, 0.8, 0.05, '#8a9097'); } B.ac(16, 8, -3.2, 3.3); B.bench(6.9, 4.6, 1.6);
    const am = makeAmbulance(); am.position.set(x - 5.2, 0, z + 5.6); am.rotation.y = -Math.PI / 2; g.add(am); rect(x - 5.2, z + 5.6, 5, 2.2, 0, 2); VILLAGE.spots.health = [x, z + 6.4]; }

  // the masjids: Rahmath and Rahman are the big ones, the Middle Street Masjid is mint green with one tall minaret
  const M = LANDMARKS;
  VILLAGE.spots.masjid = B.masjid({ x: SPOTS.masjid[0], z: SPOTS.masjid[1] }, 'Masjid Rahmath'); const RH = buildRahman(B, kit, M.masjidRahman, g); VILLAGE.spots.rahman = RH.spot; VILLAGE.rahman = RH; VILLAGE.groundY = rahmanY;
  VILLAGE.spots.jaami = B.masjid(M.jaami, M.jaami.name, { s: 0.92, dome: '#2f9e6b' }); VILLAGE.spots.pakkir = buildDargah(B, kit, M.pakkir, g); buildSaukai(B, kit, M.saukai, g); buildSlab(B, kit, 33.0, 258.2, 9.6, 6);
  VILLAGE.spots.midMasjid = B.masjid(M.midMasjid, M.midMasjid.name, { s: 0.94, wall: '#bfe6cf', trim: '#2f8a5a', tint: '#cfeedd', tall: 15, minaret: '#3fa06a' }); VILLAGE.spots.noorMasjid = B.masjid(M.noorMasjid, M.noorMasjid.name, { s: 0.68 });
  Object.assign(VILLAGE.lm, { masjid: { spot: VILLAGE.spots.masjid }, masjidRahman: { spot: VILLAGE.spots.rahman }, wudu: { spot: RH.wash }, jaami: { spot: VILLAGE.spots.jaami }, pakkir: { spot: VILLAGE.spots.pakkir }, midMasjid: { spot: VILLAGE.spots.midMasjid }, noorMasjid: { spot: VILLAGE.spots.noorMasjid } });

  // ---- offices, shops and eating places at their real spots ----
  VILLAGE.shelters = [{ x: M.saukai.x, z: M.saukai.z, ry: M.saukai.ry, w: 4.6, d: 3.7, y: 2.1 }]; const shelter = (u, v, w, d, y) => { const [x, z] = B.W(u, v); VILLAGE.shelters.push({ x, z, ry: B.ry(), w: w / 2 + 0.3, d: d / 2 + 0.3, y: y - 0.35 }); };
  const lmBuild = (L, id, w, d, ht, fn, open) => { const h = new THREE.Group(), s = L.s || 1; h.position.set(L.x, 0, L.z); h.scale.setScalar(s); h.rotation.y = L.ry || 0; g.add(h); B.at(L.x, L.z, L.ry || 0); fn(h);
    if (!open) rect(L.x, L.z, w * s, d * s, h.rotation.y, ht); B.at(L.x, L.z, L.ry || 0); B.spot(id, d * s / 2 + 2.0); return h; };
  B.office(M.postOffice, 'post', M.postOffice.name, { w: 11.6, d: 6.6, wall: '#f3ead2', trim: '#c8322e', bg: '#c8322e', fg: '#ffd84a', porch: 3.6 }); kit.turn(-4.9, 4.2, [[0, 0.3], [0.1, 0.3], [0.1, 0.26], [1.2, 0.26], [1.22, 0.33], [1.32, 0.33], [1.5, 0.05]], '#c8322e', 14); kit.box(-4.9, 1.02, 4.47, 0.26, 0.05, 0.04, '#141414', ''); kit.pic('white', 0, 11.6, 6.6, 4.9, 1.7, 0.9, 0.7, 0.05, 0, '#2f5a3a'); B.bench(4.6, 4.0, 1.7); VILLAGE.lm.postOffice = VILLAGE.lm.post;
  B.shop(M.hotel, 'hotel', M.hotel.name, { ware: 'eat', w: 13.4, d: 7.4, wall: '#e9d2a8', bg: '#1f7a4a', kind: 'food', up: true, out: 1.5 });
  { const L = M.poohari; B.at(L.x, L.z, L.ry); const w = 7.6; kit.box(0, 1.5, -2.2, w, 3, 0.16, '#b98f5e'); for (const k of [-1, 1]) kit.box(k * 3.74, 1.5, -0.4, 0.16, 3, 3.7, '#a9804f'); kit.plane([[-4.3, 2.75, 3.4], [4.3, 2.75, 3.4], [4.3, 3.35, -2.6], [-4.3, 3.35, -2.6]], 1, '#8b9aa6', 0.4); for (const k of [-3.9, 0.9, 3.9]) kit.box(k, 1.38, 3.1, 0.1, 2.76, 0.1, '#6b4a2a'); kit.pic('shelves', 0, w, 0, -0.4, 1.7, 5.6, 1.8, -2.1, 1.3);
    kit.box(-0.6, 0.5, 1.1, 5.4, 1.0, 0.7, '#7a4a2a'); kit.box(-0.6, 1.03, 1.1, 5.6, 0.07, 0.84, '#b98a5a', ''); kit.turn(-2.6, 1.1, [[1.07, 0.24], [1.5, 0.26], [1.56, 0.2], [1.75, 0.07], [1.85, 0.05]], '#c8a24a', 14); for (let k = 0; k < 6; k++) kit.turn(-1.7 + k * 0.42, 1.15, [[1.07, 0.13], [1.36, 0.13], [1.37, 0.14], [1.42, 0.14]], ['#e8b13a', '#d8433a', '#8a4a9a', '#e87aa0', '#2f8a4a', '#f0ece0'][k], 9); for (let k = 0; k < 5; k++) kit.turn(1.0 + (k % 3) * 0.16, 1.0 + Math.floor(k / 3) * 0.2, [[1.07, 0.05], [1.2, 0.06]], '#dfe9ea', 7); for (let b = 0; b < 3; b++) for (let k = 0; k < 7; k++) kit.box(2.7 + b * 0.42 + (k % 2) * 0.1, 2.2 - k * 0.09, 2.8 + (k % 3) * 0.05, 0.2, 0.1, 0.08, k > 4 ? '#b9c04a' : '#e8c22a', '');
    B.bench(-2.4, 3.3, 2.2); B.bench(2.5, 3.5, 2.0); for (let k = 0; k < 3; k++) kit.box(2.2 + k * 0.3, 0.51, 3.5, 0.26, 0.02, 0.34, '#e8e4d8', ''); B.board(L.name, -0.2, 3.3, 3.5, 5.6, 0.8, '#a3541e', '#fff0c8'); B.solid(0, -0.4, w, 3.9, 3.4); B.spot('poohari', 4.4); }
  { const L = LANDMARKS.chowk, pm = paver(new THREE.MeshLambertMaterial({ color: 0xffffff })), pl = new THREE.Mesh(new THREE.PlaneGeometry(L.hw * 2 - 1, L.hd * 2 - 1), pm); pl.rotation.x = -Math.PI / 2; pl.position.set(L.x, 0.07, L.z); pl.receiveShadow = true; g.add(pl);
    const F = buildFountain(L.x, L.z); g.add(F.g); (VILLAGE.tickers = VILLAGE.tickers || []).push(F.tick);
    BUILDINGS.push({ x0: L.x - 1.9, x1: L.x + 1.9, z0: L.z - 1.9, z1: L.z + 1.9, h: 2 });
    [[-5.8, -4.2, 0], [5.8, -4.2, 0], [-5.8, 4.2, Math.PI], [5.8, 4.2, Math.PI]].forEach(([bx, bz, ry]) => { const b = new THREE.Group(); b.position.set(L.x + bx, 0, L.z + bz); b.rotation.y = ry; g.add(b); box(1.9, 0.12, 0.55, 0x8a5a33, 0, 0.5, 0, 0, b); box(1.9, 0.5, 0.08, 0x8a5a33, 0, 0.85, -0.25, 0, b); box(0.1, 0.5, 0.45, 0x3a3a3a, -0.8, 0.25, 0, 0, b); box(0.1, 0.5, 0.45, 0x3a3a3a, 0.8, 0.25, 0, 0, b); BUILDINGS.push({ x0: L.x + bx - 1, x1: L.x + bx + 1, z0: L.z + bz - 0.4, z1: L.z + bz + 0.4, h: 1.2 }); });
    VILLAGE.lm.chowk = { x: L.x, z: L.z, spot: [L.x, L.z + L.hd - 1.4] }; label(L.name, L.x - L.hw + 2, L.z + L.hd - 0.2, 0, 2.8, '#6a4a24');
  }

  B.shop(M.arRahman, 'arRahman', M.arRahman.name, { ware: 'market', w: 13.4, d: 9.4, wall: '#eadcb8', bg: '#1f7a3a', kind: 'glass', up: true, out: 1.3 });
  B.shop(M.friendz, 'friendz', M.friendz.name, { ware: 'market', w: 9.8, d: 4.8, wall: '#e6e2d8', bg: '#1f5a9a', fg: '#ffe34a', kind: 'glass', out: 0.7 });
  B.shop(M.maStore, 'maStore', M.maStore.name, { w: 9.6, d: 7, wall: '#d8d2c0', bg: '#4a5058', kind: 'closed', out: 0.9, age: 0.9 });
  B.shop(M.alMadina, 'alMadina', M.alMadina.name, { ware: 'market', w: 11.4, d: 9, wall: '#e9d6b8', bg: '#5a2a8a', fg: '#ffe9ff', kind: 'open', up: true });
  B.shop(M.staar, 'staar', M.staar.name, { ware: 'medical', w: 5.4, d: 4, wall: '#eef3ee', bg: '#0f7a4a', kind: 'glass', out: 0.7 }); kit.box(-2.2, 2.75, 2.3, 0.5, 0.16, 0.06, '#d8342a', ''); kit.box(-2.2, 2.75, 2.3, 0.16, 0.5, 0.07, '#d8342a', '');
  B.shop(M.akheel, 'akheel', M.akheel.name, { ware: 'medical', w: 7.6, d: 5.2, wall: '#f2efe4', bg: '#0f7a4a', kind: 'glass', out: 1 }); kit.box(-3.2, 2.8, 2.9, 0.5, 0.16, 0.06, '#d8342a', ''); kit.box(-3.2, 2.8, 2.9, 0.16, 0.5, 0.07, '#d8342a', '');
  B.shop(M.rifa, 'rifa', M.rifa.name, { ware: 'fancy', w: 7.8, d: 5.4, wall: '#f3d9e2', bg: '#b32a6a', kind: 'open' });
  B.shop(M.muhasirin, 'muhasirin', M.muhasirin.name, { ware: 'eat', w: 7.8, d: 4.4, wall: '#f0c894', bg: '#c8451e', fg: '#fff0a8', kind: 'food', out: 1.1 });
  B.shop(M.siruthai, 'siruthai', M.siruthai.name, { ware: 'eat', w: 6.8, d: 3.8, wall: '#e8d6a0', bg: '#d89a1e', fg: '#3a1a08', kind: 'food', out: 0.75, tin: true });
  B.shop(M.aqsa, 'aqsa', M.aqsa.name, { ware: 'market', w: 7.6, d: 5, wall: '#dfe8f0', bg: '#1f5aa8', kind: 'glass', out: 0.9 });
  B.shop(M.nanban, 'nanban', M.nanban.name, { ware: 'grocery', w: 6.2, d: 5.4, wall: '#f0e0b8', bg: '#8a2a1e', fg: '#ffe9a8', kind: 'open', out: 1 });
  B.shop(M.sabari, 'sabari', M.sabari.name, { ware: 'grocery', w: 7.6, d: 5.6, wall: '#e2d0b0', bg: '#2f6a2a', kind: 'open', out: 1 });
  B.shop(M.azar, 'azar', M.azar.name, { ware: 'grocery', w: 7.4, d: 5, wall: '#d6e2c6', bg: '#1f3f7a', fg: '#ffe34a', kind: 'open', out: 1 });
  B.shop(M.akFatima, 'akFatima', M.akFatima.name, { ware: 'cloth', w: 8.6, d: 6, wall: '#f2dfe8', bg: '#7a1f5a', fg: '#ffe9f6', kind: 'glass', up: true });
  B.shop(M.bsnl, 'bsnl', M.bsnl.name, { ware: 'phones', w: 5.2, d: 3.4, wall: '#e8ecf2', bg: '#1f5aa8', fg: '#ffd84a', kind: 'glass', out: 0.7 });
  { const tx = 1.7, tz = -0.6, H0 = 3.8, H1 = 15; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) for (let k = 0; k < 8; k++) { const y0 = H0 + (H1 - H0) * k / 8, sp = 0.62 - k * 0.055; kit.box(tx + a * sp, y0 + 0.7, tz + b * sp, 0.07, 1.42, 0.07, k % 2 ? '#d8433a' : '#f0f0ee'); } for (let k = 0; k <= 8; k++) { const sp = 0.64 - k * 0.055, y = H0 + (H1 - H0) * k / 8; for (const q of [-1, 1]) { kit.box(tx, y, tz + q * sp, sp * 2, 0.05, 0.05, '#c8ccd0', ''); kit.box(tx + q * sp, y, tz, 0.05, 0.05, sp * 2, '#c8ccd0', ''); } } for (const q of [-1, 1]) { kit.box(tx + q * 0.42, 13.4, tz, 0.14, 1.7, 0.3, '#f4f4f0'); kit.box(tx, 13.4, tz + q * 0.42, 0.3, 1.7, 0.14, '#f4f4f0'); } kit.turn(tx, tz, [[15, 0.03], [16.6, 0.02]], '#c8ccd0', 6); }   // the mobile tower over the roof
  B.office(M.bank, 'bank', M.bank.name, { w: 10.6, d: 7, h: 4.1, wall: '#efeadb', trim: '#1c3f94', bg: '#1c3f94', fg: '#ffffff', porch: 3 }); B.ac(10.6, 7, 4.6, 3.2); kit.box(4.5, 0.85, 4.1, 1.0, 1.7, 0.9, '#3a4a8a'); kit.pic('white', 0, 0, 0, 4.5, 1.25, 0.6, 0.45, 4.56, 1.7, '#bfe0f4'); B.board('ATM', 4.5, 2.0, 4.6, 1.1, 0.34, '#d8433a', '#ffffff', { lamp: false });
  { const L = M.atm; B.at(L.x, L.z, L.ry); const w = 2.8, d = 2.4; kit.walls(w, 2.9, d, 0, '#e9ecef', 0.2, 0.15); kit.flat(w, d, 2.9, '#e9ecef', 0.2, 0.15, 0.2); kit.pic('white', 0, w, d, 0, 1.25, 2.1, 2.1, 0.02, 1.5, '#a9d4e6'); for (const u of [-1.05, 0, 1.05]) kit.out(0, w, d, u, 1.25, 0.05, 0.06, 2.1, 0.07, '#8a9097'); kit.out(0, w, d, 0, 2.3, 0.05, 2.16, 0.06, 0.07, '#8a9097', ''); kit.out(0, w, d, -0.52, 0.95, 0.035, 0.62, 1.3, 0.03, '#4a4f58', ''); kit.pic('white', 0, w, d, -0.52, 1.25, 0.4, 0.3, 0.06, 1.5, '#7fd0a0'); B.board('City Union Bank ATM', 0, 2.72, d / 2 + 0.2, 2.8, 0.62, '#a3201e', '#ffffff'); B.ac(w, d, 0, 2.2, 1); kit.box(0, 0.08, d / 2 + 0.4, w, 0.16, 0.7, '#bdb5a6'); B.solid(0, 0, w, d, 3); B.spot('atm', d / 2 + 1.3); }
  B.office(M.library, 'library', M.library.name, { w: 10, d: 6.4, wall: '#ead9c0', trim: '#7a3b2a', bg: '#6a2f22', fg: '#ffe9c9', porch: 3.4, pd: 1.1 }); B.bench(-3.8, 3.9, 1.8); B.bench(3.8, 3.9, 1.8);
  B.office(M.sangam, 'sangam', M.sangam.name, { w: 10, d: 6, wall: '#dbe7ee', trim: '#2a6a9a', bg: '#1f5a8a', porch: 3, pd: 1 });
  { const L = M.busStation; lmBuild(L, 'busStation', 12, 12, 3.6, (h) => {
      kit.box(-1, 0.1, -3.6, 8.4, 0.2, 2.8, '#b9b2a4'); for (const px of [-4.9, -2.3, 0.3, 2.9]) for (const pz of [-4.7, -2.5]) kit.turn(px, pz, [[0.2, 0.08], [3, 0.08]], '#7a8088', 8); kit.plane([[-5.4, 3.1, -2.1], [3.4, 3.1, -2.1], [3.4, 3.5, -5.1], [-5.4, 3.5, -5.1]], 1, '#3b6f9a', 0.4); kit.box(-1, 1.3, -4.85, 8, 2.2, 0.1, '#dfe6ea'); kit.pic('white', 0, 0, 0, -3.2, 1.7, 1.6, 1.0, -4.78, 0, '#3f7a5a'); B.bench(-1, -4.2, 3.4); B.bench(-1, -3.4, 3.4); B.board(L.name, -1, 3.75, -2.05, 7.4, 0.95, '#b3261e', '#fff6dc'); B.solid(-1, -4.85, 8, 0.3, 3); kit.plane([[-6.6, 0.04, 6], [6.6, 0.04, 6], [6.6, 0.04, -6], [-6.6, 0.04, -6]], 2, '#8f8d86', 0.3);
      const bus = makeBus('NAMMA OORU', 'TN 65 N 1208'); bus.position.set(0.6, 0, 2.2); bus.rotation.y = Math.PI / 2; h.add(bus); VILLAGE.standBus = bus; B.solid(0.6, 2.2, 8.6, 2.7, 3.4); shelter(-1, -3.6, 8.8, 3, 3.1); }, true); B.spot('busStation', -1.4, -3.2); }
  B.office(M.panchayat, 'panchayat', M.panchayat.name, { w: 11.4, d: 6.6, wall: '#efe6cc', trim: '#2a6a9a', bg: '#1f5a8a', porch: 5, pd: 1.5 }); B.flagpole(4.9, 5.0);
  B.school({ ...M.primary, z: M.primary.z }, 'primary', M.primary.name, { w: 19.6, d: 6, wall: '#f2e2a8', trim: '#3b7dd8', front: 9.4, hw: 10.8, bz: -0.4 });
  B.school(M.girls, 'girls', M.girls.name, { w: 11.7, d: 5.6, floors: 2, wall: '#f4e4ea', trim: '#8a3a6a', front: 7.4, hw: 6.9, bz: -3.4, bays: 3, bg: '#8a2f63' });
  { const L = LANDMARKS.volleyball, court = new THREE.Mesh(new THREE.PlaneGeometry(18, 9), turf(0xd9b873, 'sand')); court.rotation.x = -Math.PI / 2; court.position.set(L.x, 0.05, L.z); court.userData.live = true; court.receiveShadow = true; g.add(court);
    VILLAGE.volley = courtThings(g, L);
    BUILDINGS.push({ x0: L.x - 0.3, x1: L.x + 0.3, z0: L.z - 4.7, z1: L.z - 4.3, h: 2.6 }, { x0: L.x - 0.3, x1: L.x + 0.3, z0: L.z + 4.3, z1: L.z + 4.7, h: 2.6 }); VILLAGE.lm.volleyball = { x: L.x, z: L.z, spot: [L.x - 3.4, L.z - 6.0] }; label(L.name, L.x - 6, L.z + 5.2, 0, 4.4, '#1f6a3a'); }
  B.office(M.meenavar, 'meenavar', M.meenavar.name, { w: 11.4, d: 5.6, wall: '#dde8ee', trim: '#2a6a9a', bg: '#1f5a8a', porch: 3, pd: 0.9 }); for (let k = 0; k < 3; k++) { kit.box(4.6, 0.2 + k * 0.32, 3.4, 0.9, 0.3, 0.6, ['#3b7dd8', '#e8792a', '#2f8a5a'][k]); kit.turn(-4.4 + k * 0.7, 3.4, [[0, 0.3], [0.16, 0.34], [0.3, 0.24], [0.36, 0.05]], ['#2f8a6a', '#3a7a9a', '#2f8a6a'][k], 10); }

  // ---- a quiet garden cottage with a swing, flower beds and a wishing well; and the old rest house (chathiram) ----
  { const L = LANDMARKS.garden, h = new THREE.Group(); h.position.set(L.x, 0, L.z); g.add(h); h.rotation.y = L.ry || 0;
    const cb = (x0, x1, z0, z1, ht) => { const c = Math.cos(h.rotation.y), s = Math.sin(h.rotation.y), P = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([lx, lz]) => [L.x + lx * c + lz * s, L.z - lx * s + lz * c]); BUILDINGS.push({ x0: Math.min(...P.map((p) => p[0])), x1: Math.max(...P.map((p) => p[0])), z0: Math.min(...P.map((p) => p[1])), z1: Math.max(...P.map((p) => p[1])), h: ht }); };
    const W = (lx, ly, lz) => h.localToWorld(new THREE.Vector3(lx, ly, lz));
    const cyl = (r0, r1, ht, c, x, y, z, seg = 10, parent = h) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, ht, seg), mat(c)); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };
    const ball = (r, c, x, y, z, parent = h, sy = 1) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat(c)); m.position.set(x, y, z); m.scale.y = sy; m.castShadow = true; parent.add(m); return m; };
    const beds = [[], [], []], vines = [];   // hibiscus, marigold, jasmine
    // lawn, with a darker rim and a path of stepping stones from the door to the gate
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(18.4, 16.4), turf(0x6fb55a, 'lawn')); lawn.rotation.x = -Math.PI / 2; lawn.position.set(0, 0.03, 0); lawn.userData.live = true; lawn.receiveShadow = true; h.add(lawn);
    for (let k = 0; k < 9; k++) cyl(0.55, 0.6, 0.06, 0xcfc6b0, -3 + k * 0.33 + (k % 2 ? 0.15 : -0.15), 0.07, 0.3 + k * 0.95, 12);
    // the cottage: cream walls, a proper gabled roof with end triangles, chimney, porch, shuttered windows with flower boxes
    box(7, 3.2, 5, 0xf6e3d0, -3, 1.6, -3.5, 0, h); box(7.2, 0.3, 5.2, 0xb59a7a, -3, 0.15, -3.5, 0, h);
    { const sh = new THREE.Shape(); sh.moveTo(-3, 0); sh.lineTo(3, 0); sh.lineTo(0, 1.9); sh.closePath(); const gg = new THREE.ExtrudeGeometry(sh, { depth: 7.2, bevelEnabled: false }); const gb = new THREE.Mesh(gg, mat(0xf6e3d0)); gb.rotation.y = Math.PI / 2; gb.position.set(-3 - 3.6, 3.2, -3.5); h.add(gb);
      [-1, 1].forEach((s) => { const sl = new THREE.Mesh(new THREE.BoxGeometry(7.9, 0.2, 3.7), mat(0xb8492f)); sl.position.set(-3, 4.1, -3.5 + s * 1.42); sl.rotation.x = s * -0.5; sl.castShadow = true; h.add(sl); }); box(7.9, 0.16, 0.3, 0x8a3a24, -3, 5.0, -3.5, 0, h); }
    box(0.8, 1.8, 0.8, 0xa56a4a, -1.2, 4.6, -4.6, 0, h); box(1, 0.15, 1, 0x555555, -1.2, 5.55, -4.6, 0, h);
    box(1.3, 2.2, 0.12, 0x7a4a2a, -3, 1.1, -0.95, 0, h); ball(0.07, 0xe8c04a, -2.55, 1.1, -0.85, h);
    [-5.4, -0.6].forEach((wx) => { box(1.5, 1.15, 0.1, 0xbfe3f2, wx, 1.95, -0.96, 0, h); box(1.7, 0.12, 0.14, 0xffffff, wx, 2.6, -0.92, 0, h); box(1.7, 0.12, 0.14, 0xffffff, wx, 1.32, -0.92, 0, h); box(0.1, 1.2, 0.14, 0xffffff, wx, 1.95, -0.92, 0, h); box(0.45, 1.15, 0.08, 0x3f8a5a, wx - 0.95, 1.95, -0.92, 0, h); box(0.45, 1.15, 0.08, 0x3f8a5a, wx + 0.95, 1.95, -0.92, 0, h); box(1.6, 0.25, 0.35, 0x7a4a2a, wx, 1.1, -0.78, 0, h); for (let k = 0; k < 5; k++) beds[k % 3].push([wx - 0.6 + k * 0.3, 1.2, -0.78, k, 0.62, 0.8]); });
    box(7, 0.14, 1.7, 0xcf6a5a, -3, 2.75, 0, 0, h); [-6, 0].forEach((px) => box(0.14, 2.7, 0.14, 0xf6e3d0, px, 1.35, 0.8, 0, h)); box(2.2, 0.2, 1.4, 0xb59a7a, -3, 0.1, 0.1, 0, h); box(1.8, 0.2, 0.7, 0xc9bda3, -3, 0.2, 0.6, 0, h);
    // picket fence with a gate arch covered in jasmine
    for (let i = -8.5; i <= 8.5; i += 0.8) { if (Math.abs(i) > 1.4) box(0.14, 1.0, 0.1, 0xffffff, i, 0.5, 7.7, 0, h); } [[-8.5, -1.4], [1.4, 8.5]].forEach(([a, b]) => box(b - a, 0.1, 0.08, 0xffffff, (a + b) / 2, 0.75, 7.7, 0, h));
    for (let i = -7.5; i <= 7.5; i += 0.8) { box(0.14, 1.0, 0.1, 0xffffff, -8.7, 0.5, i, 0, h); box(0.14, 1.0, 0.1, 0xffffff, 8.7, 0.5, i, 0, h); } for (let i = -8.5; i <= 8.5; i += 0.8) box(0.14, 1.0, 0.1, 0xffffff, i, 0.5, -7.9, 0, h);
    [-1.5, 1.5].forEach((ax) => box(0.2, 2.9, 0.2, 0xf4ead0, ax, 1.45, 7.7, 0, h)); box(3.6, 0.2, 0.3, 0xf4ead0, 0, 2.95, 7.7, 0, h); for (let k = 0; k < 7; k++) vines.push([-1.65 + k * 0.55, 2.62 + (k % 2) * 0.1, 7.7, k * 1.3, 0.62, 0.9]); [-1.5, 1.5].forEach((x) => { vines.push([x, 0, 7.7, x, 0.6, 1.1]); vines.push([x, 1.3, 7.7, x + 2, 0.45, 1.6]); });
    // flower beds in rows, a heart of blooms, and a lilac border
    for (let i = 0; i < 70; i++) beds[i % 3].push([i < 36 ? -6.5 + (i % 18) * 0.42 : -4 + (i % 12) * 0.5, 0.02, i < 36 ? 3.1 + Math.floor(i / 18) * 0.6 : 5.9 + Math.floor((i - 36) / 12) * 0.45, i * 1.1, 0.85 + (i % 3) * 0.12]);
    for (let t = 0; t < 26; t++) { const a = (t / 26) * Math.PI * 2, hx = 16 * Math.pow(Math.sin(a), 3) / 9, hz = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 9; beds[0].push([5.3 + hx, 0.02, 3.9 + hz, t, 0.8]); }
    ['hibiscus', 'marigold', 'jasmine'].forEach((k, i) => plantKind(h, k, beds[i], 95)); plantKind(h, 'bougain', vines, 95); plantKind(h, 'shrub', [[-8, 0, -7.2, 0, 1.1], [8, 0, -7.2, 1, 1.2], [8, 0, 1.2, 2, 0.95], [-8, 0, 1.2, 3, 0.9]], 95); plantKind(h, 'banana', [[7.4, 0, -5.2, 1, 1.25], [6.5, 0, -6.6, 3, 1.0]], 95); plantKind(h, 'almond', [[2.4, 0, -6.4, 0.6, 1.25, 1.1]], 95);
    // a swing on a frame that really moves (the pivot is the rope top)
    [-1, 1].forEach((s) => { box(0.16, 2.9, 0.16, 0x7a4a2a, 5.6 + s * 1.8, 1.45, -3, 0, h); box(0.16, 2.6, 0.16, 0x7a4a2a, 5.6 + s * 1.5, 1.3, -3 + s * 0.7, 0, h).rotation.z = 0; }); box(4.0, 0.18, 0.18, 0x7a4a2a, 5.6, 2.9, -3, 0, h);
    const swing = new THREE.Group(); swing.position.set(5.6, 2.8, -3); h.add(swing); [-0.65, 0.65].forEach((sx) => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.1, 5), mat(0x2b2b2b)); r.position.set(sx, -1.05, 0); swing.add(r); }); box(1.7, 0.12, 0.6, 0xd8a35a, 0, -2.1, 0, 0, swing); box(1.7, 0.05, 0.12, 0x8a5a2a, 0, -2.0, -0.3, 0, swing);
    // wishing well
    const well = cyl(0.95, 1.05, 0.95, 0x9a9488, -6.4, 0.48, 4.6, 16); cyl(0.7, 0.7, 0.05, 0x3b7dd8, -6.4, 0.88, 4.6, 16); [-7.3, -5.5].forEach((wx) => box(0.12, 1.9, 0.12, 0x7a4a2a, wx, 1.7, 4.6, 0, h)); box(2.4, 0.15, 1.5, 0xb8492f, -6.4, 2.65, 4.6, 0, h); box(2.3, 0.12, 0.12, 0x7a4a2a, -6.4, 2.3, 4.6, 0, h);
    // mango tree, a bench, and a bird bath
    box(2.4, 0.1, 0.7, 0x9a7a52, 0.2, 0.55, 5.4, 0, h); box(2.4, 0.6, 0.08, 0x9a7a52, 0.2, 0.9, 5.0, 0, h); [-1, 1].forEach((s) => box(0.1, 0.5, 0.6, 0x333333, 0.2 + s, 0.25, 5.4, 0, h));
    cyl(0.18, 0.25, 0.9, 0xcfc6b0, 3.6, 0.45, 5.2, 10); cyl(0.7, 0.4, 0.2, 0xcfc6b0, 3.6, 1.0, 5.2, 14); cyl(0.56, 0.56, 0.04, 0x6fb8e0, 3.6, 1.1, 5.2, 14);
    // lanterns and fairy lights along the front
    [-8, 8].forEach((lx) => { box(0.1, 2.4, 0.1, 0x3a3a3a, lx, 1.2, 7.8, 0, h); box(0.42, 0.42, 0.42, 0xffe3a0, lx, 2.5, 7.8, 0, h); }); const fl = new THREE.MeshBasicMaterial({ color: 0xffe9a8 });
    for (let k = 0; k < 28; k++) { const x = -8 + k * (16 / 27), y = 2.45 - Math.sin(k / 27 * Math.PI) * 0.0 - Math.sin((k / 27) * Math.PI * 4) * 0.12; const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 5), fl); b.position.set(x, y, 7.8); h.add(b); }
    (VILLAGE.tickers = VILLAGE.tickers || []).push((t) => { swing.rotation.x = Math.sin(t * 1.5) * 0.42; });
    // collision: cottage, swing posts, well, tree trunk, bird bath
    cb(-6.6, 0.6, -6.2, -0.7, 5); cb(3.6, 4.0, -3.2, -2.8, 3); cb(7.2, 7.6, -3.2, -2.8, 3); cb(-7.5, -5.3, 3.7, 5.5, 2); cb(2.1, 2.7, -6.7, -6.1, 3); cb(3.2, 4.0, 4.8, 5.6, 1); [[-8.8, -8.6, -8, 8], [8.6, 8.8, -8, 8], [-9, 9, -8.1, -7.9]].forEach(([a, b, c, d]) => cb(a, b, c, d, 1)); cb(-9, -1.6, 7.6, 7.9, 1); cb(1.6, 9, 7.6, 7.9, 1);
    const wp = (x, y, z) => W(x, y, z), cs = Math.cos(h.rotation.y), sn = Math.sin(h.rotation.y);
    VILLAGE.garden = { ry: h.rotation.y, dir: { x: sn, z: cs }, swing, swingPivot: wp(5.6, 2.8, -3), bench: wp(0.2, 0, 5.4), well: wp(-6.4, 0, 6.3), bath: wp(3.6, 0, 6.6), beds: wp(-3, 0, 4.6), lawn: wp(-2, 0, 3.2) };
    { const sw = Math.abs(Math.sin(h.rotation.y)) > 0.5, hw = sw ? 8 : 9, hd = sw ? 9 : 8; VILLAGE.mapPlots = [{ x0: L.x - hw, x1: L.x + hw, z0: L.z - hd, z1: L.z + hd }]; }
    const sp = W(0, 0, 10.5); VILLAGE.lm.garden = { x: L.x, z: L.z, spot: [sp.x, sp.z] }; const lb = W(-5.4, 0, 8.1); label(L.name, lb.x, lb.z, h.rotation.y, 3.2, '#a8325e', 1.75, 0.6); }
  buildMarine(B, kit, LANDMARKS.marine, g); buildGallery(B, kit, LANDMARKS.gallery, g);
  buildChathiram(B, kit, LANDMARKS.chathiram);

  // ---- the village church, and two quiet corners (gazebos with a bench and flowers) ----
  buildChurch(B, kit, LANDMARKS.church, g); plantKind(g, 'neem', [[-21.6, 0, 81.4, 2, 0.8, 1]], 95); plantKind(g, 'hibiscus', [[-32.4, 0, 82, 0, 1], [-31.6, 0, 82.3, 1, 0.9], [-25.4, 0, 82.3, 2, 0.9], [-24.6, 0, 82, 3, 1]], 95);
  // ---- village temples: a gopuram temple, the kovil in the north-east and the tiled kovil in the west ----
  B.temple({ ...M.sandana, s: 0.8 }, 'sandana', M.sandana.name, { pal: ['#4a9a7a', '#e8c04a', '#d8657a', '#5a8ad0', '#e8e0d0'], wall: '#f0dca8', tiers: 3 });
  B.temple({ ...M.sakthiN, s: 0.94 }, 'sakthiN', M.sakthiN.name, { pal: ['#d98a4a', '#5a9ad0', '#e8c04a', '#c85a8a'], tiers: 3 });
  B.temple({ ...M.kaliamman, s: 0.98 }, 'kaliamman', M.kaliamman.name, { pal: ['#c8452e', '#e8b04a', '#4a8a5a', '#d8a0b0', '#4a7ab0'], wall: '#e8b48a', tiers: 5 });
  buildKovil(B, kit, M.sriSakthi, g); buildPlantStall(B, kit, M.plants, g);
  // two pieces of open ground in the lanes: a shade tree and a bench
  plantKind(g, 'neem', [[96.4, 0, 129.6, 1, 0.95, 1], [103.8, 0, 137.6, 2, 0.8, 1], [25.6, 0, 137, 4, 0.8, 1]], 95); plantKind(g, 'bush', [[93.2, 0, 140.4, 1, 0.5], [105.8, 0, 126, 2, 0.45], [28.8, 0, 141.8, 3, 0.45], [22, 0, 135.4, 5, 0.4]], 80); for (const [x, z, ry] of [[98.8, 130.6, Math.PI / 2], [23.6, 138.8, -Math.PI / 2]]) { B.at(x, z, ry); B.bench(0, 0, 1.9); } for (const [x, z] of [[96.4, 129.6], [103.8, 137.6], [25.6, 137]]) { B.at(x, z, 0); B.solid(0, 0, 0.5, 0.5, 3); }
  // the graveyards and the darkah
  B.graveyard(M.graveSW, 'graveSW', M.graveSW.name); B.graveyard(M.graveMid, 'graveMid', M.graveMid.name); B.graveyard(M.graveNE, 'graveNE', M.graveNE.name); plantKind(g, 'neem', [[M.graveSW.x + 3, 0, M.graveSW.z - 4.6, 1, 1.2], [M.graveNE.x - 5, 0, M.graveNE.z - 2.2, 2, 1.0]], 95);
  { const L = M.darkah; B.at(L.x, L.z, L.ry); kit.box(0, 0.2, 0, 6.6, 0.4, 6.6, '#cfc8b4'); kit.walls(4.8, 3.2, 4.8, 0.4, '#f4f2e8', 0.3, 0.25); kit.box(0, 3.66, 0, 5.3, 0.16, 5.3, '#2f9e6b', ''); kit.pic('mdoor', 0, 4.8, 4.8, 0, 1.55, 2.1, 2.3, 0.02, 1.1); for (const q of [0, 1, 3]) for (const u of q ? [-1.2, 1.2] : [-1.85, 1.85]) kit.pic('mwin', q, 4.8, 4.8, u, 1.75, q ? 0.9 : 0.62, q ? 1.9 : 1.4, 0.02, 1.1); kit.turn(0, 0, [[3.74, 1.9], [4.3, 1.9]], '#f0ece0', 16); kit.dome(0, 4.3, 0, 1.95, '#2f9e6b', 1.05, 18); kit.turn(0, 0, [[6.3, 0.1], [6.6, 0.18], [6.8, 0.05], [7.3, 0.03]], '#d8b23a', 8); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { kit.turn(a * 2.4, b * 2.4, [[3.7, 0.24], [4.9, 0.2], [4.95, 0.3]], '#f4f2e8', 9); kit.dome(a * 2.4, 4.95, b * 2.4, 0.3, '#2f9e6b', 1.3, 9); } kit.turn(3.4, 3.4, [[0, 0.06], [6, 0.04]], '#d8dadc', 7); kit.box(2.8, 5.55, 3.4, 1.2, 0.7, 0.03, '#1f8a4a', ''); B.steps(0, 3.3, 2.4); B.board(L.name, 0, 3.05, 2.6, 2.6, 0.5, '#14573a', '#fff6d8'); B.solid(0, 0, 5, 5, 4); B.spot('darkah', 4.6); }
  { const L = LANDMARKS.sunsetBench; box(3.2, 0.12, 0.9, 0x8a5a33, L.x, 0.55, L.z, 0, g); box(3.2, 0.7, 0.1, 0x8a5a33, L.x, 1.0, L.z - 0.5, 0, g); [-1.4, 1.4].forEach((s) => box(0.14, 0.55, 0.7, 0x3a3a3a, L.x + s, 0.28, L.z, 0, g));
    label('Sunset Bench', L.x - 2.9, L.z - 0.6, 0, 1.9, '#c25a1e', 1.7, 0.46); VILLAGE.lm.sunsetBench = { spot: [L.x, L.z + 1.8] }; }
  // ---- Friday market stalls at Namma Chowk (shown only on Fridays), and a sandcastle spot on the beach ----
  { const L = LANDMARKS.chowk, mk = new THREE.Group(); mk.position.set(L.x, 0, L.z); g.add(mk); const cols = [0xd8433a, 0x2f8f5a, 0xe9a23b, 0x3b7dd8], goods = [[0xd8433a, 0xe9a23b], [0x3f9f44, 0xe86a2a], [0xfff2c8, 0xf0d28a], [0xe8527a, 0xffffff]];
    [-6, -2, 2, 6].forEach((sx, k) => { const sz = k % 2 ? -3.2 : k ? 3.2 : 1.7; box(0.12, 2.2, 0.12, 0x7a4a2a, sx - 1.2, 1.1, sz - 0.8, 0, mk); box(0.12, 2.2, 0.12, 0x7a4a2a, sx + 1.2, 1.1, sz - 0.8, 0, mk); box(0.12, 1.8, 0.12, 0x7a4a2a, sx - 1.2, 0.9, sz + 0.8, 0, mk); box(0.12, 1.8, 0.12, 0x7a4a2a, sx + 1.2, 0.9, sz + 0.8, 0, mk);
      const ca = box(3, 0.1, 2.1, cols[k], sx, 2.25, sz, 0, mk); ca.rotation.x = 0.18; box(2.6, 0.8, 1.2, 0x9a7a52, sx, 0.4, sz, 0, mk); for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 7, 6), mat(goods[k][i % 2])); b.position.set(sx - 1.1 + (i % 6) * 0.44, 0.95, sz - 0.3 + Math.floor(i / 6) * 0.5); mk.add(b); } });
    const sg = boardMesh('Friday Market', 4.2, 0.9, { bg: '#b3521e' }); sg.position.set(L.x, 3.3, L.z + 0.4); g.add(sg); mk.visible = false; sg.visible = false; VILLAGE.market = { group: mk, sign: sg }; }
  { const L = LANDMARKS.sandcastle, cs = new THREE.Group(); cs.position.set(L.x, 0, L.z); g.add(cs); const sand = 0xe6cf98; box(3.2, 0.6, 3.2, sand, 0, 0.3, 0, 0, cs); [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]].forEach(([x, z]) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 1.5, 10), mat(sand)); t.position.set(x, 0.85, z); cs.add(t); const c = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.6, 10), mat(0xd9b873)); c.position.set(x, 1.9, z); cs.add(c); }); box(1.6, 1.2, 1.6, sand, 0, 1.2, 0, 0, cs); box(0.05, 0.9, 0.05, 0x7a4a2a, 0, 2.2, 0, 0, cs); box(0.5, 0.3, 0.02, 0xd8433a, 0.28, 2.5, 0, 0, cs); cs.visible = false; VILLAGE.castle = cs; VILLAGE.lm.sandcastle = { spot: [L.x, L.z - 3.2] }; label('Sandcastle Spot', L.x + 3, L.z - 2.4, 0, 1.9, '#b8842a', 1.7, 0.46); }
  const gazebo = (L, id, col) => { lmBuild(L, id, 7, 7, 4, (h) => {
      const fl = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.5, 0.2, 18), mat(0xd8c9a6)); fl.position.y = 0.1; h.add(fl);
      [[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6], [2.6, 2.6]].forEach(([px, pz]) => box(0.2, 3, 0.2, 0xf4f0e8, px, 1.7, pz, 0, h));
      const rf = new THREE.Mesh(new THREE.ConeGeometry(4.4, 1.7, 4), mat(col)); rf.position.y = 4.1; rf.rotation.y = Math.PI / 4; h.add(rf); shelter(0, 0, 6.2, 6.2, 3.25);
      box(3, 0.15, 0.8, 0x8a5a33, 0, 0.55, -2.2, 0, h); box(3, 0.7, 0.12, 0x8a5a33, 0, 0.95, -2.6, 0, h); box(0.15, 1.3, 0.15, 0x3a3a3a, 3.2, 0.7, 3.2, 0, h); box(0.4, 0.4, 0.4, 0xffd88a, 3.2, 1.5, 3.2, 0, h);
      const bloom = [0xe8527a, 0xffd23f, 0xffffff, 0xb36bd6]; for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2, f = new THREE.Mesh(new THREE.SphereGeometry(0.2, 6, 5), mat(bloom[i % 4])); f.position.set(Math.cos(a) * 4.2, 0.3, Math.sin(a) * 4.2); h.add(f); } });
    label(L.name, L.x - 2.6, L.z + 4.9, 0, 2, '#a8325e', 1.8, 0.46); };
  gazebo(LANDMARKS.pinW, 'pinW', 0xc2543a); gazebo(LANDMARKS.pinE, 'pinE', 0x2f8a4a);
  // the high school: two floors of classrooms round a sandy yard
  B.school({ x: SPOTS.school[0], z: SPOTS.school[1], ry: 0 }, 'schoolX', 'Government High School', { w: 25.6, d: 6.4, floors: 2, wall: '#f4e3a4', trim: '#2d5fa8', front: 11.6, hw: 14.9, bz: -5, bays: 6 }); VILLAGE.spots.school = VILLAGE.lm.schoolX.spot; delete VILLAGE.lm.schoolX;
  VILLAGE.spots.hall = B.hall(M.hall, 'hall', 'Games Hall');
  VILLAGE.park = buildPark(scene, SPOTS.play[0], SPOTS.play[1]); VILLAGE.colliders.push(...VILLAGE.park.colliders); label('Play area', SPOTS.play[0] + 5, SPOTS.play[1] + 11, 0, 2.6, '#2f6a45');
  VILLAGE.spots.play = [SPOTS.play[0] + 6, SPOTS.play[1] + 10];

  // seaside: a snack shed, benches and fishing boats on the sand
  { const [x, z] = SPOTS.seaside; B.shop({ x, z, ry: 0 }, 'seasideX', 'Seaside Snacks', { ware: 'eat', w: 6.4, d: 3.8, wall: '#f0d9a0', bg: '#1f6a8a', kind: 'food', tin: true, out: 1.2 }); delete VILLAGE.lm.seasideX; }
  const boatCols = [0xd8433a, 0x2d5fa8, 0xe9a23b, 0x2f9e6b, 0xf5f0e6, 0x8a5fb5];
  VILLAGE.boats = [];
  const makeBoat = makeFishingBoat;
  // 1) boats pulled up on the sand, nose to the sea
  [[130, -5.5, 0.15, 0], [162, -5.5, -0.12, 1], [236, -5.5, 0.1, 2], [270, -5.5, -0.2, 3], [-2, -6, 0.1, 1], [38, -6, -0.15, 2], [58, -6, 0.2, 0], [84, -6, -0.1, 3], [108, -6, 0.12, 1]].forEach(([bx, dz, rr, ci]) => { const bz = coastZ(bx) + dz;
    const b = makeBoat(boatCols[ci], 0, ci % 2); b.position.set(bx, 0.4, bz); b.rotation.set(0, Math.PI / 2 + rr, 0.04); g.add(b); BUILDINGS.push({ x0: bx - 1.4, x1: bx + 1.4, z0: bz - 3.5, z1: bz + 3.5, h: 1.5 });
    box(0.15, 0.5, 1.2, 0x6a4328, bx + 1.6, 0.25, bz - 3.3, 0, g);   // prop log
  });
  // 2) boats at the waterline and floating further out; they bob and drift
  [[140, 2.5, 0.2, 4, 0], [176, 3.5, -0.1, 1, 1], [226, 3, 0.12, 2, 0], [250, 4.5, 0, 0, 1],
   [150, 16, 0.2, 3, 0xffffff], [200, 24, -0.3, 5, 0xffe9b0], [255, 30, 0.1, 1, 0xf5f0e6], [180, 42, 0.4, 0, 0xffd1c4], [120, 36, -0.1, 4, 0xbfe0ff], [275, 18, 0.3, 2, 0xffffff]].forEach(([bx, dz, rr, ci, sail], i) => { const bz = coastZ(bx) + dz;
    const b = makeBoat(boatCols[ci], i > 3 ? sail : 0, i <= 3 && i % 2); b.position.set(bx, 0.1, bz); b.rotation.y = Math.PI / 2 + rr; g.add(b);
    VILLAGE.boats.push({ b, x0: bx, z0: bz, ph: i * 1.7, drift: i > 3 ? 7 + i * 1.5 : 0, ry: Math.PI / 2 + rr });
  });
  VILLAGE.makeBoat = makeBoat;
  // 3) a wooden jetty for fishing and boarding
  { const jx = SHORE.jettyX, j0 = Math.round(SHORE.z) - 3; for (let z = j0; z < j0 + 15; z += 1) box(2.6, 0.12, 0.92, 0x9a7a52, jx, 0.2, z + 0.5, 0, g); [0.5, 5, 9.5, 14].forEach((o) => { const pz = j0 + o; box(0.18, 1.3, 0.18, 0x5b3a24, jx - 1.25, 0.2, pz, 0, g); box(0.18, 1.3, 0.18, 0x5b3a24, jx + 1.25, 0.2, pz, 0, g); }); VILLAGE.jetty = { x: jx, z: j0 + 14 }; VILLAGE.spots.jetty = [jx, j0 - 1]; }
  // ---- the backwater and the bridge on the north road, with the far bank beyond ----
  { const BX = BRIDGE.x, hw = BRIDGE.w / 2;
    flat(LAGOON, 0x3f8fb0, 0.05, waterMat(true)); band(LAGOON_BANK, 0, 4, 0xd8c89a, 0.04);
    const bank = new THREE.Mesh(new THREE.PlaneGeometry(640, 330, 48, 26), turf(0x7fa05a, 'lawn')); bank.rotation.x = -Math.PI / 2; bank.position.set(60, 0.01, -362); bank.userData.live = true; bank.receiveShadow = true; g.add(bank);
    const eastW = new THREE.Mesh(new THREE.PlaneGeometry(330, 156), new THREE.MeshStandardMaterial({ color: 0x4a96b8, roughness: 0.25, metalness: 0.1 })); eastW.rotation.x = -Math.PI / 2; eastW.position.set(458, 0.05, -167); g.add(eastW);
    // bridge deck: a strip that follows the arch profile
    const zs = []; for (let z = BRIDGE.z0 - 8; z <= BRIDGE.z1 + 8.001; z += 1) zs.push(z);
    const quad = (A, B, C, D, arr) => arr.push(...A, ...B, ...C, ...A, ...C, ...D);
    const top = [], side = [], under = [];
    for (let i = 0; i < zs.length - 1; i++) {
      const za = zs[i], zb = zs[i + 1], ya = bridgeY(BX, za), yb = bridgeY(BX, zb), th = 0.45;
      quad([BX - hw, ya + 0.03, za], [BX + hw, ya + 0.03, za], [BX + hw, yb + 0.03, zb], [BX - hw, yb + 0.03, zb], top);
      quad([BX - hw, ya + 0.03, za], [BX - hw, yb + 0.03, zb], [BX - hw, yb - th, zb], [BX - hw, ya - th, za], side); quad([BX + hw, ya + 0.03, za], [BX + hw, ya - th, za], [BX + hw, yb - th, zb], [BX + hw, yb + 0.03, zb], side);
      quad([BX - hw, ya - th, za], [BX + hw, ya - th, za], [BX + hw, yb - th, zb], [BX - hw, yb - th, zb], under);
    }
    const mk = (arr, c) => { const gm = new THREE.BufferGeometry(); gm.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); gm.computeVertexNormals(); const m = new THREE.Mesh(gm, mat(c, { side: THREE.DoubleSide })); m.receiveShadow = true; g.add(m); };
    mk(top, 0x484c54); mk(side, 0xb9b4a8); mk(under, 0x8d897f);
    // centre line, rails, posts, piers, lamps
    for (let z = BRIDGE.z0 - 6; z < BRIDGE.z1 + 6; z += 3) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.02, 1.6), new THREE.MeshBasicMaterial({ color: 0xe8e1c0 })); m.position.set(BX, bridgeY(BX, z + 0.8) + 0.06, z + 0.8); g.add(m); }
    for (let z = BRIDGE.z0; z <= BRIDGE.z1; z += 2) { [-1, 1].forEach((s) => { const y = bridgeY(BX, z); box(0.16, 1.05, 0.16, 0xdcd6c8, BX + s * (hw - 0.1), y + 0.55, z, 0, g); }); }
    [-1, 1].forEach((s) => { for (let z = BRIDGE.z0; z < BRIDGE.z1; z += 2) { const ya = bridgeY(BX, z), yb = bridgeY(BX, z + 2), len = Math.hypot(2, yb - ya); const r = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, len), mat(0xc23b3b)); r.position.set(BX + s * (hw - 0.1), (ya + yb) / 2 + 1.05, z + 1); r.rotation.x = -Math.atan2(yb - ya, 2); g.add(r); } });
    for (let z = BRIDGE.z0 + 10; z <= BRIDGE.z1 - 10; z += 12) { box(hw * 2 - 0.6, 3, 0.9, 0xa8a398, BX, -1, z, 0, g); box(hw * 2 + 0.4, 0.4, 1.3, 0x8d897f, BX, BRIDGE.h - 0.7, z, 0, g); }
    [BRIDGE.z0 + 14, (BRIDGE.z0 + BRIDGE.z1) / 2, BRIDGE.z1 - 14].forEach((z) => [-1, 1].forEach((s) => { box(0.1, 3.4, 0.1, 0x333840, BX + s * (hw - 0.1), BRIDGE.h + 1.7, z, 0, g); box(0.5, 0.2, 0.5, 0xffe9a0, BX + s * (hw - 0.1), BRIDGE.h + 3.45, z, 0, g); }));
    // gate arch sign and walls at both ends
    label('Namma Ooru Bridge', BX + 5.4, BRIDGE.z1 + 9, 0, 3.4, '#1f5a8a');
    VILLAGE.oldBridge = buildOldBridge(g, { BRIDGE, VILLAGE, label });
    // palmyra palms stand along the far shore, in loose rows, like everywhere on this coast
    { let ps = 9137; const pr = () => (ps = (ps * 16807) % 2147483647) / 2147483647, L = []; VILLAGE.palmyra = () => { for (let k = 0; k < 900 && L.length < 64; k++) { const c = Math.floor(pr() * 11), x = -46 + c * 34 + (pr() - 0.5) * 26, z = -200.4 - Math.pow(pr(), 1.6) * 9; if (x > 296 || Math.abs(x - northRoadX(z)) < 7 || (x > 195 && x < 212) || isWater(x, z) || VILLAGE.colliders.some((o) => Math.hypot(o.x - x, o.z - z) < 1.7) || L.some((q) => Math.hypot(q[0] - x, q[2] - z) < 2.2)) continue; const s = 0.82 + pr() * 0.34; L.push([x, 0, z, pr() * 6.28, s, 0.9 + pr() * 0.3, [0xffffff, 0xf0f2da, 0xe4ecd8][Math.floor(pr() * 3)]]); VILLAGE.colliders.push({ x, z, r: 0.36 }); } plantKind(g, 'palmyra', L, 80); }; }
    // the north road on the far bank
    const nr = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 117), turf(0x585d63, 'road')); nr.userData.live = true; nr.rotation.order = 'YXZ'; nr.rotation.set(-Math.PI / 2, 0, 0); nr.rotation.y = -NORTH_TILT; nr.position.set(172 + 58.5 * Math.sin(NORTH_TILT), 0.06, -198 - 58.5 * Math.cos(NORTH_TILT)); g.add(nr);
    // road approaches on this side
    const ap = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 12), turf(0x585d63, 'road')); ap.userData.live = true; ap.rotation.x = -Math.PI / 2; ap.position.set(BX, 0.06, -118); g.add(ap);
    // reed beds and palms along the shores, a few trees on the far bank
    // the forest: dense pines and round trees, with a clearing for the campfire and the road kept open
    { const pts = [], F = FOREST.fire; for (let k = 0; k < 2600 && pts.length < 720; k++) { const x = FOREST.x0 + R() * (FOREST.x1 - FOREST.x0), z = FOREST.z0 + R() * (FOREST.z1 - FOREST.z0); if (Math.abs(x - northRoadX(z)) < 6.5) continue; if (Math.hypot(x - F.x, z - F.z) < 9) continue; if (z > -207 && R() < 0.7) continue; pts.push([x, z, 0.8 + R() * 1.0, R() < 0.62]); }
      const kinds = { casuarina: [], neem: [], almond: [] }; pts.forEach(([x, z, s, pine], i) => { kinds[pine ? 'casuarina' : i % 3 ? 'neem' : 'almond'].push([x, 0, z, (x * 13.7 + z * 7.1) % 6.28, pine ? s * 0.95 : s * 1.35, 1, [0xffffff, 0xe8f2d0, 0xd6e8d0][i % 3]]); VILLAGE.colliders.push({ x, z, r: 0.5 }); });
      for (const k in kinds) plantKind(g, k, kinds[k], 75); }
    VILLAGE.palmyra(); VILLAGE.nooks = buildNooks(g, VILLAGE);
    VILLAGE.turf = turf; VILLAGE.waterMat = waterMat; VILLAGE.flatGeo = (poly) => { const sh = new THREE.Shape(); poly.forEach(([x, z], k) => (k ? sh.lineTo(x, -z) : sh.moveTo(x, -z))); const q = new THREE.ShapeGeometry(sh); q.rotateX(-Math.PI / 2); return q; }; VILLAGE.nagar = buildNagar(g, VILLAGE, B, kit, rect); VILLAGE.nooks.folk.push(...VILLAGE.nagar.folk);
    VILLAGE.beachEast.forEach(([x, dz, rr, ci]) => { const b = makeFishingBoat(boatCols[ci], 0, 1); b.position.set(x, 0.1, coastZ(x) + dz); b.rotation.y = Math.PI / 2 + rr; g.add(b); });
    buildForestEnd(g, { roadX: northRoadX, fire: FOREST.fire, ribbon: (p, w, y) => mergeGeos([ribbon(p, w, y)]), wet: isWater, trees: VILLAGE.colliders });
    // fishing boats on the backwater
    [[132, -150, 0.3], [228, -160, -0.2], [262, -140, 0.1], [212, -178, 0.5]].forEach(([x, z, r], i) => { const b = makeBoat(boatCols[(i + 2) % 6], i % 2 ? 0xffffff : 0, 0); b.position.set(x, 0.1, z); b.rotation.y = r + (i % 2 ? 0 : Math.PI / 2); g.add(b); VILLAGE.boats.push({ b, x0: x, z0: z, ph: i * 2.3, drift: i === 3 ? 3 : 4 + i, ry: b.rotation.y }); });
    // the end of the road: a barrier and a notice board on the far bank
    { const ez = -303.4, EX = northRoadX(ez) - 9.4; for (const k of [-3.6, 3.6]) box(0.2, 3.3, 0.2, 0x6a4328, EX + k, 1.65, ez - 0.16, 0, g); box(8, 2.3, 0.14, 0xe9d7a8, EX, 2.35, ez, 0, g);
      B.at(EX, ez, 0); B.board('THE END OF THE ROAD', 0, 3.02, 0.1, 7.4, 0.8, '#a0322a', '#fff6dc', { lamp: false }); B.board('Everything you need is right here in Namma Ooru. Why leave?', 0, 1.95, 0.1, 7.4, 1.15, '#3c2814', '#fff6dc', { lamp: false });
      VILLAGE.endSign = { x: EX, z: ez }; VILLAGE.colliders.push({ x: EX - 3.6, z: ez, r: 0.25 }, { x: EX + 3.6, z: ez, r: 0.25 }); }
    VILLAGE.bridge = BRIDGE;
  }
  { const far = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), mat(0x86b565)); far.rotation.x = -Math.PI / 2; far.position.set(200, -0.08, -120); g.add(far); }
  // ---- village cricket ground: grass circle with a rope, a pitch with stumps at both ends ----
  { const KX = 150, KZ = -87, R = 11; const gr = new THREE.Mesh(new THREE.CircleGeometry(R + 1, 40), turf(0x6fb04f, 'lawn')); gr.rotation.x = -Math.PI / 2; gr.position.set(KX, 0.03, KZ); gr.userData.live = true; gr.receiveShadow = true; g.add(gr);
    const rope = new THREE.Mesh(new THREE.TorusGeometry(R, 0.06, 5, 56), mat(0xffffff)); rope.rotation.x = Math.PI / 2; rope.position.set(KX, 0.1, KZ); g.add(rope);
    const pitch = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 16), turf(0xcdb27a, 'sand')); pitch.rotation.x = -Math.PI / 2; pitch.position.set(KX, 0.05, KZ - 2.2); pitch.userData.live = true; pitch.receiveShadow = true; g.add(pitch);
    [[KZ + 4.4], [KZ - 8.8]].forEach(([z]) => { [-0.18, 0, 0.18].forEach((dx) => box(0.05, 0.7, 0.05, 0xf2e6c8, KX + dx, 0.35, z, 0, g)); const cr = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.08), new THREE.MeshBasicMaterial({ color: 0xffffff })); cr.rotation.x = -Math.PI / 2; cr.position.set(KX, 0.07, z - 1.2 * Math.sign(z - KZ + 2.2)); g.add(cr); });
    label('Cricket ground', KX - 6.5, KZ + R + 0.4, 0, 3, '#1f6a3a'); VILLAGE.cricket = { x: KX, z: KZ, spot: { x: KX, z: KZ + R + 0.7 } }; }
  // ---- Sports Day desk by the grounds, and four lanes for the sprint ----
  { const L4 = [-123, -120.2]; L4.forEach((z) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(100, 2.6), turf(0xb85c38, 'sand')); s.rotation.x = -Math.PI / 2; s.position.set(234, 0.03, z); s.userData.live = true; s.receiveShadow = true; g.add(s); }); [-117, -113.6].forEach((z) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(100, 2.6), mat(0xb85c38)); s.rotation.x = -Math.PI / 2; s.position.set(234, 0.03, z); g.add(s); });
    const DX = 262, DZ = -97; box(3.4, 0.9, 1.2, 0xc99a5a, DX, 0.45, DZ, 0, g); box(0.12, 3.2, 0.12, 0x6a4328, DX - 1.7, 1.6, DZ - 0.5, 0, g); box(0.12, 3.2, 0.12, 0x6a4328, DX + 1.7, 1.6, DZ - 0.5, 0, g); box(3.8, 0.12, 1.6, 0xd8433a, DX, 3.2, DZ - 0.3, 0, g); box(3.6, 0.5, 0.08, 0xf2c94c, DX, 2.9, DZ + 0.5, 0, g);
    B.at(DX, DZ, 0); B.board('Sports Day', 0, 2.9, 0.62, 3.5, 0.56, '#c8322e', '#fff6dc', { lamp: false }); VILLAGE.sportsDay = { x: DX, z: DZ, spot: { x: DX, z: DZ + 2.4 } }; }
  // ---- Property Office: deeds, household fund, boats ----
  { const PX = 218, PZ = 76; B.office({ x: PX, z: PZ - 0.5, ry: 0 }, 'propX', 'Property Office', { w: 5.8, d: 3.6, wall: '#e9d8b4', trim: '#1f3f7a', bg: '#1f3f7a', porch: 2.4, pd: 1.1 }); delete VILLAGE.lm.propX; VILLAGE.property = { x: PX, z: PZ, spot: { x: PX, z: PZ + 3.6 } }; }
  // ---- the sports ground: a grass field with the running track and the car track, stands and goalposts ----
  { const field = new THREE.Mesh(new THREE.PlaneGeometry(116, 32, 12, 4), turf(0x6fae52, 'lawn')); field.rotation.x = -Math.PI / 2; field.position.set(234, 0.02, -110); field.userData.live = true; field.receiveShadow = true; g.add(field);
    [-2, 2].forEach((s) => { box(0.15, 2.4, 0.15, 0xffffff, 184, 1.2, -110 + s * 6, 0, g); }); box(0.15, 0.15, 12, 0xffffff, 184, 2.4, -110, 0, g);
    [-2, 2].forEach((s) => { box(0.15, 2.4, 0.15, 0xffffff, 284, 1.2, -110 + s * 6, 0, g); }); box(0.15, 0.15, 12, 0xffffff, 284, 2.4, -110, 0, g);
    for (let r = 0; r < 3; r++) box(26, 0.5, 1.2, r % 2 ? 0x8d7a5a : 0xb08d57, 234, 0.3 + r * 0.55, -96.5 + r * 1.1, 0, g);   // stands
    label('Sports ground', 228, -97.6, 0, 3.4, '#1f4d33'); label('Running track and car track', 240, -97.6, 0, 4.6, '#5a3414'); }
  // a couple of nets drying and beach benches
  for (let i = 0; i < 4; i++) box(2.6, 0.08, 1.4, 0x7aa05a, 140 + i * 40, 0.06, 112, 0.3 * i, g);
  // ---- the entrance arch over the bridge road, the distance board and the kilometre stones ----
  { const br = ROADS.filter((r) => r.name === 'Bridge Road'), at2 = (zt) => { let best = null, bd = 1e9; br.forEach((r) => r.pts.forEach((p, i) => { const d = Math.abs(p[1] - zt), q = r.pts[i + 1] || r.pts[i - 1]; if (d < bd) { bd = d; const s = r.pts[i + 1] ? 1 : -1; best = { x: p[0], z: p[1], ry: Math.atan2((q[0] - p[0]) * s, (q[1] - p[1]) * s), w: r.w }; } })); return best; };
    const a = at2(-107); if (a) { B.at(a.x, a.z, a.ry + Math.PI); for (const k of [-1, 1]) { kit.box(k * 4.5, 0.4, 0, 1.3, 0.8, 1.3, '#8d877b'); kit.box(k * 4.5, 2.9, 0, 0.95, 5, 0.95, '#ead9b4'); for (const y of [1.6, 3.2, 4.8]) kit.box(k * 4.5, y, 0, 1.08, 0.16, 1.08, '#b8492f', ''); kit.box(k * 4.5, 5.5, 0, 1.3, 0.22, 1.3, '#b8492f', ''); kit.turn(k * 4.5, 0, [[5.6, 0.34], [5.9, 0.5], [6.3, 0.36], [6.5, 0.12], [6.9, 0.03]], '#e8c04a', 12); B.solid(k * 4.5, 0, 1.2, 1.2, 6); } kit.box(0, 5.2, 0, 8.2, 0.5, 0.7, '#ead9b4', ''); kit.box(0, 6.0, 0, 7.6, 1.24, 0.34, '#b8492f', ''); kit.box(0, 6.72, 0, 6, 0.2, 0.5, '#ead9b4', '');
      B.at(a.x, a.z, a.ry); B.board('Namma Ooru', 0, 6.0, 0.3, 7, 1.0, '#14573a', '#ffe9a8'); B.at(a.x, a.z, a.ry + Math.PI); B.board('Namma Ooru', 0, 6.0, 0.3, 7, 1.0, '#14573a', '#ffe9a8'); }
    const kmBoard = (x, z, ry, rows) => { B.at(x, z, ry); const h = rows.length * 0.56 + 0.1; for (const k of [-1, 1]) kit.box(k * 1.6, 1.8, 0, 0.12, 3.6, 0.12, '#6a7076'); kit.box(0, 2.6 + h / 2, 0, 4.2, h + 0.12, 0.07, '#e8ece8', ''); rows.forEach((t, i) => { const [bx, bz] = B.W(0, 0.045); wallBoard(t, bx, 2.6 + h - 0.33 - i * 0.56, bz, ry, 4.06, 0.55, { bg: '#0f6a3a', fg: '#ffffff', line: '#0f6a3a' }); }); for (const k of [-1, 1]) { const p = B.W(k * 1.6, 0); VILLAGE.colliders.push({ x: p[0], z: p[1], r: 0.15 }); } };
    const d = at2(-88); if (d) { const c1 = Math.cos(d.ry), s1 = Math.sin(d.ry); kmBoard(d.x + c1 * 6, d.z - s1 * 6, d.ry, ['Mandapam · 15 km', 'Rameswaram · 35 km', 'Ramanathapuram · 20 km']); }
    kmBoard(northRoadX(-236) - 6, -236, 0.1, ['Namma Ooru · 1 km', 'Beach · 2 km']);
    // kilometre stones: white with a yellow top
    [[at2(-96), 1, '1 km'], [{ x: northRoadX(-268), z: -268, ry: 0.1 }, 1, '2 km']].forEach(([p, sd, t]) => { if (!p) return; const c1 = Math.cos(p.ry), s1 = Math.sin(p.ry), x = p.x + c1 * 4.6 * sd, z = p.z - s1 * 4.6 * sd; B.at(x, z, p.ry); kit.box(0, 0.45, 0, 0.62, 0.9, 0.24, '#f4f2ea'); kit.turn(0, 0, [[0.9, 0.31], [1.05, 0.25], [1.14, 0.12], [1.16, 0.01]], '#f2c21a', 12); wallBoard('Namma Ooru', ...[B.W(0, 0.13)].flatMap(([a1, b1]) => [a1, 0.72, b1]), p.ry, 0.58, 0.22, { bg: '#f4f2ea', fg: '#1b1b1b', line: '#f4f2ea' }); wallBoard(t, ...[B.W(0, 0.13)].flatMap(([a1, b1]) => [a1, 0.42, b1]), p.ry, 0.58, 0.26, { bg: '#f4f2ea', fg: '#1b1b1b', line: '#f4f2ea' }); }); }
  label('Beach', 172, coastZ(172) - 19, 0, 2.4, '#1f6a8a'); label('Play pit', 262.6, -70.2, 0, 2.4, '#6a4426'); label('Our farm', 260.6, 104.4, 0, 2.2, '#5a4a1e', 2.2, 0.52); label('Forest', 178.2, -203.4, 0, 2.2, '#1f4d33', 2.2, 0.52); label('Jetty', SHORE.jettyX + 3, SHORE.z - 5, 0, 1.8, '#1f5a8a', 1.9, 0.46);


  (VILLAGE.flags || []).forEach((f) => hangFlag(g, ...f)); VILLAGE.flagWet = flagWet;
  VILLAGE.update = (t) => { plantTime(t); flagTime(t); (VILLAGE.tickers || []).forEach((f) => f(t));  foam.position.z = Math.sin(t * 0.7) * 1.1; VILLAGE.boats.forEach((o) => { o.b.position.y = 0.05 + Math.sin(t * 1.1 + o.ph) * 0.09; o.b.rotation.z = Math.sin(t * 0.9 + o.ph) * 0.05; o.b.rotation.x = Math.sin(t * 0.7 + o.ph * 2) * 0.03; if (o.drift) { o.b.position.x = o.x0 + Math.sin(t * 0.04 + o.ph) * o.drift; o.b.rotation.y = o.ry + Math.cos(t * 0.04 + o.ph) * 0.12; } }); foam.material.opacity = 0.35 + 0.25 * Math.sin(t * 0.7 + 1); if (VILLAGE.park) VILLAGE.park.update(t); };
  // ---- street name boards: North St, Middle St, East St, Thowheeth St, Beach Road ----
  { const byName = {}; ROADS.forEach((r) => { if (!r.name) return; let L = 0; for (let i = 0; i < r.pts.length - 1; i++) L += Math.hypot(r.pts[i + 1][0] - r.pts[i][0], r.pts[i + 1][1] - r.pts[i][1]); (byName[r.name] = byName[r.name] || []).push({ r, L }); });
    Object.entries(byName).forEach(([nm, arr]) => arr.sort((a, b) => b.L - a.L).flatMap((o) => (o.L > 60 ? [[o, 0.08], [o, 0.5], [o, 0.92]] : [[o, 0.3]])).slice(0, 5).forEach(([{ r, L }, u]) => { let acc = 0, tgt = L * u, p = null;
      for (let i = 0; i < r.pts.length - 1 && !p; i++) { const a = r.pts[i], b = r.pts[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (acc + len >= tgt) { const t = (tgt - acc) / len, tx = (b[0] - a[0]) / len, tz = (b[1] - a[1]) / len; p = [a[0] + (b[0] - a[0]) * t - tz * (r.w / 2 + 1.1), a[1] + (b[1] - a[1]) * t + tx * (r.w / 2 + 1.1), tx, tz]; } acc += len; }
      const cc = p && Math.atan2(p[2], p[3]); if (!p || inPlot(p[0], p[1], 0.3) || occupied.some((o) => Math.hypot(o.x - p[0], o.z - p[1]) < o.r - 0.6)) return; B.at(p[0], p[1], cc); kit.box(0, 1.6, 0, 0.09, 3.2, 0.09, '#4a4f55'); kit.box(0, 2.85, 0, 1.86, 0.52, 0.05, '#e8ece8', ''); const [bx, bz] = B.W(0, 0.035); wallBoard(nm, bx, 2.85, bz, cc, 1.78, 0.45, { bg: '#18508f', fg: '#ffffff', both: true }); VILLAGE.colliders.push({ x: p[0], z: p[1], r: 0.15 }); })); }
  // ---- roadside shrubs, house-name plaques on the gates, and streetlights along the main roads ----
  { const cols = [0xffffff, 0xf2ffd8, 0xd8ecd0, 0xfff4c8], shrubs = [[], [], []]; let n = 0;
    for (const r of ROADS) { if (r.w < 3.5) continue; for (let i = 0; i < r.pts.length - 1 && n < 800; i++) { const a = r.pts[i], b = r.pts[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz); if (len < 1) continue; const tx = dx / len, tz = dz / len;
        for (let t = 1.5; t < len && n < 800; t += 2.6 + R() * 1.6) for (const side of [-1, 1]) { if (R() > 0.34) continue; const off = r.w / 2 + 1.0, x = a[0] + tx * t - tz * side * off, z = a[1] + tz * t + tx * side * off;
          if (inPlot(x, z, 1) || near(x, z).d < 0.45 || occupied.some((o) => Math.hypot(o.x - x, o.z - z) < o.r + 0.7) || BUILDINGS.some((bb) => x > bb.x0 - 0.8 && x < bb.x1 + 0.8 && z > bb.z0 - 0.8 && z < bb.z1 + 0.8)) continue;
          const sc = 0.8 + R() * 0.7, ry = Math.atan2(tx, tz) + (R() - 0.5) * 0.4, sy = 0.8 + R() * 0.5; const look = [x, 0, z, ry, sc * 1.05, sy, cols[Math.floor(R() * cols.length)]]; if (!onOld([x, z])) { shrubs[n % 7 === 3 ? 2 : n % 2].push(look); VILLAGE.colliders.push({ x, z, r: 0.5 * sc }); } n++; } } }
    ['bush', 'shrub', 'bougain'].forEach((k, j) => plantKind(g, k, shrubs[j], 95)); }
  { const list = []; houses.forEach((hs) => { if (!hs.neigh && R() < 0.75) { R(); list.push(hs); } }); houseBoards(houses, list, g, SIGN_MATS); }
  { const pole = new THREE.CylinderGeometry(0.07, 0.1, 5.2, 6); pole.translate(0, 2.6, 0); const arm = new THREE.BoxGeometry(1.2, 0.07, 0.07); arm.translate(0.55, 5.15, 0); const head = new THREE.SphereGeometry(0.22, 8, 6); head.translate(1.15, 5.05, 0);
    let floodM; const lampNo = (x, z) => z > 238 || spots.some((s) => Math.hypot(s[0] - x, s[1] - z) < 15) || Object.values(VILLAGE.lm).some((l) => Math.hypot(l.spot[0] - x, l.spot[1] - z) < 2.6) || (VILLAGE.trees || []).some((k) => Math.hypot(k.x - x, k.z - z) < 0.9) || BUILDINGS.some((b) => inBuilding(b, x, z, 0.7)); const spots = []; for (const r of ROADS) { if (r.w < 4.4) continue; let acc = 8, side = 1; for (let i = 0; i < r.pts.length - 1; i++) { const a = r.pts[i], b = r.pts[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz); if (len < 0.01) continue; const tx = dx / len, tz = dz / len;
        let t = acc; for (; t < len; t += 24) { side = -side; const off = r.w / 2 + 0.7, nx = -tz * side, nz = tx * side, x = a[0] + tx * t + nx * off, z = a[1] + tz * t + nz * off; if (inPlot(x, z, 0.5) || lampNo(x, z) || near(x, z).d < 0.2 || occupied.some((o) => Math.hypot(o.x - x, o.z - z) < o.r + 0.5)) continue; spots.push([x, z, Math.atan2(nz, -nx)]); } acc = t - len; } }
    const lp = [...spots.filter((p) => !onOld(p)), ...VILLAGE.nagar.lamps, ...[[260.4, -76.5, 0], [276.6, -78, Math.PI]].filter(([x, z]) => near(x, z).d > 0.3 && !BUILDINGS.some((b) => inBuilding(b, x, z, 0.4)))], poleM = new THREE.MeshLambertMaterial({ color: 0x4a4f55 }), headM = new THREE.MeshBasicMaterial({ color: 0x59606a });
    const mk = (geo, mm, shadow) => { const im = new THREE.InstancedMesh(geo, mm, lp.length); lp.forEach(([x, z, th], i) => { q.setFromEuler(e.set(0, th, 0)); m4.compose(V.set(x, 0, z), q, Sc.set(1, 1, 1)); im.setMatrixAt(i, m4); }); im.castShadow = false; g.add(im); return im; };
    mk(pole, poleM); mk(arm, poleM); mk(head, headM); lp.forEach(([x, z]) => VILLAGE.colliders.push({ x, z, r: 0.2 }));
    // tall lights at the two grounds that are used after sunset
    { const VL = M.volleyball, C = VILLAGE.cricket, want = []; for (const a of [-1, 1]) for (const b of [-1, 1]) { want.push([VL.x + a * 10.4, VL.z + b * 6.3, VL.x, VL.z]); want.push([C.x + a * 9.2, C.z + b * 9.2, C.x, C.z]); }
      const ok = (x, z) => near(x, z).d > 0.4 && !BUILDINGS.some((b) => inBuilding(b, x, z, 0.4)), P = want.map(([x, z, cx, cz]) => { const l = Math.hypot(x - cx, z - cz); for (const k of [0, 1, -1, 2, -2]) { const X = x + (x - cx) / l * k, Z = z + (z - cz) / l * k; if (ok(X, Z)) return [X, Z, cx, cz]; } return null; }).filter(Boolean);
      VILLAGE.floods = P.map(([x, z, cx, cz]) => { const a = Math.atan2(cx - x, cz - z), l = Math.hypot(cx - x, cz - z); kit.box(x, 0.15, z, 0.5, 0.3, 0.5, '#a9a294', ''); return { x, z, a, y: 7.1, hx: x + Math.sin(a) * 0.35, hz: z + Math.cos(a) * 0.35, lx: x + (cx - x) / l * 3.4, lz: z + (cz - z) / l * 3.4 }; });
      const pg = new THREE.CylinderGeometry(0.075, 0.12, 7.2, 8); pg.translate(0, 3.6, 0); const bar = new THREE.BoxGeometry(1.5, 0.08, 0.08); bar.translate(0, 7.1, 0.08); const box1 = new THREE.BoxGeometry(0.56, 0.42, 0.2), L1 = [-0.42, 0.42].map((o) => { const c = box1.clone(); c.rotateX(0.55); c.translate(o, 7.1, 0.26); return c; }), F1 = [-0.42, 0.42].map((o) => { const c = new THREE.PlaneGeometry(0.48, 0.34); c.translate(0, 0, 0.106); c.rotateX(0.55); c.translate(o, 7.1, 0.26); return c; });
      const inst = (geo, mm) => { const im = new THREE.InstancedMesh(geo, mm, P.length); VILLAGE.floods.forEach((f, i) => { q.setFromEuler(e.set(0, f.a, 0)); m4.compose(V.set(f.x, 0, f.z), q, Sc.set(1, 1, 1)); im.setMatrixAt(i, m4); }); g.add(im); }; floodM = new THREE.MeshBasicMaterial({ color: 0x8a9096 }); [pg, bar, ...L1].forEach((k) => inst(k, poleM)); F1.forEach((k) => inst(k, floodM)); VILLAGE.floods.forEach((f) => VILLAGE.colliders.push({ x: f.x, z: f.z, r: 0.25 })); }
    VILLAGE.lamps = lp; const fOff = new THREE.Color(0x8a9096), fOn = new THREE.Color(0xffffff); VILLAGE.floodGlow = (f) => floodM.color.copy(fOff).lerp(fOn, f); const off = new THREE.Color(0x59606a), on = new THREE.Color(0xffe2a0); VILLAGE.lampGlow = (f) => { homeGlow(f); SIGN_MATS.forEach((m) => m.color.setScalar(1 - 0.52 * f)); headM.color.copy(off).lerp(on, f); }; }
  VILLAGE.roads = ROADS; VILLAGE.spots.homeSpawn = [230, 101]; VILLAGE.spots.sea = [SPOTS.seaside[0], SPOTS.seaside[1] + 6];
  VILLAGE.near = near; VILLAGE.houses = houses.length; VILLAGE.palms = palms.length;
  // merge all still scenery; only these few things move, change colour or come and go
  const live = [...VILLAGE.boats.map((o) => o.b), VILLAGE.garden.swing, foam, VILLAGE.market.group, VILLAGE.castle];
  [VILLAGE.garden.swing, VILLAGE.market.group, VILLAGE.castle].forEach((o) => { const was = o.visible; o.visible = true; compact(o); o.visible = was; });
  kit.finish(g); finishBoards(g, SIGN_MATS); live.push(VILLAGE.market.sign);
  VILLAGE.baked = bakeStatic(g, live);
  return VILLAGE;
}
