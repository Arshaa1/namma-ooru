// One source of truth for the map: the real village traced from satellite pictures, as polylines and polygons in game metres.
// The 3D village, walking limits, fishing/boat rules, the zone list, colliders and the 2D map all read from here.
//
// Pixel->metre transform, fitted on the original 1100px-wide screenshot: its scale bar says 200 m = about 212 px (0.94 m/px),
// we play at K = 0.30 game metres per pixel (about 1.5x the old compressed village, not the real 4x).
// Anchor: the bridge road meets the village at px (690,790) = game (172,-58), so the old bridge at x=172 stays put.
import { ROADS_DATA } from './roads.js?v=1001';
export const K = 0.30;
export const px2m = (px, py) => [172 + (px - 690) * K, -58 + (py - 790) * K];
const T = (pts) => pts.map(([a, b]) => px2m(a, b));

// Catmull-Rom spline through points, resampled about every `step` metres (so curves are smooth and shared by 3D, colliders and the 2D map)
export function spline(pts, step = 3) {
  if (pts.length < 3) return pts.map((p) => [round1(p[0]), round1(p[1])]);
  const P = [pts[0], ...pts, pts[pts.length - 1]], dense = [];
  for (let i = 1; i < P.length - 2; i++) {
    const p0 = P[i - 1], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2], n = Math.max(4, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 0.75));
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; dense.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3), 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); }
  }
  dense.push(pts[pts.length - 1]);
  const out = [dense[0]]; let acc = 0;
  for (let i = 1; i < dense.length; i++) { acc += Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]); if (acc >= step || i === dense.length - 1) { out.push(dense[i]); acc = 0; } }
  return out.map((p) => [round1(p[0]), round1(p[1])]);
}
const round1 = (v) => Math.round(v * 10) / 10;
export function inPoly(x, z, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }

// ---- the sea: the curved southern shore of the peninsula (px list, then everything south of it is water) ----
const COAST_PX = [[-150, 1927], [0, 1909], [100, 1901], [200, 1889], [330, 1883], [450, 1873], [600, 1855], [750, 1837], [900, 1815], [1000, 1779], [1050, 1757], [1110, 1766], [1200, 1772], [1340, 1779], [1650, 1788]];   // east of the village the beach runs on along the open land
export const COAST = spline(T(COAST_PX), 5);
// the shore as it was before the east was opened: grass and gardens were sown along it, and must stay where they are
const COAST0 = spline(T([...COAST_PX.slice(0, 10), [1050, 1722], [1090, 1641], [1110, 1533], [1120, 1417]]), 5);
export const coastSown = (x) => { if (x <= COAST0[0][0]) return COAST0[0][1]; for (let i = 1; i < COAST0.length; i++) if (x <= COAST0[i][0]) { const a = COAST0[i - 1], b = COAST0[i], t = (x - a[0]) / ((b[0] - a[0]) || 1); return a[1] + (b[1] - a[1]) * t; } return COAST0[COAST0.length - 1][1]; };
export const SEA = [[-500, COAST[0][1]], ...COAST, [700, COAST[COAST.length - 1][1]], [700, 420], [-500, 420]];   // 
export const coastZ = (x) => { if (x <= COAST[0][0]) return COAST[0][1]; for (let i = 1; i < COAST.length; i++) if (x <= COAST[i][0]) { const a = COAST[i - 1], b = COAST[i], t = (x - a[0]) / ((b[0] - a[0]) || 1); return a[1] + (b[1] - a[1]) * t; } return COAST[COAST.length - 1][1]; };

// ---- the north lagoon: the backwater (z -198..-126) with a wavy southern bank and a bay reaching in on the west side ----
const BANK_E = [[400, -126], [300, -126], [200, -126], [150, -126]];
const BANK_W = spline([[150, -126], [128, -118], [105, -104], [80, -90], [52, -82], [22, -78], [-8, -82], [-40, -92], [-70, -108], [-95, -126], [-110, -150]], 4);
export const LAGOON = [[400, -198], [-110, -198], [-110, -150], ...BANK_W.slice().reverse().slice(1), ...BANK_E.slice().reverse().slice(1)].filter((p, i, a) => i === 0 || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1]);
export const LAGOON_BANK = [...BANK_W.slice(0), ...[[200, -126], [300, -126], [400, -126]]];   // the sand edge, west to east

export const WALK = { x0: -78.5, x1: 392, z0: -304, z1: 300 };             // where a person can walk (water decides the rest)
export const BACKWATER = { z0: -198, z1: -126, bridgeX: 172, bridgeHalf: 3.2 };
export const SHORE = { jettyX: 185, jettyHalf: 1.3 };
SHORE.z = coastZ(SHORE.jettyX); SHORE.standZ = SHORE.z - 2; SHORE.fishZ = SHORE.z - 3.5; SHORE.jettyEndZ = SHORE.z + 11;
// ---- the old bridge, east of the new one: a low worn causeway with sand along its sides. Nobody drives over it any more; people fish there. ----
export const OLD = { half: 2.35, h: 0.55, s0: 36, s1: 109.7, a: 28.5, b: 115.3, road: ROADS_DATA.findIndex((r) => r[2].some((p) => p[1] < -200)), line: [] };
{ const P = ROADS_DATA[OLD.road][2]; let s = 0; P.forEach((p, i) => { if (i) s += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); OLD.line.push([p[0], p[1], s]); }); }
// a point of the middle line, s metres from its forest end: [x, z, direction x, direction z]
export const oldPoint = (s) => { const L = OLD.line; let k = 1; while (k < L.length - 1 && L[k][2] < s) k++; const a = L[k - 1], b = L[k], l = b[2] - a[2] || 1, f = Math.max(0, Math.min(1, (s - a[2]) / l)); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
// where is x,z on it: s along the line, d metres to the side (west is plus). Null when far away.
export const oldAt = (x, z) => { if (x < 180 || x > 218 || z < -212 || z > -114) return null; let bd = 1e9, bs = 0, side = 1; const L = OLD.line; for (let k = 1; k < L.length; k++) { const a = L[k - 1], b = L[k], dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l2)), ex = x - a[0] - dx * t, ez = z - a[1] - dz * t, d = Math.hypot(ex, ez); if (d < bd) { bd = d; bs = a[2] + (b[2] - a[2]) * t; side = dx * ez - dz * ex >= 0 ? 1 : -1; } } return { s: bs, d: bd * side }; };
// how far the sand lies beside the concrete: wide near the banks, none in the middle, where the stone edge drops into the water
export const oldSand = (s, side) => { const k = Math.abs(s - (OLD.s0 + OLD.s1) / 2) / ((OLD.s1 - OLD.s0) / 2), t = Math.max(0, Math.min(1, (k - 0.3) / 0.62)); return t <= 0 ? 0 : t * t * (3 - 2 * t) * 3.3 + Math.min(1, t * 5) * (0.55 + 0.42 * Math.sin(s * 0.55 + side * 1.7) + 0.2 * Math.sin(s * 1.37 - side)); };
const oldRamp = (s) => { const t = Math.max(0, Math.min(1, Math.min(s - OLD.a, OLD.b - s) / 6.5)); return OLD.h * t * t * (3 - 2 * t); };
export const oldTop = (s, d, side) => { const h = oldRamp(s), e = Math.abs(d) - OLD.half; if (e <= 0) return h; const w = oldSand(s, side), u = w > 0.05 ? e / w : 2; return u >= 1 ? -0.08 : (h - 0.02) * (1 - Math.pow(u, 1.5)) - 0.08 * u; };
export const oldBridgeY = (x, z) => { const q = oldAt(x, z); return q && q.s > OLD.a && q.s < OLD.b ? Math.max(0, oldTop(q.s, q.d, Math.sign(q.d) || 1)) : 0; };
export const onOldBridge = (x, z) => { const q = oldAt(x, z); return !!q && q.s > OLD.s0 - 4 && q.s < OLD.s1 + 4 && Math.abs(q.d) < 2.15 + 0.78 * oldSand(q.s, Math.sign(q.d) || 1); };
// ---- the open land in the east: the streets that lead there, the plan of the new nagar (js/nagar.js) and the pond behind the TNTJ masjid ----
const straight = (pts) => { const o = [pts[0]]; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6)); for (let k = 1; k <= n; k++) o.push([round1(a[0] + (b[0] - a[0]) * k / n), round1(a[1] + (b[1] - a[1]) * k / n)]); } return o; };
export const EAST = [
  { w: 6.2, pts: spline([[284.4, 5.75], [286, 5.8], [300, 5.6], [318, 3.8], [342, 0], [372, -5], [410, -10]], 5) }, { w: 4.6, pts: spline([[282.6, 70.4], [300, 69], [337, 65.6], [362, 62.6], [381, 60.8], [410, 58]], 5) },
  { w: 4.4, pts: spline([[283.3, 145.35], [300, 149.6], [320, 153.4], [337, 156.3], [372, 162], [410, 167]], 5) }, { w: 6.2, pts: straight([[337, 65.6], [337, 156.3]]) },
  { w: 4.6, pts: straight([[295, 90], [381, 90]]) }, { w: 4.6, pts: straight([[295, 119], [381, 119]]) }, { w: 4.4, pts: straight([[381, 60.8], [381, 119]]) }];
export const POOL = spline([[294, 200], [297, 193.6], [306, 191.6], [317, 189.6], [323, 192], [325.4, 199], [324, 206], [316, 208.6], [305, 209.4], [297, 209], [294, 205], [294, 200]], 2.5).slice(0, -1);
const isPool = (x, z) => x > 292 && x < 327 && z > 188 && z < 211 && inPoly(x, z, POOL);
const EDGE_N = -86;   // north of this line, east of the village, there is only water
const onBridgeDeck = (x, z) => Math.abs(x - BACKWATER.bridgeX) < BACKWATER.bridgeHalf && z > BACKWATER.z0 - 2 && z < BACKWATER.z1 + 2;
export const onJetty = (x, z) => Math.abs(x - SHORE.jettyX) < SHORE.jettyHalf && z < SHORE.jettyEndZ + 1;
export const isSea = (x, z) => z > coastZ(x) && z < 420 && inPoly(x, z, SEA) && !onJetty(x, z);
export const isLagoon = (x, z) => z < -70 && inPoly(x, z, LAGOON);
export const isBackwater = (x, z) => z < -70 && inPoly(x, z, LAGOON) && !onBridgeDeck(x, z) && !onOldBridge(x, z);
export const isWater = (x, z) => isSea(x, z) || isBackwater(x, z) || isPool(x, z);
// is there open water within r metres (for casting a line)?
export const nearWaterAt = (x, z, r = 2.6) => { if (isWater(x, z)) return true; for (let a = 0; a < 6.28; a += 0.785) if (isWater(x + Math.cos(a) * r, z + Math.sin(a) * r)) return true; return false; };
// keeps a walker on land: the sea and the lagoon (the jetty and the bridge are the ways onto the water) and the outer fence
export function clampWalk(p) {
  const c = (v, a, b) => Math.max(a, Math.min(b, v));
  p.x = c(p.x, WALK.x0, WALK.x1); p.z = c(p.z, WALK.z0, WALK.z1);
  if (isWater(p.x, p.z)) {
    for (let r = 0.4; r < 60; r += r < 8 ? 0.4 : 1.5) for (let a = 0; a < 6.28; a += 0.4) { const x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; if (!isWater(x, z) && x >= WALK.x0 && x <= WALK.x1) { p.x = x; p.z = z; return; } }
  }
  if (p.x > 286 && p.z < EDGE_N) p.x = 286;
}

// one step on foot or on wheels, from (lx,lz) to p: at the water's edge we slide along it, or simply stay where we are. No jumping back.
export function landStep(p, lx, lz) {
  if (isWater(lx, lz)) return clampWalk(p);
  p.x = Math.max(WALK.x0, Math.min(WALK.x1, p.x)); p.z = Math.max(WALK.z0, Math.min(WALK.z1, p.z)); if (p.x > 286 && p.z < EDGE_N) { if (lx > 286.5) p.z = EDGE_N; else p.x = 286; }
  if (!isWater(p.x, p.z)) return; const dx = p.x - lx, dz = p.z - lz;
  for (const a of [0.2, 0.4, 0.6, 0.8, 1.0]) for (const s of [a, -a]) { const c = Math.cos(s), n = Math.sin(s), x = lx + (dx * c - dz * n) * c, z = lz + (dx * n + dz * c) * c; if (!isWater(x, z)) { p.x = x; p.z = z; return; } }
  p.x = lx; p.z = lz;
}

// Fixed facilities, at their real places from the Google Earth pictures (or, for the ones we added ourselves, the nearest free spot beside a real street). x,z = building centre.
export const FAC = {
  store: [153, 51.7], clothes: [205, -45.9], builder: [230.6, -39.9],
  furniture: [217.6, 20.4], pets: [192.8, -48.1], dealer: [101, -15.5],
  school: [236.6, -14.1], play: [241.4, 25.4], health: [146.3, 201.2],
  masjid: [16.2, 197], seaside: [141.4, 228.8],
};
// Named places. x,z is the centre, hw/hd the half width and depth of the plot kept clear of roads and houses.
export const LANDMARKS = {
  home:        { name: 'Our home',               x: 70.3, z: 180.1, hw: 4.3, hd: 7.4, oz: -2.2, ry: Math.PI, plot: true },
  property:    { name: 'Property Office',        x: 218, z: 76, hw: 3.4, hd: 3.4, plot: true },
  health:      { name: 'Government Health Centre', x: FAC.health[0], z: FAC.health[1] },
  masjid:      { name: 'Masjid Rahmath',         x: FAC.masjid[0], z: FAC.masjid[1] },
  jetty:       { name: 'Jetty',                  x: 185, z: SHORE.z + 4 },
  moor:        { name: 'Boat mooring',           x: 188.6, z: SHORE.z + 5.5 },
  // ---- places at their real spots, read from the Google Earth pictures. ry = the way the front looks (0 south, PI/2 east, PI north, -PI/2 west) ----
  postOffice:  { name: 'Namma Ooru Post Office',  x: 127.8, z: 98.6, hw: 4.5, hd: 6.1, ry: -Math.PI / 2, plot: true },
  hotel:       { name: 'Hotel Sahina',           x: 161.4, z: -11.5, hw: 7, hd: 4.6, ry: 0, plot: true },
  poohari:     { name: "Poohari's Kadai",        x: 83.3, z: 14.6, hw: 4.6, hd: 4.4, ry: -Math.PI / 2, plot: true },
  chowk:       { name: 'Namma Chowk',            x: 160.8, z: 32.6, hw: 9, hd: 7, plot: true },
  masjidRahman:{ name: 'Masjid Rahman (TNTJ)',   x: 250.4, z: 190.6, hw: 8.4, hd: 8.6, ry: -Math.PI / 2, plot: true },
  busStation:  { name: 'Namma Ooru Bus Station',  x: 175.2, z: -46.6, hw: 6.8, hd: 6.2, ry: -Math.PI / 2, plot: true },
  panchayat:   { name: 'Grama Nirvaga Office',   x: 157, z: -68, hw: 5.6, hd: 6.3, ry: Math.PI / 2, plot: true },
  primary:     { name: 'Government Primary School', x: 142, z: -70.8, hw: 11, hd: 9.6, oz: 4, ry: 0, s: 0.9, plot: true },
  volleyball:  { name: 'Marutha Nayagan Volleyball Ground', x: 187.4, z: -79, hw: 9, hd: 4.8, plot: true },
  jaami:       { name: "Jaami'aah Masjid",       x: 91.4, z: 58.2, hw: 6.8, hd: 6.4, ry: Math.PI / 2, plot: true },
  midMasjid:   { name: 'Middle Street Masjid',   x: 143.6, z: 92.5, hw: 6.4, hd: 6.4, ry: Math.PI, plot: true },
  noorMasjid:  { name: 'Masjid-E-Noor',          x: 85.4, z: 100, hw: 4.9, hd: 4.6, ry: Math.PI / 2, plot: true },
  arRahman:    { name: 'AR Rahman Super Market', x: 84.6, z: 78.6, hw: 6.2, hd: 7.4, ry: -Math.PI / 2, plot: true },
  friendz:     { name: 'FriendZ Super Market',   x: 113.3, z: 81.7, hw: 5.2, hd: 2.9, ry: -0.24, plot: true },
  maStore:     { name: 'M.A Store',              x: 119.4, z: 166.1, hw: 5.4, hd: 4.4, ry: 0, plot: true },
  alMadina:    { name: 'Al-Madina Agencies',     x: 209.6, z: 135.4, hw: 6.4, hd: 6, ry: Math.PI, plot: true },
  pakkir:      { name: 'Pakkir Appa Dargah',     x: 19.6, z: 249.2, hw: 4.6, hd: 4.4, ry: Math.PI, plot: true },
  meenavar:    { name: 'Namma Ooru Meenavar Sangam', x: 33.2, z: 251, hw: 7, hd: 4.6, ry: Math.PI, plot: true },
  bank:        { name: 'Indian Overseas Bank',   x: 75.6, z: -0.6, hw: 5.6, hd: 4.6, ry: 0, plot: true },
  atm:         { name: 'City Union Bank ATM',    x: 108, z: 99.3, hw: 1.7, hd: 1.8, ry: -0.21, plot: true },
  staar:       { name: 'Staar Medicals',         x: 103.6, z: 97.7, hw: 3, hd: 2.5, ry: 2.92, plot: true },
  akheel:      { name: 'Akheel Medical',         x: 181, z: 143.6, hw: 3.4, hd: 4.2, ry: -Math.PI / 2, plot: true },
  library:     { name: 'Government Library',     x: 167.2, z: 79.8, hw: 5.4, hd: 4.4, ry: Math.PI, plot: true },
  rifa:        { name: 'Rifa Fancy Store',       x: 153, z: 6.6, hw: 4.2, hd: 3.6, ry: Math.PI, plot: true },
  muhasirin:   { name: 'Muhasirin Fast Food',    x: 133, z: -10, hw: 4.2, hd: 2.9, ry: 0, plot: true },
  siruthai:    { name: 'Siruthai Unavagam',      x: 102.4, z: 106.6, hw: 3.7, hd: 2.6, ry: -0.21, plot: true },
  aqsa:        { name: 'AQSA Super Market',      x: 84.8, z: 108.8, hw: 3.3, hd: 4.1, ry: -Math.PI / 2, plot: true },
  bsnl:        { name: 'BSNL Store',             x: 107.8, z: 117, hw: 2.8, hd: 2.2, ry: -0.09, plot: true },
  nanban:      { name: 'Nanban Store',           x: 184.6, z: 125.8, hw: 4, hd: 3.4, ry: -Math.PI / 2, plot: true },
  sabari:      { name: 'Sabari Vasanth Store',   x: 51.9, z: 52.8, hw: 3.8, hd: 4.2, ry: -Math.PI / 2, plot: true },
  azar:        { name: 'Azar Store',             x: 65.5, z: 198.4, hw: 4, hd: 3.4, ry: Math.PI, plot: true },
  akFatima:    { name: 'AK Fatima Collection',   x: 64.2, z: -1, hw: 4.6, hd: 4, ry: 0, plot: true },
  sangam:      { name: 'Ilaignar Munnetra Sangam', x: 244.2, z: 210.2, hw: 5.4, hd: 4, ry: 0, plot: true },
  girls:       { name: 'Girls High School',      x: 260.4, z: -9.6, hw: 7, hd: 8, ry: 0, plot: true },
  sakthiN:     { name: 'Sakthi Vinayakar Temple', x: 62, z: -57.2, hw: 7, hd: 8, ry: 0, plot: true },
  sriSakthi:   { name: 'Sri Sakthi Vinayagar Kovil', x: -8.2, z: 137.6, hw: 5, hd: 5, ry: Math.PI / 2, plot: true },
  kaliamman:   { name: 'Manjal Kula Kaliamman Temple', x: 123.6, z: 153.2, hw: 8, hd: 8, ry: -Math.PI / 2, plot: true },
  graveSW:     { name: 'Kabristan',              x: 12.5, z: 214.5, hw: 6, hd: 6.5, ry: Math.PI / 2, plot: true },
  graveMid:    { name: 'Kabristan',              x: 86.2, z: 92.2, hw: 4.6, hd: 3.2, ry: Math.PI / 2, plot: true },
  graveNE:     { name: 'Noor Kabristan',         x: 241.2, z: 107.4, hw: 6.4, hd: 3.6, ry: 0, plot: true },
  marine:      { name: 'Namma Ooru Marine Police Station', x: -16.4, z: 242.2, hw: 4.6, hd: 6, ry: Math.PI / 2, plot: true },
  fair:        { name: 'Perunnal Kadai',         x: -54, z: 252, hw: 21, hd: 15, plot: false },
  darkah:      { name: 'Darkah',                 x: 231, z: 231.4, hw: 4, hd: 4, ry: Math.PI, plot: true },
  // ---- the places we added ourselves (kept; only shifted a little where a real street runs) ----
  saukai:      { name: 'Saukai', x: 9.6, z: 254.2, hw: 3.4, hd: 2.6, ry: Math.PI, plot: false },
  gallery:     { name: 'Namma Ooru Art Gallery', x: 205.4, z: 24.6, hw: 6.4, hd: 4.6, ry: Math.PI, plot: false },
  hall:        { name: 'Games Hall',             x: 212, z: -67.6, hw: 9, hd: 7.6, ry: 0, plot: true },
  garden:      { name: 'Jasmine Garden Cottage', x: 210, z: 42.8, hw: 10, hd: 9, ry: 0, plot: true },
  chathiram:   { name: 'Namma Ooru Chathiram',    x: 44.4, z: 83.8, hw: 7.7, hd: 5.3, ry: 0, s: 0.9, plot: true },
  sunsetBench: { name: 'Sunset Bench',          x: 209.2, z: coastZ(212) - 6, hw: 3, hd: 2, plot: false },
  sandcastle:  { name: 'Sandcastle Spot',        x: 226, z: coastZ(226) - 5, hw: 3, hd: 3, plot: false },
  sandana:     { name: 'Sri Sandana Vinayagar Kovil', x: 286, z: -27.6, hw: 6, hd: 7, ry: 0, plot: true },
  plants:      { name: 'Green Leaf Plants',      x: 209.4, z: 151, hw: 4, hd: 6.2, ry: Math.PI / 2, plot: false },
  church:      { name: 'CSI Schwartz Memorial Church',         x: -28.5, z: 73.7, hw: 6, hd: 8, ry: 0, plot: true },
  pinW:        { name: 'Rose Corner',            x: 35.2, z: 47.4, hw: 6, hd: 6, plot: true },
  pinE:        { name: 'Palm Corner',            x: 276, z: 62, hw: 6, hd: 6, plot: true },
  lotA:        { name: 'Home plot',              x: 230.4, z: 173.8, hw: 6.5, hd: 11, plot: true },
  lotB:        { name: 'Home plot',              x: 58, z: 110, hw: 9, hd: 11, plot: true },
  lotC:        { name: 'Home plot',              x: 155.8, z: 156.4, hw: 9, hd: 11, plot: true },
};
// building plots our home can stand on. The house position is the plot's reference point (door at +z); a plot centre is 1.25 m north of it. The first is where we start.
export const HOME_LOTS = [
  { id: 0, name: 'Our own corner by South St', x: 70.3, z: 180.1, price: 0 },
  { id: 1, name: 'Home plot, south-east', x: 230.4, z: 175.05, price: 400, taken: true },   // our new home stands here (js/newhome.js)
  { id: 2, name: 'Home plot, west side', x: 58, z: 111.25, price: 450 },
  { id: 3, name: 'Home plot, south road', x: 155.8, z: 157.65, price: 500 },
];
// ground where something stood before: it stays open, so every home keeps its own place
export const OPEN_LAND = [[197.2, 213.2, 142, 160], [20.8, 30, 134, 143.2], [91.6, 107.6, 124.2, 142.2]];
export const landmarkPlots = () => Object.values(LANDMARKS).filter((l) => l.plot).map((l) => [l.x - l.hw, l.x + l.hw, l.z + (l.oz || 0) - l.hd, l.z + (l.oz || 0) + l.hd]).concat(OPEN_LAND);

// ---- streets: the real ones, traced from the Google Earth pictures and frozen in js/roads.js ----
export const ROAD_NET = ROADS_DATA.map(([w, name, pts], i) => ({ id: 'r' + i, w, name: name || undefined, pts }));
