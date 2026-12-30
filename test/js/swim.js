// Walking into the sea or the lake, swimming, and coming out again. Nobody can drown: when tired you only swim slower.
import { isSea, isBackwater, isLagoon, onJetty } from './mapdata.js?v=1001';
import { depthAt, heightAt, seaIn, lakeIn, SWIMMERS } from './waves.js?v=1001';
export const SWIM_Y = -2, LINE = 0.95;   // sent to the other phone while swimming; the water line on the body
const edge = (x, z) => (z > 100 ? seaIn(x, z) : lakeIn(x, z)), OUT = 45;
export function createSwim({ say, gain, sfx, spawn, tired }) {
  const S = { in: false, on: false, k: 1, t: 0, y: 0, told: 0, far: 0 };
  // under the bridge there is water as well, for somebody who swims
  const wet = (x, z) => (S.in ? isSea(x, z) || isLagoon(x, z) : isSea(x, z) || isBackwater(x, z));
  // may this step be taken? true: it is done here. false: the usual rules of the land decide.
  S.step = (p, lx, lz, mine, auto) => { const a = S.in && wet(lx, lz), b = wet(p.x, p.z); if (!a && !b) return false;
    if (!a) { if (!mine || auto || edge(p.x, p.z) > 1.4) return false; return true; }   // only from the shore: never off the jetty or over a railing
    if (b) { const sea = p.z > 100, B = S.base; if (B && Math.hypot(p.x - B.x, p.z - B.z) < 24) return true; if (B && seaIn(p.x, p.z) > OUT) { S.far = 2; p.x = lx; p.z = lz; return true; } const no = sea ? seaIn(p.x, p.z) > OUT || p.x < -76 || p.x > 330 : p.x < -76 || p.x > 284; if (no) { S.far = 1; if (sea) { p.x = Math.max(-76, Math.min(330, p.x)); p.z = Math.min(p.z, lz); if (seaIn(p.x, p.z) > OUT) p.x = lx; } else p.x = lx; } return true; }
    if (edge(lx, lz) > 2.2 && !onJetty(p.x, p.z) && lz > 100) { p.x = lx; p.z = lz; } return true; };
  const put = (av, on, x, z, going, dt) => { const w = on === 1; if (w && !(av.pose === 'swim' || av.pose === 'tread') || w && av.pose !== (going ? 'swim' : 'tread')) av.setPose(going ? 'swim' : 'tread'); if (!w && (av.pose === 'swim' || av.pose === 'tread')) av.setPose(null); };
  // every picture, for me: how high I stand or float
  S.tick = (dt, st, av, mag, free, busy) => { const was = S.in; S.in = free && (S.in ? isSea(st.x, st.z) || isLagoon(st.x, st.z) : (isSea(st.x, st.z) || isBackwater(st.x, st.z)) && edge(st.x, st.z) < 3); const q = SWIMMERS.value[0];
    if (!S.in) { if (S.on || was) { S.on = false; put(av, 0); } q.z = 0; S.k = 1; S.y = free && S.y < 0 ? Math.min(0, S.y + dt * 4) : 0; return S.y < 0 ? S.y : null; }
    const d = depthAt(st.x, st.z), H = heightAt(st.x, st.z), old = S.on; S.on = S.on ? d > 1.02 : d > 1.2; const go = mag > 0.05;
    if (S.on !== old) { sfx.splash(); for (let i = 0; i < 5; i++) spawn('steam', st.x + (Math.random() - 0.5) * 0.7, H + 0.05, st.z + (Math.random() - 0.5) * 0.7, 0.5, 0.6, 0.22); }
    if (!busy) put(av, S.on ? 1 : 0, 0, 0, go); S.k = S.on ? 0.5 : 1 - 0.5 * Math.min(1, d / 1.2); const want = S.on ? H - LINE : -d; S.y += (want - S.y) * Math.min(1, dt * (S.on === old ? 9 : 5));
    q.set(st.x, st.z, Math.min(1, 0.25 + (go ? 0.6 : 0.1) + (S.on ? 0.15 : 0)) * Math.min(1, d * 3));
    if (go && (S.t -= dt) < 0) { S.t = S.on ? 0.95 : 0.62; sfx.paddle(); } if (S.on) { gain('energy', -dt * (go ? 0.09 : 0.02)); gain('fun', dt * 0.12); gain('clean', dt * 0.1); }
    if (S.far && (S.told -= dt) < 0) { S.told = 8; say(S.far > 1 ? 'Far enough. Stay close to the boat.' : 'Far enough. Let us stay near the shore.', 3000); } S.far = 0; if (S.on && tired() && (S.t2 = (S.t2 || 0) - dt) < 0) { S.t2 = 20; say(S.base ? 'You are tired. Climb back into the boat and rest a little.' : 'You are tired. Swim back to the shore and rest a little.', 4000); } return S.y; };
  S.enter = (av, y) => { S.in = S.on = true; S.y = y; put(av, 1); }; S.leave = (av) => { put(av, 0); S.in = S.on = false; S.y = 0; S.k = 1; SWIMMERS.value[0].z = 0; };   // from the boat, and back into it
  // the partner, as told by the other phone
  S.mate = (av, T, dt) => { const q = SWIMMERS.value[1], y = T ? T.y || 0 : 0, w = T && y < -0.02 && (isSea(T.x, T.z) || isLagoon(T.x, T.z)); if (!w) { q.z = 0; S.m = 0; if (av.pose === 'swim' || av.pose === 'tread') put(av, 0); return null; }
    const on = y <= SWIM_Y + 0.05, H = heightAt(T.x, T.z), go = T.sp > 0.05; S.m = on ? 1 : 0; if (on || av.pose === 'swim' || av.pose === 'tread') put(av, on ? 1 : 0, 0, 0, go); q.set(av.group.position.x, av.group.position.z, go ? 0.9 : 0.45); return on ? H - LINE : y; };
  return S;
}
