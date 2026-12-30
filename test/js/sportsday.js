// Village Sports Day: three events (100 m sprint, tug of war, sack race) against villagers. Places earn points, points earn a medal.
import { dayKey } from './clock.js?v=1001';
import * as THREE from 'three';

export const DAY = { x0: 184, x1: 284, lanes: [-123, -120.2, -117, -113.6], tug: { x: 234, z: -110 } };
export const LEVELS = [
  { id: 'easy', name: 'Practice day', fee: 0, mult: 4, skill: 0.88 },
  { id: 'med', name: 'Sports Day', fee: 10, mult: 4, skill: 1.0 },
  { id: 'hard', name: 'Champions Day', fee: 20, mult: 3, skill: 1.1 },
];
const EVENTS = [
  { id: 'sprint', name: '100 m sprint', how: 'Tap RUN as fast as you can!', len: 100, btn: 'RUN' },
  { id: 'tug', name: 'Tug of war', how: 'Tap PULL to drag him over the line!', btn: 'PULL' },
  { id: 'sack', name: 'Sack race', how: 'Tap HOP when the needle is in the green!', len: 50, btn: 'HOP' },
];
const PTS = [3, 2, 1, 0], NAMES = ['Imran', 'Yusuf', 'Hamza'], DAILY_CAP = 60;

export function createSportsDay(c) {
  const $ = c.$; let active = false, G = null, bots = [], rope = null, tape = null; const camP = new THREE.Vector3(), camL = new THREE.Vector3();
  const todayKey = dayKey;
  const wonToday = () => (c.life.sd && c.life.sd.d === todayKey() ? c.life.sd.n : 0);
  const msg = (t) => { const e = $('sdMsg'); e.textContent = t; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); };
  const big = (t) => { const e = $('sdBig'); e.textContent = t; e.classList.toggle('hidden', !t); };
  const ord = (n) => ['1st', '2nd', '3rd', '4th'][n];
  function start(level) {
    if (active) return; const L = LEVELS.find((l) => l.id === level);
    if (c.life.energy < 25) return c.say('You are too tired for Sports Day. Rest first.', 3500);
    if (c.life.coins < L.fee) return c.say('You need ' + L.fee + ' coins for the entry.', 3500);
    c.life.coins -= L.fee; c.saveLife(); c.drawNeeds();
    const rnd = c.mulberry(Date.now() & 0xffff); bots = NAMES.map((n) => { const d = c.randomPerson(rnd, 'adult', 'm'); d.build = 0; const av = c.makeAvatar(d, null, n); c.scene.add(av.group); return { av, x: 0, z: 0, v: 0, name: n, fin: null, base: 0, ph: Math.random() * 6, delay: 0 }; });
    rope = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 5.4, 6), new THREE.MeshLambertMaterial({ color: 0xc8a060 })); rope.rotation.z = Math.PI / 2; rope.visible = false; c.scene.add(rope);
    tape = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 11), new THREE.MeshBasicMaterial({ color: 0xff3b3b })); tape.position.y = 1.0; tape.visible = false; c.scene.add(tape);
    const st = c.state; G = { L, saved: { x: st.x, z: st.z }, ev: -1, pts: [], phase: 'intro', t: 0, over: false, endT: 0 };
    active = true; c.freeze(true); $('ctx').classList.add('hidden'); document.body.classList.add('sd'); $('sd').classList.remove('hidden'); nextEvent();
  }
  function ui() { const e = EVENTS[Math.max(0, G.ev)]; $('sdTitle').textContent = 'Event ' + (G.ev + 1) + '/3 · ' + e.name; $('sdPts').textContent = G.pts.reduce((a, b) => a + b, 0) + ' pts'; $('sdTap').textContent = e.btn; $('sdMarkBox').classList.toggle('hidden', e.id !== 'sack'); $('sdTugBox').style.display = e.id === 'tug' ? '' : 'none'; if (e.id === 'tug') $('sdDist').textContent = ''; }
  function nextEvent() {
    G.ev++; if (G.ev >= 3) return finish(); const E = EVENTS[G.ev], me = c.getMe(), st = c.state; G.phase = 'intro'; G.t = 0; G.E = E; ui(); msg(E.name + ': ' + E.how); big('');
    me.setPose(null); c.setRun(0); tape.visible = false; rope.visible = false;
    if (E.id === 'tug') {
      const T = DAY.tug; bots.forEach((b, i) => { b.av.group.visible = i === 0; }); const b = bots[0]; b.av.setPose('fish'); me.setPose('fish'); G.p = 0; G.surge = 0; G.nextSurge = 1; G.stam = 100; rope.visible = true;
      st.x = T.x - 2.5; st.z = T.z; st.ry = Math.PI / 2; me.group.rotation.y = Math.PI / 2; b.x = T.x + 2.5; b.z = T.z; b.av.group.position.set(b.x, 0, b.z); b.av.group.rotation.y = -Math.PI / 2;
    } else {
      bots.forEach((b, i) => { b.av.group.visible = true; b.av.setPose(null); const lane = [0, 1, 3][i]; b.x = DAY.x0 + 0.5; b.z = DAY.lanes[lane]; b.v = 0; b.fin = null; b.delay = 0.15 + Math.random() * 0.35;
        b.base = (E.id === 'sprint' ? 6.9 : 3.7) * G.L.skill * (0.92 + Math.random() * 0.16); b.av.group.position.set(b.x, 0, b.z); b.av.group.rotation.y = Math.PI / 2; });
      st.x = DAY.x0 + 0.5; st.z = DAY.lanes[2]; st.ry = Math.PI / 2; me.group.rotation.y = Math.PI / 2; G.me = { x: st.x, v: 0, fin: null }; G.place = 0; G.el = 0; G.hopPh = 0; G.hopLock = 0;
      tape.position.set(DAY.x0 + 0.5 + E.len, 1.0, (DAY.lanes[0] + DAY.lanes[3]) / 2); tape.visible = true;
    }
  }
  function tap() {
    if (!active || !G || G.phase !== 'go') return; const E = G.E;
    if (E.id === 'sprint') { G.me.v = Math.min(9.2, G.me.v + 0.85); }
    else if (E.id === 'tug') { if (G.stam > 4) { G.p += 0.034 * (G.stam > 25 ? 1 : 0.5); G.stam -= 1.4; } }
    else if (E.id === 'sack') { if (G.hopLock > 0) return; const m = 0.5 + 0.5 * Math.sin(G.hopPh); if (Math.abs(m - 0.5) < 0.2) { G.me.v = Math.min(6.2, G.me.v + 2.7); msg('Good hop!'); } else { G.me.v *= 0.3; G.hopLock = 0.35; msg('Stumble!'); } }
  }
  function raceEnd() {
    const runners = [{ me: true, x: G.me.x, fin: G.me.fin }, ...bots.map((b) => ({ b, x: b.x, fin: b.fin }))]; runners.sort((a, b) => (a.fin != null ? (b.fin != null ? a.fin - b.fin : -1) : b.fin != null ? 1 : b.x - a.x));
    const pl = runners.findIndex((r) => r.me), pts = PTS[pl]; G.pts.push(pts); msg('You finished ' + ord(pl) + '!  +' + pts + ' points'); if (pl === 0) c.getMe().setPose('clap'); G.phase = 'done'; G.t = 0; c.setRun(0); big(''); ui();
  }
  function update(dt) {
    if (!active || !G) return; const me = c.getMe(), st = c.state, E = G.E;
    if (G.over) { G.endT += dt; if (G.endT > 4) { leave(); return; } bots.forEach((b) => b.av.update(dt, 0)); return; }
    G.t += dt;
    if (G.phase === 'intro') { if (G.t >= 3) { G.phase = 'count'; G.t = 0; } }
    else if (G.phase === 'count') { const n = Math.ceil(3.2 - G.t); big(n > 0 ? String(n) : 'GO!'); if (G.t >= 3.2) { G.phase = 'go'; G.t = 0; big(''); if (E.id !== 'tug') c.setRun(0.3); } }
    else if (G.phase === 'go') {
      if (E.id === 'tug') {
        G.stam = Math.min(100, G.stam + dt * 18); G.nextSurge -= dt; if (G.nextSurge <= 0) { G.surge = 0.8 + Math.random() * 0.6; G.nextSurge = 1.2 + Math.random() * 1.4; } if (G.surge > 0) { G.surge -= dt; G.p -= dt * 0.2 * G.L.skill; } G.p -= dt * 0.03 * G.L.skill; G.p = Math.max(-1.05, Math.min(1.05, G.p));
        const T = DAY.tug, b = bots[0], sh = G.p * 2.6; st.x = T.x - 2.5 - sh; b.x = T.x + 2.5 - sh; b.av.group.position.set(b.x, 0, b.z); rope.position.set((st.x + b.x) / 2, 1.0, T.z); rope.scale.y = (b.x - st.x - 0.3) / 5.4;
        $('sdBar').style.left = (50 + G.p * 50) + '%'; $('sdStam').style.width = G.stam + '%'; b.av.update(dt, 0);
        if (G.t >= 40 || Math.abs(G.p) >= 1) { const win = G.p > 0; G.pts.push(win ? 3 : 0); msg(win ? 'You pulled him over the line! +3 points' : 'He dragged you over. No points'); me.setPose(win ? 'clap' : 'sit'); b.av.setPose(win ? 'sit' : 'clap'); G.phase = 'done'; G.t = 0; ui(); }
      } else {
        G.el += dt; if (E.id === 'sack') { G.hopPh += dt * 5.5; G.hopLock = Math.max(0, G.hopLock - dt); $('sdNeedle').style.left = (50 + 50 * Math.sin(G.hopPh)) + '%'; }
        const xF = DAY.x0 + 0.5 + E.len, M = G.me; M.v = Math.max(0, M.v - M.v * (E.id === 'sprint' ? 0.55 : 0.9) * dt - (E.id === 'sprint' ? 0.8 : 0) * dt); if (M.fin == null) { M.x += M.v * dt; if (M.x >= xF) { M.x = xF; M.fin = G.el; G.firstDone = G.firstDone || G.t; } }
        else M.v *= 0.9; st.x = M.x; st.sp = Math.min(1, M.v / 8); c.setRun(M.fin != null ? 0 : Math.max(0.25, Math.min(1, M.v / (E.id === 'sprint' ? 8 : 5))));
        bots.forEach((b) => { if (b.fin == null) { const tv = G.el < b.delay ? 0 : b.base * (1 + 0.08 * Math.sin(G.el * 2.6 + b.ph)); b.v += (tv - b.v) * Math.min(1, dt * 3); b.x += b.v * dt; if (b.x >= xF) { b.x = xF; b.fin = G.el; } } else b.v *= 0.9; b.av.group.position.x = b.x; b.av.update(dt, Math.min(1, b.v / 8)); });
        $('sdDist').textContent = Math.max(0, Math.round(xF - M.x)) + ' m to go';
        const allDone = M.fin != null && bots.every((b) => b.fin != null); if (allDone || (M.fin != null && G.el - M.fin > 2.5) || G.el > 70) raceEnd();
      }
    }
    else if (G.phase === 'done') { if (G.t > 3.2) { me.setPose(null); bots.forEach((b) => b.av.setPose(null)); nextEvent(); } }
    me.group.position.set(st.x, 0, st.z);
  }
  function finish() {
    G.over = true; G.endT = 0; c.setRun(0); const L = G.L, me = c.getMe(), tot = G.pts.reduce((a, b) => a + b, 0), medal = tot >= 8 ? 'GOLD' : tot >= 6 ? 'SILVER' : tot >= 4 ? 'BRONZE' : null;
    bots.forEach((b) => { b.av.group.visible = true; b.av.setPose(null); }); tape.visible = false; rope.visible = false; $('sdMarkBox').classList.add('hidden'); big('');
    let prize = 0, note = ''; if (L.fee && medal) { const mult = medal === 'GOLD' ? L.mult : medal === 'SILVER' ? L.mult * 0.6 : L.mult * 0.35; prize = Math.round(L.fee * mult); const left = Math.max(0, DAILY_CAP - wonToday()); if (prize > left) { prize = left; note = ' (daily sports limit reached)'; } c.life.coins += prize; c.life.sd = { d: todayKey(), n: wonToday() + prize }; }
    me.setPose(medal ? 'clap' : null); if (medal) { c.gain('fun', 20); c.gain('love', 4); } else c.gain('fun', 8);
    msg(medal ? medal + ' MEDAL! ' + tot + ' points' + (prize ? ' · +' + prize + ' coins' + note : '') : 'Well done! ' + tot + ' points. Try again for a medal'); $('sdTitle').textContent = 'Sports Day finished'; $('sdPts').textContent = tot + ' pts';
    c.gain('energy', -18); c.saveLife(); c.drawNeeds();
  }
  function leave() {
    if (!active) return; const me = c.getMe(), st = c.state; bots.forEach((b) => c.scene.remove(b.av.group)); c.scene.remove(rope); c.scene.remove(tape); bots = []; active = false; c.freeze(false); c.setRun(0); me.setPose(null);
    st.x = 262; st.z = -92; st.ry = Math.PI; $('sd').classList.add('hidden'); document.body.classList.remove('sd'); G = null;
  }
  function quit() { if (!active || !G) return; if (!G.over) { G.pts = []; G.ev = 2; finish(); G.pts = []; msg('You left Sports Day'); } G.endT = 99; }
  function cam(camera, dt) {
    if (!G) return; const E = G.E; if (G.over || !E) { camP.set(st0(), 2.6, DAY.lanes[2] + 9); camL.set(st0(), 1.1, DAY.lanes[2]); }
    else if (E.id === 'tug') { camP.set(DAY.tug.x, 1.9, DAY.tug.z + 7.2); camL.set(DAY.tug.x - (G.p || 0) * 2.6, 1.0, DAY.tug.z); }
    else { const x = c.state.x; camP.set(x - 1.5, 2.3, DAY.lanes[2] + 8); camL.set(x + 4.5, 1.0, DAY.lanes[2] - 2); }
    camera.position.lerp(camP, Math.min(1, dt * 5)); camera.lookAt(camL);
  }
  const st0 = () => c.state.x;
  $('sdTap').onpointerdown = (e) => { e.preventDefault(); tap(); }; $('sdQuit').onclick = quit;
  return { start, update, cam, get active() { return active; }, wonToday, cap: DAILY_CAP };
}
