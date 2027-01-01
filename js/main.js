import { bakeStatic, compact } from './bake.js?v=309';
import { createSwim, SWIM_Y } from './swim.js?v=309';
import { heightAt } from './waves.js?v=309';
import './fastmatrix.js?v=309';
import { createThin } from './thin.js?v=309';
import { createKindness } from './kindness.js?v=309';
import { createWorkDo } from './workdo.js?v=309';
import { createClothShop } from './clothshop.js?v=309';
import { createPace } from './pace.js?v=309';
import { createChores } from './chores.js?v=309';
import { pane, fan, closeRoom } from './homeshell.js?v=309';
import { testCoins } from './testmode.js?v=309';
import { hourNow, dayKey, weekday, yearDay, clockText, openInfo, dayNo, dateKey, villageMs, DAY_MS, HOUR_MS, DAY_MINUTES } from './clock.js?v=309';
import * as THREE from 'three';
import { LAND, SOILS, HOME_POS, homeAt, inBuilding, moveHomeTo, NEIGHBORS, BUILDINGS, FARM_PLOTS, buildWorld, ZONES, DRESS } from './world.js?v=309';
import { Avatar, SKIN_TONES, HAIR_COLORS, SHIRT_COLORS } from './avatar.js?v=309';
import { Avatar3, loadCharacters, charactersReady, crowdPace } from './avatar3.js?v=309';
import { FACES, FACE_PARTS, FACE_NAMES, villager, cleanFace } from './face.js?v=309';
const boot = window.__boot || { set() {}, done() {} }; boot.set(0.47, 'Waking up the neighbours…');
await loadCharacters().catch((e) => console.warn('human models unavailable, using simple avatars', e));
boot.set(0.9, 'Building the houses and roads…', 7000); await new Promise((r) => { requestAnimationFrame(() => setTimeout(r, 30)); setTimeout(r, 250); });   // let the bar be drawn before the long work
import { Net } from './net.js?v=309';
import { landStep, WALK, SHORE, LANDMARKS, HOME_LOTS, isSea, isWater, nearWaterAt, OLD, oldAt, onOldBridge, coastZ, COAST, SEA, LAGOON, EAST, POOL } from './mapdata.js?v=309';
import * as snd from './audio.js?v=309';
{ const S = document.getElementById('settings'), mb = document.getElementById('muteBtn'), vol = snd.getVol();
  mb.onclick = () => { S.classList.remove('hidden'); };
  { const sw = document.getElementById('langSw'), show = () => sw.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.l === boardLang())); sw.querySelectorAll('button').forEach((b) => { b.onclick = () => { setBoardLang(b.dataset.l); show(); }; }); show(); }
  document.getElementById('settingsClose').onclick = () => S.classList.add('hidden'); S.onclick = (e) => { if (e.target === S) S.classList.add('hidden'); }; { const full = (r) => { r.style.setProperty('--v', r.value * 100 + '%'); }; S.querySelectorAll('input[type=range]').forEach((r) => { r.addEventListener('input', () => full(r)); setTimeout(() => full(r)); }); }
  [['vMaster', 'master'], ['vMusic', 'music'], ['vAmb', 'amb'], ['vSfx', 'sfx']].forEach(([id, k]) => { const el = document.getElementById(id); el.value = vol[k]; el.oninput = () => snd.setVol(k, +el.value); });
  const mu = document.getElementById('vMute'); mu.checked = snd.isMuted(); mu.onchange = () => snd.setMuted(mu.checked);
  const gq = localStorage.getItem('namma.gfx') || 'high'; document.querySelectorAll('#gfxSw button').forEach((b) => { b.classList.toggle('on', b.dataset.g === gq); b.onclick = () => { localStorage.setItem('namma.gfx', b.dataset.g); document.querySelectorAll('#gfxSw button').forEach((x) => x.classList.toggle('on', x === b)); window.__setGfx(b.dataset.g); }; }); }
import { OURHOME } from './ourhome.js?v=309';
import { boardMesh, setBoardLang, boardLang } from './boards.js?v=309';
import { createTraffic } from './traffic.js?v=309';
import { bikeKind } from './parked.js?v=309';
import { OVER, overPath } from './moves.js?v=309';
import { screenStep } from './laptop.js?v=309'; import { createMirrors } from './mirror.js?v=309'; import { createSeaDay } from './seaday.js?v=309'; import { createBeachCrab } from './beachcrab.js?v=309'; import { CASTLE_T, CASTLE_Z } from './sandcastle.js?v=309';
import { BRANDED } from './brands.js?v=309';
import { createFigureView } from './figureview.js?v=309';
import { GOODS, SHELVES, goodsPic, picOf } from './goods.js?v=309';
import { createReport } from './report.js?v=309';
import { createMenuCard } from './menucard.js?v=309';
import { createFlowers } from './flowers.js?v=309';
import { pushSolid, solidAt } from './solids.js?v=309';
import { keepsake } from './keepsake.js?v=309';
import { buildHome, collide, OZ, HOME_Z, useWalls, HOME_DOOR_OUT, walls, addCollider, removeCollider, instantiate } from './home.js?v=309';
import { buildHome2, START2, UPX } from './newhomein.js?v=309';
import { createRadio } from './radio.js?v=309';
import { createDiary } from './diary.js?v=309';
import { createArtCorner } from './artcorner.js?v=309';
import { nhAt, buildNewHome, NEWHOME, NH_DOOR, NH_GATE, NH_SIDE, NH_VISIT, NH_PET, nhRects } from './newhome.js?v=309';
import { createMinis } from './minigames.js?v=309';
import { makeBus, makeAuto, makeLorry, makeHatch, makeTrafficCar, makeScooter, makeBike, makeCycle } from './autos.js?v=309';
import { createGames } from './games.js?v=309';
import { makePet, makeGoat, makeDuck, PETS, WILD } from './pets.js?v=309';
import { makeTap } from './water.js?v=309';
import { MEAT, plantMesh as leafy } from './plants.js?v=309';
import { loadFauna, faunaReady, makeAnimal } from './fauna.js?v=309';
import { loadProps, dressWorld } from './props.js?v=309';
import * as W from './outfits.js?v=309';
import { buildVillage, VILLAGE, northRoadX } from './village.js?v=309';
import { createCampfire } from './campfire.js?v=309';
import { sculptBear } from './beasts.js?v=309';
import { bridgeY, FOREST } from './village.js?v=309';
import { createShade } from './shade.js?v=309';
import { FOR_SALE, PLOTS as NG_PLOTS, STAGES, RATE, RENT, UPKEEP, DAY as NG_DAY, bill, worth, drawPlot, plotWalls } from './nagar.js?v=309';
import { HouseKit, stepY } from './houses.js?v=309';
import { createNightLight } from './nightlight.js?v=309';
import { createFarCull } from './farcull.js?v=309';
import { settleGround } from './ground.js?v=309';
import { roam } from './roam.js?v=309';
import { ROAD_ON } from './forestend.js?v=309';
import { createButterflies } from './butterfly.js?v=309';
import { createBlooms, bloomGeo, bloomMat } from './blooms.js?v=309';
import { BLOOM_AT } from './plants.js?v=309';
import { SORTS, sampleOf } from './greens.js?v=309';
import { CUT, createSeller } from './plantstall.js?v=309';
import { createSoundscape, azanGain } from './soundscape.js?v=309';
import { buildPrayerHall, HALL_LOOKS } from './prayerhall.js?v=309';
import { seats as saukaiSeats } from './saukai.js?v=309';
import { createSkyView } from './skyview.js?v=309';
import { PAINTINGS } from './gallery.js?v=309';
import { STORIES, openBook, openShelf } from './stories.js?v=309';
import { THREADS, wearThread } from './dargahroom.js?v=309';
import { createBeachEvening } from './beacheve.js?v=309';
import { createRiders } from './riders.js?v=309';
import { createElders } from './elders.js?v=309';
import { createWarm, drawOrder, evenLamps } from './warm.js?v=309';
import { createWorship } from './worship.js?v=309';
import { ROOMS as INSIDES, buildRoom, roomZ } from './shopinside.js?v=309';
import { createHunt } from './hunt.js?v=309';
import { createCab } from './cab.js?v=309';
import { createFair } from './fair.js?v=309';
import { createSadaqah } from './sadaqah.js?v=309';
import { createKitchen } from './kitchen.js?v=309';
import { createDelivery } from './delivery.js?v=309';
import { growBed, dressGarden, buildPlayPit } from './garden.js?v=309';
import { createSeaLife, makeEgret, makeDolphin, makeTurtle } from './sealife.js?v=309';
import { tr as boardTr, paint as boardPaint } from './boards.js?v=309';
import { sculptHen, sculptPigeon, sculptGull, sculptDuck } from './beasts.js?v=309';
import { createMemories } from './memories.js?v=309';
import { createRooftop } from './rooftop.js?v=309';
import { createPeafowl, makePeafowl } from './peacock.js?v=309';
import { createWildBook } from './wildbook.js?v=309';
import { FISH, makeFish, makeCatch, TANK_MAX } from './creatures.js?v=309';
import { pbr } from './materials.js?v=309';
import { createTasks } from './tasks.js?v=309';
import { createGround } from './drops.js?v=309';
import { createBagUI, EAT, swipe } from './bagui.js?v=309';
import { FRIDGES, createFridgeView } from './fridge.js?v=309';
import { createPlacePick } from './placepick.js?v=309';
import { setCarry, makeCarry, seatWith } from './carry.js?v=309';
import { createTalk, levelOf } from './talk.js?v=309';
import { festivalToday } from './festivals.js?v=309';
import { createFestivals } from './festivals.js?v=309';
import { createVolley } from './volley.js?v=309';
import { createEvents } from './events.js?v=309';
import { createSportsDay, LEVELS as SLEVELS } from './sportsday.js?v=309';
import { createCricket, LEVELS as CLEVELS } from './cricket.js?v=309';
import { createCloud } from './cloud.js?v=309';
import { randomPerson, createCrowd } from './people.js?v=309';
import { createSky, weatherAt, weatherLabel, rainMs } from './sky.js?v=309';
await loadProps().catch((e) => console.warn('house and tree models unavailable', e));
await loadFauna().catch((e) => console.warn('animal and car models unavailable', e));
import { VEHICLES, KMH, COOP, EGG_SELL, STALL_GOODS, WILD_ITEMS, CROPS, CATALOG, SELL, WORK_PAY } from './catalog.js?v=309';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const DEMO = params.has('demo');

// ---------- profile (saved on this phone) ----------
const profile = Object.assign({ name: '', skin: 1, hair: 1, shirt: 0, longHair: false, build: 0 },
  JSON.parse(localStorage.getItem('namma.profile') || '{}'));
delete profile.selfie; const saveProfile = () => localStorage.setItem('namma.profile', JSON.stringify(profile));
profile.outfit = Object.assign(W.defaultOutfit(profile.shirt), { bag: 'pack', bagC: profile.build ? 18 : 9 }, profile.outfit || {});
// the hair style is chosen in the wardrobe only; an older "long hair" tick becomes a style there
if (!!profile.longHair !== !!profile.build) { if (!profile.outfit.hair || profile.outfit.hair === 'auto') profile.outfit.hair = profile.longHair ? 'long' : profile.build ? 'buns' : 'short'; profile.longHair = !!profile.build; }

// ---------- life state: needs, food, money (saved on this phone for now) ----------
const RATES = { food: 0.008, energy: 0.006, clean: 0.007, fun: 0.01, love: 0.002 }; // per second
const NEED_LABELS = { food: ['🍚', 'Food'], energy: ['⚡', 'Energy'], clean: ['💧', 'Clean'], fun: ['😊', 'Fun'], love: ['❤️', 'Love'] };
const life = Object.assign({ food: 80, energy: 80, clean: 85, fun: 70, love: 50, meals: 1, snacks: 3, coins: 500, ownedShirts: [profile.shirt], wardrobe: [], furniture: [], pets: [], pet: null, plots: [null, null, null, null, null, null], produce: { carrot: 0, tomato: 0, corn: 0, egg: 0, milk: 0 }, houseTier: 0, vehicles: [], veh: null, vehPark: { x: 6, z: 6, ry: Math.PI / 2 }, neigh: {}, coop: { chickens: 0, eggs: 0, fedUntil: 0, lastLay: Date.now(), feed: 3 }, stall: { stock: {}, till: 0, sold: 0, lastCust: Date.now() }, wild: { berries: 0, mushroom: 0, herb: 0, wood: 0, meat: 0 }, nodes: {}, petFood: 3, petHappy: 80, uid: 1, t: Date.now() },
  JSON.parse(localStorage.getItem('namma.life') || '{}'));
if (!life.vehPark) life.vehPark = { x: 245, z: 101, ry: Math.PI / 2 }; else if (life.vehPark.x > 300) life.vehPark.x -= 200;   // the village moved next to the old town
if (!Array.isArray(life.delivery)) life.delivery = [];  if (!Array.isArray(life.orders)) life.orders = [];
if (!life.bag || typeof life.bag !== 'object') life.bag = {};
for (const k of Object.keys(life.bag)) if (!(life.bag[k] > 0)) delete life.bag[k];
life.produce = Object.assign({ carrot: 0, tomato: 0, corn: 0, chilli: 0, brinjal: 0, marigold: 0, jasmineb: 0, banana: 0, guava: 0, malli: 0, hibiscus: 0, bougain: 0, rose: 0, egg: 0, milk: 0 }, life.produce); life.wild = Object.assign({ berries: 0, mushroom: 0, herb: 0, wood: 0, meat: 0 }, life.wild || {}); if (!Array.isArray(life.wardrobe)) life.wardrobe = [];
for (const k of Object.keys(life.produce)) if (!isFinite(life.produce[k])) life.produce[k] = 0;
{ // while the app was closed, needs slowly dropped (capped, and gentler than real time)
  const away = Math.min(4 * 3600, (Date.now() - life.t) / 1000) * 0.6;
  for (const k in RATES) life[k] = Math.max(10, life[k] - RATES[k] * away);
}
testCoins(life);
if (!life.ownedShirts.includes(profile.shirt)) life.ownedShirts.push(profile.shirt);
const saveLifeRaw = () => { life.t = Date.now(); localStorage.setItem('namma.life', JSON.stringify(life)); };
let cloud = null;
const saveLife = () => { saveLifeRaw(); if (cloud) cloud.touch(); };
cloud = createCloud({ life, saveLifeRaw, say: (t, ms) => say(t, ms), name: () => profile.name || 'Your partner', ask: (text, yes, no, yl, nl) => showDialog(text, [{ label: yl || 'Yes', cls: 'primary', fn: yes }, { label: nl || 'No', fn: no }]) });
{ const cs = document.getElementById('cloudStatus'), ce = document.getElementById('cEmail'), cp = document.getElementById('cPass'), upd = () => { cs.textContent = cloud.status(); document.getElementById('cSignedOut').classList.toggle('hidden', cloud.signedIn() || !cloud.enabled); document.getElementById('cSignedIn').classList.toggle('hidden', !cloud.signedIn()); };
  cloud.onStatus(upd); upd();
  document.getElementById('cIn').onclick = async () => { await cloud.sign(ce.value.trim(), cp.value, false); cp.value = ''; upd(); };
  document.getElementById('cNew').onclick = async () => { await cloud.sign(ce.value.trim(), cp.value, true); cp.value = ''; upd(); };
  document.getElementById('cSync').onclick = async () => { await cloud.sync(true); upd(); };
  document.getElementById('cOut').onclick = () => { cloud.signOut(); upd(); }; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const gain = (k, v) => { life[k] = clamp(life[k] + v, 0, 100); if ((k === 'food' && v >= 30) || (k === 'clean' && v >= 40) || (k === 'energy' && v >= 45)) life.fresh = Date.now() + 8 * 60000; };   // a good meal, bath or sleep: a spring in the step
// sprint: faster for a short while. It needs breath, which comes back when we go slower, and it makes hungry and tired
const SPR = { on: false, breath: 1, going: false };
function sprintK(dt, mag) { SPR.going = SPR.on && mag > 0.6 && !inside; if (!SPR.going) return 1; SPR.breath -= dt / 14; gain('energy', -dt * 0.22); gain('food', -dt * 0.06); if (SPR.breath <= 0) { SPR.breath = 0; SPR.on = false; say('Out of breath. Slow down for a moment.', 2800); } else if (life.energy < 8) { SPR.on = false; say('Too tired to sprint. Rest or sleep first.', 3000); } return KMH.sprint / KMH.run; }
function sprintTick(dt) { if (!SPR.going) SPR.breath = Math.min(1, SPR.breath + dt / 18); SPR.going = false; const b = $('runBtn'), show = !inside && !hall && !busy && !driving && !passenger && !boating && !placing && !(cab && cab.riding()) && !mgFreeze && (moveMag > 0.5 || SPR.on); SPR.still = moveMag < 0.05 ? (SPR.still || 0) + dt : 0; if (SPR.on && SPR.still > (show ? 0.6 : 0)) SPR.on = false; if (!inside && !hall) { const f = 55 + 9 * (SPR.fk = (SPR.fk || 0) + ((SPR.on && moveMag > 0.6 ? 1 : 0) - (SPR.fk || 0)) * Math.min(1, dt * 4)); if (Math.abs(camera.fov - f) > 0.02 && camera.fov > 54.9) { camera.fov = f; camera.updateProjectionMatrix(); } } b.classList.toggle('hidden', !show); if (show) { b.classList.toggle('on', SPR.on); b.style.setProperty('--b', Math.round(SPR.breath * 100) + '%'); } }
// hungry or tired people walk slower; nobody faints and nothing is ever lost
function pace() { const low = Math.min(life.food, life.energy); return low < 8 ? 0.62 : low < 20 ? 0.78 : life.fresh > Date.now() ? 1.1 : 1; }
let hintT = 45; const NEED_HINT = { food: ['Your stomach is rumbling. A meal would help: you walk slower when hungry.', 20], energy: ['You are tired and slow. Sleep in your bed, or rest a little.', 20], clean: ['You feel dusty and sweaty. A bath would be lovely.', 20], fun: ['A dull day so far. Meet a friend, dance, or sit by the sea.', 12] };
function needHint(dt) { hintT -= dt; if (hintT > 0 || busy || placing || !$('dlg').classList.contains('hidden')) return; const k = Object.keys(NEED_HINT).find((q) => life[q] < NEED_HINT[q][1]); hintT = k ? 240 : 20; if (k) say(NEED_HINT[k][0], 5000); }
const needsEl = $('needs');
for (const k in NEED_LABELS) { const d = document.createElement('div'); d.className = 'need'; d.id = 'need-' + k; d.title = NEED_LABELS[k][1]; d.innerHTML = `${NEED_LABELS[k][0]}<i><b></b></i>`; d.style.pointerEvents = 'auto'; d.onclick = () => say(NEED_LABELS[k][1] + ': ' + Math.round(life[k]) + ' of 100. ' + { food: 'Eat a meal at the table, or at a hotel.', energy: 'Sleep in your bed, or rest on a bench.', clean: 'Take a bath at home.', fun: 'Meet friends, dance, or sit by the sea.', love: 'Do things together, visit people, pray.' }[k], 4000); needsEl.appendChild(d); }
// ---- carrying bag: goods travel with you; the limit depends on what you brought along ----
const bagCount = () => Object.values(life.bag).reduce((a, b) => a + b, 0);
const packOn = () => !life.pack || life.pack === 'on';   // 4 things in the hands, 6 in a carry bag from a shop, the rest needs the backpack or a vehicle
function bagCap() { let n = 4; try { const v = life.veh && VEHICLES[life.veh], near = v && (driving || (myVeh && Math.hypot(myVeh.position.x - state.x, myVeh.position.z - state.z) < 12)); n = (near ? Math.max(v.carry, packOn() ? 10 : 4) : packOn() ? 10 : 4) + (packOn() ? Math.min(5, Math.floor(((life.stat && life.stat.run) || 0) / 4)) + bagUpLevel() * 5 : 0); } catch (e) { n = packOn() ? 10 : 4; } return n + (life.pbag ? 6 : 0); }
// the shopkeeper gives a carry bag when the hands are full
function shopRoom(n) { if (bagCap() - bagCount() >= n) { if (!packOn() && !life.pbag) life.pbag = 1; return true; } if (life.pbag) return false; life.pbag = 1; if (bagCap() - bagCount() >= n) { setTimeout(() => say('🛍️ The shopkeeper gave you a carry bag. It holds 6 more things.', 4000), 1800); return true; } life.pbag = 0; return false; }
function bagAdd(key, n) { const room = bagCap() - bagCount(); if (room <= 0) { say('You cannot carry more than ' + bagCap() + ' now. ' + (packOn() ? 'Unpack at home, or bring a cycle, scooter or car for more room.' : 'Wear your backpack, put something down, or bring a vehicle.'), 4200); return 0; }
  const k = Math.min(n, room); life.bag[key] = (life.bag[key] || 0) + k; if (k < n) say('Bag full: only took ' + k + ' of ' + n, 3500); saveLife(); drawNeeds(); return k; }
const ITEM_ICON = { hibiscus: '🌺', bougain: '🌸', rose: '🌹', banana: '🍌', guava: '🍐', malli: '💮', meals: '🍲', snacks: '🍪', egg: '🥚', milk: '🥛', carrot: '🥕', tomato: '🍅', corn: '🌽', chilli: '🌶️', brinjal: '🍆', marigold: '🌼', jasmineb: '🤍', berries: '🫐', mushroom: '🍄', herb: '🌿', wood: '🪵', meat: '🥩', shell: '🐚', pearl: '🦪', fish: '🐟', tuna: '🐟', snapper: '🐠', feed: '🌾' };
function iconFor(key, name) { if (ITEM_ICON[key]) return ITEM_ICON[key]; const s = (key + ' ' + (name || '')).toLowerCase(); const R = [[/prawn/, '🦐'], [/crab/, '🦀'], [/fish|tuna|snapper|catch|sardine|mackerel|pomfret|seer/, '🐟'], [/chicken feed|feed/, '🌾'], [/grocer/, '🛒'], [/snack/, '🍪'], [/milk/, '🥛'], [/egg/, '🥚'], [/carrot/, '🥕'], [/tomato/, '🍅'], [/corn/, '🌽'], [/berr/, '🫐'], [/mushroom/, '🍄'], [/herb/, '🌿'], [/wood|log/, '🪵'], [/meat/, '🥩'], [/shell/, '🐚'], [/pearl/, '🦪'], [/bag/, '🎒'], [/tonic|medicine|vitamin/, '💊']]; for (const [re, e] of R) if (re.test(s)) return e; return '📦'; }
const BAG_UP = [60, 120, 200, 300, 450], bagUpLevel = () => Math.min(BAG_UP.length, (life.bagUp || 0));
const BAGNAME = { hibiscus: 'Red hibiscus', bougain: 'Bougainvillea', rose: 'Roses', banana: 'Bananas', guava: 'Guavas', malli: 'Jasmine string', meals: 'Meals', snacks: 'Snacks', egg: 'Eggs', milk: 'Milk' };
function unpackBag() { let n = 0; for (const [k, v] of Object.entries(life.bag)) { n += v; if (k === 'meals') life.meals += v; else if (k === 'snacks') life.snacks += v; else if (life.produce[k] !== undefined) life.produce[k] += v; else life.wild[k] = (life.wild[k] || 0) + v; } life.bag = {}; saveLife(); drawNeeds(); return n; }
const bringIn = (ks) => ks.forEach((k) => { if (life.bag[k]) { homeSet(k, homeGet(k) + life.bag[k]); delete life.bag[k]; } });   // things carried into the kitchen are put on the counter
const homeGet = (k) => k === 'meals' || k === 'snacks' ? life[k] : life.produce[k] !== undefined ? life.produce[k] : (life.wild[k] || 0);
const homeSet = (k, v) => { if (k === 'meals' || k === 'snacks') life[k] = v; else if (life.produce[k] !== undefined) life.produce[k] = v; else life.wild[k] = v; };
function drawNeeds() {
  for (const k in NEED_LABELS) { const d = $('need-' + k); d.firstElementChild.firstElementChild.style.width = life[k] + '%'; d.classList.toggle('low', life[k] < 20); }
  $('coins').textContent = '₹ ' + Math.round(life.coins).toLocaleString('en-US');
  const bb = $('bagBtn'); if (bb) { bb.lastElementChild.textContent = bagCount() + '/' + bagCap(); bb.classList.toggle('nopack', !packOn()); bb.classList.toggle('full', bagCount() >= bagCap()); }
}

// ---------- three.js setup ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('game'), antialias: true });
const pace60 = createPace({ setRatio: (v) => { renderer.setPixelRatio(v); if (typeof resize === 'function') resize(); }, busy: () => skyView.skip && skyView.on });
window.__setGfx = () => pace60.set(); window.__pace = pace60;
renderer.setPixelRatio(Math.min(devicePixelRatio, (localStorage.getItem('namma.gfx') || 'high') === 'high' ? 2 : 1));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 400);
const lights = buildWorld(scene);
buildVillage(scene);
// guide arrows lead to the exact spot where each place's action prompt appears
function syncZoneSpawns() { const lm = VILLAGE.lm || {}; ZONES.forEach((z) => { if (!z.id.startsWith('lm_')) return; const k = Object.keys(LANDMARKS).find((n) => LANDMARKS[n].x === z.x && LANDMARKS[n].z === z.z); if (k && lm[k] && lm[k].spot) z.spawn = [lm[k].spot[0], lm[k].spot[1]]; }); const h = ZONES.find((z) => z.id === 'oldhome'); if (h) { const q = homeAt(OURHOME.door.x, OURHOME.door.z + 0.6); h.spawn = [q.x, q.z]; }
  // nobody arrives inside a wall: the nearest free place counts
  const shut = (x, z) => BUILDINGS.some((b) => b.h > 1.2 && inBuilding(b, x, z, 0.45)); ZONES.forEach((z) => { const [x, y] = z.spawn; if (!shut(x, y)) return; for (let r = 0.5; r < 14; r += 0.5) for (let k = 0; k < 16; k++) { const X = x + Math.sin(k * 0.3927) * r, Z = y + Math.cos(k * 0.3927) * r; if (!shut(X, Z) && !isWater(X, Z)) { z.spawn = [X, Z]; return; } } }); }
// the playable area: the main world, a road east, and the village at its end
// ---------- walking: where one step really ends, and whether the way ahead is free ----------
const WK = { block: false, ang: 0, wait: 0, vis: 0, t: 0 };
function footStep(p, lx, lz) {
  if (inside) return collide(p, 0.3, hall ? hall.bounds : guest ? guest.bounds : home.bounds, hall ? hall.walls : guest ? guest.walls : undefined);
  if (swim.step(p, lx, lz, p === state, LOCK.on)) return;
  landStep(p, lx, lz); for (let k = 0; k < 2; k++) { collide(p, 0.35, BIG, BUILDINGS); circleCollide(p, 0.35); } landStep(p, lx, lz);
}
const _w = { x: 0, z: 0 }, swim = createSwim({ say, gain, spawn, sfx: { splash: () => snd.sfx.water('splash'), paddle: () => snd.sfx.water('paddle') }, tired: () => life.energy < 6 }); window.__swim = swim; window.__cz = coastZ; window.__climbTry = (a) => (CLIMB.at = climbWay(a)); window.__climbGo = () => climbOver();
// a low wall or fence in the way: we can climb over it, when there is free ground right behind
const CLIMB = { t: 0, at: null, ray: new THREE.Raycaster() };
const HOLY = [LANDMARKS.graveSW, LANDMARKS.graveMid, LANDMARKS.graveNE].filter(Boolean);
// It is enough to stand near and look at it, a little to the side is fine too. The button comes by itself.
const lowThing = (x, z) => solidAt(x, z) || BUILDINGS.some((b) => b.h > 0.3 && inBuilding(b, x, z)) || lotRails.some((q) => Math.abs(q[0] - x) < q[3] && Math.abs(q[1] - z) < q[2]);
function climbWay(a) { const dx = Math.sin(a), dz = Math.cos(a); let low = 0, high = 0, to = 0, top = 0; for (let d = 0.3; d <= 3.3; d += 0.12) { const x = state.x + dx * d, z = state.z + dz * d; { const w = BUILDINGS.find((b) => b.wall > 1.3 && inBuilding(b, x, z, 0.1)); if (w) top = Math.max(top, w.wall); } if (BUILDINGS.some((b) => b.h > 1.65 && !b.wall && inBuilding(b, x, z, 0.1)) || isWater(x, z)) return null; if (lowThing(x, z)) { if (!low) low = d; high = d; continue; } if (!low) { if (d > 1.25) return null; continue; } _w.x = x; _w.z = z; footStep(_w, x, z); if (Math.hypot(_w.x - x, _w.z - z) < 0.03) { to = d; break; } }
  if (!to) return null; const x = state.x + dx * to, z = state.z + dz * to; if (HOLY.some((L) => Math.abs(L.x - x) < Math.max(L.hw, L.hd) + 0.5 && Math.abs(L.z - z) < Math.max(L.hw, L.hd) + 0.5)) return null;
  const skip = new Set([me && me.group, partner && partner.group, myPet, partnerPet, ...crowd.list.map((n) => n.av.group), ...neighbourNpcs.map((n) => n.av.group)]), R = CLIMB.ray, all = scene.children.filter((o) => o.visible && !skip.has(o) && !o.isSprite && !o.isPoints); R.camera = camera; R.near = 0.1; R.far = Math.min(to, low + 0.7);
  if ([top + 0.14 > 1.66 ? top + 0.14 : 1.66, 2.3].every((h) => { R.set(new THREE.Vector3(state.x, h, state.z), new THREE.Vector3(dx, 0, dz)); return R.intersectObjects(all, true).length > 0; })) return null; return { x, z, x0: state.x, z0: state.z, ry: a, top, low, high }; }
function climbLook(dt) { if (inside || busy || driving || boating || passenger || roof.zone || nh.zone || state.y > 0.6 || (moveMag > 0.1 && !WK.block)) { CLIMB.t = 0.12; if (CLIMB.at && (inside || busy || Math.hypot(CLIMB.at.x0 - state.x, CLIMB.at.z0 - state.z) > 0.3)) CLIMB.at = null; return; }
  const same = CLIMB.lx === state.x && CLIMB.lz === state.z && CLIMB.lr === state.ry; if ((CLIMB.t -= dt) > 0 || (same && CLIMB.done)) return; CLIMB.t = 0.3; CLIMB.done = same; CLIMB.lx = state.x; CLIMB.lz = state.z; CLIMB.lr = state.ry; CLIMB.at = null;
  for (const o of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2]) if ((CLIMB.at = climbWay(state.ry + o))) return; }
// how high the thing in front really is: looked at from the top down, o metres to the side of us
function barTop(c, o) { const R = CLIMB.ray, dx = Math.sin(c.ry), dz = Math.cos(c.ry), skip = new Set([me.group, partner && partner.group, myPet, partnerPet]), all = scene.children.filter((q) => q.visible && !skip.has(q) && !q.isSprite && !q.isPoints); R.camera = camera; R.near = 0.02; R.far = c.high + 0.45;
  for (let h = 1.62; h > 0.45; h -= 0.06) for (const w of [0, 0.16, -0.16]) { R.set(new THREE.Vector3(c.x0 + dz * (o + w), h, c.z0 - dx * (o + w)), new THREE.Vector3(dx, 0, dz)); if (R.intersectObjects(all, true).length) return h + 0.03; } return 0.95; }
// a post right in front of us: cross beside it, where only the wire or the rail is
function lowSide(c) { let h = barTop(c, 0), o = 0; if (h > 1.05) for (const q of [0.5, -0.5]) { const x = c.x + Math.cos(c.ry) * q, z = c.z - Math.sin(c.ry) * q; _w.x = x; _w.z = z; footStep(_w, x, z); if (Math.hypot(_w.x - x, _w.z - z) > 0.03) continue; const k = barTop(c, q); if (k < h - 0.15) { h = k; o = q; } } return [h, o]; }
// we always go over square to the wall: at a slant the body would brush through it. The shortest way to it is the straight one
function squareTo(c) { const from = (a) => { const dx = Math.sin(a), dz = Math.cos(a); for (let d = 0.06; d < 1.6; d += 0.03) if (lowThing(state.x + dx * d, state.z + dz * d)) return d; return 9; }; let best = 9; const L = []; for (let k = -24; k <= 24; k++) { const a = c.ry + k * 0.055, d = from(a); L.push([a, d]); if (d < best) best = d; }
  const near = L.filter((q) => q[1] <= best + 0.001); if (best > 1.5) return c; const mid = near[near.length >> 1][0]; for (const a of [mid, (mid * 2 + c.ry) / 3]) { const q = Math.abs(a - c.ry) > 0.04 && climbWay(a); if (q) return q; } return c; }
function climbOver() { const c0 = CLIMB.at; if (!c0) return; const c = squareTo(c0); CLIMB.at = null; const x0 = state.x, z0 = state.z; if (LOCK.on) setLock(false); faceTo(x0, z0, c.ry);
  const [h0, o] = c.top > 1.3 ? [c.top, 0] : lowSide(c), ox = Math.cos(c.ry) * o, oz = -Math.sin(c.ry) * o, h = clamp(h0, 0.6, 1.75), tall = h > OVER.tall, T = tall ? OVER.high : OVER.low, D = Math.hypot(c.x - x0, c.z - z0), b = Math.min(D, (c.low + c.high) / 2), sx = Math.sin(c.ry), sz = Math.cos(c.ry); let hit = 0;
  startBusy('Climbing over', T, { pose: 'climb', at: [x0 + sx * b + ox, h, z0 + sz * b + oz], tick() { me.poseT = busy.t; const u = Math.min(1, busy.t / T), d = overPath(u, b, D, tall); const k = Math.min(1, u / 0.16); state.x = x0 + sx * d + ox * k; state.z = z0 + sz * d + oz * k; if (!hit && u > (tall ? 0.77 : 0.7)) { hit = 1; for (let i = 0; i < 4; i++) spawn('steam', state.x + (Math.random() - 0.5) * 0.4, 0.06, state.z + (Math.random() - 0.5) * 0.4, 0.15, 0.5, 0.14, 0.35); } }, cleanup() { if (!busy) { const near0 = Math.hypot(state.x - x0, state.z - z0) < b; state.x = near0 ? x0 : c.x + ox; state.z = near0 ? z0 : c.z + oz; } }, onEnd() { state.x = c.x + ox; state.z = c.z + oz; gain('energy', -1.5); } }); }
// the speed of what we ride, in km/h
let spdV = 0, spdT = 0;
function speedo(dt, x0, z0) { const on = driving || boating || (cab && cab.riding()) || (passenger && partnerTarget) || SPR.on; if (dt > 0) { const v = Math.min(30, Math.hypot(state.x - x0, state.z - z0) / dt); spdV += (v - spdV) * Math.min(1, dt * 4); } if ((spdT -= dt) > 0) return; spdT = 0.25; $('kmh').classList.toggle('hidden', !on || inside); if (on) $('kmh').textContent = Math.round(spdV * 3.6) + ' km/h'; }
// how far we get from (x,z) towards an angle, for a way of the given length
function wayFree(x, z, ang, len) { _w.x = x; _w.z = z; const n = Math.ceil(len / 0.15), s = len / n, dx = Math.sin(ang), dz = Math.cos(ang); for (let i = 0; i < n; i++) { const a = _w.x, b = _w.z; _w.x += dx * s; _w.z += dz * s; footStep(_w, a, b); } return (_w.x - x) * dx + (_w.z - z) * dz; }
// hands free and something small is in the way: the shorter side to walk around it, or null at a real dead end
function wayRound(x, z, ang) { let best = null; for (const s of [1, -1]) for (let r = 0.6; r <= 3; r += 0.6) { const a = ang + s * 1.45; if (wayFree(x, z, a, r) < r * 0.75) break; if (wayFree(_w.x, _w.z, ang, 1.8) > 1.6) { if (!best || r < best.r) best = { a, r: r + 0.15 }; break; } } return best; }
const BIG = { x0: -1e5, x1: 1e5, z0: -1e5, z1: 1e5 };
dressWorld(scene);
const sky = createSky(scene, lights, camera);
let wetV = 0;
sky.state.onThunder = () => { if (!inside) snd.thunder(0.5); };
// two homes: homes[0] is the family home (as it always was), homes[1] the new one, where we live now. `home` is the one we are in or were in last.
const radio = createRadio({ $, say: (t, ms) => say(t, ms), ctx: () => snd.radioCtx(), volume: () => snd.radioVol() });
const diaryBook = createDiary({ life, save: () => saveLife(), album: () => albumLoad(), names: () => (profile.name || 'You') + ' & ' + (pairName() || 'my partner'), me: () => profile.name || '', partner: () => pairName(), send: (d) => net.sendAct(d), say: (t, ms) => say(t, ms) });
const PIC0 = [[-7.99, HOME_Z[0] - 2.1], [-3.085, HOME_Z[1] + 5.35]], homes = [buildHome(scene), buildHome2(scene)]; let home = homes[0], curHome = 0, nh = null, artCorner = null; const OLD_DOOR = { x: 0, z: 0 };
if (life.homeLot === 1) { life.homeLot = 0; }   // the new home stands on this plot now: the family home goes back to its own corner
if (!life.nhV) { life.nhV = 1; const i = (life.deeds || []).findIndex((d) => d.id === 'lot1'); if (i >= 0) { life.deeds.splice(i, 1); life.coins += 400; } if (!Array.isArray(life.furn2)) life.furn2 = START2.map(([id, x, z, ry], k) => ({ uid: 'n' + k, id, x, z: HOME_Z[1] + z, ry })); }
const furn = (i = curHome) => i ? life.furn2 : life.furniture;
if (!(life.houseTier >= 1)) { life.houseTier = 1; if (life.furnV) { const tent = ['mat', 'firepit', 'basin']; life.furniture = (life.furniture || []).filter((r) => !tent.includes(r.id)); life.delivery = life.delivery || []; ['bed', 'wardrobe', 'table', 'chair', 'chair', 'sofa'].forEach((id) => { if (!life.furniture.some((r) => r.id === id) && !life.delivery.includes(id)) life.delivery.push(id); }); } }
const TIERS = [{ name: 'Tent' }, { name: 'Family home' }, { name: 'Family home with the upstairs room', cost: 2500 }];
const OWN_REL = [{ x0: -4.05, x1: 4.05, z0: -5.05, z1: 5.05, h: 7.4 }, { x0: -3.05, x1: -1.4, z0: 5, z1: 6.0, h: 0.6 }, { x0: 0.05, x1: 1.7, z0: 5, z1: 5.85, h: 0.6 }];   // house, front steps, seat
const ownRectsNow = () => OWN_REL.map((r) => { const a = homeAt(r.x0, r.z0), b = homeAt(r.x1, r.z1); return { x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), z0: Math.min(a.z, b.z), z1: Math.max(a.z, b.z), h: r.h, own: r.h > 5 ? 1 : 0 }; });
const homeLot = () => HOME_LOTS.find((l) => l.id === (life.homeLot | 0)) || HOME_LOTS[0];
const VISIT_SPOT = { x: 0, z: 0 };
// put the home (house, door, zone, visitors' spot) on the chosen plot
function placeHome() { const l = homeLot(); moveHomeTo(l.x, l.z, l.id === 0 ? Math.PI : 0); setTimeout(syncZoneSpawns, 0); Object.assign(OLD_DOOR, homeAt(OURHOME.door.x, OURHOME.door.z)); Object.assign(HOME_DOOR_OUT, NH_DOOR); Object.assign(VISIT_SPOT, NH_VISIT); }
let ownRects = [];
// the home sign shows who lives here: one name when single, both names for a couple
let homeSign = null;
function updateHomeSign() {
  const me1 = (profile.name || 'You').trim(), text = 'Family home';
  const at = homeAt(-1.0, 5.07); if (homeSign) { scene.remove(homeSign); homeSign.userData.free(); } homeSign = boardMesh(text, 0.62, 0.3, { bg: '#26343f', fg: '#f5e3b0' }); homeSign.position.set(at.x, 2.05, at.z); homeSign.rotation.y = HOME_POS.ry; scene.add(homeSign);
}
function applyTier() { updateHomeSign(); homes[0].setTier(life.houseTier); lights.setHouseTier(life.houseTier); ownRects.forEach((r) => BUILDINGS.splice(BUILDINGS.indexOf(r), 1)); ownRects = [...ownRectsNow(), ...nhRects()]; BUILDINGS.push(...ownRects); }
const indoorSun = new THREE.DirectionalLight(0xfff1dd, 1.9);
indoorSun.position.set(7, 15, OZ + 8); indoorSun.target.position.set(0, 0, OZ); scene.add(indoorSun, indoorSun.target);
indoorSun.castShadow = true; indoorSun.shadow.mapSize.set(1024, 1024); indoorSun.shadow.bias = -0.0004;
Object.assign(indoorSun.shadow.camera, { left: -13, right: 13, top: 11, bottom: -11, near: 1, far: 45 }); indoorSun.visible = false;
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

function swatches(containerId, list, key) {
  const box = $(containerId); box.innerHTML = '';
  list.forEach((col, i) => {
    const b = document.createElement('button'); b.className = 'sw' + (profile[key] === i ? ' on' : ''); b.style.background = col; b.setAttribute('aria-label', key + ' ' + (i + 1));
    b.onclick = () => { profile[key] = i; if (key === 'hair') profile.outfit.hairC = null; saveProfile(); swatches(containerId, list, key); refreshPreview(); }; box.appendChild(b);
  });
}
swatches('skinSw', SKIN_TONES, 'skin'); swatches('hairSw', HAIR_COLORS, 'hair');
document.querySelectorAll('#buildSw button').forEach(b => { b.classList.toggle('on', +b.dataset.b === profile.build); b.onclick = () => { profile.build = +b.dataset.b; profile.longHair = !!profile.build; if (!profile.name || firstLook) firstOutfit(); saveProfile(); drawBody(); document.querySelectorAll('#buildSw button').forEach(x => x.classList.toggle('on', x === b)); refreshPreview(); }; });
// height in centimetres and the size of the body: the clothes are cut again on the new body
const TALL = [180, 177], bodyScale = (p) => p.hgt >= 145 && p.hgt <= 200 ? p.hgt / TALL[p.build ? 1 : 0] : 1, SIZE = ['Very slim', 'Slim', 'Normal', 'A little full', 'Full', 'Heavy', 'Very heavy'];
function drawBody() { const h = profile.hgt || TALL[profile.build ? 1 : 0], g = profile.girth ?? 1, inch = Math.round(h / 2.54); $('hgt').value = h; $('hgtT').textContent = h + ' cm · ' + Math.floor(inch / 12) + ' ft ' + inch % 12 + ' in'; $('girth').value = g; $('girthT').textContent = SIZE[Math.min(6, Math.round(g * 2))]; $('strong').checked = !!profile.strong; }
$('hgt').oninput = (e) => { profile.hgt = +e.target.value; drawBody(); if (prevAv) prevAv.group.scale.setScalar(bodyScale(profile)); }; $('hgt').onchange = () => { saveProfile(); refreshPreview(); };
$('girth').oninput = (e) => { profile.girth = +e.target.value; drawBody(); refreshPreview(); }; $('girth').onchange = () => saveProfile(); $('strong').onchange = (e) => { profile.strong = e.target.checked ? 1 : 0; saveProfile(); refreshPreview(); };
// asked once, the first time on this phone. Later it opens from the wardrobe at home or from Settings
const FIRST_HERS = { full: 'salwar', fullC: 5 }; let firstLook = false; function firstOutfit() { Object.assign(profile.outfit, W.defaultOutfit(profile.shirt), profile.build ? FIRST_HERS : {}, { bag: 'pack', bagC: profile.build ? 18 : 9 }); }
function openLook(first) { firstLook = !!first; $('nameInput').value = profile.name; $('lookTitle').textContent = first ? 'Welcome to Namma Ooru' : 'My name and look'; $('lookSub').textContent = first ? 'We ask this only once. You can change it later at the wardrobe at home.' : 'Clothes and hair styles are in the wardrobe.'; $('lookDone').textContent = first ? 'Go to the village' : 'Done'; $('settings').classList.add('hidden'); $('menu').classList.remove('hidden'); drawBody(); refreshPreview(); }
$('lookDone').onclick = () => { const n = $('nameInput').value.trim().slice(0, 14); if (!n) { say('Type your name first'); return $('nameInput').focus(); } profile.name = n; saveProfile(); $('menu').classList.add('hidden'); if (firstLook) { firstLook = false; if (profile.outfit.full === 'salwar' && !life.wardrobe.includes('full:salwar')) { life.wardrobe.push('full:salwar'); saveLife(); } return begin(); } rebuildMe(); updateHomeSign(); net.sendLook(helloData()); say('Saved'); };
$('lookBtn').onclick = () => openLook(false); $('wardLook').onclick = () => { closeWard(); openLook(false); };

// ---------- avatars ----------
const shade = (av) => { av.group.traverse(o => { if (o.isMesh) o.castShadow = !o.userData.fine; }); return av; };
// the players choose a face; everybody else gets one of their own
const makeAvatar = (p0, img, name, lazy) => { const own = p0 === profile || !!p0.own, p = own ? p0 : { ...p0, ...villager(p0) }; return charactersReady() ? shade(new Avatar3({ lazy: !!lazy, skin: SKIN_TONES[p.skin], hair: HAIR_COLORS[p.hair], outfit: p.outfit || W.defaultOutfit(p.shirt), longHair: p.longHair, build: p.build || 0, name, scale: p.scale || bodyScale(p), fit: !p.scale, kid: !!p.kid, girth: Math.max(0, Math.min(3, Number(p.girth ?? 1) || 0)), strong: !!p.strong, face: p.face, ready: !own, old: !!p.old })) : shade(new Avatar({ skin: SKIN_TONES[p.skin], hair: HAIR_COLORS[p.hair], shirt: SHIRT_COLORS[p.shirt], longHair: p.longHair, build: p.build || 0, selfieImg: img, name })); };
let me = null, partner = null, partnerTarget = null, partnerInfo = null;
const state = { x: 0, z: 12, y: 0, ry: Math.PI, sp: 0 };
let inside = false;

// small preview scene in the menu
let prevR = null, prevT = 0;   // made only when this screen is opened
// a small extra picture is over: its picture memory is given back and a fresh canvas is left in its place
function endGL(r) { const cv = r.domElement, n = cv.cloneNode(false); n.removeAttribute('width'); n.removeAttribute('height'); r.setAnimationLoop(null); cv.replaceWith(n); r.dispose(); r.forceContextLoss(); }
const prevS = new THREE.Scene(); const prevC = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
prevS.add(new THREE.HemisphereLight(0xffffff, 0x888888, 1.4)); const pl = new THREE.DirectionalLight(0xffffff, 1.2); pl.position.set(2, 3, 4); prevS.add(pl);
prevC.position.set(0, 1.0, 4.05); prevC.lookAt(0, 0.92, 0);
let prevAv = null;
function refreshPreview() { if (prevAv) prevS.remove(prevAv.group); prevAv = makeAvatar(profile, null, ''); prevS.add(prevAv.group); }
function renderPreview(t) {
  if (!$('menu').classList.contains('hidden') && prevAv) { if (!prevR) prevR = new THREE.WebGLRenderer({ canvas: $('preview'), antialias: true, alpha: true });
    const s = $('preview'); const w = s.clientWidth, h = s.clientHeight;
    if (s.width !== w * 2) { prevR.setPixelRatio(2); prevR.setSize(w, h, false); prevC.aspect = w / h; prevC.updateProjectionMatrix(); }
    prevAv.group.rotation.y = Math.sin(t / 1500) * 0.5; prevAv.update(0.016, 0); prevR.render(prevS, prevC); prevT = t;
  } else if (prevR && t - prevT > 15000) { endGL(prevR); prevR = null; }
}

// ---------- particles (steam, hearts) ----------
function glyphTex(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  if (kind === 'heart') { x.fillStyle = '#ff4f7b'; x.font = 'bold 52px system-ui'; x.textAlign = 'center'; x.fillText('\u2665', 32, 50); }
  else { const g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
  return new THREE.CanvasTexture(c);
}
const TEX = { heart: glyphTex('heart'), steam: glyphTex('steam') };
const particles = [];
function spawn(kind, x, y, z, vy, life, size, op = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX[kind], transparent: true, depthWrite: false }));
  s.position.set(x + (Math.random() - 0.5) * 0.3, y, z + (Math.random() - 0.5) * 0.3); s.scale.setScalar(size); scene.add(s); particles.push({ s, vy, life, t: 0, size, op });
}
function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]; p.t += dt; p.s.position.y += p.vy * dt; p.s.material.opacity = p.op * Math.max(0, 1 - p.t / p.life); p.s.scale.setScalar(p.size * (1 + p.t * 0.5));
    if (p.t >= p.life) { scene.remove(p.s); p.s.material.dispose(); particles.splice(i, 1); }
  }
}

// ---------- networking ----------
const clockEl = $('clock'), partnerEl = $('partner'), toast = $('toast');
function say(msg, ms = 2600) { toast.textContent = msg; toast.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => toast.classList.remove('on'), ms); }
const helloData = () => ({ name: profile.name || 'Player', skin: profile.skin, hair: profile.hair, shirt: profile.shirt, outfit: profile.outfit, longHair: profile.longHair, build: profile.build, hgt: profile.hgt, girth: profile.girth, strong: profile.strong, face: profile.face });
const voiceAudio = new Audio(); voiceAudio.autoplay = true;
let remoteBathing = false;
async function setPartner(d) {
  const pos = partner ? partner.group.position.clone() : new THREE.Vector3(state.x + 2, 0, state.z);
  if (partner) scene.remove(partner.group);
  partner = makeAvatar({ ...d, own: true }, null, d.name); partner.star = true; partner.group.position.copy(pos); scene.add(partner.group); partnerInfo = d; if (d.name && life.partnerName !== d.name) { life.partnerName = d.name; saveLife(); updateHomeSign(); }
}
const net = new Net({
  async onHello(d) { await setPartner(d); partnerTarget = null; partnerEl.textContent = d.name + ' joined'; say(d.name + ' joined the village'); if (mem) mem.hello(); diaryBook.hello(); report.hello(); if (artCorner && life.paints.length) artCorner.share(); if (tasks) tasks.hello(); if (nh) nh.greens.hello(); if (ground) ground.hello(); if (kitchen) kitchen.hello(); if (wildBook) wildBook.hello(); if (artBook().me.length) net.sendAct({ k: 'art', love: artBook().me }); if (roof && life.roofT) net.sendAct({ k: 'roof', t: life.roofT, w: life.wash, p: life.pots }); net.sendAct({ k: 'hold', p: heldNow || null }); },
  async onLook(d) { await setPartner(d); },
  onState(m) { partnerTarget = m; },
  onEmote() { if (partner) partner.waveT = 2; },
  onVoice(stream) { voiceAudio.srcObject = stream; voiceAudio.play().catch(() => {}); say('Voice connected'); },
  onAct: handleAct,
  hello: () => helloData(),
  onStatus(s) {
    const who = pairName(); if (s.state === 'waiting' && !s.quiet) { $('codeBig').textContent = s.code; $('pairCode').classList.remove('hidden'); $('pairNew').classList.add('hidden'); $('pairText').textContent = 'Send this code to your partner. When they type it, or tap your link, you are together. Keep the game open.'; }
    else if (s.state === 'connecting') $('pairText').textContent = 'Connecting…';
    else if (s.state === 'connected') { clearTimeout(goneT); $('pair').classList.add('hidden'); if (s.first) setTimeout(() => say('💞 You are connected. From now on the two phones find each other by themselves.', 6000), 2500); }
    else if (s.state === 'lost') { say(who + ' went away. We join again by ourselves when they are back.', 4000); clearTimeout(goneT); goneT = setTimeout(partnerGone, 20000); }
    else if (s.state === 'error') { pairView(); $('pairText').textContent = s.message; }
    partnerPill();
  },
});
// ---------- playing together: connect once, from inside the game ----------
let goneT = 0; const pairName = () => (net.pair && net.pair.name) || (partnerInfo && partnerInfo.name) || life.partnerName || 'Your partner';
function partnerPill() { if (partner) return; const p = net.pair; partnerEl.textContent = p ? pairName() + ' is away' : '💞 Play together'; partnerEl.classList.toggle('call', !p); }
// the partner's phone has been away for a while: they step out of the village (never in the middle of something together)
function partnerGone() { if (net.connected() || !partner || partner.demo) return; if (busy || passenger) { goneT = setTimeout(partnerGone, 5000); return; } scene.remove(partner.group); partner = null; partnerTarget = null; remoteBathing = false; if (ground) ground.act({ k: 'drops', l: [] }); if (partnerVeh) partnerVeh.visible = false; if (partnerPet) partnerPet.visible = false; partnerPill(); }
function pairView() { const on = net.connected(), p = net.pair; $('pairCode').classList.add('hidden'); $('pairNew').classList.toggle('hidden', !!p || on); $('pairAgain').classList.toggle('hidden', !p || on); $('pairForget').classList.toggle('hidden', !p); $('pairText').textContent = on ? 'You and ' + pairName() + ' are in the village together.' : p ? pairName() + ' is not in the game now. When both of you open it, the phones connect by themselves.' : 'Do this once. After that the two phones find each other by themselves. One of you makes a code, the other types it.'; }
function openPair() { $('settings').classList.add('hidden'); pairView(); $('pair').classList.remove('hidden'); if (net.mode === 'code' && net.isHost && net.code && !net.connected()) { $('codeBig').textContent = net.code; $('pairCode').classList.remove('hidden'); $('pairNew').classList.add('hidden'); } }
partnerEl.onclick = openPair; $('pairBtn').onclick = openPair; $('pairClose').onclick = () => $('pair').classList.add('hidden');
$('hostBtn').onclick = () => { $('pairText').textContent = 'Making a code…'; net.host(); }; $('joinBtn').onclick = () => { if ($('codeInput').value.trim().length < 5) return say('Type the 5 letters of the code'); net.join($('codeInput').value); };
$('pairAgain').onclick = () => { net.auto(); $('pairText').textContent = 'Looking for ' + pairName() + '…'; }; $('pairForget').onclick = () => showDialog('Use a new code?\n\nOnly needed when one of you has a new phone. Nothing in your home is lost.', [{ label: 'Yes, new code', cls: 'primary', fn() { net.forget(); partnerGone(); pairView(); partnerPill(); } }, { label: 'No' }]);
const pairLink = () => location.origin + location.pathname + '?join=' + net.code;
$('copyBtn').onclick = async () => { try { await navigator.clipboard.writeText(net.code); say('Code copied'); } catch { say('Code: ' + net.code); } };
$('shareBtn').onclick = async () => { const text = 'Join me in Namma Ooru. Code: ' + net.code; try { if (navigator.share) await navigator.share({ title: 'Namma Ooru', text, url: pairLink() }); else { await navigator.clipboard.writeText(text + '\n' + pairLink()); say('Copied. Paste it in a message to your partner.'); } } catch (e) {} };

async function start(mode) {
  if (me) scene.remove(me.group);
  me = makeAvatar(profile, null, profile.name || 'You'); me.star = true; scene.add(me.group);
  $('menu').classList.add('hidden'); $('hud').classList.remove('hidden');
  state.x = ZONES[0].spawn[0]; state.z = ZONES[0].spawn[1]; yaw = NEWHOME.ry; state.ry = NEWHOME.ry + Math.PI;
  if (mode === 'demo') startDemo();
  if (params.has('home')) enterHome(params.get('home') === 'old' ? 0 : 1);
}
// into the village. A partner we know is looked for by itself; a link with a code connects at once
function begin() { start('solo'); const code = (params.get('join') || '').replace(/[^A-Za-z0-9]/g, ''); if (code) try { history.replaceState(null, '', location.pathname); } catch (e) {} if (code.length === 5) { openPair(); $('pairNew').classList.remove('hidden'); $('codeInput').value = code; net.join(code); } else net.auto(); partnerPill(); }

function startDemo() {
  partner = makeAvatar({ skin: 2, hair: 0, shirt: 1, longHair: true, build: 1 }, null, 'Partner'); partner.star = true; scene.add(partner.group); partner.demo = true; partnerEl.textContent = 'Demo partner';
  partner.group.position.set(state.x + 1.6, 0, state.z + 0.5);
}

// ---------- input: joystick, keyboard, camera drag ----------
const input = { jx: 0, jy: 0, keys: {} };
const joy = $('joy'), knob = $('knob'), joyLock = $('joyLock'); let joyId = null; const JR = 48;
// Hands free: push the stick up onto the small lock and let go. You keep going the way you look; drag the screen to turn, touch the stick to stop.
// In a vehicle the stick still steers while locked, pull it down to stop.
const LOCK = { on: false, walk: false, arm: false, bad: 0, tries: 0, round: null };
const lockIcon = (open) => `<svg viewBox="0 0 24 24" class="ic"><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="${open ? 'M8.5 11V7.500a3.500 3.500 0 0 1 6.800-1.200' : 'M8.500 11V7.500a3.500 3.500 0 0 1 7 0V11'}"/></svg>`;
function lockView() { joy.classList.toggle('locked', LOCK.on); joyLock.className = (LOCK.on ? 'on' : LOCK.arm ? 'arm' : '') + (LOCK.on || joyId !== null ? '' : ' hidden');
  joyLock.innerHTML = LOCK.on && !driving && !boating ? `<b>${LOCK.walk ? 'Walk' : 'Run'}</b>` : lockIcon(!LOCK.on && !LOCK.arm); if (joyId === null) knob.style.transform = LOCK.on ? `translate(0,${-JR * (LOCK.walk && !driving ? 0.5 : 1)}px)` : ''; }
function setLock(on) { if (LOCK.on === on) return; LOCK.on = on; LOCK.bad = LOCK.tries = 0; LOCK.round = null; if (on) LOCK.walk = false; LOCK.arm = false; lockView(); }
const lockAllowed = () => !busy && !placing && !passenger && !(cab && cab.riding()) && !mgFreeze && !(hunt && hunt.on);
const canSteer = () => LOCK.on && (driving || boating);
function joyMove(e) {
  const r = joy.getBoundingClientRect(); let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
  const arm = !LOCK.on && lockAllowed() && dy < -JR * 2.15 && Math.abs(dx) < JR * 1.1; if (arm !== LOCK.arm) { LOCK.arm = arm; lockView(); if (arm && navigator.vibrate) try { navigator.vibrate(12); } catch (_) {} }
  const d = Math.hypot(dx, dy); if (d > JR) { dx = dx / d * JR; dy = dy / d * JR; }
  knob.style.transform = `translate(${dx}px,${dy}px)`; input.jx = dx / JR; input.jy = -dy / JR; if (canSteer() && input.jy < -0.6) setLock(false);
}
joy.addEventListener('pointerdown', e => { joyId = e.pointerId; joy.setPointerCapture(joyId); if (LOCK.on && !canSteer()) setLock(false); joyMove(e); lockView(); e.preventDefault(); });
joy.addEventListener('pointermove', e => { if (e.pointerId === joyId) joyMove(e); });
const joyEnd = e => { if (e.pointerId === joyId) { const go = LOCK.arm && e.type === 'pointerup'; joyId = null; input.jx = input.jy = 0; LOCK.arm = false; if (go) { setLock(true); if (!life.lockTip) { life.lockTip = 1; say(driving || boating ? 'Locked. The stick steers; pull it down to stop' : 'Locked. Drag the screen to turn, touch the stick to stop', 4500); } } lockView(); } };
joy.addEventListener('pointerup', joyEnd); joy.addEventListener('pointercancel', joyEnd);
joyLock.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (!LOCK.on) return; if (driving || boating) setLock(false); else { LOCK.walk = !LOCK.walk; lockView(); } });
const STOPPERS = ['dlg', 'day', 'bag', 'settings', 'ward', 'ask'].map($).filter(Boolean);
function lockTick(dt, x, z) {   // let go by itself when a window opens, when something else starts, or when a wall is in the way
  if (!LOCK.on) return; if (!lockAllowed() || STOPPERS.some((q) => q.id !== 'ask' && !q.classList.contains('hidden')) || document.hidden) return setLock(false);
  const moved = Math.hypot(state.x - x, state.z - z); LOCK.bad = moved < 0.35 * dt ? LOCK.bad + dt : 0; if (driving || boating) { if (LOCK.bad > 1) setLock(false); }
}
function honk() { if (driving) (VEHICLES[driving].base === 'cycle' ? snd.sfx.bell : snd.sfx.horn)(); }
if ($('verInfo')) $('verInfo').textContent = window.__ver || '';
const runNo = () => { const b = $('runBtn'); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); };
$('runBtn').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (navigator.vibrate) try { navigator.vibrate(14); } catch (_) {} if (SPR.on) SPR.on = false; else if (SPR.breath < 0.25) { runNo(); say('Out of breath. Wait until the green ring fills a little.', 2400); } else if (life.energy < 10) { runNo(); say('Too tired to sprint. Rest or sleep first.', 3000); } else { SPR.on = true; if (!life.sprTip) { life.sprTip = 1; say('Sprint: ' + KMH.sprint + ' km/h in place of ' + KMH.run + ', for about 14 seconds. The green ring is your breath.', 5000); } } });
// the eye: hold it and drag to look behind, left and right while we keep walking or driving the same way. A short tap looks straight back, another tap ends it.
const GAZE = { id: null, y: 0, p: 0, cy: 0, cp: 0, moved: 0, t: 0, back: false }, gzb = $('gazeBtn');
gzb.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); GAZE.id = e.pointerId; GAZE.lx = e.clientX; GAZE.ly = e.clientY; GAZE.moved = 0; GAZE.t = e.timeStamp; try { gzb.setPointerCapture(e.pointerId); } catch (_) {} gzb.classList.add('on'); });
gzb.addEventListener('pointermove', (e) => { if (e.pointerId !== GAZE.id) return; const dx = e.clientX - GAZE.lx, dy = e.clientY - GAZE.ly; GAZE.lx = e.clientX; GAZE.ly = e.clientY; GAZE.moved += Math.abs(dx) + Math.abs(dy); if (GAZE.moved < 8) return; GAZE.back = false; GAZE.y = Math.max(-3.3, Math.min(3.3, GAZE.y - dx * 0.017)); GAZE.p = Math.max(-0.5, Math.min(0.6, GAZE.p + dy * 0.005)); });
const gazeEnd = (e) => { if (e.pointerId !== GAZE.id) return; GAZE.id = null; const tap = e.type === 'pointerup' && GAZE.moved < 8 && e.timeStamp - GAZE.t < 400; GAZE.back = tap && !GAZE.back; GAZE.y = GAZE.back ? Math.PI : 0; GAZE.p = 0; gzb.classList.toggle('on', GAZE.back); if (!life.gazeTip) { life.gazeTip = 1; say('Hold the eye and drag: look around while you keep going. Tap it: look behind you.', 5000); } };
gzb.addEventListener('pointerup', gazeEnd); gzb.addEventListener('pointercancel', gazeEnd);
// draw the picture with the eyes turned, but leave the way we go as it is
function gazeCam(dt, cam) { const show = !hall && !(hunt && hunt.on) && !mgFreeze; gzb.classList.toggle('hidden', !show); if (!show) { GAZE.y = GAZE.p = GAZE.cy = GAZE.cp = 0; GAZE.back = false; gzb.classList.remove('on'); } const k = 1 - Math.exp(-9 * dt); GAZE.cy += (GAZE.y - GAZE.cy) * k; GAZE.cp += (GAZE.p - GAZE.cp) * k; if (Math.abs(GAZE.cy) < 0.002 && !GAZE.y) GAZE.cy = 0; const y0 = yaw, p0 = pitch, q = Math.max(0.05, Math.min(1.2, pitch + GAZE.cp)) - pitch; yaw += GAZE.cy; pitch += q; cam(dt); yaw = y0 + (WC.turn || 0); WC.turn = 0; pitch = GAZE.cp ? p0 : pitch; }
$('hornBtn').addEventListener('pointerdown', (e) => { e.preventDefault(); honk(); });
addEventListener('keydown', e => { input.keys[e.code] = true; if (e.code === 'KeyE') ctxAct(); if (e.code === 'KeyH') honk(); }); addEventListener('keyup', e => { input.keys[e.code] = false; });

let yaw = 0, pitch = 0.42, dist = 6.5, camId = null, lastX = 0, lastY = 0;
const game = $('game');
// one finger turns the view; two fingers pinch to zoom in and out
const pts = new Map(); let pinchD = 0, indoorK = 1, tap = null;
// at home the view can be turned too: hy is how far round, hp how much higher or lower than the usual view
const look = { y: 0, p: 0 };
// pinched all the way in, the camera goes to the face (indoors, outdoors, in shops and on the roof); one finger then turns the view round the head
const NEAR = 2.4, FC = { on: false, k: 0, p: new THREE.Vector3(), l: new THREE.Vector3(), turn: 0, fov: 0 }, atHomeView = () => inside && !hall;
function zoomBy(f) { if (atHomeView()) indoorK = Math.max(0.13, Math.min(1.9, indoorK * f)); else dist = Math.max(0.7, Math.min(18, dist < 2.8 && dist * f > NEAR && f > 1 ? 2.81 : dist * f)); }
const faceD = () => atHomeView() ? indoorK / 0.45 * NEAR : dist;
// the walls between the rooms of our home: how far the camera can go from us in a direction before it would be in the next room (0: nothing in the way)
function roomWall(x, z, sx, cz, d, pad = 0.15) { const W = !guest && !hall && home.view.inner; let best = 0; if (W) for (const [x0, x1, z0, z1] of W) { let a = 0, b = d; for (const [p, v, lo, hi] of [[x, sx, x0 - pad, x1 + pad], [z, cz, z0 - pad, z1 + pad]]) { if (Math.abs(v) < 1e-5) { if (p < lo || p > hi) b = -1; continue; } const u = (lo - p) / v, w = (hi - p) / v; a = Math.max(a, Math.min(u, w)); b = Math.min(b, Math.max(u, w)); } if (a <= b && a > 0 && (!best || a < best)) best = a; } return best; }
// the last word: the camera never ends up behind such a wall. Right at our back it rises a little instead of going into our head. The view from above stays free
function roomCam() { if (!inside || hall || guest || PIC.on || petEye || placing || shotCam || (fridge && fridge.on)) return; const c = camera.position; if (c.y > 3.3) return; const dx = c.x - state.x, dz = c.z - state.z, d = Math.hypot(dx, dz); if (d < 0.05) return; const f = roomWall(state.x, state.z, dx / d, dz / d, d); if (!f) return;
  camera.getWorldDirection(_rc).multiplyScalar(Math.max(d, 0.6)).add(c); const t = clamp((c.y - 2.5) / 0.8, 0, 1), n0 = Math.max(0.12, f), y0 = n0 < 0.7 ? Math.min(2.7, Math.max(c.y, 1.62 + Math.sqrt(0.49 - n0 * n0) * 0.9)) : c.y, n = n0 + (Math.max(n0, d) - n0) * clamp((t - 0.3) / 0.7, 0, 1);   // pinching out: up along the wall first, then over it
  c.x = state.x + dx / d * n; c.z = state.z + dz / d * n; c.y = y0 + (3.3 - y0) * Math.min(1, t / 0.3); camera.lookAt(_rc.set(state.x, Math.min(_rc.y, 1.5), state.z)); }
const _rc = new THREE.Vector3();
function faceCam(dt) {
  const d0 = faceD(), on = d0 < NEAR - 0.01 && me && me.group.visible && !driving && !passenger && !boating && !placing && !mgFreeze && !(hunt && hunt.on) && !cricket.active && !sportsday.active && !skyView.on && !shotCam && !(fridge && fridge.on) && !PIC.on && !(cab && cab.riding()) && !(fair && fair.on);
  if (me && me.tag) me.tag.visible = !on;
  if (!on) { if (FC.on) { FC.on = false; } if (FC.fov) { FC.fov = Math.max(0, FC.fov - dt * 3); camera.fov = 55 - 21 * FC.fov; camera.updateProjectionMatrix(); } return; }
  const home1 = atHomeView(), H = me.bones && me.bones.Head, h = FC.h || (FC.h = new THREE.Vector3()); if (H) { H.getWorldPosition(h); h.y += 0.07 * me.group.scale.y; } else h.set(state.x, state.y + 1.6, state.z);
  if (!FC.on) { FC.on = true; FC.p.copy(camera.position); FC.l.copy(h); FC.turn = 0.9; }
  const cur = home1 ? look.y : yaw; if (FC.turn > 0) { FC.turn = camId !== null && pts.size === 1 ? 0 : FC.turn - dt; const q = me.group.rotation.y + 0.35 - cur, a = Math.atan2(Math.sin(q), Math.cos(q)) * (1 - Math.exp(-7 * dt)); if (home1) look.y += a; else yaw += a; }   // it comes round to the front first
  const a = home1 ? look.y : yaw, p = clamp((home1 ? look.p : pitch - 0.42) + 0.06, -0.35, 0.9), c = Math.cos(p), sx = Math.sin(a) * c, cz = Math.cos(a) * c; let d = Math.max(0.7, d0);
  const B = hall ? hall.bounds : home1 ? { x0: (guest ? GUESTV : home.view).x0, x1: (guest ? GUESTV : home.view).x1, z0: (guest ? GUESTV : home.view).z0, z1: (guest ? GUESTV : home.view).z1 } : null;
  if (B) { if (sx > 0.01) d = Math.min(d, (B.x1 - 0.12 - h.x) / sx); if (sx < -0.01) d = Math.min(d, (B.x0 + 0.12 - h.x) / sx); if (cz > 0.01) d = Math.min(d, (B.z1 - 0.12 - h.z) / cz); if (cz < -0.01) d = Math.min(d, (B.z0 + 0.12 - h.z) / cz); const q = roomWall(h.x, h.z, sx / c, cz / c, d * c); if (q) d = Math.min(d, q / c); d = Math.max(0.5, d); }
  else if (!roof.zone && !nh.zone) for (; d > 0.5 && BUILDINGS.some((b) => h.y < b.h + 0.4 && inBuilding(b, h.x + sx * d, h.z + cz * d, 0.15)); d -= 0.1);
  const w = Math.min(1, dt * 9), near = clamp((NEAR - d0) / (NEAR - 0.7), 0, 1); h.y -= 0.32 * (1 - near); FC.l.lerp(h, Math.min(1, dt * 14)); FC.p.lerp(FC.g ? FC.g.set(h.x + sx * d, h.y + Math.sin(p) * d, h.z + cz * d) : (FC.g = new THREE.Vector3(h.x + sx * d, h.y, h.z + cz * d)), w);
  camera.position.copy(FC.p); camera.lookAt(FC.l); const f = FC.fov + (near - FC.fov) * w; if (Math.abs(f - FC.fov) > 0.0005) { FC.fov = f; camera.fov = 55 - 21 * f; camera.updateProjectionMatrix(); }
}
const pinchDist = () => { const a = [...pts.values()]; return Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); };
game.addEventListener('pointerdown', e => { pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 2) { camId = null; pinchD = pinchDist(); } else { camId = e.pointerId; lastX = e.clientX; lastY = e.clientY; } tap = pts.size === 1 ? { x: e.clientX, y: e.clientY, t: performance.now() } : null; try { game.setPointerCapture(e.pointerId); } catch (_) {} });
game.addEventListener('pointermove', e => {
  if (pts.has(e.pointerId)) pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pts.size === 2 && pinchD > 10) { const nd = pinchDist(), f = pinchD / nd; pinchD = nd; zoomBy(f); return; }
  if (e.pointerId !== camId) return;
  if (inside && !hall) { if (PIC.on) return; const dx = e.clientX - lastX, dy = e.clientY - lastY; if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 7) return; tap = null; look.y -= dx * 0.006; look.p = Math.max(-0.55, Math.min(0.6, look.p + dy * 0.004)); lastX = e.clientX; lastY = e.clientY; return; }
  if (hunt && hunt.on) { hunt.drag(e.clientX - lastX, e.clientY - lastY); lastX = e.clientX; lastY = e.clientY; return; }
  yaw -= (e.clientX - lastX) * 0.006; pitch = Math.max(0.12, Math.min(1.1, pitch + (e.clientY - lastY) * 0.004)); lastX = e.clientX; lastY = e.clientY;
});
const camEnd = e => { pts.delete(e.pointerId); if (e.pointerId === camId) camId = null; if (pts.size === 1) { const [id, p] = [...pts.entries()][0]; camId = id; lastX = p.x; lastY = p.y; } }; game.addEventListener('pointerup', (e) => { if (tap && inside && !guest && !hall && !busy && !PIC.on && performance.now() - tap.t < 450) tapPicture(e.clientX, e.clientY); tap = null; camEnd(e); }); game.addEventListener('pointercancel', camEnd);
game.addEventListener('wheel', e => { zoomBy(Math.exp(Math.max(-0.4, Math.min(0.4, e.deltaY * 0.0013)))); }, { passive: true });

// ---------- HUD buttons ----------
{ const mb = $('menuBtn'), mn = $('actMenu'); const closeMenu = () => { mn.classList.add('hidden'); mb.classList.remove('on'); };
  mb.onclick = () => { const open = mn.classList.contains('hidden'); $('putBtn').classList.toggle('hidden', !taskT || !!rest || inside || !!driving || passenger || !!boating); mn.classList.toggle('hidden', !open); mb.classList.toggle('on', open); };
  mn.addEventListener('click', (e) => { if (e.target.closest('button') && e.target.id !== 'voiceBtn') closeMenu(); }); window.__closeMenu = closeMenu; }
$('waveBtn').onclick = () => { if (me) me.waveT = 2; net.sendEmote('wave'); };
let voiceOn = false;
$('voiceBtn').onclick = async () => {
  try {
    if (!voiceOn) { await net.enableVoice(); voiceOn = true; $('voiceBtn').textContent = 'Mic on'; $('voiceBtn').classList.add('on'); }
    else { voiceOn = false; net.muteVoice(true); $('voiceBtn').textContent = 'Mic off'; $('voiceBtn').classList.remove('on'); }
  } catch (e) { say('Microphone blocked. Allow it in browser settings.', 4000); }
};

// ---------- map ----------
const mapCv = $('mapCanvas'), mctx = mapCv.getContext('2d');
// a full-screen top-down map: drag to move, pinch or wheel or double-tap to zoom, tap a place to be guided there
const MAPB = { x0: -80, x1: 400, z0: -345, z1: 270 }, mv = { s: 1, cx: 120, cz: 40, min: 1, max: 16 }; let mapDpr = 1, mapOn = false;
const m2s = (x, z) => [(x - mv.cx) * mv.s + mapCv.clientWidth / 2, (z - mv.cz) * mv.s + mapCv.clientHeight / 2];
const s2m = (px, py) => [(px - mapCv.clientWidth / 2) / mv.s + mv.cx, (py - mapCv.clientHeight / 2) / mv.s + mv.cz];
let guide = null, beacon = null;   // the map only marks a destination: you walk or drive there
function setGuide(g) {
  clearGuide(); guide = g; if (!g.dynamic) { beacon = new THREE.Group(); const col = new THREE.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: 0.32, depthWrite: false, fog: false });
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 70, 12, 1, true), col); pillar.position.y = 35; const ring = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.14, 8, 28), new THREE.MeshBasicMaterial({ color: 0xffd24a, fog: false })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.2; beacon.add(pillar, ring); beacon.position.set(g.x, 0, g.z); scene.add(beacon); }
  $('guide').classList.remove('hidden'); $('guideName').textContent = g.name; $('map').classList.add('hidden'); mapOn = false; WAY.t = 0; if (!g.quiet) say('Guide on: ' + g.name + '. Follow the arrow.');
}
function clearGuide() { guide = null; if (beacon) { scene.remove(beacon); beacon = null; } $('guide').classList.add('hidden'); }
$('guideX').onclick = clearGuide;
// ---- how far still and how long: along the streets, for auto-drive, for a ride in an auto, taxi or bus, and for the guide arrow ----
const WAY = { t: 0, d: 0, pts: [], v: 0 };
const farText = (m) => m >= 995 ? (m / 1000).toFixed(1) + ' km' : Math.max(5, Math.round(m / (m > 60 ? 10 : 5)) * (m > 60 ? 10 : 5)) + ' m';
const timeText = (s) => { s = Math.max(5, Math.round(s / 5) * 5); return s < 60 ? s + ' s' : (s = Math.round(s / 10) * 10, Math.floor(s / 60) + ' min' + (s % 60 ? ' ' + s % 60 + ' s' : '')); };
function pathLeft(c) { let r = 0, x = c.x, z = c.z; for (let k = c.i; k < c.path.length; k++) { r += Math.hypot(c.path[k][0] - x, c.path[k][1] - z); x = c.path[k][0]; z = c.path[k][1]; } return r; }
function tripNow() { const own = driving && AUTO.c, cb = cab && cab.riding() && cab.cur.ph === 'ride' ? cab.cur : null, c = own || (cb && cb.v); if (!c || !c.hired) return null; const d = pathLeft(c); return { c, name: own ? AUTO.p.name : cb.p.name, d, t: d / Math.max(1.5, c.sp * (c.sp < 5 ? 0.86 : 0.68)) + 2 }; }
function guideWay(g) { const now = performance.now(), line = Math.hypot(g.x - state.x, g.z - state.z); if (now - WAY.t > 1200) { WAY.t = now; const p = line > 45 ? TR.way(state.x, state.z, g.x, g.z) : []; let r = 0, x = state.x, z = state.z; for (const q of p) { r += Math.hypot(q[0] - x, q[1] - z); x = q[0]; z = q[1]; } r += Math.hypot(g.x - x, g.z - z); WAY.ok = p.length > 0 && r < line * 3.5; WAY.pts = WAY.ok ? p : []; WAY.d = WAY.ok ? r : line * (line > 45 ? 1.25 : 1); }
  const v = driving ? VEHICLES[driving].vmax * 0.6 : boating ? KMH.boat / 3.6 : (LOCK.on && LOCK.walk ? KMH.walk : KMH.run) / 3.6 * 0.95; return { d: WAY.d, t: WAY.d / v }; }
let tripText = '', tripAt = 0;
function updateTrip() { if (performance.now() - tripAt < 250) return; tripAt = performance.now(); const T = inside ? null : tripNow(), el = $('trip'); let s = ''; if (T) s = T.name + ' · ' + farText(T.d) + ' · ' + timeText(T.t); el.classList.toggle('hidden', !T); document.body.classList.toggle('onway', !!(T || (guide && !inside))); if (T && el.textContent !== s) el.textContent = s;
  if (!T && guide && !inside) { const g = guide.dynamic ? guide.dynamic() : guide; if (g) { const w = guideWay(g); s = guide.name + ' · ' + farText(w.d) + ' · ' + timeText(w.t); } }
  if (mapOn && s !== tripText) { tripText = s; $('mapTrip').textContent = s; $('mapTrip').classList.toggle('hidden', !s); } }
function updateGuide() {
  updateTrip();
  if (!guide) return; const g = guide.dynamic ? guide.dynamic() : guide; if (!g) { clearGuide(); return; }
  const dx = g.x - state.x, dz = g.z - state.z, d = Math.hypot(dx, dz);
  if (d < (guide.dynamic ? 4 : 6) && !inside) { if (!guide.quiet) say('You have arrived: ' + guide.name); clearGuide(); return; }
  $('guide').style.visibility = inside || tripNow() ? 'hidden' : 'visible'; if (beacon) beacon.rotation.y += 0.01;
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx, th = Math.atan2(dx * rx + dz * rz, dx * fx + dz * fz);
  $('guideArrow').style.transform = 'rotate(' + th + 'rad)'; { const w = guideWay(g), s = ' ' + farText(w.d) + ' · ' + timeText(w.t); if ($('guideDist').textContent !== s) $('guideDist').textContent = s; }
}
function mapSize() { mapDpr = Math.min(2, window.devicePixelRatio || 1); mapCv.width = Math.round(mapCv.clientWidth * mapDpr); mapCv.height = Math.round(mapCv.clientHeight * mapDpr); mv.min = Math.min(mapCv.clientWidth / (MAPB.x1 - MAPB.x0), mapCv.clientHeight / (MAPB.z1 - MAPB.z0)) * 0.95; }
function mapClamp() { mv.s = Math.max(mv.min, Math.min(mv.max, mv.s)); mv.cx = Math.max(MAPB.x0, Math.min(MAPB.x1, mv.cx)); mv.cz = Math.max(MAPB.z0, Math.min(MAPB.z1, mv.cz)); }
function mapZoomAt(f, px, py) { const [wx, wz] = s2m(px, py); mv.s *= f; mapClamp(); const [nx, nz] = s2m(px, py); mv.cx += wx - nx; mv.cz += wz - nz; mapClamp(); drawMap(); }
function mapToMe() { mapSize(); mv.s = Math.max(mv.min, mapCv.clientWidth / 120); mv.cx = state.x; mv.cz = state.z; mv.follow = true; mapClamp(); drawMap(); }
// where our vehicles stand: the one we used last, and our own when a rented one is with us
const VEH_ICO = Object.fromEntries(Object.entries(VEHICLES).map(([k, v]) => [k, { cycle: '🚲', scooter: '🛵', bike: '🏍️', car: '🚗' }[v.base]]));
function parkedVeh() { const out = [], add = (k, x, z, rent) => { const V = VEHICLES[k]; if (V) out.push({ k, x, z, ico: VEH_ICO[k] || '🚗', label: rent ? 'Rented ' + V.word : 'My ' + V.name }); };
  if (life.veh && !driving) { const p = myVeh ? myVeh.position : life.vehPark; add(life.veh, p.x, p.z, life.rent); }
  if (life.rent && life.rent.own && life.rent.park) add(life.rent.own, life.rent.park.x, life.rent.park.z, false); return out; }
const mapVehs = () => [...(driving ? [] : parkedVeh()), ...petMark()];
const guideVeh = (v) => setGuide({ name: v.label, dynamic: () => { const q = [...parkedVeh(), ...petMark()].find((o) => o.label === v.label); return q ? { x: q.x, z: q.z } : null; } });
const vehBtn = () => { const v = mapVehs().find((o) => !o.pet); $('mapVeh').classList.toggle('hidden', !v); if (v) $('mapVeh').textContent = v.ico + ' My ride'; };
$('mapVeh').onclick = () => { const v = parkedVeh()[0]; if (!v) return vehBtn(); mapSize(); mv.s = Math.max(mv.s, mapCv.clientWidth / 120); mv.cx = v.x; mv.cz = v.z; mv.follow = false; mapClamp(); drawMap(); say(v.label + ' is parked here, ' + Math.round(Math.hypot(v.x - state.x, v.z - state.z)) + ' m away. Tap it for a guide.', 3500); };
function openMap() { tripText = '-'; vehBtn(); $('map').classList.remove('hidden'); mapOn = true; mapToMe(); }
$('mapBtn').onclick = () => { if (inside) return say('Go outside to use the map'); openMap(); };
$('mapClose').onclick = () => { $('map').classList.add('hidden'); mapOn = false; };
$('mapZoomIn').onclick = () => mapZoomAt(1.5, mapCv.clientWidth / 2, mapCv.clientHeight / 2); $('mapZoomOut').onclick = () => mapZoomAt(1 / 1.5, mapCv.clientWidth / 2, mapCv.clientHeight / 2);
const skyView = createSkyView({ camera, scene, zones: ZONES, state, partner: () => partner && partner.group.position.z < 200 ? partner.group.position : null, vehicles: mapVehs, guideVeh: (v) => guideVeh(v), guide: (g) => setGuide(g), map: () => openMap(), closed: () => updateClocks() });
$('map3d').onclick = () => { $('map').classList.add('hidden'); mapOn = false; skyView.open(); };
$('mapMe').onclick = mapToMe; $('mapPlaces').onclick = mapPlaces;
addEventListener('resize', () => { if (mapOn) { mapSize(); mapClamp(); drawMap(); } });
let mapSeen = 0, mapStep = () => {}; { let mx = 0, mz = 0, mr = 0, idle = 0, wait = 0, cost = 4; mapStep = (dt) => { if (!mapOn) return; wait -= dt * 1000; idle += dt; const m = Math.abs(state.x - mx) + Math.abs(state.z - mz) > 0.004 || Math.abs(state.ry - mr) > 0.01; if (wait > 0 || !m && idle < 0.7) return; idle = 0; mx = state.x; mz = state.z; mr = state.ry; if (mv.follow && m) { mv.cx = mx; mv.cz = mz; mapClamp(); } const a = performance.now(); drawMap(); cost += (performance.now() - a - cost) * 0.2; wait = cost < 9 ? 0 : cost * 1.6; window.__mapCost = cost; }; }   // the map goes with us while we run or ride setTimeout(syncZoneSpawns, 500);
{ const ptr = new Map(); let last = 0, moved = 0, pd = 0;
  mapCv.addEventListener('pointerdown', (e) => { mapCv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pd = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  mapCv.addEventListener('pointermove', (e) => { if (!ptr.has(e.pointerId)) return; const o = ptr.get(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptr.size === 1) { const dx = e.clientX - o[0], dy = e.clientY - o[1]; moved += Math.abs(dx) + Math.abs(dy); if (moved > 10) mv.follow = false; mv.cx -= dx / mv.s; mv.cz -= dy / mv.s; mapClamp(); drawMap(); }
    else if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = mapCv.getBoundingClientRect(); moved += 20; if (pd > 0) mapZoomAt(d / pd, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); pd = d; } });
  const up = (e) => { const had = ptr.has(e.pointerId); ptr.delete(e.pointerId); if (!had || ptr.size) return; if (moved < 10) { const r = mapCv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, now = Date.now();
      if (now - last < 320) { mapZoomAt(2, px, py); last = 0; return; } last = now; { const hitV = mapVehs().map((v) => { const [x, y] = m2s(v.x, v.z); return { v, d: Math.min(Math.hypot(x - px, y - py), Math.hypot(x - px, y + 24 - py)) }; }).filter((o) => o.d < 22).sort((a, b) => a.d - b.d)[0]; if (hitV) { setTimeout(() => { if (last) guideVeh(hitV.v); }, 340); return; } } let best = null, bd = 34; ZONES.forEach((z) => { const [x, y] = m2s(z.x, z.z), d = Math.hypot(x - px, y - py); if (d < bd) { bd = d; best = z; } }); const crowd = ZONES.filter((z) => { const [x, y] = m2s(z.x, z.z); return Math.hypot(x - px, y - py) < 34; }).length; if (best && (crowd > 1 || !best._lab) && mv.s < 9) { last = 0; mapZoomAt(2.4, px, py); say('Zoomed in. Tap the place again to get a guide.', 2400); return; } if (best) setTimeout(() => { if (!last) return; const g = { name: best.name.replace('Namma Ooru: ', ''), x: best.spawn[0], z: best.spawn[1] }; if (!driving) return setGuide(g); showDialog(g.name, [{ label: 'Drive there by itself', cls: 'primary', fn() { $('map').classList.add('hidden'); mapOn = false; autoGo({ name: g.name, x: best.x, z: best.z }); } }, { label: 'Only show me the way', fn: () => setGuide(g) }, { label: 'Close' }]); }, 340); } };
  mapCv.addEventListener('pointerup', up); mapCv.addEventListener('pointercancel', (e) => { ptr.delete(e.pointerId); });
  mapCv.addEventListener('wheel', (e) => { e.preventDefault(); const r = mapCv.getBoundingClientRect(); mapZoomAt(e.deltaY < 0 ? 1.25 : 0.8, e.clientX - r.left, e.clientY - r.top); }, { passive: false }); }
function mapPlaces() { const P = partner && partner.group.position.z < 200 ? [{ show: 'Guide me to my partner', name: 'Partner', icon: '💞', x: partner.group.position.x, z: partner.group.position.z, fn: () => setGuide({ name: 'Partner', dynamic: () => (partner && partner.group.position.z < 200 ? { x: partner.group.position.x, z: partner.group.position.z } : null) }) }] : [];
  picker.open({ title: 'Where to? The arrow shows the way', places: placeList(true), first: [...P, ...mapVehs().map((v) => ({ show: v.label, name: v.label, icon: v.ico, x: v.x, z: v.z, fn: () => guideVeh(v) }))], note: awayNote, go: (p) => { const g = { name: p.name.replace('Namma Ooru: ', ''), x: p.x, z: p.z }; $('map').classList.add('hidden'); mapOn = false; if (driving) { const q = placeList().find((o) => o.name === p.name) || p; autoGo({ ...g, x: q.x, z: q.z }); } else setGuide(g); } }); }
function drawMap() {
  if (!mapOn) return; if (mapCv.width !== Math.round(mapCv.clientWidth * mapDpr)) mapSize(); const W = mapCv.clientWidth, H = mapCv.clientHeight, s = mv.s, c = mctx; c.setTransform(mapDpr, 0, 0, mapDpr, 0, 0); c.fillStyle = '#9fd0e8'; c.fillRect(0, 0, W, H);
  const R = (x0, z0, x1, z1, col) => { const [a, b] = m2s(x0, z0), [c2, d] = m2s(x1, z1); c.fillStyle = col; c.fillRect(a, b, c2 - a, d - b); };
  const poly = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, z], k) => { const [a, b] = m2s(x, z); k ? c.lineTo(a, b) : c.moveTo(a, b); }); c.closePath(); c.fill(); };
  R(-100, -345, 420, 300, '#d9c9a0'); R(-100, -345, 330, -198, '#6faa55'); R(-100, -345, 330, -325, '#8fb8a0'); { const [a, b] = m2s(110, -127), [c2, d] = m2s(290, -60); c.fillStyle = '#c9c79a'; c.beginPath(); c.roundRect(a - 4, b - 4, c2 - a + 8, d - b + 8, 22 * mv.s + 6); c.fill(); c.fillStyle = '#9db07a'; c.beginPath(); c.roundRect(a, b, c2 - a, d - b, 18 * mv.s + 5); c.fill(); }
  poly(LAGOON, '#7bc0e0'); R(300, -345, 420, -89, '#7bc0e0'); poly(POOL, '#5aa3a0');
  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#efe0b0'; c.lineWidth = Math.max(3, 14 * s); c.beginPath(); COAST.forEach(([x, z], k) => { const [a, b] = m2s(x, z - 7); k ? c.lineTo(a, b) : c.moveTo(a, b); }); c.stroke();
  poly(SEA, '#4a9cc4');
  c.lineCap = 'round'; c.lineJoin = 'round'; const line = (pts, w, col) => { c.strokeStyle = col; c.lineWidth = Math.max(2, w * s); c.beginPath(); pts.forEach(([x, z], k) => { const [px, py] = m2s(x, z); k ? c.lineTo(px, py) : c.moveTo(px, py); }); c.stroke(); };
  const roads = VILLAGE.roads || []; roads.forEach((r) => line(r.pts, r.w + 0.8, '#8a8f96')); roads.forEach((r) => line(r.pts, r.w, '#5a5f66')); line([[172, -120], [172, -198], [northRoadX(-302), -302], ...ROAD_ON], 6.8, '#8a8f96'); line([[172, -120], [172, -198], [northRoadX(-302), -302], ...ROAD_ON], 6, '#5a5f66');
  EAST.forEach((r) => line(r.pts, r.w + 0.8, '#8a8f96')); EAST.forEach((r) => line(r.pts, r.w, '#5a5f66'));
  NG_PLOTS.forEach((p) => { const own = ngOwned(p), [a, b] = m2s(p.x - 4.4, p.z - 5.4); c.fillStyle = own ? 'rgba(80,170,90,.6)' : p.s === 'S' ? 'rgba(242,190,50,.75)' : p.s === 'P' ? 'rgba(120,175,95,.8)' : 'rgba(190,165,120,.45)'; c.strokeStyle = '#8a7650'; c.lineWidth = 1; c.fillRect(a, b, 8.8 * s, 10.8 * s); c.strokeRect(a, b, 8.8 * s, 10.8 * s); });
  roads.filter((r) => r.w > 6).forEach((r) => { c.setLineDash([s * 2, s * 2]); line(r.pts, Math.max(0.15, 0.12), '#f2efe0'); c.setLineDash([]); });
  LAND.forEach((l, k) => { const own = landOwned(k), [a, b] = m2s(l.x - l.w / 2, l.z - l.d / 2); c.fillStyle = own ? 'rgba(80,170,90,.55)' : 'rgba(200,120,70,.35)'; c.strokeStyle = own ? '#2f6b45' : '#b04632'; c.lineWidth = 1.5; c.fillRect(a, b, l.w * s, l.d * s); c.strokeRect(a, b, l.w * s, l.d * s); });
  if (s > 0.9) { const [lx, ly] = m2s(LAND[0].x - 7, LAND[0].z - 6); c.font = '700 11px system-ui'; c.textAlign = 'left'; c.lineWidth = 2.4; c.strokeStyle = 'rgba(255,255,255,.9)'; c.fillStyle = '#8a3a22'; c.strokeText('Farm plots for sale', lx, ly); c.fillText('Farm plots for sale', lx, ly); }
  if (s > 1.2) { c.fillStyle = 'rgba(40,130,60,.8)'; VILLAGE.trees.forEach((t) => { const [x, y] = m2s(t.x, t.z); if (x < -20 || y < -20 || x > W + 20 || y > H + 20) return; c.beginPath(); c.arc(x, y, Math.max(2, 2.2 * s), 0, 7); c.fill(); }); }
  (VILLAGE.mapPlots || []).forEach((b) => { const [a, y] = m2s(b.x0, b.z0); c.fillStyle = '#e8dcc2'; c.strokeStyle = '#6e5a3c'; c.lineWidth = Math.max(1, s * 0.12); c.fillRect(a, y, (b.x1 - b.x0) * s, (b.z1 - b.z0) * s); c.strokeRect(a, y, (b.x1 - b.x0) * s, (b.z1 - b.z0) * s); });   // walled gardens show as one plot
  BUILDINGS.forEach((b) => { if (b.h < 1.5) return; const [a, y] = m2s(b.x0, b.z0), w = (b.x1 - b.x0) * s, h = (b.z1 - b.z0) * s; if (a > W || y > H || a + w < 0 || y + h < 0 || b.x1 - b.x0 > 60) return; c.fillStyle = b.own ? '#f0a6c0' : '#e8dcc2'; c.strokeStyle = '#6e5a3c'; c.lineWidth = Math.max(0.6, s * 0.12); if (b.r) { const q = b.r; c.beginPath(); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([u, v], k) => { const lx = u * q.hw, lz = v * q.hd, [px, py] = m2s(q.x + lx * q.c + lz * q.s, q.z - lx * q.s + lz * q.c); k ? c.lineTo(px, py) : c.moveTo(px, py); }); c.closePath(); c.fill(); c.stroke(); } else { c.fillRect(a, y, w, h); c.strokeRect(a, y, w, h); } });
  // the way we are going
  { const T = tripNow(), g = !T && guide ? (guide.dynamic ? guide.dynamic() : guide) : null, p = T ? T.c.path.slice(T.c.i) : g ? [...WAY.pts, [g.x, g.z]] : null; if (p && p.length) { c.beginPath(); c.moveTo(...m2s(state.x, state.z)); for (const q of p) c.lineTo(...m2s(q[0], q[1])); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 8; c.stroke(); c.strokeStyle = '#2f7be0'; c.lineWidth = 4.5; c.stroke(); } }
  // ---- places: small markers for everything, labels by priority with collision hiding and leader lines ----
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  const fs = Math.max(10, Math.min(14, 8 + s * 0.55)), TIER1 = /^(home|farm|s_store|v_|bridge|property|sports$|kaadu|lm_rahman|lm_post|lm_hotel)/, TIER2 = /^(s_|lm_|hall|cricket|boxing|kushti|sportsday)/;
  const tierOf = (z) => (TIER1.test(z.id) ? 1 : TIER2.test(z.id) ? 2 : 3), minS = [0, 0, 1.3, 3.2];
  const rects = [], hit = (r) => rects.some((q) => r.x < q.x + q.w + 4 && r.x + r.w + 4 > q.x && r.y < q.y + q.h + 3 && r.y + r.h + 3 > q.y);
  const me2 = m2s(state.x, state.z), pp = partner && partner.group.position.z < 200 ? m2s(partner.group.position.x, partner.group.position.z) : null, gd = guide ? (guide.dynamic ? guide.dynamic() : guide) : null, gp = gd ? m2s(gd.x, gd.z) : null;
  const vs = mapVehs().map((v) => ({ v, q: m2s(v.x, v.z) })); vs.forEach(({ q }) => rects.push({ x: q[0] - 40, y: q[1] - 14, w: 80, h: 48 }));
  [me2, pp, gp].forEach((q) => { if (q) { rects.push({ x: q[0] - 26, y: q[1] - 38, w: 52, h: 36 }); rects.push({ x: q[0] - 16, y: q[1] - 12, w: 32, h: 28 }); } });
  const wet = (q) => [[q.x, q.y + q.h], [q.x + q.w, q.y + q.h], [q.x + q.w / 2, q.y + q.h]].some(([X, Y]) => isSea((X - mapCv.clientWidth / 2) / mv.s + mv.cx, (Y - mapCv.clientHeight / 2) / mv.s + mv.cz + 3));   // the You / Partner chips keep their own room
  ZONES.forEach((z) => { z._lab = false; });
  const items = ZONES.map((z) => ({ z, tier: tierOf(z), p: m2s(z.x, z.z) })).filter((o) => o.p[0] > -40 && o.p[0] < W + 40 && o.p[1] > -20 && o.p[1] < H + 20).sort((a, b) => a.tier - b.tier || b.z.r - a.z.r);
  items.forEach(({ z, tier, p }) => { if (tier === 3 && s < 1.6) return; const r = tier === 1 ? 8 : tier === 2 ? 6 : 4.5; c.fillStyle = z.color; c.strokeStyle = '#fff'; c.lineWidth = 1.8; c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fill(); c.stroke(); });
  c.font = '700 ' + fs + 'px system-ui';
  items.forEach(({ z, tier, p }) => { if (s < minS[tier]) return; const t = z.name.replace('Namma Ooru: ', ''), w = c.measureText(t).width + 6, h = fs + 4, r = tier === 1 ? 8 : tier === 2 ? 6 : 4.5; let pick = null, leader = false;
    const dx = r + 4 + w / 2, dy = r + 3 + h / 2, spots = [[0, -dy], [0, dy], [dx, 0], [-dx, 0], [dx * 0.7, -dy - 2], [-dx * 0.7, -dy - 2], [dx * 0.7, dy + 2], [-dx * 0.7, dy + 2], [0, -dy - h], [0, dy + h]];
    if (z._spot) spots.unshift(spots[z._spot]); for (const [ox, oy] of spots) { const q = { x: p[0] + ox - w / 2, y: p[1] + oy - h / 2, w, h }; if (!hit(q) && !wet(q)) { pick = { q, ox, oy }; const at = spots.findIndex((e, i) => i > (z._spot ? 0 : -1) && e[0] === ox && e[1] === oy); z._spot = Math.max(0, at - (z._spot ? 1 : 0)); break; } }
    if (!pick && tier <= 2) { for (let d = 30; d <= 72 && !pick; d += 14) for (let k = 0; k < 8 && !pick; k++) { const a = k * Math.PI / 4 + 0.4, ox = Math.cos(a) * (d + w * 0.25 * Math.abs(Math.cos(a))), oy = Math.sin(a) * d, q = { x: p[0] + ox - w / 2, y: p[1] + oy - h / 2, w, h }; if (!hit(q) && !wet(q)) { pick = { q, ox, oy }; leader = true; } } }
    if (!pick) return; rects.push(pick.q); z._lab = true;
    if (leader) { c.strokeStyle = 'rgba(40,50,45,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + pick.ox, p[1] + pick.oy); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = 2.6; c.strokeText(t, p[0] + pick.ox, p[1] + pick.oy); c.fillStyle = tier === 1 ? '#10231a' : '#27352c'; c.fillText(t, p[0] + pick.ox, p[1] + pick.oy); });
  // ---- always-on layer: you, your partner and the guide target are never hidden ----
  const pulse = 12 + 3 * Math.sin(Date.now() / 260);
  const chip = (q, col, label, dir) => { if (!q) return; const [px, py] = q; c.save(); c.translate(px, py); c.strokeStyle = col; c.globalAlpha = 0.4; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, pulse, 0, 7); c.stroke(); c.globalAlpha = 1;
    if (dir !== undefined) { c.rotate(dir); c.fillStyle = col; c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, -12); c.lineTo(8, 8); c.lineTo(0, 3.5); c.lineTo(-8, 8); c.closePath(); c.stroke(); c.fill(); } else { c.fillStyle = col; c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, 7, 0, 7); c.fill(); c.stroke(); } c.restore();
    c.font = '800 12px system-ui'; const tw = c.measureText(label).width + 12; c.fillStyle = col; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.roundRect(px - tw / 2, py - 34, tw, 19, 9); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.fillText(label, px, py - 24); };
  // our parked vehicle: a round badge with its picture, the name and how far it is written below it
  vs.forEach(({ v, q: [x, y] }) => { if (x < -40 || y < -40 || x > W + 40 || y > H + 40) return; c.fillStyle = '#fff'; c.strokeStyle = '#1f7a5c'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#1d2a1f'; c.font = '15px system-ui'; c.fillText(v.ico, x, y + 1); const t = v.label + ' · ' + Math.round(Math.hypot(v.x - state.x, v.z - state.z)) + ' m'; c.font = '800 11px system-ui'; const tw = c.measureText(t).width + 12; c.fillStyle = '#1f7a5c'; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.roundRect(x - tw / 2, y + 16, tw, 18, 9); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.fillText(t, x, y + 25.5); });
  chip(gp, '#e9a23b', 'Going'); chip(pp, '#e56b9a', 'Partner'); chip(me2, '#3b7dd8', driving ? 'You ' + (VEH_ICO[driving] || '') : 'You', Math.atan2(Math.sin(state.ry), -Math.cos(state.ry)));
  c.textBaseline = 'alphabetic';
  const sb = s > 5 ? 10 : s > 2.5 ? 20 : 50; c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(14, H - 22, sb * s, 4); c.font = '700 11px system-ui'; c.textAlign = 'left'; c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 3; c.strokeText(sb + ' m', 14, H - 28); c.fillText(sb + ' m', 14, H - 28); c.textAlign = 'center';
}
// ---------- home: enter / exit ----------
const NIGHTIN = new THREE.Color(0xffd9a4);
const ZOOMS = [{ name: 'close', y: 5.2, z: 6.4 }, { name: 'medium', y: 8.2, z: 9.6 }, { name: 'whole room', fixed: true }]; let zoomI = +(localStorage.getItem('namma.zoom') || 0);
$('fitBtn').onclick = () => { look.y = look.p = 0; dist = 6.5; pitch = 0.42; indoorK = 1; zoomI = 0; localStorage.setItem('namma.zoom', 0); say('View reset', 1200); };
let lampsEven = null, lampT = 0;
// a door: a short soft dark moment while the room behind it is made, so the picture never stands still
let viaUI = false, opening = false;
const byHand = (fn) => { viaUI = true; try { return fn(); } finally { viaUI = false; } };
function doorway(fn) { if (opening) return; opening = true; const f = $('fade'), t0 = performance.now(); f.textContent = ''; f.className = 'door on';
  setTimeout(() => { let k = 0; const t = performance.now(), wait = () => { const ready = !hall || (hall.people || []).every((p) => p.mixer && !p.half); if ((++k > 2 && ready) || performance.now() - t > 1300) { f.className = 'door'; opening = false; setTimeout(() => { if (f.className === 'door') f.className = ''; }, 350); } else requestAnimationFrame(wait); }; try { fn(); } finally { requestAnimationFrame(wait); } }, 110); }
// whatever stands in the village rests while we are in a room: it is not drawn and casts no shadow there
// while a menu, the bag, the wardrobe or the settings cover the picture, the village behind them is drawn only three times a second: the lists scroll smoothly
const veil = { t: 0, of: ['bag', 'settings', 'ward', 'day', 'mcard'], el: null, w: 0 };
function behind(dt) { veil.el = veil.el || veil.of.map($).filter(Boolean); if (!veil.el.some((q) => !q.classList.contains('hidden')) || veil.w !== innerWidth) { veil.t = 0.35; veil.w = innerWidth; return false; } if ((veil.t -= dt) > 0) return true; veil.t = 0.33; return false; }
const farOut = { list: [], t: 0 }; function restVillage(dt) { if ((farOut.t -= dt) < 0) { farOut.t = 1; const box = new THREE.Vector3(); farOut.list = scene.children.filter((c) => { if (!c.isGroup && !c.isMesh && !c.isPoints && !c.isSprite || c === sky.group || c.position.z > 1000) return false; let far = true; c.traverse((o) => { if (!far || !o.geometry) return; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); box.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld); if (box.z > 1000 || o.isInstancedMesh && o.boundingSphere && o.boundingSphere.center.z > 1000) far = false; }); return far; }); }
  const off = farOut.list.filter((c) => c.visible && c.position.z < 1000); off.forEach((c) => { c.visible = false; }); return off; }
let camSnap = false;   // on entering a home the view starts in its place
function setInside(flag) { farOut.t = 0; camSnap = flag; lampT = 0; look.y = look.p = 0; setLock(false); if (fridge) fridge.stop(); if (picker) picker.close();
  inside = flag; homes[1 - curHome].group.visible = false; home.group.visible = flag; lights.group.visible = !flag; lights.sun.visible = !flag; indoorSun.visible = flag;
  setTimeout(() => tasks && tasks.refresh()); lights.hemi.intensity = flag ? 0.9 : lights.hemi.intensity; if (flag) { scene.background = new THREE.Color(0x2a211b); if (scene.fog) { scene.fog.near = 1e5; scene.fog.far = 1e6; } } else { if (scene.fog) { scene.fog.near = 60; scene.fog.far = 150; } updateClocks(); }
  camera.fov = flag ? 46 : 55; camera.updateProjectionMatrix();
}
function useHome(i) { if (i !== curHome) { home.group.visible = false; if (placing) endPlaceBack(); curHome = i; home = homes[i]; useWalls(i); placedItems = placedBy[i]; } if (mem) mem.place(i); hangPic(i); }
// the soft light that falls into the rooms, moved to the home (and the floor) we are in
function roomSun() { const x = curHome && home.up ? UPX : 0; indoorSun.position.set(x + 7, 15, OZ + 8); indoorSun.target.position.set(x, 0, OZ); indoorSun.intensity = 1.9; indoorSun.castShadow = true; }
function enterHome(i = 1, up = false) { snd.sfx.door(); useHome(i); if (i) home.level(up); const d = up ? { x: UPX + 3.7, z: OZ + 0.9 } : home.door; state.x = d.x; state.z = d.z; state.y = 0; state.ry = i ? Math.PI : -Math.PI / 2; roomSun(); setInside(true); camera.position.set(up ? UPX : 0, 13, OZ + 14); }
// between the two floors of the new home
function changeFloor(up) { camSnap = true; snd.sfx.door(); home.level(up); state.x = up ? UPX - 2.4 : -2.2; state.z = up ? OZ + 1.6 : OZ - 4.7; state.ry = 0; look.y = look.p = 0; roomSun(); camera.position.set(state.x, 6, state.z + 7); camTarget.set(state.x, 1, state.z); if (myPet && myPet.visible) myPet.position.set(state.x + 0.8, 0, state.z + 0.6); }
function exitHome() { if (hall) return exitHall(); if (inside) snd.sfx.door(); endBusy(true); const D = curHome ? HOME_DOOR_OUT : OLD_DOOR, R = curHome ? NEWHOME.ry : HOME_POS.ry; state.x = D.x; state.z = D.z; state.ry = R; yaw = R; setInside(false); camera.position.set(state.x + Math.sin(yaw) * 5, 4.4, state.z + Math.cos(yaw) * 5); }

// ---------- round colliders: trees, animals, cars ----------
const treeGrid = new Map(), gk = (x, z) => Math.floor(x / 8) + ',' + Math.floor(z / 8);
DRESS.trees.forEach((t) => { const k = gk(t.x, t.z); if (!treeGrid.has(k)) treeGrid.set(k, []); treeGrid.get(k).push({ x: t.x, z: t.z, r: 0.15 + 0.4 * t.s }); });
VILLAGE.trees.forEach((t) => { const k = gk(t.x, t.z); if (!treeGrid.has(k)) treeGrid.set(k, []); treeGrid.get(k).push(t); });
function pushOut(p, r, cx, cz, cr) { const dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz), mm = cr + r; if (d < mm) { if (d > 1e-4) { p.x = cx + dx / d * mm; p.z = cz + dz / d * mm; } else p.x += mm; } }
// a vehicle is solid over its whole length: whoever touches its side is put back beside it
const VEH_HALF = { cycle: [0.85, 0.3], scooter: [0.95, 0.38], bike: [1, 0.38], auto: [1.35, 0.7], car: [2.1, 0.9], car_s: [2.2, 0.88], car_j: [2.15, 0.95], car_u: [2.38, 0.95], car_e: [2.12, 0.92], car_l: [2.55, 0.96] }; for (const k in VEHICLES) VEH_HALF[k] = VEH_HALF[k] || VEH_HALF[VEHICLES[k].base];
function pushBox(p, r, cx, cz, ry, hl, hw) {
  const dx = p.x - cx, dz = p.z - cz; if (dx * dx + dz * dz > (hl + hw + r) * (hl + hw + r)) return; const s = Math.sin(ry), c = Math.cos(ry), l = dx * s + dz * c, w = dx * c - dz * s; if (Math.abs(l) >= hl + r || Math.abs(w) >= hw + r) return;
  let nl = l, nw = w; if (Math.abs(l) > hl && Math.abs(w) > hw) { const el = l - Math.sign(l) * hl, ew = w - Math.sign(w) * hw, e = Math.hypot(el, ew); if (e >= r) return; nl = Math.sign(l) * hl + el / (e || 1) * r; nw = Math.sign(w) * hw + ew / (e || 1) * r; } else if (hl + r - Math.abs(l) < hw + r - Math.abs(w)) nl = (Math.sign(l) || 1) * (hl + r); else nw = (Math.sign(w) || 1) * (hw + r);
  p.x = cx + nl * s + nw * c; p.z = cz + nl * c - nw * s; }
function circleCollide(p, r) {
  if (inside) return; const cx = Math.floor(p.x / 8), cz = Math.floor(p.z / 8);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const a = treeGrid.get((cx + i) + ',' + (cz + j)); if (a) for (const c of a) pushOut(p, r, c.x, c.z, c.r); }
  for (const k of park.colliders) pushOut(p, r, k.x, k.z, k.r);
  for (const k of VILLAGE.colliders) pushOut(p, r, k.x, k.z, k.r);
  for (const q of lotRails) if (Math.abs(q[0] - p.x) < 12 && Math.abs(q[1] - p.z) < 12) pushBox(p, r, q[0], q[1], 0, q[2], q[3]);
  if (p.x > 290) for (const q of ngRails) if (Math.abs(q[0] - p.x) < 9 && Math.abs(q[1] - p.z) < 9) pushBox(p, r, q[0], q[1], 0, q[3], q[2]);
  if (!window.__nosolid) pushSolid(p, Math.min(r, 0.8));
  { const v = delivery && delivery.van(); if (v) { const s = Math.sin(v.rotation.y), c = Math.cos(v.rotation.y); pushOut(p, r, v.position.x + s, v.position.z + c, 0.9); pushOut(p, r, v.position.x - s, v.position.z - c, 0.9); } }
  for (const n of crowd.list) if (!n.fixed) pushOut(p, r, n.av.group.position.x, n.av.group.position.z, 0.4);
  for (const a of pasture) pushOut(p, r, a.mesh.position.x, a.mesh.position.z, (a.kind === 'sheep' || a.kind === 'goat') ? 0.6 : a.kind === 'duck' ? 0.35 : 0.95);
  for (const a of ANIMALS) if (a.mesh.visible) pushOut(p, r, a.mesh.position.x, a.mesh.position.z, a.kind === 'deer' ? 0.8 : 0.5);
  for (const t of traffic) if (t.gone <= 0) pushBox(p, r, t.car.position.x, t.car.position.z, t.car.rotation.y, t.len / 2, t.wid / 2);
  if (r < 0.5) for (const b of VILLAGE.bikes) if (!b.away && Math.abs(b[0] - p.x) < 2 && Math.abs(b[1] - p.z) < 2) pushBox(p, r, b[0], b[1], b[2], 0.9, 0.32);   // the neighbours' parked bikes
  if (myVeh && !driving) { const [hl, hw] = VEH_HALF[myVehKind] || VEH_HALF.car; pushBox(p, r, myVeh.position.x, myVeh.position.z, myVeh.rotation.y, hl, hw); }
  if (partnerVeh && partnerVeh.visible && !passenger) { const [hl, hw] = VEH_HALF[partnerVehKind] || VEH_HALF.car; pushBox(p, r, partnerVeh.position.x, partnerVeh.position.z, partnerVeh.rotation.y, hl, hw); }
}
// ---------- doing things (smart objects) ----------
let busy = null; // { name, t, dur, onEnd, pose }
function startBusy(name, dur, opts = {}) {
  if (swim.on && !inside) return say('First come out of the water', 2500);
  if (/^Watering/.test(name)) opts = { ...opts, pose: 'water', prop: 'can' }; endBusy(true); const tp = opts.pose === 'wash' && atHome() ? nearTap(home) : -1; if (tp >= 0) { const T = home.taps[tp]; faceTo(T[4], T[5], T[6]); } if (window.__fast) dur = Math.min(dur, 0.2); busy = { name, t: 0, dur, onEnd: opts.onEnd, cleanup: opts.cleanup, tick: opts.tick, prop: opts.prop, keep: opts.keep || !!opts.prop && !taskT };
  if (taskT) restTick();
  if (hall && hall.seats && hall.seats.length && !hall.seats.some((q) => Math.hypot(q.x - state.x, q.z - state.z) < 0.1) && (opts.pose === 'sit' || opts.pose === 'eat' || opts.pose === 'sitpray')) { const s = hall.seats.filter((q) => !q.used).sort((a, b) => Math.hypot(a.x - state.x, a.z - state.z) - Math.hypot(b.x - state.x, b.z - state.z))[0]; if (s) { const b = { x: state.x, z: state.z }, old = busy.cleanup; faceTo(s.x, s.z, s.ry); opts.y = 0; if (/^mdish/.test(opts.prop)) opts.prop = busy.prop = opts.prop.slice(1); else if (opts.prop === 'stool') opts.prop = busy.prop = undefined; busy.cleanup = () => { state.x = b.x; state.z = b.z; if (old) old(); }; } }
  if (hall && hall.waiter && opts.food) { const s = { x: state.x, z: state.z, ry: state.ry }, W = hall.waiter, old = busy.cleanup, tk = busy.tick, B = busy; const o = opts.both ? hall.seats.find((q) => Math.cos(q.ry - s.ry) < -0.9 && Math.hypot(q.x - s.x - Math.sin(s.ry) * 1.44, q.z - s.z - Math.cos(s.ry) * 1.44) < 0.4) : null; W.lay(s, opts.food); if (o) W.lay(o, opts.food); else W.clear(s); if (opts.prop === 'cup') { const f = W.find(s); if (f) f.m.visible = false; } else { busy.prop = 'none'; net.sendAct({ k: 'hold', p: opts.prop || 'dish5' }); opts.prop = null; } busy.tick = (dt) => { W.eat(s, B.t / B.dur); if (o) W.eat(o, B.t / B.dur); if (tk) tk(dt); }; busy.cleanup = () => { W.done(s); if (o) W.done(o); if (old) old(); }; }
  // nothing to sit on here: then sit down on the ground, not on the air
  if (opts.pose === 'sitpray' && !hall) opts.pose = 'attend'; if (opts.pose === 'sit' && !inside && !hall && !opts.y && !opts.sw && !opts.tick && !boating && !roof.zone && (opts.ground || Math.hypot(SEATAT.x - state.x, SEATAT.z - state.z) > 0.02)) opts.pose = 'ground';
  if (!opts.y && !/^(sit|eat|read|sew|type|ride|swim|tread)/.test(opts.pose || '')) opts.y = onStep();
  if (opts.prop) { setCarry(me, opts.prop); net.sendAct({ k: 'hold', p: opts.prop }); }
  if (opts.pose) { me.setPose(opts.pose); const sx = opts.sw ? swingSide(opts.sw) : 0; net.sendAct({ k: 'pose', p: opts.pose, y: opts.y || 0, ...(opts.sw ? { sw: opts.sw, sx } : {}), ...(opts.at ? { at: opts.at.map((v) => Math.round(v * 100) / 100) } : {}), ...(tp >= 0 ? { tp } : {}) }); poseExtra(me, opts.sw, sx, opts.at, tp, home, 0); }
  state.y = opts.y || 0;
}
let stepNow = 0;   // how high the step under us is, softly
const onStep = () => inside || hall || roof.zone || (nh && nh.zone) || driving || passenger || boating || swim.on || state.z > 1000 ? 0 : Math.max(stepY(state.x, state.z), VILLAGE.groundY(state.x, state.z));
// ---- what belongs to a pose on both phones: the swing we sit on, the pot that gets the water, the tap that runs ----
const tapW = [null, null], nearTap = (h) => { let b = -1, bd = 2.2; (h.taps || []).forEach((T, i) => { const d = Math.hypot(T[4] - state.x, T[5] - state.z); if (d < bd) { bd = d; b = i; } }); return b; };
const swingOf = (id, av) => { if (id === 'nh') return nh && nh.swingSeat; if (id === 'in') return homes[1].swingSeat; if (id === 'gd') return VILLAGE.garden && { o: VILLAGE.garden.swing, y: -2.04, z: -0.12, xs: [-0.36, 0.36], rope: 0.65, amp: 0.42 }; if (id === 'pk' || id === 'p0') return park && { o: park.seats[id === 'pk' ? 1 : 0], y: -2.365, z: 0, xs: [0], rope: 0.2, amp: 0.5 };
  let b = null, bd = 3; for (const q of placedItems) if (q.node.userData.seat) { const d = Math.hypot(q.rec.x - av.group.position.x, q.rec.z - av.group.position.z); if (d < bd) { bd = d; b = q; } } return b && b.node.userData.seat; };
const swingSide = (id) => { const xs = (swingOf(id, me) || { xs: [0] }).xs; return xs.length > 1 && partner && partner.onSw && partner.onSw.id === id && partner.onSw.x === xs[0] ? xs[1] : xs[0]; };
// in the shower a plain cotton bathing cloth is worn; afterwards the same clothes as before
function bathing(av, on) { if (on && !av.dry) { av.dry = av.outfit; const c = 6; av.setOutfit({ ...av.outfit, full: '', top: 'sleeveless', topC: c, topP: 0, bottom: av.woman ? 'longskirt' : 'dhoti', bottomC: c, bottomP: 0, shoes: 'none', head: 'none', glasses: 'none', shawl: 'none', jewel: 'none', bag: 'none' }); } else if (!on && av.dry) { const o = av.dry; av.dry = null; av.setOutfit(o); } }
function poseExtra(av, sw, sx, at, tp, h, who) {
  if (av.onSw && !sw) { av.group.rotation.set(0, av === me ? state.ry : av.group.rotation.y, 0); } av.onSw = sw && swingOf(sw, av) ? { id: sw, x: sx, k: 0, ropes: null } : null; if (!av.onSw) av.dangle = false; av.pourAt = at ? new THREE.Vector3(...at) : null;
  if (who) { if (av.pot) { av.pot.removeFromParent(); av.pot.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); av.pot = null; } if (at && kitchen && /^(cook|chop)$/.test(av.pose)) { av.pot = kitchen.potMesh(av.pose === 'cook', 0); av.pot.position.set(...at); scene.add(av.pot); } }
  const T = h && tp >= 0 && h.taps && h.taps[tp]; av.tapAt = T ? new THREE.Vector3(T[0], T[1], T[2]) : null; if (T) { (tapW[who] = tapW[who] || makeTap(scene)).put(T[0], T[1], T[2], T[3]); } else if (tapW[who]) tapW[who].off(); }
const SITH = 0.455, swP = new THREE.Vector3(), swQ = new THREE.Quaternion();
// whoever sits on a swing moves with it: the same place on the plank, the same tilt
function swingTick(av) { const S = av.onSw; if (!S) return; const q = swingOf(S.id, av); if (!q || av.pose !== 'sit') return; if (q.go) q.go(); q.o.updateWorldMatrix(true, false); const g = av.group.scale.y, sit = av.fit ? SITH : SITH * g; av.dangle = true; av.group.position.copy(swP.set(S.x, q.y - sit, q.z + Math.max(-0.06, (1 - g) * 0.5)).applyMatrix4(q.o.matrixWorld)); av.group.quaternion.copy(q.o.getWorldQuaternion(swQ)); av.group.updateMatrixWorld(true);
  S.k = Math.max(-1, Math.min(1, -q.o.rotation.x / q.amp)); const one = q.xs.length < 2, y = sit / g + (av.fit ? 0.47 / g : 0.47), z = (-q.z - 0.075 - Math.max(-0.06, (1 - g) * 0.5)) / g; S.ropes = one ? [[1, q.rope / g, y - 0.05, z], [-1, -q.rope / g, y - 0.05, z]] : [[S.x > 0 ? 1 : -1, (Math.sign(S.x) * q.rope - S.x) / g, y, z]]; }
function endBusy(cancel) {
  if (!busy) return; const b = busy; busy = null;
  me.setPose(null); poseExtra(me, null, 0, null, -1, null, 0); state.y = 0; me.group.visible = true; partnerHome().curtain.visible = remoteBathing; home.curtain.visible = remoteBathing && home === partnerHome(); net.sendAct({ k: 'pose', p: null });
  if (b.prop) { heldNow = undefined; holdThing(null); }
  if (b.cleanup) b.cleanup(); if (!cancel && b.onEnd) b.onEnd(); if (tasks) tasks.refresh();
  $('fade').classList.remove('on'); $('fade').textContent = '';
}
// what I am carrying, visible on both phones
let fairToy = 0, heldNow = null, hunt = null, sadaqah = null, fair = null, eve = null, worship = null, riders = null, cab = null, kitchen = null, askCb = null, delivery = null, tasks = null, bagUI, fridge = null, ground = null, picker = null, wildBook = null; const HOLDABLE = /^[a-z0-9]{1,10}$/; let roof = null, mem = null;
function holdThing(t) { if (busy && busy.prop) return; if (!t && !inside && fairToy > Date.now()) t = 'balloon'; if (!t && life.pbag && bagCount() > 0) t = 'pbag'; if (driving || boating || passenger) t = null; if (me && (me.carryType || null) !== (t || null)) setCarry(me, t); if (heldNow === t) return; heldNow = t; net.sendAct({ k: 'hold', p: t }); }
// Things for a task (a pot, a parcel, books...). At home they stand on the kitchen counter or by the door, during any activity they are put down beside us,
// and "Put it down" leaves them where we are. Going away without them is not possible: we take them along, so no task can get stuck.
let taskT = null, rest = null; const THING = { pot: 'the pot of porridge', parcel: 'the parcel', books: 'the books', cloth: 'the cloth', bench: 'the bench', mat: 'the mat', sack: 'the sack', bucket: 'the bucket', net: 'the net', tiffin: 'the tiffin box', flowers: 'the flowers' }, thing = (t) => THING[t] || 'it';
function restEnd() { if (!rest) return; rest.g.removeFromParent(); rest.g.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); rest = null; }
function restPut(t, x, y, z, ry, how) { restEnd(); const g = makeCarry(t); g.rotation.y = ry; g.position.set(x, 0, z); scene.add(g); const b = new THREE.Box3().setFromObject(g); g.position.y = y - b.min.y; rest = { t, g, x, z, how, up: !!home.up }; holdThing(null); }
function restBeside(how) { const s = Math.sin(state.ry), c = Math.cos(state.ry), tight = (q) => { const p = { x: q[0], z: q[1] }; if (!inside) footStep(p, state.x, state.z); return p; }, sit = how === 'busy'; const p = tight([state.x + (sit ? -c * 0.75 : s * 0.6), state.z + (sit ? s * 0.75 : c * 0.6)]), y = (inside ? 0 : Math.max(0, VILLAGE.groundY(p.x, p.z) || 0)) + (roof && roof.zone || nh.zone ? state.y : 0); restPut(taskT, p.x, y, p.z, state.ry, how); }
const atHome = () => inside && !hall && !guest;
function taskHold(t) { taskT = t; if (!t || (rest && rest.t !== t)) restEnd(); restTick(); }
// what we carry for a task rides along: tied on behind the seat (beside us in a car), on both phones
const loadG = [null, null]; function vehLoad(i, veh, t, two) { const L = loadG[i]; if (L && L.t === t && L.veh === veh && L.two === two) return; if (L) { L.g.removeFromParent(); L.g.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); loadG[i] = null; }
  const R = veh && veh.userData.rig; if (!t || !R || !R.pillion) return; const g = new THREE.Group(), o = makeCarry(t); o.position.set(0, 0, 0); const b = new THREE.Box3().setFromObject(o), sz = b.getSize(new THREE.Vector3()), k = Math.min(1, 0.42 / Math.max(sz.x, 0.01), 0.36 / Math.max(sz.y, 0.01)); o.scale.setScalar(k); o.position.set(-(b.min.x + b.max.x) / 2 * k, -b.min.y * k, -(b.min.z + b.max.z) / 2 * k); g.add(o); const back = two && R.two;
  if (R.two) { const m = new THREE.MeshLambertMaterial({ color: 0x2b2f33 }), h = sz.y * k, w = sz.x * k, d = sz.z * k; for (const x of [-0.24, 0.24]) { const q = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.008, d + 0.012), m); q.position.set(x * w, h + 0.003, 0); g.add(q); for (const e of [-1, 1]) { const v = new THREE.Mesh(new THREE.BoxGeometry(0.018, h + 0.03, 0.008), m); v.position.set(x * w, h / 2 - 0.01, e * (d / 2 + 0.003)); g.add(v); } } }
  g.position.set(R.pillion[0], R.pillion[1] + (R.two ? 0.015 : 0.02), R.pillion[2] - (back ? 0.36 : 0)); g.userData.live = true; veh.add(g); loadG[i] = { g, t, veh, two }; }
let loadSent = null; function loadTick() { const t = driving && !boating ? taskT : null; if (t !== loadSent) { loadSent = t; net.sendAct({ k: 'load', p: t }); } vehLoad(0, driving ? myVeh : null, t, !!(partner && partner.pose === 'ride' && partner.seat && partner.seat.veh === myVeh)); vehLoad(1, partnerVeh && partnerVeh.visible ? partnerVeh : null, mateLoad, passenger); }
let mateLoad = null;
// ---- a small line that says what we are doing just now, and why we carry something. A tap shows the way ----
let lineS = ''; function taskLine() { const el = $('taskLine'); let q = null, n = 0; if (tasks && !document.body.classList.contains('chatting')) { const A = tasks.active().filter((x) => tasks.stepOf(x) && !(x.r.wait && dayKey() < x.r.wait)); n = A.length; q = A.find((x) => tasks.stepOf(x).hold) || A[0]; }
  let s = ''; if (q) { const st = tasks.stepOf(q), tx = st.t(q.r.d); if (!(guide && guide.name.endsWith(tx) && !inside)) s = q.icon + ' ' + tx + (st.hold && taskT && !st.t(q.r.d).toLowerCase().includes((THING[st.hold] || '').replace('the ', '')) ? ' · carrying ' + thing(st.hold) : '') + (n > 1 ? ' · +' + (n - 1) + ' more' : ''); }
  if (s === lineS) return; lineS = s; el.textContent = s; el.classList.toggle('hidden', !s); el.onclick = () => { const A = tasks.active(), k = A.find((x) => x.key === (q && q.key)); if (k) tasks.point(k); }; }
function restTick() {
  const t = taskT, B = busy && !busy.keep; if (!t) { const W = !busy && !inside && roof && nh && roof.basin() && (roof.zone === 'terrace' || (nh.zone && state.y > 3)); if (W) return holdThing('washing'); if (!busy && (!heldNow || !/^(pbag|balloon)$/.test(heldNow))) holdThing(null); return; }
  if (atHome()) { if (!rest || rest.how !== 'home' || rest.h !== home) { const k = home.spots.kitchen, q = home.spots.sink; if (t === 'pot') restPut(t, k.x + Math.sign(q.x - k.x) * 0.72, 0.93, k.z - 0.9, 0, 'home'); else restPut(t, home.door.x + 1.0, 0, home.door.z - 0.3, 0, 'home'); rest.h = home; } rest.g.visible = !home.up; return; }
  if (rest && rest.how === 'home') { restEnd(); if (!hall && !guest) say('You take ' + thing(t) + ' along', 2500); }
  if (inside || driving || passenger || boating) { if (rest) restEnd(); return holdThing(null); }
  if (B) { if (!rest) restBeside('busy'); return; }
  if (rest && rest.how === 'busy') restEnd();
  if (rest && Math.hypot(rest.x - state.x, rest.z - state.z) > 14) { restEnd(); say('You take ' + thing(t) + ' along', 2500); }
  if (!rest) holdThing(t); }
$('putBtn').onclick = () => { if (!taskT || rest || busy || inside || driving || passenger || boating) return; const t = taskT; startBusy('Putting it down', 1.2, { pose: 'squat', keep: 1, onEnd() { if (taskT === t && !inside) { restBeside('put'); say('Your hands are free. Tap Take when you need it again.', 3500); } } }); };
// eating is a real little scene: sit down, a steel plate in the hand
function eatFood(k, side = 'home') {
  const fromBag = side === 'bag', n = fromBag ? life.bag[k] || 0 : homeGet(k); if (n < 1) return say('Nothing left to eat there', 2500); if (poo && poo.use(k, side)) return;
  const F = { meals: ['Eating', 8, { food: 45, fun: 6 }], snacks: ['Having a snack', 4, { food: 12, fun: 2 }], milk: ['Drinking milk', 3, { food: 10, energy: 4 }], carrot: ['Eating a carrot', 3, { food: 6 }], tomato: ['Eating a tomato', 3, { food: 6 }], berries: ['Eating berries', 3, { food: 7, fun: 2 }], banana: ['Eating a banana', 3, { food: 8, energy: 3 }], guava: ['Eating a guava', 3, { food: 7, fun: 2 }] }[k]; if (!F) return; const dish = k === 'meals' ? (fromBag ? 'Rice and sambar' : kitchen.next()) : ''; if (k === 'meals' && !fromBag && inside && !guest && !hall) return kitchen.serve();
  startBusy(F[0], F[1], { pose: k === 'meals' ? 'eat' : k === 'milk' ? 'drink' : /^(snacks|berries)$/.test(k) ? 'nibble' : 'munch', prop: { meals: 'mdish0', snacks: 'snp', milk: 'cup', berries: 'snb' }[k] || 'fr' + k, y: state.y, onEnd() { if (fromBag) { life.bag[k]--; if (life.bag[k] < 1) delete life.bag[k]; } else homeSet(k, homeGet(k) - 1); ate(k === 'meals'); for (const g in F[2]) gain(g, F[2][g]); saveLife(); drawNeeds(); say(dish ? 'Yum! ' + dish + ' was good' : 'Tasty', 2500); } });
}
// a meal together tastes better
function ate(meal) { if (!meal) return; trackGoal('eat'); if (partnerNear()) { gain('love', 6); gain('fun', 4); net.sendAct({ k: 'lovebump', n: 4 }); } }
const SEATAT = { x: 1e9, z: 1e9 };   // the last place somebody was seated on purpose
function faceTo(x, z, ry) { SEATAT.x = x; SEATAT.z = z; state.x = x; state.z = z; state.ry = ry; me.group.rotation.y = ry; }
// desk work from home: two shifts a day, so most of the money comes from real work in the village
const SHIFTS = 2;
function deskShift(s) {
  const w = life.desk && life.desk.d === dayKey() ? life.desk : (life.desk = { d: dayKey(), n: 0 });
  if (w.n >= SHIFTS) return showDialog('Desk work is done for today\n\nBoth shifts are finished. There is more work outside: serve at the tea shop, deliver parcels for the post office, catch fish for the Sangam or work on the farm.', [{ label: 'OK', cls: 'primary' }]);
  if (life.energy < 25) return say('Too tired to work. Get some sleep');
  const pay = Math.round(WORK_PAY * (life.houseTier === 2 ? 1.6 : 1)); faceTo(s.x, s.z, s.ry);
  let kt = 0; startBusy('Working', 14, { pose: 'type', tick(dt) { screenStep(Math.min(1, busy.t / 13)); if ((kt -= dt) < 0 && me.poseT % 9 < 7.4) { kt = 0.12 + Math.random() * 0.16; snd.sfx.key(); } }, onEnd() { w.n++; life.coins += pay; gain('energy', -15); gain('fun', -8); say('Shift ' + w.n + ' of ' + SHIFTS + ' done: +₹' + pay); saveLife(); } });
}
// a landmark, shop or office that keeps opening hours. Returns true (and explains) when it is shut.
function shut(id, name) { const o = openInfo(id); if (o.open) return false; showDialog(name + ' is closed\n\nIt opens ' + o.next + '.\nOpen day and night: Village store, Nanban Store and Akheel Medical.', [{ label: 'OK', cls: 'primary' }]); return true; }
const ACTIONS = {
  stove(o, free) { kitchen.menu(o, free); },
  fridge() { fridge.open(FRIDGES[curHome ? 1 : 0]); },
  table() { kitchen.serve(); },
  sofa(o) {
    const relax = () => { faceTo(o.seat.x, o.seat.z, o.seat.ry); startBusy('Relaxing', 8, { pose: 'sit', onEnd() { gain('fun', 12); gain('energy', 6); say('Nice and relaxed'); } }); };
    if (life.houseTier > 0) return relax();
    showDialog('The sofa', [{ label: 'Sit & relax', cls: 'primary', fn: relax }, { label: 'Nap (+35 energy)', fn() { faceTo(o.seat.x, o.seat.z, o.seat.ry); $('fade').textContent = 'Zzz'; $('fade').classList.add('on'); startBusy('Napping', 6, { pose: 'sit', onEnd() { gain('energy', 35); say('A short nap. Build a bedroom for a proper sleep'); } }); } }, { label: 'Close' }]);
  },
  sink(o) { faceTo(o.x, o.z, o.side ? -Math.PI / 2 : Math.PI); startBusy('Washing hands', 4, { pose: 'wash', tick() { if (Math.random() < 0.3) 0; }, onEnd() { gain('clean', 30); say('Freshened up. A bathroom gives a full bath'); } }); },
  bed(o) {
    faceTo(o.bed.x, o.bed.z, 0); $('fade').textContent = 'Zzz'; $('fade').classList.add('on');
    startBusy('Sleeping', 6, { pose: 'sleep', y: 0.62, onEnd() { gain('energy', curHome || life.houseTier === 2 ? 100 : 70); gain('food', -8); say('Good morning!'); state.x = curHome ? -5.6 : 3.4; state.z = OZ - 2.6; } });
  },
  tub(o) {
    const B = home.bath; faceTo(B.x, B.z, 0.45);
    say(curHome ? 'The warm rain shower runs...' : 'Filling the bucket with warm water...', 2500); startBusy('Bathing', 9, { pose: 'bath', cleanup() { bathing(me, false); }, tick(dt) { if (Math.random() < dt * 1.2) spawn('steam', B.x, 2.15, B.z - 0.05, 0.35, 1.8, 0.7); }, onEnd() { gain('clean', curHome || life.houseTier === 2 ? 100 : 70); say('Fresh and clean'); state.x = B.out[0]; state.z = B.out[1]; } }); home.curtain.visible = true; bathing(me, true);
  },
  wardrobe() {
    openWard();
  },
  desk(o) {
    deskShift(o.sit);
  },
  door() { doorway(exitHome); },
};
// ---------- wardrobe ----------
const ward = { r: null, s: null, c: null, av: null, tab: 'full', raf: 0, spin: 0.4, drag: false };
const COLKEY = { hair: 'hairC', beard: 'beardC', top: 'topC', bottom: 'bottomC', full: 'fullC', shoes: 'shoeC', head: 'headC', shawl: 'shawlC', bag: 'bagC' };
// her own real dresses are always in the wardrobe at home
if (profile.outfit.full === 'c30') { Object.assign(profile.outfit, { full: 'n05', fullC: 7 }); if (!life.wardrobe.includes('full:n05')) life.wardrobe.push('full:n05'); saveProfile(); saveLife(); }   // the star print is a shop dress now; whoever already wears it keeps it
const ownsItem = (slot, id) => W.isDress(id) || W.isScarf(id) || W.FREE.has(slot + ':' + id) || life.wardrobe.includes(slot + ':' + id);
// ---- the new woman has two choices now: the fitness dress and the sports swimsuit (outfit.fit). Everything else waits behind a lock. Nothing is deleted: what is owned stays owned, and the outfit saved before stays in the save as it was
const WARDROBE_LOCK = true, lockedTab = (s) => WARDROBE_LOCK && !!profile.build && !W.HAIRSLOT.has(s) && s !== 'face', soonSay = () => say('🔒 Coming soon. What you own stays yours.', 2600);
const TWO = [['fitness', 'Fitness dress', 'linear-gradient(#5f6b7a 0 46%,#20242b 46%)'], ['swim', 'Sports swimsuit', 'linear-gradient(#16255c 0 36%,#e0ac82 36% 52%,#16255c 52% 78%,#e0ac82 78%)']];
function twoCards(list, o) { const h = document.createElement('h4'); h.textContent = 'Clothes'; list.appendChild(h); TWO.forEach(([k, n, pic]) => { const on = (o.fit === 'swim' ? 'swim' : 'fitness') === k, b = document.createElement('button'); b.className = 'dcard two' + (on ? ' on' : ''); b.dataset.fit = k; const i = document.createElement('i'), t = document.createElement('span'); i.style.background = pic; t.textContent = n; b.append(i, t); b.onclick = () => { o.fit = k; ward.av.setOutfit(o); renderWard(); }; list.appendChild(b); }); }
function openWard(shop) {
  clearTimeout(ward.rest);   ward.shop = !!shop; if (profile.build && !shop) ward.tab = 'hers'; else if (ward.tab === 'hers') ward.tab = 'full'; ward.tab = shop && (ward.tab === 'face' || W.HAIRSLOT.has(ward.tab)) ? 'full' : ward.tab;
  $('wardLook').classList.toggle('hidden', !!shop); $('wardBody').classList.toggle('hidden', WARDROBE_LOCK && !!profile.build); $('ward').classList.remove('hidden'); $('settings').classList.add('hidden');
  if (!ward.r) { ward.r = new THREE.WebGLRenderer({ canvas: $('wardCv'), antialias: true, alpha: true }); ward.s = new THREE.Scene(); ward.c = new THREE.PerspectiveCamera(30, 1, 0.1, 20); ward.s.add(new THREE.HemisphereLight(0xffffff, 0x8a8a8a, 1.5)); const l = new THREE.DirectionalLight(0xffffff, 1.3); l.position.set(2, 3, 4); ward.s.add(l); ward.c.position.set(0, 1.0, 4.6); ward.c.lookAt(0, 0.92, 0);
    ward.v = createFigureView($('wardCv'), $('wardView')); window.__ward = ward; $('wardBody').onclick = () => bodyView(!ward.bare); }
  bodyView(false, true);
  ward.seen = ''; ward.face = cleanFace(profile.face) || {}; ward.pics = null; if (ward.av) ward.s.remove(ward.av.group); ward.pv = JSON.parse(JSON.stringify(profile.outfit)); ward.av = makeAvatar(Object.assign({}, profile, { outfit: ward.pv, own: true }), null, ''); ward.s.add(ward.av.group); renderWard(); let last = performance.now();
  cancelAnimationFrame(ward.raf); const loop = (n) => { ward.raf = requestAnimationFrame(loop); const dt = Math.min(0.05, (n - last) / 1000); last = n; const cv = $('wardCv'), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== w * 2 || cv.height !== h * 2) { ward.r.setPixelRatio(2); ward.r.setSize(w, h, false); ward.c.aspect = w / h; ward.c.updateProjectionMatrix(); } ward.v.update(dt, ward.av.group, ward.c); ward.av.update(dt, 0); if (ward.pics) facePic(); ward.r.render(ward.s, ward.c); }; ward.raf = requestAnimationFrame(loop);
}
// see the figure itself, in plain training clothes; only here, the outfit we wear is not touched
function bodyView(on, quiet) { ward.bare = on; $('wardBody').setAttribute('aria-pressed', on); $('wardBody').textContent = on ? 'Dressed' : 'Body'; if (!quiet) ward.av.setOutfit(on ? { ...ward.pv, full: 'bodyview', him: !profile.build, shawl: 'none', bag: 'none', shoes: 'none', jewel: 'none' } : ward.pv); }
// the wardrobe draws with a picture memory of its own (about 40 MB): given back a little after it is closed, made again when it is opened
function restWard() { if (!$('ward').classList.contains('hidden') || !ward.r) return; cancelAnimationFrame(ward.raf); if (ward.av) ward.s.remove(ward.av.group); ward.av = ward.pics = ward.pc = ward.s = null; endGL(ward.r); ward.r = null; }
function closeWard() { $('ward').classList.add('hidden'); cancelAnimationFrame(ward.raf); clearTimeout(ward.rest); ward.rest = setTimeout(restWard, 15000); if (ward.shop) { ward.shop = false; saveLife(); drawNeeds(); if (ward.back) { ward.back = 0; return clothShop.again(); } return say('Clothes you bought are in your wardrobe at home. Change into them there.', 4500); } for (const s of Object.keys(W.ITEMS)) if (!ownsItem(s, ward.pv[s] ?? '')) ward.pv[s] = profile.outfit[s]; profile.outfit = ward.pv; profile.face = cleanFace(ward.face); profile.outfit.bagL = bagUpLevel(); saveProfile(); saveLife(); rebuildMe(); net.sendLook(helloData()); }
function wear(slot, id) { if (lockedTab(slot)) return soonSay(); ward.pv[slot] = id; if (!ward.shop && life.dyed && life.dyed[slot + ':' + id] !== undefined) { ward.pv[COLKEY[slot]] = life.dyed[slot + ':' + id]; delete life.dyed[slot + ':' + id]; }   /* the colour chosen in the shop, the first time it is worn */ if (ward.bare) bodyView(false, true); ward.av.setOutfit(ward.pv); renderWard(); }
// one small picture of a ready-made face per frame, drawn with the player's own skin, hair and scarf
function facePic() {
  const q = ward.pics.shift(), av = ward.av; if (!q || ward.tab !== 'face' || !av.mixer) { ward.pics = null; return; } if (!ward.pics.length) ward.pics = null;
  const N = 168, y = 1.625 * bodyScale(profile) - (profile.build ? 0.02 : 0), c = ward.pc ||= new THREE.PerspectiveCamera(13.5, 1, 0.1, 20), ry = av.group.rotation.y; c.position.set(0.16, y, 1.35); c.lookAt(0, y, 0); av.group.rotation.y = 0; av.setFace(q.f, true); ward.r.setPixelRatio(1); ward.r.setSize(N, N, false); ward.r.render(ward.s, c); const cv = document.createElement('canvas'); cv.width = cv.height = N; cv.getContext('2d').drawImage(ward.r.domElement, 0, 0); q.el.replaceChildren(cv);
  av.group.rotation.y = ry; av.setFace(ward.face, true); const v = $('wardCv'), w = v.clientWidth, h = v.clientHeight; ward.r.setPixelRatio(2); ward.r.setSize(w, h, false);
}
function faceTab(list) {
  ['wardPat', 'wardPat2', 'wardCol', 'wardCol2'].forEach((k) => { $(k).innerHTML = ''; $(k).classList.add('hidden'); }); const skins = () => { const w = $('wardCol'), lab = document.createElement('span'); lab.textContent = 'Skin'; w.classList.remove('hidden'); w.dataset.t = 'face'; w.replaceChildren(lab, ...SKIN_TONES.map((c, i) => { const b = document.createElement('button'); b.className = 'sw' + (profile.skin === i ? ' on' : ''); b.style.background = c; b.setAttribute('aria-label', 'Skin ' + (i + 1)); b.onclick = () => { profile.skin = i; ward.av.setSkin(c); ward.av.setFace(ward.face); skins(); }; return b; })); }; skins(); const sex = profile.build ? 'f' : 'm', key = (f) => JSON.stringify(cleanFace(f)), mark = () => cards.forEach((b, i) => b.classList.toggle('on', key(FACES[sex][i]) === key(ward.face))), head = (t) => { const h = document.createElement('h4'); h.textContent = t; list.appendChild(h); };
  let raf = 0; const quick = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (ward.av) ward.av.setFace(ward.face, true); }); }, rows = [], show = () => { rows.forEach((r) => r()); mark(); };
  head('Choose a face'); const cards = FACES[sex].map((f, i) => { const b = document.createElement('button'); b.className = 'dcard fcard'; const pic = document.createElement('i'), t = document.createElement('span'); t.textContent = FACE_NAMES[sex][i]; b.append(pic, t); b.onclick = () => { ward.face = { ...f }; ward.av.setFace(ward.face); show(); }; return b; }); list.append(...cards); ward.pics = cards.map((b, i) => ({ el: b.firstChild, f: FACES[sex][i] }));
  head('Change it a little'); FACE_PARTS.forEach(([k, name, lo, hi]) => { const r = document.createElement('label'); r.className = 'frow'; r.innerHTML = `<b>${name}</b><small>${lo}</small><input type="range" min="-1.6" max="1.6" step="0.05"><small>${hi}</small>`; const inp = r.querySelector('input'); inp.setAttribute('aria-label', name); inp.oninput = () => { ward.face = { ...ward.face, [k]: Math.abs(inp.value) < 0.08 ? 0 : +inp.value }; mark(); quick(); }; inp.onchange = () => ward.av.setFace(ward.face); rows.push(() => { inp.value = ward.face[k] || 0; }); list.appendChild(r); }); show();
}
function renderWard() {
  const o = ward.pv; if (ward.seen !== ward.tab) { const face = W.HAIRSLOT.has(ward.tab) || ward.tab === 'glasses' || ward.tab === 'face'; ward.v.focus(ward.tab === 'face' ? 5 : face ? 3 : ward.tab === 'shoes' ? 3 : 1, face ? 1.6 * bodyScale(profile) : ward.tab === 'shoes' ? 0.25 : 0.92, !ward.seen); ward.seen = ward.tab; } $('wardCoins').textContent = (ward.shop ? 'Fitting room · ' : 'Wardrobe · ') + '₹' + Math.round(life.coins);
  const hers = !!profile.build && !ward.shop; if (ward.tab === 'hers' && !hers) ward.tab = 'full';
  const tabs = $('wardTabs'); tabs.innerHTML = ''; [...(hers ? ['hers'] : []), ...Object.keys(W.ITEMS).flatMap((s) => s === 'hair' ? ['face', s] : [s])].filter((s) => !(ward.shop && (s === 'face' || W.HAIRSLOT.has(s)))).forEach((s) => { const b = document.createElement('button'); b.textContent = s === 'hers' ? (WARDROBE_LOCK ? 'Clothes' : 'My dresses') : s === 'face' ? 'Face' : W.SLOT_LABEL[s]; b.className = ward.tab === s ? 'on' : ''; b.onclick = () => { ward.tab = s; renderWard(); }; tabs.appendChild(b); });
  const list = $('wardList'), pics = list.className.includes('dgrid'); if (pics && ward.tab === 'hers' && list.dataset.t === 'hers' && !WARDROBE_LOCK) { [...list.children].forEach((c) => c.classList.toggle('on', c.dataset.id === (c.dataset.s ? o.head : o.full))); ['wardPat', 'wardPat2', 'wardCol', 'wardCol2'].forEach((k) => { $(k).innerHTML = ''; $(k).classList.add('hidden'); }); return; }
  const listAt = list.dataset.t === ward.tab ? list.scrollTop : 0; list.dataset.t = ward.tab;   // stay where we were in the list
  list.innerHTML = ''; list.className = 'wlist' + (ward.tab === 'hers' || ward.tab === 'face' ? ' dgrid' : ''); if (ward.tab === 'face') { faceTab(list); return; }
  if (ward.tab === 'hers') { ['wardPat', 'wardPat2', 'wardCol', 'wardCol2'].forEach((k) => { $(k).innerHTML = ''; $(k).classList.add('hidden'); }); // a card with a picture of every dress and scarf
    const head = (t) => { const h = document.createElement('h4'); h.textContent = t; list.appendChild(h); }, card = (d, sc) => { const b = document.createElement('button'); b.className = 'dcard' + ((sc ? o.head : o.full) === d.id ? ' on' : ''); b.dataset.id = d.id; if (sc) b.dataset.s = 1; const pic = document.createElement('i'); pic.style.backgroundPosition = W.dressPic(d); b.appendChild(pic); const t = document.createElement('span'); t.textContent = d.name; b.appendChild(t); if (WARDROBE_LOCK) { b.className = 'dcard lock'; const l = document.createElement('em'); l.textContent = '🔒 Coming soon'; b.appendChild(l); b.onclick = soonSay; list.appendChild(b); return; }
      b.onclick = () => { if (sc) o.head = o.head === d.id ? 'none' : d.id; else if (o.full === d.id) { o.full = ''; if (o.head === W.dressOf(d.id).scarf) o.head = 'none'; } else W.wearDress(o, d.id); ward.av.setOutfit(o); renderWard(); }; list.appendChild(b); };
    if (WARDROBE_LOCK) twoCards(list, o); head('Dresses, sarees and abayas · ' + W.DRESSES.length); W.DRESSES.forEach((d) => card(d)); head('Scarves'); W.SCARVES.forEach((d) => card(d, 1)); list.scrollTop = listAt; return; }
  const shut = lockedTab(ward.tab); if (!ward.shop && !shut && poo && (ward.tab === 'head' || ward.tab === 'hair')) poo.choices().forEach((q) => { const row = document.createElement('div'); row.className = 'witem' + (q.on ? ' on' : ''); row.innerHTML = `<span>${q.name[0].toUpperCase() + q.name.slice(1)}</span><small>${q.on ? 'In your hair · fresh for ' + poo.left() : q.s === 'bag' ? 'In your bag' : 'At home'}</small>`; const b = document.createElement('button'); b.textContent = q.on ? 'Take it out' : 'Wear'; if (!q.on && !profile.build) return; b.onclick = () => { q.on ? poo.takeOut() : poo.put(q.n, q.s); ward.pv.flo = profile.outfit.flo; ward.av.setOutfit(ward.pv); renderWard(); }; row.appendChild(b); list.appendChild(row); });
  (ward.tab === 'hair' ? W.HAIRFOR[profile.build ? 'f' : 'm'].concat(o.hair || 'auto').filter((k, i, a) => a.indexOf(k) === i).map((k) => W.ITEMS.hair.find((q) => q[0] === k)).filter(Boolean) : W.ITEMS[ward.tab]).filter(([id]) => ward.shop || id === '' || ownsItem(ward.tab, id)).forEach(([id, name, price]) => { const own = ownsItem(ward.tab, id), on = o[ward.tab] === id || (!o[ward.tab] && id === ''); const row = document.createElement('div'); row.className = 'witem' + (on ? ' on' : '');
    if (shut) { if (id === '' || id === 'none') return; row.className = 'witem lock'; row.innerHTML = `<span>${name}</span><small>${own ? 'Owned' : ''}</small><em>🔒 Coming soon</em>`; row.onclick = soonSay; list.appendChild(row); return; }
    row.innerHTML = `<span>${name}</span><small>${own ? (ward.shop ? 'You own this' : on ? 'Wearing' : 'Owned') : ''}</small>`; const b = document.createElement('button'); b.textContent = ward.shop ? (on ? 'Trying' : 'Try on') : on ? (own ? 'On' : 'Trying') : own ? 'Wear' : 'Try on'; b.disabled = ward.shop ? on : on && own; b.onclick = () => wear(ward.tab, id); row.appendChild(b);
    if (!own) { const bb = document.createElement('button'); bb.className = 'buyb'; bb.textContent = 'Buy · ₹' + price; bb.disabled = life.coins < price; bb.onclick = () => { life.coins -= price; life.wardrobe.push(ward.tab + ':' + id); saveLife(); wear(ward.tab, id); if (ward.shop) say('Bought. Carry it home and change at your wardrobe.', 3500); }; row.appendChild(bb); }
    list.appendChild(row); });
  list.scrollTop = listAt;
  // colours and patterns: one row each, slide sideways for more
  const upd = () => { saveProfile(); ward.av.setOutfit(o); renderWard(); }, strip = (id, title, items) => { const w = $(id), at = w.scrollLeft, same = w.dataset.t === ward.tab; w.innerHTML = ''; w.dataset.t = ward.tab; w.classList.toggle('hidden', !items.length); if (!items.length) return; const lab = document.createElement('span'); lab.textContent = title; w.appendChild(lab); items.forEach((q) => w.appendChild(q)); if (same) w.scrollLeft = at; };
  const dots = (key, cols, cur, fn) => cols.map((c, i) => { const b = document.createElement('button'); b.className = 'sw' + (cur === i ? ' on' : ''); b.style.background = c; b.setAttribute('aria-label', 'Colour ' + (i + 1)); b.onclick = () => { o[key] = i; if (fn) fn(i); upd(); }; return b; });
  if (shut) { ['wardPat', 'wardPat2', 'wardCol', 'wardCol2'].forEach((k) => { $(k).innerHTML = ''; $(k).classList.add('hidden'); }); return; }
  const pk = { top: 'top', bottom: 'bottom', full: 'full' }[ward.tab], can = pk && !(pk === 'full' && (W.isDress(o.full) || W.isShopwear(o.full) || !o.full)), base = o[pk + 'C'] ?? 0, c2 = W.seenOn(W.COLORS, base, o[pk + '2'] ?? 6);
  strip('wardPat', 'Pattern', can ? W.PATS.map((n, i) => { const b = document.createElement('button'), on = (o[pk + 'P'] || 0) === i; b.className = 'pat' + (on ? ' on' : ''); const pic = document.createElement('i'), t = document.createElement('em'); pic.style.backgroundImage = W.patPic(i, W.COLORS[base], W.COLORS[c2]); t.textContent = n; b.append(pic, t); b.onclick = () => { o[pk + 'P'] = i; if (i) o[pk + '2'] = c2; upd(); }; return b; }) : []);
  strip('wardPat2', 'Pattern colour', can && o[pk + 'P'] ? dots(pk + '2', W.COLORS, o[pk + '2'] ?? 6) : []);
  const ck = COLKEY[ward.tab], wrap = /^(saree|silk)$/.test(o.full), show = ck && !(ck === 'fullC' && (W.isDress(o.full) || !o.full)) && !(ck === 'headC' && W.isScarf(o.head));
  strip('wardCol', ward.tab === 'full' && wrap ? 'Saree' : 'Colour', show ? dots(ck, W.HAIRSLOT.has(ward.tab) ? W.HAIRCOLS : W.COLORS, o[ck], (i) => { if (can && o[pk + 'P']) o[pk + '2'] = W.seenOn(W.COLORS, i, o[pk + '2'] ?? 6); }) : []);
  strip('wardCol2', wrap ? 'Blouse' : 'Trousers', ward.tab === 'full' && (wrap || o.full === 'suit') ? dots(wrap ? 'topC' : 'bottomC', W.COLORS, o[wrap ? 'topC' : 'bottomC']) : []);
}
$('wardClose').onclick = closeWard; 
function rebuildMe() { const p = me.group.position.clone(); scene.remove(me.group); me = makeAvatar(profile, null, profile.name || 'You'); me.star = true; me.group.position.copy(p); scene.add(me.group); }

// the bag is on the back outside and in the shops; at home, in the masjid and in a vehicle it comes off
const bagWorn = (z, riding) => { const q = zoneOf(z); return !riding && (q === 0 || (q >= 10 && z < 3600)); };
let nearObj = null;
// ---- inside Masjid Rahman ----
let hall = null;
let hallBack = null;
function enterRoom(build) { if (hall || driving || passenger || inside || busy) return; snd.sfx.door(); hallBack = { x: state.x, z: state.z, ry: state.ry, yaw }; hall = build(); const Z = hall.Z; scene.add(hall.g); state.x = hall.door[0]; state.z = hall.door[1]; state.y = 0; state.ry = Math.PI; yaw = hall.jam !== undefined ? 0.35 : 0.12; pitch = 0.16; setInside(true); homes.forEach((h) => { h.group.visible = false; }); indoorSun.position.set(2, 18, Z + 5); indoorSun.target.position.set(0, 0, Z); indoorSun.intensity = 1.5; indoorSun.castShadow = true; lights.hemi.intensity = 1.12; camera.fov = 62; camera.updateProjectionMatrix(); camera.position.set(state.x + 0.2, 2.2, state.z + 1.1); if (me.tag) me.tag.visible = false; }
const noRoom = () => hall || driving || passenger || inside || busy;
function enterHall(look = 'rahman') { if (viaUI) return noRoom() || doorway(() => enterHall(look)); if (typeof look !== 'string') look = 'rahman'; enterRoom(() => buildPrayerHall({ makeAvatar, randomPerson, mulberry, hour: hourNow, look })); if (hall && hall.jam) say('🕌 ' + hall.jam[0] + ' prayer is going on. Join the row quietly.', 5000); }
// a shop or office from inside. The counter does what the place has always done; shelves and things on show can be used from close by
const CATALOG_LIVE = Object.create({ __life: life });
// the showroom shows other models every day
function showStands() { const d = dayNo(), of = (b) => Object.keys(VEHICLES).filter((k) => VEHICLES[k].base === b), at = (b, i) => { const L = of(b); return L[(d + i) % L.length]; }; return [at('cycle', 0), at('cycle', 1), at('scooter', 0), at('scooter', 1), at('bike', 0), at('bike', 1), at('bike', 2), at('car', 0), at('car', 2), at('car', 4)]; }
function enterShop(id, counter) { if (viaUI) return noRoom() || doorway(() => enterShop(id, counter)); enterRoom(() => { const R = buildRoom(id, { makeAvatar, randomPerson, mulberry, hour: hourNow, instantiate, makePet, catalog: Object.assign(CATALOG_LIVE, CATALOG), makeVehicle: (k) => makeCar(k, colorOf(k)), stands: showStands(), roads: VILLAGE.roads, prices: id === 'meenavar' ? ['sardine', 'mackerel', 'seer', 'prawn', 'crab'].map((k) => WILD_ITEMS[k].name + '   ₹' + Math.round(WILD_ITEMS[k].sell * tasks.fishRate())) : null });
  const look = (s) => { const k = s.key;
    if (s.tag === 'counter') s.fn = counter; else if (s.tag === 'goods') { s.label = 'Take from the shelf'; s.fn = counter; } else if (s.tag === 'books') { s.label = 'Choose a book'; s.fn = counter; }
    else if (s.tag === 'cold') { s.label = 'Cold drink · ₹8'; s.fn = () => { if (life.coins < 8) return say('Not enough coins', 3000); life.coins -= 8; startBusy('Having a cold drink', 4, { pose: 'drink', prop: 'cup', onEnd() { gain('energy', 6); gain('fun', 3); saveLife(); drawNeeds(); say('Ice cold. Just right in this heat.', 3000); } }); }; }
    else if (s.tag === 'elder') s.fn = () => elderTalk('church', k); else if (s.tag === 'lib') s.fn = LIB[k]; else if (s.tag === 'drg') s.fn = DRG[k]; else if (s.tag === 'work') s.fn = WORKDO[k];
    else if (s.tag === 'project') s.fn = () => lookProject(s.key); else if (s.tag === 'easel') s.fn = paintMenu;
    else if (s.tag === 'mirror') { s.label = 'Try clothes at the mirror'; s.fn = () => openWard(true); }
    else if (s.tag === 'item') { const it = CATALOG[k]; s.label = it.name + ' · ₹' + woodCost(it); s.fn = () => showDialog(it.name + '\n\n₹' + woodCost(it) + '. The van brings it to our home.\nCoins: ' + Math.round(life.coins), [{ label: 'Buy it', cls: 'primary', fn: () => buyItem(k) }, { label: 'Keep looking' }]); }
    else if (s.tag === 'pet') { const p = PETS[k], own = life.pets.includes(k); s.label = own ? 'Say hello to the ' + p.name.toLowerCase() : 'Adopt the ' + p.name.toLowerCase() + ' · ₹' + p.price; s.fn = () => showDialog(p.name + '\n\n' + (own ? 'You already have one waiting at home.' : 'Would you like to take this little one home? ₹' + p.price), [...(own ? [] : [{ label: 'Adopt', cls: 'primary', fn() { if (life.coins < p.price) return say('Not enough coins', 3000); life.coins -= p.price; life.pets.push(k); life.pet = k; saveLife(); drawNeeds(); say(p.name + ' is now with you and waits outside', 4000); } }]), { label: 'Pet it', fn: () => startBusy('Petting', 3, { pose: 'bend', onEnd() { snd.sfx.pet(k); gain('fun', 5); saveLife(); say('It likes you', 2500); } }) }, { label: 'Close' }]); }
    else if (s.tag === 'veh') { const v = VEHICLES[k], own = life.vehicles.includes(k); s.label = v.name + (own ? ' · yours' : ' · ₹' + v.price); s.fn = () => showDialog(v.name + '\n\nTop speed ' + Math.round(v.vmax * 3.6) + ' km/h. Carries ' + v.carry + ' things. ' + v.note + '.' + (own ? '\nYou own this one.' : '\nPrice ₹' + v.price), [...(own && life.veh === k ? [] : [{ label: own ? 'Use this one' : 'Buy it', cls: 'primary', fn: () => buyVehicle(k) }]), ...(own ? [{ label: 'Sell it · ₹' + vehBack(k), fn: () => sellVehicle(k) }] : []), { label: 'Colours and all models', fn() { openShop('dealer', v.base); } }, { label: 'Keep looking' }]); } };
  if (R.show && R.show.art) { R.show.talk = (gr, t) => { speak(gr, t, 4600); const b = gr.userData.bub; b.scale.multiplyScalar(0.36); b.position.y = 1.86 + b.scale.y / 2; setTimeout(() => { b.material.map.dispose(); b.material.dispose(); }, 4900); }; if (artBook().e) R.show.paint(artBook().e); }
  R.spots.forEach(look); const push = R.spots.push.bind(R.spots); R.spots.push = (...a) => { a.forEach(look); return push(...a); }; return R; }); }
// the students' projects: the view goes close to the model, the text tells about it
function lookProject(i) { const R = hall && hall.show; if (!R) return; const v = R.views[i], n = R.views.length;
  showDialog(v.text + (R.art ? artHearts(v.id) : ''), [...(v.city ? [{ label: 'Lights on or off', fn() { R.lights(); lookProject(i); } }] : []), ...(R.art ? [{ label: artBook().me.includes(v.id) ? '♥ I love this' : '♡ I love this', fn() { artLove(v.id); lookProject(i); } }] : []), { label: R.next || 'Next model', fn: () => lookProject((i + 1) % n) }, { label: 'Done', cls: 'primary' }]);
  R.show(i, camera); me.group.visible = false; document.body.classList.add('looking'); lookEnd = () => { lookEnd = null; R.show(null); me.group.visible = true; document.body.classList.remove('looking'); }; }
let lookEnd = null;
// the art gallery: hearts for the drawings we love (both phones see them), a guide, and an easel to paint at
function artBook() { const a = life.art = life.art || {}; a.me = a.me || []; a.you = a.you || []; return a; }
function artHearts(id) { const a = artBook(), m = a.me.includes(id), y = a.you.includes(id); return m && y ? '\n\n♥♥ You both love this one' : y ? '\n\n♥ Your partner loves this one' : ''; }
function artLove(id) { const a = artBook(), on = !a.me.includes(id); a.me = on ? [...a.me, id] : a.me.filter((q) => q !== id); if (on) gain('fun', 2); saveLife(); drawNeeds(); net.sendAct({ k: 'art', love: a.me }); }
function artOn(d) { const a = artBook(); if (Array.isArray(d.love)) a.you = d.love.filter((q) => typeof q === 'string' && /^[a-z]{2,12}$/.test(q)).slice(0, 80); if (typeof d.e === 'string' && Object.hasOwn(PAINTINGS, d.e)) { a.e = d.e; if (hall && hall.show && hall.show.paint && busy === null) hall.show.paint(d.e); } saveLife(); }
function artGuide() { const n = hall && hall.show ? hall.show.views.length : 15, a = artBook(); showDialog('Namma Ooru Art Gallery\n\n"Welcome! There are ' + n + ' drawings here, all made by hand in our village. Coming in is free. Take your time."' + (a.me.length ? '\n\nYou love ' + a.me.length + ' of them.' : ''), [{ label: 'Show me all the pictures', cls: 'primary', fn: () => lookProject(0) }, { label: 'Thank you' }]); }
function paintMenu() { showDialog('The easel\n\nBrushes and colours are ready. What would you like to paint?', [...Object.keys(PAINTINGS).map((k) => ({ label: PAINTINGS[k][0][0].toUpperCase() + PAINTINGS[k][0].slice(1), fn() { const R = hall && hall.show; if (!R) return; let t = 0; R.paint(k, 0); R.easel(true); faceTo(hall.spots.find((q) => q.tag === 'easel').x - 0.12, hall.Z + 2.95, 0); startBusy('Painting ' + PAINTINGS[k][0], 12, { pose: 'cook', cleanup: () => { if (t > 10) setTimeout(() => R.easel(false), 4200); else R.easel(false); }, tick(dt) { t += dt; R.paint(k, t / 10.5); }, onEnd() { R.paint(k); artBook().e = k; gain('fun', 10); saveLife(); drawNeeds(); net.sendAct({ k: 'art', e: k }); say('Your painting stays on the easel for everyone to see', 4500); } }); } })), { label: 'Not now' }]); }
const roomFor = (id, counter) => () => { if (hall && hall.id === id) return counter(); enterShop(id, counter); };
function buyItem(id) { const it = CATALOG[id], cost = it.pet ? it.price : woodCost(it); if (it.pet && ([...life.furniture, ...life.furn2].some((q) => q.id === id) || life.delivery.includes(id) || life.orders.some((o) => o.id === id))) return say('We already have one', 3000); if (life.coins < cost) return say('Not enough coins', 3000); life.coins -= cost;
  if (id === 'tank') life.tank = life.tank || { fish: ['gold', 'gold'], clean: Date.now(), fed: 0 }; if (id === 'cage') life.lovebirds = life.lovebirds || { t0: Date.now(), fed: 0 }; if (id === 'perch') life.talkbird = life.talkbird || { t0: Date.now(), fed: 0, words: [] };
  const m = delivery.order(id); saveLife(); drawNeeds(); say('Paid. The van brings the ' + it.name.toLowerCase() + ' to our home in about ' + m + (m === 1 ? ' minute' : ' minutes'), 4500); }
// the dealer takes a vehicle back for half the price. Sold by mistake: for a short time it can come back for the same money
const vehBack = (k) => Math.round(VEHICLES[k].price / 2), vehDeed = (k) => life.deeds.find((d) => d.id === 'veh-' + k);
// colours: chosen when buying; painting it again later costs a little
const PAINT_PRICE = 25, colorOf = (k) => { const c = life.vehCol && life.vehCol[k], v = VEHICLES[k]; return v.colors.includes(c) ? c : v.color; };
function setVehColor(k, c, quiet) { if (!VEHICLES[k] || !VEHICLES[k].colors.includes(c)) return; life.vehCol = life.vehCol || {}; life.vehCol[k] = c; if (life.veh === k && !life.rent && !driving) { myVehKind = null; syncMyVeh(); } saveLife(); menuCard.refresh(); if (!quiet && (vehDeed(k) || {}).owner === 'both') net.sendAct({ k: 'vehcol', id: k, col: c }); }
function dropVehicle(k) { life.vehicles = life.vehicles.filter((q) => q !== k); life.deeds = life.deeds.filter((d) => d.id !== 'veh-' + k); if (life.rent) { if (life.rent.own === k) { life.rent.own = null; life.rent.park = null; } } else if (life.veh === k) { if (driving) stopDrive(); life.veh = null; syncMyVeh(); } clearGuide(); saveLife(); drawNeeds(); menuCard.refresh(); }
function sellVehicle(k) { const v = VEHICLES[k], n = v.name, back = vehBack(k); if (!life.vehicles.includes(k)) return; const both = (vehDeed(k) || {}).owner === 'both';
  showDialog('Sell the ' + n + '?\n\n"I will give you ₹' + back + ' for it," says the dealer. That is half of the price. My boy will fetch it from where it stands.' + (both ? '\n\nIt belongs to both of you, so the money goes into the household fund.' : '') + (life.vehicles.length < 2 ? '\n\nIt is your only vehicle.' : ''), [
    { label: 'Keep it', cls: 'primary' }, { label: 'Sell it · get ₹' + back, fn() { if (!life.vehicles.includes(k)) return; const d = vehDeed(k), was = life.veh === k && !life.rent, park = Object.assign({}, life.vehPark); if (both) life.fund += back; else life.coins += back; dropVehicle(k); if (both) net.sendAct({ k: 'undeed', id: 'veh-' + k }); say('Sold for ₹' + back + (both ? '. It is in the household fund.' : ''), 3000);
      offer('The ' + n + ' is sold for ₹' + back, 'Undo', () => { const pot = both ? life.fund : life.coins; if (life.vehicles.includes(k)) return; if (pot < back) return say('You have already spent the money. You need ₹' + back + ' to take it back.', 4000); if (both) life.fund -= back; else life.coins -= back; life.vehicles.push(k); if (d) deed(d.id, d.name, d.price, d.owner); if (was && !life.rent && !life.veh) { life.veh = k; life.vehPark = park; syncMyVeh(); } saveLife(); drawNeeds(); menuCard.refresh(); say('The ' + n + ' is yours again', 2500); }, 20); } }]); }
function buyVehicle(k) { if (life.rent) rentBack(); const v = VEHICLES[k], own = life.vehicles.includes(k), go = () => { if (!own) { life.vehicles.push(k); life.vehCol = life.vehCol || {}; life.vehCol[k] = shopCol(k); if ((vehDeed(k) || {}).owner === 'both') net.sendAct({ k: 'vehcol', id: k, col: shopCol(k) }); } life.veh = k; myVehKind = null; life.vehPark = Object.assign({}, VILLAGE.dealerLot); saveLife(); drawNeeds(); menuCard.refresh(); say('Your ' + v.name + ' is waiting outside the dealer'); }; if (own) go(); else buyProp('veh-' + k, 'the ' + v.name, v.price, go); }
// the cartons by our door
const BOX = { get x() { return home.box.x; }, get z() { return home.box.z; } };
function openBox() { const ids = [...new Set(life.delivery)].slice(0, 7), go = (id) => startBusy('Opening the box', 2.2, { pose: 'bend', onEnd() { const i = life.delivery.indexOf(id); if (i < 0) return; life.delivery.splice(i, 1); saveLife(); beginPlace(id, { x: clamp(state.x + 1.4, home.bounds.x0 + 1.6, home.bounds.x1 - 1.6), z: clamp(state.z, OZ - 4, OZ + 4), box: true }); say('Choose a spot with the joystick, then tap to place it', 3500); } }); if (ids.length === 1) return go(ids[0]); showDialog('Which box shall we open?', [...ids.map((id, i) => ({ label: CATALOG[id].name, cls: i ? '' : 'primary', fn: () => go(id) })), { label: 'Later' }]); }
function exitHall() { if (!hall) return; if (lookEnd) { lookEnd(); $('dlg').classList.add('hidden'); } pitch = 0.42; endBusy(true); snd.sfx.door(); scene.remove(hall.g); hall.free(); hall = null; if (me.tag) me.tag.visible = true; menuCard.close(); roomSun(); const R = hallBack; state.x = R.x; state.z = R.z; state.ry = R.ry + Math.PI; yaw = R.yaw; setInside(false); camera.position.set(state.x + Math.sin(yaw) * 5, 4.4, state.z + Math.cos(yaw) * 5); if (tasks) tasks.refresh(); }
// NOPE: what is already on a button and is not looked for again
const NOPE = new Set(), nearKey = (o) => o.id + '|' + (o.label || ''), no = (o) => NOPE.size > 0 && NOPE.has(nearKey(o)), np = (o) => (o && !no(o) ? o : null);
function pickNear() {
  nearObj = null; if (swim.in || seaday.hop) { if (!busy) nearObj = seaday.near(); return; } if (nh && nh.greens.holding) return;
  if (nh && nh.zone && !inside) { nearObj = busy ? null : nh.nearAll().map(np).find(Boolean) || null; return; }
  if (hall) { nearObj = busy ? null : hall.near(state, no); return; }
  if (inside && guest) { nearObj = guestNear(); }
  else if (inside) { let best = 1e9; if (life.delivery.length && !placing && !home.up && Math.hypot(BOX.x + 0.4 - state.x, BOX.z + 0.3 - state.z) < 1.5) { best = 0; nearObj = np({ id: 'unbox', label: life.delivery.length > 1 ? 'Open a box · ' + life.delivery.length + ' waiting' : 'Open the box: ' + CATALOG[life.delivery[0]].name }); if (!nearObj) best = 1e9; } for (const o of home.objects.filter(q => !q.tiers || q.tiers.includes(home.tier))) { const d = Math.hypot(o.x - state.x, o.z - state.z); if (d < o.r && d < best && np(o)) { best = d; nearObj = o; } }
    for (const p of placedItems) { const r = rectFor(p.rec.x, p.rec.z, p.rec.ry, p.node.userData.half), dx = Math.max(r.x0 - state.x, 0, state.x - r.x1), dz = Math.max(r.z0 - state.z, 0, state.z - r.z1), d = Math.hypot(dx, dz) + (p.it.flat ? 0.9 : 0); if (d < 1.1 && d < best) { const q = np({ id: 'placed', label: p.it.name + (p.it.use ? ': ' + USE_LABEL[p.it.use] + ' / move' : ': move / sell'), p }); if (q) { best = d; nearObj = q; } } } }
  const od = !inside; if (od && (Math.hypot(HOME_DOOR_OUT.x - state.x, HOME_DOOR_OUT.z - state.z) < 1.7 || Math.hypot(NH_SIDE.x - state.x, NH_SIDE.z - state.z) < 1.1)) nearObj = np({ id: 'enter', label: 'Enter home', h: 1 });
  if (od && !nearObj && Math.hypot(OLD_DOOR.x - state.x, OLD_DOOR.z - state.z) < 2.6) nearObj = np({ id: 'enter', label: 'Enter the family home', h: 0 });
  if (od && !nearObj && nh && !driving && !passenger && nh.far() < 12) nearObj = nh.nearAll().map(np).find(Boolean) || null;
  if (od && !nearObj && !driving && !passenger && VILLAGE.lm && Object.keys(LM_ACT).some((id) => VILLAGE.lm[id] && Math.hypot(VILLAGE.lm[id].spot[0] - state.x, VILLAGE.lm[id].spot[1] - state.z) < 3.2)) { const id = Object.keys(LM_ACT).find((k) => VILLAGE.lm[k] && Math.hypot(VILLAGE.lm[k].spot[0] - state.x, VILLAGE.lm[k].spot[1] - state.z) < 3.2); nearObj = np({ id: 'lm', kind: id, label: LM_ACT[id].label + (openInfo(id).open ? '' : ' · closed') }); }
  if (od && !nearObj && !driving && !passenger) { const sh = VILLAGE.shops && VILLAGE.shops.find((s) => Math.hypot(s.x - state.x, s.z - state.z) < 2.6); if (sh) nearObj = np({ id: 'shop', kind: sh.id, label: 'Enter ' + sh.name + ' · ' + sh.desc }); else if (VILLAGE.boxing && Math.hypot(VILLAGE.boxing.door.x - state.x, VILLAGE.boxing.door.z - state.z) < 3) nearObj = np({ id: 'stage', label: 'Village Stage' }); else if (VILLAGE.cricket && Math.hypot(VILLAGE.cricket.spot.x - state.x, VILLAGE.cricket.spot.z - state.z) < 3.4) nearObj = np({ id: 'cricket', label: 'Cricket ground · play an over' }); else if (VILLAGE.property && Math.hypot(VILLAGE.property.spot.x - state.x, VILLAGE.property.spot.z - state.z) < 3.4) nearObj = np({ id: 'property', label: 'Property Office · deeds, fund, boats' }); else if (VILLAGE.sportsDay && Math.hypot(VILLAGE.sportsDay.spot.x - state.x, VILLAGE.sportsDay.spot.z - state.z) < 3.4) nearObj = np({ id: 'sportsday', label: 'School Sports Day · take part' }); else if (VILLAGE.hall && Math.hypot(VILLAGE.hall.door.x - state.x, VILLAGE.hall.door.z - state.z) < 3) nearObj = np({ id: 'hall', label: 'Games Hall · play a board game' }); else if (Math.hypot(268 - state.x, -70 - state.z) < 3.6) nearObj = np({ id: 'playpit', label: 'Play with the children' }); }
  if (!inside && !nearObj && !driving && !passenger) nearObj = np(nookNear()) || np(ngNear()) || np(benchNear());
  if (!inside && !nearObj) { const hn = NEIGHBORS.find((n) => n.door && Math.hypot(n.door.x - state.x, n.door.z - state.z) < 1.9); if (hn) nearObj = np({ id: 'visitHome', n: hn, label: 'Visit ' + hn.name + "'s home" }); }
  if (!inside && !nearObj && !driving && !passenger) { const lt = lotAt(state.x, state.z); if (lt) nearObj = np({ id: 'lot', l: lt, label: lotOwned(lt) ? 'Our plot · move the family home here' : 'Home plot for sale · ' + lt.price + ' coins · buy' }); }
  if (!inside && !nearObj) { LAND.forEach((l, k) => { if (!landOwned(k) && Math.abs(l.x - state.x) < l.w / 2 && Math.abs(l.z - state.z) < l.d / 2) nearObj = np({ id: 'land', k, label: 'Land for sale · ' + l.price + ' coins · buy' }); }); }
  if (!inside && !nearObj) { let bd = 1e9; FARM_PLOTS.forEach((p, i) => { if (i >= 6 && !landOwned(6 === i ? 0 : Math.floor((i - 6) / 2))) return; const d = Math.hypot(p.x - state.x, p.z - state.z); if (d < 4.2 && d < bd) { bd = d; const pl = life.plots[i];
    nearObj = np({ id: 'plot', i, label: !pl ? 'Plant a crop' : prog(pl) >= 1 ? 'Harvest ' + CROPS[pl.crop].name : CROPS[pl.crop].name + (thirsty(pl) ? ': needs water' : ': ' + minsLeft(pl) + ' min left') }); } }); }
  if (rest && rest.how === 'put' && !driving && !passenger && !inside && Math.hypot(rest.x - state.x, rest.z - state.z) < 1.3 && (!nearObj || nearObj.id !== 'task')) nearObj = np({ id: 'taketask', label: 'Take ' + thing(rest.t) }) || nearObj;
  if (ground && !guest && !driving && !passenger && !(inside && nearObj && nearObj.id === 'unbox')) { const d = ground.around(1.1)[0]; if (d && (!nearObj || Math.hypot(d.x - state.x, d.z - state.z) < 0.85)) nearObj = np({ id: 'pickup', d, label: d.pack ? 'Wear the backpack' : 'Pick up ' + (d.n > 1 ? d.n + ' ' : '') + (BAGNAME[d.k] || (CROPS[d.k] ? CROPS[d.k].name : WILD_ITEMS[d.k] ? WILD_ITEMS[d.k].name : d.k)).toLowerCase() }) || nearObj; }
  if (driving) nearObj = minis.active() ? null : { id: 'getout', label: SEAT[driving] ? 'Get off' : 'Get out' };
  else if (cab && cab.riding()) nearObj = cab.near();
  else if (passenger) nearObj = np({ id: 'getout', label: SEAT[partnerVehKind] ? 'Get off' : cabKind(partnerVehKind) ? 'Get down' : 'Get out' });
  else if (!inside) {
    if (!NEIGHBORS.some((n) => n.door && Math.hypot(n.door.x - state.x, n.door.z - state.z) < 1.9) && neighbourNpcs.some(o => o.av.group.visible && Math.hypot(state.x - o.av.group.position.x, state.z - o.av.group.position.z) < 2.8)) { const o = neighbourNpcs.find(q => q.av.group.visible && Math.hypot(state.x - q.av.group.position.x, state.z - q.av.group.position.z) < 2.8); nearObj = np({ id: 'neighbour', o, label: (visit && visit.o === o && visit.ph === 'wait' ? 'Tea with ' : 'Chat with ') + o.n.name + (o.act && o.act.at ? ' · ' + o.act.text : '') }) || nearObj; }
    if (myVeh && Math.hypot(state.x - myVeh.position.x, state.z - myVeh.position.z) < 3.8) nearObj = np({ id: 'drive', label: VEH_ICO[life.veh] + (SEAT[life.veh] ? ' Ride' : ' Drive') }) || nearObj;
    if (partnerVeh && partnerVeh.visible && partnerTarget && Math.hypot(state.x - partnerTarget.x, state.z - partnerTarget.z) < 4.5) nearObj = np({ id: 'hopin', label: SEAT[partnerVehKind] ? 'Ride along' : cabKind(partnerVehKind) ? 'Get in the ' + partnerVehKind.split('-')[0] : 'Ride along' }) || nearObj;
  }
  if (!driving && !passenger && !inside && !nearObj) { const hz = LANDMARKS.hall; if (Math.hypot(hz.x - state.x, hz.z + hz.hd + 1.2 - state.z) < 3.4) nearObj = np({ id: 'gameshall', label: 'Games Hall: play a board game' }); const sp = ZONES.find((q) => q.id === 'sports'); if (!nearObj && sp && Math.hypot(sp.x - state.x, sp.z - state.z) < 6) nearObj = np({ id: 'jog', label: 'Go for a run' }); }
  if (!driving && !passenger && !inside && !nearObj) {
    const cow = pasture.find((a) => a.kind === 'cow' && Math.hypot(a.mesh.position.x - state.x, a.mesh.position.z - state.z) < 2.6);
    if (cow) { nearObj = np({ id: 'milk', label: (cow.milkAt || 0) > Date.now() ? 'The cow was just milked' : 'Milk the cow', cow }); }
    if (!nearObj && Math.hypot(COOP_POS.x - state.x, COOP_POS.z - state.z) < 6) nearObj = np({ id: 'coop', label: 'Chicken coop: eggs / feed / buy' });
    if (!nearObj && oddJob && !oddJob.done && Math.hypot(oddJob.av.group.position.x - state.x, oddJob.av.group.position.z - state.z) < 3.4) nearObj = np({ id: 'oddjob', label: oddJob.prompt });
    if (!nearObj && swingNear()) nearObj = np({ id: 'swing', label: 'Sit on the swing' });
    if (!nearObj && slideNear()) nearObj = np({ id: 'slide', label: 'Climb the slide' });
    if (!nearObj && villagerNear()) { const v = villagerNear(); nearObj = np({ id: 'villager', v, label: 'Talk to ' + v.name + (v.name === 'Chammatti' ? ' (boat owner)' : ' (by the masjid)') }); }
    if (!nearObj && placeNear()) nearObj = np(placeNear());
    if (!nearObj && Math.hypot(STALL_POS.x - state.x, STALL_POS.z - 1 - state.z) < 3.6) nearObj = np({ id: 'stall', label: 'Our shop' + (life.stall.till > 0 ? ' · ' + life.stall.till + ' coins to collect' : '') });
  }
  if (!inside && !busy && !driving && !passenger) { const dm = Math.hypot(MOOR.x - state.x, MOOR.z - state.z); if (boating) { if (dm < 8) nearObj = np({ id: 'dock', label: 'Dock the boat at the jetty' }) || nearObj; else if (boating.v < 0.8) nearObj = np({ id: 'fish', label: 'Fish from the boat · deep sea catch' }) || nearObj; } else if (dm < 4.5 && state.z > SHORE.z - 1) nearObj = np({ id: 'board', label: 'Get in the boat · sail the sea' }) || nearObj; }
  if (worship && !inside && !busy && !driving && !passenger) nearObj = np(worship.near()) || nearObj;
  if (!inside && !nearObj && !busy && nearWater()) nearObj = np({ id: 'fish', label: 'Fish (cast a line)' });
  if (!inside && !nearObj && !busy && !driving && !passenger && state.z >= coastZ(state.x) - 9 && state.z <= coastZ(state.x) + 1) nearObj = np({ id: 'shells', label: 'Look for shells' });
  if (!inside && !nearObj && state.z < -200) {
    if (Math.hypot(FIRE.x - state.x, FIRE.z - state.z) < 3.2) nearObj = np({ id: 'campfire', label: canRoast() ? 'Roast ' + (fireFood() === 'meat' ? 'meat' : 'fish') + ' on the fire' : 'Sit by the fire' });
    { let bd = 13; for (const a of ANIMALS) if (WILDER[a.kind] && (a.warn > 0 || a.mad > 0 || a.pause > 0)) { const d = Math.hypot(a.mesh.position.x - state.x, a.mesh.position.z - state.z); if (d < bd) { bd = d; nearObj = np({ id: 'scarewild', a, label: 'Scare the ' + a.kind + ' away' }) || nearObj; } } }
    if (!nearObj) { let bd = 6; for (const a of ANIMALS) { if (a.respawn > 0) continue; const d = Math.hypot(a.mesh.position.x - state.x, a.mesh.position.z - state.z); if (d < bd && (!(a.held > 0) || d < 2.6)) { bd = d; nearObj = np({ id: 'animal', a, label: (a.held > 0 ? 'Pick up the ' : HUNTED(a.kind) ? 'Throw the net at the ' : 'Watch the ') + WILD[a.kind].name.toLowerCase() }) } } }
    if (!nearObj) { let bd = 2.4; NODES.forEach((n) => { if (!nodeReady(n)) return; const d = Math.hypot(n.x - state.x, n.z - state.z); if (d < bd) { bd = d; nearObj = np({ id: 'node', n, label: NODE_TYPES[n.kind].label }); } }); }
  }
  if (!nearObj && myPet && myPet.visible && Math.hypot(myPet.position.x - state.x, myPet.position.z - state.z) < 2.0) { const pm = life.petMode || 'follow'; if (pm === 'home' && life.petAtHome) nearObj = np({ id: 'petcall', label: 'Take ' + PETS[life.pet].name + ' along' }); else if (pm === 'stay') nearObj = np({ id: 'petcall', label: PETS[life.pet].name + ' is waiting: take along' }); }
  if (roof && roof.zone) { nearObj = np(roof.near()); return; }
  if (!nearObj && !inside && !driving && !passenger && !boating && !placing) { const b = rentNear(); if (b) nearObj = np({ id: 'rent', b, label: 'Rent this ' + VEHICLES[bikeKind(b[3]).kind].word }); }
  if ((!nearObj || nearObj.id === 'climb') && !inside && !busy && !driving && !passenger && !boating && !placing && poo) { const f = blooms.at(state); if (f) nearObj = np({ id: 'flower', s: f, label: poo.label(f.kind) }); }
  if (!nearObj && CLIMB.at && !inside && !driving && !overBench(CLIMB.at)) nearObj = np({ id: 'climb', label: 'Climb over' });
  if (tasks && !driving && !passenger && !boating && !placing) { const q = np(tasks.near()); if (q) nearObj = q; }
  if (!inside && !driving && !passenger && !boating && !placing) { if (sadaqah) nearObj = np(sadaqah.near()) || nearObj; if (fair) nearObj = np(fair.near()) || nearObj; if (eve) nearObj = np(eve.near()) || nearObj; if (cab && (!nearObj || (cab.cur && cab.cur.ph === 'wait'))) nearObj = np(cab.near()) || nearObj; if (hunt) nearObj = np(hunt.near()) || nearObj || (NOPE.size ? null : hunt.idle()); }
}
// more than one thing can be done here: the best one is the big button, up to two others stand above it
let more = [], moreKey = '', moreT = 0;
function findNear(dt = 0) { NOPE.clear(); pickNear(); const first = nearObj, k = first && !busy && !placing && !driving && !passenger && !boating && !swim.in && !seaday.hop && !(cab && cab.riding()) ? nearKey(first) : ''; if (k === moreKey && (moreT -= dt) > 0) return; moreKey = k; moreT = 0.3; more = [];
  if (k) { NOPE.add(k); for (let i = 0; i < 2; i++) { pickNear(); if (!nearObj) break; more.push(nearObj); NOPE.add(nearKey(nearObj)); } NOPE.clear(); nearObj = first; }
  const box = $('ctxMore'); while (box.children.length < 2) { const b = document.createElement('button'), i = box.children.length; b.className = 'hidden'; b.onclick = () => { const o = more[i]; if (!o || busy) return; nearObj = o; ctxAct(); }; box.append(b); }
  [...box.children].forEach((b, i) => { const o = more[i], t = o ? o.label : ''; if (b.textContent !== t) b.textContent = t; b.classList.toggle('hidden', !o); }); }
function ctxAct() { byHand(ctxDo); }
function ctxDo() { if (placing) return; if (busy && busy.act) return busy.act(); if (busy) return endBusy(true); if (!nearObj) return; if (nearObj.id === 'enter') { const h = nearObj.h; return doorway(() => enterHome(h)); } const f = ACTIONS[nearObj.id]; if (f) f(nearObj); }
$('ctx').onclick = ctxAct;

// dance
const DANCES = [['dance', 'Freestyle'], ['dance_bhangra', 'Bhangra'], ['dance_twirl', 'Twirl'], ['dance_waltz', 'Waltz sway'], ['dance_disco', 'Disco'], ['dance_hop', 'Party hop'], ['dance_wave', 'Mexican wave']];
function startDance(pose, label) { startBusy('Dancing', 10, { pose, onEnd() { trackGoal('dance'); gain('fun', 18); gain('energy', -4); say('That was fun! ' + label); } }); }
const FEELS = [['cheer', 'Cheer', 4], ['clap', 'Clap', 4], ['jump', 'Jump', 4], ['laugh', 'Laugh', 4]];
$('feelBtn').onclick = () => { if (busy) return endBusy(true); if (driving || passenger) return; const nm = (partnerInfo && partnerInfo.name) || 'your partner', two = partnerNear();
  showDialog('What shall we do?', [...(two ? [{ label: 'High five with ' + nm, cls: 'primary', fn: () => askPartner('five') }, { label: 'Pretend fight with ' + nm, fn: () => askPartner('playfight') }, { label: 'Jump together', fn: () => askPartner('jump') }] : []), ...FEELS.map(([p, l, d]) => ({ label: l, fn: () => startBusy(({ cheer: 'Cheering', clap: 'Clapping', jump: 'Jumping', laugh: 'Laughing' })[p], d, { pose: p, y: state.y, onEnd() { gain('fun', 3); } }) })), { label: 'Close' }]); };
$('danceBtn').onclick = () => { if (busy && busy.name === 'Dancing') return endBusy(true); if (busy) return;
  const btns = DANCES.map(([p, l], i) => ({ label: l, cls: i ? '' : 'primary', fn: () => startDance(p, l) }));
  if (partnerNear()) btns.unshift({ label: 'Dance together with ' + (partnerInfo ? partnerInfo.name : 'your partner'), cls: 'primary', fn: () => askPartner('dance') });
  showDialog('Pick a dance', [...btns, { label: 'Not now' }]); };

// ---------- couple actions: hug / kiss (partner must accept) ----------
let pendingAsk = null;
const GAP = { hug: 0.33, kiss: 0.4, dance: 1.05, five: 0.8, playfight: 1.05, jump: 1.2 }, DUR = { hug: 5, kiss: 5, dance: 14, five: 2.1, playfight: 10, jump: 5.4 };
const PAIR_POSE = { hug: 'hug', kiss: 'kiss', dance: 'cdance', five: 'five', playfight: 'playfight', jump: 'jump' }, PAIR_NAME = { hug: 'Hugging', kiss: 'Kissing', dance: 'Dancing together', five: 'High five!', playfight: 'Pretend fighting', jump: 'Jumping together' };
const pairDone = (t) => () => { if (t === 'dance') { trackGoal('dance'); gain('love', 16); gain('fun', 20); gain('energy', -6); say('What a lovely dance!'); } else if (t === 'five' || t === 'playfight' || t === 'jump') { gain('love', t === 'five' ? 4 : 8); gain('fun', t === 'five' ? 5 : 14); if (t === 'playfight') say('Nobody won. You both could not stop laughing.', 3500); } else { gain('love', 18); gain('fun', 8); } };
const partnerHome = () => homes[partnerTarget && partnerTarget.z > 1900 && partnerTarget.z < 1972 ? 1 : 0];
function partnerNear() { return !hall && partner && Math.hypot(partner.group.position.x - state.x, partner.group.position.z - state.z) < 3.2 && zoneOf(partner.group.position.z) === zoneOf(state.z); }
function askPartner(type) {
  if (!partnerNear() || busy) return;
  if (partner.demo) { // demo partner always says yes
    const n = new THREE.Vector3(state.x - partner.group.position.x, 0, state.z - partner.group.position.z).normalize();
    const mx = (state.x + partner.group.position.x) / 2, mz = (state.z + partner.group.position.z) / 2;
    partner.group.position.set(mx - n.x * GAP[type] / 2, 0, mz - n.z * GAP[type] / 2); partner.group.rotation.y = Math.atan2(n.x, n.z); partner.setPose(PAIR_POSE[type], -1); partner.poseUntil = performance.now() + DUR[type] * 1000;
    return startPair(type, mx + n.x * GAP[type] / 2, mz + n.z * GAP[type] / 2, Math.atan2(-n.x, -n.z));
  }
  net.sendAct({ k: 'req', type }); say('Asking ' + (partnerInfo ? partnerInfo.name : 'partner') + '...');
}
function startPair(type, x, z, ry) {
  faceTo(x, z, ry); startBusy(PAIR_NAME[type], DUR[type], { pose: PAIR_POSE[type], onEnd: pairDone(type) });
  me.setPose(PAIR_POSE[type], 1); net.sendAct({ k: 'pose', p: PAIR_POSE[type], side: 1 });
  for (let i = 0; i < 6; i++) setTimeout(() => spawn('heart', (state.x + (partner ? partner.group.position.x : state.x)) / 2, 2.0, (state.z + (partner ? partner.group.position.z : state.z)) / 2, 0.5, 2.2, 0.55), i * 500);
}
function handleAct(d) {
  if (d.k === 'pose') {
    if (!partner) return; partner.setPose(d.p, d.side === 1 ? -1 : 1); partner.yOver = d.y || 0; { const n3 = Array.isArray(d.at) && d.at.length === 3 && d.at.every(Number.isFinite) && d.at; poseExtra(partner, d.p === 'sit' && /^(nh|in|gd|pk|it)$/.test(d.sw) ? d.sw : null, Number.isFinite(d.sx) ? Math.max(-0.5, Math.min(0.5, d.sx)) : 0, /^(water|cook|chop|climb)$/.test(d.p) ? n3 : null, d.p === 'wash' && Number.isInteger(d.tp) ? d.tp : -1, partnerHome(), 1); }
    remoteBathing = d.p === 'bath'; partner.group.visible = true; bathing(partner, remoteBathing); if (!busy || busy.name !== 'Bathing') homes.forEach((h) => { h.curtain.visible = remoteBathing && h === partnerHome(); });
  } else if (d.k === 'req') {
    if (busy) return net.sendAct({ k: 'no' });
    pendingAsk = d; $('askText').textContent = (partnerInfo ? partnerInfo.name : 'Your partner') + ({ hug: ' wants to hug you', kiss: ' wants to kiss you', dance: ' wants to dance with you', five: ' wants a high five', playfight: ' wants a pretend fight, just for fun', jump: ' wants to jump together' }[d.type]); $('ask').classList.remove('hidden');
  } else if (d.k === 'ok') {
    startPair(d.type, d.ax, d.az, d.ary);
  } else if (kitchen && kitchen.on(d)) { /* food shared between us */ }
  else if (d.k === 'g') games.handle(d);
  else if (d.k === 'o') minis.handle(d);
  else if (d.k === 'fair') { if (fair) fair.act(d); }
  else if (d.k === 'aim') { if (hunt && Number.isFinite(d.s)) hunt.mateScore(d.t === 'sling' ? 'sling' : 'bow', Math.max(0, Math.min(60, Math.round(d.s)))); }
  else if (d.k === 'roast') { if (d.f === 'meat' || FIREFISH.includes(d.f)) camp.start(d.f, 9); }
  else if (d.k === 'feast') { if (Math.hypot(state.x - FIRE.x, state.z - FIRE.z) < 7) { const nm = partnerInfo ? partnerInfo.name : 'your partner', done = () => { gain('food', 30); gain('love', 12); gain('fun', 8); say('Sharing the roast with ' + nm + '!'); saveLife(); drawNeeds(); }; if (busy || driving || passenger) return done(); logSeat(); say(nm + ' hands you a plate of the roast', 3000); startBusy('Eating by the fire together', 9, { pose: 'eat', prop: 'lroast', onEnd: done }); } }
  else if (d.k === 'veh') setPartnerVeh(d.kind, d.on, Number.isFinite(d.col) ? d.col & 0xffffff : null);
  else if (d.k === 'vehcol') { if (life.vehicles.includes(d.id) && (vehDeed(d.id) || {}).owner === 'both') setVehColor(d.id, d.col, true); }
  else if (d.k === 'cab') { const kind = (d.kind === 'taxi' || d.kind === 'bus' ? d.kind : 'auto') + '-' + (Number.isFinite(d.col) ? d.col & 0xffffff : 0); if (!d.on) return setPartnerVeh(partnerVehKind, false, mateCol); setPartnerVeh(kind, true); if (partnerVeh && partnerTarget) partnerVeh.position.set(partnerTarget.x, 0, partnerTarget.z);
    if (d.ask && !driving && !passenger && !inside && partnerTarget && Math.hypot(partnerTarget.x - state.x, partnerTarget.z - state.z) < 25) { const go = () => { if (busy) endBusy(true); if (partnerVeh && partnerVeh.visible && !driving && !passenger) startRide(); }; askCb = [go, () => {}]; $('askText').textContent = ((partnerInfo && partnerInfo.name) || 'Your partner') + ' stopped ' + (d.kind === 'taxi' ? 'a taxi' : 'an auto') + ' to ' + String(d.to || 'the village').slice(0, 60) + '. Get in together?'; $('ask').classList.remove('hidden'); clearTimeout(ask.t); ask.t = setTimeout(() => { if (askCb && askCb[0] === go) { askCb = null; $('ask').classList.add('hidden'); } }, 20000); } }
  else if (d.k === 'undeed') { const q = life.deeds.find((x) => x.id === d.id && x.owner === 'both'); if (q) { if (/^veh-/.test(q.id)) dropVehicle(q.id.slice(4)); else dropDeed(q); say('Your partner sold ' + q.name + '. The money is in the household fund.', 5000); } }
  else if (d.k === 'drops' || d.k === 'dropGet' || d.k === 'dropGot' || d.k === 'dropAck') { if (ground) ground.act(d); }
  else if (d.k === 'nagar') { const id = 'ng' + d.n; if (d.sold) { life.deeds = life.deeds.filter((x) => x.id !== id); delete life.nagar[d.n]; } else if (d.q && life.deeds.some((x) => x.id === id)) life.nagar[d.n] = { st: Math.max(0, Math.min(6, d.q.st | 0)), next: Math.max(0, Math.min(6, d.q.next | 0)), t: +d.q.t || 0, up: +d.q.up || Date.now(), rent: +d.q.rent || Date.now() }; saveLife(); renderNagar(); }
  else if (d.k === 'deed') { deed(d.id, d.name, d.price, 'both', true); { const k = String(d.id).slice(4); if (/^veh-/.test(d.id) && Object.hasOwn(VEHICLES, k) && !life.vehicles.includes(k)) { life.vehicles.push(k); saveLife(); } } say('Your partner bought ' + d.name + ' for both of you', 5000); }
  else if (d.k === 'ev') { events.remoteEvent(d.id); }
  else if (d.k === 'note') { receiveNote(d.t); }
  else if (d.k === 'co') { if (tasks && typeof d.day === 'string') tasks.coMerge(d.day, d.a ? 1 : 0, d.b ? 1 : 0); }
  else if (mem && mem.acts.includes(d.k)) mem.onAct(d);
  else if (d.k === 'my') { if (tasks) tasks.myMerge(d); }
  else if (d.k === 'week') { if (tasks) tasks.week.merge(d); }
  else if (d.k === 'rep' || d.k === 'repok') report.got(d);
  else if (d.k === 'vi') { if (tasks) tasks.visit.merge(d); }
  else if (d.k === 'roof') { if (roof) roof.apply(d); }
  else if (d.k === 'dnote') diaryBook.on(d);
  else if (d.k === 'paint') { if (artCorner) artCorner.apply(d); }
  else if (d.k === 'avi') { if (nh) nh.apply(d); }
  else if (d.k === 'green' || d.k === 'greens') { if (nh) nh.greens.apply(d); }
  else if (d.k === 'art') artOn(d);
  else if (d.k === 'book') booksOn(d);
  else if (d.k === 'thread') { if (typeof d.gift === 'string' && Object.hasOwn(THREADS, d.gift)) { life.thread = d.gift; wearThread(me, d.gift); sendThread(); gain('love', 6); saveLife(); say('Your partner sent you a ' + THREADS[d.gift][0].toLowerCase() + ' thread from the Dargah. It is on your wrist now.', 5500); } else partnerThread = typeof d.c === 'string' && Object.hasOwn(THREADS, d.c) ? d.c : null; }
  else if (d.k === 'wild') { if (wildBook) wildBook.on(d); }
  else if (d.k === 'load') mateLoad = typeof d.p === 'string' && THING[d.p] ? d.p : null;
  else if (d.k === 'hold') { if (partner && hall && hall.waiter && partnerTarget && /dish|cup/.test(d.p) && zoneOf(partnerTarget.z) === zoneOf(state.z)) setCarry(partner, null); else if (partner) setCarry(partner, typeof d.p === 'string' && HOLDABLE.test(d.p) ? d.p : null); }
  else if (d.k === 'lovebump') { gain('love', d.n || 6); gain('fun', 6); saveLife(); say('That was a lovely moment together', 3000); }
  else if (d.k === 'boat') { if (!partnerBoat) { partnerBoat = VILLAGE.makeBoat(0xe8a02a, 0xf6f0e0, 0); scene.add(partnerBoat); } partnerBoat.visible = !!d.on; partnerBoatOn = !!d.on; partnerBoat.at = d.on && Array.isArray(d.at) && d.at.length === 3 && d.at.every(Number.isFinite) ? d.at : null; }
  else if (poo && poo.onAct(d)) { /* flowers for the hair */ }
  else if (d.k === 'pet') { if (d.go && partnerPet && !inside) { if (petGone) scene.remove(petGone); petGone = partnerPet; petGone.trip = null; petGone.visible = true; petGone.perched = petGone.wantPerch = false; partnerPet = null; partnerPetKind = null; } syncPartnerPet(d.kind, d.p); }
  else if (d.k === 'no') say('Not now');
}
$('askYes').onclick = () => {
  if (askCb) { const q = askCb; askCb = null; $('ask').classList.add('hidden'); return q[0](); }
  const d = pendingAsk; pendingAsk = null; $('ask').classList.add('hidden'); if (!d || !partner || !partnerTarget) return;
  const ax = partner.group.position.x, az = partner.group.position.z; const n = new THREE.Vector3(ax - state.x, 0, az - state.z).normalize();
  const mx = (ax + state.x) / 2, mz = (az + state.z) / 2, g = GAP[d.type];
  net.sendAct({ k: 'ok', type: d.type, ax: mx + n.x * g / 2, az: mz + n.z * g / 2, ary: Math.atan2(-n.x, -n.z) });
  faceTo(mx - n.x * g / 2, mz - n.z * g / 2, Math.atan2(n.x, n.z)); startBusy(PAIR_NAME[d.type], DUR[d.type], { pose: PAIR_POSE[d.type], onEnd: pairDone(d.type) });
  me.setPose(PAIR_POSE[d.type], -1); net.sendAct({ k: 'pose', p: PAIR_POSE[d.type], side: -1 });
};
$('askNo').onclick = () => { if (askCb) { const q = askCb; askCb = null; $('ask').classList.add('hidden'); return q[1](); } pendingAsk = null; $('ask').classList.add('hidden'); net.sendAct({ k: 'no' }); };
// ---- how to play: short tips, shown once at the start and any time from Settings ----
const HELP = [
 ['Our home', 'You start at the gate of our new home. The front door leads inside. The steps on the yellow side wall go up to the terrace, and twelve love birds live under them.\n\nUpstairs is a quiet room with books and an easel to paint at. The family home is still there too: find it on the map.'],
 ['Moving around', 'Walk with the joystick at the bottom left. Drag the screen to look around, pinch to zoom. Pinch all the way in to see the face.\n\nTired of holding? Push the stick up to the small lock and let go: you keep running. Drag the screen to turn, touch the stick to stop.\n\nWhen something is near, a yellow button tells you what you can do there.'],
  ['Four buttons', 'Map: find a place and follow the arrow.\nBag: what you carry. Swipe a thing sideways to move it between you, home and the ground. Swipe a folder name to move all of it.\nToday: jobs, the task for two, neighbours who need help and our family goals.\nMore (four dots): travel, dance, photo, microphone and things for the two of us.'],
  ['What you can carry', 'Your hands hold 4 things, a carry bag from a shop 6 more, and the backpack 10 or more.\n\nTap Backpack in the bag to take it off. At home it hangs there; outside it stands on the ground until you pick it up.\n\nThings you put down stay there. Walk to them and tap Pick up. What you forget for a day, a neighbour brings home.'],
  ['Food, sleep and a bath', 'The five small bars show food, energy, clean, fun and love. When you are hungry or tired you walk slower. Eat at the table, sleep in the bed, bathe in the bathroom.\n\nNothing bad ever happens and nothing is lost.'],
  ['Getting around', 'Tap More, then Travel: call an auto or taxi, find the bus stop, or rent a parked scooter.\n\nForgot where you parked? Open the map and tap My ride. Tap the vehicle for a guide.\n\nOn your own vehicle tap the steering wheel, choose a place, and it drives by itself. Tap the red button to steer again.\n\nWhen you run, the 💨 button makes you faster until you are out of breath. At a low wall a Climb over button comes up.'],
  ['Flowers and fruit', 'Jasmine, marigolds, bananas and guavas grow in the garden and on the terrace of our new home. They are ripe again after six hours.\n\nEat the fruit from your bag. Tie three handfuls of jasmine into a string, wear it in your hair for a day, or put it in the hair of your partner.'],
  ['Earning', "Serve at Poohari's Kadai, deliver parcels for the Post Office, catch fish early and sell them at the Sangam, water and harvest the farm, fill our shop.\n\nShops, bank, school and post office open and close with the village clock, where a day passes quickly. The village runs on India time."],
  ['The two of us', 'Tap Play together at the top and connect once with a code. After that the two phones find each other by themselves.\n\nEvery day there is one task with two parts. Do one part and leave the other for your partner, or do both yourself. If your partner is not online, send your part as a message from Today.'],
];
function showHelp(i = 0) { const [t, tx] = HELP[i]; showDialog(t + ' (' + (i + 1) + '/' + HELP.length + ')\n\n' + tx, [i < HELP.length - 1 ? { label: 'Next', cls: 'primary', fn: () => showHelp(i + 1) } : { label: 'Let us play', cls: 'primary' }, i < HELP.length - 1 ? { label: 'Skip' } : null].filter(Boolean)); }
// ---- report a problem: the picture is taken from the game view as it is now
const report = createReport({ say, online: () => net.connected(), send: (d) => net.sendAct(d), shot: () => { thin.draw(0, () => renderer.render(scene, camera), skyView.on || !!window.__nothin); return renderer.domElement; }, about() { const z = ZONES.slice().sort((a, b) => Math.hypot(a.x - state.x, a.z - state.z) - Math.hypot(b.x - state.x, b.z - state.z))[0], g = renderer.info.render;
  return ['Place: ' + (hall ? 'inside ' + hall.id : inside ? 'inside a home' : 'near ' + z.name) + ' (' + state.x.toFixed(1) + ', ' + state.z.toFixed(1) + ')', 'Version ' + (window.__ver || '?') + ' · village time ' + clockText() + ' · ' + weatherLabel(weatherAt(villageMs())), (driving ? 'Driving ' + driving : passenger ? 'Riding along' : 'On foot') + ' · ' + (busy ? 'busy: ' + busy.name : 'free') + ' · ' + (net.connected() ? 'together' : 'alone') + (tasks && tasks.current && tasks.current() ? ' · task: ' + tasks.current() : ''), 'Screen ' + innerWidth + '×' + innerHeight + ' @' + devicePixelRatio + ' · ' + g.calls + ' draws, ' + Math.round(g.triangles / 1000) + 'k triangles · ' + pace60.fps + ' pictures a second · sharpness ' + Math.round(pace60.sharp * 100) + '% · ' + (localStorage.getItem('namma.gfx') || 'high'), navigator.userAgent.slice(0, 200)]; } });
STOPPERS.push(report.el); window.__report = report; $('reportBtn').onclick = () => { $('settings').classList.add('hidden'); report.open(); };
$('helpBtn').onclick = () => { $('settings').classList.add('hidden'); showHelp(0); };
if (!localStorage.getItem('namma.help')) setTimeout(() => { if (!localStorage.getItem('namma.help') && document.getElementById('hud') && !document.getElementById('hud').classList.contains('hidden')) { localStorage.setItem('namma.help', '1'); showHelp(0); } }, 5000);
// ---- daily goals: three small things to do each day, each with a little reward ----
const GOAL_DEFS = [
  { id: 'chat', text: 'Chat with 2 neighbours', n: 2, coins: 6 }, { id: 'dance', text: 'Dance (alone or together)', n: 1, coins: 5 }, { id: 'cook', text: 'Cook a meal', n: 1, coins: 4 },
  { id: 'fish', text: 'Catch 2 fish', n: 2, coins: 8 }, { id: 'harvest', text: 'Harvest a crop', n: 1, coins: 6 }, { id: 'photo', text: 'Take a photo together', n: 1, coins: 5 },
  { id: 'job', text: 'Finish one job in the village', n: 1, coins: 8 }, { id: 'eat', text: 'Eat a meal', n: 2, coins: 4 }, { id: 'milk', text: 'Milk a cow', n: 1, coins: 6 }, { id: 'tea', text: 'Have tea with a neighbour', n: 1, coins: 8 },
];
function goalsToday() {
  const g = life.goals; if (g && g.d === dayKey()) return g; let seed = 0; for (const ch of dayKey()) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0; const r = mulberry(seed), pool = GOAL_DEFS.slice(), pick = [];
  while (pick.length < 3) pick.push(pool.splice(Math.floor(r() * pool.length), 1)[0].id);
  life.goals = { d: dayKey(), ids: pick, prog: {}, done: {} }; return life.goals;
}
function trackGoal(id, n = 1) {
  life.stat = life.stat || {}; life.stat[id] = (life.stat[id] || 0) + n; const g = goalsToday(); if (!g.ids.includes(id) || g.done[id]) return; const def = GOAL_DEFS.find((x) => x.id === id); g.prog[id] = (g.prog[id] || 0) + n;
  if (g.prog[id] >= def.n) { g.done[id] = true; life.coins += def.coins; gain('fun', 4); saveLife(); drawNeeds(); say('Goal done: ' + def.text + ' · +' + def.coins + ' coins', 4500); if (g.ids.every((k) => g.done[k])) setTimeout(() => { life.coins += 10; gain('love', 6); saveLife(); drawNeeds(); say('All three goals done today! Bonus +10 coins', 5000); }, 4600); }
  else saveLife();
}
window.__goal = trackGoal; window.__minis = () => minis; window.__tre = () => ({ t: treasureToday(), chest }); window.__burst = (x, y, z) => burst(x, y, z); window.__boat = () => boating; window.__pasture = () => pasture; window.__myPet = () => myPet;
// ---- photo mode: hide the HUD, frame the shot, snap, and save a framed picture ----
let lastPhoto = null;
const photoOn = (on) => { document.body.classList.toggle('photo', on); $('photoBar').classList.toggle('hidden', !on); };
$('dayBtn').onclick = () => { if (!busy && !placing) tasks.open('today'); };
$('photoBtn').onclick = () => { if (busy && busy.name !== 'Dancing') return say('Finish what you are doing first'); photoOn(true); say('Photo mode: pose, turn the view, then tap Snap', 3500); };
$('photoCancel').onclick = () => photoOn(false);
// the photo of the week: the view goes in front of us by itself, both wave, one tap is not needed
let shotCam = null;
function weekPhoto(cb) {
  const pp = partner && partnerNear() ? partner.group.position : null, cx = pp ? (state.x + pp.x) / 2 : state.x, cz = pp ? (state.z + pp.z) / 2 : state.z, gy = me.group.position.y, D = pp ? 3.7 : 2.9, clear = (a) => { let n = 0; for (let d = 0.9; d < D + 1; d += 0.35) { const x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d; if (BUILDINGS.some((b) => x > b.x0 - 0.4 && x < b.x1 + 0.4 && z > b.z0 - 0.4 && z < b.z1 + 0.4) || (VILLAGE.colliders || []).some((q) => Math.hypot(x - q.x, z - q.z) < (q.r || 0.4) + 0.35)) break; n++; } return n; };
  let best = state.ry, bn = -1; for (let k = 0; k < 16; k++) { const a = state.ry + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 8, n = clear(a) - k * 0.12; if (n > bn) { bn = n; best = a; } }
  state.ry = best; me.group.rotation.y = best; shotCam = { p: new THREE.Vector3(cx + Math.sin(best) * D, gy + 1.55, cz + Math.cos(best) * D), l: new THREE.Vector3(cx, gy + 1.12, cz) }; document.body.classList.add('photo'); me.waveT = 2.4; if (partner && pp) partner.waveT = 2.4; net.sendEmote('wave');
  setTimeout(() => { let u = ''; const off = []; [me, pp && partner].forEach((a) => a && a.group.traverse((o) => { if (o.isSprite && o.visible) { o.visible = false; off.push(o); } })); try { u = framed(); albumAdd(u); } catch (e) { /* no picture, the step still counts */ } off.forEach((o) => { o.visible = true; }); $('photoFlash').classList.add('on'); setTimeout(() => { $('photoFlash').classList.remove('on'); shotCam = null; document.body.classList.remove('photo'); life.diary = life.diary || []; const P = tasks.week.plans[tasks.week.cur().id]; life.diary.push({ t: Date.now(), kind: 'photo', title: 'Our week: ' + P.t, text: P.end }); trackGoal('photo'); saveLife(); cb(u); }, 90); }, 1500);
}
function weekDone(o) { if (o.url) { $('photoImg').src = lastPhoto = o.url; $('photoView').classList.remove('hidden'); } say('🗓️ ' + o.t + ': done! ' + o.end + ' +₹' + o.coins, 9000); }
function framed() {
  const src = renderer.domElement; renderer.render(scene, camera);
  const c = document.createElement('canvas'), pad = Math.round(src.height * 0.07); c.width = src.width; c.height = src.height + pad; const x = c.getContext('2d');
  x.fillStyle = '#fffaf0'; x.fillRect(0, 0, c.width, c.height); x.drawImage(src, 0, 0);
  const me1 = (profile.name || 'Us').trim(), pn = life.partnerName ? me1 + ' & ' + life.partnerName : me1; x.fillStyle = '#3a2a1c'; x.textBaseline = 'middle'; x.font = 'bold ' + Math.round(pad * 0.42) + 'px system-ui'; x.textAlign = 'left'; x.fillText('Namma Ooru · ' + pn, pad * 0.5, src.height + pad / 2); x.textAlign = 'right'; x.font = Math.round(pad * 0.36) + 'px system-ui'; x.fillText(new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }), c.width - pad * 0.5, src.height + pad / 2);
  return c.toDataURL('image/jpeg', 0.9);
}
$('photoShot').onclick = () => {
  lastPhoto = framed(); albumAdd(lastPhoto); $('photoFlash').classList.add('on'); setTimeout(() => $('photoFlash').classList.remove('on'), 60);
  life.diary = life.diary || []; life.diary.push({ t: Date.now(), kind: 'photo', title: 'A photo together', text: 'We took a picture near ' + (ZONES.slice().sort((a, b) => Math.hypot(a.x - state.x, a.z - state.z) - Math.hypot(b.x - state.x, b.z - state.z))[0] || { name: 'the village' }).name + '.' }); life.stat = life.stat || {}; trackGoal('photo'); saveLife();
  setTimeout(() => { photoOn(false); $('photoImg').src = lastPhoto; $('photoView').classList.remove('hidden'); }, 350);
};
$('photoRetake').onclick = () => { $('photoView').classList.add('hidden'); photoOn(true); }; $('photoClose').onclick = () => $('photoView').classList.add('hidden');
$('photoSave').onclick = () => { if (!lastPhoto) return; const a = document.createElement('a'); a.href = lastPhoto; a.download = 'namma-ooru-' + Date.now() + '.jpg'; document.body.appendChild(a); a.click(); a.remove(); say('Saved to your downloads', 2500); };
$('hugBtn').onclick = () => askPartner('hug'); $('kissBtn').onclick = () => askPartner('kiss');

// ---------- shopping & furniture ----------
const placedBy = [[], []]; let placedItems = placedBy[0];
const rectFor = (x, z, ry, half) => { const c = Math.abs(Math.cos(ry)), s = Math.abs(Math.sin(ry)); const hx = c * half.x + s * half.z, hz = s * half.x + c * half.z; return { x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz }; };
async function spawnPlaced(rec, h = curHome) {
  const it = CATALOG[rec.id]; if (!it) return; const node = await instantiate(it.model, it.scale); if (!node) return;
  node.position.set(rec.x, 0, rec.z); node.rotation.y = rec.ry; homes[h].group.add(node); const P = placedBy[h];
  P.push({ rec, node, it, h, col: it.flat ? null : addCollider(rectFor(rec.x, rec.z, rec.ry, node.userData.half), h) }); if (!h) updatePlacedVis(P[P.length - 1]);
}
// furniture is now bought from scratch: old built-in pieces become deliveries, and the tent starts with a few basics
if (!life.furnV) {
  life.furnV = 1;
  if (life.houseTier < 1) { life.furniture.forEach((r) => life.delivery.push(r.id)); life.furniture = []; }
  else if (!life.furniture.length) [['bed', 6.1, -4.4, 0], ['wardrobe', 2.2, -5.3, 0], ['desk', 7.1, -1.3, -Math.PI / 2], ['sofa', -6.9, 2.4, Math.PI / 2], ['table', -3.4, 0.9, 0], ['chair', -3.4, 2.0, Math.PI], ['chair', -3.4, -0.2, 0]].forEach(([id, x, z, ry]) => life.furniture.push({ uid: life.uid++, id, x, z: OZ + z, ry }));
  else ['bed', 'wardrobe', 'desk', 'table', 'chair', 'chair', 'sofa'].forEach((id) => life.delivery.push(id));
  if (life.houseTier < 1 || !life.furniture.length) { /* starter set below */ }
  if (life.houseTier < 1) { [['mat', -4.6, 0.9, 0], ['trunk', -7.15, 0.9, Math.PI / 2], ['firepit', -4.4, 3.3, 0], ['basin', -7.2, 3.0, Math.PI / 2]].forEach(([id, x, z, ry]) => life.furniture.push({ uid: life.uid++, id, x, z: OZ + z, ry })); }
  saveLife();
}
if (life.moving) { if (CATALOG[life.moving]) life.delivery.push(life.moving); life.moving = null; saveLife(); }   // the app was closed while a piece was in our hands: it waits in its box
homes[0].ready.then(() => { life.furniture.forEach((q) => spawnPlaced(q, 0)); life.furn2.forEach((q) => spawnPlaced(q, 1)); }); placeHome(); applyTier();
const updatePlacedVis = (p) => { const tentGear = ['firepit', 'basin', 'mat'].includes(p.rec.id) && p.rec.x < -3, hide = (life.houseTier < 1 && p.rec.x > 1) || (life.houseTier >= 1 && tentGear); p.node.visible = !hide;
  const W0 = homes[0].walls, i = W0.indexOf(p.col); if (hide && i >= 0) W0.splice(i, 1); else if (!hide && i < 0 && p.col) W0.push(p.col); };   // tent gear (fire pit, basin, mat) goes away once the house is built
function removePlaced(p) { home.group.remove(p.node); removeCollider(p.col); placedItems.splice(placedItems.indexOf(p), 1); const F = furn(), i = F.indexOf(p.rec); if (i >= 0) F.splice(i, 1); }

let placing = null;
const blockFor = (it) => it.flat ? walls.filter((w) => !placedItems.some((q) => q.col === w)) : walls;   // a carpet may lie under the furniture
async function beginPlace(id, o) {
  const it = CATALOG[id]; life.moving = id; saveLife(); const node = await instantiate(it.model, it.scale);
  if (!node) { life.moving = null; life.delivery.push(id); saveLife(); return say('Could not load that item. It is still in its box'); }
  node.traverse(m2 => { if (m2.isMesh) { m2.material = m2.material.clone(); m2.material.transparent = true; m2.material.opacity = 0.75; } });
  let sx = o.x, sz = o.z; const half = node.userData.half, b = home.bounds;
  const ok = (x, z) => { const r = rectFor(x, z, o.ry || 0, half); return r.x0 > b.x0 && r.x1 < b.x1 && r.z0 > b.z0 && r.z1 < b.z1 && !blockFor(it).some(w => r.x0 + 0.04 < w.x1 && r.x1 - 0.04 > w.x0 && r.z0 + 0.04 < w.z1 && r.z1 - 0.04 > w.z0); };
  if (!ok(sx, sz)) { search: for (let rad = 0.5; rad <= 9; rad += 0.5) for (let a = 0; a < 16; a++) { const x = o.x + Math.cos(a * Math.PI / 8) * rad, z = o.z + Math.sin(a * Math.PI / 8) * rad; if (ok(x, z)) { sx = x; sz = z; break search; } } }
  node.position.set(sx, 0, sz); node.rotation.y = o.ry || 0; home.group.add(node);
  placing = { id, it, node, x: sx, z: sz, ry: o.ry || 0, refund: o.refund, restore: o.restore, box: o.box, valid: true };
  $('placeName').textContent = it.name + ' · drag the joystick to move'; $('place').classList.remove('hidden'); $('ctx').classList.add('hidden');
}
function endPlace() { if (!placing) return; life.moving = null; home.group.remove(placing.node); placing = null; $('place').classList.add('hidden'); }
function updatePlacing(dt, jx, jy) {
  const p = placing, b = home.bounds; p.x += jx * 4 * dt; p.z -= jy * 4 * dt;
  let r = rectFor(p.x, p.z, p.ry, p.node.userData.half); const hx = (r.x1 - r.x0) / 2, hz = (r.z1 - r.z0) / 2;
  p.x = clamp(p.x, b.x0 + hx, b.x1 - hx); p.z = clamp(p.z, b.z0 + hz, b.z1 - hz); r = rectFor(p.x, p.z, p.ry, p.node.userData.half);
  p.valid = !blockFor(p.it).some(w => r.x0 + 0.04 < w.x1 && r.x1 - 0.04 > w.x0 && r.z0 + 0.04 < w.z1 && r.z1 - 0.04 > w.z0);
  p.node.position.set(p.x, 0, p.z); p.node.rotation.y = p.ry;
  const em = p.valid ? 0x0f3a14 : 0x7a1010; p.node.traverse(o => { if (o.isMesh && o.material.emissive) o.material.emissive.setHex(em); });
  $('placeOk').disabled = !p.valid;
}
$('placeRot').onclick = () => { if (placing) placing.ry += Math.PI / 2; };
$('placeOk').onclick = () => {
  if (nh && nh.greens.holding) return nh.greens.ok();
  if (!placing || !placing.valid) return; const rec = { uid: life.uid++, id: placing.id, x: placing.x, z: placing.z, ry: placing.ry };
  furn().push(rec); spawnPlaced(rec); endPlace(); saveLife(); say('Placed');
};
$('placeNo').onclick = () => {
  if (nh && nh.greens.holding) return nh.greens.cancel();
  const p = placing; if (!p) return; endPlace();
  if (p.restore) { furn().push(p.restore); spawnPlaced(p.restore); } else if (p.box || p.refund) { life.delivery.push(p.id); say('Back in its box. Place it whenever you like.'); }
  saveLife(); drawNeeds();
};
function showDialog(text, buttons) {
  if (lookEnd) lookEnd();
  { const lines = String(text).split('\n'), esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); $('dlgText').innerHTML = lines.length > 2 && lines[1] === '' ? '<div class="dt">' + esc(lines[0]) + '</div>' + lines.slice(2).map((l) => l ? '<div class="dl">' + esc(l) + '</div>' : '<div class="dgap"></div>').join('') : esc(String(text)); }
  const box = $('dlgBtns'); box.innerHTML = '';
  buttons.forEach(x => { const e = document.createElement('button'); e.className = 'btn ' + (x.cls || ''); e.textContent = x.label; e.onclick = () => { $('dlg').classList.add('hidden'); if (lookEnd) lookEnd(); if (x.fn) byHand(() => x.fn()); }; box.appendChild(e); });
  $('dlg').classList.toggle('wide', String(text).length > 260); $('dlg').classList.remove('hidden'); $('dlgText').scrollTop = 0;
}
const USE_LABEL = { tank: 'watch the fish', cage: 'be with the love birds', perch: 'talk to the parrot', sleep: 'sleep', sit: 'sit', eat: 'eat', wardrobe: 'change clothes', cook: 'cook', wash: 'wash up', work: 'work', tv: 'watch TV', swing: 'swing', power: 'switch on or off', mirror: 'get ready', store: 'open the fridge', drink: 'drink cool water', sew: 'sew', paint: 'paint' };
// a placed item can be used from where it stands, facing the way it was turned
function itemSeat(p, back) { const ry = p.rec.ry, fx = Math.sin(ry), fz = Math.cos(ry); return { x: p.rec.x - fx * back, z: p.rec.z - fz * back, ry }; }
// getting up: we step to a free place beside the seat and never stand inside it
function clearOf(p) { const h = p.node.userData.half, ry = p.rec.ry, B = home.bounds; let best = null, bd = 1e9; for (const [a, d] of [[0, h.z], [Math.PI / 2, h.x], [-Math.PI / 2, h.x], [Math.PI, h.z]]) { const x = p.rec.x + Math.sin(ry + a) * (d + 0.36), z = p.rec.z + Math.cos(ry + a) * (d + 0.36), q = { x, z }; collide(q, 0.3, B); const e = Math.hypot(q.x - x, q.z - z); if (e < 0.02) { best = q; break; } if (e < bd) { bd = e; best = q; } } state.x = best.x; state.z = best.z; }
// the chair comes to the table with us and goes back to its place afterwards
function tuckChair(s) { const p = placedItems.find((q) => q.rec.id === 'chair' && q.node.visible && Math.hypot(q.rec.x - s.x, q.rec.z - s.z) < 0.7); if (!p) return null; p.node.position.x = s.x - Math.sin(s.ry) * 0.04; p.node.position.z = s.z - Math.cos(s.ry) * 0.04; p.node.rotation.y = s.ry; return () => { p.node.position.x = p.rec.x; p.node.position.z = p.rec.z; p.node.rotation.y = p.rec.ry; clearOf(p); }; }
const softBack = (p) => Math.max(-0.3, Math.min(0.08, 0.4 - p.node.userData.half.z));   // on a deep sofa we sit further to the front: the knees bend over its edge
function useItem(p) {
  const u = p.it.use, half = p.node.userData.half, ry = p.rec.ry, fx = Math.sin(ry), fz = Math.cos(ry);
  const faceItem = () => { state.ry = Math.atan2(p.rec.x - state.x, p.rec.z - state.z); me.group.rotation.y = state.ry; };
  if (u === 'wardrobe') return openWard();
  if (u === 'tank' || u === 'cage' || u === 'perch') { faceItem(); return petCorner(p, u); }
  if (u === 'cook') { faceItem(); return ACTIONS.stove({ x: state.x, z: state.z }, p); }
  if (u === 'wash') { faceItem(); startBusy('Washing hands', 4, { pose: 'wash', onEnd() { gain('clean', 30); say('Freshened up'); } }); return; }
  if (u === 'sit') { const soft = p.rec.id !== 'chair', s = itemSeat(p, soft ? softBack(p) : -0.04); faceTo(s.x, s.z, s.ry); return startBusy('Relaxing', 8, { pose: 'sit', y: soft ? 0.06 : 0, cleanup: () => clearOf(p), onEnd() { gain('fun', 8); gain('energy', 4); say('Nice and relaxed'); } }); }
  if (u === 'swing') { const s = itemSeat(p, 0.02); faceTo(s.x, s.z, s.ry); return startBusy('On the swing', 14, { pose: 'sit', sw: 'it', y: 0.02, cleanup() { state.x = p.rec.x + fx * (half.z + 0.45); state.z = p.rec.z + fz * (half.z + 0.45); }, onEnd() { gain('fun', 12); gain('energy', 5); if (partnerNear()) gain('love', 5); say('Slowly forward, slowly back. So peaceful', 3000); } }); }
  if (u === 'tv') { const S = placedItems.filter((q) => q.node.visible && ['sit', 'swing'].includes(q.it.use) && q.rec !== p.rec).map((q) => ({ q, d: Math.hypot(q.rec.x - p.rec.x - fx * 2, q.rec.z - p.rec.z - fz * 2) })).sort((a, b) => a.d - b.d)[0]; if (S && S.d < 2.6 && S.q.it.use === 'sit') { const s = itemSeat(S.q, S.q.rec.id === 'chair' ? -0.04 : softBack(S.q)); faceTo(s.x, s.z, s.ry); } else { state.x = p.rec.x + fx * 1.7; state.z = p.rec.z + fz * 1.7; faceItem(); } p.node.userData.watch(20); return startBusy('Watching TV', 18, { pose: S && S.d < 2.6 ? 'sit' : 'ground', y: S && S.d < 2.6 && S.q.rec.id !== 'chair' ? 0.06 : 0, cleanup() { p.node.userData.watch(0.01); if (S && S.d < 2.6 && S.q.it.use === 'sit') clearOf(S.q); }, onEnd() { gain('fun', 14); gain('energy', 4); if (partnerNear()) gain('love', 6); say(partnerNear() ? 'A nice programme, together' : 'That was a good programme', 2800); } }); }
  if (u === 'power') { faceItem(); const on = p.node.userData.toggle(); return say(p.it.name + (on ? ' is on' : ' is off'), 1800); }
  if (u === 'store') { faceItem(); let F = null; p.node.traverse((o) => { if (o.userData.fridge) F = o.userData.fridge; }); return fridge.open(F); }
  if (u === 'drink') { faceItem(); return startBusy('Drinking cool water', 3, { pose: 'drink', prop: 'cup', onEnd() { gain('energy', fresh(life.drankT) ? 6 : 1); gain('fun', 1); life.drankT = Date.now(); saveLife(); say('Cool and fresh', 2000); } }); }
  if (u === 'mirror') { faceItem(); return startBusy('Getting ready', 5, { onEnd() { gain('clean', 6); gain('fun', 5); if (poo) poo.mirror(); else say('Looking good!', 2200); } }); }
  if (u === 'sew') { faceItem(); if (life.sewD === dayKey()) return say('Today\'s sewing is finished. Come back tomorrow.', 3000); return startBusy('Sewing', 10, { pose: 'cook', onEnd() { life.sewD = dayKey(); life.coins += 18; gain('energy', -5); saveLife(); drawNeeds(); say('A blouse for a neighbour is ready: +₹18', 3500); } }); }
  if (u === 'paint') { faceItem(); return startBusy('Painting', 9, { pose: 'cook', onEnd() { gain('fun', 13); say('A little more colour in the sky. Beautiful', 2800); } }); }
  if (u === 'eat') return kitchen.serve(p);
  if (u === 'work') { const s = itemSeat(p, 0.4); return deskShift(s); }
  if (u === 'sleep') { faceTo(p.rec.x, p.rec.z, ry); $('fade').textContent = 'Zzz'; $('fade').classList.add('on'); const en = p.it.energy + (life.houseTier === 2 ? 20 : 0);
    startBusy('Sleeping', 6, { pose: 'sleep', y: p.it.lie, onEnd() { gain('energy', en); gain('food', -8); say(p.it.energy >= 60 ? 'Good morning!' : 'You slept on the mat. A bed would rest you better'); state.x = p.rec.x + fx * (half.z + 0.7); state.z = p.rec.z + fz * (half.z + 0.7); } }); }
}
// ---- animals at home: a fish tank, love birds and a parrot that learns to speak. They are never lost, only happier when you look after them
let petEye = null, poo = null, seller = null;   // poo: flowers for the hair
const fresh = (t) => Date.now() - (t || 0) > DAY_MS / 2;
function petCorner(p, u) {
  const T = u === 'tank' ? (life.tank = life.tank || { fish: ['gold', 'gold'], clean: Date.now(), fed: 0 }) : u === 'cage' ? (life.lovebirds = life.lovebirds || { t0: Date.now(), fed: 0 }) : (life.talkbird = life.talkbird || { t0: Date.now(), fed: 0, words: [] });
  const feed = { label: fresh(T.fed) ? '🌾 Feed ' + (u === 'tank' ? 'the fish' : u === 'cage' ? 'them' : 'the parrot') : '🌾 Already fed. Give a little more', cls: 'primary', fn() { startBusy('Feeding', 4, { pose: 'cook', onEnd() { if (p.node.userData.feed) p.node.userData.feed(); if (fresh(T.fed)) { gain('fun', 10); gain('love', 5); } T.fed = Date.now(); saveLife(); say(u === 'tank' ? 'They all swim up to eat' : 'Happy little chirps', 2500); } }); } };
  if (u === 'tank') { const days = Math.floor((Date.now() - T.clean) / DAY_MS), n = {}; T.fish.forEach((k) => { n[k] = (n[k] || 0) + 1; });
    return showDialog('🐠 Our fish tank\n\n' + Object.entries(n).map(([k, q]) => q + ' ' + FISH[k].name).join(', ') + '\n' + (days > 5 ? 'The water is turning green.' : 'The water is clear.'), [feed, { label: 'Watch them swim', fn() { petEye = { p, y: 1.0, d: 1.25, k: 1.2 }; startBusy('Watching the fish', 14, { cleanup() { petEye = null; }, onEnd() { gain('fun', 10); gain('energy', 6); say('So calm. You could watch them all day.', 3000); } }); } }, ...(days >= 2 ? [{ label: '🧽 Clean the tank', fn() { startBusy('Cleaning the tank', 8, { pose: 'wash', onEnd() { T.clean = Date.now(); gain('fun', 6); saveLife(); say('Crystal clear again', 2500); } }); } }] : []), { label: 'Close' }]); }
  if (u === 'cage') { const d = (Date.now() - T.t0) / DAY_MS; return showDialog('💞 Our love birds\n\n' + (d > 6 ? 'Two chicks peep out of the nest!' : d > 5 ? 'A tiny chick has hatched!' : d > 3 ? 'She is sitting on the nest a lot...' : 'They always sit close together.'), [feed, { label: 'Whistle to them', fn() { petEye = { p, y: 1.15, d: 0.95, k: 0.9 }; startBusy('Whistling', 7, { cleanup() { petEye = null; }, onEnd() { snd.sfx.pet('parrot'); gain('fun', 8); gain('love', 3); say('They answer you', 2500); } }); } }, { label: 'Close' }]); }
  const lines = [...(T.words || []), 'Vanakkam!', 'Did you eat?', life.partnerName ? life.partnerName + '! ' + life.partnerName + '!' : 'Hello! Hello!', 'Come home soon!'], talk1 = () => { const s = lines[Math.floor(Math.random() * lines.length)]; p.node.userData.say(); snd.sfx.pet('parrot'); speak(p.node, s, 3500); gain('fun', 6); };
  showDialog('🦜 Our parrot\n\nIt knows ' + (T.words || []).length + ' words from you.', [{ label: 'Talk to it', cls: 'primary', fn: talk1 }, { ...feed, cls: '' }, { label: 'Teach it something to say', fn() { const w = (window.prompt('What should the parrot learn to say?') || '').trim().slice(0, 40); if (!w) return; petEye = { p, y: 1.3, d: 1.2, k: 1 }; startBusy('Teaching the parrot', 6, { pose: 'talk', cleanup() { petEye = null; }, onEnd() { T.words = [w, ...(T.words || [])].slice(0, 6); saveLife(); p.node.userData.say(); speak(p.node, w, 4000); gain('fun', 12); say('It learned it!', 2500); } }); } }, { label: 'Close' }]);
}
ACTIONS.upstairs = () => showDialog('Up the stairs', [{ label: 'Terrace: washing and drying', cls: 'primary', fn: () => roof.enter('terrace') }, { label: 'Roof garden', fn: () => roof.enter('garden') }, { label: 'Stay here' }]);
ACTIONS.roof = (o) => roof.act(o);
// sold by mistake? For a short time it can come back for the same money, to the same place
let offerT = 0; const offerQ = []; function offer(text, label, fn, secs = 12) { let e = $('offer'); if (e) { offerQ.push([text, label, fn, secs]); return; } clearTimeout(offerT); e = document.createElement('div'); e.id = 'offer'; const s = document.createElement('span'), b = document.createElement('button'); s.textContent = text; b.textContent = label; e.append(s, b); document.body.appendChild(e); const end = () => { if (!e.isConnected) return; e.remove(); const q = offerQ.shift(); if (q) offer(...q); }; b.onclick = () => { clearTimeout(offerT); end(); fn(); }; offerT = setTimeout(end, secs * 1000); }
function endPlaceBack() { const c = $('placeNo') || $('placeCancel'); if (c && placing) c.click(); }
function sellPlaced(p, back) { if (!placedItems.includes(p)) return; const rec = p.rec; life.coins += back; removePlaced(p); saveLife(); drawNeeds(); say('Sold for ₹' + back, 2500);
  offer(p.it.name + ' sold for ₹' + back, 'Undo', () => { if (life.coins < back) return say('You have already spent the money. You need ₹' + back + ' to take it back.', 4000); life.coins -= back; const r = rectFor(rec.x, rec.z, rec.ry, p.node.userData.half); if (homes[p.h].walls.some((w) => r.x0 + 0.04 < w.x1 && r.x1 - 0.04 > w.x0 && r.z0 + 0.04 < w.z1 && r.z1 - 0.04 > w.z0)) { life.delivery.push(rec.id); say('It is back, in a box by the door. Something else stands in its old place now.', 4500); } else { furn(p.h).push(rec); spawnPlaced(rec, p.h); say('It is back in its place', 2500); } saveLife(); drawNeeds(); }, 20); }
ACTIONS.placed = (o) => {
  const p = o.p, back = Math.round(p.it.price / 2);
  showDialog(p.it.name, [
    ...(p.it.use ? [{ label: USE_LABEL[p.it.use][0].toUpperCase() + USE_LABEL[p.it.use].slice(1), cls: 'primary', fn() { useItem(p); } }] : []),
    { label: 'Move', cls: 'primary', fn() { const rec = p.rec; removePlaced(p); beginPlace(rec.id, { x: rec.x, z: rec.z, ry: rec.ry, restore: rec }); } },
    { label: 'Pack it in a box', fn() { removePlaced(p); life.delivery.push(p.rec.id); saveLife(); say('Packed. The box waits by the door in both homes. Open it where you want it.', 4000); } },
    { label: 'Sell for ₹' + back + '…', fn: () => showDialog('Sell the ' + p.it.name.toLowerCase() + '?\n\nYou get ₹' + back + '. A new one costs ₹' + p.it.price + '.' + (p.it.use === 'wardrobe' ? '\nYour clothes are not sold. They stay with you.' + (placedItems.filter((q) => q.it.use === 'wardrobe').length < 2 ? '\nBut without a wardrobe or trunk you cannot change clothes at home.' : '') : ''), [{ label: 'No, keep it', cls: 'primary' }, { label: 'Yes, sell it', fn: () => sellPlaced(p, back) }]) },
    { label: 'Close' }]);
};

// shop panel
const thumbs = {}; let thumbR, thumbS, thumbC;
async function thumb(id) {
  if (thumbs[id]) return thumbs[id]; const it = CATALOG[id]; const node = await instantiate(it.model, it.scale); if (!node) return '';
  if (!thumbR) {
    thumbR = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); { const r0 = thumbR.render.bind(thumbR); thumbR.render = (a, b) => { const v = BLOOM_AT.value, w = MEAT.value; BLOOM_AT.value = MEAT.value = 0; r0(a, b); BLOOM_AT.value = v; MEAT.value = w; }; } thumbR.setSize(360, 270); thumbS = new THREE.Scene();
    thumbS.add(new THREE.HemisphereLight(0xffffff, 0x998877, 1.8)); const d = new THREE.DirectionalLight(0xffffff, 1.6); d.position.set(2, 4, 3); thumbS.add(d); thumbC = new THREE.PerspectiveCamera(30, 4 / 3, 0.1, 60);
  }
  const n2 = node.clone(true); n2.rotation.y = -0.6; thumbS.add(n2); const size = new THREE.Box3().setFromObject(n2).getSize(new THREE.Vector3()); const r = Math.max(size.x, size.y * 1.2, size.z);
  thumbC.position.set(r * 1.3, size.y * 0.75 + r * 0.35, r * 1.9); thumbC.lookAt(0, size.y * 0.45, 0); thumbR.render(thumbS, thumbC);
  thumbs[id] = thumbR.domElement.toDataURL('image/png'); thumbS.remove(n2); return thumbs[id];
}
// a picture for the wildlife book, taken from the animal itself
const WILD_LOOK = { peacock: () => { const m = makePeafowl(true); m.userData.p.set(1); return m; }, egret: () => makeEgret('egret'), heron: () => makeEgret('heron'), dolphin: makeDolphin, turtle: () => makeTurtle(1), gull: () => sculptGull().g, pigeon: () => sculptPigeon(false).g, crow: () => sculptPigeon(true).g, duck: () => sculptDuck(false) };
async function wildPicture(id) { const key = 'wild_' + id; if (thumbs[key]) return thumbs[key]; if (!thumbR) await thumb('sofa'); if (thumbs[key]) return thumbs[key];
  if (id === 'butterfly') { const c = document.createElement('canvas'), s = butterflies.mesh.material.map && butterflies.mesh.material.map.image; c.width = 320; c.height = 240; if (s) { const q = c.getContext('2d'); [[0, 88, 88, 0.5], [1, 235, 80, 0.42], [2, 165, 172, 0.45]].forEach(([k, x, y, z]) => { for (const m of [-1, 1]) { q.save(); q.translate(x, y); q.scale(m * z, z); q.drawImage(s, k * 176, 0, 176, 304, 0, -130, 176, 304); q.restore(); } }); } return (thumbs[key] = c.toDataURL('image/png')); }
  const m = WILD_LOOK[id] ? WILD_LOOK[id]() : makePet(id); m.rotation.y = id === 'peacock' ? 0.25 : id === 'gull' ? 0.4 : 0.85; if (id === 'gull') m.rotation.x = 0.75; thumbS.add(m); m.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(m), s = b.getSize(new THREE.Vector3()), o = b.getCenter(new THREE.Vector3()), r = id === 'peacock' ? 2.1 : Math.max(s.x * 0.8, s.y * 1.25, s.z * 0.55, id === 'crow' || id === 'pigeon' ? s.z * 0.95 : 0); thumbR.setSize(320, 240); thumbC.position.set(o.x, o.y + r * 0.3, o.z + r * 1.95 + (id === 'peacock' ? 0.4 : 0)); thumbC.lookAt(o.x, o.y, o.z); thumbR.render(thumbS, thumbC); thumbs[key] = thumbR.domElement.toDataURL('image/png'); thumbR.setSize(360, 270); thumbS.remove(m); return thumbs[key]; }
async function petThumb(k) {
  const key = 'pet_' + k; if (thumbs[key]) return thumbs[key];
  if (!thumbR) await thumb('sofa');
  const n2 = makePet(k); n2.rotation.y = 0.7; thumbS.add(n2); n2.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(n2), z = b.getSize(new THREE.Vector3()), o = b.getCenter(new THREE.Vector3()), r = Math.max(z.y * 1.12, z.x * 0.85, z.z * 0.7); thumbC.near = 0.02; thumbC.updateProjectionMatrix(); thumbC.position.set(o.x + r * 0.9, o.y + r * 0.55, o.z + r * 1.95); thumbC.lookAt(o.x, o.y, o.z); thumbR.render(thumbS, thumbC); thumbC.near = 0.1; thumbC.updateProjectionMatrix();
  thumbs[key] = thumbR.domElement.toDataURL('image/png'); thumbS.remove(n2); return thumbs[key];
}
async function fishThumb(k) { const key = 'fish_' + k; if (thumbs[key]) return thumbs[key]; if (!thumbR) await thumb('sofa'); if (thumbs[key]) return thumbs[key]; const m = makeFish(k); m.rotation.y = 0.9; thumbS.add(m); m.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(m), s = b.getSize(new THREE.Vector3()), o = b.getCenter(new THREE.Vector3()), r = Math.max(s.x, s.y * 1.2, s.z); thumbC.near = 0.005; thumbC.updateProjectionMatrix(); thumbC.position.set(o.x, o.y + r * 0.35, o.z + r * 2.1); thumbC.lookAt(o.x, o.y, o.z); thumbR.render(thumbS, thumbC); thumbs[key] = thumbR.domElement.toDataURL('image/png'); thumbC.near = 0.1; thumbC.updateProjectionMatrix(); thumbS.remove(m); return thumbs[key]; }
const pickCol = {}, shopCol = (k) => pickCol[k] ?? VEHICLES[k].color;
async function vehThumb(k, col) { const id = 'veh_' + k + col; if (thumbs[id]) return thumbs[id]; if (!thumbR) await thumb('sofa'); await new Promise((r) => setTimeout(r)); if (thumbs[id]) return thumbs[id]; const n = makeCar(k, col); n.rotation.y = 0.85; thumbS.add(n); const b = new THREE.Box3().setFromObject(n), z = b.getSize(new THREE.Vector3()), r = Math.max(z.x * 0.8, z.y * 1.15); thumbC.position.set(r * 0.25, z.y * 0.62 + r * 0.42, r * 2.15); thumbC.lookAt(0, z.y * 0.46, 0); thumbR.setSize(480, 360); thumbC.aspect = 4 / 3; thumbC.updateProjectionMatrix(); thumbR.render(thumbS, thumbC); thumbs[id] = thumbR.domElement.toDataURL('image/png'); thumbR.setSize(360, 270); thumbC.aspect = 4 / 3; thumbC.updateProjectionMatrix(); thumbS.remove(n); n.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); if (o.material.map) { o.material.map.dispose(); o.material.dispose(); } } }); return thumbs[id]; }
const woodCost = (it) => Math.round(it.price * (life.perk && life.perk.wood ? 0.9 : 1));
const FROOMS = ['Hall', 'Bedroom', 'Kitchen', 'House work', 'Decoration'], FROOM = { bed: 'Bedroom', mat: 'Bedroom', trunk: 'Bedroom', wardrobe: 'Bedroom', firepit: 'Kitchen', table: 'Kitchen', chair: 'Kitchen', basin: 'House work', plant: 'Decoration', cabinet: 'Hall' };
// ---- the shops as picture lists. Each function gives the shelves of one kind of shop: name, price, picture and what can be done
const pay = (n) => { if (life.coins < n) { say('Not enough coins', 3000); return false; } life.coins -= n; drawNeeds(); saveLife(); return true; }, poor = (n) => life.coins < n;
const FEEL = { food: 'fills you', energy: 'gives energy', clean: 'makes you fresh', fun: 'cheers you up', love: 'brings you closer' }, feels = (fx) => { const t = Object.entries(fx).sort((a, b) => b[1] - a[1]).map(([k]) => FEEL[k]).join(', '); return t[0].toUpperCase() + t.slice(1) + '.'; };
function goodsItem(id, shop) { const g = GOODS[id], o = { n: g.n, cost: '₹' + g.price, img: goodsPic(id), sub: g.kind === 'bag' ? '+' + g.c + ' ' + g.k : '', about: g.say + (g.fx ? ' ' + feels(g.fx) : '') };
  if (g.kind === 'eat') { eatChoice(shop, g.n, g.price, g.fx, (b) => { o.buttons = b.filter((x) => x.fn).map((x) => /bag|parcel/i.test(x.label) ? { ...x, off: poor(g.price) } : { ...x, leave: 1, off: poor(g.price) }); }); return o; }
  const buy = (n) => ({ label: (n > 1 ? 'Buy ' + n : 'Buy it') + ' · ₹' + g.price * n, cls: n > 1 ? '' : 'primary', off: poor(g.price * n), fn() { if (g.kind === 'bag' && !shopRoom(g.c * n)) return say('Not enough room in your bag (' + bagCount() + '/' + bagCap() + '). Unpack at home first.', 4000); if (!pay(g.price * n)) return; if (g.kind === 'bag') { bagAdd(g.k, g.c * n); say(g.n + ' packed in your bag', 3000); } else { Object.entries(g.fx).forEach(([k, v]) => gain(k, v)); saveLife(); drawNeeds(); say(g.done, 3500); } } });
  o.buttons = g.kind === 'bag' ? [buy(1), buy(2)] : [buy(1)]; return o; }
function shelf(id) { const S = SHELVES[id]; menuCard.list(() => ({ t: S.t, say: S.say, look: S.look, parts: Object.entries(S.parts).map(([h, ids]) => ({ h, items: ids.map((k) => goodsItem(k, S.t)) })) })); }
const ONCE = (o, own, price, done) => Object.assign(o, { cost: own ? 'Yours' : '₹' + price, tag: own ? 'Yours' : '', off: own, buttons: own ? [] : [{ label: 'Buy it · ₹' + price, cls: 'primary', off: poor(price), fn() { if (pay(price)) done(); } }] });
const SHOP_PARTS = {
  food: () => { const lv = bagUpLevel(), top = lv >= BAG_UP.length;
    return [{ h: '🧺 For our kitchen', items: ['groceries', 'rice', 'veg', 'eggs', 'snacks', 'jam'].map((k) => goodsItem(k)) },
      { h: '🍞 Something to eat', items: ['bread', 'biscuits', 'banana', 'milk'].map((k) => goodsItem(k, 'Village store')) },
      { h: '🎒 Useful things', items: [
        { ...ONCE({ n: top ? 'Backpack, largest size' : 'Bigger backpack', img: picOf('backpack'), sub: 'Now +' + lv * 5 + ' places', about: top ? 'Yours is the largest one there is.' : 'Five more places in your backpack. It holds ' + (10 + lv * 5) + ' things now.' }, top, BAG_UP[lv], () => { life.bagUp = lv + 1; profile.outfit.bagL = bagUpLevel(); saveProfile(); rebuildMe(); net.sendLook(helloData()); saveLife(); say('Your backpack is bigger now. It holds ' + (10 + bagUpLevel() * 5) + ' things.', 4000); }) },
        ONCE({ n: 'Umbrella', img: picOf('umbrella'), about: life.umb ? 'Yours is ' + (life.umb === 'bag' ? 'in your bag.' : 'at home.') : 'Keeps you dry in the rain. Keep it in your bag or at home.' }, !!life.umb, 25, () => { life.umb = 'bag'; saveLife(); say('The umbrella is in your bag', 3000); }),
        { n: 'Chicken feed', cost: '₹' + COOP.feedPrice, img: picOf('feed'), sub: 'At home: ' + life.coop.feed, about: 'Enough for ' + COOP.feedBag + ' feedings. Happy hens lay more eggs.', buttons: [{ label: 'Buy it · ₹' + COOP.feedPrice, cls: 'primary', off: poor(COOP.feedPrice), fn() { if (!pay(COOP.feedPrice)) return; life.coop.feed += COOP.feedBag; saveLife(); say('Chicken feed for ' + COOP.feedBag + ' feedings', 3000); } }] }, goodsItem('soap'), goodsItem('candles')] },
      { h: '🏹 For the forest', items: [['sling', 'Slingshot', 'For ducks and hares in the forest.', 45], ['bow', 'Bow and arrows', 'For deer, hares and ducks in the forest.', 160]].map(([k, n, about, p]) => ONCE({ n, img: picOf(k), about: about + ' You can practise at the targets near the campfire.' }, !!life.tools[k], p, () => { life.tools[k] = 1; life.aimTool = k; saveLife(); say('Take it to the forest. You can practise at the targets near the campfire.', 4500); })) }]; },
  sell: () => { const price = (k) => k === 'meals' ? SELL.meals : k === 'snacks' ? SELL.snacks : k === 'egg' ? EGG_SELL : k === 'milk' ? 9 : CROPS[k] ? CROPS[k].sell : WILD_ITEMS[k] ? WILD_ITEMS[k].sell : 0, P = { meals: 'groceries', snacks: 'snacks', egg: 'eggs', milk: 'milk', banana: 'banana' }, have = Object.keys(life.bag).filter((k) => life.bag[k] > 0);
    const sell = (k, n) => { n = Math.min(n, life.bag[k] || 0); if (!n) return; life.coins += n * price(k); life.bag[k] -= n; if (!life.bag[k]) delete life.bag[k]; saveLife(); drawNeeds(); say('Sold for ₹' + n * price(k), 2500); };
    return [{ k: 'sell', h: '💰 Sell from my bag', note: have.length ? 'Only what you carry. Bag ' + bagCount() + '/' + bagCap() + '. To sell furniture, stand next to it at home and tap its name.' : 'Your bag is empty. Bring eggs, fish and crops from home with the Bag button.', items: have.map((k) => { const n = life.bag[k], name = BAGNAME[k] || (CROPS[k] ? CROPS[k].name : WILD_ITEMS[k] ? WILD_ITEMS[k].name : k); return { key: 'sell_' + k, n: name, cost: '₹' + price(k) + ' each', tag: '× ' + n, ...(P[k] ? { img: picOf(P[k]) } : { icon: iconFor(k) }), about: 'You carry ' + n + '. The store pays ₹' + price(k) + ' for one.', buttons: [{ label: 'Sell all · +₹' + n * price(k), cls: 'primary', fn: () => sell(k, n) }, ...(n > 1 ? [{ label: 'Sell one · +₹' + price(k), fn: () => sell(k, 1) }] : [])] }; }) }]; },
  furniture: () => { const way = life.orders.length, box = life.delivery.length, all = Object.entries(CATALOG).filter(([, it]) => !it.pet), icon = { Hall: '🛋️', Bedroom: '🛏️', Kitchen: '🍳', 'House work': '🧺', Decoration: '🪴' };
    return FROOMS.map((r) => ({ h: icon[r] + ' ' + r, items: all.filter(([id, it]) => (it.room || FROOM[id] || 'Hall') === r).sort((a, b) => a[1].price - b[1].price).map(([id, it]) => { const c = woodCost(it), n = [...life.furniture, ...life.furn2].filter((q) => q.id === id).length + life.delivery.filter((q) => q === id).length + life.orders.filter((q) => q.id === id).length; return { key: id, n: it.name, cost: '₹' + c, tag: n ? 'We have ' + n : '', pic: () => thumb(id), about: 'Our van brings it home in a few minutes.' + (n ? ' We already have ' + n + '.' : '') + ' You can sell it again for ₹' + Math.round(it.price / 2) + '.', buttons: [{ label: 'Buy it · ₹' + c, cls: 'primary', off: poor(c), fn: () => buyItem(id) }] }; }) })).filter((q) => q.items.length).map((q, i) => (i || !(way + box) ? q : { ...q, note: 'On the way to our home: ' + way + '. Boxes waiting at home: ' + box + '.' })); },
  pets: () => { const T = life.tank, full = T && T.fish.length >= TANK_MAX;
    return [{ h: '🐾 A new friend', items: Object.entries(PETS).map(([k, p]) => { const own = life.pets.includes(k), act = life.pet === k; return { key: 'pet_' + k, n: p.name, cost: own ? 'Yours' : '₹' + p.price, tag: act ? 'With you' : own ? 'At home' : '', pic: () => petThumb(k), about: own ? 'Part of the family.' : 'Follows you everywhere and is never lost.', buttons: act ? [{ label: 'Send home', fn: petGoHome }] : [{ label: own ? 'Bring along' : 'Adopt · ₹' + p.price, cls: 'primary', off: !own && poor(p.price), fn() { if (!own) { if (!pay(p.price)) return; life.pets.push(k); } life.pet = k; saveLife(); say(p.name + ' is now with you', 3000); } }] }; }) },
      { h: '🍖 Food and homes', items: [{ n: 'Pet food', cost: '₹20', img: picOf('petfood'), sub: 'At home: ' + life.petFood, about: '5 meals for your pet.', buttons: [{ label: 'Buy it · ₹20', cls: 'primary', off: poor(20), fn() { if (!pay(20)) return; life.petFood += 5; saveLife(); say('5 pet meals', 2500); } }] },
        ...Object.entries(CATALOG).filter(([, it]) => it.pet).map(([id, it]) => { const own = [...life.furniture, ...life.furn2].some((q) => q.id === id) || life.delivery.includes(id) || life.orders.some((o) => o.id === id); return { key: id, n: it.name, cost: own ? 'Yours' : '₹' + it.price, tag: own ? 'Yours' : '', pic: () => thumb(id), about: 'The van brings it to our home.', buttons: own ? [] : [{ label: 'Bring it home · ₹' + it.price, cls: 'primary', off: poor(it.price), fn: () => buyItem(id) }] }; })] },
      ...(T ? [{ h: '🐠 For our fish tank', note: 'In our tank: ' + T.fish.length + ' of ' + TANK_MAX, items: Object.entries(FISH).filter(([, f]) => f.price).map(([k, f]) => ({ key: 'fish_' + k, n: f.name, cost: '₹' + f.price, tag: T.fish.includes(k) ? '× ' + T.fish.filter((q) => q === k).length : '', pic: () => fishThumb(k), about: full ? 'The tank is full.' : 'Swims home to our tank at once.', buttons: [{ label: 'Buy it · ₹' + f.price, cls: 'primary', off: full || poor(f.price), fn() { if (T.fish.length >= TANK_MAX || !pay(f.price)) return; T.fish.push(k); saveLife(); say('A ' + f.name.toLowerCase() + ' joined your tank', 2500); } }] })) }] : [])]; },
  house: () => { const perks = ['', 'The corner house of the family: hall, kitchen, bedroom with a work desk, and a bathroom with a tub.', 'The open roof room beside the blue bay becomes a proper upstairs room, with marble floors inside, flower pots and string lights. Work pays 60% more, sleep and bath fully restore.'];
    return [{ h: '🏡 Our family home', items: TIERS.map((t, i) => { const own = life.houseTier >= i; return i && { key: 'tier' + i, n: t.name, cost: own ? 'Ours' : '₹' + t.cost, tag: life.houseTier === i ? 'As it is now' : own ? 'Built' : '', img: picOf('home' + i), about: perks[i], buttons: own ? [] : [{ label: 'Build it · ₹' + t.cost, cls: 'primary', off: life.coins + life.fund < t.cost, fn() { buyProp('home' + i, 'the upstairs room', t.cost, () => { life.houseTier = i; applyTier(); placedBy[0].forEach(updatePlacedVis); saveLife(); menuCard.refresh(); say('The upstairs room is ready. The family home has grown!', 4000); }); } }] }; }).filter(Boolean) }]; },
  cars: () => [['cycle', '🚲 Cycles'], ['scooter', '🛵 Scooters'], ['bike', '🏍️ Motorbikes'], ['car', '🚗 Cars']].map(([b, h]) => ({ k: b, h, items: Object.entries(VEHICLES).filter(([, v]) => v.base === b).sort((p, q) => p[1].price - q[1].price).map(([k, v]) => { const own = life.vehicles.includes(k), act = life.veh === k && !life.rent;
    return { key: k, n: v.name, cost: own ? 'Yours' : '₹' + v.price, tag: act ? 'In use' : own ? 'Yours' : '', sub: Math.round(v.vmax * 3.6) + ' km/h · carries ' + v.carry, about: v.note + '. Top speed ' + Math.round(v.vmax * 3.6) + ' km/h, carries ' + v.carry + ' things.', pic: () => vehThumb(k, own ? colorOf(k) : shopCol(k)),
      cols: v.colors.map((q) => ({ c: '#' + q.toString(16).padStart(6, '0'), on: q === (own ? colorOf(k) : shopCol(k)), fn() { if (!own) { pickCol[k] = q; return true; } if (q === colorOf(k)) return false; if (driving === k) { say('Get off first', 2000); return false; }
        showDialog('Paint the ' + v.name + ' in this colour?\n\nIt costs ₹' + PAINT_PRICE + '.\nCoins: ' + Math.round(life.coins), [{ label: 'Paint it · ₹' + PAINT_PRICE, cls: 'primary', fn() { if (pay(PAINT_PRICE)) setVehColor(k, q); } }, { label: 'Leave it' }]); return false; } })),
      buttons: own ? [...(act ? [] : [{ label: 'Use this one', cls: 'primary', fn: () => buyVehicle(k) }]), { label: 'Sell it · get ₹' + vehBack(k), fn: () => sellVehicle(k) }] : [{ label: 'Buy it · ₹' + v.price, cls: 'primary', off: life.coins + life.fund < v.price, fn: () => buyVehicle(k) }] }; }) })),
};
const SHOP_LOOK = { store: ['The village store', 'For the kitchen, the house and the road.', ['#7a4a18', '#ffd98a', '#fdf7ea']], furniture: ['Furniture shop', 'Good wood, made to last. We deliver.', ['#5f3a1e', '#f0c98a', '#fbf5ea']], pets: ['Pet shop', 'Every one of them looks for a home.', ['#2c6b4f', '#ffe08a', '#f7fbf4']], dealer: ['Vehicle dealer', 'Choose a colour and drive away.', ['#1f3f66', '#ffd24a', '#f5f8fb']], builder: ['Builder', 'A good wall starts with good people.', ['#7a3f22', '#f7cf9a', '#fcf6ee']] };
// what a day of work brings, and one big thing to save for
const WISHES = () => [...Object.entries(VEHICLES).filter(([k]) => !life.vehicles.includes(k)).map(([, v]) => [v.name, v.price]), ...LAND.map((l, k) => ['Farm land ' + (k + 1), l.price, landOwned(k)]).filter((q) => !q[2]).slice(0, 1), ...FOR_SALE.filter((p) => !ngOwned(p)).slice(0, 1).map((p) => ['Plot ' + p.n + ' in Namma Ooru Nagar', bill(p).total]), ...(life.houseTier < 2 ? [['Upstairs room', TIERS[2].cost]] : [])].sort((a, b) => a[1] - b[1]);
function moneyHelp() {
  const desk = Math.round(WORK_PAY * (life.houseTier === 2 ? 1.6 : 1)), left = SHIFTS - (life.desk && life.desk.d === dayKey() ? life.desk.n : 0), R = life.runs && life.runs.d === dayKey() ? life.runs : { tea: 0, parcel: 0 }, tea = Math.max(0, 2 - (R.tea || 0)), par = Math.max(0, 2 - (R.parcel || 0)), all = SHIFTS * desk + 190, have = Math.round(life.coins + (life.fund || 0)), W0 = WISHES(), g = W0.find((q) => q[0] === life.wish), days = g ? Math.max(1, Math.ceil((g[1] - have) / all)) : 0, bar = g ? Math.min(10, Math.floor(have / g[1] * 10)) : 0;
  showDialog('🎯 Earning and saving\n\nStill open today:\n💻 Desk work at home: ' + left + ' × ₹' + desk + "\n☕ Poohari's Kadai: " + tea + ' × about ₹40\n📦 Parcels for the post office: ' + par + ' × about ₹55' + (life.furniture.concat(life.furn2 || []).some((q) => q.id === 'sewing') ? '\n🧵 Sewing at home: ' + (life.sewD === dayKey() ? 0 : 1) + ' × ₹18' : '') + '\n🐟 Fish, 🌾 crops and 🥚 eggs: sell as much as you like\n\nA full day of work brings about ₹' + all + '.' + (g ? '\n\nWe are saving for: ' + g[0] + ' · ₹' + g[1] + '\n' + '🟩'.repeat(bar) + '⬜'.repeat(10 - bar) + ' ₹' + have + (have >= g[1] ? '\nWe have enough! 🎉' : '\nAbout ' + days + (days === 1 ? ' day' : ' days') + ' of work to go.') : ''),
    [{ label: g ? 'Save for something else' : 'Choose something to save for', cls: 'primary', fn: () => showDialog('What shall we save for?', [...W0.map(([n, p]) => ({ label: n + ' · ₹' + p, fn() { life.wish = n; saveLife(); moneyHelp(); } })), { label: 'Back', fn: moneyHelp }]) }, { label: 'Close' }]); }
$('coins').onclick = () => { if (!me) return; const s = life.stall || {}, deeds = (life.deeds || []).length;
  showDialog('👛 Our wallet\n\n💰 Coins in hand: ₹' + Math.round(life.coins) + '\n🏦 Household fund: ₹' + Math.round(life.fund || 0) + '\n🛍️ Shop till (to collect): ₹' + Math.round(s.till || 0) + '\n🎒 Bag: ' + bagCount() + '/' + bagCap() + '\n🍲 Meals: ' + life.meals + ' · 🍪 Snacks: ' + life.snacks + '\n📜 Property deeds: ' + deeds + '\n🧑‍💼 Shop boy: ' + (s.clerk ? s.clerk.name : 'none'), [{ label: '🎯 Earning and saving', cls: 'primary', fn: moneyHelp }, { label: '🎒 Open my bag', fn: () => $('bagBtn').onclick() }, { label: '🗺️ Find a shop (map)', fn: () => $('mapBtn').onclick() }, { label: 'Close', cls: 'primary' }]); };
$('bagBtn').onclick = () => { if (!busy && !placing) bagUI.open(); };
ACTIONS.unbox = openBox; ACTIONS.roomUse = (o) => { const s = o.s; state.ry = Math.atan2(s.x - state.x, s.z - state.z); me.group.rotation.y = state.ry; if (s.fn) s.fn(); };
$('placeBtn').onclick = () => { if (!life.delivery.length || placing) return; const id = life.delivery.shift(); saveLife(); beginPlace(id, { x: clamp(state.x + 1.2, home.bounds.x0 + 1.6, home.bounds.x1 - 1.6), z: clamp(state.z, OZ - 4, OZ + 4), refund: CATALOG[id].price }); say('Choose a spot, then tap to place it'); };
function openShop(id, at) { const sh = VILLAGE.shops.find((s) => s.id === id); if (!sh) return; if (id === 'clothes') return clothShop.open(); const Q = SHOP_LOOK[id]; menuCard.list(() => ({ t: Q[0], say: Q[1], look: Q[2], start: at, parts: sh.tabs.flatMap((t) => SHOP_PARTS[t]()) })); }
// the plant stall by the road: cut flowers go into the bag, plants wait at our gate until we carry them in
async function plantThumb(k, cut) { const key = (cut ? 'cut_' : 'plant_') + k; if (thumbs[key]) return thumbs[key]; if (!thumbR) await thumb('sofa'); if (thumbs[key]) return thumbs[key]; const m = new THREE.Group(); if (cut) { const mal = k === 'malli', f = { jasmineb: 'jasmine', malli: 'jasmine' }[k] || k, n = { jasmineb: 16, malli: 90, rose: 1, hibiscus: 1 }[k] || 5; for (let i = 0; i < n; i++) { const o = new THREE.Mesh(bloomGeo(f), bloomMat()), a = i * 2.4, r = Math.sqrt(i / n) * (f === 'jasmine' ? 0.075 : 0.07); o.position.set(Math.cos(a) * r, Math.sin(a) * r, -r * 0.4); o.rotation.set(-0.35 + 0.3 * Math.sin(i * 2), 0.3 * Math.cos(i * 3), i); if (mal) { const u = i / n * 2 - 1, w = 0.009; o.position.set(u * 0.09 + Math.cos(a) * w, 0.11 * u * u + Math.sin(a) * w, Math.cos(i * 1.3) * w); } m.add(o); } m.scale.setScalar(5); } else { m.add(sampleOf(nh.greens.make(k))); if (k === 'rose') for (let i = 0; i < 6; i++) { const o = new THREE.Mesh(bloomGeo('rose'), bloomMat()), a = i * 2.4, r = 0.06 + 0.025 * i; o.position.set(Math.cos(a) * r, 0.82 - r * 0.7, Math.sin(a) * r + 0.04); o.rotation.set(-0.6 + Math.sin(a) * 0.4, Math.cos(a) * 0.7, i); o.scale.setScalar(1.2); m.add(o); } } thumbS.add(m); m.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(m), s = b.getSize(new THREE.Vector3()), o = b.getCenter(new THREE.Vector3()), r = Math.max(s.x * 0.72, s.y * 0.95); thumbR.setSize(320, 240); thumbC.position.set(o.x, o.y + r * 0.35, o.z + r * 2.2 + s.z * 0.3); thumbC.lookAt(o.x, o.y, o.z); thumbR.render(thumbS, thumbC); thumbs[key] = thumbR.domElement.toDataURL('image/png'); thumbR.setSize(360, 270); thumbS.remove(m); return thumbs[key]; }
function openPlants() { const G = nh && nh.greens; if (!G) return; const row = (keys) => keys.map((k) => { const [n, , , , , p, about] = SORTS[k], full = (life.gate || []).length >= 8; return { key: k, n, cost: '₹' + p, pic: () => plantThumb(k), about: about + ' It waits at our gate; you carry it to its place.' + (full ? ' First carry in the plants that wait at the gate.' : ''), buttons: [{ label: 'Buy it · ₹' + p, cls: 'primary', off: full || poor(p), fn() { if ((life.gate || []).length >= 8 || !pay(p)) return; G.buy(k); gain('fun', 5); menuCard.refresh(); say('Good choice! ' + n + ' waits at our gate.', 3000); } }] }; });
  menuCard.list(() => ({ t: 'Green Leaf Plants', say: 'Flowers for today, trees for tomorrow.', look: ['#1f6a3a', '#ffe08a', '#f7fbf2'], parts: [{ h: '🌸 Cut flowers', note: 'In the hair they stay fresh for two days.', items: Object.entries(CUT).map(([k, [n, p, q, about]]) => ({ key: 'c_' + k, n, cost: '₹' + p, tag: life.bag[k] ? 'You have ' + life.bag[k] : '', pic: () => plantThumb(k, 1), about, buttons: [{ label: 'Buy · ₹' + p, cls: 'primary', off: poor(p) || bagCount() + q > bagCap(), fn() { if (bagCount() + q > bagCap()) return say('Your bag is full', 2400); if (!pay(p)) return; bagAdd(k, q); saveLife(); menuCard.refresh(); } }] })) }, { h: '🪴 Plants in pots', note: 'For the garden, the terrace and the front of the house.', items: row(['jasmine', 'rose', 'marigold', 'hibiscus', 'bougain', 'leafy', 'tulsi']) }, { h: '🌳 For the garden', note: 'Trees and bushes for the ground.', items: row(['banana', 'guava', 'ghibiscus', 'gbougain', 'shrubs', 'neem', 'almond']) }] })); }
window.__plants = openPlants;
ACTIONS.shop = (o) => { if (!shut('s_store', 'The shop')) roomFor('x_' + o.kind, () => openShop(o.kind))(); };
// ---- property: every big purchase has an owner (just me, or both of us from the household fund) and a deed ----
life.fund = life.fund || 0; life.deeds = life.deeds || [];
function buyProp(id, name, price, done) {
  const fund = Math.round(life.fund);
  showDialog('Buy ' + name + ' for ' + price + ' coins?\nWho will own it?', [
    { label: 'Just me · pay ' + price + ' from my pocket' + (life.coins < price ? ' (not enough)' : ''), cls: 'primary', fn() { if (life.coins < price) return say('Not enough coins in your pocket', 3500); life.coins -= price; deed(id, name, price, 'me'); done(); } },
    { label: 'Both of us · household fund ' + fund + (fund + life.coins < price ? ' (not enough)' : '') + (fund < price && fund + life.coins >= price ? ' + pocket' : ''), fn() { if (fund + life.coins < price) return say('Household fund and pocket together are not enough', 3500); const fromFund = Math.min(fund, price); life.fund -= fromFund; life.coins -= price - fromFund; deed(id, name, price, 'both'); done(); } },
    { label: 'Not now' }]);
}
function deed(id, name, price, owner, remote) { life.deeds = life.deeds.filter((d) => d.id !== id); life.deeds.push({ id, name, price, owner, t: Date.now() }); renderLand(); if (/^ng/.test(id)) renderNagar(); if (!remote && owner === 'both' && net) net.sendAct({ k: 'deed', id, name, price }); saveLife(); drawNeeds(); }
const ownsBoat = () => life.deeds.some((d) => d.id === 'boat');
function propertyMenu() {
  const rows = life.deeds.length ? life.deeds.map((d) => '• ' + d.name + ' · ' + (d.owner === 'both' ? 'owned by both of us' : 'owned by me') + ' · ' + d.price).join('\n') : 'You own nothing yet. Your tent is on common land.';
  showDialog('Property Office\n\nOur deeds:\n' + rows + '\n\nHousehold fund: ' + Math.round(life.fund) + ' coins · Pocket: ' + Math.round(life.coins), [
    { label: ownsBoat() ? 'Boat · already ours' : 'Buy a boat · 150', cls: 'primary', fn() { if (ownsBoat()) return say('You already own the boat'); buyProp('boat', 'a fishing boat', 150, () => say('The boat is moored at the jetty. Walk there to board.', 5000)); } },
    { label: life.deeds.some((d) => d.id === 'shop2') ? 'Second shop · already ours' : 'Buy a second shop counter · 400', fn() { if (life.deeds.some((d) => d.id === 'shop2')) return say('You already own the second shop'); buyProp('shop2', 'a second shop counter (customers buy 35% faster)', 400, () => { renderShop2(); say('Your second shop counter is open beside the first one.', 5000); }); } },
    { label: 'Move the family home to another plot…', fn() { moveMenu(); } },
    ...(life.deeds.length ? [{ label: 'Sell a property…', fn() { sellMenu(); } }] : []),
    { label: 'Put 50 in the household fund', fn() { if (life.coins < 50) return say('Not enough in your pocket'); life.coins -= 50; life.fund += 50; saveLife(); drawNeeds(); say('Household fund: ' + Math.round(life.fund), 3500); propertyMenu(); } },
    { label: 'Take 50 from the fund', fn() { if (life.fund < 50) return say('The fund has less than 50'); life.fund -= 50; life.coins += 50; saveLife(); drawNeeds(); say('Household fund: ' + Math.round(life.fund), 3500); propertyMenu(); } },
    { label: 'Close' }]);
}
function dropDeed(d) { if (d.id === 'boat') seaday.home(1); if (d.id === 'boat' && boating) ACTIONS.dock(); life.deeds = life.deeds.filter((x) => x.id !== d.id); if (d.id === 'shop2') renderShop2(); if (d.id.startsWith('land')) life.plots = (life.plots || []).map((p, i) => (i >= 6 + parseInt(d.id.slice(4)) * 2 && i <= 7 + parseInt(d.id.slice(4)) * 2 ? null : p)); renderLand(); saveLife(); drawNeeds(); }
function sellMenu() { const sellable = life.deeds.filter((d) => /^(land\d+|boat|shop2)$/.test(d.id)); if (!sellable.length) return showDialog('Nothing here can be sold. Homes and the tent stay with you.', [{ label: 'Back', fn: propertyMenu }]);
  showDialog('Sell a property\n\nThe office pays 70% of what you paid. Coins go to the owner (your pocket, or the household fund if it is owned by both).', [...sellable.map((d) => ({ label: d.name + ' · get ' + Math.round(d.price * 0.7), fn() { showDialog('Sell ' + d.name + ' for ' + Math.round(d.price * 0.7) + ' coins?', [{ label: 'Yes, sell it', cls: 'primary', fn() { if (d.id === 'boat' && boating) return say('Dock the boat first'); const v = Math.round(d.price * 0.7); if (d.owner === 'both') life.fund += v; else life.coins += v; dropDeed(d); if (d.owner === 'both') net.sendAct({ k: 'undeed', id: d.id }); say('Sold for ' + v + ' coins', 4000); } }, { label: 'Keep it' }]); } })), { label: 'Back', fn: propertyMenu }]); }
let shop2G = null;
function renderShop2() { if (shop2G) { freeBoards(shop2G); scene.remove(shop2G); BUILDINGS.splice(BUILDINGS.findIndex((b) => b.shop2), 1); shop2G = null; } if (!life.deeds.some((d) => d.id === 'shop2')) return;
  const g = new THREE.Group(), wood = new THREE.MeshLambertMaterial({ color: 0xa4743f }); g.position.set(STALL_POS.x - 9, 0, STALL_POS.z); const c = new THREE.Mesh(new THREE.BoxGeometry(5, 1, 1.4), wood); c.position.y = 0.5; c.castShadow = true; g.add(c);
  [-2.3, 2.3].forEach((x) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.15, 3.2, 0.15), wood); p.position.set(x, 1.6, -0.5); g.add(p); }); const aw = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.12, 2.6), new THREE.MeshLambertMaterial({ color: 0x2f8fd8 })); aw.position.set(0, 3.2, -0.2); aw.rotation.x = 0.18; g.add(aw);
  const sg = landSign('Our shop 2', 'rgba(47,107,69,.95)', 2.75, 3.6, 0.6, false); sg.position.z = 1.16; g.add(sg); compact(g); scene.add(g); shop2G = g; BUILDINGS.push({ x0: STALL_POS.x - 11.5, x1: STALL_POS.x - 6.5, z0: STALL_POS.z - 0.7, z1: STALL_POS.z + 0.7, h: 1.2, shop2: 1 }); }
const landOwned = (k) => life.deeds.some((d) => d.id === 'land' + k);
const landGroup = new THREE.Group(); scene.add(landGroup);
const freeBoards = (o) => o.traverse((q) => { if (q.userData.free) q.userData.free(); });
// a painted board on two posts. It follows the language chosen in Settings.
function landSign(text, col, y, w = 2.4, h = 0.6, post = true) { const g = new THREE.Group(), bg = String(col).replace(/rgba\((\d+),\s*(\d+),\s*(\d+),[^)]*\)/, 'rgb($1,$2,$3)'), b = boardMesh(text, w, h, { bg }); b.position.y = y; g.add(b); g.userData.board = b;
  if (post) { const wood = new THREE.MeshLambertMaterial({ color: 0x6b4a2e }); [-1, 1].forEach((k) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.09, y + h / 2, 0.09), wood); p.position.set(k * (w / 2 - 0.12), (y + h / 2) / 2, -0.09); p.castShadow = true; g.add(p); }); } return g; }
function renderLand() {
  freeBoards(landGroup); landGroup.clear(); const wood = new THREE.MeshLambertMaterial({ color: 0x8a5a33 });
  LAND.forEach((l, k) => { const own = landOwned(k), g = new THREE.Group(); g.position.set(l.x, 0, l.z);
    const post = (x, z) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, own ? 1.1 : 1.6, 0.22), wood); p.position.set(x, own ? 0.55 : 0.8, z); g.add(p); };
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => post(sx * l.w / 2, sz * l.d / 2));
    if (own) { [[0, -1, l.w], [0, 1, l.w]].forEach(([, sz, len]) => { [0.45, 0.85].forEach((y) => { const r = new THREE.Mesh(new THREE.BoxGeometry(len, 0.08, 0.1), wood); r.position.set(0, y, sz * l.d / 2); g.add(r); }); }); [-1, 1].forEach((sx) => [0.45, 0.85].forEach((y) => { const r = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, l.d), wood); r.position.set(sx * l.w / 2, y, 0); g.add(r); })); }
    g.add(landSign(own ? 'Our land' : 'For sale · ' + l.price, own ? 'rgba(47,107,69,.95)' : 'rgba(176,70,50,.95)', 1.7).translateZ(l.d / 2)); landGroup.add(g);
    const d = life.deeds.find((x) => x.id === 'land' + k); [6 + k * 2, 7 + k * 2].forEach((i) => { SOILS[i].visible = !!d; });
  });
  bakeStatic(landGroup); updatePlots();
}
ACTIONS.land = (o) => { const l = LAND[o.k]; buyProp('land' + o.k, 'land plot ' + (o.k + 1) + ' (two extra crop beds)', l.price, () => { say('This land is yours! Plant crops on the two new beds.', 5000); }); };
// ---- home plots: buy one, then move our home onto it ----
const lotOwned = (l) => l.id === 0 || life.deeds.some((d) => d.id === 'lot' + l.id);
// ---- Namma Ooru Nagar: buy a measured plot in the east, build on it step by step, and let the house ----
life.nagar = life.nagar || {}; const ngGroup = new THREE.Group(), ngRails = []; scene.add(ngGroup);
const ngOwned = (p) => life.deeds.some((d) => d.id === 'ng' + p.n), ngRec = (p) => life.nagar[p.n] || (life.nagar[p.n] = { st: 0, up: Date.now() });
const ngLeft = (ms) => { const m = Math.max(1, Math.ceil(ms / 60000)); return m >= 90 ? Math.round(m / 60) + ' hours' : m + ' minutes'; };
function ngTick() { let ch = false; FOR_SALE.forEach((p) => { const q = ngOwned(p) && life.nagar[p.n]; if (q && q.next && q.t <= Date.now()) { q.st = q.next; q.next = 0; if (q.st === 6) { q.rent = Date.now(); say('Our house in Namma Ooru Nagar is ready! A small family is moving in and pays rent.', 6000); } else say('Plot ' + p.n + ': ' + STAGES[q.st].n.toLowerCase() + ' finished.', 4000); ch = true; } }); if (ch) { saveLife(); renderNagar(); } }
function renderNagar() { freeBoards(ngGroup); ngGroup.traverse((o) => { if (o.isMesh && o.geometry && !o.userData.board) o.geometry.dispose(); }); ngGroup.clear(); ngRails.length = 0;
  const K = new HouseKit(); FOR_SALE.forEach((p) => { const own = ngOwned(p), q = own ? ngRec(p) : { st: 0 }; drawPlot(K, p, q.next === 6 ? 5 : q.next && q.st < 1 ? q.next : q.st, { open: true }); plotWalls(p, q.st, true).forEach((w) => ngRails.push(w));
    const s = p.ry ? -1 : 1, sg = landSign(own ? 'Our plot' : 'For sale', own ? 'rgba(47,107,69,.95)' : 'rgba(176,70,50,.95)', 1.5, 1.9, 0.5), n = landSign(String(p.n), 'rgba(40,46,52,.95)', 2.05, 0.8, 0.42, false); sg.add(n); sg.position.set(p.x - 3.1 * s, 0, p.z + s * 5.85); sg.rotation.y = p.ry; ngGroup.add(sg); });
  bakeStatic(ngGroup); K.finish(ngGroup); ngGroup.traverse((o) => { if (o.isMesh) o.userData.live = true; }); if (VILLAGE.nagar.plan) VILLAGE.nagar.plan.draw(); }
VILLAGE.nagar.owned = ngOwned; renderNagar(); setInterval(ngTick, 5000);
const ngNear = () => { const x = state.x, z = state.z; if (x < 290) return null; const O = VILLAGE.nagar.spots, near = (s, r) => Math.hypot(s.x - x, s.z - z) < r; if (near(O.office, 3)) return { id: 'nagarOffice', label: 'Plot office' }; if (near(O.eidgah, 6)) return { id: 'eidgah', label: 'Pray at the Eidgah' }; if (near(O.hut, O.hut.r)) return { id: 'nook', s: { id: 'shade', at: [O.hut.x, O.hut.z, 0.0], y: 0 }, label: 'Sit under the round roof' };
  const p = FOR_SALE.find((q) => Math.abs(q.x - x) < 4.5 && Math.abs(q.z - z) < 7.6); return p ? { id: 'nagarPlot', p, label: ngOwned(p) ? 'Our plot ' + p.n : 'Plot ' + p.n + ' for sale · ₹' + bill(p).total } : null; };
ACTIONS.eidgah = () => prayHere();
const ngPlace = (p) => ['north row', 'first street', 'second street', 'south row'][p.r];
function ngBill(p) { const b = bill(p); return 'Plot ' + p.n + ' · ' + ngPlace(p) + '\n\nSize: 9 × 11 metres = ' + b.sqft + ' sq ft = ' + b.cents + ' cents\nLand: ' + b.cents + ' cents × ₹' + RATE + ' = ₹' + b.land + (b.corner ? '\nCorner plot: +₹' + b.corner : '') + (b.main ? '\nOn the wide street: +₹' + b.main : '') + '\nStamp duty 7%: ₹' + b.duty + '\nRegistration 4%: ₹' + b.reg + '\n\nTogether: ₹' + b.total; }
const ngDue = (p) => { const q = ngRec(p); return Math.min(4, Math.floor((Date.now() - (q.up || Date.now())) / (7 * NG_DAY))); };
ACTIONS.nagarOffice = () => { const mine = FOR_SALE.filter(ngOwned), free = FOR_SALE.filter((p) => !ngOwned(p)); showDialog('🏘️ Namma Ooru Nagar · Plot office\n\nEvery plot is measured, has its number stone and lies on a straight tar street with lamps. The rate is ₹' + RATE + ' a cent, and it climbs a little every day. The residents keep the park, the lamps and the water tank with ₹' + UPKEEP + ' a week per plot.\n\nFree now: ' + (free.length ? free.map((p) => 'plot ' + p.n).join(', ') : 'none, all sold'), [...free.map((p) => ({ label: 'Plot ' + p.n + ' · ₹' + bill(p).total + ' · show me the way', fn() { setGuide({ name: 'Plot ' + p.n, x: p.x, z: p.z + (p.ry ? -7 : 7) }); } })), ...mine.map((p) => ({ label: 'Our plot ' + p.n + ' · papers', cls: 'primary', fn: () => ngMenu(p) })), { label: 'Leave' }]); };
ACTIONS.nagarPlot = ({ p }) => { if (ngOwned(p)) return ngMenu(p); showDialog(ngBill(p), [{ label: 'Buy this plot · ₹' + bill(p).total, cls: 'primary', fn() { buyProp('ng' + p.n, 'plot ' + p.n + ' in Namma Ooru Nagar', bill(p).total, () => { life.nagar[p.n] = { st: 0, up: Date.now() }; saveLife(); renderNagar(); diaryAdd('We bought plot ' + p.n + ' in Namma Ooru Nagar 🏘️'); say('The plot is ours. Next step: a fence around it.', 5000); }); } }, { label: 'Not now' }]); };
function ngSync(p) { const d = life.deeds.find((x) => x.id === 'ng' + p.n); if (d && d.owner === 'both' && net) net.sendAct({ k: 'nagar', n: p.n, q: life.nagar[p.n] }); }
function ngMenu(p) { ngTick(); const q = ngRec(p), d = life.deeds.find((x) => x.id === 'ng' + p.n), v = worth(p, d.t || Date.now()), nx = STAGES[q.st + 1], due = ngDue(p), opts = [], rent = q.st === 6 ? Math.min(7, Math.floor((Date.now() - (q.rent || Date.now())) / NG_DAY)) * RENT : 0;
  if (rent > 0) opts.push({ label: 'Collect the rent · ₹' + rent, cls: 'primary', fn() { q.rent = Date.now(); life.coins += rent; saveLife(); drawNeeds(); ngSync(p); say('Rent received: ₹' + rent, 3500); } });
  if (due > 0) opts.push({ label: 'Pay the community share · ₹' + due * UPKEEP, fn() { if (life.coins < due * UPKEEP) return say('Not enough coins in your pocket', 3000); life.coins -= due * UPKEEP; q.up = Date.now(); saveLife(); drawNeeds(); ngSync(p); say('Thank you! The lamps, the park and the water tank are looked after.', 4000); } });
  if (nx && !q.next) opts.push({ label: 'Build: ' + nx.n.toLowerCase() + ' · ₹' + nx.cost + (nx.h ? ' · about ' + nx.h + ' hours' : ''), cls: 'primary', fn() { if (due > 0) return say('Please pay the community share first.', 3500); if (life.coins < nx.cost) return say('Not enough coins in your pocket', 3000); life.coins -= nx.cost; if (nx.h) { q.next = q.st + 1; q.t = Date.now() + nx.h * HOUR_MS; } else q.st++; saveLife(); drawNeeds(); renderNagar(); ngSync(p); say(nx.h ? 'The masons start now. Come back in about ' + nx.h + ' hours.' : 'The fence is up, with a wooden gate.', 4500); } });
  opts.push({ label: 'Sell it · ₹' + Math.round(v + STAGES.slice(1, q.st + 1).reduce((a, s) => a + s.cost, 0) * 0.9), fn() { const pay = Math.round(v + STAGES.slice(1, q.st + 1).reduce((a, s) => a + s.cost, 0) * 0.9); showDialog('Sell plot ' + p.n + ' for ₹' + pay + '?' + (q.st ? '\nWhat is built on it goes with it.' : ''), [{ label: 'Yes, sell it', fn() { if (!ngOwned(p)) return; if (d.owner === 'both') life.fund += pay; else life.coins += pay; life.deeds = life.deeds.filter((x) => x.id !== 'ng' + p.n); delete life.nagar[p.n]; if (d.owner === 'both' && net) net.sendAct({ k: 'nagar', n: p.n, sold: 1 }); saveLife(); drawNeeds(); renderNagar(); say('Sold for ₹' + pay, 4000); } }, { label: 'Keep it', cls: 'primary' }]); } }, { label: 'Close' });
  showDialog('Our plot ' + p.n + ' · ' + ngPlace(p) + '\n\nNow: ' + STAGES[q.st].n + (q.next ? '\nThe masons work on: ' + STAGES[q.next].n.toLowerCase() + ', ready in about ' + ngLeft(q.t - Date.now()) : '') + '\nThe land is worth ₹' + v + ' today (we paid ₹' + d.price + ' with all papers).' + (q.st === 6 ? '\nA small family lives here and pays ₹' + RENT + ' a day.' : ''), opts); }
const lotGroup = new THREE.Group(), lotRails = []; scene.add(lotGroup);
function renderLots() { freeBoards(lotGroup); lotGroup.clear(); lotRails.length = 0; const wood = new THREE.MeshLambertMaterial({ color: 0x8a5a33 });
  HOME_LOTS.forEach((l) => { const here = (life.homeLot | 0) === l.id; if (here || l.taken) return; const own = lotOwned(l), g = new THREE.Group(), cz = l.z - 1.25; g.position.set(l.x, 0, cz);
    const post = (x, z) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.3, 0.22), wood); p.position.set(x, 0.65, z); g.add(p); };
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => post(sx * 8.5, sz * 10.5)); [[-8.5, 8.5, -10.5], [-8.5, 2.5, 10.5], [5.3, 8.5, 10.5]].forEach(([a, b, z]) => { lotRails.push([l.x + (a + b) / 2, cz + z, 0.12, (b - a) / 2]); for (const y of [0.5, 0.95]) { const r = new THREE.Mesh(new THREE.BoxGeometry(b - a, 0.07, 0.09), wood); r.position.set((a + b) / 2, y, z); g.add(r); } }); post(2.5, 10.5); post(5.3, 10.5);   // the way in is beside the board
    for (const sx of [-1, 1]) lotRails.push([l.x + sx * 8.5, cz, 10.5, 0.12]);
    [-1, 1].forEach((sx) => [0.5, 0.95].forEach((y) => { const r = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 21), wood); r.position.set(sx * 8.5, y, 0); g.add(r); }));
    const sg = landSign(own ? 'Our plot' : 'Plot for sale · ' + l.price, own ? 'rgba(47,107,69,.95)' : 'rgba(176,70,50,.95)', 1.85, 3.4, 0.75); sg.position.z = 10.6; g.add(sg); lotGroup.add(g); }); bakeStatic(lotGroup); }
function moveHomeTo2(l) { if (inside) return say('Step outside first, then we can move.', 3500); const fee = 80; if (life.coins < fee) return say('Moving costs ' + fee + ' coins (pocket)', 3500);
  life.coins -= fee; life.homeLot = l.id; placeHome(); applyTier(); renderLots(); state.x = OLD_DOOR.x; state.z = OLD_DOOR.z; yaw = HOME_POS.ry; saveLife(); drawNeeds(); say('The family home now stands on the ' + l.name.toLowerCase() + '. Welcome to the new place!', 5000); }
function lotAt(x, z) { return HOME_LOTS.find((l) => !l.taken && Math.abs(l.x - x) < 9 && z > l.z - 12.25 && z < l.z + 9.25 && (life.homeLot | 0) !== l.id); }
ACTIONS.lot = (o) => { const l = o.l; if (lotOwned(l)) showDialog(l.name + '\n\nThis plot is ours. Move the family home here? The movers charge 80 coins from your pocket. Your furniture goes along with the house.', [{ label: 'Yes, move it here · 80', cls: 'primary', fn() { moveHomeTo2(l); } }, { label: 'Not now' }]);
  else buyProp('lot' + l.id, l.name.toLowerCase(), l.price, () => { renderLots(); say('The plot is ours. Walk onto it to move the family home here.', 5000); }); };
function moveMenu() { const own = HOME_LOTS.filter((l) => !l.taken && lotOwned(l) && (life.homeLot | 0) !== l.id); if (!own.length) return showDialog('Move the family home\n\nWe have no other plot yet. Buy one first: walk onto a plot with a "For sale" board. Two free plots are in the village.', [{ label: 'Back', fn: propertyMenu }]);
  showDialog('Move the family home\n\nPick one of our plots. Movers charge 80 coins. Furniture goes with the house.', [...own.map((l) => ({ label: l.name, fn() { moveHomeTo2(l); } })), { label: 'Back', fn: propertyMenu }]); }
ACTIONS.property = () => propertyMenu();
// in the temple: we stand in the middle before the shrine, palms together, while the Poosari moves the lamp
function templeVisit() { const id = worship.ids.map((k) => [k, LANDMARKS[k]]).filter((q) => q[1]).sort((a, b) => Math.hypot(a[1].x - state.x, a[1].z - state.z) - Math.hypot(b[1].x - state.x, b[1].z - state.z))[0][0], S = worship.stand(id), b = { x: state.x, z: state.z }, f = new THREE.Vector3(...S.look); let r = 0, e = 0; worship.update(1); faceTo(S.x, S.z, S.ry);
  startBusy('Praying at the temple', 15, { pose: 'darshan', y: S.y, tick(dt) { if ((e += dt) < 1.2) { const w = S.ry + Math.PI + (S.y ? 1.15 : 0.62); yaw += Math.atan2(Math.sin(w - yaw), Math.cos(w - yaw)) * Math.min(1, dt * 5); } focusOn(f, S.y ? 3.8 : 4.6, 0); /* in a walled temple the gate tower is at our back: look from the side */ if (r < 3 && busy.t > [0.6, 6.2, 10.4][r]) { r++; snd.sfx.handbell(0.4); } }, cleanup() { state.x = b.x; state.z = b.z; }, onEnd() { gain('energy', 6); gain('fun', 4); gain('love', 2); saveLife(); drawNeeds(); say('Lamps, flowers and a calm, quiet place.', 3500); } }); }
// ---- a door to knock at: the nearest wall seen from the place in front of the door ----
function doorWall(x, z) { let b = null; for (let k = 0; k < 36; k++) { const a = k / 36 * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); for (let d = 0.1; d < (b ? b.d - 0.04 : 3.4); d += 0.08) if (BUILDINGS.some((q) => q.h > 1.7 && inBuilding(q, x + s * d, z + c * d))) { b = { d, a }; break; } } return b; }
function knockDoor(T, o) { const inB = BUILDINGS.some((q) => q.h > 1.7 && inBuilding(q, T.x, T.z)), p = !inB && Math.hypot(T.x - state.x, T.z - state.z) < 3.2 ? { x: T.x, z: T.z } : { x: state.x, z: state.z }, w = doorWall(p.x, p.z); let y = state.y; if (w) { const go = Math.max(0, w.d - 0.5); faceTo(p.x + Math.sin(w.a) * go, p.z + Math.cos(w.a) * go, w.a); y = Math.max(0, VILLAGE.groundY(state.x, state.z) || 0); }
  let r = 0, given = false; startBusy('Knocking at the door', 4.6, { pose: 'knock', y, tick() { while (r < 5 && busy.t > [0.55, 0.82, 1.09, 1.75, 2.02][r]) { r++; snd.sfx.rap(); }
    // somebody comes: we take the parcel up again and hold it out
    if (!given && busy.t > 3) { given = true; busy.keep = 1; snd.sfx.door(); restEnd(); me.setPose(null); net.sendAct({ k: 'pose', p: null }); if (taskT) holdThing(taskT); } }, onEnd: o.onEnd }); }
// the village places you can walk up to and use
const eatAt = (name, items, extra = []) => showDialog(name + '\n\nWhat will you have? Coins now: ' + Math.round(life.coins), [...extra, ...items.map(([t, price, fx]) => ({ label: t + ' · ₹' + price, fn: () => eatChoice(name, t, price, fx) })), { label: 'Leave' }]);
// the printed menu card with a photo of every dish
const menuCard = createMenuCard({ coins: () => life.coins, day: () => dayKey() }); STOPPERS.push(menuCard.el); window.__card = menuCard; window.__shelf = shelf; window.__openShop = (id, at) => openShop(id, at);
const clothShop = createClothShop({ card: menuCard, look: () => profile, colKey: COLKEY, coins: () => life.coins, pay, say, owns: ownsItem, make: (outfit) => makeAvatar(Object.assign({}, profile, { outfit, own: true, old: true }), null, ''), soon: () => WARDROBE_LOCK && !!profile.build,
  bought: (slot, id) => { life.wardrobe.push(slot + ':' + id); saveLife(); drawNeeds(); }, keepColor(ck, slot, id, col) { (life.dyed ||= {})[slot + ':' + id] = col; saveLife(); },
  fit(slot, id, col) { openWard(true); ward.back = 1; if (slot) { ward.tab = slot; if (col) ward.pv[col[0]] = col[1]; if (slot === 'top' || slot === 'bottom') ward.pv.full = ''; wear(slot, id); } } }); window.__cloth = clothShop;
function eatMenu(id, extra = []) { menuCard.open(id, extra, eatChoice); }
const lookFor = (t) => /dosa|egg|omel|uthap/i.test(t) ? 2 : /biryani|fried rice|noodle/i.test(t) ? 7 : /chicken|parotta|mutton|fish|prawn/i.test(t) ? 1 : 0;
function eatChoice(name, t, price, fx, show) {
  const big = (fx.food || 0) >= 24, plates = Math.max(1, Math.round((fx.food || 0) / 45)), snacks = Math.max(1, Math.round(((fx.food || 0) + (fx.energy || 0)) / 12)), pay = (n) => { if (life.coins < n) { say('Not enough coins', 3000); return false; } life.coins -= n; drawNeeds(); saveLife(); return true; }, drink = !big && (fx.energy || 0) > (fx.food || 0);
  const here = () => { if (!pay(price)) return; startBusy(drink ? 'Drinking ' + t.toLowerCase() : 'Eating ' + t.toLowerCase(), big ? 8 : 4, { pose: drink ? 'drink' : big ? 'eat' : 'nibble', prop: drink ? 'cup' : big ? 'mdish' + lookFor(t) : /sundal|chips|mittai|peanut|nut|pori/i.test(t) ? 'snc' : 'snp', y: state.y, onEnd() { Object.entries(fx).forEach(([k, n]) => gain(k, n)); ate(true); saveLife(); drawNeeds(); say('Tasty! ' + t, 3000); }, cleanup() { saveLife(); } }); };
  // in an eating place we sit down first, and the waiter brings it to our table
  const served = () => { if (!pay(price)) return; let ok = 0, job = null; const W = hall.waiter; startBusy('Waiting for ' + t.toLowerCase(), 40, { pose: 'sit', cleanup() { if (!ok) { if (job) job.cancel(); life.coins += price; saveLife(); drawNeeds(); say('Order cancelled. You got your ₹' + price + ' back.', 3000); } } }); const eat = () => { if (ok || !busy) return; ok = 1; endBusy(true); startBusy((drink ? 'Drinking ' : 'Eating ') + t.toLowerCase(), big ? 11 : 6, { pose: 'eat', prop: drink ? 'cup' : big ? 'dish' + lookFor(t) : undefined, food: t, onEnd() { Object.entries(fx).forEach(([k, n]) => gain(k, n)); ate(true); saveLife(); drawNeeds(); say('Tasty! ' + t, 3000); } }); };
    job = W.bring([{ x: state.x, z: state.z, ry: state.ry }], t, eat); busy.onEnd = eat; };
  const mate = kitchen.waiting() ? null : partner && partnerTarget && zoneOf(partner.group.position.z) === zoneOf(state.z) && Math.hypot(partner.group.position.x - state.x, partner.group.position.z - state.z) < 14 ? (partnerInfo && partnerInfo.name) || 'your partner' : null, S = hall && hall.seats && mate ? pairSeats() : null;
  (show || ((b) => showDialog(t + '\n\n₹' + price + '. Coins: ' + Math.round(life.coins), b)))([{ label: drink ? 'Drink it here' : 'Eat here', cls: 'primary', fn: () => hall && hall.waiter && hall.seats.some((q) => !q.used) ? served() : here() }, ...(S && big ? [{ label: 'Order for both of us · ₹' + price * 2, fn() { if (pay(price * 2)) { kitchen.invite({ n: t, S, fx, paid: price, where: 'shop' }); if (hall && hall.waiter) hall.waiter.bring(S, t); } } }] : []),
    { label: big ? 'Pack a parcel for home' : 'Put it in my bag', fn() { const n = big ? plates : snacks; if (!shopRoom(n)) return say('You cannot carry more', 3000); if (!pay(price)) return; bagAdd(big ? 'meals' : 'snacks', n); say(big ? 'Packed hot in a parcel. It is in your bag.' : 'In your bag', 3000); } }, { label: 'Back' }]);
}
// two free seats facing each other at one table
function pairSeats() { const F = hall.seats.filter((q) => !q.used); let b = null, bd = 9; for (const a of F) for (const q of F) if (a !== q && Math.cos(a.ry - q.ry) < -0.9) { const d = Math.hypot(a.x - q.x, a.z - q.z); if (d < bd && d > 0.8) { bd = d; b = [a, q]; } } if (b) b.at = 1; return b; }
const prayHere = () => { life.jobCd = life.jobCd || {}; if ((life.jobCd.pray || 0) > Date.now()) return say('You have already prayed. Come back a little later.', 3500); startBusy('Praying', 8, { pose: 'dua', onEnd() { life.jobCd.pray = Date.now() + 5 * 60000; gain('love', 6); gain('fun', 6); trackGoal('pray'); saveLife(); say('Peace fills your heart.', 4000); } }); };
const _foc = new THREE.Vector3(), LM_ACT = {
  post: { label: 'Post Office', fn() { showDialog('📮 Namma Ooru Post Office\n\nThe postmaster has a shelf full of parcels and one tired bicycle.', [{ label: 'Work here: deliver 3 parcels (about ₹55)', cls: 'primary', fn: () => tasks.startJob('parcel') }, { label: 'Any letters for us?', fn: checkPost }, { label: 'Send a postcard to my partner · ₹5', fn() { life.jobCd = life.jobCd || {}; if ((life.jobCd.card || 0) > Date.now()) return say('You sent one a moment ago. Try again later.', 3500); if (life.coins < 5) return say('Not enough coins', 3000); life.coins -= 5; life.jobCd.card = Date.now() + 10 * 60000; gain('love', 8); saveLife(); drawNeeds(); say('Postcard stamped. It will make someone smile.', 4000); } }, { label: 'Not now' }]); } },
  hotel: { label: 'Hotel Sahina', fn() { eatMenu('hotel', tasks.order().open ? [{ label: 'The cook needs ' + tasks.order().n + ' ' + tasks.FISH_NAME[tasks.order().k] + ' today · sell for ₹' + tasks.order().pay, cls: 'primary', fn: () => tasks.giveOrder() }] : []); } },
  poohari: { label: "Poohari's Kadai", fn() { eatMenu('poohari', [{ label: 'Work here: take orders and serve tea (about ₹40)', cls: 'primary', fn: () => tasks.startJob('tea') }, ...(tasks.freeTea() ? [{ label: "Your free tea today, a gift from Affu", fn() { tasks.takeTea(); gain('energy', 10); gain('food', 5); saveLife(); drawNeeds(); say('Hot, sweet and free. Thank you, Affu!', 3500); } }] : [])]); } },
  masjidRahman: { label: 'Go inside the masjid', fn: enterHall },
  wudu: { label: 'Wash before prayer', fn() { startBusy('Washing before prayer', 6, { pose: 'wash', y: state.y, onEnd() { life.wudu = Date.now() + 90 * 60000; gain('clean', 14); saveLife(); drawNeeds(); say('Fresh and ready for prayer.', 3000); } }); } },
  garden: { label: 'Jasmine Garden', fn() { const G = VILLAGE.garden; showDialog('🌸 Jasmine Garden Cottage\n\nA quiet corner with flower beds, a swing, a mango tree, a bench, a bird bath and an old wishing well. The jasmine smells lovely.', [
    { label: 'Sit on the swing', cls: 'primary', fn: gardenSwing },
    { label: 'Sit on the bench and read', fn() { const b = G.bench, f = Math.atan2(G.dir.x, G.dir.z); faceTo(b.x, b.z, f); startBusy('Reading on the bench', 9, { pose: 'sit', onEnd() { gain('energy', 9); gain('fun', 7); saveLife(); drawNeeds(); say('A good book in the shade of the mango tree.', 3800); } }); } },
    { label: 'Water the flowers', fn() { const b = G.beds; faceTo(b.x - G.dir.x * 1.6, b.z - G.dir.z * 1.6, Math.atan2(G.dir.x, G.dir.z)); startBusy('Watering the flowers', 8, { at: [b.x, 0.12, b.z], onEnd() { gain('fun', 6); gain('clean', -2); saveLife(); drawNeeds(); say('The blooms look happier already.', 3500); } }); } },
    { label: 'Feed the birds · ₹2', fn() { if (life.coins < 2) return say('You need ₹2 for grain.', 3000); life.coins -= 2; startBusy('Feeding the birds', 6, { onEnd() { gain('fun', 9); gain('love', 2); saveLife(); drawNeeds(); say('Sparrows and doves flutter down to the bird bath.', 3800); } }); } },
    { label: 'Weave a jasmine garland (daily)', fn() { const d = dayKey(); if (life.garlandDay === d) return say('You already wove today\'s garland. Jasmine needs a day to bloom again.', 3800); startBusy('Weaving a garland', 8, { pose: 'sit', onEnd() { life.garlandDay = d; diaryAdd('Wove a jasmine garland in the garden cottage 🌼'); gain('love', 10); gain('fun', 5); trackGoal('note'); net.sendAct({ k: 'note', t: '🌼 A jasmine garland is waiting for you in the garden cottage.' }); saveLife(); drawNeeds(); say(partner ? 'You left a note for your partner about the garland.' : 'A fragrant garland, saved for your partner.', 4200); } }); } },
    { label: 'Picnic on the lawn (1 snack)', fn() { if ((life.snacks || 0) < 1) return say('Pack a snack at home first (Bag button).', 3800); life.snacks--; const l = G.lawn; faceTo(l.x, l.z, 0); startBusy('Picnic on the lawn', 9, { pose: 'sit', ground: 1, onEnd() { diaryAdd('Picnic on the cottage lawn with chai and snacks'); gain('food', 18); gain('love', 12); gain('fun', 10); saveLife(); drawNeeds(); say('Snacks, chai and a warm breeze. A lovely picnic.', 4200); } }); } },
    { label: 'Make a wish at the well', fn() { life.jobCd = life.jobCd || {}; if ((life.jobCd.wish || 0) > Date.now()) return say('The well has heard your wish. Come back later.', 3500); life.jobCd.wish = Date.now() + 20 * 60000; const r = Math.random(); if (r < 0.5) { life.coins += 15; say('You find a few coins at the edge of the well. +15', 4000); } else { gain('love', 12); say('You wish for a happy life together. You feel warm inside.', 4500); } saveLife(); drawNeeds(); } },
    { label: 'Leave' }]); } },
  chathiram: { label: 'Rest at the Chathiram', fn() { if (tasks.feastOpen()) return tasks.feastMenu(); startBusy('Resting at the Chathiram', 9, { pose: 'sit', onEnd() { gain('energy', 14); gain('fun', 3); saveLife(); drawNeeds(); say('The old rest house is cool and quiet. You feel refreshed.', 4000); } }); } },
  jaami: { label: 'Offer a prayer', fn: prayHere }, midMasjid: { label: 'Offer a prayer', fn: prayHere }, noorMasjid: { label: 'Offer a prayer', fn: prayHere },
  kaliamman: { label: 'Visit the temple', fn: templeVisit }, sandana: { label: 'Visit the kovil', fn: templeVisit }, plants: { label: 'Look at plants and flowers', fn: () => openPlants() },
  church: { label: 'Sit quietly in the church', fn() { startBusy('Sitting quietly', 9, { pose: 'sitpray', onEnd() { gain('energy', 6); gain('fun', 3); saveLife(); say('It is calm and cool inside.', 3500); } }); } },
  pinW: { label: 'Rest at Rose Corner', fn() { const back = { x: state.x, z: state.z }; faceTo(LANDMARKS.pinW.x, LANDMARKS.pinW.z - 2.2, 0); startBusy('Resting at Rose Corner', 8, { pose: 'sit', y: 0.06, cleanup() { state.x = back.x; state.z = back.z; }, onEnd() { gain('love', 5); gain('fun', 6); gain('energy', 4); saveLife(); drawNeeds(); say('The roses smell lovely.', 3500); } }); } },
  pinE: { label: 'Rest at Palm Corner', fn() { const back = { x: state.x, z: state.z }; faceTo(LANDMARKS.pinE.x, LANDMARKS.pinE.z - 2.2, 0); startBusy('Resting at Palm Corner', 8, { pose: 'sit', y: 0.06, cleanup() { state.x = back.x; state.z = back.z; }, onEnd() { gain('love', 5); gain('fun', 6); gain('energy', 4); saveLife(); drawNeeds(); say('A cool breeze through the palms.', 3500); } }); } }, pakkir: { label: 'Visit the Dargah', fn() { threadMenu(); } },
  saukai: { label: 'Sit in the Saukai', fn: () => saukaiSit() },
  arRahman: { label: 'AR Rahman Super Market', fn() { shelf('arRahman'); } },
  friendz: { label: 'FriendZ Super Market', fn() { shelf('friendz'); } },
  maStore: { label: 'M.A Store', fn() { showDialog('M.A Store\n\nThe shutter is down. A paper note says: temporarily closed.', [{ label: 'OK' }]); } },
  alMadina: { label: 'Al-Madina Agencies', fn: () => WORKDO.wholesale() },
  busStation: { label: 'Bus station', fn() { showDialog('🚌 Namma Ooru Bus Station\n\nBuses go to '+BUS_STOPS.filter((p) => p.name !== 'Bus station').map((p) => p.name).join(', ')+'. ₹3 a ride.', [{ label: 'Take the bus', cls: 'primary', fn: () => cab.bus() }, { label: 'Rest on the bench', fn() { const L = LANDMARKS.busStation, back = { x: state.x, z: state.z }, c = Math.cos(L.ry), s = Math.sin(L.ry); faceTo(L.x - c - 3.4 * s, L.z + s - 3.4 * c, L.ry); startBusy('Waiting at the bus stop', 8, { pose: 'sit', y: 0.2, cleanup() { state.x = back.x; state.z = back.z; }, onEnd() { gain('fun', 5); gain('energy', 4); saveLife(); say('A quiet moment in the shade, watching people come and go.', 4000); } }); } }, { label: 'Close' }]); } },
  panchayat: { label: 'Grama Nirvaga Office', fn: () => WORKDO.clerk() },
  primary: { label: 'Government Primary School', fn() { showDialog('Government Primary School\n\n' + (openInfo('girls').open ? 'The children are at their lessons. The teacher waves from the window.' : 'The gate is locked. School is Monday to Friday, 9 am to 4 pm.'), [{ label: 'OK' }]); } },
  meenavar: { label: 'Meenavar Sangam', fn() { const FK = ['sardine', 'mackerel', 'prawn', 'crab', 'seer', 'snapper', 'tuna', 'shell', 'pearl'], fr = tasks.fishRate(), rate = (k) => Math.round(WILD_ITEMS[k].sell * (k === 'shell' || k === 'pearl' ? 1.1 : fr)); let n = 0, c = 0; FK.forEach((k) => { const q = life.bag[k] || 0; n += q; c += q * rate(k); });
    showDialog('Namma Ooru Meenavar Sangam\n\n"Fresh fish at dawn, and at night when the boats come home, brings the best price," says the secretary.\n🕔 4 to 9 am and 7 pm to 2 am: best · 9 am to 1 pm: good · afternoon: normal\nToday\'s rate now: ×' + fr.toFixed(2) + (n ? '\n\nYou carry ' + n + ' fish and shells, worth ₹' + c + ' here.' : '\n\nCatch fish at the jetty, then bring them here in your bag.'), n ? [{ label: 'Sell all · +' + c, cls: 'primary', fn() { FK.forEach((k) => { delete life.bag[k]; }); life.coins += c; trackGoal('sell'); saveLife(); drawNeeds(); say('The Sangam paid you ₹' + c + '. Alhamdulillah!', 3500); } }, { label: 'Not now' }] : [{ label: 'OK' }]); } },
  sandcastle: { label: 'Build a sandcastle', fn() { const L = VILLAGE.castle.position, d = dayKey(), first = life.castleDay !== d; faceTo(L.x, L.z - CASTLE_Z, 0); me.sandP = null;
    startBusy('Building a sandcastle', CASTLE_T, { pose: 'sand', tick() { const C = VILLAGE.castle.position; if (busy.t < 1.2) yaw += Math.atan2(Math.sin(2.3 - yaw), Math.cos(2.3 - yaw)) * 0.06; focusOn(_foc.set(C.x, 0.3, C.z), 2.7, 0); }, onEnd() { life.castleDay = d; if (first) { diaryAdd('Built a four-tower sandcastle on the beach 🏰'); gain('fun', 14); gain('love', partner ? 8 : 4); trackGoal('shell'); drawNeeds(); } else gain('fun', 3); saveLife(); say('A fine sandcastle with towers, a stair and flags! 🏰', 4200); } }); } },
  sunsetBench: { label: 'Watch the sunset', fn() { const h = hourNow(); if (h < 16.8 || h > 19.2) return say('The sunset bench is best around 5 to 7 in the evening.', 3500); const d = dayKey(); if (life.sunsetDay === d) return say('We already watched today\'s sunset. Come back tomorrow.', 3500);
    { const L = LANDMARKS.sunsetBench; faceTo(L.x, L.z + 0.1, 0); } startBusy('Watching the sunset', 10, { pose: 'sit', onEnd() { life.sunsetDay = d; diaryAdd('Watched the sunset from the bench together 🌅'); gain('love', 14); gain('fun', 8); gain('energy', 4); saveLife(); drawNeeds(); say('The sky turned gold and orange. A perfect evening 🌅', 4500); } }); } },
  volleyball: { label: 'Watch volleyball', fn() { const L = LANDMARKS.volleyball, play = volley.on(); { const p = partner && partner.group.position, taken = p && Math.hypot(p.x - L.x + 2.9, p.z - L.z + 6.6) < 0.7; faceTo(L.x - (taken ? 3.9 : 2.9), L.z - 6.78, 0); } if (!play) return startBusy('Resting on the bench', 6, { pose: 'sit', onEnd() { gain('energy', 5); saveLife(); say('The ground is empty now. The teams play in the evening, from about half past four until sunset.', 5000); } }); startBusy('Watching volleyball', 25, { pose: 'sit', onEnd() { gain('fun', 9); saveLife(); say('What a smash! Great game.', 3500); } }); } },
  chowk: { label: 'Namma Chowk', fn() { const fri = weekday() === 5, hr = hourNow(); const rest = { label: 'Rest on the bench', fn: chowkRest };
    if (!(fri && hr >= 8 && hr < 18)) return showDialog('Namma Chowk\n\nThe Friday market sets up here every Friday from 8 am to midnight, after Jumu\'ah. Today the square is quiet.', [rest, { label: 'OK' }]);
    const buy = (t, price, fx) => ({ label: t + ' · ₹' + price, fn() { if (life.coins < price) return say('Not enough coins', 3000); if (!shopRoom(/Vegetable|Eggs/.test(t) ? 4 : 1)) return say('You cannot carry more. Unpack at home first.', 3500); life.coins -= price; fx(); trackGoal('eat'); saveLife(); drawNeeds(); say('Bought: ' + t, 3000); } });
    showDialog('🛍️ Friday Market\n\nStalls full of fresh things. Coins: ' + Math.round(life.coins), [buy('Vegetable bundle (2 tomato, 2 carrot)', 18, () => { bagAdd('tomato', 2); bagAdd('carrot', 2); }), buy('Eggs (4)', 12, () => bagAdd('egg', 4)), buy('Jasmine flowers for her', 5, () => { gain('love', 6); gain('fun', 3); }), buy('Hot jalebi', 8, () => { gain('food', 14); gain('fun', 6); }), rest, { label: 'Leave' }]); } },
};
// our diary: little moments the couple shared, kept on this phone
function diaryAdd(text) { diaryBook.add(text); }
function chowkRest() { const L = LANDMARKS.chowk, B = [[-5.8, -4.2, 0], [5.8, -4.2, 0], [-5.8, 4.2, Math.PI], [5.8, 4.2, Math.PI]].map(([x, z, ry]) => ({ x: L.x + x, z: L.z + z, ry })).sort((a, b) => Math.hypot(a.x - state.x, a.z - state.z) - Math.hypot(b.x - state.x, b.z - state.z))[0], back = { x: state.x, z: state.z }, p = partner && partner.group.position, side = p && Math.hypot(p.x - B.x, p.z - B.z) < 0.7 ? (p.x > B.x ? -0.45 : 0.45) : 0; faceTo(B.x + side, B.z, B.ry); startBusy('Resting at Namma Chowk', 8, { pose: 'sit', cleanup() { state.x = back.x; state.z = back.z; }, onEnd() { gain('fun', 8); gain('energy', 6); saveLife(); say('That was a nice rest.', 3000); } }); }
const quiet = (title, text, act, secs, done, fx) => showDialog(title + '\n\n' + text, [{ label: act, cls: 'primary', fn: () => startBusy(act, secs, { pose: 'sit', onEnd() { Object.entries(fx).forEach(([k, v]) => gain(k, v)); saveLife(); drawNeeds(); say(done, 3800); } }) }, { label: 'Leave' }]);
const graveVisit = { label: 'Kabristan: stand and pray', fn() { startBusy('Praying for those who rest here', 6, { onEnd() { gain('love', 4); saveLife(); drawNeeds(); say('A quiet dua for everyone who rests here.', 3800); } }); } };
// ---- the library: story books you can really read. The page is kept, and both phones know which ones the other has finished
function books() { const b = life.books = life.books && typeof life.books === 'object' ? life.books : {}; b.at = b.at || {}; b.me = Array.isArray(b.me) ? b.me : []; b.you = Array.isArray(b.you) ? b.you : []; return b; }
function bookMenu() { const b = books(); openShelf('You have read ' + b.me.length + ' of ' + STORIES.length + (b.you.length ? ', your partner ' + b.you.length : ''), (S) => { const m = b.me.includes(S.id), y = b.you.includes(S.id); return m && y ? '♥ both read it' : m ? '✓ read' : b.at[S.id] ? 'page ' + (b.at[S.id] + 1) : y ? 'partner read it' : 'new'; }, readBook); }
function readBook(S) { const b = books(), seat = hall && hall.seats && hall.seats.filter((q) => !q.used).sort((p, q) => Math.hypot(p.x - state.x, p.z - state.z) - Math.hypot(q.x - state.x, q.z - state.z))[0], back = { x: state.x, z: state.z }; let book = null, shut2 = false; if (seat) faceTo(seat.x, seat.z, seat.ry);
  const fin = () => { if (shut2) return; shut2 = true; if (seat) { state.x = back.x; state.z = back.z; } saveLife(); drawNeeds(); };
  startBusy('Reading ' + S.t, 1e9, { pose: 'read', cleanup() { fin(); if (book) document.getElementById('reader').classList.remove('on'); } });
  book = openBook(S, { from: b.at[S.id] || 0, both: b.you.includes(S.id) ? 'Your partner has read this story too.' : '', onPage(i) { b.at[S.id] = i; }, onDone() { const first = !b.me.includes(S.id); if (first) b.me.push(S.id); gain('fun', first ? 12 : 4); gain('energy', 3); if (first && b.you.includes(S.id)) gain('love', 6); saveLife(); net.sendAct({ k: 'book', me: b.me }); }, onClose() { if (busy) endBusy(true); } }); }
function booksOn(d) { if (!Array.isArray(d.me)) return; const b = books(), n = STORIES.map((S) => S.id).filter((id) => d.me.includes(id)), add = n.find((id) => !b.you.includes(id)); b.you = n; saveLife(); if (add) say('Your partner finished "' + STORIES.find((S) => S.id === add).t + '" at the library', 4500); }
const LIB = { story: bookMenu, paper: () => startBusy('Reading the newspaper', 6, { pose: 'read', prop: 'paper', onEnd() { gain('fun', 7); saveLife(); drawNeeds(); say(tasks && tasks.fishRate() > 1.4 ? 'Page one: the Sangam pays the best fish prices this morning.' : 'The weather page says: ' + weatherLabel(weatherAt(villageMs() + 6 * 36e5)).toLowerCase() + ' in a few hours.', 4500); } }) };
// ---- the Dargah: four quiet things and no more
const wrist = () => life.thread && Object.hasOwn(THREADS, life.thread) ? life.thread : null;
function sendThread() { net.sendAct({ k: 'thread', c: wrist() }); }
function threadMenu() { const tie = (c, gift) => { faceTo(hall ? 1.55 : state.x, hall ? hall.Z - 1.25 : state.z, Math.PI / 2); startBusy('The attendant ties the thread', 6, { pose: 'kneel', onEnd() { if (gift) { net.sendAct({ k: 'thread', gift: c }); gain('love', 6); say('A ' + THREADS[c][0].toLowerCase() + ' thread for your partner. It is on the way to their wrist.', 4200); } else { life.thread = c; wearThread(me, c); sendThread(); gain('love', 3); say('He says a quiet dua, and ties the thread on your left wrist.', 4200); } saveLife(); drawNeeds(); } }); }, pick = (gift) => showDialog(gift ? 'A thread for your partner\n\nWhich colour?' : 'The thread\n\nWhich colour would you like?', [...Object.keys(THREADS).map((c) => ({ label: THREADS[c][0], fn: () => tie(c, gift) })), { label: 'Not now', cls: 'primary' }]);
  showDialog('The attendant\n\n"Welcome. Sit as long as you like. Shall I tie a thread on your wrist?"', [{ label: wrist() ? 'Change my thread' : 'Yes, tie a thread', cls: 'primary', fn: () => pick(false) }, { label: 'Take one for my partner', fn: () => pick(true) }, ...(wrist() ? [{ label: 'Take my thread off', fn() { life.thread = null; wearThread(me, null); sendThread(); saveLife(); say('The thread is untied.', 2500); } }] : []), { label: 'Thank you' }]); }
const partnerHere = () => !!(partner && Math.abs(partner.group.position.z - state.z) < 16 && Math.abs(partner.group.position.x - state.x) < 14);
const oncePer = (k, f) => { const d = dayKey(); life.dargah = life.dargah || {}; if (life.dargah[k] !== d) { life.dargah[k] = d; f(); } };
// the working rooms: what can be done at each spot
const WORKDO = createWorkDo({ life: () => life, say, startBusy, gain, saveLife, drawNeeds, showDialog, doJob, faceTo, oncePer: (k, f) => oncePer(k, f), diaryAdd, news: () => newsMenu(), weather: (t = villageMs()) => weatherLabel(weatherAt(t)), hall: () => hall, state, zones: () => ZONES, village: { homes: 595 }, card: () => menuCard, goods: (k, o) => goodsItem(k, o), pic: goodsPic, homeGet: (k) => homeGet(k), homeSet: (k, n) => homeSet(k, n), pay: (n) => pay(n), fishRate: () => tasks.fishRate(), partnerHere: () => partnerHere(), setGuide: (z) => setGuide(z), });
const DRG = { thread: threadMenu,
  sit() { faceTo(-2.35, hall.Z + 1.9, Math.PI); startBusy('Sitting quietly', 9, { pose: 'kneel', onEnd() { gain('energy', 7); gain('love', partnerHere() ? 6 : 2); saveLife(); drawNeeds(); say('It is cool and quiet. Your heart feels lighter.', 3800); } }); },
  flowers() { faceTo(0, hall.Z + 1.0, Math.PI); startBusy('Flowers and a quiet Fatiha', 8, { pose: 'offer', onEnd() { if (hall && hall.extra) hall.extra.flowers(); oncePer('fl', () => gain('love', 5)); gain('energy', 3); saveLife(); drawNeeds(); say('Rose petals on the green cloth, and a prayer for everyone you love.', 4200); } }); },
  box() { showDialog('For the poor kitchen\n\nWhat is given here becomes food for people who have none.\nCoins: ' + Math.round(life.coins), [...[1, 2, 5].map((n) => ({ label: 'Give ₹' + n, fn() { if (life.coins < n) return say('Not enough coins', 2500); life.coins -= n; oncePer('box', () => gain('love', 4)); saveLife(); drawNeeds(); say('May it reach the one who needs it.', 3200); } })), { label: 'Not now', cls: 'primary' }]); } };
Object.assign(LM_ACT, {
  bank: { label: 'Indian Overseas Bank', fn() { const f = Math.round(life.fund); showDialog('🏦 Indian Overseas Bank\n\nYour pocket: ₹' + Math.round(life.coins) + '\nHousehold fund (for both of you): ₹' + f, [
    { label: 'Put ₹50 in the fund', cls: 'primary', fn() { if (life.coins < 50) return say('Not enough in your pocket'); life.coins -= 50; life.fund += 50; saveLife(); drawNeeds(); LM_ACT.bank.fn(); } }, { label: 'Put ₹200 in the fund', fn() { if (life.coins < 200) return say('Not enough in your pocket'); life.coins -= 200; life.fund += 200; saveLife(); drawNeeds(); LM_ACT.bank.fn(); } },
    { label: 'Take ₹50 from the fund', fn() { if (life.fund < 50) return say('The fund has less than ₹50'); life.fund -= 50; life.coins += 50; saveLife(); drawNeeds(); LM_ACT.bank.fn(); } }, { label: 'Leave' }]); } },
  atm: { label: 'ATM', fn() { showDialog('🏧 ATM\n\nHousehold fund: ₹' + Math.round(life.fund), [{ label: 'Take out ₹20', cls: 'primary', fn() { if (life.fund < 20) return say('The fund has less than ₹20'); life.fund -= 20; life.coins += 20; saveLife(); drawNeeds(); say('₹20 in your pocket', 2800); } }, { label: 'Take out ₹100', fn() { if (life.fund < 100) return say('The fund has less than ₹100'); life.fund -= 100; life.coins += 100; saveLife(); drawNeeds(); say('₹100 in your pocket', 2800); } }, { label: 'Leave' }]); } },
  staar: { label: 'Staar Medicals', fn() { shelf('staar'); } },
  akheel: { label: 'Akheel Medical', fn() { shelf('akheel'); } },
  library: { label: 'Government Library', fn() { showDialog('Government Library\n\nFans turn slowly and pages rustle. "Quiet please," smiles the librarian.', [{ label: 'Choose a story book', cls: 'primary', fn: bookMenu }, { label: 'Put the books back in order (earn ₹12)', fn: () => doJob('library', 10, 'Sorting books', 12, 'The librarian is grateful') }, { label: 'Leave' }]); } },
  rifa: { label: 'Rifa Fancy Store', fn() { shelf('rifa'); } },
  muhasirin: { label: 'Muhasirin Fast Food', fn() { eatMenu('muhasirin'); } },
  siruthai: { label: 'Siruthai Unavagam', fn() { eatMenu('siruthai'); } },
  aqsa: { label: 'AQSA Super Market', fn() { shelf('aqsa'); } },
  bsnl: { label: 'BSNL Store', fn() { shelf('bsnl'); } },
  nanban: { label: 'Nanban Store', fn() { shelf('nanban'); } },
  sabari: { label: 'Sabari Vasanth Store', fn() { shelf('sabari'); } },
  azar: { label: 'Azar Store', fn() { shelf('azar'); } },
  akFatima: { label: 'AK Fatima Collection', fn() { showDialog('👗 AK Fatima Collection\n\nSarees, salwars and kurtas in every colour. "Clothes for the whole family," says the lady at the counter.', [{ label: 'Look at the new clothes', cls: 'primary', fn: () => { gain('fun', 4); saveLife(); drawNeeds(); clothShop.open({ t: 'AK Fatima Collection', say: 'Clothes for the whole family.', look: ['#4a2f7a', '#ffd98a', '#faf7ff'], only: ['full:saree', 'full:silk', 'full:salwar', 'full:patiala', 'full:anarkali', ...W.ITEMS.full.filter((q) => W.isShopwear(q[0])).map((q) => 'full:' + q[0]), 'full:abaya', 'full:abayae', 'full:kandura', 'full:vetti', 'full:sherwani', 'top:kurta', 'bottom:palazzo', 'bottom:dhoti', 'bottom:lungi', 'head:hijab', 'head:khimar', 'head:topi', 'head:turban', 'head:western', 'head:crown', 'shawl:shawl'] }); } }, { label: 'Fold cloth for an hour (earn ₹12)', fn: () => doJob('cloth', 10, 'Folding cloth', 12, 'She packs a small sweet for you') }, { label: 'Leave' }]); } },
  sangam: { label: 'Ilaignar Munnetra Sangam', fn: () => WORKDO.club() },
  girls: { label: 'Girls High School', fn() { showDialog('🏫 Girls High School\n\nThe teacher could use a hand with the library shelf.', [{ label: 'Help the teacher (earn ₹12)', cls: 'primary', fn: () => doJob('girls', 10, 'Helping the teacher', 12 + (life.perk && life.perk.school ? 6 : 0), 'The teacher thanks you') }, { label: 'Leave' }]); } },
  sakthiN: { label: 'Visit the temple', fn: templeVisit }, sriSakthi: { label: 'Visit the temple', fn: templeVisit },
  graveSW: graveVisit, graveMid: graveVisit, graveNE: graveVisit,
  marine: { label: 'Marine Police Station', fn() { const rough = /rain|storm/i.test(weatherAt(villageMs())); showDialog('🚓 Namma Ooru Marine Police Station\n\n"Salaam! We watch over the sea and the fishermen, day and night. ' + (rough ? 'The sea is rough today. Please do not take the boat far."' : 'The sea is calm today. Safe for boats."'), [
    { label: 'Help with the beach patrol (earn ₹12)', cls: 'primary', fn: () => doJob('patrol', 10, 'Watching the sea with the officers', 12, 'The boats are all safely back. The officer thanks you', () => gain('fun', 5)) },
    { label: 'Sit in the porch and watch the sea', fn() { startBusy('Watching the sea', 7, { pose: 'sit', y: state.y, onEnd() { gain('energy', 6); gain('fun', 5); saveLife(); drawNeeds(); } }); } }, { label: 'Leave' }]); } },
  gallery: { label: 'Namma Ooru Art Gallery', fn: artGuide },
  darkah: { label: 'Darkah: sit quietly', fn() { quiet('🕌 Darkah', 'A breeze from the sea moves the green cloth. Visitors speak softly here.', 'Sit quietly', 7, 'You feel calm.', { love: 4, energy: 6 }); } },
});
for (const id of Object.keys(INSIDES)) if (LM_ACT[id]) LM_ACT[id].fn = roomFor(id, LM_ACT[id].fn);
for (const id of ['jaami', 'midMasjid', 'noorMasjid']) { LM_ACT[id].label = 'Go inside the masjid'; LM_ACT[id].fn = () => enterHall(id); }
ACTIONS.lm = (o) => { if (LM_ACT[o.kind] && !shut(o.kind, LM_ACT[o.kind].label)) LM_ACT[o.kind].fn(); };
ACTIONS.sportsday = () => showDialog('Village Sports Day! Three events against the villagers: a 100 m sprint (tap RUN), tug of war (tap PULL) and a sack race (tap HOP when the needle is green). Places earn points; 8+ is Gold, 6+ Silver, 4+ Bronze. Prizes limited to ' + sportsday.cap + ' coins a day. Coins now: ' + Math.round(life.coins) + '.', [...SLEVELS.map((l) => ({ label: l.name + (l.fee ? ' · entry ' + l.fee : ' · free'), cls: l.fee ? '' : 'primary', fn() { sportsday.start(l.id); } })), { label: 'Not now' }]);
ACTIONS.cricket = () => showDialog('Village cricket! You bat one over (6 balls, 2 wickets). Tap Swing just as the ball reaches you: perfect timing is a six, a good one a four. Do not swing at all and he bowls you. Winnings limited to ' + cricket.cap + ' coins a day. Coins now: ' + Math.round(life.coins) + '.', [...CLEVELS.map((l) => ({ label: l.name + (l.fee ? ' · entry ' + l.fee + ' → win ' + l.win + ' (chase ' + l.target + ')' : ' · free'), cls: l.fee ? '' : 'primary', fn() { cricket.start(l.id); } })), { label: 'Not now' }]);
ACTIONS.playpit = () => startBusy('Playing with the children', 8, { pose: 'dance', y: state.y, onEnd() { gain('fun', 14); gain('energy', -4); gain('love', 2); saveLife(); say('The children built a sand boat and made you the captain.', 3500); } });
ACTIONS.hall = () => games.hall();
ACTIONS.stage = () => showDialog('🎶 Village Stage\n\nSongs, poems and school plays happen here. The boards are free now.', [{ label: 'Dance on the stage', cls: 'primary', fn: () => stageShow('Dancing on the stage', 'dance', 'The village claps along!') }, { label: 'Say a poem', fn: () => stageShow('Saying a poem', 'talk', 'It went quiet, and then everyone clapped.') }, { label: 'Not now' }]);
function stageShow(name, pose, end) { const B = VILLAGE.boxing; faceTo(B.x, B.z + 0.6, 0); startBusy(name, 10, { pose, y: 0.44, onEnd() { state.x = B.door.x; state.z = B.door.z; gain('fun', 18); gain('energy', -6); if (partnerNear()) gain('love', 8); saveLife(); say(end, 3500); }, cleanup() { state.x = B.door.x; state.z = B.door.z; } }); }

// ---------- pets ----------
let petGone = null, myPet = null, myPetKind = null, partnerPet = null, partnerPetKind = null;
function syncMyPet() {
  if (myPetKind === life.pet) return; myPetKind = life.pet; $('petBtn').classList.toggle('hidden', !life.pet);
  if (myPet) scene.remove(myPet); myPet = null;
  if (life.pet) { myPet = makePet(life.pet); myPet.position.set(state.x - 0.8, 0, state.z - 0.8); scene.add(myPet); myPet.sp = 0; }
  net.sendAct({ k: 'pet', kind: life.pet, p: !!(myPet && myPet.wantPerch) });
}
function syncPartnerPet(kind, p) {
  if (partnerPet && partnerPetKind === kind) partnerPet.wantPerch = p === true;
  if (partnerPetKind === kind) return; partnerPetKind = kind;
  if (partnerPet) scene.remove(partnerPet); partnerPet = null;
  if (kind && PETS[kind]) { partnerPet = makePet(kind); const p = partner ? partner.group.position : state; partnerPet.position.set(p.x - 0.8, 0, p.z - 0.8); scene.add(partnerPet); partnerPet.sp = 0; }
}
// a pet bird likes to sit on the shoulder for a while, then it flies along again
const _sh = new THREE.Vector3(), CALM = /^(sit|type|ride|talk|talk2|read|eat|fish|drink)$/, SHOULDER = (k) => PETS[k] && PETS[k].bird && k !== 'eagle';
function petTimer(dt) { if (!SHOULDER(life.pet)) return; myPet.perchT = (myPet.perchT ?? 9) - dt; if (myPet.perchT > 0) return; setPerch(!myPet.wantPerch); }
function setPerch(on, secs) { myPet.wantPerch = on; myPet.perchT = secs || (on ? 60 + Math.random() * 70 : 25 + Math.random() * 30); net.sendAct({ k: 'pet', kind: life.pet, p: on }); }
function perchPet(pet, av, dt, t, kind) {
  const b = av && av.bones && av.bones.upperarm_l, ok = pet.wantPerch && SHOULDER(kind) && b && av.group.visible && (!av.pose || CALM.test(av.pose)); if (!ok) { if (pet.perched) { pet.perched = false; pet.fl = 0; } if (pet.fly && pet.scale.x !== PETS[kind].s) pet.scale.setScalar(PETS[kind].s); return false; }
  b.getWorldPosition(_sh); const ry = av.group.rotation.y; _sh.x -= Math.cos(ry) * 0.012; _sh.z += Math.sin(ry) * 0.012; _sh.y += 0.018; { const s0 = PETS[kind].s, s = pet.perched ? Math.min(0.68, s0 * 0.82) : s0; pet.scale.setScalar(pet.scale.x + (s - pet.scale.x) * Math.min(1, dt * 4)); } let dr = ry + 0.12 - pet.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr));
  if (pet.perched) { pet.position.copy(_sh); pet.rotation.y += dr * Math.min(1, dt * 12); pet.update(dt, 0, t); return true; }
  const d = pet.position.distanceTo(_sh); if (d > 14) return false; pet.fl = Math.min(1, (pet.fl || 0) + dt * 0.8); pet.position.lerp(_sh, Math.min(1, dt * (1.6 + pet.fl * 5))); if (d < 0.7) pet.rotation.y += dr * Math.min(1, dt * 7); else pet.rotation.y = Math.atan2(_sh.x - pet.position.x, _sh.z - pet.position.z); if (d < 0.07) { pet.perched = true; pet.fl = 0; } pet.update(dt, 1, t); return true;
}
let petHintT = 120; function petHint(dt) { petHintT -= dt; if (petHintT > 0) return; if (life.petHappy >= 18 || busy || (life.petMode || 'follow') !== 'follow') { petHintT = 60; return; } petHintT = 1800; say(PETS[life.pet].name + ' is a little hungry. More, then Pet, when you have time.', 4000); }
// the nearest dry place beside the water
function dryBy(q) { const x0 = q.x, z0 = q.z, z1 = coastZ(x0) - 1.6; if (z0 > 100 && !isWater(x0, z1) && !BUILDINGS.some((b) => inBuilding(b, x0, z1, 0.3))) { q.z = z1; return; }
  for (let r = 1; r < 70; r += r < 12 ? 1 : 3) for (let k = 0; k < 16; k++) { const x = x0 + Math.sin(k * 0.3927) * r, z = z0 + Math.cos(k * 0.3927) * r; if (!isWater(x, z) && !BUILDINGS.some((b) => inBuilding(b, x, z, 0.3))) { q.x = x; q.z = z; return; } } }
function followPet(pet, owner, dt, t, isMe) {
  { const kind = isMe ? life.pet : partnerPetKind, ship = isMe ? (boating || seaday.out ? myBoat : null) : partnerBoatOn ? partnerBoat : null; if (kind && !(isMe && inside) && !(pet.perched && !(isMe ? swim.on : swim.m)) && seaday.pet(pet, isMe ? me : partner, owner, dt, t, PETS[kind].s, SHOULDER(kind), { on: isMe ? swim.on : !!swim.m, still: isMe ? moveMag < 0.05 : !partnerTarget || partnerTarget.sp < 0.05, sail: isMe ? !!boating : !!ship && !ship.at, ship })) return; }
  if (perchPet(pet, isMe ? me : partner, dt, t, isMe ? life.pet : partnerPetKind)) return;
  let ox = owner.x, oz = owner.z; if (!pet.fly && !(isMe ? inside : owner.z > 1900) && isWater(ox, oz)) { const q = pet.dry || (pet.dry = { a: 1e9, b: 0, x: 0, z: 0 }); if (Math.hypot(q.a - ox, q.b - oz) > 1.2) { q.a = q.x = ox; q.b = q.z = oz; dryBy(q); } ox = q.x; oz = q.z; }   // dogs and cats wait on the shore while we swim
  const dx = ox - pet.position.x, dz = oz - pet.position.z, d = Math.hypot(dx, dz);
  const gy = isMe ? (nh && nh.zone && !inside ? state.y : inside ? 0 : bridgeY(pet.position.x, pet.position.z)) : partnerTarget && partnerTarget.z < 1900 && Math.hypot(partnerTarget.x - NEWHOME.x, partnerTarget.z - NEWHOME.z) < 9 ? partnerTarget.y || 0 : inside ? 0 : bridgeY(pet.position.x, pet.position.z);   // up on the terrace the pet comes along
  if (d > 14) { const q = { x: ox - 0.8, z: oz - 0.8 }; if (isMe && !inside && !(nh && nh.zone)) { const X = ox + Math.sin(yaw) * 8.5, Z = oz + Math.cos(yaw) * 8.5; if ((pet.fly || !isWater(X, Z)) && !BUILDINGS.some((b) => inBuilding(b, X, Z, 0.4))) { q.x = X; q.z = Z; } } pet.position.set(q.x, pet.fly ? gy + pet.cruise : gy, q.z); return; }   // too far behind: it comes running from behind us, never out of nothing
  let sp = 0; const keep = 1.5;
  pet.going = pet.going ? d > keep - 0.15 : d > keep + 0.45;   // it sits until we are really leaving, then comes all the way
  { const go = pet.going ? Math.min(d > 5 ? 2.3 : 1.4, Math.max(0, d - keep + 0.15) * 0.8 + 0.12) : 0; pet.fv = (pet.fv || 0) + (go - (pet.fv || 0)) * (1 - Math.exp(-dt * 5)); if (!pet.going && pet.fv < 0.03) pet.fv = 0; sp = pet.fv; const v = Math.min(sp * (pet.fly ? 4.6 : 3.2) * dt, Math.max(0, d - 0.6)); pet.position.x += dx / d * v; pet.position.z += dz / d * v; }
  if (d > 0.9 && (sp > 0 || d > keep)) { let dr = Math.atan2(dx, dz) - pet.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); pet.rotation.y += dr * Math.min(1, dt * 8); }
  if (isMe && inside) { const p = { x: pet.position.x, z: pet.position.z }; if (guest) collide(p, 0.25, guest.bounds, guest.walls); else collide(p, 0.25, home.bounds); pet.position.x = p.x; pet.position.z = p.z; }
  if (pet.fly) { const want = (!(isMe && inside) && pet.position.z < 1900 && isWater(pet.position.x, pet.position.z) || d > keep + 0.5 || (isMe && moveMag > 0.1)) ? (isMe && inside ? 0.9 : pet.cruise) + Math.sin(t * 1.7) * 0.25 + gy : gy; pet.position.y += (want - pet.position.y) * Math.min(1, dt * (want > pet.position.y ? 1.8 : 2.4)); if (want === gy && pet.position.y < gy + 0.04) pet.position.y = gy; }
  else pet.position.y += (gy - pet.position.y) * Math.min(1, dt * 8);
  pet.update(dt, pet.fly ? (sp > 0.45 ? 1 : 0) : sp > 0.04 ? 1 : 0, t);
}
setInterval(() => { if (driving) net.sendAct({ k: 'veh', on: true, kind: driving, col: vehColor() }); }, 3000);
let partnerThread = null, thT = 0; setInterval(() => { if (me) wearThread(me, wrist()); if (partner) wearThread(partner, partnerThread); if (net && ++thT % 6 === 0) { sendThread(); if (books().me.length) net.sendAct({ k: 'book', me: books().me }); } }, 1500);
setInterval(() => { if (net && life.pet !== undefined) net.sendAct({ k: 'pet', kind: (life.petMode || 'follow') === 'follow' ? life.pet : null, p: !!(myPet && myPet.wantPerch) }); }, 4000);
life.petMode = life.petMode || 'follow';
const PET_DOOR = () => NH_PET;
function petGoHome() { if (!life.pet || !myPet) return; const P = PETS[life.pet]; life.petMode = 'home'; life.petAtHome = false; myPet.perched = myPet.wantPerch = false; myPet.trip = null; saveLife(); net.sendAct({ k: 'pet', kind: null, go: 1 });
  if (inside) { life.petAtHome = true; return say(curHome && !hall && !guest ? P.name + ' stays here at home' : P.name + ' goes home by itself', 3200); } say(P.name + (myPet.fly ? ' takes off and flies home' : ' runs home along the street'), 3500); }
// on the way home: a bird climbs above the roofs and flies straight there; a dog or cat runs along the streets. True when it is there, or far out of sight
function petTrip(pet, dt, t) {
  const D = PET_DOOR(), p = pet.position, eye = state, away = Math.hypot(p.x - eye.x, p.z - eye.z); let T = pet.trip;
  if (!T) { T = pet.trip = { t: 0, v: 0, i: 0, w: pet.fly ? [] : TR.way(p.x, p.z, D.x, D.z) }; if (T.w.length) { let b = 0, bd = 1e9; T.w.forEach((q, i) => { const d = Math.hypot(q[0] - p.x, q[1] - p.z); if (d < bd) { bd = d; b = i; } }); T.i = b; if (Math.hypot(D.x - p.x, D.z - p.z) < 25) T.i = T.w.length; } T.w.push([D.x, D.z]); }
  T.t += dt; const q = pet.fly ? [D.x, D.z] : T.w[Math.min(T.i, T.w.length - 1)], dx = q[0] - p.x, dz = q[1] - p.z, d = Math.hypot(dx, dz), home = Math.hypot(D.x - p.x, D.z - p.z);
  if (home < 0.7 && p.y < 0.1) return true; if (away > (pet.fly ? 110 : 70) || T.t > 150) return true;
  if (!pet.fly && d < 1.2 && T.i < T.w.length - 1) { T.i++; return false; }
  const top = pet.fly ? 6.6 : 5.6, want = pet.fly ? (T.t < 0.5 ? 0.6 : Math.max(0, Math.min(top, home * 0.7))) : Math.min(top, home * 1.6 + 0.5); T.v += (want - T.v) * Math.min(1, dt * 2.2); const s = Math.min(d, T.v * dt); if (d > 0.01) { p.x += dx / d * s; p.z += dz / d * s; let r = Math.atan2(dx, dz) - pet.rotation.y; r = Math.atan2(Math.sin(r), Math.cos(r)); pet.rotation.y += r * Math.min(1, dt * (pet.fly ? 2.6 : 7)); }
  if (pet.fly) { const h = Math.min(9.5, home * 0.75); p.y += Math.max(-3.2 * dt, Math.min(2.6 * dt, h - p.y)); } else { collide(p, 0.2, BIG, BUILDINGS); p.y += (bridgeY(p.x, p.z) - p.y) * Math.min(1, dt * 8); }
  pet.update(dt, T.v > 0.3 || p.y > 0.2 ? 1 : 0, t); return false; }
// the pet waits where we told it to. It is never lost: the map shows it, one tap calls it, and after a long time alone it goes home by itself
const petSpot = () => { life.petMode = 'stay'; life.petSpot = { x: myPet.position.x, z: myPet.position.z, in: inside && curHome !== undefined && !guest && !hall ? curHome + 1 : 0, l: Date.now() }; saveLife(); };
function petWait(dt, t) { if (!life.petSpot || !Number.isFinite(life.petSpot.x)) petSpot(); const S = life.petSpot, name = PETS[life.pet].name, far = S.in ? inside !== true || S.in !== curHome + 1 : inside || Math.hypot(S.x - state.x, S.z - state.z) > 35;
  myPet.position.x = S.x; myPet.position.z = S.z; const gy = S.in ? 0 : bridgeY(S.x, S.z); myPet.position.y = myPet.position.y > gy ? Math.max(gy, myPet.position.y - dt * 1.5) : gy; myPet.visible = S.in ? inside && !guest && !hall && S.in === curHome + 1 : !inside; if (myPet.visible) myPet.update(dt, 0, t);
  if (!far) { S.l = Date.now(); return; } if (S.in) { life.petMode = 'home'; life.petAtHome = true; saveLife(); return; }
  if (!S.told && !inside) { S.told = 1; saveLife(); say(name + ' waits here for you. To call: More, then Pet.', 4500); }
  if (Date.now() - S.l > 20 * 60000) { life.petMode = 'home'; life.petAtHome = true; myPet.visible = false; saveLife(); say(name + ' waited a long time and went home. You will find it there.', 5000); } }
const petMark = () => { const S = life.petSpot; return life.pet && life.petMode === 'stay' && S && !S.in ? [{ k: 'pet', pet: 1, x: S.x, z: S.z, ico: '🐾', label: 'My ' + PETS[life.pet].name.toLowerCase() }] : []; };
function updateMyPet(dt, t) {
  if (!myPet) return; const mode = life.petMode || 'follow';
  if (hall) { myPet.visible = false; return; } if (mode === 'follow' && ((driving && !SEAT[driving]) || (cab && cab.riding()) || (passenger && partnerVehKind && !SEAT[partnerVehKind]))) { myPet.visible = false; myPet.position.set(state.x, 0, state.z); return; }   // in a car the pet sits inside with us
  if (mode === 'follow') { myPet.visible = true; petTimer(dt); petHint(dt); followPet(myPet, state, dt, t, true); return; }
  if (myPet.perched || myPet.wantPerch) { myPet.perched = myPet.wantPerch = false; } if (mode === 'stay') return petWait(dt, t);
  const D = PET_DOOR();
  if (!life.petAtHome) { myPet.visible = !inside; if (inside || petTrip(myPet, dt, t)) { life.petAtHome = true; myPet.trip = null; saveLife(); } return; }
  if (hall) { myPet.visible = false; return; }
  if (inside && !guest && curHome && !home.up) { const b = home.bounds; myPet.visible = true; const cx = (b.x0 + b.x1) / 2 + (b.x1 - b.x0) * 0.2, cz = (b.z0 + b.z1) / 2 + (b.z1 - b.z0) * 0.15, nx = cx + Math.sin(t * 0.25) * 1.6, nz = cz + Math.cos(t * 0.33) * 1.1;
    const dx = nx - myPet.position.x, dz = nz - myPet.position.z; if (Math.hypot(dx, dz) > 0.02) myPet.rotation.y = Math.atan2(dx, dz); myPet.position.set(nx, 0, nz); myPet.update(dt, 0.5, t); return; }
  if (!inside && Math.hypot(state.x - D.x, state.z - D.z) < 40) { myPet.visible = true; myPet.position.set(D.x, 0, D.z); myPet.update(dt, 0, t); } else myPet.visible = false;
}
function petMenu() {
  if (!life.pet || !myPet) return showDialog('You do not have a pet yet. Visit the Pet shop in the village.', [{ label: 'OK', cls: 'primary' }]);
  const name = PETS[life.pet].name, near = myPet.visible && Math.hypot(myPet.position.x - state.x, myPet.position.z - state.z) < 3.5, mode = life.petMode || 'follow';
  const btns = []; if (near) btns.push({ label: 'Pat', cls: 'primary', fn: () => ACTIONS.petpat() }, { label: 'Feed (' + life.petFood + ')', fn: () => ACTIONS.petfeed() });
  if (mode === 'follow' && SHOULDER(life.pet)) btns.push(myPet.wantPerch ? { label: 'Fly for a while', fn: () => setPerch(false, 90) } : { label: 'Sit on my shoulder', fn: () => setPerch(true, 240) });
  if (mode !== 'follow') btns.push({ label: near ? 'Take along with me' : 'Call to follow me', fn() { callPet(); } }); if (mode !== 'home') btns.push({ label: 'Go home', fn: petGoHome }); if (mode === 'follow' && near) btns.push({ label: 'Stay here', fn() { if (swim.in || boating) return say('Not on the water. Take it to the shore first.', 3000); petSpot(); say(name + ' will wait here', 3000); } });
  btns.push({ label: 'Close' });
  showDialog('Your ' + name + ' · happiness ' + Math.round(life.petHappy) + '%\n' + (mode === 'home' ? (life.petAtHome ? 'Waiting at home.' : 'On its way home.') : mode === 'stay' ? 'Waiting where you left it' + (inside || near ? '.' : ', ' + farText(Math.hypot(myPet.position.x - state.x, myPet.position.z - state.z)) + ' from here. It comes when you call.') : 'Following you.') + (near ? '' : '\nWalk close to pat or feed.'), btns);
}
function callPet() { if (!life.pet || !myPet) return say('You do not have a pet yet. Buy one at the Pet shop.', 3500); const D = PET_DOOR(); if ((life.petMode || 'follow') === 'home' && life.petAtHome && !inside && Math.hypot(state.x - D.x, state.z - D.z) > 40) return say('Your pet is at home. Go home to take it along.', 3500);
  if (life.petMode === 'home' && life.petAtHome && inside) myPet.position.set(state.x - 0.8, 0, state.z - 0.8); const far = life.petMode === 'stay' && Math.hypot(myPet.position.x - state.x, myPet.position.z - state.z) > 14; life.petMode = 'follow'; life.petSpot = null; life.petAtHome = false; myPet.visible = true; saveLife(); say(PETS[life.pet].name + (far ? (myPet.fly ? ' heard you and is flying to you' : ' heard you and comes running') : ' follows you again'), 3000); }
ACTIONS.petcall = () => { if (!life.pet || !myPet) return say('You do not have a pet yet. Buy one at the Pet shop.', 3500); callPet(); };
ACTIONS.petpat = () => { const name = PETS[life.pet].name; snd.sfx.pet(life.pet); life.petHappy = clamp(life.petHappy + 6, 0, 100); gain('fun', 6); gain('love', 1); spawn('heart', myPet.position.x, 0.9, myPet.position.z, 0.2, 1.4, 0.4); say(name + ' loves it'); saveLife(); };
function noPetFood() { const st = ZONES.find((z) => z.id === 's_pets'); showDialog('No pet food left.\n\nPet food is sold at the Pet shop, beside the Bus Station. ₹20 for 5 meals, open day and night.', [{ label: 'Guide me to the Pet shop', cls: 'primary', fn: () => setGuide({ name: 'Pet shop', x: st.spawn[0], z: st.spawn[1] }) }, { label: 'Later' }]); }
ACTIONS.petfeed = () => { if (life.petFood < 1) return noPetFood(); life.petFood--; life.petHappy = clamp(life.petHappy + 25, 0, 100); spawn('heart', myPet.position.x, 0.9, myPet.position.z, 0.2, 1.4, 0.4); say('Yum!'); saveLife(); };
window.__petMenu = petMenu; $('petBtn').onclick = () => petMenu(); window.__pet = () => myPet; window.__ppet = () => partnerPet;
ACTIONS.mypet = () => petMenu();
ACTIONS.mypet_old = () => {
  const name = PETS[life.pet].name;
  showDialog('Your ' + name + ' · happiness ' + Math.round(life.petHappy) + '%', [
    { label: 'Pat', cls: 'primary', fn() { snd.sfx.pet(life.pet); life.petHappy = clamp(life.petHappy + 6, 0, 100); gain('fun', 6); gain('love', 1); spawn('heart', myPet.position.x, 0.9, myPet.position.z, 0.2, 1.4, 0.4); say(name + ' loves it'); saveLife(); } },
    { label: 'Feed (' + life.petFood + ')', fn() { if (life.petFood < 1) return noPetFood(); life.petFood--; life.petHappy = clamp(life.petHappy + 25, 0, 100); spawn('heart', myPet.position.x, 0.9, myPet.position.z, 0.2, 1.4, 0.4); say('Yum!'); saveLife(); } },
    { label: 'Close' }]);
};

// ---------- farm (grows with real time, even when the app is closed) ----------
const plotGroups = FARM_PLOTS.map(p => { const g = new THREE.Group(); g.position.set(p.x, 0.2, p.z); g.userData.live = true; scene.add(g); return g; });
dressGarden(scene, 261, 88.25); const playPit = buildPlayPit(scene, 268, -76);
while (life.plots.length < FARM_PLOTS.length) life.plots.push(null);
const grown = (pl) => (Date.now() - pl.t0) + 0.5 * rainMs(villageMs(pl.t0), villageMs()) * DAY_MS / 864e5;   // rain waters the crops: 50% faster
const prog = (pl) => pl ? Math.min(1, grown(pl) / (CROPS[pl.crop].minutes * 60000)) : 0;
function updatePlots() {
  life.plots.forEach((pl, i) => {
    growBed(plotGroups[i], pl && CROPS[pl.crop] ? pl.crop : null, prog(pl), SOILS[i], isRain || (pl && !thirsty(pl)));
  });
}
setInterval(updatePlots, 2000); updatePlots();
const minsLeft = (pl) => Math.max(1, Math.ceil(CROPS[pl.crop].minutes - grown(pl) / 60000));
ACTIONS.plot = (o) => {
  const i = o.i, pl = life.plots[i];
  if (!pl) return showDialog('Empty field. What do you want to grow?', [
    ...Object.entries(CROPS).map(([k, c]) => ({ label: c.name + ' · ₹' + seedCost(c) + ' · ' + c.minutes + ' min', cls: 'primary', fn() { if (life.coins < seedCost(c)) return say('Not enough coins'); const cost = seedCost(c); if (life.coins < cost) return; startBusy('Planting ' + c.name.toLowerCase(), 4, { pose: 'squat', y: state.y, onEnd() { life.coins -= cost; life.plots[i] = { crop: k, t0: Date.now() }; updatePlots(); saveLife(); drawNeeds(); say(c.name + ' planted. Water it to help it grow faster', 3500); } }); } })),
    { label: 'Close' }]);
  const c = CROPS[pl.crop];
  if (prog(pl) >= 1) { if (bagCap() - bagCount() < c.yield) return say('You need ' + c.yield + ' free places in your bag to harvest.', 3500);
    return startBusy('Harvesting ' + c.name.toLowerCase(), 4, { pose: 'squat', y: state.y, onEnd() { life.plots[i] = null; trackGoal('harvest'); bagAdd(pl.crop, c.yield); gain('energy', -3); updatePlots(); saveLife(); drawNeeds(); say('Harvested ' + c.yield + ' ' + c.name.toLowerCase() + '. They are in your bag', 3500); } }); }
  const canWater = thirsty(pl);
  showDialog(c.name + ' is growing\n\nAbout ' + minsLeft(pl) + ' min left\n' + (canWater ? 'The soil is dry. Water helps it grow faster.' : 'The soil is moist.'), [canWater ? { label: '💧 Water the plants', cls: 'primary', fn() { const g = plotGroups[i].getWorldPosition(new THREE.Vector3()); state.ry = Math.atan2(g.x - state.x, g.z - state.z); startBusy('Watering', 5, { pose: 'sweep', prop: 'bucket', at: Math.hypot(g.x - state.x, g.z - state.z) > 0.5 ? [g.x, g.y + 0.12, g.z] : null, y: state.y, onEnd() { pl.w = (pl.w || 0) + 1; pl.t0 -= CROPS[pl.crop].minutes * 60000 * 0.2; gain('energy', -1); updatePlots(); saveLife(); say('The leaves lift their heads. It will be ready sooner.', 3000); } }); } } : { label: 'OK', cls: 'primary' }, { label: 'Pull out', fn() { life.plots[i] = null; updatePlots(); saveLife(); } }, ...(canWater ? [{ label: 'Close' }] : [])]);
};
// each crop can be watered twice: once when young, once when half grown
function thirsty(pl) { return pl && (pl.w || 0) < (prog(pl) >= 0.5 ? 2 : 1); }   // a function, because the beds are drawn before this line is reached
const seedCost = (c) => Math.max(1, Math.round(c.seed * (life.perk && life.perk.seed ? 0.5 : 1)));
function farmText() { const P = life.plots.slice(0, FARM_PLOTS.length), ready = P.filter((p) => p && prog(p) >= 1).length, dry = P.filter((p) => p && prog(p) < 1 && thirsty(p)).length, grow = P.filter((p) => p && prog(p) < 1).length; return ready ? ready + ' beds ready to harvest' : dry ? dry + ' beds need water' : grow ? grow + ' beds growing' : 'The beds are empty. Plant something'; }
setTimeout(() => { const n = life.plots.filter(p => p && prog(p) >= 1).length; if (n) say(n + ' crop' + (n > 1 ? 's are' : ' is') + ' ready to harvest at the farm!', 4000); }, 2500);

// ---------- neighbourhood: neighbours to chat with, traffic, vehicles ----------
function makeCar(kind, color, model) {
  if (Object.hasOwn(BRANDED, kind)) return BRANDED[kind](color);
  if (kind === 'bus') return makeBus(model || 'RAMNAD'); if (kind === 'auto') return makeAuto(color); if (kind === 'lorry') return makeLorry(color);
  if (kind === 'cycle') return makeCycle(color); if (kind === 'scooter') return makeScooter(color, model); if (kind === 'bike') return makeBike(color, model);
  return model ? makeTrafficCar(model) : makeHatch(color);
}
// on a cycle or scooter the rider sits in the open and can be seen
const SEAT = Object.fromEntries(Object.keys(VEHICLES).filter((k) => VEHICLES[k].base !== 'car').map((k) => [k, 1]));   // the two-wheelers
// who sits where, on both phones. The person's own body then finds the seat, the grips and the pedals (see ridePose in avatar3.js)
function sitOn(av, veh, role) { if (av.pose !== 'ride') av.setPose('ride'); av.setSeat(veh, role); const two = veh.userData.rig && veh.userData.rig.two; av.group.visible = true; av.group.position.set(veh.position.x, veh.position.y, veh.position.z); av.group.rotation.set(0, veh.rotation.y + (role === 'pillion' && two && av.sideways() ? Math.PI / 2 : 0), 0); }
function syncSeats() {
  const my = cab && cab.riding() ? cab.cur.v.car : null, pc = cabKind(partnerVehKind); if (my) sitOn(me, my, 'back0'); else if (driving && myVeh) sitOn(me, myVeh, 'driver'); else if (passenger && partnerVeh) sitOn(me, partnerVeh, pc ? 'back1' : 'pillion'); else if (me.seat) { me.setSeat(null); if (me.pose === 'ride') me.setPose(null); }
  if (partner) { if (my && partner.pose === 'ride') sitOn(partner, my, 'back1'); else if (partnerVeh && partnerVeh.visible) sitOn(partner, partnerVeh, pc ? 'back0' : 'driver'); else if (driving && myVeh && partner.pose === 'ride') sitOn(partner, myVeh, 'pillion'); else if (partner.seat) partner.setSeat(null); }
  for (const [v, on] of [[myVeh, driving], [partnerVeh, partnerVeh && partnerVeh.visible]]) { const g = v && v.userData.rig; if (g && g.two) { g.leg.visible = !on; if (!on) { v.rotation.z = -0.08; if (g.turn) g.turn.rotation.y = 0.35; } } }
}
const turnBar = (veh, a, dt) => { const g = veh && veh.userData.rig; if (!g) return; const q = g.turn || g.wheel, ax = g.turn ? 'y' : 'z', want = g.turn ? a * 0.5 : -a * 1.9; q.rotation[ax] += (want - q.rotation[ax]) * Math.min(1, dt * 8); };
// parked / driven own vehicle
let myVeh = null, myVehKind = null, driving = null, passenger = false, vSpeed = 0, partnerVeh = null, partnerVehKind = null;
const vehColor = () => life.rent ? life.rent.col : colorOf(life.veh);
function syncMyVeh() { if (myVehKind === life.veh) return; if (life.veh && !driving && BUILDINGS.some((b) => b.h > 1 && inBuilding(b, life.vehPark.x, life.vehPark.z, SEAT[life.veh] ? 0.12 : 0.6))) life.vehPark = { x: 245, z: 101, ry: Math.PI / 2 }; myVehKind = life.veh; if (myVeh) scene.remove(myVeh); myVeh = null; if (life.veh) { myVeh = makeCar(life.veh, vehColor()); scene.add(myVeh); const p = life.vehPark; myVeh.position.set(p.x, 0, p.z); myVeh.rotation.y = p.ry; } }
const cabKind = (k) => typeof k === 'string' && /^(auto|taxi|bus)-/.test(k);
let mateCol = null;
function setPartnerVeh(kind, on, col = null) {
  if (partnerVehKind !== kind || mateCol !== col) { partnerVehKind = kind; mateCol = col; if (partnerVeh) scene.remove(partnerVeh); partnerVeh = null; if (cabKind(kind)) { partnerVeh = kind.startsWith('bus') ? makeCar('bus', 0xffffff, 'RAMNAD') : kind.startsWith('taxi') ? makeCar('car', 0xffffff, 'taxi') : makeCar('auto', +kind.split('-')[1] || 0xf0c419); if (partnerVeh.userData.guest) partnerVeh.userData.guest.visible = false; scene.add(partnerVeh); } else if (kind && Object.hasOwn(VEHICLES, kind)) { partnerVeh = makeCar(kind, col ?? VEHICLES[kind].color); scene.add(partnerVeh); } }
  if (partnerVeh) partnerVeh.visible = !!on; if (partner) { partner.group.visible = true; if (on) partner.setPose('ride'); else if (partner.pose === 'ride') partner.setPose(null); } if (!on && passenger && !(cab && cab.riding())) stopRide();
}
let wheelAt = 0, passengerSeat = false, dt0 = 0.016;
function startDrive() { if (!myVeh || driving || inside) return; setLock(false); driving = life.veh; vSpeed = wheelAt = 0; state.x = myVeh.position.x; state.z = myVeh.position.z; state.ry = myVeh.rotation.y; me.setPose('ride'); dist = SEAT[driving] ? 6 : 9; net.sendAct({ k: 'pose', p: 'ride', y: 0 }); net.sendAct({ k: 'veh', on: true, kind: life.veh, col: vehColor() }); say('Stick: up = go, down = back, sideways = steer. Or tap the wheel and choose a place.', 4500); }
// ---- renting: a neighbour's parked scooter or motorbike for a while. Our own vehicle waits where we left it ----
const HIRE = { min: 20, cost: { scooter: 10, bike: 14 } };
const rentNear = () => !life.rent && VILLAGE.bikes.find((b) => !b.away && Math.hypot(b[0] - state.x, b[1] - state.z) < 1.9);
ACTIONS.taketask = () => { restEnd(); restTick(); };
ACTIONS.climb = () => climbOver();
ACTIONS.pickup = (o) => { state.ry = Math.atan2(o.d.x - state.x, o.d.z - state.z); startBusy('Picking up', 1.4, { pose: 'squat', onEnd() { if (o.d.mate) return ground.ask(o.d) ? 0 : say('You cannot carry more. You have ' + bagCount() + ' of ' + bagCap() + '.', 3000); const n = ground.pick(o.d); if (!n) return say('You cannot carry more. You have ' + bagCount() + ' of ' + bagCap() + '.', 3000); profile.outfit.nb = packOn() ? 0 : 1; saveLife(); drawNeeds(); } }); };
ACTIONS.rent = (o) => { const b = o.b, k = bikeKind(b[3]), c = HIRE.cost[k.kind], n = VEHICLES[k.kind].word; showDialog('🛵 A neighbour\'s ' + n + '\n\n"You may take it. ₹' + c + ' for ' + HIRE.min + ' minutes. Bring it back safe!"\nCoins: ' + Math.round(life.coins) + (life.veh ? '\n\nYour own ' + VEHICLES[life.veh].word + ' stays where it is.' : ''), [{ label: 'Rent it · ₹' + c, cls: 'primary', fn() { if (life.coins < c) return say('Not enough coins', 2500); if (b.away || life.rent) return; life.coins -= c; life.rent = { kind: k.kind, col: k.color, i: VILLAGE.bikes.indexOf(b), until: Date.now() + HIRE.min * 60000, own: life.veh || null, park: life.vehPark }; life.veh = k.kind; life.vehPark = { x: b[0], z: b[1], ry: b[2] }; b.away = 1; VILLAGE.parked.again(); myVehKind = null; syncMyVeh(); saveLife(); drawNeeds(); startDrive(); } }, { label: 'No, thank you' }]); };
function rentBack(t) { const r = life.rent; if (!r) return; if (driving) stopDrive(); life.rent = null; life.veh = r.own; if (r.park) life.vehPark = r.park; const b = VILLAGE.bikes[r.i]; if (b) { b.away = 0; VILLAGE.parked.again(); } myVehKind = null; if (life.veh) syncMyVeh(); else if (myVeh) { scene.remove(myVeh); myVeh = null; } saveLife(); if (t) say(t, 4500); }
function rentAsk() { const r = life.rent, m = Math.ceil((r.until - Date.now()) / 60000), b = VILLAGE.bikes[r.i]; if (m <= 0) return rentBack('The time is over. The owner came and took it home. Thank you!'); showDialog('🛵 The rented ' + VEHICLES[r.kind].word + '\n\nStill ' + m + ' minutes. Are you finished with it?', [{ label: 'Give it back', cls: 'primary', fn: () => rentBack(b && Math.hypot(b[0] - state.x, b[1] - state.z) < 25 ? 'Given back. "Come again any time!"' : 'The owner will collect it from here. Thank you!') }, { label: 'I still need it' }]); }
rentBack();   // a rental never lasts longer than one visit to the game
setInterval(() => { if (life.rent && !driving && Date.now() > life.rent.until) rentBack('The time is over. The owner took the ' + VEHICLES[life.rent.kind].word + ' home. Thank you!'); }, 5000);
// ---- auto-drive: our own vehicle takes the road by itself, among the other traffic. A push on the stick and we drive again ----
const AUTO = { c: null, p: null, armed: 0 };
const placeList = (spawn) => ZONES.filter((z) => z.name && (spawn || z.id !== 'home')).map((z) => ({ name: z.name, x: spawn ? z.spawn[0] : z.x, z: spawn ? z.spawn[1] : z.z })).concat(spawn ? [] : [{ name: 'Our home', x: NEWHOME.x, z: NEWHOME.z }]);
const awayNote = (p) => { const d = Math.hypot(p.x - state.x, p.z - state.z); return d < 12 ? 'here' : farText(d * 1.2); };
function placeMenu(title, go) { setLock(false); picker.open({ title, places: placeList(), first: guide && !guide.dynamic && Math.hypot(guide.x - state.x, guide.z - state.z) > 25 ? [{ name: guide.name, x: guide.x, z: guide.z, main: true, icon: '🧭' }] : [], note: awayNote, go }); }
function autoGo(p) { if (!driving) { startDrive(); if (!driving) return; } autoOff(); const k = TR.kerb(state.x, state.z), V = VEHICLES[driving], [hl, hw] = VEH_HALF[driving] || VEH_HALF.car; let clear = k.d < 26; for (let i = 1; clear && i < 14; i++) { const x = state.x + (k.x - state.x) * i / 14, z = state.z + (k.z - state.z) * i / 14; if (BUILDINGS.some((b) => b.h > 0.4 && inBuilding(b, x, z, hw))) clear = false; }
  if (!clear) return say('Drive to a road first, then I can find the way from there.', 4000);
  const c = TR.join(myVeh, { x: state.x, z: state.z, ry: state.ry, len: hl * 2, wid: hw * 2, sp: V.auto }); if (!TR.drive(c, p.x, p.z, V.auto)) { TR.quit(c); return say('No road goes to that place.', 3000); }
  setLock(false); AUTO.c = c; AUTO.p = p; AUTO.armed = 0; AUTO.still = 0; AUTO.ax = c.x; AUTO.az = c.z; if (guide && !guide.dynamic) clearGuide(); say('Driving to ' + p.name + '. Push the stick to drive yourself.', 4500); }
function autoOff(t) { const c = AUTO.c; if (!c) return; AUTO.c = null; TR.quit(c); vSpeed = Math.min(vSpeed, c.v); wheelAt = 0; myVeh.rotation.x = 0; if (t) say(t, 3000); }
// standing for long: first look for the way again from here, then give the handlebar back. It never waits for ever
function autoStep(dt, jx, jy) { { const q = AUTO.c, s0 = AUTO.still || 0; if (Math.hypot(q.x - AUTO.ax, q.z - AUTO.az) > 3) { AUTO.still = 0; AUTO.ax = q.x; AUTO.az = q.z; } else AUTO.still = s0 + dt; if (s0 < 14 && AUTO.still >= 14) { TR.quit(q); const V = VEHICLES[driving], n = TR.join(myVeh, { x: state.x, z: state.z, ry: state.ry, len: q.len, wid: q.wid, sp: V.auto }); if (TR.drive(n, AUTO.p.x, AUTO.p.z, V.auto)) AUTO.c = n; else { TR.quit(n); AUTO.c = null; return say('No road goes on from here. Please drive a little.', 4000); } } else if (AUTO.still > 32) return autoOff('The road is blocked. Please drive around it.'); }
  const c = AUTO.c, push = Math.hypot(jx, jy) > 0.35; if (!push) AUTO.armed = 1; else if (AUTO.armed) return autoOff('You are driving now');
  const r0 = myVeh.rotation.y; updateTraffic(dt); state.x = c.x; state.z = c.z; state.ry = myVeh.rotation.y; vSpeed = c.v; me.group.rotation.y = state.ry; const rate = dt > 0 ? Math.atan2(Math.sin(state.ry - r0), Math.cos(state.ry - r0)) / dt : 0; if (SEAT[driving]) myVeh.rotation.z += ((c.v < 0.35 ? -0.07 : Math.max(-0.2, Math.min(0.2, -rate * c.v * 0.05))) - myVeh.rotation.z) * Math.min(1, dt * 6); turnBar(myVeh, Math.max(-1, Math.min(1, rate)), dt);
  let dr = state.ry + Math.PI - yaw; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); yaw += dr * Math.min(1, dt * 1.8);
  if (c.there) { const p = AUTO.p; autoOff(); vSpeed = 0; const d = Math.hypot(p.x - state.x, p.z - state.z); say('We are at ' + p.name + '.' + (d > 12 ? ' Park here and walk the last bit.' : ''), 4000); if (d > 9) setGuide({ name: p.name, x: p.x, z: p.z, quiet: true }); } }
$('autoBtn').onclick = () => { if (!driving) return; if (AUTO.c) return autoOff('You are driving now'); placeMenu('Where to? The ' + VEHICLES[driving].word + ' drives by itself', autoGo); };
function stopDrive() { if (!driving) return; autoOff(); const rx = Math.cos(state.ry), rz = -Math.sin(state.ry); life.vehPark = { x: state.x, z: state.z, ry: state.ry }; const off = SEAT[driving] ? 0.95 : -1.7; driving = null; vSpeed = 0; me.setPose(null); dist = 6.5; { const fx = Math.sin(state.ry), fz = Math.cos(state.ry), ok = ([x, z]) => [0.35, 0.7, 1].every((f) => !BUILDINGS.some((b) => inBuilding(b, state.x + x * f, state.z + z * f, 0.28))), at = [[rx * off, rz * off], [-rx * off, -rz * off], [-fx * 1.7, -fz * 1.7], [fx * 1.7, fz * 1.7]].find(ok) || [rx * off, rz * off]; state.x += at[0]; state.z += at[1]; } net.sendAct({ k: 'veh', on: false, kind: life.veh, col: vehColor() }); net.sendAct({ k: 'pose', p: null }); saveLife(); if (life.rent) setTimeout(() => { if (life.rent && !driving && $('dlg').classList.contains('hidden')) rentAsk(); }, 500); }
// a two-wheeler is slim: front wheel, middle and back wheel each find their own room, so it fits through lanes and garden gates. A wall turns it gently along itself
const SLIM = 0.34, GRAVES = [LANDMARKS.graveSW, LANDMARKS.graveMid, LANDMARKS.graveNE];
function slimCollide() { let hit = 0; for (let n = 0; n < 2; n++) { let turn = 0; for (const o of [0.6, -0.6, 0]) { const s = Math.sin(state.ry), c = Math.cos(state.ry), p = { x: state.x + s * o, z: state.z + c * o }, x = p.x, z = p.z; collide(p, SLIM, BIG, BUILDINGS); circleCollide(p, SLIM); for (const g of GRAVES) pushBox(p, 0.2, g.x, g.z, g.ry, g.hd, g.hw); const dx = p.x - x, dz = p.z - z, m = Math.hypot(dx, dz); if (m < 1e-5) continue; const k = m > 0.5 ? 0.5 / m : 1; hit = Math.max(hit, m); state.x += dx * k; state.z += dz * k; if (o) turn += (dx * c - dz * s) * k / o; } if (!turn) break; state.ry += Math.max(-0.06, Math.min(0.06, turn * 0.5)); } return hit; }
const slimFree = (x, z, ry) => [0.6, 0, -0.6].every((o) => { const px = x + Math.sin(ry) * o, pz = z + Math.cos(ry) * o; return !BUILDINGS.some((b) => inBuilding(b, px, pz, 0.2)); });
function updateDriving(dt, jx, jy) {
  const V = VEHICLES[driving], lx = state.x, lz = state.z, raw = Math.max(0, (Math.abs(jx) - 0.12) / 0.88), want = Math.sign(jx) * Math.pow(raw, 1.3);
  // the wheel turns in gently and comes back a little quicker; small movements of the thumb stay small
  wheelAt += (want - wheelAt) * (1 - Math.exp(-(Math.abs(want) < Math.abs(wheelAt) ? 7 : 4) * dt)); const hard = Math.pow(Math.abs(wheelAt), 1.3);
  // hard steering takes the speed down, as everybody does before a corner
  const go = Math.min(1, Math.hypot(jy, raw * 0.8)), top = V.vmax * (1 - hard) + Math.min(V.vmax, V.corner) * hard, target = jy > 0.1 ? Math.min(go * V.vmax, top) : jy < -0.1 ? jy * 4 : 0;
  vSpeed += Math.sign(target - vSpeed) * Math.min(Math.abs(target - vSpeed), (target === 0 || (target > 0 && vSpeed > target) ? 8 : V.accel) * dt);
  // the curve: never tighter than the vehicle can turn, and wide when it is fast
  const spd = Math.abs(vSpeed), tight = SEAT[driving] ? V.radius + (1.15 - V.radius) * Math.max(0, Math.min(1, (4.5 - spd) / 3)) : V.radius, rate = wheelAt * Math.min(spd / tight, V.grip / Math.max(spd, 0.5)); state.ry -= rate * Math.sign(vSpeed || 1) * dt;
  state.x += Math.sin(state.ry) * vSpeed * dt; state.z += Math.cos(state.ry) * vSpeed * dt;
  landStep(state, lx, lz);
  if (SEAT[driving]) { const hit = slimCollide(); if (Math.max(0, VILLAGE.groundY(state.x, state.z)) > 0.3) { state.x = lx; state.z = lz; } landStep(state, lx, lz); const go2 = ((state.x - lx) * Math.sin(state.ry) + (state.z - lz) * Math.cos(state.ry)) / Math.max(dt, 1e-3); if (hit > 1e-4) vSpeed = Math.sign(vSpeed) * Math.min(Math.abs(vSpeed), Math.max(0.5, Math.abs(go2) + 0.4)); }   // along a wall we go on slowly, against it we stop
  else { const before = { x: state.x, z: state.z }; collide(state, 1.2, BIG, BUILDINGS); circleCollide(state, 1.3); landStep(state, lx, lz); if (Math.hypot(before.x - state.x, before.z - state.z) > 0.05) vSpeed *= 0.4; if (Math.abs(vSpeed) > 0.4 && Math.hypot(state.x - lx, state.z - lz) < Math.abs(vSpeed) * dt * 0.2) { state.x = lx; state.z = lz; vSpeed *= 0.5; } }
  myVeh.position.set(state.x, bridgeY(state.x, state.z) || 0, state.z); myVeh.rotation.y = state.ry; me.group.rotation.y = state.ry; if (myVeh.userData.spin) myVeh.userData.spin(vSpeed * dt); { const lean = SEAT[driving] ? (Math.abs(vSpeed) < 0.35 ? -0.07 : Math.max(-0.26, Math.min(0.26, rate * spd * 0.055))) : 0; myVeh.rotation.z += (lean - myVeh.rotation.z) * Math.min(1, dt * 6); turnBar(myVeh, -wheelAt * (1 - 0.55 * Math.min(1, Math.abs(vSpeed) / 10)), dt); }
  let dr = state.ry + Math.PI - yaw; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); yaw += dr * Math.min(1, dt * 2.5);
}
// passenger: ride in the partner's vehicle
function startRide() { if (!partnerTarget) return; passenger = true; passengerSeat = true; me.setPose('ride'); state.y = 0; net.sendAct({ k: 'pose', p: 'ride', y: 0 }); say('Riding along'); }
function stopRide() { if (!passenger) return; passenger = false; passengerSeat = false; me.group.visible = true; me.setPose(null); state.y = 0; net.sendAct({ k: 'pose', p: null }); if (partnerTarget) { state.x += 2.2 * Math.cos(partnerTarget.ry); state.z -= 2.2 * Math.sin(partnerTarget.ry); } }
// the partner's vehicle glides between the positions that arrive over the net (softened twice, so the steps cannot be seen)
const moved = { cab: false, mate: false };
function movePartnerVeh(dt) {
  if (partnerVeh && partnerVeh.visible && partner && partnerTarget) { const v = partnerVeh, far = Math.hypot(partnerTarget.x - v.position.x, partnerTarget.z - v.position.z), k = far > 12 ? 1 : 1 - Math.exp(-14 * dt), q = v.userData.soft || (v.userData.soft = { x: v.position.x, z: v.position.z }); q.x += (partnerTarget.x - q.x) * k; q.z += (partnerTarget.z - q.z) * k; q.ry = partnerTarget.ry; const ox = v.position.x, oz = v.position.z, ry0 = v.rotation.y; v.position.set(ox + (q.x - ox) * k, 0, oz + (q.z - oz) * k); v.position.y = bridgeY(v.position.x, v.position.z) || 0; let dr = q.ry - v.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); v.rotation.y += dr * k; const m = Math.hypot(v.position.x - ox, v.position.z - oz), fw = (v.position.x - ox) * Math.sin(v.rotation.y) + (v.position.z - oz) * Math.cos(v.rotation.y);
    if (m < 3) v.userData.spin(fw); const rate = dt > 0 ? (v.rotation.y - ry0) / dt : 0; turnBar(v, Math.max(-1, Math.min(1, rate)), dt); if (SEAT[partnerVehKind]) v.rotation.z += ((m / Math.max(dt, 0.001) < 0.35 ? -0.07 : Math.max(-0.17, Math.min(0.17, -rate * 0.12))) - v.rotation.z) * Math.min(1, dt * 6); }
}
// ---- the camera behind a vehicle: tied to the vehicle, and near houses it rises gently above them instead of jumping back and forth ----
const RC = { on: false, off: new THREE.Vector3(), want: new THREE.Vector3(), up: 0, hold: 0, x: 0, z: 0, vx: 0, vz: 0 };
// under an open roof, or with such a roof between us and the camera, the camera stays below it
function roofAt(a) { return (VILLAGE.shelters || []).find((q) => { if (Math.hypot(q.x - state.x, q.z - state.z) > 14) return false; const c = Math.cos(q.ry), s = Math.sin(q.ry); for (const k of [0, 1, 2, 3, 4]) { const x = state.x + Math.sin(a) * k - q.x, z = state.z + Math.cos(a) * k - q.z; if (Math.abs(x * c - z * s) < q.w && Math.abs(x * s + z * c) < q.d) return true; } return false; }); }
function rideCam(dt) {
  if (!RC.on) { RC.on = true; RC.off.copy(camera.position).sub(RC.want.set(state.x, 0, state.z)); if (RC.off.length() > 25) RC.off.set(Math.sin(yaw) * 6, 4, Math.cos(yaw) * 6); RC.up = 0; RC.hold = 0; RC.t = 0; RC.free = 0; RC.vx = RC.vz = 0; RC.x = state.x; RC.z = state.z; }
  if (dt > 0) { const k = 1 - Math.exp(-4 * dt); RC.vx += ((state.x - RC.x) / dt - RC.vx) * k; RC.vz += ((state.z - RC.z) / dt - RC.vz) * k; } RC.x = state.x; RC.z = state.z;
  // after a drag the view comes back behind the vehicle by itself
  RC.free = camId === null ? (RC.free || 0) + dt : 0; if (RC.free > 1.5 && Math.hypot(RC.vx, RC.vz) > 0.8 || (RC.free > 0.2 && RC.t < 2.5)) pitch += (0.38 - pitch) * (1 - Math.exp(-1.6 * dt)); RC.t += dt;
  const at = (u) => { const a = pitch + Math.max(0, 0.82 - pitch) * u, h = Math.cos(a) * dist; return [Math.sin(yaw) * h, 1.6 + Math.sin(a) * dist, Math.cos(yaw) * h]; };
  // no wall may stand between us and the camera. It comes closer behind us first, rises only a little, and looks down more steeply only when there is no other way
  const slim = driving ? SEAT[driving] : passenger && SEAT[partnerVehKind], least = Math.min(dist, slim ? 2.7 : 4.4), S = Math.hypot(RC.vx, RC.vz), near = BUILDINGS.filter((b) => b.h > 1.7 && inBuilding(b, state.x, state.z, dist + 1 + S * 0.6));
  const clear = (u, s = 0) => { if (!near.length) return 1; const [x, y, z] = at(u), n = Math.ceil(dist / 0.3), ox = state.x + RC.vx * s, oz = state.z + RC.vz * s; for (let i = 2; i <= n; i++) { const f = i / n, h = 1.6 + (y - 1.6) * f; if (near.some((b) => h < b.h + 0.35 && inBuilding(b, ox + x * f, oz + z * f, 0.3))) return f; } return 1; };
  let need = 0, best = -1e9; for (const u of [0, 0.3, 0.6, 1]) { const f = Math.min(clear(u), clear(u, 0.3), clear(u, 0.6)) * dist, v = Math.min(f, 5) - u * 1.6 - (f < least ? 3 : 0) + (u === RC.want1 ? 0.4 : 0); if (v > best) { best = v; need = u; } if (!u && f >= Math.min(dist, 5)) break; } RC.want1 = need;
  if (need >= RC.up - 0.01) { RC.hold = 0.9; RC.up += (need - RC.up) * (1 - Math.exp(-3.2 * dt)); } else if ((RC.hold -= dt) < 0) RC.up += (need - RC.up) * (1 - Math.exp(-1.6 * dt));
  { const f = Math.min(clear(RC.up), clear(RC.up, 0.3)), k = f < 1 ? Math.max(least / dist, f - 0.35 / dist) : 1; if (RC.k === undefined) RC.k = 1; if (k < RC.k - 0.01) RC.kh = 0.7; else RC.kh = (RC.kh || 0) - dt; if (k < RC.k || RC.kh <= 0) RC.k += (k - RC.k) * (1 - Math.exp(-(k < RC.k ? 7 : 1.4) * dt)); }
  const roofR = roofAt(yaw), [x, y0, z] = at(RC.up), y = Math.min(roofR ? roofR.y : 99, 1.6 + (y0 - 1.6) * RC.k); RC.off.lerp(RC.want.set(x * RC.k, y, z * RC.k), 1 - Math.exp(-7 * dt)); camera.position.set(state.x + RC.off.x, RC.off.y, state.z + RC.off.z); camTarget.set(state.x, 1.4, state.z); camera.lookAt(camTarget);
}
window.__sheets = settleGround(scene);
// street lamps, shop fronts and lit doorways that really light what is near them
const MOONUP = new THREE.Color(0x9db2ee), MOONLOW = new THREE.Color(0x5a6078);
const nightLight = createNightLight({ scene, buildings: BUILDINGS, inBuilding, lights: [...VILLAGE.lamps.map(([x, z, th]) => ({ x: x + Math.cos(th) * 1.15, z: z - Math.sin(th) * 1.15, r: 11, i: 0.8, ch: 0, y: 5.05 })), ...(VILLAGE.lit || []).map((l) => ({ x: l.x, z: l.z, r: 7.5, i: 0.8, ch: 1 })), ...Object.entries(VILLAGE.lm).filter(([k]) => !/grave|kabr/i.test(k)).map(([, l]) => ({ x: l.spot[0], z: l.spot[1], r: 7, i: 0.55, ch: 2 })), ...NEIGHBORS.map((n) => ({ x: n.door.x, z: n.door.z, r: 5, i: 0.55, ch: 2 })), { x: NEWHOME.x + 6.4, z: NEWHOME.z, r: 8, i: 0.75, ch: 2 }, { x: HOME_POS.x, z: HOME_POS.z, r: 11, i: 0.6, ch: 2 }, ...VILLAGE.floods.map((f) => ({ x: f.lx, z: f.lz, r: 13, i: 0.75, ch: 1, y: f.y, at: [f.hx, f.y, f.hz] }))] }); window.__night = nightLight;
const LOOKV = new THREE.Vector3(); const farCull = createFarCull(scene, camera, () => renderer.domElement.height); window.__cull = farCull; const thin = createThin(scene, camera); window.__thin = thin; const warm = createWarm(renderer, scene, camera, () => [homes[1].group, homes[0].group, me && me.group, partner && partner.group, myPet]); renderer.setOpaqueSort(drawOrder); lampsEven = evenLamps(scene); window.__warm = warm; window.__rd = [renderer, scene, camera];
const sunShade = createShade({ sun: lights.sun, scene, renderer }); window.__shade = sunShade;
document.querySelectorAll('#shSw button').forEach((b, i, all) => { const mark = () => all.forEach((q) => q.classList.toggle('on', +q.dataset.s === sunShade.level)); mark(); b.onclick = () => { sunShade.set(+b.dataset.s); mark(); }; });
// ---- the camera behind us on foot: it goes exactly with us, so a late picture on the phone cannot shake the view; near a house it comes closer softly ----
const WC = window.__wc = { t: 0, off: new THREE.Vector3(), cp: new THREE.Vector3(), d: 0, hold: 0, x: 0, z: 0, up: 0, want: 0, near: [] };
// something small is worth a look (the catch on the line, the sandcastle): the camera comes nearer and looks at it, then goes back
const FOC = { on: 0, k: 0, d: 3.2, p: new THREE.Vector3() }; function focusOn(p, d, side = 0.6) { FOC.on = 0.4; FOC.d = d; if (FOC.k < 0.02) FOC.p.copy(p); else FOC.p.lerp(p, 0.12); const q = Math.atan2(Math.sin(yaw - state.ry - Math.PI), Math.cos(yaw - state.ry - Math.PI)); if (Math.abs(q) < side) yaw += (q < 0 ? -1 : 1) * Math.min(0.03, (side - Math.abs(q)) * 0.08); }
const mirrors = createMirrors(renderer, scene, camera, { low: () => /low|eco/.test(localStorage.getItem('namma.gfx')), hide: () => [me && me.tag, partner && partner.tag] }); window.__mirrors = mirrors;
// standing before a mirror: the camera comes in over the shoulder, a little to the side, so that our own head does not hide our face in the glass. Turning the view by hand ends it
const MIR = { t: 0, k: 0, y: 0, s: 1, p: new THREE.Vector3(), l: new THREE.Vector3(), a: new THREE.Vector3() };
function mirrorCam(dt, turn, B) { const M = moveMag < 0.05 && !placing && !PIC.on && !(fridge && fridge.on) && (!busy || /^(Washing hands|Getting ready)/.test(busy.name)) && mirrors.before(state, 1.5); let q = M ? Math.atan2(Math.sin(state.ry - M.ry), Math.cos(state.ry - M.ry)) : 9; if (Math.abs(q) > 0.8 || (FC.on && MIR.k < 0.05 && (camera.position.x - state.x) * Math.sin(M.ry) + (camera.position.z - state.z) * Math.cos(M.ry) > -0.35)) MIR.t = 0; else if (!MIR.t) { MIR.t = 0.001; MIR.y = turn; } else if (Math.abs(turn - MIR.y) > 0.12) MIR.t = 0.002; else MIR.t += dt;
  const on = MIR.t > 0.35; if (on) { const bx = -Math.sin(M.ry), bz = -Math.cos(M.ry), rx = M.X[0], rz = M.X[1]; if (MIR.k < 0.05) MIR.s = Math.abs(M.side) > 0.05 ? -Math.sign(M.side) : (rx * (camera.position.x - state.x) + rz * (camera.position.z - state.z) >= 0 ? 1 : -1); let x = state.x + bx * 1.45 + rx * MIR.s * 0.66, z = state.z + bz * 1.45 + rz * MIR.s * 0.66; if (B) { x = clamp(x, B.x0 + 0.15, B.x1 - 0.15); z = clamp(z, B.z0 + 0.15, B.z1 - 0.15); } MIR.p.set(x, 1.72, z); MIR.l.set(M.x, Math.min(1.5, M.y + 0.2), M.z); }
  MIR.k += ((on ? 1 : 0) - MIR.k) * (1 - Math.exp((on ? -4 : -7) * dt)); if (MIR.k < 0.004) { MIR.k = 0; return; } if (me.tag && MIR.k > 0.3) me.tag.visible = false; camera.getWorldDirection(MIR.a).multiplyScalar(2.5).add(camera.position).lerp(MIR.l, MIR.k); camera.position.lerp(MIR.p, MIR.k); camera.lookAt(MIR.a); }
function walkCam(dt) {
  FOC.on = Math.max(0, FOC.on - dt); FOC.k += ((FOC.on > 0 ? 1 : 0) - FOC.k) * (1 - Math.exp(-3 * dt)); if (!FOC.on && FOC.k < 0.004) FOC.k = 0;
  const upY = nh.zone ? (busy ? 3.42 : state.y) : 0, full = nh.zone ? Math.min(dist, 6.5) : dist + (Math.min(dist, FOC.d) - dist) * FOC.k, cp = WC.cp, now = performance.now(); let cy = Math.cos(pitch), sy = Math.sin(pitch); const tilt = (u) => { const q = Math.min(1.25, pitch + u); cy = Math.cos(q); sy = Math.sin(q); };
  const roofed = nh.zone ? null : roofAt(yaw);
  const at = (dd) => { cp.set(state.x + Math.sin(yaw) * cy * dd, 1.6 + upY + sy * dd, state.z + Math.cos(yaw) * cy * dd); if (nh.zone) nh.under(cp); else if (roofed) cp.y = Math.min(cp.y, roofed.y); return cp; };
  if (!WC.last || WC.last.distanceTo(camera.position) > 0.3) {   // another camera was used in between: glide back from there
    WC.off.set(camera.position.x - state.x, camera.position.y, camera.position.z - state.z); WC.d = full; if (WC.off.length() > 40) { at(full); WC.off.set(cp.x - state.x, cp.y, cp.z - state.z); } }
  else { const mx = state.x - WC.x, mz = state.z - WC.z, m = Math.hypot(mx, mz); if (m > Math.max(0.4, 14 * dt) && m < 40) { WC.off.x -= mx; WC.off.z -= mz; } }   // sitting down or standing up: glide there
  const jump = !busy && (WC.init === undefined || Math.hypot(state.x - WC.x, state.z - WC.z) > 6); WC.init = 1; WC.t = now; WC.x = state.x; WC.z = state.z;
  let free = full; if (nh.zone) { for (; free > 1.2; free -= 0.25) { at(free); if (!BUILDINGS.some((b) => cp.y < b.h + 0.4 && inBuilding(b, cp.x, cp.z, 0.4))) break; } }
  else {   // the whole line from us to the camera must be open: no wall between, and no roof filling the picture. Close to a wall the camera rises a little instead of coming right up to our back
    const R = full + 1, near = WC.near; near.length = 0; for (const b of BUILDINGS) if (b.h > 1.7 && inBuilding(b, state.x, state.z, R)) near.push(b); for (const b of VILLAGE.slabs || []) if (inBuilding(b, state.x, state.z, R)) near.push(b);
    const open = () => { for (let dd = 0.5; dd <= full; dd += 0.25) { at(dd); if (near.some((b) => b.lo ? cp.y > b.lo && cp.y < b.hi && inBuilding(b, cp.x, cp.z, 0.15) : (cp.y < b.h + 0.4 && inBuilding(b, cp.x, cp.z, 0.3)) || (b.h > 4 && cp.y > b.h - 2.9 && cp.y < b.h - 0.5 && inBuilding(b, cp.x, cp.z, 0.95)))) return Math.max(1.3, dd - 0.3); } return full; };
    // just arrived in a narrow street: look along it, not into the wall behind us
    if (jump) { WC.up = WC.want = 0; } if (jump && near.length && camId === null) { tilt(0); if (open() < 3.2) { const y0 = yaw; let b = -9, by = y0; for (let k = 0; k < 16; k++) { const o = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 8; yaw = y0 + o; const v = open() - Math.abs(o) * 0.35; if (v > b + 0.05) { b = v; by = yaw; } } yaw = by; WC.turn = by - y0; WC.d = Math.min(full, open()); at(WC.d); WC.off.set(cp.x - state.x, cp.y, cp.z - state.z); } }
    if (near.length) { let best = -9, pick = 0; for (const u of [0, 0.2, 0.4, 0.6, 0.8]) { tilt(u); const f = open(), v = Math.min(f, 5) - u * 4 - (f < 2.2 ? 1.6 : 0) + (u === WC.want ? 0.35 : 0); if (v > best) { best = v; pick = u; } if (!u && f >= Math.min(full, 5)) break; } if (pick !== WC.want && ((WC.wt = (WC.wt || 0) + dt) > (pick > WC.want ? 0.18 : 0.7))) { WC.want = pick; WC.wt = 0; } else if (pick === WC.want) WC.wt = 0; } else WC.want = 0;
    WC.up += (WC.want - WC.up) * (1 - Math.exp(-3.2 * dt)); if (WC.up < 0.002 && !WC.want) WC.up = 0; tilt(WC.up); if (near.length) free = open(); }
  if (free < WC.d - 0.01) { WC.hold = 0.5; WC.d += (free - WC.d) * (1 - Math.exp(-9 * dt)); } else if ((WC.hold -= dt) <= 0 || full < WC.d) WC.d += (free - WC.d) * (1 - Math.exp(-2.6 * dt));
  at(WC.d); cp.x -= state.x; cp.z -= state.z; WC.off.lerp(cp, 1 - Math.exp(-11 * dt)); if (!upY && isWater(state.x + WC.off.x, state.z + WC.off.z)) { const h = heightAt(state.x + WC.off.x, state.z + WC.off.z) + 0.75; if (WC.off.y < h) WC.off.y = h; }   // never so low that a wave is cut open
  camera.position.set(state.x + WC.off.x, WC.off.y, state.z + WC.off.z); (WC.last || (WC.last = new THREE.Vector3())).copy(camera.position); camTarget.set(state.x, 1.4 + upY, state.z); if (FOC.k && !nh.zone) camTarget.lerp(FOC.p, 0.72 * FOC.k); camera.lookAt(camTarget);
}
// the nearest thing the camera draws: further off in the open, so that water, sand and road far away stay apart and do not flicker
function camNear() { if (PIC.on) return; const n = window.__near || (skyView.on ? 1.5 : inside || busy || petEye || (hunt && hunt.on) ? 0.1 : 0.32); if (camera.near !== n) { camera.near = n; camera.updateProjectionMatrix(); } }
function updateRide() { const t = partnerVeh && partnerVeh.visible ? { x: partnerVeh.position.x, z: partnerVeh.position.z, ry: partnerVeh.rotation.y } : partnerTarget; state.x = t.x; state.z = t.z; state.ry = t.ry; let dr = t.ry + Math.PI - yaw; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); yaw += dr * Math.min(1, dt0 * 1.5); }
ACTIONS.drive = () => startDrive();
ACTIONS.getout = () => { if (driving) stopDrive(); else stopRide(); };
ACTIONS.hopin = () => startRide();
// traffic on the main road
const beyondRoad = [[172, -124], [172, -160], [172, -198], [northRoadX(-250), -250], [northRoadX(-302), -302], ...ROAD_ON.slice(0, -1)];
// the bus stops: on the wide roads, beside the places people go to
const BUS_STOPS = (() => { const br = (VILLAGE.roads || []).filter((r, i) => r.w > 6 && i !== OLD.road), out = []; for (const [k, n] of [['busStation', 'Bus station'], ['chowk', 'Namma Chowk'], ['postOffice', 'Post office'], ['seaside', 'Beach'], ['rahman', 'Masjid Rahman'], ['health', 'Health centre'], ['school', 'School'], ['marine', 'Police station'], ['hotel', 'Hotel Sahina']]) { const L = LANDMARKS[k]; if (!L) continue; let b = null, bd = 60; for (const r of br) for (let q = 1; q < r.pts.length; q++) { const a = r.pts[q - 1], e = r.pts[q], dx = e[0] - a[0], dz = e[1] - a[1], l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((L.x - a[0]) * dx + (L.z - a[1]) * dz) / l2)), x = a[0] + dx * t, z = a[1] + dz * t, d = Math.hypot(x - L.x, z - L.z); if (d < bd) { bd = d; b = { name: n, x, z, w: r.w, nx: -dz / Math.sqrt(l2), nz: dx / Math.sqrt(l2) }; } } if (b && out.every((o) => Math.hypot(o.x - b.x, o.z - b.z) > 45)) out.push(b); } return out; })();
for (const s of BUS_STOPS) { const side = [1, -1].map((k) => [s.x + s.nx * k * (s.w / 2 + 0.75), s.z + s.nz * k * (s.w / 2 + 0.75)]).find(([x, z]) => !BUILDINGS.some((b) => inBuilding(b, x, z, 0.5))); if (!side) continue; const G = new THREE.Group(), pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.5, 8), new THREE.MeshLambertMaterial({ color: 0x8a9097 })); pole.position.y = 1.25; pole.castShadow = true; G.add(pole); const b = boardMesh('BUS STOP', 0.95, 0.34, { bg: '#1d5fa8', fg: '#ffffff', both: true }); b.position.set(0, 2.3, 0); b.userData.draw(); G.add(b); G.position.set(side[0], 0, side[1]); G.rotation.y = Math.atan2(s.nx, s.nz) + Math.PI / 2; scene.add(G); }
const roadStops = BUS_STOPS.map((s) => [s.x, s.z]);
const TR = createTraffic({ scene, roads: (VILLAGE.roads || []).filter((r, i) => i !== OLD.road), beyond: beyondRoad, height: bridgeY, stops: roadStops, walls: VILLAGE.fronts, seen: (o) => { const e = camera.matrixWorld.elements, x = o.x - e[12], z = o.z - e[14], d = Math.hypot(x, z); return d < 70 && (-x * e[8] - z * e[10]) > -d * 0.1 - 3; } }), traffic = TR.list;
{ const cols = ['taxi', 'van', 'suv', 'mini', 'sedan', 'hatch2', 'suv2', 'hatch3']; cols.forEach((m, i) => TR.add(makeCar('car', 0xffffff, m), { road: i, u: 0.2 + 0.07 * i, dir: i % 2 ? -1 : 1, sp: 5.4 + (i % 3) * 0.9, wid: 1.75, cab: m === 'taxi' ? 'taxi' : '' }));
  [['bus', 0xffffff, 'RAMNAD', 0, 5.2], ['bus', 0xffffff, 'KEELAKARAI', 1, 5], ['lorry', 0x2f6fbf, 0, 2, 4.6], ['lorry', 0xc0562b, 0, 3, 4.4], ['auto', 0xf0c419, 0, 4, 5.2], ['auto', 0xf0c419, 0, 6, 5], ['auto', 0x2fa44a, 0, 8, 5.2], ['bike', 0x1f2226, { shirt: 0xb8563a, helmet: 0x26282c }, 5, 6.2], ['scooter', 0xe8e4da, { shirt: 0x3a7a9a, scarf: 0x2a2a30 }, 7, 5.4], ['bike', 0x7a1f22, { shirt: 0xe4e0d4, helmet: 0xb8bcc0 }, 9, 6]].forEach(([kind, col, mod, road, sp], i) => TR.add(makeCar(kind, col, mod || undefined), { road, u: 0.3 + 0.09 * i, dir: i % 2 ? -1 : 1, sp, big: kind === 'bus' || kind === 'lorry', bus: kind === 'bus', kind, cab: kind === 'auto' ? 'auto' : '', wid: { bus: 2.42, lorry: 2.3, auto: 1.34, bike: 0.8, scooter: 0.8 }[kind] })); traffic.filter((c) => c.cab === 'auto').forEach((c, i) => { c.col = i < 2 ? 0xf0c419 : 0x2fa44a; c.guest = c.car.userData.guest || null; }); }
let farT = 0;
// which vehicle we sit in now, so that people on the road can step aside
const crowdWall = (x, z) => BUILDINGS.some((b) => b.h > 0.4 && inBuilding(b, x, z, 0.3));
function crowdVeh() { const r = cab && cab.riding() && cab.cur ? cab.cur.v : null, h = driving && (VEH_HALF[driving] || VEH_HALF.car); state.veh = r ? { len: r.len, wid: r.wid, hx: r.hx, hz: r.hz, v: r.v, wall: crowdWall } : h ? { len: h[0] * 2, wid: h[1] * 2, hx: Math.sin(state.ry), hz: Math.cos(state.ry), v: vSpeed, wall: crowdWall } : null; }
function updateTraffic(dt) { const who = [driving ? { x: state.x, z: state.z, half: 2.1, wd: 1, hx: Math.sin(state.ry + Math.PI), hz: Math.cos(state.ry + Math.PI) } : state], aboard = (cab && cab.riding()) || AUTO.c; if (aboard) who.length = 0; if (partner && partner.group.visible && !(aboard && partner.pose === 'ride')) who.push(partner.group.position); for (const n of crowd.list) if (!n.fixed && n.av.group.visible) who.push(n.av.group.position); TR.update(dt, who); { const pv = partnerVeh && partnerVeh.visible ? partnerVeh.position : null; for (const c of traffic) { const on = !!pv && Math.hypot(c.x - pv.x, c.z - pv.z) < 4.4; if (on) { c.veil = 1; c.car.visible = false; } else if (c.veil) { c.veil = 0; c.car.visible = c.gone <= 0; } } } if ((farT -= dt) < 0) { farT = 0.5; for (const c of traffic) if (c.car.userData.far) c.car.userData.far(Math.hypot(c.x - state.x, c.z - state.z) > 42); } }
// neighbours
const mulberry = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const FEMALE_NAMES = ['Farzu', 'Jira', 'Fati', 'Affu'];
// every neighbour has a face, build and dress of their own, the same outdoors and at home
const LOOKS = {
  Farzu: { skin: 2, girth: 1, scale: 0.68, kid: true, outfit: { full: 'frock', fullC: 4, fullP: 7, full2: 6, shoes: 'slippers', shoeC: 4 } },
  Imran: { skin: 3, girth: 1, scale: 1.0, outfit: { top: 'shirt', topC: 13, topP: 3, top2: 6, bottom: 'jeans', bottomC: 14, shoes: 'slippers', shoeC: 8, beard: 'full' } },
  Jira: { skin: 1, girth: 0, scale: 0.96, outfit: { full: 'salwar', fullC: 11, full2: 10, fullP: 8, shawl: 'shawl', shawlC: 6, head: 'hijab', headC: 6, shoes: 'slippers', shoeC: 8 } },
  Yusuf: { skin: 4, girth: 1, scale: 1.0, outfit: { top: 'halfshirt', topC: 12, topP: 1, top2: 6, bottom: 'dhoti', bottomC: 9, bottomP: 6, bottom2: 6, shoes: 'slippers', shoeC: 8, head: 'turban', headC: 6, beard: 'bigfull' } },
  Fati: { skin: 2, girth: 1, scale: 0.97, outfit: { full: 'abaya', fullC: 14, head: 'hijab', headC: 16, shoes: 'slippers', shoeC: 7 } },
  Hamza: { skin: 2, girth: 0, scale: 0.93, outfit: { top: 'kurta', topC: 6, bottom: 'jeans', bottomC: 6, shoes: 'slippers', shoeC: 8, head: 'topi', headC: 6, glasses: 'round', beard: 'none' } },
  Affu: { skin: 3, girth: 2, scale: 0.95, outfit: { full: 'saree', fullC: 5, full2: 10, fullP: 7, topC: 7, head: 'veil', headC: 0, shoes: 'slippers', shoeC: 8 } },
  Bilal: { skin: 3, girth: 1, scale: 1.02, outfit: { top: 'halfshirt', topC: 6, bottom: 'dhoti', bottomC: 8, bottomP: 6, bottom2: 16, shoes: 'slippers', shoeC: 8, beard: 'stubble' } },
};
const neighbourLook = (n, i) => { const woman = FEMALE_NAMES.includes(n.name), d = randomPerson(mulberry(100 + i * 7), n.name === 'Farzu' ? 'kid' : 'adult', woman ? 'f' : 'm'), L = LOOKS[n.name]; if (!L) return d; return { ...d, ...L, build: woman ? 1 : 0, outfit: { ...W.defaultOutfit(woman ? 1 : 0), ...L.outfit } }; };
const neighbourNpcs = NEIGHBORS.map((n, i) => { const av = makeAvatar(neighbourLook(n, i), null, n.name, true); av.group.position.set(n.x, 0, n.z); scene.add(av.group); return { n, av, tx: n.x, tz: n.z, wait: Math.random() * 3, ry: 0 }; });
// pedestrians on the pavements, children and parents in the play area
const crowd = createCrowd(scene, (p, img, name) => makeAvatar(p, img, name, true)), park = VILLAGE.park, pr = mulberry(777), swingKids = [];
for (let i = 0; i < 2; i++) { const c = crowd.add(randomPerson(pr, 'kid'), { x: park.seatWorld[i].x, z: park.seatWorld[i].z, fixed: true, kid: true }); c.av.setPose('sit'); swingKids.push(c); }
[[0, 'f'], [1, 'm']].forEach(([bi, g]) => { const b = park.benches[bi], c = crowd.add(randomPerson(pr, 'adult', g), { x: b.x + (bi ? -0.1 : 0.1), z: b.z, fixed: true }); c.av.group.rotation.y = b.ry; c.av.setPose('sit'); });
// the small corners of daily life: people come to them at their own hours, and stay at home in the rain
const nookFolk = VILLAGE.nooks.folk.map((f, i) => { const c = crowd.add(randomPerson(mulberry(8800 + i * 41), f.who, f.g), { x: f.x, z: f.z, fixed: true, kid: f.who === 'kid', script: f.script }); c.av.group.rotation.y = f.ry; c.nook = f; c.off = true; if (f.prop) seatWith(c.av, f.prop, 0.5, 0.4); return c; });
const NOOK_TALK = { well: ['This water is sweet, not salty at all. Masha Allah.', 'Wait, wait, my pot is next!', 'My mother drew water from this same well.'], tree: ['Sit, sit. This breeze is better than any fan.', 'In my time we walked to school and came back swimming.', 'The young ones only look at the phone now.'], fish: ['Two days of good sun and it is ready.', 'Chase that crow away, please!', 'Salt first, then the sun. Never the other way.'], cart: ['The bulls are eating. The cart is resting. So am I.', 'Straw is costly this year.'], coco: ['One push, one turn, and the husk opens.', 'Forty nuts before lunch, insha Allah.'], nagar: ['Wide streets, straight lines, every paper in order.', 'Land here only goes up. Look at the plan board!'], site: ['Cement first, then sand, then water.', 'One more row of bricks before lunch.', 'Slab work on Friday, insha Allah.'], park: ['We residents keep this park clean ourselves.', 'Five years ago there was only sand here.'], boat: ['One more plank and she will float again.', 'The sea finds every small hole, brother.'] };
const pitKids = playPit.kids.map((k) => { const c = crowd.add(randomPerson(mulberry(9300 + k.k * 31), 'kid', k.k % 2 ? 'f' : 'm'), { x: k.x, z: k.z, fixed: true, kid: true, script: k.k > 3 ? 'floor' : 'sit' }); c.off = true; c.nook = { nook: 'pit', x: k.x, z: k.z, hours: [[16, 18.4]] }; c.tick = () => { c.av.group.position.set(k.x, k.y, k.z); c.av.group.rotation.y = k.ry; }; return c; }); nookFolk.push(...pitKids); NOOK_TALK.pit = ['Higher! Push me higher!', 'My turn now, my turn!', 'Look, I made a big sand house!'];
const chores = createChores({ crowd, V: VILLAGE, state, hour: () => hourNow(), rain: () => isRain, day: () => dayNo(), free: (x, z) => { let ok = true; for (const a of [0, 1.57, 3.14, 4.71]) if (wayFree(x, z, a, 0.15) < 0.12) ok = false; return ok; }, speak: (...a) => speak(...a) });
let nookT = 0, nookS = 9; function updateNooks(dt) { VILLAGE.nooks.update(dt, state, nookFolk.some((c) => c.nook.script === 'draw' && !c.off) || (busy && busy.name === 'Drawing water')); if ((nookT -= dt) > 0) return; nookT = 0.5; const h = hourNow(), wet = isRain; for (const c of nookFolk) c.off = wet || !c.nook.hours.some(([a, b]) => h >= a && h < b) || (busy && busy.name === 'Drawing water' && c.nook.script === 'draw'); playPit.play = !pitKids[0].off;
  if ((nookS -= 0.5) > 0 || inside || busy) return; const L = nookFolk.filter((c) => !c.off && c.av.group.visible && Math.hypot(c.nook.x - state.x, c.nook.z - state.z) < 8); if (!L.length) return; nookS = 13; const c = L[Math.floor(Math.random() * L.length)], T = NOOK_TALK[c.nook.nook]; speak(c.av.group, T[Math.floor(Math.random() * T.length)], 4200); }
// every bench in the village can be sat on: at the place in front of us, looking out from the side we came from, until we get up
const BENCHES = [...(VILLAGE.seats || []), ...VILLAGE.park.benches.map((b) => ({ ...b, w: 2, y: 0.05, back: true })), ...[-3.4, 1.8].map((x) => ({ x: LANDMARKS.volleyball.x + x, z: LANDMARKS.volleyball.z - 6.6, ry: 0, w: 2.2, back: true }))];
const benchAt = (b) => { const c = Math.cos(b.ry), s = Math.sin(b.ry), dx = state.x - b.x, dz = state.z - b.z; return [dx * c - dz * s, dx * s + dz * c]; };
const benchNear = () => { let best = null, bd = 0.95; for (const b of BENCHES) { if (Math.abs(b.x - state.x) > 3 || Math.abs(b.z - state.z) > 3) continue; const [u, v] = benchAt(b), d = Math.hypot(Math.max(0, Math.abs(u) - b.w / 2), v); if (d < bd) { bd = d; best = b; } } return best && { id: 'bench', b: best, label: 'Sit on the bench' }; };
const overBench = (c) => { const m = (c.low + c.high) / 2, x = c.x0 + Math.sin(c.ry) * m, z = c.z0 + Math.cos(c.ry) * m; return BENCHES.some((b) => { const C = Math.cos(b.ry), S = Math.sin(b.ry), dx = x - b.x, dz = z - b.z; return Math.abs(dx * C - dz * S) < b.w / 2 + 0.3 && Math.abs(dx * S + dz * C) < 0.45; }); };
ACTIONS.bench = ({ b }) => { const c = Math.cos(b.ry), s = Math.sin(b.ry), [u0, v] = benchAt(b), half = Math.max(0, b.w / 2 - 0.35), back = [state.x, state.z], at = (u, k = 0.04) => [b.x + u * c + k * s, b.z - u * s + k * c];
  // who sits here already: neighbours, people of the village and our partner
  const folk = [partner && partner.group, ...crowd.list.map((n) => n.av.group), ...neighbourNpcs.map((n) => n.av.group)].filter((g) => g && g.visible && Math.hypot(g.position.x - b.x, g.position.z - b.z) < b.w / 2 + 0.5), free = (u) => { const p = at(u); return folk.every((g) => Math.hypot(g.position.x - p[0], g.position.z - p[1]) > 0.55); };
  const place = []; for (let u = -half; u <= half + 0.01; u += Math.max(0.1, half / 6)) if (free(u)) place.push(u); if (!place.length) return say('The bench is full just now.', 2500); const want = clamp(u0, -half, half), u = free(want) ? want : place.sort((p, q) => Math.abs(p - want) - Math.abs(q - want))[0];
  const wall = BUILDINGS.some((q) => q.h > 1.2 && [1, 1.6].some((k) => inBuilding(q, ...at(u, -k)))), turn = !b.back && !wall && v < -0.05, p = at(u, turn ? -0.04 : 0.04); let k = 0; faceTo(p[0], p[1], turn ? b.ry + Math.PI : b.ry);
  startBusy('Stand up', 1e9, { pose: 'sit', y: b.y || 0, tick(dt) { if ((k += dt) > 6) { k = 0; gain('energy', 1); gain('fun', 0.5); } }, cleanup() { [state.x, state.z] = back; saveLife(); } }); };
const nookNear = () => { const s = VILLAGE.nooks.spots.find((q) => Math.hypot(q.x - state.x, q.z - state.z) < q.r); return s ? { id: 'nook', s, label: s.label } : null; };
ACTIONS.nook = ({ s }) => { const back = [state.x, state.z]; faceTo(...s.at); const cleanup = () => { [state.x, state.z] = back; }; if (s.id === 'well') return startBusy('Drawing water', 7, { pose: 'draw', cleanup, onEnd() { gain('food', 5); gain('clean', 6); gain('energy', 3); saveLife(); drawNeeds(); say('Cool, sweet water. We drink and wash our face.', 3500); } });
  startBusy('Sitting in the shade', 9, { pose: 'sit', cleanup, onEnd() { gain('energy', 9); gain('fun', 4); saveLife(); drawNeeds(); say('A cool breeze under the neem tree.', 3000); } }); };
// character types: a few hurry (run), some dance when they stop, friends spar for fun, two argue
crowd.list.forEach((c, i) => { if (!c.fixed && !c.kid) { if (i % 5 === 1) c.dancer = true; if (i % 7 === 3) { c.run = true; c.speed = 2.7; } } });
// the boys at the Saukai: always the same five, always with something to talk about
const SK = LANDMARKS.saukai, gang = saukaiSeats(SK).map((s, i) => { const d = randomPerson(mulberry(610 + i * 37), 'adult', 'm'); d.outfit = { ...d.outfit, beard: 'none', glasses: i === 2 ? d.outfit.glasses : 'none', head: 'none' }; const c = crowd.add(d, { x: s.x, z: s.z, fixed: true, script: s.sit ? 'sit' : 'talk' }); c.av.group.rotation.y = s.ry; if (s.sit) c.av.group.position.y = 0.4; return c; });
const GOSSIP = ['His new bike is one month old. Still no number plate!', 'My mother thinks I am at tuition. Do not tell her.', 'Cricket tomorrow at five. Do not come late again!', 'Who finished my parotta yesterday? Tell the truth.', 'He said two minutes. That was one hour ago.', 'If my father comes this way, I was never here.', 'He dropped the catch and blamed the wind!', 'One day I will buy a boat bigger than all of these.', 'He sleeps in class and wakes up when the bell rings.', 'Best tea is at Poohari. Who is paying today? Not me.'];
let gosT = 3, gosI = Math.floor(Math.random() * GOSSIP.length); setInterval(() => { if (inside || Math.hypot(state.x - SK.x, state.z - SK.z) > 11 || document.hidden) return; gosT -= 0.5; if (gosT > 0) return; gosT = 5.2; const c = gang[Math.floor(Math.random() * gang.length)]; if (!c.av.group.visible) return; speak(c.av.group, GOSSIP[gosI++ % GOSSIP.length], 4600); const b = c.av.group.userData.bub; b.scale.multiplyScalar(0.42); b.position.y = 1.9 + b.scale.y / 2; }, 500);
function saukaiSit() { const NEWS = [() => { const f = tasks.fishRate(); return f > 1.4 ? 'The Sangam is paying the best fish prices right now. Go quickly!' : 'Bring your fish to the Sangam between 5 and 9 in the morning. They pay the most then.'; }, () => 'In a few hours the sky will be: ' + weatherLabel(weatherAt(villageMs() + 3 * 36e5)).toLowerCase() + '. My uncle is a fisherman, he knows.', () => openInfo('bank').open ? 'The bank is open now. No line at all, I just saw.' : 'The bank is closed. It opens ' + openInfo('bank').next + '.', () => 'There are new drawings in the Art Gallery beside the furniture shop. Take your wife, she will like it.'.replace('your wife', life.partnerName || 'your family')];
  showDialog('The Saukai\n\n"Come, come, sit! We were just talking about you. No, no, only good things!"', [{ label: 'Sit and listen to the gossip', cls: 'primary', fn() { const L = SK, c = Math.cos(L.ry), s = Math.sin(L.ry), x = 0.6, z = 2.0, back = [state.x, state.z]; faceTo(L.x + x * c + z * s, L.z - x * s + z * c, L.ry); startBusy('Sitting in the Saukai', 10, { pose: 'sit', y: 0.4, cleanup() { [state.x, state.z] = back; state.y = 0; }, onEnd() { gain('fun', 9); gain('energy', 6); saveLife(); drawNeeds(); say('"' + NEWS[Math.floor(Math.random() * NEWS.length)]() + '"', 6500); } }); } }, { label: 'Not now' }]); }
const pairUp = (x, z, ry, script, a, b, gap = 0.95) => [0, 1].forEach((k) => { const c = crowd.add(randomPerson(pr, 'adult', k ? (b || 'm') : (a || 'm')), { x: x + (k ? gap : 0) * Math.cos(ry), z: z - (k ? gap : 0) * Math.sin(ry), fixed: true, script }); c.phase = k * 0.6; c.av.group.rotation.y = k ? ry + Math.PI / 2 + Math.PI : ry + Math.PI / 2; });
[[251.5, 'f'], [254.5, 'm'], [261.5, 'm'], [264.5, 'f']].forEach(([x, g]) => { const c = crowd.add(randomPerson(pr, 'adult', g), { x, z: -4.2, fixed: true, script: 'clap' }); c.av.group.rotation.y = Math.PI; });
// fishermen on the beach and the jetty, a couple sitting in a boat
const makeRod = () => { const r = new THREE.Group(), tip = new THREE.Group(); tip.rotation.x = 1.0; r.add(tip);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.024, 2.6, 5), new THREE.MeshLambertMaterial({ color: 0x6a4328 })); st.position.y = 1.3; tip.add(st);
  const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 8), new THREE.MeshLambertMaterial({ color: 0x333840 })); reel.rotation.z = Math.PI / 2; reel.position.set(0.05, 0.45, 0); tip.add(reel);
  const line = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 3), new THREE.MeshBasicMaterial({ color: 0xffffff })); line.name = 'line'; r.add(line);
  const bob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshLambertMaterial({ color: 0xe03a2c })); bob.name = 'bob'; r.add(bob);
  r.position.set(0, 0.98, 0.35); r.userData.fit = (drop) => { const ty = 0.98 + Math.cos(1.0) * 2.6; const L = Math.max(0.3, ty + drop); line.scale.y = L; line.position.set(0, (2.6 * Math.cos(1.0)) - L / 2, 2.6 * Math.sin(1.0)); bob.position.set(0, 2.6 * Math.cos(1.0) - L, 2.6 * Math.sin(1.0)); };
  r.userData.fit(0); return r; };
[165, 212, 120, 75].map((x) => [x, coastZ(x) - 1.4, 0]).forEach(([x, z, ry], i) => { const c = crowd.add(randomPerson(pr, 'adult', 'm'), { x, z, fixed: true, script: 'fish' }); c.av.group.rotation.y = ry; c.av.group.add(makeRod()); });
[140, 226].map((x) => [x, coastZ(x) - 0.8]).forEach(([x, z], i) => { const c = crowd.add(randomPerson(pr, 'adult', 'm'), { x: x + 0.4, z, fixed: true, script: 'sit' }); c.av.group.position.y = 0.45; c.av.group.rotation.y = 0; { const r = makeRod(); r.position.y = 0.62; c.av.group.add(r); } });
VILLAGE.oldBridge.anglers.forEach((a, i) => { const d = randomPerson(mulberry(7300 + i * 53), a.kid ? 'kid' : a.elder ? 'elder' : 'adult', 'm'), c = crowd.add(d, { x: a.x, z: a.z, fixed: true, kid: !!a.kid, script: a.sit ? 'sit' : 'fish' }), r = makeRod(); c.av.group.rotation.y = a.ry; c.av.group.position.y = a.y; if (a.sit) r.position.y = 0.62; if (a.kid) r.scale.setScalar(0.8); r.userData.fit((a.sit ? a.y - 0.36 : a.y)); c.av.group.add(r); });   // the old bridge: people fish here all day
pairUp(255.6, -25.6, 0, 'talk', 'm', 'f', 1.2); crowd.list.slice(-2).forEach((c) => { c.ring = 0.42; c.av.group.position.y = 0.42; });
pairUp(200, -121, 0, 'talk', 'm', 'm'); pairUp(262, -121, 0, 'talk', 'm', 'm'); pairUp(226, -91, 0, 'talk', 'f', 'f');
// village people: walkers following the streets, children at the school playground, a few at the sea
{ const vr = mulberry(4242), roads = VILLAGE.roads, pick2 = () => roads[Math.floor(vr() * roads.length)];
  for (let i = 0; i < 16; i++) { const rd = pick2(); if (rd.pts.length < 3) { i--; continue; } const k = Math.floor(vr() * rd.pts.length), c = crowd.add(randomPerson(vr, i % 6 === 0 ? 'elder' : 'adult'), { x: rd.pts[k][0], z: rd.pts[k][1], mode: 'path', path: rd.pts, i: k, dir: vr() < 0.5 ? 1 : -1, speed: 1.0 + vr() * 0.4 }); c.tx = rd.pts[k][0]; c.tz = rd.pts[k][1]; if (i % 4 === 1) setCarry(c.av, c.av.woman && !(i % 8 === 1) ? 'load' : 'shopbag'); else if (i % 8 === 2) setCarry(c.av, 'shopbag'); }
  const sp = VILLAGE.park; for (let i = 0; i < 6; i++) crowd.add(randomPerson(vr, 'kid'), { x: sp.benches[0].x + 6 + vr() * 6, z: sp.benches[0].z - 6 + vr() * 12, mode: 'wander', cx: sp.benches[0].x + 11, cz: sp.benches[0].z, r: 8, kid: true, speed: 1.3 });
  for (let i = 0; i < 5; i++) crowd.add(randomPerson(vr, 'adult'), { x: 40 + i * 44, z: coastZ(40 + i * 44) - 10, mode: 'wander', cx: 40 + i * 44, cz: coastZ(40 + i * 44) - 10, r: 6, speed: 0.8 }); }
{ const mr = mulberry(5150), d = randomPerson(mr, 'adult', 'm'); d.outfit = Object.assign({}, d.outfit, { full: '', top: 'halfshirt', topC: 16, topP: 0, bottom: 'jeans', bottomC: 8, bottomP: 0, shoes: 'shoes', shoeC: 8, head: 'cap', headC: 8, beard: 'mustache', shawl: 'none' }); const c = crowd.add(d, { x: -7.8, z: 239.3, fixed: true, script: 'stand' }); c.av.group.rotation.y = Math.PI / 2; }
crowd.list.forEach((c, i) => { if (!c.fixed && !c.kid && c.dancer === undefined && c.run === undefined) { if (i % 5 === 1) c.dancer = true; else if (i % 7 === 3) { c.run = true; c.speed = 2.7; } } });
// avatars are ~20k triangles each, so only draw the ones near and roughly in front of the camera
let cullT = 0; const camFwd = new THREE.Vector3();
function cullAvatars(dt) {
  cullT -= dt; if (cullT > 0) return; cullT = 0.2; camera.getWorldDirection(camFwd);
  const seen = (av, no) => { const p = av.group.position, dx = p.x - camera.position.x, dz = p.z - camera.position.z, d = Math.hypot(dx, dz), v = !no && (d < 9 || (d < 60 && (dx * camFwd.x + dz * camFwd.z) / d > -0.25)); av.group.visible = v;
    if (v) { av.hid = 0; if (av.lod) av.lod(d); } else if (av.lazy && av.mixer) { av.hid = d < 80 ? 0 : (av.hid || 0) + 0.2; if (av.hid > 40) av.free(); } };
  crowd.list.forEach((n) => seen(n.av, n.off)); neighbourNpcs.forEach((n) => seen(n.av)); npcs.forEach((n) => seen(n.av)); if (eve) eve.folk().forEach((n) => seen(n.av, n.gone)); volley.folk().forEach((n) => seen(n.av));
}
function updateCrowd(dt, t) {
  cullAvatars(dt); updateGulls(dt, t); updateKite(dt); updateFireworks(dt);
  if (inside) return;
  VILLAGE.eye = state; VILLAGE.update(t); if (park && park.update) park.update(t); swingKids.forEach((k, i) => { const th = park.seats[i].rotation.x, p = k.av.group.position; p.set(park.seatWorld[i].x, 3 - 2.4 * Math.cos(th) - 0.05, park.seatWorld[i].z - 2.4 * Math.sin(th)); k.av.group.rotation.y = 0; });
  state.dancing = !!(busy && busy.name === 'Dancing'); crowdVeh(); crowd.update(dt, t, state);
}
const loveBirds = { ph: 'idle', t: window.__loveT ?? 25, h: 0, line: 0 };
const LOVE_LINES = ['Fati: "You always bring me something sweet."', 'Bilal: "I carved this little bird for you."', 'Fati: "Home is wherever you are."', 'Bilal: "Let us walk to the sea after Maghrib."', 'Fati: "Do not tell anyone, but I made your favourite today."'];
function updateLovers(dt) {
  const B = neighbourNpcs.find((n) => n.n.name === 'Bilal'), F = neighbourNpcs.find((n) => n.n.name === 'Fati'); if (!B || !F) return; const L = loveBirds, bp = B.av.group.position, fp = F.av.group.position;
  const mx = (B.n.x + F.n.x) / 2, mz = (B.n.z + F.n.z) / 2, face = (o, tx, tz, dt2) => { let dr = Math.atan2(tx - o.av.group.position.x, tz - o.av.group.position.z) - o.av.group.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); o.av.group.rotation.y += dr * Math.min(1, dt2 * 6); };
  const go = (o, tx, tz) => { const p = o.av.group.position, dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz); if (d < 0.15) return true; p.x += dx / d * 1.4 * dt; p.z += dz / d * 1.4 * dt; face(o, tx, tz, dt); o.av.update(dt, 0.7); return false; };
  if (L.ph === 'idle') { L.t -= dt; if (L.t <= 0) { L.ph = 'walk'; B.hold = F.hold = true; } return; }
  if (L.ph === 'walk') { const a = go(B, mx - 0.7, mz), b = go(F, mx + 0.7, mz); if (a && b) { L.ph = 'love'; L.t = 11; L.h = 0; L.line = Math.floor(Math.random() * LOVE_LINES.length); B.av.setPose('hug'); F.av.setPose('hug'); L.said = false; } return; }
  if (L.ph === 'love') { { const w = L.t > 0.8 ? 0.165 : 0.7, e = Math.min(1, dt * 3); bp.x += (mx - w - bp.x) * e; bp.z += (mz - bp.z) * e; fp.x += (mx + w - fp.x) * e; fp.z += (mz - fp.z) * e; } face(B, fp.x, fp.z, dt); face(F, bp.x, bp.z, dt); B.av.update(dt, 0); F.av.update(dt, 0); L.t -= dt; L.h -= dt;
    if (L.h <= 0) { L.h = 0.8; spawn('heart', mx, 2.1, mz, 0.5, 1.8, 0.4); }
    if (!L.said && L.t < 8 && Math.hypot(state.x - mx, state.z - mz) < 14) { L.said = true; say(LOVE_LINES[L.line], 5000); }
    if (L.t <= 0) { B.av.setPose(null); F.av.setPose(null); B.hold = F.hold = false; B.tx = B.n.x; B.tz = B.n.z; F.tx = F.n.x; F.tz = F.n.z; B.wait = F.wait = 0; L.ph = 'idle'; L.t = 80 + Math.random() * 80; } }
}
function updateNeighbours(dt) {
  if (inside) return;
  updateLovers(dt); dayPlans(dt);
  for (const o of neighbourNpcs) { if (o.hold || !o.av.group.visible) continue; const p = o.av.group.position; if (o.chat) { o.ry = Math.atan2(state.x - p.x, state.z - p.z); let dc = o.ry - o.av.group.rotation.y; dc = Math.atan2(Math.sin(dc), Math.cos(dc)); o.av.group.rotation.y += dc * Math.min(1, dt * 6); o.av.update(dt, 0); continue; } o.wait -= dt; let sp = 0; const dx = o.tx - p.x, dz = o.tz - p.z, d = Math.hypot(dx, dz);
    if (o.act && (o.act.at || (o.wait <= 0 && d < 0.2))) { if (!o.act.at) { o.act.at = 1; if (SEATED[o.act.pose]) { const net = o.act.prop === 'net'; seatWith(o.av, o.act.prop, net ? 0.5 : 0.62, net ? 0.4 : 0.46); } else setCarry(o.av, o.act.prop); o.av.setPose(o.act.pose === 'stand' ? null : o.act.pose); o.ry = Math.atan2(o.n.fx, o.n.fz); }
      const near = Math.hypot(state.x - p.x, state.z - p.z) < 3 && !SEATED[o.act.pose]; let da = (near ? Math.atan2(state.x - p.x, state.z - p.z) : o.ry) - o.av.group.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); o.av.group.rotation.y += da * Math.min(1, dt * 4); o.av.update(dt, 0); continue; }
    if (o.wait <= 0) { if (d < 0.2) { if (o.leave) continue; o.tx = o.n.x + (Math.random() - 0.5) * 7; o.tz = o.n.z + (Math.random() - 0.5) * 2.5; o.wait = 2 + Math.random() * 6; } else { sp = 1; p.x += dx / d * 1.1 * dt; p.z += dz / d * 1.1 * dt; o.ry = Math.atan2(dx, dz); } }
    const toMe0 = Math.hypot(state.x - p.x, state.z - p.z); if (state.dancing && toMe0 < 10) { o.av.setPose((o.av.group.id % 2) ? 'dance' : 'clap'); o.reacting = 3.5; sp = 0; } else if (o.reacting > 0) { o.reacting -= dt; o.av.setPose('clap'); if (o.reacting <= 0) o.av.setPose(null); }
    const toMe = Math.hypot(state.x - p.x, state.z - p.z); if (sp === 0 && toMe < 5) o.ry = Math.atan2(state.x - p.x, state.z - p.z);
    let dr = o.ry - o.av.group.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); o.av.group.rotation.y += dr * Math.min(1, dt * 6); o.av.update(dt, sp * 0.6); }
}
// ---- a day in front of the house: each neighbour has small jobs of their own by the hour. [from, to, what they do, pose, thing in the hands, words for the button]
const DAYPLAN = {
  Fati: [[6, 7, 'sweep', 'broom', 'sweeping the yard'], [9, 11, 'sew', 'muram', 'cleaning rice'], [16.5, 18.2, 'sew', 'peas', 'shelling peas']],
  Jira: [[6.2, 7.8, 'water', 'can', 'watering the plants'], [9.5, 12.5, 'sew', null, 'stitching a blouse'], [15, 18, 'sew', null, 'stitching a blouse']],
  Affu: [[6.4, 10, 'stand', 'tray', 'bringing morning tea'], [16, 18.2, 'stand', 'tray', 'bringing evening tea']],
  Yusuf: [[7, 10.5, 'sew', 'net', 'mending his net'], [15.8, 18.2, 'sew', 'net', 'mending his net'], [19.8, 21, 'sit', null, 'resting']],
  Imran: [[6.5, 8, 'water', 'can', 'watering the plants'], [8, 9.5, 'read', 'paper', 'reading the newspaper'], [16, 17.5, 'water', 'can', 'watering the plants']],
  Hamza: [[7, 8.5, 'read', 'paper', 'reading the newspaper'], [16, 18.2, 'read', 'paper', 'reading'], [20, 21.3, 'read', 'paper', 'reading']],
  Bilal: [[8.5, 12.2, 'sew', 'wood', 'carving wood'], [14.5, 17.5, 'sew', 'wood', 'carving wood']],
  Farzu: [[7, 8.4, 'read', 'paper', 'doing her homework'], [16, 17.5, 'read', 'paper', 'drawing']],
};
const PRAYER = [[4.9, 5.6], [12.4, 13.1], [15.65, 16.1], [18.35, 18.9], [19.65, 20.1]], MEN = ['Yusuf', 'Imran', 'Hamza', 'Bilal'], SEATED = { sew: 1, read: 1, sit: 1 };
function planOf(name) { const h = hourNow(); if ((h >= 0.5 && h < 5.4) || (name === 'Farzu' && (h > 21.5 || h < 5.4))) return { gone: 1, why: 'asleep' }; if (MEN.includes(name) && PRAYER.some(([a, b]) => h >= a && h < b)) return { gone: 1, why: 'at the masjid' }; if (isRain) return {}; const q = (DAYPLAN[name] || []).find(([a, b]) => h >= a && h < b); return q ? { pose: q[2], prop: q[3], text: q[4], k: q[0] } : {}; }
let planT = 0;
// people walk to their door before they vanish, and only change work when nobody is watching closely or after they stood still
function dayPlans(dt) { planT -= dt; if (planT > 0) return; planT = 1.5;
  for (const o of neighbourNpcs) { if (o.hold || o.chat || (visit && visit.o === o)) continue; const P = planOf(o.n.name), id = P.gone ? 'gone' : P.text || ''; if (o.plan === id) continue; const p = o.av.group.position;
    if (P.gone) { o.leave = 1; o.act = null; o.av.setPose(null); setCarry(o.av, null); o.tx = o.n.door.x; o.tz = o.n.door.z; o.wait = 0; if (Math.hypot(p.x - o.n.door.x, p.z - o.n.door.z) < 0.6 || Math.hypot(p.x - state.x, p.z - state.z) > 45) { o.av.group.visible = false; o.leave = 0; o.plan = id; } continue; }
    if (!o.av.group.visible) { o.av.group.visible = true; p.set(o.n.door.x, 0, o.n.door.z); o.leave = 0; }
    o.plan = id; o.leave = 0; setCarry(o.av, null); o.av.setPose(null); o.act = null; if (P.pose) { o.act = Object.assign({ at: 0 }, P); o.tx = o.n.x; o.tz = o.n.z; o.wait = 0; } } }
ACTIONS.neighbour = (o) => { if (visit && visit.o === o.o && visit.ph === 'wait') return teaTime(); talk.open(o.o.n.name); };
// ---- neighbours drop by for tea: they walk to our doorstep, we serve tea, chat, and they walk home ----
let visit = null; life.visitNext = life.visitNext && life.visitNext < Date.now() + 4 * DAY_MS ? life.visitNext : Date.now() + (0.5 + Math.random()) * DAY_MS;
const kind = createKindness({ life, state, npcs: () => neighbourNpcs, save: () => saveLife(), free: () => !inside && !hall && !busy && !boating && !document.body.classList.contains('chatting') && $('dlg').classList.contains('hidden'),
  wave(o, line) { o.greet = 2.8; if (!o.act || !o.act.at) { o.tx = o.av.group.position.x; o.tz = o.av.group.position.z; o.wait = Math.max(o.wait || 0, 3.4); o.ry = o.av.group.rotation.y = Math.atan2(state.x - o.tx, state.z - o.tz); } speak(o.av.group, line, 4200); } }); window.__kind = kind;
function startVisit(force) {
  if (visit || (!force && (Date.now() < life.visitNext || !events.idle()))) return;
  const thx = kind.thankful(), T = thx && neighbourNpcs.find((n) => n.n.name === thx.n && !n.hold), pool = T ? [T] : neighbourNpcs.filter((n) => !n.hold && (life.rel[n.n.name] || 0) >= (force ? 0 : 8)); const list = pool.length ? pool : neighbourNpcs.filter((n) => !n.hold); if (!list.length) return;
  list.sort((a, b) => (life.rel[b.n.name] || 0) - (life.rel[a.n.name] || 0) + (Math.random() - 0.5) * 30); const o = list[0], name = o.n.name;
  life.visitNext = Date.now() + (1.2 + Math.random() * 1.8) * DAY_MS; saveLife();
  showDialog(T ? name + ' has not forgotten what you did. "Are you at home? I cooked ' + kind.dish(name)[0] + ' and made too much, on purpose."' : name + ' is coming over for tea this afternoon. "I brought something sweet!"', [{ label: 'Welcome ' + name, cls: 'primary', fn() { visit = { o, ph: 'walk', t: 0, gift: !!T }; if (T) setCarry(o.av, 'pot'); o.hold = true; o.av.setPose(null); say(name + ' is on the way to your door', 4000); } }, { label: 'Not today', fn() { say('Maybe another day, ' + name + ' will understand', 3500); } }]);
}
function visitUpdate(dt) {
  if (!visit) return; const o = visit.o, p = o.av.group.position, face = (tx, tz) => { let dr = Math.atan2(tx - p.x, tz - p.z) - o.av.group.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); o.av.group.rotation.y += dr * Math.min(1, dt * 6); };
  const go = (tx, tz) => { const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz); if (d < 0.25) return true; const sp = Math.min(d, 2.4 * dt); p.x += dx / d * sp; p.z += dz / d * sp; face(tx, tz); o.av.update(dt, 0.8); return false; };
  visit.t += dt;
  if (visit.ph === 'walk') { if (go(VISIT_SPOT.x, VISIT_SPOT.z)) { visit.ph = 'wait'; visit.t = 0; o.av.update(dt, 0); say(o.n.name + ' is at your door. Tap to have tea together', 6000); } }
  else if (visit.ph === 'wait') { face(state.x, state.z); o.av.update(dt, 0); if (visit.t > 600) { visit.ph = 'leave'; setCarry(o.av, null); if (visit.gift) { life.meals += kind.dish(o.n.name)[1]; kind.returned(o.n.name); saveLife(); drawNeeds(); setTimeout(() => say('The pot with ' + kind.dish(o.n.name)[0] + ' stands at our door. It is in the kitchen now.', 5000), 3200); } say(o.n.name + ' had to leave', 3000); } }
  else if (visit.ph === 'tea') { face(state.x, state.z); o.av.update(dt, 0); }
  else if (visit.ph === 'leave') { if (go(o.n.x, o.n.z)) { o.hold = false; o.tx = o.n.x; o.tz = o.n.z; o.wait = 1; visit = null; } }
}
function teaTime() {
  const name = visit.o.n.name;
  showDialog(name + ' is at the door.\nServe tea and a snack together?' + (life.snacks < 1 ? '\n(You have no snacks, but plain tea is fine.)' : ''), [
    { label: life.snacks >= 1 ? 'Serve tea and a snack (uses 1 snack)' : 'Serve plain tea', cls: 'primary', fn() {
      if (life.snacks >= 1) life.snacks--; faceTo(VISIT_SPOT.x - 1.6, VISIT_SPOT.z, Math.PI / 2); visit.ph = 'tea';
      startBusy('Having tea together', 7, { pose: 'eat', prop: 'cup', onEnd() { trackGoal('tea'); life.rel[name] = Math.min(100, (life.rel[name] || 0) + 8); gain('fun', 12); gain('love', 4); gain('food', 6); life.diary = life.diary || []; life.diary.push({ t: Date.now(), kind: 'visit', title: 'Tea with ' + name, text: name + ' came by for tea and we talked for a long time.' }); { const g = kind.dish(name); if (visit && visit.gift) { life.meals += g[1]; kind.returned(name); setCarry(visit.o.av, null); life.diary[life.diary.length - 1].text = name + ' came to thank us and brought ' + g[0] + '. We ate and talked for a long time.'; } else life.snacks++; kind.deed(name, 'tea'); saveLife(); drawNeeds(); say(visit && visit.gift ? name + ' left ' + g[0] + ' in our kitchen: +' + g[1] + (g[1] > 1 ? ' meals' : ' meal') : 'A lovely visit with ' + name + '. There are sweets left over: +1 snack', 5000); } setTimeout(() => { if (visit) { talk.open(name, 1); visit.ph = 'leave'; } }, 600); } }); } },
    { label: 'Just chat at the door', fn() { talk.open(name); } }, { label: 'Not now' }]);
}
// ---- visiting a neighbour's home: a small living room is built in the interior space and removed when we leave ----
let guest = null;
const ROOMS = { Farzu: [0xf3d6e4, 0xc86a9a], Imran: [0xe8d8b0, 0x2f6b45], Jira: [0xd8e6f0, 0x7a5aa8], Yusuf: [0xcfe4dc, 0x1f6f8a], Fati: [0xf6e1c4, 0xc94f6a], Hamza: [0xe0e0ee, 0x3a4f8a], Affu: [0xf3dccb, 0xd8743a], Bilal: [0xe5d5bd, 0x8a5a33] };
const PHOTO = { Farzu: 'A wall of crayon drawings: parrots, boats and one very round cat.', Imran: 'A framed photo of a mango tree in bloom, and a cricket bat in the corner.', Jira: 'Embroidered cushions in every colour. One says "Home".', Yusuf: 'A photo of a small blue boat at sunrise. "My first catch" is written below.', Fati: 'A shelf of jars: pickles, jams and sweets. A small wooden spoon sits beside them.', Hamza: 'Shelves packed with books. A chalkboard says: "Learn something new today".', Affu: 'A big brass kettle and a stack of tiny glasses. A note: "Tea solves everything".', Bilal: 'Tiny carved birds on a shelf. One has a heart scratched under the wing.' };
const GZ = HOME_Z[0] + 60, GUESTV = { x0: -8, x1: 8, z0: GZ - 6, z1: GZ + 6 };   // guest rooms live 60 m away from our own home, so two players never share a room
const ITEM = {
  Farzu: 'An easel with a half-finished painting of the paddock. Crayons are scattered everywhere, and she clearly does not mind.',
  Imran: 'A crate of golden mangoes under the window and a cricket bat leaning on the wall. It smells wonderful.',
  Jira: 'A sewing machine with a half-stitched blouse under the needle, and rolls of bright cloth stacked beside it.',
  Yusuf: 'A fishing net drying on the wall, two rods, and a tiny wooden boat on the shelf. The room smells of the sea.',
  Fati: 'A kitchen shelf lined with jars of pickle, jam and spices, each with a handwritten label.',
  Hamza: 'A tall shelf of books, a battered globe and a small chalkboard with tomorrow\'s lesson written on it.',
  Affu: 'A brass kettle, tiny glasses and a string of paper flags. A sign says: "Tea solves everything".',
  Bilal: 'A workbench with planks, chisels and a half-carved little boat. A wooden spoon waits with a ribbon on it.',
};
function buildGuest(n) {
  const [wc, ac] = ROOMS[n.name] || [0xeadfc8, 0x8a5a33], g = new THREE.Group(), M = (c) => new THREE.MeshLambertMaterial({ color: c }), walls = [];
  const seed = [...n.name].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7);
  const box = (w, h, d, c, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c)); b.position.set(x, y, z); b.castShadow = true; g.add(b); return b; }, solid = (x, z, w, d) => walls.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
  const cyl = (r, h, c, x, y, z, rt = r) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, r, h, 12), M(c)); o.position.set(x, y, z); g.add(o); return o; }, ball = (r, c, x, y, z) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), M(c)); o.position.set(x, y, z); g.add(o); return o; };
  const Z = GZ, wall = pbr('wall', 4, 1.2, wc), wood = pbr('floor_wood', 0.6, 0.6, 0x8a6038), trim = M(0xf5efe0);
  const slab = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
  box(70, 0.1, 70, 0x2a211b, 0, -0.08, Z); slab(15.2, 0.2, 11.2, seed % 3 ? pbr('floor_wood', 6, 4.5) : pbr('tile_kitchen', 7, 5, 0xf2e6d4), 0, -0.09, Z).castShadow = false;
  slab(15.2, 4, 0.3, wall, 0, 2, Z - 5.6); slab(0.3, 4, 11.2, wall, -7.6, 2, Z); slab(0.3, 4, 11.2, wall, 7.6, 2, Z);
  slab(15.2, 0.16, 0.36, wood, 0, 0.08, Z - 5.45); slab(15, 0.1, 0.36, trim, 0, 3.95, Z - 5.45); slab(15, 0.9, 0.02, pbr('wall', 4, 0.4, new THREE.Color(ac).lerp(new THREE.Color(wc), 0.45).getHex()), 0, 0.6, Z - 5.44);
  // furniture: real models, loaded once and shared with our own home
  const put = (id, x, z, ry, sc, y = 0, after) => instantiate(id, sc).then((o) => { if (!o) return; o.position.set(x, y, z); o.rotation.y = ry; o.traverse((q) => { if (q.isMesh) q.castShadow = q.receiveShadow = true; }); g.add(o); if (after) after(o); }).catch(() => {});
  // sitting corner: a woven rug, the sofa we talk on, an armchair, a low table with tea
  { const rug = slab(4.6, 0.02, 3.2, pbr('fabric', 3, 2, new THREE.Color(ac).lerp(new THREE.Color(0xd8c4a0), 0.35).getHex()), 3.05, 0.02, Z - 2.9); rug.castShadow = false; for (const s of [-1, 1]) { slab(0.16, 0.024, 3.2, trim, 3.05 + s * 2.05, 0.022, Z - 2.9).castShadow = false; slab(0.05, 0.024, 3.2, M(0xe8b13a), 3.05 + s * 1.86, 0.023, Z - 2.9).castShadow = false; } }
  put('sofa_02', 3.05, Z - 4.65, 0, 1.35); solid(3.05, Z - 4.6, 3.1, 1.3);
  put('ArmChair_01', 5.85, Z - 3.0, -Math.PI / 2 - 0.25, 1.1); solid(5.95, Z - 3.0, 1.1, 1.1);
  put('CoffeeTable_01', 3.05, Z - 2.75, 0, 0.8, 0, (o) => { const top = new THREE.Box3().setFromObject(o).max.y; const tea = makeCarry('tea2'); tea.position.set(3.05, top + 0.012, Z - 2.75); tea.scale.setScalar(1.25); tea.visible = guest ? !!guest.tea : false; g.add(tea); g.userData.tea = tea; }); solid(3.05, Z - 2.75, 1.5, 0.8);
  put('side_table_01', 0.75, Z - 4.9, 0, 1.2, 0, (o) => { const top = new THREE.Box3().setFromObject(o).max.y; cyl(0.09, 0.03, 0x6a4a2b, 0.75, top + 0.015, Z - 4.9); cyl(0.02, 0.32, 0xb08a4a, 0.75, top + 0.18, Z - 4.9); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.24, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe9bf, side: THREE.DoubleSide })); sh.position.set(0.75, top + 0.42, Z - 4.9); g.add(sh); }); solid(0.75, Z - 4.9, 0.7, 0.7);
  // dining corner
  put('dining_table', 4.3, Z + 3.0, 0, 1.0, 0, (o) => { const top = new THREE.Box3().setFromObject(o).max.y; for (const dx of [-0.6, 0, 0.6]) { cyl(0.15, 0.015, 0xd5d9dc, 4.3 + dx, top + 0.01, Z + 2.85, 0.17); } cyl(0.13, 0.15, 0xb9bdc2, 4.3, top + 0.08, Z + 3.2, 0.15); cyl(0.145, 0.02, 0xd8dcdf, 4.3, top + 0.165, Z + 3.2, 0.14); }); solid(4.3, Z + 3.0, 2.2, 1.2);
  put('dining_chair_02', 4.3, Z + 4.05, Math.PI, 1.0); put('dining_chair_02', 2.75, Z + 3.0, Math.PI / 2, 1.0); put('dining_chair_02', 5.85, Z + 3.0, -Math.PI / 2, 1.0);
  // a window with light, curtains and a sill
  { const wx = -2.6, wy = 2.25; const sky = pane(1.9, 1.45, 0.2); sky.position.set(wx, wy, Z - 5.42); g.add(sky);
    for (const [w, h, x, y] of [[2.06, 0.09, 0, 0.75], [2.2, 0.1, 0, -0.77], [0.09, 1.5, -0.98, 0], [0.09, 1.5, 0.98, 0], [0.06, 1.5, 0, 0], [1.9, 0.05, 0, 0.18]]) slab(w, h, 0.12, trim, wx + x, wy + y, Z - 5.4); const cur = pbr('fabric', 0.8, 1.6, ac);
    slab(2.9, 0.05, 0.05, wood, wx, wy + 0.98, Z - 5.24); for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 1.95, 8), cur); c.position.set(wx + s * (0.86 + k * 0.115), wy - 0.02, Z - 5.26 + (k % 2) * 0.03); g.add(c); } }
  // ceiling, fan and the wall behind you, for looking around
  { const s = closeRoom(g, { x0: -7.45, x1: 7.45, z0: Z - 5.44, z1: Z + 5.5, h: 4, wall, front: true }), cur = pbr('fabric', 0.6, 2, ac); s.window(-2.4, 1.9, Z + 5.5, Math.PI, 1.9, 1.45, 0.5, cur); s.window(4.3, 1.9, Z + 5.5, Math.PI, 1.9, 1.45, 0.9, cur); const f = fan(0.4, 4, Z - 0.6); g.add(f); g.userData.fan = f; g.userData.lime = s.lime; }
  // framed pictures and a clock that shows the village time
  const art = (k, w, h) => { const c = document.createElement('canvas'); c.width = 160; c.height = 200; const x = c.getContext('2d'), sky = x.createLinearGradient(0, 0, 0, 200); const P = [['#f7c98a', '#e88a5a', '#2f6b8a'], ['#cfe8f2', '#a8d4c8', '#4a8a4a'], ['#f4ead2', '#e8d2a4', '#8a5a33']][k % 3]; sky.addColorStop(0, P[0]); sky.addColorStop(0.6, P[1]); x.fillStyle = sky; x.fillRect(0, 0, 160, 200);
    if (k % 3 === 0) { x.fillStyle = '#fff2c0'; x.beginPath(); x.arc(104, 92, 17, 0, 7); x.fill(); x.fillStyle = P[2]; x.fillRect(0, 118, 160, 82); x.fillStyle = '#5a3320'; x.beginPath(); x.moveTo(40, 132); x.quadraticCurveTo(75, 156, 112, 132); x.lineTo(104, 128); x.lineTo(48, 128); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(76, 126); x.lineTo(76, 74); x.lineTo(106, 120); x.fill(); }
    else if (k % 3 === 1) { x.fillStyle = P[2]; x.fillRect(0, 150, 160, 50); x.strokeStyle = '#7a5a3a'; x.lineWidth = 7; x.beginPath(); x.moveTo(72, 165); x.quadraticCurveTo(76, 110, 92, 72); x.stroke(); x.strokeStyle = '#2f7a3a'; x.lineWidth = 6; for (let a = 0; a < 7; a++) { x.beginPath(); x.moveTo(92, 72); const q = a * 0.9 + 0.2; x.quadraticCurveTo(92 + Math.cos(q) * 30, 58 + Math.sin(q) * 12, 92 + Math.cos(q) * 52, 84 + Math.sin(q) * 26); x.stroke(); } }
    else { x.strokeStyle = P[2]; x.lineWidth = 2; for (let r = 12; r < 74; r += 12) for (let a = 0; a < 8; a++) { x.save(); x.translate(80, 100); x.rotate(a * Math.PI / 4); x.strokeRect(-r / 2, -r, r, r * 2); x.restore(); } }
    const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: T })); return m; };
  [[1.75, 2.35, 0.62, 0.78], [2.62, 2.5, 0.62, 0.78], [3.5, 2.32, 0.62, 0.78], [4.36, 2.48, 0.62, 0.78]].slice(0, 3 + seed % 2).forEach(([x, y, w, h], k) => { slab(w + 0.12, h + 0.12, 0.05, wood, x, y, Z - 5.42); const a = art(seed + k, w, h); a.position.set(x, y, Z - 5.39); g.add(a); });
  { const c = cyl(0.27, 0.05, 0xfdfbf2, 0.35, 3.0, Z - 5.42); c.rotation.x = Math.PI / 2; const ring = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.025, 8, 28), wood); ring.position.set(0.35, 3.0, Z - 5.4); g.add(ring); const h = hourNow(); [[h / 12, 0.14, 0.03], [h % 1, 0.21, 0.018]].forEach(([f, l, w]) => { const b = box(w, l, 0.012, 0x222222, 0, 0, 0); const a = -f * Math.PI * 2; b.position.set(0.35 - Math.sin(a) * l / 2, 3.0 + Math.cos(a) * l / 2, Z - 5.38); b.rotation.z = a; }); }
  put('wooden_bookshelf_worn', 7.1, Z - 0.2, -Math.PI / 2, 1.0); solid(7.2, Z - 0.2, 0.8, 1.6); put('drawer_cabinet', -7.0, Z + 1.2, Math.PI / 2, 0.7); solid(-7.1, Z + 1.2, 0.8, 1.2);
  put('potted_plant_01', -6.8, Z - 4.8, 0.4, 1.3); solid(-6.8, Z - 4.8, 0.8, 0.8); put('potted_plant_01', 6.7, Z + 4.7, 1.7, 1.2);
  slab(0.08, 2.3, 1.2, wood, -7.42, 1.15, Z + 4.4); slab(0.1, 2.44, 0.1, trim, -7.4, 1.2, Z + 3.74); slab(0.1, 2.44, 0.1, trim, -7.4, 1.2, Z + 5.06); slab(0.1, 0.1, 1.4, trim, -7.4, 2.4, Z + 4.4); slab(1.1, 0.03, 0.7, pbr('fabric', 0.8, 0.5, 0x7a4a34), -6.5, 0.02, Z + 4.4);
  // a different corner in every home
  const ix = -5.0, iz = Z - 4.3;
  if (n.name === 'Farzu') { box(0.1, 1.9, 0.1, 0x8a5a33, ix - 0.5, 0.95, iz); box(0.1, 1.9, 0.1, 0x8a5a33, ix + 0.5, 0.95, iz); box(1.3, 0.9, 0.06, 0xfdf8e8, ix, 1.4, iz - 0.1); box(0.9, 0.6, 0.07, 0x5aa0d8, ix, 1.4, iz - 0.06); ball(0.15, 0xd8433a, ix - 0.3, 1.5, iz - 0.02); for (let k = 0; k < 9; k++) box(0.55, 0.45, 0.04, [0xf4b6c2, 0xcfe8a8, 0xfff0a0][k % 3], -7.45 + 0.0, 1.3 + (k % 3) * 0.55, Z + 0.2 + Math.floor(k / 3) * 0.7).rotation.y = Math.PI / 2; }
  else if (n.name === 'Imran') { box(1.2, 0.5, 0.8, 0x9a6a3a, ix, 0.25, iz); for (let k = 0; k < 6; k++) ball(0.17, 0xf2a42a, ix - 0.4 + (k % 3) * 0.4, 0.62, iz - 0.2 + Math.floor(k / 3) * 0.4); box(0.12, 1.4, 0.06, 0xd8b078, ix + 1.0, 0.7, iz + 0.2).rotation.z = 0.12; box(0.2, 0.5, 0.06, 0xd8b078, ix + 1.0, 1.35, iz + 0.2); }
  else if (n.name === 'Jira') { box(1.3, 0.7, 0.8, 0x5b3a22, ix, 0.35, iz); box(0.5, 0.4, 0.4, 0x2a2a30, ix, 0.9, iz); box(0.12, 0.3, 0.12, 0xaaaaaa, ix + 0.2, 1.2, iz); [0xc94f6a, 0x2d5fa8, 0xe8b13a].forEach((c, k) => { const o = cyl(0.17, 0.9, c, ix + 1.1 + k * 0.3, 0.45, iz + 0.1); }); }
  else if (n.name === 'Yusuf') { const net = box(1.8, 1.5, 0.04, 0x8fb4c8, ix, 2.0, Z - 5.38); net.material.transparent = true; net.material.opacity = 0.55; cyl(0.03, 2.2, 0x6a4a2b, ix + 1.5, 1.1, iz + 0.5).rotation.z = 0.2; cyl(0.03, 2.2, 0x6a4a2b, ix + 1.8, 1.1, iz + 0.5).rotation.z = 0.15; box(0.9, 0.18, 0.35, 0x2a7fb8, ix, 0.55, iz + 0.3); box(1.2, 0.5, 0.6, 0x6a4a2b, ix, 0.25, iz + 0.3); }
  else if (n.name === 'Fati') { box(2.0, 0.1, 0.5, 0x6a4a2b, ix, 1.4, iz); box(2.0, 0.1, 0.5, 0x6a4a2b, ix, 2.1, iz); [0xd8433a, 0xe8b13a, 0x4a9a5a, 0x8a4a2b, 0xc94f6a].forEach((c, k) => { cyl(0.13, 0.32, c, ix - 0.8 + k * 0.4, 1.61, iz, 0.12); cyl(0.13, 0.32, [0x4a9a5a, 0xd8433a, 0xe8b13a, 0xc94f6a, 0x8a4a2b][k], ix - 0.8 + k * 0.4, 2.31, iz, 0.12); }); box(1.2, 0.75, 0.6, 0x9a6a3a, ix, 0.38, iz + 0.1); }
  else if (n.name === 'Hamza') { box(2.4, 2.8, 0.5, 0x5b3a22, ix, 1.4, iz); for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) box(0.22, 0.45, 0.32, [0xd8433a, 0x2f6b9a, 0xe8b13a, 0x4a9a5a, 0x8a4a8a][(r + k) % 5], ix - 0.9 + k * 0.3, 0.55 + r * 0.62, iz + 0.12); ball(0.35, 0x3a6a9a, ix + 1.7, 0.9, iz + 0.6); box(0.5, 0.7, 0.5, 0x5b3a22, ix + 1.7, 0.35, iz + 0.6); }
  else if (n.name === 'Affu') { box(2.0, 1.0, 0.7, 0x9a6a3a, ix, 0.5, iz); cyl(0.2, 0.4, 0xd8a83a, ix - 0.4, 1.2, iz, 0.14); [0.1, 0.3, 0.5].forEach((dx) => cyl(0.07, 0.1, 0xffffff, ix + dx, 1.05, iz - 0.1)); for (let k = 0; k < 8; k++) box(0.3, 0.3, 0.03, [0xd8433a, 0xe8b13a, 0x2f9e6b, 0x2d5fa8][k % 4], -2.2 + k * 0.6, 3.5 - Math.abs(k - 3.5) * 0.06, Z - 5.35); }
  else if (n.name === 'Bilal') { box(2.0, 0.12, 0.9, 0x9a6a3a, ix, 0.9, iz); [[-0.9, -0.35], [0.9, -0.35], [-0.9, 0.35], [0.9, 0.35]].forEach(([dx, dz]) => box(0.12, 0.88, 0.12, 0x6a4a2b, ix + dx, 0.44, iz + dz)); box(0.9, 0.25, 0.4, 0xc99a5a, ix - 0.3, 1.1, iz); box(1.6, 0.06, 0.3, 0xd8b078, ix + 0.1, 0.55, iz + 0.5); cyl(0.04, 0.5, 0xd8b078, ix + 0.7, 1.1, iz); }
  else { box(1.4, 0.6, 0.7, 0x9a6a3a, ix, 0.3, iz); }
  solid(ix, iz + 0.15, 2.0, 1.3);
  const dome = new THREE.Mesh(new THREE.BoxGeometry(70, 40, 70), new THREE.MeshBasicMaterial({ color: 0x2a211b, side: THREE.BackSide })); dome.position.set(0, 12, Z); g.add(dome);
  [[0, 3.4, 0.5, 26], [-4, 3, 3, 16], [3.4, 3.1, -1.6, 22]].forEach(([x, y, z, k]) => { const l = new THREE.PointLight(0xfff0d8, k, 18, 1.8); l.position.set(x, y, Z + z); g.add(l); });
  const idx = neighbourNpcs.findIndex((q) => q.n.name === n.name), host = makeAvatar(neighbourLook(n, idx), null, n.name);
  host.group.position.set(5.4, 0, Z - 1.4); host.group.rotation.y = -Math.PI / 2; g.add(host.group);
  scene.add(g); return { n, g, host, walls, bounds: { x0: -7.6, x1: 7.6, z0: GZ - 5.6, z1: GZ + 5.6 }, tea: false, meal: false };
}
function enterGuest(n) {
  const hr = hourNow();
  { const P = planOf(n.name); if (P.gone) return say(P.why === 'asleep' ? 'The lights are off at ' + n.name + "'s. Come back during the day" : n.name + ' is at the masjid now and will be back soon', 4500); }
  if ((life.rel[n.name] || 0) < 5) return showDialog('You knock, but you hardly know ' + n.name + ' yet.\n"Salaam! Lovely to see you, but let us chat outside first."', [{ label: 'Chat now', cls: 'primary', fn() { talk.open(n.name); } }, { label: 'Leave' }]);
  if (viaUI) return doorway(() => enterGuest(n));
  snd.sfx.door(); guest = buildGuest(n); state.x = -6.0; state.z = GZ + 4.2; state.ry = -Math.PI / 2; setInside(true); home.group.visible = false; camera.position.set(-5, 6, GZ + 9); camTarget.set(-5, 1, GZ + 3);
  say('Welcome, ' + n.name + ' invites you in', 3500);
}
ACTIONS.hallOut = () => doorway(exitHall);
ACTIONS.hallRead = () => startBusy('Reading quietly', 8, { pose: 'kneel', onEnd() { gain('fun', 5); gain('energy', 4); saveLife(); drawNeeds(); say('A calm heart and a clear mind.', 3000); } });
ACTIONS.hallPray = () => { if (((life.jobCd || {}).pray || 0) > Date.now()) return say('You have already prayed. Come back a little later.', 3500); state.ry = Math.PI; if (hall && hall.begin) hall.begin(); startBusy('Praying', 46.4, { pose: 'pray', onEnd() { life.jobCd = life.jobCd || {}; life.jobCd.pray = Date.now() + 5 * 60000; const w = (life.wudu || 0) > Date.now(); gain('love', w ? 9 : 6); gain('fun', 6); trackGoal('pray'); saveLife(); drawNeeds(); say('Peace fills your heart.', 4000); } }); };
function exitGuest() { if (!guest) return; const n = guest.n; endBusy(true); snd.sfx.door(); scene.remove(guest.g); guest = null; state.x = n.door.x + n.fx * 1.6; state.z = n.door.z + n.fz * 1.6; state.ry = Math.atan2(n.fx, n.fz); setInside(false); }
function guestNear() {
  if (!guest) return null; let o; const n = guest.n, hx = guest.host.group.position, d = (x, z) => Math.hypot(state.x - x, state.z - (GZ + z));
  if (Math.hypot(hx.x - state.x, hx.z - state.z) < 2.4 && np(o = { id: 'guesthost', label: (guest.tea ? 'Chat with ' : 'Have tea with ') + n.name })) return o;
  if (d(-6.2, 4.6) < 1.8 && np(o = { id: 'leaveguest', label: 'Leave ' + n.name + "'s home" })) return o;
  if (d(3.0, -3.1) < 1.0 && np(o = { id: 'guestsofa', label: 'Sit on the sofa' })) return o;
  if (d(4.3, 1.5) < 1.2 && np(o = { id: 'guestdine', label: guest.meal ? 'The table is cleared' : 'Share a meal at the table' })) return o;
  if (d(-5.0, -2.9) < 1.5 && np(o = { id: 'guestitem', label: 'Take a look at that corner' })) return o;
  if (d(0.5, -4.4) < 1.6 && np(o = { id: 'guestlook', label: 'Look at the clock and photos' })) return o;
  return null;
}
ACTIONS.visitHome = (o) => enterGuest(o.n); ACTIONS.leaveguest = () => doorway(exitGuest); ACTIONS.guestlook = () => { const t = clockText(); say('The wall clock says ' + t + '. ' + (PHOTO[guest.n.name] || 'Family photos hang in a neat row.'), 7000); };
ACTIONS.guestitem = () => say(ITEM[guest.n.name] || 'A neat little corner.', 7000);
ACTIONS.guestsofa = () => { state.x = 3.05; state.z = GZ - 4.55; state.ry = 0; startBusy('Resting on the sofa', 6, { pose: 'sit', onEnd() { gain('energy', 12); gain('fun', 5); saveLife(); say('The sofa is so soft. You feel rested.', 3000); } }); };
function hostSit(x, z, ry) { const h = guest.host, p = h.group.position; if (!guest.hostHome) guest.hostHome = { x: p.x, z: p.z, ry: h.group.rotation.y }; guest.sit = true; p.set(x, 0, z); h.group.rotation.y = ry; h.setPose('sit'); }
function hostStand() { if (!guest || !guest.sit) return; const h = guest.host, o = guest.hostHome; guest.sit = false; h.setPose(null); if (o) { h.group.position.set(o.x, 0, o.z); h.group.rotation.y = o.ry; } }
ACTIONS.guestdine = () => { if (guest.meal) return say('You already ate well. The table has been cleared.', 3000); guest.meal = true; const n = guest.n; faceTo(4.3, GZ + 3.88, Math.PI); hostSit(2.8, GZ + 3.0, Math.PI / 2); startBusy('Sharing a meal', 7, { pose: 'eat', prop: 'hdish0', cleanup: hostStand, onEnd() { gain('food', 25); gain('fun', 8); life.rel[n.name] = Math.min(100, (life.rel[n.name] || 0) + 4); saveLife(); drawNeeds(); say(n.name + ' served rice, curry and a sweet. It was delicious!', 4500); } }); };
ACTIONS.guesthost = () => { const n = guest.n; if (!guest.tea) serveTea(n); talk.open(n.name); };
function serveTea(n) {
  guest.tea = true; if (guest.g.userData.tea) guest.g.userData.tea.visible = true; trackGoal('tea'); const invited = life.invite && life.invite.name === n.name && life.invite.until > Date.now(); life.rel[n.name] = Math.min(100, (life.rel[n.name] || 0) + (invited ? 12 : 6)); gain('fun', 12); gain('love', 3); gain('food', 8);
  life.diary = life.diary || []; life.diary.push({ t: Date.now(), kind: 'visit', title: 'At ' + n.name + "'s home", text: n.name + ' served us tea and we chatted for a long time.' }); kind.deed(n.name, 'tea'); if (invited) { life.invite = null; life.snacks++; gain('love', 4); } saveLife(); drawNeeds();
  say(n.name + (invited ? ' was so happy you came, and packed some sweets for you' : ' pours you a warm glass of tea'), 4500);
}
// a talk at somebody's home: we sit side by side on their sofa with tea, half turned to each other, and the camera comes close
let seatT = 0;
const tags = (on, o) => { for (const a of [me, partner, guest && guest.host, o && o.av]) if (a && a.tag) a.tag.visible = on; };
function sitTalk(on) {
  clearTimeout(seatT); if (!guest) return; if (!on) { seatT = setTimeout(() => { if (guest && guest.talking) { guest.talking = false; endBusy(true); } }, 60); return; }
  if (guest.talking) return; startBusy('Talking', 1e9, { pose: 'sit', y: 0.13, cleanup() { if (guest) { guest.talking = false; guest.host.group.position.y = 0; } tags(true); hostStand(); setCarry(me, null); talk.close(); } });
  guest.talking = true; tags(false); faceTo(2.45, GZ - 4.38, 0.5); hostSit(3.65, GZ - 4.38, -0.5); guest.host.group.position.y = 0.13; guest.host.setPose('talk2');
}
// the camera while talking: in front of the sofa indoors, or beside the two of us outdoors where nothing blocks the view
const talkEye = new THREE.Vector3(), talkAt = new THREE.Vector3(); let talkNpc = null;
// while we look closely at our birds or fish nobody stands in the way: whoever is between the camera and the cage is left out of the picture
function outOfView() {
  const q = petEye.p.rec, c = camera.position, dx = q.x - c.x, dz = q.z - c.z, l2 = dx * dx + dz * dz || 1;
  return [me && me.group, partner && partner.group, myPet, partnerPet].filter((o) => { if (!o || !o.isObject3D || !o.visible) return false; const p = o.position, t = Math.max(-0.4, Math.min(1, ((p.x - c.x) * dx + (p.z - c.z) * dz) / l2)); if (Math.hypot(p.x - c.x - dx * t, p.z - c.z - dz * t) > 0.95) return false; o.visible = false; return true; });
}
function talkCam(dt) {
  const tall = innerHeight > innerWidth;
  if (guest && guest.talking) { talkEye.set(3.05, tall ? 1.7 : 1.5, GZ + (tall ? 0.35 : -1.75)); talkAt.set(3.05, tall ? 0.8 : 0.72, GZ - 4.5); }
  else if (talkNpc && !inside) { const p = talkNpc.av.group.position, mx = (p.x + state.x) / 2, mz = (p.z + state.z) / 2, y = state.y, dx = p.x - state.x, dz = p.z - state.z, d = Math.hypot(dx, dz) || 1, R = (tall ? 3.9 : 2.5) + d * 0.45;
    if (!talkNpc.eye) { let best = null, bd = 1e9; for (const s of [1, -1]) for (const k of [0, 0.5, -0.5]) { const ex = mx + (-dz / d * s * Math.cos(k) + dx / d * Math.sin(k)) * R, ez = mz + (dx / d * s * Math.cos(k) + dz / d * Math.sin(k)) * R; let hit = 0; for (let u = 0.35; u <= 1; u += 0.13) { const qx = mx + (ex - mx) * u, qz = mz + (ez - mz) * u; if (BUILDINGS.some((b) => b.h > 1.3 && inBuilding(b, qx, qz, 0.35))) hit = 1; } const c = hit * 50 + Math.hypot(ex - camera.position.x, ez - camera.position.z) + Math.abs(k) * 3 - ((ex - mx) * (talkNpc.n.fx || 0) + (ez - mz) * (talkNpc.n.fz || 0)) * 4; if (c < bd) { bd = c; best = { x: ex, z: ez, hit }; } } talkNpc.eye = best; }
    if (talkNpc.eye.hit) return false; talkEye.set(talkNpc.eye.x, y + 1.6, talkNpc.eye.z); talkAt.set(mx, y + (tall ? 1.05 : 0.95), mz); }
  else if (petEye) { const q = petEye.p.rec, d = petEye.d * (tall ? petEye.tall || 1.9 : 1), fx = Math.sin(q.ry), fz = Math.cos(q.ry); talkEye.set(q.x + fx * d, petEye.y + 0.12, q.z + fz * d); talkAt.set(q.x, petEye.y, q.z); }
  else if (feastBack) { feastBack.guests.forEach((q) => q.av.update(dt, 0)); const q = busy ? Math.min(1, busy.t / busy.dur) : 0; talkEye.set(tall ? 0 : 1.1 - q * 2.2, tall ? 3.0 : 2.35, FZ + (tall ? 4.6 : 3.6)); talkAt.set(tall ? 1.7 : 0, tall ? 0.5 : 0.85, FZ - 1.6); }
  else return false;
  camera.position.lerp(talkEye, Math.min(1, dt * 4)); camTarget.lerp(talkAt, Math.min(1, dt * 5)); camera.lookAt(camTarget); return true;
}
// ---- a village feast: all the neighbours come and sit down in front of the Chathiram ----
// every inside world has its own stretch of z: 0 = outside, then our home, a neighbour's home, the masjid, the feast, and one for each shop
const zoneOf = (z) => z < 1900 ? 0 : z < 1972 ? 5 : z < 2030 ? 1 : z < 2100 ? 2 : z < 2190 ? 3 : z < 2280 ? 4 : z < 3600 ? 10 + Math.floor((z - 2300) / 40) : 100 + Math.floor((z - 3680) / 40);
const whereText = (z) => { const q = zoneOf(z); return ['', ' (at the family home)', ' (visiting a neighbour)', ' (at the masjid)', ' (at the feast)', ' (at home)'][q] ?? ' (' + placeName(z) + ')'; };
const placeName = (z) => { const k = Object.keys(INSIDES).find((q) => Math.abs(roomZ(q) - z) < 18); return k ? 'in ' + INSIDES[k].name : 'at the masjid'; };
let feastBack = null; const FZ = 2220;
function feastHall() {
  const g = new THREE.Group(), white = pbr('wall', 5, 1.2, 0xf6efe2), slab = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
  const M = (c, r = 0.8) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), floorM = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), r = mulberry(5); for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { x.fillStyle = (a + b) % 2 ? '#e6d9c2' : '#ddceb4'; x.fillRect(a * 128, b * 128, 128, 128); } for (let k = 0; k < 900; k++) { x.fillStyle = ['rgba(120,90,60,.16)', 'rgba(255,255,255,.25)', 'rgba(90,70,60,.12)'][k % 3]; x.fillRect(r() * 256, r() * 256, 1 + r() * 2.5, 1 + r() * 2.5); } x.strokeStyle = 'rgba(110,90,70,.55)'; x.lineWidth = 2; x.strokeRect(0, 0, 128, 128); x.strokeRect(128, 128, 128, 128); x.strokeRect(128, 0, 128, 128); x.strokeRect(0, 128, 128, 128); const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; T.wrapS = T.wrapT = THREE.RepeatWrapping; T.repeat.set(13, 10); T.anisotropy = 4; return new THREE.MeshStandardMaterial({ map: T, roughness: 0.38 }); })(), cloth = pbr('fabric', 5, 1, 0xffffff), red = M(0xa8322a), leaf = M(0x4f9a3a, 0.5), rib = M(0x9cc46a), steel = new THREE.MeshStandardMaterial({ color: 0xd5d9dc, metalness: 0.8, roughness: 0.3 });
  slab(60, 0.1, 60, M(0x2a211b), 0, -0.2, FZ); slab(16, 0.2, 12, floorM, 0, -0.1, FZ); slab(16, 4.4, 0.3, white, 0, 2.2, FZ - 6); slab(0.3, 4.4, 12, white, -8, 2.2, FZ); slab(0.3, 4.4, 12, white, 8, 2.2, FZ); slab(16, 0.9, 0.06, red, 0, 0.45, FZ - 5.83);
  for (const x of [-5.2, 0, 5.2]) { slab(0.42, 4.2, 0.42, white, x, 2.1, FZ - 5.5); slab(0.6, 0.16, 0.6, red, x, 0.08, FZ - 5.5); slab(0.6, 0.14, 0.6, red, x, 4.1, FZ - 5.5); }
  // mango-leaf and flower string from pillar to pillar
  { const lg = new THREE.SphereGeometry(0.07, 8, 6), n = 78, ma = new THREE.InstancedMesh(lg, M(0xf2a21c), n), gr = new THREE.InstancedMesh(new THREE.ConeGeometry(0.05, 0.28, 4), M(0x3f7f2f), n), m4 = new THREE.Matrix4(); for (let k = 0; k < n; k++) { const x = -7.6 + k * 15.2 / (n - 1), y = 3.62 - Math.abs(Math.sin((x + 5.2) / 5.2 * Math.PI)) * 0.42; ma.setMatrixAt(k, m4.makeTranslation(x, y, FZ - 5.2)); gr.setMatrixAt(k, m4.makeRotationX(Math.PI).setPosition(x + 0.09, y - 0.18, FZ - 5.2)); } g.add(ma, gr); }
  // two long tables, a banana leaf with rice, curries, sweet and a tumbler for each guest
  for (const s of [-1, 1]) { const x = s * 2.15; slab(1.0, 0.05, 6.6, cloth, x, 0.74, FZ - 1.2); for (const e of [-1, 1]) slab(0.02, 0.34, 6.6, cloth, x + e * 0.5, 0.57, FZ - 1.2); for (const z of [-3, 0, 3]) for (const e of [-1, 1]) slab(0.05, 0.74, 0.05, M(0x5a5f66), x + e * 0.4, 0.37, FZ - 1.2 + z); }
  const spots = []; for (const s of [-1, 1]) for (const e of [-1, 1]) for (let k = 0; k < 5; k++) spots.push([s * 2.15 + e * 0.82, FZ - 3.9 + k * 1.3, -e * Math.PI / 2, s * 2.15 + e * 0.26]);
  const rice = new THREE.SphereGeometry(0.075, 12, 8, 0, 6.3, 0, 1.6), dab = new THREE.SphereGeometry(0.035, 10, 6, 0, 6.3, 0, 1.6), col = [0xc26a24, 0xe0b030, 0x6a8f2f, 0xf3ead2], seat = M(0xb8342c, 0.45);
  spots.forEach(([x, z, , tx], k) => { const l = new THREE.Mesh(new THREE.CircleGeometry(0.2, 18), leaf); l.rotation.x = -Math.PI / 2; l.scale.set(0.78, 1.35, 1); l.position.set(tx, 0.771, z); g.add(l); slab(0.012, 0.004, 0.52, rib, tx, 0.774, z).castShadow = false; const r = new THREE.Mesh(rice, M(0xfbf8ee)); r.position.set(tx, 0.772, z); g.add(r); col.forEach((c, q) => { const d = new THREE.Mesh(dab, M(c, 0.5)); d.position.set(tx + (tx > x ? 1 : -1) * 0.1, 0.772, z - 0.16 + q * 0.105); g.add(d); }); const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.028, 0.1, 12), steel); cup.position.set(tx + (tx > x ? 1 : -1) * 0.03, 0.82, z + 0.33); g.add(cup); slab(0.36, 0.04, 0.36, seat, x, 0.45, z); for (const a of [-1, 1]) for (const b of [-1, 1]) slab(0.03, 0.45, 0.03, seat, x + a * 0.15, 0.22, z + b * 0.15); });
  [[0, 3.8, -2.5, 34], [-4.5, 3.6, 2, 26], [4.5, 3.6, 2, 26]].forEach(([x, y, z, k]) => { const l = new THREE.PointLight(0xfff0d8, k, 20, 1.8); l.position.set(x, y, FZ + z); g.add(l); });
  return { g, spots };
}
function feastScene(on) {
  if (on && !feastBack) { const H = feastHall(), back = { x: state.x, z: state.z, ry: state.ry }; const guests = neighbourNpcs.map((o) => ({ av: o.av, o, x: o.av.group.position.x, z: o.av.group.position.z, ry: o.av.group.rotation.y, hold: o.hold, vis: o.av.group.visible }));
    const rr = mulberry(77), order = [2, 7, 12, 15, 1, 6, 11, 16, 3, 8, 13, 18, 0, 5, 10]; const mine = 17; for (let k = 0; k < 6; k++) { const av = makeAvatar(randomPerson(rr, k % 2 ? 'f' : 'm')); scene.add(av.group); guests.push({ av, extra: 1 }); }
    scene.add(H.g); feastBack = { H, guests, back, yaw }; setInside(true);
    guests.forEach((q, i) => { const s = H.spots[order[i]]; if (q.o) q.o.hold = true; q.av.group.visible = true; if (q.av.tag) q.av.tag.visible = false; q.av.group.position.set(s[0], 0, s[1]); q.av.group.rotation.y = s[2]; setCarry(q.av, null); q.av.setPose(i % 4 === 3 ? 'talk2' : 'eat'); }); const s = H.spots[mine]; faceTo(s[0], s[1], s[2]); camera.position.set(1.2, 2.5, FZ + 4.2); camTarget.set(0, 0.85, FZ - 1.6); }
  else if (!on && feastBack) { const F = feastBack; feastBack = null; F.guests.forEach((q) => { if (q.extra) { scene.remove(q.av.group); return; } q.av.setPose(null); if (q.av.tag) q.av.tag.visible = true; q.av.group.position.set(q.x, 0, q.z); q.av.group.rotation.y = q.ry; q.o.hold = q.hold; q.av.group.visible = q.vis; q.o.act = null; q.o.plan = undefined; }); scene.remove(F.H.g); F.H.g.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); faceTo(F.back.x, F.back.z, F.back.ry); setInside(false); camera.position.set(state.x, 5, state.z + 6); }
}
fridge = createFridgeView({ swipe, life, get: homeGet, put: homeSet, bagCount, bagCap, room: () => bagUI.cap() - bagUI.used(), say, save: () => { saveLife(); drawNeeds(); }, icon: iconFor, label: (k) => BAGNAME[k] || (CROPS[k] ? CROPS[k].name : WILD_ITEMS[k] ? WILD_ITEMS[k].name : k), eat: eatFood, eats: EAT, bag: () => bagUI.open(), click: () => snd.sfx.click && snd.sfx.click(), sound: (o) => { const s = snd.sfx[o ? 'fridgeOpen' : 'fridgeClose']; if (s) s(); }, state, free: (q) => collide(q, 0.3, home.bounds), unshift: () => { camera.clearViewOffset(); camera.updateProjectionMatrix(); }, papers: (v) => { if (curHome && mem) mem.papers(v); } });
document.querySelector('.acts').addEventListener('click', () => { if (fridge.on) fridge.close(); }, true);
ground = createGround({ known: (k) => ['meals', 'snacks'].includes(k) || Object.hasOwn(BAGNAME, k) || Object.hasOwn(CROPS, k) || Object.hasOwn(WILD_ITEMS, k), send: (d) => net.sendAct(d), on: () => net.connected(), name: () => pairName(), draw: () => drawNeeds(), life, state, scene, say, save: saveLife, homeGet, homeSet, room: () => bagCap() - bagCount(), fit: (q) => footStep(q, state.x, state.z) });
bagUI = createBagUI({ ground: () => ground, click: () => snd.sfx.click(), guide: (g) => setGuide(g), hands: () => { const nb = packOn() ? 0 : 1; if (life.pbag && !bagCount() && packOn() && inside) life.pbag = 0; if ((profile.outfit.nb || 0) !== nb) { profile.outfit.nb = nb; saveProfile(); net.sendLook(helloData()); } if (!busy) holdThing(null); }, canDrop: () => swim.in ? 'Come out of the water first.' : driving || passenger || (cab && cab.riding()) || boating ? 'Get down first, then put it on the ground.' : guest || hall ? 'Not in here. Put it down outside or at home.' : roof.zone || (nh && nh.zone) ? 'Put it down downstairs.' : '', life, homeGet, homeSet, bagCount, bagCap, say, save: () => { saveLife(); drawNeeds(); }, icon: (k) => k === 'umbrella' ? '🌂' : iconFor(k), label: (k) => k === 'umbrella' ? 'Umbrella' : BAGNAME[k] || (CROPS[k] ? CROPS[k].name : WILD_ITEMS[k] ? WILD_ITEMS[k].name : k), atHome: () => inside && !guest && !hall, unpack: unpackBag, eat: eatFood, mate: () => kitchen && partner && partnerTarget && zoneOf(partner.group.position.z) === zoneOf(state.z) && Math.hypot(partner.group.position.x - state.x, partner.group.position.z - state.z) < 4 ? (partnerInfo && partnerInfo.name) || 'your partner' : '', give: (k) => kitchen.give(k), raining: () => isRain, rain: () => applyRain(), canUpgrade: () => bagUpLevel() < BAG_UP.length });
roof = createRooftop({ me: () => me, sfx: snd.sfx, doing: () => busy ? [busy.name, busy.t / busy.dur] : null, THREE, life, scene, state, HOME_POS, homeAt, net, saveLife, gain, say, showDialog, startBusy, drawNeeds, bagAdd, hourNow, hold: holdThing, track: (k) => trackGoal(k), tier: () => life.houseTier, raining: () => isRain, inside: () => inside, together: () => partnerNear(), yaw: (y) => { yaw = y; pitch = 0.3; }, goHome: () => enterHome(0),
  leaveInside: () => { snd.sfx.door(); if (inside) setInside(false); }, foam: (x, y, z) => spawn('steam', x, y, z, 0.2, 0.7, 0.3), hearts: () => { for (let i = 0; i < 7; i++) spawn('heart', state.x + (Math.random() - 0.5) * 1.4, state.y + 1.4 + Math.random(), state.z + (Math.random() - 0.5) * 1.4, 0.8, 1.6, 0.4); } });
window.__roof = roof;
const seaLife = window.__sea = createSeaLife({ scene, say: (a, b) => say(a, b), life, saveLife, gain, diary: (s) => diaryAdd(s) });
nh = buildNewHome({ offer, pay: (n) => { if (n < 0 ? life.coins < -n : false) return false; life.coins += n; saveLife(); drawNeeds(); return true; }, carry: (t) => { heldNow = undefined; holdThing(t); }, stand: (x, z) => { const q = { x, z }; footStep(q, state.x, state.z); state.x = q.x; state.z = q.z; }, bar: (on, name) => { $('placeName').textContent = on ? name + ' · walk to the new place' : ''; $('placeRot').classList.toggle('hidden', on); $('placeOk').textContent = on ? 'Put it here' : 'Place'; $('placeOk').disabled = false; $('place').classList.toggle('hidden', !on); }, doing: () => busy ? [busy.name, busy.t / busy.dur] : null, poo: () => poo, scene, state, life, wash: roof.washing, save: saveLife, send: (d) => net.sendAct(d), say, showDialog, startBusy, gain, day: () => dayKey(), track: (k) => trackGoal(k), together: () => !!partnerNear(), inside: () => inside, night: () => { const h = hourNow(); return Math.max(0, Math.min(1, (h < 12 ? 6.4 - h : h - 17.8) / 0.9)); }, foam: (x, y, z) => spawn('steam', x, y, z, 0.2, 0.5, 0.5), chirp: () => snd.sfx.pet('parrot'), eye: (e) => { petEye = e; }, upstairs: () => enterHome(1, true) });
poo = createFlowers({ stepTo: (x, z, r) => { state.ry = Math.atan2(x - state.x, z - state.z); const d = Math.hypot(x - state.x, z - state.z); if (nh.zone || inside || Math.abs(d - r) < 0.08) return; const q = { x: x - Math.sin(state.ry) * r, z: z - Math.cos(state.ry) * r }, g = { ...q }; footStep(q, state.x, state.z); if (Math.hypot(q.x - g.x, q.z - g.z) < 0.15) { state.x = q.x; state.z = q.z; state.ry = Math.atan2(x - q.x, z - q.z); } }, life, profile, state, homeGet, homeSet, bagAdd, say, gain, startBusy, showDialog, track: (k) => trackGoal(k), save: () => { saveLife(); drawNeeds(); }, saveProfile, rebuild: rebuildMe, send: () => net.sendLook(helloData()), act: (d) => net.sendAct(d), near: () => partnerNear(), partnerName: () => (partnerInfo && partnerInfo.name) || 'Your partner', mateWears: () => !!(partnerInfo && partnerInfo.build), again: () => blooms.again(), mate: () => partnerNear() ? (partnerInfo && partnerInfo.name) || 'your partner' : '' });
ACTIONS.flower = (o) => poo.pick(o.s.kind, o.s.key, inside ? state.y : undefined, o.s.x, o.s.z, o.s.y - state.y + (o.s.kind === 'bougain' ? 0.75 * o.s.h : 0.45 * o.s.h));
ACTIONS.nh = (o) => nh.act(o); ACTIONS.aviary = () => nh.aviary(); ACTIONS.nhup = () => doorway(() => changeFloor(true)); ACTIONS.nhdown = () => doorway(() => changeFloor(false)); ACTIONS.nhterr = () => { exitHome(); nh.toTerrace(); yaw = NEWHOME.ry + 0.9; };
ACTIONS.oonjal = () => { faceTo(8.0, OZ + 4.3, -Math.PI / 2); home.sway(1); startBusy('On the swing seat', 14, { pose: 'sit', sw: 'in', y: 0.05, cleanup() { home.sway(0); state.x = 7.1; }, onEnd() { gain('fun', 10); gain('energy', 6); if (partnerNear()) gain('love', 8); say('Slowly forward, slowly back. So peaceful.', 2500); } }); };
ACTIONS.winseat = () => showDialog('The window seat\n\nSoft cushions, a shelf of stories and a view of the village.', [{ label: '📖 Read a story', cls: 'primary', fn: () => bookMenu() }, { label: 'Look out of the window', fn() { faceTo(UPX + 0.6, OZ - 3.02, 0); startBusy('At the window', 8, { pose: 'sit', y: 0.1, cleanup() { state.z = OZ - 2.3; }, onEnd() { gain('fun', 8); gain('energy', 6); say('Goats on the road, children at play, and the masjid across the way.', 3500); } }); } }, { label: 'Close' }]);
ACTIONS.daybed = () => { faceTo(UPX - 4.05, OZ - 1.0, 0); $('fade').textContent = 'Zzz'; $('fade').classList.add('on'); startBusy('Resting', 6, { pose: 'sleep', y: 0.56, cleanup() { state.x = UPX - 3.1; }, onEnd() { gain('energy', 55); gain('fun', 4); say('A good rest upstairs', 2500); } }); };
artCorner = createArtCorner({ life, home: homes[1], UPX, OZ: HOME_Z[1], collide: (r) => addCollider(r, 1), save: saveLife, send: (d) => net.sendAct(d), say, showDialog, startBusy, gain, together: () => !!partnerNear(), me: () => profile.name || 'You', partnerName: () => pairName(), stand: (x, z) => faceTo(x, z, Math.PI) }); homes[1].objects.push(...artCorner.objects); ACTIONS.easel = () => artCorner.menu(); ACTIONS.artwall = () => artCorner.wall();
mem = createMemories({ tr: boardTr, onLang: boardPaint, festival: () => festivalToday(), life, homes, HOME_Z, HOME_POS, NEWHOME, scene, state, net, dayKey: () => dateKey(), hour: hourNow, saveLife, gain, say, showDialog, track: (k) => trackGoal(k), album: () => albumLoad(), diary: (s) => diaryAdd(s), where: () => inside ? 'in' : 'out', busy: () => !!busy, online: () => !!(net.conn && net.conn.open), partnerName: () => (partnerInfo && partnerInfo.name) || life.partnerName || 'my love', myName: () => profile.name,
  hearts: () => { for (let i = 0; i < 8; i++) spawn('heart', state.x + (Math.random() - 0.5) * 1.6, state.y + 1.4 + Math.random(), state.z + (Math.random() - 0.5) * 1.6, 0.8, 1.6, 0.4); }, cheer: () => { neighbourNpcs.slice(0, 6).forEach((o, i) => { if (o.av.group.visible && Math.hypot(o.av.group.position.x - state.x, o.av.group.position.z - state.z) < 25) setTimeout(() => speak(o.av.group, 'Congratulations, you two!', 5000), i * 900); }); } });
homes.forEach((h, i) => h.objects.push(...mem.objects(i)));
// our painting on the living room wall: tap it to stand right in front of it
const PIC = { x: -7.99, y: 1.72, z: HOME_Z[0] - 2.1, h: 1.6, w: 1.6 * 1046 / 1900, on: false, o: keepsake(1.6) }; PIC.o.rotation.y = Math.PI / 2; hangPic(curHome);
// it hangs in the home we are in, so it is always there when we come in
function hangPic(i) { if (typeof PIC0 === 'undefined') return; const [x, z] = PIC0[i]; PIC.x = x; PIC.z = z; PIC.o.position.set(x, PIC.y, z); homes[i].room.add(PIC.o); }
// a tap on the painting itself opens it, from anywhere in the room
function tapPicture(x, y) { const b = game.getBoundingClientRect(), rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2((x - b.left) / b.width * 2 - 1, 1 - (y - b.top) / b.height * 2), camera); if (rc.intersectObject(PIC.o, true).length) ACTIONS.ourpic(); }
homes[0].objects.push({ id: 'ourpic', label: 'Our picture', x: -6.9, z: PIC0[0][1], r: 1.9, tiers: [1, 2] }); homes[1].objects.push({ id: 'ourpic', label: 'Our picture', x: -2.0, z: PIC0[1][1] - 0.2, r: 1.2 }); const picSheet = document.createElement('div'); picSheet.id = 'picSheet'; picSheet.className = 'hidden'; picSheet.innerHTML = '<p>Our day with the little parrots 💚<br><small>Tap to step back</small></p>'; document.body.appendChild(picSheet);
const picOpen = (v) => { PIC.on = v; picSheet.classList.toggle('hidden', !v); document.body.classList.toggle('pic', v); if (!v) { camera.near = PIC.near; camera.updateProjectionMatrix(); } else PIC.near = camera.near; }; picSheet.onclick = () => picOpen(false); ACTIONS.ourpic = () => { state.x = PIC.x + 0.9; state.z = PIC.z + (curHome ? -1.1 : 1.1); state.ry = -Math.PI / 2; picOpen(true); };
 ACTIONS.memwall = () => mem.wallMenu(); ACTIONS.letters = () => mem.lettersMenu(); window.__mem = mem;
useHome(1); setInterval(() => nh.party(mem.festive()), 3000); nh.party(mem.festive());   // we live in the new home now
kitchen = createKitchen({ serving: () => !!(hall && hall.waiter && hall.waiter.bringing()), life, state, scene, homeGet, homeSet, bringIn, bagAdd, faceTo, startBusy, say, gain, save: saveLife, draw: drawNeeds, dialog: showDialog, track: (k) => trackGoal(k), diary: diaryAdd, festival: () => festivalToday() && festivalToday().id, label: (k) => BAGNAME[k] || (CROPS[k] ? CROPS[k].name : WILD_ITEMS[k] ? WILD_ITEMS[k].name : k), known: (k) => !!(['banana', 'guava', 'malli'].includes(k) || CROPS[k] || WILD_ITEMS[k] || ['meals', 'snacks', 'egg', 'milk'].includes(k)), steam: (x, y, z) => spawn('steam', x + (Math.random() - 0.5) * 0.02, y, z, 0.32, 1.5, 0.2, 0.3), hob: () => (inside && !guest && !hall ? home.hob : null), clearOf: (p) => clearOf(p), chair: (s) => tuckChair(s), heart: () => spawn('heart', state.x, 2, state.z, 0.5, 2, 0.45),
  partnerName: () => (partnerInfo && partnerInfo.name) || life.partnerName || 'your partner', partnerAt: () => !partner || !partnerTarget ? null : zoneOf(partner.group.position.z) === zoneOf(state.z) && Math.hypot(partner.group.position.x - state.x, partner.group.position.z - state.z) < 16 ? 'here' : 'away', close: () => partner && partnerTarget && zoneOf(partner.group.position.z) === zoneOf(state.z) && Math.hypot(partner.group.position.x - state.x, partner.group.position.z - state.z) < 4,
  table: () => inside && !guest && !hall ? placedItems.find((p) => p.it.use === 'eat' && p.node.visible) : null, chairAt: (s) => inside && !guest && !hall ? placedItems.some((p) => p.rec.id === 'chair' && Math.hypot(p.rec.x - s.x, p.rec.z - s.z) < 0.55) : !!hall, inRoom: (x, z) => x > home.bounds.x0 + 0.4 && x < home.bounds.x1 - 0.4 && z > home.bounds.z0 + 0.4 && z < home.bounds.z1 - 0.4, send: (d) => net.sendAct(d), busy: () => !!busy || driving || passenger, stop: (q) => endBusy(true), ask: (text, yes, no) => { askCb = [yes, no]; $('askText').textContent = text; $('ask').classList.remove('hidden'); clearTimeout(ask.t); ask.t = setTimeout(() => { if (askCb && askCb[0] === yes) { askCb = null; $('ask').classList.add('hidden'); no(); } }, 13000); }, pocket: (n) => { life.coins += n; drawNeeds(); }, guideHome: () => setGuide({ name: 'Home', x: HOME_DOOR_OUT.x, z: HOME_DOOR_OUT.z }) }); const ask = {};
const roadGap = (x, z) => { let b = 99, f = null; (VILLAGE.roads || []).forEach((r) => { for (let i = 0; i < r.pts.length - 1; i++) { const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], dx = bx - ax, dz = bz - az, u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), px = ax + dx * u, pz = az + dz * u, q = Math.hypot(px - x, pz - z) - (r.w || 4) / 2; if (q < b) { b = q; f = [px, pz]; } } }); return [b, f]; };
// a free place at the side of the road near a landmark
function roadSide(id) { const s = VILLAGE.lm[id] && VILLAGE.lm[id].spot; if (!s) return null; let best = null; for (let r = 3; r < 16; r += 1) for (let k = 0; k < 16; k++) { const x = s[0] + Math.cos(k * 0.3927) * r, z = s[1] + Math.sin(k * 0.3927) * r, [g, f] = roadGap(x, z); if (g < 0.85 || g > 2.6 || BUILDINGS.some((b) => inBuilding(b, x, z, 0.9)) || [...VILLAGE.colliders, ...VILLAGE.trees].some((c) => Math.hypot(c.x - x, c.z - z) < (c.r || 0.5) + 0.9)) continue; const v = r + Math.abs(g - 1.2) * 2; if (!best || v < best.v) best = { v, x, z, ry: Math.atan2(f[0] - x, f[1] - z) }; } return best; }
sadaqah = createSadaqah({ inside: () => inside, life, state, scene, makeAvatar: (d, a, n) => makeAvatar(d, a, n, true), place: roadSide, hour: hourNow, day: () => dayKey(), say, gain, save: saveLife, draw: drawNeeds, dialog: showDialog, startBusy, speak, track: (k) => trackGoal(k), face: (x, z) => { state.ry = Math.atan2(x - state.x, z - state.z); me.group.rotation.y = state.ry; }, person: (seed, g) => { const d = randomPerson(mulberry(seed), 'elder', g); d.outfit = Object.assign({}, d.outfit, g === 'f' ? { full: 'salwar', fullC: seed % 2 ? 12 : 24, fullP: 0, topC: 14, head: 'hijab', headC: 14, shoes: 'none', glasses: 'none' } : { full: '', top: 'halfshirt', topC: 16, topP: 0, bottom: 'lungi', bottomC: 12, head: 'topi', headC: 6, shoes: 'none', beard: 'full', beardC: 6, hairC: 6 }); return d; } });
fair = createFair({ warm: (g) => warm.add(g), life, state, scene, crowd, circles: VILLAGE.colliders, buildings: BUILDINGS, board: boardMesh, rng: mulberry, person: randomPerson, hour: hourNow, day: () => dateKey(), inside: () => inside, busy: () => !!busy || driving || passenger, say, gain, save: saveLife, draw: drawNeeds, dialog: showDialog, startBusy, stopBusy: () => endBusy(true), track: (k) => trackGoal(k), diary: diaryAdd, send: (d) => net.sendAct(d), me: () => me, yaw: () => yaw, setYaw: (v) => { yaw = v; }, run: (v) => { mgRun = v; }, eatAt: (...a) => eatAt(...a), openShop, balloon: () => { fairToy = Date.now() + 240000; holdThing(null); },
  mate: () => partner && partnerTarget ? (partnerInfo && partnerInfo.name) || 'your partner' : '', mateNear: (r) => partner && partnerTarget && zoneOf(partner.group.position.z) === zoneOf(state.z) && Math.hypot(partner.group.position.x - state.x, partner.group.position.z - state.z) < r,
  ask: (text, yes, no) => { askCb = [yes, no]; $('askText').textContent = text; $('ask').classList.remove('hidden'); clearTimeout(ask.t); ask.t = setTimeout(() => { if (askCb && askCb[0] === yes) { askCb = null; $('ask').classList.add('hidden'); no(); } }, 25000); } });
ACTIONS.fair = (o) => fair.open(o);
riders = createRiders({ state, rng: mulberry, person: randomPerson, makeAvatar, inside: () => inside || !!hall, max: () => /low|eco/.test(localStorage.getItem('namma.gfx')) ? 3 : 6, vehicles: () => [...traffic.map((t) => t.car), myVeh, partnerVeh, VILLAGE.standBus].filter(Boolean) }); window.__riders = riders; worship = createWorship({ scene, state, lm: LANDMARKS, rng: mulberry, person: randomPerson, makeAvatar, hour: hourNow, rain: () => isRain, inside: () => inside || !!hall, bell: (v) => snd.sfx.handbell(v) }); window.__worship = worship;
eve = createBeachEvening({ life, state, scene, coastZ, colliders: VILLAGE.colliders, rng: mulberry, person: randomPerson, makeAvatar, makeBoat: VILLAGE.makeBoat, hour: hourNow, rain: () => isRain, inside: () => inside || !!hall, busy: () => !!busy, mateNear: () => partnerNear(), dialog: showDialog, startBusy, gain, say, save: saveLife, draw: drawNeeds, day: () => dayKey(), send: (d) => net.sendAct(d), kite: () => kiteStart(), speak: (g, text) => { speak(g, text, 4400); const b = g.userData.bub; if (b) { b.scale.multiplyScalar(0.5); b.position.y = 1.95 + b.scale.y / 2; } } }); window.__eve = eve; const volley = createVolley({ scene, state, L: LANDMARKS.volleyball, mate: () => (partner && !partner.demo ? partner.group.position : null), hour: hourNow, rain: () => isRain, inside: () => inside || !!hall, busy: () => !!busy, rng: mulberry, person: randomPerson, makeAvatar, thump: (k) => snd.sfx.ball && snd.sfx.ball(k), speak: (g, text) => speak(g, text, 3000) }); window.__volley = volley;
ACTIONS.eve = (o) => eve.open(o);
const elderTalk = createElders({ state, life, dialog: showDialog, busy: startBusy, gain, say, save: saveLife, draw: drawNeeds, day: () => dayKey(), dayN: () => dayNo() }); ACTIONS.elder = (o) => elderTalk(o.key, o.av);
picker = createPlacePick({ life, say, save: saveLife });
cab = createCab({ pick: (o) => picker.open(o), kmh: KMH, life, state, TR, say, speak, gain, save: saveLife, draw: drawNeeds, dialog: showDialog, track: (k) => trackGoal(k), diary: diaryAdd, send: (d) => net.sendAct(d), horn: () => snd.sfx.horn && snd.sfx.horn(), guide: () => guide && !guide.dynamic ? { name: guide.name, x: guide.x, z: guide.z } : null, toCar: (g) => setGuide(g), unguide: () => { if (guide && guide.dynamic && /^Your (auto|taxi|bus)$/.test(guide.name)) clearGuide(); }, home: () => NEWHOME, free: () => !inside && !busy && !driving && !passenger && !boating && !placing,
  places: () => ZONES.filter((z) => z.id !== 'home' && z.name).map((z) => ({ name: z.name, x: z.x, z: z.z })), stops: () => BUS_STOPS.map((s) => ({ ...s })), popular: () => ['lm_fair', 'lm_bus', 'lm_hotel', 'lm_chowk', 'lm_rahman', 'market', 'lm_marine', 'lm_jaami'].map((k) => ZONES.find((z) => z.id === k)).filter(Boolean),
  mate: () => partner && partnerTarget ? (partnerInfo && partnerInfo.name) || 'your partner' : '', mateNear: () => partner && partnerTarget && Math.hypot(partner.group.position.x - state.x, partner.group.position.z - state.z) < 18, mateIn: () => !!(partner && partner.pose === 'ride' && partnerTarget && !(partnerVeh && partnerVeh.visible) && Math.hypot(partnerTarget.x - state.x, partnerTarget.z - state.z) < 14),
  enter: (v) => { passenger = true; passengerSeat = true; me.setPose('ride'); dist = v.bus ? 10 : 7.5; state.x = v.x; state.z = v.z; state.ry = v.car.rotation.y; net.sendAct({ k: 'pose', p: 'ride', y: 0 }); },
  exit: (v, side = 1.7) => { passenger = false; passengerSeat = false; me.setSeat(null); me.setPose(null); dist = 6.5; const r = v.car.rotation.y; state.x = v.x + Math.cos(r) * side; state.z = v.z - Math.sin(r) * side; state.y = 0; collide(state, 0.4, BIG, BUILDINGS); me.group.rotation.set(0, r, 0); net.sendAct({ k: 'pose', p: null }); } });
function rideCab(dt) { const v = cab.cur.v; state.x = v.x; state.z = v.z; state.y = 0; state.ry = v.car.rotation.y; let dr = state.ry + Math.PI - yaw; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); if (cab.cur.ph === 'ride') yaw += dr * Math.min(1, dt * 1.5); }
ACTIONS.cab = (o) => cab.open(o);
ACTIONS.sadaqah = (o) => sadaqah.open(o);
let huntTrees = null;
hunt = createHunt({ life, state, scene, camera, say, gain, save: saveLife, dialog: showDialog, send: (d) => net.sendAct(d), me: () => me, yaw: () => yaw, setYaw: (v) => { yaw = v; state.ry = v + Math.PI; }, skin: () => SKIN_TONES[profile.skin], sleeve: () => W.isDress(profile.outfit.full) ? W.dressColor(profile.outfit.full) : W.COLORS[(profile.outfit.full ? profile.outfit.fullC : profile.outfit.topC) % W.COLORS.length], sfx: (k) => snd.sfx[k] && snd.sfx[k](), track: (k) => trackGoal(k), animals: () => ANIMALS, hunted: (k) => HUNTED(k), trees: () => huntTrees || (huntTrees = [...VILLAGE.trees, ...VILLAGE.colliders].filter((k) => k.z < -185)), inside: () => inside, riding: () => driving || passenger, day: () => { const h = hourNow(); return h > 5.8 && h < 18.6; }, mate: () => partner && partnerTarget ? (partnerInfo && partnerInfo.name) || 'your partner' : '' });
ACTIONS.range = () => hunt.menu(); ACTIONS.aim = () => hunt.take(); ACTIONS.duck = (o) => { if (bagCount() >= bagCap()) return say('Your bag is full (' + bagCap() + '). Go home to unpack first.', 4200); startBusy('Picking up the duck', 1.8, { pose: 'squat', onEnd() { if (o.d.on !== 3) return; hunt.pick(o.d); bagAdd('meat', 1); trackGoal('catch'); say('Bismillah. Duck: 1 meat in your bag. Cook it at home or roast it at the fire.', 4000); saveLife(); drawNeeds(); } }); };
delivery = createDelivery({ life, scene, state, catalog: CATALOG, makeAvatar, person: () => randomPerson(mulberry(Date.now() % 9999), 'adult', 'm'), say, speak, save: saveLife, changed: drawNeeds, home: () => NEWHOME, gate: () => NH_GATE, door: () => HOME_DOOR_OUT, roads: () => VILLAGE.roads, where: () => !inside ? 'out' : hall ? 'hall' : guest ? 'guest' : 'home', door_sfx: () => snd.sfx.door(), blocked: (v) => { const s = Math.sin(v.rotation.y), c = Math.cos(v.rotation.y), hit = (x, z, R) => { const dx = x - v.position.x, dz = z - v.position.z, f = dx * s + dz * c, q = Math.abs(dx * c - dz * s); return f > 0 && f < R && q < 1.5; }; return (!inside && hit(state.x, state.z, 6)) || traffic.some((t) => hit(t.car.position.x, t.car.position.z, 9)); } });
tasks = createTasks({ hallId: () => hall && hall.id, lmAct: (id) => LM_ACT[id].fn(), weekPhoto: (cb) => weekPhoto(cb), weekDone: (o) => weekDone(o), deed: (n, k) => kind.deed(n, k), ZONES, onFoot: () => !driving && !passenger && !boating, first: () => !!net.isHost, dist: (p) => farText(Math.hypot(p.x - state.x, p.z - state.z)), THREE, life, state, scene, VILLAGE, NEIGHBORS, LANDMARKS, spots: () => home.spots, coastZ, net, saveLife, gain, say, showDialog, startBusy, setGuide, clearGuide, speak, makeAvatar, randomPerson, mulberry, boardMesh, drawNeeds, bagAdd, hold: taskHold, knock: knockDoor, faceTo, hob: () => (inside && !guest && !hall ? home.hob : null), showPot: (o, k, l) => kitchen.showPot(o, k, l), clearPot: () => kitchen.clearPot(), feast: feastScene, farmText,
  where: () => !inside ? 'out' : hall ? 'hall' : guest ? 'guest' : 'home', npcPos: (n) => { const o = neighbourNpcs.find((q) => q.n.name === n); if (!o) return null; const p = o.av.group; return p.visible ? { x: p.position.x, z: p.position.z } : { x: o.n.door.x, z: o.n.door.z }; },
  homeDoor: () => ({ x: HOME_DOOR_OUT.x, z: HOME_DOOR_OUT.z }), room: () => bagCap() - bagCount(), have: (k) => (life.bag[k] || 0) + (inside && !guest && !hall ? homeGet(k) : 0), take: (k, n) => { const b = Math.min(n, life.bag[k] || 0); if (b) { life.bag[k] -= b; if (!life.bag[k]) delete life.bag[k]; } if (n > b) homeSet(k, homeGet(k) - (n - b)); drawNeeds(); },
  price: (k) => WILD_ITEMS[k].sell, track: (k) => trackGoal(k), diary: (t) => diaryAdd(t), hearts: () => { for (let i = 0; i < 8; i++) spawn('heart', state.x + (Math.random() - 0.5) * 1.6, 1.4 + Math.random(), state.z + (Math.random() - 0.5) * 1.6, 0.8, 1.6, 0.4); }, steam: (x, y, z) => spawn('steam', x, y, z, 0.4, 1.2, 0.6),
  together: () => partnerNear(), online: () => !!(net.conn && net.conn.open), partnerName: () => (partnerInfo && partnerInfo.name) || life.partnerName || 'my partner', tell: (who, text, cb) => talk.tell(who, text, cb), level: (v, n) => n === 'Fati' ? 'Close friend' : levelOf(v), beds: (from) => FARM_PLOTS.slice(from, from + 3).map((p, k) => ({ k, x: p.x, z: p.z })),
  boostFarm: () => { life.plots.forEach((p) => { if (p) p.t0 -= CROPS[p.crop].minutes * 60000 * 0.25; }); updatePlots(); }, goals: () => { const g = goalsToday(); return g.ids.map((id) => { const d = GOAL_DEFS.find((x) => x.id === id); return { text: d.text, n: d.n, have: g.prog[id] || 0, done: !!g.done[id], coins: d.coins }; }); }, badges: () => BADGES.map((b) => ({ t: b.t, d: b.d, on: !!(life.ach && life.ach[b.id]) })) });
window.__tasks = tasks; window.__bagUI = bagUI;
// ---- invitations: a neighbour asks us over for tea at their home; the guide arrow shows the way ----
life.inviteNext = life.inviteNext && life.inviteNext < Date.now() + 4 * DAY_MS ? life.inviteNext : Date.now() + (0.6 + Math.random()) * DAY_MS;
function sendInvite(force) {
  const hr = hourNow();
  if (visit || guest || life.invite && life.invite.until > Date.now() || (!force && (Date.now() < life.inviteNext || !events.idle() || hr < 9 || hr > 18))) return;
  const list = neighbourNpcs.filter((n) => n.n.door && (life.rel[n.n.name] || 0) >= (force ? 0 : 10)); if (!list.length) return; const o = list[Math.floor(Math.random() * list.length)], n = o.n;
  life.inviteNext = Date.now() + (1.5 + Math.random() * 2) * DAY_MS; saveLife();
  showDialog(n.name + ' waves from the doorway: "Come over for tea this afternoon! I made something special."', [{ label: 'We will be there', cls: 'primary', fn() { life.invite = { name: n.name, until: Date.now() + (DAY_MINUTES ? DAY_MS / 2 : 3 * 3600000) }; saveLife(); setGuide({ name: n.name + "'s home", x: n.door.x, z: n.door.z }); } }, { label: 'Not today' }]);
}
window.__invite = () => sendInvite(true); setInterval(() => sendInvite(false), 30000);
window.__visit = { start: () => startVisit(true), spot: VISIT_SPOT, now: () => visit }; setInterval(() => startVisit(false), 30000);
// neighbours keep in mind what the two of you did lately, and speak about it once
function remember(name) {
  const M = life.memTold = life.memTold || {}, my = Object.keys((life.my && life.my.done) || {}), fs = festivalToday(), L2 = [];
  const say1 = (k, s) => { if (!M[k + name]) L2.push([k + name, s]); }; const good = kind.told(name); if (good) { saveLife(); return good; }
  if (fs && fs.long) { const g = { fitr: 'Eid Mubarak! Come home later, my mother made sewaiyan.', adha: 'Eid Mubarak! I kept a plate of biryani for you both.', ramadan: 'Ramadan Mubarak! Will you join us for iftar behind Masjid Rahman this evening?', milad: 'Today the children get sweets at the masjid. Take one too!' }[fs.id]; if (g) say1(fs.id + dateKey(), g); }
  for (const d of life.days || []) { const a = dateKey().split('-').map(Number), n = Math.round((Date.UTC(a[0], d.m - 1, d.d) - Date.UTC(a[0], a[1] - 1, a[2])) / 864e5); if (n > 0 && n <= 3) say1('d' + d.n + a[0], d.n + (n === 1 ? ' is tomorrow!' : ' is in ' + n + ' days!') + ' Do not worry, I will keep quiet about the surprise.'); }
  if (my.length) say1('my' + my.length, my.length > 2 ? 'The whole street talks about you two. ' + my.length + ' old mysteries solved! Nobody else could have done it.' : 'I heard how you two found out the truth. My uncle still cannot believe it!');
  if (life.sawDolphin) say1('dol', 'So you saw the dolphins too! My grandfather says they bring good days.');
  if (life.sawTurtle) say1('tur', 'You let the turtle rest on the beach? That was kind. She will come back next year.');
  if ((life.plots || []).filter(Boolean).length > 2) say1('farm', 'Your garden looks so green from the road. What is your secret?');
  if (mem && mem.wall().length) say1('wall', 'Your partner told me about the photos on your wall. I want to see them with a cup of tea!');
  if (life.talkbird) say1('bird', 'Your parrot greeted me from the window. He has better manners than my brother!');
  if (!L2.length) return ''; const q = L2[0]; M[q[0]] = 1; const ks = Object.keys(M); if (ks.length > 200) ks.slice(0, 80).forEach((k) => delete M[k]); return q[1];
}
const talk = createTalk({ life, meals: () => life.bag.meals || 0, giveMeal(n) { life.bag.meals--; if (!life.bag.meals) delete life.bag.meals; kind.deed(n, 'food'); drawNeeds(); }, deed: (n, k) => kind.deed(n, k), remember: (n) => remember(n), saveLife, gain, showDialog, track: (k) => trackGoal(k), female: () => profile.build === 1, birthday: (name) => birthdayToday() === name, snacks: () => life.snacks, giveSnack: () => { life.snacks--; life.diary = life.diary || []; life.diary.push({ t: Date.now(), kind: 'birthday', title: name_bd() + "'s birthday", text: 'We gave ' + name_bd() + ' a snack for their birthday.' }); trackGoal('birthday'); drawNeeds(); }, help: (name) => tasks.chatHelp(name), dirty: () => life.clean < 22, rain: () => isRain, hold: (name, on) => { if (guest && guest.n.name === name) return sitTalk(on); const o = neighbourNpcs.find((x) => x.n.name === name); if (o) { if (o.act && o.act.at) o.av.setPose(on ? (SEATED[o.act.pose] ? 'talk2' : 'talk') : o.act.pose === 'stand' ? null : o.act.pose); talkNpc = on ? o : null; o.eye = null; tags(!on, o); if (on) { const p = o.av.group.position; state.ry = Math.atan2(p.x - state.x, p.z - state.z); } o.chat = on; if (!on) o.wait = 1; } }, dist: (name) => { if (guest && guest.n.name === name) return Math.hypot(state.x - guest.host.group.position.x, state.z - guest.host.group.position.z); const o = neighbourNpcs.find((x) => x.n.name === name); return o ? Math.hypot(state.x - o.av.group.position.x, state.z - o.av.group.position.z) : 0; } });
window.__talk = talk;

// ---------- chicken coop ----------
const COOP_POS = { x: 236, z: 90 }, STALL_POS = { x: 200, z: 69.5 };
const coopG = new THREE.Group(); coopG.position.set(COOP_POS.x, 0, COOP_POS.z); scene.add(coopG);
(() => { const wood = new THREE.MeshLambertMaterial({ color: 0xb98a58 }), red = new THREE.MeshLambertMaterial({ color: 0xb23a2a }), fence = new THREE.MeshLambertMaterial({ color: 0xe7d9bd });
  const hut = new THREE.Mesh(new THREE.BoxGeometry(3, 2, 2.4), wood); hut.position.set(-2.2, 1, -1.8); hut.castShadow = true; coopG.add(hut);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.2, 4), red); roof.position.set(-2.2, 2.6, -1.8); roof.rotation.y = Math.PI / 4; coopG.add(roof);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1, 0.1), new THREE.MeshLambertMaterial({ color: 0x4a2f1a })); door.position.set(-2.2, 0.5, -0.58); coopG.add(door);
  for (let i = 0; i <= 8; i++) { [[-4 + i, 3], [-4 + i, -3.2]].forEach(([x, z]) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.1), fence); p.position.set(x, 0.45, z); coopG.add(p); }); }
  for (let i = 0; i <= 6; i++) { [[-4, -3.2 + i * 1.03], [4, -3.2 + i * 1.03]].forEach(([x, z]) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.1), fence); p.position.set(x, 0.45, z); coopG.add(p); }); }
  [[0, 3, 8.1, 0.06], [0, -3.2, 8.1, 0.06]].forEach(([x, z, w]) => { const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 0.06), fence); r.position.set(x, 0.7, z); coopG.add(r); });
  [-4, 4].forEach(x => { const r = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 6.3), fence); r.position.set(x, 0.7, -0.1); coopG.add(r); });
  compact(coopG, [hut, roof, door]);
})();
const makeChicken = (col) => sculptHen(col);
const hens = [];
function syncHens() { while (hens.length > life.coop.chickens) { const h = hens.pop(); coopG.remove(h.mesh); }
  while (hens.length < life.coop.chickens) { const i = hens.length, mesh = makeChicken([0xf5efe2, 0xc98a4a, 0xf0d9a0, 0x8a5a3a, 0xeeeeee, 0xd9a35a][i % 6]); mesh.position.set(-1 + (i % 3) * 1.5, 0, 0.5 + Math.floor(i / 3) * 1.4); coopG.add(mesh); hens.push({ mesh, tx: mesh.position.x, tz: mesh.position.z, wait: Math.random() * 2, peck: 0 }); } }
let coopPeek = null;
function peekCoop() { if (coopPeek) return; const hut = coopG.children.slice(0, 3), cx = -2.2, cz = -1.8, rain = isRain;
  if (!coopG.userData.cut) { const c = new THREE.Group(), wm = new THREE.MeshLambertMaterial({ color: 0xb98a58 }), fm = new THREE.MeshLambertMaterial({ color: 0x8a6a3f });
    const B = (w, h, d, x, y, z, mat) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); o.position.set(cx + x, y, cz + z); c.add(o); };
    B(3, 0.06, 2.4, 0, 0.03, 0, fm); B(3, 1.3, 0.08, 0, 0.65, -1.16, wm); B(0.08, 1.3, 2.4, -1.46, 0.65, 0, wm); B(0.08, 1.3, 2.4, 1.46, 0.65, 0, wm); B(3, 0.25, 0.08, 0, 0.13, 1.16, wm); coopG.add(c); coopG.userData.cut = c; }
  hut.forEach((o) => { o.visible = false; }); coopG.userData.cut.visible = true;
  const saved = hens.map((h) => ({ x: h.mesh.position.x, y: h.mesh.position.y, z: h.mesh.position.z, ry: h.mesh.rotation.y }));
  hens.forEach((h, i) => { const m2 = h.mesh; m2.visible = true; m2.rotation.set(0, (i * 1.7) % 6.28, 0);
    if (rain) { const layer = Math.floor(i / 4), cell = i % 4; h.px = cx + (cell % 2 ? 0.42 : -0.42); h.pz = cz + (cell < 2 ? -0.35 : 0.35); h.py = layer * 0.34; }
    else { h.px = cx - 1.1 + (i % 3) * 1.1; h.pz = cz - 0.5 + Math.floor(i / 3) * 1.0; h.py = 0; }
    m2.position.set(h.px, h.py, h.pz); m2.legs.forEach((l) => { l.rotation.x = 0; }); });
  coopPeek = { hut, saved, rain, at: performance.now() }; }
function endPeek() { if (!coopPeek) return; coopPeek.hut.forEach((o) => { o.visible = true; }); coopG.userData.cut.visible = false;
  hens.forEach((h, i) => { const s = coopPeek.saved[i]; if (!s) return; h.mesh.position.set(s.x, s.y, s.z); h.mesh.rotation.set(0, s.ry, 0); h.mesh.visible = isRain ? h.rs !== 'in' : true; }); coopPeek = null; }
setInterval(() => { if (coopPeek && (Math.hypot(state.x - COOP_POS.x, state.z - COOP_POS.z) > 12 || performance.now() - coopPeek.at > 90000)) endPeek(); }, 1000);
// in rain the hens stay in their hut, and now and then one comes to the door to see if it has stopped
function henRain(dt, t) { const DX = -2.2, DZ = -0.45;
  for (const h of hens) { const m2 = h.mesh;
    if (!h.rs) { h.rs = 'in'; h.rt = 10 + Math.random() * 25; }
    m2.visible = h.rs !== 'in';
    if (h.rs === 'in') { h.rt -= dt; if (h.rt <= 0 && !hens.some((x) => x !== h && x.rs !== 'in')) { h.rs = 'out'; m2.position.set(DX, 0, DZ); m2.rotation.y = 0; m2.visible = true; } else if (h.rt < 0) h.rt = 3; continue; }
    if (h.rs === 'look') { h.rt -= dt; m2.rotation.y = Math.sin(t * 2.2) * 0.9; m2.head.rotation.x = 0.35; m2.legs.forEach((l) => { l.rotation.x = 0; }); if (h.rt <= 0) { h.rs = 'back'; m2.rotation.y = Math.PI; m2.head.rotation.x = 0; } continue; }
    const tz = h.rs === 'out' ? 0.9 : DZ, dz = tz - m2.position.z, sp = h.rs === 'back' ? 2.4 : 1.0;
    if (Math.abs(dz) < 0.1) { if (h.rs === 'out') { h.rs = 'look'; h.rt = 3.5; } else { h.rs = 'in'; h.rt = 20 + Math.random() * 30; m2.visible = false; } continue; }
    m2.position.z += Math.sign(dz) * sp * dt; m2.position.y = Math.abs(Math.sin(t * 14)) * 0.03; m2.rotation.y = dz > 0 ? 0 : Math.PI; m2.legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 16 + i * Math.PI) * 0.8; }); } }
function updateHens(dt, t) {
  if (Math.hypot(state.x - COOP_POS.x, state.z - COOP_POS.z) > 45) return;
  if (coopPeek) { if (coopPeek.rain) hens.forEach((h, i) => { h.mesh.position.x = h.px + Math.sin(t * 38 + i * 2) * 0.012; h.mesh.rotation.z = Math.sin(t * 33 + i) * 0.05; }); return; }
  if (isRain) return henRain(dt, t);
  for (const h of hens) if (h.rs) { h.rs = undefined; h.mesh.visible = true; h.mesh.position.set(-2.2 + (Math.random() - 0.5), 0, 0.2 + Math.random() * 0.6); h.mesh.rotation.z = 0; h.mesh.head.rotation.x = 0; }
  for (const h of hens) { const m2 = h.mesh; h.wait -= dt; if (h.wait <= 0) { const dx = h.tx - m2.position.x, dz = h.tz - m2.position.z, d = Math.hypot(dx, dz);
    if (d < 0.15) { h.tx = -3.4 + Math.random() * 7; h.tz = -2.4 + Math.random() * 5; h.wait = 0.5 + Math.random() * 3; h.peck = Math.random() < 0.6 ? 1 : 0; } else { m2.position.x += dx / d * 0.9 * dt; m2.position.z += dz / d * 0.9 * dt; let dr = Math.atan2(dx, dz) - m2.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); m2.rotation.y += dr * Math.min(1, dt * 8); m2.position.y = Math.abs(Math.sin(t * 12 + h.tx)) * 0.03; } }
    { const mv = h.wait <= 0; m2.legs.forEach((l, i) => { l.rotation.x = mv ? Math.sin(t * 14 + i * Math.PI) * 0.7 : 0; }); }
    { const down = h.wait > 0 && h.peck && Math.sin(t * 1.1 + h.tx * 3) > -0.2, k = Math.min(1, dt * 9); m2.head.rotation.x += ((down ? 1.15 + Math.sin(t * 13 + h.tx) * 0.2 : h.wait > 0 ? 0 : Math.sin(t * 14) * 0.14) - m2.head.rotation.x) * k; m2.rotation.x += ((down ? 0.55 : 0) - m2.rotation.x) * k; if (h.wait > 0) m2.legs.forEach((l) => { l.rotation.x = -m2.rotation.x; }); m2.head.rotation.y = down || h.wait <= 0 ? 0 : Math.round(Math.sin(t * 0.9 + h.tx)) * 0.7; } if (h.wait > 0) m2.position.y = 0; }
}
function tickCoop() { const c = life.coop, now = Date.now(); if (c.chickens < 1) { c.lastLay = now; return; }
  const per = COOP.eggMinutes * 60000, end = Math.min(now, c.fedUntil); const cap = c.chickens * 4;
  if (end > c.lastLay) { const n = Math.floor((end - c.lastLay) / per * c.chickens); if (n > 0) { c.eggs = Math.min(cap, c.eggs + n); c.lastLay += n / c.chickens * per; } }
  if (now > c.fedUntil && c.lastLay < now - per) c.lastLay = Math.max(c.lastLay, c.fedUntil > c.lastLay ? c.fedUntil : now); }
setInterval(tickCoop, 5000); tickCoop(); syncHens();
const fedMins = () => Math.max(0, Math.ceil((life.coop.fedUntil - Date.now()) / 60000));
ACTIONS.milk = (o) => {
  const cow = o.cow; if ((cow.milkAt || 0) > Date.now()) return say('She has no milk right now. Come back in a few minutes.');
  startBusy('Milking', 4, { onEnd() { cow.milkAt = Date.now() + 5 * 60000; const n = 1 + (Math.random() < 0.5 ? 1 : 0); bagAdd('milk', n); trackGoal('milk'); gain('energy', -2); gain('fun', 4); saveLife(); say('Fresh milk! +' + n + '. It is in your bag.', 4500); } });
};
ACTIONS.coop = () => {
  tickCoop(); const c = life.coop;
  showDialog('Chicken coop · ' + c.chickens + ' hen' + (c.chickens === 1 ? '' : 's') + ' · ' + (fedMins() > 0 ? 'fed for ' + fedMins() + ' min' : 'hungry') + ' · eggs ' + c.eggs + ' · feed ' + c.feed, [
    { label: '👀 Look inside the coop', fn() { peekCoop(); showDialog('🐔 Inside the coop\n\n' + (isRain ? '🥶 It is cold and wet, so the ' + c.chickens + ' hen' + (c.chickens === 1 ? ' is' : 's are') + ' huddled together, stacked up to keep warm.\n\n' : 'The ' + c.chickens + ' hen' + (c.chickens === 1 ? ' is' : 's are') + ' resting comfortably.\n\n') + '🐔'.repeat(c.chickens) + (c.chickens ? '' : 'Empty. Buy a hen!'), [{ label: 'Done', cls: 'primary', fn: endPeek }]); } },
    { label: 'Collect eggs (' + c.eggs + ')', cls: 'primary', fn() { if (c.eggs < 1) return say('No eggs yet'); const n = bagAdd('egg', c.eggs); if (n) say('Collected ' + n + ' eggs into your bag'); c.eggs -= n; saveLife(); } },
    { label: 'Feed hens', fn() { if (c.chickens < 1) return say('Buy a hen first'); if (c.feed < 1) { const st = ZONES.find((z) => z.id === 's_store'); return showDialog('No chicken feed left.\n\nChicken feed is sold at the Village store (Food section).', [{ label: 'Guide me to the Village store', cls: 'primary', fn: () => setGuide({ name: 'Village store', x: st.spawn[0], z: st.spawn[1] }) }, { label: 'Later' }]); } c.feed--; const now = Date.now(); if (c.fedUntil < now) c.lastLay = now; c.fedUntil = Math.min(Math.max(now, c.fedUntil) + COOP.feedMinutes * 60000, now + 180 * 60000); say('The hens are happy. They lay eggs while fed, even when the app is closed'); saveLife(); } },
    { label: 'Buy a hen · ' + COOP.chickenPrice, fn() { if (c.chickens >= COOP.maxChickens) return say('The coop is full'); if (life.coins < COOP.chickenPrice) return say('Not enough coins'); life.coins -= COOP.chickenPrice; c.chickens++; if (c.fedUntil < Date.now()) c.lastLay = Date.now(); syncHens(); saveLife(); drawNeeds(); say('A new hen!'); } },
    { label: 'Close' }]);
};

// ---------- your shop stall: customers buy while you are away ----------
const stallG = new THREE.Group(); stallG.position.set(STALL_POS.x, 0, STALL_POS.z); scene.add(stallG);
(() => { const wood = new THREE.MeshLambertMaterial({ color: 0xa4743f });
  const counter = new THREE.Mesh(new THREE.BoxGeometry(5, 1, 1.4), wood); counter.position.set(0, 0.5, 0); counter.castShadow = true; stallG.add(counter); BUILDINGS.push({ x0: STALL_POS.x - 2.5, x1: STALL_POS.x + 2.5, z0: STALL_POS.z - 0.7, z1: STALL_POS.z + 0.7, h: 1.2 });
  [-2.3, 2.3].forEach(x => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.15, 3.2, 0.15), wood); p.position.set(x, 1.6, -0.5); stallG.add(p); });
  for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.01, 0.2), new THREE.MeshLambertMaterial({ color: 0xffffff })); s.visible = false; stallG.add(s); }
  const aw = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.12, 2.6), new THREE.MeshLambertMaterial({ color: 0xe84b3c })); aw.position.set(0, 3.2, -0.2); aw.rotation.x = 0.18; stallG.add(aw);
  for (let i = 0; i < 6; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.13, 2.62), new THREE.MeshLambertMaterial({ color: 0xffffff })); st.position.set(-2.3 + i * 0.92 + 0.46, 3.21, -0.2); st.rotation.x = 0.18; if (i % 2) stallG.add(st); }
  const sg = landSign('Our shop', 'rgba(31,77,51,1)', 2.75, 3.6, 0.6, false); sg.position.z = 1.16; stallG.add(sg); compact(stallG);
})();
const stallLevel = () => Math.min(5, 1 + Math.floor(life.stall.sold / 20));
const retail = (k) => Math.round(STALL_GOODS[k][1] * (1.5 + 0.05 * stallLevel()));
// goods on the counter look like food: eggs in a tray, carrots, tomatoes, corn, berries, mushrooms, herbs, meat, a covered meal
const shelfG = new THREE.Group(); shelfG.position.y = 1.0; stallG.add(shelfG);
const L = (c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
function goodModel(k) {
  const g = new THREE.Group(), add = (geo, c, x, y, z, rx = 0, rz = 0, s) => { const o = new THREE.Mesh(geo, L(c)); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); if (s) o.scale.set(...s); g.add(o); return o; };
  const tray = (c = 0xb98a54) => add(new THREE.BoxGeometry(0.62, 0.07, 0.46), c, 0, 0.035, 0);
  const basket = () => { add(new THREE.CylinderGeometry(0.3, 0.24, 0.22, 10), 0xb98a54, 0, 0.11, 0); };
  if (k === 'egg') { tray(0xc9b08a); const sg = new THREE.SphereGeometry(0.1, 8, 6); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) add(sg, 0xf7f1e3, -0.2 + i * 0.2, 0.15, -0.1 + j * 0.2, 0, 0, [0.85, 1.1, 0.85]); }
  else if (k === 'milk') { for (let i = 0; i < 3; i++) { add(new THREE.CylinderGeometry(0.075, 0.075, 0.3, 10), 0xf4f7fa, -0.18 + i * 0.18, 0.18, 0); add(new THREE.CylinderGeometry(0.04, 0.075, 0.07, 10), 0x4a8fd0, -0.18 + i * 0.18, 0.36, 0); } tray(0xc9b08a); }
  else if (k === 'carrot') { tray(); const cg = new THREE.ConeGeometry(0.06, 0.4, 6); for (let i = 0; i < 5; i++) { const o = add(cg, 0xf08a24, -0.2 + i * 0.1, 0.12, 0, 0, Math.PI / 2); o.rotation.y = 0.2 * (i - 2); add(new THREE.SphereGeometry(0.06, 5, 4), 0x4aa84a, -0.2 + i * 0.1 - 0.2, 0.12, 0); } }
  else if (k === 'tomato') { basket(); const sg = new THREE.SphereGeometry(0.11, 8, 6); [[-0.12, 0.3, -0.05], [0.1, 0.3, -0.08], [0, 0.3, 0.12], [-0.05, 0.42, 0.02], [0.14, 0.3, 0.1]].forEach(([x, y, z]) => add(sg, 0xd8301f, x, y, z)); }
  else if (k === 'corn') { tray(); const cg = new THREE.CylinderGeometry(0.07, 0.06, 0.42, 8); for (let i = 0; i < 4; i++) { add(cg, 0xf2cf3a, -0.2 + i * 0.13, 0.15, 0, 0, Math.PI / 2); add(new THREE.CylinderGeometry(0.075, 0.03, 0.22, 6), 0x5fae3f, -0.2 + i * 0.13 - 0.2, 0.15, 0, 0, Math.PI / 2); } }
  else if (k === 'berries') { basket(); const sg = new THREE.SphereGeometry(0.06, 6, 5); for (let i = 0; i < 9; i++) add(sg, i % 3 ? 0xb5174e : 0x6a1b8a, Math.cos(i * 2.1) * 0.15, 0.27 + (i % 3) * 0.04, Math.sin(i * 2.1) * 0.15); }
  else if (k === 'mushroom') { tray(); for (let i = 0; i < 4; i++) { const x = -0.2 + i * 0.13; add(new THREE.CylinderGeometry(0.03, 0.04, 0.12, 6), 0xf0e6d0, x, 0.13, (i % 2) * 0.1 - 0.05); add(new THREE.SphereGeometry(0.1, 8, 5, 0, 7, 0, 1.6), 0xb98560, x, 0.19, (i % 2) * 0.1 - 0.05); } }
  else if (k === 'herb') { basket(); const cg = new THREE.ConeGeometry(0.09, 0.4, 5); for (let i = 0; i < 6; i++) add(cg, i % 2 ? 0x3f9a3f : 0x5fb84f, Math.cos(i) * 0.1, 0.4, Math.sin(i) * 0.1, Math.sin(i) * 0.3, Math.cos(i) * 0.3); }
  else if (k === 'meat') { tray(0xdddddd); add(new THREE.BoxGeometry(0.26, 0.1, 0.2), 0xb23a3a, -0.1, 0.11, 0, 0, 0.1); add(new THREE.BoxGeometry(0.2, 0.09, 0.18), 0xc94b4b, 0.14, 0.1, 0.03); }
  else { add(new THREE.CylinderGeometry(0.28, 0.28, 0.05, 12), 0xeeeeee, 0, 0.03, 0); add(new THREE.SphereGeometry(0.26, 12, 6, 0, 7, 0, 1.57), 0xc9ced4, 0, 0.06, 0); add(new THREE.SphereGeometry(0.04, 6, 5), 0x444444, 0, 0.33, 0); }
  return g;
}
function drawShelf() { const keys = Object.keys(life.stall.stock).filter(k => life.stall.stock[k] > 0).slice(0, 6); const sig = keys.join(','); if (shelfG.userData.sig === sig) return; shelfG.userData.sig = sig; while (shelfG.children.length) shelfG.remove(shelfG.children[0]); keys.forEach((k, i) => { const o = goodModel(k); o.position.set(-2.0 + i * 0.8, 0, 0.1); shelfG.add(o); }); }
const bagKey = (k) => k === 'meal' ? 'meals' : k, stockOf = (k) => life.bag[bagKey(k)] || 0;
const takeFrom = (k, n) => { k = bagKey(k); life.bag[k] -= n; if (life.bag[k] < 1) delete life.bag[k]; drawNeeds(); };
const npcs = [];
function spawnCustomer() { const d = randomPerson(Math.random, Math.random() < 0.15 ? 'elder' : 'adult');
  const av = makeAvatar(d, null, 'Customer'); const side = Math.random() < 0.5 ? -1 : 1; const x0 = STALL_POS.x + side * 16, z0 = STALL_POS.z + 8 + Math.random() * 6;
  av.group.position.set(x0, 0, z0); scene.add(av.group); npcs.push({ av, phase: 0, from: [x0, z0], t: 0 }); }
// neighbours and passers-by stand on the steps and verandas too, not in them
function liftFeet() { const f = (av) => { const g = av.group, p = g.position; if (!g.visible || Math.abs(p.x - state.x) > 35 || Math.abs(p.z - state.z) > 35 || (p.y !== 0 && p.y !== g.userData.st) || (av.pose && /^(sit|eat|read|sew|talk|ride|type)/.test(av.pose))) return; p.y = g.userData.st = stepY(p.x, p.z); }; for (const c of crowd.list) f(c.av); for (const n of neighbourNpcs) if (n.av) f(n.av); }
function updateNPCs(dt) { for (let i = npcs.length - 1; i >= 0; i--) { const n = npcs[i], p = n.av.group.position; let tx, tz;
    if (n.phase === 1) { n.t += dt; n.av.update(dt, 0); if (n.t > 1.6) { n.phase = 2; spawn('heart', p.x, 2, p.z, 0.5, 1.2, 0.4); } continue; }
    if (n.phase === 0) { tx = STALL_POS.x + (n.from[0] < STALL_POS.x ? -1 : 1) * 0.8; tz = STALL_POS.z + 1.6; } else { if (!n.out) { const sd = n.from[0] < STALL_POS.x ? -1 : 1; n.out = [STALL_POS.x + sd * 70, STALL_POS.z + 12]; } tx = n.out[0]; tz = n.out[1]; if (Math.hypot(p.x - state.x, p.z - state.z) > 40) { scene.remove(n.av.group); npcs.splice(i, 1); continue; } }
    const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz);
    if (d < 0.3) { if (n.phase === 0) { n.phase = 1; n.t = 0; p.x = tx; p.z = tz; } else { scene.remove(n.av.group); npcs.splice(i, 1); } continue; }
    const spd = n.phase === 2 ? 1.5 : 2.4; p.x += dx / d * spd * dt; p.z += dz / d * spd * dt; n.av.group.rotation.y = Math.atan2(dx, dz); n.av.update(dt, n.phase === 2 ? 0.5 : 0.6); } }
function tickStall(announce) {
  const s = life.stall, now = Date.now(), period = Math.max(2, 5 - 0.5 * stallLevel()) * 60000 * (ckOn() ? 0.7 : 1) * (life.deeds.some((d) => d.id === 'shop2') ? 0.65 : 1); let sales = 0, cash = 0, guests = 0;
  const away = inside || Math.hypot(state.x - STALL_POS.x, state.z - STALL_POS.z) > 70, cap = ckOn() ? 12 : (away ? (performance.now() < 10000 ? 1 : 0) : 12);   // an unattended stall only sells while you are near it; a shop boy keeps it open all day, even when the app is closed
  const raw = Math.floor((now - s.lastCust) / period), n = Math.min(cap, raw); if (raw > cap) s.lastCust = now; if (n <= 0) return 0; if (raw <= cap) s.lastCust += n * period;
  for (let i = 0; i < n; i++) { const keys = Object.keys(s.stock).filter(k => s.stock[k] > 0); if (!keys.length) break; const k = keys[Math.floor(Math.random() * keys.length)], q = Math.min(s.stock[k], 1 + Math.floor(Math.random() * 2));
    s.stock[k] -= q; s.till += q * retail(k); cash += q * retail(k); s.sold += q; sales += q; guests++; }
  if (guests && announce && Math.hypot(state.x - STALL_POS.x, state.z - STALL_POS.z) < 60 && !inside) for (let i = 0; i < Math.min(2, guests); i++) setTimeout(spawnCustomer, i * 1500);
  if (sales && ckOn()) { const wage = Math.max(1, Math.floor(cash * 0.15)); s.till -= wage; s.clerk.paid = (s.clerk.paid || 0) + wage; s.clerk.sales = (s.clerk.sales || 0) + sales; if (announce) setTimeout(() => say(s.clerk.name + ' made a sale and earned ' + wage + ' coins wages', 3000), 1200); }
  if (sales) { drawShelf(); saveLife(); } return cash;
}
// neighbours drop by to shop now and then and tell you what they think
const SHOP_TALK = { good: ['{k} is very nice today, masha Allah!', 'Fresh {k}! My family will love this.', 'Your shop is the best in the street. The {k} is lovely.', 'Very good quality {k}. Jazakallah!'], dear: ['The {k} is a little expensive, no? But it looks good.', 'Hmm, ₹{p} for {k}... a bit too much money. Maybe a small discount next time?', 'Too much money for {k}, but I will take it this once.'], tip: ['Please keep {k} in stock, we all love it.', 'You should sell more variety. Maybe some milk too?', 'The shelf looks nice. Your wife has a good eye.'] };
function neighbourShopVisit() { const s = life.stall, keys = Object.keys(s.stock).filter((k) => s.stock[k] > 0); if (!keys.length || inside || Math.hypot(state.x - STALL_POS.x, state.z - STALL_POS.z) > 70) return;
  const nb = NB_NAMES[Math.floor(Math.random() * NB_NAMES.length)], k = keys[Math.floor(Math.random() * keys.length)], p = retail(k), kn = STALL_GOODS[k][0].toLowerCase();
  spawnCustomer(); const last = npcs[npcs.length - 1]; if (last) last.av.setName && last.av.setName(nb);
  setTimeout(() => { if (!(s.stock[k] > 0)) return; s.stock[k]--; s.sold++; let cash = p; if (ckOn()) { const w = Math.max(1, Math.floor(cash * 0.15)); cash -= w; s.clerk.paid = (s.clerk.paid || 0) + w; } s.till += cash;
    const r = Math.random(), pool = r < 0.5 ? SHOP_TALK.good : r < 0.8 ? SHOP_TALK.dear : SHOP_TALK.tip; const line = pool[Math.floor(Math.random() * pool.length)].replace(/\{k\}/g, kn).replace('{p}', p);
    life.rel = life.rel || {}; life.rel[nb] = Math.min(100, (life.rel[nb] || 0) + (pool === SHOP_TALK.good ? 3 : 1)); drawShelf(); saveLife(); say(nb + ' bought ' + kn + ' (₹' + p + '): "' + line + '"', 7000); }, 9500); }
setInterval(() => { if (Math.random() < 0.3) neighbourShopVisit(); }, 45000);
// shoppers you can actually see: while you are near the shop a customer walks up every so often and buys something
setInterval(() => { const s = life.stall; if (inside || Math.hypot(state.x - STALL_POS.x, state.z - STALL_POS.z) > 55 || npcs.length > 2) return; const keys = Object.keys(s.stock).filter((k) => s.stock[k] > 0); if (!keys.length) return; if (Math.random() > 0.6) return;
  spawnCustomer(); setTimeout(() => { const k = keys.find((x) => s.stock[x] > 0); if (!k) return; s.stock[k]--; let cash = retail(k); s.sold++; if (ckOn()) { const w = Math.max(1, Math.floor(cash * 0.15)); cash -= w; s.clerk.paid = (s.clerk.paid || 0) + w; s.clerk.sales = (s.clerk.sales || 0) + 1; } s.till += cash; drawShelf(); saveLife(); say('A customer bought ' + STALL_GOODS[k][0].toLowerCase() + ' for ₹' + retail(k), 3000); }, 9000); }, 20000);
setInterval(() => { const c = tickStall(true); if (c) say('A customer paid ' + c + ' coins at your shop'); }, 6000);
setTimeout(() => { const t0 = life.stall.till; const c = tickStall(false); if (c > 0) say('Your shop sold goods while you were away. Till: ' + life.stall.till + ' coins', 5000); else if (t0 > 0) say('Your shop till has ' + t0 + ' coins to collect', 4000); }, 3000); drawShelf();
// ---- our employee: a shop boy who stands behind the counter and is paid a share of every sale ----
const CLERK_NAMES = ['Salman', 'Rafiq', 'Zaid', 'Nadeem', 'Anwar', 'Kabir', 'Irfan', 'Shahid'];
const ckOn = () => !!(life.stall.clerk && !(life.stall.clerk.off > Date.now()));
let clerkAv = null, clerkName = '';
renderShop2();
const CLERK_HOME = { x: 219, z: 66.8 }; let clerkHouse = null, clerkHouseName = '';
function buildClerkHouse(name) { if (clerkHouse) { freeBoards(clerkHouse); scene.remove(clerkHouse); BUILDINGS.splice(BUILDINGS.findIndex((b) => b.clerk), 1); clerkHouse = null; } if (!name) return;
  const g = new THREE.Group(); g.position.set(CLERK_HOME.x, 0, CLERK_HOME.z); const lm = (c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true }), bx = (w, h, d, c, x, y, z) => { const s = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lm(c)); s.position.set(x, y, z); s.castShadow = true; g.add(s); return s; };
  bx(5, 3, 4, 0xe6d9b8, 0, 1.5, 0); bx(5.6, 0.2, 4.6, 0x8a8274, 0, 3.1, 0); const roof = new THREE.Mesh(new THREE.ConeGeometry(3.9, 1.3, 4), lm(0xa5472f)); roof.rotation.y = Math.PI / 4; roof.scale.set(1.05, 1, 0.82); roof.position.y = 3.85; g.add(roof);
  bx(1, 2.1, 0.1, 0x5b3a24, 0, 1.05, 2.03); bx(1.1, 0.9, 0.1, 0x4a6f8a, -1.7, 1.7, 2.03); bx(1.1, 0.9, 0.1, 0x4a6f8a, 1.7, 1.7, 2.03); bx(2.2, 0.15, 1.2, 0xbfb7a8, 0, 0.07, 2.6);
  const sg = landSign(name + "'s home", 'rgba(95,70,45,.95)', 2.55, 1.9, 0.4, false); sg.position.z = 2.08; g.add(sg); compact(g); scene.add(g); clerkHouse = g; BUILDINGS.push({ x0: CLERK_HOME.x - 2.5, x1: CLERK_HOME.x + 2.5, z0: CLERK_HOME.z - 2, z1: CLERK_HOME.z + 2, h: 5, clerk: 1 }); }
function syncClerk() { const c = life.stall.clerk; if (((c && c.name) || '') !== clerkHouseName) { clerkHouseName = (c && c.name) || ''; buildClerkHouse(clerkHouseName); }
  if (!c) { if (clerkAv) { scene.remove(clerkAv.group); clerkAv = null; clerkName = ''; } return; }
  if (clerkAv && clerkName === c.name) return; if (clerkAv) scene.remove(clerkAv.group);
  const d = randomPerson(mulberry(7 + CLERK_NAMES.indexOf(c.name) * 31), 'adult', 'm'); d.build = 0; clerkAv = makeAvatar(d, null, c.name); clerkName = c.name;
  clerkAv.group.position.set(STALL_POS.x, 0, STALL_POS.z - 1.05); clerkAv.group.rotation.y = 0; scene.add(clerkAv.group); }
setInterval(() => { syncClerk(); if (!clerkAv) return; const c = life.stall.clerk, p = clerkAv.group.position, off = c && c.off > Date.now(), hx = CLERK_HOME.x, hz = CLERK_HOME.z + 2.6, cx = STALL_POS.x, cz = STALL_POS.z - 1.05;
  const tx = off ? hx : cx, tz = off ? hz : cz, dx = tx - p.x, dz = tz - p.z, far = inside || Math.hypot(state.x - STALL_POS.x, state.z - STALL_POS.z) > 90; let d = Math.hypot(dx, dz), sp = 0; if (far && d > 0.3) { p.x = tx; p.z = tz; d = 0; }
  if (d > 0.3) { sp = 1.6; p.x += dx / d * sp * 0.1; p.z += dz / d * sp * 0.1; clerkAv.group.rotation.y = Math.atan2(dx, dz); } else if (!off) clerkAv.group.rotation.y = 0;
  clerkAv.group.visible = !far && !(off && d < 0.6); clerkAv.update(0.1, sp ? 0.5 : 0); }, 100);
function clerkMenu() { const s = life.stall, c = s.clerk;
  if (!c) return showDialog('🧑‍💼 Hire a shop boy?\n\nWithout him the stall only sells while you are standing near it (and sells just 1 item for the whole time the app was closed).\n\nWith him at the counter the stall stays open all day, even when you are far away or the app is closed. It sells 30% quicker, up to 12 customers while you are away. He takes 15% of each sale as wages. Hiring costs 40 coins.', [{ label: 'Hire a shop boy (40 coins)', cls: 'primary', fn() { if (life.coins < 40) return say('You need 40 coins to hire someone'); life.coins -= 40; const name = CLERK_NAMES[Math.floor(Math.random() * CLERK_NAMES.length)]; s.clerk = { name, paid: 0, sales: 0, since: Date.now() }; saveLife(); drawNeeds(); syncClerk(); say(name + ' is now our shop boy. Welcome to the team!', 4500); } }, { label: 'Not now' }]);
  const rest = c.off > Date.now(), here = !rest && clerkAv && Math.hypot(clerkAv.group.position.x - STALL_POS.x, clerkAv.group.position.z - STALL_POS.z) < 2.2, bare = !Object.values(s.stock).some((n) => n > 0);
  showDialog('🧑‍💼 Our shop boy: ' + c.name + '\n\n' + (rest ? '🏠 Resting at home, back in ' + Math.ceil((c.off - Date.now()) / 60000) + ' min' : here ? '✅ At the counter now' + (bare ? '. The shelves are empty, bring him something to sell.' : '') : '🚶 On his way to the counter') + '\n🛍️ Sales made: ' + (c.sales || 0) + '\n💰 Wages paid so far: ' + (c.paid || 0) + ' coins\nHe earns 15% of every sale automatically.', [...(here ? [{ label: 'Give ' + c.name + ' a 10 coin bonus', cls: 'primary', fn() { if (life.coins < 10) return say('Not enough coins'); life.coins -= 10; c.paid = (c.paid || 0) + 10; saveLife(); drawNeeds(); speak(clerkAv.group, 'Thank you, boss!', 3500); } }] : []), (c.off > Date.now() ? { label: '📣 Call ' + c.name + ' back to the shop', cls: 'primary', fn() { c.off = 0; saveLife(); say(c.name + ' is coming back to the counter', 3000); } } : { label: '🏠 Send ' + c.name + ' home to rest (back in 20 min)', fn() { c.off = Date.now() + 20 * 60000; saveLife(); say(c.name + ' goes home. He will be back at the counter in 20 minutes.', 4500); } }),
    { label: '❌ Dismiss ' + c.name + ' (ends his job)', fn() { showDialog('Dismiss ' + c.name + '?\n\nHe will leave the shop for good. You can hire a new shop boy later for 40 coins.', [{ label: 'Yes, dismiss him', fn() { s.clerk = null; saveLife(); syncClerk(); say('You thanked ' + c.name + ' for the work.', 3000); } }, { label: 'No, keep him', cls: 'primary' }]); } }, { label: 'Close' }]); }
// ---- village places with things to do: clinic, masjid, school ----
function placeNear() { if (inside) return null; const S = VILLAGE.spots, d = (s) => s && Math.hypot(s[0] - state.x, s[1] - state.z) < 5;
  if (d(S.health)) return { id: 'clinic', label: 'Clinic: medicine, tonics and volunteering' }; if (d(S.masjid)) return { id: 'masjidp', label: 'Masjid: pray, clean, give sadaqah' }; if (d(S.school)) return { id: 'schoolp', label: 'School: help the teacher' }; return null; }
function jobReady(k, mins) { life.jobCd = life.jobCd || {}; const left = (life.jobCd[k] || 0) - Date.now(); if (left > 0) { say('Thank you, we are fine for now. Come back in ' + Math.ceil(left / 60000) + ' min.', 3500); return false; } return true; }
function doJob(k, mins, name, pay, text, fx) { if (!jobReady(k)) return; if (life.energy < 15) return say('You are too tired. Rest first.', 3000);
  startBusy(name, 6, { onEnd() { life.jobCd[k] = Date.now() + mins * 60000; life.coins += pay; gain('energy', -8); if (fx) fx(); trackGoal('job'); saveLife(); drawNeeds(); say(text + ' (+₹' + pay + ')', 4500); } }); }
ACTIONS.clinic = () => { if (!hall && shut('clinic', 'The health centre')) return; if (!hall) return enterShop('clinic', ACTIONS.clinic); const buy = (n, price, fx) => () => { if (life.coins < price) return say('You need ₹' + price); life.coins -= price; fx(); saveLife(); drawNeeds(); say(n, 3500); };
  showDialog('🏥 Government Health Centre\n\n👩‍⚕️ The nurse smiles: "Feeling tired? We have a few things."', [
    { label: 'Energy tonic ₹15 (+35 energy)', cls: 'primary', fn: buy('You feel a lot stronger', 15, () => gain('energy', 35)) },
    { label: 'Vitamin tablets ₹10 (+15 energy, +10 food)', fn: buy('Vitamins taken', 10, () => { gain('energy', 15); gain('food', 10); }) },
    { label: 'Full health check ₹30 (+25 all needs)', fn: buy('The doctor says you are healthy. Everything topped up a little.', 30, () => { ['energy', 'food', 'clean', 'fun'].forEach((k) => gain(k, 25)); }) },
    { label: 'Help the nurse sort medicines (earn ₹14)', fn: () => doJob('clinic', 8, 'Sorting medicines', 14, 'The nurse thanks you warmly') }, { label: 'Close' }]); };
ACTIONS.masjidp = () => showDialog('🕌 Masjid\n\n🌙 Peaceful and quiet. How would you like to spend your time?', [
  { label: 'Go inside', cls: 'primary', fn: () => enterHall('masjidp') },
  { label: 'Offer a prayer', fn: () => { if (!jobReady('pray')) return; startBusy('Praying', 8, { pose: 'dua', onEnd() { life.jobCd.pray = Date.now() + 5 * 60000; gain('love', 6); gain('fun', 6); trackGoal('pray'); saveLife(); say('Peace fills your heart.', 4000); } }); } },
  { label: 'Clean the prayer hall (earn ₹10)', fn: () => doJob('mclean', 8, 'Cleaning the prayer hall', 10, 'The imam says jazakallah khair', () => gain('clean', -6)) },
  { label: 'Give sadaqah ₹5', fn: () => { if (life.coins < 5) return say('You need ₹5'); life.coins -= 5; gain('love', 6); gain('fun', 4); saveLife(); drawNeeds(); say('May Allah reward you. Your kindness is remembered.', 4000); } }, { label: 'Close' }]);
ACTIONS.schoolp = () => !hall ? shut('schoolp', 'The school') || enterShop('school', ACTIONS.schoolp) : showDialog('🏫 High School\n\n📚 The teacher could use a hand.', [
  { label: 'Help the teacher mark notebooks (earn ₹14)', cls: 'primary', fn: () => doJob('mark', 8, 'Marking notebooks', 14 + (life.perk && life.perk.school ? 6 : 0), 'The teacher is grateful') },
  { label: 'Read a story to the children (earn ₹10)', fn: () => doJob('story', 8, 'Reading a story', 10, 'The children clap with joy', () => gain('fun', 8)) }, { label: 'Close' }]);
// ---- small odd jobs that appear now and then: help someone and get a thank-you gift ----
let oddJob = null, oddNext = Date.now() + (6 + Math.random() * 6) * 60000;
const ODD = [
  { who: 'elder', name: 'Old man', stick: true, prompt: 'Help the old man cross the road', ask: 'An old man with a stick is afraid to cross the busy road. Go and help him!', busy: 'Helping the old man cross', say: 'Hold my arm, uncle. I will watch the vehicles.', thanks: 'The old man blesses you and presses some coins into your hand: "Allah bless you, beta."', pay: [15, 30] },
  { who: 'elder', fem: true, name: 'Old lady', errand: true, prompt: 'Talk to the old lady', ask: 'An old lady near the road is calling for help. Go and talk to her!', pay: [30, 45] },
  { who: 'elder', fem: true, name: 'Aunty', prompt: 'Help the aunty carry her shopping across', ask: 'An aunty with heavy shopping bags is waiting at the roadside. Go and help her!', busy: 'Carrying shopping', say: 'Let me take the bags, aunty.', thanks: 'The aunty smiles: "You are a good child. Take this for tea."', pay: [10, 22] }];
function nearestRoadPoint() { let best = null, bd = 1e9; (VILLAGE.roads || []).forEach((r) => { for (let i = 0; i < r.pts.length - 1; i++) { const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1; let t = ((state.x - ax) * dx + (state.z - az) * dz) / L2; t = Math.max(0.1, Math.min(0.9, t)); const px = ax + dx * t, pz = az + dz * t, dd = Math.hypot(px - state.x, pz - state.z), L = Math.sqrt(L2); if (L > 12 && dd < bd && dd > 10 && pz < 96) { bd = dd; best = { x: px, z: pz, nx: -dz / L, nz: dx / L, w: r.w }; } } }); return bd < 70 ? best : null; }
function clearOddJob() { if (oddJob) { scene.remove(oddJob.av.group); if (oddJob.stick) scene.remove(oddJob.stick); oddJob = null; } clearGuide(); }
function releaseOdd() { const j = oddJob; if (!j) return; oddJob = null; clearGuide(); const o = { av: j.av, stick: j.stick, tx: j.av.group.position.x, tz: j.av.group.position.z, speed: 0, away: false, life: 0, keep: true }; kiteNpcs.push(o); leaveOne(o); }
const _hp = new THREE.Vector3(); function stickFollow(j) { if (!j.stick || !j.av.bones || !j.av.bones.hand_r) return; j.av.bones.hand_r.getWorldPosition(_hp); j.stick.position.set(_hp.x, 0.47, _hp.z); j.stick.rotation.z = -0.08; }
function spawnOddJob() { const rp = nearestRoadPoint(); if (!rp) return; const T = ODD[window.__oddForce !== undefined ? window.__oddForce : Math.floor(Math.random() * ODD.length)], hw = rp.w / 2 + 1.4;
  const d = randomPerson(Math.random, 'elder', T.fem ? 'f' : 'm'); d.outfit = Object.assign({}, d.outfit, { hairC: 6, beardC: 6, beard: T.fem ? 'none' : 'full', head: T.fem ? 'hijab' : 'cap', headC: 6, top: T.fem ? d.outfit.top : 'shirt', topC: 6, bottom: T.fem ? d.outfit.bottom : 'dhoti', bottomC: 6, shoes: 'slippers' }); d.scale = 0.9; const av = makeAvatar(d, null, T.name); av.stoop = 0.3; let stick = null;
  if (T.stick) { stick = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.95, 6), new THREE.MeshLambertMaterial({ color: 0x5b3a24 })); scene.add(stick); }
  const from = { x: rp.x + rp.nx * hw, z: rp.z + rp.nz * hw }, to = { x: rp.x - rp.nx * hw, z: rp.z - rp.nz * hw }; av.group.position.set(from.x, 0, from.z); av.group.rotation.y = Math.atan2(to.x - from.x, to.z - from.z); scene.add(av.group);
  oddJob = { T, av, stick, from, to, prompt: T.prompt, done: false, until: Date.now() + 4 * 60000 }; say(T.ask, 6000); setGuide({ name: T.name, x: from.x, z: from.z }); }
setInterval(() => { if (oddJob) { if (oddJob.done) return; oddJob.av.update(0.2, 0); stickFollow(oddJob); const far = Math.hypot(oddJob.from.x - state.x, oddJob.from.z - state.z); if (Date.now() > oddJob.until || far > 150) clearOddJob(); return; }
  if (Date.now() < oddNext || inside || busy || driving || passenger || state.x < -40 || state.z > coastZ(state.x) - 4 || state.z < -190) return; oddNext = Date.now() + (10 + Math.random() * 10) * 60000; if (Math.random() < 0.6) spawnOddJob(); }, 2000);
ACTIONS.oddjob = () => { const j = oddJob; if (!j || j.done) return; const T = j.T;
  if (T.errand) { if (!j.accepted) { j.accepted = true; j.until = Date.now() + 15 * 60000; const st = ZONES.find((z) => z.id === 's_store'); speak(j.av.group, 'Beta, my legs hurt. Could you bring me some food from the market? Two meals will do. Buy Groceries at the Village store, and I will pay you well.', 8000); setGuide({ name: 'Village store', x: st.spawn[0], z: st.spawn[1] }); say('🧓 Errand: buy Groceries at the Village store (Food tab, 3 meals), then bring 2 meals back to the old lady. The arrow will guide you back.', 8000); return; }
    const have = life.meals + (life.bag.meals || 0); if (have < 2) return speak(j.av.group, 'Not yet, beta. I need two meals. The Village store sells Groceries, take your time.', 6000);
    { let need = 2; const fb = Math.min(need, life.bag.meals || 0); if (fb) { life.bag.meals -= fb; if (!life.bag.meals) delete life.bag.meals; need -= fb; } life.meals -= need; } const p = T.pay[0] + Math.floor(Math.random() * (T.pay[1] - T.pay[0] + 1)); life.coins += p; gain('love', 3); gain('fun', 6); trackGoal('job'); j.done = true; saveLife(); drawNeeds(); speak(j.av.group, 'Allah bless you, beta! Here, take ₹' + p + ' for your trouble.', 7000); say('+₹' + p + ' from the old lady', 4500); setTimeout(releaseOdd, 7000); return; }
  clearGuide();
  const dx = j.to.x - j.from.x, dz = j.to.z - j.from.z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L; say(T.say, 3000);
  j.done = true; mgRun = 0.5; let t = 0; faceTo(j.from.x - uz * 0.62, j.from.z + ux * 0.62, Math.atan2(ux, uz)); const bx = state.x, bz = state.z;
  startBusy(T.busy, 7, { cleanup() { mgRun = 0; }, tick(dt) { t += dt; const u = Math.min(1, t / 6.5); j.av.group.position.set(j.from.x + dx * u, 0, j.from.z + dz * u); state.x = bx + dx * u; state.z = bz + dz * u; state.ry = Math.atan2(ux, uz); j.av.update(dt, 0.5); stickFollow(j); },
    onEnd() { const p = T.pay[0] + Math.floor(Math.random() * (T.pay[1] - T.pay[0] + 1)); life.coins += p; gain('fun', 6); gain('love', 2); trackGoal('job'); life.stat = life.stat || {}; life.stat.helped = (life.stat.helped || 0) + 1; saveLife(); drawNeeds(); say(T.thanks + ' (+₹' + p + ')', 6500); setTimeout(releaseOdd, 3500); } }); };
ACTIONS.stall = () => {
  tickStall(false); const s = life.stall, keys = Object.keys(STALL_GOODS).filter(k => stockOf(k) > 0);
  const stockLine = Object.keys(s.stock).filter(k => s.stock[k] > 0).map(k => STALL_GOODS[k][0] + ' ' + s.stock[k]).join(', ') || 'empty';
  showDialog('Our Shop · level ' + stallLevel() + ' · sold ' + s.sold + ' · stock: ' + stockLine + ' · till ' + s.till + ' coins' + (keys.length ? '' : '\n\nBring goods in your bag to fill the shelves: eggs, milk, vegetables, cooked meals.'), [
    { label: s.clerk ? 'Our shop boy ' + s.clerk.name + (s.clerk.off > Date.now() ? ' (resting at home)' : '') : 'Hire a shop boy', fn: clerkMenu },
    { label: 'Collect ' + s.till + ' coins', cls: 'primary', fn() { if (s.till < 1) return say('The till is empty'); life.coins += s.till; say('+' + s.till + ' coins from the shop'); s.till = 0; saveLife(); drawNeeds(); } },
    ...keys.map(k => ({ label: 'Stock ' + STALL_GOODS[k][0] + ' (' + stockOf(k) + ') · ' + retail(k) + ' each', fn() { const n = Math.min(stockOf(k), 30 - (s.stock[k] || 0)); if (n < 1) return say('That shelf is full'); takeFrom(k, n); s.stock[k] = (s.stock[k] || 0) + n; drawShelf(); saveLife(); say('Stocked ' + n + ' ' + STALL_GOODS[k][0].toLowerCase()); } })),
    { label: 'Close' }]);
};

// ---------- Kaadu forest: gather, catch, campfire ----------
// farm animals grazing in a pasture beside the farm
const PASTURE = { x: 270, z: -45, r: 8 }, pasture = [];
if (faunaReady()) [['cow', 1], ['redcow', 1], ['calf', 2], ['sheep', 4], ['goat', 4], ['duck', 5], ['horse', 1], ['donkey', 1]].forEach(([kind, n]) => { for (let i = 0; i < n; i++) { const mesh = kind === 'duck' ? makeDuck(i % 2 === 0) : kind === 'goat' ? makeGoat([0xe9e1cf, 0xb08a60, 0x3b2d24, 0xf4efe2][i % 4], [0x6b4a30, 0x4a3524, 0x1d1612, 0xcdbfa6][i % 4]) : makeAnimal(kind); mesh.position.set(PASTURE.x + (Math.random() - 0.5) * 10, 0.02, PASTURE.z + (Math.random() - 0.5) * 10); scene.add(mesh); pasture.push({ kind, mesh, tx: mesh.position.x, tz: mesh.position.z, wait: Math.random() * 4, sp: 0 }); } });
const BODY_R = { cow: 0.95, redcow: 0.95, horse: 0.95, donkey: 0.8, calf: 0.55, sheep: 0.5, goat: 0.5, duck: 0.25 };   // room each one needs
const apart = (p, x, z, r) => { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz); if (d < r) { const k = d < 0.001 ? 0 : (r - d) / d; p.x += dx * k; p.z += dz * k; } };
function pastureRoom(a, dt) { const p = a.mesh.position, r = BODY_R[a.kind] || 0.5, ease = Math.min(1, dt * 5);
  for (const b of pasture) if (b !== a) { const q = b.mesh.position, dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz) || 0.01, need = (r + (BODY_R[b.kind] || 0.5)) * 0.95; if (d < need) { p.x += dx / d * (need - d) * 0.5 * ease; p.z += dz / d * (need - d) * 0.5 * ease; } }
  apart(p, PASTURE.x - 4, PASTURE.z + 3, 1.0 + r); for (const o of [-0.75, 0, 0.75]) apart(p, PASTURE.x + 4 + o, PASTURE.z - 3, 0.45 + r);
  const ex = p.x - PASTURE.x, ez = p.z - PASTURE.z, e = Math.hypot(ex, ez), m = 10.6 - r; if (e > m) { p.x = PASTURE.x + ex / e * m; p.z = PASTURE.z + ez / e * m; } }
let mooT = 8;
// ---- rain: people carry umbrellas, farm animals huddle together, hens shelter ----
var isRain = false; const UMB_COLS = [0xd94f4f, 0x3b7dd8, 0x2f9e6b, 0xe9a23b, 0x8a5ad6, 0x1c1c1f, 0xf08a4b, 0xe56b9a];
function umbMesh(col) { const u = new THREE.Group(), cm = new THREE.MeshLambertMaterial({ color: col, side: THREE.DoubleSide }), canopy = new THREE.Mesh(new THREE.SphereGeometry(0.66, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), cm); canopy.position.set(0, 2.12, 0); canopy.scale.y = 0.55;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.0, 6), new THREE.MeshLambertMaterial({ color: 0x2b2b2b })); pole.position.set(0, 1.62, 0); u.add(canopy, pole); u.position.set(0.26, 0, 0.14); return u; }
function closedUmb(col) { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.8, 8), new THREE.MeshLambertMaterial({ color: col })), h = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.3, 6), new THREE.MeshLambertMaterial({ color: 0x2b2b2b })); a.position.y = 0.4; h.position.y = -0.1; g.add(a, h); g.position.set(-0.3, 0.95, 0.3); g.rotation.x = 1.15; return g; }
// style: 'open' (umbrella up), 'head' (hand held over the head), 'carry' (closed umbrella in hand), null
function rainStyle(av, style, seed) { if (!av || !av.group) return; const U = av.group.userData, col = UMB_COLS[Math.abs(seed | 0) % UMB_COLS.length];
  if (style === 'open') { if (!U.umb) { U.umb = umbMesh(col); av.group.add(U.umb); } } if (U.umb) U.umb.visible = style === 'open';
  if (style === 'carry') { if (!U.cumb) { U.cumb = closedUmb(col); av.group.add(U.cumb); } } if (U.cumb) U.cumb.visible = style === 'carry';
  if (style === 'paper') { if (!U.paper) { const pm = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.02, 0.38), new THREE.MeshLambertMaterial({ color: 0xe8e2cf })); pm.position.set(-0.12, 2.0, 0.1); pm.rotation.z = 0.12; av.group.add(pm); U.paper = pm; } } if (U.paper) U.paper.visible = style === 'paper';
  av.rainArm = style === 'open' ? 'umb' : style === 'paper' ? 'head' : style; }
const npcStyle = (i) => { const r = (i * 7 + 3) % 20; return r < 8 ? 'open' : r === 8 ? 'paper' : r < 11 ? 'carry' : null; };
function applyRain() { const forced = window.__forceRain; const was = isRain; isRain = forced !== undefined ? !!forced : weatherAt(villageMs()) === 'rain'; const on = isRain && !inside;
  if (isRain && !was) setTimeout(rainHint, 2500);
  const myOpen = on && life.umb === 'bag' && life.umbOpen && !busy && !driving;
  rainStyle(me, myOpen ? 'open' : null, 1);
  crowd.list.forEach((c, i) => rainStyle(c.av, on && !c.ring && c.script !== 'fish' && c.script !== 'sit' ? npcStyle(i) : null, i * 3 + 2)); neighbourNpcs.forEach((o, i) => rainStyle(o.av, on && !o.chat ? npcStyle(i + 2) : null, i * 5 + 1)); Object.values(villagers).forEach((v, i) => rainStyle(v.av, on ? 'open' : null, i + 7)); }
function rainHint() { if (!isRain || inside) return; const u = life.umb; say(u === 'bag' ? '🌧️ It is raining. Open your umbrella from your Bag.' : u === 'home' ? '🌧️ It is raining. Your umbrella is at home. Go and bring it.' : '🌧️ It is raining. You can buy an umbrella at the Village store.', 6000); }
setInterval(applyRain, 1500);
let pastT = 0;
function updatePasture(dt, t) {
  const away = inside || Math.hypot(state.x - PASTURE.x, state.z - PASTURE.z) > 75; if (away && (pastT += dt) < 0.2) return; const step = away ? Math.min(0.25, pastT) : dt; pastT = 0;   // nobody is near: a few steps each second are enough
  for (const a of pasture) grazing(a, step, t);
  mooT -= step; if (mooT <= 0) { mooT = 10 + Math.random() * 14; if (Math.hypot(state.x - PASTURE.x, state.z - PASTURE.z) < 22) { const ks = [...new Set(pasture.map((a) => a.kind))], k = ks[Math.floor(Math.random() * ks.length)]; if (/cow|calf/.test(k) || !k) snd.sfx.moo(); else snd.sfx.animal(k); } }
}
function grazing(a, dt, t) {
  {
    if (isRain) { if (a.rx === undefined) { a.rx = Math.random() * 6.283; a.rr = 0.8 + Math.random() * 3.4; } a.tx = PASTURE.x + Math.cos(a.rx) * a.rr; a.tz = PASTURE.z + Math.sin(a.rx) * a.rr; a.wait = 0; }
    const p = a.mesh.position, dx = a.tx - p.x, dz = a.tz - p.z, d = Math.hypot(dx, dz);
    if (isRain && d < (a.sp ? 0.5 : 1.6)) { pastureRoom(a, dt); a.sp = 0; a.mesh.update(dt, 0, t); return; }
    let want = null, sp = 0;
    if (a.wait > 0) a.wait -= dt; else if (d < 0.7) { a.wait = 3 + Math.random() * 7; a.tx = PASTURE.x + (Math.random() - 0.5) * 2 * PASTURE.r; a.tz = PASTURE.z + (Math.random() - 0.5) * 2 * PASTURE.r; }
    else { want = Math.atan2(dx, dz); sp = (a.kind === 'sheep' || a.kind === 'goat' ? 0.5 : a.kind === 'duck' ? 0.4 : 0.8) * (isRain ? 2.2 : 1); }
    const S = a.go || (a.go = { h: a.mesh.rotation.y }), r0 = BODY_R[a.kind] || 0.5, near = [{ x: PASTURE.x - 4, z: PASTURE.z + 3, r: 1 }, { x: PASTURE.x + 4, z: PASTURE.z - 3, r: 1.1 }]; for (const b of pasture) if (b !== a) { const q = b.mesh.position; if (Math.abs(q.x - p.x) < 4 && Math.abs(q.z - p.z) < 4) near.push({ x: q.x, z: q.z, r: (BODY_R[b.kind] || 0.5) * 0.9 }); }
    const v = roam(S, p, want, sp, dt, near, null, r0); a.mesh.rotation.y = S.h; a.sp = want === null && v < 0.12 ? 0 : isRain ? 0.6 : 0.3;
    pastureRoom(a, dt); a.stuck = want !== null && Math.hypot(p.x - (a.ox ?? p.x), p.z - (a.oz ?? p.z)) < 0.1 * dt ? (a.stuck || 0) + dt : 0; a.ox = p.x; a.oz = p.z; if (a.stuck > 1.5) { a.tx = p.x; a.tz = p.z; a.stuck = 0; }   // blocked: rest, then choose another way
    a.mesh.update(dt, a.sp, t);
  }
}
// hens cluck near the coop, a rooster calls at dawn, and the azan is heard only near a masjid (soundscape.js); elsewhere the clock shows it quietly
let loveT = 4, gullT = 8; setInterval(() => { if (document.hidden) return; const h = hourNow(); if (h < 6 || h > 18.7) return;
  if ((loveT -= 1) <= 0) { loveT = 3 + Math.random() * 5; const C = nhAt(6.78, -3.03), d = inside ? (curHome && !hall && !guest ? 9 : 99) : Math.hypot(state.x - C.x, state.z - C.z); if (d < 15) snd.sfx.lovebird(0.09 * (1 - d / 15) ** 1.3 + 0.004); }
  if (!inside && (gullT -= 1) <= 0) { gullT = 9 + Math.random() * 14; const d = coastZ(state.x) - state.z; if (d < 40) snd.sfx.gull(0.055 * Math.max(0.2, 1 - Math.max(0, d) / 45)); } }, 1000);
let henT = 6, roosterDay = -1, lastPrayer = '';
setInterval(() => { const on = weekday() === 5 && hourNow() >= 8 && hourNow() < 24; if (VILLAGE.market) { VILLAGE.market.group.visible = on; VILLAGE.market.sign.visible = on; } castleSeen(); }, 1500);
const PRAYERS = [['Fajr', 5.25], ['Zuhr', 12.5], ['Asr', 15.75], ['Maghrib', 18.5], ['Isha', 19.75]];
setInterval(() => { if (inside) return; const hh2 = hourNow(); henT -= 1;
  if (henT <= 0) { henT = 7 + Math.random() * 10; if (Math.hypot(state.x - COOP_POS.x, state.z - COOP_POS.z) < 16 && hens.length) snd.sfx.animal('hen'); }
  const day = dayNo(); if (hh2 >= 5.4 && hh2 < 7.5 && roosterDay !== day && Math.hypot(state.x - COOP_POS.x, state.z - COOP_POS.z) < 60) { roosterDay = day; snd.sfx.animal('rooster'); }
  for (const [nm, ph] of PRAYERS) { const key = day + nm; if (hh2 >= ph && hh2 < ph + 0.25 && lastPrayer !== key) { lastPrayer = key; updateClocks(); if (azanGain(state.x, state.z) > 0.02) say('🕌 Time for ' + nm + ' prayer. The masjid is open.', 4500); } } }, 1000);
const FIRE = { x: FOREST.fire.x, z: FOREST.fire.z };
const butterflies = createButterflies(scene); window.__bf = butterflies;
seller = createSeller({ at: LANDMARKS.plants, scene, state, inside: () => inside, makeAvatar, look: () => { const d = randomPerson(mulberry(9417), 'adult', 'f'); d.outfit = { ...d.outfit, full: 'salwar', fullC: 24, fullP: 0, head: 'hijab', headC: 14, glasses: 'none', shawl: 'none', bag: 'none' }; return d; } });
const blooms = createBlooms({ scene, ripe: (k) => !poo || poo.ripe(k) }); window.__blooms = blooms;
const birdFree = (x, z) => { if (nearWaterAt(x, z, 1) || z > coastZ(x) - 6) return false; for (const b of BUILDINGS) if (x > b.x0 - 0.8 && x < b.x1 + 0.8 && z > b.z0 - 0.8 && z < b.z1 + 0.8) return false; for (const k of VILLAGE.colliders) if (Math.abs(k.x - x) < 2.5 && Math.hypot(k.x - x, k.z - z) < (k.r || 0.3) + 0.55) return false; for (const [ax, az, bx, bz, w] of ROADSEG) { const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1, u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l)); if (Math.hypot(x - ax - dx * u, z - az - dz * u) < w) return false; } return true; };
let peafowl = null; setTimeout(() => { const q = FARM_PLOTS[0]; let best = [q.x, q.z - 14], n = -1; for (let i = 0; i < 24; i++) for (const d of [9, 14, 20]) { const x = q.x + Math.cos(i * 0.2618) * d, z = q.z + Math.sin(i * 0.2618) * d; let s = 0; for (let k = 0; k < 24; k++) if (birdFree(x + Math.cos(k * 2.4) * k * 0.3, z + Math.sin(k * 2.4) * k * 0.3)) s++; if (s > n) { n = s; best = [x, z]; } } window.__pea = peafowl = createPeafowl({ scene, free: birdFree, places: [[...best, 7], [FOREST.fire.x + 9, FOREST.fire.z + 11, 11]], call: () => snd.sfx.peacock() }); }, 1500);
wildBook = createWildBook({ life, state, save: saveLife, gain, say, pop: function pop(t, fn) { const q = document.elementFromPoint(innerWidth / 2, innerHeight * 0.6); if (q && q.tagName !== 'CANVAS' && !q.closest('#hud')) return setTimeout(pop, 2500, t, fn); offer(t, 'Open', fn, 7); }, diary: diaryAdd, coins: (n) => { life.coins += n; drawNeeds(); }, day: () => new Date(Date.now() + 19800000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }), together: () => partnerNear(), partner: () => (partnerInfo && partnerInfo.name) || life.partnerName || 'Your partner', send: (d) => net.sendAct(d), picture: wildPicture,
  camera: () => { const f = camera.getWorldDirection(new THREE.Vector3()), l = Math.hypot(f.x, f.z) || 1; return { x: camera.position.x, z: camera.position.z, fx: f.x / l, fz: f.z / l }; },
  find(id) { const P = (o) => o.position; if (id === 'peacock') return peafowl ? peafowl.list.filter((b) => b.male && b.m.visible).map((b) => P(b.m)) : []; if (['deer', 'stag', 'hare', 'fox', 'boar', 'redfox', 'wolf', 'bear'].includes(id)) return state.z > -190 ? [] : ANIMALS.filter((a) => a.kind === id && a.mesh.visible && !(a.respawn > 0)).map((a) => P(a.mesh)); if (id === 'duck') return hunt ? hunt.ducks.filter((d) => d.on === 1).map((d) => P(d.m)) : []; if (id === 'egret' || id === 'heron') return seaLife.birds.filter((b, i) => b.e.visible && (i % 4 === 3) === (id === 'heron')).map((b) => P(b.e)); if (id === 'dolphin') return seaLife.pod.filter((q) => q.d.visible && q.d.position.y > -0.3).map((q) => P(q.d)); if (id === 'turtle') return seaLife.turtles.filter((q) => q.t.visible).map((q) => P(q.t)); if (id === 'gull') return gulls.filter((g) => g.g.visible).map((g) => P(g.g)); if (id === 'pigeon' || id === 'crow') return pigeons.filter((f) => f.crow === (id === 'crow')).flatMap((f) => f.birds.map((b) => P(b.g))); return hourNow() > 6 && hourNow() < 18.5 ? butterflies.list.filter((b) => b.p || b.pos || b.x !== undefined).map((b) => b.p || b.pos || b) : []; } });

const soundscape = createSoundscape({ prayers: PRAYERS, hourNow });
const mateVeh = { id: 'mate', kind: 'car', x: 0, z: 0, v: 5, gone: 0, wait: 9, len: 3, hx: 0, hz: 1 };
const SNDV = () => { if (!(partnerVeh && partnerVeh.visible) || passenger || (cab && cab.riding())) return AUTO.c ? traffic.filter((c) => !c.own) : traffic; const p = partnerVeh.position, m = mateVeh; m.v += (Math.min(8, Math.hypot(p.x - m.x, p.z - m.z) * 30) - m.v) * 0.1; m.x = p.x; m.z = p.z; m.kind = String(partnerVehKind || 'car').split('-')[0]; if (VEHICLES[m.kind]) m.kind = VEHICLES[m.kind].base; if (m.kind === 'taxi') m.kind = 'car'; return traffic.concat(m); };
const ROADSEG = (VILLAGE.roads || []).flatMap((r) => { const p = r.pts || r, o = []; for (let i = 1; i < p.length; i++) o.push([p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (r.w || 4) / 2 + 0.9]); return o; });
function footSurf() { if (hall) return hall.jam !== undefined ? 'mat' : 'floor'; if (inside) return 'floor'; if (roof.zone) return 'floor'; for (const [ax, az, bx, bz, w] of ROADSEG) { const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1, u = Math.max(0, Math.min(1, ((state.x - ax) * dx + (state.z - az) * dz) / l)); if (Math.hypot(state.x - ax - dx * u, state.z - az - dz * u) < w) return 'road'; } return Math.hypot(state.x - FOREST.fire.x, state.z - FOREST.fire.z) < 70 ? 'grass' : 'sand'; }
const kaadu = new THREE.Group(); kaadu.userData.herd = true; scene.add(kaadu);
const camp = createCampfire({ group: kaadu, x: FIRE.x, z: FIRE.z, solids: VILLAGE.colliders, spawn }); window.__camp = camp;
// gather spots (deterministic)
const NODE_TYPES = { berries: { col: 0xc2185b, label: 'Pick berries', give: 3 }, mushroom: { col: 0xd9433a, label: 'Pick mushrooms', give: 2 }, herb: { col: 0x57b84a, label: 'Gather herbs', give: 2 }, wood: { col: 0x8a5a2b, label: 'Collect firewood', give: 2 } };
const NODES = (() => { const out = []; let s = 777; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const kinds = Object.keys(NODE_TYPES);
  while (out.length < 28) { const x = 172 + (r() - 0.5) * 150, z = -212 - r() * 84; if (Math.hypot(x - FIRE.x, z - FIRE.z) < 7 || Math.abs(x - northRoadX(z)) < 6.5) continue; out.push({ id: out.length, kind: kinds[out.length % 4], x, z }); } return out; })();
const nodeMesh = NODES.map(n => { const t = NODE_TYPES[n.kind], g = new THREE.Group(), mm = new THREE.MeshStandardMaterial({ color: t.col, roughness: 0.8 });
  if (n.kind === 'wood') { for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.9, 9), mm); l.rotation.set(Math.PI / 2, 0, i * 0.7); l.position.y = 0.15 + i * 0.05; g.add(l); } }
  else if (n.kind === 'mushroom') { for (let i = 0; i < 3; i++) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.25, 6), new THREE.MeshStandardMaterial({ color: 0xf2ead8 })); st.position.set(i * 0.25 - 0.25, 0.12, (i % 2) * 0.2); const cp = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6, 0, 6.3, 0, 1.6), mm); cp.position.set(i * 0.25 - 0.25, 0.25, (i % 2) * 0.2); g.add(st, cp); } }
  else { g.add(leafy(n.kind === 'herb' ? 'bush' : 'shrub', 0.85));
    const cnt = n.kind === 'berries' ? 7 : 4; for (let i = 0; i < cnt; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 5), mm); b.position.set(Math.cos(i * 2.1) * 0.5, 0.45 + (i % 3) * 0.12, Math.sin(i * 2.1) * 0.5); g.add(b); } }
  g.position.set(n.x, 0, n.z); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); compact(g); kaadu.add(g); return g; });
const nodeReady = (n) => !(life.nodes[n.id] > Date.now());
function refreshNodes() { NODES.forEach((n, i) => { nodeMesh[i].visible = nodeReady(n); }); }
setInterval(refreshNodes, 3000); refreshNodes();
// ---------- fishing: cast from the beach, the jetty, the bridge or the backwater bank ----------
// the edges of the village: friendly notices instead of an invisible wall
const EDGE_LINES = ['This is the end of the road. Everything you need is in Namma Ooru, so why leave?', 'No other city here, only chai, boats and good neighbours. Turn back!', 'The road goes on to Ramanathapuram, but our walk ends here.', 'You have reached the edge of the map. The sea monsters said hello.', 'Sorry, the next village is closed for holidays.'];
let edgeT = 0, edgeI = 0;
function edgeNotice(dt) { edgeT -= dt; if (edgeT > 0 || inside || boating) return; const nearEnd = state.z < -296 || state.x > WALK.x1 - 1.5 || state.x < WALK.x0 + 0.8; if (!nearEnd && !life.swimTold && !busy && !driving && !passenger && (Math.abs(state.z - coastZ(state.x) + 3) < 3 || state.z < -74 && state.z > -130 && nearWaterAt(state.x, state.z, 2)) && Math.abs(state.x - SHORE.jettyX) > 4) { life.swimTold = 1; edgeT = 9; return say('You can swim here. Just walk into the water. Walk back to the shore to come out.', 6000); } if (nearEnd) { say(EDGE_LINES[edgeI++ % EDGE_LINES.length], 4200); edgeT = 9; } }
// ---------- boating: one small sailboat moored at the jetty; you can only leave it at the jetty ----------
const MOOR = { x: LANDMARKS.moor.x, z: LANDMARKS.moor.z, ry: Math.PI };
let partnerBoatOn = false, boating = null, myBoat = null, partnerBoat = null, boatT = 0, boatMsgT = 0;
{ myBoat = VILLAGE.makeBoat(0x2a7fb8, 0xffffff, 0); myBoat.position.set(MOOR.x, 0.1, MOOR.z); myBoat.rotation.y = MOOR.ry + Math.PI / 2; scene.add(myBoat); VILLAGE.colliders.push({ x: MOOR.x, z: MOOR.z, r: 0.01 }); }
ACTIONS.board = () => { if (boating || busy || seaday.hop) return; seaday.home(1); if (!ownsBoat()) return say('You need to own a boat. Buy one at the Property Office.', 4500); boating = { v: 0 }; yaw = Math.PI; state.x = myBoat.position.x; state.z = myBoat.position.z; state.ry = MOOR.ry; state.y = 0.55; me.setPose('sit'); net.sendAct({ k: 'boat', on: true }); net.sendAct({ k: 'pose', p: 'sit' }); say('Sailing! Push the stick to steer. Dock back at the jetty.', 4200); };
ACTIONS.dock = () => { if (!boating) return; boating = null; myBoat.position.set(MOOR.x, 0.1, MOOR.z); myBoat.rotation.set(0, MOOR.ry + Math.PI / 2, 0); me.setPose(null); state.x = SHORE.jettyX; state.z = SHORE.z + 7; state.y = 0; state.ry = 0; net.sendAct({ k: 'boat', on: false }); net.sendAct({ k: 'pose', p: null }); say('Docked'); saveLife(); };
setInterval(() => { if (boating) net.sendAct({ k: 'boat', on: true }); }, 3000);
const mooring = () => { myBoat.position.set(MOOR.x, 0.1, MOOR.z); myBoat.rotation.set(0, MOOR.ry + Math.PI / 2, 0); };
const seaday = createSeaDay({ state, me: () => me, boat: myBoat, swim, say, spawn, gain, home: mooring, send: (d) => net && net.sendAct(d), unlock: () => { if (LOCK.on) setLock(false); }, sfx: { splash: () => snd.sfx.water('splash') }, sit: () => { boating = { v: 0 }; me.setPose('sit'); net.sendAct({ k: 'boat', on: true }); net.sendAct({ k: 'pose', p: 'sit' }); } }); window.__seaday = seaday;
const beachCrab = createBeachCrab({ scene, state, coastZ, groundY: (x, z) => VILLAGE.groundY(x, z) || 0, night: () => hourNow() >= 18.8 || hourNow() < 5.6, free: (x, z) => !BUILDINGS.some((b) => inBuilding(b, x, z, 0.4)), puff: (x, y, z) => spawn('steam', x, y, z, 0.15, 0.35, 0.08) }); window.__crab = beachCrab;
// the sandcastle grows under the hands of whoever builds it, on both phones; two can build at the same time
let castleMate = '', castleBy = null; const castlePart = (av) => av && av.pose === 'sand' ? av.poseT : -1;
function castleSeen() { const C = VILLAGE.castle; if (C && !castleBy) C.visible = (life.castleDay === dayKey() || castleMate === dayKey()) && !inside && Math.hypot(C.position.x - state.x, C.position.z - state.z) < 70; }
function castleTick(dt, t) { const C = VILLAGE.castle; if (!C) return; const a = castlePart(me), b = castlePart(partner), T0 = Math.max(a, b);
  if (T0 >= 0) { castleBy = 1; C.visible = true; const u = Math.min(1, T0 / CASTLE_T), T = C.localToWorld(C.userData.show(u).clone()); if (a >= 0) me.pourAt = T; if (b >= 0) { partner.pourAt = T; if (u > 0.97) castleMate = dayKey(); } }
  else if (castleBy) { castleBy = null; C.userData.show(1); castleSeen(); }
  if (C.visible) { C.userData.wind(t); if (!busy && !inside && !driving && !passenger) { const x = state.x - C.position.x, z = state.z - C.position.z, d = Math.hypot(x, z); if (d < 0.72 && d > 0.01 && state.y < 0.3) { state.x += x / d * (0.72 - d); state.z += z / d * (0.72 - d); } } } }
ACTIONS.aboard = () => seaday.climb();
$('diveBtn').onclick = () => { if (!boating || busy) return; if (seaday.dive(yaw)) { boating = null; $('diveBtn').classList.add('hidden'); } };
let diveT = 0; function diveLook(dt) { if ((diveT -= dt) > 0) return; diveT = 0.25; $('diveBtn').classList.toggle('hidden', !(boating && !busy && boating.v < 0.8 && seaday.can())); }
function updateBoat(dt, jx, jy, mag) {
  boatT += dt; boatMsgT -= dt; const sea = { x0: -60, x1: 330, z1: 400 }, px0 = state.x, pz0 = state.z;
  if (mag > 0.05 && !busy) { const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx; let dx = fx * jy + rx * jx, dz = fz * jy + rz * jx; const l = Math.hypot(dx, dz); dx /= l; dz /= l; let da = Math.atan2(dx, dz) - state.ry; da = Math.atan2(Math.sin(da), Math.cos(da)); state.ry += da * Math.min(1, dt * 2.6); boating.v += (KMH.boat / 3.6 * mag - boating.v) * Math.min(1, dt * 1.2); }
  else boating.v *= Math.max(0, 1 - dt * 0.7);
  if (busy) boating.v *= Math.max(0, 1 - dt * 3);
  state.x += Math.sin(state.ry) * boating.v * dt; state.z += Math.cos(state.ry) * boating.v * dt;
  let hit = false; if (state.x < sea.x0) { state.x = sea.x0; hit = true; } if (state.x > sea.x1) { state.x = sea.x1; hit = true; } if (state.z > sea.z1) { state.z = sea.z1; hit = true; }
  if (!isSea(state.x, state.z) && !(Math.hypot(state.x - MOOR.x, state.z - MOOR.z) < 3.2)) { state.x = px0; state.z = pz0; hit = true; }   // the shore and the jetty stop the boat
  if (hit && boating.v > 1 && boatMsgT <= 0) { boatMsgT = 6; say(state.z >= sea.z1 - 0.1 ? 'The open sea is too rough for this little boat. Turn back!' : 'Careful, the shore!', 3200); boating.v *= 0.5; }
  const fw = [Math.sin(state.ry) * 1.6, Math.cos(state.ry) * 1.6], hA = heightAt(state.x + fw[0], state.z + fw[1]), hB = heightAt(state.x - fw[0], state.z - fw[1]), bob = Math.sin(boatT * 1.6) * 0.04 + Math.max((hA + hB) / 2, heightAt(state.x, state.z)); boating.tip = (boating.tip || 0) + (Math.atan2(hA - hB, 3.2) - (boating.tip || 0)) * Math.min(1, dt * 3); state.y = 0.55 + bob; state.sp = Math.min(1, boating.v / 4.8);
  myBoat.position.set(state.x, 0.1 + bob, state.z); let dr = state.ry + Math.PI / 2 - myBoat.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); myBoat.rotation.y += dr * Math.min(1, dt * 6); myBoat.rotation.x = Math.sin(boatT * 1.2) * 0.03 - state.sp * 0.03; myBoat.rotation.z = Math.sin(boatT * 0.9) * 0.025 + boating.tip;
  if (!busy) me.setPose('sit');
  // wake: foam puffs behind the hull while moving
  boating.wk = (boating.wk || 0) - dt; if (boating.v > 1 && boating.wk <= 0) { boating.wk = 0.12; const bx = state.x - Math.sin(state.ry) * 3.2, bz = state.z - Math.cos(state.ry) * 3.2; spawn('steam', bx, 0.25, bz, 0.1, 1.3, 0.9 + boating.v * 0.12); }
}
const onBridge = () => Math.abs(state.x - 172) <= 3.3 && state.z < -119 && state.z > -199;
const nearWater = () => (onOldBridge(state.x, state.z) ? Math.abs(oldAt(state.x, state.z).d) > 0.9 && nearWaterAt(state.x, state.z, 2.6) : onBridge() ? Math.abs(state.x - 172) > 1.9 : nearWaterAt(state.x, state.z, 2.6) || state.z > SHORE.fishZ && Math.abs(state.x - SHORE.jettyX) < 2);   // on the bridge you fish over the rail, never in the middle of the road
function faceWater() { let dx = 0, dz = 0; if (onOldBridge(state.x, state.z)) { const q = oldAt(state.x, state.z), l = VILLAGE.oldBridge.out(q.s, Math.sign(q.d) || 1); dx = l[0]; dz = l[1]; } else if (state.z > coastZ(state.x) - 6 && !onBridge()) dz = 1; else if (onBridge()) dx = Math.sign(state.x - 172) || 1; else if (state.z < -119 && state.z >= -162) dz = -1; else if (state.z < -162 && state.z > -199) dz = 1; else dx = 1; state.ry = Math.atan2(dx, dz); me.group.rotation.y = state.ry; }
// the catch: it fights in the water, comes up on the line, hangs there wriggling and dripping, then we take it in and it goes into the bag
const dropG = new THREE.SphereGeometry(0.011, 5, 4), dropM = new THREE.MeshBasicMaterial({ color: 0xcfe6f2, transparent: true, opacity: 0.85 });
function catchAnim(kind, FS) {
  const bob = myRod.getObjectByName('bob'), p0 = new THREE.Vector3(), at = new THREE.Vector3(), from = new THREE.Vector3(), rod = myRod, name = WILD_ITEMS[kind] ? WILD_ITEMS[kind].name.toLowerCase() : kind;
  const o = makeCatch(kind), L = o.userData.len, SZ = Math.max(1, Math.min(2.3, 0.42 / L)), flat = kind === 'crab', fish = new THREE.Group(), turn = new THREE.Group(); o.traverse((q) => { if (q.isMesh) { q.material = q.material.clone(); q.material.color.setScalar(hourNow() > 6.4 && hourNow() < 18 ? 1.1 : 3.2); } });
  // it hangs from its mouth, a crab from one claw
  o.rotation.x = -Math.PI / 2; if (flat) o.rotation.set(-Math.PI / 2 + 0.25, 0, 0); o.position.set(flat ? -0.055 : 0, flat ? -0.165 : kind === 'prawn' ? -0.1 : -L * 0.5, 0); turn.add(o); fish.add(turn); fish.scale.setScalar(SZ); scene.add(fish);
  bob.getWorldPosition(p0); const wy = Math.max(0.06, p0.y), rings = [0, 1].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.19, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.set(p0.x, wy + 0.03, p0.z); scene.add(r); return r; });
  const drops = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(dropG, dropM); m.visible = false; m.userData.v = new THREE.Vector3(); scene.add(m); return m; }); let di = 0, dn = 0; const drip = (x, y, z, up, w) => { const m = drops[di++ % 14]; m.visible = true; m.position.set(x, y, z); m.userData.v.set((Math.random() - 0.5) * w, up * (0.6 + Math.random() * 0.6), (Math.random() - 0.5) * w); };
  const T0 = 0.75, T1 = 1.95, T2 = 4.0, T3 = 4.7, tail = o.userData.tail; let t = 0, last = performance.now(), st = 0; FS.lift = 0.12;
  const done = () => { scene.remove(fish); rings.forEach((r) => { scene.remove(r); r.geometry.dispose(); r.material.dispose(); }); drops.forEach((d) => scene.remove(d)); o.traverse((q) => { if (q.isMesh) { q.geometry.dispose(); q.material.dispose(); } }); bob.scale.setScalar(1); if (catchAnim.end === done) catchAnim.end = null; FS.lift = null; window.__ct = null; };
  if (catchAnim.end) catchAnim.end(); catchAnim.end = done;
  (function tick() { if (catchAnim.end !== done) return; const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000) * (window.__speed || 1); last = now; t += dt; window.__ct = t; if (inside || !rod.visible) return done();
    // the line: short pulls while it fights, then up it comes
    const u = Math.max(0, Math.min(1, (t - T0) / (T1 - T0))), k = u * u * (3 - 2 * u); FS.lift = t < T0 ? 0.16 + Math.sin(t * 34) * 0.07 : 0.1 - k * 1.5 + Math.sin(t * 9) * 0.02 * k; rod.userData.fit(FS.lift); bob.scale.setScalar(1 - 0.6 * k); bob.getWorldPosition(at);
    rings.forEach((r, i) => { const v = ((t * 1.5 + i * 0.5) % 1); r.scale.setScalar(1 + v * 3.4); r.material.opacity = t < T1 ? 0.6 * (1 - v) : Math.max(0, r.material.opacity - dt * 2); });
    if (t < T1 && t > 0.05 && (dn += dt) > 0.09) { dn = 0; for (let q = 0; q < 2; q++) drip(p0.x, wy + 0.05, p0.z, 1.9, 1.3); if (Math.random() < 0.4) spawn('steam', p0.x, wy + 0.06, p0.z, 0.4, 0.5, 0.16); }
    const g = Math.max(0, 1 - Math.max(0, t - T1) / 2.6), wr = 0.25 + 0.75 * g, sw = Math.sin(t * 3.1) * 0.16 * wr; fish.visible = t > T0 * 0.8;
    if (t < T2) { fish.position.copy(at); fish.position.y -= 0.03; fish.rotation.set(0, state.ry, 0); turn.rotation.set(Math.cos(t * 2.7) * 0.07, (flat ? 0.15 : Math.PI / 2 - 0.25) + Math.sin(t * 1.7) * 0.45, sw + Math.sin(t * 21) * 0.13 * wr); if (t > T1 && (dn += dt) > 0.22) { dn = 0; drip(at.x, at.y - L * SZ, at.z, 0, 0.1); } from.copy(fish.position); }
    else if (t < T3) { const v = (t - T2) / (T3 - T2), q = v * v * (3 - 2 * v), sx = Math.sin(state.ry), cz = Math.cos(state.ry); fish.position.set(from.x + (state.x - sx * 0.28 - from.x) * q, from.y + (state.y + 1.15 - from.y) * q + Math.sin(v * Math.PI) * 0.25, from.z + (state.z - cz * 0.28 - from.z) * q); fish.scale.setScalar(SZ * (1 - Math.max(0, v - 0.7) * 3)); }
    if (t > T0 * 0.5 && t < T2 + 0.2) focusOn(t < T1 ? at : fish.position, 1.9); if (tail) tail.rotation.y = Math.sin(t * 24) * 0.7 * wr; if (o.userData.len && !tail) o.rotation.y = Math.sin(t * 17) * 0.12 * wr;
    drops.forEach((d) => { if (!d.visible) return; d.userData.v.y -= 9.8 * dt; d.position.addScaledVector(d.userData.v, dt); if (d.position.y < wy) d.visible = false; });
    if (!st && t > T1 - 0.3) { st = 1; say(iconFor(kind) + ' You caught ' + (/s$|fish$|snapper|tuna|mackerel/.test(name) ? '' : 'a ') + name + '!', 2400); }
    if (st < 2 && t > T2 + 0.4) { st = 2; const bb = $('bagBtn'); bb.classList.remove('pulse'); void bb.offsetWidth; bb.classList.add('pulse'); setTimeout(() => bb.classList.remove('pulse'), 900); }
    if (t > T3) return done(); requestAnimationFrame(tick); })();
}
const DEEP = [['mackerel', 20], ['seer', 22], ['snapper', 26], ['tuna', 20], ['crab', 6], ['prawn', 6]];
const CATCH = [['sardine', 40], ['mackerel', 30], ['prawn', 14], ['crab', 10], ['seer', 6]];
let myRod = null;
ACTIONS.fish = () => {
  if (!myRod) { myRod = makeRod(); me.group.add(myRod); }
  myRod.visible = true; const FS = { ph: 'wait', tm: window.__catch ? 0.1 : 3 + Math.random() * 5 };
  const drop = () => { myRod.userData.fit(state.y + 0.1); };
  faceWater(); startBusy('Fishing', 1e9, { pose: 'fish', y: state.y, cleanup() { myRod.visible = false; if (boating) me.setPose('sit'); },
    tick(dt) { if (FS.lift != null) return; FS.tm -= dt; const bw = busy; if (!bw) return; drop();
      if (FS.ph === 'wait') { myRod.userData.fit(state.y + 0.1 + Math.sin(bw.t * 2) * 0.03); if (FS.tm <= 0) { FS.ph = 'bite'; FS.tm = 1.7; bw.ctxLabel = 'Reel in!'; say('A bite! Tap Reel in!', 1600); } }
      else { myRod.userData.fit(state.y + 0.1 + Math.sin(bw.t * 30) * 0.12); if (FS.tm <= 0) { FS.ph = 'wait'; FS.tm = 2 + Math.random() * 5; bw.ctxLabel = null; say('It got away. Wait for the next bite.', 2500); } } },
  });
  busy.act = () => {
    if (FS.lift != null) return; if (FS.ph !== 'bite') return say('Wait for a bite…', 1500);
    let r = Math.random() * 100, kind = 'sardine'; for (const [k, w] of (boating ? DEEP : CATCH)) { r -= w; if (r <= 0) { kind = k; break; } } kind = window.__catch || kind;
    FS.ph = 'wait'; FS.tm = 2 + Math.random() * 5; busy.ctxLabel = null; gain('fun', 4); gain('energy', -1);
    if (bagAdd(kind, 1)) { catchAnim(kind, FS); trackGoal('fish'); }
  };
  say('Line cast. Wait for a bite, then tap Reel in. Walk to stop.', 3500);
};
ACTIONS.node = (o) => { const n = o.n, t = NODE_TYPES[n.kind]; if (bagCount() >= bagCap()) return say('Your bag is full (' + bagCap() + '). Go home to unpack, or bring a bigger vehicle.', 4200); faceTo(n.x, n.z, 0);
  startBusy('Gathering', 1.6, { onEnd() { if (!nodeReady(n)) return; if (!bagAdd(n.kind, t.give)) return; life.nodes[n.id] = Date.now() + (6 + Math.random() * 6) * 60000; refreshNodes(); gain('energy', -2); say('+' + t.give + ' ' + WILD_ITEMS[n.kind].name.toLowerCase()); saveLife(); } }); };
// wild animals (local to each phone)
const WILDER = { wolf: { see: 15, near: 2.9, run: 6.2 }, bear: { see: 12, near: 3.3, run: 5.2 } }, ANIMALS = []; const ANIMAL_DEF = [['deer', 4, 5.0, 2], ['stag', 2, 5.0, 3], ['fox', 3, 6.0, 1], ['hare', 4, 6.0, 1], ['boar', 3, 4.2, 2], ['redfox', 2, 6.0, 1], ['wolf', 3, 5.4, 0], ['bear', 2, 4.4, 0]];
const KAADU_BOX = { x0: 112, x1: 288, z0: -300, z1: -206 };
const rndForest = () => ({ x: 172 + (Math.random() - 0.5) * 140, z: -214 - Math.random() * 78 });
ANIMAL_DEF.forEach(([kind, n, fleeSp, meat]) => { for (let i = 0; i < n; i++) { const mesh = kind === 'bear' ? sculptBear() : makePet(kind), p = WILDER[kind] ? { x: FIRE.x + (i % 2 ? 40 : -52) - (i > 1 ? 40 : 0), z: -262 - i * 9 } : rndForest(); mesh.position.set(p.x, 0, p.z); kaadu.add(mesh); ANIMALS.push({ kind, mesh, tgt: rndForest(), fleeSp, meat, respawn: 0, wait: Math.random() * 3 }); } });
let kaaduTrees = null; const HUNTED = (k) => !/^(boar|fox|redfox|wolf|bear)$/.test(k);   // boar and jackal are only to be watched
// wolf and bear: they keep their eyes on us, growl, and drive away who comes too close. Nobody gets hurt and nothing is lost: a fright, that is all.
// Standing still or going away slowly is right. A fire, a vehicle or loud clapping keeps them off.
let growlT = 0; const wildSafe = () => inside || driving || passenger || boating || (cab && cab.riding()) || Math.hypot(state.x - FIRE.x, state.z - FIRE.z) < 6.5;
function wildTick(a, W, d, dt) { const nm = a.kind === 'wolf' ? 'wolf' : 'bear'; a.cool = Math.max(0, (a.cool || 0) - dt); if (wildSafe() || busy && a.mad > 0 && d > 5) { a.mad = 0; a.warn = 0; return false; }
  if (a.mad > 0) { a.mad -= dt; if (d < W.near + 0.3) { snd.sfx.growl(a.kind); say(nm === 'wolf' ? 'The wolf snarls at you! You step back with a beating heart.' : 'The bear stands before you and roars! Slowly back.', 3500); gain('fun', -4); gain('energy', -3); drawNeeds(); a.mad = 0; a.warn = 0; a.cool = 40; a.pause = 2.2; return true; } if (a.mad <= 0 || d > 30) { a.mad = 0; a.cool = 25; return false; } return true; }
  if (a.pause > 0) { a.pause -= dt; if (a.pause <= 0) a.flee = 3; return true; } if (a.cool > 0 || d > W.see) { a.warn = 0; return false; }
  if (!a.warn) { a.warn = 0.01; if (performance.now() - growlT > 9000) { growlT = performance.now(); snd.sfx.growl(a.kind); say(nm === 'wolf' ? '⚠️ A wolf is watching you. Do not run, go away slowly, or scare it.' : '⚠️ A bear! Keep away from it. Do not run.', 4500); } } a.warn += dt;
  if (a.warn > 1.2 && (d < W.see * 0.45 || d < W.see * 0.8 && moveMag > 0.62)) { a.mad = 9; snd.sfx.growl(a.kind); say(nm === 'wolf' ? 'It is coming! Clap and shout, or go to the fire.' : 'The bear is coming! Clap and shout, or go to the fire.', 3500); } else if (a.warn > 9) { a.warn = 0; a.cool = 20; return false; } return true; }
ACTIONS.scarewild = (o) => { const p = o.a.mesh.position; state.ry = Math.atan2(p.x - state.x, p.z - state.z); me.group.rotation.y = state.ry; for (const a of ANIMALS) a.mad = 0; snd.sfx.shout(); startBusy('Clapping and shouting', 1.6, { pose: 'cheer', onEnd() { let n = 0; for (const a of ANIMALS) if (WILDER[a.kind] && Math.hypot(a.mesh.position.x - state.x, a.mesh.position.z - state.z) < 18) { a.scare = 4; a.warn = 0; a.pause = 0; a.cool = 60; n++; } gain('fun', 3); drawNeeds(); say(n ? 'It turns round and runs off into the trees.' : 'It is gone already.', 3000); } }); };
function updateAnimals(dt, t) {
  updateNets(dt); if (state.z > -190) return;
  if (!kaaduTrees) { kaaduTrees = new Map(); for (const k of [...VILLAGE.trees, ...VILLAGE.colliders]) if (k.z < -190) { const c = Math.floor(k.x / 6) + '_' + Math.floor(k.z / 6); if (!kaaduTrees.has(c)) kaaduTrees.set(c, []); kaaduTrees.get(c).push(k); } }
  for (const a of ANIMALS) {
    const m2 = a.mesh; if (a.respawn > 0) { a.respawn -= dt; if (a.respawn <= 0) { const p = rndForest(); m2.position.set(p.x, 0, p.z); m2.visible = true; } continue; }
    if (a.held > 0) { a.held -= dt; a.sp = 0; a.wasHeld = true; if (a.down) { m2.rotation.z += (1.5 - m2.rotation.z) * Math.min(1, dt * 7); m2.position.y = a.kind === 'hare' ? 0.05 : 0.2; } if (a.held <= 0) { dropNet(a); a.held = 0; standUp(a); } if (!a.down) m2.update(dt, 0, t); continue; }
    const p = m2.position, dx = p.x - state.x, dz = p.z - state.z, d = Math.hypot(dx, dz) || 0.01; let sp = 0, want = null;
    // someone running close by scares it: then it runs for a while, also when we are already far behind
    const W = WILDER[a.kind]; if (W && !(a.scare > 0) && !(a.flee > 0) && wildTick(a, W, d, dt)) { want = Math.atan2(-dx, -dz); sp = a.mad > 0 && d > W.near ? W.run : 0; }
    else if (d < 10 && moveMag > 0.62 && !W) a.flee = 2.4; if (a.scare > 0) { a.scare -= dt; a.flee = Math.max(a.flee || 0, 0.5); }
    if (want !== null) a.wait = 1; else if (a.flee > 0) { a.flee -= dt; want = Math.atan2(dx, dz); sp = a.fleeSp; a.wait = 0; if (a.flee <= 0) { a.wait = 0.8 + Math.random(); for (let i = 0; i < 6; i++) { a.tgt = rndForest(); if ((a.tgt.x - p.x) * dx + (a.tgt.z - p.z) * dz > 0) break; } } }
    else { a.wait -= dt; if (a.wait <= 0) { const dd = Math.hypot(a.tgt.x - p.x, a.tgt.z - p.z); a.walk = (a.walk || 0) + dt; if (dd < 1.6 || a.walk > 40) { a.tgt = rndForest(); a.walk = 0; a.wait = 1 + Math.random() * 4; } else { want = Math.atan2(a.tgt.x - p.x, a.tgt.z - p.z); sp = 1.1; } } }
    const near = [], cx = Math.floor(p.x / 6), cz = Math.floor(p.z / 6); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const l = kaaduTrees.get((cx + i) + '_' + (cz + j)); if (l) near.push(...l); } if (Math.hypot(p.x - FIRE.x, p.z - FIRE.z) < 14) near.push({ x: FIRE.x, z: FIRE.z, r: W ? 7.5 : 4.2 });
    const S = a.go || (a.go = { h: m2.rotation.y }); if (a.wasHeld) { S.v = 0; a.wasHeld = false; } sp = roam(S, p, want, sp, dt, near, KAADU_BOX); m2.rotation.y = S.h; if (want === null && sp < 0.15) sp = 0;
    a.sp = sp; m2.update(dt, sp > 3 ? 1 : sp > 0 ? 0.5 : 0, t);
  }
}
ACTIONS.animal = (o) => { const a = o.a; if (!HUNTED(a.kind)) { state.ry = Math.atan2(a.mesh.position.x - state.x, a.mesh.position.z - state.z); if (Date.now() - (life.watchT || 0) > 3e5) { life.watchT = Date.now(); gain('fun', 6); saveLife(); } return say({ boar: 'A wild boar, digging for roots. We leave it in peace.', redfox: 'An Indian fox with a black tail tip. Shy and quick.', wolf: 'A wolf. Keep your distance.', bear: 'A sloth bear, looking for honey and termites.' }[a.kind] || 'A jackal. It looks at you once and trots on.', 3500); } if (bagCount() >= bagCap()) return say('Your bag is full (' + bagCap() + '). Go home to unpack first.', 4200);
  if (a.held > 0) return startBusy('Picking up the ' + WILD[a.kind].name.toLowerCase(), 2.2, { pose: 'squat', onEnd() { if (!(a.held > 0)) return; a.held = 0; dropNet(a); standUp(a); a.mesh.visible = false; a.respawn = 50 + Math.random() * 40; bagAdd('meat', a.meat); trackGoal('catch'); gain('energy', -3); say('Bismillah. ' + WILD[a.kind].name + ' caught: ' + a.meat + ' meat in your bag. Cook it at home or roast it at the fire.', 4500); saveLife(); } });
  state.ry = Math.atan2(a.mesh.position.x - state.x, a.mesh.position.z - state.z); me.group.rotation.y = state.ry; throwNet(a);
  startBusy('Throwing the net', 2, { pose: 'net', onEnd() { say(a.held > 0 ? 'Got it under the net! Go close and pick it up.' : 'It slipped away. Walk slowly, get closer and try again.', 3500); } }); };
// a hand net: folded in the hand, opening in the air, lying over the animal
const standUp = (a) => { a.down = 0; a.mesh.rotation.z = 0; a.mesh.position.y = 0; };
const NETS = []; const netM = new THREE.LineBasicMaterial({ color: 0xf0e8d0 });
function netMesh() { const p = [], P = (i, k) => { const a = i / 14 * 6.2832, e = k / 7 * 1.5; return [Math.cos(a) * Math.sin(e), Math.cos(e), Math.sin(a) * Math.sin(e)]; }; for (let i = 0; i < 14; i++) for (let k = 0; k < 7; k++) { p.push(...P(i, k), ...P(i + 1, k + 1), ...P(i + 1, k), ...P(i, k + 1)); if (k === 6) p.push(...P(i, 7), ...P(i + 1, 7)); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const m = new THREE.LineSegments(g, netM); m.frustumCulled = false; return m; }
function throwNet(a) { const m = netMesh(); m.visible = false; scene.add(m); NETS.push({ m, a, t: 0, from: { x: state.x, z: state.z }, to: null }); }
function dropNet(a) { for (let i = NETS.length - 1; i >= 0; i--) if (NETS[i].a === a) { scene.remove(NETS[i].m); NETS[i].m.geometry.dispose(); NETS.splice(i, 1); } }
const NETSIZE = { deer: [1.1, 1.75], stag: [1.25, 2.15], hare: [0.5, 0.42] };
function updateNets(dt) { for (const n of [...NETS]) { n.t += dt; const a = n.a, p = a.mesh.position, [R, H] = NETSIZE[a.kind] || [0.9, 0.9]; if (n.t < 0.58) continue; const k = Math.min(1, (n.t - 0.58) / 0.45);
    if (!n.to) { const run = (a.sp || 0) > 3, d = Math.hypot(p.x - n.from.x, p.z - n.from.z); n.hit = !(a.held > 0) && a.respawn <= 0 && d < 7.5 && Math.random() < (run ? 0.25 : d < 4.5 ? 0.95 : 0.75); const s = n.hit ? 0 : 1.6; n.to = { x: p.x + (n.hit ? 0 : Math.sin(a.mesh.rotation.y + 3) * s), z: p.z + (n.hit ? 0 : Math.cos(a.mesh.rotation.y + 3) * s) }; if (n.hit) a.held = 60; }
    n.m.visible = true; const e = n.hit ? 1 : 0.25; n.m.position.set(n.from.x + (n.to.x - n.from.x) * k, (1.5 + Math.sin(k * Math.PI) * 1.3) * (1 - k) + (k >= 1 ? 0 : 0.2 * (1 - k)), n.from.z + (n.to.z - n.from.z) * k); n.m.scale.set(0.2 + (R - 0.2) * k, 0.25 + (H * e - 0.25) * k, 0.2 + (R * (a.kind === 'hare' ? 1 : 1.25) - 0.2) * k); n.m.rotation.y = a.mesh.rotation.y;
    if (k >= 1 && n.hit) { n.m.position.set(p.x, 0, p.z); if (!(a.held > 0)) dropNet(a); } else if (n.t > 4 && !n.hit) { scene.remove(n.m); n.m.geometry.dispose(); NETS.splice(NETS.indexOf(n), 1); } } }
// campfire: roast meat and eat together
const FIREFISH = ['sardine', 'mackerel', 'prawn', 'crab', 'snapper', 'seer', 'tuna'];
const fireGot = (k) => (life.bag[k] || 0) + (life.wild[k] || 0), fireFood = () => ['meat', ...FIREFISH].find((k) => fireGot(k) > 0), canRoast = () => fireGot('wood') > 0 && !!fireFood();
const mateAtFire = () => !!partner && partner.group.visible && Math.hypot(partner.group.position.x - FIRE.x, partner.group.position.z - FIRE.z) < 7;
// sit down on a log by the fire, never on the one the other person sits on
function logSeat() { const q = mateAtFire() ? partner.group.position : null, s = camp.seat(state.x, state.z, (o) => q && Math.hypot(o.x - q.x, o.z - q.z) < 0.6); faceTo(s.x, s.z, s.ry); }
function sitByFire() { logSeat(); startBusy('Sitting by the fire', 40, { pose: 'sit', tick(dt) { gain('energy', dt * 0.35); gain('fun', dt * 0.25); if (mateAtFire()) gain('love', dt * 0.2); }, onEnd() { saveLife(); drawNeeds(); }, cleanup() { saveLife(); drawNeeds(); } }); if (busy) say(fireFood() ? 'Bring 1 firewood from the forest to roast here.' : 'Warm and quiet. Bring firewood and meat or a fish to roast here.', 3500); }
ACTIONS.campfire = () => {
  if (!canRoast()) return sitByFire(); const f = fireFood(), use = (k) => { if (life.bag[k]) { life.bag[k]--; if (!life.bag[k]) delete life.bag[k]; } else life.wild[k]--; }, nm = f === 'meat' ? 'meat' : WILD_ITEMS[f].name.toLowerCase();
  use(f); use('wood'); saveLife(); drawNeeds(); const K = camp.cook, there = () => faceTo(K.x, K.z, K.ry); there();
  startBusy('Putting wood on the fire', 1.8, { pose: 'squat', onEnd() { camp.feed(); setTimeout(() => { there(); camp.start(f, 9); net.sendAct({ k: 'roast', f }); let sm = 0;
    startBusy('Roasting ' + nm, 9, { pose: 'turnspit', tick(dt) { if ((sm -= dt) < 0) { sm = 0.4; spawn('steam', FIRE.x, 0.95, FIRE.z, 0.5, 1.5, 0.28); } }, onEnd() { camp.stop(); const near = mateAtFire(); if (near) net.sendAct({ k: 'feast' });
      setTimeout(() => { logSeat(); startBusy(near ? 'Eating by the fire together' : 'Eating by the fire', 9, { pose: 'eat', prop: f === 'meat' ? 'lroast' : 'lfish', onEnd() { gain('food', 45); gain('fun', 10); gain('love', near ? 12 : 3); gain('energy', 5); trackGoal('eat'); say(near ? 'Roast shared by the fire!' : 'Tasty roast!'); if (near) for (let i = 0; i < 5; i++) setTimeout(() => spawn('heart', FIRE.x, 1.6, FIRE.z, 0.6, 2, 0.5), i * 300); saveLife(); drawNeeds(); } }); }, 40); }, cleanup() { camp.stop(); } }); }, 40); } }); };
function updateFire(dt, t) { camp.update(dt, t, lights.group.visible && state.z < -20, state.z < -190); }

// ---------- outdoor games: hide & seek, running race ----------
let mgFreeze = false, moveMag = 0, mgRun = 0;
const minis = createMinis({
  scene, state, partner: () => partner, partnerName: () => (partnerInfo && partnerInfo.name) || 'Partner', buildings: () => BUILDINGS,
  send: (d) => net.sendAct({ k: 'o', ...d }), say, freeze: (f) => { mgFreeze = f; }, setHold: (f) => { if (partner && partner.demo) partner.hold = f; },
  teleport: (x, z) => { state.x = x; state.z = z; }, exitHome: () => { if (inside) exitHome(); }, setYaw: (v) => { yaw = v; }, hasVehicle: () => !!life.veh,
  carStart: (x, z, ry) => { if (driving) stopDrive(); syncMyVeh(); if (!myVeh) return; myVeh.position.set(x, 0, z); myVeh.rotation.y = ry; life.vehPark = { x, z, ry }; startDrive(); state.x = x; state.z = z; state.ry = ry; },
  carEnd: () => { if (driving) stopDrive(); },
  guide: (x, z) => setGuide({ name: 'Hiding spot', x, z }), unguide: () => clearGuide(),
  ask: (text, yes, no) => showDialog(text, [{ label: 'Play', cls: 'primary', fn: yes }, { label: 'Not now', fn: no }]),
  reward(res, type) { if (res === 'win') { life.coins += 30; gain('fun', 15); } else if (res === 'lose') { life.coins += 5; gain('fun', 8); } gain('energy', -8); gain('love', 3); saveLife(); drawNeeds(); },
});
$('mgbar').onclick = () => { if (minis.active()) showDialog('End this game?', [{ label: 'Quit game', fn: () => minis.quit() }, { label: 'Keep playing' }]); };
const outdoorExtras = () => {
  const demo = partner && partner.demo;
  return [
    { name: 'Hide & Seek', invites: [{ label: 'Invite · I hide', fn: () => minis.invite('hide', 'seek') }, { label: 'Invite · I seek', fn: () => minis.invite('hide', 'hide') }], solo: demo ? { label: 'Play vs demo (I seek)', fn: () => minis.startSolo('hide', 'seek') } : null },
  ];
};

// ---------- board games ----------
const games = createGames({
  send: (d) => net.sendAct({ k: 'g', ...d }),
  isConnected: () => !!(net.conn && net.conn.open),
  myName: () => profile.name, partnerName: () => (partnerInfo && partnerInfo.name) || 'Partner',
  ask: (text, yes, no) => showDialog(text, [{ label: 'Play', cls: 'primary', fn: yes }, { label: 'Not now', fn: no }]), extras: outdoorExtras,
  pay(stake, fee) { if (life.coins < stake + fee) { say('You need ' + (stake + fee) + ' coins (stake + hall fee).', 3500); return false; } life.coins -= stake + fee; saveLife(); drawNeeds(); return true; },
  onResult(r, ctx) {
    if (ctx && ctx.stake) { const day = dayKey(), won = life.hall && life.hall.d === day ? life.hall.n : 0, CAP = 40;
      if (r === 'win') { trackGoal('game'); const net = ctx.stake; const pay = won + net > CAP ? ctx.stake + Math.max(0, CAP - won) : ctx.stake * 2; life.coins += pay; life.hall = { d: day, n: won + (pay - ctx.stake) }; gain('fun', 15); say(pay < ctx.stake * 2 ? 'You won! +' + (pay - ctx.stake) + ' (daily hall limit reached)' : 'You won! +' + ctx.stake + ' coins', 4000); }
      else if (r === 'draw') { life.coins += ctx.stake; gain('fun', 8); say('Draw. Stake returned.'); } else { gain('fun', 6); say(ctx.quit ? 'You left the table. Stake lost.' : 'You lost ' + ctx.stake + ' coins. Good game!'); }
      gain('love', 2); saveLife(); drawNeeds(); return; }
    if (r === 'win') { gain('fun', 15); say('You won! 🎉'); } else if (r === 'draw') { gain('fun', 10); say('A draw!'); } else { gain('fun', 8); say('Good game!'); } gain('love', 4); saveLife();
  },
});
ACTIONS.gameshall = () => games.menu(); ACTIONS.jog = () => jog(); ACTIONS.shells = () => shellHunt(); ACTIONS.task = (o) => tasks.act(o);
window.__games = games;

const sportsday = createSportsDay({ $, scene, makeAvatar, randomPerson, mulberry, state, getMe: () => me, say, life, saveLife, drawNeeds, gain, freeze: (f) => { mgFreeze = f; }, setRun: (v) => { mgRun = v; } });
const events = createEvents({ life, saveLife, drawNeeds, gain, showDialog, say: (t, ms) => say(t, ms), net: () => net, idle: () => $('dlg').classList.contains('hidden') && !busy && !driving && !boating && !cricket.active && !sportsday.active && !inside });
window.__events = events;
const festivals = createFestivals({ life, saveLife, drawNeeds, gain, showDialog, say: (t, ms) => say(t, ms), scene, festive: () => { const o = profile.outfit || {}; return ['sherwani', 'anarkali', 'kurta', 'salwar', 'abaya', 'kandura', 'saree', 'silk', 'abayae', 'patiala', 'vetti'].includes(o.full) || (W.isDress(o.full) && !/^c(06|21|24)$/.test(o.full)) || o.top === 'kurta'; }, idle: () => events.idle(), mat: () => ({ x: 267, z: 190.5, ry: Math.PI / 2 }), masjid: { x: VILLAGE.spots.masjid[0], z: VILLAGE.spots.masjid[1] - 8 }, home: HOME_POS });
window.__fest = festivals;
const cricket = createCricket({ $, scene, makeAvatar, randomPerson, mulberry, state, getMe: () => me, say, life, saveLife, drawNeeds, gain, freeze: (f) => { mgFreeze = f; }, spawn: (...a) => spawn(...a) });
// ---------- main loop ----------
let last = performance.now(), netT = 0, hourT = 0, needT = 0, saveT = 0, hudT = 0;
const camTarget = new THREE.Vector3(), hallCam = new THREE.Vector3();
function frame(now) {
  if (!pace60.due(now)) return requestAnimationFrame(frame); pace60.drew(now);
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; const t = now / 1000;
  if (me) {
    let jx = input.jx, jy = input.jy; const k = input.keys, lx = state.x, lz = state.z; if (LOCK.on) jy = driving || boating || !LOCK.walk ? 1 : KMH.walk / KMH.run;
    if (k.KeyW || k.ArrowUp) jy = 1; if (k.KeyS || k.ArrowDown) jy = -1; if (k.KeyA || k.ArrowLeft) jx = -1; if (k.KeyD || k.ArrowRight) jx = 1;
    let mag = Math.min(1, Math.hypot(jx, jy)); if (mgFreeze) mag = 0; if (fridge && fridge.on) { if (mag > 0.3) fridge.close(); mag = 0; } if (hunt && hunt.on) mag *= 0.4; moveMag = mag;
    moved.cab = (!!(cab && cab.riding()) && !driving) || !!(driving && AUTO.c); moved.mate = !moved.cab && !driving && passenger && !!partnerTarget;
    if (driving && AUTO.c) { autoStep(dt, jx, jy); mag = 0; } else if (driving) { updateDriving(dt, mgFreeze ? 0 : jx, mgFreeze ? 0 : jy); mag = 0; } else if (cab && cab.riding()) { updateTraffic(dt); rideCab(dt); mag = 0; } else if (passenger && partnerTarget) { dt0 = dt; movePartnerVeh(dt); updateRide(); mag = 0; }
    if (placing) { updatePlacing(dt, jx, jy); mag = 0; }
    else if (busy) {
      if (mag > 0.35 && busy.name !== 'Cooking' && busy.name !== 'Snacking') { endBusy(true); }
      else { mag = 0; busy.t += dt * (window.__speed || 1); if (busy.tick) busy.tick(dt); if (busy.t >= busy.dur) endBusy(false); }
    }
    if (boating && !driving && !passenger) { updateBoat(dt, jx, jy, mag); mag = 0; } if (seaday.hop) mag = 0; diveLook(dt);
    if (mag > 0.05 && !busy && !placing) {
      const my = inside && !hall ? look.y : yaw; const fx = -Math.sin(my), fz = -Math.cos(my), rx = -fz, rz = fx;
      let dx = fx * jy + rx * jx, dz = fz * jy + rz * jx; const l = Math.hypot(dx, dz); dx /= l; dz /= l;
      const sp = (inside ? 3.4 : KMH.run / 3.6 * sprintK(dt, mag)) * mag * pace() * swim.k, want = Math.atan2(dx, dz), zoned = !inside && (roof.zone || nh.zone), R = LOCK.on ? LOCK.round : null; let ang = want;
      if (R) { if (Math.abs(Math.atan2(Math.sin(want - R.w), Math.cos(want - R.w))) > 0.35 || R.r <= 0) LOCK.round = null; else ang = R.a; }
      if (WK.block) { WK.wait -= dt; const off = Math.abs(Math.atan2(Math.sin(ang - WK.ang), Math.cos(ang - WK.ang))); if (off > 0.2) WK.block = false; else if (WK.wait <= 0) { WK.wait = 0.2; if (zoned || wayFree(state.x, state.z, ang, 0.6) > 0.25) WK.block = false; } }
      state.ry = ang; if (!WK.block) { state.x += Math.sin(ang) * sp * dt; state.z += Math.cos(ang) * sp * dt;
      if (inside) collide(state, 0.3, hall ? hall.bounds : guest ? guest.bounds : home.bounds, hall ? hall.walls : guest ? guest.walls : undefined); else if (roof.zone) roof.clamp(); else if (nh.zone) nh.clamp(); else footStep(state, lx, lz); }
      const got = Math.hypot(state.x - lx, state.z - lz), full = sp * dt; if (full > 1e-4) {
        if (LOCK.round) LOCK.round.r -= got;
        if (!WK.block && got < full * 0.22) { state.x = lx; state.z = lz; WK.t += dt; if (WK.t > 0.06) { WK.block = true; WK.ang = ang; WK.wait = 0.2; } } else if (!WK.block) WK.t = 0;
        if (WK.block && LOCK.on) { const way = zoned || LOCK.tries > 3 ? null : wayRound(state.x, state.z, want); if (way) { LOCK.tries++; LOCK.round = { ...way, w: want }; WK.block = false; WK.t = 0; } else setLock(false); } else if (LOCK.on) LOCK.tries = Math.max(0, LOCK.tries - dt * 0.4);
        mag *= WK.block ? 0 : Math.max(0.4, Math.min(1, got / full)); }
    } else { WK.block = false; WK.t = 0; }
    WK.vis += (mag - WK.vis) * Math.min(1, dt * 12); if (WK.vis < 0.02) WK.vis = 0; if (mag > 0 || WK.vis > 0.02) mag = WK.vis;
    lockTick(dt, lx, lz); sprintTick(dt); climbLook(dt); speedo(dt, lx, lz);
    if (roof.zone) { if (inside || driving || Math.hypot(state.x - HOME_POS.x, state.z - HOME_POS.z) > 9) roof.leave(); else state.y = busy ? state.y : roof.y(); }
    if (inside || driving || passenger || boating) nh.leave(); else if (!busy && !roof.zone) nh.step(); nh.update(dt, t);
    if (inside && !guest && !hall) for (const q of placedItems) if (q.node.userData.tick) q.node.userData.tick(dt, t, life);
    needHint(dt); tasks.update(dt); roof.update(dt, t); if (!inside) playPit.update(dt, t, state); updateNooks(dt); chores.update(dt, inside); if (!inside) seaLife.update(dt, t, hourNow(), state, partnerNear()); state.sp = mag;
    if (!roof.zone && !nh.zone && !inside && !busy && !placing && !cricket.active && !sportsday.active && !boating && !passenger) { const q = driving || (cab && cab.riding()) ? 0 : stepY(state.x, state.z); stepNow += (q - stepNow) * Math.min(1, dt * 16); if (Math.abs(q - stepNow) < 0.004) stepNow = q; state.y = Math.max(bridgeY(state.x, state.z), VILLAGE.groundY(state.x, state.z), stepNow); }
    castleTick(dt, t); beachCrab.tick(dt, !inside && !driving && !passenger && !boating && !busy && !swim.on && !isRain);
    seaday.tick(dt, camera, inside || driving || passenger);
    { const y = swim.tick(dt, state, me, mag, !seaday.hop && !inside && !roof.zone && !nh.zone && !driving && !passenger && !boating && !(cab && cab.riding()) && !cricket.active && !sportsday.active, !!busy); if (y !== null) state.y = y; }
    me.group.position.set(state.x, state.y, state.z); syncSeats();
    let dr = state.ry - me.group.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); if (!me.seat) me.group.rotation.y += dr * Math.min(1, dt * 12);
    swingTick(me); me.setBag && me.setBag(packOn() && !swim.on && bagWorn(state.z, driving || passenger));
    me.update(dt, mgRun > 0 ? mgRun : fridge && fridge.stepping ? 0.45 : mag); if (me.waveT > 0) { me.waveT -= dt; me.wave(t); if (me.waveT <= 0) me.endWave(); }

    if (!driving && !passenger) RC.on = false; if (inside || roof.zone) gzb.classList.add('hidden');
    // camera: outdoors follow behind; indoors a fixed dolls-house view
    const zD = dist, zK = indoorK; dist = Math.max(2.8, dist); indoorK = Math.max(0.45, indoorK);
    if (cricket.active) cricket.cam(camera, dt); else if (sportsday.active) sportsday.cam(camera, dt);
    else if (hall) hall.camera(camera, state, yaw, pitch, dist, Math.min(1, dt * 7), hallCam);
    else if (fair && fair.on && fair.camera(camera, yaw, pitch, dist)) { camTarget.set(state.x, state.y + 1, state.z); }
    else if (talkCam(dt)) { /* close view of the conversation */ }
    else if (inside) { { const n = Math.max(0, Math.min(1, (hourNow() < 12 ? 6.4 - hourNow() : hourNow() - 17.8) / 0.9)); indoorSun.intensity = 1.9 - n * 1.15; indoorSun.color.setHex(0xfff1dd).lerp(NIGHTIN, n); lights.hemi.intensity = 0.9 - n * 0.3; home.tick(dt, hourNow(), camera.position.y, n); if (guest && guest.g.userData.fan) { const f = guest.g.userData.fan; f.visible = camera.position.y < 3.9; f.userData.hub.rotation.y -= dt * 7; guest.g.userData.lime.emissiveIntensity = 0.5 - n * 0.24; } }
      if (fridge && fridge.on && (guest || busy)) fridge.stop();
      if (PIC.on && (guest || busy)) picOpen(false); if (PIC.on) { const k = Math.tan(camera.fov * Math.PI / 360), d = Math.max((PIC.h / 2 + 0.24) / (k * 0.86), (PIC.w / 2 + 0.2) / (k * camera.aspect)); camera.near = Math.max(0.1, d - 0.45); camera.updateProjectionMatrix(); camera.position.set(PIC.x + d, PIC.y - 0.07, PIC.z); camera.lookAt(PIC.x, PIC.y - 0.07, PIC.z); }
      else {
      const L = ZOOMS[zoomI];
      const ZO = guest ? GZ : OZ, V = guest ? GUESTV : home.view, VC = (V.x0 + V.x1) / 2, VK = !guest && curHome && !home.up ? home.wide : 1;
      if (Math.abs(look.y) < 0.02 && Math.abs(look.p) < 0.02) { const cp = L.fixed ? new THREE.Vector3(VC + (state.x - VC) * 0.1, 14.5 * indoorK * VK, ZO + 15.5 * indoorK * VK) : new THREE.Vector3(VC + clamp(state.x - VC, V.x0 + 2.5 - VC, V.x1 - 2.5 - VC) * 0.92, L.y * indoorK, clamp(state.z, V.z0 + 2, V.z1 - 2) + L.z * indoorK);
      const now = camSnap; camSnap = false; camera.position.lerp(cp, now ? 1 : Math.min(1, dt * 5)); if (L.fixed) camTarget.set(VC + (state.x - VC) * 0.12, 0.2, ZO + 0.2); else camTarget.lerp(new THREE.Vector3(VC + clamp(state.x - VC, V.x0 + 2 - VC, V.x1 - 2 - VC) * 0.95, 0.9, clamp(state.z, V.z0 + 1.5, V.z1 - 1.5) - 0.3), now ? 1 : Math.min(1, dt * 6)); camera.lookAt(camTarget); }
      else { // turned by hand: go round the player, and come closer when a wall would be in the way
        const Lz = L.fixed ? ZOOMS[0] : L, D = Math.hypot(Lz.y - 1.2, Lz.z) * indoorK, pt = clamp(Math.atan2(Lz.y - 1.2, Lz.z) + look.p, 0.04, 1.25), sx = Math.sin(look.y), cz = Math.cos(look.y), X = state.x, Zz = state.z, ty = 1.25; let far = D * Math.cos(pt); const tan = Math.tan(pt), stop = (d) => { if (d > 0 && d < far && ty + d * tan < 3.1) far = Math.max(0.12, d - 0.16); };
        if (sx < -0.01) stop((X - V.x0 - 0.05) / -sx); if (cz < -0.01) stop((Zz - V.z0 - 0.05) / -cz); if (sx > 0.01) stop((V.x1 - 0.05 - X) / sx); stop(roomWall(X, Zz, sx, cz, far, 0));
        const full = D * Math.cos(pt), near = far < full - 0.01; let hgt = near ? Math.max(ty + far * tan, ty + Math.sqrt(Math.max(0, 2.1 * 2.1 - far * far)) * 0.8) : ty + D * Math.sin(pt);
        if (near && indoorK > 1.02) { const up = clamp(Math.atan2(2.1, far + 0.16), pt, 1.3); far = D * Math.cos(up); hgt = ty + D * Math.sin(up); }   // pinched out: look down over the wall instead
        const ck = camSnap ? 1 : Math.min(1, dt * 9); camSnap = false; camera.position.lerp(new THREE.Vector3(X + sx * far, hgt, Zz + cz * far), ck); camTarget.lerp(new THREE.Vector3(X - sx * 0.6, ty + (pt < 0.45 ? 0.35 : 0), Zz - cz * 0.6), ck); camera.lookAt(camTarget); } }
      if (fridge && fridge.on) fridge.camera(dt, camera); // the door and the list, in the same view
      if (window.__cam) { camera.position.copy(window.__cam.p); camera.lookAt(window.__cam.l.x, window.__cam.l.y, window.__cam.l.z); }
    } else if (roof.zone) { const cp = new THREE.Vector3(), y = roof.y(); roof.cam(cp, yaw, pitch, dist); camera.position.lerp(cp, Math.min(1, dt * 10)); camTarget.set(state.x, y + 1.2, state.z); camera.lookAt(camTarget); }
    else if (driving || passenger) gazeCam(dt, rideCam);
    else {
      gazeCam(dt, walkCam);
    }
    dist = zD; indoorK = zK; faceCam(dt); if (inside) mirrorCam(dt, hall ? yaw : look.y, hall ? hall.bounds : guest ? GUESTV : home.view); roomCam(); if (window.__cam) { camera.position.copy(window.__cam.p); camera.lookAt(window.__cam.l.x, window.__cam.l.y, window.__cam.l.z); }
    netT += dt; if (netT > 0.066) { netT = 0; net.sendState(swim.on ? { ...state, y: SWIM_Y } : state); }

    // context button + couple buttons
    findNear(dt); const ctx = $('ctx');
    if (placing) ctx.classList.add('hidden');
    else if (busy) { ctx.textContent = busy.ctxLabel || (busy.act ? 'Fishing: wait for a bite' : busy.name); ctx.style.backgroundSize = busy.dur < 1e6 ? Math.round(busy.t / busy.dur * 100) + '% 100%' : '0 100%'; ctx.classList.remove('hidden'); }
    else if (nearObj) { ctx.textContent = nearObj.label; ctx.style.backgroundSize = '0 100%'; ctx.classList.remove('hidden'); } else ctx.classList.add('hidden');
    const near = partnerNear() && !driving && !passenger && !swim.on && !swim.m; $('hugBtn').classList.toggle('hidden', !near || !!busy); $('hornBtn').classList.toggle('hidden', !driving); { const b = $('autoBtn'); b.classList.toggle('hidden', !driving || !!minis.active()); b.classList.toggle('on', !!AUTO.c); b.textContent = AUTO.c ? 'Stop' : 'Auto'; } if (driving) $('hornBtn').classList.toggle('bell', VEHICLES[driving].base === 'cycle'); $('kissBtn').classList.toggle('hidden', !near || !!busy); document.body.classList.toggle('two', driving || (near && !busy) || !$('fmBtn').classList.contains('hidden'));

    needT += dt; if (needT >= 1) { needT = 0; for (const key in RATES) gain(key, -RATES[key]); }
    hudT += dt; if (hudT > 0.4) { hudT = 0; loadTick(); taskLine(); if (taskT) restTick(); else if (!busy && (!heldNow || heldNow === 'pbag')) holdThing(null); drawNeeds(); drawShelf(); }
    saveT += dt; if (saveT > 10) { saveT = 0; saveLife(); }
  }
  if (partner) {
    if (partner.demo) {
      if (partner.poseUntil && performance.now() > partner.poseUntil) { partner.setPose(null); partner.poseUntil = 0; }
      if (!partner.pose && !partner.hold) { const a = t * 0.4; { const px = state.x + Math.cos(a) * 3, pz = state.z + Math.sin(a) * 3 - 1; partner.group.position.set(px, inside ? 0 : bridgeY(px, pz), pz); } partner.group.rotation.y = -a; partner.update(dt, 0.6); } else partner.update(dt, 0);
    } else if (partnerTarget) {
      const p = partner.group.position; const tx = partnerTarget.x, tz = partnerTarget.z, ty = swim.mate(partner, zoneOf(partnerTarget.z) ? null : partnerTarget, dt) ?? Math.max(-1.3, partnerTarget.y || 0); if (Math.hypot(tx - p.x, tz - p.z) > 25 || zoneOf(tz) !== zoneOf(p.z)) p.set(tx, ty, tz);   // through a door: be there at once
      p.x += (tx - p.x) * Math.min(1, dt * 10); p.z += (tz - p.z) * Math.min(1, dt * 10); p.y += (ty - p.y) * Math.min(1, dt * 10);
      let dr = partnerTarget.ry - partner.group.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); partner.group.rotation.y += dr * Math.min(1, dt * 10);
      if (me && me.group) { const a = me.group.scale.y, b = partner.group.scale.y; me.mate = !!partner.woman; partner.mate = !!me.woman; me.meet = (a + b) / 2 / a; partner.meet = (a + b) / 2 / b; } swingTick(partner); partner.setBag && partner.setBag(!(partnerInfo && partnerInfo.outfit && partnerInfo.outfit.nb) && !swim.m && bagWorn(tz, partnerVeh && partnerVeh.visible)); partner.update(dt, partnerTarget.sp);
    }
    if (fair) fair.partnerSeat(partner, dt);
    if (partner.tag) partner.tag.visible = !hall;
    if (partner.waveT > 0) { partner.waveT -= dt; partner.wave(t); if (partner.waveT <= 0) partner.endWave(); }
    if (me) { const d = Math.hypot(partner.group.position.x - state.x, partner.group.position.z - state.z); { const here = zoneOf(state.z) === zoneOf(partner.group.position.z) && zoneOf(state.z) !== 4; if (!here && zoneOf(partner.group.position.z)) { partner.group.visible = false; partner._vh = true; } else if (partner._vh) { partner.group.visible = true; partner._vh = false; } }
    const hot = minis.hot && minis.hot(); partnerEl.textContent = hot ? (partnerInfo ? partnerInfo.name : 'Partner') + ' · ' + hot : (partnerInfo ? partnerInfo.name : 'Partner') + whereText(partner.group.position.z) + ' · ' + Math.round(d) + ' m'; }
    if (remoteBathing && Math.random() < dt * 1.2) { const B = partnerHome().bath; spawn('steam', B.x, 2.15, B.z - 0.05, 0.35, 1.8, 0.7); }
  }
  syncMyPet();
  updateMyPet(dt, t);
  if (petGone && (inside || petTrip(petGone, dt, t))) { scene.remove(petGone); petGone = null; }   // the partner's pet on its way home
  if (partnerPet && partner) { partnerPet.visible = partner.group.visible && !(partnerVeh && partnerVeh.visible && !SEAT[partnerVehKind]); followPet(partnerPet, partner.group.position, dt, t, false); }
  if (myPet) life.petHappy = Math.max(0, life.petHappy - dt * 0.003);
  syncMyVeh(); if (!moved.cab) updateTraffic(dt); updateNeighbours(dt);
  if (partnerBoat && partnerBoatOn && partnerBoat.at) { const A = partnerBoat.at; partnerBoat.position.set(A[0], 0.1 + heightAt(A[0], A[1]) + Math.sin(performance.now() / 600) * 0.04, A[1]); partnerBoat.rotation.y = A[2] + Math.PI / 2; }
  else if (partnerBoat && partnerBoatOn && partner && partnerTarget) { partnerBoat.position.set(partner.group.position.x, 0.1 + Math.sin(performance.now() / 600) * 0.05, partner.group.position.z); partnerBoat.rotation.y = partnerTarget.ry + Math.PI / 2; }
  if (!moved.mate) movePartnerVeh(dt);
  if (driving || passenger || (partner && partner.seat)) syncSeats();
  if (!inside) liftFeet(); if (peafowl) peafowl.update(Math.min(dt, 0.05), t, state, hourNow(), !inside); if (!inside && !driving) wildBook.update(dt); minis.update(dt); updateHens(dt, t); updateNPCs(dt); updateAnimals(dt, t); updateFire(dt, t);
  updateParticles(dt);
  hourT -= dt; if (hourT <= 0) { hourT = DAY_MINUTES ? 0.5 : 5; updateClocks(); }
  if (pasture.length) updatePasture(dt, t);
  updateCrowd(dt, t);
  { const hh = hourNow();
    sky.state.beach = !inside && state.z > coastZ(state.x) - 30; skyPage(hh); sky.update(dt, hh, inside, window.__now ?? villageMs()); if (VILLAGE.wetRoad) { wetV += (Math.min(1, sky.state.rain) - wetV) * Math.min(1, dt * 0.05); VILLAGE.wetRoad(wetV); VILLAGE.flagWet(wetV); }
    blooms.update(dt, camera.position, !(skyView && skyView.on), camera.getWorldDirection(LOOKV)); butterflies.update(Math.min(dt, 0.05), t, { x: state.x, z: state.z, hour: hh, rain: sky.state.rain, on: !inside });
    const quiet = soundscape.update(dt, { x: state.x, z: state.z, yaw, inside, masjidIn: !!(hall && hall.jam !== undefined), hour: hh, dow: weekday(), vehicles: SNDV(), market: VILLAGE.market && VILLAGE.market.group.visible ? VILLAGE.market.group.position : null, fair: !!(fair && fair.stands() && hh >= 10 && hh < 23.8) });
    const fm = radio.update(dt, !!(driving || boating || passenger || (cab && cab.riding())), quiet);
    snd.update(dt, { quiet, radio: fm, veh: boating ? 'boat' : driving && VEHICLES[driving].base, ev: !!(driving && VEHICLES[driving].ev), big: !!(driving && VEHICLES[driving].big), surf: footSurf, inside, rain: sky.state.rain, hour: hh, seaD: coastZ(state.x) - state.z, x: state.x, z: state.z, moving: boating ? Math.min(1, boating.v / 4.8) : WK.block ? 0 : moveMag, driving: !!driving || !!boating, vSpeed, busy: busy && busy.name, coins: life.coins, fire: FIRE, lake: { x: 0, z: 9999 }, kaadu: { x: 194, z: -250 } }); }
  if (hunt) { if (me) hunt.update(dt, t); if (hunt.on) hunt.camera(dt); }
  if (sadaqah) sadaqah.update(dt);
  if (fair && me) fair.update(dt); if (eve && me) eve.update(dt); if (worship && me) worship.update(dt); if (seller && me) seller.update(dt); crowdPace.gap = (driving && Math.abs(vSpeed) > 3) || (cab && cab.riding()) || passenger ? 420 : opening ? 0 : 70; if (riders && me) riders.update(dt); if (me) warm.update(dt, inside || !!hall || skyView.on); if (me) volley.update(dt);
  if (cab && me) cab.update(dt);
  if (skyView.on) { if (inside) skyView.close(); else { skyView.update(dt); sky.group.position.copy(camera.position); lights.hemi.intensity = Math.max(lights.hemi.intensity, 1.15); } }
  if (shotCam && !inside) { camera.position.copy(shotCam.p); camera.lookAt(shotCam.l); }
  if (window.__cam && !inside) { camera.position.copy(window.__cam.p); camera.lookAt(window.__cam.l.x, window.__cam.l.y, window.__cam.l.z); }
  if (me) swingTick(me); if (partner) swingTick(partner); if (!inside && !swingKids[0].av.isFar) swingKids.forEach((c, i) => { if (i && ((me && me.onSw && me.onSw.id === 'pk') || (partner && partner.onSw && partner.onSw.id === 'pk'))) c.av.group.visible = false;   // the child gets off while one of us swings
    if (!c.av.group.visible) return; if (!c.av.onSw) c.av.onSw = { id: i ? 'pk' : 'p0', x: 0, k: 0, ropes: null }; swingTick(c.av); });
  MEAT.value = me && !inside && !skyView.on ? Math.hypot(camera.position.x - me.group.position.x, camera.position.y - me.group.position.y - 1, camera.position.z - me.group.position.z) : 0;
  sunShade.update(dt, { x: state.x, z: state.z, yaw, inside, sky: sky.state, off: skyView.on }); camNear(); const aside = petEye && busy ? outOfView() : null; farCull.update(dt, skyView.on || !!window.__nocull); mapStep(dt); kind.update(dt); for (const o of neighbourNpcs) if (o.greet > 0) { o.greet -= dt; if (o.greet > 0) o.av.wave(performance.now() / 1000); else o.av.endWave(); } if ((lampT -= dt) < 0) { lampT = inside && !hall ? 1 : 1e9; lampsEven(inside && !hall ? [home.group, guest && guest.g, feastBack && feastBack.g] : []); } const resting = inside ? restVillage(dt) : null; if (!skyView.skip() && !(mapOn && mapSeen++ > 1) && !behind(dt)) thin.draw(dt, () => { if (inside || hall) mirrors.draw(); renderer.render(scene, camera); }, skyView.on || !!window.__nothin); if (!mapOn) mapSeen = 0; if (aside) aside.forEach((o) => { o.visible = true; }); if (resting) resting.forEach((o) => { o.visible = true; }); renderPreview(now);
  $('bagBtn').classList.toggle('hidden', !me); if (hall) hall.update(dt); visitUpdate(dt); if (guest) { const hp = guest.host.group.position; let dr = Math.atan2(state.x - hp.x, state.z - hp.z) - guest.host.group.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); if (!guest.sit) guest.host.group.rotation.y += dr * Math.min(1, dt * 4); guest.host.update(dt, 0); } cricket.update(dt); sportsday.update(dt); edgeNotice(dt); updateGuide(); delivery.update(dt); if (inside && !hall && !guest) delivery.boxes(home, BOX.x, BOX.z);
  requestAnimationFrame(frame);
}
function updateClocks() {
  clockEl.textContent = clockText();
  { const h = hourNow(), P = PRAYERS.find((q) => h >= q[1] && h < q[1] + 0.25); clockEl.textContent += ' · ' + (P ? '🕌 ' + P[0] : weatherLabel(weatherAt(villageMs()))); }
}
updateClocks(); drawNeeds();
addEventListener('pagehide', saveLife); document.addEventListener('visibilitychange', () => { if (document.hidden) saveLife(); });
boot.set(0.96, 'Opening the door…'); requestAnimationFrame(frame);
if (DEMO) start('demo'); else if (profile.name) begin(); else openLook(true);
{ let k = 0; const f = () => { if (++k < 4) return requestAnimationFrame(f); boot.done(); }; requestAnimationFrame(f); setTimeout(() => boot.done(), 6000); }   // shown once the first pictures are ready
window.__villf = () => villagers; window.__traffic = () => traffic; window.__TR = TR; window.__snd = soundscape; window.__surf = () => footSurf(); window.__coop = { peek: () => peekCoop(), end: () => endPeek(), hens: () => hens, sync: () => syncHens() }; window.__bilalNow = () => { bilalNext = 0; }; window.__speak = speak;
window.__openWard = openWard; window.__kite = kiteStart; window.__kiteEv = kiteEvent; window.__news = newsMenu; window.__story = storyMenu;
window.__nbShop = neighbourShopVisit; window.__nbs = (n) => neighbourNpcs.find((o) => o.n.name === n).n;
window.__odd = () => oddJob; window.__oddNow = () => { oddNext = 0; };
window.__ent = { hall: (l) => enterHall(l), out: () => exitHall() }; window.__sky = skyView; window.__acts = ACTIONS; window.__nh = () => nh; window.__roof = roof; window.__park = () => park; window.__gsw = gardenSwing; window.__chores = chores; window.__village = VILLAGE; window.__animals = () => ANIMALS; window.__fire = FIRE; window.__nearObj = () => nearObj; window.__zones = () => ZONES; window.__lm = () => LM_ACT; window.__nhAt = nhAt; window.__zk = (f) => { indoorK = f; return look; }; window.__camera = camera; window.__B = BUILDINGS; window.__stepY = stepY; window.__namma = { busyNow: () => busy, act2me: (d) => handleAct(d), doBusy: (n, d, o) => startBusy(n, d, o), spawnP: (r, h) => spawnPlaced(r, h), mateAt: (m) => { partnerTarget = m; }, crowdList: () => crowd.list, crowdVeh: () => crowdVeh(), homeNow: () => home, guide: (g) => setGuide(g), parkedVeh, mapVehs, updateDriving: (d, x, y) => updateDriving(d, x, y), slimFree, LOCK, setLock: (v) => setLock(v), tripNow, inBld: (x, z, p) => BUILDINGS.some((b) => inBuilding(b, x, z, p)), get vSpeed() { return vSpeed; }, rideCam: (d) => rideCam(d), walkCam: (d) => walkCam(d), inBuildingB: (b, x, z) => inBuilding(b, x, z), enterShop: (id) => enterShop(id), openShop: (id) => { openShop(VILLAGE.shops.find((s) => s.tabs.includes(id)).id); shopTab = id; renderShop(); }, SPR, poo: () => poo, eatMenu, useItem: (i) => useItem(placedItems[i]), placed: () => placedItems, spawnFurn: (id, x, z, ry) => { const r = { uid: life.uid++, id, x, z, ry }; furn().push(r); return spawnPlaced(r); }, climbOver: () => climbOver(), VEH: VEHICLES, W: WK, CLIMB, rentBack: () => rentBack(), petHome: () => petGoHome(), setPet: (k) => { life.pet = k; life.petMode = 'follow'; life.petAtHome = false; }, trip: (d, t) => updateMyPet(d, t), climbLook: (d) => climbLook(d), B: () => BUILDINGS, moveMate: () => { if (partner) partner.group.position.set(900, 500, 900); }, auto: autoGo, AUTO, autoStep, TR, BUS_STOPS, upTraffic: (d) => updateTraffic(d), rideCab: (d) => rideCab(d), inB: (x, z, r) => BUILDINGS.some((b) => b.h > 0.4 && inBuilding(b, x, z, r)), fitting: (shop, tab) => { openWard(shop); ward.tab = tab; renderWard(); }, money: () => moneyHelp(), driveStep: (a, b, c) => updateDriving(a, b, c), vsp: () => vSpeed, driveAs: (k) => { stopDrive(); if (!life.vehicles.includes(k)) life.vehicles.push(k); life.veh = k; life.vehPark = { x: state.x, z: state.z, ry: 0 }; syncMyVeh(); startDrive(); }, chores, crowd, act: (k) => LM_ACT[k].fn(), useIt: (id) => { const p = placedItems.find((q) => q.rec.id === id); if (p) useItem(p); return !!p; }, sitNow: () => startBusy("Sitting", 999, { pose: "sit" }), stopIt: () => endBusy(true), dine: () => ACTIONS.guestdine(), pet: () => myPet, gy: bridgeY, wet: (x, z) => isWater(x, z) || nearWaterAt(x, z, 1), foot: (x, z) => { const p = { x, z }; footStep(p, x, z); return Math.hypot(p.x - x, p.z - z); }, snd, radio, input, lock: (v) => { if (v !== undefined) setLock(!!v); return LOCK.on; }, exitHall: () => exitHall(), room: (id) => { if (hall) exitHall(); HALL_LOOKS[id] ? enterHall(id) : id.startsWith('x_') ? roomFor(id, () => openShop(id.slice(2)))() : LM_ACT[id] ? LM_ACT[id].fn() : enterShop(id, () => {}); return hall && hall.id; }, hall: () => hall, order: (id) => buyItem(id), delivery: () => delivery, fair: () => fair, cab: () => cab, book: () => wildBook, hunt: () => hunt, sadaqah: () => sadaqah, kitchen: () => kitchen, busy: () => busy && busy.name, dlg: () => $('dlg').classList.contains('hidden') ? '' : $('dlgText').innerText, where: () => inside ? hall ? 'hall' : guest ? 'guest' : 'home' : 'out', leave: () => exitGuest(), goHome: (on, i, up) => on ? enterHome(i, up) : exitHome(), homes, nh: () => nh, homeNo: () => curHome, floor: (u) => changeFloor(u), guest: (n) => { life.rel[n] = Math.max(20, life.rel[n] || 0); enterGuest(NEIGHBORS.find((q) => q.name === n)); }, feastScene, eatFood, talk, setYaw: (y) => { yaw = y; }, tp: (x, z) => { state.x = x; state.z = z; }, buildings: () => BUILDINGS, syncHens, net, setPartner, renderer, sky, getMe: () => me, getPartner: () => partner, VEHICLES, startDrive, stopDrive, traffic, neighbourNpcs, applyTier, get home() { return home; }, NODES, ANIMALS, minis, spawn, state, scene, camera, life, enterHome, exitHome, ACTIONS, get me() { return me; }, get partner() { return partner; }, askPartner };
$('diaryBtn').onclick = () => { $('settings').classList.add('hidden'); diaryBook.open(); };

renderLand(); renderLots();

// every solid-looking tree or shed that was built without a collider gets one, so nothing can be walked through
setTimeout(() => { const B = BUILDINGS, hit = (x, z) => B.some((b) => b.h > 1 && inBuilding(b, x, z, 0.3)) || VILLAGE.colliders.some((k) => Math.hypot(k.x - x, k.z - z) < k.r + 0.3) || VILLAGE.trees.some((k) => Math.hypot(k.x - x, k.z - z) < k.r + 0.3); let nc = 0, nr = 0;
  const sx = new THREE.Vector3(), sy = new THREE.Vector3(), mm = new THREE.Matrix4(), c = new THREE.Vector3();
  const test = (o, mw, bb) => { bb.getCenter(c).applyMatrix4(mw); sx.setFromMatrixColumn(mw, 0); sy.setFromMatrixColumn(mw, 1); const w = (bb.max.x - bb.min.x) * sx.length(), h = (bb.max.y - bb.min.y) * sy.length(), d = (bb.max.z - bb.min.z) * sx.length();
    if (h < 1.6 || w < 1.5 || d < 1.5 || w > 40 || d > 40 || c.x < -60 || c.x > 305 || c.z < -310 || c.z > 300 || hit(c.x, c.z)) return;
    if (h > 3) { VILLAGE.colliders.push({ x: c.x, z: c.z, r: Math.min(0.9, Math.max(0.45, w * 0.1)) }); nc++; } else { B.push({ x0: c.x - w / 2, x1: c.x + w / 2, z0: c.z - d / 2, z1: c.z + d / 2, h: h + 1 }); nr++; } };
  scene.traverse((o) => { if (!o.isMesh || !o.visible || o.name === 'body') return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); const bb = g.boundingBox;
    if (o.isInstancedMesh) { for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, mm); test(o, mm.premultiply(o.matrixWorld), bb); } } else if (/^Mesh_tree/.test(o.name)) test(o, o.matrixWorld, bb); });
  window.__autoCol = [nc, nr]; }, 2500);
// ---- seagulls wheeling over the beach and the sea ----
const gulls = [];
{ for (let i = 0; i < 9; i++) {
    const { g, wings } = sculptGull();
    scene.add(g); gulls.push({ g, wings, cx: -20 + Math.random() * 300, cz: 215 + Math.random() * 40, r: 9 + Math.random() * 18, h: 7 + Math.random() * 8, sp: (0.35 + Math.random() * 0.3) * (Math.random() < 0.5 ? 1 : -1), a: Math.random() * 6.3, fl: 5 + Math.random() * 3, ph: Math.random() * 6 });
  } }
window.__gulls = gulls;
// ---- pigeons pecking on the roads by day; they burst into flight, with a clatter and a coo, when you walk close ----
const pigeons = [], makePigeon = sculptPigeon;
function spawnFlock() { const R = VILLAGE.roads; if (!R || !R.length) return; for (let tries = 0; tries < 10; tries++) { const r = R[Math.floor(Math.random() * R.length)], i = Math.floor(Math.random() * (r.pts.length - 1)), a = r.pts[i], b = r.pts[i + 1], k = Math.random(), x = a[0] + (b[0] - a[0]) * k, z = a[1] + (b[1] - a[1]) * k, d = Math.hypot(x - state.x, z - state.z);
    if (d < 14 || d > 38 || z > coastZ(x) - 8 || z < -100) continue; const crow = Math.random() < 0.3, flock = { birds: [], x, z, fly: 0, crow }, n = crow ? 1 + Math.floor(Math.random() * 3) : 3 + Math.floor(Math.random() * 3);
    for (let j = 0; j < n; j++) { const pg = makePigeon(crow); pg.px = x + (Math.random() - 0.5) * 2.4; pg.pz = z + (Math.random() - 0.5) * 2.4; pg.g.position.set(pg.px, 0, pg.pz); pg.g.rotation.y = Math.random() * 6.28; pg.state = 'ground'; pg.ph = Math.random() * 6; pg.dl = Math.random() * 0.35; scene.add(pg.g); flock.birds.push(pg); }
    pigeons.push(flock); return; } }
let pigT = 0;
let SEALIT = 0;   // out on the water the moon is brighter: no roofs, no trees
function updatePigeons(dt, t) { const hr = hourNow(), nightF = hr >= 19 || hr < 5 ? 1 : hr >= 17.5 ? (hr - 17.5) / 1.5 : hr < 6.5 ? (6.5 - hr) / 1.5 : 0; if (VILLAGE.lampGlow) { VILLAGE.lampGlow(nightF); VILLAGE.floodGlow(hr > 5 || hr < 1.6 ? nightF : 0); } nightLight.set(inside ? 0 : nightF * nightF * (3 - 2 * nightF), hr > 5 || hr < 1.6, driving && !inside ? state : null); { const m = inside ? 0 : nightF; lights.hemi.color.setHex(0xffffff).lerp(MOONUP, m); lights.hemi.groundColor.setHex(0xb8a07a).lerp(MOONLOW, m); SEALIT += ((swim.in || boating || seaday.hop ? 1 : 0) - SEALIT) * Math.min(1, dt * 1.5); if (!inside) lights.hemi.intensity *= 1 + (0.8 + 3.6 * SEALIT) * m; } const day = hr > 6.5 && hr < 18.5 && !isRain && !inside; pigT -= dt;
  if (pigT <= 0) { pigT = 2.5; if (day && pigeons.filter((f) => !f.fly).length < 4) spawnFlock(); }
  for (let i = pigeons.length - 1; i >= 0; i--) { const f = pigeons[i], d = Math.hypot(f.x - state.x, f.z - state.z);
    if (!f.fly && (d < (f.crow ? 6.5 : 5) || !day)) { f.fly = 1; f.t = 0; if (d < 24) (f.crow ? snd.sfx.crow : snd.sfx.pigeon)(); }
    if (f.fly) f.t += dt;
    for (const b of f.birds) { const p = b.g.position;
      if (!f.fly) { b.ph += dt; p.y = 0; b.head.position.z = 0.17 + Math.max(0, Math.sin(b.ph * 4)) * 0.03; b.head.rotation.x = Math.sin(b.ph * 3) > 0.4 ? 0.8 : 0; if (Math.sin(b.ph * 0.7) > 0.8) { p.x += Math.sin(b.g.rotation.y) * 0.4 * dt; p.z += Math.cos(b.g.rotation.y) * 0.4 * dt; b.legs.forEach((l, k) => { l.rotation.x = Math.sin(t * 10 + k * 3) * 0.5; }); } b.wings.forEach(({ w, s }) => { w.rotation.set(0, s * 1.5, s * -0.12); }); }
      else if (f.t > b.dl) { const ft = f.t - b.dl; let ax = p.x - state.x, az = p.z - state.z; const l = Math.hypot(ax, az) || 1; ax /= l; az /= l; if (!b.dir) b.dir = [ax + (Math.random() - 0.5) * 0.8, az + (Math.random() - 0.5) * 0.8]; const sp = 4 + ft * 2;
        p.x += b.dir[0] * sp * dt; p.z += b.dir[1] * sp * dt; p.y = Math.min(7, ft * 4.5); b.g.rotation.y = Math.atan2(b.dir[0], b.dir[1]); b.g.rotation.x = -0.25; const fl = Math.sin(t * 34 + b.ph) * 0.9; b.wings.forEach(({ w, s }) => { w.rotation.set(0, 0, s * fl); }); } }
    if ((f.fly && f.t > 6) || d > 90) { f.birds.forEach((b) => scene.remove(b.g)); pigeons.splice(i, 1); } } }
function updateGulls(dt, t) {
  updatePigeons(dt, t);
  if (inside || state.z < 120) { gulls.forEach((o) => { o.g.visible = false; }); return; }
  for (const o of gulls) { o.g.visible = true; o.a += o.sp * dt / o.r * 4; const x = o.cx + Math.cos(o.a) * o.r, z = o.cz + Math.sin(o.a) * o.r * 0.7, y = o.h + Math.sin(t * 0.7 + o.ph) * 1.2;
    o.g.position.set(x, y, z); o.g.rotation.y = Math.atan2(-Math.sin(o.a) * o.sp, Math.cos(o.a) * 0.7 * o.sp) ; o.g.rotation.z = -o.sp * 0.35;
    const fl = Math.sin(t * o.fl + o.ph) * 0.55 * (Math.sin(t * 0.4 + o.ph) > -0.3 ? 1 : 0.15); o.wings.forEach(({ w, s }) => { w.rotation.z = s * fl; }); }
}


// ================= more things to do: love notes, kite, stargazing, seashells, badges =================
const wishLines = ['You wished for a quiet evening together. The stars seem to agree.', 'You wished for a good harvest and a full boat. A star blinked back.', 'You wished that the two of you are never far apart for long. The star shone brighter.', 'You wished for a little more luck at the Games Hall.', 'You wished for chai and rain. Maybe tomorrow.'];
function receiveNote(t) { life.notes = life.notes || []; life.notes.push({ t: Date.now(), from: 'partner', text: String(t).slice(0, 200) }); diaryAdd('A note from my love: ' + String(t).slice(0, 200)); gain('love', 6); saveLife();
  showDialog('A note arrived from your partner:\n\n"' + String(t).slice(0, 200) + '"', [{ label: 'Keep it close', cls: 'primary', fn() { for (let i = 0; i < 6; i++) spawn('heart', state.x + (Math.random() - 0.5), 2 + Math.random(), state.z + (Math.random() - 0.5), 0.8, 1.4, 0.4); } }]); }
function writeNote() { mem.write(); }
let kiteObj = null;
// ---- speech bubbles above people's heads ----
function speak(group, text, ms = 5000) { if (!group) return; if (group.userData.bub) { group.remove(group.userData.bub); group.userData.bub = null; } clearTimeout(group.userData.bubT);
  const W = 512, c = document.createElement('canvas'), x = c.getContext('2d'); x.font = 'bold 30px system-ui'; const words = ('🗣️ ' + text).split(' '), lines = []; let cur = '';
  words.forEach((w) => { const t = cur ? cur + ' ' + w : w; if (x.measureText(t).width > W - 60 && cur) { lines.push(cur); cur = w; } else cur = t; }); lines.push(cur);
  const H = 40 + lines.length * 38 + 26; c.width = W * 2; c.height = H * 2; const g = c.getContext('2d'); g.scale(2, 2); g.fillStyle = '#fffdf4'; g.strokeStyle = '#1f4d33'; g.lineWidth = 5; g.beginPath(); g.roundRect(6, 6, W - 12, H - 32, 22); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(W / 2 - 16, H - 27); g.lineTo(W / 2, H - 4); g.lineTo(W / 2 + 16, H - 27); g.closePath(); g.fillStyle = '#fffdf4'; g.fill(); g.stroke(); g.fillRect(W / 2 - 14, H - 31, 28, 6);
  g.fillStyle = '#101810'; g.font = '800 31px OoruIcons, system-ui, Roboto, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, W / 2, 34 + i * 38));
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: (() => { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t; })(), depthTest: false, depthWrite: false, fog: false, toneMapped: false })); sp.renderOrder = 20; const sc = 0.0085; sp.scale.set(W * sc, H * sc, 1); sp.position.set(0, 2.5 + H * sc / 2, 0); group.add(sp); group.userData.bub = sp;
  group.userData.bubT = setTimeout(() => { group.remove(sp); if (group.userData.bub === sp) group.userData.bub = null; }, ms); }
// ---- Chammatti (boat owner) and Aalimusa (by the masjid) ----
const villagers = {};
function makeVillager(name, pos, ry, outfit, extra) { const d = randomPerson(mulberry(name.length * 977), 'elder', 'm'); d.outfit = Object.assign({}, d.outfit, outfit); d.hair = 5; const av = makeAvatar(d, null, name); av.stoop = 0.16; av.group.position.set(pos[0], 0, pos[1]); av.group.rotation.y = ry; scene.add(av.group); const v = Object.assign({ name, av, pos, ry, nextTalk: 0 }, extra); villagers[name] = v; return v; }
makeVillager('Chammatti', [171, coastZ(171) - 4], 0, { top: 'shirt', topC: 3, bottom: 'dhoti', bottomC: 6, full: '', shoes: 'none', head: 'none', beard: 'full', hair: 'bald', glasses: 'round' });
{ const S = VILLAGE.spots.masjid || [140, 82]; makeVillager('Aalimusa', [S[0] + 3.2, S[1] - 1.5], -2.2, { top: 'tshirt', full: 'kandura', fullC: 6, head: 'cap', headC: 6, shoes: 'slippers', shoeC: 6, beard: 'bigfull', hair: 'auto' }); }
const CHAM_LINES = ['These boats are mine, beta. I only give them to the boys and they bring the fish.', 'The sea is hard work. Thank Allah I only have to count.', 'Who gives the boys their wages? I do, after I count everything twice.', 'In my father\'s time one boat fed ten homes.'];
const AALIM_LINES = ['Assalamu alaikum, beta. Be kind and keep your prayers.', 'A smile at your neighbour is also sadaqah.', 'Hold the five prayers and the rest of your day becomes easier.', 'Honest work is ibadah too.'];
setInterval(() => { Object.values(villagers).forEach((v) => { const d = Math.hypot(state.x - v.pos[0], state.z - v.pos[1]); v.av.group.visible = !inside && d < 95; if (!v.av.group.visible) return; v.av.group.rotation.y = d < 7 ? Math.atan2(state.x - v.pos[0], state.z - v.pos[1]) : v.ry; v.av.setPose(d < 7 && !busy ? 'talk' : null); v.av.update(0.1, 0); }); }, 100);
const slideBase = () => ({ x: park.seatWorld[0].x + 11, z: park.seatWorld[0].z });
window.__slideBase = () => slideBase(); window.__park = () => park; window.__pig = () => pigeons;
function swingNear() { if (inside || busy || !park) return false; const s = park.seatWorld[1]; return Math.hypot(state.x - s.x, state.z - (s.z + 2.0)) < 1.6; }
function gardenSwing() { const G = VILLAGE.garden, P = G.swingPivot, d = G.dir, sw = G.swing;
  faceTo(P.x, P.z, Math.atan2(d.x, d.z)); if (!G) return;
  startBusy('Swinging', 14, { pose: 'sit', sw: 'gd',
    cleanup() { state.y = 0; }, onEnd() { state.x = P.x + d.x * 2.6; state.z = P.z + d.z * 2.6; state.y = 0; gain('love', 10); gain('fun', 10); gain('energy', 3); saveLife(); drawNeeds(); say('Back and forth, under the flowers. What a peaceful moment.', 4500); } }); }
ACTIONS.swing = () => { const s = park.seatWorld[1], kid = swingKids[1]; faceTo(s.x, s.z + 2.0, Math.PI); if (kid) kid.av.group.visible = false;
  startBusy('Swinging', 12, { pose: 'sit', sw: 'pk',
    cleanup() { if (kid) kid.av.group.visible = true; state.y = 0; }, onEnd() { state.z = s.z + 2.2; gain('fun', 10); gain('energy', -2); say('Wheee! The swing was so much fun 😄', 3000); saveLife(); drawNeeds(); } }); };
function slideNear() { if (inside || busy || !park) return false; const s = slideBase(); return Math.hypot(state.x - s.x, state.z - (s.z - 3.3)) < 1.9; }
ACTIONS.slide = () => { const s = slideBase(), z0 = s.z - 3.3; faceTo(s.x, z0, 0);
  startBusy('Sliding', 4.2, { pose: 'sit', tick(dt) { const t = busy.t; let z, y;
    if (t < 1.4) { const k = t / 1.4; z = z0 + (s.z - 2.4 - z0) * k * 0.4 + 0; y = 1.8 * k; z = z0 + (s.z - 2.2 - z0) * k; me.setPose(null); }
    else if (t < 1.8) { z = s.z - 2.2 + (t - 1.4) / 0.4 * 0.6; y = 1.8; me.setPose('sit'); }
    else { const k = Math.min(1, (t - 1.8) / 1.6); z = s.z - 1.6 + k * 3.3; y = 1.8 - 1.65 * k; me.setPose('sit'); }
    state.x = s.x; state.z = z; state.y = y; me.group.position.y = y; },
    onEnd() { state.y = 0; state.z = s.z + 2.6; gain('fun', 10); gain('energy', -2); say('Wheee! 😄 Again?', 2500); saveLife(); drawNeeds(); } }); };
function villagerNear() { if (inside) return null; for (const v of Object.values(villagers)) if (Math.hypot(state.x - v.pos[0], state.z - v.pos[1]) < 3.2) return v; return null; }
ACTIONS.villager = (o) => { const v = o.v;
  if (v.name === 'Chammatti') return showDialog('🛶 Chammatti\n\n"I own these boats, beta. I give them to the boys, they go to sea and catch the fish. Then I pay them. I just sit and count." 😄', [
    { label: '🎣 Go to sea on his boat (earn a share)', cls: 'primary', fn() { if (!jobReady('boat')) return; if (life.energy < 20) return say('You are too tired for the sea.', 3000);
      $('fade').textContent = '⛵ Out at sea on Chammatti\'s boat…'; $('fade').classList.add('on'); me.group.visible = false; startBusy('Fishing at sea on Chammatti\'s boat', 10, { pose: 'fish', onEnd() { const catchV = 50 + Math.floor(Math.random() * 60), keep = Math.round(catchV * 0.6), pay = catchV - keep; life.jobCd.boat = Date.now() + 10 * 60000; life.coins += pay; gain('energy', -14); gain('food', -8); gain('fun', 4); trackGoal('job'); saveLife(); drawNeeds(); speak(v.av.group, 'The catch is ₹' + catchV + '. Owner\'s share ₹' + keep + ', your wages ₹' + pay + '. Count it, beta!', 7000); say('Chammatti paid you ₹' + pay + ' wages', 4000); } }); } },
    { label: '💬 Chat', fn() { speak(v.av.group, CHAM_LINES[Math.floor(Math.random() * CHAM_LINES.length)], 6000); gain('fun', 2); } }, { label: 'Close' }]);
  showDialog('🕌 Aalimusa\n\n"Assalamu alaikum, beta. Sit, ask whatever is on your heart."', [
    { label: '🤲 Ask for advice and dua', cls: 'primary', fn() { life.jobCd = life.jobCd || {}; if ((life.jobCd.dua || 0) > Date.now()) return speak(v.av.group, 'Go in peace, beta. Come back later, I made dua for you.', 4500); life.jobCd.dua = Date.now() + 8 * 60000; gain('love', 6); gain('fun', 4); saveLife(); speak(v.av.group, AALIM_LINES[Math.floor(Math.random() * AALIM_LINES.length)] + ' May Allah bless you both.', 7000); } },
    { label: '📿 Listen to a short reminder', fn() { gain('fun', 3); speak(v.av.group, AALIM_LINES[Math.floor(Math.random() * AALIM_LINES.length)], 6000); } }, { label: 'Close' }]); };
// Bilal visits Aalimusa now and then and they talk about worship
let bilalScene = null, bilalNext = Date.now() + 90000;
setInterval(() => { const al = villagers.Aalimusa, S = al.pos; const dp = Math.hypot(state.x - S[0], state.z - S[1]);
  if (bilalScene) { const sc = bilalScene; sc.t += 0.1; const p = sc.av.group.position; let tx = sc.t < 20 ? S[0] + 1.4 : sc.start[0], tz = sc.t < 20 ? S[1] - 0.2 : sc.start[1]; const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz); let sp = 0;
    if (d > 0.5) { sp = 2.2; p.x += dx / d * sp * 0.1; p.z += dz / d * sp * 0.1; sc.av.group.rotation.y = Math.atan2(dx, dz); } else if (sc.t < 20) sc.av.group.rotation.y = Math.atan2(S[0] - p.x, S[1] - p.z);
    sc.av.update(0.1, sp ? 0.5 : 0); const lines = sc.lines; if (sc.t > 8 && sc.i < lines.length && d < 1) { const who = sc.i % 2 ? al.av.group : sc.av.group; if (sc.t > 8 + sc.i * 5.5 && !sc.said[sc.i]) { sc.said[sc.i] = 1; speak(who, lines[sc.i], 5200); sc.i++; } }
    if (sc.t > 40 && d < 0.8) { scene.remove(sc.av.group); bilalScene = null; } return; }
  if (Date.now() < bilalNext || dp > 45 || inside || busy) return; bilalNext = Date.now() + 240000 + Math.random() * 180000;
  const bd = randomPerson(mulberry(100 + 7 * 7), 'adult', 'm'); const nb = neighbourNpcs.find((o) => o.n.name === 'Bilal'); if (nb) { bd.skin = nb.av.data ? nb.av.data.skin : bd.skin; }
  const start = [S[0] + 22, S[1] + 6], av = makeAvatar(bd, null, 'Bilal'); av.group.position.set(start[0], 0, start[1]); scene.add(av.group);
  const topics = [['Aalimusa, how can I make my ibadah more steady? I want every prayer on time.', 'Start small and be regular, Bilal. A little done always is better than a lot once.', 'And my heart wanders in prayer sometimes.', 'Come early to the masjid, sit quietly, and remember who you stand before.', 'Jazakallah khair, I feel lighter already.'], ['Aalimusa, is it right to work late on Fridays?', 'Leave your work for Jumuah, my son. Allah provides, and the work will wait.', 'I will close the shop early this week.', 'Good. And bring your friends along.']];
  bilalScene = { av, start, t: 0, i: 0, said: [], lines: topics[Math.floor(Math.random() * topics.length)] }; }, 100);
let kiteNpcs = [];
function kiteNpc(kind, x, z, name) { const av = makeAvatar(randomPerson(Math.random, kind), null, name || ''); av.group.position.set(x, 0, z); scene.add(av.group); const o = { av, tx: x, tz: z, speed: 0, away: false, life: 0 }; kiteNpcs.push(o); return o; }
function updateKiteNpcs(dt) { for (let i = kiteNpcs.length - 1; i >= 0; i--) { const o = kiteNpcs[i], p = o.av.group.position; o.life += dt; const dx = o.tx - p.x, dz = o.tz - p.z, d = Math.hypot(dx, dz); let sp = 0;
    if (d > 0.4) { sp = o.run ? 5 : 1.6; p.x += dx / d * sp * dt; p.z += dz / d * sp * dt; o.av.group.rotation.y = Math.atan2(dx, dz); } else if (o.face) { o.av.group.rotation.y = Math.atan2(o.face[0] - p.x, o.face[1] - p.z); }
    o.av.update(dt, sp > 3 ? 1.5 : sp > 0 ? 0.5 : 0); if (o.stick) stickFollow(o);
    if (o.expire && o.life > o.expire && !o.leaving) leaveOne(o);
    if (o.leaving && (Math.hypot(p.x - state.x, p.z - state.z) > 38 || d < 0.6 || o.life > o.leaveAt + 45)) { scene.remove(o.av.group); if (o.stick) scene.remove(o.stick); kiteNpcs.splice(i, 1); } } }
function leaveOne(o) { const p = o.av.group.position; let ax = p.x - state.x, az = p.z - state.z, l = Math.hypot(ax, az) || 1; ax /= l; az /= l; o.leaving = true; o.leaveAt = o.life; o.run = false; o.face = null; o.av.setPose(null); o.tx = p.x + ax * 55; o.tz = p.z + az * 55; }
function clearKiteNpcs() { kiteNpcs.forEach((o) => { if (!o.leaving && !o.keep) leaveOne(o); }); }
function kiteEvent() { const fx = Math.sin(state.ry), fz = Math.cos(state.ry), rx = fz, rz = -fx, r = Math.random(), P = (f, s) => [state.x + fx * f + rx * s, state.z + fz * f + rz * s];
  if (r < 0.34) { const [sx, sz] = P(9, 7), [tx, tz] = P(2.6, 1.3), o = kiteNpc('adult', sx, sz, 'Passer-by'); o.run = true; o.tx = tx; o.tz = tz; o.face = [state.x, state.z]; o.expire = 14;
    setTimeout(() => { if (!kiteObj) return; o.av.setPose('angry'); speak(o.av.group, 'Hey, stop! Children are playing nearby. That kite string is dangerous, it can cut someone!', 7000); gain('fun', -3); }, 2600);
    setTimeout(() => { o.run = false; o.av.setPose(null); const [ax, az] = P(14, 10); o.tx = ax; o.tz = az; }, 9500); }
  else if (r < 0.7) { for (let k = 0; k < 3; k++) { const [sx, sz] = P(8 + k, 5 + k * 1.5), [tx, tz] = P(2.4 + k * 0.5, -1.5 + k * 1.5), o = kiteNpc('kid', sx, sz, ''); o.run = true; o.tx = tx; o.tz = tz; o.face = [state.x + fx * 6, state.z + fz * 6]; o.expire = 13; setTimeout(() => { o.av.setPose('clap'); spawn('heart', o.tx, 2, o.tz, 0.5, 1.2, 0.4); if (k === 1) speak(o.av.group, 'Wow! Look how high it flies!', 5000); }, 2500 + k * 300); }
    setTimeout(() => { if (kiteObj) gain('fun', 5); }, 3000); }
  else { const [sx, sz] = P(12, 8), [tx, tz] = P(1.5, 0.5), o = kiteNpc('adult', sx, sz, 'Stranger'); o.run = true; o.tx = tx; o.tz = tz; o.keep = true; o.face = [state.x, state.z]; o.expire = 0;
    const live = () => kiteNpcs.includes(o);
    setTimeout(() => { if (live()) speak(o.av.group, 'Hey you! That kite is mine now. Give it here!', 4500); }, 900);
    setTimeout(() => { if (!live()) return; o.run = false; o.av.setPose('angry'); speak(o.av.group, 'You think you can fly it in my spot?', 4000); }, 3600);
    setTimeout(() => { if (live()) o.av.setPose('punch'); }, 6200);
    setTimeout(() => { if (!live()) return; o.av.setPose('punch2');
      if (busy) endBusy(true); startBusy('Fell down', 3, { pose: 'fall' }); gain('fun', -8); gain('love', -2); gain('energy', -4); say('😵 He shoved you and you fell down!', 4000); }, 6700);
    setTimeout(() => { if (!live()) return; o.av.setPose('clap'); speak(o.av.group, 'Ha ha ha! Serves you right!', 4500); }, 8200);
    setTimeout(() => { if (!live()) return; o.av.setPose(null); leaveOne(o); }, 12500); } }
function kiteStart() {
  if (inside || state.z < 90) return say('Go out to the open sand by the sea to fly a kite.', 3500);
  const g = new THREE.Group(), cols = [0xe0443a, 0xf2b632, 0x2f9e6b, 0x2d5fa8], col = cols[Math.floor(Math.random() * 4)];
  const diamond = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })); diamond.rotation.z = Math.PI / 4; diamond.scale.set(0.8, 1, 1); g.add(diamond);
  const sparM = new THREE.MeshBasicMaterial({ color: 0x5b3a24 }), s1 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.1, 0.04), sparM), s2 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.04, 0.04), sparM); s1.position.z = s2.position.z = 0.02; g.add(s1, s2);
  const bows = []; for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.2), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffffff : col, side: THREE.DoubleSide })); b.position.set(0, -1.2 - i * 0.45, 0); g.add(b); bows.push(b); }
  const pts = []; for (let i = 0; i < 16; i++) pts.push(new THREE.Vector3()); const str = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xffffff })); str.frustumCulled = false;
  const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.12, 10), new THREE.MeshLambertMaterial({ color: 0xd9a35a })); reel.rotation.z = Math.PI / 2; scene.add(g, str, reel); kiteObj = { g, str, reel, bows, t: 0, ev: 0 };
  startBusy('Flying a kite', 20, { pose: 'kite', cleanup() { scene.remove(kiteObj.g, kiteObj.str, kiteObj.reel); kiteObj = null; clearKiteNpcs(); }, tick(dt) { if (kiteObj && kiteObj.t > 5 && !kiteObj.ev && Math.random() < dt * 0.5) { kiteObj.ev = 1; kiteEvent(); } }, onEnd() { trackGoal('kite'); gain('fun', 22); gain('energy', -3); saveLife(); say('What a lovely breeze! That was fun.', 3000); } });
}
function updateKite(dt) { updateKiteNpcs(dt); if (!kiteObj) return; const k = kiteObj; k.t += dt; const fx = Math.sin(state.ry), fz = Math.cos(state.ry), lift = Math.min(1, k.t / 5), gust = Math.sin(k.t * 0.8) + Math.sin(k.t * 2.1) * 0.4;
  const dist = 5 + 7 * lift + gust * 0.8, by = 1.5 + (12 + gust * 1.2) * lift * lift * (3 - 2 * lift) * 0.5 + (1 - lift) * 0, bx = state.x + fx * dist + Math.sin(k.t * 0.6) * 2 * lift, bz = state.z + fz * dist + Math.cos(k.t * 0.5) * 1.5 * lift;
  k.g.position.set(bx, by, bz); k.g.rotation.set(-0.9 + Math.sin(k.t * 1.7) * 0.12, state.ry + Math.PI + Math.sin(k.t * 0.9) * 0.3, Math.sin(k.t * 1.3) * 0.18);
  k.bows.forEach((b, i) => { b.position.x = Math.sin(k.t * 3.2 - i * 0.8) * (0.12 + i * 0.07); b.rotation.z = Math.sin(k.t * 3.2 - i * 0.8) * 0.5; });
  const hx = state.x + fx * 0.35, hy = state.y + 1.35, hz = state.z + fz * 0.35; k.reel.position.set(hx, hy, hz); k.reel.rotation.y = -state.ry; k.reel.rotation.x += dt * 4 * (1 - lift * 0.8);
  const a = k.str.geometry.attributes.position, tx = bx, ty = by - 1, tz = bz, sag = 2.2 * (1 - lift * 0.75);
  for (let i = 0; i < 16; i++) { const u = i / 15; a.setXYZ(i, hx + (tx - hx) * u, hy + (ty - hy) * u - Math.sin(Math.PI * u) * sag, hz + (tz - hz) * u); } a.needsUpdate = true; }
// a sunset or a rainbow seen side by side becomes a page in the diary, once a day
function skyPage(h) { if (inside || !partnerNear || Math.random() > 0.01 || !partnerNear()) return; const s = sky.state, d = dayKey(), open = s.beach || (roof && roof.zone); life.skyDay = life.skyDay || {}; const k = s.bow > 0.25 ? 'bow' : open && h > 17.7 && h < 18.35 && s.cloud < 0.5 ? 'set' : open && h > 5.7 && h < 6.4 && s.cloud < 0.5 ? 'rise' : null; if (!k || life.skyDay[k] === d) return; life.skyDay[k] = d; gain('love', 8); gain('fun', 5); diaryAdd({ bow: 'We saw a rainbow over the village together', set: 'We watched the sun sink into the sea side by side', rise: 'We saw the sun come up together' }[k]); saveLife(); say({ bow: '🌈 A rainbow, and you two under it. Saved in your diary.', set: '🌅 The sun sinks into the sea. Saved in your diary.', rise: '🌄 A new day begins for you two. Saved in your diary.' }[k], 5000); }
function stargaze() { const h = hourNow(); if (inside || state.z < 60) return say('Find an open spot outside, like the beach.', 3000); if (h > 5 && h < 19) return say('Wait for the night to see the stars (after 7 pm).', 3500);
  startBusy('Stargazing', 12, { pose: 'sit', tick(dt) { if (Math.random() < dt * 1.2) spawn('heart', state.x + (Math.random() - 0.5) * 6, 9 + Math.random() * 4, state.z + (Math.random() - 0.5) * 6, -0.8, 1.2, 0.3); }, onEnd() { trackGoal('star'); gain('love', 8); gain('fun', 12); saveLife(); say(wishLines[Math.floor(Math.random() * wishLines.length)], 6000); } }); }
function shellHunt() { if (inside || state.z < coastZ(state.x) - 13 || state.z > coastZ(state.x) + 1) return say('Shells wash up on the sand right by the sea.', 3500); if (bagCount() >= bagCap()) return say('Your bag is full. Go home to unpack.', 3500);
  startBusy('Looking for shells', 4, { onEnd() { const pearl = Math.random() < 0.04, k = pearl ? 'pearl' : 'shell'; if (!bagAdd(k, 1)) return; trackGoal('shell'); gain('fun', 3); gain('energy', -1); say(pearl ? 'A pearl! Very lucky.' : 'You found a pretty shell', 3000); } }); }
function dateMenu() {
  if (!partnerNear()) return say('Stand close to your partner to plan a date.', 3500);
  const done = (love, label) => { gain('love', love); gain('fun', 14); net.sendAct({ k: 'lovebump', n: love }); trackGoal('date'); saveLife(); for (let i = 0; i < 10; i++) spawn('heart', state.x + (Math.random() - 0.5) * 2, 1.5 + Math.random(), state.z + (Math.random() - 0.5) * 2, 0.8, 1.6, 0.4); say(label, 4500); };
  showDialog('Plan a date together', [
    { label: 'Picnic (2 snacks)', cls: 'primary', fn() { if (inside) return say('A picnic needs the outdoors.', 3000); if (life.snacks < 2) return say('You need 2 snacks for a picnic.', 3000); life.snacks -= 2; startBusy('Picnic', 10, { pose: 'sit', onEnd() { done(14, 'A sweet picnic together. Love grows.'); } }); } },
    { label: 'Chai at the beach (6 coins)', fn() { if (life.coins < 6) return say('Not enough coins.', 2500); if (inside) return say('Walk out to the beach for chai.', 3000); life.coins -= 6; drawNeeds(); startBusy('Sipping chai', 8, { pose: 'sit', onEnd() { done(10, 'Two cups of chai and a long chat.'); } }); } },
    { label: 'Moonlit stroll', fn() { const h = hourNow(); if (inside || (h > 5 && h < 19)) return say('A moonlit stroll is best outdoors after 7 pm.', 3500); startBusy('Strolling together', 10, { pose: 'idle', onEnd() { done(12, 'You walked slowly under the moon, side by side.'); } }); } },
    { label: 'Not now' }]);
}
// fireworks on Eid nights
const fireworks = [];
function burst(x, y, z) { const n = 90, pos = new Float32Array(n * 3), vel = []; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, b = Math.acos(2 * Math.random() - 1), s = 5 + Math.random() * 2; vel.push(Math.sin(b) * Math.cos(a) * s, Math.cos(b) * s, Math.sin(b) * Math.sin(a) * s); pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const cols = [0xffd24a, 0xff5a7a, 0x6adfff, 0x9dff7a, 0xffffff]; const mt = new THREE.PointsMaterial({ color: cols[Math.floor(Math.random() * cols.length)], size: 1.5, transparent: true, depthWrite: false, fog: false }); const pts = new THREE.Points(g, mt); pts.frustumCulled = false; scene.add(pts); fireworks.push({ pts, vel, t: 0 }); }
let fwT = 3;
function updateFireworks(dt) {
  for (let i = fireworks.length - 1; i >= 0; i--) { const f = fireworks[i]; f.t += dt; const p = f.pts.geometry.attributes.position; for (let k = 0; k < f.vel.length / 3; k++) { f.vel[k * 3 + 1] -= 6 * dt; p.array[k * 3] += f.vel[k * 3] * dt; p.array[k * 3 + 1] += f.vel[k * 3 + 1] * dt; p.array[k * 3 + 2] += f.vel[k * 3 + 2] * dt; } p.needsUpdate = true; f.pts.material.opacity = Math.max(0, 1 - f.t / 1.8); if (f.t > 1.8) { scene.remove(f.pts); f.pts.geometry.dispose(); f.pts.material.dispose(); fireworks.splice(i, 1); } }
  fwT -= dt; if (fwT > 0 || inside) return; fwT = 1.8 + Math.random() * 2.5; const fs = festivalToday(), h = hourNow(); if (!(window.__fw || (fs && (fs.id === 'fitr' || fs.id === 'adha') && (h >= 19 || h < 1)))) return;
  const dv = new THREE.Vector3(); camera.getWorldDirection(dv); const a = Math.atan2(dv.x, dv.z) + (Math.random() - 0.5) * 1.6, r = 35 + Math.random() * 25; burst(state.x + Math.sin(a) * r, 20 + Math.random() * 14, state.z + Math.cos(a) * r);
}
// ---- daily treasure hunt: a clue names a place; the chest is hidden close to it ----
let chest = null;
const treasureZones = () => ZONES.filter((z) => !/^home$|^farm$/.test(z.id));
function treasureToday() { const d = dayKey(); if (life.treasure && life.treasure.d === d) return life.treasure; let sd = 0; for (const ch of d) sd = (sd * 29 + ch.charCodeAt(0)) >>> 0; const r = mulberry(sd + 7), zs = treasureZones(), z = zs[Math.floor(r() * zs.length)], a = r() * 6.28;
  life.treasure = { d, zone: z.id, x: z.spawn[0] + Math.cos(a) * 7, z: z.spawn[1] + Math.sin(a) * 7, found: false }; return life.treasure; }
function placeChest() { const t = treasureToday(); if (chest) { scene.remove(chest); chest = null; } if (t.found) return; chest = new THREE.Group(); const wood = new THREE.MeshLambertMaterial({ color: 0x8a5a2b }), gold = new THREE.MeshLambertMaterial({ color: 0xf2c230 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.6), wood); b.position.y = 0.25; const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 10, 1, false, 0, Math.PI), wood); lid.rotation.z = Math.PI / 2; lid.rotation.y = Math.PI / 2; lid.position.y = 0.5; const band = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.55, 0.64), gold); band.position.y = 0.27; chest.add(b, lid, band); chest.position.set(t.x, 0, t.z); scene.add(chest); }
ACTIONS.chest = () => { const t = treasureToday(); if (t.found) return; startBusy('Opening the chest', 2.5, { onEnd() { t.found = true; const coins = 25 + Math.floor(Math.random() * 40), gem = Math.random() < 0.3; life.coins += coins + (gem ? 40 : 0); trackGoal('chest'); gain('fun', 15); saveLife(); drawNeeds(); for (let i = 0; i < 14; i++) spawn('heart', state.x + (Math.random() - 0.5) * 1.6, 1 + Math.random(), state.z + (Math.random() - 0.5) * 1.6, 1, 1.4, 0.35); placeChest(); say('Treasure! +' + coins + ' coins' + (gem ? ' and a pearl worth 40' : ''), 5500); } }); };
// ---- jogging at the sports ground builds stamina (a little more bag room) ----
function jog() { const z = ZONES.find((q) => q.id === 'sports'); if (inside || Math.hypot(state.x - z.x, state.z - z.z) > 40) return showDialog('The sports ground is the best place to run. Want me to guide you there?', [{ label: 'Guide me', cls: 'primary', fn: () => setGuide({ name: 'Sports ground', x: z.spawn[0], z: z.spawn[1] }) }, { label: 'Not now' }]);
  if (life.energy < 25) return say('You are too tired to run. Rest first.', 3500);
  mgRun = 1; startBusy('Jogging', 14, { cleanup() { mgRun = 0; }, onEnd() { life.stat = life.stat || {}; const before = Math.floor((life.stat.run || 0) / 4); trackGoal('run'); gain('energy', -12); gain('food', -6); gain('fun', 8); saveLife(); const after = Math.floor(life.stat.run / 4); say(after > before && after <= 5 ? 'Your stamina grew. You can carry 1 more item!' : 'Good run. Stamina ' + Math.min(life.stat.run, 20) + '/20', 4000); } }); }
// ---- village notice board: weather, the day, neighbours and tips ----
function newsMenu() { const fs = festivalToday(), wl = weatherLabel(weatherAt(villageMs())), friends = Object.entries(life.rel || {}).sort((a, b) => b[1] - a[1]), tips = ['Tip: milk the cows every few minutes. Fresh milk sells at the stall.', 'Tip: rain waters your crops, so they grow faster.', 'Tip: neighbours invite you for tea once you are friends.', 'Tip: run at the sports ground to carry more.', 'Tip: take a photo together and keep it forever.'];
  const t = treasureToday(), zn = ZONES.find((z) => z.id === t.zone);
  showDialog('📰 Namma Ooru notice board\n\n' + (/rain/i.test(wl) ? '🌧️' : /cloud|overcast/i.test(wl) ? '⛅' : '☀️') + ' Weather now: ' + wl + '\n' + (fs ? '🎉 Today: ' + fs.name + '\n' : '') + (friends[0] && friends[0][1] > 5 ? '💌 ' + friends[0][0] + ' says hello and hopes you visit soon.\n' : '') + (birthdayToday() ? '🎂 Birthday today: ' + birthdayToday() + '\n' : '') + '🗺️ Rumour: a chest was seen near ' + (t.found ? 'nowhere today, someone found it' : zn.name.replace('Namma Ooru: ', '')) + '.\n\n💡 ' + tips[dayNo() % tips.length], [{ label: 'Close', cls: 'primary' }]); }
// ---- friendship gifts: neighbours give something when you grow close ----
const REL_GIFTS = [[25, 'a jar of homemade pickle', (L) => { L.snacks += 2; }], [50, '20 coins "for a good friend"', (L) => { L.coins += 20; }], [75, 'a hand-knitted keepsake and 40 coins', (L) => { L.coins += 40; gain('love', 5); }]];
function checkRelGifts() { if (!$('dlg').classList.contains('hidden') || busy || driving || inside) return; life.relGift = life.relGift || {};
  for (const [name, v] of Object.entries(life.rel || {})) { const o = neighbourNpcs.find((x) => x.n.name === name); if (!o || Math.hypot(o.av.group.position.x - state.x, o.av.group.position.z - state.z) > 6) continue;
    for (const [lv, what, fn] of REL_GIFTS) { const key = name + lv; if (v >= lv && !life.relGift[key]) { life.relGift[key] = 1; fn(life); life.diary = life.diary || []; life.diary.push({ t: Date.now(), kind: 'gift', title: name + ' gave us a gift', text: name + ' gave us ' + what + '.' }); saveLife(); drawNeeds();
      speak(o.av.group, 'Please take this: ' + what + '. You two are good people.', 6000); say('🎁 ' + name + ' gave you ' + what, 5000); return; } } } }
setInterval(() => { const j = oddJob; if (!j || !j.accepted || j.done || j.back) return; if (life.meals + (life.bag.meals || 0) >= 2) { j.back = true; const q = j.av.group.position; setGuide({ name: 'Old lady', x: q.x, z: q.z }); say('🧓 You have the meals. Follow the arrow back to the old lady.', 6000); } }, 2000);
setInterval(checkRelGifts, 8000);
// clothes and pets became cheaper: what was paid too much comes back once
if (!life.priceV) { life.priceV = 2; const was = { dog: 150, puppy: 90, cat: 120, kitten: 80, husky: 200, parrot: 250, owl: 300, falcon: 450 }; let back = 0; for (const w of life.wardrobe) { const [s, id] = w.split(':'); if (W.WAS[id] && w !== 'full:salwar') back += Math.max(0, W.WAS[id] - W.itemPrice(s, id)); } for (const k of life.pets || []) if (was[k] && PETS[k]) back += Math.max(0, was[k] - PETS[k].price);
  if (back > 0) { life.coins += back; setTimeout(() => { drawNeeds(); showDialog('👗 Clothes and pets cost less now\n\nThe old prices were too high. The difference for everything you already bought is back in your pocket: ₹' + back + '.', [{ label: 'Thank you', cls: 'primary' }]); }, 7000); } saveLife(); }
// ---- the post: one letter a day from family back home, with a small gift ----
const LETTERS = [['Ummi', 'Eat properly and drink water. The heat is no joke. Sending lots of duas.', 6], ['Appa', 'The coconut tree you planted as a boy has fruited. Come home soon and taste it.', 8], ['Your sister', 'I told everyone about your little village in the game. They all want to visit!', 5], ['Granny', 'I made your favourite sweet today and thought of you both. Be kind to each other.', 10], ['Old friend', 'Remember our cricket days? Your village match sounds just like it. Play well!', 6], ['Mami', 'Keep my daughter happy and well fed. And call us this Friday.', 9], ['Uncle', 'Enclosed are a few coins for chai. Spend them on something nice for the two of you.', 12]];
function checkPost() { const d = dayKey(); if (life.post === d) return showDialog('The post box is empty today. Check again tomorrow.', [{ label: 'OK', cls: 'primary' }]); life.post = d; const [from, txt, c] = LETTERS[Math.floor(Math.random() * LETTERS.length)]; life.coins += c; gain('love', 3); life.diary = life.diary || []; life.diary.push({ t: Date.now(), kind: 'letter', title: 'A letter from ' + from, text: txt }); trackGoal('post'); saveLife(); drawNeeds();
  showDialog('A letter from ' + from + '\n\n"' + txt + '"\n\n(+' + c + ' coins tucked inside)', [{ label: 'Lovely', cls: 'primary' }]); }
function restAwhile() { if (inside) return say('You can rest properly in bed. Outside, sit awhile instead.', 3000); startBusy('Resting', 10, { pose: 'sit', onEnd() { gain('energy', 10); gain('fun', 3); saveLife(); say('That was a nice rest.', 2500); } }); }
// ---- birthdays: every neighbour has one every 24 days; remember them with a snack ----
const NB_NAMES = ['Farzu', 'Imran', 'Jira', 'Yusuf', 'Fati', 'Hamza', 'Affu', 'Bilal'];
function birthdayToday() { const doy = yearDay(), i = NB_NAMES.findIndex((_, k) => doy % 24 === k * 3); return i >= 0 ? NB_NAMES[i] : null; }
const name_bd = () => birthdayToday() || 'a neighbour';
setTimeout(() => { const b = birthdayToday(); if (b && life.bdSeen !== dayKey()) { life.bdSeen = dayKey(); saveLife(); say("Today is " + b + "'s birthday. A snack would make their day!", 6500); } }, 20000);
// ---- daily visit streak: a small reward for coming back every day ----
// it comes with every new village day, also while we play. A break of more than one real day starts again at 1
function dailyBonus() { const k = dayKey(); if (life.streakDay === k) return;
  const prev = life.streakDay, was = life.streak || 0, real = (s) => Date.parse(String(s).slice(0, 10)) / 864e5;
  life.streak = prev && real(dateKey()) - real(prev) <= 1 ? was + 1 : 1; life.streakDay = k; const bonus = Math.min(30, 5 + life.streak * 3); life.coins += bonus; trackGoal('streak'); saveLife(); drawNeeds();
  say('Day ' + life.streak + ' in a row! Daily bonus: +' + bonus + ' coins', 6500); }
setTimeout(() => { dailyBonus(); setInterval(() => { if (!document.hidden && !busy) dailyBonus(); }, 5000); }, 9000);
life.rel = life.rel || {}; if ((life.rel.Fati || 0) < 60) { life.rel.Fati = 60; } life.relGift = life.relGift || {}; life.relGift.Fati25 = life.relGift.Fati50 = 1;
// ---- photo album: the last 12 pictures are kept on this phone ----
function albumLoad() { try { return JSON.parse(localStorage.getItem('namma.album') || '[]'); } catch (e) { return []; } }
function albumAdd(url) { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = 360; c.height = Math.round(360 * img.height / img.width); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); const a = albumLoad(); a.push({ t: Date.now(), u: c.toDataURL('image/jpeg', 0.6) }); while (a.length > 12) a.shift(); try { localStorage.setItem('namma.album', JSON.stringify(a)); } catch (e) { a.splice(0, 6); try { localStorage.setItem('namma.album', JSON.stringify(a)); } catch (e2) {} } }; img.src = url; }
function showAlbum() { const a = albumLoad(); let v = document.getElementById('albumView');
  if (!v) { v = document.createElement('section'); v.id = 'albumView'; v.innerHTML = '<div class="card"><b>Our album</b><div id="albumGrid"></div><button class="btn" id="albumClose">Close</button></div>'; document.body.appendChild(v); $('albumClose').onclick = () => v.classList.add('hidden'); }
  const gr = $('albumGrid'); gr.innerHTML = a.length ? '' : '<p>No photos yet. Use Menu → Photo to take one.</p>'; a.slice().reverse().forEach((p) => { const im = document.createElement('img'); im.src = p.u; im.title = new Date(p.t).toLocaleString(); im.onclick = () => { $('photoImg').src = p.u; lastPhoto = p.u; v.classList.add('hidden'); $('photoView').classList.remove('hidden'); }; gr.appendChild(im); }); v.classList.remove('hidden'); }
// ---- our story: a short summary of the life we have built ----
function storyMenu() { const s = life.stat || {}, ach = Object.keys(life.ach || {}).length, fr = Object.values(life.rel || {}).filter((v) => v >= 40).length, born = life.born || (life.born = Date.now()), days = Math.max(1, Math.ceil((Date.now() - born) / 864e5));
  saveLife(); showDialog('💞 Our story so far\n\n📅 Days in Namma Ooru: ' + days + '\n🏠 Home: ' + 'our new home with the love birds, and the family home' + '\n🤝 Good friends in the street: ' + fr + '\n🏅 Badges: ' + ach + '/' + BADGES.length + '\n🐟 Fish caught: ' + (s.fish || 0) + '\n🌾 Crops harvested: ' + (s.harvest || 0) + '\n💃 Dances: ' + (s.dance || 0) + ' · 📸 Photos: ' + (s.photo || 0) + '\n💌 Love notes: ' + (s.note || 0) + ' · 🌙 Dates: ' + (s.date || 0) + '\n📖 Diary memories: ' + (life.diary || []).length, [{ label: 'Open the album', fn: showAlbum }, { label: 'Close', cls: 'primary' }]); }
function moreMenu() {
  showDialog('For us', [{ label: 'Plan a date together', cls: 'primary', fn: dateMenu }, { label: 'Write a letter', fn: writeNote }, { label: 'Our special days', fn: () => mem.daysMenu() }, { label: 'Our diary', fn: () => diaryBook.open() }, { label: 'Our story and album', fn: storyMenu }, { label: 'Our Wildlife Book · ' + wildBook.count() + '/' + wildBook.total, fn: () => wildBook.open() }, { label: 'My pet', fn: petMenu }, ...(profile.outfit.flo ? [{ label: 'Take the flower out of my hair', fn: () => poo.takeOut() }] : []), { label: 'Sit and rest', fn: restAwhile }, { label: 'Fly a kite', fn: kiteStart }, { label: 'Look at the stars', fn: stargaze }, { label: 'Close' }]);
}
// ---- every way to get around, in one place ----
function travelMenu() { const out = () => inside ? (say('Go outside first.', 2500), false) : driving || passenger || boating || cab.riding() ? (say('You are already riding.', 2500), false) : true;
  const bs = BUS_STOPS.map((s) => ({ s, d: Math.hypot(s.x - state.x, s.z - state.z) })).sort((a, b) => a.d - b.d)[0], own = life.veh && VEHICLES[life.veh], vd = own ? Math.round(Math.hypot(life.vehPark.x - state.x, life.vehPark.z - state.z)) : 0;
  const bk = VILLAGE.bikes.filter((b) => !b.away).map((b) => ({ b, d: Math.hypot(b[0] - state.x, b[1] - state.z) })).sort((a, b) => a.d - b.d)[0];
  showDialog('🧭 How shall we go?\n\nAuto ' + KMH.auto + ', taxi ' + KMH.taxi + ', bus ' + KMH.bus + ' km/h. Walking ' + KMH.walk + ', running ' + KMH.run + ' km/h.', [
    { label: '🛺 Call an auto or taxi', cls: 'primary', fn: () => { if (out()) cab.call(); } },
    { label: '🚌 Bus, ₹3 · nearest stop: ' + bs.s.name + (inside ? '' : ', ' + Math.round(bs.d) + ' m'), fn: () => setGuide({ name: 'Bus stop · ' + bs.s.name, x: bs.s.x + bs.s.nx * (bs.s.w / 2 + 0.6), z: bs.s.z + bs.s.nz * (bs.s.w / 2 + 0.6) }) },
    ...(own ? [{ label: '🚗 ' + (life.rent ? 'The rented ' + own.word : 'My ' + own.name) + (inside ? '' : ' · ' + vd + ' m away'), fn: () => setGuide({ name: own.name, dynamic: () => (myVeh ? { x: myVeh.position.x, z: myVeh.position.z } : null) }) }] : []),
    ...(!life.rent && bk ? [{ label: '🛵 Rent a parked ' + VEHICLES[bikeKind(bk.b[3]).kind].word + ', ₹' + HIRE.cost[bikeKind(bk.b[3]).kind] + (inside ? '' : ' · ' + Math.round(bk.d) + ' m'), fn: () => setGuide({ name: 'A ' + VEHICLES[bikeKind(bk.b[3]).kind].word + ' to rent', x: bk.b[0], z: bk.b[1] }) }] : []), { label: 'Close' }]); }
$('travelBtn').onclick = travelMenu;
$('moreBtn').onclick = moreMenu;
const BADGES = [
  { id: 'fish', t: 'Angler', d: 'Catch 20 fish', ok: (s) => (s.fish || 0) >= 20, c: 20 }, { id: 'dance', t: 'Dancer', d: 'Dance 10 times', ok: (s) => (s.dance || 0) >= 10, c: 15 },
  { id: 'photo', t: 'Shutterbug', d: 'Take 5 photos', ok: (s) => (s.photo || 0) >= 5, c: 15 }, { id: 'milk', t: 'Dairy hand', d: 'Milk cows 10 times', ok: (s) => (s.milk || 0) >= 10, c: 15 },
  { id: 'harvest', t: 'Green thumb', d: 'Harvest 20 crops', ok: (s) => (s.harvest || 0) >= 20, c: 20 }, { id: 'fair', t: 'Fair day', d: 'Go on 6 rides at the Perunnal Kadai', ok: (s) => (s.fair || 0) >= 6, c: 15 }, { id: 'sadaqah', t: 'Kind heart', d: 'Give sadaqah 20 times', ok: (s) => (s.sadaqah || 0) >= 20, c: 0 }, { id: 'cook', t: 'Home chef', d: 'Cook 10 meals', ok: (s) => (s.cook || 0) >= 10, c: 15 },
  { id: 'note', t: 'Romantic', d: 'Write 3 love notes', ok: (s) => (s.note || 0) >= 3, c: 20 }, { id: 'star', t: 'Dreamer', d: 'Watch the stars 3 times', ok: (s) => (s.star || 0) >= 3, c: 15 },
  { id: 'post', t: 'Pen pal', d: 'Read 5 letters', ok: (s) => (s.post || 0) >= 5, c: 15 }, { id: 'run', t: 'Runner', d: 'Reach full stamina (20 runs)', ok: (s) => (s.run || 0) >= 20, c: 25 }, { id: 'chest', t: 'Treasure hunter', d: 'Find 3 treasure chests', ok: (s) => (s.chest || 0) >= 3, c: 25 }, { id: 'date', t: 'Date night', d: 'Go on 3 dates', ok: (s) => (s.date || 0) >= 3, c: 20 }, { id: 'kite', t: 'Kite runner', d: 'Fly a kite 3 times', ok: (s) => (s.kite || 0) >= 3, c: 12 }, { id: 'shell', t: 'Beachcomber', d: 'Find 10 shells', ok: (s) => (s.shell || 0) >= 10, c: 15 },
  { id: 'friend', t: 'Good neighbour', d: 'Be close friends with 3 neighbours (rel 50)', ok: () => Object.values(life.rel || {}).filter((v) => v >= 50).length >= 3, c: 30 },
  { id: 'home', t: 'Homeowner', d: 'Buy a home', ok: () => (life.houseTier || 0) >= 1, c: 25 }, { id: 'land', t: 'Landowner', d: 'Own a plot of land', ok: () => (life.deeds || []).some((d) => /^land/.test(d.id)), c: 25 },
  { id: 'sail', t: 'Sailor', d: 'Own a boat', ok: () => ownsBoat(), c: 20 }, { id: 'rich', t: 'Well off', d: 'Hold 1000 coins', ok: () => life.realCoins >= 1000, c: 25 }, { id: 'diary', t: 'Memory keeper', d: '10 diary memories', ok: () => (life.diary || []).length >= 10, c: 20 },
];
function checkBadges() { life.ach = life.ach || {}; const s = life.stat || {}; for (const b of BADGES) { if (life.ach[b.id] || !b.ok(s)) continue; life.ach[b.id] = Date.now(); life.coins += b.c; saveLife(); drawNeeds(); say('Badge earned: ' + b.t + ' · +' + b.c + ' coins', 5500); break; } }
setInterval(checkBadges, 6000); window.__badges = checkBadges;
