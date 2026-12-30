// Keeps the game smooth: measures how long each picture takes, makes the picture a little less sharp only while the phone cannot keep up,
// draws no more than about 60 pictures a second on fast screens, and 30 when the player wants to save the battery.
export function createPace({ setRatio, busy }) {
  const mode = () => { const m = localStorage.getItem('namma.gfx') || 'high'; return m === 'low' || m === 'eco' ? m : 'high'; };
  let sharp = 1, last = 0, prev = 0, sum = 0, n = 0, warm = 0, good = 0, lock = 0, before = 0, fps = 0, rose = 0, fails = 0;
  const top = () => (mode() === 'high' ? Math.min(devicePixelRatio, 2) : Math.min(devicePixelRatio, 1)), apply = () => setRatio(Math.max(Math.min(top(), 1), Math.round(top() * sharp * 100) / 100));
  const to = (s) => { sharp = s; good = 0; warm = 1.5; sum = n = 0; apply(); };
  return { get fps() { return Math.round(fps); }, get sharp() { return sharp; }, set() { before = lock = rose = fails = 0; to(1); }, apply,
    // false: this picture can be left out
    due(now) { const gap = now - last, eco = mode() === 'eco'; if (eco ? gap < 29 : gap < 9.5) return false; last = now; return true; },
    drew(now) {
      const ms = now - prev; prev = now; if (ms > 250 || document.hidden || busy()) { sum = n = 0; warm = Math.max(warm, 1); return; } if (warm > 0) { warm -= ms / 1000; return; }
      sum += ms; n++; if (sum < 2500) return; const a = sum / n; fps = 1000 / a; sum = n = 0; if (mode() !== 'high') return; lock -= 2.5;
      if (before) { if (a > before * 0.93) { before = 0; lock = 180; return to(Math.min(1, sharp / 0.8)); } before = 0; }   // it did not help: give the sharp picture back
      if (a > 29 && lock <= 0 && sharp > 0.6) { before = a; if (rose) { fails++; rose = 0; } return to(sharp * 0.8); }
      if (a < 19 && sharp < 1) { if (++good > 11 * 5 ** Math.min(fails, 3)) { lock = 5; rose = 1; to(Math.min(1, sharp / 0.8)); } } else good = 0;
    } };
}
