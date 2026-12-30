// A day on the sea: jump from the boat into the water and climb back in, and what the pets do meanwhile.
// Birds fly over a swimmer and rest on the head; dogs and cats come along in the boat, or wait on the shore.
import * as THREE from 'three';
import { isSea, isWater, onJetty } from './mapdata.js?v=1001';
import { heightAt, depthAt } from './waves.js?v=1001';
const ease = (u) => u * u * (3 - 2 * u), turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function createSeaDay({ state, me, boat, swim, say, sfx, spawn, send, sit, home, unlock, gain }) {
  const D = { out: null, hop: null, t: 0, ashore: 0 }, eye = new THREE.Frustum(), mat = new THREE.Matrix4(), ball = new THREE.Sphere(new THREE.Vector3(), 4.5);
  // the anchor rope, seen only while the boat waits for us
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.6, 5), new THREE.MeshLambertMaterial({ color: 0xcdb98a })); rope.position.set(-4.05, 0.2, 0); rope.rotation.z = -0.5; rope.visible = false; rope.userData.live = true; boat.userData.live = true; boat.add(rope);
  const drops = (x, z, n, big) => { const y = heightAt(x, z); for (let i = 0; i < n; i++) spawn('steam', x + (Math.random() - 0.5) * big, y + 0.05 + Math.random() * 0.3, z + (Math.random() - 0.5) * big, 0.7, 0.7, 0.2 + Math.random() * 0.12); };
  const tell = () => D.out && send({ k: 'boat', on: true, at: [D.out.x, D.out.z, D.out.ry] });
  // the free side of the boat, or nothing when it is too shallow or the jetty is there
  function side(x, z, ry, want = 1) { for (const s of [want, -want]) { const px = x + Math.cos(ry) * 2.3 * s, pz = z - Math.sin(ry) * 2.3 * s; if (isSea(px, pz) && !onJetty(px, pz) && depthAt(px, pz) > 1.35) return [px, pz, s]; } return null; }
  D.can = () => !!side(state.x, state.z, state.ry);
  D.dive = (camYaw) => { const q = side(state.x, state.z, state.ry, Math.cos(camYaw + Math.PI / 2 - state.ry) > 0 ? 1 : -1); if (!q || D.hop) return false; unlock();
    D.out = { x: state.x, z: state.z, ry: state.ry }; swim.base = D.out; D.hop = { in: 1, t: 0, T: 1.05, x0: state.x, z0: state.z, y0: state.y, x1: q[0], z1: q[1], ry: Math.atan2(q[0] - state.x, q[1] - state.z) }; me().setPose('jump'); send({ k: 'pose', p: 'jump' }); tell(); rope.visible = true; return true; };
  D.near = () => (D.out && !D.hop && swim.in && Math.hypot(D.out.x - state.x, D.out.z - state.z) < 4.6 ? { id: 'aboard', label: 'Climb back into the boat' } : null);
  D.climb = () => { if (!D.near()) return; unlock(); const o = D.out, dx = state.x - o.x, dz = state.z - o.z, s = dx * Math.cos(o.ry) - dz * Math.sin(o.ry) < 0 ? -1 : 1, y = state.y; swim.leave(me()); sfx.splash();
    const ex = o.x + Math.cos(o.ry) * 1.3 * s, ez = o.z - Math.sin(o.ry) * 1.3 * s; D.hop = { in: 0, t: 0, T: 2.1, x0: state.x, z0: state.z, y0: y, ex, ez, x1: o.x, z1: o.z, ry: Math.atan2(o.x - ex, o.z - ez) }; };
  // brought back to the jetty by itself: the boat is never lost
  D.home = (quiet) => { if (!D.out) return; D.out = null; D.hop = null; swim.base = null; rope.visible = false; home(); send({ k: 'boat', on: false }); if (!quiet) say('Your boat is back at the jetty.', 3500); };
  D.tick = (dt, camera, away) => {
    const o = D.out; if (!o) return; D.t += dt; const H = heightAt(o.x, o.z), fx = Math.sin(o.ry) * 1.6, fz = Math.cos(o.ry) * 1.6, tip = Math.atan2(heightAt(o.x + fx, o.z + fz) - heightAt(o.x - fx, o.z - fz), 3.2);
    boat.position.set(o.x, 0.1 + H + Math.sin(D.t * 1.6) * 0.04, o.z); boat.rotation.set(Math.sin(D.t * 1.2) * 0.03, o.ry + Math.PI / 2, Math.sin(D.t * 0.9) * 0.025 + tip);
    const h = D.hop; if (h) { h.t += dt; const u = Math.min(1, h.t / h.T); state.ry = h.ry; state.sp = 0;
      if (h.in) { const k = Math.max(0, (u - 0.3) / 0.7), yw = heightAt(h.x1, h.z1) - 0.95; state.x = h.x0 + (h.x1 - h.x0) * k; state.z = h.z0 + (h.z1 - h.z0) * k; state.y = h.y0 + (yw - h.y0) * k * k + Math.sin(Math.PI * k) * 0.55;
        if (u >= 1) { D.hop = null; swim.enter(me(), state.y); send({ k: 'pose', p: null }); sfx.splash(); drops(state.x, state.z, 12, 1.5); gain('fun', 3); say('Swim! Come close to the boat to climb back in.', 3500); } }
      else { const a = Math.min(1, u / 0.3), b = ease(Math.max(0, Math.min(1, (u - 0.32) / 0.4))), c = ease(Math.max(0, (u - 0.66) / 0.34)), up = boat.position.y + 0.45; if (u > 0.28 && !h.up) { h.up = 1; me().setPose('climb'); send({ k: 'pose', p: 'climb' }); }
        state.x = h.x0 + (h.ex - h.x0) * a + (h.x1 - h.ex) * c; state.z = h.z0 + (h.ez - h.z0) * a + (h.z1 - h.ez) * c; state.y = h.y0 + (up - h.y0) * b + Math.sin(Math.PI * c) * 0.25; if ((h.d = (h.d || 0) - dt) < 0) { h.d = 0.16; drops(state.x, state.z, 1, 0.6); }
        if (u >= 1) { D.hop = null; D.out = null; swim.base = null; rope.visible = false; state.x = o.x; state.z = o.z; state.ry = o.ry; sit(); } }
      return; }
    if (swim.in) { D.ashore = 0;   // the hull is solid: we swim round it, not through it
      const dx = state.x - o.x, dz = state.z - o.z, a = dx * Math.sin(o.ry) + dz * Math.cos(o.ry), b = dx * Math.cos(o.ry) - dz * Math.sin(o.ry), e = Math.hypot(a / 3.9, b / 1.5); if (e < 1) { const k = 1 / Math.max(0.05, e), A = a * k, B = (Math.abs(b) < 0.01 ? 0.01 : b) * k; state.x = o.x + Math.sin(o.ry) * A + Math.cos(o.ry) * B; state.z = o.z + Math.cos(o.ry) * A - Math.sin(o.ry) * B; }
      return; }
    D.ashore += dt; if (D.ashore < 1.5) return; ball.center.copy(boat.position); eye.setFromProjectionMatrix(mat.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    if (away || Math.hypot(o.x - state.x, o.z - state.z) > 110 || !eye.intersectsSphere(ball)) D.home(); };
  setInterval(tell, 3000);

  // ---- pets on the water ----
  const v = new THREE.Vector3(), w = new THREE.Vector3(), SEAT = { bird: [2.15, 0.93, 0.0], walk: [1.95, 0.56, 0.0] };
  // true: the pet was moved here. o: { on: swimming, still, sail: the boat with us in it, ship: the boat that is out }
  D.pet = (pet, av, owner, dt, t, scale, small, o) => {
    if (o.sail && !pet.aboard && Math.hypot(pet.position.x - owner.x, pet.position.z - owner.z) < 18) { pet.aboard = 1; pet.abT = 0; (pet.abP ||= new THREE.Vector3()).copy(pet.position); }
    if (pet.aboard && (!o.ship || (!o.sail && pet.fly))) { pet.aboard = 0; pet.rotation.x = pet.rotation.z = 0; }
    if (pet.aboard) { const s = SEAT[pet.fly ? 'bird' : 'walk']; pet.abT = Math.min(1, pet.abT + dt * 1.3); const k = ease(pet.abT); o.ship.updateMatrixWorld(); v.set(...s).applyMatrix4(o.ship.matrixWorld); pet.position.lerpVectors(pet.abP, v, k); pet.position.y += Math.sin(Math.PI * k) * 0.8;
      pet.rotation.y += turn(o.ship.rotation.y - Math.PI / 2 + (pet.fly ? 0.5 : 0.35 * Math.sin(t * 0.3)) - pet.rotation.y) * Math.min(1, dt * 6); pet.update(dt, pet.abT < 1 ? 1 : 0, t); return true; }
    if (!o.on || !pet.fly || !av || !av.group.visible) { if (pet.sea) { pet.sea = 0; pet.head = 0; pet.scale.setScalar(scale); } return false; }
    if (!pet.sea) { pet.sea = 1; pet.head = 0; pet.rest = 0; pet.perched = false; (pet.vel ||= new THREE.Vector3()).set(0, 0, 0); }
    const H = heightAt(owner.x, owner.z), ry = av.group.rotation.y, b = av.bones && av.bones.Head; pet.rest = o.still ? pet.rest + dt : 0; const land = small && b && pet.rest > 5;
    if (land) { b.getWorldPosition(w); const sc = av.group.scale.y; w.y += 0.185 * sc; w.x -= Math.sin(ry) * 0.015; w.z -= Math.cos(ry) * 0.015; }
    const s = land && pet.head ? Math.min(0.62, scale * 0.78) : scale; pet.scale.setScalar(pet.scale.x + (s - pet.scale.x) * Math.min(1, dt * 4));
    if (land && pet.head) { pet.position.copy(w); pet.rotation.y += turn(ry + 0.25 - pet.rotation.y) * Math.min(1, dt * 6); pet.update(dt, 0, t); return true; }
    pet.head = 0; if (!land) { const a = t * (o.still ? 0.75 : 0.3), r = o.still ? 1.25 : 0.7; w.set(owner.x + Math.sin(a) * r, H + 1.75 + Math.sin(t * 1.3) * 0.18, owner.z + Math.cos(a) * r); if (!o.still) { w.x += Math.sin(ry) * 0.9; w.z += Math.cos(ry) * 0.9; } }
    const d = pet.position.distanceTo(w); if (d > 26) pet.position.set(w.x - Math.sin(ry) * 9, w.y + 4, w.z - Math.cos(ry) * 9);
    v.copy(w).sub(pet.position); const far = v.length(), sp = Math.min(land ? 1.7 : 4.6, far * (land ? 2.4 : 1.9) + (land ? 0.25 : 0)); if (far > 0.001) v.multiplyScalar(sp / far); pet.vel.lerp(v, Math.min(1, dt * (land ? 7 : 3.2))); pet.position.addScaledVector(pet.vel, dt); if (!land) pet.position.y = Math.max(pet.position.y, H + 0.45);
    const flat = Math.hypot(pet.vel.x, pet.vel.z); if (land && far < 0.5) pet.rotation.y += turn(ry + 0.25 - pet.rotation.y) * Math.min(1, dt * 5); else if (flat > 0.15) pet.rotation.y += turn(Math.atan2(pet.vel.x, pet.vel.z) - pet.rotation.y) * Math.min(1, dt * 4);
    if (land && far < 0.06) pet.head = 1; pet.update(dt, 1, t); return true; };
  D.wet = isWater;
  return D;
}
