// A varied population: adults of different looks and dress, elders, children, pedestrians, and a play area.
import * as THREE from 'three';
import { earth } from './surface.js?v=288';
import { MOVES } from './moves.js?v=288';
import { defaultOutfit } from './outfits.js?v=288';

const pick = (r, a) => a[Math.floor(r() * a.length)];
const O = (x) => Object.assign(defaultOutfit(0), x);
export function randomPerson(r, kind = 'adult', gender = null) {
  const woman = gender ? gender === 'f' : r() < 0.5, kid = kind === 'kid', elder = kind === 'elder', skin = Math.floor(r() * 6), hair = elder ? 5 : [0, 0, 1, 0, 1][Math.floor(r() * 5)], bright = () => Math.floor(r() * 6);
  // dressed the way people here really dress: lungi or veshti with a shirt, saree, salwar with a dupatta, abaya and hijab, a prayer cap, school clothes
  const F = [1, 3, 5, 4, 11, 15, 2, 0, 9, 13], soft = [6, 12, 16, 0, 2, 9, 13, 15, 14], F2 = [11, 15, 18, 19, 20, 24, 25, 2, 9, 13, 27, 21, 5], cloth = [9, 11, 8, 14, 15, 7, 17], shawl = () => ({ shawl: 'shawl', shawlC: pick(r, F), shoes: 'slippers', shoeC: 8 });
  const cover = () => { const q = r(); return q < 0.5 ? { head: 'hijab', headC: pick(r, [7, 14, 9, 16, 6, 17, 11]) } : {}; };
  const saree = () => Object.assign({ full: r() < 0.3 ? 'silk' : 'saree', fullC: pick(r, F2), full2: pick(r, [6, 10, 3, 16, 11, 24]), fullP: pick(r, [0, 9, 9, 7, 8, 12, 11, 13]), topC: pick(r, [6, 7, 10, 11, 9]), shoes: 'slippers', shoeC: 8 }, r() < (elder ? 0.8 : 0.45) ? { head: 'veil', headC: 0 } : {});
  const salwar = () => Object.assign({ full: r() < 0.3 ? 'patiala' : 'salwar', fullC: pick(r, F2), full2: pick(r, [6, 10, 16, 22]), fullP: pick(r, [0, 7, 8, 12, 13, 14, 11]) }, shawl(), cover());
  const abaya = () => ({ full: r() < 0.4 ? 'abayae' : 'abaya', full2: pick(r, [10, 12, 6, 22]), fullC: pick(r, [7, 7, 7, 14, 17, 9, 25, 24]), head: r() < 0.25 ? 'khimar' : 'hijab', headC: pick(r, [7, 7, 16, 12, 11]), shoes: 'slippers', shoeC: 7 });
  const lungi = () => ({ top: r() < 0.7 ? 'halfshirt' : 'shirt', topC: pick(r, soft), topP: pick(r, [0, 0, 1, 5, 3]), top2: 6, bottom: r() < 0.35 ? 'lungi' : 'dhoti', bottomC: pick(r, cloth), bottomP: pick(r, [6, 10]), bottom2: pick(r, [6, 3, 0, 12]), shoes: r() < 0.8 ? 'slippers' : 'none', shoeC: 8 });
  const mens = () => ({ top: pick(r, ['shirt', 'halfshirt', 'halfshirt', 'tshirt']), topC: pick(r, soft), topP: pick(r, [0, 0, 0, 1, 3, 5]), top2: 6, bottom: 'jeans', bottomC: pick(r, [14, 9, 8, 17, 7]), shoes: r() < 0.6 ? 'slippers' : 'shoes', shoeC: 7 });
  const veshti = () => ({ full: 'vetti', shoes: 'slippers', shoeC: 8 }), jubba = () => ({ top: 'kurta', topC: pick(r, [6, 6, 16, 12]), bottom: 'jeans', bottomC: 6, shoes: 'slippers', shoeC: 8 });
  let outfit;
  if (kid) outfit = O(woman ? pick(r, [() => ({ full: 'frock', fullC: pick(r, [1, 3, 4, 0, 13, 2]), fullP: pick(r, [0, 7, 4]), full2: 6, shoes: 'slippers', shoeC: bright() }), () => ({ full: 'salwar', fullC: bright(), fullP: 7, full2: 6, shoes: 'slippers', shoeC: 8 }), () => ({ top: 'halfshirt', topC: 6, bottom: 'longskirt', bottomC: pick(r, [9, 15, 11]), shoes: 'shoes', shoeC: 7 })])()
    : pick(r, [() => ({ top: 'tshirt', topC: bright(), topP: pick(r, [0, 2, 0]), top2: 6, bottom: 'shorts', bottomC: pick(r, [14, 9, 8]), shoes: 'slippers', shoeC: bright() }), () => ({ top: 'halfshirt', topC: 6, bottom: 'shorts', bottomC: 9, shoes: 'shoes', shoeC: 7 }), () => ({ top: 'halfshirt', topC: bright(), topP: 3, top2: 6, bottom: 'jeans', bottomC: 14, shoes: 'slippers', shoeC: 8 }), () => Object.assign(jubba(), { head: 'topi', headC: 6 })])());
  else if (woman) outfit = O((elder ? pick(r, [saree, saree, abaya]) : pick(r, [saree, saree, salwar, salwar, abaya, abaya]))());
  else { outfit = O((elder ? pick(r, [lungi, veshti, veshti, jubba]) : pick(r, [lungi, lungi, mens, mens, mens, veshti, jubba]))()); const q = r(); if (outfit.top === 'kurta' || (elder && q < 0.6) || q < 0.2) { outfit.head = 'topi'; outfit.headC = 6; } else if (outfit.bottom === 'dhoti' && q < 0.42) { outfit.head = 'turban'; outfit.headC = pick(r, [6, 5, 3, 16]); }
    outfit.beard = pick(r, elder ? ['full', 'full', 'mustache', 'bigfull'] : ['mustache', 'mustache', 'stubble', 'full', 'none', 'bigfull']); if (elder) { outfit.beardC = 6; } }
  return { skin, hair, shirt: 0, outfit, longHair: woman ? r() < 0.75 : false, build: woman ? 1 : 0, girth: kid ? 1 : (() => { const q = r(); return elder ? (q < 0.5 ? 2 : q < 0.75 ? 0 : 1) : q < 0.35 ? 0 : q < 0.8 ? 1 : 2; })(), scale: kid ? 0.58 + r() * 0.18 : elder ? 0.95 : 0.93 + r() * 0.11, kid, elder, name: null };
}

const KIDPLAY = ['jump', 'hop', 'cheer', 'laugh', 'clap', 'dance_hop'];   // what children do between two runs
export function createCrowd(scene, makeAvatar) {
  const list = [];
  const add = (d, cfg) => { const av = makeAvatar(d, null, ''); if (d.elder) av.stoop = 0.16; av.group.position.set(cfg.x, 0, cfg.z); scene.add(av.group); const n = Object.assign({ id: list.length, av, tx: cfg.x, tz: cfg.z, wait: Math.random() * 5, speed: 1.1, sp: 0, mode: 'wander', r: 4, cx: cfg.x, cz: cfg.z, dir: 1 }, cfg); n.speed *= d.elder ? 0.6 : 1; list.push(n); return n; };
  function update(dt, t, player) {
    for (const n of list) {
      const p = n.av.group.position;
      if (n.fixed) { if (n.av.group.visible) { if (n.script === 'spar') { n.st = (n.st || 0) + dt; n.av.setPose(Math.floor((n.st + (n.phase || 0)) / 1.2) % 2 ? 'punch2' : 'punch'); } else if (n.script === 'angry') n.av.setPose('angry'); else if (n.script === 'talk') n.av.setPose('talk'); else if (n.script === 'clap') n.av.setPose('clap'); else if (n.script === 'sit') n.av.setPose('sit'); else if (n.script === 'fish' || n.script === 'ride') n.av.setPose(n.script); else if (n.script === 'sew' || n.script === 'talk2' || MOVES.has(n.script)) n.av.setPose(n.script); if (n.tick) n.tick(dt); n.av.update(dt, n.fs || 0); } continue; }
      if (!n.av.group.visible && !n.always) continue;
      // react to the player dancing: some join in, then everyone claps
      { const dd = player ? Math.hypot(player.x - p.x, player.z - p.z) : 99;
        if (player && player.dancing && dd < 10) { n.rt = (n.rt || 0) + dt; n.after = 3.5; const dancer = (n.id || 0) % 3 === 0 && n.rt < 6; n.av.setPose(dancer ? 'dance' : 'clap'); n.reacting = true; n.sp += (0 - n.sp) * Math.min(1, dt * 8);
          n.av.group.rotation.y += (((Math.atan2(player.x - p.x, player.z - p.z) - n.av.group.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * Math.min(1, dt * 6); n.av.update(dt, 0); continue; }
        if (n.reacting) { n.after -= dt; n.av.setPose('clap'); n.av.update(dt, 0); if (n.after <= 0) { n.reacting = false; n.rt = 0; n.av.setPose(null); } continue; } }
      if (n.dancer) { const still = n.wait > 0 && (player ? Math.hypot(player.x - p.x, player.z - p.z) : 99) >= 1.1; if (still && n.wait < 7) n.av.setPose('dance'); else if (n.av.pose === 'dance') n.av.setPose(null); }
      if (n.game) { if (n.wait > 0.1) n.av.setPose(n.game); else { n.game = null; n.av.setPose(null); } }
      let dx = n.tx - p.x, dz = n.tz - p.z, d = Math.hypot(dx, dz);
      // step aside / wait when the player is in the way
      const pl = player ? Math.hypot(player.x - p.x, player.z - p.z) : 99;
      // a vehicle comes: out of its way, to the nearer side where there is room
      const V = player && player.veh; let side = 0; if (V && pl < 9) { const al = (p.x - player.x) * V.hx + (p.z - player.z) * V.hz, la = (p.x - player.x) * V.hz - (p.z - player.z) * V.hx, need = V.wid / 2 + 0.85; if (al > -V.len / 2 - 0.4 && al < V.len / 2 + 2.5 + Math.abs(V.v) * 1.2 && Math.abs(la) < need) { const s0 = n.side || (la >= 0 ? 1 : -1), ok = (s) => [0.4, 0.9].every((k) => !V.wall(p.x + V.hz * s * k, p.z - V.hx * s * k)); side = n.side = ok(s0) ? s0 : ok(-s0) ? -s0 : 0; } else n.side = 0; }
      if (side) { const v = 1.7; p.x += V.hz * side * v * dt; p.z -= V.hx * side * v * dt; n.go = 0; n.sp += (0.6 - n.sp) * Math.min(1, dt * 8); n.wait = Math.max(n.wait, 1.2); if (n.game) { n.game = null; n.av.setPose(null); } n.av.group.rotation.y += (((Math.atan2(V.hz * side, -V.hx * side) - n.av.group.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * Math.min(1, dt * 8); }
      else if (V ? n.wait > 0 : (n.wait > 0 || pl < 1.1)) { n.go = 0; n.wait -= pl < 1.1 && !V ? 0 : dt; n.sp += (0 - n.sp) * Math.min(1, dt * 8); if (pl < 3 && pl > 0.01) { const a = Math.atan2(player.x - p.x, player.z - p.z); n.av.group.rotation.y += (((a - n.av.group.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * Math.min(1, dt * 4); } }
      else if (d < 0.5) {
        if (n.mode === 'path') { n.i += n.dir; if (n.i >= n.path.length || n.i < 0) { n.dir *= -1; n.i += 2 * n.dir; } n.tx = n.path[n.i][0] + (Math.random() - 0.5) * 1.4; n.tz = n.path[n.i][1] + (Math.random() - 0.5) * 1.4; n.wait = Math.random() < 0.3 ? Math.random() * 4 : 0; }
        else if (n.mode === 'line') { n.dir *= -1; n.tx = n.dir > 0 ? n.x1 : n.x0; n.tz = n.z + (Math.random() - 0.5) * 1.2; n.wait = Math.random() * 3; }
        else { const a = Math.random() * 6.283, rr = Math.sqrt(Math.random()) * n.r; n.tx = n.cx + Math.cos(a) * rr; n.tz = n.cz + Math.sin(a) * rr; n.wait = 1 + Math.random() * (n.kid ? 2 : n.dancer ? 9 : 6); if (n.kid && Math.random() < 0.6) { n.game = KIDPLAY[Math.floor(Math.random() * KIDPLAY.length)]; n.wait = 2.7 + Math.random() * 2.5; } }
      } else {
        const off = Math.atan2(dx, dz) - n.av.group.rotation.y, turn = Math.max(0.12, Math.cos(off)); n.go = (n.go || 0) + (1 - (n.go || 0)) * Math.min(1, dt * 3); const v = n.speed * (n.kid ? 1.7 : 1) * turn * n.go; p.x += dx / d * v * dt; p.z += dz / d * v * dt; n.sp += ((n.run ? 1.45 : n.kid ? 0.85 : 0.45) - n.sp) * Math.min(1, dt * 6);
        n.av.group.rotation.y += (((Math.atan2(dx, dz) - n.av.group.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * Math.min(1, dt * 6);
      }
      n.av.update(dt, n.sp);
    }
    // keep people from walking through each other
    for (let i = 0; i < list.length; i++) { const a = list[i]; if (a.fixed || !a.av.group.visible) continue; const pa = a.av.group.position;
      for (let j = i + 1; j < list.length; j++) { const b = list[j]; if (!b.av.group.visible) continue; const pb = b.av.group.position, dx = pb.x - pa.x, dz = pb.z - pa.z, d2 = dx * dx + dz * dz, R = (a.kid || b.kid) ? 0.7 : 0.95;
        if (d2 < R * R) { const d = Math.sqrt(d2) || 0.01, push = (R - d) * 0.5, ux = d2 ? dx / d : 1, uz = d2 ? dz / d : 0; pa.x -= ux * push * (b.fixed ? 2 : 1); pa.z -= uz * push * (b.fixed ? 2 : 1); if (!b.fixed) { pb.x += ux * push; pb.z += uz * push; } } } }
  }
  return { add, update, list };
}

// ---- play area: swings, slide, seesaw, merry-go-round, sandbox, benches ----
export function buildPark(scene, cx, cz) {
  const g = new THREE.Group(); g.position.set(cx, 0, cz); scene.add(g);
  const M = (c, r = 0.8) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
  const box = (w, h, d, c, x, y, z, p = g) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; };
  const ground = new THREE.Mesh(new THREE.CircleGeometry(11, 64), earth(new THREE.MeshLambertMaterial({ color: 0xdccb9c }), 'beach')); ground.receiveShadow = true; ground.rotation.x = -Math.PI / 2; ground.position.y = 0.04; g.add(ground);
  const ring = new THREE.Mesh(new THREE.RingGeometry(10.6, 11.2, 8), M(0x7a5a3a, 1)); ring.visible = false;
  { const n = 150, bg = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.24, 0.2), new THREE.MeshLambertMaterial({ color: 0xffffff }), n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), cc = new THREE.Color(); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, k = Math.sin(i * 12.9) * 0.5 + 0.5; e.set(0, -a + Math.PI / 2 + (k - 0.5) * 0.08, 0); m.compose(new THREE.Vector3(Math.cos(a) * 10.9, 0.05 + k * 0.03, Math.sin(a) * 10.9), q.setFromEuler(e), new THREE.Vector3(1, 1, 1)); bg.setMatrixAt(i, m); bg.setColorAt(i, cc.setHSL(0.03 + k * 0.02, 0.42, 0.3 + k * 0.1)); } bg.receiveShadow = true; g.add(bg); }   // a kerb of bricks set in the sand
  // swing set at (-5, -4)
  const sw = new THREE.Group(); sw.position.set(-5, 0, -4); g.add(sw);
  [-2.2, 2.2].forEach((x) => { box(0.15, 3, 0.15, 0xd8433a, x, 1.5, 0.9, sw); box(0.15, 3, 0.15, 0xd8433a, x, 1.5, -0.9, sw); }); box(4.6, 0.15, 0.15, 0xd8433a, 0, 3, 0, sw);
  const seats = [-1.0, 1.0].map((x) => { const piv = new THREE.Group(); piv.position.set(x, 3, 0); sw.add(piv); box(0.04, 2.4, 0.04, 0x333333, -0.2, -1.2, 0, piv); box(0.04, 2.4, 0.04, 0x333333, 0.2, -1.2, 0, piv); box(0.6, 0.07, 0.3, 0x3b7dd8, 0, -2.4, 0, piv); return piv; });
  // slide at (5, -4)
  const sl = new THREE.Group(); sl.position.set(5, 0, -4); g.add(sl); box(1.4, 0.12, 1.4, 0xe9a23b, 0, 1.8, -1.6, sl); [-0.6, 0.6].forEach((x) => [-0.6, 0.6].forEach((z) => box(0.12, 1.8, 0.12, 0xd8433a, x, 0.9, -1.6 + z, sl)));
  const ramp = box(1.0, 0.08, 3.2, 0x3b7dd8, 0, 0.95, 0.3, sl); ramp.rotation.x = 0.55; box(0.08, 0.4, 3.2, 0xd8433a, -0.55, 1.1, 0.3, sl).rotation.x = 0.55; box(0.08, 0.4, 3.2, 0xd8433a, 0.55, 1.1, 0.3, sl).rotation.x = 0.55;
  for (let i = 0; i < 6; i++) box(1.0, 0.06, 0.25, 0x9a7a52, 0, 0.3 + i * 0.28, -0.5 - i * 0.0, sl).position.z = -2.4 - 0.0; // ladder rungs behind the platform
  // seesaw at (-5, 4)
  const ss = new THREE.Group(); ss.position.set(-5, 0, 4); g.add(ss); box(0.3, 0.6, 0.6, 0x555555, 0, 0.3, 0, ss); const plank = new THREE.Group(); plank.position.y = 0.65; ss.add(plank); box(4.2, 0.12, 0.5, 0xe9a23b, 0, 0, 0, plank); box(0.1, 0.35, 0.5, 0xd8433a, -1.7, 0.2, 0, plank); box(0.1, 0.35, 0.5, 0xd8433a, 1.7, 0.2, 0, plank);
  // merry-go-round at (5, 4)
  const mr = new THREE.Group(); mr.position.set(5, 0.35, 4); g.add(mr); const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.12, 20), M(0x2f9e6b)); mr.add(disc); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; box(0.08, 0.7, 1.3, 0xdddddd, Math.cos(a) * 0.9, 0.4, Math.sin(a) * 0.9, mr).rotation.y = -a; }
  // sandbox + benches
  const sb = box(3, 0.3, 3, 0x8a6a45, 0, 0.15, 0); box(2.7, 0.32, 2.7, 0xe8d28a, 0, 0.16, 0);
  [[-9, 0, Math.PI / 2], [9, 0, -Math.PI / 2], [0, 9.2, Math.PI]].forEach(([x, z, ry]) => { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = ry; g.add(b); box(2, 0.1, 0.5, 0x9a7a52, 0, 0.5, 0, b); box(2, 0.5, 0.08, 0x9a7a52, 0, 0.8, -0.25, b); [-0.8, 0.8].forEach((lx) => box(0.1, 0.5, 0.45, 0x333333, lx, 0.25, 0, b)); });
  const benches = [{ x: cx - 9, z: cz, ry: Math.PI / 2 }, { x: cx + 9, z: cz, ry: -Math.PI / 2 }, { x: cx, z: cz + 9.2, ry: Math.PI }];
  const world = (lx, lz) => ({ x: cx + lx, z: cz + lz });
  return { group: g, benches, seats, seatWorld: [world(-5 - 1.0, -4), world(-5 + 1.0, -4)], merry: mr, plank, update(t) { seats.forEach((s, i) => { s.rotation.x = Math.sin(t * 1.8 + i * 1.3) * 0.5; }); mr.rotation.y = t * 0.8; plank.rotation.z = Math.sin(t * 1.2) * 0.2; }, colliders: [{ x: cx - 5, z: cz + 4, r: 0.5 }, { x: cx + 5, z: cz + 4, r: 1.5 }, { x: cx, z: cz, r: 1.7 }, { x: cx + 5, z: cz + -6.4, r: 0.6 }, { x: cx + 5, z: cz + -5.6, r: 0.6 }, { x: cx + 5, z: cz + -4.9, r: 0.6 }, { x: cx + 5, z: cz + -4.2, r: 0.6 }, { x: cx + 5, z: cz + -3.5, r: 0.6 }, { x: cx + 5, z: cz + -2.8, r: 0.6 }, { x: cx + -7.2, z: cz + -4.9, r: 0.3 }, { x: cx + -7.2, z: cz + -3.1, r: 0.3 }, { x: cx + -2.8, z: cz + -4.9, r: 0.3 }, { x: cx + -2.8, z: cz + -3.1, r: 0.3 }] };
}
