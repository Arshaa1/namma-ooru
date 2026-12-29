// The people of the temples: in the morning and in the evening the lamp is moved in circles before the shrine, visitors stand with
// folded hands, and somebody walks slowly round it. They exist only while the player is near one of them.
import * as THREE from 'three';
import { elderName, elderLabel } from './elders.js?v=287';
const AT = ['temple1', 'temple2', 'sakthiN', 'kaliamman', 'temple3', 'sriSakthi'], OPEN = (h) => (h >= 6 && h < 12) || (h >= 16 && h < 21);
export function createWorship(c) {
  const { scene, state } = c; let on = null, G = null, folk = [], lamp = null, T = 0, bell = 3, poo = null; const flame = new THREE.MeshBasicMaterial({ color: 0xffd070 }), brass = new THREE.MeshStandardMaterial({ color: 0xc79a3c, roughness: 0.3, metalness: 0.7 });
  const add = (kind, sex, seed, look, x, y, z, ry, pose) => { const d = c.person(c.rng(7100 + seed * 61), kind, sex); if (look) d.outfit = { ...d.outfit, ...look }; d.outfit.shoes = 'none'; if (/hijab|khimar|topi/.test(d.outfit.head)) d.outfit.head = 'none'; if (/abaya/.test(d.outfit.full)) d.outfit.full = 'saree'; const av = c.makeAvatar(d, null, '', true); av.group.position.set(x, y, z); av.group.rotation.y = ry; if (pose) av.setPose(pose); av.poseT = seed * 2.3; G.add(av.group); const n = { av, sp: 0 }; folk.push(n); return n; };
  function open(id) {
    const L = c.lm[id], small = id === 'temple3' || id === 'sriSakthi', k = { sakthiN: 0.94, kaliamman: 0.98 }[id] || 1, s = AT.indexOf(id) * 7, V = { full: 'vetti', fullC: 6 }, S = { full: 'saree', fullC: [1, 11, 24, 15, 2, 20][AT.indexOf(id)], full2: 10, fullP: 9 }; G = new THREE.Group(); G.position.set(L.x, 0, L.z); G.rotation.y = L.ry || 0; G.userData.live = true; scene.add(G); on = id;
    const P = small ? add('adult', 'm', s + 1, V, 0, 0.44, 2.0, Math.PI, 'aarti') : add('adult', 'm', s + 1, V, 0, 0.05, 0.1 * k, Math.PI, 'aarti');
    P.av.setName(elderName(id)); poo = P.av;
    const row = small ? [[-0.75, 3.75, 'f'], [0.8, 3.65, 'm']] : [[-0.95, 2.35, 'f'], [0.95, 2.3, 'm'], [-1.9, 2.75, 'm'], [1.85, 2.8, 'f']]; row.forEach(([x, z, sex], i) => add(i === 2 ? 'elder' : 'adult', sex, s + 2 + i, sex === 'f' ? (i ? null : S) : i === 1 ? null : V, x, small ? 0 : 0.05, z * k, Math.PI, 'namaste'));
    if (!small) { const n = add('adult', 'f', s + 6, { full: 'saree', fullC: 3, full2: 11, fullP: 12 }, 3.95 * k, 0.05, 0, Math.PI), R = [[3.95, 0.35], [-3.95, 0.35], [-3.95, -6.35], [3.95, -6.35]].map(([x, z]) => [x * k, z * k]); let i = 1; n.step = (dt) => { const p = n.av.group.position, [x, z] = R[i], dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < 0.25) { i = (i + 1) % 4; return; } const g = n.av.group; let a = Math.atan2(dx, dz) - g.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); g.rotation.y += a * Math.min(1, dt * 4); const v = 0.62 * Math.max(0.15, Math.cos(a)); p.x += Math.sin(g.rotation.y) * v * dt; p.z += Math.cos(g.rotation.y) * v * dt; n.sp = 0.3; }; n.hands = true; }
    // the brass plate with its little flame, and a hand bell
    lamp = new THREE.Group(); const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.07, 0.016, 24), brass), cup = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.014, 0.026, 14), brass), f = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 8), flame); plate.position.z = 0.09; cup.position.set(0, 0.02, 0.1); f.position.set(0, 0.055, 0.1); f.scale.y = 2.1; const glow = new THREE.PointLight(0xffb050, 0.7, 2.6); glow.position.set(0, 0.09, 0.1); lamp.add(plate, cup, f, glow); lamp.userData.f = f; const B = new THREE.Group(), b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.036, 0.05, 14), brass), b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.09, 8), brass); b1.position.y = -0.055; B.add(b1, b2); lamp.userData.bell = B; G.add(lamp, B); lamp.userData.who = P; G.traverse((o) => { o.userData.live = true; });
  }
  function close() { if (!G) return; folk.forEach((n) => n.av.free && n.av.free()); G.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh && o.geometry) o.geometry.dispose(); }); scene.remove(G); G = null; on = null; folk = []; lamp = null; }
  const W = new THREE.Vector3();
  function update(dt) {
    if ((T -= dt) < 0) { T = 0.8; const h = c.hour(); let best = null, bd = 34; if (!c.inside() && OPEN(h) && !c.rain()) for (const id of AT) { const L = c.lm[id], d = L && Math.hypot(L.x - state.x, L.z - state.z); if (L && d < bd) { bd = d; best = id; } } if (on && (c.inside() || !OPEN(h) || c.rain() || Math.hypot(c.lm[on].x - state.x, c.lm[on].z - state.z) > 44)) close(); if (!on && best) open(best); }
    if (!G) return; for (const n of folk) { if (n.step) n.step(dt); n.av.update(dt, n.sp); }
    const P = lamp.userData.who.av, H = P.bones; lamp.visible = lamp.userData.bell.visible = !!H && P.group.visible; if (H) { H.middle_01_r.getWorldPosition(W); lamp.position.copy(G.worldToLocal(W)); lamp.position.y += 0.03; lamp.rotation.y = P.group.rotation.y; H.middle_01_l.getWorldPosition(W); lamp.userData.bell.position.copy(G.worldToLocal(W)); lamp.userData.bell.rotation.z = 0.5 * Math.sin(P.poseT * 13); lamp.userData.f.scale.y = 2 + 0.35 * Math.sin(P.poseT * 17); }
    const L = c.lm[on], d = Math.hypot(L.x - state.x, L.z - state.z); if ((bell -= dt) < 0) { bell = 1.1 + Math.random() * 0.5; if (d < 16) c.bell(0.5 * (1 - d / 16)); }
  }
  // close to the Poosari we can talk to him
  const near = () => { if (!G || !poo) return null; poo.group.getWorldPosition(W); return Math.hypot(W.x - state.x, W.z - state.z) < 2.3 ? { id: 'elder', key: on, av: poo, label: elderLabel(on) } : null; };
  return { near, update, close, get on() { return on; }, folk: () => folk };
}
