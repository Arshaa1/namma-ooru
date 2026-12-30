import { dayKey } from './clock.js?v=1001';
// Neighbour conversations: each neighbour has a personality, topics that unlock as the friendship grows, and replies you choose.
// Friendly and respectful: neighbours are neighbours, no flirting, no money.
const T = {
  Imran: { bio: 'friendly farmer who loves mangoes and cricket', topics: [
    { s: 'Salaam! My mango tree is full this year. Do you like mangoes?', r: [['I love them!', 'Then I will bring you some soon, inshaAllah!', 4], ['Not really, but I like the tree', 'Ha! Then come and sit under it, the shade is the best part.', 3], ['What is your favourite kind?', 'Banganapalli, no doubt. Sweet and juicy!', 4]] },
    { s: 'Did you try the new cricket ground? I scored a six last Friday!', r: [['Show me your shot!', 'Come to the ground, I will bowl you a few.', 4], ['I am more of a spectator', 'That is fine, we need someone to cheer!', 3], ['I will beat your score', 'Challenge accepted, my friend!', 4]] },
    { s: 'The backwater is so calm in the evening. I go there to think.', r: [['What do you think about?', 'My family, the harvest, and how lucky I am to live here.', 5], ['Can I join you sometime?', 'Of course. Bring tea, I will bring biscuits.', 5]], f: 20 },
    { s: 'My father says a good neighbour is better than a distant relative. I believe it.', r: [['Your father is wise', 'He will be happy to hear that. Come for tea, he loves company.', 5], ['We are lucky to have you too', 'Alhamdulillah, you made my day.', 6]], f: 40 },
  ] },
  Yusuf: { bio: 'fisherman who gets up before dawn', topics: [
    { s: 'The sea was generous this morning. Sardines everywhere!', r: [['Can you teach me to fish?', 'Bring a rod to the jetty at dawn. I will show you the best spot.', 4], ['Sounds like a good catch', 'Alhamdulillah. Every day is different out there.', 3], ['Is the sea ever scary?', 'Sometimes. But you learn to respect her, and she respects you.', 4]] },
    { s: 'Never fish when the wind is wrong. My grandfather taught me that.', r: [['How do you know the wind?', 'Smell it, feel it. After forty years you just know.', 4], ['Wise advice', 'Old sayings keep us safe, my friend.', 3]] },
    { s: 'Sometimes I see dolphins from my boat. Once, one followed me all the way home.', r: [['That is magical', 'It truly was. I never told anyone but you.', 6], ['Take us out one day', 'Inshallah, on a calm morning.', 5]], f: 25 },
    { s: 'A fisherman\'s life is not rich, but the sunrise on the water is worth everything.', r: [['I would love to see it', 'Then come with me one morning. Bring a jumper, it is cold.', 6], ['You are a lucky man', 'Alhamdulillah for everything.', 5]], f: 45 },
  ] },
  Hamza: { bio: 'young teacher who reads a lot', topics: [
    { s: 'I just finished a wonderful book about the old spice routes. Do you read?', r: [['Yes, I love stories', 'Wonderful! I will lend you one. Which do you prefer, adventure or history?', 4], ['Not much, I am busy', 'Even ten minutes a day changes you.', 3], ['Tell me about it', 'Ships, storms and cardamom. A great story!', 4]] },
    { s: 'The children in my class asked me why the sky is blue today. I had to look it up!', r: [['Why is it blue?', 'Sunlight scatters in the air. Blue scatters the most!', 4], ['Kids are curious', 'They teach me as much as I teach them.', 4]] },
    { s: 'I want to start an evening class for the adults who never went to school.', r: [['That is a great idea', 'Thank you! Will you join the first class?', 6], ['I can help with it', 'Really? That would mean so much.', 7]], f: 30 },
    { s: 'Knowledge is a light. The more you share, the brighter it gets.', r: [['Beautifully said', 'It is not mine, it is from our elders.', 5], ['Teach us something', 'Gladly. Come to the school after Asr.', 6]], f: 50 },
  ] },
  Bilal: { bio: 'quiet carpenter who hums while he works', topics: [
    { s: 'Fati says my carving is getting better. I would carve a whole forest for her smile.', r: [['She is lucky to have you', 'No, I am the lucky one. Do not tell her I said so!', 5], ['Ask her to the sea walk', 'I do, every evening. She always says yes.', 5]], f: 10 },
    { s: 'Wood has a voice, you know. You just have to listen to it.', r: [['What does it say?', 'Mango wood sings, teak is calm, coconut is proud.', 4], ['Can you make furniture for us?', 'Of course. Tell me what you need and I will craft it.', 4]] },
    { s: 'Measure twice, cut once. It applies to life too.', r: [['Good advice', 'My teacher taught me that. I have never forgotten.', 3], ['Do you always plan so much?', 'Not always. Some of my best work started as a mistake!', 4]] },
    { s: 'I am carving a small boat for my nephew. He wants to sail it in the backwater.', r: [['That is lovely', 'He is my favourite person in the world.', 6], ['Let him sail it here', 'He would love that, inshaAllah.', 5]], f: 25 },
    { s: 'The best thing in my workshop is the smell of fresh sawdust and the sound of the evening adhan.', r: [['That sounds peaceful', 'It is. Come visit and I will make you tea.', 6]], f: 45 },
  ] },
  Fati: { bio: 'warm, chatty woman who loves cooking for the street', topics: [
    { s: 'Assalamu alaikum! I am making sewaiyan today. Come by later and have some!', r: [['I will definitely come', 'Wonderful, I will keep a bowl aside for you both.', 4], ['What is the secret?', 'Ghee and patience, my dear.', 4], ['You are very kind', 'Food is how I say I care.', 5]] },
    { s: 'Bilal made me a little wooden spoon today. He thinks I do not notice him watching me cook.', r: [['He adores you', 'And I adore him. Do not tell him, he blushes!', 5], ['You two are a lovely couple', 'Alhamdulillah. We are saving up for our nikah anniversary.', 5]], f: 10 },
    { s: 'The tomatoes are tiny this year. The rain was late. But we managed!', r: [['Patience pays off', 'Yes, it always does. The next crop will be bigger.', 3], ['Can I help in the garden?', 'You are welcome any morning, bring a hat!', 4]] },
    { s: 'I have a few jars of mango pickle. Would you like to taste one?', r: [['Yes please!', 'Here, tell me honestly, is it too spicy?', 5], ['Maybe later', 'It will keep. Pickle only gets better with time.', 3]], f: 20 },
    { s: 'This street is like one family. When someone is ill, we all cook for them.', r: [['That is beautiful', 'It is our way. Allah rewards those who care.', 6], ['We are glad to be part of it', 'And we are glad to have you.', 6]], f: 45 },
  ] },
  Farzu: { bio: 'cheerful girl who loves animals and drawing', topics: [
    { s: 'Look, I drew the parrot from the paddock! Do you like it?', r: [['It is beautiful!', 'Really? I will draw you one too!', 4], ['Where did you learn?', 'I just copy what I see. And practice a lot!', 4], ['Draw me a cat', 'Okay! A big fluffy one with green eyes.', 4]] },
    { s: 'Do you know why the sky turns orange at sunset?', r: [['Tell me', 'Hamza bhai told me: the light travels through more air!', 4], ['It is magic', 'I think so too, a little bit.', 4]] },
    { s: 'I am saving up for a puppy. Mama says only if I look after it properly.', r: [['You will be great at it', 'I will feed it, walk it and read it stories!', 6], ['What name would you give it?', 'Biscuit! Because he will be golden brown.', 5]], f: 20 },
    { s: 'When I grow up I will paint the whole village, every house a different colour.', r: [['I can not wait to see it', 'Promise you will come to the opening!', 6]], f: 40 },
  ] },
  Jira: { bio: 'calm, thoughtful woman who stitches clothes', topics: [
    { s: 'I stitched a new blouse this week. The embroidery took three days.', r: [['I would love to see it', 'Of course, stop by anytime.', 4], ['You are so talented', 'Thank you. Patience is the real skill.', 4], ['Could you stitch for us?', 'Gladly. Bring the cloth.', 4]] },
    { s: 'The evening breeze today is lovely. Perfect time for a walk by the sea.', r: [['Do you walk daily?', 'After Maghrib, always. It clears my head.', 4], ['We might join you', 'You are welcome!', 4]] },
    { s: 'My mother taught me every stitch I know. I wish I could thank her enough.', r: [['Call her today', 'You are right. I will after dinner.', 6], ['She must be proud', 'She says so, but I see it in her eyes.', 6]], f: 25 },
    { s: 'A well-made garment lasts years. Like a good friendship.', r: [['I agree', 'You and I understand each other.', 6]], f: 45 },
  ] },
  Affu: { bio: 'playful young woman who runs the tea corner', topics: [
    { s: 'Tea is fresh! Ginger or cardamom today?', r: [['Ginger, please', 'A strong one. You need it!', 4], ['Cardamom for me', 'Good choice. The fragrance alone is a treat.', 4], ['Surprise me', 'Ha! I will make my special blend.', 5]] },
    { s: 'Someone left a note in my tea jar: "Best chai in the village". I think it was Yusuf!', r: [['It is true!', 'You will make me blush!', 4], ['Maybe it was Imran', 'Ha ha, maybe. Everyone eats here.', 4]] },
    { s: 'I want to put a few chairs by the water so people can drink tea and watch the boats.', r: [['What a lovely idea', 'I thought so! Will you be my first customer?', 6], ['I will help carry them', 'Bless you. Bilal might make me a bench too.', 6]], f: 25 },
    { s: 'Customers come and go, but the ones who stay and talk, those are the real gift.', r: [['We like talking with you', 'And I with you. Come tomorrow for the next story.', 6]], f: 45 },
  ] },
};
const GENERIC = [
  { s: 'Salaam! How are you both today?', r: [['Alhamdulillah, we are well', 'Glad to hear it!', 3], ['A little tired today', 'Take rest. The village will wait.', 3], ['Very happy!', 'Your smile lights up the street.', 3]] },
  { s: 'Beautiful weather, isn\'t it?', dry: 1, r: [['Perfect for a walk', 'Exactly what I thought.', 3], ['I prefer the rain', 'The smell of wet earth is special, I agree.', 3]] },
  { s: 'Have you eaten yet?', r: [['Yes, thank you', 'Good! Do not skip meals.', 3], ['Not yet', 'Then go home and eat. I insist!', 3]] },
];
const LEVELS = [[0, 'Stranger'], [15, 'Acquaintance'], [40, 'Friend'], [70, 'Close friend']];
export const levelOf = (f) => LEVELS.filter((l) => f >= l[0]).pop()[1];

export function createTalk(c) {
  const L = c.life; L.rel = L.rel || {}; L.talkD = L.talkD || {};
  const today = dayKey;
  function topicFor(name, f) {
    const P = T[name]; const pool = [...(P ? P.topics : []).filter((t) => (t.f || 0) <= f), ...GENERIC].filter((t) => !t.dry || !(c.rain && c.rain()));
    const last = L.talkD[name] && L.talkD[name].last; const opts = pool.filter((t) => t.s !== last); return opts[Math.floor(Math.random() * opts.length)];
  }
  // a small conversation strip docked at the bottom: the world stays visible and the neighbour stands and faces you
  let panel = null, watch = 0, closeT = 0, cur = null;
  function ui() {
    if (panel) return panel; panel = document.createElement('div'); panel.id = 'chat'; panel.className = 'hidden';
    panel.innerHTML = '<div class="cwho"></div><div class="cline"></div><div class="copts"></div>'; document.body.appendChild(panel); return panel;
  }
  function close() { clearInterval(watch); clearTimeout(closeT); if (panel) panel.classList.add('hidden'); document.body.classList.remove('chatting'); if (cur) { if (c.hold) c.hold(cur, false); cur = null; } }
  function show(name, who, line, opts) {
    const p = ui(); p.querySelector('.cwho').textContent = who; p.querySelector('.cline').textContent = line; const box = p.querySelector('.copts'); box.innerHTML = '';
    opts.forEach((o) => { const b = document.createElement('button'); b.textContent = o.label; b.className = o.cls || ''; b.onclick = (e) => { e.stopPropagation(); if (o.fn) o.fn(); }; box.appendChild(b); }); p.classList.remove('hidden'); document.body.classList.add('chatting');
  }
  // a neighbour tells us something and waits for one tap
  function tell(name, line, cb) { close(); if (c.dist && c.dist(name) < 6) { cur = name; if (c.hold) c.hold(name, true); } show(name, name, line, [{ label: 'Go on', cls: 'main', fn() { close(); if (cb) cb(); } }]); }
  // offer to help: the neighbour explains, we say yes or not now
  function askHelp(name, h) { clearTimeout(closeT); show(name, name, h.line, [{ label: 'Yes, we will help', cls: 'main', fn() { close(); h.yes(); } }, { label: 'Not today', fn: close }]); }
  const lbl = (name, f) => name === 'Fati' ? (c.female && c.female() ? 'Sister' : 'Close friend') : levelOf(f);
  function open(name) {
    close(); let t = topicFor(name, L.rel[name] || 0); const f = L.rel[name] || 0, d = L.talkD[name] = (L.talkD[name] && L.talkD[name].d === today()) ? L.talkD[name] : { d: today(), gain: 0 };
    if (c.birthday && c.birthday(name)) { cur = name; if (c.hold) c.hold(name, true); watch = setInterval(() => { if (c.dist && c.dist(name) > 7) close(); }, 500);
      const has = c.snacks() >= 1; show(name, name + ' · birthday!', 'Today is my birthday! My family is coming later, but it is lovely to see a friendly face.', [
        { label: has ? 'Happy birthday! Here is a snack' : 'Happy birthday! (no snack to give)', cls: 'main', fn() { if (has) { c.giveSnack(); if (c.deed) c.deed(name, 'birthday'); const add = 10; L.rel[name] = Math.min(100, (L.rel[name] || 0) + add); c.gain('fun', 6); c.saveLife(); show(name, name, 'You remembered! Thank you, this made my day. Come for tea soon.', [{ label: 'Bye for now', cls: 'main', fn: close }]); } else show(name, name, 'Your kind wishes are enough. Thank you!', [{ label: 'Close chat', cls: 'main', fn: close }]); clearTimeout(closeT); closeT = setTimeout(close, 6000); } },
        { label: 'Maybe later', fn: close }]); return; }
    d.last = t.s; t = Object.assign({}, t); cur = name; if (c.hold) c.hold(name, true);
    watch = setInterval(() => { if (c.dist && c.dist(name) > 7) close(); }, 500);
    const opts = t.r.slice(0, 2).map((r, i) => ({ label: r[0], cls: i ? '' : 'main', fn() {
      const add = d.gain < 12 ? r[2] : 0; d.gain += add; L.rel[name] = Math.min(100, f + add); c.gain('fun', 2); c.saveLife(); if (c.track && !d.counted) { d.counted = 1; c.track('chat'); }
      const was = levelOf(f), now = levelOf(L.rel[name]), up = was !== now && name !== 'Fati' ? '  (You and ' + name + ' are now ' + now.toLowerCase() + 's.)' : '';
      const h2 = c.help && c.help(name); clearTimeout(closeT); show(name, name, r[1] + up, [h2 ? { label: h2.label, cls: 'main', fn: () => askHelp(name, h2) } : { label: 'Talk some more', cls: 'main', fn: () => open(name) }, { label: 'Bye for now', fn: close }]);
    } }));
    if (c.meals && c.meals() > 0 && !d.fed) opts.push({ label: 'I brought you some food', fn() { if (c.meals() < 1) return; d.fed = 1; c.giveMeal(name); L.rel[name] = Math.min(100, f + 5); c.gain('love', 2); c.gain('fun', 3); c.saveLife(); clearTimeout(closeT); show(name, name, ['For me? And still warm! Come, let me at least give you my dua.', 'You cooked this? The whole street will be jealous.', 'I was just thinking about dinner. How did you know?'][f % 3 | 0], [{ label: 'Enjoy it', cls: 'main', fn: close }]); } });
    const h = c.help && c.help(name); if (h) opts.push({ label: h.label, fn: () => askHelp(name, h) }); if (c.dirty && c.dirty() && !d.bath) { d.bath = 1; t.s = 'You look like you worked hard in the sun today! A cool bath will feel wonderful. ' + t.s; }
    else if (c.remember && !d.rem && d.fatiHi !== 0) { const m = c.remember(name); if (m) { d.rem = 1; t.s = m + ' ' + t.s; } }
    show(name, name === 'Fati' ? name : name + ' · ' + lbl(name, f), name === 'Fati' && !d.fatiHi ? (d.fatiHi = 1, c.female && c.female() ? 'Salaam, my dear sister! Come, sit with me a while. How is your day?' : 'Salaam, my friend! It is always good to see you. How is your day?') : t.s, opts);
  }
  return { open, close, tell, level: (n) => levelOf(L.rel[n] || 0) };
}
