// Life events: one or two a week, happy, sad, challenge or adventure. No punishment: every choice is kind of fine. Each one goes into the shared diary.
import { DAY_MS } from './clock.js?v=308';
const E = [
  // happy
  { id: 'rainbow', kind: 'happy', title: 'A rainbow over the backwater', text: 'After a light shower a bright rainbow stretches over the backwater. What do you do?', ch: [
    { l: 'Stand together and watch', fx: { love: 10, fun: 8 }, out: 'You stood side by side until the colours faded. A perfect little moment.' },
    { l: 'Race to the bridge for a better view', fx: { fun: 12, energy: -5 }, out: 'You ran to the bridge laughing. The view was worth it.' }] },
  { id: 'mango', kind: 'happy', title: 'A neighbour brings mangoes', text: 'Imran from next door knocks with a basket of sweet mangoes. "From our tree, for you both!"', ch: [
    { l: 'Share them together', fx: { food: 15, love: 8, fun: 5 }, out: 'Sweet, sticky fingers and lots of laughter.' },
    { l: 'Send some back with a thank you', fx: { love: 6, fun: 6, food: 8 }, out: 'He smiled and said, "That is what neighbours are for."' }] },
  { id: 'kitten', kind: 'happy', title: 'A visitor at the door', text: 'A tiny stray kitten has curled up on your doorstep, purring.', ch: [
    { l: 'Give her some milk', fx: { fun: 12, love: 6 }, out: 'She drank it all, then fell asleep in the sun. She may be back tomorrow.' },
    { l: 'Take a photo for the diary', fx: { fun: 8, love: 8 }, out: 'You will remember this little face for a long time.' }] },
  { id: 'letter', kind: 'happy', title: 'A letter from family', text: 'A letter arrives from your families back home. They are all well and send their duas.', ch: [
    { l: 'Read it aloud together', fx: { love: 12, fun: 6 }, out: 'You read it twice, smiling through a few happy tears.' },
    { l: 'Reply this evening', fx: { love: 8, fun: 4 }, out: 'You wrote a long reply, full of village news.' }] },
  { id: 'fair', kind: 'happy', title: 'Evening stalls by the sea', text: 'Small stalls have popped up along the beach, selling roasted corn and sweets.', ch: [
    { l: 'Buy roasted corn to share', fx: { food: 12, love: 6, fun: 8, coins: -3 }, out: 'Warm corn and a salty sea breeze.' },
    { l: 'Just walk and look', fx: { fun: 8, love: 6 }, out: 'A slow evening walk, hand in hand.' }] },
  // sad (gentle)
  { id: 'rainday', kind: 'sad', title: 'A grey, gloomy day', text: 'The sky is heavy and everything feels slow. One of you feels a little low today.', ch: [
    { l: 'Make tea and talk it out', fx: { love: 12, fun: 4 }, out: 'A warm cup and a long chat made the grey day lighter.' },
    { l: 'Rest quietly', fx: { energy: 10, love: 4 }, out: 'Sometimes a quiet day is all you need.' }] },
  { id: 'homesick', kind: 'sad', title: 'Missing home', text: 'Today it hurts a little being so far from your families. You wish you could hug them.', ch: [
    { l: 'Hold each other', fx: { love: 14 }, out: 'You were each other\'s home today.' },
    { l: 'Make a dua for them', fx: { love: 8, fun: 4 }, out: 'You felt calmer. They are in your hearts, always.' }] },
  { id: 'lostkite', kind: 'sad', title: 'A lost kite', text: 'The wind snapped the string and a child\'s kite floated far over the sea. The child is crying.', ch: [
    { l: 'Comfort the child and promise a new kite', fx: { love: 8, fun: 4, coins: -3 }, out: 'A new kite was made together. The child smiled again.' },
    { l: 'Let it go, kites fly away', fx: { love: 4 }, out: 'You watched it become a tiny dot in the blue sky.' }] },
  // challenge
  { id: 'storm', kind: 'challenge', title: 'A sudden storm is coming', text: 'Dark clouds roll in fast. The washing is out, the shutters are open, and the boat is not tied down.', ch: [
    { l: 'One secures the house, one the boat', fx: { love: 12, energy: -8, fun: 6 }, out: 'Teamwork! Everything was safe before the first drop fell.' },
    { l: 'Do it all together, one thing at a time', fx: { love: 8, energy: -10 }, out: 'It took longer, but nothing was lost.' }] },
  { id: 'powercut', kind: 'challenge', title: 'A power cut at dusk', text: 'The lights go out across the village. It is going to be a dark evening.', ch: [
    { l: 'Light a lantern and cook by it', fx: { love: 10, food: 10, fun: 6 }, out: 'Dinner by lantern light felt strangely romantic.' },
    { l: 'Visit a neighbour\'s veranda', fx: { fun: 12, love: 5 }, out: 'The whole street sat out telling stories.' }] },
  { id: 'recipe', kind: 'challenge', title: 'The recipe challenge', text: 'You both decide to cook a dish neither of you has ever made. It looks complicated.', ch: [
    { l: 'Follow it step by step', fx: { food: 15, love: 8, fun: 6 }, out: 'It was not perfect, but it was yours. You ate every bite.' },
    { l: 'Improvise and see what happens', fx: { food: 8, fun: 14, love: 6 }, out: 'A very strange dish, but you laughed until you cried.' }] },
  // adventure
  { id: 'map', kind: 'adventure', title: 'An old map in a bottle', text: 'Walking on the beach, you find a faded map inside a bottle. It points to the far bank across the water.', ch: [
    { l: 'Plan to follow it together', fx: { fun: 14, love: 6 }, out: 'The map is stuffed in your pocket. Maybe the forest hides a secret!' },
    { l: 'Frame it for the house', fx: { fun: 8, love: 8 }, out: 'A story to tell for years to come.' }] },
  { id: 'dolphins', kind: 'adventure', title: 'Dolphins off the jetty', text: 'A fisherman shouts that dolphins are playing just beyond the jetty!', ch: [
    { l: 'Run to the jetty together', fx: { fun: 16, love: 8, energy: -4 }, out: 'Silver backs rolling in the waves. You will never forget it.' },
    { l: 'Take the boat out for a closer look', fx: { fun: 18, love: 6, energy: -6 }, out: 'They swam right beside the boat for a while.' }] },
  { id: 'star', kind: 'adventure', title: 'A night of shooting stars', text: 'The elders say tonight the sky will be full of shooting stars.', ch: [
    { l: 'Lie on the sand and watch', fx: { love: 14, fun: 10 }, out: 'Make a wish, they say. You each made one in silence.' },
    { l: 'Count them as a game', fx: { fun: 16, love: 6 }, out: 'Twenty-three! Or maybe twenty-five. You argued happily about it.' }] },
];
const KIND = { happy: 'Happy moment', sad: 'A quiet day', challenge: 'Challenge', adventure: 'Adventure' };
const DAY = DAY_MS;

export function createEvents(c) {
  const L = c.life; L.ev = L.ev || { next: 0, seen: [] }; L.diary = L.diary || [];
  const get = (id) => E.find((e) => e.id === id);
  function schedule(from) { L.ev.next = (from || Date.now()) + (2 + Math.random() * 2.5) * DAY; }
  if (!L.ev.next || L.ev.next > Date.now() + 5 * DAY) schedule();
  function apply(fx) { for (const k in fx) { if (k === 'coins') L.coins = Math.max(0, L.coins + fx[k]); else c.gain(k, fx[k]); } }
  function run(id, remote) {
    const ev = get(id); if (!ev) return;
    c.showDialog(KIND[ev.kind] + ': ' + ev.title + '\n\n' + ev.text, ev.ch.map((ch, i) => ({ label: ch.l, cls: i ? '' : 'primary', fn() {
      apply(ch.fx); L.diary.push({ t: Date.now(), kind: ev.kind, title: ev.title, text: ch.out }); if (L.diary.length > 200) L.diary.shift();
      if (!remote) { L.ev.seen.push(id); if (L.ev.seen.length > E.length - 3) L.ev.seen.shift(); c.net && c.net() && c.net().sendAct({ k: 'ev', id }); }
      c.saveLife(); c.drawNeeds(); c.say(ch.out, 6000);
    } })));
  }
  function pick() { const pool = E.filter((e) => !L.ev.seen.includes(e.id)); const p = pool.length ? pool : E; return p[Math.floor(Math.random() * p.length)].id; }
  function tick() { if (Date.now() < L.ev.next || !c.idle()) return; schedule(); run(pick()); c.saveLife(); }
  function remoteEvent(id) { if (c.idle()) { run(id, true); } }
  setInterval(tick, 30000);
  return { run, pick, tick, remoteEvent, idle: c.idle, list: E, force() { L.ev.next = 0; tick(); } };
}
