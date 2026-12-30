import { CLOUD } from './cloud-config.js?v=1001';
// Shared save for two phones, using only Firebase's free web (REST) services: email+password login and the Realtime Database.
// Offline first: the game always saves on the phone; the cloud is a backup (per person) plus one shared "home" for the couple.
// Nothing is ever replaced silently: a newer cloud copy is applied only after asking, and the old local copy is kept in 'namma.life.bak'.
const SHARED = ['houseTier', 'furniture', 'furn2', 'aviary', 'paints', 'nhV', 'plots', 'coop', 'stall', 'produce', 'delivery', 'fund', 'deeds', 'nagar'];
const LS = 'namma.cloud', LST = 'namma.cloud.st';
const AUTH = 'https://identitytoolkit.googleapis.com/v1/accounts:', TOK = 'https://securetoken.googleapis.com/v1/token';

export function createCloud({ life, saveLifeRaw, say, ask, name }) {
  const enabled = !!(CLOUD.apiKey && CLOUD.databaseURL), db = (CLOUD.databaseURL || '').replace(/\/$/, '');
  let ses = null; try { ses = JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) { ses = null; }
  let st = null; try { st = JSON.parse(localStorage.getItem(LST) || 'null'); } catch (e) { st = null; }   // { t: remote stamp last seen/pushed, h: hash of shared data at that time }
  let timer = 0, busy = false, status = '', onStatus = () => {};
  const setStatus = (s) => { status = s; onStatus(s); };
  const sharedData = () => { const o = {}; SHARED.forEach((k) => { if (life[k] !== undefined) o[k] = life[k]; }); return o; };
  const hash = (o) => { const s = JSON.stringify(o); let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; };
  const saveSes = () => localStorage.setItem(LS, JSON.stringify(ses)), saveSt = () => localStorage.setItem(LST, JSON.stringify(st));
  const post = async (url, body, form) => { const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': form ? 'application/x-www-form-urlencoded' : 'application/json' }, body: form ? new URLSearchParams(body).toString() : JSON.stringify(body) }); const j = await r.json(); if (!r.ok) throw new Error((j.error && j.error.message) || 'failed'); return j; };
  const friendly = (m) => ({ EMAIL_NOT_FOUND: 'No account with that email. Use Create account first.', INVALID_PASSWORD: 'Wrong password.', INVALID_LOGIN_CREDENTIALS: 'Wrong email or password.', EMAIL_EXISTS: 'That email already has an account. Use Sign in.', OPERATION_NOT_ALLOWED: 'Creating accounts is switched off. Use Sign in.', 'PERMISSION_DENIED': 'This email is not allowed in the couple rules.' }[String(m).split(' ')[0]] || (/WEAK_PASSWORD/.test(m) ? 'Password needs 6 or more characters.' : String(m)));
  async function token() {
    if (!ses) throw new Error('Not signed in'); if (ses.exp && Date.now() < ses.exp - 60000) return ses.id;
    const j = await post(TOK + '?key=' + CLOUD.apiKey, { grant_type: 'refresh_token', refresh_token: ses.refresh }, true);
    ses.id = j.id_token; ses.refresh = j.refresh_token; ses.exp = Date.now() + (+j.expires_in) * 1000; saveSes(); return ses.id;
  }
  const url = async (p) => db + '/couple/' + p + '.json?auth=' + encodeURIComponent(await token());
  const get = async (p) => { const r = await fetch(await url(p)); if (!r.ok) throw new Error(r.status === 401 ? 'PERMISSION_DENIED' : 'read failed'); return r.json(); };
  const put = async (p, v) => { const r = await fetch(await url(p), { method: 'PUT', body: JSON.stringify(v) }); if (!r.ok) throw new Error(r.status === 401 ? 'PERMISSION_DENIED' : 'write failed'); };

  async function sign(email, password, create) {
    if (!enabled) return say('Cloud save is not set up yet');
    try { setStatus('Signing in...'); const j = await post(AUTH + (create ? 'signUp' : 'signInWithPassword') + '?key=' + CLOUD.apiKey, { email, password, returnSecureToken: true });
      ses = { email: j.email, uid: j.localId, id: j.idToken, refresh: j.refreshToken, exp: Date.now() + (+j.expiresIn) * 1000 }; saveSes(); await first(); say('Cloud save connected');
    } catch (e) { ses = null; localStorage.removeItem(LS); setStatus(friendly(e.message)); say(friendly(e.message), 4500); }
  }
  const signOut = () => { ses = null; st = null; localStorage.removeItem(LS); localStorage.removeItem(LST); setStatus('Signed out. Your game is still saved on this phone.'); };

  // first connection: never overwrite anything without asking
  async function first() {
    setStatus('Checking the cloud...');
    const mine = await get('users/' + ses.uid), home = await get('home');
    if (!home) { await pushHome(true); }
    else if (!st) { await new Promise((res) => ask('Our shared home already exists in the cloud. Load it onto this phone? (Your current home and furniture here are saved as a backup first.)', () => { applyHome(home, false); res(); }, () => { pushHome(true).then(res, res); }, 'Load shared home', 'Keep this phone\'s')); }
    if (!mine) await pushMine(); else if ((mine.t || 0) > life.t + 60000) await new Promise((res) => ask('The cloud has a newer save of YOU (food, coins, clothes...). Restore it onto this phone? A backup of this phone is kept first.', () => { restoreMine(mine); res(); }, res, 'Restore cloud save', 'Keep this phone\'s'));
    else await pushMine();
    schedule(); setStatus('Connected as ' + ses.email + '. Last sync ' + new Date().toLocaleTimeString());
  }
  const backup = () => { try { localStorage.setItem('namma.life.bak', JSON.stringify(life)); } catch (e) {} };
  function restoreMine(m) { backup(); const cur = { t: life.t }; Object.assign(life, m.life || {}); life.t = Math.max(cur.t, m.t || 0); saveLifeLocal(); setTimeout(() => location.reload(), 600); }
  const saveLifeLocal = () => { saveLifeRaw(); };
  async function pushMine() { await put('users/' + ses.uid, { t: Date.now(), email: ses.email, life }); }
  async function pushHome(force) {
    const d = sharedData(), h = hash(d); if (!force && st && st.h === h) return;
    const t = Date.now(); await put('home', { t, by: ses.uid, byName: name(), data: d }); st = { t, h }; saveSt();
  }
  function applyHome(home, notify) { backup(); Object.assign(life, home.data || {}); saveLifeLocal(); st = { t: home.t, h: hash(sharedData()) }; saveSt();
    if (notify) ask((home.byName || 'Your partner') + ' changed our home. Refresh to see it?', () => location.reload(), () => {}, 'Refresh', 'Later'); else setTimeout(() => location.reload(), 600); }
  async function pull() {
    const home = await get('home'); if (!home) return;
    if (st && home.t <= st.t) return;
    const localChanged = st && st.h !== hash(sharedData());
    if (home.by === ses.uid && st) { st.t = home.t; saveSt(); return; }
    if (localChanged) return ask('Both of you changed the home at once. Use ' + (home.byName || 'your partner') + '\'s version? (Yours is backed up on this phone.)', () => applyHome(home, false), () => { pushHome(true); }, 'Use theirs', 'Keep mine');
    applyHome(home, true);
  }
  async function sync(manual) {
    if (!enabled || !ses || busy) return; busy = true;
    try { await pull(); await pushHome(false); await pushMine(); setStatus('Connected as ' + ses.email + '. Last sync ' + new Date().toLocaleTimeString()); if (manual) say('Synced'); }
    catch (e) { setStatus(navigator.onLine ? friendly(e.message) : 'Offline. Will sync when the signal returns.'); } finally { busy = false; }
  }
  function schedule() { if (timer) return; timer = setInterval(() => { if (!document.hidden) sync(false); }, 30000); document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(false); }); window.addEventListener('online', () => sync(false)); }
  let deb = 0; const touch = () => { if (!enabled || !ses) return; clearTimeout(deb); deb = setTimeout(() => sync(false), 12000); };
  if (enabled && ses) { schedule(); setTimeout(() => sync(false), 2500); }
  return { enabled, signedIn: () => !!ses, email: () => ses && ses.email, sign, signOut, sync, touch, status: () => status || (!enabled ? 'Cloud save is not set up yet.' : ses ? 'Connected as ' + ses.email : 'Not signed in. Your game is saved on this phone only.'), onStatus: (f) => { onStatus = f; } };
}
