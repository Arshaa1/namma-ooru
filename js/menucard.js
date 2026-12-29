// The menu card of an eating place: a printed card with a photo of every dish. Tap a dish to see it larger and to order it.
// The pictures (img/food) are our own: every dish was modelled and lit like a studio photo.
import { MENUS, PHOTO, special } from './menus.js?v=278';
const V = '278', LOOK = { siruthai: ['#1f5a34', '#f4c542', '#fffdf2'], hotel: ['#7a1f1c', '#f2c14e', '#fff9ee'], muhasirin: ['#a8331a', '#ffd23f', '#fffaf0'], poohari: ['#5a3a1e', '#e9b44c', '#fdf6e6'] };
const MEAT = /chicken|mutton|fish|prawn|egg|omelette|shawarma|bucket/i, esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const photoOf = (t) => (PHOTO[t] ? 'img/food/' + PHOTO[t] + '.webp?v=' + V : '');
export function createMenuCard({ coins, day }) {
  const el = document.createElement('section'); el.id = 'mcard'; el.className = 'hidden'; document.body.appendChild(el); let cur = null, y0 = 0;
  const mark = (t) => `<i class="vg${MEAT.test(t) ? ' nv' : ''}"></i>`, pic = (t, big) => (photoOf(t) ? `<img ${big ? '' : 'loading="lazy" '}decoding="async" src="${photoOf(t)}" alt="${esc(t)}">` : '');
  const close = () => { el.classList.add('hidden'); cur = null; };
  function open(id, extra, choose) {
    const M = MENUS[id], sp = special(id, day()), parts = Object.keys(M.parts), C = LOOK[id], name = M.t.replace(/^\S+\s/, ''); cur = { id, extra, choose }; el.style.cssText = `--a:${C[0]};--b:${C[1]};--p:${C[2]}`;
    const card = (d, off) => `<button class="mdish" data-t="${esc(d[0])}" data-p="${d[1]}"><span class="mph">${pic(d[0])}${off ? '<em>Today</em>' : ''}</span><span class="mtx">${mark(d[0])}<b>${esc(d[0])}</b><u>${off ? `<s>₹${off}</s> ` : ''}₹${d[1]}</u></span></button>`;
    el.innerHTML = `<div class="mc"><header><h2>${esc(name)}</h2><p>${esc(M.say)}</p><nav><button data-k="t">Today's special</button>${parts.map((k, i) => `<button data-k="${i}">${esc(k)}</button>`).join('')}</nav><footer>${extra.map((x, i) => `<button class="mx" data-x="${i}">${esc(x.label)}</button>`).join('')}<div class="mlow"><span>₹ ${Math.round(coins())}</span></div></footer><button class="mclose" aria-label="Close">✕</button></header><main>
      <h3 id="mp_t">Today's special</h3><div class="mg one">${card(sp, sp[3])}</div>${parts.map((k, i) => `<h3 id="mp_${i}">${esc(k)}</h3><div class="mg">${M.parts[k].map((d) => card(d)).join('')}</div>`).join('')}<p class="mnote"><i class="vg"></i> vegetarian &nbsp; <i class="vg nv"></i> with egg, meat or fish</p></main><div class="mbig hidden"></div></div>`;
    el.classList.remove('hidden'); const main = el.querySelector('main'), nav = [...el.querySelectorAll('nav button')], heads = [...main.querySelectorAll('h3')]; main.scrollTop = y0; y0 = 0;
    const lit = () => { let k = 0; heads.forEach((h, i) => { if (h.offsetTop - main.scrollTop < 60) k = i; }); if (main.scrollTop + main.clientHeight > main.scrollHeight - 4 && main.scrollTop > 0) k = heads.length - 1; nav.forEach((b, i) => { if (b.classList.contains('on') !== (i === k)) { b.classList.toggle('on', i === k); if (i === k) b.parentNode.scrollTo({ left: b.offsetLeft - 40, behavior: 'smooth' }); } }); }; main.onscroll = lit; lit();
    nav.forEach((b, i) => { b.onclick = () => main.scrollTo({ top: heads[i].offsetTop - 6, behavior: 'smooth' }); });
    el.querySelector('.mclose').onclick = close; el.querySelectorAll('.mx').forEach((b) => { b.onclick = () => { const f = extra[+b.dataset.x].fn; close(); f(); }; });
    el.querySelectorAll('.mdish').forEach((b) => { b.onclick = () => { const all = [sp, ...Object.values(M.parts).flat()], d = all.find((q) => q[0] === b.dataset.t && q[1] === +b.dataset.p); choose(M.t, d[0], d[1], d[2], (buttons) => big(d, buttons)); }; });
  }
  function show(html, buttons) { const B = el.querySelector('.mbig'); B.innerHTML = html + '<div class="mbt"></div>'; const box = B.querySelector('.mbt'); buttons.forEach((x) => { const b = document.createElement('button'); b.className = 'btn ' + (x.cls || ''); b.textContent = x.label; b.onclick = () => { if (!x.fn) return B.classList.add('hidden'); y0 = 0; close(); x.fn(); }; box.appendChild(b); }); B.classList.remove('hidden'); }
  function big(d, buttons) { const f = d[2], bits = [f.food ? `Fills you <b>${f.food >= 60 ? 'completely' : f.food >= 35 ? 'very well' : f.food >= 18 ? 'well' : 'a little'}</b>` : '', f.energy ? 'Wakes you up' : '', f.fun >= 5 ? 'A real treat' : ''].filter(Boolean); show(`<div class="mbp">${pic(d[0], 1)}</div><div class="mbi"><h3>${mark(d[0])}${esc(d[0])}</h3><strong>₹${d[1]}</strong><p>${bits.join(' · ')}</p><small>You have ₹${Math.round(coins())}</small></div>`, buttons); }
  return { open, close, el, get on() { return !!cur; } };
}
