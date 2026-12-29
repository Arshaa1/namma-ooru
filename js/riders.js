// Drivers, riders and passengers: from far away the light figure of the vehicle, close by a real person of the village in the same seat
// and with the same colour of shirt. Each one is made when we first come near and kept for the next time.
import * as THREE from 'three';
import { COLORS } from './outfits.js?v=288';
const RGB = COLORS.map((c) => new THREE.Color(c)), T = new THREE.Color(), nearest = (hex) => { T.set(hex); let b = 0, bd = 9; RGB.forEach((c, i) => { const d = (c.r - T.r) ** 2 + (c.g - T.g) ** 2 + (c.b - T.b) ** 2; if (d < bd) { bd = d; b = i; } }); return b; };
function helmet(hex) { const g = new THREE.Group(), s = new THREE.SphereGeometry(0.142, 26, 18, 0, Math.PI * 2, 0, Math.PI * 0.68), p = s.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (z > 0.03 && y < 0.045) p.setXYZ(i, x * (x > 0 ? 1 : 1), 0.045, z); p.setZ(i, p.getZ(i) * 1.1); } s.computeVertexNormals(); const shell = new THREE.Mesh(s, new THREE.MeshStandardMaterial({ color: hex, roughness: 0.25, metalness: 0.1, side: THREE.DoubleSide })), v = new THREE.Mesh(new THREE.SphereGeometry(0.149, 20, 8, Math.PI * 0.18, Math.PI * 0.64, Math.PI * 0.42, Math.PI * 0.2), new THREE.MeshStandardMaterial({ color: 0x1a2228, roughness: 0.08, transparent: true, opacity: 0.42, side: THREE.DoubleSide })); v.scale.z = 1.1; g.add(shell, v); shell.castShadow = true; return g; }
export function createRiders(c) {
  const { state } = c; let list = [], scan = 0, live = [], tick = 0; const P = new THREE.Vector3(), made = [];
  const find = () => { list = []; for (const v of c.vehicles()) v.traverse((o) => { if (o.userData.sit) list.push({ q: o, v }); }); };
  const shown = (o) => { for (let k = o; k; k = k.parent) if (!k.visible) return false; return true; };
  function make(e) {
    const s = e.q.userData.sit, f = !!s.scarf, d = c.person(c.rng(8800 + s.seed * 71), s.elder ? 'elder' : 'adult', f ? 'f' : 'm'), o = d.outfit; d.scale = f ? 0.95 : 0.98; d.girth = Math.min(1, d.girth);
    if (f) d.outfit = { ...o, ...(s.ride ? { full: 'salwar', full2: 10 } : { full: 'abaya', full2: 10 }), fullC: nearest(s.shirt), fullP: 0, shawl: 'none', head: 'hijab', headC: nearest(s.scarf) }; else d.outfit = { ...o, full: 'none', top: 'halfshirt', topC: nearest(s.shirt), topP: 0, bottom: 'jeans', bottomC: nearest(s.lower), bottomP: 0, shawl: 'none', shoes: 'slippers', shoeC: 7, head: s.helmet ? 'none' : o.head === 'turban' ? 'none' : o.head, hair: s.helmet ? 'buzzed' : o.hair };
    const av = c.makeAvatar(d, null, '', true); e.av = av; av.group.userData.lodBy = 1; const [x, y, z] = e.q.position.toArray(), k = s.ride || s.hands, g = e.q.parent, R = g.userData.rig, two = R && R.two;
    const at = (dx, dy, dz) => [1, -1].map((m) => [x + m * dx, y + dy, z + dz]), H = s.hands || [[-0.26, 0.3, 0.5], [0.26, 0.3, 0.5]], sc = e.q.scale; e.role = two ? 'driver' : k ? 'driver' : 'pillion';
    e.rig = two ? R : { tilt: k ? 0.03 : -0.06, seat: [x, y - 0.03, z - 0.02], pillion: [x, y - 0.03, z - 0.02], grips: [[x + H[1][0] * sc.x, y + H[1][1] * sc.y, z + H[1][2] * sc.z + 0.07], [x + H[0][0] * sc.x, y + H[0][1] * sc.y, z + H[0][2] * sc.z + 0.07]], feet: at(0.14, -0.42 * sc.y, 0.3 * sc.z), pegs: at(0.065, s.floor ?? -0.4, 0.34), lap: at(0.09, 0.14, 0.27) };
    g.add(av.group); av.setPose('ride'); av.setSeat(g, e.role); av.seat.rig = e.rig; av.seat.t = 1; made.push(e);
  }
  function hat(e) { const s = e.q.userData.sit, av = e.av; if (!s.helmet || e.hat || !av.bones || !av.bodyMesh) return; const b = av.bodyMesh, i = b.skeleton.bones.indexOf(av.bones.Head); if (i < 0) return; const h = e.hat = helmet(s.helmet); h.matrixAutoUpdate = false; h.matrix.copy(b.skeleton.boneInverses[i]).multiply(new THREE.Matrix4().makeTranslation(0, av.woman ? 1.685 : 1.728, 0.002)); av.bones.Head.add(h); }
  function update(dt) {
    if ((scan -= dt) < 0) { scan = 0.4; if (!list.length || (tick++ % 12) === 0) { const old = new Map(list.map((e) => [e.q, e])); find(); list = list.map((e) => old.get(e.q) || e); }
      const near = c.inside() ? [] : list.filter((e) => { if (!shown(e.q.parent)) return false; e.q.parent.getWorldPosition(P); P.set(0, 0, 0); e.q.getWorldPosition(P); e.d = Math.hypot(P.x - state.x, P.z - state.z); return e.d < (live.includes(e) ? 27 : 23); }).sort((a, b) => a.d - b.d).slice(0, c.max());
      for (const e of live) if (!near.includes(e)) { e.q.visible = true; if (e.av) e.av.group.visible = false; }
      live = near; const wait = live.find((e) => !e.av); if (wait) make(wait);
      while (made.length > 12) { const k = made.findIndex((e) => !live.includes(e)); if (k < 0) break; const e = made.splice(k, 1)[0]; e.av.group.removeFromParent(); if (e.av.free) e.av.free(); e.av = null; e.hat = null; e.q.visible = true; } }
    for (const e of live) { const av = e.av; if (!av) continue; av.seat.rig = e.rig; av.group.visible = true; e.acc = (e.acc || 0) + dt; if (e.acc < (e.d < 9 ? 0 : 0.05)) continue; av.update(e.acc, 0); e.acc = 0; hat(e); if (av.mixer) { if (e.q.visible) e.q.visible = false; } }
  }
  return { update, live: () => live };
}
