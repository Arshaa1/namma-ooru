// The link between the two phones (PeerJS / WebRTC), with optional voice. No game server keeps anything.
// The first time one phone makes a short code and the other types it. At that moment they agree on a long secret name for
// the pair and both remember it, so from then on they find each other by themselves whenever both are in the game.
const PREFIX = 'nammaooru-test-', PKEY = 'namma.pair';
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const rnd = (n) => { const a = crypto.getRandomValues(new Uint8Array(n)); let s = ''; for (const v of a) s += ALPHABET[v % ALPHABET.length]; return s; };
export const newCode = () => rnd(5);
const goodId = (s) => typeof s === 'string' && /^[A-Z0-9]{24}$/.test(s);

export class Net {
  constructor({ onHello, onState, onStatus, onEmote, onVoice, onAct, onLook, hello }) {
    this.cb = { onHello, onState, onStatus, onEmote, onVoice, onAct, onLook }; this.mk = hello;
    this.peer = null; this.conn = null; this.code = null; this.isHost = false; this.localStream = null; this.remoteId = null;
    this.gen = 0; this.mode = null; this.timer = 0; this.fails = 0; this.rx = 0; this.live = null;
    try { this.pair = JSON.parse(localStorage.getItem(PKEY) || 'null'); } catch (e) { this.pair = null; } if (this.pair && !goodId(this.pair.id)) this.pair = null;
    setInterval(() => this.beat(), 3000);
    const back = () => { if (document.hidden) return; this.rx = Date.now(); if (this.peer && !this.connected() && (this.mode === 'pair' || this.isHost) && !(this.isHost && !this.peer.disconnected && !this.peer.destroyed)) this.again(300); };
    document.addEventListener('visibilitychange', back); addEventListener('online', back);
    addEventListener('pagehide', () => { if (this.connected()) try { this.conn.send({ t: 'bye' }); } catch (e) {} });   // the other phone knows at once
  }
  status(s) { this.cb.onStatus && this.cb.onStatus(Object.assign({ quiet: this.mode === 'pair' }, s)); }
  connected() { return !!(this.conn && this.conn.open); }
  savePair(p) { this.pair = p; try { p ? localStorage.setItem(PKEY, JSON.stringify(p)) : localStorage.removeItem(PKEY); } catch (e) {} }
  // Free public STUN. A TURN relay can be added here later (see README).
  iceConfig() { return { config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:global.stun.twilio.com:3478' }] } }; }

  host() { this.mode = 'code'; this.code = newCode(); this.was = false; this.open(this.code, true); }
  join(code) { this.mode = 'code'; this.code = code.toUpperCase().replace(/[^A-Z0-9]/g, ''); this.status({ state: 'connecting', code: this.code }); this.open(this.code, false); }
  auto() { if (!this.pair) return false; this.mode = 'pair'; this.fails = 0; this.open(this.pair.id, this.pair.host); return true; }   // both phones know each other
  forget() { this.leave(); this.savePair(null); }
  // look again after a while: soon at first, then less often
  again(ms) { clearTimeout(this.timer); const g = this.gen; this.timer = setTimeout(() => { if (g !== this.gen || this.connected()) return; this.open(this.id, this.isHost); }, ms ?? Math.min(12000, 3000 + 1500 * this.fails++)); }

  open(id, host) {
    clearTimeout(this.timer); this.shut(); const g = ++this.gen; this.id = id; this.isHost = host; if (typeof Peer === 'undefined') return this.status({ state: 'error', message: 'No internet connection' });
    const p = this.peer = host ? new Peer(PREFIX + id, this.iceConfig()) : new Peer(this.iceConfig()), mine = (f) => (...a) => { if (g === this.gen) f(...a); };
    p.on('open', mine(() => { if (host) { this.was = true; this.status({ state: 'waiting', code: this.code }); } else this.dial(); }));
    if (host) p.on('connection', mine((c) => { if (this.connected() && this.mode === 'code') { c.on('open', () => c.close()); return; } this.attach(c); }));
    p.on('call', (call) => { if (this.connected() && call.peer === this.remoteId) this.onCall(call); });
    p.on('error', mine((e) => {
      if (this.connected() && e.type !== 'peer-unavailable') return;
      if (e.type === 'unavailable-id') { if (this.mode === 'code' && !this.was) this.host(); else this.again(6000); return; }   // our own old name is freed after a short while
      if (this.mode === 'pair') return this.again();
      if (host) return this.again(6000); this.status({ state: 'error', message: e.type === 'peer-unavailable' ? 'No game found with this code. Check the code, and that your partner has the game open.' : 'Could not connect. Check the internet and try again.' });
    }));
    p.on('disconnected', mine(() => { setTimeout(mine(() => { if (!p.destroyed && p.disconnected) try { p.reconnect(); } catch (e) { this.again(); } }), 2000); }));
  }
  dial() { const c = this.peer.connect(PREFIX + this.id, { reliable: true }), g = this.gen; if (!c) return this.again(); this.attach(c); setTimeout(() => { if (g !== this.gen || this.connected()) return; if (this.mode === 'pair') this.again(); else this.status({ state: 'error', message: 'The two phones could not reach each other. Try once more, or use another Wi-Fi or mobile data.' }); }, 14000); }

  attach(c) {
    const old = this.conn; this.conn = c; if (old && old !== c) try { old.close(); } catch (e) {}
    const on = () => c === this.conn;
    const ready = () => { if (!on() || this.live === c) return; this.live = c; this.remoteId = c.peer; this.rx = Date.now(); this.fails = 0; const first = this.mode === 'code';
      if (this.isHost && first) { this.savePair({ id: rnd(24), host: true }); c.send({ t: 'pair', id: this.pair.id }); } c.send({ t: 'hello', d: this.mk() });
      this.status({ state: 'connected', first }); if (this.localStream) this.callVoice(); };
    if (c.open) ready(); else c.on('open', ready);
    c.on('data', (m) => { if (!on() || !m) return; this.rx = Date.now(); if (m.t === 'bye') return this.lost(c);
      if (m.t === 'hello') { if (this.pair && m.d && m.d.name && this.pair.name !== m.d.name) this.savePair(Object.assign(this.pair, { name: String(m.d.name).slice(0, 14) })); this.cb.onHello(m.d); }
      else if (m.t === 'pair') { if (!this.isHost && this.mode === 'code' && goodId(m.id)) this.savePair({ id: m.id, host: false, name: this.pair && this.pair.id === m.id ? this.pair.name : undefined }); }
      else if (m.t === 's') this.cb.onState(m);
      else if (m.t === 'e') this.cb.onEmote && this.cb.onEmote(m.d);
      else if (m.t === 'a') this.cb.onAct && this.cb.onAct(m.d);
      else if (m.t === 'l') this.cb.onLook && this.cb.onLook(m.d); });
    c.on('close', () => this.lost(c)); c.on('error', () => this.lost(c));
  }
  lost(c) { if (c !== this.conn) return; const had = this.live === c; this.conn = this.live = null; try { c.close(); } catch (e) {} if (!had) return; this.status({ state: 'lost' });
    if (this.pair) { if (this.mode === 'code' || !this.isHost) { this.mode = 'pair'; this.fails = 0; this.isHost = this.pair.host; this.id = this.pair.id; this.again(this.pair.host ? 300 : 2500); } } }
  // a small sign of life every few seconds, so a phone that went to sleep is noticed and found again
  beat() { const c = this.live; if (!c || c !== this.conn) return; if (c.open) try { c.send({ t: 'p' }); } catch (e) {} if (!document.hidden && Date.now() - this.rx > 16000) this.lost(c); }

  sendState(p) { if (this.connected()) this.conn.send({ t: 's', x: p.x, z: p.z, ry: p.ry, sp: p.sp, y: p.y || 0 }); }
  sendAct(d) { if (this.connected()) this.conn.send({ t: 'a', d }); }
  sendLook(d) { if (this.connected()) this.conn.send({ t: 'l', d }); }
  sendEmote(d) { if (this.connected()) this.conn.send({ t: 'e', d }); }

  callVoice() { if (this.remoteId && this.peer) { const call = this.peer.call(this.remoteId, this.localStream); if (call) call.on('stream', (s) => this.cb.onVoice && this.cb.onVoice(s)); } }
  async enableVoice() { if (!this.localStream) this.localStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); this.callVoice(); return true; }
  muteVoice(muted) { if (this.localStream) this.localStream.getAudioTracks().forEach((t) => (t.enabled = !muted)); }
  onCall(call) { call.answer(this.localStream || undefined); call.on('stream', (s) => this.cb.onVoice && this.cb.onVoice(s)); }
  shut() { const c = this.conn, p = this.peer; this.conn = this.live = this.peer = null; try { c && c.close(); } catch (e) {} try { p && p.destroy(); } catch (e) {} }
  leave() { clearTimeout(this.timer); this.gen++; this.mode = null; this.shut(); }
}
