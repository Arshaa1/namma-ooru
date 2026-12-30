// Looking at the clothes: the figure stands still. One finger turns and tilts it, two fingers zoom and move the view, a double tap starts over.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function createFigureView(cv, bar) {
  const V = { yaw: 0, tilt: 0, zoom: 1, y: 0.92 }, C = { ...V }, P = new Map(); let base = { zoom: 1, y: 0.92 }, pin = null, tap = 0, moved = 0, spin = 0;
  const span = () => 2 * 4.6 / C.zoom * Math.tan(Math.PI / 12), up = (e) => { const r = cv.getBoundingClientRect(); return 0.5 - (e - r.top) / r.height; };
  // zoom about the height under the fingers
  const zoom = (z, at) => { const s0 = 2 * 4.6 * Math.tan(Math.PI / 12), n = clamp(z, 0.8, 6), h = V.y + at * s0 / V.zoom; V.zoom = n; V.y = clamp(h - at * s0 / n, 0.05, 1.8); };
  const home = (all) => { V.zoom = base.zoom; V.y = base.y; V.tilt = 0; if (all) V.yaw = Math.round(V.yaw / (2 * Math.PI)) * 2 * Math.PI; };
  cv.onpointerdown = (e) => { try { cv.setPointerCapture(e.pointerId); } catch (_) { /* gone already */ } P.set(e.pointerId, { x: e.clientX, y: e.clientY }); spin = 0; if (P.size === 1) moved = 0; pin = null; e.preventDefault(); };
  cv.onpointermove = (e) => { const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
    if (P.size === 1) { V.yaw += dx * 0.012; spin = dx * 0.012; V.tilt = clamp(V.tilt + dy * 0.006, -0.35, 0.95); return; }
    const [a, b] = [...P.values()], d = Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), my = (a.y + b.y) / 2; if (pin) { zoom(V.zoom * d / pin.d, up(my)); V.y = clamp(V.y + (my - pin.my) / cv.clientHeight * span(), 0.05, 1.8); } pin = { d, my }; };
  const off = (e) => { if (!P.delete(e.pointerId)) return; pin = null; if (e.type === 'pointerup' && !P.size && moved < 8) { const n = performance.now(); if (n - tap < 330) { home(true); tap = 0; } else tap = n; } if (P.size) spin = 0; };
  cv.onpointerup = off; cv.onpointercancel = off; cv.onlostpointercapture = off;
  cv.onwheel = (e) => { e.preventDefault(); zoom(V.zoom * Math.exp(-e.deltaY * 0.0015), up(e.clientY)); };
  const act = { in: () => zoom(V.zoom * 1.45, 0), out: () => zoom(V.zoom / 1.45, 0), turn: () => { V.yaw = (Math.round(V.yaw / Math.PI) + 1) * Math.PI; }, reset: () => home(true) };
  bar.querySelectorAll('button[data-a]').forEach((b) => { b.onclick = () => { spin = 0; act[b.dataset.a](); }; });
  return {
    // a good first view for this kind of clothing; the turn we chose is kept
    focus(z, y, fresh) { base = { zoom: z, y }; if (fresh) { P.clear(); V.yaw = 0; } home(false); if (fresh) Object.assign(C, V); },
    update(dt, g, cam) { if (!P.size && Math.abs(spin) > 0.0005) { V.yaw += spin; spin *= Math.exp(-7 * dt); } else if (P.size) spin *= Math.exp(-20 * dt); const k = 1 - Math.exp(-16 * dt); for (const q in C) C[q] += (V[q] - C[q]) * k;
      g.rotation.y = C.yaw; const d = 4.6 / C.zoom; cam.near = Math.max(0.05, d - 1.5); cam.position.set(0, C.y + Math.sin(C.tilt) * d, Math.cos(C.tilt) * d); cam.lookAt(0, C.y, 0); cam.updateProjectionMatrix(); }, V };
}
