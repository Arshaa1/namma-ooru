import * as THREE from 'three';
const loader = new THREE.TextureLoader();
const cache = {};
// PBR material from textures/<name>_{d,n,r}.jpg (Poly Haven, CC0). tilesW/H = texture repeats.
export function pbr(name, tilesW = 1, tilesH = 1, tint = 0xffffff) {
  const key = `${name}|${tilesW}|${tilesH}|${tint}`;
  if (cache[key]) return cache[key];
  const mk = (s, srgb) => {
    const t = loader.load(`textures/${name}_${s}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(tilesW, tilesH); t.anisotropy = 4;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const m = new THREE.MeshStandardMaterial({ map: mk('d', true), normalMap: mk('n', false), roughnessMap: mk('r', false), color: tint, roughness: 1, metalness: 0 });
  return (cache[key] = m);
}
export const solid = (c, rough = 0.7, metal = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal });
