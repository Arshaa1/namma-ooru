// Human characters: rigged Quaternius models (CC0) + animation clips, with skin/hair tint,
// a shirt and trousers cut from the body mesh, and procedural arms for hug / kiss / wave.
import * as THREE from 'three';
import { GLTFLoader } from '../lib/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from '../lib/jsm/utils/SkeletonUtils.js';
import { Hands, HOLDS, blend, nails, softWrist } from './hands.js?v=309';
import { herBones, toesOn, sinkOf, herSteps } from './herlimbs.js?v=309';
import { herFrame } from './herform.js?v=309';
import { flatFeet, herWalkHands, lapHands, herStance, endStance } from './herstance.js?v=309';
import { HairSwing } from './hairswing.js?v=309';
import { buildOutfit, defaultOutfit, rigid, hairExtra, flowerHair, HAIRCOLS } from './outfits.js?v=309';

import { villagerBody, readBodies, softBrows, relaxClips } from './bodyfit.js?v=309';
import { deepEyes } from './living.js?v=309';
import { wetEyes, wetMat, cleanFace, faceBody, faceKey, warpGeo, warpLashes, browsOn, beardOn, hairlineOn, smileOn, loadHairPics, loadFace, lashesOn, herEyes, herSkin, herPics, earsOf, earsJaw, lashCards, lashMat } from './face.js?v=309';
import { HerNew, loadHerNew, herNewReady, waitForNew, forgetNew, newLengths } from './hernew.js?v=309';
import { farPerson } from './lod.js?v=309';
import { MOVES, move, rest, trunk, onSwing } from './moves.js?v=309';

const DIR = './models/characters/';
let assets = null, loading = null;

export function charactersReady() { return !!assets; }
export function loadCharacters() {
  if (loading) return loading;
  const L = new GLTFLoader(), load = (n) => new Promise((res, rej) => L.load(DIR + n + '.glb?m=2', res, undefined, rej));
  const names = ['man', 'woman', 'animations', 'hair/Hair_Long', 'hair/Hair_Buns', 'hair/Hair_SimpleParted', 'hair/Hair_Buzzed', 'hair/Hair_BuzzedFemale'];
  let she = 0; try { she = JSON.parse(localStorage.getItem('namma.profile') || '{}').build === 1; } catch (e) { /* no profile yet */ } const newHer = she ? Promise.race([loadHerNew(), new Promise((r) => { setTimeout(r, 25000); })]) : null;   // the new woman is fetched at the start only if we play her
  loading = Promise.all([...names.map(load), loadHairPics(), loadFace(), fetch(DIR + 'bodies.bin?m=1').then((r) => { if (!r.ok) throw new Error('bodies ' + r.status); return r.arrayBuffer(); }).then(readBodies), newHer]).then((g) => {
    assets = { man: g[0], woman: g[1], clips: g[2].animations, hair: { long: g[3], buns: g[4], parted: g[5], buzzed: g[6], buzzedF: g[7] } };
    [g[0], g[1]].forEach((q) => q.scene.traverse((o) => { if (o.isMesh && /eyebrow/i.test(o.name)) softBrows(o.geometry); })); relaxClips(assets.clips, g[0].scene);
    // the movements were recorded on another doll: take only the turning from them, so that everybody keeps the length of their own bones (else the shoulders are pulled out and the arms grow)
    assets.clips.forEach((c) => { c.tracks = c.tracks.filter((t) => !/(spine_0\d|neck_01|Head|clavicle_[lr]|upperarm_[lr]|lowerarm_[lr]|hand_[lr]|(index|middle|ring|pinky|thumb)_\w+)\.position$/.test(t.name)); });
    return assets;
  });
  return loading;
}

// models are exported t-pose-free, so the skin tint is relative to this average of the base texture
const BASE_SKIN = new THREE.Color('#d9a27e');
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3(), _q = new THREE.Quaternion(), _pq = new THREE.Quaternion(), _t = new THREE.Quaternion(), _m = new THREE.Matrix4();

const CLIPS = ['Idle_Loop', 'Walk_Loop', 'Jog_Fwd_Loop', 'Sprint_Loop', 'Sitting_Idle_Loop', 'Sitting_Talking_Loop', 'Dance_Loop', 'Idle_Talking_Loop'];
// making a person takes a moment, so only one is made at a time and the picture never stops
let lastBuilt = 0; const mayBuild = (gap) => performance.now() - lastBuilt > gap, built = () => { lastBuilt = performance.now(); };
export const crowdPace = { gap: 70 };   // the pause between two new people; longer while we drive fast
// a hair model made for the woman's head on a man (1), or the other way round (-1)
// a mouthful of rice and curry pressed together by the fingertips: many grains, never a ball
let lump = null; function morsel() { if (lump) return lump; const P = [], N = [], C = [], c = new THREE.Color(), e = new THREE.Euler(), m = new THREE.Matrix4(); let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let k = 0; k < 46; k++) { const g = new THREE.OctahedronGeometry(0.0023, 0), a = r() * 6.28, h = r() * 2 - 1, q = 0.0088 * Math.cbrt(0.35 + 0.65 * r()), w = Math.sqrt(1 - h * h); m.makeRotationFromEuler(e.set(r() * 6, r() * 6, r() * 6)); g.scale(0.8, 0.8, 1.9); g.applyMatrix4(m); g.translate(Math.cos(a) * w * q * 1.25, h * q * 0.75, Math.sin(a) * w * q); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); c.set(r() < 0.3 ? '#c98a3c' : r() < 0.12 ? '#6d8a3a' : '#f4ead2'); for (let i = 0; i < g.attributes.position.count; i++) C.push(c.r, c.g, c.b); }
  lump = new THREE.BufferGeometry(); lump.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); lump.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); lump.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return lump; }
const jaws = new WeakMap(); function jawOf(g, her) { const b = g.userData.base || g; let a = jaws.get(b); if (a) return a; const P = b.attributes.position, L = her ? 1.582 : 1.6239, A = new Float32Array(P.count * 2), ss = (p, q, x) => { const t = Math.min(1, Math.max(0, (x - p) / (q - p))); return t * t * (3 - 2 * t); };
  // lips touch and overlap: which points belong to the lower one is followed along the surface, starting at the chin
  const key = (i) => Math.round(P.getX(i) * 5e3) + '_' + Math.round(P.getY(i) * 5e3) + '_' + Math.round(P.getZ(i) * 5e3), mid = (i) => Math.abs(P.getX(i)) < 0.027 && P.getZ(i) > 0.05 && Math.abs(P.getY(i) - L) < 0.013, rim = (i) => P.getZ(i) < 0.0715 && P.getZ(i) > 0.05 && Math.abs(L - P.getY(i)) < 0.0012 && Math.abs(P.getX(i)) < 0.04, corner = (i) => Math.abs(P.getX(i)) > 0.02 && Math.abs(P.getY(i) - L) < 0.0045, I = b.index, nb = new Map(), low = new Set(), todo = [];
  for (let t = 0; t < I.count; t += 3) { const q = [I.getX(t), I.getX(t + 1), I.getX(t + 2)]; if (!q.some(mid)) continue; for (const a of q) { const k = key(a), n = nb.get(k) || nb.set(k, { i: a, s: new Set() }).get(k); for (const c of q) if (c !== a) n.s.add(key(c)); } }
  for (const [k, n] of nb) if (mid(n.i) && P.getY(n.i) < L - 0.0055) { low.add(k); todo.push(k); } while (todo.length) { const n = nb.get(todo.pop()); if (rim(n.i) || corner(n.i)) continue; for (const k of n.s) { const m = nb.get(k); if (m && mid(m.i) && !low.has(k)) { low.add(k); todo.push(k); } } }
  const joined = (n) => { let c = 0, o = 0; for (const k of n.s) { const m = nb.get(k); if (!m || rim(m.i)) continue; o++; if (low.has(k)) c++; } return c * 2 > o; }, down = (i) => { const n = nb.get(key(i)); return n && (rim(i) ? joined(n) : low.has(key(i))); };
  for (let i = 0; i < P.count; i++) { const x = Math.abs(P.getX(i)), y = P.getY(i), z = P.getZ(i), d = her && (mid(i) || rim(i)) && !(corner(i) && !rim(i)) ? (down(i) ? Math.max(0.0004, L - y) : -0.0004) : L - y; if (z < 0.01 || Math.abs(d) > 0.1) continue; if (rim(i)) A[i * 2 + 1] = ss(her ? 0.0235 : 0.029, her ? 0.02 : 0.024, x); if (d <= 0) continue; const lip = Math.max(0, 1 - (x / (her ? 0.024 : 0.028)) ** 2), chin = ss(0.075, 0.035, x), k = ss(0.004, 0.022, d); A[i * 2] = (lip * (1 - k) + chin * k) * ss(0.075, 0.045, d) * ss(0.015, 0.05, z); }
  a = new THREE.BufferAttribute(A, 2); jaws.set(b, a); return a; }
const partFit = new Map(), hairFit = new WeakMap(); function fitHair(g, move) { if (!move) return g; let c = hairFit.get(g); if (!c) { c = g.clone(); const k = move > 0 ? 1.05 : 0.985, y0 = move > 0 ? 1.65 : 1.69; c.translate(0, -y0, 0.012); c.scale(k, k, k); c.translate(0, y0 + move * 0.043, -0.012 + (move > 0 ? 0.004 : -0.004)); hairFit.set(g, c); } return c; }
const HANG = { bucket: [0, -0.325, 0.015], tiffin: [0, -0.45, 0.015], balloon: [0.32, -0.87, -0.04] };   // how far below the wrist a thing hangs
const PLANTED = new Set(['pray', 'kneel', 'cook', 'chop', 'net', 'kite']);
const UPRIGHT = /^(clap|cheer|jump|hop|laugh|guard|jab|cross|upper|slap|slapped|five|throw|catch|vset|vspike|vserve|dua|offer|namaste|attend|aarti|preach|darshan|knock|playfight|cdance|dance_.*)$/;   // she stands upright: a skirt hangs as in walking
const SEATED = new Set(['sit', 'type', 'eat', 'read', 'sew', 'talk2', 'sitpray']);
const STEP = { Walk_Loop: 0, Jog_Fwd_Loop: 0.95, Sprint_Loop: 0.85 };   // where the left foot is furthest in front, so the clips mix in step
export class Avatar3 {
  constructor({ skin = '#e0ac82', hair = '#3b2a20', outfit = null, longHair = false, build = 0, name = '', scale = 1, kid = false, girth = 1, strong = false, face = null, ready = false, fit = false, lazy = false, old = false } = {}) {
    this.group = new THREE.Group(); this.group.userData.av = this;
    this.step = Math.random(); this.style = { swing: (Math.random() - 0.35) * 0.09, sway: Math.random() * 0.035, lean: (Math.random() - 0.3) * 0.05, r: 0.35 + Math.random() * 0.4, t: Math.random() * 20 }; this.walk = 0; this.speed = 0; this.waveT = 0; this.pose = null; this.poseT = 0; this.kissSide = 1;
    this.body = new THREE.Group(); this.group.add(this.body);
    this.arm = 0; this.head = 0; this.woman = build === 1; this.skin = skin; this.lazy = lazy; this.opts = { skin, hair, outfit, longHair, build, scale, kid, girth, strong, face: cleanFace(face), ready, old }; this.fit = fit && scale !== 1;
    this.layers = []; this.hairMeshes = []; this.hairFx = []; this.far = null; this.isFar = false; this.acc = 0;
    if (scale !== 1 || kid) this.group.scale.setScalar(scale);
    this.setName(name, kid ? scale : 1);
    if (!lazy) this.build();   // people of the village are only made when we come near them
  }
  // a villager is made in three short steps on three different pictures, so that nobody feels it
  buildNext() { if (!this.half) { this.half = 1; this.build(); this.model.visible = false; } else if (this.half === 1) { this.half = 2; this.setOutfit(this.opts.outfit || defaultOutfit(0)); } else { this.half = 0; this.buildHair(this.outfit, this.hideHair); this.model.visible = true; } }
  build() {
    const { skin, hair, outfit, longHair, build, kid, girth, strong } = this.opts, woman = build === 1, src = cloneSkinned((woman ? assets.woman : assets.man).scene);
    this.body.add(src); this.model = src;
    let bodyMesh = null; const bones = {};
    src.traverse((o) => {
      if (o.isBone) bones[o.name] = o;
      if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; if (o.material) o.material = o.material.clone(); if (o.isSkinnedMesh && /superhero/i.test(o.name)) bodyMesh = o; if (/eyebrow/i.test(o.name)) { o.material.color.set(hair); if (woman && herPics.face_w) o.material.map = o.material.normalMap = null, o.material.color.multiplyScalar(0.4); } else if (/eye/i.test(o.name)) { o.material.roughness = 0.14; o.material.metalness = 0; o.material.roughnessMap = o.material.metalnessMap = null; if (woman && herPics.eye_w) { o.material.map = herPics.eye_w; o.material.normalMap = null; o.material.roughness = 0.24; if (!this.opts.kid && herPics.iris_w) deepEyes(o.material, herPics.iris_w, !kid); } } }
    });
    // a hand is about a tenth of the height, the middle finger a little shorter than the palm
    this.bones = bones; this.grown = woman && !kid; if (this.grown) { herBones(bones, bodyMesh.skeleton); herFrame(bones, bodyMesh.skeleton); } const neu = this.grown && !this.opts.ready && !this.opts.old && herNewReady(); this.neu = neu; if (neu) newLengths(bones); else if (this.grown && !this.opts.ready && !this.opts.old) waitForNew(this); this.restF = rest(bones); this.hands = new Hands(this); if (!kid) for (const s of ['l', 'r']) if (bones['hand_' + s]) { bones['hand_' + s].scale.setScalar(neu ? 1 : woman ? 0.99 : 0.95); for (const f of ['index', 'middle', 'ring', 'pinky', 'thumb']) if (bones[f + '_01_' + s]) bones[f + '_01_' + s].scale.setScalar(woman ? 1 : f === 'thumb' ? 0.92 : 0.88); } this.bodyMesh = bodyMesh; softWrist(bodyMesh.geometry, bodyMesh.skeleton.bones); this.plain = villagerBody(bodyMesh.geometry, bodyMesh.skeleton.bones, woman, girth, kid, strong); src.traverse((o) => { if (o.isMesh && /^eyes/i.test(o.name)) this.eyeM = o; else if (o.isMesh && /eyebrow/i.test(o.name)) this.browM = o; }); this.eyeG = this.eyeM && this.eyeM.geometry; this.browG = this.browM && this.browM.geometry; this.shapeFace();
    this.setSkin(skin);
    const host = bodyMesh.parent;
    this.host = host; this.hairMeshes = []; this.layers = [];
    this.baseHair = hair; this.legacyLong = longHair; this.hairFx = [];
    // animation
    this.mixer = new THREE.AnimationMixer(src); this.act = {};
    for (const n of CLIPS) {
      const c = assets.clips.find((k) => k.name === n); if (!c) continue; const a = this.mixer.clipAction(c); a.play(); a.setEffectiveWeight(n === 'Idle_Loop' ? 1 : 0); this.act[n] = a;
    }
    this.w = {}; for (const n of CLIPS) this.w[n] = n === 'Idle_Loop' ? 1 : 0;
    if (!this.half) this.setOutfit(outfit || defaultOutfit(0));
    if (kid && bones.Head) bones.Head.scale.setScalar(1.28);
    if (woman && !kid && bones.neck_01 && bones.Head) this.neckAt = [bones.neck_01.position.clone().multiplyScalar(0.985), bones.Head.position.clone().multiplyScalar(0.75)]; this.settleNeck();
    if (neu) this.hn = new HerNew(this);
  }
  // the new model has arrived while the old one was already walking about: made once more, now with it
  takeNew() { if (!this.mixer || this.hn) return; const far = this.isFar; this.free(); this.build(); if (far) this.isFar = null; }
  // a grown woman's neck is about two centimetres shorter than the one the skeleton was made with
  settleNeck() { if (!this.neckAt) return; this.bones.neck_01.position.copy(this.neckAt[0]); this.bones.Head.position.copy(this.neckAt[1]); this.bones.Head.scale.setScalar(1.045); }   // a grown woman is about seven and a half heads tall
  shapeFace() { const f = this.opts.face, dh = this.woman ? 0 : 0.043; if (this.bodyMesh.geometry.userData.own) this.bodyMesh.geometry.dispose(); const g = this.bodyMesh.geometry = faceBody(this.plain, this.bodyMesh.skeleton.bones, f, !f || this.opts.ready); if (f && !this.opts.ready) g.userData.own = 1;
    const part = (m, base, fn) => { if (!m) return; if (m.geometry !== base && !m.userData.kept) m.geometry.dispose(); const k = !f || this.opts.ready ? base.uuid + faceKey(f) + (this.grown ? 'g' : '') : ''; let q = k && partFit.get(k); if (!q) { q = this.grown && m === this.eyeM ? herEyes(base, f, dh, true) : fn(base, f, dh); if (k) partFit.set(k, q); } m.geometry = q; m.userData.kept = !!k; }; part(this.eyeM, this.eyeG, this.woman ? herEyes : warpGeo); if (this.woman && this.browM && herPics.face_w) { const k = !f || this.opts.ready ? this.plain.uuid + faceKey(f) + 'lash' : '', m = this.browM; if (!m.userData.kept && m.geometry !== this.browG) m.geometry.dispose(); m.geometry = (k && partFit.get(k)) || lashesOn(g, this.bodyMesh.skeleton.bones); m.userData.kept = !!k; if (k) partFit.set(k, m.geometry); } else part(this.browM, this.browG, warpLashes);
    if (this.grown) { const k = !f || this.opts.ready ? this.plain.uuid + faceKey(f) + 'ear' : '', q = (k && partFit.get(k)) || earsOf(g, this.plain, this.bodyMesh.skeleton.bones); if (q) { if (k) partFit.set(k, q); if (!this.earM) { this.earM = new THREE.SkinnedMesh(q, this.bodyMesh.material); this.earM.bind(this.bodyMesh.skeleton, this.bodyMesh.bindMatrix); this.earM.frustumCulled = false; this.earM.castShadow = true; this.earM.userData.small = true; this.bodyMesh.add(this.earM); } else { if (!this.earM.userData.kept) this.earM.geometry.dispose(); this.earM.geometry = q; } this.earM.userData.kept = !!k; } }
    if (this.grown && this.eyeM && herPics.eye_w) { const k = !f || this.opts.ready ? this.plain.uuid + faceKey(f) + 'wet' : '', q = (k && partFit.get(k)) || wetEyes(this.eyeM.geometry, g, this.bodyMesh.skeleton.bones); if (q) { if (k) partFit.set(k, q); if (!this.wetM) { this.wetM = new THREE.SkinnedMesh(q, wetMat()); this.wetM.bind(this.bodyMesh.skeleton, this.bodyMesh.bindMatrix); this.wetM.frustumCulled = false; this.wetM.renderOrder = 2; this.wetM.visible = this.eyeM.visible; this.bodyMesh.parent.add(this.wetM); } else { if (!this.wetM.userData.kept) this.wetM.geometry.dispose(); this.wetM.geometry = q; } this.wetM.userData.kept = !!k; } const lk = k && k.slice(0, -3) + 'hers', l = (lk && partFit.get(lk)) || lashCards(g, this.bodyMesh.skeleton.bones); if (l && this.wetM) { if (lk) partFit.set(lk, l); if (!this.lashM) { this.lashM = new THREE.SkinnedMesh(l, lashMat()); this.lashM.bind(this.bodyMesh.skeleton, this.bodyMesh.bindMatrix); this.lashM.frustumCulled = false; this.lashM.renderOrder = 3; this.lashM.userData.small = this.lashM.userData.fine = true; this.wetM.add(this.lashM); } else { if (!this.lashM.userData.kept) this.lashM.geometry.dispose(); this.lashM.geometry = l; } this.lashM.userData.kept = !!lk; } } if (this.browO) { this.browO.removeFromParent(); this.browO.geometry.dispose(); this.browO.material.dispose(); } this.browO = browsOn(this.bodyMesh, this.plain, this.opts.hair, f, dh); if (this.browO) { this.browO.visible = this.bodyMesh.visible; this.bodyMesh.parent.add(this.browO); if (this.smileO) { this.smileO.geometry.dispose(); this.smileO.material.dispose(); } this.smileO = smileOn(this.bodyMesh, this.plain, this.opts.skin, f, dh); if (this.smileO) this.browO.add(this.smileO); } if (this.hn) this.hn.hideOld(); }
  setSkin(c) { this.skin = this.opts.skin = c; if (!this.bodyMesh) return; const sc = new THREE.Color(c); if (this.hn) this.hn.skinTone({ r: Math.min(1.8, sc.r / BASE_SKIN.r), g: Math.min(1.8, sc.g / BASE_SKIN.g), b: Math.min(1.8, sc.b / BASE_SKIN.b) * 1.16 }); if (this.grown) { this.bodyMesh.material.color.setRGB(Math.min(1.8, sc.r / BASE_SKIN.r) * 1.0, Math.min(1.8, sc.g / BASE_SKIN.g) * 1.0, Math.min(1.8, sc.b / BASE_SKIN.b) * 1.16); return; }   // a little less orange than the picture of the skin
    this.bodyMesh.material.color.setRGB(Math.min(1.25, sc.r / BASE_SKIN.r), Math.min(1.25, sc.g / BASE_SKIN.g), Math.min(1.25, sc.b / BASE_SKIN.b)); }
  // another face; quick = while a slider moves (clothes and scarf stay as they are)
  setFace(f, quick) { this.opts.face = cleanFace(f); if (!this.mixer) return; this.shapeFace(); if (quick) { if (this.far) { this.dropFar(); this.isFar = false; this.model.traverse((m) => { if (m.isMesh) m.visible = true; }); } this.buildHair(this.outfit, this.hideHair); } else this.setOutfit(this.outfit); }
  // gives the memory back when nobody has been near for a while
  free() { forgetNew(this); if (!this.mixer) return; if (this.hn) { this.hn.free(); this.hn = null; } this.half = 0; this.mixer.stopAllAction(); this.mixer = null; this.act = {}; this.dropFar(); const sk = new Set(); this.model.traverse((o) => { if (o.skeleton) sk.add(o.skeleton); }); [...this.layers, ...this.hairMeshes].forEach((o) => { if (o.skeleton) sk.add(o.skeleton); }); sk.forEach((k) => k.dispose()); [...this.layers, ...this.hairMeshes, ...this.hairFx].forEach((m) => { if (!m.userData.shared) m.geometry.dispose(); m.material.dispose(); }); this.body.remove(this.model); this.layers = []; this.hairMeshes = []; this.hairFx = []; this.isFar = false; }
  dropFar() { if (this.far) { this.host.remove(this.far); this.far.geometry.dispose(); this.far = null; } }
  // detailed up close, one light mesh further off; d = distance from the camera
  lod(d) {
    if (!this.mixer || this.half || this.neu) return; if (!this.far) { if (!mayBuild(24)) return; this.far = farPerson(this); this.host.add(this.far); this.isFar = null; built(); }
    const own = this.outfit && /^[cn]\d\d$/.test(this.outfit.full || '') ? 3.4 : 1, want = this.isFar ? d > 16 * own : d > 18.5 * own;   // the dress collection keeps its pallu and borders much further
    const slim = !!this.grown && d > (this.slim ? 9 : 10.5), trim = () => { if (slim === this.slim) return; this.slim = slim; if (!want) this.model.traverse((o) => { if (o.userData.fine) o.visible = !slim; }); };   // hair strips and lashes only where they can be seen
    if (want === this.isFar) return trim(); this.slim = null; this.isFar = want; this.far.material = want ? this.far.userData.farMat : this.far.userData.ghost;
    this.model.traverse((o) => { if (o.isMesh && o !== this.far) { o.visible = !want && !(this.bagOff && this.bagMeshes && this.bagMeshes.includes(o)); o.castShadow = false; } }); trim();
  }

  // long robes hide the legs underneath, so a swinging thigh can never poke through the cloth
  setLegCut(v) {
    const mat = this.bodyMesh.material; if (!mat.userData.cut) {
      mat.userData.foot = { value: -9 }; mat.userData.sl = { value: 0 }; mat.userData.leg = { value: new THREE.Vector4(0, 0, 0, 9) }; mat.userData.bare = { value: new THREE.Vector4(0, 0, 0, 0) }; mat.userData.jaw = { value: 0 }; mat.userData.arm = { value: new THREE.Vector4(0, 0, 0, 0) }; mat.userData.hood = { value: new THREE.Vector4(0, 0, 0, 0) }; mat.userData.cut = { value: new THREE.Vector2(0, 0) }; mat.onBeforeCompile = (sh) => { sh.uniforms.uCut = mat.userData.cut; sh.uniforms.uFoot = mat.userData.foot; sh.uniforms.uSl = mat.userData.sl; sh.uniforms.uLeg = mat.userData.leg; sh.uniforms.uJaw = mat.userData.jaw; sh.uniforms.uBare = mat.userData.bare; sh.uniforms.uArm = mat.userData.arm; sh.uniforms.uHood = mat.userData.hood;
        sh.vertexShader = 'varying vec3 vBp; varying float vIn; attribute vec2 aJaw; uniform float uJaw; uniform vec4 uLeg;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBp = position; vIn = aJaw.y * uJaw; transformed.y -= aJaw.x * uJaw * 0.016; transformed.z -= aJaw.x * uJaw * 0.005;\n if (uLeg.a < 5.0 && abs(position.x) < 0.26) transformed -= normal * 0.026 * smoothstep(uLeg.a + 0.05, uLeg.a + 0.4, position.y) * (1.0 - smoothstep(0.98, 1.05, position.y));');
        sh.fragmentShader = 'varying vec3 vBp; varying float vIn; uniform vec2 uCut; uniform float uFoot; uniform float uSl; uniform vec4 uBare; uniform vec4 uLeg; uniform vec4 uArm; uniform vec4 uHood;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n if (vBp.y > uCut.x && vBp.y < uCut.y && abs(vBp.x) < 0.26 || uCut.y > 1.35 && vBp.y > 1.2 && abs(vBp.x) > 0.105 && abs(vBp.x) < 0.25 || vBp.y < uFoot || abs(vBp.x) > 0.3 && abs(vBp.x) < uSl) discard;').replace('#include <color_fragment>', '#include <color_fragment>\n if (vBp.y > uLeg.a && vBp.y < 1.0 && abs(vBp.x) < 0.26) diffuseColor.rgb = uLeg.rgb;\n if (uArm.a > 0.1 && vBp.y > 1.0 && vBp.y < (uArm.a > 0.5 ? 1.47 : 1.4) && abs(vBp.x) > 0.13 && abs(vBp.x) < min(uArm.a, 0.45)) diffuseColor.rgb = uArm.rgb;\n if (uHood.a > 0.5 && vBp.y > 1.5 && abs(vBp.x) > 0.068 && vBp.z < 0.035) diffuseColor.rgb = uHood.rgb;\n if (uBare.a > 0.5) diffuseColor.rgb = mix(diffuseColor.rgb, uBare.rgb * diffuse, smoothstep(1.19, 1.24, vBp.y) * (1.0 - (uBare.a > 1.5 ? smoothstep(1.44, 1.5, vBp.y) : smoothstep(1.38, 1.45, vBp.y))) * (1.0 - smoothstep(0.2, 0.3, abs(vBp.x))) * (uBare.a > 1.5 ? 1.0 : 1.0 - smoothstep(-0.05, 0.03, vBp.z)));\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.05, 0.012, 0.012), smoothstep(0.02, 0.2, vIn));'); if (this.woman) herSkin(sh, this.grown); if (this.grown) sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n if (uLeg.a < 5.0 && position.y > uLeg.a && position.y < 1.0 && abs(position.x) < 0.26) { vec4 nq = projectionMatrix * vec4(mvPosition.xyz * (1.0 + 0.05 / max(0.3, length(mvPosition.xyz))), 1.0); gl_Position.z = nq.z / nq.w * gl_Position.w; }'); };
      { const key = this.woman && herPics.face_w ? (this.grown ? 'legcuthg' : 'legcuth') : this.grown ? 'legcutqg' : 'legcutq'; mat.customProgramCacheKey = () => key; } mat.needsUpdate = true; }
    v ? mat.userData.cut.value.set(v[0], v[1]) : mat.userData.cut.value.set(0, 0);
  }
  setOutfit(o) {
    this.opts.outfit = o; if (!this.mixer || this.half === 1) return; if (this.far) { this.dropFar(); this.isFar = false; this.model.traverse((m) => { if (m.isMesh) m.visible = true; }); }
    this.layers.forEach((m) => { this.host.remove(m); m.geometry.dispose(); }); this.layers = [];
    let r; try { r = this.neu ? { layers: [], bag: [], legCut: 0, footCut: -9 } : buildOutfit(this.bodyMesh, o); } catch (e) { if (!this.grown) throw e; console.warn('this dress could not be made', e); r = this.neu ? { layers: [], bag: [], legCut: 0, footCut: -9 } : buildOutfit(this.bodyMesh, defaultOutfit(0)); }   // then the new woman wears her tank top and leggings; the old one a top and trousers
    const robe = r.layers.find((m) => m.userData.long); this.longDress = !!robe; this.narrow = !!this.grown && r.layers.some((m) => m.userData.short); this.lapFit = null; this.wrapped = r.layers.some((m) => m.userData.wrapped); const cut = r.legCut && robe && r.legCut[0] < 0.4 ? [0.9, r.legCut[1]] : r.legCut || 0; this.setLegCut(cut);
    // under a long dress there are leggings of the same colour: a leg that swings out is whole, and nothing bare shows through the cloth
    { const L = this.bodyMesh.material.userData.leg.value; if (cut && cut !== r.legCut) { const c = robe.material.color; L.set(c.r * 0.8, c.g * 0.8, c.b * 0.8, robe.userData.hem > 0.14 ? robe.userData.hem + 0.02 : 0.1); } else L.set(0, 0, 0, 9); }
    // no skin under a long sleeve, so a bent elbow never shows through
    { let q = 0; for (const m of r.layers) m.traverse((x) => { const F = x.userData.fab; if (F && F.cutX > 0.45 && F.cutX < 2 && !(x.material && x.material.transparent)) q = Math.max(q, F.cutX - 0.035); }); this.bodyMesh.material.userData.sl.value = q; }
    // the seam under the arm and the ears under a scarf: whatever shows there has the colour of the cloth
    { const U = this.bodyMesh.material.userData, sleeve = (lo) => r.layers.find((m) => { const F = m.userData.fab; return F && F.cutX > lo && F.cutX < 2 && F.hi > 1.3; }), long = /^c\d\d$/.test(o.full || '') && !r.bare && U.sl.value > 0.4 && sleeve(0.45), S = long || (!r.bare && !/^n\d\d$/.test(o.full || '') && sleeve(0.28)), H = r.layers.find((m) => m.userData.fab && m.userData.fab.clip === 3); for (const [u, m] of [[U.arm, S], [U.hood, H]]) m ? u.value.set(m.material.color.r, m.material.color.g, m.material.color.b, m === S && !long ? 0.2 : 1) : u.value.set(0, 0, 0, 0); }
    this.bodyMesh.material.userData.bare.value.set(BASE_SKIN.r, BASE_SKIN.g, BASE_SKIN.b, r.bare || 0);   // an open back shows plain skin
    r.layers.forEach((m) => { this.host.add(m); this.layers.push(m); }); this.skirtOn = false; this.footCut = r.footCut; this.unshod = undefined; this.shoesOff(this.shoeless); this.bodyMesh.material.userData.foot.value = this.unshod ? -9 : r.footCut; this.bagMeshes = r.bag; r.bag.forEach((m) => { m.visible = !this.bagOff; this.host.add(m); this.layers.push(m); }); this.outfit = o; this.armOut = this.roomFor(r.layers); this.brim = r.brim; this.hideHair = r.hideHair; if (this.half !== 2) this.buildHair(o, r.hideHair); if (this.hn) { this.hn.dress(); this.hn.hideOld(); }
  }

  // the bag comes off at home, in the masjid and in the car
  setBag(on) { if (this.bagOff === !on) return; this.bagOff = !on; (this.bagMeshes || []).forEach((m) => { m.visible = on && !this.isFar; }); if (this.far) { this.dropFar(); this.isFar = false; this.model.traverse((m) => { if (m.isMesh) m.visible = true; }); (this.bagMeshes || []).forEach((m) => { m.visible = on; }); } }
  buildHair(o, hide) {
    const flat = hide === 'short', veiled = hide === 'veil'; this.capped = flat; if (flat || veiled) hide = false;   // under a cap the hair is cut off at the brim
    const under = (mat) => { if (!flat) return mat; const was = mat.onBeforeCompile, wk = mat.customProgramCacheKey(); mat.onBeforeCompile = (sh, r) => { if (was) was.call(mat, sh, r); sh.vertexShader = 'varying float vHy;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvHy = position.y;'); sh.uniforms.uBrim = { value: this.brim || 1.712 }; sh.fragmentShader = 'varying float vHy; uniform float uBrim;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n if (vHy > uBrim) discard;'); }; mat.customProgramCacheKey = () => (/^herhair/.test(wk) ? 'undercaph' : 'undercap'); return mat; };
    [...this.hairMeshes, ...this.hairFx].forEach((m) => { this.host.remove(m); if (m.geometry && !m.userData.shared) m.geometry.dispose(); }); this.hairMeshes = []; this.hairFx = [];
    const body = this.bodyMesh, woman = this.woman, H = assets.hair, style = veiled ? 'buzzed' : o.hair && o.hair !== 'auto' ? o.hair : (this.legacyLong ? 'long' : woman ? 'buns' : 'short');
    const hc = o.hairC != null ? HAIRCOLS[o.hairC % HAIRCOLS.length] : this.baseHair, bc = o.beardC != null ? HAIRCOLS[o.beardC % HAIRCOLS.length] : hc;
    const mine = style === 'long' || style === 'buns' ? 1 : style === 'short' ? 0 : woman ? 1 : 0, move = mine === (woman ? 1 : 0) ? 0 : woman ? -1 : 1;
    const fromModel = (g, color, alpha) => g.scene.traverse((m) => { if (!m.isSkinnedMesh) return; const mat = under(m.material.clone()); mat.color.set(color); if (alpha) { mat.transparent = true; mat.opacity = alpha; mat.depthWrite = false; } const hm = new THREE.SkinnedMesh(warpGeo(fitHair(m.geometry, move), this.opts.face, woman ? 0 : 0.043, false, this.grown), mat);  hm.bind(body.skeleton, m.bindMatrix); hm.frustumCulled = false; hm.castShadow = !alpha; this.host.add(hm); (alpha ? this.hairFx : this.hairMeshes).push(hm); });
    const model = woman ? null : { short: H.parted, buzzed: woman ? H.buzzedF : H.buzzed, long: H.long, buns: H.buns, pony: null, curly: null }[style];
    if (model && !hide) fromModel(model, hc);
    if (!hide) hairExtra(body, woman && style === 'short' ? 'crop' : style, hc, this.skin, [body, ...this.layers.filter((m) => !(this.bagMeshes || []).includes(m))]).forEach((m) => { under(m.material); this.host.add(m); this.hairMeshes.push(m); });
    if (!hide && !flat && !model && !/^(bald|thin)$/.test(style)) { const hl = hairlineOn(body, this.plain, hc, woman ? 0 : 0.043); if (hl) { this.host.add(hl); this.hairFx.push(hl); } }
    if (o.flo && !veiled && !hide && !flat) flowerHair(body, o.flo, style, [body, ...this.hairMeshes, ...this.hairFx, ...this.layers.filter((m) => !(this.bagMeshes || []).includes(m))]).forEach((m) => { this.host.add(m); this.hairMeshes.push(m); });
    
    { const n = nails(body, this.skin || '#c98f6a', (woman ? 'w' : 'm') + (this.opts.kid ? 'k' : '')); n.userData.old = 1; this.host.add(n); this.hairFx.push(n); if (this.grown) { const t = toesOn(body); t.userData.old = 1; this.host.add(t); this.hairFx.push(t); } }
    const sw = this.swing = new HairSwing((/pony/.test(style) ? 1.68 : 1.6) + (woman ? 0 : 0.043), /pony/.test(style) ? 0.33 : style === 'long' ? 0.36 : 0.5); this.hairMeshes.forEach((m) => sw.dress(m));
    beardOn(body, this.plain, o.beard, bc, this.opts.face, woman ? 0 : 0.043, rigid).forEach((m) => { this.host.add(m); this.hairFx.push(m); }); if (this.hn) this.hn.hideOld();
  }

  setName(name, sc = 1) {
    if (this.tag) this.group.remove(this.tag);
    if (!name) return;
    name = name.slice(0, 26); const c = document.createElement('canvas'), x = c.getContext('2d'); x.font = 'bold 26px system-ui'; const wd = Math.max(256, Math.ceil(x.measureText(name).width) + 56); c.width = wd; c.height = 64; x.fillStyle = 'rgba(20,30,40,.7)';
    x.beginPath(); x.roundRect(8, 10, wd - 16, 44, 22); x.fill();
    x.fillStyle = '#fff'; x.font = 'bold 26px system-ui'; x.textAlign = 'center'; x.fillText(name, wd / 2, 42);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthWrite: false }));
    sp.scale.set(1.2 * wd / 256, 0.3, 1); sp.position.y = 2.15 * sc / (this.group.scale.y || 1); sp.renderOrder = 10; this.tag = sp; this.group.add(sp);
  }

  setPose(p, side = 1) { if (this.pose === p && this.kissSide === side) return; this.pose = p; this.poseT = 0; this.kissSide = side; }

  // point a limb (bone -> child) along a direction given in the avatar's own frame (x = its left, y up, z forward)
  aim(bone, child, dx, dy, dz, k) { this.keepBone(bone);
    this.group.updateWorldMatrix(true, false); bone.updateWorldMatrix(true, true);
    _m.extractRotation(this.group.matrixWorld); _d.set(dx, dy, dz).normalize().applyMatrix4(_m);
    bone.getWorldPosition(_a); child.getWorldPosition(_b); _b.sub(_a).normalize();
    _q.setFromUnitVectors(_b, _d); bone.parent.getWorldQuaternion(_pq);
    _t.copy(bone.quaternion).premultiply(_pq).premultiply(_q).premultiply(_pq.invert());
    bone.quaternion.slerp(_t, k); bone.updateMatrixWorld(true);
  }
  // rotate a bone about an axis of the avatar frame
  twist(bone, ax, ay, az, ang) {
    if (!this.kept) this.kept = new Map(); if (!this.kept.has(bone)) this.kept.set(bone, bone.quaternion.clone());   // put back before the next frame: a still clip does not write its bones again, so turns would add up
    this.group.updateWorldMatrix(true, false); bone.updateWorldMatrix(true, false);
    _m.extractRotation(this.group.matrixWorld); _d.set(ax, ay, az).applyMatrix4(_m); _q.setFromAxisAngle(_d, ang);
    bone.parent.getWorldQuaternion(_pq); _t.copy(bone.quaternion).premultiply(_pq).premultiply(_q).premultiply(_pq.invert()); bone.quaternion.copy(_t); bone.updateMatrixWorld(true);
  }

  // Steps follow the ground really covered, so the feet stay where they are put: longer and quicker steps the faster one goes, small ones for children and old people
  gait(tg, dt, s) {
    const g = this.group.position, P = this.last || (this.last = { x: g.x, z: g.z, v: 0 }), d = Math.hypot(g.x - P.x, g.z - P.z), v = d / Math.max(dt, 0.001); P.x = g.x; P.z = g.z;
    const real = v > 0.05 && v < 12, want = (real ? v : s < 0.7 ? s * 2.4 : s * 4.6) / this.group.scale.y; P.v = P.v ? P.v + (want - P.v) * Math.min(1, dt * 8) : want;
    const u = P.v, f = u < 2.5 ? 0.35 + 0.42 * Math.sqrt(u) : Math.min(1.35, 1.014 + (u - 2.5) * 0.02), long = u / f; this.step = (this.step + f * dt) % 1;
    if (long < 1.26) { tg.Walk_Loop = Math.max(0.35, long / 1.26); tg.Idle_Loop = 1 - tg.Walk_Loop; } else { tg.Jog_Fwd_Loop = Math.min(1, (long - 1.26) / 4); tg.Walk_Loop = 1 - tg.Jog_Fwd_Loop; if (s > 1.25 && this.act.Sprint_Loop) { tg.Sprint_Loop = 0.8 * Math.min(1, (s - 1.1) / 0.3); tg.Jog_Fwd_Loop *= 1 - tg.Sprint_Loop; tg.Walk_Loop *= 1 - tg.Sprint_Loop; } }
  }
  // empty hands hang with the palm to the leg and the thumb in front
  restHands(dt, on) {
    this.handK = (this.handK || 0) + ((on ? 1 : 0) - (this.handK || 0)) * Math.min(1, dt * 7); if (this.handK < 0.02) return; const B = this.bones, Q = this.handQ = [];
    for (const [s, sg] of [['l', 1], ['r', -1]]) { const b = B['upperarm_' + s]; if (b) { Q.push([b, b.quaternion.clone()]); this.twist(b, 0, 0, 1, sg * ((this.woman ? 0.075 : 0.095) + (this.armOut || 0)) * this.handK); } }
    for (const [s, sg] of [['l', -1], ['r', 1]]) for (const [n, c, a] of [['lowerarm_', 'hand_', 0.3], ['hand_', 'index_01_', 0.2]]) { const b = B[n + s], ch = B[c + s]; if (!b || !ch) continue; Q.push([b, b.quaternion.clone()]); _d.copy(ch.position); if (n === 'hand_' && B['ring_01_' + s]) _d.add(B['ring_01_' + s].position); b.quaternion.multiply(_q.setFromAxisAngle(_d.normalize(), sg * a * this.handK)); }
    for (const s of ['l', 'r']) { const b = B['thumb_01_' + s], c = B['thumb_02_' + s], i = B['index_01_' + s], j = B['index_02_' + s]; if (!b || !c || !i || !j) continue; Q.push([b, b.quaternion.clone()]); _a.copy(c.position).normalize().applyQuaternion(b.quaternion); _b.copy(j.position).normalize().applyQuaternion(i.quaternion); _pq.identity().slerp(_q.setFromUnitVectors(_a, _b), 0.5 * this.handK); b.quaternion.premultiply(_pq); }
  }
  // everybody walks a little differently: shoulders that swing more or less, a look around now and then, leaning into a turn
  manner(dt) {
    const B = this.bones, S = this.style, go = 1 - this.w.Idle_Loop, a = Math.sin(this.step * 6.2832), ry = this.group.rotation.y; let dr = ry - (this.lastRy ?? ry); this.lastRy = ry; dr = Math.atan2(Math.sin(dr), Math.cos(dr)) / Math.max(dt, 0.001);
    this.bank = (this.bank || 0) + (Math.max(-0.09, Math.min(0.09, -dr * 0.025 * Math.min(1.5, this.speed))) - (this.bank || 0)) * Math.min(1, dt * 6); this.body.rotation.z += this.bank; this.body.rotation.x += S.lean * go;
    if (B.spine_02) this.twist(B.spine_02, 0, 1, 0, a * S.swing * go); if (B.spine_01) this.twist(B.spine_01, 0, 0, 1, a * S.sway * go);
    if (B.neck_01 && this.speed < 0.7) { S.t += dt; const q = Math.sin(S.t * S.r), k = Math.max(0, Math.abs(q) - 0.55) / 0.45; this.twist(B.neck_01, 0, 1, 0, Math.sign(q) * k * k * (3 - 2 * k) * 0.5 * go); }
  }
  update(dt, speed) {
    if (!this.mixer || this.half) { if (!this.lazy || !mayBuild(this.half ? 24 : crowdPace.gap)) return; this.buildNext(); built(); if (this.half) return; }
    if (this.isFar) { this.acc += dt; if (this.acc < 0.045) return; dt = this.acc; this.acc = 0; }   // far people move in slightly bigger steps
    this.speed += (speed - this.speed) * Math.min(1, dt * 10); const p = this.pose; let s = this.speed;
    // nobody glides: whoever is moved over the ground without a pose takes steps
    { const g = this.group.position, G = this.seen || (this.seen = { x: g.x, z: g.z, v: 0 }), v = Math.hypot(g.x - G.x, g.z - G.z) / Math.max(dt, 0.001); G.x = g.x; G.z = g.z; G.v += ((v < 4 ? v : 0) - G.v) * Math.min(1, dt * 6); if (!p && s < 0.08 && G.v > 0.16) s = Math.min(0.5, G.v * 0.4); }
    const tg = {}; for (const n of CLIPS) tg[n] = 0;
    const PC = { ride: 'Sitting_Idle_Loop', sit: 'Sitting_Idle_Loop', eat: 'Sitting_Idle_Loop', read: 'Sitting_Idle_Loop', sew: 'Sitting_Idle_Loop', type: 'Sitting_Idle_Loop', sitpray: 'Sitting_Idle_Loop', dance: 'Dance_Loop', talk: 'Idle_Talking_Loop', talk2: 'Sitting_Talking_Loop', angry: 'Idle_Talking_Loop' };
    if (p && PC[p] && this.act[PC[p]]) tg[PC[p]] = 1; else if (p) tg.Idle_Loop = 1;
    else if (s < 0.08) tg.Idle_Loop = 1; else this.gait(tg, dt, s);
    const k = Math.min(1, dt * 9);
    for (const n in this.act) { this.w[n] += (tg[n] - this.w[n]) * k; const a = this.act[n]; a.enabled = this.w[n] > 0.004 || tg[n] > 0; a.setEffectiveWeight(Math.max(0.0001, this.w[n])); }
    if (this.act.Idle_Talking_Loop) this.act.Idle_Talking_Loop.timeScale = p === 'angry' ? 2.1 : 1;
    for (const n in STEP) { const a = this.act[n]; if (a) { a.timeScale = 0; a.time = ((this.step + STEP[n]) % 1) * a.getClip().duration; } }
    this.act.Idle_Loop.timeScale = p === 'sleep' ? 0.25 : 1;
    this.hands.back(); if (this.handQ) for (const [b, q] of this.handQ) b.quaternion.copy(q); this.handQ = null; if (this.kept) { for (const [b, q] of this.kept) b.quaternion.copy(q); this.kept.clear(); } if (this.stance) endStance(this);
    this.mixer.update(dt); this.settleNeck();
    const b = this.body; b.rotation.set(this.stoop || 0, 0, 0); b.position.set(0, 0, 0); { const q = p && SEATED.has(p) ? 1 : 0; this.sitK = p || this.sitK === undefined ? q : this.sitK * Math.max(0, 1 - dt * 7); if (this.sitK > 0.01) b.position.z = 0.27 * this.sitK; const C = this.bodyMesh && this.bodyMesh.material.userData.cut, L = this.outfit && !this.isFar && C && C.value; if (L && L.y > 0.5 && L.x < 0.45) { const up = q || p === 'ride' || p === 'kiss'; if (up && L.x < 0.4) { this.cut0 = L.x; L.x = 0.42; } else if (!up && L.x === 0.42 && this.cut0 !== undefined) L.x = this.cut0; } }   // the clip sits a little behind the spot: bring the hips over the middle of the seat
    if (!p && !this.isFar && (this.longDress || this.narrow) && this.w.Idle_Loop < 0.95) this.smallSteps((1 - this.w.Idle_Loop) * (this.longDress ? 1 : 1.1));
    if (!this.isFar) this.shoesOff(this.shoeless || p === 'pray' || p === 'kneel' || p === 'dua' || p === 'sleep');
    if (!this.isFar) this.skirts(p && (SEATED.has(p) || p === 'ride') ? 2 : p && (MOVES.has(p) && !(this.grown && UPRIGHT.test(p)) || PLANTED.has(p)) ? 1 : 0);
    if (this.fit && this.sitK > 0.01) this.chairFit(this.sitK);
    if (!p && !this.isFar && this.w.Idle_Loop < 0.9) this.manner(dt); if (this.grown) { this.sink = (this.sink || 0) + ((p ? 0 : 1) - (this.sink || 0)) * Math.min(1, dt * 8); if (this.sink > 0.01) { b.position.y -= this.sink * sinkOf(this.w, this.step); if (!p && !this.isFar) { herStance(this, this.sink * Math.max(0, this.w.Idle_Loop * 1.25 - 0.25), this.idleT = (this.idleT || 0) + dt); herSteps(this); } } } if (!this.isFar) this.restHands(dt, !p && this.arm < 0.02 && !this.carryArms && !this.rainArm); if (this.grown && !this.isFar && !p && this.arm < 0.02 && !this.carryArms && !this.rainArm) herWalkHands(this, 1 - this.w.Idle_Loop);
    if (p) { this.poseT += dt; this.applyPose(dt); } else this.poseT = 0;
    this.arm += ((p === 'hug' || p === 'kiss' ? 1 : 0) - this.arm) * Math.min(1, dt * 6);
    if (this.arm > 0.02) this.armsEmbrace(p, this.arm); else if (this.lidOn) this.lids(0);
    if (p && MOVES.has(p)) move(this, p, this.poseT); if (this.linen && this.linen.g.visible && !/^(launder|hangup|takein|foldup)$/.test(p || '')) this.linen.hide();
    if (p === 'kite') this.kitePose(this.poseT);
    if (p === 'cook') this.cookPose(this.poseT);
    if (p === 'chop') this.chopPose(this.poseT);
    if (this.grown && !this.isFar && !this.onSw && (p === 'sit' || p === 'eat' || p === 'read' || p === 'sew' || p === 'type')) flatFeet(this, this.sitK);
    if (p === 'drink') this.drinkPose(this.poseT);
    if (p === 'net') this.netPose(this.poseT);
    if (p === 'fish') this.fishPose(this.poseT);
    if (p === 'pray' || p === 'kneel') this.prayPose(this.poseT, p === 'kneel');
    if (p === 'sitpray') this.sitPray(this.poseT);
    this.spread(p === 'ground' || p === 'pray' || p === 'kneel' || p === 'squat' || p === 'turnspit');
    if (p === 'eat' || p === 'nibble' || p === 'read' || p === 'sew' || p === 'type') this.lapPose(p, this.poseT);
    if (p === 'munch') this.drinkPose(this.poseT, true); this.toolHold(p);
    if (p === 'ride') this.ridePose(dt);
    if (!p && this.carryArms === 'two') this.carryPose(); else if (!p && (this.carryArms === 'hip' || this.carryArms === 'down' || this.carryArms === 'head')) this.holdPose(this.carryArms); else if (!p && this.rainArm) this.rainPose(this.rainArm);
    if (!this.isFar) this.holding(p); if (this.onSw && p === 'sit') onSwing(this, this.onSw); else if (this.grown && !this.isFar && p === 'sit') lapHands(this, dt); else this.lapK = 0;
    if (this.carryType === 'broom' && this.carryObj) this.broomHold(p); else if (this.carryType === 'can' && this.carryObj) this.canHold(p, dt);
    if (this.swing && !this.isFar) this.swing.step(dt, this.bones.Head, this.group.rotation.y, p === 'sleep', this.seat && !(this.seat.veh.userData.rig || {}).two ? 0.08 : 1);
    if (p === 'fall') { const k = Math.min(1, this.poseT * 4), up = Math.max(0, Math.min(1, (this.poseT - 2.2) * 2.5)); b.rotation.x = -1.45 * k * (1 - up); b.position.y = 0.1 * k * (1 - up); }
    if (this.hn && !this.isFar && this.group.visible) this.hn.tick();
  }
  // the watering can hangs from the hand; while watering it tips forward and the water runs out of the rose
  canHold(p, dt) { const B = this.bones, o = this.carryObj, on = p === 'water', { water: W, wet } = o.userData; if (!this.isFar) this.hands.orient('r', this.hands.turn('r', on ? [0.25, -0.9, 0.35] : [0.05, -1, 0.12], [1, 0.2, 0])); this.group.updateWorldMatrix(true, false); B.hand_r.updateWorldMatrix(true, true); o.position.copy(this.group.worldToLocal(B.middle_01_r.getWorldPosition(_a))).add(_b.set(0.012, -0.022, 0));
    const k = on ? Math.min(1, Math.max(0, (this.poseT - 0.45) / 0.5)) : 0, a = 0.62 * k * k * (3 - 2 * k); { let yw = on ? 0.18 : 0; if (on && this.pourAt) { _d.copy(this.pourAt); this.group.worldToLocal(_d); yw = Math.max(-0.9, Math.min(0.9, Math.atan2(_d.x - o.position.x, _d.z - o.position.z))) * Math.min(1, this.poseT * 2.5); } o.rotation.set(a, yw, 0, 'YXZ'); } W.visible = wet.visible = k > 0.95 && !this.isFar; if (!W.visible) { this.wetT = 0; return; }
    this.wetT = (this.wetT || 0) + dt; const Y = new THREE.Vector3(0, -0.03, 0.378).applyEuler(o.rotation).add(o.position), D = new THREE.Vector3(0, 0.12, 1).normalize().applyEuler(o.rotation), S = this.poseT; let v = 0.85, fall = (Math.sqrt((D.y * v) ** 2 + 19.6 * Math.max(0.05, Y.y - 0.02)) + D.y * v) / 9.8, floor = 0.002;
    if (this.pourAt) { const T = this.group.worldToLocal(this.pourAt.clone()), d = Math.max(0.06, Math.hypot(T.x - Y.x, T.z - Y.z)), e = 0.12; floor = T.y; fall = Math.sqrt(Math.max(0.02, d * e + Y.y - T.y) / 4.9); v = d / fall; D.set((T.x - Y.x) / d, e, (T.z - Y.z) / d); }   // the water is aimed: it lands on the soil of this plant
    for (let i = 0; i < W.count; i++) { const r1 = Math.sin(i * 12.99) * 0.5, r2 = Math.sin(i * 78.23) * 0.5, u = ((S / fall) + i * 0.618) % 1, e = u * fall, w = 1 + r2 * 0.25; _a.set(Y.x + (D.x * v * w + r1 * 0.2) * e + r1 * 0.045, Math.max(floor + 0.013, Y.y + D.y * v * e - 4.9 * e * e + r2 * 0.03), Y.z + D.z * v * w * e); _d.set(D.x * v, D.y * v - 9.8 * e, D.z * v); const L = _d.length(); _q.setFromUnitVectors(_b.set(0, 1, 0), _d.multiplyScalar(1 / L)); W.setMatrixAt(i, _m.compose(_a, _q, _b.set(1, 1.4 + L * 1.1, 1))); } W.instanceMatrix.needsUpdate = true;
    const z = Y.z + D.z * v * fall, x = Y.x + D.x * v * fall; if (this.wetT < 0.05 + dt) wet.position.set(x, floor + 0.012, z); else wet.position.lerp(_a.set(x, floor + 0.012, z), Math.min(1, dt * 1.5)); const g = Math.min(1, this.wetT / 3.5); if (this.pourAt && floor > 0.1) wet.scale.setScalar(0.4 + 0.25 * g); else wet.scale.set(0.5 + 0.7 * g, 0.4 + 0.5 * g, 1); wet.material.opacity = 0.36 * g; }
  // the broom stays in the fist; while sweeping its tips brush over the ground from side to side, a little behind the hand
  broomHold(p) { const B = this.bones, o = this.carryObj, on = p === 'sweep'; if (on && !this.isFar) this.hands.orient('r', this.hands.turn('r', [0.25, -0.35, 1], [1, 0.1, -0.2])); this.group.updateWorldMatrix(true, false); B.hand_r.updateWorldMatrix(true, true); const w = this.group.worldToLocal(B.middle_01_r.getWorldPosition(_a)); o.position.copy(w).add(_b.set(0.012, -0.012, 0));
    if (on) { const s = this.poseT * 3.4 - 0.55, f = 0.62 * Math.sin(s) - 0.12, L = 0.76, h = Math.min(L, Math.max(0.1, o.position.y - 0.012 - 0.05 * Math.max(0, -Math.cos(s)))), r = Math.sqrt(L * L - h * h); _b.set(Math.sin(f) * r, -h, Math.cos(f) * r).normalize(); } else _b.set(-0.06, -1, 0.3).normalize();
    o.quaternion.setFromUnitVectors(_d.set(0, -1, 0), _b); }
  // the fingers close round what we hold; the hair follows the head
  holding(p) { const H = this.hands, h = p && HOLDS[p], c = !p && this.carryArms; if (h) { if (p === 'sit') for (const [n, a] of [['lowerarm_l', -0.13], ['lowerarm_r', -0.06]]) { H.keep(this.bones[n]); this.twist(this.bones[n], 1, 0, 0, a); } if (h[0]) H.set('l', h[0]); if (h[1]) H.set('r', h[1]); if (p === 'pray') { const t = this.poseT % 50, u = Math.max(0, Math.min(1, (t - 37.2) / 0.6)) - Math.max(0, Math.min(1, (t - 44.6) / 0.8)); if (u > 0) H.set('r', 'point', u); /* one finger raised in the last sitting */ } if (p === 'sweep' && this.carryType === 'bucket' && this.carryObj) { const B = this.bones; B.hand_r.updateWorldMatrix(true, true); this.carryObj.position.copy(this.group.worldToLocal(B.middle_01_r.getWorldPosition(_a))).add(_b.set(0, -0.245, 0)); } }
    else if (c === 'two') for (const [s, q] of [['l', 1], ['r', -1]]) { H.orient(s, H.turn(s, [-0.2 * q, 0.02, 1], [-0.05 * q, 1, 0])); H.set(s, 'palm'); } else if (c === 'down') H.set('r', 'grip'); else if (c === 'hip') H.set('l', 'scoop'); else if (c === 'head') H.set('r', 'cup'); else if (!p && (this.carryType === 'pbag' || this.carryType === 'balloon')) H.set('r', 'grip');
    let j = 0; if (p === 'eat' || p === 'nibble') { const c = (this.poseT % 2.6) / 2.6; j = c < 0.42 ? Math.sin(Math.min(1, Math.max(0, (c - 0.18) / 0.24)) * Math.PI) : c < 0.92 ? 0.17 * (0.5 - 0.5 * Math.cos(this.poseT * 11)) : 0; } else if (p === 'munch') { const c = (this.poseT % 2.8) / 2.8; j = c > 0.2 && c < 0.42 ? 0.9 : c > 0.5 ? 0.17 * (0.5 - 0.5 * Math.cos(this.poseT * 11)) : 0; } else if (p === 'drink') { const c = (this.poseT % 2.8) / 2.8; j = c > 0.18 && c < 0.7 ? 0.3 : 0; } else if (p === 'talk' || p === 'talk2' || p === 'angry') { const t = this.poseT; j = Math.max(0, Math.sin(t * 9.1) * 0.5 + Math.sin(t * 14.7 + 1) * 0.35) * (Math.sin(t * 1.3) > -0.5 ? 0.5 : 0); } else if (p === 'laugh') j = 0.55 + 0.2 * Math.sin(this.poseT * 13); this.jawV = (this.jawV || 0) + (j - (this.jawV || 0)) * 0.5; this.jaw(this.jawV < 0.01 ? 0 : this.jawV);
    if (this.bite && p !== 'eat' && p !== 'nibble') this.bite.visible = false; }
  // long cloth bends at the knees when we sit
  // in a masjid, and for every prayer, the shoes are off
  shoesOff(on) { on = !!on; if (this.unshod === on) return; this.unshod = on; for (const m of this.layers) if (m.userData.shoe) m.visible = !on; const f = this.bodyMesh && this.bodyMesh.material.userData.foot; if (f && this.footCut !== undefined) f.value = on ? -9 : this.footCut; }
  // in a long dress the steps are shorter: the knees stay inside the cloth and the heels do not fly up
  smallSteps(k) {
    const B = this.bones, g = this.group, D = this.stepD || (this.stepD = [0, 1, 2, 3, 4].map(() => new THREE.Vector3())), at = (b, v) => g.worldToLocal(b.getWorldPosition(v)); g.updateWorldMatrix(true, true); const low = () => Math.min(at(B.ball_l, D[3]).y, at(B.ball_r, D[4]).y, at(B.foot_l, D[3]).y - 0.07, at(B.foot_r, D[4]).y - 0.07), y0 = low();
    for (const s of ['l', 'r']) { const T = B['thigh_' + s], C = B['calf_' + s], F = B['foot_' + s], a = at(T, D[0]), b = at(C, D[1]), c = at(F, D[2]); const tx = b.x - a.x, ty = b.y - a.y, tz = b.z - a.z, cx = c.x - b.x, cy = c.y - b.y, cz = c.z - b.z, L1 = Math.hypot(ty, tz), L2 = Math.hypot(cy, cz);
      let th = Math.atan2(tz, -ty), ca = Math.atan2(cz, -cy); const t2 = th * (th > 0 ? 0.42 : 0.62), c2 = Math.max(-0.95, ca * (ca < 0 ? (this.wrapped ? 0.12 : 0.5) : 0.62) + (t2 > 0 ? 0 : 0)); th += (t2 - th) * k; ca += (Math.min(c2, t2 + 0.02) - ca) * k;
      if (!this.kept) this.kept = new Map(); for (const b2 of [T, C, F]) if (!this.kept.has(b2)) this.kept.set(b2, b2.quaternion.clone()); const fq = F.getWorldQuaternion(_t.clone());
      this.aim(T, C, tx, -Math.cos(th) * L1, Math.sin(th) * L1, 1); this.aim(C, F, cx, -Math.cos(ca) * L2, Math.sin(ca) * L2, 1); const pq = C.getWorldQuaternion(_pq.clone()).invert(), own = F.quaternion.clone(); F.quaternion.copy(pq.multiply(fq)).slerp(own, 0.45); F.updateMatrixWorld(true); }
    this.body.position.y += Math.max(-0.06, Math.min(0.12, y0 - low())); g.updateWorldMatrix(false, true);
  }
  skirts(on) { // 0 walking, 1 bowing, kneeling or bending: a skirt follows the legs, 2 on a seat: the shirt lies in the lap too
     if (this.skirtOn === on) return; this.skirtOn = on; for (const m of this.layers) if (m.userData.sit && (on === 2 || m.userData.seated)) { const u = m.userData, [P, N] = on === 2 ? u.sit.seat : u.sit.stand, a = on === 2 ? u.sit.skin : u.skins[on ? 1 : 0]; u.seated = on === 2; m.geometry.setAttribute('position', P); m.geometry.setAttribute('normal', N); m.geometry.setAttribute('skinIndex', a[0]); m.geometry.setAttribute('skinWeight', a[1]); } else if (m.userData.skins) { const a = m.userData.skins[on === 2 || on && m.userData.robe ? 1 : 0]; m.geometry.setAttribute('skinIndex', a[0]); m.geometry.setAttribute('skinWeight', a[1]); } }
  // chairs are made for one height: a shorter or taller person still sits on the seat, with the feet on the floor
  chairFit(k) { const B = this.bones, g = this.group, sc = g.scale.y, up = 0.46 * (1 - sc) / sc * k, F = []; g.updateWorldMatrix(true, true); for (const s of ['l', 'r']) F.push(B['foot_' + s].getWorldPosition(new THREE.Vector3())); this.body.position.y += up; if (this.dangle) return; g.updateWorldMatrix(false, true); ['l', 'r'].forEach((s, i) => this.reach(B['thigh_' + s], B['calf_' + s], B['foot_' + s], F[i], 0, 0.5, 1, k)); }
  // riding: this person sits on veh as 'driver' or 'pillion'. Hips go to the seat, hands to the grips, feet to the pedals or foot rests
  setSeat(veh, role = 'driver') { if (!veh) { if (this.seat) { this.seat = null; this.group.rotation.z = 0; } return; } if (this.seat && this.seat.veh === veh && this.seat.role === role) return; this.seat = { veh, role, t: 0, stand: 1, px: veh.position.x, pz: veh.position.z }; }
  // sitting on the floor or praying: long cloth lies down on the ground around us, it never goes into it
  spread(on) { if (!on && !this.spreadOn) return; this.spreadOn = on; if (on) { this.group.getWorldPosition(_a); this.bones.pelvis.getWorldPosition(_b); } const k = on && this.pose !== 'pray' && this.pose !== 'kneel' ? Math.min(1, Math.max(0, (0.52 - (_b.y - _a.y)) / 0.14)) : 0, x = this.pose === 'ground' ? 1 : 0, ry = this.group.rotation.y, long = this.layers.some((m) => m.userData.long);
    for (const m of this.layers) if (m.userData.pool) { m.userData.pool.value.set(_b.x, _a.y + 0.012, _b.z, on ? 1 : 0); m.userData.lap.value.set(Math.sin(ry), Math.cos(ry), long && m.userData.robe ? k : 0, x); } }
  // in a long dress one sits sideways behind the rider
  // how much further out the arms hang so that the hands stay outside a wide skirt (measured beside the hips, at hand height)
  roomFor(layers) {
    let w = 0; for (const m of layers) { const p = m.geometry && m.geometry.attributes.position; if (!p || !m.isSkinnedMesh) continue; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0.66 && y < 0.86 && Math.abs(p.getZ(i)) < 0.09) w = Math.max(w, Math.abs(p.getX(i))); } }
    this.skirtW = w; return Math.max(0, Math.min(0.2, (w - 0.2) / 0.55));
  }
  sideways() { const o = this.outfit || {}; return this.woman && (/^(saree|silk|abaya|abayae|anarkali|c(?!06|09|16|24)\d\d)$/.test(o.full) || (!o.full && o.bottom === 'longskirt')); }
  // a bone we turn goes back before the next frame: a clip that stands still (sitting legs!) does not write it again, so the turns would add up
  keepBone(b) { if (!this.kept) this.kept = new Map(); if (!this.kept.has(b)) this.kept.set(b, b.quaternion.clone()); }
  aimAt(bone, child, w, k = 1) { this.keepBone(bone); bone.updateWorldMatrix(true, true); bone.getWorldPosition(_a); child.getWorldPosition(_b); _b.sub(_a).normalize(); _d.copy(w).sub(_a).normalize(); _q.setFromUnitVectors(_b, _d); bone.parent.getWorldQuaternion(_pq); _t.copy(bone.quaternion).premultiply(_pq).premultiply(_q).premultiply(_pq.invert()); bone.quaternion.slerp(_t, k); bone.updateMatrixWorld(true); }
  // two-bone reach: a-b-c so that c arrives at the point w, bending towards the direction (px, py, pz) of the avatar
  reach(a, b, c, w, px, py, pz, k = 1) { a.updateWorldMatrix(true, true); const A = a.getWorldPosition(new THREE.Vector3()), Bp = b.getWorldPosition(new THREE.Vector3()), Cp = c.getWorldPosition(new THREE.Vector3()), l1 = A.distanceTo(Bp), l2 = Bp.distanceTo(Cp), n = w.clone().sub(A), D = Math.max(Math.abs(l1 - l2) + 0.01, Math.min(n.length(), (l1 + l2) * 0.997)); n.normalize(); const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); this.group.updateWorldMatrix(true, false); _m.extractRotation(this.group.matrixWorld); const p = new THREE.Vector3(px, py, pz).applyMatrix4(_m); p.addScaledVector(n, -p.dot(n)).normalize(); this.aimAt(a, b, A.clone().addScaledVector(n, x).addScaledVector(p, h), k); this.aimAt(b, c, A.clone().addScaledVector(n, D), k); }
  // closes the fingers round a grip (worked out once, then kept)
fist(s, amt) { this.hands.set(s, 'grip', Math.min(1, amt)); }
  ridePose(dt) { const R = this.seat, cabs = R && R.veh.userData.cab, rig = R && (R.rig || (cabs && /^back/.test(R.role) ? cabs[+R.role[4]] : R.veh.userData.rig)); if (!rig) return; const B = this.bones, veh = R.veh, back = R.role !== 'driver', side = back && rig.two && this.sideways(), V = (o, dx = 0, dy = 0, dz = 0) => { const v = new THREE.Vector3(dx, dy, dz); return o.isObject3D ? o.localToWorld(v) : veh.localToWorld(v.set(o[0] + dx, o[1] + dy, o[2] + dz)); };
    veh.updateWorldMatrix(true, true); R.t += dt; const u = Math.min(1, R.t / 0.8), e = u * u * (3 - 2 * u), v = Math.hypot(veh.position.x - R.px, veh.position.z - R.pz) / Math.max(dt, 0.001); R.px = veh.position.x; R.pz = veh.position.z; R.stand += ((v < 0.35 ? 1 : 0) - R.stand) * Math.min(1, dt * 7);
    this.body.rotation.x = back ? (rig.two ? 0.04 : rig.tilt) : rig.tilt * (1 - 0.6 * R.stand * (rig.two || 0)); const sc = this.group.scale.y, sp = back ? rig.pillion : rig.seat, T = V(sp, 0, 0.075 * sc, 0);
    if (e < 1) { const g0 = V(sp, 0.62, 0, 0.05); g0.y = veh.position.y + 0.93 * sc; T.lerp(g0, 1 - e); T.y += Math.sin(e * Math.PI) * 0.1; }
    this.group.updateWorldMatrix(true, true); const p = this.group.worldToLocal(B.pelvis.getWorldPosition(new THREE.Vector3())); this.group.worldToLocal(T).sub(p); this.body.position.add(T); this.group.updateWorldMatrix(false, true);
    if (rig.two && B.neck_01) { this.twist(B.neck_01, 1, 0, 0, -this.body.rotation.x * 0.75 * e); if (side) this.twist(B.neck_01, 0, 1, 0, -0.7 * e); }   // eyes on the road
    for (const [s, k, i] of [['l', 1, 0], ['r', -1, 1]]) {
      // legs
      const foot = back ? (side ? rig.sideFeet[i] : rig.pegs[i]) : rig.feet[i], F = V(foot, 0, 0.085 * sc, side ? 0 : -0.1 * sc); if (side) F.add(V(foot, -0.08, 0, 0)).sub(V(foot));
      const down = !back && rig.two && i === 0 ? R.stand : 0; if (down > 0.01) { const G = V(rig.seat, 0.3 + 0.03, 0, 0.12); G.y = veh.position.y + 0.1 * sc; F.lerp(G, down); }
      this.reach(B['thigh_' + s], B['calf_' + s], B['foot_' + s], F, (R.rig && back ? 0.02 : down > 0.5 ? 0.5 : back ? 0.55 : 0.22) * k, 0.45, 1, e); if (B['ball_' + s]) { const q = B['foot_' + s].getWorldPosition(new THREE.Vector3()), f = new THREE.Vector3((side ? 0 : 0.12) * k, -0.42, 1).transformDirection(this.group.matrixWorld); this.aimAt(B['foot_' + s], B['ball_' + s], q.add(f), e); }
      // arms
      let H, lap = 0; if (!back) H = V(rig.grips[i], 0, rig.two ? 0.045 : 0.0, rig.two ? -0.075 : -0.075); else if (!rig.two) { H = V(rig.lap[i]); lap = 1; } else if (side) H = i ? V(rig.seat, 0.12, 0.4 * sc, -0.13) : V(rig.rail, 0, 0.06, 0); else H = V(rig.seat, k * 0.2, 0.2 * sc, -0.1);
      this.reach(B['upperarm_' + s], B['lowerarm_' + s], B['hand_' + s], H, 0.75 * k, -1, -0.25, e);
      if (B['middle_01_' + s]) { const q = B['hand_' + s].getWorldPosition(new THREE.Vector3()), f = (back ? (side ? new THREE.Vector3(0, -0.5, 1) : new THREE.Vector3(-0.35 * k, -0.25, 1)) : new THREE.Vector3(-0.1 * k, rig.two ? -0.28 : 0.5, 1)).transformDirection(this.group.matrixWorld); this.aimAt(B['hand_' + s], B['middle_01_' + s], q.add(f), e); this.fist(s, (back ? 0.35 : 1) * e); } } }
  rainPose(k) { const B = this.bones;
    if (k === 'head') { this.aim(B.upperarm_r, B.lowerarm_r, -0.55, 0.75, 0.25, 0.95); this.aim(B.lowerarm_r, B.hand_r, 0.35, 0.8, 0.35, 0.95); }
    else if (k === 'umb') { this.aim(B.upperarm_l, B.lowerarm_l, 0.5, 0.05, 0.55, 0.9); this.aim(B.lowerarm_l, B.hand_l, 0.15, 0.85, 0.2, 0.9); }
    else if (k === 'carry') { this.aim(B.upperarm_r, B.lowerarm_r, -0.15, -0.85, 0.25, 0.9); this.aim(B.lowerarm_r, B.hand_r, -0.1, 0.1, 0.95, 0.9); } }
  // prayer, two rak'ahs in the right order: hands raised for the takbir, standing with folded hands, bowing, standing straight, sujood, sitting, sujood;
  // the same again; then the last sitting with the finger raised, and the salam: the head to the right, then to the left. still: only sitting on the heels
  prayPose(t, still = false) {
    const B = this.bones, b = this.body, g = this.group; g.updateWorldMatrix(true, true); const loc = (o) => g.worldToLocal(o.getWorldPosition(new THREE.Vector3()));
    if (!this.prH) { const p = loc(B.pelvis), h = loc(B.thigh_l), k = loc(B.calf_l); this.prH = p.y; this.prL = h.distanceTo(k); this.prD = p.y - h.y; } const H = this.prH, L = this.prL;
    if (!this.prK) { const S = [0, H, 0, -1, 0.02, -1, -0.02, 0.2, -0.95, 0.16, -0.8, 0.12, 0.6], R = [1.5, H * 0.98, -0.16, -1, 0.06, -1, -0.04, 0.16, -0.62, -0.62, -0.12, -0.62, -0.6], J = [2.1, L * 1.12 + this.prD, 0.24, -1, 0.12, 0.1, -1, 0.6, -0.42, 0.6, -0.12, -0.42, 0.85], Q = [0.08, L * 0.62 + this.prD, -0.1, -0.42, 1, 0.12, -1, 0.2, -0.97, 0.1, -0.1, -0.72, 0.62], A = [...S.slice(0, 7), 0.14, -0.99, 0.02, 0.03, -0.99, 0.12], U = [...S.slice(0, 7), 0.5, -0.8, 0.15, 0.1, 0.95, 0.25];
      this.prK = { S, R, J, Q, A, U, T: [[0, A], [0.9, A], [1.8, U], [2.5, U], [3.4, S], [7, S], [7.9, R], [9.8, R], [10.7, A], [11.6, A], [12.9, J], [14.8, J], [15.7, Q], [16.8, Q], [17.6, J], [19.5, J], [21.2, S], [23.6, S], [24.5, R], [26.4, R], [27.3, A], [28.1, A], [29.4, J], [31.3, J], [32.2, Q], [33.2, Q], [34, J], [35.9, J], [36.8, Q], [46.4, Q], [48, A], [50, A]] }; }
    const { S, R, J, Q, A, U, T } = this.prK; t = still ? 38 : Math.max(0, t) % 50; let i = 0; while (i < T.length - 2 && T[i + 1][0] <= t) i++; const X = T[i][1], Y = T[i + 1][1];
    let f = (t - T[i][0]) / (T[i + 1][0] - T[i][0]); f = f * f * (3 - 2 * f); const v = X.map((a, k) => a + (Y[k] - a) * f), W = (K) => (X === K ? 1 - f : 0) + (Y === K ? f : 0), low = W(J) + W(Q);
    b.rotation.x = v[0]; b.position.set(0, v[1] - H * Math.cos(v[0]), v[2] - H * Math.sin(v[0]));
    for (const [s, q] of [['l', 1], ['r', -1]]) { this.aim(B['thigh_' + s], B['calf_' + s], 0.06 * q, v[3], v[4], 1); this.aim(B['calf_' + s], B['foot_' + s], -0.02 * q, v[5], v[6], 1); if (low > 0.01) this.aim(B['foot_' + s], B['ball_' + s], 0.04 * q, -0.42, 1 - 2 * low, 1); this.aim(B['upperarm_' + s], B['lowerarm_' + s], v[7] * q, v[8], v[9], 1); this.aim(B['lowerarm_' + s], B['hand_' + s], v[10] * q, v[11] + (q < 0 ? 0.08 * (1 - W(A)) : 0), v[12], 1); }
    // the eyes rest on the place of the sujood; at the end the salam
    const e = (a, d) => { const u = Math.max(0, Math.min(1, (t - a) / d)); return u * u * (3 - 2 * u); }, yaw = still ? 0 : -1.12 * (e(40, 0.8) - e(42, 0.7)) + 1.12 * (e(42.9, 0.8) - e(44.9, 0.8)), down = 0.24 * (W(S) + W(Q)) * (1 - Math.min(1, Math.abs(yaw)));
    if (down > 0.01) { this.twist(B.neck_01, 1, 0, 0, down * 0.5); this.twist(B.Head, 1, 0, 0, down * 0.5); } if (Math.abs(yaw) > 0.01) { this.twist(B.neck_01, 0, 1, 0, yaw * 0.4); this.twist(B.Head, 0, 1, 0, yaw * 0.6); }
    // the hands: up beside the ears; the right one over the left on the chest; on the knees; flat on the mat; on the thighs; hanging
    const HD = this.hands; if (!HD || !HD.h.l || !HD.h.r) return; const O = (k, q) => k === S ? [[-0.97 * q, 0.1, 0.22 + (q < 0 ? 0.03 : 0)], [0, 0, -1]] : k === R ? [[0.12 * q, -0.98, 0.2], [0, -0.2, -1]] : k === J ? [[-0.1 * q, 0, 1], [0, -1, 0]] : k === U ? [[-0.04 * q, 1, 0.06], [0, -0.05, 1]] : k === A ? [[0, -1, 0.1], [-q, 0, 0.1]] : [[-0.12 * q, -0.22, 1], [0, -1, -0.2]];
    if (!this.prS) { b.updateWorldMatrix(true, true); const y = 1.413 * this.prH / 0.96 - 0.235, P = this.bodyMesh.geometry.attributes.position; let z = 0; for (let n = 0; n < P.count; n++) if (Math.abs(P.getX(n)) < 0.08 && Math.abs(P.getY(n) - y) < 0.05) z = Math.max(z, P.getZ(n)); this.prS = [y, z]; }
    const long = this.outfit && /kurta|sherwani/.test((this.outfit.top || '') + (this.outfit.full || '')), robe = this.layers.some((m) => m.userData.robe), [y, z] = this.prS, C = new THREE.Vector3(), at = [[S, (h, k, q) => C.set(0.1 * q, y + (q < 0 ? 0.016 : -0.02), z + (q < 0 ? 0.082 : 0.038)), 0.9, -0.55, -0.35], [U, (h, k, q) => C.copy(loc(B['upperarm_' + (q > 0 ? 'l' : 'r')])).add(_a.set(0.075 * q, 0.03, 0.1)), 0.9, -1, -0.2],
      [Q, (h, k, q) => C.copy(h).lerp(k, 0.52).add(_a.set(0.02 * q, long ? 0.15 : 0.1, 0)), 0.7, -0.3, -0.7], [R, (h, k) => C.copy(k).add(_a.set(0, 0.1, robe ? 0.135 : 0.085)), 0.7, -0.3, -0.7], [J, (h, k, q) => C.copy(loc(B.Head)).setX(0.17 * q).setY(0.055), 0.7, 0.5, -0.7]];
    for (const [K, p, px, py, pz] of at) { const c = W(K); if (c > 0.001) for (const [s, q] of [['l', 1], ['r', -1]]) this.reach(B['upperarm_' + s], B['lowerarm_' + s], B['hand_' + s], g.localToWorld(loc(B['hand_' + s]).lerp(p(loc(B['thigh_' + s]), loc(B['calf_' + s]), q), c)), px * q, py, pz); }
    for (const [s, q] of [['l', 1], ['r', -1]]) { HD.orient(s, HD.turn(s, ...O(X, q)).slerp(HD.turn(s, ...O(Y, q)), f)); if (W(U) > 0.01) HD.set(s, 'palm', W(U)); }
  }
  // sitting on a bench with folded hands and a lowered head
  sitPray(t) { const B = this.bones, g = this.group, HD = this.hands; this.twist(B.neck_01, 1, 0, 0, 0.2); this.twist(B.Head, 1, 0, 0, 0.22 + 0.02 * Math.sin(t * 0.7)); g.updateWorldMatrix(true, false); const m = g.worldToLocal(B.upperarm_l.getWorldPosition(new THREE.Vector3())).add(g.worldToLocal(B.upperarm_r.getWorldPosition(new THREE.Vector3()))).multiplyScalar(0.5);
    for (const [s, q] of [['l', 1], ['r', -1]]) { this.reach(B['upperarm_' + s], B['lowerarm_' + s], B['hand_' + s], g.localToWorld(_d.set(m.x + 0.021 * q, m.y - 0.27, m.z + 0.26)), 0.8 * q, -1, -0.2); if (HD && HD.h[s]) { HD.orient(s, HD.turn(s, [-0.05 * q, 0.9, 0.42], [-1 * q, 0, 0.03])); HD.set(s, 'palm'); } } }
  // both forearms forward, holding something in front of the belly
  holdPose(k) { const B = this.bones; if (k === 'hip') { this.aim(B.upperarm_l, B.lowerarm_l, 0.78, -0.62, -0.05, 1); this.aim(B.lowerarm_l, B.hand_l, 0.18, -0.35, 0.92, 1); } else if (k === 'down') { this.aim(B.upperarm_r, B.lowerarm_r, -0.3, -0.95, 0.02, 0.85); this.aim(B.lowerarm_r, B.hand_r, -0.08, -0.98, 0.12, 0.85); }
    else { this.aim(B.upperarm_r, B.lowerarm_r, -0.72, 0.6, 0.12, 1); this.aim(B.lowerarm_r, B.hand_r, 0.5, 0.86, -0.05, 1); }
    if (this.carryObj) { this.group.updateWorldMatrix(true, false); if (k === 'head') { B.Head.updateWorldMatrix(true, false); this.carryObj.position.copy(this.group.worldToLocal(B.Head.getWorldPosition(new THREE.Vector3()))).add(_a.set(0, 0.235, 0.0)); } else if (k === 'down') { B.hand_r.updateWorldMatrix(true, false); this.carryObj.position.copy(this.group.worldToLocal(B.hand_r.getWorldPosition(new THREE.Vector3()))).add(_a.set(...(HANG[this.carryType] || [-0.01, -0.2, 0.02]))); } } }
  carryPose() { const B = this.bones, h = this.carryHold; if (h && this.hands.h.l) { this.group.updateWorldMatrix(true, false); for (const [s, q] of [['l', 1], ['r', -1]]) this.reach(B['upperarm_' + s], B['lowerarm_' + s], B['hand_' + s], this.group.localToWorld(_d.set(h.x * q, h.y - 0.024, h.z - 0.1)), 0.55 * q, -1, -0.5); return; } for (const [s, q] of [['l', 1], ['r', -1]]) { this.aim(B['upperarm_' + s], B['lowerarm_' + s], 0.2 * q, -0.95, 0.12, 1); this.aim(B['lowerarm_' + s], B['hand_' + s], -0.16 * q, 0.02, 1, 1); } }
  // seated: eating by hand (plate held in the left), reading a paper, or sewing in the lap
  lapPose(p, t) { const B = this.bones;
    if (p === 'eat' && this.carryType === 'cup') { if (this.bite) this.bite.visible = false; return this.drinkPose(t); }
    if (p === 'eat' || p === 'nibble') { const c = (t % 2.6) / 2.6, u = c < 0.35 ? c / 0.35 : c < 0.55 ? 1 : c < 0.8 ? 1 - (c - 0.55) / 0.25 : 0, k = u * u * (3 - 2 * u);
      const H = this.hands, D = new THREE.Vector3(), at = (sd, x, y, z, px) => this.reach(B['upperarm_' + sd], B['lowerarm_' + sd], B['hand_' + sd], this.group.localToWorld(D.set(x, y, z)), px, -1, -0.1);
      // the left hand holds the plate from below, or rests on the knee when the plate is on a table
      const T = this.carryType || '', o = this.carryObj, sc = this.group.scale.y, up = this.fit ? 0.46 * (1 - sc) / sc : 0, st = p === 'nibble', lap = /^[ml]dish|^l(roast|fish)$|^(plate|meal)$/.test(T), S = new THREE.Vector3(0.02, lap ? 0.705 + up : (/^[th]dish/.test(T) ? 0.87 : 0.805) / sc, lap ? 0.43 : 0.45 / sc); this.group.updateWorldMatrix(true, false);
      if (st) { const cone = o && o.userData.inHand; if (cone) { at('l', 0.13, 1.09, 0.2, 0.5); H.orient('l', H.turn('l', [-0.5, 0.05, 0.86], [-0.86, 0, -0.5])); H.set('l', 'cup'); this.group.worldToLocal(o.localToWorld(S.set(0, 0.075, 0))); } else { at('l', 0.17, 1.075, 0.2, 0.7); S.set(0.07, 1.145, 0.33); } }
      else at('l', lap ? 0.19 : 0.17, (lap ? 0.655 : 0.63) + up, 0.3, 0.7);
      if (!st || !o || !o.userData.inHand) H.orient('l', lap || st ? H.turn('l', [-0.7, -0.05, 0.75], [0, 1, 0]) : H.turn('l', [-0.15, -0.3, 1], [0, -1, -0.3])); if (!st || !o || !o.userData.inHand) H.set('l', lap || st ? 'scoop' : 'relax');
      // the fingertips gather the food on the plate, turn over on the way up and push it into the mouth with the thumb; the head bows to meet them
      this.twist(B.Head, 1, 0, 0, 0.1 + 0.1 * k); B.Head.updateWorldMatrix(true, false); const h = this.group.worldToLocal(B.Head.getWorldPosition(new THREE.Vector3())), Q = this.eatQ || (this.eatQ = [H.turn('r', [0.2, -0.85, 0.5], [0.1, -0.5, -0.9]), H.turn('r', [0.95, 0.05, 0.1], [0.1, -0.1, -1]), H.turn('r', [0.62, 0.4, -0.66], [-0.3, 0.9, 0.2])]);
      const q = k < 0.5 ? Q[0].clone().slerp(Q[1], k * 2) : Q[1].clone().slerp(Q[2], k * 2 - 1), stir = c < 0.08 || c > 0.8, lips = this.mouth(0.008).clone().add(D.set(0, -0.008, 0)), shut = c > 0.55 && c < 0.8 ? 0.45 : stir ? 0.6 + 0.4 * Math.sin(t * 13) ** 2 : 1, tip = S.clone().add(D.set(stir ? Math.sin(t * 13) * (st ? 0.01 : 0.02) * (1 - k) : 0, 0, 0)).lerp(lips, k); tip.y -= Math.sin(k * Math.PI) * 0.03; tip.z += Math.sin(k * Math.PI) * 0.07;
      // where the gathered fingertips are, seen from the wrist: so they really meet the food and the lips
      H.set('r', blend(blend('scoop', 'food', shut), 'offer', k)); const tp = H.tips('r'), w = H.wristFor('r', q, tp); at('r', tip.x - w.x, tip.y - w.y, tip.z - w.z, -0.6); H.orient('r', q);
      if (!this.bite) { this.bite = new THREE.Mesh(morsel(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 })); this.bite.userData.live = true; H.h.r.hand.add(this.bite); this.bite.scale.setScalar(1 / H.h.r.hand.getWorldScale(D).x); } this.bite.position.copy(tp); this.bite.visible = c > 0.04 && c < 0.5; return; }
    // a book or a paper: held at both sides, thumbs on the page, the eyes on the lines
    // at the laptop: both hands over the keys, the fingers tap one after the other, now and then a pause to look at the screen
    if (p === 'type' && this.hands.h.l && this.hands.h.r) { const H = this.hands, c = t % 9, on = c < 7.4 ? 1 : 0, sy = this.group.scale.y, sz = this.group.scale.z; this.group.updateWorldMatrix(true, false); this.twist(B.Head, 1, 0, 0, on ? 0.14 : 0.02); this.twist(B.Head, 0, 1, 0, 0.05 * Math.sin(t * 0.9));
      for (const [sd, q] of [['l', 1], ['r', -1]]) { const m = sd === 'r' && !on ? 1 : 0, w = Math.sin(t * 1.3 + q) * 0.012 * on; this.reach(B['upperarm_' + sd], B['lowerarm_' + sd], B['hand_' + sd], this.group.localToWorld(_d.set(0.088 * q + w, (0.838 + 0.004 * Math.sin(t * 9 + q)) / sy, (0.355 - m * 0.05) / sz)), 0.75 * q, -1, -0.35); H.orient(sd, H.turn(sd, [-0.12 * q, -0.1, 1], [0, -1, -0.1]));
        const f = [0, 1, 2, 3].map((j) => { const u = Math.sin(t * (7.3 + j * 1.9) + j * 2.1 + q * 1.7), a = on * Math.max(0, u - 0.35) * 0.55; return [0.36 + a + j * 0.03, 0.52 + a * 0.3, 0.26]; }); H.set(sd, { f, t: [[0.8, 0.42, 0.42], [0.93, 0.2, 0.3], [0.96, 0.1, 0.24]], s: 0.05 }); } return; }
    if (p === 'read' && this.hands.h.l && this.hands.h.r) { const H = this.hands, u = Math.sin(t * 0.7) * 0.006; this.group.updateWorldMatrix(true, false); this.twist(B.Head, 1, 0, 0, 0.16); this.twist(B.Head, 0, 1, 0, 0.07 * Math.sin(t * 1.9)); for (const [sd, q] of [['l', 1], ['r', -1]]) { const w = this.carryType === 'paper' || (this.carryObj && this.carryObj.userData.paper); this.reach(B['upperarm_' + sd], B['lowerarm_' + sd], B['hand_' + sd], this.group.localToWorld(w ? _d.set(0.262 * q, 0.93 + u, 0.34) : _d.set(0.15 * q, 0.878 + u, 0.265)), 0.7 * q, -1, -0.2); H.orient(sd, w ? H.turn(sd, [-0.12 * q, 0.9, 0.38], [-0.35 * q, 0.3, -0.9]) : H.turn(sd, [-0.3 * q, 0.68, 0.73], [-0.12 * q, 0.73, -0.68])); } return; }
    const s = p === 'sew' ? Math.sin(t * 3.2) * 0.22 : 0, y = p === 'read' ? 0.28 : -0.05;
    this.aim(B.upperarm_l, B.lowerarm_l, 0.2, -0.85, 0.45, 1); this.aim(B.lowerarm_l, B.hand_l, p === 'read' ? 0.02 : -0.4, y, 1, 1);
    this.aim(B.upperarm_r, B.lowerarm_r, -0.2, -0.85, 0.45, 1); this.aim(B.lowerarm_r, B.hand_r, (p === 'read' ? -0.02 : 0.4) - s, y + Math.max(0, s), 1, 1); }
  fishPose(t) {
    // both hands forward at chest height, holding a rod
    const B = this.bones, sw = Math.sin(t * 1.3) * 0.03;
    this.aim(B.upperarm_l, B.lowerarm_l, 0.12, -0.45, 0.8, 1); this.aim(B.lowerarm_l, B.hand_l, -0.05, 0.12, 1, 1);
    this.aim(B.upperarm_r, B.lowerarm_r, -0.15, -0.5 + sw, 0.8, 1); this.aim(B.lowerarm_r, B.hand_r, 0.05, 0.2, 1, 1);
  }
  // leaning with both feet flat on the ground: the hips go the other way and the back bends
  plant(lean, yaw = 0, o) { trunk(this, { lean: lean * 0.7, curl: lean * 0.45, yaw, back: lean * 0.1, drop: 0.025, L: [0.13, 0, 0.07], R: [-0.13, 0, -0.05], ...o }); }
  kitePose(t) {
    // holding the kite reel up in front, leaning back to watch it, pulling the line now and then
    const B = this.bones, pull = Math.sin(t * 1.6) * 0.08; this.plant(-0.14);
    this.aim(B.upperarm_r, B.lowerarm_r, -0.2, 0.1 + pull, 0.8, 1); this.aim(B.lowerarm_r, B.hand_r, -0.1, 0.75 + pull, 0.65, 1);
    this.aim(B.upperarm_l, B.lowerarm_l, 0.25, -0.2, 0.8, 1); this.aim(B.lowerarm_l, B.hand_l, 0.05, 0.4, 0.8, 1);
  }
  // the pot, ladle and board stand where they really stand: the hands go to them
  toolHold(p) { const on = (p === 'cook' || p === 'chop') && this.pourAt && !this.isFar; if (this.tool && (!on || this.tool.userData.k !== p)) { this.tool.removeFromParent(); this.tool.traverse((o) => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } }); this.tool = null; } if (!on) return;
    if (!this.tool) { const g = this.tool = new THREE.Group(), M = (c, m) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.35, metalness: m }), add = (geo, m, y) => { const o = new THREE.Mesh(geo, m); o.position.y = y; g.add(o); return o; }; g.userData.k = p; g.userData.live = true;
      if (p === 'cook') { add(new THREE.CylinderGeometry(0.006, 0.006, 0.36, 8), M(0xc4c8cc, 0.8), -0.13); add(new THREE.SphereGeometry(0.036, 12, 8, 0, 6.3, 1.57, 1.57), M(0xc4c8cc, 0.8), -0.29).material.side = THREE.DoubleSide; } else { add(new THREE.BoxGeometry(0.022, 0.12, 0.03), M(0x4a2c18, 0), 0); add(new THREE.BoxGeometry(0.003, 0.17, 0.042), M(0xd5dade, 0.75), 0.145); } this.group.add(g); }
    const B = this.bones, g = this.tool; B.hand_r.updateWorldMatrix(true, true); g.position.copy(this.group.worldToLocal(B.middle_01_r.getWorldPosition(_a))).add(_b.set(0.02, -0.015, 0.015)); if (p === 'cook') _b.copy(this.toolTo).sub(g.position).normalize().negate(); else _b.set(0.75, -0.1, 0.65).normalize(); g.quaternion.setFromUnitVectors(_d.set(0, 1, 0), _b); }
  cookPose(t) {
    // stirring a pot: right hand circles over it, left hand steadies the rim, leaning over the fire
    const B = this.bones, s = t * 5.5; if (this.pourAt) { const H = this.hands, a = t * 3.2; this.plant(0.1); this.group.updateWorldMatrix(true, false); const P = this.group.worldToLocal(this.pourAt.clone()), sc = this.group.scale.y, k = 1 / sc, D = new THREE.Vector3(), at = (sd, x, y, z, px) => this.reach(B['upperarm_' + sd], B['lowerarm_' + sd], B['hand_' + sd], this.group.localToWorld(D.set(x, y, z)), px, -1, -0.2);
      this.toolTo = new THREE.Vector3(P.x - 0.02 + 0.06 * Math.cos(a), P.y + 0.1 * k, P.z + 0.06 * Math.sin(a)); this.twist(B.neck_01, 1, 0, 0, 0.2);
      at('l', P.x + 0.225 * k, P.y + 0.13 * k, P.z - 0.1 * k, 0.6); H.orient('l', H.turn('l', [-0.25, 0.1, 1], [-0.5, -0.85, 0])); H.set('l', 'cup');
      at('r', P.x - 0.09 * k + 0.05 * Math.cos(a), P.y + 0.37 * k, P.z - 0.12 * k + 0.05 * Math.sin(a), -0.7); H.orient('r', H.turn('r', [0.35, -0.25, 1], [1, 0.1, -0.3])); return; }
    this.plant(0.2);
    this.aim(B.upperarm_r, B.lowerarm_r, -0.18 + 0.14 * Math.cos(s), -0.55, 0.75 + 0.14 * Math.sin(s), 1); this.aim(B.lowerarm_r, B.hand_r, -0.1 + 0.25 * Math.cos(s), -0.5, 0.9, 1);
    this.aim(B.upperarm_l, B.lowerarm_l, 0.2, -0.6, 0.75, 1); this.aim(B.lowerarm_l, B.hand_l, 0.05, -0.35, 0.95, 1);
  }
  // cutting on a board: the left hand holds, the right hand goes up and down with the knife
  chopPose(t) { const B = this.bones, k = Math.abs(Math.sin(t * 7)) * 0.16; if (this.pourAt) { const H = this.hands; this.plant(0.1); this.group.updateWorldMatrix(true, false); const P = this.group.worldToLocal(this.pourAt.clone()), D = new THREE.Vector3(), at = (sd, x, y, z, px) => this.reach(B['upperarm_' + sd], B['lowerarm_' + sd], B['hand_' + sd], this.group.localToWorld(D.set(x, y, z)), px, -1, -0.2); this.twist(B.neck_01, 1, 0, 0, 0.28);
      at('l', P.x + 0.13, P.y + 0.09, P.z - 0.1, 0.6); H.orient('l', H.turn('l', [-0.55, -0.35, 0.8], [-0.2, -1, -0.2])); at('r', P.x - 0.19, P.y + 0.075 + k * 0.45, P.z - 0.12, -0.7); H.orient('r', H.turn('r', [0.75, -0.25, 0.65], [0.3, -1, 0])); return; }
    this.plant(0.16); this.aim(B.upperarm_r, B.lowerarm_r, -0.15, -0.85, 0.45, 1); this.aim(B.lowerarm_r, B.hand_r, 0.18, -0.2 + k, 1, 1); this.aim(B.upperarm_l, B.lowerarm_l, 0.18, -0.85, 0.45, 1); this.aim(B.lowerarm_l, B.hand_l, -0.3, -0.12, 1, 1); this.twist(B.neck_01, 1, 0, 0, 0.25); }
  // a glass or bottle in the right hand, lifted to the mouth and lowered again
  // the mouth opens to eat, to drink and to speak: 0 shut, 1 wide. The lower lip and the chin go down, the inside is dark
  jaw(v) { const M = this.bodyMesh, u = M && M.material.userData.jaw; if (!u) return; if (v > 0.01 && !M.geometry.attributes.aJaw) M.geometry.setAttribute('aJaw', jawOf(M.geometry, this.woman)); if (v > 0.01 && this.earM && !this.earM.geometry.attributes.aJaw) earsJaw(this.earM.geometry, M.geometry, this.plain, M.skeleton.bones); u.value = v; }
  // the point between the lips, in the person's own space
  mouth(out = 0) { const M = this.bodyMesh, P = M.geometry.attributes.position; if (this.lipI === undefined) { let b = 9; const y = this.woman ? 1.601 : 1.644; for (let i = 0; i < P.count; i++) { const z = P.getZ(i); if (z < 0.05) continue; const d = Math.abs(P.getX(i)) + Math.abs(P.getY(i) - y) - z * 0.25; if (d < b) { b = d; this.lipI = i; } } } const v = this.lipV || (this.lipV = new THREE.Vector3()); M.skeleton.update(); M.getVertexPosition(this.lipI, v); v.applyMatrix4(M.matrixWorld); this.group.worldToLocal(v); v.y -= 0.013; v.z += out; return v; }
  drinkPose(t, dry) { const B = this.bones, H = this.hands, c = (t % 2.8) / 2.8, u = c < 0.25 ? c / 0.25 : c < 0.65 ? 1 : c < 0.85 ? 1 - (c - 0.65) / 0.2 : 0, k = u * u * (3 - 2 * u), tilt = Math.max(0, Math.min(1, (c - 0.22) / 0.2)) * (c < 0.65 ? 1 : k) * (dry ? 0 : 1);   // dry: a fruit in the hand instead of a glass
    this.twist(B.Head, 1, 0, 0, -0.16 * tilt); this.group.updateWorldMatrix(true, false); B.Head.updateWorldMatrix(true, false); const D = new THREE.Vector3(), h = this.group.worldToLocal(B.Head.getWorldPosition(new THREE.Vector3())), a = 0.25 + 0.75 * tilt;
    // the hand comes from the side: the glass stands between thumb and fingers, the rim goes to the lips
    const q = H.turn('r', [0.45, 0.05, 0.9], [0.9, 0, -0.45]).slerp(H.turn('r', [0.9, 0.26, -0.1], [0.12, -Math.sin(a), -Math.cos(a)]), k), f = new THREE.Vector3(1, 0, 0).applyQuaternion(q), up = new THREE.Vector3(0, 1, 0).applyQuaternion(q), n = new THREE.Vector3(0, 0, 1).applyQuaternion(q); if (up.y < 0) up.negate();
    const cup = new THREE.Vector3(h.x - 0.13, h.y - 0.36, h.z + 0.34).lerp(D.copy(this.mouth(0.012)).addScaledVector(up, dry ? (/banana|carrot/.test(this.carryType || '') ? -0.085 : -0.01) : -0.05).clone().add(D.set(0, 0, 0.035 * (1 - tilt * 0.6))), k), w = cup.addScaledVector(f, -0.082).addScaledVector(H.palmSide('r', n), -0.047); this.reach(B.upperarm_r, B.lowerarm_r, B.hand_r, this.group.localToWorld(w), -0.45, -1, 0); H.orient('r', q); H.set('r', 'cup'); }
  // throwing a net: wind up over the shoulder, a wide throw with both arms, then hold the line
  netPose(t) { const B = this.bones, w = Math.min(1, t / 0.45), f = Math.max(0, Math.min(1, (t - 0.5) / 0.28)), e = f * f * (3 - 2 * f), a = w * (1 - e); this.plant(-0.1 * a + 0.22 * e, 0.55 * -a + 0.25 * e, { L: [0.13, 0, 0.16], R: [-0.13, 0, -0.14] }); for (const [q, m] of [['l', 1], ['r', -1]]) { this.aim(B['upperarm_' + q], B['lowerarm_' + q], 0.4 * m - 0.45 * a, 0.35 * a - 0.35 * e - 0.4 * (1 - a - e), 0.9 * e - 0.35 * a + 0.3, 1); this.aim(B['lowerarm_' + q], B['hand_' + q], 0.1 * m - 0.35 * a, 0.55 * a + 0.05, 1 * e - 0.5 * a + 0.35, 1); } }
  applyPose(dt) {
    const b = this.body, p = this.pose;
    if (p === 'sleep') { b.rotation.x = -Math.PI / 2; b.position.set(0, 0.08, 0.85); }
    else if (p === 'hug') b.rotation.x = 0.07;
    else if (p === 'kiss') b.rotation.x = 0.05;
  }
  // a real hug: chest to chest, each head beside the other one, her arms over his shoulders and his arms around her back (both ways round for two of a kind).
  armsEmbrace(p, k) {
    const kiss = p === 'kiss' || (!p && this.wasKiss); if (p) this.wasKiss = p === 'kiss'; if (kiss) return this.kissPose(k);
    const B = this.bones, H = this.hands, g = this.group, sd = this.kissSide, t = this.poseT, high = this.mate !== undefined && this.mate !== this.woman ? this.woman : this.mate === undefined ? this.woman : sd < 0, br = Math.sin(t * 1.9);
    const m = Math.max(-0.13, Math.min(0.13, (this.meet || 1) - 1)) * k, up = m > 0.004 ? m * 0.6 : 0, side = -0.065 * k; this.body.position.x += side + 0.006 * Math.sin(t * 1.1) * k; this.body.position.y += up;
    if (up) for (const q of ['l', 'r']) this.aim(B['foot_' + q], B['ball_' + q], q === 'l' ? 0.14 : -0.14, -0.42 - m * 6, 0.9, 1);
    const bend = (m < -0.004 ? -m * 1.5 : 0) + 0.03 * k; for (const n of ['spine_01', 'spine_02', 'spine_03']) this.twist(B[n], 1, 0, 0, bend);
    g.updateWorldMatrix(true, true); const T = new THREE.Vector3(), sh = g.worldToLocal(B.upperarm_l.getWorldPosition(new THREE.Vector3())).y, d = 0.33, sc = 1 / g.scale.y, sq = 0.012 * br;
    for (const [s, q] of [['l', 1], ['r', -1]]) { const low = s === 'l' ? -0.06 : 0.1, y = high ? sh + 0.01 - (s === 'l' ? 0.05 : 0) : sh - 0.27 + low, x = (high ? 0.1 : 0.165) * q, z = (d + (high ? 0.072 : s === 'l' ? 0.085 : 0.05)) * sc + sq * 0.4;
      this.reach(B['upperarm_' + s], B['lowerarm_' + s], B['hand_' + s], g.localToWorld(T.set(x - this.body.position.x, y - (m > 0 ? 0 : m), z)), q, high ? 0.15 : -0.75, high ? 0.1 : -0.2, k);
      if (H && H.h[s]) { H.orient(s, H.turn(s, high ? [-q, -0.5, -0.3] : [-q, 0.14, 0.06], [high ? 0 : -0.06 * q, 0, -1]), k); H.set(s, high ? 'relax' : 'flat', k); } }
    this.twist(B.neck_01, 1, 0, 0, 0.16 * k); this.twist(B.neck_01, 0, 0, 1, -0.1 * k); this.twist(B.Head, 0, 1, 0, 0.3 * k); this.twist(B.Head, 1, 0, 0, 0.08 * k);
  }
  // A kiss: the lips meet exactly half way whatever the two heights are, the heads lean to opposite sides and the eyes close.
  // Her one hand is on his cheek and the other arm round his neck, his arms are round her waist, and she lifts one foot behind.
  kissPose(k) {
    const B = this.bones, H = this.hands, g = this.group, t = this.poseT, her = this.mate !== undefined && this.mate !== this.woman ? this.woman : this.mate === undefined ? this.woman : this.kissSide < 0;
    const near = Math.min(1, t / 0.8), n = near * near * (3 - 2 * near) * k, d = 0.4, half = d / 2 / g.scale.y, ratio = 2 * (this.meet || 1) - 1, tall = ratio < 0.999, lift = her ? Math.min(1, Math.max(0, (t - 1) / 0.7)) * k : 0;
    if (this.lipRest === undefined) { g.updateWorldMatrix(true, true); this.lipRest = this.lip().y; }
    this.lids(n);
    const goal = this.lipRest * (tall ? ratio + 0.02 : 1) + (tall ? 0 : Math.max(0, Math.min(0.055, this.lipRest * (ratio - 1) * 0.5 + 0.02))) , T = new THREE.Vector3();
    this.twist(B.neck_01, 0, 0, 1, 0.15 * n); this.twist(B.Head, 0, 0, 1, 0.24 * n); this.twist(B.neck_01, 1, 0, 0, (tall ? 0.12 : -0.06) * n); this.twist(B.Head, 1, 0, 0, (tall ? 0.06 : -0.14) * n);
    if (tall) for (let i = 0; i < 2; i++) { g.updateWorldMatrix(true, true); const over = this.lip().y - goal, a = Math.max(0, Math.min(0.16, over * 0.62)) * n; for (const s of ['spine_01', 'spine_02', 'spine_03']) this.twist(B[s], 1, 0, 0, a); }
    g.updateWorldMatrix(true, true); let v = this.lip(); const rise = tall ? 0 : Math.max(0, goal - v.y) * n; this.body.position.y += rise;
    if (rise > 0.004) for (const q of ['l', 'r']) this.aim(B['foot_' + q], B['ball_' + q], q === 'l' ? 0.14 : -0.14, -0.42 - rise * 8, 0.9, 1);
    this.body.position.x -= v.x * n; this.body.position.z += (half + 0.003 - v.z) * n - 0.03 * (1 - near) * k; g.updateWorldMatrix(true, true); v = this.lip().clone();
    if (lift > 0.01) { this.twist(B.thigh_r, 1, 0, 0, 0.12 * lift); this.twist(B.calf_r, 1, 0, 0, 0.95 * lift); this.twist(B.foot_r, 1, 0, 0, 0.3 * lift); }
    const sh = g.worldToLocal(B.upperarm_l.getWorldPosition(new THREE.Vector3())).y, br = 0.005 * Math.sin(t * 1.7);
    const put = (s, x, y, z, ex, ey, ez, f, palm, shape) => { this.reach(B['upperarm_' + s], B['lowerarm_' + s], B['hand_' + s], g.localToWorld(T.set(x, y, z)), ex, ey, ez, k); if (H && H.h[s]) { H.orient(s, H.turn(s, f, palm), k); H.set(s, shape, k); } };
    if (her) { put('l', 0.1, v.y - 0.105, half + 0.045 + br, 0.5, -1, 0.1, [-0.12, 0.85, 0.5], [-1, -0.12, 0], 'relax'); put('r', -0.1, sh + 0.02, half + 0.265, -1, 0.15, 0.1, [1, -0.45, -0.3], [0, 0, -1], 'relax'); }
else { const c = -this.body.position.x; put('l', c + 0.165, sh - 0.33, half + 0.258 + br, 1, -0.6, -0.2, [-1, 0.16, 0.06], [-0.06, 0, -1], 'flat'); put('r', c - 0.165, sh - 0.2, half + 0.222 + br, -1, -0.5, -0.2, [1, 0.1, 0.06], [0.06, 0, -1], 'flat'); }
  }
  lip() { const M = this.bodyMesh, H = this.bones.Head; if (!this.lipH || this.lipG !== M.geometry) { this.mouth(0); this.lipG = M.geometry; this.lipH = new THREE.Vector3().fromBufferAttribute(M.geometry.attributes.position, this.lipI).applyMatrix4(M.bindMatrix).applyMatrix4(M.skeleton.boneInverses[M.skeleton.bones.indexOf(H)]); } H.updateWorldMatrix(true, false); return this.group.worldToLocal(H.localToWorld(new THREE.Vector3().copy(this.lipH))); }
  // closed eyes: a thin cap of the same skin over each eyeball
  lids(k) {
    const E = this.eyeM, M = this.bodyMesh; if (!E || !M) return;
    const her = this.woman && !!herPics.face_w; if (!this.lid || this.lidG !== E.geometry) { if (this.lid) { this.lid.removeFromParent(); this.lid.geometry.dispose(); } this.lidG = E.geometry;
      const e = new THREE.BufferGeometry(), P = E.geometry.attributes.position, Q = M.geometry.attributes.position, U = M.geometry.attributes.uv, uv = new Float32Array(P.count * 2), pos = new Float32Array(P.count * 3), dl = new Float32Array(P.count * 2), b = new THREE.Box3(), v = new THREE.Vector3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (v.x > 0) b.expandByPoint(v); } const c = b.getCenter(new THREE.Vector3());
      let bi = 0, bd = 9; for (let i = 0; i < Q.count; i++) { const h = Math.abs(Q.getX(i) - c.x) + Math.abs(Q.getY(i) - c.y - 0.017) + Math.abs(Q.getZ(i) - b.max.z); if (h < bd) { bd = h; bi = i; } }
      for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const q = Math.sign(v.x); dl.set([(v.x - q * c.x) * q, v.y - c.y], i * 2); pos.set([q * c.x + (v.x - q * c.x) * (her ? 1 : 1.1), c.y + (v.y - c.y) * (her ? 1 : 1.02), c.z + (v.z - c.z) * (her ? 1 : 1.05) + (her ? 0.0003 : 0.0024)], i * 3); uv.set([U.getX(bi), U.getY(bi)], i * 2); }
      e.setAttribute('position', new THREE.BufferAttribute(pos, 3)); e.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); e.setAttribute('dl', new THREE.BufferAttribute(dl, 2)); if (E.geometry.index) e.setIndex(E.geometry.index.clone()); e.computeVertexNormals(); if (this.grown && her) { const N = e.attributes.normal; for (let i = 0; i < P.count; i++) { const q = Math.sign(P.getX(i)); v.set(q * dl[i * 2] / 0.022, dl[i * 2 + 1] / 0.022, 1).normalize(); N.setXYZ(i, v.x, v.y, v.z); } }   // one smooth ball
      e.applyMatrix4(M.skeleton.boneInverses[M.skeleton.bones.indexOf(this.bones.Head)]);
      const L = new THREE.MeshStandardMaterial({ map: M.material.map, color: M.material.color, roughness: 0.75 });   // the lashes lie on a soft downward curve
      L.onBeforeCompile = (sh) => { sh.vertexShader = 'attribute vec2 dl; varying vec2 vDl;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvDl = dl;'); sh.fragmentShader = 'varying vec2 vDl;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n ${this.grown ? '{ float y = vDl.y + 0.0061 - 23.0 * vDl.x * vDl.x, top = 0.0016 - 17.0 * vDl.x * vDl.x - vDl.y; diffuseColor.rgb *= mix(vec3(1.0), vec3(0.24, 0.15, 0.11), (1.0 - smoothstep(0.0001, 0.0011, y)) * (1.0 - 0.6 * smoothstep(0.004, 0.013, -vDl.x))); diffuseColor.rgb *= mix(vec3(0.97, 0.95, 0.96), vec3(1.08, 1.09, 1.12), smoothstep(-0.0005, 0.004, top)) * (0.88 + 0.12 * smoothstep(0.0005, 0.005, y)); }' : '{ float y = vDl.y + 0.0062 - 14.0 * vDl.x * vDl.x; diffuseColor.rgb *= 1.0 - 0.86 * (1.0 - smoothstep(0.0005, 0.0014, abs(y))) * (1.0 - smoothstep(0.0135, 0.0165, abs(vDl.x))); diffuseColor.rgb *= 0.9 + 0.1 * smoothstep(0.0, 0.006, y); }'}`); };
      const g = this.grown ? 'g' : ''; L.customProgramCacheKey = () => 'lid2' + g; this.lid = new THREE.Mesh(e, L); this.lid.userData.live = true; this.bones.Head.add(this.lid); }
    if (this.lid) { this.lid.visible = k > 0.6; if (her && this.browM) this.browM.material.visible = !this.lid.visible; if (this.wetM) this.wetM.material.visible = !this.lid.visible; if (this.lashM) { const u = this.lashM.material.userData.shut; if (u) u.value = this.lid.visible ? 1 : 0; else this.lashM.material.visible = !this.lid.visible; } this.lidOn = this.lid.visible; }
  }

  wave(t) { const B = this.bones, H = this.hands, a = Math.sin(t * 9);
    this.aim(B.upperarm_r, B.lowerarm_r, -0.8, 0.12, 0.35, 0.95); this.aim(B.lowerarm_r, B.hand_r, -0.12 + a * 0.3, 0.95, 0.22, 0.95); H.orient('r', H.turn('r', [-0.05 + a * 0.5, 1, 0.08], [0, -0.1, 1])); H.set('r', 'open'); }
  endWave() {}
}
