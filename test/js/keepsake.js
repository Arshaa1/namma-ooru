// A painting for our living room: the two of us with a flock of small parrots. Drawn here for the game, faces left soft and plain on purpose (img/art/parrots.webp).
import * as THREE from 'three';
const W = 1046, H = 1900;
// framed, with a mount and a small brass lamp above. The front faces +z.
export function keepsake(h = 1.5) {
  const g = new THREE.Group(), w = h * W / H, t = new THREE.TextureLoader().load('img/art/parrots.webp'); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const wood = new THREE.MeshStandardMaterial({ color: 0x4a2c18, roughness: 0.45 }), gold = new THREE.MeshStandardMaterial({ color: 0xc9a24a, roughness: 0.35, metalness: 0.7 }), m = 0.075, f = 0.06, B = (x, y, z, a, b, d, mt) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, b, d), mt); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  B(0, 0, 0.012, w + m * 2, h + m * 2, 0.02, new THREE.MeshStandardMaterial({ color: 0xf4eee0, roughness: 0.9 })); for (const s of [-1, 1]) { B(s * (w / 2 + m + f / 2), 0, 0.03, f, h + m * 2 + f * 2, 0.06, wood); B(0, s * (h / 2 + m + f / 2), 0.03, w + m * 2 + f * 2, f, 0.06, wood); B(s * (w / 2 + 0.006), 0, 0.026, 0.012, h + 0.024, 0.012, gold); B(0, s * (h / 2 + 0.006), 0.026, w + 0.024, 0.012, 0.012, gold); }
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.75, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.16 })); p.position.z = 0.026; g.add(p);
  const y = h / 2 + m + f; B(0, y + 0.03, 0.06, 0.02, 0.06, 0.1, gold); B(0, y + 0.06, 0.12, w * 0.5, 0.03, 0.04, gold); return g;
}
