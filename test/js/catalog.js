import { addFurn } from './furn.js?v=1001';
// Things you can buy. model = folder in models/ (Poly Haven CC0). Sell price is half.
export const CATALOG = {
  sofa:      { name: 'Sofa',         price: 220, model: 'sofa_02',               scale: 1.35, use: 'sit' },
  armchair:  { name: 'Armchair',     price: 140, model: 'ArmChair_01',           scale: 1.1, use: 'sit' },
  coffee:    { name: 'Coffee table', price: 80,  model: 'CoffeeTable_01',        scale: 0.9 },
  table:     { name: 'Dining table', price: 160, model: 'dining_table',          scale: 1.0, use: 'eat' },
  chair:     { name: 'Dining chair', price: 35,  model: 'dining_chair_02',       scale: 1.0, use: 'sit' },
  bookshelf: { name: 'Bookshelf',    price: 110, model: 'wooden_bookshelf_worn', scale: 1.0 },
  cabinet:   { name: 'Cabinet',      price: 100, model: 'drawer_cabinet',        scale: 0.7 },
  sidetable: { name: 'Side table',   price: 40,  model: 'side_table_01',         scale: 1.2 },
  plant:     { name: 'House plant',  price: 45,  model: 'potted_plant_01',       scale: 1.2 },
  mat:       { name: 'Sleeping mat', price: 20,  model: 'proc:mat',      scale: 1, use: 'sleep', lie: 0.1, energy: 45 },
  bed:       { name: 'Bed',          price: 180, model: 'proc:bed',      scale: 1, use: 'sleep', lie: 0.62, energy: 80 },
  trunk:     { name: 'Clothes trunk', price: 60, model: 'proc:trunk',    scale: 1, use: 'wardrobe' },
  wardrobe:  { name: 'Wardrobe',     price: 150, model: 'proc:wardrobe', scale: 1, use: 'wardrobe' },
  firepit:   { name: 'Cooking fire', price: 30,  model: 'proc:firepit',  scale: 1, use: 'cook' },
  basin:     { name: 'Wash basin',   price: 25,  model: 'proc:basin',    scale: 1, use: 'wash' },
  tank:      { name: 'Fish tank', price: 110, model: 'proc:tank', scale: 1, use: 'tank', pet: 1 },
  cage:      { name: 'Love birds and cage', price: 100, model: 'proc:cage', scale: 1, use: 'cage', pet: 1 },
  perch:     { name: 'Talking parrot and stand', price: 120, model: 'proc:perch', scale: 1, use: 'perch', pet: 1 },
  desk:      { name: 'Work desk',    price: 120, model: 'proc:desk',     scale: 1, use: 'work' },
};
addFurn(CATALOG);
export const FOOD = [
  { id: 'groceries', name: 'Groceries', desc: '3 meals to cook', price: 45 },
  { id: 'snacks',    name: 'Snack pack', desc: '5 fridge snacks', price: 20 },
];
export const SELL = { meals: 15, snacks: 4 };
export const WORK_PAY = 45;

// Crops grow by real time (also while the app is closed). minutes = time to ripen.
export const CROPS = {
  carrot: { name: 'Carrot', seed: 8,  minutes: 10, yield: 3, sell: 7 },
  tomato: { name: 'Tomato', seed: 15, minutes: 20, yield: 3, sell: 13 },
  corn:   { name: 'Corn',   seed: 25, minutes: 40, yield: 4, sell: 15 },
  chilli: { name: 'Chilli', seed: 10, minutes: 15, yield: 4, sell: 7 },
  brinjal: { name: 'Brinjal', seed: 12, minutes: 25, yield: 4, sell: 9 },
  marigold: { name: 'Marigold', seed: 8, minutes: 30, yield: 4, sell: 7 },
  jasmineb: { name: 'Jasmine', seed: 14, minutes: 60, yield: 5, sell: 10 },
};

// Kaadu (forest) goods
export const WILD_ITEMS = {
  berries:  { name: 'Wild berries', sell: 4 },
  mushroom: { name: 'Mushroom',     sell: 8 },
  herb:     { name: 'Herbs',        sell: 6 },
  wood:     { name: 'Firewood',     sell: 3 },
  meat:     { name: 'Fresh meat',   sell: 25 },
  sardine:  { name: 'Sardines',     sell: 5 },
  mackerel: { name: 'Mackerel',     sell: 9 },
  prawn:    { name: 'Prawns',       sell: 12 },
  crab:     { name: 'Crab',         sell: 14 },
  seer:     { name: 'Seer fish',    sell: 22 },
  shell:    { name: 'Seashells',    sell: 6 },
  pearl:    { name: 'Pearl',        sell: 70 },
  snapper:  { name: 'Red snapper', sell: 28 },
  tuna:     { name: 'Tuna',         sell: 38 },
};

// Chicken coop and shop business
export const COOP = { chickenPrice: 60, maxChickens: 6, eggMinutes: 8, feedMinutes: 30, feedPrice: 10, feedBag: 6 };
export const EGG_SELL = 6;
// base value of each stockable good (market value; your stall sells it for more)
export const STALL_GOODS = { egg: ['Eggs', 6], milk: ['Fresh milk', 9], carrot: ['Carrots', 7], tomato: ['Tomatoes', 13], corn: ['Corn', 15], chilli: ['Chillies', 7], brinjal: ['Brinjals', 9], marigold: ['Marigolds', 7], jasmineb: ['Jasmine flowers', 10], berries: ['Berries', 4], mushroom: ['Mushrooms', 8], herb: ['Herbs', 6], meat: ['Meat', 25], meal: ['Cooked meals', 15] };

// Vehicles you can buy and drive
// how fast everything goes, in km/h (the game counts in metres per second)
export const KMH = { walk: 7, run: 20, sprint: 29, cycle: 24, scooter: 40, bike: 50, car: 60, auto: 30, taxi: 38, bus: 30, boat: 22 };
// what every kind has in common; the models below only say what is different
const KIND = {
  cycle:   { word: 'cycle', accel: 2.6, radius: 2.2, grip: 4.5, corner: 3.2, auto: 5.4, carry: 15 },
  scooter: { word: 'scooter', accel: 4.2, radius: 2.8, grip: 6, corner: 4.6, auto: 8.4, carry: 20 },
  bike:    { word: 'motorbike', accel: 4.6, radius: 3, grip: 6.2, corner: 4.8, auto: 9, carry: 20 },
  car:     { word: 'car', accel: 5, radius: 4.6, grip: 7.5, corner: 6, auto: 10, carry: 40 },
};
const veh = (base, brand, name, price, kmh, colors, more) => Object.assign({ base, brand, name, price, vmax: kmh / 3.6, colors, color: colors[0] }, KIND[base], more);
// brands are our own. The more famous the brand, the more it costs
export const VEHICLES = {
  cycle:     veh('cycle', 'Vayal', 'Vayal Classic', 120, KMH.cycle, [0xc94f6a, 0x2f6fbf, 0x2f7a4a, 0x1f2226], { note: 'Simple cycle with a basket' }),
  cycle_g:   veh('cycle', 'Kuruvi', 'Kuruvi Trail', 220, 28, [0xd9622b, 0x1f7f6a, 0x2f3236], { accel: 3, note: 'Gears and thick tyres for sand', carry: 12 }),
  cycle_r:   veh('cycle', 'Kuruvi', 'Kuruvi Race', 320, 32, [0xe8e6de, 0xb8242a, 0x1f4fa0], { accel: 3.2, note: 'Very light, for fast riding', carry: 10 }),
  scooter:   veh('scooter', 'Chittu', 'Chittu 110', 400, KMH.scooter, [0x2f9d8a, 0xe0b030, 0xc04a5a, 0xe8e6de], { note: 'Easy scooter for every day' }),
  scooter_e: veh('scooter', 'Minnal', 'Minnal E', 580, 45, [0xf2f2ee, 0x2b6fc4, 0x3a3f45], { ev: 1, accel: 5, note: 'Electric and almost silent', carry: 22 }),
  scooter_v: veh('scooter', 'Rosa', 'Rosa Classic', 760, 46, [0x8fb8ae, 0xe9d9b0, 0xb23a3a, 0x7a9cc0], { note: 'Round old style, brown seat, chrome', carry: 22 }),
  bike:      veh('bike', 'Kaatru', 'Kaatru 125', 650, KMH.bike, [0x1f2226, 0x8e1f24, 0x24466e], { note: 'Strong and saves petrol' }),
  bike_n:    veh('bike', 'Puli', 'Puli 160', 900, 55, [0x1f4fc0, 0xc42a22, 0x3a3f45], { accel: 5.2, note: 'Street bike with power' }),
  bike_c:    veh('bike', 'Rajan', 'Rajan 350', 1300, 55, [0x5a1f22, 0x1f3a30, 0x16181b, 0x8a8f7a], { note: 'The heavy classic with a deep sound', carry: 24, big: 1 }),
  bike_s:    veh('bike', 'Puli', 'Puli RS 200', 1700, 65, [0xc81f26, 0x1f7a3a, 0xf0f0ec, 0x1f3f9a], { accel: 6, note: 'Racing body, low bars', carry: 14, auto: 9.6 }),
  bike_a:    veh('bike', 'Malai', 'Malai 400', 2100, 60, [0xd9a23a, 0xe8e6de, 0x5a6a4a], { accel: 5.4, note: 'Tall traveller with three boxes', carry: 34, big: 1 }),
  car:       veh('car', 'Nila', 'Nila Mini', 1200, KMH.car, [0xd8433a, 0xf0efe9, 0x2f5fa0, 0x6d7278], { note: 'Small car for two' }),
  car_s:     veh('car', 'Nila', 'Nila Sedan', 1700, 62, [0x8a9299, 0xf2f1ec, 0x6a1f2a, 0x1f2f4a], { note: 'Long family car with a boot', carry: 50 }),
  car_j:     veh('car', 'Karadi', 'Karadi 4x4', 2300, 60, [0x4a5a3a, 0xa8302a, 0x1f2226, 0xc8b48a], { note: 'High car for sand, spare wheel behind', carry: 55 }),
  car_u:     veh('car', 'Karadi', 'Karadi Grand', 2900, 64, [0x20262c, 0xf0efea, 0x3a4f6a], { note: 'Big car with three rows', carry: 65, radius: 4.9 }),
  car_e:     veh('car', 'Minnal', 'Minnal EV', 3500, 68, [0x3f8fc8, 0xf4f4f0, 0x2f3338], { ev: 1, accel: 6.5, note: 'Electric, silent, glass roof', carry: 45 }),
  car_l:     veh('car', 'Rajan', 'Rajan Royale', 5000, 68, [0x101114, 0x3a0f16, 0xe8e2d2, 0x14233a], { note: 'The finest: leather, chrome, long bonnet', carry: 50, radius: 5.1, accel: 5.8 }),
};
