// The neighbours keep in mind what we did for them: they speak about it, wave to us on the street, and come by with something to eat.
import { dayKey, HOUR_MS } from './clock.js?v=309';
const TOLD = {
  food: ['That plate you brought us! My mother asked for the recipe, and then she asked again.', 'I still think of the food you brought. You even remembered that I like it hot.', 'Your plate is washed and waiting at my house. It will not come back empty, I promise.'],
  tea: ['It was so good to sit with you two. We should not wait so long next time.', 'After our tea I went home and laughed about your story all evening.', 'You always have time for people. That is worth more than sugar in the tea.'],
  help: ['I told everyone what you did for me. I hope you do not mind.', 'When I needed somebody, you came. I do not forget that.', 'My family remembers you two in every dua.'],
  post: ['The parcel you brought was from my cousin. The whole house was happy that day!', 'You carried my parcel all the way in the sun. Thank you again.'],
  birthday: ['You were the first one to think of my birthday. I kept the wrapper!', 'My birthday snack from you was the best one. Do not tell my sister.'],
};
const WAVE = { food: ['There they are, the best cooks of the street!', 'Salaam! That food, Masha Allah!'], tea: ['Salaam! Tea again soon?', 'Look who is here! How are you two?'], help: ['Salaam! There goes my helping hand!', 'God bless you both!'], post: ['Salaam, my postman!', 'Any parcel for me today?'], birthday: ['Salaam, my dear friends!', 'One year older, and still happy!'] };
const DISH = { Fati: ['a pot of chicken biryani', 2], Affu: ['warm paniyaram', 1], Yusuf: ['fish curry from this morning', 2], Jira: ['sweet kesari', 1], Hamza: ['dosa and coconut chutney', 1], Imran: ['mangoes and lemon rice', 1], Bilal: ['mutton curry that Fati made', 2], Farzu: ['a slightly crooked cake', 1] };
export function createKindness(c) {
  const L = c.life; L.kind = Array.isArray(L.kind) ? L.kind.filter((q) => q && typeof q.n === 'string' && TOLD[q.k]).slice(-40) : []; let seen = {}, wait = 6;
  const hours = (q) => (Date.now() - q.t) / HOUR_MS, last = (n) => L.kind.filter((q) => q.n === n).pop();
  // what we did: one entry per neighbour, kind and day
  function deed(n, k) { if (!TOLD[k] || !c.npcs().some((o) => o.n.name === n)) return; const d = dayKey(); if (L.kind.some((q) => q.n === n && q.k === k && q.d === d)) return; L.kind.push({ n, k, d, t: Date.now(), told: 0 }); if (L.kind.length > 40) L.kind.shift(); c.save(); }
  // said once in a conversation, some hours after it happened
  function told(n) { const q = L.kind.find((x) => x.n === n && !x.told && (hours(x) > 3 || window.__noWait)); if (!q) return ''; q.told = 1; const T = TOLD[q.k]; return T[Math.floor(q.t / 6e4) % T.length]; }
  // on the street: whoever we were good to waves and calls out, not more than once in twenty minutes each
  function update(dt) { wait -= dt; if (wait > 0) return; wait = 1.1; if (!c.free()) return; const S = c.state;
    for (const o of c.npcs()) { const p = o.av.group.position, q = last(o.n.name); if (!q || hours(q) > 24 * 14 || !o.av.group.visible || o.hold || o.act && o.act.pose === 'sleep') continue; const d = Math.hypot(p.x - S.x, p.z - S.z); if (d > 8 || d < 1.5 || Date.now() - (seen[o.n.name] || 0) < 20 * 6e4) continue;
      seen[o.n.name] = Date.now(); const T = WAVE[q.k]; c.wave(o, T[Math.floor(Date.now() / 6e4) % T.length]); wait = 8; return; } }
  // who comes to visit: first those we did something for; they bring food they cooked themselves
  const thankful = () => { const R = L.kind.filter((q) => !q.back && (hours(q) > 12 || window.__noWait)); return R.length ? R[R.length - 1] : null; };
  const dish = (n) => DISH[n] || ['something warm from the kitchen', 1];
  function returned(n) { L.kind.forEach((q) => { if (q.n === n) q.back = 1; }); }
  return { deed, told, update, thankful, dish, returned, last };
}
