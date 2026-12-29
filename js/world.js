import { makeSoil } from './garden.js?v=280';
import { buildOurHome } from './ourhome.js?v=280';
import { LANDMARKS, FAC, coastZ, oldPoint } from './mapdata.js?v=280';
import * as THREE from 'three';
import { NEWHOME } from './newhome.js?v=280';

// Zones of the world (x,z centers, radius). Used by the map and fast travel.
export const ZONES = [
  { id: 'home',  name: 'Our home', x: NEWHOME.x, z: NEWHOME.z, r: 10, color: '#e7b08a', spawn: [NEWHOME.x + 7.0, NEWHOME.z + 1.75] },
  { id: 'farm',  name: 'Our farm', x: 264, z: 90, r: 14, color: '#d8b36a', spawn: [264, 104] },
  { id: 's_store', name: 'Village store', x: FAC.store[0], z: FAC.store[1], r: 6, color: '#f4d28a', spawn: [FAC.store[0], FAC.store[1] + 5.6] },
  { id: 's_clothes', name: 'Clothes shop', x: FAC.clothes[0], z: FAC.clothes[1], r: 6, color: '#f0a6c0', spawn: [FAC.clothes[0], FAC.clothes[1] + 5.6] },
  { id: 's_furniture', name: 'Furniture shop', x: FAC.furniture[0], z: FAC.furniture[1], r: 6, color: '#c9a374', spawn: [FAC.furniture[0], FAC.furniture[1] - 5.6] },
  { id: 's_pets', name: 'Pet shop', x: FAC.pets[0], z: FAC.pets[1], r: 6, color: '#a8d8a0', spawn: [FAC.pets[0], FAC.pets[1] + 5.6] },
  { id: 's_dealer', name: 'Vehicle dealer', x: FAC.dealer[0], z: FAC.dealer[1], r: 6, color: '#9fc4e8', spawn: [FAC.dealer[0], FAC.dealer[1] + 5.6] },
  { id: 's_builder', name: 'Builder', x: FAC.builder[0], z: FAC.builder[1], r: 6, color: '#e0b080', spawn: [FAC.builder[0], FAC.builder[1] + 5.6] },
  { id: 'v_school', name: 'Namma Ooru: School', x: FAC.school[0], z: FAC.school[1], r: 12, color: '#f6e7a8', spawn: [FAC.school[0], FAC.school[1] + 15] },
  { id: 'v_health', name: 'Namma Ooru: Health centre', x: FAC.health[0], z: FAC.health[1], r: 10, color: '#f5f3ea', spawn: [FAC.health[0], FAC.health[1] + 9] },
  { id: 'v_masjid', name: 'Namma Ooru: Masjid Rahmath', x: FAC.masjid[0], z: FAC.masjid[1], r: 8, color: '#2f9e6b', spawn: [FAC.masjid[0], FAC.masjid[1] + 10] },
  { id: 'v_beach', name: 'Namma Ooru: beach and sea', x: 185, z: coastZ(185) - 15, r: 12, color: '#efe0b0', spawn: [178, coastZ(178) - 18] },
  { id: 'bridge', name: 'Namma Ooru: bridge', x: 172, z: -160, r: 8, color: '#bdb5a2', spawn: [172, -112] },
  { id: 'oldbridge', name: 'Old Bridge', x: oldPoint(73)[0], z: oldPoint(73)[1], r: 8, color: '#a89c80', spawn: [oldPoint(113)[0], oldPoint(113)[1]] },
  { id: 'nagar', name: 'Namma Ooru Nagar', x: 337, z: 98, r: 16, color: '#d9a441', spawn: [337, 78] },
  { id: 'eidgah', name: 'Eidgah Prayer Ground', x: 345, z: 199, r: 8, color: '#2f9e6b', spawn: [351, 199] },
  { id: 'property', name: 'Property Office', x: 218, z: 76, r: 8, color: '#3c5a8c', spawn: [218, 81] },
  { id: 'sportsday', name: 'Sports Day desk', x: 262, z: -97, r: 8, color: '#d8433a', spawn: [262, -92] },
  { id: 'sports', name: 'Sports ground', x: 234, z: -110, r: 14, color: '#7fc45a', spawn: [234, -100] },
  { id: 'cricket', name: 'Cricket ground', x: 150, z: -87, r: 12, color: '#6fb04f', spawn: [150, -75.3] },
  { id: 'kushti', name: 'Play pit', x: 268, z: -76, r: 8, color: '#8a5a36', spawn: [268, -68] },
  { id: 'hall', name: 'Games Hall', x: LANDMARKS.hall.x, z: LANDMARKS.hall.z, r: 9, color: '#9a8fe0', spawn: [LANDMARKS.hall.x, LANDMARKS.hall.z + 9] },
  { id: 'boxing', name: 'Village Stage', x: 258, z: -24.2, r: 8, color: '#d8433a', spawn: [258, -17] },
  { id: 'oldhome', name: 'Family home', x: LANDMARKS.home.x, z: LANDMARKS.home.z, r: 9, color: '#e7b08a', spawn: [LANDMARKS.home.x, LANDMARKS.home.z - 7] },
  { id: 'kaadu', name: 'Forest', x: 194,  z: -250, r: 26, color: '#2f6b45', spawn: [172, -205] },
];
[['lm_post', 'postOffice', '#d8433a'], ['lm_hotel', 'hotel', '#e0a030'], ['lm_poohari', 'poohari', '#c98a4a'], ['lm_chowk', 'chowk', '#c9a374'], ['lm_rahman', 'masjidRahman', '#2f9e6b'], ['lm_bus', 'busStation', '#d8433a'], ['lm_office', 'panchayat', '#2a6a9a'], ['lm_primary', 'primary', '#3b7dd8'], ['lm_volley', 'volleyball', '#6fb04f'], ['lm_jaami', 'jaami', '#2f9e6b'], ['lm_arr', 'arRahman', '#2f8a4a'], ['lm_friendz', 'friendz', '#2f6fb8'], ['lm_ma', 'maStore', '#8a8f96'], ['lm_madina', 'alMadina', '#7a4aa8'], ['lm_pakkir', 'pakkir', '#2f9e6b'], ['lm_meenavar', 'meenavar', '#2a7fb8'], ['lm_church', 'church', '#8a8f96'], ['lm_sunset', 'sunsetBench', '#e8803a'], ['lm_castle', 'sandcastle', '#e6cf98'], ['lm_tem1', 'temple1', '#d9772b'], ['lm_tem2', 'temple2', '#d9772b'], ['lm_tem3', 'temple3', '#d9772b'], ['lm_midm', 'midMasjid', '#2f9e6b'], ['lm_noor', 'noorMasjid', '#2f9e6b'], ['lm_pinw', 'pinW', '#e8527a'], ['lm_pine', 'pinE', '#e8527a'], ['lm_garden', 'garden', '#e8527a'], ['lm_chathiram', 'chathiram', '#7a4aa8'],
  ['lm_bank', 'bank', '#1c3f94'], ['lm_atm', 'atm', '#b3261e'], ['lm_staar', 'staar', '#1f8a5a'], ['lm_akheel', 'akheel', '#1f8a5a'], ['lm_library', 'library', '#7a3b2a'], ['lm_rifa', 'rifa', '#c2417a'], ['lm_muhasirin', 'muhasirin', '#d8662a'], ['lm_siruthai', 'siruthai', '#d8662a'], ['lm_aqsa', 'aqsa', '#2f6fb8'], ['lm_bsnl', 'bsnl', '#2f6fb8'], ['lm_nanban', 'nanban', '#8a6a2a'], ['lm_sabari', 'sabari', '#8a6a2a'], ['lm_azar', 'azar', '#8a6a2a'], ['lm_akf', 'akFatima', '#c2417a'], ['lm_sangam', 'sangam', '#2a7fb8'], ['lm_girls', 'girls', '#3b7dd8'],
  ['lm_sakthin', 'sakthiN', '#d9772b'], ['lm_srisak', 'sriSakthi', '#d9772b'], ['lm_kali', 'kaliamman', '#d9772b'], ['lm_gsw', 'graveSW', '#6a7a6a'], ['lm_gmid', 'graveMid', '#6a7a6a'], ['lm_gne', 'graveNE', '#6a7a6a'], ['lm_darkah', 'darkah', '#2f9e6b'], ['lm_marine', 'marine', '#7d3a38'], ['lm_fair', 'fair', '#c2417a'], ['lm_gallery', 'gallery', '#27606b'], ['lm_saukai', 'saukai', '#5a9a4a']].forEach(([id, k, color]) => { const l = LANDMARKS[k]; ZONES.push({ id, name: l.name, x: l.x, z: l.z, r: 8, color, spawn: [l.x, l.z + l.hd + 3] }); });
export const BUILDINGS = [];
// is x,z inside this building (or closer to it than pad)?
export const inBuilding = (b, x, z, pad = 0) => { if (x < b.x0 - pad || x > b.x1 + pad || z < b.z0 - pad || z > b.z1 + pad) return false; const q = b.r; if (!q) return true; const ox = x - q.x, oz = z - q.z; return Math.abs(ox * q.c - oz * q.s) < q.hw + pad && Math.abs(ox * q.s + oz * q.c) < q.hd + pad; };
export const NEIGHBORS = [];
export const HOUSE_HOOK = { fn: null };   // props.js swaps the box house for a real model
export const DRESS = { houses: [], trees: [], treeMeshes: [] };   // filled by buildWorld, used by props.js to swap in real models // { name, x, z } people standing outside their houses
// our home, farm and coop live in the village (old compound coordinates + this offset)
export const HOME_POS = { x: LANDMARKS.home.x, z: LANDMARKS.home.z, ry: LANDMARKS.home.ry };
export const HOME_MOVE = { fn: null };   // set by buildWorld: moves the house model and the home zone to a new plot
export function moveHomeTo(x, z, ry = 0) { HOME_POS.x = x; HOME_POS.z = z; HOME_POS.ry = ry; const hz = ZONES.find((q) => q.id === 'oldhome'); if (hz) { hz.x = x; hz.z = z; } if (HOME_MOVE.fn) HOME_MOVE.fn(x, z, ry); }
// a point given from the middle of our home (x to its right-hand side when you look out of the door, z out of the door), in village metres
export const homeAt = (lx, lz) => { const c = Math.cos(HOME_POS.ry), s = Math.sin(HOME_POS.ry); return { x: HOME_POS.x + lx * c + lz * s, z: HOME_POS.z - lx * s + lz * c }; };
export const FARM_OFF = { x: 297.5, z: 96.75 };
export const FARM_PLOTS = Array.from({ length: 6 }, (_, i) => ({ x: -40 + (i % 3) * 7 + FARM_OFF.x, z: -12 + Math.floor(i / 3) * 7 + FARM_OFF.z }));
// land for sale on the beach side: each parcel gives two more crop beds
export const LAND = [[191.5, 100.5], [218.1, 99.6], [232.8, 98.6], [192.6, 88.4]].map(([x, z], k) => ({ x, z, w: 14, d: 8, price: 120 + k * 20 }));
LAND.forEach((l) => { FARM_PLOTS.push({ x: l.x - 3.5, z: l.z }, { x: l.x + 3.5, z: l.z }); });
export const SOILS = [];



export function buildWorld(scene) {
  const g = new THREE.Group();
  scene.add(g);

  // (the old town is gone: ground, lake and roads now live in village.js)

  // our own home, rebuilt when the extra rooms are added (js/ourhome.js)
  const house = new THREE.Group(); house.position.set(HOME_POS.x, 0, HOME_POS.z); house.rotation.y = HOME_POS.ry; g.add(house);
  let builtTier = -1;
  function setHouseTier(t) { t = Math.max(1, t); if (t === builtTier) return; builtTier = t; buildOurHome(house, t); if (HOUSE_HOOK.fn) HOUSE_HOOK.fn(t, house); }
  HOME_MOVE.fn = (x, z, ry) => { house.position.set(x, 0, z); house.rotation.y = ry; };

  // farm plots (empty soil for now)
  for (let i = 0; i < FARM_PLOTS.length; i++) {
    const p = makeSoil(i + 1); p.userData.live = true; SOILS.push(p); p.visible = i < 6;
    p.position.set(FARM_PLOTS[i].x, 0, FARM_PLOTS[i].z); g.add(p);
  }


  // lights
  const hemi = new THREE.HemisphereLight(0xffffff, 0xb8a07a, 1.0); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0d0, 1.8); sun.position.set(-30, 50, 20); scene.add(sun);

  return { hemi, sun, group: g, setHouseTier };
}

// Sky and light by local hour (0-24)
