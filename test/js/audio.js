// Sound: ambience by place and time, footsteps by surface, engine, music, UI and pet sounds (Web Audio).
const A = './audio/';
let ctx = null, master = null, musicBus = null, ambBus = null, sfxBus = null, muted = localStorage.getItem('namma.mute') === '1';
const bufs = new Map(), loops = new Map();
const VOL = Object.assign({ master: 0.9, music: 0.6, amb: 1, sfx: 1 }, JSON.parse(localStorage.getItem('namma.vol') || '{}'));
function applyVol() { if (!ctx) return; master.gain.value = muted ? 0 : VOL.master; musicBus.gain.value = VOL.music; ambBus.gain.value = VOL.amb; sfxBus.gain.value = VOL.sfx; }
export const getVol = () => ({ ...VOL });
export function setVol(k, v) { VOL[k] = v; localStorage.setItem('namma.vol', JSON.stringify(VOL)); applyVol(); }

function init() {
  if (ctx) { if (ctx.state !== 'running') { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); } return; }   // after a call or a locked phone the sound wakes up again
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ctx = new AC(); master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9; master.connect(ctx.destination);
  musicBus = ctx.createGain(); ambBus = ctx.createGain(); sfxBus = ctx.createGain(); [musicBus, ambBus, sfxBus].forEach((b) => b.connect(master)); applyVol();
}
['pointerdown', 'keydown', 'touchend', 'click'].forEach((e) => window.addEventListener(e, init, { passive: true }));
// nothing plays on while the game is in the background
document.addEventListener('visibilitychange', () => { if (!ctx) return; const p = document.hidden ? ctx.suspend() : ctx.resume(); if (p && p.catch) p.catch(() => {}); });
// a soft tap for every button, except the stick and the ones held down
document.addEventListener('click', (e) => { const b = e.target && e.target.closest && e.target.closest('button'); if (b && !b.disabled && b.id !== 'joyLock' && b.id !== 'hornBtn') play('ui/click_soft.mp3', 0.3); }, true);

function load(path) {
  if (bufs.has(path)) return bufs.get(path);
  const p = fetch(A + path).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((b) => new Promise((res, rej) => ctx.decodeAudioData(b, res, rej))).catch(() => { setTimeout(() => bufs.delete(path), 8000); return null; });   // no network for a moment: try again later
  bufs.set(path, p); return p;
}

export function play(path, vol = 0.6, rate = 1) {
  if (!ctx || muted) return;
  load(path).then((buf) => { if (!buf) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); g.connect(sfxBus); s.start(); });
}
export function playRand(paths, vol, rate) { play(paths[Math.floor(Math.random() * paths.length)], vol, rate * (0.94 + Math.random() * 0.12) || 1); }

// looped sound that fades towards a target volume (0 = silent, source stopped after fade)
function loop(key, path, target, rate = 1, bus = null) {
  if (!ctx) return;
  let l = loops.get(key);
  if (!l) {
    if (target <= 0.002) return;
    l = { g: ctx.createGain(), src: null, vol: 0, path }; l.g.gain.value = 0; l.g.connect(bus || ambBus); loops.set(key, l);
    load(path).then((buf) => { if (!buf || l.dead) return; const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(l.g); s.start(); l.src = s; });
  } else if (!l.src && target > 0.002 && !bufs.has(path)) { l.dead = true; loops.delete(key); return; }
  l.target = target; if (l.src) l.src.playbackRate.value = rate; l.rate = rate;
}
function tickLoops(dt) {
  for (const [k, l] of loops) {
    l.vol += ((l.target || 0) - l.vol) * Math.min(1, dt * 2.2); l.g.gain.value = l.vol;
    if (l.src && l.rate) l.src.playbackRate.value = l.rate;
    if ((l.target || 0) <= 0.002 && l.vol < 0.003) { l.dead = true; try { l.src && l.src.stop(); } catch (e) {} l.g.disconnect(); loops.delete(k); }
    l.target = 0;      // must be re-asserted every frame, so places and actions we left fall silent by themselves
  }
}

let rainG = null;
function rainSound(v) {
  if (!ctx) return;
  if (!rainG) {
    const len = ctx.sampleRate * 2, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = 0.5; rainG = ctx.createGain(); rainG.gain.value = 0; s.connect(f); f.connect(rainG); rainG.connect(ambBus); s.start();
  }
  rainG.gain.value += (v * 0.16 - rainG.gain.value) * 0.05;
}
const near = (x, z, cx, cz, r) => Math.max(0, 1 - Math.hypot(x - cx, z - cz) / r);
// what the feet sound like: file, how many, volume, pitch
const STEP = { wood: ['wood', 3, 0.32, 1], floor: ['tile', 3, 0.34, 1], mat: ['carpet', 2, 0.4, 0.95], road: ['tile', 3, 0.26, 0.72], sand: ['carpet', 2, 0.42, 0.7], grass: ['grass', 3, 0.28, 1] };
// the sound of what your hands are doing
const DOING = [[/^(Washing|Bathing)/, 'house/shower_running.mp3', 0.3], [/^Watering/, 'house/shower_running.mp3', 0.2], [/^(Fishing|Throwing the net)/, 'ambience/water_lapping.mp3', 0.45], [/^Roasting|by the fire/, 'ambience/fire_crackle.mp3', 0.5]];
let stepT = 0, lastCoins = null, doing = '', doT = 0;
// a short breath of noise: cloth, paper, a brush, a broom, a bite, a splash
let noise = null; function puff(freq, dur, vol, o = {}) {
  if (!ctx || muted) return; if (!noise) { const n = ctx.sampleRate, d = (noise = ctx.createBuffer(1, n, n)).getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
  const t0 = ctx.currentTime + (o.at || 0), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.Q.value = o.q || 0.8; f.frequency.setValueAtTime(freq, t0); f.frequency.linearRampToValueAtTime(freq * (o.to || 1), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + dur * (o.rise || 0.25)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); s.connect(f); f.connect(g); g.connect(sfxBus); s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.03);
}
const DO = {
  bite: () => { for (let i = 0; i < 3; i++) puff(1500 + Math.random() * 700, 0.07, 0.16, { at: i * 0.24, q: 1.4 }); }, sip: () => { puff(1900, 0.3, 0.16, { to: 1.5, q: 2 }); puff(700, 0.1, 0.45, { at: 0.42, q: 3 }); },
  cloth: () => puff(1300, 0.32, 0.18, { to: 0.6 }), page: () => { puff(3600, 0.2, 0.13, { to: 0.55 }); puff(2400, 0.08, 0.1, { at: 0.2 }); }, brush: () => puff(3000, 0.3, 0.15, { to: 1.3, q: 1.2 }), broom: () => puff(2100, 0.45, 0.2, { to: 0.6 }),
  soil: () => { puff(800, 0.16, 0.34, { q: 0.7 }); puff(1500, 0.12, 0.13, { at: 0.16 }); }, leaf: () => puff(2600, 0.2, 0.16, { to: 1.4 }), milk: () => puff(3400, 0.24, 0.13, { to: 0.7, q: 1.6 }), splash: () => puff(1100, 0.4, 0.26, { to: 0.5, rise: 0.1 }), paddle: () => puff(700 + Math.random() * 300, 0.34, 0.09, { to: 0.6, rise: 0.12 }),
  creak: () => { chirp(300, 380, 0.24, 0.07, 'sawtooth'); setTimeout(() => chirp(360, 270, 0.3, 0.06, 'sawtooth'), 800); }, clap: () => { for (let i = 0; i < 4; i++) puff(1500 + Math.random() * 500, 0.06, 0.34, { at: i * 0.21 + Math.random() * 0.03, rise: 0.05 }); }, knock: () => play('impacts/door_knock_approx.mp3', 0.6),
  box: () => { puff(2800, 0.26, 0.24, { to: 1.6, q: 1.6 }); play('impacts/wood_light.mp3', 0.2, 0.8); }, chop: () => play('impacts/wood_light.mp3', 0.3, 1.1), clink: () => { chirp(2300, 2200, 0.12, 0.05, 'sine'); }, bubble: () => { for (let i = 0; i < 4; i++) setTimeout(() => chirp(380 + Math.random() * 240, 820 + Math.random() * 260, 0.07, 0.08, 'sine'), i * 110); },
  whistle: () => { chirp(1500, 2100, 0.22, 0.09, 'sine'); setTimeout(() => chirp(2100, 1600, 0.3, 0.08, 'sine'), 280); }, love: () => lovebird(0.09), step: () => playRand(STEPF.carpet, 0.42, 0.7), wind: () => puff(900, 0.9, 0.12, { to: 1.6 }),
};
const STEPF = { carpet: ['footsteps/carpet_000.mp3', 'footsteps/carpet_001.mp3'] };
// a pair of love birds chatting
function lovebird(vol) { const n = 2 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) { const f = 2300 + Math.random() * 1200; setTimeout(() => chirp(f, f * (Math.random() < 0.5 ? 1.35 : 0.75), 0.07 + Math.random() * 0.05, vol), i * 125); } }
// the first match counts. Prayer, quiet visits, sleep and rest stay silent.
const REPEAT = [[/pray|quiet|Fatiha/i, 99, () => {}], [/^Teaching the parrot/, 3.6, () => sfx.pet('parrot')], [/love birds|^Feeding the birds/, 1.9, DO.love], [/^(Eating|Feast|Sharing a meal|Picnic|Giving a warm meal)/, 1.7, DO.bite], [/^(Drinking|Sipping|Having (tea|a cold))/, 3.1, DO.sip], [/^Pouring/, 2.4, DO.clink], [/^Milking/, 0.75, DO.milk], [/^Cleaning the tank|^Watching the fish/, 2.2, DO.bubble], [/^Throwing the net/, 2.6, DO.splash], [/ the clothes$/, 99, () => {}], [/^Trying/, 1.3, DO.cloth], [/^Reading/, 4.2, DO.page], [/^Painting/, 0.8, DO.brush], [/^Sweeping|^Picking up litter/, 0.95, DO.broom], [/^(Planting|Building a sandcastle|Weeding|Looking for shells|Setting up)/, 0.9, DO.soil], [/^(Harvesting|Picking|Gathering|Weaving|Flowers)/, 1.1, DO.leaf], [/^(On the swing|Swinging)/, 2.3, DO.creak], [/^(Cheering|Watching volleyball|Giving balloons|Playing with the children)/, 2.6, DO.clap], [/^Knocking/, 99, () => {}], [/^(Opening the|Packing)/, 1.2, DO.box], [/^Sorting the fish/, 0.9, DO.chop], [/^Whistling/, 1.5, DO.whistle], [/^(Jogging|Strolling|Helping the old|Carrying)/, 0.42, DO.step], [/^(Flying a kite|Sliding|On the bouncy|On the giant|Riding the peacock)/, 2.4, DO.wind], [/^(Jumping|Pretend|High five)/, 1.1, DO.cloth]];

// ctl: { inside, hour, x, z, moving (0..1 speed), driving, vSpeed, busy, fire:{x,z}, lake:{x,z}, kaadu:{x,z}, coins }
export function update(dt, c) {
  if (!ctx || muted && !loops.size) return;
  tickLoops(dt);
  if (muted) return;
  const hush = c.radio ? 0 : 1 - Math.min(1, (c.quiet || 0) * 3);   // no music while the azan is heard
  const day = c.hour >= 6 && c.hour < 18.5, night = c.hour >= 19.5 || c.hour < 5;
  if (c.inside) {
    rainSound((c.rain || 0) * 0.4);   // rain on the roof
    loop('mh', 'music/music_home.mp3', 0.5 * hush, 1, musicBus);
    if (/^Cooking/.test(c.busy || '') || c.busy === 'Roasting') loop('fry', 'house/frying_sizzle.mp3', 0.55);
    if (c.busy === 'Bathing') loop('shower', 'house/shower_running.mp3', 0.6);
    loop('hbirds', 'ambience/birds_day.mp3', day ? 0.07 : 0);
  } else {
    loop('mo', 'music/music_outside.mp3', (c.driving ? 0.18 : 0.38) * hush, 1, musicBus);
    const f = near(c.x, c.z, c.kaadu.x, c.kaadu.z, 45);
    loop('birds', 'ambience/birds_day.mp3', day ? 0.28 * (1 - f * 0.4) * (1 - (c.rain || 0)) : 0);
    rainSound(c.rain || 0);
    loop('crickets', 'ambience/crickets_night.mp3', night ? 0.34 : 0);
    loop('wind', 'ambience/wind_forest.mp3', 0.55 * f);
    loop('water', 'ambience/water_lapping.mp3', 0.7 * Math.max(near(c.x, c.z, c.lake.x, c.lake.z, 32), c.seaD !== undefined ? Math.max(0, Math.min(1, 1 - Math.max(0, c.seaD) / 55)) : 0));
    loop('fire', 'ambience/fire_crackle.mp3', 0.85 * near(c.x, c.z, c.fire.x, c.fire.z, 16));
    if (c.veh === 'boat') loop('wake', 'ambience/water_lapping.mp3', 0.25 + 0.35 * Math.min(1, c.moving || 0), 1.25, sfxBus);
    if (c.driving && c.veh !== 'cycle' && c.veh !== 'boat') { const sp = Math.min(1, Math.abs(c.vSpeed) / 17); loop('engine', 'vehicles/car_engine_loop.mp3', (0.22 + sp * 0.32) * (c.ev ? 0.16 : c.big ? 1.12 : 1), (c.ev ? 1.7 : c.big ? 0.48 : c.veh === 'scooter' ? 1.15 : 0.65) + sp * (c.big ? 0.7 : 1.0), sfxBus); }
  }
  if (c.busy && !(c.inside && c.busy === 'Bathing')) { const D = DOING.find((q) => q[0].test(c.busy)); if (D) loop('do', D[1], D[2], 1, sfxBus); }
  // small sounds that come back again and again while you do something
  const R = c.busy && REPEAT.find((q) => q[0].test(c.busy)); if (R) { if (doing !== c.busy) { doing = c.busy; doT = 0.35; } doT -= dt; if (doT <= 0) { doT = R[1] * (0.8 + Math.random() * 0.4); R[2](); } } else doing = '';
  // footsteps
  if (c.moving > 0.08 && !c.driving && !c.busy) {
    stepT -= dt; if (stepT <= 0) { stepT = 0.62 - c.moving * 0.26; const S = STEP[c.surf ? c.surf() : 'sand']; playRand(Array.from({ length: S[1] }, (_, i) => `footsteps/${S[0]}_00${i}.mp3`), S[2], S[3]); }
  } else stepT = Math.min(stepT, 0.1);
  if (lastCoins !== null && c.coins > lastCoins) play('ui/coin.mp3', 0.5);
  lastCoins = c.coins;
}

export const setMuted = (m) => { muted = m; localStorage.setItem('namma.mute', m ? '1' : '0'); applyVol(); };
export const isMuted = () => muted;
function chirp(f0, f1, dur, vol, type = 'triangle', n = 1) {
  if (!ctx || muted) return;
  for (let i = 0; i < n; i++) { const t0 = ctx.currentTime + i * (dur + 0.05), o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + dur); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + dur * 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); o.connect(g); g.connect(sfxBus); o.start(t0); o.stop(t0 + dur + 0.02); }
}
// synthesised animal voices: an oscillator with vibrato through a formant filter
function voice(f0, f1, dur, vol, o = {}, delay = 0) {
  if (!ctx || muted) return; const t0 = ctx.currentTime + delay, osc = ctx.createOscillator(), g = ctx.createGain(), bp = ctx.createBiquadFilter();
  osc.type = o.type || 'sawtooth'; osc.frequency.setValueAtTime(f0, t0); osc.frequency.linearRampToValueAtTime(f1, t0 + dur);
  if (o.vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = o.vib; lg.gain.value = o.vibD || 20; l.connect(lg); lg.connect(osc.frequency); l.start(t0); l.stop(t0 + dur + 0.05); }
  bp.type = 'bandpass'; bp.frequency.value = o.bp || 1000; bp.Q.value = o.q || 1.4;
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.08, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(bp); bp.connect(g); g.connect(sfxBus || master); osc.start(t0); osc.stop(t0 + dur + 0.05);
}
const ANIMAL = {
  sheep: () => { voice(430, 340, 0.75, 0.2, { vib: 32, vibD: 46, bp: 1150 }); }, goat: () => { voice(520, 380, 0.5, 0.2, { vib: 38, vibD: 60, bp: 1300 }); voice(480, 350, 0.45, 0.18, { vib: 38, vibD: 60, bp: 1300 }, 0.6); },
  hen: () => { for (let i = 0; i < 3 + Math.floor(Math.random() * 3); i++) voice(620 + Math.random() * 120, 380, 0.07, 0.16, { type: 'square', bp: 1500, q: 2 }, i * 0.11); },
  rooster: () => { [[520, 760, 0.28], [760, 900, 0.2], [880, 700, 0.5], [760, 420, 0.55]].forEach(([a, b, d], i) => voice(a, b, d, 0.2, { vib: 18, vibD: 25, bp: 1500 }, [0, 0.3, 0.55, 1.1][i])); },
  horse: () => { voice(1000, 650, 0.45, 0.2, { vib: 24, vibD: 70, bp: 1400 }); voice(650, 380, 0.7, 0.2, { vib: 20, vibD: 55, bp: 900 }, 0.45); },
  donkey: () => { for (let i = 0; i < 3; i++) { voice(380, 760, 0.38, 0.22, { bp: 1000, vib: 14, vibD: 40 }, i * 0.95); voice(760, 330, 0.5, 0.22, { bp: 800, vib: 14, vibD: 40 }, i * 0.95 + 0.4); } },
  alpaca: () => { voice(300, 520, 0.5, 0.14, { type: 'triangle', vib: 22, vibD: 25, bp: 800 }); },
};
const BIRD = { eagle: () => chirp(2600, 1500, 0.5, 0.12, 'sawtooth', 2), falcon: () => chirp(3200, 2000, 0.16, 0.1, 'square', 4), parrot: () => { chirp(1200, 1800, 0.12, 0.12, 'triangle', 2); setTimeout(() => chirp(900, 1500, 0.2, 0.1), 350); }, owl: () => { chirp(420, 330, 0.35, 0.14, 'sine', 1); setTimeout(() => chirp(400, 300, 0.45, 0.14, 'sine', 1), 550); } };
export function thunder(vol = 0.5) {
  if (!ctx || muted) return; const n = Math.floor(ctx.sampleRate * 3.2), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0); let y = 0;
  for (let i = 0; i < n; i++) { const t = i / n; y = y * 0.985 + (Math.random() * 2 - 1) * 0.12; d[i] = y * Math.pow(1 - t, 1.6) * (0.6 + 0.4 * Math.sin(t * 38) * Math.sin(t * 11)); }
  let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(d[i])); for (let i = 0; i < n; i++) d[i] /= m || 1;
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = buf; f.type = 'lowpass'; f.frequency.value = 620; g.gain.value = vol * 1.1;   // a phone speaker cannot play the very deep part src.connect(f); f.connect(g); g.connect(sfxBus || master); src.start();
}
export const sfx = { water: (k) => DO[k](),
  lovebird, handbell: (v = 0.3) => { [1980, 2970, 4180].forEach((f, i) => chirp(f, f * 0.997, 0.5 - i * 0.12, 0.05 * v / (i + 1), 'sine')); }, bell: () => { for (const t of [0, 0.17]) [2350, 3520].forEach((f) => setTimeout(() => chirp(f, f * 0.995, 0.4, 0.1, 'sine'), t * 1000)); }, gull: (v = 0.06) => { [0, 420, 760].forEach((t, i) => setTimeout(() => chirp(1250 - i * 60, 820, 0.3, v, 'sawtooth'), t)); }, error: () => play('ui/error.mp3', 0.25),
  ball: (k = 0.6) => { chirp(210, 90, 0.09, 0.2 * k, 'triangle', 1); chirp(900, 300, 0.03, 0.05 * k, 'square', 1); },
  bow: () => { chirp(190, 80, 0.16, 0.22, 'triangle', 1); setTimeout(() => chirp(900, 300, 0.12, 0.05, 'sine', 1), 20); }, sling: () => chirp(420, 120, 0.12, 0.2, 'square', 1), thud: () => chirp(130, 55, 0.12, 0.3, 'sine', 1), pot: () => { chirp(1400, 500, 0.08, 0.16, 'square', 1); setTimeout(() => chirp(900, 260, 0.14, 0.12, 'sawtooth', 1), 40); },
  // the seal lets go, bottles clink; closing is a soft thump
  fridgeOpen: () => { chirp(150, 90, 0.09, 0.16, 'triangle', 1); [0.16, 0.24, 0.41].forEach((t, i) => setTimeout(() => chirp([2900, 3400, 2600][i], [2850, 3340, 2560][i], 0.12, 0.018, 'sine'), t * 1000)); }, fridgeClose: () => setTimeout(() => { chirp(120, 60, 0.12, 0.22, 'triangle', 1); setTimeout(() => chirp(3000, 2950, 0.1, 0.014, 'sine'), 50); }, 650),
  door: () => { play('house/door_open.mp3', 0.55); setTimeout(() => play('impacts/door_close_approx.mp3', 0.3), 1100); }, horn: () => play('vehicles/car_horn.mp3', 0.5), click: () => play('ui/click_soft.mp3', 0.35),
  key: () => puff(2600 + Math.random() * 900, 0.022, 0.07, { q: 1.5 }), rap: () => play('impacts/door_knock_approx.mp3', 0.75), pet: (kind) => { if (BIRD[kind]) return BIRD[kind](); const m = { dog: ['dog_bark', 0.6], puppy: ['dog_bark', 0.45, 1.4], cat: ['cat_meow', 0.6], kitten: ['kitten_mew', 0.6], rabbit: ['rabbit_eating', 0.5] }[kind]; if (m) play(`animals/${m[0]}.mp3`, m[1], m[2] || 1); if (kind === 'cat' && Math.random() < 0.6) setTimeout(() => play('animals/cat_purr_loop.mp3', 0.5), 900); }, knock: () => play('impacts/door_knock_approx.mp3', 0.6), shut: () => play('impacts/door_close_approx.mp3', 0.45),
  crow: () => { chirp(520, 380, 0.22, 0.12, 'sawtooth', 2); setTimeout(() => chirp(500, 360, 0.24, 0.12, 'sawtooth', 2), 300); setTimeout(() => chirp(480, 340, 0.26, 0.1, 'sawtooth', 2), 640); },
  peacock: () => { for (let i = 0; i < 2; i++) setTimeout(() => { chirp(620, 1080, 0.3, 0.05, 'sawtooth'); setTimeout(() => chirp(1080, 560, 0.42, 0.045, 'sawtooth'), 280); }, i * 1000); },
  pigeon: () => { for (let i = 0; i < 7; i++) setTimeout(() => chirp(220 + Math.random() * 80, 140, 0.06, 0.07, 'square'), i * 55); setTimeout(() => chirp(420, 340, 0.2, 0.08, 'sine'), 120); setTimeout(() => chirp(400, 320, 0.22, 0.07, 'sine'), 420); },
  growl: (k) => { const b = k === 'bear', n = b ? 1.5 : 1.1; voice(b ? 95 : 150, b ? 60 : 95, n, 0.34, { vib: b ? 21 : 27, vibD: b ? 30 : 42, bp: b ? 380 : 620, q: 1.2 }); voice(b ? 70 : 120, b ? 48 : 80, n * 0.9, 0.26, { vib: b ? 27 : 33, vibD: 35, bp: b ? 700 : 1100, q: 1 }, 0.08); }, shout: () => { for (let i = 0; i < 6; i++) setTimeout(() => { voice(1500, 700, 0.035, 0.22, { type: 'square', bp: 1700, q: 0.8 }); }, i * 220); },
  moo: () => play('animals/cow_moo_real.mp3', 0.5), animal: (k) => { if (ANIMAL[k]) ANIMAL[k](); }, open: () => play('ui/open.mp3', 0.35), close: () => play('ui/close.mp3', 0.3), confirm: () => play('ui/confirm.mp3', 0.4),
};
// for the sounds that have a place in the village (soundscape.js)
export const parts = DO;
export const radioCtx = () => ctx, radioVol = () => muted ? 0 : VOL.master * Math.min(1, VOL.music / 0.6);   // the middle of the music slider is full voice for the radio
export const audioCtx = () => ctx && !muted ? { ctx, load, sfx: sfxBus, amb: ambBus, out: master } : null;
