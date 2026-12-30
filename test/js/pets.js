import * as THREE from 'three';
import { sculptGoat, sculptDuck, sculptBird, sculptCat, sculptRabbit } from './beasts.js?v=1001';
import { hasAnimal, makeAnimal } from './fauna.js?v=1001';
// Cute low-poly pets built in code. Each returns a group with update(dt, speed).
export const PETS = {
  dog:    { name: 'Dog',    price: 80, fur: 0xc98f4e, belly: 0xf1ddb8, ears: 'drop', tail: 'up',  s: 1.0 },
  puppy:  { name: 'Puppy',  price: 50,  fur: 0xf0e6d2, belly: 0xffffff, ears: 'drop', tail: 'up',  s: 0.7 },
  cat:    { name: 'Cat',    price: 50, fur: 0x6f7480, belly: 0xdfe3ea, ears: 'point', tail: 'curl', s: 0.75 },
  kitten: { name: 'Kitten', price: 35,  fur: 0xe9a35a, belly: 0xfff0d9, ears: 'point', tail: 'curl', s: 0.55 },
  husky:  { name: 'Husky',  price: 140, fur: 0x8a8f99, belly: 0xffffff, ears: 'point', tail: 'curl', s: 1.0 },
  parrot: { name: 'Parrot', price: 90, bird: true, body: 0x2fb34a, belly: 0x8bd96a, head: 0xe23d3d, beak: 0x2b2b2b, tail: 0x3b7dd8, wing: 0x1f8a3a, tip: 0x3b7dd8, eye: 0x111111, s: 0.8, cruise: 1.8, tailLen: 0.3, hook: 1 },
  owl:    { name: 'Owl',    price: 120, bird: true, body: 0xa07c52, belly: 0xe9dcc3, head: 0xb08d5a, beak: 0xd9a63a, tail: 0x7b5b3a, wing: 0x8a6a45, tip: 0x5a4328, eye: 0xffc425, s: 1.0, cruise: 2.2, tailLen: 0.2, face: 1, big: 1 },
  falcon: { name: 'Falcon', price: 160, bird: true, body: 0x6f7b8a, belly: 0xf0e8da, head: 0x56606d, beak: 0xe8b020, tail: 0x56606d, wing: 0x5d6978, tip: 0x2d333b, eye: 0x111111, s: 1.0, cruise: 2.8, tailLen: 0.34, hook: 1, long: 1 },
  eagle:  { name: 'Eagle',  price: 600, bird: true, body: 0x5a3a22, belly: 0x7a5232, head: 0xf5f0e6, beak: 0xe8b020, tail: 0xf5f0e6, wing: 0x4a2f1b, tip: 0x241509, eye: 0xffc425, s: 1.45, cruise: 3.4, tailLen: 0.36, hook: 1, long: 1 },
  rabbit: { name: 'Rabbit', price: 100, fur: 0xf4f1ec, belly: 0xffffff, ears: 'long', tail: 'puff', s: 0.55 },
};
export const WILD = {
  deer: { name: 'Deer', fur: 0xa8703c, belly: 0xf0dcb8, ears: 'point', tail: 'puff', s: 1.5 },
  hare: { name: 'Hare', fur: 0x9a8266, belly: 0xe8dcc8, ears: 'long', tail: 'puff', s: 0.6 },
  stag: { name: 'Stag', fur: 0x8a5a30, belly: 0xe8d4b0, ears: 'point', tail: 'puff', s: 1.7 },
  fox: { name: 'Jackal', fur: 0xd6742a, belly: 0xf6ece0, ears: 'point', tail: 'puff', s: 0.9 },
  redfox: { name: 'Indian fox', fur: 0xb98a58, belly: 0xf0e4d0, ears: 'point', tail: 'puff', s: 0.8 }, wolf: { name: 'Wolf', fur: 0x8a7d6c, belly: 0xcfc4b0, ears: 'point', tail: 'puff', s: 1.3 }, bear: { name: 'Sloth bear', fur: 0x1c1815, belly: 0x2a2420, ears: 'point', tail: 'puff', s: 1.6 },
  boar: { name: 'Boar', fur: 0x4a3a30, belly: 0x6a5648, ears: 'point', tail: 'curl', s: 1.15 },
};
const mat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 });
export const makeGoat = (coat, mark) => sculptGoat(coat, mark), makeDuck = (white) => sculptDuck(white);
export function makePet(kind) {
  if (PETS[kind] && PETS[kind].bird) return sculptBird(kind, PETS[kind]);
  if (hasAnimal(kind)) return makeAnimal(kind);
  if (kind === 'cat' || kind === 'kitten') return sculptCat(PETS[kind].fur, PETS[kind].belly, PETS[kind].s);
  if (kind === 'rabbit' || kind === 'hare') { const q = PETS[kind] || WILD[kind]; return sculptRabbit(q.fur, q.belly, q.s); }
  const d = PETS[kind] || WILD[kind] || PETS.dog, g = new THREE.Group(), fur = mat(d.fur), belly = mat(d.belly), dark = mat(0x1b1b1b);
  const body = new THREE.Group(); g.add(body);
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), fur); torso.scale.set(1, 0.8, 1.7); torso.position.y = 0.36; body.add(torso);
  const bel = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), belly); bel.scale.set(0.9, 0.55, 1.5); bel.position.set(0, 0.28, 0.02); body.add(bel);
  const head = new THREE.Group(); head.position.set(0, 0.52, 0.34); body.add(head);
  const sk = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), fur); head.add(sk);
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), belly); snout.position.set(0, -0.03, 0.12); snout.scale.set(1, 0.8, 1); head.add(snout);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), dark); nose.position.set(0, 0, 0.19); head.add(nose);
  [-1, 1].forEach(s => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), dark); e.position.set(s * 0.065, 0.04, 0.125); head.add(e);
    let ear;
    if (d.ears === 'long') { ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.2, 4, 8), fur); ear.position.set(s * 0.06, 0.27, -0.02); ear.rotation.z = -s * 0.15; }
    else if (d.ears === 'point') { ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.12, 4), fur); ear.position.set(s * 0.08, 0.16, 0); }
    else { ear = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), mat(d.fur * 0.8 | 0)); ear.scale.set(0.5, 1, 0.9); ear.position.set(s * 0.13, 0.03, -0.01); ear.rotation.z = s * 0.4; }
    head.add(ear); });
  const tail = new THREE.Group(); tail.position.set(0, 0.42, -0.33); body.add(tail);
  const tm = new THREE.Mesh(d.tail === 'puff' ? new THREE.SphereGeometry(0.06, 8, 6) : new THREE.CapsuleGeometry(0.03, 0.22, 4, 8), fur);
  tm.position.set(0, d.tail === 'puff' ? 0 : 0.1, 0); tm.rotation.x = d.tail === 'puff' ? 0 : -0.5; tail.add(tm);
  const legs = [[-0.1, 0.2], [0.1, 0.2], [-0.1, -0.2], [0.1, -0.2]].map(([x, z]) => {
    const l = new THREE.Group(); l.position.set(x, 0.26, z); const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.16, 4, 8), fur); m.position.y = -0.1; l.add(m); body.add(l); return l; });
  g.scale.setScalar(d.s); g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  let ph = Math.random() * 6, hop = kind === 'rabbit';
  g.update = (dt, sp, t) => {
    ph += dt * (4 + sp * 9); const a = Math.sin(ph) * Math.min(1, sp) * 0.7;
    legs.forEach((l, i) => { l.rotation.x = (i % 2 ? -a : a) * (i < 2 ? 1 : -1); });
    body.position.y = hop ? Math.abs(Math.sin(ph * 0.8)) * 0.12 * Math.min(1, sp) : Math.abs(Math.sin(ph * 2)) * 0.012 * sp;
    tail.rotation.z = Math.sin(t * (sp > 0.05 ? 9 : 4)) * 0.45; head.rotation.x = sp > 0.05 ? 0 : Math.sin(t * 1.2) * 0.12;
  };
  return g;
}
