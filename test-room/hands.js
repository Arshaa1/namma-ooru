// The way of a hand from one pose to the next, straight out of drivers.json (hand_motion). Knows nothing of the room: give it three.js, the resting bones, and it can be used in any game.
// The thumb leaves the fingers first, then the fingers move, the thumb lies down last. Whether the thumb is in the way is read from the real angles, never from the name of a pose.
export const makeHands = ({ THREE, drivers, rest, next, along }) => {
  const M = drivers.hand_motion, Q = () => new THREE.Quaternion(), ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * x * (10 - 15 * x + 6 * x * x); }, span = (u, [a, b]) => ease((u - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t;
  const names = Object.keys(drivers.hand_poses.poses[M.clear]), clear = Object.fromEntries(names.map((n) => [n, Q().fromArray(drivers.hand_poses.poses[M.clear][n])])), isHand = new Set(names), side = Object.fromEntries(Object.entries(M.clear_hook).map(([n, q]) => [n, Q().fromArray(q)]));
  const bendOf = (n, q) => { const c = rest[next(n)].p; return THREE.MathUtils.radToDeg(c.clone().applyQuaternion(q).angleTo(c.clone().applyQuaternion(rest[n].q))); };
  // 0 = the thumb is free, 1 = it lies over the bent fingers. P: bone name -> { q }, s: l or r
  const group = (g, P, s) => g.reduce((a, d) => a * along(d.keys, bendOf(d.bone + '_' + s, P[d.bone + '_' + s].q)), 1);
  const overs = (P) => { const o = (s) => { const g = M.over.map((x) => group(x, P, s)), over = Math.max(...g); return { over, wrap: Math.max(...M.wrap.map((x) => group(x, P, s))), hook: over > .5 && g.indexOf(over) === M.hook }; }; return { l: o('l'), r: o('r') }; };   // wrap: 1 = the closed fist, the thumb lies over the rolled fingers; hook: it lies over the hooked index finger (cup)
  // the turn of one finger bone at u (0 to 1) of the change; a, b: overs() of the first and the last pose
  const turn = (n, qa, qb, u, oa, ob, out) => { const s = n.slice(-1), a = oa[s].over, b = ob[s].over, W = M.when;
    if (!n.startsWith('thumb')) return out.slerpQuaternions(qa, qb, span(u, [mix(W.fingers[0] * a, W.fingers_wrap[0], oa[s].wrap), mix(mix(1, W.fingers[1], b), W.fingers_wrap[1], ob[s].wrap)]));
    return out.slerpQuaternions(qa, (oa[s].hook || ob[s].hook ? side : clear)[n], span(u, W.thumb_away) * Math.max(a, b)).slerp(qb, span(u, [mix(mix(W.thumb_free * a, W.thumb_free_wrap, oa[s].wrap), W.thumb_back[0], b), W.thumb_back[1]])); };
  // the hand turns about its length the same way round as its forearm, or the wrist would pinch to a point. k: how far (0 to 1); false: the plain way (slerp) is already right
  const DEG = 180 / Math.PI, wrap = (x) => x - 360 * Math.round(x / 360), angle = (q, a) => 2 * DEG * Math.atan2(q.x * a.x + q.y * a.y + q.z * a.z, q.w), about = (a, d) => Q().setFromAxisAngle(a, d / DEG);
  const wrist = (s, A, B, k, out) => { const h = 'hand_' + s, t = 'lowerarm_twist_01_' + s, ax = rest[h].p.clone().normalize(), back = rest[h].q.clone().invert(), ha = A[h].q.clone().multiply(back), hb = B[h].q.clone().multiply(back), a = angle(ha, ax), b = angle(hb, ax), fore = wrap(angle(B[t].q, ax)) - wrap(angle(A[t].q, ax)), d = fore + wrap(b - a - fore);
    if (Math.abs(d) <= 180) return false; const sa = ha.multiply(about(ax, -a)), sb = hb.multiply(about(ax, -b)); out.slerpQuaternions(sa, sb, k).multiply(about(ax, a + d * k)).multiply(rest[h].q); return true; };
  // a forearm turns from palm up to palm down through the middle, never the other way round through 180 degrees. false: the plain way is already right
  const forearm = (s, A, B, k, out) => { const t = 'lowerarm_twist_01_' + s, ax = rest['hand_' + s].p.clone().normalize(), a = wrap(angle(A[t].q, ax)), d = wrap(angle(B[t].q, ax)) - a; if (Math.abs(d) <= 180) return false; out.copy(about(ax, a + d * k)); return true; };
  return { isHand, overs, turn, wrist, forearm, bendOf };
};
