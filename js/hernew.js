// The new woman: body, hands and face of the master model, on the bones the game already moves. Made from models/characters/her.bin (tools/master/room/pack_game.py).
// The old body stays as a tailor's dummy that nobody sees: the dresses, the hair and the light copy for far away are still cut from it.
// The tank top and the leggings are part of her: there is no skin below them, so whatever a dress does, she is never without clothes.
import * as THREE from 'three';
const FILE = './models/characters/her.bin?m=1', HEAD = 1.045, DUMMY = 31, rad = THREE.MathUtils.degToRad, deg = THREE.MathUtils.radToDeg;
const BASIC = [[0.32, 0.36, 0.42], [0.045, 0.05, 0.062]];   // the colours of the tank top and the leggings
let data = null, loading = null; const waiting = new Set();

// ---- unpacking: whole numbers in fine steps, written as differences, byte by byte, then gzip
const ints = (d, [at, n, c, B, diff], step = 1, T = Float32Array) => { const N = n * c, o = new T(N); for (let k = 0, i = at; k < c; k++) { let last = 0; for (let r = 0; r < n; r++, i++) { let v = 0; for (let b = B - 1; b >= 0; b--) v = v * 256 + d[i + b * N]; if (diff) { last += v & 1 ? -(v + 1) / 2 : v / 2; v = last; } o[r * c + k] = v * step; } } return o; };
const picture = async (h, d, name, colour) => { const p = h.pictures[name], u = URL.createObjectURL(new Blob([d.subarray(p[0], p[0] + p[1])], { type: p[2] })), t = await new THREE.TextureLoader().loadAsync(u); URL.revokeObjectURL(u); t.flipY = false; if (colour) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
async function read() {
  const r = await fetch(FILE); if (!r.ok) throw new Error('her ' + r.status);
  const u = new Uint8Array(await new Response((await r.blob()).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), n = new DataView(u.buffer).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + n))), d = u.subarray(4 + n), P = {}, s = h.step;
  await Promise.all(Object.keys(h.pictures).map(async (k) => { P[k] = await picture(h, d, k, !/^(orm|normal)/.test(k)); }));
  const parts = h.meshes.map((m) => { const ix = ints(d, m.index, 1, Uint16Array); let top = 0; for (let i = 0; i < ix.length; i++) { const v = top - ix[i]; ix[i] = v; if (v === top) top++; }
    const at = (a, c, norm) => new THREE.BufferAttribute(a, c, norm);
    return { name: m.name, material: m.material, p: ints(d, m.place, s.place), n: ints(d, m.normal, s.normal), index: at(ix, 1), fixed: { uv: at(ints(d, m.uv, s.uv), 2), skinIndex: at(ints(d, m.joint, 1, Uint8Array), 4), skinWeight: at(ints(d, m.weight, s.weight), 4) }, shapes: m.shapes.map(([name, i, a, b, most]) => ({ name, most, i: ints(d, i, 1, Uint16Array), a: ints(d, a, s.place), b: ints(d, b, s.normal) })) }; });
  const rest = {}; h.bones.forEach(([n, p, q]) => { rest[n] = { p: new THREE.Vector3(...p), q: new THREE.Quaternion(...q) }; });
  return { h, P, parts, rest, bind: h.bones.map((_, i) => new THREE.Matrix4().fromArray(h.bind, i * 16)) };
}
// asked for once. If it cannot be loaded, the old woman simply stays, in her clothes
export function loadHerNew() { if (!loading) loading = read().then((d) => { data = d; for (const av of waiting) av.takeNew(); waiting.clear(); return d; }).catch((e) => { console.warn('the new woman could not be loaded', e); setTimeout(() => { loading = null; if (waiting.size) loadHerNew(); }, 20000); return null; }); return loading; }
export const herNewReady = () => !!data;
export const waitForNew = (av) => { waiting.add(av); loadHerNew(); };
export const forgetNew = (av) => waiting.delete(av);

const CHILD = { thigh: 'calf', calf: 'foot', lowerarm: 'hand', upperarm: 'lowerarm' }, next = (n) => { const m = n.match(/^(index|middle|ring|pinky|thumb)_0(\d)(_.)$/); return m ? m[1] + '_0' + (+m[2] + 1) + (m[2] === '3' ? '_leaf' : '') + m[3] : CHILD[n.slice(0, -2)] + n.slice(-2); };
const along = (K, x) => { if (x <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (x <= K[i][0]) { const [a, u] = K[i - 1], [b, v] = K[i]; return u + (v - u) * (x - a) / (b - a); } return K[K.length - 1][1]; };
const V = (a) => new THREE.Vector3(...a), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion();
const twistOf = (q, a, out) => { const d = q.x * a.x + q.y * a.y + q.z * a.z; out.set(a.x * d, a.y * d, a.z * d, q.w); return out.lengthSq() < 1e-9 ? out.identity() : out.normalize(); };

// the bones of this woman get the lengths of the new model. Before the hands are set up
export function newLengths(bones) { for (const n in data.rest) { const b = bones[n]; if (b && /^(upperarm|lowerarm|hand|index|middle|ring|pinky|thumb)_/.test(n)) b.position.copy(data.rest[n].p); } for (const s of ['l', 'r']) { bones['hand_' + s].scale.setScalar(1); for (const f of ['index', 'middle', 'ring', 'pinky', 'thumb']) bones[f + '_01_' + s].scale.setScalar(1); } }

export class HerNew {
  constructor(av) {
    const { h, P, parts, rest, bind } = data, B = this.B = { ...av.bones }; this.av = av; this.rest = rest; this.D = h.drivers; this.V = {}; this.meshes = []; this.parts = []; this.extra = [];
    for (const [n, p, q, kids] of h.bones) for (const j of kids) { const [k, kp, kq] = h.bones[j]; if (B[k]) continue; const b = B[k] = new THREE.Bone(); b.name = k; b.position.fromArray(kp); b.quaternion.fromArray(kq); B[n].add(b); this.extra.push(b); }
    // the game makes the head a little bigger (for the hair and the old face): the new head has that already
    const small = new THREE.Matrix4().makeScale(1 / HEAD, 1 / HEAD, 1 / HEAD), inHead = new Set(['Head', 'eye_l', 'eye_r']), inv = bind.map((m, i) => { const n = h.bones[i][0]; return !inHead.has(n) ? m : n === 'Head' ? small.clone().multiply(m) : m; });
    for (const s of ['l', 'r']) { B['eye_' + s].position.copy(rest['eye_' + s].p).multiplyScalar(1 / HEAD); B['eye_' + s].scale.setScalar(1 / HEAD); }
    this.sk = new THREE.Skeleton(h.bones.map(([n]) => B[n]), inv); const I = new THREE.Matrix4(), old = av.bodyMesh.material.userData, U = this.U = { foot: old.foot, sl: old.sl, inset: { value: 0 }, thigh: { value: new THREE.Vector2(9, 0) } };
    const std = (o) => new THREE.MeshStandardMaterial({ metalness: 0, ...o }), skin = (s) => { const m = std({ map: P['skin' + s], roughnessMap: P['orm' + s], normalMap: P['normal' + s], roughness: 1 }); m.normalScale.y = -1; return m; };
    const mats = { Skin: () => { const m = skin(''); m.onBeforeCompile = (sh) => { sh.uniforms.uFoot = U.foot; sh.uniforms.uSl = U.sl; sh.vertexShader = 'varying vec3 vRp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRp = position;'); sh.fragmentShader = 'varying vec3 vRp; uniform float uFoot, uSl;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n if (vRp.y < uFoot || abs(vRp.x) > 0.3 && abs(vRp.x) < uSl) discard;'); }; m.customProgramCacheKey = () => 'hernew'; return m; },
      Hands: () => skin('_hands'), Eyes: () => std({ map: P.eye, roughness: 0.12 }), Lashes: () => std({ map: P.lash, roughness: 0.9, transparent: true, depthWrite: false, side: THREE.DoubleSide }),
      // under a dress the tank top and the leggings lie closer to her, so they stay inside the cloth
      cloth: () => { const m = std({ roughness: 0.85, shadowSide: THREE.DoubleSide }); m.onBeforeCompile = (sh) => { sh.uniforms.uIn = U.inset; sh.uniforms.uTh = U.thigh; sh.vertexShader = 'uniform float uIn; uniform vec2 uTh;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed -= normal * (uIn + 0.02 * smoothstep(uTh.x, uTh.x + 0.35, position.y) * (1.0 - smoothstep(uTh.y - 0.07, uTh.y, position.y)));'); }; m.customProgramCacheKey = () => 'hernewcloth'; return m; } };
    for (const q of parts) { const g = new THREE.BufferGeometry(), A = new THREE.BufferAttribute(q.p.slice(), 3), N = new THREE.BufferAttribute(q.n.slice(), 3); A.setUsage(THREE.DynamicDrawUsage); N.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', A); g.setAttribute('normal', N); for (const k in q.fixed) g.setAttribute(k, q.fixed[k]); g.setIndex(q.index);
      const m = new THREE.SkinnedMesh(g, (mats[q.material] || mats.cloth)()); m.name = 'New' + q.name; m.bind(this.sk, I); m.frustumCulled = false; m.castShadow = false; m.receiveShadow = av.bodyMesh.receiveShadow; m.userData.her = 1; av.host.add(m); this.meshes.push(m); this.parts.push({ q, A, N, now: new Map(), m }); this[q.name] = m; }
    this.basic = [this.TankTop.material, this.Leggings.material];
    this.axis = {}; for (const [k, a] of [['forward', this.D.forward_axis], ['sideways', this.D.sideways_axis]]) this.axis[k] = V(a.axis); const X = this.D.arm_axes; this.ax = { up: V(X.up), front: V(X.front), l: V(X.out_l), r: V(X.out_r) }; this.wa = { l: V(this.D.wrist_axes.back_l), r: V(this.D.wrist_axes.back_r) }; this.dir = {}; for (const d of this.D.correctives) for (const e of [d, ...(d.also || [])]) if (e.bone) { const n = e.bone; if (n && !/^hand/.test(n) && rest[next(n)]) this.dir[n] = rest[next(n)].p.clone().normalize(); } for (const s of ['l', 'r']) for (const n of ['upperarm_', 'thigh_', 'lowerarm_']) this.dir[n + s] = rest[next(n + s)].p.clone().normalize();
    this.rw = {}; for (const s of ['l', 'r']) { q1.copy(rest['lowerarm_twist_01_' + s].q).invert(); this.rw[s] = deg(Math.asin(v1.copy(rest['middle_01_' + s].p).normalize().applyQuaternion(rest['hand_' + s].q).applyQuaternion(q1).dot(this.wa[s]))); }
    this.skinTone(av.bodyMesh.material.color); this.dress(); this.hideOld();
  }
  skinTone(c) { for (const m of [this.Body, this.Hands]) m.material.color.setRGB(c.r, c.g, c.b / 1.16); }
  // what belongs to the old body is not drawn any more (it stays in the scene for the tailor); the game may switch it on and off as before
  hideOld() { const av = this.av, off = (o) => { if (o) o.traverse((m) => { if (m.isMesh && !m.userData.her) m.layers.set(DUMMY); }); }; for (const o of [av.bodyMesh, av.eyeM, av.browM, av.earM, av.wetM, av.lashM, av.browO, av.lid]) off(o); for (const m of av.hairFx) if (m.userData.old) off(m); }
  // a dress is on: the tank top and the leggings take its colours and lie flat below it. Nothing on, or a dress that failed: they are her clothes
  dress() { const L = this.av.layers.filter((m) => !m.userData.shoe && m.userData.fab), top = L.find((m) => m.userData.fab.hi > 1.3 && m.userData.fab.lo < 1.25), low = L.find((m) => m.userData.fab.lo < 0.6 && m.userData.fab.hi > 0.8), long = L.find((m) => m.userData.long);
    this.basic[0].color.setRGB(...BASIC[0]); this.basic[1].color.setRGB(...BASIC[1]); if (top) this.basic[0].color.copy(top.material.color); if (low || long) this.basic[1].color.copy((low || long).material.color).multiplyScalar(0.85); this.U.inset.value = top || low ? 0.005 : 0; this.U.thigh.value.set(...(long ? [0.25, 1.0] : [9, 10])); }
  set(name, v) { this.V[name] = Math.abs(v) < 1e-4 ? 0 : v; }
  chestway(s, d) { this.B[this.D.arm_axes.bone].getWorldQuaternion(q3).invert(); d.normalize().applyQuaternion(q3); const y = d.dot(this.ax.up), p = deg(Math.atan2(d.dot(this.ax.front), d.dot(this.ax[s]))); return { lift: deg(Math.acos(Math.max(-1, Math.min(1, -y)))), plane: p < -160 ? p + 360 : p }; }
  // the collarbone goes with the arm; the arm keeps pointing where the game wants it
  collar(s) { const B = this.B, C = this.D.collarbone, c = B['clavicle_' + s], u = B['upperarm_' + s]; u.getWorldPosition(v1); B['lowerarm_' + s].getWorldPosition(v2); const { lift, plane } = this.chestway(s, v2.sub(v1)); if (lift < 20.5) return; const k = s === 'l' ? 1 : -1, up = rad(k * along(C.raise, lift)), out = rad(-k * along(C.reach, plane) * along(C.reach_fade, lift));
    this.av.keepBone(c); this.av.keepBone(u); u.getWorldQuaternion(q2); c.quaternion.premultiply(q1.setFromAxisAngle(this.ax.up, out)).premultiply(q1.setFromAxisAngle(this.ax.front, up)); c.updateMatrixWorld(true); c.getWorldQuaternion(q1).invert(); u.quaternion.copy(q1.multiply(q2)); u.updateMatrixWorld(true); }
  angle(d) { const n = d.bone, B = this.B, R = this.rest, a = d.angle, s = n.slice(-1);
    if (a === 'wrist') { const w = this.wr[s]; if (w !== undefined) return w; q1.copy(B['lowerarm_twist_01_' + s].quaternion).invert(); return this.wr[s] = deg(Math.asin(Math.max(-1, Math.min(1, v1.copy(R['middle_01_' + s].p).normalize().applyQuaternion(B['hand_' + s].quaternion).applyQuaternion(q1).dot(this.wa[s]))))) - this.rw[s]; }
    if (a === 'twist') { twistOf(q1.copy(R[n].q).invert().multiply(B[n].quaternion), this.dir[n], q2); const w = q2.w < 0 ? -1 : 1; return deg(2 * Math.atan2(w * v1.set(q2.x, q2.y, q2.z).dot(this.dir[n]), w * q2.w)); }
    if (a === 'lift' || a === 'plane') { const k = this.wr['arm' + s] ||= (B[n].getWorldPosition(v1), B['lowerarm_' + s].getWorldPosition(v2), this.chestway(s, v2.sub(v1))); return k[a]; }
    v1.copy(this.dir[n]).applyQuaternion(R[n].q); v2.copy(this.dir[n]).applyQuaternion(B[n].quaternion); if (!a) return deg(v1.angleTo(v2));
    v3.copy(v1).cross(v2); const l = v3.length(); return l < 1e-9 ? 0 : deg(Math.atan2(l, v1.dot(v2))) * v3.dot(this.axis[a]) / l * (a === 'sideways' && s === 'r' ? -1 : 1); }
  strength(d) { let v = along(d.keys, this.angle(d)); if (d.switch) v *= this.seated; if (v && d.also) for (const e of d.also) v *= this.strength(e); return v; }
  // after the game has posed her: twist bones, bending shapes, mouth and lids
  tick() {
    const av = this.av, B = this.B, R = this.rest, p = av.pose; this.wr = {}; av.group.updateWorldMatrix(true, true); for (const s of ['l', 'r']) this.collar(s);
    for (const s of ['l', 'r']) { for (const n of ['upperarm', 'thigh']) { const b = n + '_' + s; twistOf(q1.copy(R[b].q).invert().multiply(B[b].quaternion), this.dir[b], q2); B[n + '_twist_01_' + s].quaternion.copy(q2.invert()); } twistOf(q1.copy(B['hand_' + s].quaternion).multiply(q3.copy(R['hand_' + s].q).invert()), v3.copy(R['hand_' + s].p).normalize(), q2); B['lowerarm_twist_01_' + s].quaternion.copy(q2); }
    this.seated = p === 'ride' || p === 'ground' ? 1 : av.sitK || 0; for (const d of this.D.correctives) this.set(d.shape, this.strength(d)); this.set('jaw_open', Math.min(1, av.jawV || 0) * 0.8); const shut = av.lidOn ? 1 : 0; this.set('blink_l', shut); this.set('blink_r', shut);
    for (const q of this.parts) this.wear(q); if (av.lid && av.lid !== this.lid0) { this.lid0 = av.lid; this.hideOld(); }
  }
  wear({ q, A, N, now }) { let stale = false; for (const s of q.shapes) { const v = this.V[s.name] || 0, w = now.get(s.name) || 0; if (v !== w && (v === 0 || Math.abs(v - w) * s.most > 2e-5)) { stale = true; break; } } if (!stale) return; const p = A.array, n = N.array; p.set(q.p); n.set(q.n);
    for (const s of q.shapes) { const v = this.V[s.name] || 0; now.set(s.name, v); if (!v) continue; const { i, a, b } = s; for (let k = 0, j = 0; k < i.length; k++, j += 3) { const o = i[k] * 3; p[o] += v * a[j]; p[o + 1] += v * a[j + 1]; p[o + 2] += v * a[j + 2]; n[o] += v * b[j]; n[o + 1] += v * b[j + 1]; n[o + 2] += v * b[j + 2]; } } A.needsUpdate = N.needsUpdate = true; }
  free() { for (const m of this.meshes) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } for (const b of this.extra) b.removeFromParent(); this.sk.dispose(); }
}
