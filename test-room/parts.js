// Loads the packed files of the test room (made by tools/master/room/pack_room.py), keeps them on the phone, and moves the shapes.
import * as THREE from 'three';
import FILES from './files.js';
export { FILES };

// ---------------------------------------------------------------- a copy on the phone, known by the mark (hash) of the file. Where the browser forbids it, everything still works, it only loads again
let base = null; const db = () => (base ||= new Promise((ok) => { try { const q = indexedDB.open('model-test-room', 1); q.onupgradeneeded = () => q.result.createObjectStore('files'); q.onsuccess = () => ok(q.result); q.onerror = q.onblocked = () => ok(null); } catch { ok(null); } setTimeout(() => ok(null), 2500); }));
const ask = async (mode, f) => { const d = await db(); if (!d) return null; return new Promise((ok) => { try { const t = d.transaction('files', mode), q = f(t.objectStore('files')); t.oncomplete = () => ok(q.result ?? true); t.onerror = t.onabort = () => ok(null); } catch { ok(null); } }); };
export const net = { loaded: 0, kept: {} };   // bytes that came over the net this time; what lies on the phone
const markOf = async (b) => { try { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map((x) => x.toString(16).padStart(2, '0')).join(''); } catch { return null; } };
export const look = async () => { const l = await ask('readonly', (s) => s.getAllKeys()); for (const k in FILES) net.kept[k] = Array.isArray(l) && l.includes(k + ' ' + FILES[k].hash); if (Array.isArray(l)) for (const x of l) if (!Object.keys(FILES).some((k) => x === k + ' ' + FILES[k].hash)) ask('readwrite', (s) => s.delete(x)); };   // old copies go away
const over = async (f, cache, seen) => { const r = await fetch(f.file, { cache }); if (!r.ok) throw new Error(f.file + ' ' + r.status); const rd = r.body.getReader(), parts = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; net.loaded += value.length; seen?.(n, f.bytes); } return new Blob(parts).arrayBuffer(); };
export const fetchFile = async (k, seen) => {
  const f = FILES[k], id = k + ' ' + f.hash; if (net.kept[k]) { const b = await ask('readonly', (s) => s.get(id)); if (b?.byteLength === f.bytes) { seen?.(f.bytes, f.bytes); return b; } net.kept[k] = false; }
  let b = await over(f, 'default', seen), m = await markOf(b); if (m && m !== f.hash) b = await over(f, 'reload', seen);   // an older copy of the browser
  if (await ask('readwrite', (s) => s.put(b, id))) net.kept[k] = true; return b;
};

// ---------------------------------------------------------------- unpacking
const open = async (b) => { const u = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), n = new DataView(u.buffer).getUint32(0, true); return { h: JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + n))), d: u.subarray(4 + n) }; };
const ints = (d, [at, n, c, B, diff], step = 1, T = Float32Array) => { const N = n * c, o = new T(N); for (let k = 0, i = at; k < c; k++) { let last = 0; for (let r = 0; r < n; r++, i++) { let v = 0; for (let b = B - 1; b >= 0; b--) v = v * 256 + d[i + b * N]; if (diff) { last += v & 1 ? -(v + 1) / 2 : v / 2; v = last; } o[r * c + k] = v * step; } } return o; };
const attribute = (a, c, live) => { const x = new THREE.BufferAttribute(a, c); if (live) x.setUsage(THREE.DynamicDrawUsage); return x; };
const picture = (h, d, name, colour) => { const p = h.pictures[name]; if (!p) return null; const u = URL.createObjectURL(new Blob([d.subarray(p[0], p[0] + p[1])], { type: p[2] })); return new THREE.TextureLoader().loadAsync(u).then((t) => { URL.revokeObjectURL(u); t.flipY = false; if (colour) t.colorSpace = THREE.SRGBColorSpace; return t; }); };
export const read = async (k, seen) => {
  const { h, d } = await open(await fetchFile(k, seen)), P = {}; await Promise.all(Object.keys(h.pictures).map(async (n) => { P[n] = await picture(h, d, n, !/^(orm|normal)/.test(n)); }));
  const material = (m) => { const f = (o) => new THREE.MeshStandardMaterial({ metalness: 0, ...o }), skin = (s) => { const x = f({ map: P['skin' + s], roughnessMap: P['orm' + s], normalMap: P['normal' + s], roughness: 1 }); x.normalScale.y = -1; x.map.anisotropy = x.normalMap.anisotropy = 4; return x; };
    if (m.look) { const b = m.look.blend, t = P[m.look.picture]; t.wrapS = t.wrapT = THREE.RepeatWrapping; return f({ map: t, roughness: m.look.rough, side: THREE.DoubleSide, transparent: b, depthWrite: !b, vertexColors: !!m.colour }); }
    switch (m.material) { case 'Skin': return skin(''); case 'Hands': return skin('_hands'); case 'Eyes': P.eye.anisotropy = 4; return f({ map: P.eye, roughness: .12 }); case 'Lashes': P.lash.anisotropy = 4; return f({ map: P.lash, roughness: .9, transparent: true, depthWrite: false, side: THREE.DoubleSide }); }
    const x = f({ roughness: .85, side: THREE.FrontSide, shadowSide: THREE.DoubleSide }); x.color.setRGB(...{ Leggings: [.045, .05, .062], TankTop: [.32, .36, .42] }[m.material]); return x; };   // the inside of the cloth would show as dots along her outline
  const s = h.step, parts = h.meshes.map((m) => { const n = m.points, ix = ints(d, m.index, 1, n > 65535 ? Uint32Array : Uint16Array); let top = 0; for (let i = 0; i < ix.length; i++) { const v = top - ix[i]; ix[i] = v; if (v === top) top++; }
    const p = ints(d, m.place, s.place), q = ints(d, m.normal, s.normal), A = { position: attribute(p, 3, 1), normal: attribute(q, 3, 1), uv: attribute(ints(d, m.uv, s.uv), 2), skinIndex: attribute(ints(d, m.joint, 1, Uint8Array), 4), skinWeight: attribute(ints(d, m.weight, s.weight), 4) }; if (m.colour) A.color = attribute(ints(d, m.colour, 1 / 255), m.colour[2]);
    const index = attribute(ix, 1), geo = (from, count) => { const g = new THREE.BufferGeometry(); for (const k in A) g.setAttribute(k, A[k]); g.setIndex(index); g.setDrawRange(from, count); return g; }, mat = material(m), slots = m.groups.length > 1 ? ['feet', 'rest', 'face'] : [m.slot]; let from = 0;
    const meshes = slots.map((slot, i) => { const o = new THREE.SkinnedMesh(geo(from, m.groups[i]), mat); from += m.groups[i]; o.name = slots.length > 1 ? m.name + '_' + slot : m.name; Object.assign(o.userData, { slot, kind: { Skin: 'skin', Hands: 'hands', Eyes: 'eyes', Lashes: 'lashes', Leggings: 'cloth', TankTop: 'cloth' }[m.material] || 'hair', real: mat }); o.frustumCulled = false; return o; });
    return { name: m.name, meshes, P: A.position, N: A.normal, p0: p.slice(), n0: q.slice(), shapes: m.shapes.map(([name, i, a, b, most]) => ({ name, most, now: 0, i: ints(d, i, 1, Uint16Array), a: ints(d, a, s.place), b: ints(d, b, s.normal) })) }; });
  return { h, parts };
};

// ---------------------------------------------------------------- shapes. Only the shapes in use are added up, only for the points they move, and only when a strength has changed
export const wear = (part, strength, exact) => {
  let stale = false; for (const s of part.shapes) { const v = strength[s.name] || 0; if (v !== s.now && (exact || v === 0 || Math.abs(v - s.now) * s.most > 1e-5)) { stale = true; break; } } if (!stale) return 0;   // less than a hundredth of a millimetre can wait
  const p = part.P.array, n = part.N.array; p.set(part.p0); n.set(part.n0); let used = 0;
  for (const s of part.shapes) { const v = s.now = strength[s.name] || 0; if (!v) continue; used++; const { i, a, b } = s; for (let k = 0, j = 0; k < i.length; k++, j += 3) { const o = i[k] * 3; p[o] += v * a[j]; p[o + 1] += v * a[j + 1]; p[o + 2] += v * a[j + 2]; n[o] += v * b[j]; n[o + 1] += v * b[j + 1]; n[o + 2] += v * b[j + 2]; } }
  part.P.needsUpdate = part.N.needsUpdate = true; return used;
};
