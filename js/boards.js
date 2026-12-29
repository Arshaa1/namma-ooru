// Every board in the village: shop names, street names, km stones, notices, the bus screen.
// One language at a time, English or Tamil, chosen in Settings. Number plates, "ATM", "BSNL" and digits stay as they are.
import * as THREE from 'three';

const TA = {
  // the village and its roads
  'Namma Ooru': 'நம்ம ஊர்', 'NAMMA OORU': 'நம்ம ஊர்', 'Namma Ooru Bridge': 'நம்ம ஊர் பாலம்', 'Old Bridge': 'பழைய பாலம்', 'North St': 'வடக்குத் தெரு', 'Middle St': 'நடுத்தெரு', 'South St': 'தெற்குத் தெரு', 'East St': 'கிழக்குத் தெரு', 'Thowheeth St': 'தவ்ஹீத் தெரு', 'Beach Road': 'கடற்கரை சாலை', 'Bridge Road': 'பாலம் சாலை',
  Sundal: 'சுண்டல்', 'Hot Tea': 'சூடான தேநீர்', Stories: 'கதைகள்', History: 'வரலாறு', Science: 'அறிவியல்', Poems: 'கவிதைகள்', 'Tamil Books': 'தமிழ் நூல்கள்', 'Story Books': 'கதைப் புத்தகங்கள்', "Children's Books": 'சிறுவர் நூல்கள்', 'Silence Please': 'அமைதி காக்கவும்', 'Please speak softly': 'மெதுவாகப் பேசவும்',
  Beach: 'கடற்கரை', 'Beach and sea': 'கடற்கரை', Forest: 'காடு', Farm: 'பண்ணை', 'Our farm': 'எங்கள் பண்ணை', 'Our home': 'எங்கள் வீடு', 'Family home': 'குடும்ப வீடு', 'Our sweet home': 'நம்ம இனிய இல்லம்', 'Our villa': 'எங்கள் மாளிகை', 'Our cottage': 'எங்கள் இல்லம்', 'Our tent': 'எங்கள் கூடாரம்', School: 'பள்ளி', Masjid: 'பள்ளிவாசல்', 'Health centre': 'சுகாதார நிலையம்', Market: 'சந்தை', Jetty: 'படகுத்துறை', Bridge: 'பாலம்',
  // masjids, temples, church
  'Masjid Rahmath': 'ரஹ்மத் பள்ளிவாசல்', 'Masjid Rahman (TNTJ)': 'ரஹ்மான் பள்ளிவாசல் (TNTJ)', "Jaami'aah Masjid": 'ஜாமிஆ பள்ளிவாசல்', 'Middle Street Masjid': 'நடுத்தெரு பள்ளிவாசல்', 'Masjid-E-Noor': 'நூர் பள்ளிவாசல்', 'Pakkir Appa Dargah': 'பக்கிர் அப்பா தர்கா', Saukai: 'சவுக்கை',
  'Manjal Kula Kaliamman Temple': 'மஞ்சள் குளம் காளியம்மன் கோவில்', 'Sri Sandana Vinayagar Kovil': 'ஸ்ரீ சந்தன விநாயகர் கோவில்', 'Green Leaf Plants': 'பசுமை செடிகள் கடை', 'Sakthi Vinayakar Temple': 'சக்தி விநாயகர் கோவில்', 'Sri Sakthi Vinayagar Kovil': 'ஸ்ரீ சக்தி விநாயகர் கோவில்', 'CSI Schwartz Memorial Church': 'சி.எஸ்.ஐ சுவார்ட்ஸ் நினைவு ஆலயம்', 'I am the way, the truth and the life': 'நானே வழியும் சத்தியமும் ஜீவனுமாயிருக்கிறேன்', 'My presence will go with you': 'என் சமூகம் உனக்கு முன்பாகச் செல்லும்', 'The Lord is my shepherd': 'கர்த்தர் என் மேய்ப்பராயிருக்கிறார்', 'Love one another': 'ஒருவரிலொருவர் அன்பாயிருங்கள்',
  Kabristan: 'கபர்ஸ்தான்', 'Noor Kabristan': 'நூர் கபர்ஸ்தான்', Darkah: 'தர்கா',
  // offices, schools, health
  'Namma Ooru Marine Police Station': 'நம்ம ஊர் கடற்கரை காவல் நிலையம்', 'Perunnal Kadai': 'பெருநாள் கடை', 'Namma Ooru Perunnal Kadai': 'நம்ம ஊர் பெருநாள் கடை', 'Eid Mubarak': 'ஈத் முபாரக்', 'Welcome': 'நல்வரவு',
  'Pani Puri · Chola Puri · Pav Bhaji': 'பானிபூரி · சோலாபூரி · பாவ்பஜ்ஜி', 'Hot Jalebi and Sweets': 'சூடான ஜிலேபி, இனிப்புகள்', 'Fresh Juice and Ice Cream': 'பழச்சாறு, ஐஸ்கிரீம்', 'Bangles and Fancy': 'வளையல், ஃபேன்சி', 'Toys and Balloons': 'பொம்மைகள், பலூன்கள்', 'Eid Clothes': 'பெருநாள் துணிகள்', 'House Things': 'வீட்டுப் பொருட்கள்', 'Giant Wheel': 'ராட்டினம்', 'Tickets': 'நுழைவுச் சீட்டு',
  'Government Health Centre': 'அரசு சுகாதார நிலையம்', 'Government High School': 'அரசு மேல்நிலைப் பள்ளி', 'High School': 'உயர்நிலைப் பள்ளி', 'Girls High School': 'பெண்கள் உயர்நிலைப் பள்ளி', 'Government Primary School': 'அரசு துவக்கப் பள்ளி', 'Government Library': 'அரசு நூலகம்', 'Namma Ooru Art Gallery': 'நம்ம ஊர் ஓவியக் கூடம்', 'Namma Ooru Post Office': 'நம்ம ஊர் அஞ்சல் நிலையம்', 'Post Office': 'அஞ்சல் நிலையம்', 'Grama Nirvaga Office': 'கிராம நிர்வாக அலுவலகம்', 'Property Office': 'சொத்து அலுவலகம்',
  'Namma Ooru Bus Station': 'நம்ம ஊர் பேருந்து நிலையம்', 'Bus stop': 'பேருந்து நிறுத்தம்', 'Bus Stop': 'பேருந்து நிறுத்தம்', 'Namma Ooru Meenavar Sangam': 'நம்ம ஊர் மீனவர் சங்கம்', 'Ilaignar Munnetra Sangam': 'இளைஞர் முன்னேற்ற சங்கம்', 'Namma Ooru Chathiram': 'நம்ம ஊர் சத்திரம்', 'Indian Overseas Bank': 'இந்தியன் ஓவர்சீஸ் வங்கி', 'City Union Bank ATM': 'சிட்டி யூனியன் வங்கி ATM',
  // shops
  'Village store': 'கிராமக் கடை', 'Clothes shop': 'துணிக்கடை', 'Furniture shop': 'மரச்சாமான் கடை', 'Pet shop': 'செல்லப்பிராணி கடை', 'Vehicle dealer': 'வாகன விற்பனையகம்', Builder: 'வீடு கட்டுநர்', 'Hotel Sahina': 'ஹோட்டல் சஹீனா', "Poohari's Kadai": 'பூஹாரி கடை', 'AR Rahman Super Market': 'ஏ.ஆர் ரஹ்மான் சூப்பர் மார்க்கெட்', 'FriendZ Super Market': 'ஃபிரண்ட்ஸ் சூப்பர் மார்க்கெட்', 'M.A Store': 'எம்.ஏ ஸ்டோர்', 'M.A Store (closed)': 'எம்.ஏ ஸ்டோர் (மூடப்பட்டுள்ளது)', 'Al-Madina Agencies': 'அல்-மதீனா ஏஜென்சீஸ்',
  'Staar Medicals': 'ஸ்டார் மெடிக்கல்ஸ்', 'Akheel Medical': 'அகீல் மெடிக்கல்', 'Rifa Fancy Store': 'ரிஃபா ஃபேன்சி ஸ்டோர்', 'Muhasirin Fast Food': 'முஹாசிரீன் ஃபாஸ்ட் ஃபுட்', 'Siruthai Unavagam': 'சிறுத்தை உணவகம்', 'AQSA Super Market': 'அக்ஸா சூப்பர் மார்க்கெட்', 'BSNL Store': 'BSNL கடை', 'Nanban Store': 'நண்பன் ஸ்டோர்', 'Sabari Vasanth Store': 'சபரி வசந்த் ஸ்டோர்', 'Azar Store': 'அசார் ஸ்டோர்', 'AK Fatima Collection': 'ஏ.கே பாத்திமா கலெக்சன்',
  'Noor Stores': 'நூர் ஸ்டோர்ஸ்', 'Rahma Tailors': 'ரஹ்மா டெய்லர்ஸ்', 'Fresh Fish Corner': 'புதிய மீன் கடை', 'Mobile Care': 'மொபைல் கேர்', 'Bismillah Bakery': 'பிஸ்மில்லாஹ் பேக்கரி', 'Star Hardware': 'ஸ்டார் ஹார்டுவேர்', 'Al Falah Textiles': 'அல் ஃபலாஹ் டெக்ஸ்டைல்ஸ்', 'Sea Breeze Tea': 'கடல் காற்று டீக்கடை', 'Our shop': 'எங்கள் கடை', 'Our shop 2': 'எங்கள் கடை 2', 'Friday Market': 'வெள்ளி சந்தை',
  // places to spend time
  'Games Hall': 'விளையாட்டுக் கூடம்', 'Village Stage': 'ஊர் மேடை', 'Play pit': 'விளையாட்டு மணல்', 'Cricket ground': 'கிரிக்கெட் மைதானம்', 'Sports ground': 'விளையாட்டு மைதானம்', 'Sports Day': 'விளையாட்டு விழா', 'Running track and car track': 'ஓட்டப் பாதை, கார் பாதை', 'Marutha Nayagan Volleyball Ground': 'மருதநாயகம் கைப்பந்து மைதானம்', 'Volleyball ground': 'கைப்பந்து மைதானம்', 'Play area': 'விளையாட்டுப் பகுதி', 'Namma Chowk': 'நம்ம சதுக்கம்', 'Jasmine Garden Cottage': 'மல்லிகைத் தோட்ட இல்லம்', 'Sunset Bench': 'மாலை நேர இருக்கை', 'Rose Corner': 'ரோஜா மூலை', 'Palm Corner': 'தென்னை மூலை', 'Cattle paddock': 'மாட்டுத் தொழுவம்', 'Seaside snacks': 'கடற்கரை சிற்றுண்டி', 'Seaside Snacks': 'கடற்கரை சிற்றுண்டி',
  'THE END OF THE ROAD': 'சாலை இங்கே முடிகிறது', 'Everything you need is right here in Namma Ooru. Why leave?': 'உங்களுக்கு வேண்டியதெல்லாம் நம்ம ஊரிலேயே இருக்கு. ஏன் போகணும்?',
  // bus screen
  KEELAKARAI: 'கீழக்கரை', Ramanathapuram: 'இராமநாதபுரம்', Rameswaram: 'இராமேஸ்வரம்', Mandapam: 'மண்டபம்', RAMNAD: 'இராமநாதபுரம்', RAMESWARAM: 'இராமேஸ்வரம்', MANDAPAM: 'மண்டபம்', KILAKARAI: 'கீழக்கரை', 'SCHOOL BUS': 'பள்ளிப் பேருந்து',
};
Object.assign(TA, {
  'Noor Manzil': 'நூர் மன்சில்', 'Rahmath Illam': 'ரஹ்மத் இல்லம்', 'Al-Amin House': 'அல்-அமீன் ஹவுஸ்', 'Baitul Noor': 'பைத்துல் நூர்', 'Darul Salam': 'தாருஸ்ஸலாம்', Firdous: 'ஃபிர்தௌஸ்', 'Mubarak House': 'முபாரக் ஹவுஸ்', 'Ameena Nilayam': 'ஆமினா நிலையம்', 'Fathima Manzil': 'பாத்திமா மன்சில்', 'Rafiq Villa': 'ரஃபீக் வில்லா', Bismillah: 'பிஸ்மில்லாஹ்', 'Sahina Manzil': 'சஹீனா மன்சில்',
  'Our land': 'எங்கள் நிலம்', 'Sandcastle Spot': 'மணல் கோட்டை இடம்', India: 'இந்தியா', Dubai: 'துபாய்', 'City Union Bank ATM': 'சிட்டி யூனியன் வங்கி ATM', 'Our plot': 'எங்கள் மனை', 'Notice board': 'அறிவிப்புப் பலகை', 'Daily goals': 'இன்றைய வேலைகள்', 'Hall notice board': 'அறிவிப்புப் பலகை', 'Our Shop': 'எங்கள் கடை', 'Our home with the upstairs room': 'எங்கள் வீடு', TOWN: 'நகரம்', 'Fish market': 'மீன் சந்தை', 'Welcome to Namma Ooru': 'நம்ம ஊர் உங்களை வரவேற்கிறது', 'Thank you, come again': 'நன்றி, மீண்டும் வருக',
});
let lang = 'en'; try { lang = localStorage.getItem('namma.lang') === 'ta' ? 'ta' : 'en'; } catch (e) { /* private mode */ }
const PAINT = new Set();
export const boardLang = () => lang;
export const addTamil = (o) => Object.assign(TA, o);
// the words for a board in the chosen language. "Imran's house" and "12 km" style texts are put together from their parts.
export function tr(t) {
  if (lang !== 'ta') return t; if (TA[t]) return TA[t]; let m;
  if ((m = /^(.+)'s house$/.exec(t))) return (NAMES[m[1]] || m[1]) + ' வீடு';
  if ((m = /^(.+?) *· *([\d.]+) km$/.exec(t))) return (TA[m[1]] || m[1]) + ' · ' + m[2] + ' கி.மீ';
  if ((m = /^([\d.]+) km$/.exec(t))) return m[1] + ' கி.மீ';
  if ((m = /^(For sale|Plot for sale) · ([\d,]+)$/.exec(t))) return 'விற்பனைக்கு · ₹' + m[2];
  if ((m = /^(.+)'s home$/.exec(t))) return (NAMES[m[1]] || m[1]) + ' வீடு';
  return t;
}
const NAMES = { Salman: 'சல்மான்', Rafiq: 'ரஃபீக்', Zaid: 'ஜைத்', Nadeem: 'நதீம்', Anwar: 'அன்வர்', Kabir: 'கபீர்', Irfan: 'இர்ஃபான்', Shahid: 'ஷாஹித்', Farzu: 'ஃபர்சு', Imran: 'இம்ரான்', Jira: 'ஜிரா', Yusuf: 'யூசுப்', Fati: 'ஃபாத்தி', Hamza: 'ஹம்சா', Affu: 'அஃபு', Bilal: 'பிலால்' };
// paint(fn): runs now, and again whenever the language changes. fn must redraw its own canvas.
export function paint(fn) { PAINT.add(fn); fn(); return () => PAINT.delete(fn); }
export function setBoardLang(l) { lang = l === 'ta' ? 'ta' : 'en'; try { localStorage.setItem('namma.lang', lang); } catch (e) { /* private mode */ } PAINT.forEach((f) => f()); }
export const FACE = '"Noto Sans Tamil","Tamil Sangam MN",Roboto,"Segoe UI",system-ui,sans-serif';
// the largest letters that fit a w by h space; long names break into two lines when that reads bigger
export function fitText(x, t, cx, cy, w, h, col, { weight = 800, shadow = 0, max = 200 } = {}) {
  const size = (lines) => { let fs = Math.min(max, h / (lines.length * 1.18)); x.font = `${weight} ${fs}px ${FACE}`; const m = Math.max(...lines.map((l) => x.measureText(l).width)); return m > w ? fs * w / m : fs; };
  let best = [t], fs = size(best); const p = t.split(' ');
  for (let i = 1; i < p.length; i++) { const l = [p.slice(0, i).join(' '), p.slice(i).join(' ')], f = size(l); if (f > fs * 1.12) { fs = f; best = l; } }
  x.font = `${weight} ${fs}px ${FACE}`; x.textAlign = 'center'; x.textBaseline = 'middle';
  best.forEach((l, i) => { const y = cy + (i - (best.length - 1) / 2) * fs * 1.16 + fs * 0.04; if (shadow) { x.fillStyle = 'rgba(0,0,0,.45)'; x.fillText(l, cx + shadow, y + shadow * 1.4); } x.fillStyle = col; x.fillText(l, cx, y); });
  return fs;
}

// ---- boards fixed on walls and posts: all of them share one or two big sheets, so they cost almost nothing to draw ----
const SW = 2048, SH = 2048, CW = 512, CH = 128, sheets = []; let quads = [];
function slot() { let s = sheets[sheets.length - 1]; if (!s || s.n >= (SW / CW) * (SH / CH)) { const c = document.createElement('canvas'); c.width = SW; c.height = SH; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; s = { c, x: c.getContext('2d'), t, n: 0, m: new THREE.MeshBasicMaterial({ map: t }) }; sheets.push(s); } const k = s.n++; return { s, x: (k % (SW / CW)) * CW, y: Math.floor(k / (SW / CW)) * CH }; }
// put a board at x,y,z (its middle) facing ry. style: { bg, fg, line, two: second line, both: board seen from behind too }
export function wallBoard(text, x, y, z, ry, w, h, { bg = '#0f4a7a', fg = '#ffffff', line = fg, two = '', both = false } = {}) {
  const k = slot(), use = Math.min(CW, Math.round(CH * w / h)), uh = Math.min(CH, Math.round(CW * h / w)), W = w / h > CW / CH ? CW : use, H = w / h > CW / CH ? uh : CH;
  paint(() => { const q = k.s.x; q.save(); q.translate(k.x, k.y); q.beginPath(); q.rect(0, 0, CW, CH); q.clip(); q.fillStyle = bg; q.fillRect(0, 0, W, H); const g = q.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,255,255,.14)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.22)'); q.fillStyle = g; q.fillRect(0, 0, W, H);
    q.strokeStyle = line; q.globalAlpha = 0.75; q.lineWidth = 4; q.strokeRect(6, 6, W - 12, H - 12); q.globalAlpha = 1;
    const a = tr(text), b = two && tr(two); if (b) { fitText(q, a, W / 2, H * 0.37, W - 40, H * 0.5, fg, { shadow: 2 }); fitText(q, b, W / 2, H * 0.77, W - 60, H * 0.26, line, { weight: 700 }); } else fitText(q, a, W / 2, H / 2, W - 40, H - 26, fg, { shadow: 2 });
    q.restore(); k.s.t.needsUpdate = true; });
  quads.push({ s: k.s, x, y, z, ry, w, h, both, uv: [(k.x + 1) / SW, 1 - (k.y + H - 1) / SH, (k.x + W - 1) / SW, 1 - (k.y + 1) / SH] });
}
// a single board with its own picture, for things that come and go (plots for sale, market, home names)
export function boardMesh(text, w, h, { bg = '#1f4d33', fg = '#fff6dc', line = fg, both = true } = {}) { const c = document.createElement('canvas'), H = 128, W = Math.round(Math.min(1024, H * w / h)); c.width = W; c.height = H; const q = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, side: THREE.FrontSide })); m.userData.live = true; m.userData.text = text;
  m.userData.draw = () => { q.fillStyle = '#1b1b1b'; q.fillRect(0, 0, W, H); q.fillStyle = bg; q.fillRect(5, 5, W - 10, H - 10); q.strokeStyle = line; q.lineWidth = 3; q.strokeRect(13, 13, W - 26, H - 26); fitText(q, tr(m.userData.text), W / 2, H / 2, W - 54, H - 40, fg, { shadow: 2 }); t.needsUpdate = true; };
  const off = paint(m.userData.draw); m.userData.free = () => { off(); t.dispose(); m.material.dispose(); m.geometry.dispose(); };
  if (both) { const b = new THREE.Mesh(m.geometry, m.material); b.rotation.y = Math.PI; b.position.z = -0.02; b.userData.live = true; m.add(b); } return m; }
export function finishBoards(parent, mats) {
  const by = new Map(); quads.forEach((q) => { const key = sheets.indexOf(q.s) + '_' + Math.floor(q.x / 70) + '_' + Math.floor(q.z / 70); if (!by.has(key)) by.set(key, []); by.get(key).push(q); });
  by.forEach((list) => { const p = [], u = [], idx = []; let n = 0;
    list.forEach((q) => [0, 1].forEach((back) => { if (back && !q.both) return; const ry = q.ry + (back ? Math.PI : 0), c = Math.cos(ry), s = Math.sin(ry), o = back ? 0.07 : 0; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { p.push(q.x + c * a * q.w / 2 + s * o, q.y + b * q.h / 2, q.z - s * a * q.w / 2 + c * o); u.push(a < 0 ? q.uv[0] : q.uv[2], b < 0 ? q.uv[1] : q.uv[3]); }); idx.push(n, n + 1, n + 2, n, n + 2, n + 3); n += 4; }));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(idx); g.computeBoundingSphere(); const m = new THREE.Mesh(g, list[0].s.m); m.userData.live = true; parent.add(m); });
  sheets.forEach((s) => { if (mats && !mats.includes(s.m)) mats.push(s.m); }); quads = [];
}
