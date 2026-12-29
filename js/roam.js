// How animals walk about: one smooth way of moving for all of them. An animal always goes where its nose points, turns a little at a time,
// speeds up and slows down gently, and looks a few steps ahead so that it goes round a trunk instead of leaning on it.
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// s: { h, v, w } kept with the animal; want: heading, or null to stand; speed in m/s; blocks: [{x, z, r}] close by; box: the ground it may use
export function roam(s, p, want, speed, dt, blocks = [], box = null, body = 0.45) {
  if (s.w === undefined) { s.w = 0; s.v = 0; }
  let aim = want;
  if (aim !== null) {
    const see = 1.6 + speed * 0.7, cost = (a) => { let c = Math.abs(wrap(a - want)) * 1.0 + Math.abs(wrap(a - s.h)) * 0.22; const sx = Math.sin(a), cz = Math.cos(a);
      for (const k of blocks) { const dx = k.x - p.x, dz = k.z - p.z, along = dx * sx + dz * cz; if (along < -0.2 || along > see) continue; const side = Math.abs(dx * cz - dz * sx), need = (k.r || 0.35) + body + 0.12; if (side < need) c += (1 - side / need) * 2 + (1 - along / see) * 3; }
      if (box) { const x = p.x + sx * see, z = p.z + cz * see, o = Math.max(box.x0 - x, x - box.x1, box.z0 - z, z - box.z1); if (o > 0) c += 2 + o * 2; } return c; };
    // think a few times a second, not at every picture, and change the mind only for something clearly better
    s.think = (s.think || 0) - dt; if (s.think <= 0 || s.aim === undefined) { s.think = 0.16; let best = s.aim, bc = s.aim === undefined ? 1e9 : cost(s.aim) - 0.18; for (let i = -7; i <= 8; i++) { const a = want + i * 0.3927, c = cost(a); if (c < bc) { bc = c; best = a; } } s.aim = best; }
    aim = s.aim;
  } else s.aim = undefined;
  const e = aim === null ? 0 : wrap(aim - s.h), top = speed > 2 ? 3.6 : 2.0, k = 1 - Math.exp(-dt * 6);
  s.w += (clamp(e * 3.2, -top, top) - s.w) * k; s.h = wrap(s.h + s.w * dt);
  const go = aim === null ? 0 : speed * (Math.abs(e) > 1.9 ? 0.25 : 1 - 0.3 * Math.min(1, Math.abs(e)));   // slower in a sharp turn
  s.v += (go - s.v) * (1 - Math.exp(-dt * (go > s.v ? 3 : 4.5))); if (s.v < 0.02 && !go) s.v = 0;
  p.x += Math.sin(s.h) * s.v * dt; p.z += Math.cos(s.h) * s.v * dt;
  // never inside a trunk or outside the ground, but eased, without a jump
  for (const b of blocks) { const dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz) || 0.01, r = (b.r || 0.35) + body; if (d < r) { const q = Math.min(r - d, (0.5 + s.v) * dt); p.x += dx / d * q; p.z += dz / d * q; } }
  if (box) { p.x += clamp(clamp(p.x, box.x0, box.x1) - p.x, -2 * dt, 2 * dt); p.z += clamp(clamp(p.z, box.z0, box.z1) - p.z, -2 * dt, 2 * dt); }
  return s.v;
}
