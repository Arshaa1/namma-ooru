// The sounds of the village around you: vehicles going past, people at the school, the market and the fair, tools, water, and the azan near a masjid.
// Everything has a place. It is loud next to you, softer further away, and comes from the side it really is on.
import { LANDMARKS as L, FAC } from './mapdata.js?v=308';
import { audioCtx } from './audio.js?v=308';
import { secsSince, DAY_MINUTES } from './clock.js?v=308';

export const MASJIDS = ['masjid', 'jaami', 'midMasjid', 'noorMasjid', 'masjidRahman'].map((k) => L[k]);
export const AZAN = { near: 12, far: 45 };   // metres from the masjid: full voice, silence
export const azanGain = (x, z) => { let d = 1e9; for (const m of MASJIDS) d = Math.min(d, Math.hypot(x - m.x, z - m.z)); const k = Math.max(0, Math.min(1, (AZAN.far - d) / (AZAN.far - AZAN.near))); return k * k; };

export function createSoundscape({ prayers, hourNow }) {
  const spots = new Map(); let yaw = 0, me = { x: 0, z: 0 };
  // a voice with a place: gain -> filter -> pan -> bus
  function spot(key, make, x, z, vol, reach, o = {}) {
    const A = audioCtx(); if (!A) return null; const d = Math.hypot(x - me.x, z - me.z), k = Math.max(0, 1 - d / reach), g = vol * k * k; let s = spots.get(key);
    if (!s) { if (g < 0.004) return null; const C = A.ctx; s = { g: C.createGain(), f: C.createBiquadFilter(), p: C.createStereoPanner ? C.createStereoPanner() : null, src: null, v: 0 }; s.g.gain.value = 0; s.f.type = 'lowpass'; s.g.connect(s.f); if (s.p) { s.f.connect(s.p); s.p.connect(A[o.bus || 'sfx']); } else s.f.connect(A[o.bus || 'sfx']); spots.set(key, s); Promise.resolve(make(A, s)).then((q) => { if (s.dead) { try { q && q.stop(); } catch (_) {} return; } s.src = q; }); }
    s.want = g; s.seen = 1; s.f.frequency.value = (o.cut || 9000) * (0.25 + 0.75 * k); if (s.p) { const a = d < 0.5 ? 0 : (Math.cos(yaw) * (x - me.x) - Math.sin(yaw) * (z - me.z)) / d; s.p.pan.value += (Math.max(-0.8, Math.min(0.8, a * Math.min(1, d / 5) * 0.8)) - s.p.pan.value) * 0.2; }
    if (o.rate && s.src && s.src.playbackRate) s.src.playbackRate.value = o.rate; return s;
  }
  function kill(k, s) { s.dead = 1; try { s.src && s.src.stop && s.src.stop(); } catch (_) {} try { (s.more || []).forEach((q) => q.stop()); } catch (_) {} s.g.disconnect(); s.f.disconnect(); if (s.p) s.p.disconnect(); spots.delete(k); }
  const looped = (path) => (A, s) => A.load(path).then((b) => { if (!b) return null; const q = A.ctx.createBufferSource(); q.buffer = b; q.loop = true; q.connect(s.g); q.start(0, Math.random() * b.duration); return q; });
  // one engine recording, given the beat of each kind of vehicle
  const BEAT = { auto: [15, 0.55, 1.5], bike: [19, 0.4, 1.7], scooter: [24, 0.22, 1.9], bus: [8, 0.22, 0.62], lorry: [7, 0.28, 0.55], car: [0, 0, 1] };
  const engine = (kind) => (A, s) => A.load('vehicles/car_engine_loop.mp3').then((b) => { if (!b) return null; const C = A.ctx, q = C.createBufferSource(); q.buffer = b; q.loop = true; const [hz, dep] = BEAT[kind] || BEAT.car; if (hz) { const m = C.createGain(), o = C.createOscillator(), og = C.createGain(); m.gain.value = 1 - dep / 2; o.type = kind === 'auto' || kind === 'bike' ? 'square' : 'sine'; o.frequency.value = hz; og.gain.value = dep / 2; o.connect(og); og.connect(m.gain); o.start(); s.more = [o]; s.beat = o; q.connect(m); m.connect(s.g); } else q.connect(s.g); q.start(0, Math.random() * b.duration); return q; });

  // many people talking at once: soft syllables of many voices, no words
  const babble = {}; function murmur(A, kids) {
    const key = kids ? 'k' : 'g'; if (babble[key]) return babble[key]; const C = A.ctx, sr = 11025, n = sr * 7, b = C.createBuffer(1, n, sr), d = b.getChannelData(0);
    for (let v = 0; v < (kids ? 9 : 12); v++) { const f0 = kids ? 260 + Math.random() * 130 : v % 2 ? 105 + Math.random() * 45 : 185 + Math.random() * 55; let t = Math.random(); while (t < 6.8) { const talk = 0.8 + Math.random() * 1.6; for (let u = 0; u < talk;) { const len = 0.09 + Math.random() * 0.14, f = f0 * (0.88 + Math.random() * 0.3), F1 = (kids ? 520 : 380) + Math.random() * 420, F2 = (kids ? 1500 : 1050) + Math.random() * 900, s0 = Math.floor((t + u) * sr), m = Math.floor(len * sr), a = 0.03 + Math.random() * 0.03; for (let i = 0; i < m; i++) { const j = (s0 + i) % n, tt = i / sr, env = Math.sin(Math.PI * i / m) ** 0.8, ph = (tt * f * (1 + 0.02 * Math.sin(tt * 30))) % 1; const e = Math.exp(-ph * 7); d[j] += a * env * e * (Math.sin(6.283 * F1 * ph / f) + 0.5 * Math.sin(6.283 * F2 * ph / f)); } u += len + 0.02 + Math.random() * 0.05; } t += talk + 0.3 + Math.random() * 1.4; } }
    return babble[key] = b;
  }
  const people = (kids) => (A, s) => { const q = A.ctx.createBufferSource(); q.buffer = murmur(A, kids); q.loop = true; q.connect(s.g); q.start(0, Math.random() * 6); return q; };

  // single sounds with a place
  function hit(path, x, z, vol, reach, rate = 1) { const A = audioCtx(); if (!A) return; const d = Math.hypot(x - me.x, z - me.z), k = 1 - d / reach; if (k <= 0) return; A.load(path).then((b) => { if (!b) return; const C = A.ctx, q = C.createBufferSource(), g = C.createGain(); q.buffer = b; q.playbackRate.value = rate; g.gain.value = vol * k * k; q.connect(g); let o = g; if (C.createStereoPanner && d > 0.5) { o = C.createStereoPanner(); o.pan.value = Math.max(-0.8, Math.min(0.8, (Math.cos(yaw) * (x - me.x) - Math.sin(yaw) * (z - me.z)) / d)); g.connect(o); } o.connect(A.sfx); q.start(); }); }
  function ring(freqs, dur, vol, delay = 0) { const A = audioCtx(); if (!A || vol < 0.003) return; const C = A.ctx, t0 = C.currentTime + delay; freqs.forEach((f, i) => { const o = C.createOscillator(), g = C.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol / (1 + i), t0 + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur / (1 + i * 0.6)); o.connect(g); g.connect(A.sfx); o.start(t0); o.stop(t0 + dur + 0.05); }); }
  const fall = (x, z, r) => { const k = Math.max(0, 1 - Math.hypot(x - me.x, z - me.z) / r); return k * k; };

  // ---- the azan ---- it follows the real clock, so both phones hear the same moment; walk towards a masjid and it grows, walk away and it fades
  let az = null, azBuf, azOf = '', tried = false, rung = '';
  const LONG = DAY_MINUTES ? 105 : 540, now = () => { let q = null; for (const [n, p] of prayers) { const s = secsSince(p); if (s < LONG && (!q || s < q.s)) q = { n, s }; } return q; };   // the call has its real length, however fast the village day is
  function azan(gain, dt) {
    const A = audioCtx(), P = gain > 0.002 || az ? now() : null; if (!A) return 0;
    const file = P && (P.n === 'Fajr' ? 'ambience/adhan_fajr.mp3' : 'ambience/adhan.mp3'); if (P && !az && file !== azOf) { azOf = file; azBuf = undefined; tried = false; }   // Fajr has its own azan, with the line that belongs only to it
    if (P && !tried) { tried = true; A.load(file).then((b) => { if (file !== azOf) return; azBuf = b || null; if (!b) setTimeout(() => { tried = false; }, 9000); }); }
    if (P && azBuf === null && rung !== P.n && P.s < 60 && gain > 0.02) { rung = P.n; [392, 523, 659].forEach((f, i) => ring([f], 1.6, 0.12 * gain, i * 0.5)); }   // no recording in the folder: only a soft chime. We never imitate the azan
    if (P && azBuf && !az && P.s < azBuf.duration - 1) { const C = A.ctx; az = { n: P.n, g: C.createGain(), f: C.createBiquadFilter(), q: C.createBufferSource(), v: 0 }; az.g.gain.value = 0; az.f.type = 'lowpass'; az.q.buffer = azBuf; az.q.connect(az.f); az.f.connect(az.g); az.g.connect(A.out); az.q.start(0, P.s < 20 ? 0 : P.s); const me_ = az; az.q.onended = () => { if (az === me_) az = null; me_.g.disconnect(); }; }
    if (!az) return 0; az.v += (gain - az.v) * Math.min(1, dt * 1.6); az.g.gain.value = az.v * 0.9; az.f.frequency.value = 1400 + 7600 * az.v; if (gain < 0.002 && az.v < 0.003) { const q = az; az = null; q.q.onended = null; try { q.q.stop(); } catch (_) {} q.g.disconnect(); } return az ? az.v : 0;
  }

  let toolT = 3, bellKey = '', toolN = 0;
  function update(dt, c) {
    me = c; yaw = c.yaw || 0; for (const s of spots.values()) s.seen = 0;
    const quiet = azan(c.masjidIn ? 0.8 : c.inside ? 0 : azanGain(c.x, c.z), dt);
    if (!c.inside) {
      // the nearest three vehicles
      const near = []; for (const v of c.vehicles) { if (v.gone > 0 || v.mine) continue; const d = Math.hypot(v.x - c.x, v.z - c.z); if (d < 34 && v.kind !== 'cycle') near.push([d, v]); } near.sort((a, b) => a[0] - b[0]);
      near.slice(0, 3).forEach(([, v]) => { const big = v.kind === 'bus' || v.kind === 'lorry', sp = Math.min(1, (v.v || 0) / 7), b = BEAT[v.kind] || BEAT.car, rate = b[2] * (0.6 + sp * 0.55), s = spot('v' + v.id, engine(v.kind), v.x, v.z, (big ? 0.5 : v.kind === 'car' ? 0.26 : 0.34) * (0.45 + 0.55 * sp), big ? 34 : 25, { rate, cut: big ? 2600 : 6000 }); if (s && s.beat) s.beat.frequency.value = b[0] * (0.75 + sp * 0.6); });
      for (const v of c.vehicles) { v.honk = Math.max(0, (v.honk || 0) - dt); if (v.gone > 0 || v.mine || v.wait > 0 || v.v > 0.4 || v.honk > 0) continue; const dx = c.x - v.x, dz = c.z - v.z, d = Math.hypot(dx, dz); if (d < v.len / 2 + 3.2 && (dx * v.hx + dz * v.hz) / (d || 1) > 0.8) { v.askT = (v.askT || 0) + dt; if (v.askT > 1.2) { v.askT = 0; v.honk = 9; if (v.kind === 'cycle') { ring([2350, 3520], 0.5, 0.09); ring([2350, 3520], 0.6, 0.09, 0.17); } else hit('vehicles/car_horn.mp3', v.x, v.z, 0.3, 30, { bus: 0.72, lorry: 0.68, auto: 1.35, bike: 1.45, scooter: 1.5 }[v.kind] || 1); } } else v.askT = 0; }
      // people
      const h = c.hour, wk = c.dow, school = wk !== 0 && wk !== 6 && h >= 9 && h < 16, brk = school && ((h >= 11 && h < 11.4) || (h >= 12.75 && h < 13.6)); spot('kidsP', people(true), L.primary.x, L.primary.z, school ? (brk ? 0.5 : 0.16) : 0, 48, { bus: 'amb', cut: 5000 }); spot('kidsG', people(true), L.girls.x, L.girls.z, school ? (brk ? 0.45 : 0.14) : 0, 48, { bus: 'amb', cut: 5000 }); spot('kidsPark', people(true), FAC.play[0], FAC.play[1], h >= 16 && h < 19 ? 0.3 : 0, 34, { bus: 'amb', cut: 5000 });
      spot('fount', looped('house/shower_running.mp3'), L.chowk.x, L.chowk.z, 0.3, 17, { bus: 'amb', cut: 4200 });
      const day = h >= 6.5 && h < 21.5; spot('busSt', people(false), L.busStation.x, L.busStation.z, day ? 0.32 : 0, 36, { bus: 'amb', cut: 3800 }); spot('sangam', people(false), L.meenavar.x, L.meenavar.z, h >= 5.5 && h < 11 ? 0.34 : 0, 34, { bus: 'amb', cut: 3800 }); spot('hotel', people(false), L.hotel.x, L.hotel.z, (h >= 7 && h < 10) || (h >= 12 && h < 15) || (h >= 18.5 && h < 22) ? 0.26 : 0, 24, { bus: 'amb', cut: 3500 }); if (c.market) spot('market', people(false), c.market.x, c.market.z, 0.4, 36, { bus: 'amb', cut: 4000 });
      if (c.fair) { spot('fairP', people(false), L.fair.x + 8, L.fair.z - 6, 0.45, 60, { bus: 'amb', cut: 4200 }); spot('fairK', people(true), L.fair.x - 6, L.fair.z + 2, 0.4, 52, { bus: 'amb', cut: 5200 }); }
      if (school) { const k = [9, 11, 12.75, 13.6].find((t) => secsSince(t) < (DAY_MINUTES ? 5 : 72)); if (k && bellKey !== k + ':' + wk) { bellKey = k + ':' + wk; const g = Math.max(fall(L.primary.x, L.primary.z, 90), fall(L.girls.x, L.girls.z, 90)); for (let i = 0; i < 6; i++) ring([880, 2210, 3480], 0.9, 0.2 * g, i * 0.38); } }
      // carpenters at the builder's and the furniture shop
      toolT -= dt; if (toolT <= 0) { toolT = toolN % 5 === 4 ? 4 + Math.random() * 7 : 0.42; toolN++; if (h >= 8.5 && h < 18 && wk !== 5) for (const p of [FAC.builder, FAC.furniture]) hit('impacts/wood_light.mp3', p[0], p[1], 0.4, 32, 0.8 + Math.random() * 0.12); }
    }
    for (const [k, s] of [...spots]) { if (!s.seen) s.want = 0; s.v += ((s.want || 0) * (1 - quiet * 0.75) - s.v) * Math.min(1, dt * 3); s.g.gain.value = s.v; if (s.v < 0.002 && !(s.want > 0)) kill(k, s); }
    return quiet;
  }
  return { update, peek: () => ({ spots: [...spots].map(([k, s]) => [k, +s.v.toFixed(3), s.p ? +s.p.pan.value.toFixed(2) : 0]), azan: az ? +az.v.toFixed(2) : 0, azOf, buf: azBuf ? 1 : azBuf }), babbleFor: (kids) => murmur(audioCtx(), kids) };
}
