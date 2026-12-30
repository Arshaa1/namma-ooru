// Board games for two. Each game is a pure state machine: play(mv, side) -> true if applied.
// side 0 = inviter (X / red / white), side 1 = guest.
const el = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; };

class TicTacToe {
  constructor() { this.b = Array(9).fill(null); this.turn = 0; this.winner = null; this.names = ['X', 'O']; }
  play(i, side) {
    if (this.winner !== null || side !== this.turn || this.b[i]) return false; this.b[i] = side;
    const L = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    if (L.some(l => l.every(k => this.b[k] === side))) this.winner = side; else if (this.b.every(v => v !== null)) this.winner = 'draw'; else this.turn = 1 - side; return true;
  }
  render(root, click) { root.className = 'board ttt'; root.innerHTML = ''; this.b.forEach((v, i) => { const c = el('button', 'cell', v === null ? '' : v === 0 ? 'X' : 'O'); if (v === 0) c.style.color = '#d8433b'; if (v === 1) c.style.color = '#2f6bd8'; c.onclick = () => click(i); root.appendChild(c); }); }
}

class Connect4 {
  constructor() { this.g = Array.from({ length: 6 }, () => Array(7).fill(null)); this.turn = 0; this.winner = null; this.names = ['Red', 'Yellow']; }
  play(col, side) {
    if (this.winner !== null || side !== this.turn || col < 0 || col > 6) return false;
    let r = 5; while (r >= 0 && this.g[r][col] !== null) r--; if (r < 0) return false; this.g[r][col] = side;
    const D = [[0,1],[1,0],[1,1],[1,-1]], at = (y, x) => (y >= 0 && y < 6 && x >= 0 && x < 7) ? this.g[y][x] : null;
    const win = D.some(([dy, dx]) => { let n = 1; for (const s of [1, -1]) { let y = r + dy * s, x = col + dx * s; while (at(y, x) === side) { n++; y += dy * s; x += dx * s; } } return n >= 4; });
    if (win) this.winner = side; else if (this.g[0].every(v => v !== null)) this.winner = 'draw'; else this.turn = 1 - side; return true;
  }
  render(root, click) {
    root.className = 'board c4'; root.innerHTML = '';
    for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) { const v = this.g[r][c]; const cell = el('button', 'c4cell'); const d = el('div', 'disc'); d.style.background = v === null ? '#12306b' : v === 0 ? '#e0453d' : '#f3c623'; cell.appendChild(d); cell.onclick = () => click(c); root.appendChild(cell); }
  }
}

// Pallanguzhi (the Tamil mancala): sow seeds round the pits, capture, and win extra turns. side 0 plays pits 0-5, side 1 plays 7-12, stores are 6 and 13.
class Pallanguzhi {
  constructor() { this.b = [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0]; this.turn = 0; this.winner = null; this.names = ['South', 'North']; }
  legal(side) { const o = side ? 7 : 0, r = []; for (let i = o; i < o + 6; i++) if (this.b[i] > 0) r.push(i); return r; }
  play(i, side) {
    if (this.winner !== null || side !== this.turn || !this.legal(side).includes(i)) return false;
    const b = this.b, own = side ? 13 : 6, skip = side ? 6 : 13; let n = b[i], p = i; b[i] = 0;
    while (n > 0) { p = (p + 1) % 14; if (p === skip) continue; b[p]++; n--; }
    const mine = (q) => side ? q >= 7 && q <= 12 : q >= 0 && q <= 5;
    if (mine(p) && b[p] === 1 && b[12 - p] > 0) { b[own] += b[12 - p] + 1; b[12 - p] = 0; b[p] = 0; }
    if (this.legal(0).length === 0 || this.legal(1).length === 0) { for (let q = 0; q < 6; q++) { b[6] += b[q]; b[q] = 0; } for (let q = 7; q < 13; q++) { b[13] += b[q]; b[q] = 0; } this.winner = b[6] === b[13] ? 'draw' : b[6] > b[13] ? 0 : 1; }
    else if (p !== own) this.turn = 1 - side;
    return true;
  }
  status() { return 'South ' + this.b[6] + ' · North ' + this.b[13]; }
  render(root, click) {
    root.className = 'board'; root.innerHTML = ''; root.style.cssText = 'display:grid;grid-template-columns:repeat(8,1fr);gap:6px;background:#7a4a2a;padding:10px;border-radius:14px;width:min(520px,92vw);min-width:330px';
    const store = (n, name, row) => { const d = el('div', '', n + ''); d.style.cssText = 'grid-row:1/3;grid-column:' + row + ';display:flex;align-items:center;justify-content:center;background:#4a2a14;color:#ffe9b8;border-radius:30px;font:700 22px system-ui;min-height:90px'; d.title = name; return d; };
    root.appendChild(store(this.b[13], 'North store', 1));
    const pit = (i, r, c) => { const v = this.b[i], bt = el('button', '', v === 0 ? '' : v + ''); bt.style.cssText = 'grid-row:' + r + ';grid-column:' + c + ';height:46px;border-radius:50%;border:0;background:' + (v ? '#e9c27a' : '#a8774a') + ';color:#3a2410;font:800 20px system-ui'; bt.onclick = () => click(i); return bt; };
    for (let k = 0; k < 6; k++) root.appendChild(pit(12 - k, 1, 2 + k));
    for (let k = 0; k < 6; k++) root.appendChild(pit(k, 2, 2 + k));
    root.appendChild(store(this.b[6], 'South store', 8));
  }
}
function palBest(game, side, sk) {
  const L = game.legal(side); let best = L[0], bs = -1e9;
  for (const m of L) { const c = new Pallanguzhi(); c.b = game.b.slice(); c.turn = side; const before = c.b[side ? 13 : 6]; c.play(m, side); let sc = c.b[side ? 13 : 6] - before; if (c.turn === side && c.winner === null) sc += 3; sc += Math.random() * (1.5 - sk); if (sc > bs) { bs = sc; best = m; } }
  return Math.random() < 0.25 + sk * 0.75 ? best : L[Math.floor(Math.random() * L.length)];
}

const LPATH = [[1,6],[2,6],[3,6],[4,6],[5,6],[6,5],[6,4],[6,3],[6,2],[6,1],[6,0],[7,0],[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[9,6],[10,6],[11,6],[12,6],[13,6],[14,6],[14,7],[14,8],[13,8],[12,8],[11,8],[10,8],[9,8],[8,9],[8,10],[8,11],[8,12],[8,13],[8,14],[7,14],[6,14],[6,13],[6,12],[6,11],[6,10],[6,9],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8],[0,7],[0,6]];
const LSTART = [0, 26], LSAFE = new Set([0, 26, 8, 21, 34, 47, 13, 39]);
const LCOL = [[1,7],[2,7],[3,7],[4,7],[5,7]], LCOL1 = [[13,7],[12,7],[11,7],[10,7],[9,7]];
const LBASE = [[[2,2],[4,2],[2,4],[4,4]], [[10,10],[12,10],[10,12],[12,12]]];
const LHOME = [[6,7],[8,7]];

class Ludo {
  constructor() { this.tok = [[-1,-1,-1,-1], [-1,-1,-1,-1]]; this.turn = 0; this.winner = null; this.names = ['Red', 'Yellow']; this.pending = null; this.last = null; }
  gidx(side, p) { return (LSTART[side] + p) % 52; }
  legal(side, roll) { const out = []; this.tok[side].forEach((p, t) => { if (p === 56) return; if (p === -1) { if (roll === 6) out.push(t); } else if (p + roll <= 56) out.push(t); }); return out; }
  play(mv, side) {
    if (this.winner !== null || side !== this.turn || !(mv.roll >= 1 && mv.roll <= 6)) return false; const lg = this.legal(side, mv.roll); this.pending = null;
    if (mv.tok === -1) { if (lg.length) return false; this.last = { side, roll: mv.roll, note: 'no move' }; this.turn = 1 - side; return true; }
    if (!lg.includes(mv.tok)) return false; let p = this.tok[side][mv.tok]; p = p === -1 ? 0 : p + mv.roll; this.tok[side][mv.tok] = p; let extra = mv.roll === 6, note = '';
    if (p <= 50) { const gi = this.gidx(side, p); if (!LSAFE.has(gi)) this.tok[1 - side].forEach((q, t) => { if (q >= 0 && q <= 50 && this.gidx(1 - side, q) === gi) { this.tok[1 - side][t] = -1; extra = true; note = 'captured!'; } }); }
    if (p === 56) { extra = true; note = 'home!'; }
    this.last = { side, roll: mv.roll, note };
    if (this.tok[side].every(v => v === 56)) this.winner = side; else this.turn = extra ? side : 1 - side; return true;
  }
  cell(side, t) { const p = this.tok[side][t]; if (p === -1) return LBASE[side][t]; if (p <= 50) return LPATH[this.gidx(side, p)]; if (p === 56) return LHOME[side]; return (side ? LCOL1 : LCOL)[p - 51]; }
  render(root, click, me, hot) {
    root.className = 'board ludo'; root.innerHTML = ''; const NS = 'http://www.w3.org/2000/svg', sv = document.createElementNS(NS, 'svg'); sv.setAttribute('viewBox', '0 0 15 15'); sv.setAttribute('class', 'ludosvg');
    const r = (c, rw, w, h, fill, stroke) => { const e = document.createElementNS(NS, 'rect'); e.setAttribute('x', c); e.setAttribute('y', rw); e.setAttribute('width', w); e.setAttribute('height', h); e.setAttribute('fill', fill); if (stroke) { e.setAttribute('stroke', stroke); e.setAttribute('stroke-width', 0.04); } sv.appendChild(e); return e; };
    r(0, 0, 15, 15, '#fffaf0'); r(0, 0, 6, 6, '#f6b9b3'); r(9, 9, 6, 6, '#f8e08a'); r(9, 0, 6, 6, '#e6efe0'); r(0, 9, 6, 6, '#e6efe0');
    LPATH.forEach(([c, rw], i) => r(c, rw, 1, 1, i === 0 ? '#e0453d' : i === 26 ? '#f3c623' : '#fff', '#8a7a5a'));
    LCOL.forEach(([c, rw]) => r(c, rw, 1, 1, '#f08a84', '#8a7a5a')); LCOL1.forEach(([c, rw]) => r(c, rw, 1, 1, '#f5d96a', '#8a7a5a'));
    r(6, 7, 1, 1, '#e0453d', '#8a7a5a'); r(8, 7, 1, 1, '#f3c623', '#8a7a5a'); r(7, 7, 1, 1, '#dcd3bd', '#8a7a5a');
    LSAFE.forEach(i => { if (i === 0 || i === 26) return; const [c, rw] = LPATH[i]; const t = document.createElementNS(NS, 'text'); t.setAttribute('x', c + 0.5); t.setAttribute('y', rw + 0.75); t.setAttribute('font-size', 0.8); t.setAttribute('text-anchor', 'middle'); t.setAttribute('fill', '#c9a227'); t.textContent = '★'; sv.appendChild(t); });
    const canAct = this.winner === null && (hot || me === this.turn); const lg = this.pending ? this.legal(this.turn, this.pending) : [];
    const cnt = {}; for (const s of [0, 1]) for (let t = 0; t < 4; t++) { const [c, rw] = this.cell(s, t), k = c + ',' + rw; cnt[k] = (cnt[k] || 0) + 1; const off = (cnt[k] - 1) * 0.18;
      const e = document.createElementNS(NS, 'circle'); e.setAttribute('cx', c + 0.5 + off); e.setAttribute('cy', rw + 0.5 - off); e.setAttribute('r', 0.38); e.setAttribute('fill', s ? '#f3c623' : '#e0453d'); e.setAttribute('stroke', s === this.turn && lg.includes(t) && s === this.turn ? '#111' : '#fff'); e.setAttribute('stroke-width', lg.includes(t) && s === this.turn ? 0.14 : 0.07);
      if (lg.includes(t) && s === this.turn && canAct) { e.setAttribute('class', 'pulse'); e.style.cursor = 'pointer'; e.addEventListener('click', () => { const roll = this.pending; this.pending = null; click({ roll, tok: t }); }); sv.appendChild(e); const hit = e.cloneNode(); hit.setAttribute('r', 0.7); hit.setAttribute('fill', 'transparent'); hit.setAttribute('stroke', 'none'); hit.addEventListener('click', () => { const roll = this.pending; this.pending = null; click({ roll, tok: t }); }); sv.appendChild(hit); } else sv.appendChild(e); }
    root.appendChild(sv);
    const die = el('button', 'rollbtn', this.winner !== null ? 'Game over' : this.pending ? 'Rolled ' + this.pending + (lg.length > 1 ? ' · tap a glowing token' : lg.length ? '' : ' · no move') : canAct ? '🎲 Roll' + (this.last ? ' · last ' + this.last.roll + (this.last.note ? ' ' + this.last.note : '') : '') : 'Waiting...' + (this.last ? ' (last ' + this.last.roll + (this.last.note ? ' ' + this.last.note : '') + ')' : ''));
    die.disabled = !canAct || !!this.pending;
    die.onclick = () => { const roll = 1 + Math.floor(Math.random() * 6); this.pending = roll; const l = this.legal(this.turn, roll); this.render(root, click, me, hot);
      if (!l.length) setTimeout(() => { if (this.pending === roll) { this.pending = null; click({ roll, tok: -1 }); } }, 1100); else if (l.length === 1) setTimeout(() => { if (this.pending === roll) { this.pending = null; click({ roll, tok: l[0] }); } }, 700); };
    root.appendChild(die);
  }
}


// ---------- computer opponents (used in the Games Hall). skill 0..1: how often it plays its best ----------
const TT_L = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function tttBest(b, side) {
  const win = (bb, s) => TT_L.some(l => l.every(k => bb[k] === s)); const free = b.map((v, i) => v === null ? i : -1).filter(i => i >= 0);
  const mm = (bb, s) => { if (win(bb, 1)) return 1; if (win(bb, 0)) return -1; const f = bb.map((v, i) => v === null ? i : -1).filter(i => i >= 0); if (!f.length) return 0;
    let best = s === 1 ? -2 : 2; for (const i of f) { bb[i] = s; const v = mm(bb, 1 - s); bb[i] = null; best = s === 1 ? Math.max(best, v) : Math.min(best, v); } return best; };
  let bestV = -2, moves = []; for (const i of free) { b[i] = 1; const v = mm(b, 0); b[i] = null; if (v > bestV) { bestV = v; moves = [i]; } else if (v === bestV) moves.push(i); } return moves[Math.floor(Math.random() * moves.length)];
}
function c4Moves(g) { const out = []; for (let c = 0; c < 7; c++) if (g[0][c] === null) out.push(c); return out; }
function c4Drop(g, c, s) { let r = 5; while (r >= 0 && g[r][c] !== null) r--; g[r][c] = s; return r; }
function c4Win(g, r, c, s) { const D = [[0,1],[1,0],[1,1],[1,-1]], at = (y, x) => (y >= 0 && y < 6 && x >= 0 && x < 7) ? g[y][x] : null; return D.some(([dy, dx]) => { let n = 1; for (const k of [1, -1]) { let y = r + dy * k, x = c + dx * k; while (at(y, x) === s) { n++; y += dy * k; x += dx * k; } } return n >= 4; }); }
function c4Eval(g) { let sc = 0; for (let r = 0; r < 6; r++) { if (g[r][3] === 1) sc += 3; else if (g[r][3] === 0) sc -= 3; }
  const W = (cells) => { const a = cells.filter(v => v === 1).length, h = cells.filter(v => v === 0).length; if (a && !h) sc += a * a; if (h && !a) sc -= h * h; };
  for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) { for (const [dy, dx] of [[0,1],[1,0],[1,1],[1,-1]]) { const cells = []; for (let k = 0; k < 4; k++) { const y = r + dy * k, x = c + dx * k; if (y < 0 || y > 5 || x < 0 || x > 6) { cells.length = 0; break; } cells.push(g[y][x]); } if (cells.length === 4) W(cells); } } return sc; }
function c4Best(g0, depth) {
  const g = g0.map(r => r.slice()); const order = [3, 2, 4, 1, 5, 0, 6];
  const search = (d, s, a, b) => { const mv = order.filter(c => g[0][c] === null); if (!mv.length) return 0; if (d === 0) return c4Eval(g);
    let best = s === 1 ? -1e9 : 1e9; for (const c of mv) { const r = c4Drop(g, c, s); let v; if (c4Win(g, r, c, s)) v = (s === 1 ? 1 : -1) * (1000 + d); else v = search(d - 1, 1 - s, a, b); g[r][c] = null;
      if (s === 1) { best = Math.max(best, v); a = Math.max(a, v); } else { best = Math.min(best, v); b = Math.min(b, v); } if (a >= b) break; } return best; };
  let bestV = -1e9, pick = []; for (const c of order.filter(c => g[0][c] === null)) { const r = c4Drop(g, c, 1); let v = c4Win(g, r, c, 1) ? 1e6 : search(depth - 1, 0, -1e9, 1e9); g[r][c] = null; if (v > bestV) { bestV = v; pick = [c]; } else if (v === bestV) pick.push(c); } return pick[Math.floor(Math.random() * pick.length)];
}
function ludoPick(game, roll, skill) {
  const lg = game.legal(1, roll); if (!lg.length) return -1; if (Math.random() > skill) return lg[Math.floor(Math.random() * lg.length)];
  let best = lg[0], bs = -1e9; for (const t of lg) { const p = game.tok[1][t], np = p === -1 ? 0 : p + roll; let s = np * 0.1; if (p === -1) s += 6; if (np === 56) s += 8;
    if (np <= 50) { const gi = game.gidx(1, np); if (!LSAFE.has(gi)) { if (game.tok[0].some(q => q >= 0 && q <= 50 && game.gidx(0, q) === gi)) s += 9; } else s += 1.5; }
    if (p >= 0 && p <= 50 && !LSAFE.has(game.gidx(1, p)) && game.tok[0].some(q => q >= 0 && q <= 50 && ((game.gidx(0, q) + 6) % 52 >= game.gidx(1, p)) && game.gidx(0, q) < game.gidx(1, p) && game.gidx(1, p) - game.gidx(0, q) <= 6)) s += 3;
    if (s > bs) { bs = s; best = t; } } return best;
}
export const GAMES = {
  ttt: { name: 'Tic-tac-toe', make: () => new TicTacToe() },
  c4: { name: 'Connect 4', make: () => new Connect4() },
  ludo: { name: 'Ludo', make: () => new Ludo() },
  pal: { name: 'Pallanguzhi', make: () => new Pallanguzhi() },
};

// Controller: wires the overlay UI, invitations and move sync.
export function createGames({ send, isConnected, myName, partnerName, onResult, ask, pay, extras = () => [] }) {
  const root = document.getElementById('games'), body = document.getElementById('gamesBody');
  let s = null; // { id, game, me, hot, ai, stake, skill }
  const open = () => root.classList.remove('hidden'), close = () => { clearTimeout(aiT); root.classList.add('hidden'); s = null; };
  let aiT = 0;
  function menu(msg) {
    open(); body.innerHTML = ''; body.className = 'gmenu'; body.appendChild(el('h2', '', 'Play a game'));
    if (msg) body.appendChild(el('div', 'gnote', msg));
    const conn = isConnected(); body.appendChild(el('div', 'gnote', conn ? 'Invite ' + partnerName() + ' or play on this phone' : 'Not connected: play on this phone, taking turns'));
    Object.entries(GAMES).forEach(([id, g]) => { const row = el('div', 'grow'); row.appendChild(el('b', '', g.name));
      if (conn) { const b = el('button', 'btn primary', 'Invite'); b.onclick = () => { send({ m: 'invite', game: id }); menu('Waiting for ' + partnerName() + ' to accept ' + g.name + '...'); }; row.appendChild(b); }
      const h = el('button', 'btn', 'This phone'); h.onclick = () => start(id, 0, true); row.appendChild(h); body.appendChild(row); });
    body.appendChild(el('div', 'gnote', 'Outdoor games'));
    extras().forEach(x => { const row = el('div', 'grow wrap'); row.appendChild(el('b', '', x.name));
      if (conn) x.invites.forEach(v => { const b = el('button', 'btn primary', v.label); b.onclick = () => { close(); v.fn(); }; row.appendChild(b); });
      if (x.solo) { const h = el('button', 'btn', x.solo.label); h.onclick = () => { close(); x.solo.fn(); }; row.appendChild(h); } body.appendChild(row); });
    const c = el('button', 'btn', 'Close'); c.onclick = close; body.appendChild(c);
  }
  function start(id, me, hot, extra) { clearTimeout(aiT); s = Object.assign({ id, game: GAMES[id].make(), me, hot }, extra || {}); open(); draw(); }
  function draw() {
    const { game, me, hot } = s; body.innerHTML = ''; body.className = 'gplay';
    const board = el('div'); const side = el('div', 'gside');
    const who = (i) => hot ? game.names[i] : (i === me ? 'You' : s.ai ? 'Computer' : partnerName()) + ' (' + game.names[i] + ')';
    let st; if (game.winner === 'draw') st = 'Draw!'; else if (game.winner !== null) st = who(game.winner) + ' won! 🎉'; else st = 'Turn: ' + who(game.turn) + (!hot && game.turn === me ? ' ← you' : '');
    side.appendChild(el('h3', '', GAMES[s.id].name)); side.appendChild(el('div', 'gstatus', st));
    const ex = game.status && game.status(); if (ex) side.appendChild(el('div', 'gstatus', ex));
    if (s.ai) side.appendChild(el('div', 'gstatus', 'Stake ₹' + s.stake + ' · you win ₹' + s.stake * 2));
    if (game.winner !== null) { const b = el('button', 'btn primary', s.ai ? 'Back to the hall' : 'Play again'); b.onclick = () => { if (s.ai) return hall(); if (!hot) send({ m: 'rematch' }); start(s.id, s.me, hot); }; side.appendChild(b); }
    const q = el('button', 'btn', 'Quit'); q.onclick = () => { if (!hot && !s.ai) send({ m: 'quit' }); if (s.ai && game.winner === null) { s.quit = true; onResult('lose', { stake: s.stake, quit: true }); } close(); }; side.appendChild(q);
    body.appendChild(board); body.appendChild(side);
    game.render(board, (mv) => {
      const sideNow = hot ? game.turn : me; if (!game.play(mv, sideNow)) return; if (!hot && !s.ai) send({ m: 'move', mv });
      if (game.winner !== null) result(); draw(); if (s.ai && game.winner === null && game.turn === 1) aiTurn();
    }, me, hot);
  }
  function result() { if (s.hot) return; onResult(s.game.winner === 'draw' ? 'draw' : s.game.winner === s.me ? 'win' : 'lose', s.ai ? { stake: s.stake } : null); }
  function aiTurn() {
    const my = s; clearTimeout(aiT); aiT = setTimeout(() => { if (s !== my || my.game.winner !== null || my.game.turn !== 1) return; const game = my.game, sk = my.skill; let mv;
      if (my.id === 'ttt') { mv = Math.random() < sk ? tttBest(game.b, 1) : (() => { const f = game.b.map((v, i) => v === null ? i : -1).filter(i => i >= 0); return f[Math.floor(Math.random() * f.length)]; })(); }
      else if (my.id === 'c4') { const mvs = c4Moves(game.g); mv = Math.random() < (0.35 + sk * 0.65) ? c4Best(game.g, sk > 0.9 ? 5 : sk > 0.6 ? 4 : 2) : mvs[Math.floor(Math.random() * mvs.length)]; }
      else if (my.id === 'pal') { mv = palBest(game, 1, sk); }
      else { const roll = 1 + Math.floor(Math.random() * 6); mv = { roll, tok: ludoPick(game, roll, sk) }; }
      game.play(mv, 1); if (game.winner !== null) result(); draw(); if (s === my && game.winner === null && game.turn === 1) aiTurn(); }, my.id === 'ludo' ? 900 : 650);
  }
  // the Games Hall: play the computer for a small stake. The hall keeps a 1-2 coin fee.
  const STAKES = [{ stake: 5, fee: 1, skill: 0.4 }, { stake: 10, fee: 2, skill: 0.75 }, { stake: 20, fee: 2, skill: 1 }];
  function hall(msg) {
    open(); body.innerHTML = ''; body.className = 'gmenu'; body.appendChild(el('h2', '', 'Games Hall'));
    body.appendChild(el('div', 'gnote', msg || 'Play the computer for a stake. Win: you get double your stake back. Draw: stake returned. The hall keeps a small fee.'));
    STAKES.forEach((S) => { const sec = el('div', 'grow wrap'); sec.appendChild(el('b', '', 'Stake ₹' + S.stake + ' (fee ₹' + S.fee + ') · ' + (S.skill < 0.5 ? 'friendly' : S.skill < 0.9 ? 'sharp' : 'expert')));
      Object.entries(GAMES).forEach(([id, gm]) => { const b = el('button', 'btn', gm.name); b.onclick = () => { if (!pay(S.stake, S.fee)) return; start(id, 0, false, { ai: true, stake: S.stake, skill: S.skill }); }; sec.appendChild(b); }); body.appendChild(sec); });
    const c = el('button', 'btn', 'Close'); c.onclick = close; body.appendChild(c);
  }
  function handle(d) {
    if (d.m === 'invite') { if (!GAMES[d.game]) return; ask(partnerName() + ' wants to play ' + GAMES[d.game].name, () => { send({ m: 'accept', game: d.game }); start(d.game, 1, false); }, () => send({ m: 'decline' })); }
    else if (d.m === 'accept') start(d.game, 0, false);
    else if (d.m === 'decline') menu(partnerName() + ' said not now');
    else if (d.m === 'move' && s && !s.hot) { if (s.game.play(d.mv, 1 - s.me)) { if (s.game.winner !== null) result(); draw(); } }
    else if (d.m === 'rematch' && s && !s.hot) start(s.id, s.me, false);
    else if (d.m === 'quit' && s && !s.hot) { close(); }
  }
  return { menu, hall, handle, close };
}
