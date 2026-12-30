// One clock for both phones: the village lives on India time (UTC+5:30, no summer time), wherever the players are.
const OFF = 5.5 * 3600000;
const at = (t = Date.now()) => new Date(t + OFF);   // read it with the getUTC... functions
export const hourNow = () => { if (window.__hour !== undefined) return window.__hour; const d = at(); return d.getUTCHours() + d.getUTCMinutes() / 60; };
export const dayKey = (t) => window.__day && t === undefined ? window.__day : at(t).toISOString().slice(0, 10);
export const weekday = () => window.__dow ?? at().getUTCDay();   // 0 = Sunday
export const dayNo = () => Math.floor(Date.parse(dayKey()) / 86400000);
export const yearDay = () => { const d = at(); return Math.floor((d - Date.UTC(d.getUTCFullYear(), 0, 0)) / 86400000); };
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
