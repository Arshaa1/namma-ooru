// Hands: how the fingers and the thumb stand for each thing we do, and how the wrist turns. Directions are worked out from the bones once, so the same shapes fit everybody.
import * as THREE from 'three';
import { TOES, toeForm } from './herlimbs.js?v=1001';
const FN = ['index', 'middle', 'ring', 'pinky'], V = () => new THREE.Vector3(), Qn = () => new THREE.Quaternion(), _q = Qn(), _p = Qn(), _t = Qn(), _w = Qn(), _a = V(), _b = V(), _m = new THREE.Matrix4();
const all = (a, b, c) => [[a, b, c], [a * 1.03, b * 1.02, c], [a * 1.06, b * 1.04, c], [a * 1.1, b * 1.06, c]];
// f: bend of the three joints of the four fingers. t: where the three thumb bones point (along the hand, to the index side, to the palm). s: how far the fingers stand apart
export const SHAPES = {
  relax: { f: [[0.2, 0.36, 0.2], [0.28, 0.42, 0.24], [0.35, 0.46, 0.27], [0.42, 0.5, 0.3]], t: [[0.82, 0.4, 0.42], [0.92, 0.22, 0.34], [0.95, 0.12, 0.3]], s: 0.02 },
  open: { f: all(0.04, 0.1, 0.06), t: [[0.68, 0.66, 0.3], [0.8, 0.56, 0.16], [0.86, 0.5, 0.1]], s: 0.11 },
  knee: { f: [[0.12, 0.28, 0.16], [0.14, 0.3, 0.18], [0.16, 0.32, 0.2], [0.2, 0.34, 0.2]], t: [[0.76, 0.56, 0.3], [0.88, 0.4, 0.24], [0.92, 0.3, 0.2]], s: 0.04 },
  flat: { f: all(0.02, 0.04, 0.02), t: [[0.86, 0.46, 0.22], [0.95, 0.28, 0.1], [0.98, 0.18, 0.06]], s: 0 },
  scoop: { f: all(0.22, 0.34, 0.2), t: [[0.7, 0.6, 0.4], [0.82, 0.46, 0.34], [0.88, 0.34, 0.32]], s: 0.02 },
  cup: { f: all(0.62, 0.78, 0.4), t: [[0.55, 0.42, 0.72], [0.72, 0.06, 0.7], [0.74, -0.24, 0.62]], s: 0.03 },
  grip: { f: all(1.12, 1.4, 0.8), t: [[0.6, 0.34, 0.72], [0.66, -0.3, 0.7], [0.42, -0.74, 0.52]], s: 0 },
  fist: { f: all(1.35, 1.6, 1.0), t: [[0.62, 0.36, 0.7], [0.62, -0.36, 0.7], [0.3, -0.85, 0.42]], s: 0 },
  food: { f: [[0.86, 0.62, 0.3], [0.84, 0.66, 0.34], [0.9, 0.68, 0.36], [1.0, 0.72, 0.4]], t: [[0.62, 0.24, 0.74], [0.86, -0.08, 0.5], [0.94, -0.12, 0.3]], s: -0.07 },
  offer: { f: [[0.42, 0.5, 0.26], [0.44, 0.52, 0.28], [0.62, 0.66, 0.36], [0.85, 0.8, 0.45]], t: [[0.7, 0.36, 0.62], [0.92, 0.02, 0.4], [0.97, -0.06, 0.24]], s: -0.06 },
  pinch: { f: [[0.8, 0.8, 0.4], [0.62, 0.8, 0.4], [0.75, 0.9, 0.45], [0.85, 0.95, 0.5]], t: [[0.62, 0.3, 0.72], [0.86, 0.08, 0.5], [0.94, 0.04, 0.34]], s: 0.01 },
  palm: { f: all(0.05, 0.1, 0.08), t: [[0.6, 0.72, 0.2], [0.78, 0.6, 0.1], [0.86, 0.5, 0.05]], s: 0.05 },
  page: { f: all(0.06, 0.1, 0.06), t: [[0.6, 0.42, 0.7], [0.86, 0.12, 0.5], [0.96, -0.1, 0.1]], s: 0.03 },
  point: { f: [[0.04, 0.08, 0.05], [1.3, 1.5, 0.9], [1.36, 1.55, 0.9], [1.4, 1.55, 0.9]], t: [[0.62, 0.3, 0.72], [0.7, -0.3, 0.64], [0.5, -0.7, 0.5]], s: 0 },
};
const lerp = (a, b, k) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], k)) : a + (b - a) * k;
const pick = (s) => typeof s === 'string' ? SHAPES[s] : s;
export const blend = (a, b, k) => { a = pick(a); b = pick(b); return { f: lerp(a.f, b.f, k), t: lerp(a.t, b.t, k), s: lerp(a.s, b.s, k) }; };

export class Hands {
  constructor(av) { this.av = av; this.was = []; this.moved = []; this.h = {}; for (const s of ['l', 'r']) this.h[s] = this.learn(s); }
  learn(s) {
    const B = this.av.bones, hand = B['hand_' + s], one = B['index_01_' + s], pk = B['pinky_01_' + s], mid = B['middle_01_' + s]; if (!hand || !one || !pk || !mid || !B['thumb_03_' + s]) return null;
    const rest = this.av.restF, m = mid.position.clone().normalize(), n = one.position.clone().sub(pk.position).cross(m).multiplyScalar(s === 'l' ? -1 : 1).normalize(), i = one.position.clone().sub(pk.position).normalize(); i.addScaledVector(m, -i.dot(m)).normalize(); n.crossVectors(m, i).multiplyScalar(s === 'l' ? 1 : -1).normalize();
    const L = { hand, m, i, n, basis: Qn().setFromRotationMatrix(_m.makeBasis(m, i, n.clone().multiplyScalar(s === 'l' ? 1 : -1))), sg: s === 'l' ? 1 : -1, f: [], t: [] };
    for (const f of FN) { const q = Qn(), row = []; for (const k of ['01', '02', '03']) { const b = B[f + '_' + k + '_' + s], c = b.children.find((o) => o.isBone), r = (rest[b.name] || b.quaternion).clone(); q.multiply(r); const inv = q.clone().invert(), d = (c ? c.position.clone() : V().set(0, 1, 0)).normalize().applyQuaternion(q); row.push({ b, r, x: d.clone().cross(n).normalize().applyQuaternion(inv), z: n.clone().applyQuaternion(inv) }); } L.f.push(row); }
    { const q = Qn(); for (const k of ['01', '02', '03']) { const b = B['thumb_' + k + '_' + s], c = b.children.find((o) => o.isBone), r = (rest[b.name] || b.quaternion).clone(); q.multiply(r); L.t.push({ b, r, d: (c ? c.position.clone() : V().set(0, 1, 0)).normalize(), H: q.clone() }); } }
    return L;
  }
  // everything goes back before the clips play again
  back() { for (const [b, q] of this.was) b.quaternion.copy(q); this.was.length = 0; for (const [b, p] of this.moved) b.position.copy(p); this.moved.length = 0; }
  keep(b) { this.was.push([b, b.quaternion.clone()]); }
  // give the hand s a shape (a name or the result of blend)
  set(s, shape, k = 1) {
    const L = this.h[s]; if (!L) return; const S = pick(shape), her = this.av.grown, soft = her && S !== SHAPES.point ? Math.max(0, 1 - S.f[1][0] / 0.3) : 0;   // open hands of the grown woman are never stiff
    if (her) for (const j of [2, 3]) { const b = L.f[j][0].b; if (!this.moved.some((e) => e[0] === b)) this.moved.push([b, b.position.clone()]); const p = this.moved.find((e) => e[0] === b)[1]; b.position.copy(p).addScaledVector(L.n, k * CUP[j - 2] * (0.25 + 0.75 * Math.min(1, S.f[j][0] / 0.9))); }   // the palm closes to a hollow: the side of the little finger comes forward
    L.f.forEach((row, j) => row.forEach((o, i) => { this.keep(o.b); _t.copy(o.r); if (!i && S.s) _t.multiply(_q.setFromAxisAngle(o.z, S.s * (1 - j) * L.sg)); _t.multiply(_q.setFromAxisAngle(o.x, S.f[j][i] + soft * EASE[i] * (0.7 + 0.4 * j))); o.b.quaternion.slerp(_t, k); }));
    _p.identity(); L.t.forEach((o, i) => { this.keep(o.b); const v = S.t[i]; _a.set(0, 0, 0).addScaledVector(L.m, v[0]).addScaledVector(L.i, v[1]).addScaledVector(L.n, v[2]).normalize(); _b.copy(o.d).applyQuaternion(o.H); _w.setFromUnitVectors(_b, _a).multiply(o.H); _t.copy(_p).invert().multiply(_w); o.b.quaternion.slerp(_t, k); _p.copy(_w); });
  }
  // a turn of the hand from two directions of the person: where the fingers point and where the palm looks
  turn(s, f, n, out = Qn()) { const L = this.h[s]; const m = V().set(...f).normalize(), p = V().set(...n); p.addScaledVector(m, -p.dot(m)).normalize(); const i = V().crossVectors(p, m).multiplyScalar(L ? L.sg : 1); return out.setFromRotationMatrix(_m.makeBasis(m, i, V().crossVectors(m, i))); }
  // put the hand that way (q from turn); the turn is made by the whole forearm, as in a real arm: the wrist itself only bends
  orient(s, q, k = 1) {
    const L = this.h[s]; if (!L) return; const B = this.av.bones, fore = B['lowerarm_' + s], hand = L.hand; this.av.group.updateWorldMatrix(true, false); fore.updateWorldMatrix(true, true);
    const G = Qn().setFromRotationMatrix(_m.extractRotation(this.av.group.matrixWorld)), want = G.multiply(q).multiply(L.basis.clone().invert()), now = hand.getWorldQuaternion(Qn()); want.copy(now.clone().slerp(want, k));
    const d = want.clone().multiply(now.clone().invert()), ax = hand.getWorldPosition(V()).sub(fore.getWorldPosition(V())).normalize(), p = ax.x * d.x + ax.y * d.y + ax.z * d.z; let a = 2 * Math.atan2(p, d.w); if (a > Math.PI) a -= 6.28319; if (a < -Math.PI) a += 6.28319;
    this.keep(fore); this.keep(hand); fore.parent.getWorldQuaternion(_p); _t.copy(fore.quaternion).premultiply(_p).premultiply(_q.setFromAxisAngle(ax, a * TURN)).premultiply(_p.invert()); fore.quaternion.copy(_t);
    fore.updateWorldMatrix(false, false); fore.getWorldQuaternion(_p); hand.quaternion.copy(_p.invert().multiply(want)); hand.updateMatrixWorld(true);
  }
  // the third axis of turn() is the palm for the left hand and the back for the right one
  palmSide(s, n) { return s === 'l' ? n : n.clone().negate(); }
  // the middle of the gathered fingertips in the space of the hand bone; and the way from the wrist to there when the hand is turned by q
  tips(s) { const L = this.h[s], B = this.av.bones, o = V(); L.hand.updateWorldMatrix(true, true); for (const f of ['index', 'middle', 'thumb']) { const b = B[f + '_03_' + s], c = b.children.find((x) => x.isBone); o.add(c.getWorldPosition(_a)); } return L.hand.worldToLocal(o.multiplyScalar(1 / 3)); }
  wristFor(s, q, p) { const L = this.h[s]; return p.clone().multiplyScalar(L.hand.getWorldScale(_a).x / this.av.group.scale.y).applyQuaternion(L.basis.clone().invert()).applyQuaternion(q); }
  // a thing in the hand: where it sits on the palm, and its upright towards the thumb
  inPalm(s, o, up = 0.045, along = 0.075) { const L = this.h[s]; if (!L) return false; const k = 1 / L.hand.getWorldScale(V()).x; o.position.set(0, 0, 0).addScaledVector(L.m, along * k).addScaledVector(L.n, up * k); o.quaternion.setFromUnitVectors(V().set(0, 1, 0), L.i); return true; }
}
// which hands close round something while we do a thing: [left, right]
export const HOLDS = { jab: ['fist', 'fist'], punch: ['fist', 'fist'], punch2: ['fist', 'fist'], cross: ['fist', 'fist'], upper: ['fist', 'fist'], guard: ['fist', 'fist'], playfight: ['fist', 'fist'], hammer: ['grip', 'grip'], sweep: ['grip', 'grip'], aarti: ['grip', 'cup'], bath: ['cup', 'cup'], offer: ['scoop', 'scoop'], water: [null, 'grip'], preach: ['open', 'open'], draw: ['grip', 'grip'], husk: ['cup', 'cup'], bow: ['grip', 'pinch'], sling: ['grip', 'pinch'], climb: ['cup', 'cup'],
  turnspit: ['relax', 'grip'], squat: ['cup', 'pinch'], pick: ['pinch', 'pinch'], pickmid: ['cup', 'cup'], pluck: ['cup', 'cup'], bend: ['pinch', 'pinch'], wash: ['relax', 'relax'], feed: ['cup', 'pinch'], fish: ['grip', 'grip'], kite: ['pinch', 'pinch'], cook: [null, 'grip'], chop: ['cup', 'grip'], sew: ['pinch', 'pinch'], read: ['page', 'page'], pray: ['flat', 'flat'], kneel: ['flat', 'flat'], cheer: ['open', 'open'], ground: ['knee', 'knee'], sit: ['knee', 'knee'], dua: ['scoop', 'scoop'], net: ['grip', 'grip'], hug: ['scoop', 'scoop'], vspike: [null, 'open'], vset: ['open', 'open'], vdig: ['cup', 'cup'], catch: ['scoop', 'scoop'], five: [null, 'open'] };
const TURN = 0.94, EASE = [0.05, 0.11, 0.06], CUP = [0.0028, 0.0065];
// the skin of the wrist: it passes softly from the forearm to the hand over a hand's width, so a bent wrist stays round
export function softWrist(geo, bones) {
  if (geo.userData.wrist) return; geo.userData.wrist = 1; const P = geo.attributes.position, I = geo.attributes.skinIndex, W = geo.attributes.skinWeight, id = (n) => bones.findIndex((b) => b.name === n), ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (const s of ['l', 'r']) { const f = id('lowerarm_' + s), h = id('hand_' + s); if (f < 0 || h < 0) continue; let wx = 0, c = 0; for (let i = 0; i < P.count; i++) { let a = 0, b = 0; for (let k = 0; k < 4; k++) { const w = W.getComponent(i, k); if (I.getComponent(i, k) === f) a = w; if (I.getComponent(i, k) === h) b = w; } if (a > 0.35 && a < 0.65 && b > 0.3) { wx += Math.abs(P.getX(i)); c++; } } if (!c) continue; wx /= c;
    for (let i = 0; i < P.count; i++) { const x = Math.abs(P.getX(i)) - wx; if (P.getX(i) * (s === 'l' ? 1 : -1) < 0 || x < -0.06 || x > 0.03) continue; let a = 0, b = 0, ka = -1, kb = -1, low = 0; for (let k = 0; k < 4; k++) { const w = W.getComponent(i, k), q = I.getComponent(i, k); if (q === f && w > 0) { a += w; ka = k; } else if (q === h && w > 0) { b += w; kb = k; } if (w < W.getComponent(i, low)) low = k; } const t = a + b; if (t < 0.25) continue; const free = (not) => { let m = -1; for (let k = 0; k < 4; k++) if (k !== not && k !== ka && k !== kb && (m < 0 || W.getComponent(i, k) < W.getComponent(i, m))) m = k; return m; };
      if (ka < 0) ka = free(kb); if (kb < 0) kb = free(ka); let o = 0; for (let k = 0; k < 4; k++) if (k !== ka && k !== kb) o += W.getComponent(i, k); const all = 1 - o, u = ss(-0.055, 0.028, x); I.setComponent(i, ka, f); I.setComponent(i, kb, h); W.setComponent(i, ka, all * (1 - u)); W.setComponent(i, kb, all * u); } }
  I.needsUpdate = W.needsUpdate = true;
}
// fingernails: small smooth plates laid on the tips of all ten fingers; the same ones serve everybody with this figure
const plates = new Map();
export function nails(body, skin, key) {
  let g = plates.get(key); const sk = body.skeleton, bi = (n) => sk.bones.findIndex((b) => b.name === n);
  if (!g) {
    const P = body.geometry.attributes.position, SI = body.geometry.attributes.skinIndex, SW = body.geometry.attributes.skinWeight, IX = body.geometry.index, at = (n) => V().setFromMatrixPosition(_m.copy(sk.boneInverses[bi(n)]).invert()), pos = [], nor = [], si = [], sw = [], ix = [], ray = new THREE.Ray(), A = V(), B = V(), C = V(), H = V();
    for (const s of ['l', 'r']) for (const f of ['thumb', ...FN]) {
      const b = bi(f + '_03_' + s), a = at(f + '_03_' + s), e = at(f + '_04_leaf_' + s), d = e.clone().sub(a).normalize(), up = f === 'thumb' ? V().set(0, 0.72, 0.7) : V().set(0, 1, 0), ids = new Set(bi(f + '_04_leaf_' + s) >= 0 ? [b, bi(f + '_04_leaf_' + s)] : [b]), T = []; up.addScaledVector(d, -up.dot(d)).normalize(); const x = V().crossVectors(up, d);
      const mine = (i) => { let w = 0; for (let k = 0; k < 4; k++) if (ids.has(SI.getComponent(i, k))) w += SW.getComponent(i, k); return w > 0.4; }; let tip = -9, wide = 0;
      for (let t = 0; t < IX.count; t += 3) { const q = [IX.getX(t), IX.getX(t + 1), IX.getX(t + 2)]; if (!q.every(mine)) continue; T.push(q); for (const i of q) { H.fromBufferAttribute(P, i).sub(a); tip = Math.max(tip, H.dot(d)); } } if (!T.length) continue; const L = f === 'thumb' ? 0.0125 : f === 'pinky' ? 0.0085 : 0.0105; let lo = 9, hi = -9;
      for (const q of T) for (const i of q) { H.fromBufferAttribute(P, i).sub(a); if (Math.abs(H.dot(d) - (tip - L * 0.75)) < 0.006) { lo = Math.min(lo, H.dot(x)); hi = Math.max(hi, H.dot(x)); } } wide = (hi - lo) / 2; const mid = (hi + lo) / 2, nu = 6, nv = 7, base = pos.length / 3, W = Math.min(0.0068, wide * 0.68);
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu * 2 - 1, v = j / nv, r = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(v < 0.4 ? (0.4 - v) / 0.4 : 0), 2.4))) * (v > 0.8 ? 1 - (v - 0.8) * 0.5 : 1); H.copy(a).addScaledVector(d, tip - 0.0012 - L * (1 - v)).addScaledVector(x, mid + u * W * Math.max(0.12, r)).addScaledVector(up, 0.03); ray.origin.copy(H); ray.direction.copy(up).negate(); let best = 9;
        for (const q of T) { A.fromBufferAttribute(P, q[0]); B.fromBufferAttribute(P, q[1]); C.fromBufferAttribute(P, q[2]); if (ray.intersectTriangle(A, B, C, false, _a)) best = Math.min(best, _a.distanceTo(H)); } if (best > 0.05) best = pos.length / 3 > base ? null : 0.03; if (best === null) { const k = pos.length - 3; pos.push(pos[k], pos[k + 1], pos[k + 2]); } else { H.addScaledVector(up, -best + (key === 'w' ? 0.001 * (1 - Math.pow(Math.abs(u), 3) * 1.25) * (0.25 + 0.75 * Math.min(1, v * 3)) : 0.0006 * (1 - u * u * 0.8))); pos.push(H.x, H.y, H.z); }
        nor.push(up.x + x.x * u * 0.7 + d.x * (v - 0.4) * 0.3, up.y + x.y * u * 0.7 + d.y * (v - 0.4) * 0.3, up.z + x.z * u * 0.7 + d.z * (v - 0.4) * 0.3); si.push(b, 0, 0, 0); sw.push(1, 0, 0, 0); if (i < nu && j < nv) { const k = base + j * (nu + 1) + i, o = nu + 1; ix.push(k, k + o, k + 1, k + 1, k + o, k + o + 1); } }
    }
    if (key === 'w') { // the grown woman has toenails too, each one laid on its toe
      const F = toeForm(), P = F.attributes.position, X = F.index, T = []; for (let t = 0; t < X.count; t += 3) T.push([X.getX(t), X.getX(t + 1), X.getX(t + 2)]);
      for (const s of [1, -1]) for (const [tx, tz, w, l] of TOES) { const base = pos.length / 3, nu = 6, nv = 6; const bl = bi('ball_' + (s > 0 ? 'l' : 'r')); let last = 0.02;
        for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu * 2 - 1, v = j / nv, r = Math.sqrt(Math.max(0, 1 - Math.pow(v < 0.4 ? (0.4 - v) / 0.4 : 0, 2.4))) * (v > 0.8 ? 1 - (v - 0.8) * 0.6 : 1); H.set(s * (tx + u * w * Math.max(0.12, r)), 0.06, tz + l * (v * 2 - 1)); ray.origin.copy(H); ray.direction.set(0, -1, 0); let best = 9; for (const q of T) { A.fromBufferAttribute(P, q[0]); B.fromBufferAttribute(P, q[1]); C.fromBufferAttribute(P, q[2]); if (ray.intersectTriangle(A, B, C, false, _a)) best = Math.min(best, _a.distanceTo(H)); }
          const y = best < 9 ? 0.06 - best : last; last = y; pos.push(H.x, y + 0.0011 * (1 - Math.pow(Math.abs(u), 3) * 1.25) * (0.2 + 0.8 * Math.min(1, v * 3)), H.z); nor.push(s * u * 0.6, 1, (v - 0.3) * 0.5); { const k = Math.min(1, Math.max(0, (H.z - 0.04) / 0.044)), e = k * k * (3 - 2 * k); si.push(bl, bi('foot_' + (s > 0 ? 'l' : 'r')), 0, 0); sw.push(e, 1 - e, 0, 0); } if (i < nu && j < nv) { const k = base + j * (nu + 1) + i, o = nu + 1; if (s > 0) ix.push(k, k + o, k + 1, k + 1, k + o, k + o + 1); else ix.push(k, k + 1, k + o, k + 1, k + o + 1, k + o); } } } }
    g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.setIndex(ix); plates.set(key, g);
  }
  const m = new THREE.SkinnedMesh(g, new THREE.MeshStandardMaterial({ color: new THREE.Color(skin).lerp(new THREE.Color('#ffd6cb'), 0.62), roughness: 0.3 })); m.bind(sk, body.bindMatrix); m.frustumCulled = false; m.userData.small = m.userData.shared = true; return m;
}
