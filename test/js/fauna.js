// Animated animals and cars from the CC0 model packs (Quaternius animals, Kenney Car Kit).
import * as THREE from 'three';
import { GLTFLoader } from '../lib/jsm/loaders/GLTFLoader.js';
import { softenModel, sculptSheep, sculptBoar } from './beasts.js?v=1001';
import { clone as cloneSkinned } from '../lib/jsm/utils/SkeletonUtils.js';

// kind -> model file, body length in metres, clip names (missing clips fall back to a gentle bob)
export const MODELS = {
  dog:   { f: 'shibainu', len: 0.95, walk: 'Walk', run: 'Gallop' },
  puppy: { f: 'pug', len: 0.6 },
  husky: { f: 'husky', len: 1.05, walk: 'Walk', run: 'Gallop' },
  deer:  { f: 'deer', len: 1.6, walk: 'Walk', run: 'Gallop', spots: 1, tint: { main: 0x8f5c36, light: 0xe6d6bc } },
  cow:   { f: 'cow', len: 2.3, walk: 'Walk', run: 'Gallop', hump: 1, tint: { main: 0xe4dccb, light: 0xf6f1e6 } },
  redcow: { f: 'cow', len: 2.25, walk: 'Walk', run: 'Gallop', hump: 1, tint: { main: 0x8a4a22, light: 0xc79a6c } },
  calf:  { f: 'cow', len: 1.25, walk: 'Walk', run: 'Gallop', tint: { main: 0xb4733c, light: 0xe8d6ba } },
  stag:  { f: 'stag', len: 1.95, walk: 'Walk', run: 'Gallop', spots: 1, tint: { main: 0x7c4e2c, light: 0xe2d2b6 } },
  fox:   { f: 'fox', len: 1.0, walk: 'Walk', run: 'Gallop', tint: { main: 0x9a7a50, light: 0xdccbaa } },
  redfox: { f: 'fox', len: 0.92, walk: 'Walk', run: 'Gallop', tint: { main: 0xb07a46, light: 0xeadfca } },
  wolf:  { f: 'wolf', len: 1.5, walk: 'Walk', run: 'Gallop' },
  horse: { f: 'horse', len: 2.5, walk: 'Walk', run: 'Gallop' },
  donkey: { f: 'donkey', len: 2.0, walk: 'Walk', run: 'Gallop' },
  bull:  { f: 'bull', len: 2.4, walk: 'Walk', run: 'Gallop' },
};
const store = {}; let ok = false, loading = null;

export const faunaReady = () => ok;
export function loadFauna() {
  if (loading) return loading;
  const L = new GLTFLoader(), load = (u) => new Promise((res, rej) => L.load(u, res, undefined, rej));
  const jobs = [...new Set(Object.values(MODELS).map((m) => 'animals/' + m.f))];
  loading = Promise.all(jobs.map((j) => load('./models/' + j + '.glb?m=2').then((g) => { store[j] = g; }))).then(() => { ok = true; });
  return loading;
}

// scale to the target length, feet on the ground, centred; returns the wrapper group
function fit(g, len) {
  const o = cloneSkinned(g.scene), w = new THREE.Group(); w.add(o); o.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(o), sz = b.getSize(new THREE.Vector3()); o.scale.multiplyScalar(len / Math.max(sz.x, sz.z)); o.updateMatrixWorld(true);
  const b2 = new THREE.Box3().setFromObject(o), c = b2.getCenter(new THREE.Vector3()); o.position.set(-c.x, -b2.min.y, -c.z);
  o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; } });
  return { w, o };
}

const _q = new THREE.Quaternion(), _ax = new THREE.Vector3(1, 0, 0);
const swing = (b, q0, a) => b.quaternion.copy(q0).multiply(_q.setFromAxisAngle(_ax, a));
// how fast the ground passes under the feet in a clip (metres per second), read from the feet themselves
function strideSpeed(g, clip, len) {
  const { w, o } = fit(g, len), mx = new THREE.AnimationMixer(o); mx.clipAction(clip).play(); const B = []; o.traverse((n) => { if (n.isBone) B.push(n); }); const v = new THREE.Vector3(), N = 40, dt = clip.duration / N; mx.update(0); w.updateMatrixWorld(true);
  const T = B.map(() => []); for (let i = 0; i <= N; i++) { mx.setTime(Math.min(i * dt, clip.duration - 1e-4)); w.updateMatrixWorld(true); B.forEach((b, k) => { v.setFromMatrixPosition(b.matrixWorld); T[k].push([v.y, v.z]); }); }
  const low = T.map((l) => ({ l, m: Math.min(...l.map((q) => q[0])), r: Math.max(...l.map((q) => q[1])) - Math.min(...l.map((q) => q[1])) })).filter((q) => q.r > len * 0.06).sort((a, b) => a.m - b.m).slice(0, 4), S = [];
  for (const { l, m } of low) { const top = Math.max(...l.map((q) => q[0])), cut = m + (top - m) * 0.25; for (let i = 0; i < N; i++) if (l[i][0] < cut && l[i + 1][0] < cut && l[i + 1][1] < l[i][1]) S.push((l[i][1] - l[i + 1][1]) / dt); } S.sort((a, b) => a - b); return S.length ? Math.max(0.2, S[S.length >> 1]) : 1;
}
export function hasAnimal(kind) { return ok && (!!MODELS[kind] || kind === 'boar' || kind === 'sheep'); }
const soft = {};   // one softened copy of each kind, shared by all animals of that kind
let nSheep = 0;
export function makeAnimal(kind) {
  if (kind === 'sheep') return sculptSheep(nSheep++); if (kind === 'boar') return sculptBoar();
  const d = MODELS[kind], g0 = store['animals/' + d.f]; if (!soft[kind]) { const sc = cloneSkinned(g0.scene); softenModel(sc, d); soft[kind] = { scene: sc, animations: g0.animations }; }
  const g = soft[kind], { w, o } = fit(g, d.len);
  const find = (n) => n && g.animations.find((a) => a.name === n), idleC = g.animations.find((a) => /(^|\|)Idle$/.test(a.name)) || g.animations[0];
  const mixer = new THREE.AnimationMixer(o), A = {};
  A.idle = mixer.clipAction(idleC).play(); A.idle.time = Math.random() * idleC.duration;
  if (find(d.walk)) A.walk = mixer.clipAction(find(d.walk)).play(); if (find(d.run)) A.run = mixer.clipAction(find(d.run)).play();
  for (const k in A) A[k].setEffectiveWeight(k === 'idle' ? 1 : 0.0001);
  // the pug has no walking clip, so its legs are stepped here: thigh and knee, four beats
  const legs = []; if (!A.walk) { const B = {}; o.traverse((n) => { if (n.isBone) B[n.name.replace(/[._]/g, '')] = n; }); [['Front', 'L', 0.25], ['Front', 'R', 0.75], ['Back', 'L', 0], ['Back', 'R', 0.5]].forEach(([f, s, off]) => { const u = B[f + 'UpLeg' + s], k = B[f + 'LowLeg' + s]; if (u && k) legs.push({ u, k, q: u.quaternion.clone(), qk: k.quaternion.clone(), off, front: f === 'Front' }); }); }
  if (g.pace === undefined) g.pace = {}; for (const k of ['walk', 'run']) if (A[k] && g.pace[k] === undefined) g.pace[k] = strideSpeed(g, A[k].getClip(), d.len);
  const wt = { idle: 1, walk: 0, run: 0 }, slow = g.pace.walk || 0.6, quick = g.pace.run || 3; let gp = Math.random(), gw = 0, v = 0, lx = null, lz = 0;
  w.update = (dt, sp) => { const p = w.position; if (lx === null) { lx = p.x; lz = p.z; } const seen = Math.hypot(p.x - lx, p.z - lz) / Math.max(dt, 0.001); lx = p.x; lz = p.z; v += ((seen > 0.02 && seen < 12 ? seen : sp * 1.6) - v) * Math.min(1, dt * 8);
    const on = sp >= 0.05, fast = on && A.run && v > slow * 2.1, tg = { idle: on && A.walk ? 0 : 1, walk: on && !fast ? 1 : 0, run: fast ? 1 : 0 }, k = Math.min(1, dt * 7);
    for (const n in A) { wt[n] += (tg[n] - wt[n]) * k; A[n].setEffectiveWeight(Math.max(0.0001, wt[n])); }
    if (A.walk) A.walk.timeScale = Math.max(0.35, Math.min(2.6, v / slow)); if (A.run) A.run.timeScale = Math.max(0.5, Math.min(2, v / quick));   // steps match the ground covered
    mixer.update(dt);
    if (legs.length) { gw += ((on ? 1 : 0) - gw) * k; gp = (gp + dt * Math.min(3.4, 0.5 + v * 1.5) * (gw > 0.05 ? 1 : 0)) % 1; legs.forEach((l) => { const u = (gp + l.off) % 1; let h, f = 0; if (u < 0.6) h = 1 - 2 * u / 0.6; else { const e = (u - 0.6) / 0.4; h = -1 + 2 * e * e * (3 - 2 * e); f = Math.sin(Math.PI * e); } swing(l.u, l.q, h * 0.5 * gw); swing(l.k, l.qk, -f * 0.9 * gw); }); }
  };
  return w;
}
