// The model test room. It knows nothing of the village game: it opens the master GLB as any new game would, and switches on the bending shapes
// by the list in drivers.json (master/README.md explains both).
import * as THREE from 'three';
import { GLTFLoader } from './lib/loaders/GLTFLoader.js';
import { OrbitControls } from './lib/OrbitControls.js';
import { RoomEnvironment } from './lib/RoomEnvironment.js';

const $ = (s) => document.querySelector(s), V = (x, y, z) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), rad = THREE.MathUtils.degToRad;
const SIDES = ['l', 'r'], sg = (s) => (s === 'l' ? 1 : -1);   // her left is +x

// ---------------------------------------------------------------- room
const canvas = $('#c'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1;
const scene = new THREE.Scene(), GREY = new THREE.Color('#d9dadc'); scene.background = GREY; scene.fog = new THREE.Fog(GREY, 7, 16);
{ const p = new THREE.PMREMGenerator(renderer); scene.environment = p.fromScene(new RoomEnvironment(), .06).texture; scene.environmentIntensity = .55; p.dispose(); }
const key = new THREE.DirectionalLight('#fffaf5', 1.75); key.position.set(1.6, 3.4, 2.6); key.target.position.set(0, .9, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -1.3, right: 1.3, top: 1.5, bottom: -1.5, near: .5, far: 8 }); key.shadow.radius = 5; key.shadow.bias = -.0012; key.shadow.normalBias = .02;
const fill = new THREE.DirectionalLight('#e6eeff', .5); fill.position.set(-3, 2, 1.5); const rim = new THREE.DirectionalLight('#ffffff', .7); rim.position.set(-1, 2.6, -3); scene.add(key, key.target, fill, rim);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: '#c9cacc', roughness: .95 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
floor.material.onBeforeCompile = (h) => { h.vertexShader = 'varying vec2 vG;\n' + h.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=position.xy;'); h.fragmentShader = 'varying vec2 vG;\n' + h.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nvec2 g=abs(fract(vG+.5)-.5),w=fwidth(vG);vec2 k=1.-smoothstep(vec2(.004),vec2(.004)+w*1.2,g);diffuseColor.rgb*=1.-.38*max(k.x,k.y);'); }; scene.add(floor);
const cube = new THREE.Mesh(new THREE.BoxGeometry(.5, .46, .46), new THREE.MeshStandardMaterial({ color: '#b4b6ba', roughness: .8 })); cube.position.set(0, .23, -.03); cube.castShadow = cube.receiveShadow = true; cube.visible = false; scene.add(cube);

const camera = new THREE.PerspectiveCamera(30, 1, .03, 60), ctl = new OrbitControls(camera, canvas); ctl.enableDamping = true; ctl.dampingFactor = .09; ctl.minDistance = .14; ctl.maxDistance = 8; ctl.maxPolarAngle = Math.PI * .56; ctl.zoomSpeed = 1.1;

// ---------------------------------------------------------------- loading, with real progress
const files = { woman: ['./master/woman_master.glb', 17.8e6], outfit: ['./master/outfit_basic.glb', 11.6e6], drivers: ['./master/drivers.json', 19.2e3] }, got = {}, whole = Object.values(files).reduce((a, f) => a + f[1], 0);
const fetchAll = async (k) => { const r = await fetch(files[k][0]); if (!r.ok) throw new Error(files[k][0] + ' ' + r.status); const rd = r.body.getReader(), parts = []; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got[k] = (got[k] || 0) + value.length; const n = Object.values(got).reduce((a, b) => a + b, 0); $('#lp').value = Math.min(1, n / whole); $('#lt').textContent = `Loading the model, ${(n / 1e6).toFixed(1)} of ${(whole / 1e6).toFixed(0)} MB`; } return new Blob(parts).arrayBuffer(); };

const fail = (e) => { console.error(e); $('#load').style.display = 'grid'; $('#lp').hidden = true; $('#lt').textContent = 'The model could not load: ' + (e.message || e) + '. Close the page and open it again.'; };
try { await start(); } catch (e) { fail(e); }

async function start() {
  const [wb, ob, db] = await Promise.all(['woman', 'outfit', 'drivers'].map(fetchAll)); $('#lt').textContent = 'Putting on skin and bones';
  const L = new GLTFLoader().register((parser) => { parser.textureLoader = new THREE.TextureLoader(parser.options.manager); return { name: 'plain_pictures' }; }), W = await L.parseAsync(wb, ''), O = await L.parseAsync(ob, ''), drivers = JSON.parse(new TextDecoder().decode(db));
  const root = W.scene, meshes = []; root.traverse((o) => { if (o.isMesh) meshes.push(o); }); scene.add(root);
  const find = (n) => meshes.find((m) => m.name === n), body = find('Body'), eyes = find('Eyes'), lashes = find('Lashes'), bone = Object.fromEntries(body.skeleton.bones.map((b) => [b.name, b])), clothes = [];
  O.scene.traverse((o) => { if (o.isSkinnedMesh) clothes.push(o); });
  for (const c of clothes) { c.bind(new THREE.Skeleton(c.skeleton.bones.map((b) => bone[b.name]), c.skeleton.boneInverses), c.bindMatrix); body.parent.add(c); meshes.push(c); }
  const fullBody = body.geometry.index.count / 3, covered = body.userData.covered_from ?? body.geometry.userData.covered_from; if (covered) body.geometry.setDrawRange(0, covered);   // skin that the clothes always cover is not drawn
  for (const m of meshes) { m.frustumCulled = false; m.castShadow = m !== lashes; m.receiveShadow = true; for (const t of [m.material.map, m.material.normalMap]) if (t) t.anisotropy = 4; m.userData.real = m.material; }
  for (const c of clothes) { c.material.side = THREE.FrontSide; c.material.shadowSide = THREE.DoubleSide; }   // the inside of the cloth would show as dots along her outline

  // ---- the resting skeleton, as it comes out of the file
  root.updateMatrixWorld(true); const all = Object.values(bone), rest = {}; for (const b of all) rest[b.name] = { q: b.quaternion.clone(), p: b.position.clone(), wq: b.getWorldQuaternion(Q()), wp: b.getWorldPosition(V()) };
  const clip = (n) => { const c = W.animations.find((a) => a.name === n), o = {}; for (const t of c.tracks) { const i = t.name.lastIndexOf('.'), k = t.name.slice(0, i), p = t.name.slice(i + 1); if (bone[k]) (o[k] ||= {})[p] = Array.from(t.values.slice(0, t.getValueSize())); } return o; };
  const clips = {}; for (const n of ['Pose_Stand', 'Pose_Sit']) clips[n] = ['_slim', '', '_big'].map((s) => clip(n + s));
  let size = 0;   // -1 slimmest, 0 normal, 1 biggest
  const fromClip = (n) => { const [a, m, b] = clips[n], o = size < 0 ? a : b, t = Math.abs(size), out = {}; for (const k in rest) { const u = m[k] || {}, v = o[k] || {}, q = Q().fromArray(u.quaternion || rest[k].q.toArray()); if (v.quaternion) q.slerp(Q().fromArray(v.quaternion), t); const p = V(...(u.position || rest[k].p.toArray())); if (v.position) p.lerp(V(...v.position), t); out[k] = { q, p }; } return out; };

  // ---- a small poser: it works on the real bones, then the result is read off
  const put = (P) => { for (const k in P) { bone[k].quaternion.copy(P[k].q); bone[k].position.copy(P[k].p); } root.updateMatrixWorld(true); };
  const setW = (n, wq) => { const b = bone[n]; b.quaternion.copy(b.parent.getWorldQuaternion(Q()).invert().multiply(wq)); b.updateMatrixWorld(true); };
  const frame = (d, u) => { const x = d.clone().normalize(), z = x.clone().cross(u).normalize(), y = z.clone().cross(x); return new THREE.Matrix4().makeBasis(x, y, z); };
  const aim = (n, child, dir, up0, up1) => { const d = rest[child].wp.clone().sub(rest[n].wp), m = frame(dir, up1).multiply(frame(d, up0).invert()); setW(n, Q().setFromRotationMatrix(m).multiply(rest[n].wq)); };   // the bone points along dir; what faced up0 at rest now faces up1
  const twistOf = (q, a) => { const d = q.x * a.x + q.y * a.y + q.z * a.z, t = new THREE.Quaternion(a.x * d, a.y * d, a.z * d, q.w); return t.lengthSq() < 1e-9 ? t.identity() : t.normalize(); };
  const untwist = (n, child) => { const a = rest[child].p.clone().normalize(), d = rest[n].q.clone().invert().multiply(bone[n].quaternion); bone[n.slice(0, -2) + '_twist_01' + n.slice(-2)].quaternion.copy(twistOf(d, a).invert()); };   // drivers.json, "twist": minus the twist of the limb
  // where an upper arm points, seen from the chest, and the rule that takes the collarbone along: both straight out of drivers.json
  const AX = drivers.arm_axes, CB = drivers.collarbone, along = (keys, x) => { if (x <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (x <= keys[i][0]) { const [a, u] = keys[i - 1], [b, v] = keys[i]; return u + (v - u) * (x - a) / (b - a); } return keys.at(-1)[1]; };
  const chestway = (s, dir) => { const d = dir.clone().normalize().applyQuaternion(bone[AX.bone].getWorldQuaternion(Q()).invert()), y = d.dot(V(...AX.up)), p = THREE.MathUtils.radToDeg(Math.atan2(d.dot(V(...AX.front)), d.dot(V(...AX['out_' + s])))); return { lift: THREE.MathUtils.radToDeg(Math.acos(Math.max(-1, Math.min(1, -y)))), plane: p < -160 ? p + 360 : p }; };
  const collar = (s, dir) => { const { lift, plane } = chestway(s, dir), k = sg(s), up = Q().setFromAxisAngle(V(...AX.front), rad(k * along(CB.raise, lift))), out = Q().setFromAxisAngle(V(...AX.up), rad(-k * along(CB.reach, plane) * along(CB.reach_fade, lift))); bone['clavicle_' + s].quaternion.copy(up.multiply(out).multiply(Q().fromArray(clips.Pose_Stand[1]['clavicle_' + s].quaternion))); bone['clavicle_' + s].updateMatrixWorld(true); };
  const arm = (s, up, fore, hand, palm) => { collar(s, up); const n = up.clone().cross(fore), k = -sg(s); if (n.length() < .05) n.set(0, k, 0).cross(up).cross(up).negate(); n.normalize(); const hinge = V(0, k, 0);
    aim('upperarm_' + s, 'lowerarm_' + s, up, hinge, n); aim('lowerarm_' + s, 'hand_' + s, fore, hinge, n); aim('hand_' + s, 'middle_01_' + s, hand, V(0, -1, 0), palm); untwist('upperarm_' + s, 'lowerarm_' + s);
    const h = bone['hand_' + s].quaternion.clone().multiply(rest['hand_' + s].q.clone().invert()); bone['lowerarm_twist_01_' + s].quaternion.copy(twistOf(h, rest['hand_' + s].p.clone().normalize())); };
  const leg = (s, thigh, calf, foot) => { const x = V(1, 0, 0); let ax = calf.clone().cross(thigh); if (ax.length() < .05) ax.set(1, 0, 0); ax.normalize(); if (ax.x < 0) ax.negate();
    aim('thigh_' + s, 'calf_' + s, thigh, x, ax); aim('calf_' + s, 'foot_' + s, calf, x, ax); setW('foot_' + s, foot.clone().multiply(rest['foot_' + s].wq)); bone['ball_' + s].quaternion.copy(rest['ball_' + s].q); untwist('thigh_' + s, 'calf_' + s); };
  const E = (x, y = 0, z = 0) => Q().setFromEuler(new THREE.Euler(rad(x), rad(y), rad(z), 'YXZ'));
  const turn = (S, n, x, y = 0, z = 0) => setW(n, E(x, y, z).multiply(S[n]));   // S: how the bones lie in the world when she stands
  const curl = (s, f, a, side = 0) => { for (let i = 0; i < 3; i++) { const n = `${f}_0${i + 1}_${s}`, w = rest[n].wq.clone().invert(), ax = V(0, 0, -sg(s)).applyQuaternion(w), up = V(0, 1, 0).applyQuaternion(w); const q = rest[n].q.clone(); if (!i && side) q.multiply(Q().setFromAxisAngle(up, rad(side * sg(s)))); bone[n].quaternion.copy(q.multiply(Q().setFromAxisAngle(ax, rad(a[i])))); } };
  const thumb = (s, dirs) => { let up = rest['hand_' + s].wq; dirs.forEach(([x, y, z], i) => { const n = `thumb_0${i + 1}_${s}`, c = `thumb_0${i + 2}${i === 2 ? '_leaf' : ''}_${s}`, d = rest[c].wp.clone().sub(rest[n].wp).normalize(), w = Q().setFromUnitVectors(d, V(sg(s) * x, y, z).normalize()).multiply(rest[n].wq); bone[n].quaternion.copy(up.clone().invert().multiply(w)); up = w; }); };   // directions as the hand lies at rest: x along the fingers, -y out of the palm, z to the thumb side
  const openHand = (s) => { curl(s, 'index', [-4, -2, -2], 7); curl(s, 'middle', [-4, -2, -2], 1); curl(s, 'ring', [-4, -2, -2], -6); curl(s, 'pinky', [-4, -2, -2], -14); thumb(s, [[.62, -.3, .72], [.72, -.2, .66], [.8, -.15, .58]]); };
  const FIST = { index: [84, 104, 48], middle: [88, 104, 50], ring: [90, 104, 50], pinky: [92, 102, 50], thumb: [[.8, -.6, .12], [.93, -.36, -.12], [.72, .08, -.7]] };
  const fist = (s) => { for (const f of ['index', 'middle', 'ring', 'pinky']) curl(s, f, FIST[f]); thumb(s, FIST.thumb); };
  const SOLE = SIDES.flatMap((s) => { const h = rest['foot_' + s].wp, b = rest['ball_' + s].wp; return [['foot_' + s, V(h.x, 0, h.z - .02)], ['ball_' + s, V(b.x - .03, 0, b.z + .03)], ['ball_' + s, V(b.x + .03, 0, b.z + .03)]].map(([n, p]) => [n, p.clone().sub(rest[n].wp).applyQuaternion(rest[n].wq.clone().invert())]); });
  const ground = (keep) => { root.updateMatrixWorld(true); let lo = 9; const p = V(); for (const [n, q] of SOLE) lo = Math.min(lo, p.copy(q).applyMatrix4(bone[n].matrixWorld).y); const m = V(0, -lo, 0); if (keep) { const at = V(), was = V(); for (const s of keep) { at.add(bone['foot_' + s].getWorldPosition(p)); was.add(STAND_FEET[s]); } at.sub(was).divideScalar(keep.length); m.x = -at.x; m.z = -at.z; } const b = bone.pelvis, w = b.getWorldPosition(V()).add(m); b.position.copy(b.parent.worldToLocal(w)); root.updateMatrixWorld(true); };
  const STAND_FEET = {}; put(fromClip('Pose_Stand')); for (const s of SIDES) STAND_FEET[s] = bone['foot_' + s].getWorldPosition(V());
  const down = V(0, -1, -.03), fwd = (s, x, y, z) => V(sg(s) * x, y, z);
  const show = (h) => (S) => { for (const s of SIDES) { arm(s, fwd(s, .28, -.95, .06), fwd(s, .22, .72, .66), fwd(s, .04, .97, .25), V(sg(s) * .05, -.25, 1)); h(s); } };
  const POSES = {
    stand: { name: 'Stand', clip: 'Pose_Stand' }, sit: { name: 'Sit', clip: 'Pose_Sit', cube: 1 },
    armsup: { name: 'Arms up', make: () => { for (const s of SIDES) { arm(s, fwd(s, .2, 1, .02), fwd(s, .06, 1, .08), fwd(s, .02, 1, .04), V(-sg(s) * .5, 0, 1)); openHand(s); } } },
    forward: { name: 'Arms forward', make: () => { for (const s of SIDES) { arm(s, fwd(s, .04, .02, 1), fwd(s, .0, .04, 1), fwd(s, 0, 0, 1), V(0, -1, 0)); openHand(s); } } },
    tside: { name: 'Arms to side', make: () => { for (const s of SIDES) { arm(s, fwd(s, 1, .02, .04), fwd(s, 1, .0, .1), fwd(s, 1, -.02, .06), V(0, -1, 0)); openHand(s); } } },
    punch: { name: 'Punch', make: (S) => { turn(S, 'pelvis', 2, 14); turn(S, 'spine_01', 4, 20); turn(S, 'spine_02', 5, 26); turn(S, 'spine_03', 5, 30); turn(S, 'neck_01', 3, 14); turn(S, 'Head', 2, 4);
      arm('r', V(.1, .04, 1), V(.1, .02, 1), V(.1, 0, 1), V(0, -1, 0)); arm('l', V(.5, -.85, .15), V(-.25, .75, .62), V(-.1, .8, .5), V(-1, 0, 0)); for (const s of SIDES) { fist(s); leg(s, s === 'l' ? V(.1, -.96, .3) : V(-.12, -.98, -.2), s === 'l' ? V(.04, -1, -.06) : V(-.06, -.93, -.36), E(s === 'l' ? 0 : 0, sg(s) * 12)); } ground(SIDES); } },
    squat: { name: 'Squat', make: (S) => { turn(S, 'pelvis', 24); turn(S, 'spine_01', 29); turn(S, 'spine_02', 33); turn(S, 'spine_03', 35); turn(S, 'neck_01', 20); turn(S, 'Head', 6);
      for (const s of SIDES) { leg(s, fwd(s, .3, .06, .95), fwd(s, -.04, -.86, -.5), E(0, sg(s) * 16)); arm(s, fwd(s, .02, .02, 1), fwd(s, -.06, .06, 1), fwd(s, -.02, .02, 1), V(0, -1, 0)); } ground(SIDES); } },
    kick: { name: 'High kick', make: (S) => { turn(S, 'pelvis', -13); turn(S, 'spine_01', -14); turn(S, 'spine_02', -12); turn(S, 'spine_03', -9); turn(S, 'neck_01', -2); turn(S, 'Head', 2);
      leg('r', V(-.04, -1, .02), V(0, -1, -.06), E(0, -14)); leg('l', V(.04, .34, 1), V(.02, .36, 1), E(-88));
      arm('l', V(.55, -.8, -.12), V(-.1, .5, .8), V(-.1, .7, .7), V(-1, 0, 0)); arm('r', V(-.6, -.75, -.1), V(.2, .55, .8), V(.1, .7, .7), V(1, 0, 0)); for (const s of SIDES) fist(s); ground(['r']); } },
    side: { name: 'Leg to side', make: (S) => { turn(S, 'pelvis', 0, 0, 6); leg('r', V(-.1, -1, 0), V(-.1, -1, -.04), E(0, -10)); leg('l', V(1, -.62, .05), V(1, -.6, 0), E(0, 0, 50)); for (const s of SIDES) arm(s, fwd(s, 1, -.25, .1), fwd(s, 1, -.1, .2), fwd(s, 1, -.05, .1), V(0, -1, 0)); ground(['r']); } },
    back: { name: 'Leg back', make: (S) => { turn(S, 'pelvis', 9); turn(S, 'spine_01', 9); turn(S, 'spine_02', 8); turn(S, 'spine_03', 6); turn(S, 'neck_01', 3); leg('r', V(-.03, -1, .02), V(0, -1, -.06), E(0, -10)); leg('l', V(.04, -1, -.4), V(.02, -1, -.5), E(28)); ground(['r']); } },
    twist: { name: 'Twist', make: (S) => { turn(S, 'pelvis', 0, 14); turn(S, 'spine_01', 0, 25); turn(S, 'spine_02', 0, 38); turn(S, 'spine_03', 0, 50); turn(S, 'neck_01', 0, 60); turn(S, 'Head', 0, 72); const y = E(0, 50), r = (v) => v.applyQuaternion(y);
      arm('l', r(V(1, .02, .1)), r(V(1, .04, .22)), r(V(1, 0, .15)), V(0, -1, 0)); arm('r', r(V(-1, .02, .1)), r(V(-1, .04, .22)), r(V(-1, 0, .15)), V(0, -1, 0)); for (const s of SIDES) { leg(s, fwd(s, .04, -1, .0), fwd(s, .02, -1, -.05), E(0, sg(s) * 6)); openHand(s); } ground(SIDES); } },
    open: { name: 'Open hand', hands: 1, make: show(openHand) }, fist: { name: 'Fist', hands: 1, make: show(fist) },
  };
  const solve = (k) => { const p = POSES[k], P = fromClip(p.clip || 'Pose_Stand'); if (!p.make) return P; const now = read(); put(P); const S = {}; for (const b of all) S[b.name] = b.getWorldQuaternion(Q()); p.make(S); const o = read(); put(now); return o; };
  const read = () => Object.fromEntries(all.map((b) => [b.name, { q: b.quaternion.clone(), p: b.position.clone() }]));

  // ---- which joint angle switches on which bending shape: straight out of drivers.json
  const CHILD = { thigh: 'calf', calf: 'foot', lowerarm: 'hand', upperarm: 'lowerarm' }, set = (n, v) => { for (const m of meshes) { const i = m.morphTargetDictionary?.[n]; if (i !== undefined) m.morphTargetInfluences[i] = v; } };
  const bend = (n) => { const c = rest[CHILD[n.slice(0, -2)] + n.slice(-2)].p; return THREE.MathUtils.radToDeg(c.clone().applyQuaternion(bone[n].quaternion).angleTo(c.clone().applyQuaternion(rest[n].q))); };
  const AXIS = { forward: V(...drivers.forward_axis.axis), sideways: V(...drivers.sideways_axis.axis) };   // in the space of the pelvis, which the thighs hang on
  const part = (n, way) => { const c = rest[CHILD[n.slice(0, -2)] + n.slice(-2)].p, a = c.clone().applyQuaternion(rest[n].q).normalize(), b = c.clone().applyQuaternion(bone[n].quaternion).normalize(), x = a.clone().cross(b), l = x.length(); return l < 1e-9 ? 0 : THREE.MathUtils.radToDeg(Math.atan2(l, a.dot(b))) * x.dot(AXIS[way]) / l * (way === 'sideways' ? sg(n.slice(-1)) : 1); };
  const switches = { seated: 0 };   // only the game knows that she sits on something: 1 on the cube, else 0
  const armway = (n, what) => { const s = n.slice(-1), c = 'lowerarm_' + s; if (what === 'twist') { const a = rest[c].p.clone().normalize(), t = twistOf(rest[n].q.clone().invert().multiply(bone[n].quaternion), a), w = t.w < 0 ? -1 : 1; return THREE.MathUtils.radToDeg(2 * Math.atan2(w * V(t.x, t.y, t.z).dot(a), w * t.w)); } return chestway(s, bone[c].getWorldPosition(V()).sub(bone[n].getWorldPosition(V())))[what]; };
  const strength = (d) => along(d.keys, /lift|plane|twist/.test(d.angle) ? armway(d.bone, d.angle) : d.angle ? part(d.bone, d.angle) : bend(d.bone)) * (d.switch ? switches[d.switch] : 1) * (d.also || []).reduce((a, e) => a * strength(e), 1);   // also: more joints have a say, all are multiplied
  const shapes = () => { const slim = Math.max(0, -size), big = Math.max(0, size); set('size_slim', slim); set('size_big', big); for (const d of drivers.correctives) { const v = strength(d); set(d.shape, v); set(d.shape + '_slim', v * slim); set(d.shape + '_big', v * big); } };

  // ---- state
  let pose = 'stand', from = null, to = solve('stand'), t = 1, sat = 0; const face = { shut: 0, open: 0, look: 0 }, was = { open: 0, look: 0 }; put(to); let blinkUntil = 0, blinkSeen = 1;
  const go = (k) => { pose = k; sat = switches.seated; from = read(); to = solve(k); t = 0; cube.visible = !!POSES[k].cube; if (POSES[k].hands) view('hands'); else if (handsView) view('front'); else if (VIEWS[pressed.view]) view(pressed.view); };
  const resize = (v) => { size = Math.abs(v) < .06 ? 0 : v; to = solve(pose); from = null; t = 1; put(to); switches.seated = POSES[pose].cube ? 1 : 0; };

  // ---- looks
  const clay = new THREE.MeshStandardMaterial({ color: '#a6a8ac', roughness: .7 }), clayCloth = new THREE.MeshStandardMaterial({ color: '#7f8289', roughness: .85, shadowSide: THREE.DoubleSide }), glass = new THREE.MeshStandardMaterial({ color: '#c4c8cf', transparent: true, opacity: .3, depthWrite: false, roughness: .8 });
  const lines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#1c1d1f', depthTest: false, transparent: true })), pairs = all.filter((b) => b.parent?.isBone && b.parent.name !== 'root' && !/twist|leaf/.test(b.name)); lines.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pairs.length * 6), 3)); lines.frustumCulled = false; lines.renderOrder = 8;
  const dotted = all.filter((b) => b.name !== 'root' && !/leaf/.test(b.name)), dots = dotted.map((b) => { const m = new THREE.Mesh(new THREE.SphereGeometry(/index|middle|ring|pinky|thumb|eye/.test(b.name) ? .0035 : .009, 12, 8), new THREE.MeshBasicMaterial({ color: /twist/.test(b.name) ? '#e07a00' : /eye/.test(b.name) ? '#1b9e4b' : '#1f6fd1', depthTest: false, transparent: true })); m.renderOrder = 9; return m; });
  const skel = new THREE.Group(); skel.add(lines, ...dots); skel.visible = false; scene.add(skel); let look = 'real';
  const setLook = (k) => { look = k; skel.visible = k === 'bones'; for (const m of meshes) { const cloth = clothes.includes(m); m.visible = !(m === lashes && k !== 'real'); m.material = k === 'real' ? m.userData.real : k === 'clay' ? (cloth ? clayCloth : clay) : glass; m.castShadow = m !== lashes; } };
  const TONES = [['Fair', '#f0c9ae', [1.22, 1.25, 1.3]], ['Her own', '#d9a582', [1, 1, 1]], ['Tan', '#bd8560', [.74, .66, .6]], ['Brown', '#8f5d3f', [.44, .355, .3]], ['Deep', '#5a3826', [.2, .145, .115]]], setTone = (i) => body.material.isMeshStandardMaterial && body.userData.real.color.setRGB(...TONES[i][2]);

  // ---- camera
  let fly = null, handsView = false; const mid = (...n) => n.reduce((a, k) => a.add(bone[k].getWorldPosition(V())), V()).divideScalar(n.length);
  const TOP = 58, free = () => { const h = innerHeight, wide = innerWidth >= 900; return wide ? .94 : Math.max(.4, 1 - ($('#panel').offsetHeight + TOP) / h); };   // the part of the screen above the panel
  const framed = (h, w) => { const f = Math.tan(rad(camera.fov / 2)) * 2; return Math.max(h / (f * free()), w / (f * camera.aspect)); };
  const VIEWS = { front: ['Front', 0], side: ['Side', 90], back: ['Back', 180], face: ['Face', 0], hands: ['Hands', 0], feet: ['Feet', 25] };
  const spot = (k) => { const live = read(); put(to); let c, h, w, a = VIEWS[k][1], el = 4;
    if (k === 'face') { c = mid('eye_l', 'eye_r').add(V(0, -.025, 0)); h = .33; w = .26; a = THREE.MathUtils.radToDeg(new THREE.Euler().setFromQuaternion(bone.Head.getWorldQuaternion(Q()).multiply(rest.Head.wq.clone().invert()), 'YXZ').y); el = 0; }
    else if (k === 'hands') { c = mid('hand_r', 'middle_01_r', 'middle_03_r'); h = .3; w = .24; el = c.y < 1 ? 14 : 2; }
    else if (k === 'feet') { c = mid('ball_l', 'ball_r', 'foot_l', 'foot_r'); if (pose === 'kick') c = mid('ball_r', 'foot_r'); c.y = Math.max(.05, c.y); h = .34; w = .42; el = 24; }
    else { const b = new THREE.Box3(); for (const x of all) b.expandByPoint(x.getWorldPosition(V())); b.max.y += .16; b.min.y = 0; b.min.z -= .17; b.max.z += .06; b.min.x -= .1; b.max.x += .1; c = b.getCenter(V()); h = (b.max.y - b.min.y) * 1.08; w = (k === 'side' ? b.max.z - b.min.z : b.max.x - b.min.x) + .08; }
    put(live); return { c, d: framed(h, w), a: rad(a), el: rad(el) }; };
  const place = (s) => { const off = V(Math.sin(s.a) * Math.cos(s.el), Math.sin(s.el), Math.cos(s.a) * Math.cos(s.el)).multiplyScalar(s.d); return { p: s.c.clone().add(off), c: s.c }; };
  const view = (k, now) => { handsView = k === 'hands'; const s = place(spot(k)); fly = { p0: camera.position.clone(), c0: ctl.target.clone(), p1: s.p, c1: s.c, t: 0 }; mark('view', k); };
  const closer = () => { const c = ctl.target, d = camera.position.distanceTo(c), n = Math.max(.16, d * .5); let at = c.clone(); if (d > 1.6) at = mid('neck_01', 'Head'); fly = { p0: camera.position.clone(), c0: c.clone(), p1: camera.position.clone().sub(c).setLength(d > 1.6 ? 1 : n).add(at), c1: at, t: 0 }; mark('view', ''); };
  ctl.addEventListener('start', () => { fly = null; mark('view', ''); });
  const fit = () => { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; const wide = w >= 900, hid = wide ? 0 : $('#panel').offsetHeight - TOP; camera.setViewOffset(w, h, wide ? 170 : 0, hid / 2, w, h); camera.updateProjectionMatrix(); };

  // ---- buttons
  const pressed = {}, mark = (g, k) => { pressed[g] = k; document.querySelectorAll(`[data-g=${g}]`).forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k)); };
  const row = (g, list, cls = '') => `<div class="row ${cls}">${list.map(([k, n]) => `<button data-g="${g}" data-k="${k}" aria-pressed="false">${n}</button>`).join('')}</div>`;
  const PAGES = [['Camera', row('view', [...Object.entries(VIEWS).map(([k, v]) => [k, v[0]]), ['zoom', 'Closer']])], ['Body', `<label for="size">Body size</label><input id="size" type="range" min="-1" max="1" step=".01" value="0"><div class="ends"><span>Slimmest</span><span>Normal</span><span>Biggest</span></div><div class="name">Skin tone</div><div id="tones">${TONES.map((x, i) => `<button data-g="tone" data-k="${i}" aria-label="${x[0]}" style="background:${x[1]}"></button>`).join('')}</div><div class="name" style="margin-top:10px">Show</div>` + row('look', [['real', 'Real skin'], ['clay', 'Grey clay'], ['bones', 'Skeleton']], 'three')], ['Pose', row('pose', Object.entries(POSES).map(([k, p]) => [k, p.name]))], ['Face', row('face', [['blink', 'Blink'], ['shut', 'Eyes shut'], ['open', 'Open mouth']], 'three') + '<div class="name">Eyes</div>' + row('eye', [['1', 'Her left'], ['0', 'Ahead'], ['-1', 'Her right']], 'three')]];
  $('#tabs').innerHTML = PAGES.map(([n], i) => `<button role="tab" data-t="${i}">${n}</button>`).join('') + '<button id="hide" aria-label="Hide or show the buttons">▾</button>'; $('#pages').innerHTML = PAGES.map(([, h]) => `<div class="page">${h}</div>`).join('');
  let tab = 0; const tabs = (i) => { tab = i; document.querySelectorAll('[data-t]').forEach((b) => b.setAttribute('aria-selected', +b.dataset.t === i)); document.querySelectorAll('.page').forEach((p, j) => p.classList.toggle('open', j === i)); $('#hide').textContent = i < 0 ? '▴' : '▾'; fit(); if (VIEWS[pressed.view]) view(pressed.view); };
  let lastTab = 0; $('#tabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'hide') { if (tab < 0) tabs(lastTab); else { lastTab = tab; tabs(-1); } } else tabs(+b.dataset.t); });
  $('#pages').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const { g, k } = b.dataset;
    if (g === 'view') { if (k === 'zoom') closer(); else view(k); } else if (g === 'pose') { mark(g, k); go(k); } else if (g === 'look') { mark(g, k); setLook(k); } else if (g === 'tone') { mark(g, k); setTone(+k); } else if (g === 'eye') { mark(g, k); face.look = +k; } else if (k === 'blink') { blinkUntil = performance.now() + 170; blinkSeen = 0; } else { face[k] = face[k] ? 0 : 1; b.setAttribute('aria-pressed', !!face[k]); } });
  $('#size').addEventListener('input', (e) => resize(+e.target.value));
  const fileOf = (u) => { const t = atob(u.split(',')[1]), a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return new Blob([a], { type: 'image/png' }); };
  let picture = null; const pic = $('#pic'); $('#shot').addEventListener('click', () => { const r = renderer.getPixelRatio(), big = Math.min(3, Math.max(2, r)); renderer.setPixelRatio(big); const o = camera.view && { ...camera.view }; camera.clearViewOffset(); if (o) camera.setViewOffset(o.fullWidth, o.fullHeight, o.offsetX, o.offsetY, o.width, o.height); renderer.render(scene, camera); picture = canvas.toDataURL('image/png'); renderer.setPixelRatio(r); fit(); pic.querySelector('img').src = picture; pic.classList.add('open'); });
  $('#close').addEventListener('click', () => pic.classList.remove('open'));
  Promise.resolve(window.claude?.use?.('downloads')).then((d) => { if (!d) return; const b = $('#save'); b.hidden = false; b.addEventListener('click', async () => { try { await d.save({ filename: `model-${pose}.png`, data: await fileOf(picture) }); } catch { pic.querySelector('p').textContent = 'Not saved. Press and hold the picture to save it.'; } }); }).catch(() => {});

  // ---- every picture
  const ease = (x) => x * x * (3 - 2 * x), P = V(), N2 = (n) => n.toLocaleString('en-US'); let last = performance.now(), n = 0, since = last;
  const step = (dt, now) => {
    if (t < 1) { t = Math.min(1, t + dt / .45); const k = ease(t); switches.seated = sat + ((POSES[pose].cube ? 1 : 0) - sat) * k; for (const b in to) { bone[b].quaternion.slerpQuaternions(from[b].q, to[b].q, k); bone[b].position.lerpVectors(from[b].p, to[b].p, k); } }
    for (const k of ['open', 'look']) was[k] += (face[k] - was[k]) * Math.min(1, dt * 14);
    const shut = face.shut || !blinkSeen || now < blinkUntil ? 1 : 0; blinkSeen = 1; for (const s of SIDES) { bone['eye_' + s].quaternion.copy(rest['eye_' + s].q).multiply(E(0, was.look * 26)); set('blink_' + s, shut); } set('jaw_open', was.open); shapes(); root.updateMatrixWorld(true);
    if (skel.visible) { const a = lines.geometry.attributes.position; pairs.forEach((b, i) => { b.parent.getWorldPosition(P); a.setXYZ(i * 2, P.x, P.y, P.z); b.getWorldPosition(P); a.setXYZ(i * 2 + 1, P.x, P.y, P.z); }); a.needsUpdate = true; dotted.forEach((b, i) => b.getWorldPosition(dots[i].position)); }
    if (fly) { fly.t = Math.min(1, fly.t + dt / .5); const k = ease(fly.t); camera.position.lerpVectors(fly.p0, fly.p1, k); ctl.target.lerpVectors(fly.c0, fly.c1, k); if (fly.t === 1) fly = null; } ctl.update(); if (camera.position.y < .04) camera.position.y = .04; };
  const triangles = () => meshes.reduce((a, m) => a + (m.visible ? Math.min(m.geometry.index.count, m.geometry.drawRange.count) / 3 : 0), 0);
  const loop = (now) => { const dt = Math.min(.1, (now - last) / 1000); last = now; step(dt, now); renderer.render(scene, camera); n++; if (now - since > 500) { $('#info').textContent = `${N2(triangles())} triangles, ${Math.round(n * 1000 / (now - since))} frames per second`; n = 0; since = now; } };
  addEventListener('resize', fit); tabs(0); for (const [g, k] of [['pose', 'stand'], ['look', 'real'], ['tone', '1'], ['eye', '0']]) mark(g, k); view('front'); camera.position.copy(fly.p1); ctl.target.copy(fly.c1); mark('view', 'front');
  renderer.compile(scene, camera); step(0, 0); renderer.render(scene, camera); $('#load').remove(); renderer.setAnimationLoop(loop);
  window.room = { go, view, setLook, setTone, resize, face, step, renderer, scene, camera, ctl, bone, meshes, body, shapes, bend, POSES, fullBody, covered, set, tabs, switches, part, FIST, THREE, drivers };
}
