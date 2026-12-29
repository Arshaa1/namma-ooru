// What there is to do each day: step-by-step jobs, one task for the two of us, neighbours who need help over several days, and our family goals.
// Everything happens at its real place: walk there, do the step, carry the thing to the next place. Nothing is lost if you stop in the middle.
import { mysteryBook, clueProp } from './mysteries.js?v=297';
import { hourNow, dayKey, dayNo, openInfo, clockText } from './clock.js?v=297';
import { createExplore } from './explore.js?v=297';
import { createWeekPlan } from './weekplan.js?v=297';

const SEA = ['sardine', 'mackerel', 'prawn', 'crab', 'seer', 'snapper', 'tuna'];
const FISH_NAME = { sardine: 'sardines', mackerel: 'mackerel', prawn: 'prawns', crab: 'crabs', seer: 'seer fish', snapper: 'red snapper', tuna: 'tuna' };
const TEAS = ['Strong tea, little sugar', 'Ginger tea', 'Cardamom tea', 'Tea without sugar', 'Hot milk with turmeric'];
const nextDay = () => new Date(Date.parse(dayKey()) + 86400000).toISOString().slice(0, 10);

export function createTasks(c) {
  const L = c.life; L.co = L.co && typeof L.co === 'object' ? L.co : {}; L.story = L.story || { cur: null, done: {} }; L.perk = L.perk || {}; L.rel = L.rel || {};
  const runs = () => L.runs && L.runs.d === dayKey() ? L.runs : (L.runs = { d: dayKey(), tea: 0, parcel: 0, order: 0 });
  const rnd = (n) => Math.floor(Math.random() * n), pay = (n) => { L.coins += Math.round(n); };
  // ---- places ----
  const lm = (id) => { const s = c.VILLAGE.lm[id]; return s ? { x: s.spot[0], z: s.spot[1] } : null; };
  const door = (n) => { const h = c.NEIGHBORS.find((q) => q.name === n); return h && { x: h.door.x, z: h.door.z }; };
  const nb = (n) => c.npcPos(n), beach = (x, back = 6) => ({ x, z: c.coastZ(x) - back });
  const spot = (k) => ({ get x() { return c.spots()[k].x; }, get z() { return c.spots()[k].z; } }), KITCHEN = spot('kitchen'), HALLFLOOR = spot('floor'), SINK = spot('sink');
  const inKitchen = { at: () => KITCHEN, r: 1.7, home: true };
  // the front of the tea shop, in its own frame (x along the counter, z out to the street)
  const shopAt = (lx, lz) => { const P = c.LANDMARKS.poohari, s = Math.sin(P.ry), k = Math.cos(P.ry); return { x: P.x + lx * k + lz * s, z: P.z - lx * s + lz * k }; };

  // ================= jobs =================
  const teaStep = (k) => [
    { t: (d) => 'Ask customer ' + (k + 1) + ' of 3 what they want', at: () => cust[k] && cust[k].p, r: 2.1, btn: 'Take the order', run(d, next) { c.speak(cust[k].av.group, TEAS[d.o[k]] + ', please.', 7000); c.say('Order: ' + TEAS[d.o[k]] + '. Go to the counter and make it.', 4500); next(); } },
    { t: () => 'Make the tea at the counter', at: () => shopAt(0.4, 2.5), r: 2, btn: 'Make the tea', run(d, next) {
      const pick = (i) => c.startBusy(['Pouring the tea', 'Crushing ginger', 'Adding cardamom', 'Pouring the tea', 'Warming milk'][i], 5, { pose: 'cook', tick(dt) { if (Math.random() < dt * 5) c.steam(c.state.x, 1.2, c.state.z); }, onEnd() { d.made = i; next(); } });
      c.showDialog('What did the customer ask for?', [...TEAS.map((t, i) => ({ label: t, fn: () => pick(i) })), { label: 'Ask again', fn() { c.speak(cust[k].av.group, TEAS[d.o[k]] + ', please.', 7000); } }]); } },
    { t: () => 'Carry the glass to the customer', at: () => cust[k] && cust[k].p, r: 2.1, btn: 'Serve the tea', hold: 'tray', run(d, next) {
      const ok = d.made === d.o[k], tip = ok ? 2 + rnd(4) : 0; d.sum += 10 + tip; if (ok) d.right++;
      c.speak(cust[k].av.group, ok ? ['Ah, perfect. Thank you!', 'Just how I like it!', 'This tea wakes me up. Keep the change.'][k] : 'Hmm, not what I asked for, but tea is tea!', 5000); cust[k].av.setPose('sit'); next(); } },
  ];
  const JOBS = {
    tea: { name: "Tea shop at Poohari's Kadai", icon: '☕', max: 2, steps: [...teaStep(0), ...teaStep(1), ...teaStep(2),
      { t: () => 'Go back to Poohari for your pay', at: () => shopAt(0.4, 2.5), r: 2, btn: 'Take your pay', run(d, next) { next(); } }],
      start: () => ({ o: [rnd(5), rnd(5), rnd(5)], right: 0, sum: 0, seed: rnd(1e6) }),
      end(d) { pay(d.sum); c.gain('energy', -10); c.gain('fun', 4); return 'Poohari pays you ₹' + d.sum + (d.right === 3 ? '. "Every order right! Come again."' : '. "Good work."'); } },
    parcel: { name: 'Deliver the post', icon: '📦', max: 2,
      steps: [{ t: (d) => 'Deliver the parcel for ' + d.to[d.k].n, at: (d) => d.to[d.k], r: 2.8, btn: (d) => 'Hand over the parcel to ' + d.to[d.k].n, hold: 'parcel', run(d, next) {
        const T = d.to[d.k]; c.startBusy('Knocking at the door', 2.5, { onEnd() { d.sum += T.c; c.deed(T.n, 'post'); if (L.rel[T.n] !== undefined) L.rel[T.n] = Math.min(100, L.rel[T.n] + 2); d.k++; c.say(T.n + ': "' + ['Thank you! I was waiting for this.', 'So quick! God bless you.', 'Ah, from my son abroad. Thank you!'][d.k % 3] + '"', 4000); if (d.k < d.to.length) { c.saveLife(); refresh(); } else { d.k = d.to.length - 1; next(); } } }); } }],
      start() {
        const P = lm('post'), all = [...c.NEIGHBORS.map((n) => ({ n: n.name, x: n.door.x, z: n.door.z })), ...['library', 'hotel', 'bank', 'rifa', 'sabari', 'azar', 'nanban', 'arRahman', 'staar'].map((id) => ({ n: c.LANDMARKS[id].name, ...lm(id) }))].filter((q) => q.x !== undefined);
        const near = all.map((q) => ({ n: q.n, x: q.x, z: q.z, d: Math.hypot(q.x - P.x, q.z - P.z) })).filter((q) => q.d < 160 && q.d > 14), to = []; while (to.length < 3 && near.length) to.push(near.splice(rnd(near.length), 1)[0]);
        to.sort((a, b) => a.d - b.d); to.forEach((q) => { q.c = Math.round(9 + q.d * 0.1); }); return { to, k: 0, sum: 0 }; },
      end(d) { pay(d.sum); c.gain('energy', -10); return 'All three delivered. The postmaster sends your pay: ₹' + d.sum; } },
  };
  // ---- the customers at the tea shop are real people sitting on the benches while the job runs ----
  let cust = [], custSeed = 0;
  const SEATS = [[-3.1, 3.3], [-1.8, 3.3], [3.15, 3.5]];
  function syncCust() {
    const j = L.job && L.job.id === 'tea' ? L.job : null, P = c.LANDMARKS.poohari, far = Math.hypot(P.x - c.state.x, P.z - c.state.z) > 60;
    if (j && (!cust.length || custSeed !== j.d.seed)) { clearCust(); custSeed = j.d.seed; const r = c.mulberry(j.d.seed); cust = SEATS.map((s, k) => { const p = shopAt(...s), av = c.makeAvatar(c.randomPerson(r, k === 1 ? 'elder' : 'adult', 'm'), null, 'Customer'); av.group.position.set(p.x, 0, p.z); av.group.rotation.y = P.ry; av.setPose('sit'); c.scene.add(av.group); return { av, p }; }); }
    else if (!j && cust.length && far) clearCust();
  }
  function clearCust() { cust.forEach((q) => c.scene.remove(q.av.group)); cust = []; }

  // ================= neighbours who need help: small stories over a few days =================
  const carry = (t, at, hold, btn, extra = {}) => Object.assign({ t: () => t, at, r: 2.8, btn, hold }, extra);
  const buy = (t, id, item, price) => ({ t: () => t, at: () => lm(id), r: 3.2, shop: id, btn: 'Buy ' + item + ' · ₹' + price, need: () => L.coins < price ? 'You need ₹' + price + ' for this. Earn a little first.' : null, done() { pay(-price); } });
  const work = (t, at, btn, name, secs, pose, extra = {}) => Object.assign({ t: () => t, at, r: 3, btn, busy: [name, secs, pose] }, extra);
  const meet = (t, who, btn, line, extra = {}) => Object.assign({ t: () => t, at: () => nb(who), r: 3, who, btn, tell: [who, line] }, extra);
  const LITTER = () => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ k: i, ...beach(196 + i * 4.6, 4 + (i * 7 % 5) * 1.4) }));
  const STORIES = {
    net: { who: 'Yusuf', f: 0, title: 'The torn net', ask: 'My net tore on the rocks last night, and I cannot go to sea without it. Could you help me mend it?', perk: 'The Sangam pays you 10% more for fish', key: 'fish', coins: 40, steps: [
      buy('Buy strong nylon thread at Rifa Fancy Store', 'rifa', 'nylon thread', 10),
      meet('Bring the thread to Yusuf', 'Yusuf', 'Give the thread', 'Just the right thickness! Now sit, I will show you the knot my grandfather used.'),
      work('Mend the net together with Yusuf', () => nb('Yusuf'), 'Mend the net', 'Mending the net', 10, 'sew', { night: true, after: 'The net is whole again. Yusuf will try it at dawn. Meet him at the jetty tomorrow.' }),
      work('Help pull the net in at the jetty', () => ({ x: c.LANDMARKS.jetty.x, z: c.LANDMARKS.jetty.z - 2 }), 'Pull in the net', 'Pulling in the net', 8, 'bend', { need: () => c.room() < 3 ? 'Make space for 3 fish in your bag first.' : null, done() { c.bagAdd('seer', 1); c.bagAdd('mackerel', 2); } }) ],
      end: 'Look at this catch! You saved my season. I told the Sangam: these two are family. They will pay you better from now on.' },
    beach: { who: 'Farzu', f: 0, title: 'A clean beach', ask: 'People leave rubbish on our beach, and the turtles come there! Will you help me clean it? Please?', perk: 'A painted board on the beach, made by you', key: 'board', coins: 25, steps: [
      { t: (d) => 'Pick up the litter on the beach (' + bits(d.got) + '/8)', many: LITTER, r: 2.2, btn: 'Pick up the litter', busy: ['Picking up litter', 1.6, 'squat'], hold: 'sack' },
      carry('Carry the sack to the village office', () => lm('panchayat'), 'sack', 'Hand in the rubbish', { night: true, after: 'The village office is grateful. Farzu wants to paint a board tomorrow.' }),
      work('Paint a board with Farzu at the beach', () => beach(206, 9), 'Paint the board', 'Painting the board', 9, 'cook') ],
      end: 'It looks so nice! Now everyone will know. You are my best grown-up friends!' },
    bench: { who: 'Affu', f: 15, title: 'Tea by the water', ask: 'I dream of a bench by the sea where people can drink tea and watch the boats. Will you help me make it real?', perk: 'A bench by the sea, and one free tea a day at the tea shop', key: 'tea', coins: 30, steps: [
      { t: () => 'Bring 3 firewood to Bilal (find it in the forest)', at: () => nb('Bilal'), r: 3, who: 'Bilal', btn: 'Give 3 wood', need: () => c.have('wood') < 3 ? 'You need 3 pieces of wood in your bag. Dry wood lies in the forest across the bridge.' : null, done() { c.take('wood', 3); }, tell: ['Bilal', 'Good dry wood! For Affu? Then it must be my best bench. Come tomorrow.'], night: true },
      meet('Collect the bench from Bilal', 'Bilal', 'Lift the bench', 'Careful, it is heavier than it looks. Sea air will not hurt it, I oiled it twice.'),
      carry('Carry the bench to the beach', () => beach(200, 9), 'bench', 'Set the bench down') ],
      end: 'Our bench! Come, sit. The first glass is for you, and there will always be one more at the tea shop.' },
    aunty: { who: 'Fati', f: 10, title: 'Someone is ill', ask: 'My aunt is staying with me and she has a fever. When someone is ill, we all cook for them. Will you help?', perk: 'Fati taught you her cooking: more often an extra serving', key: 'cook', coins: 30, steps: [
      buy('Buy fever medicine at Staar Medicals', 'staar', 'medicine', 12),
      Object.assign(work('Cook soft rice porridge in our kitchen', () => KITCHEN, 'Cook the porridge', 'Cooking rice porridge', 7, 'cook'), { home: true, r: 1.7 }),
      carry("Take the food and medicine to Fati's house", () => door('Fati'), 'pot', 'Knock and hand it over', { night: true, after: 'Her aunt ate a little and slept. Look in again tomorrow.' }),
      meet('Ask Fati how her aunt is', 'Fati', 'Ask about her aunt', 'She got up this morning and asked who made that porridge! She sends you all her duas.') ],
      end: 'You came without being asked twice. Come, I will teach you how my mother cooked, so nobody at your table goes hungry.' },
    school: { who: 'Hamza', f: 15, title: 'The evening class', ask: 'I want to start an evening class for adults who never went to school. I need books, students, and a brave first guest. Will you help?', perk: 'The school pays you more for helping', key: 'school', coins: 40, steps: [
      { t: () => 'Collect old books from the library', at: () => lm('library'), r: 3.2, shop: 'library', btn: 'Collect the books' },
      carry('Carry the books to the primary school', () => lm('primary'), 'books', 'Put the books on the shelf'),
      { t: (d) => 'Invite Yusuf, Affu and Imran (' + bits(d.got) + '/3)', many: () => ['Yusuf', 'Affu', 'Imran'].map((n, k) => ({ k, n, ...nb(n) })), r: 3, btn: (d, p) => 'Invite ' + p.n, one(d, p) { c.say(p.n + ': "' + ['Me, at a desk? At my age? Ha! I will come.', 'I always wanted to read my own letters.', 'Only if there is no homework!'][p.k] + '"', 4500); }, night: true, after: 'All three said yes. The first class is tomorrow.' },
      work('Help with the first class at the primary school', () => lm('primary'), 'Start the class', 'Helping with the first class', 10, 'talk') ],
      end: 'Did you see Yusuf write his own name? He looked at it for a whole minute. We did that. You did that.' },
    kids: { who: 'Imran', f: 15, title: 'Cricket for the street', ask: 'The children play cricket with a stone and a stick. I want to give them a proper game this week. Are you in?', perk: 'Imran gives you seeds at half price', key: 'seed', coins: 30, steps: [
      buy('Buy a tennis ball and tape at Rifa Fancy Store', 'rifa', 'a ball and tape', 15),
      meet('Ask Bilal to make three stumps', 'Bilal', 'Ask for stumps', 'Stumps for the children? No charge. Tell them to hit straight.', { night: true, after: 'Bilal will have them ready by tomorrow.' }),
      { t: () => 'Set up the pitch at the cricket ground', at: () => c.VILLAGE.cricket.spot, r: 3.6, btn: 'Set up the pitch', busy: ['Setting up the pitch', 8, 'bend'], hold: 'sack' } ],
      end: 'Little Rafi hit a four and ran the wrong way! They will talk about it for a month. Come to me for seeds, half price for you.' },
    wedding: { who: 'Jira', f: 25, title: 'A wedding in the street', ask: 'My niece is getting married! There is cloth to choose, cards to give and a hall to dress. I cannot do it alone.', perk: 'Everyone in the street trusts you more', key: 'street', coins: 60, steps: [
      { t: () => 'Choose the wedding cloth at AK Fatima Collection', at: () => lm('akFatima'), r: 3.2, shop: 'akFatima', btn: 'Choose the cloth', run(d, next) { c.showDialog('Which cloth for the bride?', ['Deep red with gold', 'Emerald green', 'Ivory with pearls'].map((t, i) => ({ label: t, cls: i ? '' : 'primary', fn() { d.cloth = t; next(); } }))); } },
      carry('Bring the cloth to Jira', () => nb('Jira'), 'cloth', 'Show the cloth', { who: 'Jira', tell: (d) => ['Jira', (d.cloth || 'This one') + '... oh, she will cry when she sees it. I will start stitching tonight.'] }),
      { t: (d) => 'Give the wedding cards (' + bits(d.got) + '/4)', many: () => ['Imran', 'Hamza', 'Affu', 'Yusuf'].map((n, k) => ({ k, n, ...nb(n) })), r: 3, btn: (d, p) => 'Give the card to ' + p.n, one(d, p) { c.say(p.n + ': "' + ['Mashallah! I will bring mangoes.', 'I will recite something beautiful.', 'Tea for everyone, that is my gift.', 'Fresh fish for the feast!'][p.k] + '"', 4000); }, night: true, after: 'All the cards are out. Tomorrow the Chathiram must be dressed.' },
      work('Hang flowers and cloth at the Chathiram', () => lm('chathiram'), 'Decorate the hall', 'Decorating the hall', 10, 'cook', { night: true, after: 'The hall looks wonderful. The wedding is tomorrow!' }),
      work('Go to the wedding at the Chathiram', () => lm('chathiram'), 'Join the wedding feast', 'At the wedding feast', 12, 'eat', { feast: true, done() { c.gain('food', 60); c.gain('fun', 25); c.gain('love', 12); } }) ],
      end: 'She wore your cloth, and everyone asked who chose it. You are not neighbours any more. You are family.', after() { c.NEIGHBORS.forEach((n) => { L.rel[n.name] = Math.min(100, (L.rel[n.name] || 0) + 6); }); } },
    gift: { who: 'Bilal', f: 20, title: 'A quiet gift', ask: 'It is our anniversary soon, and Fati always says she needs nothing. I carved a box for her. Will you help me fill it? Tell nobody!', perk: 'Bilal makes your furniture 10% cheaper', key: 'wood', coins: 30, steps: [
      buy('Buy glass bangles at Rifa Fancy Store', 'rifa', 'glass bangles', 15),
      work('Pick fresh jasmine at Jasmine Garden', () => lm('garden'), 'Pick jasmine', 'Picking jasmine', 6, 'bend'),
      carry('Bring the jasmine and bangles to Bilal', () => nb('Bilal'), 'flowers', 'Give them to Bilal', { who: 'Bilal', tell: ['Bilal', 'The green ones... her favourite. How did you know? Come tomorrow, I must tell you what she says.'], night: true }),
      meet('Ask Bilal how it went', 'Bilal', 'Ask how it went', 'She said I should not have. She has not taken them off since.') ],
      end: 'If you ever need a table, a bed, anything of wood: come to me first. Friends do not pay the full price.' },
  };
  const bits = (n) => { let k = 0; for (n = n | 0; n; n &= n - 1) k++; return k; };

  // ================= one task a day for the two of us. The day decides which, so both phones have the same one =================
  const CO = {
    curry: { t: 'Fish curry for two', d: 'One brings the fish, the other cooks.', a: 'Bring 2 fish to our kitchen', b: 'Cook the fish curry', dep: 1,
      A: [Object.assign({ t: () => 'Bring 2 fish to our kitchen', btn: 'Put 2 fish in the kitchen', need: () => SEA.reduce((n, k) => n + c.have(k), 0) < 2 ? 'You need 2 fish. Catch some at the jetty.' : null, done() { let n = 2; SEA.forEach((k) => { const q = Math.min(n, c.have(k)); if (q) { c.take(k, q); n -= q; } }); } }, inKitchen)],
      B: [Object.assign({ t: () => 'Cook the curry in our kitchen', btn: 'Cook the fish curry', busy: ['Cooking fish curry', 8, 'cook'], done() { L.meals += 2; } }, inKitchen)], end: 'The whole house smells of curry. Two plates are waiting at home.' },
    garland: { t: 'Jasmine for our door', d: 'One picks flowers, the other strings and hangs them.', a: 'Pick jasmine at Jasmine Garden', b: 'String it and hang it at our door', dep: 1,
      A: [work('Pick jasmine at Jasmine Garden', () => lm('garden'), 'Pick jasmine', 'Picking jasmine', 6, 'bend')], B: [work('String the garland and hang it at our door', () => c.homeDoor(), 'Hang the garland', 'Hanging the garland', 7, 'cook')], end: 'Our door smells of jasmine. Everyone who passes will smile.' },
    sunset: { t: 'Tea by the sea', d: 'One brings the mat, the other brings the tea.', a: 'Carry the mat from home to the Sunset Bench', b: "Carry two teas from Poohari's to the Sunset Bench",
      A: [Object.assign({ t: () => 'Take the mat from home', btn: 'Roll up the mat', at: () => HALLFLOOR, r: 3, home: true }), carry('Carry the mat to the Sunset Bench', () => lm('sunsetBench'), 'mat', 'Spread the mat')],
      B: [Object.assign(buy("Buy two teas at Poohari's", 'poohari', 'two teas', 12)), carry('Carry the tea to the Sunset Bench', () => lm('sunsetBench'), 'tea2', 'Set the tea down')], end: 'Mat, tea and the sea. This is what the day was for.' },
    farm: { t: 'A day on the farm', d: 'One waters, the other weeds.', a: 'Water all the beds', b: 'Pull the weeds',
      A: [{ t: (d) => 'Water the beds on our farm (' + bits(d.got) + '/3)', many: () => c.beds(0), r: 3.6, btn: 'Water this bed', busy: ['Watering', 3, 'sweep'], hold: 'bucket' }], B: [{ t: (d) => 'Pull weeds on our farm (' + bits(d.got) + '/3)', many: () => c.beds(3), r: 3.6, btn: 'Pull the weeds', busy: ['Weeding', 3, 'squat'] }],
      end: 'Straight rows and wet earth. The crops grew ahead by a good step.', after() { c.boostFarm(); } },
    house: { t: 'A clean house', d: 'One sweeps, the other washes the clothes.', a: 'Sweep the hall at home', b: 'Wash the clothes at home',
      A: [{ t: () => 'Sweep the hall at home', at: () => HALLFLOOR, r: 3, home: true, btn: 'Sweep the floor', busy: ['Sweeping the floor', 8, 'sweep'], tool: 'broom' }], B: [{ t: () => 'Wash the clothes at the sink', at: () => SINK, r: 1.7, home: true, btn: 'Wash the clothes', busy: ['Washing clothes', 8, 'wash'] }], end: 'Clean floors, clean clothes and sun through the window.' },
    dates: { t: 'Dates for the masjid', d: 'One brings dates, the other fills the water pots.', a: 'Bring dates to Masjid Rahman', b: 'Fill the water pots at Masjid Rahman',
      A: [buy('Buy a box of dates at AQSA Super Market', 'aqsa', 'a box of dates', 15), carry('Bring the dates to Masjid Rahman', () => lm('masjidRahman'), 'parcel', 'Give the dates')], B: [{ t: () => 'Fill the water pots at Masjid Rahman', at: () => lm('wudu') || lm('masjidRahman'), r: 3, btn: 'Fill the water pots', busy: ['Filling the water pots', 7, 'bend'], hold: 'bucket' }], end: 'Travellers and children will drink and eat because of you two.' },
    tiffin: { t: 'Lunch for an elder', d: 'One cooks, the other carries it.', a: 'Cook and pack a lunch at home', b: 'Carry the lunch to the Chathiram', dep: 1,
      A: [Object.assign({ t: () => 'Cook and pack a lunch at home', btn: 'Cook and pack a lunch', busy: ['Packing a lunch', 7, 'cook'] }, inKitchen)], B: [Object.assign({ t: () => 'Take the lunch box from our kitchen', btn: 'Take the lunch box' }, inKitchen), carry('Carry the lunch to the old man at the Chathiram', () => lm('chathiram'), 'tiffin', 'Give him the lunch')], end: 'He ate slowly and said it tasted like his mother\'s cooking.' },
  };
  const CO_IDS = Object.keys(CO), dayCo = (day) => CO_IDS[Math.floor(Date.parse(day) / 86400000) % CO_IDS.length], prevDay = () => new Date(Date.parse(dayKey()) - 86400000).toISOString().slice(0, 10);
  function coOf(day) { return L.co[day] || (L.co[day] = { id: dayCo(day), a: 0, b: 0, done: 0 }); }   // a, b: 0 open, 1 done by me, 2 done by my partner
  function coList() { const t = dayKey(), y = prevDay(); Object.keys(L.co).forEach((k) => { if (k !== t && k !== y) delete L.co[k]; }); const out = [[t, coOf(t)]], o = L.co[y]; if (o && !o.done && (o.a || o.b)) out.unshift([y, o]); return out; }
  function coSend(day) { const o = L.co[day]; if (o) c.net.sendAct({ k: 'co', day, a: o.a ? 1 : 0, b: o.b ? 1 : 0 }); }
  function coMerge(day, a, b, quiet) {
    if (!/^\d{4}-\d\d-\d\d$/.test(day) || (day !== dayKey() && day !== prevDay())) return false; const o = coOf(day); let news = 0; const T = CO[o.id];
    if (a && !o.a) { o.a = 2; news = 'a'; } if (b && !o.b) { o.b = 2; news = 'b'; } if (!news) return false; if (L.coPart && L.coPart.day === day && o[L.coPart.p]) L.coPart = null;
    c.saveLife(); refresh(); coCheck(day); if (!o.done && !quiet) c.say('💞 ' + c.partnerName() + ' did their part: ' + T[news] + '. Your turn!', 7000); return true;
  }
  function coCheck(day) {
    const o = L.co[day], T = CO[o.id]; if (!o || o.done || !o.a || !o.b) return; o.done = 1; const both = (o.a === 2) !== (o.b === 2); pay(25); c.gain('love', both ? 24 : 12); c.gain('fun', 10); if (T.after) T.after(); L.coDone = (L.coDone || 0) + 1;
    c.diary((both ? 'Together: ' : 'Done: ') + T.t); c.saveLife(); c.hearts(); c.showDialog('💞 ' + T.t + '\n\n' + T.end + '\n' + (both ? 'You did it together, each with your own part.' : 'You did both parts yourself this time.') + '\n+₹25 for the household', [{ label: 'Lovely', cls: 'primary' }]);
  }
  function takePart(day, p) { const o = coOf(day), T = CO[o.id]; if (p === 'b' && T.dep && !o.a) return c.say('First: ' + T.a, 4000); L.coPart = { day, p, i: 0, d: {} }; c.saveLife(); refresh(); point(coRun()); }
  const coRun = () => { const q = L.coPart; if (!q || !L.co[q.day] || L.co[q.day].done) return null; const T = CO[L.co[q.day].id]; return { kind: 'co', r: q, steps: T[q.p === 'a' ? 'A' : 'B'], title: T.t, icon: '💞', key: 'co' }; };
  // a link carries my part to the other phone when we are not online together. It holds only the date and which part is done.
  function shareCo(day) { const o = L.co[day], url = location.origin + location.pathname + '#co=' + day + '.' + (o.a ? 1 : 0) + '.' + (o.b ? 1 : 0), text = 'I did my part of "' + CO[o.id].t + '" in Namma Ooru. Your turn! 💞';
    if (navigator.share) navigator.share({ text, url }).catch(() => {}); else if (navigator.clipboard) navigator.clipboard.writeText(text + ' ' + url).then(() => c.say('Message copied. Paste it in your chat.', 4000), () => c.say(url, 9000)); }
  function readLink() { const m = /^#co=(\d{4}-\d\d-\d\d)\.([01])\.([01])$/.exec(location.hash); if (!m) return; history.replaceState(null, '', location.pathname + location.search); setTimeout(() => { if (!coMerge(m[1], +m[2], +m[3])) c.say('That shared task is already up to date.', 3500); }, 3500); }

  // ================= Village Mysteries: two halves, one meeting place, one answer =================
  const MY = mysteryBook({ lm, nb, beach, hour: hourNow }), MY_IDS = Object.keys(MY); L.my = L.my && typeof L.my === 'object' && L.my.done ? L.my : { done: {}, cur: null, part: null };
  // the next story opens the day after the last one was solved
  const myNext = () => { const last = Object.values(L.my.done).sort().pop(); return last && last >= dayKey() && !window.__noWait ? null : MY_IDS.find((k) => !L.my.done[k]) || null; };
  const myCur = () => { const m = L.my; if (m.cur && (!MY[m.cur.id] || m.done[m.cur.id])) m.cur = null; return m.cur; };
  const myNotes = (id, p) => MY[id][p].s.map((s) => s.note), mySteps = (id, p) => MY[id][p].s.map((s) => Object.assign({}, s, s.who ? { tell: [s.who, s.text] } : { run(d, next) { c.startBusy(s.prop ? 'Looking closely' : 'Asking around', 3, { pose: s.prop && s.prop !== 'umbrella' ? 'bend' : 'talk', onEnd() { c.showDialog('🔎 ' + s.note, [{ label: 'Remember it', cls: 'primary', fn: next }]); } }); } }));
  const myMask = () => MY_IDS.reduce((n, k, i) => n | (L.my.done[k] ? 1 << i : 0), 0);
  function mySend(pick) { const m = myCur(); c.net.sendAct({ k: 'my', done: myMask(), id: m ? m.id : '', a: m && m.a ? 1 : 0, b: m && m.b ? 1 : 0, v: Number.isInteger(pick) ? pick : -1 }); }
  function myStart(id) { L.my.cur = { id, a: 0, b: 0 }; L.my.part = null; c.saveLife(); mySend(); }
  function myTake(p) { const m = myCur(); if (!m || m[p]) return; L.my.part = { p, i: 0, d: {} }; c.saveLife(); refresh(); point(myRun()); c.say('🔎 ' + stepOf(myRun()).t({}), 5000); }
  function myRun() { const m = myCur(); if (!m) return null; const M = MY[m.id]; if (m.a && m.b) return { kind: 'myst', r: L.my.meet || (L.my.meet = { i: 0, d: {} }), steps: [{ t: () => 'Meet at ' + M.meet + ' and put the clues together', at: M.at, r: 5, btn: 'Put the clues together', run: () => myTable() }], title: M.t, icon: '🔎', key: 'my' };
    const q = L.my.part; return q && !m[q.p] ? { kind: 'myst', r: q, steps: mySteps(m.id, q.p), title: M.t, icon: '🔎', key: 'my' } : null; }
  let myPick = -1, herPick = -1;
  // standing together, each phone shows only its own half: you have to tell each other. Alone, both halves are on the page.
  function myTable() { const m = myCur(); if (!m) return; const M = MY[m.id], side = c.together() && c.online() && ((m.a === 1) !== (m.b === 1)); const own = m.a === 1 ? 'a' : 'b', list = side ? myNotes(m.id, own) : [...myNotes(m.id, 'a'), ...myNotes(m.id, 'b')];
    c.showDialog('🔎 ' + M.t + '\n\n' + (side ? 'What you found. ' + c.partnerName() + ' knows the rest, so tell each other:' : 'What you know:') + '\n' + list.map((s) => '• ' + s).join('\n') + '\n\n' + M.q, [...M.o.map((o, i) => ({ label: o, fn: () => myAnswer(i, side) })), { label: 'Think a little longer' }]); }
  function myAnswer(i, side) { const m = myCur(); if (!m) return; if (side) { myPick = i; mySend(i); if (herPick < 0) return c.say('You chose. Waiting for ' + c.partnerName() + ' to choose too…', 7000); if (herPick !== i) { c.say(c.partnerName() + ' chose something else: "' + MY[m.id].o[herPick] + '". Talk about it and choose again.', 7000); myPick = herPick = -1; return; } }
    myPick = herPick = -1; const M = MY[m.id]; if (i !== M.ok) return c.showDialog('Hmm, that does not fit.\n\n' + M.hint, [{ label: 'Think again', cls: 'primary', fn: myTable }, { label: 'Later' }]); mySolve(m.id, side); }
  function mySolve(id, both) { if (L.my.done[id]) return; const M = MY[id]; L.my.done[id] = dayKey(); L.my.cur = L.my.part = L.my.meet = null; pay(M.coins); c.gain('fun', 20); c.gain('love', both ? 25 : 10); L.keep = L.keep || []; if (!L.keep.includes(id)) L.keep.push(id); c.diary((both ? 'Solved together: ' : 'Solved: ') + M.t); c.clearGuide(); c.saveLife(); c.drawNeeds(); refresh(); c.hearts(); mySend();
    c.showDialog(M.keep + ' ' + M.t + '\n\n' + M.end + '\n\n+₹' + M.coins + ' · a page in our diary', [{ label: both ? 'We did it together' : 'Beautiful', cls: 'primary' }]); }
  // what the other phone tells us: solved stories, finished halves and the chosen answer
  function myMerge(d) { if (!d || !Number.isInteger(d.done)) return; let ch = false; MY_IDS.forEach((k, i) => { if (d.done & (1 << i) && !L.my.done[k]) { const m = myCur(); if (m && m.id === k && myPick >= 0) return; L.my.done[k] = dayKey(); L.keep = L.keep || []; if (!L.keep.includes(k)) L.keep.push(k); pay(MY[k].coins); if (m && m.id === k) { L.my.cur = L.my.part = L.my.meet = null; c.clearGuide(); } c.diary('Solved by the two of us: ' + MY[k].t); c.say('🔎 ' + c.partnerName() + ' solved "' + MY[k].t + '". It is in your diary too.', 7000); ch = true; } });
    if (Object.hasOwn(MY, d.id) && !L.my.done[d.id]) { let m = myCur(); if (!m) { m = L.my.cur = { id: d.id, a: 0, b: 0 }; c.say('🔎 ' + c.partnerName() + ' started a mystery: ' + MY[d.id].t + '. See Today.', 7000); ch = true; }
      if (m.id === d.id) { for (const p of ['a', 'b']) if (d[p] && !m[p]) { m[p] = 2; if (L.my.part && L.my.part.p === p) L.my.part = null; ch = true; c.say('🔎 ' + c.partnerName() + ' found their half of the clues.' + (m.a && m.b ? ' Meet at ' + MY[m.id].meet + '!' : ''), 7000); }
        if (Number.isInteger(d.v) && d.v >= 0 && d.v < MY[m.id].o.length) { herPick = d.v; if (myPick >= 0) { const i = myPick; myAnswer(i, true); } else c.say(c.partnerName() + ' has chosen an answer. Put the clues together and choose yours.', 6000); } } }
    if (ch) { c.saveLife(); c.drawNeeds(); refresh(); } }
  function shareMy() { const m = myCur(); if (!m) return; const url = location.origin + location.pathname + '#my=' + MY_IDS.indexOf(m.id) + '.' + (m.a ? 1 : 0) + '.' + (m.b ? 1 : 0), text = 'I found my half of the clues for "' + MY[m.id].t + '" in Namma Ooru. Now yours! 🔎';
    if (navigator.share) navigator.share({ text, url }).catch(() => {}); else if (navigator.clipboard) navigator.clipboard.writeText(text + ' ' + url).then(() => c.say('Message copied. Paste it in your chat.', 4000), () => c.say(url, 9000)); }
  function readMy() { const m = /^#my=(\d{1,2})\.([01])\.([01])$/.exec(location.hash); if (!m || !MY_IDS[+m[1]]) return; history.replaceState(null, '', location.pathname + location.search); setTimeout(() => myMerge({ done: 0, id: MY_IDS[+m[1]], a: +m[2], b: +m[3], v: -1 }), 3500); }
  let propG = null, propK = ''; function clues() { const q = active().find((x) => x.kind === 'myst'), s = q && stepOf(q), p = s && s.prop && s.at(q.r.d), k = p ? L.my.cur.id + q.r.p + q.r.i : ''; if (k === propK) return; propK = k; if (propG) { c.scene.remove(propG); propG.traverse((o) => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } }); propG = null; } if (!p) return; propG = clueProp(c.THREE, s.prop); propG.position.set(p.x + 0.5, c.VILLAGE.groundY(p.x, p.z) + 0.02, p.z + 0.5); c.scene.add(propG); }

  // ================= the runner: whichever steps are active =================
  const jobRun = () => L.job && JOBS[L.job.id] ? { kind: 'job', r: L.job, steps: JOBS[L.job.id].steps, title: JOBS[L.job.id].name, icon: JOBS[L.job.id].icon, key: 'job' } : null;
  const storyRun = () => { const s = L.story.cur; return s && STORIES[s.id] ? { kind: 'story', r: s, steps: STORIES[s.id].steps, title: STORIES[s.id].who + ': ' + STORIES[s.id].title, icon: '🤝', key: 'story' } : null; };
  const waiting = (q) => q.r.wait && dayKey() < q.r.wait;
  const active = () => [jobRun(), coRun(), wk.run(), ex.run(), myRun(), storyRun()].filter(Boolean);
  const stepOf = (q) => q.steps[q.r.i];
  const points = (q, s) => s.many ? s.many(q.r.d).filter((p) => !((q.r.d.got | 0) & (1 << p.k))) : [s.at(q.r.d)].filter(Boolean);
  const label = (s, q, p) => typeof s.btn === 'function' ? s.btn(q.r.d, p) : s.btn;
  function near() {
    const home = c.where() === 'home', out = c.where() === 'out'; let best = null, bd = 1e9;
    for (const q of active()) { if (waiting(q)) continue; const s = stepOf(q); if (!s || (s.home ? !home : !out)) continue;
      for (const p of points(q, s)) { const d = Math.hypot(p.x - c.state.x, p.z - c.state.z); if (d < s.r && d < bd) { bd = d; best = { id: 'task', q, s, p, label: q.icon + ' ' + label(s, q, p) }; } } }
    return best;
  }
  function act(o) {
    const { q, s, p } = o, d = q.r.d; if (s.shop && !openInfo(s.shop).open) return c.showDialog('Closed right now\n\nIt opens ' + openInfo(s.shop).next + '.', [{ label: 'OK', cls: 'primary' }]);
    const why = s.need && s.need(d); if (why) return c.showDialog(q.title + '\n\n' + why, [{ label: 'OK', cls: 'primary' }]);
    if (s.run) return s.run(d, () => finish(q, s));
    const go = () => { if (s.many) { d.got = (d.got | 0) | (1 << p.k); if (s.one) s.one(d, p); if (points(q, s).length) { if (q.kind === 'week') wk.send(); c.saveLife(); refresh(); point(q, true); return; } } if (s.feast) c.feast(false); finish(q, s); };
    if (s.feast) c.feast(true); c.state.ry = Math.atan2(p.x - c.state.x, p.z - c.state.z) || c.state.ry;
    if (s.busy) { const stand = s.home && (s.busy[2] === 'cook' || s.busy[2] === 'wash'), K = s.busy[2] === 'cook' ? KITCHEN : SINK, H = s.busy[2] === 'cook' && stand && c.hob(), hob = H || { x: K.x, y: 0.95, z: K.z - 0.98 };
      // at the stove or the sink we stand right in front of it and look at it
      if (H) c.faceTo(H.sx, H.sz, Math.PI); else if (stand) c.faceTo(K.x, K.z - 0.42, Math.PI); if (stand && s.busy[2] === 'cook') c.showPot(hob, 1, 6);
      c.startBusy(s.busy[0], s.busy[1], { keep: !!s.hold, ground: s.ground, pose: s.busy[2], at: H ? [H.x, H.y, H.z] : undefined, prop: s.tool, tick: s.busy[2] === 'cook' && c.where() === 'home' ? (dt) => { if (Math.random() < dt * 5) c.steam(hob.x, hob.y + 0.2, hob.z); } : undefined, cleanup() { if (stand && s.busy[2] === 'cook') c.clearPot(); refresh(); if (s.feast) c.feast(false); }, onEnd: go }); } else go();
  }
  function finish(q, s) {
    if (q.kind === 'week' && (q.r.done || q.steps[q.r.i] !== s)) return refresh(); // the partner was quicker with the same step
    const d = q.r.d; if (s.done) s.done(d); q.r.i++; q.r.d.got = 0; const last = q.r.i >= q.steps.length; if (s.night) q.r.wait = window.__noWait ? null : nextDay();
    const cont = () => { if (last) return end(q); refresh(); if (s.after) c.showDialog(q.title + '\n\n' + s.after, [{ label: 'See you tomorrow', cls: 'primary' }]); else { point(q, true); const n = stepOf(q); if (n && q.kind !== 'job') c.say('Next: ' + n.t(d), 4500); } };
    if (q.kind === 'week') { q.r.d = { got: 0, url: d.url }; if (!last) wk.send(); }
    c.saveLife(); c.drawNeeds(); const T = typeof s.tell === 'function' ? s.tell(d) : s.tell; if (T) c.tell(T[0], T[1], cont); else cont();
  }
  function end(q) {
    if (q.kind === 'job') { const J = JOBS[L.job.id], txt = J.end(L.job.d); runs()[L.job.id]++; L.job = null; c.track('job'); L.stat = L.stat || {}; L.stat.helped = (L.stat.helped || 0) + 1; c.say(txt, 6500); c.clearGuide(); }
    else if (q.kind === 'myst') { const m = myCur(), p = L.my.part.p, o = p === 'a' ? 'b' : 'a', M = MY[m.id]; m[p] = 1; L.my.part = null; c.clearGuide(); mySend();
      c.showDialog('🔎 Your half of the clues is complete\n\n' + (m[o] ? 'Now meet at ' + M.meet + ' and put everything together.' : 'The other half is still missing: ' + M[o].d + '.\n' + (c.online() ? c.partnerName() + ' can go there now.' : 'Leave it for ' + c.partnerName() + ', or find it yourself.')), m[o] ? [{ label: 'Go there', cls: 'primary', fn: () => point(myRun()) }] : [...(c.online() ? [] : [{ label: 'Send a message about it', cls: 'primary', fn: shareMy }]), { label: 'I will find the other half too', fn: () => myTake(o) }, { label: 'Leave it', cls: c.online() ? 'primary' : '' }]); }
    else if (q.kind === 'week') wk.end();
    else if (q.kind === 'co') { const { day, p } = L.coPart, o = L.co[day]; o[p] = 1; L.coPart = null; c.clearGuide(); coSend(day); const T = CO[o.id];
      if (o.a && o.b) coCheck(day); else c.showDialog('💞 Your part is done\n\n' + T[p] + ' ✔\nStill to do: ' + T[p === 'a' ? 'b' : 'a'] + '\n\n' + (c.online() ? c.partnerName() + ' can see it now.' : 'Leave it for ' + c.partnerName() + ', or do it yourself.'), [...(c.online() ? [] : [{ label: 'Send a message with my part', cls: 'primary', fn: () => shareCo(day) }]), { label: 'I will do the rest too', fn: () => takePart(day, p === 'a' ? 'b' : 'a') }, { label: 'Leave it', cls: c.online() ? 'primary' : '' }]); }
    else { const S = STORIES[L.story.cur.id]; L.story.done[L.story.cur.id] = dayKey(); L.story.cur = null; L.perk[S.key] = 1; pay(S.coins); L.rel[S.who] = Math.min(100, (L.rel[S.who] || 0) + 15); c.deed(S.who, 'help'); if (S.after) S.after(); c.gain('fun', 15); c.gain('love', 6); c.diary('Helped ' + S.who + ': ' + S.title); c.clearGuide(); c.hearts(); showMarks();
      c.tell(S.who, S.end, () => c.showDialog('🤝 ' + S.title + '\n\n' + S.who + ' trusts you more now.\nThank-you gift: ₹' + S.coins + '\nFrom now on: ' + S.perk, [{ label: 'Alhamdulillah', cls: 'primary' }])); }
    c.saveLife(); c.drawNeeds(); refresh();
  }
  // the yellow arrow points to the next step
  function point(q, quiet) {
    if (!q || waiting(q)) return; const s = stepOf(q); if (!s) return; const name = s.t(q.r.d);
    if (s.home) { if (c.where() !== 'home') c.setGuide({ name: 'Home: ' + name, ...c.homeDoor(), quiet: true }); return; }
    const nearest = () => { const P = points(q, s); let b = null, bd = 1e9; P.forEach((p) => { const k = Math.hypot(p.x - c.state.x, p.z - c.state.z); if (k < bd) { bd = k; b = p; } }); return b; };
    const p = nearest(); if (!p || (quiet && Math.hypot(p.x - c.state.x, p.z - c.state.z) < 5)) return c.clearGuide(); c.setGuide(s.who || s.many ? { name, dynamic: nearest, quiet: true } : { name, x: p.x, z: p.z, quiet: true });
  }
  function refresh() { let t = null; if (c.where() !== 'guest' && c.where() !== 'hall') for (const q of active()) { const s = stepOf(q); if (s && s.hold && !waiting(q)) { t = s.hold; break; } } c.hold(t); syncCust(); litter(); clues(); }

  // ---- litter on the beach, and the things the stories leave behind ----
  let litG = null, markG = null;
  function litter() {
    const q = storyRun(), on = q && q.r.id === 'beach' && q.r.i === 0; if (!on) { if (litG) { c.scene.remove(litG); litG = null; } return; } const T = c.THREE;
    if (!litG) { litG = new T.Group(); litG.userData.live = true; const mk = [[new T.CylinderGeometry(0.035, 0.035, 0.22, 8), 0x9fd0e0], [new T.BoxGeometry(0.22, 0.03, 0.17), 0xe07040], [new T.SphereGeometry(0.11, 8, 6), 0xe8e8ee], [new T.CylinderGeometry(0.04, 0.05, 0.12, 8), 0xf4f4f4]];
      LITTER().forEach((p) => { const [g, col] = mk[p.k % 4], m = new T.Mesh(g, new T.MeshLambertMaterial({ color: col })); m.position.set(p.x, c.VILLAGE.groundY(p.x, p.z) + 0.06, p.z); m.rotation.set(1.4, p.k, 0.3); if (p.k % 4 === 2) m.scale.y = 0.4; m.userData.k = p.k; litG.add(m); }); c.scene.add(litG); }
    litG.children.forEach((m) => { m.visible = !((q.r.d.got | 0) & (1 << m.userData.k)); });
  }
  function showMarks() {
    const T = c.THREE; if (markG) c.scene.remove(markG); markG = new T.Group(); const wood = new T.MeshStandardMaterial({ color: 0x9a6a3c, roughness: 0.8 }), box = (w, h, d, x, y, z, par) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), wood); m.position.set(x, y, z); m.castShadow = true; par.add(m); };
    if (L.perk.board) { const p = beach(206, 9), g = new T.Group(), b = c.boardMesh('Keep our beach clean', 1.7, 0.6, { bg: '#1f6f8a', fg: '#fff8e0' }); b.position.y = 1.35; g.add(b); [-0.7, 0.7].forEach((x) => box(0.08, 1.65, 0.08, x, 0.82, -0.07, g)); g.position.set(p.x, c.VILLAGE.groundY(p.x, p.z), p.z); g.rotation.y = Math.PI; markG.add(g); }
    if (L.perk.tea) { const p = beach(200, 9), g = new T.Group(); box(1.7, 0.06, 0.42, 0, 0.46, 0, g); box(1.7, 0.34, 0.05, 0, 0.78, -0.2, g); [-0.7, 0.7].forEach((x) => { box(0.08, 0.46, 0.38, x, 0.23, 0, g); box(0.06, 0.5, 0.05, x, 0.7, -0.22, g); }); g.position.set(p.x, c.VILLAGE.groundY(p.x, p.z), p.z); markG.add(g); }
    c.scene.add(markG);
  }

  const ex = createExplore({ ...c, spotOf: { v_beach: { x: 185, z: 251 } }, refresh: () => refresh(), point: (q) => point(q), draw: () => draw(), save: c.saveLife });

  const wk = createWeekPlan(c, { lm, nb, door, beach, carry, buy, work, inKitchen, bits, pay, deed: (n, k) => c.deed(n, k), refresh: () => refresh(), point: (q) => point(q), done: (q, s) => finish(q, s) });

  // ================= starting things =================
  function startJob(id) {
    const J = JOBS[id]; if (L.job) return c.showDialog('You are already working\n\n' + jobRun().title + ': ' + stepOf(jobRun()).t(L.job.d), [{ label: 'Carry on', cls: 'primary', fn: () => point(jobRun()) }, { label: 'Leave that job', fn: quitJob }]);
    if (runs()[id] >= J.max) return c.say('That is enough of this work for today. Come back tomorrow.', 4000); if (L.energy < 15) return c.say('You are too tired. Rest first.', 3000);
    L.job = { id, i: 0, d: J.start() }; c.saveLife(); refresh(); point(jobRun()); c.say(J.icon + ' ' + stepOf(jobRun()).t(L.job.d), 5000);
  }
  function quitJob() { L.job = null; c.clearGuide(); c.saveLife(); refresh(); }
  const offer = (name) => { const id = Object.keys(STORIES).find((k) => STORIES[k].who === name); return id && !L.story.done[id] && !L.story.cur && (L.rel[name] || 0) >= STORIES[id].f ? id : null; };
  // the extra line in a conversation: offer help, or do this neighbour's step
  function chatHelp(name) {
    const id = offer(name); if (!id) return null; const S = STORIES[id];
    return { label: 'Is there anything we can help with?', line: S.ask, yes() { L.story.cur = { id, i: 0, d: {} }; c.saveLife(); refresh(); point(storyRun()); c.say('🤝 ' + S.title + ': ' + stepOf(storyRun()).t({}), 6000); } };
  }
  // fresh fish fetches the best price early in the morning; the hotel also wants something special each day
  const fishRate = () => { const h = hourNow(); return ((h >= 4 && h < 9) || h >= 19 || h < 2 ? 1.45 : h < 13 && h >= 9 ? 1.25 : 1.1) + (L.perk.fish ? 0.1 : 0); };
  const order = () => { const n = dayNo(), k = SEA[(n * 5 + 2) % 5]; return { k, n: 3, pay: c.price(k) * 6, open: !runs().order }; };
  function giveOrder() { const o = order(); if (c.have(o.k) < o.n) return c.say('The cook wants ' + o.n + ' ' + FISH_NAME[o.k] + '. You have ' + c.have(o.k) + '.', 4000); c.take(o.k, o.n); runs().order = 1; pay(o.pay); c.track('sell'); c.saveLife(); c.drawNeeds(); c.say('The cook at Hotel Sahina is happy: +₹' + o.pay, 4500); }

  // ================= family goals =================
  const has = (id) => (L.deeds || []).some((d) => d.id === id || (id === 'land' && /^land/.test(d.id))), friends = (v) => Object.values(L.rel).filter((x) => x >= v).length, helped = () => Object.keys(L.story.done).length;
  const GOALS = [
    { t: 'Get to know the street', d: 'Be friends with 3 neighbours', v: () => [friends(15), 3], c: 30 },
    { t: 'Good neighbours', d: 'Finish 2 neighbour stories', v: () => [helped(), 2], c: 50 },
    { t: 'Our upstairs room', d: 'Build it at the Village store, House', v: () => [L.houseTier >= 2 ? 1 : 0, 1], c: 80 },
    { t: 'A bigger farm', d: 'Buy a plot next to our farm', v: () => [has('land') ? 1 : 0, 1], c: 40 },
    { t: 'Our own boat', d: 'Buy it at the Property Office', v: () => [has('boat') ? 1 : 0, 1], c: 40 },
    { t: 'A second shop', d: 'Buy the second counter at the Property Office', v: () => [has('shop2') ? 1 : 0, 1], c: 60 },
    { t: 'Side by side', d: 'Finish 7 tasks for two', v: () => [L.coDone || 0, 7], c: 100 },
    { t: 'A feast for the whole village', d: 'After 5 stories: bring 10 meals to the Chathiram', v: () => [L.feastDone ? 10 : Math.min(9, L.feast || 0), 10], c: 0 },
  ];
  function checkGoals() { L.fam = L.fam || {}; GOALS.forEach((g, i) => { const [a, b] = g.v(); if (a >= b && !L.fam[i]) { L.fam[i] = dayKey(); pay(g.c); c.diary('Family goal reached: ' + g.t); c.saveLife(); c.say('🏡 Family goal reached: ' + g.t + (g.c ? ' · +₹' + g.c : ''), 6500); } }); }
  const feastOpen = () => helped() >= 5 && !L.feastDone;
  function feastMenu() { const n = L.feast || 0, bag = (L.bag.meals || 0);
    if (n < 10) return c.showDialog('A feast for the whole village\n\nMeals ready: ' + n + ' of 10\nCook at home, carry the meals here in your bag.', [{ label: bag ? 'Leave ' + Math.min(bag, 10 - n) + ' meals here' : 'No meals in your bag', cls: 'primary', fn() { const k = Math.min(bag, 10 - n); if (!k) return; L.feast = n + k; L.bag.meals -= k; if (!L.bag.meals) delete L.bag.meals; c.saveLife(); c.drawNeeds(); c.say('Meals ready for the feast: ' + L.feast + ' of 10', 4000); } }, { label: 'Later' }]);
    c.showDialog('Everything is ready!\n\nTen meals, clean mats and the whole street on its way.', [{ label: 'Start the feast', cls: 'primary', fn() { c.feast(true); c.startBusy('Feast with the whole village', 16, { pose: 'eat', prop: 'mdish7', cleanup: () => c.feast(false), onEnd() { L.feastDone = dayKey(); c.gain('food', 80); c.gain('fun', 40); c.gain('love', 30); c.NEIGHBORS.forEach((q) => { L.rel[q.name] = Math.min(100, (L.rel[q.name] || 0) + 10); }); c.diary('We fed the whole village at the Chathiram'); c.saveLife(); c.hearts(); checkGoals(); c.showDialog('The whole village ate together\n\nYusuf told his dolphin story again. Farzu fell asleep on a mat. Nobody wanted to go home.\nThis is your village now.', [{ label: 'Alhamdulillah', cls: 'primary' }]); } }); } }, { label: 'Not yet' }]); }

  // ================= the "Today" panel =================
  let tab = 'today'; const el = () => document.getElementById('day');
  function open(t) { tab = t || tab; el().classList.remove('hidden'); draw(); }
  const close = () => el().classList.add('hidden');
  function draw() {
    const E = el(), B = E.querySelector('.dbody'); B.innerHTML = ''; E.querySelectorAll('.dtab').forEach((b) => { b.classList.toggle('on', b.dataset.t === tab); b.onclick = () => { tab = b.dataset.t; draw(); }; }); E.querySelector('.dclose').onclick = close; E.querySelector('.dclock').textContent = clockText();
    const head = (t) => { const h = document.createElement('h3'); h.textContent = t; B.appendChild(h); };
    const row = (icon, title, sub, btns = [], cls = '') => { const r = document.createElement('div'); r.className = 'drow ' + cls; const i = document.createElement('span'); i.className = 'di'; i.textContent = icon; const m = document.createElement('div'); m.className = 'dm'; const b = document.createElement('b'), s = document.createElement('small'); b.textContent = title; s.textContent = sub; m.append(b, s); r.append(i, m); btns.filter(Boolean).forEach(([l, fn, p]) => { const q = document.createElement('button'); q.className = 'btn' + (p ? ' primary' : ''); q.textContent = l; q.onclick = fn; r.appendChild(q); }); B.appendChild(r); return r; };
    const show = (q) => () => { close(); point(q); }, guide = (name, p) => () => { close(); c.setGuide({ name, x: p.x, z: p.z }); };
    const shopRow = (icon, id, title, sub, left) => { const o = openInfo(id); row(icon, title, left < 1 ? 'Done for today' : (o.open ? sub : 'Opens ' + o.next), left > 0 ? [['Guide', guide(c.LANDMARKS[id === 'post' ? 'postOffice' : id].name, lm(id))]] : [], left < 1 ? 'ok' : o.open ? '' : 'dim'); };
    if (tab === 'today') {
      const now = active(); if (now.length) { head('Doing now'); now.forEach((q) => row(q.icon, q.title, waiting(q) ? 'Continues tomorrow' : stepOf(q).t(q.r.d), waiting(q) ? [] : [['Show way', show(q), 1], q.kind === 'job' && ['Leave', () => { quitJob(); draw(); }], q.kind === 'co' && ['Leave', () => { L.coPart = null; c.clearGuide(); c.saveLife(); refresh(); draw(); }], q.kind === 'visit' && ['Leave', () => { ex.stop(); draw(); }]], 'now')); }
      if (!ex.state.run) { head('A place to visit today'); ex.rows(row, close); } row('📖', 'Our places', ex.count() + ' of ' + ex.places.length + ' seen', [['Open', () => { tab = 'places'; draw(); }]], 'part');
      head('Our week together'); wk.rows(row, close);
      head('For the two of us');
      coList().forEach(([day, o]) => { const T = CO[o.id], who = (v) => v === 1 ? '✔ you' : v === 2 ? '✔ ' + c.partnerName() : ''; if (o.done) return row('💞', T.t, 'Done today. A new one comes tomorrow.', [], 'ok');
        row('💞', T.t + (day === dayKey() ? '' : ' (from yesterday)'), T.d + ' Do one part and leave the other, or do both.');
        for (const p of ['a', 'b']) { const mine = L.coPart && L.coPart.day === day && L.coPart.p === p; row(o[p] ? '✅' : p === 'a' ? '①' : '②', T[p], o[p] ? who(o[p]) : mine ? 'You are on it' : p === 'b' && T.dep && !o.a ? 'After the first part' : 'Free', o[p] || mine || (p === 'b' && T.dep && !o.a) ? [] : [['I will do it', () => { close(); takePart(day, p); }, 1]], 'part'); }
        if ((o.a || o.b) && !c.online()) row('✉️', 'Tell ' + c.partnerName(), 'Send a message with your part, so it shows on the other phone', [['Send', () => shareCo(day)]], 'part'); });
      head('Village Mysteries'); { const m = myCur(), nx = m ? null : myNext(), n = Object.keys(L.my.done).length;
        if (m) { const M = MY[m.id]; row('🔎', M.t, m.a && m.b ? 'Both halves found. Meet at ' + M.meet + '.' : 'Each finds one half of the clues. Then meet at ' + M.meet + '.', [['Story', () => c.showDialog('🔎 ' + M.t + '\n\n' + M.intro, [{ label: 'OK', cls: 'primary' }])], m.a && m.b && ['Show way', show(myRun()), 1]]);
          if (!(m.a && m.b)) for (const p of ['a', 'b']) { const mine = L.my.part && L.my.part.p === p; row(m[p] ? '✅' : p === 'a' ? '①' : '②', M[p].d, m[p] === 1 ? '✔ you' : m[p] ? '✔ ' + c.partnerName() : mine ? stepOf(myRun()).t({}) : 'Free', m[p] ? [] : mine ? [['Show way', show(myRun()), 1]] : [['I will do it', () => { close(); myTake(p); }, 1]], 'part'); }
          if ((m.a || m.b) && !c.online()) row('✉️', 'Tell ' + c.partnerName(), 'Send a message with your half, so it shows on the other phone', [['Send', shareMy]], 'part'); }
        else if (nx) row('🔎', MY[nx].t, MY[nx].from + ' needs you two', [['Listen', () => { close(); c.showDialog('🔎 ' + MY[nx].t + '\n\n' + MY[nx].intro + '\n\nThe clues are in two halves. Each of you finds one, then you meet and answer together. You can also do both alone.', [{ label: MY[nx].a.d, cls: 'primary', fn() { myStart(nx); myTake('a'); } }, { label: MY[nx].b.d, cls: 'primary', fn() { myStart(nx); myTake('b'); } }, { label: 'Another time' }]); }, 1]]);
        else row('🔎', n < MY_IDS.length ? 'A new mystery comes tomorrow' : 'Every mystery is solved', n + ' of ' + MY_IDS.length + ' solved', [], 'ok'); }
      head('Work and money'); const R = runs(), h = hourNow();
      shopRow('☕', 'poohari', "Serve at Poohari's Kadai", 'Take orders, make tea, serve · about ₹40 · ' + (2 - R.tea) + ' left', 2 - R.tea); shopRow('📦', 'post', 'Deliver parcels for the Post Office', '3 parcels · about ₹55 · ' + (2 - R.parcel) + ' rounds left', 2 - R.parcel);
      row('🐟', 'Catch fish, sell at the Sangam', (h >= 4 && h < 9 ? 'Best prices now, until 9 am' : h >= 19 || h < 2 ? 'Best prices now, until 2 am' : 'Best prices from 7 pm to 2 am and at dawn') + ' · now ×' + fishRate().toFixed(2), [['Guide', guide('Meenavar Sangam', lm('meenavar'))]]);
      { const o = order(); row('🍛', 'Hotel Sahina needs ' + o.n + ' ' + FISH_NAME[o.k], o.open ? 'Pays ₹' + o.pay + ' · you carry ' + c.have(o.k) : 'Delivered today', o.open ? [['Guide', guide('Hotel Sahina', lm('hotel'))]] : [], o.open ? '' : 'ok'); }
      row('🌱', 'Our farm', c.farmText(), [['Guide', guide('Our farm', { x: 264, z: 104 })]]); { const n = L.desk && L.desk.d === dayKey() ? L.desk.n : 0; row('💻', 'Desk work at home', n >= 2 ? 'Both shifts done' : (2 - n) + ' shifts left today', [], n >= 2 ? 'ok' : ''); }
      head('Small goals today'); c.goals().forEach((g) => row(g.done ? '✅' : '○', g.text, Math.min(g.n, g.have) + ' of ' + g.n + ' · ₹' + g.coins, [], g.done ? 'ok' : ''));
    } else if (tab === 'places') ex.page(B, close);
    else if (tab === 'street') {
      const cur = L.story.cur && STORIES[L.story.cur.id]; head('Our neighbours');
      c.NEIGHBORS.forEach((n) => { const id = Object.keys(STORIES).find((k) => STORIES[k].who === n.name), S = STORIES[id], v = Math.round(L.rel[n.name] || 0), done = id && L.story.done[id], mine = cur && cur.who === n.name;
        const sub = mine ? S.title + ': ' + (waiting(storyRun()) ? 'continues tomorrow' : stepOf(storyRun()).t(L.story.cur.d)) : done ? '✔ ' + S.perk : S && v >= S.f ? (cur ? 'Needs help. Finish the current story first' : 'Needs help. Go and talk') : 'Chat more to become closer';
        const r = row(done ? '💚' : mine ? '🤝' : S && v >= S.f && !cur ? '❗' : '🙂', n.name + ' · ' + c.level(v, n.name), sub, [mine && !waiting(storyRun()) ? ['Show way', show(storyRun()), 1] : ['Guide', () => { close(); c.setGuide({ name: n.name, dynamic: () => nb(n.name) }); }]]); const bar = document.createElement('i'); bar.className = 'dbar'; bar.innerHTML = '<b style="width:' + v + '%"></b>'; r.querySelector('.dm').appendChild(bar); });
    } else {
      head('Our family goals'); let next = true; GOALS.forEach((g, i) => { const [a, b] = g.v(), ok = a >= b; row(ok ? '✅' : next ? '👉' : '○', g.t, g.d + (ok ? '' : ' · ' + Math.min(a, b) + ' of ' + b), [], ok ? 'ok' : next ? 'now' : ''); if (!ok) next = false; });
      head('Badges'); const g = document.createElement('div'); g.className = 'dbadges'; c.badges().forEach((b) => { const s = document.createElement('span'); s.className = b.on ? 'on' : ''; s.textContent = (b.on ? '★ ' : '☆ ') + b.t; s.title = b.d; g.appendChild(s); }); B.appendChild(g);
    }
    B.scrollTop = 0;
  }
  let tk = 0;
  function update(dt) { ex.update(dt); wk.update(dt); cust.forEach((q) => { q.av.update(dt, 0); }); tk -= dt; if (tk > 0) return; tk = 1; syncCust(); checkGoals(); const q = active().find((x) => !waiting(x)), n = document.getElementById('dayBtn'); if (n) n.classList.toggle('dot', !!q || !coOf(dayKey()).done); }
  readLink(); readMy(); showMarks(); setTimeout(refresh, 1500);
  return { near, act, refresh, update, open, close, startJob, chatHelp, fishRate, order, giveOrder, FISH_NAME, coMerge, myMerge, visit: ex, week: wk,  my: { data: MY, start: myStart, take: myTake, table: myTable, answer: myAnswer, run: myRun, next: myNext }, hello() { coList().forEach(([d]) => coSend(d)); mySend(); ex.hello(); wk.hello(); }, feastOpen, feastMenu, freeTea: () => L.perk.tea && L.teaDay !== dayKey(), takeTea() { L.teaDay = dayKey(); }, runs, jobs: JOBS, stories: STORIES, co: CO, point, takePart, active, stepOf, state: () => ({ job: L.job, co: L.co, part: L.coPart, story: L.story }) };
}
