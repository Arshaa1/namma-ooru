// Flowers for the hair and fruit from our own garden: pick them, tie jasmine into a string, wear it for a day or give it.
export function createFlowers(c) { const L = c.life, D = 24 * 3600e3, P = () => c.profile.outfit;
  const NEED = 3, NAME = { 1: 'a string of jasmine', 2: 'a marigold' };
  function look() { c.saveProfile(); c.save(); c.rebuild(); c.send(); }
  function wear(n, from) { P().flo = n; L.floT = Date.now() + D; look(); c.gain('fun', 8); const cov = ['veil', 'hijab', 'khimar', 'ghutra', 'turban', 'cap', 'topi'].includes(P().head); c.say((from ? '💛 ' + from + ' put ' + NAME[n] + ' in your hair' : n === 1 ? 'The jasmine smells wonderful in your hair' : 'A bright marigold behind the ear') + (cov ? '. It shows when your head is not covered.' : '. It stays fresh until tomorrow.'), 4500); }
  const off = () => { P().flo = 0; L.floT = 0; look(); };
  const has = (k, s) => s === 'bag' ? L.bag[k] || 0 : c.homeGet(k), take = (k, s, n = 1) => { if (s === 'bag') { L.bag[k] -= n; if (L.bag[k] < 1) delete L.bag[k]; } else c.homeSet(k, c.homeGet(k) - n); c.save(); };
  // from the bag or the kitchen shelf. True when this thing is a flower and we have dealt with it
  function use(k, s) {
    if (k === 'jasmineb') { const n = has(k, s); if (n < NEED) { c.say('A string needs ' + NEED + ' handfuls of jasmine. You have ' + n + '.', 3500); return true; }
      c.startBusy('Tying the jasmine', 6, { pose: 'cook', y: c.state.y, onEnd() { if (has(k, s) < NEED) return; take(k, s, NEED); if (s === 'bag') L.bag.malli = (L.bag.malli || 0) + 1; else c.homeSet('malli', c.homeGet('malli') + 1); c.save(); string(s); } }); return true; }
    if (k === 'malli') { string(s); return true; } if (k === 'marigold') { ask(2, k, s); return true; } return false; }
  const string = (s) => ask(1, 'malli', s);
  function ask(n, k, s) { const m = c.mate(); c.showDialog((n === 1 ? '🤍 A string of fresh jasmine' : '🌼 A marigold') + '\n\nIt stays fresh for one day in the hair.', [{ label: 'Wear it in my hair', cls: 'primary', fn() { if (has(k, s) < 1) return; c.startBusy('Putting it in the hair', 3, { y: c.state.y, onEnd() { if (has(k, s) < 1) return; take(k, s); wear(n); } }); } }, ...(m ? [{ label: 'Put it in ' + m + '’s hair', cls: 'primary', fn() { if (has(k, s) < 1 || !c.mate()) return; c.startBusy('Putting it in the hair', 3, { y: c.state.y, onEnd() { if (has(k, s) < 1) return; take(k, s); c.act({ k: 'flo', n }); c.gain('love', 12); c.track('gift'); c.say('Now ' + m + ' wears ' + NAME[n] + '. It suits so well.', 3800); } }); } }] : []), { label: 'Keep it for later' }]); }
  // the mirror: put on what we have, or take it out
  function mirror() { const s = L.bag.malli ? 'bag' : c.homeGet('malli') > 0 ? 'home' : null; if (P().flo) return c.showDialog('🪞 You wear ' + NAME[P().flo] + '\n\nIt looks lovely.', [{ label: 'Leave it', cls: 'primary' }, { label: 'Take it out', fn: off }]); if (s) return string(s); c.say('Looking good!', 2200); }
  function check() { if (P().flo && !(L.floT > Date.now())) { off(); c.say('The flowers in your hair have dried. Fresh ones grow in the garden.', 3800); } }
  function onAct(d) { if (d.k !== 'flo') return false; if ((d.n === 1 || d.n === 2) && c.near()) { wear(d.n, c.partnerName()); c.gain('love', 12); } return true; }
  // ---- picking in our own garden: everything grows back in six hours
  const KIND = { jas: ['jasmineb', 3, 'Pick jasmine flowers', 'jasmine flowers'], mari: ['marigold', 3, 'Pick marigolds', 'marigolds'], ban: ['banana', 3, 'Pick ripe bananas', 'ripe bananas'], gua: ['guava', 3, 'Pick guavas', 'guavas'] }; L.pick = L.pick || {};
  const ripe = (key) => Date.now() - (L.pick[key] || 0) > 6 * 3600e3;
  function pick(key, y, x, z) { const [k, n, , t] = KIND[key.split('-')[0]]; if (!ripe(key)) return; if (Number.isFinite(x)) c.stepTo(x, z, /^(ban|gua)/.test(key) ? 0.75 : 0.62); c.startBusy('Picking ' + t, 4.5, { pose: /^ban/.test(key) ? 'pluck' : /^gua/.test(key) ? 'pickmid' : 'squat', y, onEnd() { const got = c.bagAdd(k, n); if (!got) return; L.pick[key] = Date.now(); c.save(); c.gain('fun', 4); c.say('+' + got + ' ' + t + (k === 'jasmineb' ? '. Open the bag to tie them into a string.' : k === 'marigold' ? '. Wear one, or give one.' : '. Eat them from your bag, or share them.'), 4200); } }); }
  setInterval(check, 30000); setTimeout(check, 4000);
  return { use, mirror, onAct, ripe, pick, label: (key) => KIND[key.split('-')[0]][2], wear, off };
}
