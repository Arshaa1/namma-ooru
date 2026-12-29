// Small daily work around the streets: women and men who sweep in front of their door in the morning and before sunset, and people who carry water home from the well.
import { randomPerson } from './people.js?v=278';
import { setCarry } from './carry.js?v=278';
import { NOOKS } from './nooks.js?v=278';
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const rng = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const SWEEP = [[5.6, 8.8], [16, 18]], WATER = [[6, 9.4], [15.6, 18.2]], on = (T, h) => T.some(([a, b]) => h >= a && h < b);
const SAY = { sweep: ['A clean yard brings a good morning.', 'Careful, dust! Come this side.', 'These leaves, every single day...', 'Assalamu alaikum! I am almost done here.'], water: ['One more pot and the drum is full.', 'Slowly, slowly, or it spills.', 'The well water is cool this morning.'] };
export function createChores({ crowd, V, state, hour, rain, day, free, speak }) {
  const L = V.houseList, at = (h, x, z) => [h.x + x * Math.cos(h.ry) + z * Math.sin(h.ry), h.z - x * Math.sin(h.ry) + z * Math.cos(h.ry)];
  // yards wide enough to stand in, with the door spot and the places swept one after the other
  const yards = L.map((h, i) => ({ h, i })).filter(({ h, i }) => !h.lane && h.front >= 1 && h.type !== 5);
  const plan = (y) => { if (y.spots) return y.spots; const h = y.h, z = h.d / 2 + Math.min(1.5, h.front - 0.25), S = []; for (let k = 0; k < 6; k++) { const p = at(h, (-0.36 + k * 0.144) * h.w, z + (k % 2) * 0.12); if (free(p[0], p[1])) S.push(p); } return (y.spots = S.length >= 3 ? S : []); };
  const make = (k, prop) => { const c = crowd.add(randomPerson(rng(6100 + k * 97), k % 4 === 3 ? 'elder' : 'adult', k % 5 === 4 ? 'm' : 'f'), { x: 0, z: 0, fixed: true, fs: 0 }); c.av.group.visible = false; c.off = true; c.prop = prop; c.tick = null; return c; };
  const turn = (c, a, dt) => { const g = c.av.group; let d = a - g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); g.rotation.y += d * Math.min(1, dt * 5); return Math.abs(d); };
  const step = (c, x, z, v, dt) => { const p = c.av.group.position, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < 0.08) { c.fs = 0; return true; } const off = turn(c, Math.atan2(dx, dz), dt), m = Math.min(d, v * dt * Math.max(0.1, Math.cos(Math.min(1.5, off)))); p.x += dx / d * m; p.z += dz / d * m; c.fs = 0.4; return false; };
  const sweepers = [0, 1, 2, 3].map((k) => { const c = make(k, 'broom'); c.tick = (dt) => { const y = c.yard; if (!y) return; c.t -= dt;
    if (c.t > 0) { turn(c, y.h.ry + (c.k % 2 ? 0.5 : -0.5), dt); if (c.av.pose !== 'sweep') c.av.setPose('sweep'); return; }
    if (c.av.pose) { c.av.setPose(null); const n = y.spots.length; if (c.k + c.dir >= n || c.k + c.dir < 0) c.dir *= -1; c.k += c.dir; } const q = y.spots[c.k]; if (step(c, q[0], q[1], 0.7, dt)) c.t = 4 + hash(c.k, y.i) * 4; }; return c; });
  // the way home from the well: looked for once, a little per frame, round houses and trees
  const W = [NOOKS.well.x, NOOKS.well.z], CELL = 1.25, RAD = 104; let trips = null, bfs = null; const key = (i, j) => i * 1000 + j, pos = (i, j) => [W[0] + i * CELL, W[1] + j * CELL];
  const line = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / 0.35); for (let i = 0; i <= n; i++) if (!free(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
  const look = () => { if (!bfs) { bfs = { q: [], from: new Map(), at: 0, doors: [] }; for (let a = 0; a < 16; a++) { const i = Math.round(Math.cos(a * 0.3927) * 2.6 / CELL), j = Math.round(Math.sin(a * 0.3927) * 2.6 / CELL); if (!bfs.from.has(key(i, j)) && free(...pos(i, j))) { bfs.from.set(key(i, j), null); bfs.q.push([i, j]); } }
      bfs.homes = L.filter((h) => h.type !== 5 && Math.hypot(h.x - W[0], h.z - W[1]) < RAD - 8).map((h) => ({ h, e: at(h, h.w * h.door, h.d / 2 + 0.75) })).filter((o) => free(...o.e)); }
    for (let n = 0; n < 10 && bfs.at < bfs.q.length; n++) { const c = bfs.q[bfs.at++], p = pos(...c); for (const o of bfs.homes) if (!o.c && Math.abs(o.e[0] - p[0]) < CELL && Math.abs(o.e[1] - p[1]) < CELL && line(p, o.e)) { o.c = c; if (hash(o.e[0], o.e[1]) < 0.5 && bfs.doors.every((q) => Math.hypot(q.e[0] - o.e[0], q.e[1] - o.e[1]) > 9)) bfs.doors.push(o); }
      if (bfs.doors.length >= 3) break; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = c[0] + a, j = c[1] + b, k = key(i, j); if (bfs.from.has(k) || Math.hypot(i, j) * CELL > RAD) continue; const q = pos(i, j); if (Math.hypot(q[0] - W[0], q[1] - W[1]) < 2.4 || !free(...q)) continue; bfs.from.set(k, c); bfs.q.push([i, j]); } }
    if (bfs.doors.length < 3 && bfs.at < bfs.q.length) return; trips = bfs.doors.map((o) => { const R = [o.e]; for (let c = o.c; c; c = bfs.from.get(key(...c))) R.push(pos(...c)); R.reverse(); const P = [R[0]]; let i = 0; while (i < R.length - 1) { let k = Math.min(R.length - 1, i + 14); while (k > i + 1 && !line(R[i], R[k])) k--; P.push(R[k]); i = k; } return { h: o.h, P }; }); bfs = null; };
  const carriers = [0, 1, 2].map((k) => { const c = make(10 + k, 'kudam'); c.tick = (dt) => { const T = c.trip; if (!T) return; c.t -= dt; if (c.t > 0) { c.fs = 0; return; } const q = T.P[c.k]; if (!step(c, q[0], q[1], c.full ? 0.85 : 1.1, dt)) return;
      if (c.full && c.k === T.P.length - 1) { c.full = false; c.inside = 9 + k * 2; c.off = true; } else if (!c.full && c.k === 0) { c.full = true; c.t = 7; c.k = 1; } else c.k += c.full ? 1 : -1; }; return c; });
  let T = 0, S = 12, seek = false; const near = (p, r) => Math.hypot(p.x - state.x, p.z - state.z) < r;
  function update(dt, inside) {
    for (const c of carriers) if (c.inside > 0) { c.inside -= dt; if (c.inside <= 0) { c.k = c.trip.P.length - 2; } }
    if (seek && !trips) look(); if ((T -= dt) > 0) return; T = 0.7; const h = hour(), wet = rain(), D = day();
    if (!on(SWEEP, h) || wet) sweepers.forEach((c) => { if (!c.off) { c.off = true; c.yard = null; } });
    else for (const c of sweepers) { if (c.yard && near(c.yard.h, 62)) continue; if (c.yard) { c.yard = null; c.off = true; } let best = null, bd = 48; for (const y of yards) { const d = Math.hypot(y.h.x - state.x, y.h.z - state.z); if (d < 9 || d > bd || hash(y.i, D * 7 + (h > 12 ? 1 : 0)) > 0.6 || sweepers.some((o) => o.yard === y || (o.yard && Math.hypot(o.yard.h.x - y.h.x, o.yard.h.z - y.h.z) < 15)) || !plan(y).length) continue; best = y; bd = d; }
      if (best) { c.yard = best; c.k = 0; c.dir = 1; c.t = 3; const p = best.spots[0]; c.av.group.position.set(p[0], V.groundY(p[0], p[1]) || 0, p[1]); c.av.group.rotation.y = best.h.ry; setCarry(c.av, 'broom'); c.off = false; } }
    const work = on(WATER, h) && !wet && near(NOOKS.well, 95); seek = work && !trips;
    carriers.forEach((c, k) => { if (!work || !trips || !trips[k]) { c.off = true; c.trip = null; c.inside = 0; return; } if (!c.trip) { c.trip = trips[k]; c.k = k % 2 ? c.trip.P.length - 2 : 1; c.full = !(k % 2); c.t = k * 7; const p = c.trip.P[k % 2 ? c.trip.P.length - 1 : 0]; c.av.group.position.set(p[0], 0, p[1]); setCarry(c.av, 'kudam'); } c.off = c.inside > 0; });
    if ((S -= 0.7) > 0 || inside) return; const q = [...sweepers, ...carriers].filter((c) => !c.off && c.av.group.visible && near(c.av.group.position, 7)); if (q.length) { S = 16; const c = q[Math.floor(Math.random() * q.length)], a = SAY[c.yard ? 'sweep' : 'water']; speak(c.av.group, a[Math.floor(Math.random() * a.length)], 4000); }
  }
  return { free, plan, update, sweepers, carriers, look, get trips() { return trips; }, yards };
}
