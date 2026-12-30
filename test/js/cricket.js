// Village cricket: you bat one over against a bowler. Tap Swing as the ball reaches you: the better the timing, the more runs.
import { dayKey } from './clock.js?v=1001';
import * as THREE from 'three';

export const FIELD = { x: 150, z: -87 };
export const LEVELS = [
  { id: 'easy', name: 'Practice nets', fee: 0, win: 0, target: 0, dur: 1.3 },
  { id: 'med', name: 'Village match', fee: 10, win: 20, target: 14, dur: 1.1 },
  { id: 'hard', name: 'Cup final', fee: 20, win: 40, target: 20, dur: 0.95 },
];
const DAILY_CAP = 60, BALLS = 6, WICKETS = 2;
const BAT_Z = 4.0, BOWL_Z = -8.5;    // relative to the field centre

export function createCricket(c) {
  const $ = c.$; let active = false, G = null; const camP = new THREE.Vector3(), camL = new THREE.Vector3();
  const todayKey = dayKey;
  const wonToday = () => (c.life.cr && c.life.cr.d === todayKey() ? c.life.cr.n : 0);
  const msg = (t) => { const e = $('cMsg'); e.textContent = t; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); };
  const CX = FIELD.x, CZ = FIELD.z;
  let ball = null, batP = null;
  function gear() {
    if (ball) return; ball = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), new THREE.MeshLambertMaterial({ color: 0xc8302a })); ball.visible = false; ball.castShadow = true; c.scene.add(ball);
    batP = new THREE.Group(); const blade = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.62, 0.05), new THREE.MeshLambertMaterial({ color: 0xe6c88a })), grip = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 6), new THREE.MeshLambertMaterial({ color: 0x222222 }));
    blade.position.y = -0.62; grip.position.y = -0.16; batP.add(blade, grip); batP.visible = false; c.getMe().group.add(batP); batP.position.set(0.22, 1.0, 0.3);
  }
  function start(level) {
    if (active) return; const L = LEVELS.find((l) => l.id === level);
    if (c.life.energy < 20) return c.say('You are too tired for cricket. Rest first.', 3500);
    if (c.life.coins < L.fee) return c.say('You need ' + L.fee + ' coins for the entry.', 3500);
    c.life.coins -= L.fee; c.saveLife(); c.drawNeeds(); gear();
    const rnd = c.mulberry(Date.now() & 0xffff), d = c.randomPerson(rnd, 'adult', 'm'); d.build = 0; const bowler = c.makeAvatar(d, null, 'Bowler'); c.scene.add(bowler.group);
    const me = c.getMe(), st = c.state; bowler.group.position.set(CX, 0, CZ + BOWL_Z); bowler.group.rotation.y = 0;
    G = { L, bowler, saved: { x: st.x, z: st.z }, runs: 0, balls: 0, wk: 0, phase: 'wait', t: 1.8, over: false, endT: 0, ph: null };
    active = true; c.freeze(true); $('ctx').classList.add('hidden'); st.x = CX; st.z = CZ + BAT_Z + 0.5; st.ry = Math.PI; st.y = 0; me.group.rotation.y = Math.PI; me.setPose('guard'); batP.visible = true; batP.rotation.set(0.2, 0, 0.6);
    document.body.classList.add('cric'); $('cric').classList.remove('hidden'); msg(L.target ? 'Chase ' + L.target + ' in one over!' : 'Net practice: hit what you can'); ui();
  }
  function ui() { $('cScore').textContent = G.runs + (G.L.target ? ' / ' + G.L.target : '') + ' runs'; $('cInfo').textContent = 'Ball ' + Math.min(G.balls + (G.phase === 'bowl' || G.phase === 'hit' ? 1 : 0), BALLS) + '/' + BALLS + ' · Wickets ' + G.wk + '/' + WICKETS; }
  function bowl() {
    G.phase = 'bowl'; G.t = 0; G.rel = 0.45; G.D = G.L.dur + (Math.random() - 0.5) * 0.22; G.lx = (Math.random() - 0.5) * 0.5; G.swung = false; G.res = null; G.bowler.setPose('punch'); G.ball0 = new THREE.Vector3(CX, 1.75, CZ + BOWL_Z + 0.8);
  }
  function swing() {
    if (!active || !G || G.over || G.phase !== 'bowl' || G.swung) return; G.swung = true; G.swT = G.t; const me = c.getMe(); me.setPose('punch2'); G.batT = 0;
  }
  function resolve() {
    const tArr = G.rel + G.D, d = G.swung ? (G.swT + 0.13) - tArr : 9; G.balls++; let runs = 0, text;
    if (!G.swung) { G.wk++; text = 'Bowled! Stumps rattled'; G.res = { kind: 'bowled' }; }
    else if (Math.abs(d) > 0.3) { text = d < 0 ? 'Too early! Missed' : 'Too late! Missed'; G.res = { kind: 'miss' }; }
    else { const a = Math.abs(d); runs = a < 0.06 ? 6 : a < 0.11 ? 4 : a < 0.18 ? 2 : 1; text = runs === 6 ? 'SIX! Perfect timing!' : runs === 4 ? 'FOUR! Cracking shot' : runs === 2 ? 'Two runs' : 'Edged for a single';
      const ang = Math.max(-0.9, Math.min(0.9, d * 4.5)); G.res = { kind: 'hit', runs, ang, dist: { 6: 31, 4: 15, 2: 9, 1: 5 }[runs] }; G.hitT = 0; }
    G.runs += runs; msg(text); G.phase = 'hit'; G.t = 0; if (runs >= 4) { for (let i = 0; i < 6; i++) setTimeout(() => active && c.spawn && c.spawn('heart', CX, 2, CZ + 3, 0.5, 1.6, 0.4), i * 120); c.gain('fun', 3); }
    if (!G.swung || G.res.kind === 'miss') c.getMe().setPose('guard'); ui();
  }
  function update(dt) {
    if (!active || !G) return; const me = c.getMe();
    if (!G.over) {
      G.t += dt; G.bowler.update(dt, 0);
      if (G.phase === 'wait') { if (G.t >= 1.5) { G.bowler.setPose('guard'); bowl(); } ball.visible = false; }
      else if (G.phase === 'bowl') {
        if (G.t >= G.rel) { const u = Math.min(1.35, (G.t - G.rel) / G.D); ball.visible = true; const z = G.ball0.z + (CZ + BAT_Z + 0.2 - G.ball0.z) * u, x = CX + G.lx * u * (u > 0.7 ? 1 : 0.7), uu = Math.min(1, u), y = uu < 0.7 ? 1.6 * (1 - uu / 0.7) + 0.1 : 0.1 + 0.75 * ((uu - 0.7) / 0.3); ball.position.set(x, u > 1 ? Math.max(0.15, 0.85 - (u - 1) * 3) : y, z); ball.rotation.x += dt * 20; }
        if (G.swung) { G.batT = (G.batT || 0) + dt; const s = Math.min(1, G.batT / 0.26); batP.rotation.set(0.2 + s * 0.4, -1.3 + s * 2.6, 0.9); }
        if (G.t >= G.rel + G.D) { resolve(); }
      }
      else if (G.phase === 'hit') {
        const r = G.res;
        if (r.kind === 'hit') { G.hitT += dt; const T = r.runs === 6 ? 1.7 : r.runs === 4 ? 1.1 : 0.9, u = Math.min(1, G.hitT / T), ang = r.ang, dist = r.dist * u, x = CX + Math.sin(ang) * dist, z = CZ + BAT_Z - Math.cos(ang) * dist, y = r.runs === 6 ? 0.8 + Math.sin(u * Math.PI) * 9 : r.runs === 4 ? 0.1 + Math.abs(Math.sin(u * 9)) * 0.5 * (1 - u) : 0.1 + Math.abs(Math.sin(u * 6)) * 0.4 * (1 - u); ball.position.set(x, y, z); ball.visible = true; ball.rotation.x += dt * 18; }
        else if (r.kind === 'bowled') { ball.position.z += dt * 6; ball.position.y = Math.max(0.12, ball.position.y - dt * 2); }
        else { ball.position.z += dt * 8; ball.position.y = Math.max(0.15, ball.position.y - dt * 1.5); }
        if (G.swung) { G.batT += dt; const s = Math.min(1, G.batT / 0.26); batP.rotation.set(0.6, -1.3 + s * 2.6, 0.9); }
        if (G.t >= 1.9) { ball.visible = false; me.setPose('guard'); batP.rotation.set(0.2, 0, 0.6);
          if ((G.L.target && G.runs >= G.L.target) || G.balls >= BALLS || G.wk >= WICKETS) finish(); else { G.phase = 'wait'; G.t = 0; ui(); } }
      }
    } else { G.endT += dt; if (G.endT > 3.2) { leave(); return; } }
  }
  function finish() {
    G.over = true; const L = G.L, me = c.getMe(); ball.visible = false; let res;
    if (!L.target) res = 'practice'; else res = G.runs >= L.target ? 'win' : G.runs === L.target - 1 ? 'draw' : 'lose';
    if (res === 'win') { me.setPose('clap'); let prize = L.win, note = ''; const left = Math.max(0, DAILY_CAP - wonToday()); if (L.win - L.fee > left) { prize = L.fee + left; note = ' (daily cricket limit reached)'; } c.life.coins += prize; c.life.cr = { d: todayKey(), n: wonToday() + (prize - L.fee) };
      c.gain('fun', 18); c.gain('love', 3); msg('You won with ' + G.runs + ' runs! +' + prize + ' coins' + note); }
    else if (res === 'draw') { if (L.fee) c.life.coins += L.fee; msg('So close: ' + G.runs + ' runs. A tie, entry returned.'); }
    else if (res === 'lose') { c.gain('fun', 6); me.setPose('sit'); msg(G.runs + ' runs, target ' + L.target + '. Better luck next time!'); }
    else { c.gain('fun', 8); msg('Net session over: ' + G.runs + ' runs'); }
    c.gain('energy', -10); c.saveLife(); c.drawNeeds();
  }
  function leave() {
    if (!active) return; const me = c.getMe(), st = c.state; c.scene.remove(G.bowler.group); batP.visible = false; ball.visible = false; active = false; c.freeze(false); me.setPose(null);
    st.x = CX; st.z = CZ + 13.6; st.ry = Math.PI; $('cric').classList.add('hidden'); document.body.classList.remove('cric'); G = null;
  }
  function quit() { if (!active || !G) return; if (!G.over) { G.runs = Math.min(G.runs, (G.L.target || 1) - 2); finish(); msg('You left the field'); } G.endT = 99; }
  function cam(camera, dt) { camP.set(CX + 1.6, 2.1, CZ + BAT_Z + 6.2); camL.set(CX, 1.1, CZ - 1.5); camera.position.lerp(camP, Math.min(1, dt * 4)); camera.lookAt(camL); }
  $('cSwing').onpointerdown = (e) => { e.preventDefault(); swing(); }; $('cQuit').onclick = quit;
  return { start, update, cam, get active() { return active; }, wonToday, cap: DAILY_CAP };
}
