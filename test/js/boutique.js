// Party and holiday dresses for the clothes shops: a one-shoulder wrap maxi, a sundress with tied straps, a pleated maxi with a loose top, and a western outfit.
// All are cut from the same body as the other clothes, in the colour chosen in the shop.
import * as THREE from 'three';
const TAU = Math.PI * 2, mix = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const V = (...a) => new THREE.Vector3(...a);

// thin leather strips that hang from chosen points of a garment and move with it
export function fringe(body, from, at, len, color, out = 0) {
  const P = from.geometry.attributes.position, I = from.geometry.attributes.skinIndex, W = from.geometry.attributes.skinWeight, gp = [], si = [], sw = [], ix = [];
  at.forEach((v, k) => { const x = P.getX(v), y = P.getY(v), z = P.getZ(v) + 0.03, r = Math.hypot(x, z) || 1, nx = x / r, nz = z / r, L = len * (0.86 + 0.14 * Math.sin(k * 2.3)), n = gp.length / 3; for (let j = 0; j < 3; j++) { const t = j / 2, o = 0.003 + out * t * (0.7 + 0.3 * Math.sin(k * 1.7)); for (const s of [-1, 1]) { gp.push(x + nx * o - nz * s * 0.005 * (1 - 0.4 * t), y - L * t, z - 0.03 + nz * o + nx * s * 0.005 * (1 - 0.4 * t)); for (let c = 0; c < 4; c++) { si.push(I.getComponent(v, c)); sw.push(W.getComponent(v, c)); } } } ix.push(n, n + 1, n + 2, n + 1, n + 3, n + 2, n + 2, n + 3, n + 4, n + 3, n + 5, n + 4); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.setIndex(ix); g.computeVertexNormals();
  const m = new THREE.SkinnedMesh(g, new THREE.MeshStandardMaterial({ color, roughness: 0.8, side: THREE.DoubleSide })); m.bind(body.skeleton, body.bindMatrix); m.frustumCulled = false; m.castShadow = true; m.userData.small = true; return m;
}
// a flat ribbon along a curve
export function ribbon(pts, w, W = () => 1) { const c = new THREE.CatmullRomCurve3(pts.map((v) => V(...v))), n = 22, q = [], x = []; for (let j = 0; j <= n; j++) { const s = j / n, v = c.getPointAt(s), t = c.getTangentAt(s), sd = Math.abs(t.y) > 0.75 ? V(1, 0, 0) : V(0, 1, 0); sd.addScaledVector(t, -sd.dot(t)).normalize(); const h = w * W(s) / 2; q.push(v.x - sd.x * h, v.y - sd.y * h, v.z - sd.z * h, v.x + sd.x * h, v.y + sd.y * h, v.z + sd.z * h); if (j < n) { const a = j * 2; x.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); g.setIndex(x); g.computeVertexNormals(); return g; }

export function boutique(kit, body, d, T) {
  const { cloth, G } = kit, { mat, top, skirt, dye, ride, cling, relief, gathers, fabric, up, out, sheet } = T, color = d.fab[1], done = (x) => ({ layers: out, rel: relief(), long: false, bare: 1, ...x });
  if (d.make === 'wrap') {
    const t = top(0.3, { t: 0.011, drape: 0.9, soft: 5, r: 0.05 }); dye(t, mat({ map: 0, halter: 2, drape: 1, fold: 0.9, sat: 0.12 })); out.push(t);
    const s = skirt(t.userData.ring, { yHem: 0.13, rHem: 0.2, legFollow: 0.9, pad: 0.012, J: 26, fold: (a, k) => 0.004 * Math.sin(a * 5 + k * 3) * k + 0.034 * Math.max(0, -Math.sin(a)) * sm(0.45, 0.72, k), flare: 0.55 }, t); dye(s, mat({ map: 0, drape: 1, vent: 1, fold: 0.9, sat: 0.12 })); out.push(s); return done({ cut: [0.41, 1.034] });
  }
  if (d.make === 'sun') {
    const t = top(0.3, { t: 0.011, drape: 0.86, soft: 5 }); dye(t, mat({ map: 0, halter: 3, fold: 1.15 })); out.push(t);
    const s = skirt(t.userData.ring, { yHem: 0.47, rHem: 0.37, S: 144, legFollow: 0.72, pad: 0.018, fold: gathers(0.03, 13), flare: 0.72 }, t); dye(s, mat({ map: 1, gore: 6, fold: 0.7 })); out.push(s);
    // two narrow straps on each side, tied in a bow on the shoulder
    const rel = relief(), f = (x, y) => (rel.front(x, y + up) ?? 0.06) + 0.004, b = (x, y) => (rel.back(x, y + up) ?? -0.1) - 0.004; for (const q of [-1, 1]) { const x1 = 0.098 * q, z = -0.045, yT = (rel.top(x1, z) ?? 1.45 + up) + 0.004;
      for (const e of [-0.014, 0.014]) out.push(cling(body, rel, ribbon([[x1 + e, 1.375 + up, f(x1 + e, 1.375)], [x1 + e * 0.7, 1.42 + up, f(x1, 1.42)], [x1 + e * 0.3, yT - 0.008, z + 0.035], [x1, yT, z]], 0.006), color));
      out.push(cling(body, rel, ribbon([[x1, yT, z], [x1, yT - 0.016, z - 0.045], [x1, 1.38 + up, b(x1, 1.38)], [x1, 1.29 + up, b(x1, 1.29)]], 0.008), color));
      const loop = (w) => 0.5 + 0.7 * Math.sin(w * Math.PI); for (const s2 of [-1, 1]) { out.push(cling(body, rel, ribbon([[x1, yT + 0.004, z], [x1 + s2 * 0.022, yT + 0.024, z + 0.01], [x1 + s2 * 0.05, yT + 0.014, z + 0.014], [x1 + s2 * 0.045, yT - 0.0, z + 0.008], [x1, yT + 0.003, z]], 0.01, loop), color)); }
      out.push(cling(body, rel, ribbon([[x1, yT + 0.003, z], [x1 + 0.016 * q, yT - 0.008, z + 0.05], [x1 + 0.024 * q, 1.4 + up, f(x1 + 0.024 * q, 1.4) + 0.006], [x1 + 0.028 * q, 1.31 + up, f(x1 + 0.028 * q, 1.31) + 0.008]], 0.007), color)); }
    return done({ bare: 2, cut: [0.6, 1.034] });
  }
  if (d.make === 'pleat') {
    const w = cloth(body, [[G.torso, 0.012], [G.pelvis, 0.018]], '#fff', null, null, { lo: 1.03, hi: 1.24, drape: 0.94 }), N = 46; dye(w, mat({ map: 0 }));
    const s = skirt(w.userData.ring, { yHem: 0.07, rHem: 0.36, yTop: 1.14, S: N * 4, J: 18, legFollow: 0.72, pad: 0.016, over: 0.004, fold: (a, t) => { const k = (a / TAU * N) % 1, h = k < 0.75 ? k / 0.75 : (1 - k) / 0.25; return (h - 0.5) * mix(0.008, 0.026, t); }, flare: 0.62 }, w); dye(s, mat({ map: 1, gore: 2, fold: 0.25, sat: 0.2 })); out.push(w, s);
    const t = top(0.635, { t: 0.034, e: 0.012, drape: 1, soft: 9, r: 0.082, puff: (ax) => mix(1, 1.22, sm(0.3, 0.5, ax)) * mix(1, 0.46, sm(0.56, 0.59, ax)) }); t.userData.fab.lo = 1.125; dye(t, mat({ map: 0, tuck: 2, up, fold: 0.7, sat: 0.2 })); out.push(t); return done({ bare: 0, long: true, cut: [0.1, 1.034] });
  }
  // western: a white shirt, a leather waistcoat, jeans with leather chaps, belt and neckerchief
  const hide = fabric('leather', color), dark = '#' + new THREE.Color(color).multiplyScalar(0.55).getHexString();
  const jeans = cloth(body, [[G.waist, 0.011], [G.pelvis, 0.017], [G.thigh, 0.012], [G.calf, 0.01], [G.foot, 0.02]], '#fff', null, null, { lo: 0.075, hi: 1.075, leg: [0.082, 0.07], soft: 6 }); dye(jeans, { fab: fabric('denim'), map: 0, fold: 0.8 }); out.push(jeans);
  const shirt = cloth(body, [[G.torso, 0.014], [G.arm, 0.014], [G.fore, 0.013], [G.pelvis, 0.018]], '#fff', (X) => Math.abs(X) < 0.6, null, { lo: 0.99, drape: 0.94, sleeve: 0.058, soft: 6, cutX: 0.47 }); shirt.userData.fab.lo = 1.056; dye(shirt, { fab: fabric('plain', '#f4f1e8'), map: 0, fold: 1.1, up }); out.push(shirt);
  const chaps = cloth(body, [[G.pelvis, 0.027], [G.thigh, 0.022], [G.calf, 0.024], [G.foot, 0.03]], '#fff', null, null, { lo: 0.05, hi: 1.02, leg: [0.094, 0.102], soft: 6 }); dye(chaps, { fab: hide, map: 0, fold: 0.7, halter: 4 }); chaps.material.roughness = 0.62; out.push(chaps);
  const vest = top(0.3, { t: 0.026, drape: 0.97, soft: 7 }); vest.userData.fab.lo = 1.12; dye(vest, { fab: hide, map: 0, open: 0.052, halter: 5, fold: 0.5, up }); vest.material.roughness = 0.62; out.push(vest);
  const belt = cloth(body, [[G.torso, 0.036], [G.pelvis, 0.036]], '#fff', null, null, { lo: 1.02, hi: 1.075, soft: 8 }); belt.userData.fab.lo = 1.027; belt.userData.fab.hi = 1.066; dye(belt, { fab: fabric('leather', dark), map: 0, fold: 0.1 }); out.push(belt);
  const rel = relief(), zb = (rel.front(0, 1.045) ?? 0.12) + 0.006, bk = new THREE.CylinderGeometry(1, 1, 1, 28); bk.rotateX(Math.PI / 2); bk.scale(0.032, 0.023, 0.007); bk.translate(0, 1.046, zb); const rim = new THREE.TorusGeometry(1, 0.1, 6, 28); rim.scale(0.031, 0.022, 0.03); rim.translate(0, 1.046, zb + 0.004); for (const [g, c] of [[bk, '#c9ced2'], [rim, '#9aa1a6']]) out.push(ride(body, g, 'pelvis', c, { metalness: 0.55, roughness: 0.3 }));
  // the fringes: down the outer side of the legs and round the hem of the waistcoat
  { const P = chaps.geometry.attributes.position, used = new Set(chaps.geometry.index.array), at = []; for (const s of [-1, 1]) for (let y = 0.2; y < 0.93; y += 0.0115) { let b = -1, bd = 9; for (const v of used) { const e = Math.abs(P.getY(v) - y) * 3 - P.getX(v) * s; if (Math.abs(P.getY(v) - y) < 0.03 && e < bd) { bd = e; b = v; } } if (b >= 0) at.push([b, y]); } const seen = new Map(); const list = at.map((q) => q[0]).filter((v) => { const n = seen.get(v) || 0; seen.set(v, n + 1); return n < 1; }); out.push(fringe(body, chaps, list, 0.1, dark, 0.014)); }
  { const P = vest.geometry.attributes.position, used = [...new Set(vest.geometry.index.array)], at = []; for (let a = 0; a < TAU; a += TAU / 110) { let b = -1, bd = 9; for (const v of used) { const x = P.getX(v), y = P.getY(v), z = P.getZ(v) + 0.03; if (y < 1.12 || y > 1.17 || (z > 0 && Math.abs(x) < 0.06)) continue; const da = Math.abs(Math.atan2(Math.sin(Math.atan2(x, z) - a), Math.cos(Math.atan2(x, z) - a))), e = da * 0.15 + (y - 1.12) * 0.7; if (da < 0.12 && e < bd) { bd = e; b = v; } } if (b >= 0 && !at.includes(b)) at.push(b); } out.push(fringe(body, vest, at, 0.07, dark, 0.008)); }
  // the neckerchief: a soft triangle on the chest, tied behind
  { const nu = 20, nv = 12, p = [], uv = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const v = j / nv, u = i / nu * 2 - 1, hw = mix(0.088, 0.004, Math.pow(v, 0.9)), x = u * hw, y = up + 1.505 - 0.135 * v - 0.012 * (1 - u * u) * (1 - v) + 0.012 * u * u * (1 - v), z = (rel.front(x, Math.min(y, 1.47 + up)) ?? 0.03) + 0.012 + 0.02 * (1 - v) * (1 - Math.abs(u)) + 0.004 * Math.sin(v * 9 + u * 3) * (1 - v); p.push(x, y, z); uv.push(x, y); } const m = sheet(rel, nu, nv, p, uv); dye(m, { fab: fabric('bandhej', '#8f1f24', '#f0e6d8'), map: 2, fold: 0.6 }); out.push(m);
    const P = body.geometry.attributes.position, near = []; for (let i = 0; i < P.count; i++) { const y = P.getY(i) - up, x = P.getX(i), z = P.getZ(i) + 0.045; if (Math.abs(y - 1.503) < 0.02 && Math.hypot(x, z) < 0.095) near.push([Math.atan2(x, z), Math.hypot(x, z)]); } const R = (a) => { let w = 0, r = 0; for (const [b, q] of near) { const e = Math.atan2(Math.sin(a - b), Math.cos(a - b)), k = Math.exp(-e * e / 0.04); w += k; r += k * q; } return w > 1e-3 ? r / w : 0.066; };
    const g = T.lathe(48, 6, (a, v) => { const r = R(a) + 0.007 + 0.009 * Math.sin(v * Math.PI); return [Math.sin(a) * r, up + 1.505 - 0.012 * Math.cos(a) + (v - 0.5) * 0.042 + 0.003 * Math.sin(a * 9), -0.045 + Math.cos(a) * r]; }), n = ride(body, g, 'spine_03', '#fff'); dye(n, { fab: fabric('bandhej', '#8f1f24', '#f0e6d8'), map: 2, fold: 0.6 }); out.push(n); }
  return done({ bare: 0, cut: [0.09, 1.0] });
}
// a western hat: a pinched crown and a wide brim that turns up at the sides
export function westernHat(body, H, ride, lathe, color) {
  const y0 = H.C[1] + 0.008, rx = 0.101, rz = 0.118, c = -0.016, crown = lathe(64, 16, (a, v) => { const q = v * 1.5708, r = Math.pow(Math.sin(q), 0.5) * (1 - 0.12 * sm(0.75, 0.2, v)), x = Math.sin(a) * rx * r, z = Math.cos(a) * rz * r, pinch = 0.03 * Math.exp(-(x * x) / 0.0009) * sm(0.62, 0.2, v), side = 0.012 * sm(0.0, 0.09, z) * Math.exp(-Math.pow((Math.abs(x) - 0.05) / 0.025, 2)) * sm(0.7, 0.35, v); return [x, y0 + 0.125 * Math.pow(Math.max(0, Math.cos(q)), 0.42) - pinch - side, c + z]; });
  const brim = lathe(96, 10, (a, v) => { const k = v * 0.095, s = Math.sin(a) ** 2, f = Math.cos(a) ** 2; return [Math.sin(a) * (rx + k * (1 - 0.22 * s * v)), y0 + (0.062 * s - 0.022 * f) * Math.pow(v, 1.6), c + Math.cos(a) * (rz + k)]; }), band = lathe(64, 2, (a, v) => [Math.sin(a) * (rx + 0.003), y0 + 0.003 + v * 0.022, c + Math.cos(a) * (rz + 0.003)]), dk = '#' + new THREE.Color(color).multiplyScalar(0.45).getHexString();
  const st = new THREE.SphereGeometry(0.008, 10, 8); st.scale(1, 1, 0.5); st.translate(0, y0 + 0.014, c + rz + 0.004); return [ride(body, crown, 'Head', color, { roughness: 0.75 }), ride(body, brim, 'Head', color, { roughness: 0.75 }), ride(body, band, 'Head', dk, { roughness: 0.6 }), ride(body, st, 'Head', '#d0d4d6', { metalness: 0.5, roughness: 0.3 })];
}
