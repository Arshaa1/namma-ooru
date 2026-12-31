// One clock for both phones. The village has its own fast day; the calendar (festivals, birthdays) stays the real one in India (UTC+5:30).
// ======================================================================
// HOW LONG IS ONE VILLAGE DAY? Change only this number: real minutes for one full day.
//   20 = a day in 20 minutes · 40 = a day in 40 minutes · 0 = the real clock in India, as in version 306
// 60 is the longest that still feels like a game day; below 5 the evening is over too quickly.
export const DAY_MINUTES = 20;
// ======================================================================
// How the day is divided: [from hour, to hour, parts of 20]. Early morning 3, day 8, evening 3, night 6.
const PARTS = [[5, 8, 3], [8, 17, 8], [17, 20, 3], [20, 29, 6]];
const OFF = 5.5 * 3600000, FAST = DAY_MINUTES > 0, REAL_DAY = 86400000;
export const DAY_MS = FAST ? DAY_MINUTES * 60000 : REAL_DAY, HOUR_MS = DAY_MS / 24;   // one village day, one village hour, in real milliseconds
const at = (t = Date.now()) => new Date(t + OFF);   // read it with the getUTC... functions
// the share of the day (0..1, counted from 5 in the morning) at a village hour, and the way back
const shareAt = (h) => { if (h < 5) h += 24; let s = 0; for (const [a, b, m] of PARTS) { if (h < b) return (s + m * (h - a) / (b - a)) / 20; s += m; } return 1; };
const hourAt = (u) => { let s = u * 20; for (const [a, b, m] of PARTS) { if (s < m) return a + (b - a) * s / m; s -= m; } return 29; };
const MID = shareAt(0) * DAY_MS;   // a new village day begins at midnight
const nth = (t) => Math.floor((t - MID) / DAY_MS);   // which village day it is. The same on both phones, because both count from the real time
// the village's own calendar in milliseconds: it runs smoothly, 24 village hours for every village day. For the moon and the weather
export const villageMs = (t = Date.now()) => { if (!FAST) return t; const n = nth(t), h = hourAt((((t % DAY_MS) + DAY_MS) % DAY_MS) / DAY_MS) % 24; return n * REAL_DAY + h * 3600000 - OFF; };
export const hourNow = () => { if (window.__hour !== undefined) return window.__hour; if (FAST) return hourAt((Date.now() % DAY_MS) / DAY_MS) % 24; const d = at(); return d.getUTCHours() + d.getUTCMinutes() / 60; };
// real seconds since the clock last showed this hour
export const secsSince = (h) => { const n = hourNow(); if (!FAST) return ((n - h + 24) % 24) * 3600; return ((shareAt(n) - shareAt(h) + 1) % 1) * DAY_MS / 1000; };
// the real date in India: festivals, birthdays, the diary
export const dateKey = (t) => window.__day && t === undefined ? window.__day.slice(0, 10) : at(t).toISOString().slice(0, 10);
// the name of a village day, for everything that is there once a day: the real date and time at which that day began. It sorts like a date, and older saves and older versions can read it
const keyOf = (n) => FAST ? at(n * DAY_MS + MID).toISOString().slice(0, 16) : new Date(n * REAL_DAY).toISOString().slice(0, 10);
export const dayKey = (t) => window.__day && t === undefined ? window.__day : FAST ? keyOf(nth(t ?? Date.now())) : dateKey(t);
export const dayNum = (key) => key.length > 10 && FAST ? Math.round((Date.parse(key + ':00Z') - OFF - MID) / DAY_MS) : Math.floor(Date.parse(key.slice(0, 10)) / REAL_DAY);
export const dayNo = () => dayNum(dayKey());
export const dayShift = (k) => keyOf(dayNo() + k);   // the day after (1) or before (-1)
export const weekday = () => window.__dow ?? (FAST ? (nth(Date.now()) + 4) % 7 : at().getUTCDay());   // 0 = Sunday
export const yearDay = () => { if (FAST) return nth(Date.now()) % 365; const d = at(); return Math.floor((d - Date.UTC(d.getUTCFullYear(), 0, 0)) / REAL_DAY); };
export function clockText() { const h = hourNow(), H = Math.floor(h), m = Math.floor((h - H) * 60 + 1e-6); return ((H % 12) || 12) + ':' + String(m).padStart(2, '0') + (H < 12 ? ' am' : ' pm'); }
export const hourText = (h) => { const H = Math.floor(h), m = Math.round((h - H) * 60); return ((H % 12) || 12) + (m ? ':' + String(m).padStart(2, '0') : '') + (H % 24 < 12 ? ' am' : ' pm'); };

// opening hours: [opens, closes, days closed]. 26 means 2 am of the next day. Anything not listed is always open. Everybody who sells or cooks stays open late: the two of us play after work, in the evening and at night.
export const HOURS = {
  bank: [10, 23, [0]], post: [9, 24.5], hotel: [6, 26], poohari: [5, 26], arRahman: [8, 25.5], friendz: [8, 25.5], alMadina: [9, 25], meenavar: [4, 26],
  staar: [8, 25.5], akheel: [0, 24], library: [9, 25], rifa: [10, 25.5], muhasirin: [11, 26.5], siruthai: [6, 26.5], aqsa: [7, 25.5], bsnl: [10, 24.5], nanban: [0, 24], sabari: [6, 25.5], azar: [6, 25.5], akFatima: [10, 25.5],
  gallery: [9, 25], girls: [9, 16, [0, 6]], clinic: [0, 24], schoolp: [9, 16, [0, 6]], s_store: [0, 24],
};
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export function openInfo(id) {
  const H = HOURS[id]; if (!H) return { open: true }; const h = hourNow(), d = weekday(), off = H[2] || [];
  if (!off.includes(d) && h >= H[0] && h < H[1]) return { open: true, until: H[1] };
  if (H[1] > 24 && h < H[1] - 24 && !off.includes((d + 6) % 7)) return { open: true, until: H[1] };   // still open since yesterday evening
  let k = !off.includes(d) && h < H[0] ? 0 : 1; while (off.includes((d + k) % 7)) k++;
  return { open: false, next: (k === 0 ? 'today' : k === 1 ? 'tomorrow' : 'on ' + DAYS[(d + k) % 7]) + ' at ' + hourText(H[0]) };
}
