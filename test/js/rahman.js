// Masjid Rahman, modelled on the real one: a round tower with horn speakers on the street side, cream walls with a dark
// maroon band, stepped corner tops, pointed white hoods over the windows, a scroll gate with gold flowers, a red tiled
// passage under a slanted arch, and an outside staircase on the far side.
// Local directions: +z looks at the street (west in the world), +x is the gate side (south).
import * as THREE from 'three';
import { rgb } from './houses.js?v=1001';
import { paint, addTamil, boardLang, FACE } from './boards.js?v=1001';

const CREAM = '#ecd9c4', MAROON = '#5c2f2c', WHITE = '#f2efe8', TILE = '#94503f', FLOOR = 0.36, STEP = 1.0, FRONT = 8.3, GATE = 6.05;
export const PRAYER_TIMES = [['Fajr', 5.25], ['Zuhr', 12.5], ['Asr', 15.75], ['Maghrib', 18.5], ['Isha', 19.75]];
addTamil({ Fajr: 'ஃபஜ்ர்', Zuhr: 'லுஹர்', Asr: 'அஸர்', Maghrib: 'மஃக்ரிப்', Isha: 'இஷா', 'Prayer times': 'தொழுகை நேரம்', 'Keep the masjid clean': 'பள்ளிவாசலைத் தூய்மையாக வைப்போம்' });
export const clock12 = (h) => { const m = Math.round(h * 60), q = Math.floor(m / 60) % 24; return ((q + 11) % 12 + 1) + ':' + String(m % 60).padStart(2, '0'); };

// how high the ground is at a place: the yard stands on a plinth with steps in front of the gate
let P0 = null;
export function rahmanY(x, z) {
  if (!P0) return 0; const ox = x - P0.x, oz = z - P0.z, lx = ox * P0.c - oz * P0.s, lz = ox * P0.s + oz * P0.c;
  if (Math.abs(lx) > 8.4 || lz < -8.2) return 0; if (lz <= FRONT) return FLOOR; if (lz < FRONT + STEP && lx > GATE - 2.1) return FLOOR * (1 - (lz - FRONT) / STEP); return 0;
}

export function buildRahman(B, K, L, parent) {
  const { W, solid } = B; B.at(L.x, L.z, L.ry); P0 = { x: L.x, z: L.z, c: Math.cos(L.ry), s: Math.sin(L.ry) };
  const seed = 0.02, age = 0.12, TOP = 8.3, y0 = FLOOR, FLAT = [0, 1, 2, 3].map(() => [992 / 2048, 1 - 992 / 1024]);
  // wall from a to b (left to right as seen from outside)
  const wall = (a, b, lo, hi, col, run = 0) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); K.b.wall.quad([K.P(a[0], lo, a[1]), K.P(b[0], lo, b[1]), K.P(b[0], hi, b[1]), K.P(a[0], hi, a[1])], K.N(-dz / l, 0, dx / l), [[run, lo], [run + l, lo], [run + l, hi], [run, hi]], rgb(col), [seed, TOP + 1.5, age]); };
  const face = (p, col) => { const u = new THREE.Vector3(...p[1]).sub(new THREE.Vector3(...p[0])), v = new THREE.Vector3(...p[3]).sub(new THREE.Vector3(...p[0])), n = u.cross(v).normalize(); K.b.face.quad(p.map((q) => K.P(...q)), K.N(n.x, n.y, n.z), FLAT, rgb(col), [0, 0, 0]); };
  const drum = (x, z, r, lo, hi, col, S = 28, r2 = r) => { for (let i = 0; i < S; i++) { const a = i / S * 6.2832, b = (i + 1) / S * 6.2832, m = (a + b) / 2, l = r * 6.2832 / S; K.b.wall.quad([K.P(x + Math.sin(a) * r, lo, z + Math.cos(a) * r), K.P(x + Math.sin(b) * r, lo, z + Math.cos(b) * r), K.P(x + Math.sin(b) * r2, hi, z + Math.cos(b) * r2), K.P(x + Math.sin(a) * r2, hi, z + Math.cos(a) * r2)], K.N(Math.sin(m), 0, Math.cos(m)), [[i * l, lo], [i * l + l, lo], [i * l + l, hi], [i * l, hi]], rgb(col), [seed, TOP + 3, age]); } };

  // ---- the yard: plinth, red tiles on the gate side, steps with a cement ramp for bikes ----
  K.box(0, y0 / 2 - 0.02, 0.15, 16.6, y0, 16.3, '#b9a98f'); K.box(6.05, y0 + 0.004, 0.2, 3.9, 0.03, 16.0, TILE);
  for (let k = 0; k < 13; k++) K.box(6.05, y0 + 0.022, -7.2 + k * 1.2, 3.9, 0.004, 0.035, '#d3a08d', ''); for (const x of [4.85, 6.05, 7.25]) K.box(x, y0 + 0.022, 0.2, 0.035, 0.004, 16, '#d3a08d', '');
  for (let k = 0; k < 3; k++) { const h = y0 - k * 0.12; K.box(GATE, h / 2, FRONT + 0.17 + k * 0.33, 4.3, h, 0.36, '#b98f57'); K.box(GATE, h + 0.005, FRONT + 0.17 + k * 0.33, 4.34, 0.025, 0.4, '#b6b2a6', ''); }
  face([[5.0, 0.02, FRONT + 1.35], [5.6, 0.02, FRONT + 1.35], [5.6, y0 + 0.05, FRONT - 0.05], [5.0, y0 + 0.05, FRONT - 0.05]], '#a9a79d'); for (const [x, s] of [[5.0, -1], [5.6, 1]]) face(s > 0 ? [[x, 0, FRONT + 1.35], [x, 0, FRONT], [x, y0 + 0.05, FRONT - 0.05], [x, 0.02, FRONT + 1.35]] : [[x, 0, FRONT], [x, 0, FRONT + 1.35], [x, 0.02, FRONT + 1.35], [x, y0 + 0.05, FRONT - 0.05]], '#97958b');

  // ---- main hall: ground floor a little wider than the floor above, with the maroon band all round ----
  const xW = -5.4, xU = -4.4, xE = 4.0, zF = 5.4, zB = -7.7, b0 = 2.95, b1 = 4.35, ring = [[xW, zF], [xE, zF], [xE, zB], [xW, zB], [xW, zF]], up = [[xU, zF], [xE, zF], [xE, zB], [xU, zB], [xU, zF]];
  for (let i = 0; i < 4; i++) { wall(ring[i], ring[i + 1], y0, b0, CREAM); wall(ring[i], ring[i + 1], b0, b1, MAROON); wall(up[i], up[i + 1], b1, TOP, CREAM); }
  const lines = (y, t, o, col, r = ring) => { const w = r[1][0] - r[0][0], cx = (r[1][0] + r[0][0]) / 2, d = zF - zB, cz = (zF + zB) / 2; K.box(cx, y, zF, w + o * 2, t, o * 2, col, ''); K.box(cx, y, zB, w + o * 2, t, o * 2, col, ''); K.box(r[0][0], y, cz, o * 2, t, d, col, ''); K.box(r[1][0], y, cz, o * 2, t, d, col, ''); };
  lines(b0, 0.07, 0.035, WHITE); lines(b1 + 0.02, 0.07, 0.03, WHITE); lines(TOP + 0.08, 0.2, 0.11, MAROON, up); lines(y0 + 0.16, 0.32, 0.03, '#d3b99c');
  K.plane([[xU, TOP, zF], [xE, TOP, zF], [xE, TOP, zB], [xU, TOP, zB]], 2, '#b4ab9d', 0.3); K.plane([[xW, b1 + 0.03, zF], [xU, b1 + 0.03, zF], [xU, b1 + 0.03, zB], [xW, b1 + 0.03, zB]], 2, '#b4ab9d', 0.3);
  // maroon edge strips that frame the plain panels on the street side
  for (const x of [xU + 0.09, -1.92, 1.12, xE - 0.09]) K.box(x, (b1 + TOP) / 2 + 0.05, zF + 0.02, 0.2, TOP - b1 - 0.1, 0.08, MAROON, ''); for (const [x, z] of [[xE + 0.02, zF - 0.09], [xE + 0.02, zB + 0.09], [xU - 0.02, zF - 0.09], [xU - 0.02, zB + 0.09]]) K.box(x, (b1 + TOP) / 2 + 0.05, z, 0.08, TOP - b1 - 0.1, 0.2, MAROON, '');
  // white stepped ledges under the panels
  for (const [a, b, dir] of [[xU - 0.25, -1.8, 1], [1.0, xE + 0.25, -1]]) { const n = 6; for (let k = 0; k < n; k++) { const q = dir > 0 ? k : n - 1 - k, w = (b - a) / n; K.box(a + (k + 0.5) * w, b1 + 0.13, zF + 0.32 - q * 0.035, w + 0.005, 0.17, 0.64 - q * 0.07, WHITE, ''); } }
  K.box(xE + 0.12, b1 + 0.13, zF - 0.2, 0.3, 0.17, 1.0, WHITE, '');
  // stepped tops on the corners
  for (const [x, z] of [[xU + 0.42, zF - 0.42], [xE - 0.42, zF - 0.42], [xU + 0.42, zB + 0.42], [xE - 0.42, zB + 0.42]]) { let y = TOP + 0.16; for (const [w, h] of [[0.96, 0.44], [0.72, 0.4], [0.48, 0.38]]) { K.box(x, y + h / 2, z, w, h, w, CREAM); for (const q of [-1, 1]) for (const r of [-1, 1]) K.box(x + q * w / 2, y + h / 2, z + r * w / 2, 0.09, h, 0.09, MAROON, ''); K.box(x, y + h, z, w + 0.09, 0.09, w + 0.09, MAROON, ''); y += h + 0.04; } K.turn(x, z, [[y, 0.07], [y + 0.16, 0.05], [y + 0.26, 0.01]], WHITE, 7); }

  // ---- the round tower (the prayer niche is behind it) ----
  const tx = -0.4, tz = zF, r = 1.42; drum(tx, tz, r, y0, b0, CREAM); drum(tx, tz, r, b0, b1, MAROON); drum(tx, tz, r, b1, 8.55, CREAM); drum(tx, tz, r + 0.02, 8.62, 10.15, CREAM); for (const y of [b0, b1 + 0.02, 8.55]) K.turn(tx, tz, [[y - 0.035, r], [y - 0.03, r + 0.05], [y + 0.04, r + 0.05], [y + 0.07, r + 0.01]], WHITE, 28);
  K.turn(tx, tz, [[10.15, r + 0.02], [10.42, r * 0.97], [10.66, r * 0.86], [10.84, r * 0.66], [10.95, r * 0.4], [11.0, 0.02]], CREAM, 28); K.turn(tx, tz, [[10.98, 0.1], [11.1, 0.12], [11.2, 0.03], [11.42, 0.02]], '#cfc6b4', 8);
  for (let i = 0; i < 10; i++) { const a = (i + 0.5) / 10 * 6.2832, R = r + 0.05, h = 0.15, P = (u, y) => [tx + Math.sin(a + u) * R, y, tz + Math.cos(a + u) * R], w = h; face([P(-w, 9.0), P(w, 9.0), P(w, 9.95), P(-w, 9.95)], MAROON); face([P(0, 8.76), P(w, 9.0), P(-w, 9.0), P(0, 8.76)], MAROON); K.b.face.quad([P(0, 8.76), P(w, 9.0), P(0, 9.02), P(-w, 9.0)].map((q) => K.P(...q)), K.N(Math.sin(a), 0, Math.cos(a)), FLAT, rgb(MAROON), [0, 0, 0]);
    const a2 = i / 10 * 6.2832, Q = (u, y) => K.P(tx + Math.sin(a2 + u) * (R + 0.01), y, tz + Math.cos(a2 + u) * (R + 0.01)), q2 = 0.17; K.b.face.quad([Q(-q2, 9.72), Q(q2, 9.72), Q(q2, 9.98), Q(-q2, 9.98)], K.N(Math.sin(a2), 0, Math.cos(a2)), FLAT, rgb('#2a1a1a'), [0, 0, 0]); K.b.face.quad([Q(-q2, 9.98), Q(q2, 9.98), Q(0, 10.14), Q(0, 10.14)], K.N(Math.sin(a2), 0, Math.cos(a2)), FLAT, rgb('#2a1a1a'), [0, 0, 0]); }
  // horn speakers looking out over the village
  const horn = (x, y, z, a, s = 1) => { const S = 14, d = [Math.sin(a), 0, Math.cos(a)], e = [Math.cos(a), 0, -Math.sin(a)], R = [[-0.42, 0.07], [-0.2, 0.09], [0, 0.13], [0.2, 0.22], [0.34, 0.36], [0.38, 0.4]], at = (o, rr, t) => K.P(x + d[0] * o * s + e[0] * Math.cos(t) * rr * s, y + Math.sin(t) * rr * s, z + d[2] * o * s + e[2] * Math.cos(t) * rr * s);
    for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < S; i++) { const t0 = i / S * 6.2832, t1 = (i + 1) / S * 6.2832, m = (t0 + t1) / 2, nn = [e[0] * Math.cos(m), Math.sin(m), e[2] * Math.cos(m)], q = [at(R[j][0], R[j][1], t0), at(R[j][0], R[j][1], t1), at(R[j + 1][0], R[j + 1][1], t1), at(R[j + 1][0], R[j + 1][1], t0)]; K.b.face.quad(q, K.N(...nn), FLAT, rgb('#3f7f7a'), [0, 0, 0]); if (j > 1) K.b.face.quad([...q].reverse(), K.N(-nn[0] * 0.6 + d[0] * 0.6, -nn[1] * 0.6, -nn[2] * 0.6 + d[2] * 0.6), FLAT, rgb(j > 3 ? '#4f9690' : '#2c5f5c'), [0, 0, 0]); }
    K.box(x + d[0] * 0.05, y, z + d[2] * 0.05, 0.12 * s, 0.12 * s, 0.12 * s, '#24302f', ''); };
  for (const a of [-1.35, -0.45, 0.45, 1.35]) { const R = r + 0.42; horn(tx + Math.sin(a) * R, 9.98, tz + Math.cos(a) * R, a, 0.95); K.box(tx + Math.sin(a) * (r + 0.1), 9.98, tz + Math.cos(a) * (r + 0.1), 0.07, 0.07, 0.07, '#5a5f63', ''); }
  // flood light on a bracket beside the tower
  K.box(1.7, TOP - 0.35, zF + 0.35, 0.05, 0.05, 0.7, '#4a4f55', ''); K.box(1.7, TOP - 0.45, zF + 0.72, 0.34, 0.2, 0.16, '#3a3f45', ''); K.pic('white', 0, 0, 0, 1.7, TOP - 0.45, 0.28, 0.14, zF + 0.81, 1.8);

  // ---- windows with white pointed hoods on both long sides ----
  // a pointed arch: points from the left foot over the tip to the right foot
  const arch = (w, h, n = 8) => { const p = []; for (let i = 0; i <= n; i++) { const t = i / n, a = t * 1.15; p.push([-w / 2 * (Math.cos(a) - Math.cos(1.15)) / (1 - Math.cos(1.15)), h * Math.sin(a) / Math.sin(1.15)]); } return [...p, ...p.slice(0, -1).reverse().map(([x, y]) => [-x, y])]; };
  const onSide = (s, u, y, o) => [s > 0 ? xE + o : xW - o, y, s > 0 ? -u : u];   // u runs left to right as seen from outside
  const hood = (s, u, y, w, h, out) => { const O = arch(w + 0.34, h + 0.26), I = arch(w, h); for (let i = 0; i < O.length - 1; i++) { const a = O[i], b = O[i + 1], c = I[i], d = I[i + 1], P = (p, o) => onSide(s, u + p[0], y + p[1], o); face([P(c, out), P(d, out), P(b, out), P(a, out)].reverse(), WHITE); face([P(a, out), P(b, out), P(b, 0), P(a, 0)].reverse(), WHITE); face([P(d, out), P(c, out), P(c, 0), P(d, 0)].reverse(), '#dcd6c9'); }
    for (const k of [0, O.length - 1]) { const a = O[k], c = I[k], q = [onSide(s, u + a[0], y, 0), onSide(s, u + c[0], y, 0), onSide(s, u + c[0], y, out), onSide(s, u + a[0], y, out)]; face(k ? q.reverse() : q, '#dcd6c9'); } };
  const pic = (n, s, u, y, w, h, o, lit = 0, col) => K.pic(n, s > 0 ? 1 : 3, 0, 0, u, y, w, h, (s > 0 ? xE : -xW) + o, lit, col);
  const bx = (s, u, y, o, sx, sy, so, col) => { const p = onSide(s, u, y, o); K.box(p[0], p[1], p[2], so, sy, sx, col, ''); };
  const DOORU = 1.5, lower = (s, us) => { for (const u of us) { pic('hshutg', s, u, 2.05, 1.25, 1.75, 0.02); for (const k of [-1, 1]) bx(s, u + k * 0.66, 2.05, 0.04, 0.09, 1.9, 0.14, '#6a4a34'); bx(s, u, 1.13, 0.06, 1.5, 0.08, 0.2, WHITE); pic('mfan', s, u, 3.42, 1.2, 0.95, 0.03, 1.2); hood(s, u, 2.98, 1.5, 1.15, 0.72); } };
  lower(1, [-3.6, 4.2]); lower(-1, [-6.3, -3.0, 0.4]);
  // the door into the prayer hall, in the passage
  pic('mdoor2', 1, DOORU - 0.9, 1.56, 1.9, 2.4, 0.03); for (const k of [-1, 1]) bx(1, DOORU - 0.9 + k * 1.0, 1.56, 0.05, 0.12, 2.5, 0.16, '#5a3018'); pic('mfan', 1, DOORU - 0.9, 3.42, 1.5, 1.0, 0.03, 1.3); hood(1, DOORU - 0.9, 2.95, 1.9, 1.3, 0.95); bx(1, DOORU - 0.9, y0 + 0.08, 0.35, 2.4, 0.14, 0.7, '#c9c4b8');
  // shoes left by the door
  for (let i = 0; i < 9; i++) { const u = DOORU - 2.1 + i * 0.27 + (i % 2) * 0.05, o = 0.95 + (i % 3) * 0.16; for (const k of [0, 0.11]) bx(1, u + k, y0 + 0.04, o + k * 0.3, 0.085, 0.045, 0.25, ['#3a2a20', '#1f2430', '#7a4a2a', '#5a5f63', '#8a2f2a'][i % 5]); }
  // upper floor: windows with small box shades, a balcony with a wooden door
  const shade = (s, u, y, w, up0) => { const X = s > 0 ? xE : xU, sg = s > 0 ? 1 : -1; K.box(X + sg * 0.34, y, s > 0 ? -u : u, 0.68, 0.1, w, WHITE, ''); K.box(X + sg * 0.68, y + 0.02, s > 0 ? -u : u, 0.06, 0.2, w + 0.06, MAROON, ''); for (const k of [-1, 1]) K.box(X + sg * 0.34, y + 0.02, (s > 0 ? -u : u) + k * (w / 2), 0.7, 0.2, 0.06, MAROON, ''); };
  const upW = (s, u) => { K.pic('win2', s > 0 ? 1 : 3, 0, 0, u, 6.15, 1.3, 1.25, (s > 0 ? xE : -xU) + 0.02, 0.9); K.box(s > 0 ? xE + 0.03 : xU - 0.03, 5.5, s > 0 ? -u : u, 0.12, 0.07, 1.44, WHITE, ''); shade(s, u, 6.98, 1.75); };
  upW(1, -3.4); upW(1, 4.6); upW(-1, -5.2); upW(-1, 2.4);
  { const u = 0.6, z = -u; K.pic('door2', 1, 0, 0, u, 5.5, 1.0, 2.1, xE + 0.02); shade(1, u, 6.98, 1.7); K.box(xE + 0.55, b1 + 0.12, z, 1.1, 0.16, 2.6, WHITE, ''); K.box(xE + 1.06, b1 + 0.62, z, 0.1, 0.9, 2.6, CREAM, ''); for (const k of [-1, 1]) K.box(xE + 0.55, b1 + 0.62, z + k * 1.25, 1.06, 0.9, 0.1, CREAM, ''); K.box(xE + 0.55, b1 + 1.09, z, 1.2, 0.07, 2.7, MAROON, ''); K.box(xE + 0.5, b1 + 1.1, z, 0.98, 0.09, 2.42, CREAM, ''); }

  // ---- the slanted arch over the passage ----
  { const z0 = 3.0, z1 = 3.9, O = [[xE, 5.75], [5.35, 5.75], [7.05, 4.35], [8.1, 4.35], [8.1, y0]], I = [[xE, 4.55], [5.1, 4.55], [6.95, 2.95], [6.95, 2.94], [6.95, y0]];
    for (let i = 0; i < 4; i++) { const a = O[i], b = O[i + 1], c = I[i], d = I[i + 1], P = (p, z) => [p[0], p[1], z]; face([P(c, z1), P(d, z1), P(b, z1), P(a, z1)], CREAM); face([P(d, z0), P(c, z0), P(a, z0), P(b, z0)], CREAM); face([P(a, z1), P(b, z1), P(b, z0), P(a, z0)], CREAM); if (Math.hypot(c[0] - d[0], c[1] - d[1]) > 0.1) face([P(d, z1), P(c, z1), P(c, z0), P(d, z0)], '#dcc7ae'); }
    K.box(4.66, 5.8, 3.45, 1.4, 0.12, 1.02, MAROON, ''); K.box(7.58, 4.4, 3.45, 1.1, 0.12, 1.02, MAROON, ''); K.box(7.52, 1.5, 3.45, 1.2, 0.1, 0.96, MAROON, ''); solid(7.5, 3.45, 1.25, 0.95, 3); }
  // ---- wash place and store room at the end of the passage ----
  { const c = 6.05, w = 3.9, z = -5.9; wall([4.1, z], [8.0, z], y0, 3.3, CREAM); wall([8.0, z], [8.0, -8.0], y0, 3.3, CREAM); wall([8.0, -8.0], [4.1, -8.0], y0, 3.3, CREAM); K.plane([[4.1, 3.3, z], [8.0, 3.3, z], [8.0, 3.3, -8.0], [4.1, 3.3, -8.0]], 2, '#b4ab9d', 0.4); K.box(c, 3.36, z, w + 0.1, 0.22, 0.16, MAROON, ''); K.pic('white', 0, 0, 0, 5.0, 1.45, 0.95, 2.15, z + 0.02, 0, '#1c1a19'); for (const k of [-0.52, 0.52]) K.box(5.0 + k, 1.45, z + 0.03, 0.08, 2.2, 0.1, '#6a4a34', ''); K.plane([[4.1, 2.62, z + 1.0], [6.0, 2.62, z + 1.0], [6.0, 2.9, z], [4.1, 2.9, z]], 1, '#8d969c', 0.3); K.box(5.0, y0 + 0.07, z + 0.3, 1.4, 0.14, 0.6, TILE);
    // a low tiled trough with taps and small seats along the side wall
    K.box(7.72, y0 + 0.55, -3.6, 0.12, 1.1, 3.6, '#cfe0dc'); K.box(7.45, y0 + 0.12, -3.6, 0.5, 0.24, 3.6, '#b9cfca'); K.box(7.45, y0 + 0.235, -3.6, 0.36, 0.02, 3.4, '#7fa7a8', ''); for (let i = 0; i < 5; i++) { const q = -5.0 + i * 0.7; K.box(7.6, y0 + 0.8, q, 0.14, 0.05, 0.05, '#d5dadd', ''); K.box(7.53, y0 + 0.74, q, 0.04, 0.12, 0.04, '#d5dadd', ''); K.box(6.95, y0 + 0.16, q, 0.34, 0.32, 0.36, '#d9d2c2'); } solid(6.05, -6.95, 3.9, 2.1, 2.4); solid(7.4, -3.6, 0.7, 3.6, 0); }
  // ---- outside staircase on the far side, up to the lower roof ----
  { const x0 = -7.35, x1 = -6.2, n = 18, zs = 2.6, ze = -3.6, H = b1 + 0.05 - y0, c = (x0 + x1) / 2; for (let i = 0; i < n; i++) { const y = y0 + (i + 1) * H / n, z = zs + (ze - zs) * (i + 0.5) / n; K.box(c, y - 0.09, z, x1 - x0, 0.18, (zs - ze) / n + 0.03, '#d9d5ca', ''); }
    for (const x of [x0 - 0.06, x1 + 0.06]) for (const s of [-1, 1]) { const X = x + s * 0.07, q = [[X, y0, zs + 0.35], [X, y0 + H - 0.35, ze], [X, y0 + H + 0.75, ze], [X, y0 + 0.75, zs + 0.35]]; face(s > 0 ? q : [q[1], q[0], q[3], q[2]], CREAM); }
    for (const x of [x0 - 0.06, x1 + 0.06]) { face([[x - 0.07, y0 + 0.75, zs + 0.35], [x + 0.07, y0 + 0.75, zs + 0.35], [x + 0.07, y0 + H + 0.75, ze], [x - 0.07, y0 + H + 0.75, ze]], WHITE); face([[x - 0.07, y0, zs + 0.35], [x + 0.07, y0, zs + 0.35], [x + 0.07, y0 + 0.75, zs + 0.35], [x - 0.07, y0 + 0.75, zs + 0.35]], WHITE); }
    K.box(-6.4, b1 - 0.04, ze - 0.75, 2.0, 0.18, 1.5, '#cfc9bc', ''); K.box(-7.38, b1 + 0.45, ze - 0.75, 0.12, 0.85, 1.5, CREAM, ''); K.box(-6.4, b1 + 0.45, ze - 1.46, 2.0, 0.85, 0.12, CREAM, ''); K.box(-7.3, (y0 + b1) / 2, ze - 1.3, 0.3, b1 - y0 - 0.1, 0.3, CREAM); face([[x0 - 0.1, y0 + H - 0.4, ze], [x1 + 0.1, y0 + H - 0.4, ze], [x1 + 0.1, y0, zs + 0.3], [x0 - 0.1, y0, zs + 0.3]], '#cbc3b4'); solid(c, (zs + 0.35 + ze - 1.5) / 2, 1.5, zs + 0.35 - ze + 1.5, 2.5); }
  solid((xW + xE) / 2, (zF + zB) / 2, xE - xW, zF - zB, TOP); solid(tx, tz + r / 2, 2.4, r, TOP);

  // ---- compound wall: pointed arch panels between pillars on the street side ----
  const pillar = (x, z, h = 2.05) => { K.box(x, y0 + h / 2, z, 0.44, h, 0.44, CREAM); K.box(x, y0 + h + 0.06, z, 0.58, 0.13, 0.58, MAROON, ''); }, wh = 1.62;
  const G0 = GATE - 1.98, px = [-8.1, -6.1, -3.0, 0.1, G0]; for (const x of [...px, 8.1]) pillar(x, FRONT, x === G0 || x === 8.1 ? 2.35 : 2.05);
  for (let i = 1; i < 4; i++) { const a = px[i] + 0.22, b = px[i + 1] - 0.22, w = b - a, c = (a + b) / 2, last = i === 3; K.box(c, y0 + wh / 2, FRONT, w, wh, 0.18, WHITE); K.box(c, y0 + wh + 0.05, FRONT, w, 0.1, 0.28, MAROON, ''); const n = last ? 2 : 4, pw = last ? 1.3 : w; for (let k = 0; k < n; k++) for (const s of [0, 2]) { const x = last ? a + (k + 0.5) * pw / n : a + (k + 0.5) * pw / n; K.pic('marchp', s, 0, 0, s ? -x : x, y0 + 0.76, pw / n * 0.96, 1.42, s ? -FRONT + 0.1 : FRONT + 0.1); } }
  // side and back walls, plain
  const plain = (ax, az, bx2, bz, h = 1.62) => { const w = Math.abs(bx2 - ax) || 0.18, d = Math.abs(bz - az) || 0.18, cx = (ax + bx2) / 2, cz = (az + bz) / 2; K.box(cx, y0 + h / 2, cz, w, h, d, CREAM); K.box(cx, y0 + h + 0.05, cz, w + 0.08, 0.1, d + 0.08, MAROON, ''); solid(cx, cz, Math.max(0.3, w), Math.max(0.3, d), 0); };
  plain(-8.15, FRONT, -8.15, -7.95); plain(8.15, FRONT, 8.15, -7.95); plain(-8.15, -7.95, 8.15, -7.95); for (const z of [2.9, -2.5, -7.9]) { pillar(8.15, z, 1.8); pillar(-8.15, z, 1.8); }
  solid((px[0] + px[4]) / 2, FRONT, px[4] - px[0] + 0.3, 0.4, 0);

  // ---- iron gates: open scroll work above, green, white and black below ----
  const pos = [], uv = [], leaf = (hx, hz, ang, w, rise) => { // hinge, direction the leaf points to, width, extra height at the free end
    const d = [Math.sin(ang), Math.cos(ang)], at = (u, o = 0) => [hx + d[0] * u + d[1] * o, hz + d[1] * u - d[0] * o], bar = (u, y, wd, h, col, t = 0.05) => { const [x, z] = at(u); if (Math.abs(d[0]) > 0.7) K.box(x, y, z, wd, h, t, col, ''); else K.box(x, y, z, t, h, wd, col, ''); };
    const g0 = y0 + 0.1, top = (u) => g0 + 1.72 + rise * (0.5 - 0.5 * Math.cos(u / w * Math.PI)); bar(w / 2, g0 + 0.18, w, 0.32, '#17181a'); bar(w / 2, g0 + 0.48, w, 0.28, '#e9e6de', 0.045); bar(w / 2, g0 + 0.76, w, 0.28, '#1f5638', 0.045); for (const y of [g0 + 0.02, g0 + 0.92]) bar(w / 2, y, w, 0.05, '#141414', 0.07); for (const u of [0.03, w - 0.03]) bar(u, (g0 + top(u)) / 2, 0.06, top(u) - g0, '#141414', 0.07);
    const n = Math.round(w / 0.3), m = 10; for (let k = 1; k < n; k++) bar(k * w / n, (g0 + 0.92 + top(k * w / n)) / 2, 0.022, top(k * w / n) - g0 - 0.92, '#1a1a1a', 0.022); for (let k = 0; k < m; k++) { const u0 = k * w / m, u1 = u0 + w / m, a = at(u0), b = at(u1), y0a = top(u0), y1a = top(u1); for (const s of [1, -1]) { const o = 0.03 * s, p = [at(u0, o), at(u1, o)], q = [[p[0][0], y0a - 0.03, p[0][1]], [p[1][0], y1a - 0.03, p[1][1]], [p[1][0], y1a + 0.03, p[1][1]], [p[0][0], y0a + 0.03, p[0][1]]]; face(s < 0 ? q : [q[1], q[0], q[3], q[2]], '#141414'); } face([[...[at(u0, -0.03)].flat()], [...[at(u1, -0.03)].flat()], [...[at(u1, 0.03)].flat()], [...[at(u0, 0.03)].flat()]].map((p, i) => [p[0], (i === 0 || i === 3 ? y0a : y1a) + 0.03, p[1]]), '#1f1f1f'); void a; void b; }
    const c = Math.max(1, Math.round(w / 0.6)); for (let k = 0; k < c; k++) { const u0 = k * w / c, u1 = u0 + w / c, a = at(u0), b = at(u1), lo = g0 + 0.95, hA = top(u0) - 0.04, hB = top(u1) - 0.04, q = [K.P(a[0], lo, a[1]), K.P(b[0], lo, b[1]), K.P(b[0], hB, b[1]), K.P(a[0], hA, a[1])], t = [[0, 0], [1, 0], [1, 1], [0, 1]]; for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(...q[i]); uv.push(...t[i]); } }
    if (rise > 0) bar(w - 0.1, g0 + 1.2, 0.2, 0.42, '#c9a03a', 0.09); };
  const gw = 1.76; leaf(G0 + 0.24, FRONT, Math.PI / 2, gw, 0.42); leaf(7.86, FRONT - 0.02, Math.PI + 0.12, gw, 0.42); leaf(-7.86, FRONT, Math.PI / 2, 1.52, 0.2);
  solid(G0 + 0.24 + gw / 2, FRONT, gw, 0.3, 0); solid(7.75, FRONT - 0.9, 0.3, 1.7, 0);
  { const c = document.createElement('canvas'); c.width = 256; c.height = 384; const x = c.getContext('2d'), S = 128; x.lineCap = 'round'; for (const [col, lw, o] of [['#101010', 8, 0], ['#3c3c3c', 3, -1.5]]) { x.strokeStyle = col; x.lineWidth = lw; for (let i = 0; i < 2; i++) { const cx = i * S + S / 2 + o; for (let j = 0; j < 3; j++) { const y = j * S + o; for (const k of [-1, 1]) { x.beginPath(); x.moveTo(cx, y + 6); x.bezierCurveTo(cx + k * 62, y + 34, cx + k * 62, y + 94, cx, y + S - 6); x.stroke(); for (const q of [0, 1]) { x.beginPath(); x.arc(cx + k * 27, q ? y + S - 13 : y + 13, 11, 0, 7); x.stroke(); } } } } } for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) { const cx = i * S + S / 2, cy = Math.min(372, Math.max(12, j * S)); x.fillStyle = '#8a6a1c'; x.beginPath(); x.arc(cx, cy, 19, 0, 7); x.fill(); for (let q = 0; q < 6; q++) { x.fillStyle = '#d2a83e'; x.beginPath(); x.arc(cx + Math.cos(q * 1.047) * 10, cy + Math.sin(q * 1.047) * 10, 7, 0, 7); x.fill(); } x.fillStyle = '#f2d77a'; x.beginPath(); x.arc(cx, cy, 5, 0, 7); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.35, side: THREE.DoubleSide })); m.castShadow = true; m.userData.live = true; parent.add(m); }

  // ---- blackboard with the prayer times, written in chalk ----
  { const c = document.createElement('canvas'), w = 512, h = 416; c.width = w; c.height = h; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const TA = { ta: ['தொழுகை நேரம்', 'ஃபஜ்ர்', 'லுஹர்', 'அஸர்', 'மஃக்ரிப்', 'இஷா'], en: ['Prayer times', 'Fajr', 'Zuhr', 'Asr', 'Maghrib', 'Isha'] };
    paint(() => { const N = TA[boardLang()] || TA.en; x.fillStyle = '#4a2426'; x.fillRect(0, 0, w, h); x.fillStyle = '#1d211f'; x.fillRect(12, 12, w - 24, h - 24); for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(255,255,255,${0.008 + (i % 5) * 0.004})`; x.beginPath(); x.ellipse((i * 137) % w, (i * 89) % h, 90, 22, i, 0, 7); x.fill(); } x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillStyle = '#f4efd8'; x.font = `700 50px ${FACE}`; x.fillText(N[0], w / 2, 58, w - 60); x.fillRect(70, 92, w - 140, 3); PRAYER_TIMES.forEach(([, ti], i) => { const y = 134 + i * 56; x.font = `600 42px ${FACE}`; x.fillStyle = i % 2 ? '#fff' : '#ffe9a8'; x.textAlign = 'left'; x.fillText(N[i + 1], 48, y, 250); x.textAlign = 'right'; x.fillText(clock12(ti), w - 52, y); }); t.needsUpdate = true; });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 1.5), new THREE.MeshLambertMaterial({ map: t })), p = W(px[4] - 0.22 - 0.96, FRONT + 0.115); m.position.set(p[0], y0 + 0.8, p[1]); m.rotation.y = L.ry; m.userData.live = true; parent.add(m); }

  // the name: on the front panel, and painted on the lane side with green, white and black flags
  B.board(L.name, 2.56, 6.6, zF + 0.17, 2.5, 0.95, '#14573a', '#fff6d8');
  { const p = W(8.15 + 0.12, -0.2); B.wallBoard(L.name, p[0], y0 + 0.86, p[1], L.ry + Math.PI / 2, 4.2, 1.15, { bg: '#f1eee4', fg: '#175a38', line: '#175a38' }); for (const z of [-3.9 + 1.0, 2.9 - 0.42]) for (const [i, col] of ['#1f5638', '#e9e6de', '#17181a'].entries()) K.box(8.26, y0 + 1.2 - i * 0.3, z + (z < 0 ? -0.0 : 0), 0.03, 0.3, 0.62, col, ''); }
  // plants by the wall
  for (const [x, z] of [[-4.6, 7.4], [-2.2, 7.5], [1.9, 7.4], [3.2, 7.3]]) { K.turn(x, z, [[y0, 0.2], [y0 + 0.34, 0.27], [y0 + 0.36, 0.24]], '#a5583a', 9); for (let i = 0; i < 7; i++) { const a = i * 0.9; K.box(x + Math.cos(a) * 0.17, y0 + 0.55 + (i % 3) * 0.14, z + Math.sin(a) * 0.17, 0.24, 0.26, 0.24, ['#3f7a3a', '#4f8f45', '#2f6a34'][i % 3], ''); } }
  const street = W(GATE + 0.5, FRONT + 1.9), door = W(xE + 1.5, -(DOORU - 0.9)), wash = W(6.3, -3.6);
  return { spot: door, street, door, wash, ry: L.ry };
}
