import * as THREE from 'three';
// Outdoor two-player games: Hide & Seek and Running Race. Positions are already synced by the net layer;
// these only add rules, timers, visibility and a few props.
const $ = (id) => document.getElementById(id);
const HUB = { x: 200, z: 10, r: 92 };       // hide & seek is played anywhere in the village
const TRACK = { x0: 184, x1: 284, z: [-117, -113.6] };   // the sports ground, north of the village
const BUSH_R = 1.5, SEE_NEAR = 3, SEE_FAR = 24;
const CART = { x0: 182, x1: 286, z: [-107, -102.5], car: true };   // out-and-back car track
const ZC = (TRACK.z[0] + TRACK.z[1]) / 2, ZCC = (CART.z[0] + CART.z[1]) / 2;
const FOOT = { ...TRACK, car: false };

// deterministic bushes, identical on both phones
export const BUSHES = [];   // no props: houses, walls and distance hide you

const segHitsCircle = (ax, az, bx, bz, cx, cz, r) => { const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1; let t = ((cx - ax) * dx + (cz - az) * dz) / l2; t = Math.max(0, Math.min(1, t)); const px = ax + dx * t - cx, pz = az + dz * t - cz; return px * px + pz * pz < r * r; };
const segHitsRect = (ax, az, bx, bz, b) => { let t0 = 0, t1 = 1; const dx = bx - ax, dz = bz - az;
  for (const [p, q] of [[-dx, ax - b.x0], [dx, b.x1 - ax], [-dz, az - b.z0], [dz, b.z1 - az]]) { if (p === 0) { if (q < 0) return false; } else { const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; } } } return true; };

export function createMinis(c) {
  const bar = $('mgbar'), black = $('mgblack'); let g = null, trackGroup = null, bushGroup = null, carTrack = null;
  const text = (t) => { bar.textContent = t; bar.classList.toggle('hidden', !t); };
  function buildProps() {
    if (bushGroup) return; bushGroup = new THREE.Group(); const m1 = new THREE.MeshStandardMaterial({ color: 0x2f7d3a, roughness: 1 }), m2 = new THREE.MeshStandardMaterial({ color: 0x3f9a4a, roughness: 1 });
    BUSHES.forEach((b, i) => { const gr = new THREE.Group(); for (let k = 0; k < 4; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.9 + (k % 2) * 0.25, 10, 8), k % 2 ? m1 : m2); s.position.set(Math.cos(k * 1.6) * 0.7, 0.8 + (k % 2) * 0.2, Math.sin(k * 1.6) * 0.7); s.castShadow = true; gr.add(s); } gr.position.set(b.x, 0, b.z); bushGroup.add(gr); });
    c.scene.add(bushGroup);
    trackGroup = new THREE.Group(); const len = TRACK.x1 - TRACK.x0;
    TRACK.z.forEach(z => { const s = new THREE.Mesh(new THREE.PlaneGeometry(len, 2.6), new THREE.MeshStandardMaterial({ color: 0xb85c38, roughness: 1 })); s.rotation.x = -Math.PI / 2; s.position.set(0, 0.03, z); trackGroup.add(s); });
    [TRACK.x0, TRACK.x1].forEach((x, i) => { const gm = new THREE.MeshStandardMaterial({ color: i ? 0x111111 : 0xffffff }); const bnr = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 8), gm); bnr.position.set(x, 3.6, ZC); trackGroup.add(bnr); [ZC - 3.5, ZC + 3.5].forEach(z => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 3.8, 8), new THREE.MeshStandardMaterial({ color: 0xdddddd })); p.position.set(x, 1.9, z); trackGroup.add(p); }); const line = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 8), new THREE.MeshBasicMaterial({ color: i ? 0x111111 : 0xffffff })); line.rotation.x = -Math.PI / 2; line.position.set(x, 0.05, ZC); trackGroup.add(line); });
    for (let x = TRACK.x0 + 20; x < TRACK.x1; x += 20) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.4, 0.3), new THREE.MeshStandardMaterial({ color: 0xf2c94c })); t.position.set(x, 0.7, TRACK.z[1] + 2); trackGroup.add(t); }
    c.scene.add(trackGroup);
    carTrack = new THREE.Group(); const clen = CART.x1 - CART.x0;
    CART.z.forEach(z => { const s = new THREE.Mesh(new THREE.PlaneGeometry(clen, 3.4), new THREE.MeshStandardMaterial({ color: 0x3a3d44, roughness: 1 })); s.rotation.x = -Math.PI / 2; s.position.set((CART.x0 + CART.x1) / 2, 0.03, z); carTrack.add(s);
      [-1.6, 1.6].forEach(dz => { const l = new THREE.Mesh(new THREE.PlaneGeometry(clen, 0.12), new THREE.MeshBasicMaterial({ color: 0xffffff })); l.rotation.x = -Math.PI / 2; l.position.set((CART.x0 + CART.x1) / 2, 0.05, z + dz); carTrack.add(l); }); });
    [CART.x0, CART.x1].forEach((x, i) => { const bnr = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 11), new THREE.MeshStandardMaterial({ color: i ? 0xf2c94c : 0xffffff })); bnr.position.set(x, 4.2, ZCC); carTrack.add(bnr); [ZCC - 5.65, ZCC + 5.65].forEach(z => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 4.4, 8), new THREE.MeshStandardMaterial({ color: 0xdddddd })); p.position.set(x, 2.2, z); carTrack.add(p); });
      const line = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 10), new THREE.MeshBasicMaterial({ color: i ? 0xf2c94c : 0xffffff })); line.rotation.x = -Math.PI / 2; line.position.set(x, 0.06, ZCC); carTrack.add(line); });
    c.scene.add(carTrack);
  }
  const end = (res, msg) => { if (!g) return; c.unguide(); const type = g.type; if (g.track && g.track.car) c.carEnd(); g = null; c.freeze(false); black.classList.add('hidden'); c.setHold(false); text(''); partnerVisible(true); c.say(msg, 4500); c.reward(res, type); };
  const partnerVisible = (v) => { const p = c.partner(); if (p) p.group.visible = v; };

  // ---------- Hide & Seek ----------
  function startHide(myRole, demo) {
    buildProps(); c.exitHome(); const seeker = myRole === 'seek';
    g = { type: 'hide', role: myRole, demo, phase: 'count', t: 20, play: 240 };
    c.teleport(HUB.x, HUB.z + (seeker ? 6 : 1)); c.freeze(seeker);
    if (seeker) black.classList.remove('hidden'); else black.classList.add('hidden');
    if (demo) { c.setHold(true); const p = c.partner(); if (p) { p.setPose(null); p.group.visible = true; if (!seeker) p.group.position.set(HUB.x, 0, HUB.z + 6); else { const bl = c.buildings().filter((q) => { const m = Math.hypot((q.x0 + q.x1) / 2 - HUB.x, (q.z0 + q.z1) / 2 - HUB.z); return m > 18 && m < 70 && q.h > 1.2; }), q = bl[Math.floor(Math.random() * bl.length)] || { x0: HUB.x + 20, x1: HUB.x + 24, z0: HUB.z, z1: HUB.z + 4 }, cx = (q.x0 + q.x1) / 2, cz = (q.z0 + q.z1) / 2, dd = Math.hypot(cx - HUB.x, cz - HUB.z) || 1, off = Math.hypot(q.x1 - q.x0, q.z1 - q.z0) / 2 + 1.8; g.botSpot = { x: cx + (cx - HUB.x) / dd * off, z: cz + (cz - HUB.z) / dd * off }; p.group.position.set(g.botSpot.x, 0, g.botSpot.z); } } }
  }
  function updateHide(dt) {
    const seeker = g.role === 'seek', p = c.partner(), s = c.state; if (!p) return;
    const dx = p.group.position.x - s.x, dz = p.group.position.z - s.z, d = Math.hypot(dx, dz);
    if (g.phase === 'count') {
      g.t -= dt; const n = Math.ceil(g.t);
      text(seeker ? 'Counting... ' + n : 'Run and hide! ' + n + 's'); if (seeker) black.textContent = String(Math.max(0, n));
      if (!seeker) partnerVisible(true); else partnerVisible(false);
      if (g.t <= 0) { g.phase = 'play'; c.freeze(false); black.classList.add('hidden'); c.say(seeker ? 'Ready or not, here you come!' : 'Seeker is coming!'); }
    } else if (g.phase === 'play') {
      g.play -= dt; text((seeker ? 'Find ' + c.partnerName() : 'Stay hidden') + ' · ' + Math.max(0, Math.ceil(g.play)) + 's');
      if (seeker) {
        let vis = d < SEE_NEAR || (d < SEE_FAR && !BUSHES.some(b => segHitsCircle(s.x, s.z, p.group.position.x, p.group.position.z, b.x, b.z, BUSH_R)) && !c.buildings().some(b => segHitsRect(s.x, s.z, p.group.position.x, p.group.position.z, b)));
        partnerVisible(vis);
        // warm/cold hint instead of exact metres, refreshed every few seconds, plus two vague compass clues
        g.hotT = (g.hotT || 0) - dt; if (g.hotT <= 0 || g.hot === undefined) { g.hotT = 3; g.hot = (d < 6 ? 'Burning hot!' : d < 14 ? 'Hot' : d < 26 ? 'Warm' : d < 42 ? 'Cool' : 'Cold') + ' · about ' + Math.round(d / 10) * 10 + ' m'; }
        g.arrT = (g.arrT || 0) - dt; if (g.arrT <= 0) { g.arrT = 9; g.arrOn = 4; c.say('📍 The arrow shows where ' + c.partnerName() + ' is hiding', 3000); }
        if (g.arrOn > 0) { g.arrOn -= dt; c.guide(p.group.position.x, p.group.position.z); if (g.arrOn <= 0) c.unguide(); }
        if (d < 1.8) { if (!g.demo) c.send({ m: 'end', winner: 'seeker' }); return end('win', 'Found you!'); }
        if (g.play <= 0) { if (!g.demo) c.send({ m: 'end', winner: 'hider' }); return end('lose', 'Time is up. ' + c.partnerName() + ' stayed hidden!'); }
      } else {
        partnerVisible(true);
        if (g.demo) { // bot seeker walks toward you
          c.setHold(true); const sp = 3.4 * dt; if (d > 0.01) { p.group.position.x -= dx / d * sp; p.group.position.z -= dz / d * sp; p.group.rotation.y = Math.atan2(-dx, -dz); } p.update(dt, 0.6);
          const hidden = BUSHES.some(b => segHitsCircle(p.group.position.x, p.group.position.z, s.x, s.z, b.x, b.z, BUSH_R)); if (hidden && d > SEE_NEAR) { /* bot wanders blindly */ }
          if (d < 1.8) return end('lose', 'You were found!'); if (g.play <= 0) return end('win', 'You stayed hidden!');
        }
      }
    }
    const ex = s.x - HUB.x, ez = s.z - HUB.z, ed = Math.hypot(ex, ez); if (ed > HUB.r) { s.x = HUB.x + ex / ed * HUB.r; s.z = HUB.z + ez / ed * HUB.r; }
  }

  // ---------- Running race ----------
  function startRace(lane, demo, car) {
    buildProps(); c.exitHome(); const T = car ? CART : FOOT; g = { type: 'race', track: T, lane, demo, phase: 'count', t: 3, el: 0, done: false, remote: null, turned: false };
    c.teleport(T.x0 + 1, T.z[lane]); c.setYaw(-Math.PI / 2); c.freeze(true); black.classList.add('hidden'); if (car) c.carStart(T.x0 + 1, T.z[lane], Math.PI / 2);
    const p = c.partner(); if (p) { p.group.visible = true; if (demo) { c.setHold(true); p.setPose(null); p.group.position.set(T.x0 + 1, 0, T.z[1 - lane]); p.group.rotation.y = Math.PI / 2; g.bot = 0; } }
  }
  function finishRace(ms) {
    if (g.done) return; g.done = true; g.ms = ms; if (!g.demo) c.send({ m: 'fin', ms });
    if (g.remote !== null) return decideRace();
    g.wait = g.demo ? 99 : 2; if (g.demo) end('win', 'You won in ' + (ms / 1000).toFixed(1) + 's!');
  }
  function decideRace() { if (!g) return; const win = g.ms < g.remote; end(win ? 'win' : 'lose', (win ? 'You won' : c.partnerName() + ' won') + ' · ' + (g.ms / 1000).toFixed(1) + 's vs ' + (g.remote / 1000).toFixed(1) + 's'); }
  function updateRace(dt) {
    const s = c.state, p = c.partner();
    if (g.phase === 'count') { g.t -= dt; const n = Math.ceil(g.t); text(n > 0 ? 'Get ready... ' + n : 'GO!'); if (g.t <= 0) { g.phase = 'go'; g.el = 0; c.freeze(false); c.say('GO!', 900); } return; }
    const T = g.track, L = T.x1 - T.x0 - 1; g.el += dt;
    if (T.car) { if (s.x >= T.x1 - 1) g.turned = true; }
    const left = T.car ? (g.turned ? Math.max(0, s.x - T.x0) : (T.x1 - s.x) + L) : Math.max(0, T.x1 - s.x);
    text((T.car ? 'Car race' : 'Race') + ' · ' + g.el.toFixed(1) + 's · ' + Math.round(left) + ' m to go' + (T.car && !g.turned ? ' · turn at the yellow banner' : ''));
    if (T.car) { if (s.z < T.z[0] - 4) s.z = T.z[0] - 4; if (s.z > T.z[1] + 4) s.z = T.z[1] + 4; } else s.z = Math.max(T.z[0] - 3, Math.min(T.z[1] + 3, s.z));
    if (g.demo && p && g.bot !== undefined && !g.demoDone) { g.bot += (T.car ? 12.5 : 5.3) * dt; const total = T.car ? 2 * L : L; p.group.position.x = T.car ? (g.bot < L ? T.x0 + 1 + g.bot : T.x1 - (g.bot - L)) : T.x0 + 1 + g.bot; p.group.rotation.y = T.car && g.bot >= L ? -Math.PI / 2 : Math.PI / 2; p.update(dt, 1); if (g.bot >= total && !g.done) { g.demoDone = true; return end('lose', 'The demo runner won!'); } }
    if (!g.done && (T.car ? g.turned && s.x <= T.x0 + 1.5 : s.x >= T.x1)) finishRace(Math.round(g.el * 1000));
    if (!g) return;
    if (g.done && !g.demo) { g.wait -= dt; if (g.wait <= 0) end('win', 'You won in ' + (g.ms / 1000).toFixed(1) + 's!'); }
  }

  return {
    active: () => !!g,
    hot() { return g && g.type === 'hide' && g.role === 'seek' && g.phase === 'play' ? g.hot || 'Searching…' : null; },
    update(dt) { if (!g) return; if (g.type === 'hide') updateHide(dt); else updateRace(dt); },
    startSolo(game, role) { if (game === 'hide') startHide(role, true); else startRace(0, true, game === 'carrace'); },
    invite(game, opt) { c.send({ m: 'invite', game, opt }); c.say('Invitation sent...'); g = null; this.pending = { game, opt }; },
    quit() { if (g) { if (!g.demo) c.send({ m: 'quit' }); end('draw', 'Game ended'); } },
    handle(d) {
      if (d.m === 'invite') { if (d.game === 'carrace' && !c.hasVehicle()) { c.send({ m: 'decline', why: 'novehicle' }); return c.say(c.partnerName() + ' invited you to a car race. Buy a car or scooter first (Shop > Vehicles)', 5000); }
        const name = d.game === 'hide' ? 'Hide & Seek (you ' + (d.opt === 'seek' ? 'hide' : 'seek') + ')' : d.game === 'carrace' ? 'a Car Race' : 'a Running Race';
        c.ask(c.partnerName() + ' wants to play ' + name, () => { c.send({ m: 'accept', game: d.game, opt: d.opt }); if (d.game === 'hide') startHide(d.opt === 'seek' ? 'hide' : 'seek', false); else startRace(1, false, d.game === 'carrace'); }, () => c.send({ m: 'decline' })); }
      else if (d.m === 'accept') { if (d.game === 'hide') startHide(d.opt, false); else startRace(0, false, d.game === 'carrace'); }
      else if (d.m === 'decline') c.say(d.why === 'novehicle' ? c.partnerName() + ' has no car or scooter yet' : c.partnerName() + ' said not now');
      else if (d.m === 'end' && g && g.type === 'hide') end(d.winner === 'seeker' ? (g.role === 'seek' ? 'win' : 'lose') : (g.role === 'hide' ? 'win' : 'lose'), d.winner === 'seeker' ? (g.role === 'hide' ? 'You were found!' : 'Found!') : 'You stayed hidden!');
      else if (d.m === 'fin' && g && g.type === 'race') { g.remote = d.ms; if (g.done) decideRace(); else end('lose', c.partnerName() + ' won the race!'); }
      else if (d.m === 'quit' && g) end('draw', 'Your partner ended the game');
    },
  };
}
