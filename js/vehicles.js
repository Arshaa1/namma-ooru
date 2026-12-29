// The fishing boat of the village. Road vehicles are in autos.js.
import * as THREE from 'three';
import { compact } from './bake.js?v=291';
const M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55, metalness: 0.15 }, o));
const add = (g, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; g.add(m); return m; };
// A Gulf of Mannar country boat (vallam): lofted planked hull with a raised bow, painted sheer band, thwarts, nets, floats and oars.
// Length runs along x: bow at -x, stern (and outboard) at +x.
export function makeFishingBoat(col = 0x2d5fa8, sail = 0, motor = 0) {
  const b = new THREE.Group(), BOW = -3.45, STERN = 3.1, ST = 18, RW = 7;
  const half = (t) => { const s = Math.sin(Math.PI * Math.pow(t, 0.78)); return 0.98 * Math.pow(Math.max(0, s), 0.55); };
  const sheer = (t) => 0.8 + 0.95 * Math.pow(Math.max(0, 1 - t * 1.45), 2.2) * 1.0 + 0.28 * Math.pow(Math.max(0, (t - 0.8) / 0.2), 2);
  const keel = (t) => 0.02 + 0.55 * Math.pow(Math.max(0, 1 - t * 1.6), 2) + 0.12 * Math.pow(Math.max(0, (t - 0.85) / 0.15), 2);
  const pt = (i, r) => { const t = i / (ST - 1), x = BOW + (STERN - BOW) * t, hw = half(t), top = sheer(t), kl = keel(t), u = r / (RW - 1); const a = u * Math.PI / 2; return [x, kl + (top - kl) * (1 - Math.cos(a)), hw * Math.sin(a)]; };   // r=0 keel, r=RW-1 sheer
  const shell = (r0, r1, colour) => {
    const pos = [], idx = []; let n = 0;
    for (const side of [1, -1]) { const base = n; for (let i = 0; i < ST; i++) for (let r = r0; r <= r1; r++) { const [x, y, z] = pt(i, r); pos.push(x, y, z * side); n++; }
      const W = r1 - r0 + 1; for (let i = 0; i < ST - 1; i++) for (let r = 0; r < W - 1; r++) { const a = base + i * W + r, c = base + (i + 1) * W + r; if (side > 0) idx.push(a, c, a + 1, c, c + 1, a + 1); else idx.push(a, a + 1, c, c, a + 1, c + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, M(colour, { roughness: 0.6, side: THREE.DoubleSide })); m.castShadow = true; b.add(m); return m;
  };
  shell(0, 4, col); shell(4, RW - 1, 0xf3ede0); shell(0, 1, 0x1d2a3a);                              // hull, pale sheer strake, dark keel strip
  const lo = new THREE.Color(col).multiplyScalar(0.55).getHex();
  add(b, new THREE.BoxGeometry(3.1, 0.05, 0.96), M(0xa88555, { roughness: 0.9 }), 0.05, 0.36, 0);      // floor boards
  for (let i = 0; i < 4; i++) add(b, new THREE.BoxGeometry(0.05, 0.04, 0.96), M(lo), -1.3 + i * 0.9, 0.4, 0);
  [-1.9, -0.5, 1.0, 2.1].forEach((x) => { const t = (x - BOW) / (STERN - BOW), hw = half(t), y = 0.78 + (x < -2 ? 0.35 : 0); add(b, new THREE.BoxGeometry(0.3, 0.07, hw * 2 - 0.16), M(0x9a6b3b, { roughness: 0.85 }), x, y, 0); });   // thwarts
  // gunwale rails
  [1, -1].forEach((sd) => { const pts = []; for (let i = 0; i < ST; i++) { const [x, y, z] = pt(i, RW - 1); pts.push(new THREE.Vector3(x, y + 0.03, z * sd)); } add(b, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.045, 6), M(0x7a4a26, { roughness: 0.8 }), 0, 0, 0); });
  // stem post and transom
  const bt = pt(0, RW - 1); add(b, new THREE.CylinderGeometry(0.05, 0.07, 0.5, 6), M(0x7a4a26), bt[0] + 0.02, bt[1] + 0.22, 0, 0, 0, -0.35);
  add(b, new THREE.BoxGeometry(0.08, sheer(1) - keel(1), half(1) * 2 + 0.04), M(col, { roughness: 0.6 }), STERN - 0.02, (sheer(1) + keel(1)) / 2, 0);
  // boat name painted on the bow, both sides
  { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); x.fillStyle = 'rgba(0,0,0,0)'; x.clearRect(0, 0, 256, 64); x.fillStyle = '#f7f1dc'; x.font = 'bold 34px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('MASHA ALLAH', 128, 34);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; [1, -1].forEach((sd) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.32), new THREE.MeshBasicMaterial({ map: t, transparent: true })); const tt = 0.3; m.position.set(BOW + (STERN - BOW) * tt, 0.62, sd * (half(tt) * 0.95 + 0.03)); m.rotation.order = 'YXZ'; m.rotation.y = (sd > 0 ? 0 : Math.PI) - sd * 0.12; m.rotation.x = 0.2; b.add(m); }); }
  // gear: net pile, floats, coiled rope, oars, lantern
  const netM = M(0x3d5a3a, { roughness: 1 }); for (let i = 0; i < 6; i++) add(b, new THREE.SphereGeometry(0.28 + (i % 3) * 0.05, 7, 5), netM, -1.0 + (i % 3) * 0.32, 0.55 + (i > 2 ? 0.2 : 0), (i % 2 ? 0.2 : -0.2));
  for (let i = 0; i < 5; i++) add(b, new THREE.SphereGeometry(0.09, 7, 6), M(i % 2 ? 0xe8742a : 0xf2f2f2), -1.3 + i * 0.22, 0.88, 0.32 * (i % 2 ? 1 : -1));
  add(b, new THREE.TorusGeometry(0.2, 0.05, 6, 14), M(0xc9ae78, { roughness: 1 }), 1.5, 0.42, -0.2, Math.PI / 2);
  [1, -1].forEach((sd) => { const oar = add(b, new THREE.CylinderGeometry(0.03, 0.03, 3.4, 6), M(0xb08a55), 0.0, 0.9, sd * 0.46, 0, 0, Math.PI / 2 - 0.03); add(b, new THREE.BoxGeometry(0.5, 0.025, 0.14), M(0xb08a55), 1.75, 0.86, sd * 0.46); });
  add(b, new THREE.CylinderGeometry(0.08, 0.1, 0.18, 8), M(0xc9a227, { metalness: 0.5 }), -2.7, 0.55, 0.15);
  // mast and sail
  const mx = -0.6; add(b, new THREE.CylinderGeometry(0.05, 0.075, 4.4, 8), M(0x6a4328, { roughness: 0.9 }), mx, 2.7, 0);
  add(b, new THREE.BoxGeometry(0.2, 0.12, 0.3), M(0x6a4328), mx, 0.55, 0);
  if (sail) {
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(3.4, 0.1); sh.lineTo(0.15, 3.9); sh.lineTo(0, 3.9); sh.lineTo(0, 0);
    const sg = new THREE.ShapeGeometry(sh), sm = new THREE.Mesh(sg, new THREE.MeshLambertMaterial({ color: sail, side: THREE.DoubleSide })); sm.position.set(mx + 0.06, 0.95, 0.05); sm.castShadow = true; b.add(sm);
    add(b, new THREE.CylinderGeometry(0.03, 0.03, 3.6, 6), M(0x7a5a38), mx + 1.75, 1.05, 0.05, 0, 0, Math.PI / 2 - 0.03);     // boom
    add(b, new THREE.CylinderGeometry(0.012, 0.012, 3.6, 4), M(0xcfc6a8), mx + 1.8, 2.8, 0.05, 0, 0, -1.0);                   // stay
  }
  if (motor) {
    add(b, new THREE.BoxGeometry(0.1, 0.5, 0.55), M(0x7a4a26), STERN - 0.05, 1.02, 0);                                          // motor board
    add(b, new THREE.BoxGeometry(0.5, 0.55, 0.4), M(0xe0e3e7, { roughness: 0.4 }), STERN + 0.2, 1.1, 0); add(b, new THREE.BoxGeometry(0.5, 0.18, 0.42), M(0xc0392b), STERN + 0.2, 1.42, 0);
    add(b, new THREE.BoxGeometry(0.12, 0.8, 0.1), M(0x555a62), STERN + 0.28, 0.5, 0); add(b, new THREE.BoxGeometry(0.4, 0.12, 0.08), M(0x555a62), STERN + 0.4, 0.1, 0);
  } else { add(b, new THREE.BoxGeometry(0.5, 0.06, 0.06), M(0x6a4328), STERN + 0.15, 0.95, 0); }
  b.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return compact(b);
}
