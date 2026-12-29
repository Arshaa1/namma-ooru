// The radio in every vehicle. A song or two come with the game; the others are chosen by each player from the songs on their own phone.
// Those stay in this phone's own storage (IndexedDB). They are never uploaded, never sent to the partner and never part of a save.
export const MAX = 6, BIG = 30 * 1024 * 1024;
export const BUILT = [];
const okFile = (f) => /^audio\//.test(f.type) || /\.(mp3|m4a|aac|ogg|oga|opus|wav|flac)$/i.test(f.name);
const nice = (n) => String(n).replace(/\.[a-z0-9]{2,4}$/i, '').replace(/_+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'Song';
// ---- the shelf on this phone ----
let dbp = null; const db = () => dbp || (dbp = new Promise((res, rej) => { const r = indexedDB.open('namma-songs', 1); r.onupgradeneeded = () => r.result.createObjectStore('songs', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }).catch((e) => { dbp = null; throw e; }));
const tx = (mode, fn) => db().then((d) => new Promise((res, rej) => { const t = d.transaction('songs', mode), q = fn(t.objectStore('songs')); t.oncomplete = () => res(q && q.result); t.onerror = t.onabort = () => rej(t.error || new Error('storage')); }));

export function createRadio(c) {
  const btn = c.$('fmBtn'), S = Object.assign({ on: false, id: '' }, (() => { try { return JSON.parse(localStorage.getItem('namma.fm') || '{}'); } catch (e) { return {}; } })());
  let own = [], ride = false, url = '', cur = '', node = null, gain = null, view = null, bad = 0, busy = false, token = 0;
  const el = new Audio(); el.preload = 'auto'; el.setAttribute('playsinline', '');
  const keep = () => { try { localStorage.setItem('namma.fm', JSON.stringify(S)); } catch (e) {} };
  const list = () => [...BUILT, ...own], song = () => list().find((q) => q.id === S.id) || list()[0];
  // only names are kept in memory; the sound itself is read when it is played
  const ready = tx('readonly', (o) => o.getAll()).then((a) => { own = a.sort((p, q) => p.t - q.t).map(({ id, n }) => ({ id, n })); draw(); }).catch(() => {});
  function wire() { const x = c.ctx(); if (!x || node) return; try { node = x.createMediaElementSource(el); gain = x.createGain(); gain.gain.value = 0; node.connect(gain); gain.connect(x.destination); } catch (e) { node = null; } }
  async function load(q) { if (cur === q.id && el.src) return true; const my = ++token; let u = q.f; if (!u) { const r = await tx('readonly', (o) => o.get(q.id)); if (!r) throw new Error('gone'); if (my !== token) return false; u = URL.createObjectURL(new Blob([r.data], { type: r.type || 'audio/mpeg' })); } else if (my !== token) return false; if (url) URL.revokeObjectURL(url); url = q.f ? '' : u; el.src = u; cur = q.id; return true; }
  const want = () => S.on && ride && !document.hidden && !!song();
  async function go() { if (!want()) { el.pause(); return draw(); } wire(); const q = song(); S.id = q.id; keep(); draw(); try { if (await load(q) && want()) await el.play(); } catch (e) { if (e && e.name === 'NotAllowedError') { S.on = false; keep(); } else if (e && e.name !== 'AbortError') skip(); } draw(); }
  function skip() { if (++bad >= Math.max(1, list().length)) { bad = 0; S.on = false; keep(); c.say('This song cannot be played on this phone.', 3500); return draw(); } step(1); }
  function step(d) { const a = list(); if (!a.length) return; const i = Math.max(0, a.findIndex((q) => q.id === S.id)); S.id = a[(i + d + a.length) % a.length].id; if (a.length === 1) el.currentTime = 0; S.on = true; go(); }
  el.onended = () => { bad = 0; step(1); }; el.onplaying = () => { bad = 0; draw(); }; el.onpause = draw; el.onerror = () => { if (cur && want()) { cur = ''; skip(); } };
  document.addEventListener('visibilitychange', go);
  // a file is tried first, so nobody keeps a song the phone cannot play
  const test = (f) => new Promise((res) => { const a = new Audio(), u = URL.createObjectURL(f), end = (v) => { clearTimeout(t); a.removeAttribute('src'); URL.revokeObjectURL(u); res(v); }, t = setTimeout(() => end(false), 8000); a.preload = 'metadata'; a.onloadedmetadata = () => end(true); a.onerror = () => end(false); a.src = u; });
  async function add(files) {
    if (busy) return; busy = true; draw(); await ready; let n = 0, first = '', why = '';
    for (const f of [...files]) { if (own.length >= MAX) { why = 'There is room for ' + MAX + ' songs. Remove one to add another.'; break; } if (!okFile(f)) { why = '“' + nice(f.name) + '” is not a song file.'; continue; } if (f.size > BIG) { why = '“' + nice(f.name) + '” is too big.'; continue; } if (!await test(f)) { why = '“' + nice(f.name) + '” cannot be played on this phone.'; continue; }
      const id = 'm' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), r = { id, n: nice(f.name), type: f.type || 'audio/mpeg', t: Date.now() + n }; if (own.some((q) => q.n === r.n)) { why = '“' + r.n + '” is already here.'; continue; }
      try { r.data = await f.arrayBuffer(); await tx('readwrite', (o) => o.put(r)); own.push({ id, n: r.n }); first = first || id; n++; } catch (e) { why = 'The phone has no more room for songs.'; break; } }
    busy = false; if (n) { try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {} S.id = first; S.on = true; go(); } c.say(why || (n > 1 ? n + ' songs are in your radio now' : 'The song is in your radio now'), 4000); draw();
  }
  async function remove(id) { const playing = S.id === id; try { await tx('readwrite', (o) => o.delete(id)); } catch (e) { return c.say('That did not work. Please try again.', 3000); } own = own.filter((q) => q.id !== id); if (playing) { el.pause(); cur = ''; S.id = ''; if (list().length) go(); else { S.on = false; keep(); } } draw(); }
  const mk = (t, cls, txt, p) => { const e = document.createElement(t); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; if (p) p.appendChild(e); return e; };
  function close() { if (view) { view.remove(); view = null; } }
  function open() { if (view) return close(); view = mk('section'); view.id = 'fm'; view.setAttribute('aria-label', 'Radio'); document.body.appendChild(view); draw(); }
  function draw() {
    const on = S.on && !el.paused; btn.classList.toggle('on', on); if (!view) return; const q = song(), sc = view.querySelector('.fl'), top = sc ? sc.scrollTop : 0; view.replaceChildren();
    const h = mk('div', 'ft', undefined, view), w = mk('div', 'fw' + (on ? ' on' : ''), undefined, h); for (let i = 0; i < 5; i++) mk('i', '', undefined, w); const nm = mk('div', 'fn', undefined, h); mk('b', '', q ? q.n : 'No song yet', nm); mk('span', '', q ? (q.by ? q.by : 'From your phone') : 'Add songs from your phone', nm); mk('button', 'btn', 'Close', h).onclick = close;
    const p = mk('div', 'fc', undefined, view), b = (t, cls, fn) => { const e = mk('button', 'btn ' + cls, t, p); e.onclick = fn; e.disabled = !q; }; b('Previous', '', () => step(-1)); b(on ? 'Pause' : 'Play', 'primary', () => { S.on = !on; keep(); go(); }); b('Next', '', () => step(1));
    const l = mk('div', 'fl', undefined, view); list().forEach((s) => { const r = mk('div', 'fr' + (q && s.id === q.id ? ' on' : ''), undefined, l), a = mk('button', 'fs', undefined, r); mk('span', '', s.n, a); if (s.by) mk('small', '', s.by, a); a.onclick = () => { S.id = s.id; S.on = true; go(); }; if (!s.by) { const x = mk('button', 'fx', 'Remove', r); x.setAttribute('aria-label', 'Remove ' + s.n); x.onclick = () => { if (x.dataset.sure) return remove(s.id); x.dataset.sure = 1; x.textContent = 'Sure?'; setTimeout(() => { if (x.isConnected) { delete x.dataset.sure; x.textContent = 'Remove'; } }, 3000); }; } }); l.scrollTop = top;
    const lab = mk('label', 'btn fa' + (own.length >= MAX || busy ? ' off' : ''), busy ? 'Adding…' : 'Add songs from my phone (' + own.length + ' of ' + MAX + ')', view), inp = mk('input', '', undefined, lab); inp.type = 'file'; inp.accept = 'audio/*,.mp3,.m4a,.aac,.ogg,.opus,.wav,.flac'; inp.multiple = true; inp.disabled = own.length >= MAX || busy; inp.onchange = () => { if (inp.files.length) add(inp.files); };
    mk('p', '', 'Your songs stay only on this phone.', view);
  }
  btn.onclick = open;
  // every frame: are we in a vehicle, how loud may it be (it bows to the azan and to the volume settings)
  function update(dt, r, quiet) {
    if (r !== ride) { ride = r; btn.classList.toggle('hidden', !r); document.body.classList.toggle('riding', r); if (!r) close(); go(); }
    if (gain) { const v = c.volume() * (1 - Math.min(1, (quiet || 0) * 4)) * (ride && S.on ? 0.75 : 0); gain.gain.value += (v - gain.gain.value) * Math.min(1, dt * 4); } else if (!el.paused) { try { el.volume = Math.min(1, c.volume() * 0.75) * (1 - Math.min(1, (quiet || 0) * 4)); } catch (e) {} }
    return playing();
  }
  const playing = () => ride && S.on && !el.paused;
  return { update, open, close, add, remove, step, playing, list, state: () => ({ ...S, ride, paused: el.paused, t: el.currentTime, gain: gain ? +gain.gain.value.toFixed(2) : -1, cur }) };
}
