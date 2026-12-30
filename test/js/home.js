import { asMirror } from './mirror.js?v=1001';
import { laptop } from './laptop.js?v=1001';
import * as THREE from 'three';
import { FURN } from './furn.js?v=1001';
import { makeTank, makeCage, makePerch } from './creatures.js?v=1001';
import { GLTFLoader } from '../lib/jsm/loaders/GLTFLoader.js';
import { pbr, solid } from './materials.js?v=1001';
import { makeShower } from './water.js?v=1001';
import { kitchen, bathroom, bed, wardrobe, curtains } from './homefit.js?v=1001';
import { viewTime, pane, fan, closeRoom } from './homeshell.js?v=1001';

// Two homes: 0 = the family home, 1 = our new home. Each interior is built far from the outside world, at z = OZ of that home.
export const HOME_Z = [2000, 1945]; export let OZ = HOME_Z[0];
export const HOME_DOOR_OUT = { x: 0, z: 2.6 };   // outside, in front of the house door
export const HOME_DOOR_IN = { x: -6.3, z: OZ + 4.6 };

// colliders: axis-aligned rectangles in world coords
const WALLS = [[], []]; export let walls = WALLS[0];
export const useWalls = (i) => { walls = WALLS[i]; OZ = HOME_Z[i]; };   // the rooms we are in now
export const addCollider = (r, i) => { (WALLS[i] || walls).push(r); return r; };
export const removeCollider = (r, i) => { const l = WALLS[i] || walls, k = l.indexOf(r); if (k >= 0) l.splice(k, 1); };

// load a furniture model once; return fresh clones (centered, standing on y=0)
const _gl = new GLTFLoader(), _tpl = {};
// hand-built furniture (no model files): each returns a group standing on y=0, front toward +z
const PROCS = {
  tank: () => makeTank(), cage: () => makeCage(), perch: () => makePerch(),
  mat() { const g = new THREE.Group(), m = (w, h, d, c, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 })); b.position.set(x, y, z); g.add(b); return b; };
    m(0.95, 0.05, 2.0, 0xb8863f, 0, 0.025, 0); m(0.8, 0.03, 1.9, 0xc9a05a, 0, 0.06, 0); m(0.55, 0.12, 0.32, 0xf2ece0, 0, 0.12, -0.7); m(0.8, 0.04, 1.0, 0x9a3b3b, 0, 0.09, 0.3); return g; },
  trunk() { const g = new THREE.Group(), w = new THREE.MeshStandardMaterial({ color: 0x7a4a2a, roughness: 0.8 }), b = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.62, 0.62), w); b.position.y = 0.31; g.add(b);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 1.1, 14, 1, false, 0, Math.PI), w); lid.rotation.z = Math.PI / 2; lid.rotation.y = Math.PI; lid.position.y = 0.62; g.add(lid);
    [-0.35, 0.35].forEach((x) => { const t = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.7, 0.66), new THREE.MeshStandardMaterial({ color: 0x3a2a1c })); t.position.set(x, 0.33, 0); g.add(t); }); return g; },
  firepit() { const g = new THREE.Group(), st = new THREE.MeshStandardMaterial({ color: 0x8b8b86, roughness: 1 }); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13), st); r.position.set(Math.cos(a) * 0.42, 0.1, Math.sin(a) * 0.42); g.add(r); }
    for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 6), new THREE.MeshStandardMaterial({ color: 0x4a3322 })); l.rotation.z = Math.PI / 2; l.rotation.y = i * 0.8; l.position.y = 0.1; g.add(l); }
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.4, 8), new THREE.MeshBasicMaterial({ color: 0xff8a1f })); f.position.y = 0.32; g.add(f);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.2, 12), new THREE.MeshStandardMaterial({ color: 0x2b2b2e, metalness: 0.5, roughness: 0.5 })); pot.position.y = 0.6; g.add(pot); [-0.3, 0.3].forEach((x) => { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.5, 0.04), new THREE.MeshStandardMaterial({ color: 0x333333 })); leg.position.set(x, 0.3, 0); leg.rotation.z = x * 0.8; g.add(leg); }); return g; },
  basin() { const g = new THREE.Group(), p = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.7, 10), new THREE.MeshStandardMaterial({ color: 0xb98a5e })); p.position.y = 0.35; g.add(p);
    const bw = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.26, 0.2, 14), new THREE.MeshStandardMaterial({ color: 0xe9eef2, metalness: 0.2, roughness: 0.4 })); bw.position.y = 0.8; g.add(bw);
    const wa = new THREE.Mesh(new THREE.CircleGeometry(0.33, 14), new THREE.MeshStandardMaterial({ color: 0x6ab8e0, roughness: 0.1 })); wa.rotation.x = -Math.PI / 2; wa.position.y = 0.89; g.add(wa); return g; },
  bed, wardrobe,
  desk() { const g = new THREE.Group(), w = new THREE.MeshStandardMaterial({ color: 0xc9a77a, roughness: 0.7 }), d = new THREE.MeshStandardMaterial({ color: 0x3a2b1c });
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.06, 0.65), w); top.position.set(0, 0.74, 0.3); g.add(top); [[-0.6, 0.05], [0.6, 0.05], [-0.6, 0.55], [0.6, 0.55]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.06), d); l.position.set(x, 0.36, z); g.add(l); });
    const lp = laptop(); lp.position.set(0, 0.77, 0.13); g.add(lp);
    const put = (geo, c, x, y, z, rx = 0, ry = 0) => { const o = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 })); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); g.add(o); return o; }; put(new THREE.BoxGeometry(0.15, 0.014, 0.21), 0x9a3b34, -0.4, 0.777, 0.16, 0, 0.15); put(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 6), 0x1f3f78, -0.37, 0.789, 0.15, Math.PI / 2, 0.5); put(new THREE.CylinderGeometry(0.034, 0.028, 0.085, 18), 0xf1ece0, 0.36, 0.8125, 0.22); put(new THREE.CircleGeometry(0.03, 18), 0x6b3f22, 0.36, 0.8556, 0.22, -Math.PI / 2); put(new THREE.TorusGeometry(0.022, 0.005, 8, 16), 0xf1ece0, 0.4, 0.812, 0.22);
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.42), w); ch.position.set(0, 0.45, -0.38); g.add(ch); const cb = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.45, 0.05), w); cb.position.set(0, 0.7, -0.58); g.add(cb); [[-0.17, -0.22], [0.17, -0.22], [-0.17, -0.54], [0.17, -0.54]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.44, 0.04), d); l.position.set(x, 0.22, z); g.add(l); }); return g; },
};
export function instantiate(name, scale = 1) {
  if (name.startsWith('proc:')) { const node = (PROCS[name.slice(5)] || FURN[name.slice(5)])(); const bb = new THREE.Box3().setFromObject(node); const sz = bb.getSize(new THREE.Vector3()); node.scale.setScalar(scale); const p = new THREE.Group(); p.add(node); p.userData.tick = node.userData.tick; p.userData.feed = node.userData.feed; p.userData.say = node.userData.say; for (const k of ['sway', 'watch', 'toggle']) p.userData[k] = node.userData[k];
    p.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); p.userData.half = node.userData.half || { x: sz.x * scale / 2, z: sz.z * scale / 2 }; return Promise.resolve(p); }
  if (!_tpl[name]) _tpl[name] = new Promise(res => _gl.load(`models/${name}/${name}.gltf?m=2`, (g) => {
    const o = g.scene; const bb = new THREE.Box3().setFromObject(o); const c = bb.getCenter(new THREE.Vector3());
    o.position.set(-c.x, -bb.min.y, -c.z); const p = new THREE.Group(); p.add(o); res({ p, size: bb.getSize(new THREE.Vector3()) });
  }, undefined, () => res(null)));
  return _tpl[name].then(t => {
    if (!t) return null; const node = t.p.clone(true); node.scale.setScalar(scale);
    node.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    node.userData.half = { x: t.size.x * scale / 2, z: t.size.z * scale / 2 }; return node;
  });
}

export function buildHome(scene) {
  const OZ = HOME_Z[0], walls = WALLS[0], wall = (x0, x1, z0, z1) => walls.push({ x0, x1, z0, z1 });
  const g = new THREE.Group(); scene.add(g); g.visible = false;
  const wing = new THREE.Group(), seal = new THREE.Group(), site = new THREE.Group(); g.add(wing, seal, site); let target = g; // wing = bedroom + bathroom (built by upgrading)
  const add = (mesh, x, y, z, cast = true) => { mesh.position.set(x, y, OZ + z); mesh.castShadow = cast; mesh.receiveShadow = true; target.add(mesh); return mesh; };
  const box = (w, h, d, mat, x, y, z) => add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat), x, y, z);
  const H = 3.0;

  // ---------- floors ----------
  const floor = (w, d, mat, x, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; m.position.set(x, 0.001, OZ + z); target.add(m); return m; };
  const livingFloor = floor(9, 12, pbr('floor_wood', 4.5, 6), -3.5, 0);           // living & dining (x -8..1)
  floor(6, 4, pbr('tile_bath', 3, 2, 0xeadfcb), -5, -4);             // kitchen tiles (over wood)
  g.children[g.children.length - 1].position.y = 0.004;
  target = wing;
  floor(7, 6, pbr('floor_wood', 3.5, 3, 0xe8d7c0), 4.5, -3);  // bedroom
  floor(7, 6, pbr('tile_bath', 3.5, 3), 4.5, 3);              // bathroom
  target = g;

  // ---------- walls ----------
  const wallMat = pbr('wall', 4, 1.5);
  box(16, H, 0.2, wallMat, 0, H / 2, -6.1);                   // back
  box(0.2, H, 12.2, wallMat, -8.1, H / 2, 0);                 // left
  wall(-8.4, 8.4, OZ - 6.4, OZ - 5.8); wall(-8.4, -7.8, OZ - 6.2, OZ + 6.2);
  // skirting boards
  const skirt = solid(0xf1ece3, 0.6);
  box(16, 0.14, 0.05, skirt, 0, 0.07, -5.98); box(0.05, 0.14, 12, skirt, -7.98, 0.07, 0);
  // partition x=1 with doors at z[-4,-2] and z[2,4]
  const part = (z0, z1) => { const d = z1 - z0; box(0.2, H, d, wallMat, 1, H / 2, (z0 + z1) / 2); wall(0.8, 1.2, OZ + z0, OZ + z1); };
  part(-6, -4); part(-2, 2); part(4, 6);
  box(0.2, 0.5, 2, wallMat, 1, H - 0.25, -3); box(0.2, 0.5, 2, wallMat, 1, H - 0.25, 3); // door lintels
  // half-height wall between bedroom and bathroom (z=0), door gap x[3,5]
  target = wing;
  const half = solid(0xe9dfd0, 0.8);
  box(2, 1.15, 0.15, half, 2, 0.575, 0); box(3, 1.15, 0.15, half, 6.5, 0.575, 0); wall(1, 3, OZ - 0.1, OZ + 0.1); wall(5, 8, OZ - 0.1, OZ + 0.1);
  // bathroom tiled back lower wall
  box(1.9, 1.2, 0.04, pbr('tile_bath', 0.95, 0.7), 2.05, 0.6, 0.1); box(3, 1.2, 0.04, pbr('tile_bath', 1.5, 0.7), 6.5, 0.6, 0.1);
  target = g;

  // windows on back wall (glowing sky) + curtains
  [[-5.5, 1.8, -6.0], [5.5, 1.8, -6.0]].forEach(([x, y, z]) => {
    const w = pane(2.2, 1.5, x < 0 ? 0 : 1); w.position.set(x, y, OZ + z + 0.02); g.add(w);
    const fr = solid(0xf5f0e8, 0.5); box(2.4, 0.1, 0.12, fr, x, y + 0.8, z + 0.05); box(2.4, 0.1, 0.12, fr, x, y - 0.8, z + 0.05); box(0.1, 1.7, 0.12, fr, x - 1.2, y, z + 0.05); box(0.1, 1.7, 0.12, fr, x + 1.2, y, z + 0.05); box(0.06, 1.6, 0.1, fr, x, y, z + 0.05);
curtains(x < 0 ? g : wing, pbr('fabric', 0.6, 2, 0xf3d9c4), x, x < 0 ? 1.84 : 1.62, OZ + z + 0.13, 2.2, x < 0 ? 1.7 : 2.16);
  });
  { const w = pane(1.6, 1.4, 0.5); w.rotation.y = Math.PI / 2; w.position.set(-7.985, 1.8, OZ + 0.5); g.add(w); const fr = solid(0xf5f0e8, 0.5); for (const s of [-1, 1]) { box(0.08, 0.09, 1.78, fr, -7.97, 1.8 + s * 0.74, 0.5); box(0.08, 1.5, 0.09, fr, -7.97, 1.8, 0.5 + s * 0.84); } box(0.05, 1.4, 0.05, fr, -7.97, 1.8, 0.5); }

  // ---------- kitchen (back-left) ----------
  kitchen(g, OZ);
  wall(-7.9, -6.9, OZ - 5.8, OZ - 4.9); wall(-6.9, -2.4, OZ - 5.9, OZ - 5.3);

  // ---------- stairs to the roof, along the back wall ----------
  { const wood = pbr('floor_wood', 0.8, 0.3, 0xb98a5a), side = solid(0xefe6d6, 0.8), rail = solid(0x5a3820, 0.5); for (let k = 0; k < 11; k++) { box(0.27, 0.05, 0.86, wood, -1.95 + k * 0.255, 0.24 + k * 0.255, -5.5); box(0.255, 0.215 + k * 0.255, 0.8, side, -1.95 + k * 0.255, (0.215 + k * 0.255) / 2, -5.52); } const r1 = box(3.75, 0.06, 0.06, rail, -0.67, 2.42, -5.06); r1.rotation.z = Math.PI / 4; for (let k = 0; k < 6; k++) box(0.03, 0.85, 0.03, rail, -1.95 + k * 0.51, 0.68 + k * 0.51, -5.06); wall(-2.1, 0.9, OZ - 6, OZ - 5.05); }
  // ---------- bedroom ----------
  target = wing;
  // ---------- bathroom ----------
  bathroom(wing, OZ);
  wall(4.8, 7.9, OZ + 0.1, OZ + 1.4);
  // shower with curtain
  const curtain = makeShower({ x0: 1.46, x1: 2.95, z0: OZ + 0.18, z1: OZ + 1.6, head: [2.2, 2.14, OZ + 0.6] }); (target || g).add(curtain); g.userData.curtain = curtain;
  wall(1.4, 3.0, OZ + 0.1, OZ + 1.7);
  wall(1.2, 2.1, OZ + 4.3, OZ + 5.1);
  wall(7.45, 7.95, OZ + 3.1, OZ + 4.3);   // the wash stand on the side wall, clear of the doorway

  target = g;

  // ---------- ceiling, front and side wall: seen only from inside, so the view from above stays open ----------
  const fans = [fan(-3.4, H, OZ - 1.6), fan(-3.4, H, OZ + 3.4), fan(4.6, H, OZ - 3)]; fans.forEach((f) => g.add(f));
  const upper = new THREE.Group(); wing.add(upper); { const u = (w, h, x, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.15), wallMat); m.position.set(x, y, OZ); m.receiveShadow = true; upper.add(m); }; u(2, H - 1.15, 2, (H + 1.15) / 2); u(3, H - 1.15, 6.5, (H + 1.15) / 2); u(2, 0.7, 4, H - 0.35); }
  let shell; { const s = shell = closeRoom(g, { x0: -8, x1: 8, z0: OZ - 6, z1: OZ + 6, h: H, wall: wallMat, front: true, right: true, hole: [-1.15, 0.9, OZ - 6, OZ - 5.02] }), cl = pbr('fabric', 0.6, 2, 0xf3d9c4), blue = pbr('fabric', 0.6, 2, 0xcfe0e6);
    s.door(-6.6, OZ + 6, Math.PI, pbr('fabric', 1, 0.6, 0x8a4a34)); s.window(-3.1, 1.75, OZ + 6, Math.PI, 1.8, 1.4, 0.35, cl); s.window(8, 1.75, OZ - 2.6, -Math.PI / 2, 1.7, 1.35, 0.7, blue);
    const tile = pbr('tile_bath', 3.5, 0.7); s.flat(7, 1.25, tile, 4.5, 0.625, OZ + 6, Math.PI, 0.02); s.flat(6, 1.25, tile, 8, 0.625, OZ + 3, -Math.PI / 2, 0.02); s.window(4.5, 2.15, OZ + 6, Math.PI, 0.9, 0.55, 0.1); }
  // ---------- lights ----------
  const lights = [];
  [[-4, 2.6, 0], [-5.5, 2.6, -4], [5, 2.6, -3], [4.5, 2.6, 3], [-4, 2.6, 4.5]].forEach(([x, y, z]) => {
    const l = new THREE.PointLight(0xffe0b0, 14, 14, 2); l.position.set(x, y, OZ + z); (x > 1.4 ? wing : g).add(l); lights.push(l);
  });

  // ---------- furniture models (Poly Haven, CC0) ----------
  const gl = new GLTFLoader();
  const place = (name, x, z, ry = 0, scale = 1, y = 0) => new Promise(res => gl.load(`models/${name}/${name}.gltf?m=2`, (gltf) => {
    const o = gltf.scene; const bb = new THREE.Box3().setFromObject(o); const c = bb.getCenter(new THREE.Vector3());
    const pivot = new THREE.Group(); o.position.set(-c.x, -bb.min.y, -c.z); pivot.add(o); pivot.scale.setScalar(scale);
    pivot.position.set(x, y, OZ + z); pivot.rotation.y = ry; o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); room.add(pivot); res(pivot);
  }, undefined, () => res(null)));
  const room = new THREE.Group(); g.add(room);
  const jobs = [
    place('electric_stove', -2.9, -5.6, 0), // sits at end of counter
    place('ornate_mirror_01', 0.8, 4.95, -Math.PI / 2, 2.2, 1.05).then((o) => { if (!o) return; const h = new THREE.Shape(); h.moveTo(-0.208, -0.3315); h.lineTo(0.208, -0.3315); h.lineTo(0.208, 0.1945); h.absellipse(0, 0.1945, 0.208, 0.137, 0, Math.PI); h.closePath(); const m = asMirror(new THREE.Mesh(new THREE.ShapeGeometry(h, 24))); m.position.set(0, 0.3675, -0.0035); o.add(m); }),
    place('modern_ceiling_lamp_01', -4, 0, 0, 1, 2.1),
  ];
  const ready = Promise.all(jobs);

  // ---------- smart objects (interactions) ----------
  const objects = [
    { id: 'stove',   label: 'Cook',        x: -2.9, z: OZ - 4.4, r: 1.4, tiers: [1, 2] },
    { id: 'fridge',  label: 'Fridge',       x: -7.2, z: OZ - 4.0, r: 1.4, tiers: [1, 2] },
    { id: 'tub',     label: 'Take a bath', x: 5.0,  z: OZ + 2.2, r: 1.6, tub: { x: 6.3, z: OZ + 0.75 }, tiers: [1, 2] },
    { id: 'sink',    label: 'Wash up',     x: -4.6, z: OZ - 4.5, r: 1.1, tiers: [1, 2] },
    { id: 'upstairs', label: 'Go up to the roof', x: -1.7, z: OZ - 4.5, r: 1.0, tiers: [1, 2] },
    { id: 'door',    label: 'Go outside',  x: -7.0, z: OZ + 4.6, r: 1.6 },
  ];

  // ---------- upgrade tiers: 0 hut, 1 cottage, 2 villa ----------
  const planks = pbr('floor_wood', 1, 1, 0x8a6a45);
  target = seal; [-3, 3].forEach(z => { box(0.3, H, 2.0, planks, 1, H / 2, z); for (let i = 0; i < 3; i++) box(0.32, 0.12, 2.1, solid(0x5a3f26), 1, 0.7 + i * 0.7, z); });
  target = site;
  { const dirt = new THREE.Mesh(new THREE.PlaneGeometry(7, 12), new THREE.MeshStandardMaterial({ color: 0x6b5a45, roughness: 1 })); dirt.rotation.x = -Math.PI / 2; dirt.position.set(4.5, 0.002, OZ); dirt.receiveShadow = true; site.add(dirt); }
  box(0.9, 0.9, 0.9, planks, 3, 0.45, 3.5); box(0.7, 0.7, 0.7, planks, 4, 0.35, 4.2); box(0.9, 0.9, 0.9, planks, 6.5, 0.45, -3);
  { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#f2c94c'; x.fillRect(0, 0, 512, 128); x.fillStyle = '#1d2a1f'; x.font = 'bold 40px system-ui'; x.textAlign = 'center'; x.fillText('Not built yet', 256, 52); x.font = 'bold 28px system-ui'; x.fillText('Shop > House: build the Cottage', 256, 96);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c) })); sp.scale.set(5, 1.25, 1); sp.position.set(4.5, 1.6, OZ); site.add(sp); }
  target = g;
  const bounds = { x0: -7.6, x1: 7.6, z0: OZ - 5.6, z1: OZ + 5.6 };
  const marble = pbr('tile_bath', 4.5, 6, 0xfff6e8), woodFloor = livingFloor.material;
  // ---------- the tent (first home): a small canvas shelter ----------
  const tent = new THREE.Group(); g.add(tent); { const TX = -5.5, TZ = OZ + 2.3, W = 2.5, D = 2.75, Hh = 2.9;
    const cv = new THREE.MeshStandardMaterial({ color: 0xe6d3a3, roughness: 0.95, side: THREE.DoubleSide, transparent: true, opacity: 0.4, depthWrite: false }), solidC = new THREE.MeshStandardMaterial({ color: 0xcdb98a, roughness: 1 });
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(2 * W + 0.2, 2 * D + 0.2), solidC); fl.rotation.x = -Math.PI / 2; fl.position.set(TX, 0.01, TZ); fl.receiveShadow = true; tent.add(fl);
    const rg = new THREE.Mesh(new THREE.PlaneGeometry(2 * W + 3, 2 * D + 3), new THREE.MeshStandardMaterial({ color: 0x7e8f5a, roughness: 1 })); rg.rotation.x = -Math.PI / 2; rg.position.set(TX, 0, TZ); tent.add(rg);
    const tri = (a, b, c) => { const gm = new THREE.BufferGeometry(); gm.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...a, ...b, ...c]), 3)); gm.setIndex([0, 1, 2]); gm.computeVertexNormals(); tent.add(new THREE.Mesh(gm, cv)); };
    const quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
    quad([TX - W, 0, TZ - D], [TX - W, 0, TZ + D], [TX, Hh, TZ + D], [TX, Hh, TZ - D]); quad([TX + W, 0, TZ + D], [TX + W, 0, TZ - D], [TX, Hh, TZ - D], [TX, Hh, TZ + D]);
    tri([TX - W, 0, TZ - D], [TX, Hh, TZ - D], [TX + W, 0, TZ - D]);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, Hh, 6), new THREE.MeshStandardMaterial({ color: 0x7a5a38 })); pole.position.set(TX, Hh / 2, TZ + D); tent.add(pole); const rd = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 2 * D), new THREE.MeshStandardMaterial({ color: 0x7a5a38 })); rd.position.set(TX, Hh, TZ); tent.add(rd);
  }
  const tick = (dt, hour, camY, night = 0) => { viewTime(hour); shell.shaft.forEach((m) => { m.visible = camY < H; }); upper.visible = camY < H; shell.lime.emissiveIntensity = 0.5 - night * 0.24; fans.forEach((f, i) => { f.visible = camY < H - 0.05 && (i < 2 || api.tier > 0); if (f.visible) f.userData.hub.rotation.y -= dt * 7; }); };
  const api = { tick, taps: [[-5.49, 1.17, OZ - 5.72, 0.94, -5.49, OZ - 5.2, Math.PI], [7.78, 1.08, OZ + 3.7, 0.86, 7.24, OZ + 3.7, Math.PI / 2]], group: g, lights, objects, ready, curtain, walls, bounds, tier: 0, room, i: 0, z: OZ, hob: { x: -2.97, y: 0.862, z: OZ - 5.52, sx: -2.93, sz: OZ - 5.02, bx: -3.7, by: 0.95, bz: OZ - 5.52, bsx: -3.62, glow: 1 }, door: HOME_DOOR_IN, box: { x: -7.05, z: OZ + 2.35 }, bath: { x: 2.2, z: OZ + 0.74, out: [3.4, OZ + 2.6] }, spots: { kitchen: { x: -2.9, z: OZ - 4.4 }, floor: { x: -3.5, z: OZ + 1.5 }, sink: { x: -4.6, z: OZ - 4.5 } }, view: { x0: -8, x1: 8, z0: OZ - 6, z1: OZ + 6, inner: [[0.9, 1.1, -6, -4], [0.9, 1.1, -2, 2], [0.9, 1.1, 4, 6], [1, 3, -0.08, 0.08], [5, 8, -0.08, 0.08]].map(([a, b, c, d]) => [a, b, OZ + c, OZ + d]) } };
  api.setTier = (t) => {
    api.tier = t; const built = t >= 1; wing.visible = built; seal.visible = false; site.visible = false; room.visible = built; tent.visible = !built;
    Object.assign(bounds, built ? { x0: -7.6, x1: 7.6, z0: OZ - 5.6, z1: OZ + 5.6 } : { x0: -7.7, x1: -3.3, z0: OZ - 0.1, z1: OZ + 4.9 });
    lights.forEach((l, i) => { l.intensity = (t === 2 ? 20 : 14); if (i === 2 || i === 3) l.visible = built; });
    livingFloor.material = t === 2 ? marble : woodFloor; wallMat.color.set(0xd3c6ee);
  };
  // everything built so far except the lights belongs to the house shell; the tent replaces it at tier 0
  [...g.children].forEach((c) => { if (c !== wing && c !== seal && c !== site && c !== room && c !== tent && !c.isLight) room.add(c); });
  api.setTier(0);
  return api;
}

// push a circle (radius r) out of all wall rectangles + keep inside bounds
export function collide(p, r, bounds, list = walls) {
  p.x = Math.max(bounds.x0, Math.min(bounds.x1, p.x)); p.z = Math.max(bounds.z0, Math.min(bounds.z1, p.z));
  for (const w of list) {
    if (w.r) { // a building that stands at an angle: work in its own directions, so narrow lanes beside it stay free
      if (p.x < w.x0 - r || p.x > w.x1 + r || p.z < w.z0 - r || p.z > w.z1 + r) continue;
      const q = w.r, ox = p.x - q.x, oz = p.z - q.z, lx = ox * q.c - oz * q.s, lz = ox * q.s + oz * q.c, kx = Math.max(-q.hw, Math.min(lx, q.hw)), kz = Math.max(-q.hd, Math.min(lz, q.hd)), ex = lx - kx, ez = lz - kz, e2 = ex * ex + ez * ez;
      if (e2 < r * r) { let mx = lx, mz = lz; if (e2 > 1e-6) { const d = Math.sqrt(e2), k = (r - d) / d; mx += ex * k; mz += ez * k; } else { const l = lx + q.hw, rr = q.hw - lx, t = lz + q.hd, b = q.hd - lz, m = Math.min(l, rr, t, b); if (m === l) mx = -q.hw - r; else if (m === rr) mx = q.hw + r; else if (m === t) mz = -q.hd - r; else mz = q.hd + r; }
        p.x = q.x + mx * q.c + mz * q.s; p.z = q.z - mx * q.s + mz * q.c; } continue; }
    const cx = Math.max(w.x0, Math.min(p.x, w.x1)), cz = Math.max(w.z0, Math.min(p.z, w.z1));
    let dx = p.x - cx, dz = p.z - cz; const d2 = dx * dx + dz * dz;
    if (d2 < r * r) {
      if (d2 > 1e-6) { const d = Math.sqrt(d2), k = (r - d) / d; p.x += dx * k; p.z += dz * k; }
      else { // centre inside rect: push along shortest axis
        const l = p.x - w.x0, rr = w.x1 - p.x, t = p.z - w.z0, b = w.z1 - p.z, m = Math.min(l, rr, t, b);
        if (m === l) p.x = w.x0 - r; else if (m === rr) p.x = w.x1 + r; else if (m === t) p.z = w.z0 - r; else p.z = w.z1 + r;
      }
    }
  }
}
