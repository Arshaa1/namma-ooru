// Islamic festivals, from the real Hijri calendar: Jumu'ah, Ramadan, Eid al-Fitr, Eid al-Adha and Milad un-Nabi.
import { hourNow, dateKey, weekday } from './clock.js?v=309';
import * as THREE from 'three';

export function hijri(d = new Date()) {
  if (window.__hijri) return window.__hijri;
  const key = Math.floor((d.getTime() + 198e5) / 864e5); if (HIJ.has(key)) return HIJ.get(key); const out = reckon(d); HIJ.set(key, out); return out;   // one day, one date: worked out once
}
const HIJ = new Map();
function reckon(d) {
  try { const p = Object.fromEntries(new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(d).filter((x) => x.type !== 'literal').map((x) => [x.type, +x.value])); return { d: p.day, m: p.month, y: p.year }; } catch (e) { return null; }
}
export function festivalToday(d = new Date()) {
  const h = hijri(d), fri = (window.__friday ?? weekday() === 5);
  if (h) {
    if (h.m === 10 && h.d <= 3) return { id: 'fitr', name: 'Eid al-Fitr', long: true };
    if (h.m === 12 && h.d >= 10 && h.d <= 12) return { id: 'adha', name: 'Eid al-Adha', long: true };
    if (h.m === 9) return { id: 'ramadan', name: 'Ramadan', long: true };
    if (h.m === 3 && h.d === 12) return { id: 'milad', name: 'Milad un-Nabi', long: true };
  }
  if (fri) return { id: 'jumuah', name: "Jumu'ah", long: false };
  return null;
}
const GREET = {
  jumuah: { text: "Jumu'ah Mubarak! It is Friday, the blessed day of the week. The masjid is open for the Friday prayer.", ch: [
    { l: 'Dress up and go to the masjid together', fx: { love: 10, fun: 6 }, out: "You prayed Jumu'ah side by side and exchanged salaams with the neighbours." },
    { l: 'Pray at home and rest', fx: { love: 6, energy: 8 }, out: 'A calm, quiet Friday at home together.' }] },
  ramadan: { text: 'Ramadan Mubarak! The village is quiet and peaceful. After sunset, everyone will gather for iftar.', ch: [
    { l: 'Fast together and recite Quran in the evening', fx: { love: 10, fun: 4, energy: -4 }, out: 'A peaceful day of patience, side by side.' },
    { l: 'Prepare a special iftar plate for sunset', fx: { love: 8, fun: 6 }, out: 'You laid out dates, fruit and samosas, ready for sunset.' }] },
  iftar: { text: 'The sun has set and the adhan sounds across the village. It is time to break the fast with dates and water.', ch: [
    { l: 'Break the fast together with dates', fx: { food: 25, love: 12, energy: 8 }, out: 'Bismillah. The first sip of water and the sweet date tasted like a blessing.' },
    { l: 'Invite a neighbour to join iftar', fx: { food: 22, love: 10, fun: 8 }, out: 'Imran joined with a plate of biryani. A table full of laughter.' }] },
  fitr: { text: 'Eid Mubarak! Eid al-Fitr is here. New clothes, sweet sewaiyan and greetings everywhere.', ch: [
    { l: 'Pray Eid in the masjid and hug each other', fx: { love: 16, fun: 12 }, out: 'Eid Mubarak! Hugs for everyone, the happiest morning of the year.' },
    { l: 'Cook sewaiyan and visit the neighbours', fx: { food: 18, love: 12, fun: 14 }, out: 'Every house offered you something sweet. You could not eat another bite!' }] },
  adha: { text: 'Eid al-Adha Mubarak! A day of sacrifice, sharing and gratitude.', ch: [
    { l: 'Share food with neighbours and those in need', fx: { love: 16, fun: 10 }, out: 'Sharing made the day truly special. A day to remember.' },
    { l: 'Pray together and spend time as a family', fx: { love: 14, fun: 10, food: 10 }, out: 'Prayer, a feast and a long quiet evening together.' }] },
  milad: { text: 'Today is the 12th of Rabi al-Awwal, Milad un-Nabi. The village remembers the blessed life of the Prophet, peace be upon him.', ch: [
    { l: 'Listen to the stories at the masjid', fx: { love: 10, fun: 6 }, out: 'The stories of kindness and mercy filled you both with peace.' },
    { l: 'Distribute sweets to the children', fx: { love: 10, fun: 10 }, out: 'The children smiled all the way home with sweets in their hands.' }] },
};

export function createFestivals(c) {
  const L = c.life; L.fest = L.fest || { seen: {} }; const key = (s) => dateKey() + s;
  let deco = null, decoId = null;
  function build(f) {
    if (deco) { c.scene.remove(deco); deco = null; } decoId = f && f.id; if (!f) return;
    deco = new THREE.Group(); const col = f.id === 'jumuah' ? [0xffffff, 0xcfe8d6] : f.id === 'ramadan' ? [0xffd24a, 0xffa94a] : [0xffd24a, 0x7fd18b, 0xff8aa0, 0xffffff];
    const lights = (x0, z0, x1, z1, n, h) => { for (let i = 0; i <= n; i++) { const t = i / n, sag = Math.sin(t * Math.PI) * -0.7; const m = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), new THREE.MeshBasicMaterial({ color: col[i % col.length] })); m.position.set(x0 + (x1 - x0) * t, h + sag, z0 + (z1 - z0) * t); deco.add(m); } const cord = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x0, h, z0), new THREE.Vector3(x1, h, z1)]), new THREE.LineBasicMaterial({ color: 0x333333 })); deco.add(cord); };
    const M = c.masjid; lights(M.x - 7, M.z + 7, M.x + 7, M.z + 7, 14, 5); lights(M.x - 7, M.z + 7, M.x - 7, M.z - 7, 14, 5); lights(M.x + 7, M.z + 7, M.x + 7, M.z - 7, 14, 5);
    if (f.long) { if (f.id === 'ramadan' || f.id === 'fitr') iftarMat(deco, c.mat ? c.mat() : { x: M.x + 12, z: M.z + 10, ry: 0 }, f.id === 'ramadan'); const cr = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.16, 8, 24, Math.PI * 1.6), new THREE.MeshBasicMaterial({ color: 0xffd24a })); cr.position.set(M.x, 15.5, M.z); cr.rotation.z = Math.PI * 0.2; deco.add(cr); }
    c.scene.add(deco);
  }
  function show(id, label) {
    const g = GREET[id]; if (!g) return; c.showDialog((label ? label + '\n\n' : '') + g.text, g.ch.map((ch, i) => ({ label: ch.l, cls: i ? '' : 'primary', fn() {
      for (const k in ch.fx) c.gain(k, ch.fx[k]); if (c.festive && c.festive() && /fitr|adha|milad|jumuah/.test(id)) { c.gain('love', 5); c.gain('fun', 4); setTimeout(() => c.say('Dressed in festive clothes, you both looked wonderful', 5000), 6500); } L.diary = L.diary || []; L.diary.unshift({ d: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), h: Math.floor(hourNow()), t: (label || id) + ': ' + ch.out }); L.diary.length = Math.min(L.diary.length, 60); c.saveLife(); c.drawNeeds(); c.say(ch.out, 6000); } })));
  }
  function tick() {
    const f = festivalToday(); if ((f && f.id) !== decoId) build(f); if (!f || !c.idle()) return;
    const k = key(f.id); if (!L.fest.seen[k]) { L.fest.seen[k] = 1; show(f.id, f.name); return; }
    if (f.id === 'ramadan' && hourNow() >= 18.2 && !L.fest.seen[key('iftar')]) { L.fest.seen[key('iftar')] = 1; show('iftar', 'Iftar time'); }
    const ks = Object.keys(L.fest.seen); if (ks.length > 30) ks.sort().slice(0, ks.length - 30).forEach((x) => delete L.fest.seen[x]);
  }
  setInterval(tick, 20000); setTimeout(tick, 6000);
  return { tick, today: festivalToday, show };
}

// a long mat with dates, fruit, samosas and water glasses, where the street breaks the fast together
function iftarMat(parent, p, dates) {
  const g = new THREE.Group(); g.position.set(p.x, 0.03, p.z); g.rotation.y = p.ry; parent.add(g); const L = (c) => new THREE.MeshLambertMaterial({ color: c }), add = (geo, m, x, y, z, rx = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.x = rx; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 96; const x = cv.getContext('2d'); x.fillStyle = '#8c1f2e'; x.fillRect(0, 0, 512, 96); x.strokeStyle = '#e8c15a'; x.lineWidth = 4; x.strokeRect(6, 6, 500, 84); for (let i = 0; i < 16; i++) { x.save(); x.translate(20 + i * 31.5, 48); x.rotate(0.785); x.strokeRect(-11, -11, 22, 22); x.fillStyle = i % 2 ? '#1f5a4a' : '#e8c15a'; x.fillRect(-5, -5, 10, 10); x.restore(); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  add(new THREE.BoxGeometry(6.4, 0.02, 2.6), new THREE.MeshLambertMaterial({ map: t }), 0, 0.01, 0); add(new THREE.BoxGeometry(6.0, 0.012, 0.8), L(0xf6f2e6), 0, 0.03, 0); const plate = new THREE.CylinderGeometry(0.15, 0.11, 0.025, 20), pm = L(0xf4f4f0), date = new THREE.SphereGeometry(0.018, 7, 5), dm = L(0x4a2412), sam = new THREE.ConeGeometry(0.05, 0.075, 3), sm = L(0xd9973f), gl = new THREE.CylinderGeometry(0.032, 0.027, 0.1, 10), gm = new THREE.MeshLambertMaterial({ color: 0xd8f0f8, transparent: true, opacity: 0.6 }), fr = [L(0xe8862a), L(0xd8342a), L(0x7fb03a)];
  for (let i = 0; i < 7; i++) { const X = -2.7 + i * 0.9; add(plate, pm, X, 0.05, 0); if (i % 3 === 0) for (let k = 0; k < 14; k++) add(date, dm, X + Math.cos(k * 2.4) * 0.028 * Math.sqrt(k), 0.077 + (k < 5 ? 0.02 : 0), Math.sin(k * 2.4) * 0.028 * Math.sqrt(k)); else if (i % 3 === 1) for (let k = 0; k < 6; k++) add(sam, sm, X + Math.cos(k) * 0.08, 0.1, Math.sin(k) * 0.08); else for (let k = 0; k < 6; k++) add(new THREE.SphereGeometry(0.042, 10, 8), fr[k % 3], X + Math.cos(k * 1.05) * 0.07, 0.1, Math.sin(k * 1.05) * 0.07); for (const s of [-1, 1]) add(gl, gm, X + 0.25, 0.085, s * 0.28); }
}
