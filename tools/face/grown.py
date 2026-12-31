#!/usr/bin/env python3
"""Sculpts the face of the grown woman: python3 tools/face/grown.py DUMP.json
DUMP: pos, base, id, m, ix, halves of her finished body WITHOUT face_g.bin (see tools/face/README.md). Writes models/characters/face_g.bin: how far each point
of the head moves, in millionths of a metre. All sizes here are millimetres: x to her left, y up, z to the front. Lips, corners of the mouth, nose, ears."""
import json, sys, struct, numpy as np
from pathlib import Path
from scipy.sparse import coo_matrix, diags
from scipy.sparse.linalg import spsolve
from scipy.interpolate import PchipInterpolator as pc
root = Path(__file__).resolve().parent.parent.parent
d = json.load(open(sys.argv[1])); ID = np.array(d['id']); m = d['m']; n0 = len(ID)
one = lambda a: (lambda o: (o.__setitem__(ID, np.array(a).reshape(-1, 3) * 1000), o)[1])(np.zeros((m, 3)))
q0, base = one(d['pos']), one(d['base']); q = q0.copy(); T = ID[np.array(d['ix']).reshape(-1, 3)]; head = q0[:, 1] > 1520
G = lambda v, c, s: np.exp(-((v - c) / s) ** 2); sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
# partner on the other side
near = {}
for v in np.where(head)[0]: near.setdefault(tuple(np.round(base[v] * [1, 1, 1] / 0.4).astype(int)), []).append(v)
def twin(v):
    p = base[v] * [-1, 1, 1]; k = np.round(p / 0.4).astype(int); best, bd = v if abs(base[v][0]) < 0.05 else -1, 0.6
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            for c in (-1, 0, 1):
                for w in near.get((k[0] + a, k[1] + b, k[2] + c), []):
                    l = np.linalg.norm(base[w] - p)
                    if l < bd: best, bd = w, l
    return best
# neighbours
E = np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); E = E[(E[:, 0] != E[:, 1]) & head[E].all(1)]
def lap(P):   # each point against the middle of its neighbours, near ones count more
    w = 1 / np.maximum(np.linalg.norm(P[E[:, 0]] - P[E[:, 1]], axis=1), 0.25); W = coo_matrix((np.r_[w, w], (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), (m, m)).tocsr(); s = np.asarray(W.sum(1)).ravel(); return diags(1 / np.where(s > 0, s, 1)) @ W, s
def smooth(P, w, n, a=0.55, b=-0.57):
    for _ in range(n):
        for k in (a, b): A, s = lap(P); P += (A @ P - P) * (w * k * (s > 0))[:, None]
    return P
# ---- 1. soft forms
x, y, z = q[:, 0].copy(), q[:, 1].copy(), q[:, 2].copy(); X, S = abs(x), np.sign(x); front = sm(20, 45, z); D = np.zeros((m, 3))
D[:, 2] += 4.6 * G(X, 29, 13) * G(y, 1584, 15) * front                       # the skin beside the mouth is not a hole
D[:, 2] -= 2.0 * G(X, 0, 16) * G(y, 1603, 7) * sm(70, 85, z) * (1 - sm(97, 104, z))   # the skin above the lip lies further back
D[:, 2] += 0.45 * G(X, 4.6, 1.9) * G(y, 1600, 6) * front - 0.45 * G(X, 0, 2.3) * G(y, 1600.5, 5) * front   # the groove under the nose
D[:, 2] += 1.0 * G(X, 0, 13) * G(y, 1555, 9) * front + 1.9 * G(X, 0, 14) * G(y, 1567.5, 5) * front          # chin, and less of a dent above it
tip = G(y, 1617, 10) * sm(84, 100, z); D[:, 2] += 1.5 * tip * G(X, 0, 8); D[:, 0] -= x * 0.13 * tip                # the end of the nose: finer, a little forward
D[:, 0] -= x * 0.05 * G(y, 1614, 9) * sm(74, 84, z)                          # wings of the nose
D[:, 0] -= x * 0.10 * G(y, 1636, 13) * sm(74, 88, z)                         # back of the nose
ear = sm(63, 68.5, X) * (1 - sm(2, 8, z)) * sm(1606, 1614, y) * (1 - sm(1684, 1690, y)) * sm(-52, -46, z)
an = np.radians(10); hx, hz = 68.0, -9.0; rx, rz = X - hx, z - hz; D[:, 0] += S * ear * (np.cos(an) * rx + np.sin(an) * np.minimum(rz, 0) - rx); D[:, 2] += ear * (np.cos(an) * rz - np.sin(an) * rx - rz) * 0.6; D[:, 1] -= ear * (y - 1646) * 0.05   # ears nearer to the head
q += D
# ---- 2. the lips: rows of points (numbers of the body model), every row gets its place
W = 24.0; tab = lambda a, b: pc(a, b, extrapolate=True)
slit_y = tab([0, 3, 7, 12, 18, 24], [1585.3, 1585.7, 1586.4, 1586.5, 1586.6, 1587.1]); slit_z = tab([0, 6, 12, 18, 22, 24], [90.6, 90.1, 88.0, 84.0, 80.4, 78.4])
up_y = tab([0, 2.2, 4.8, 8, 12, 17, 21.5, 24], [1594.0, 1594.7, 1595.5, 1594.7, 1593.1, 1590.9, 1588.7, 1587.5]); up_z = tab([0, 4.8, 8, 12, 17, 21.5, 24], [94.7, 94.8, 93.8, 91.4, 87.1, 81.7, 78.9])
lo_y = tab([0, 6, 11, 16, 21, 24], [1574.3, 1574.8, 1576.8, 1579.9, 1584.0, 1586.6]); lo_z = tab([0, 6, 11, 16, 21, 24], [89.3, 88.5, 86.6, 83.8, 80.6, 78.7])
def upper(u, t): k = np.clip(1 - (u / W) ** 2, 0, 1); return up_y(u) + (slit_y(u) - up_y(u)) * t, up_z(u) + (slit_z(u) - up_z(u)) * t ** 3 + 1.75 * k ** 0.7 * np.sin(np.pi * t ** 0.9)
def lower(u, t): k = np.clip(1 - (u / W) ** 2, 0, 1); return slit_y(u) - 0.12 + (lo_y(u) - slit_y(u)) * t, slit_z(u) - 0.25 * (1 - t) + (lo_z(u) - slit_z(u)) * t + (4.3 - 0.35 * G(u, 0, 2.2)) * k ** 0.8 * np.sin(np.pi * t ** 0.72)
C = [0, 2.9, 5.6, 8.2, 11.2, 15.8, 20.2]; UP = [(0, [4479, 4657, 4588, 4762, 4748, 4590, 4593]), (0.32, [4901, 4903, 4908, 4904, 4910, 4906, 4905]), (0.62, [4522, 4823, 4822, 4821, 4830, 4831, 4820]), (1, [4518, 4800, 4802, 4804, 4806, 4808, 4810])]
LO = [(0, [4520, 4812, 4814, 4816, 4818]), (0.3, [4523, 4824, 4826, 4825]), (0.64, [4902, 4907, 4911, 4909]), (1, [4481, 4602, 4600, 4598])]; CL = [0, 5.6, 11.2, 15.8, 20.6]
par = {}
for t, r in UP:
    for u, v in zip(C, r): par[ID[v]] = ('u', u, t)
for t, r in LO:
    for u, v in zip(CL, r): par[ID[v]] = ('l', u, t)
fix = {4913: (23.9, 1588.0, 79.0), 4832: (23.0, 1587.6, 79.1), 4828: (21.8, 1587.0, 80.0), 4827: (22.4, 1586.8, 79.6), 4912: (22.8, 1586.7, 79.3), 4596: (23.6, 1586.3, 78.7), 4594: (26.0, 1589.3, 78.9), 4597: (25.8, 1585.2, 78.4)}   # the corner
pin = {}
for v, (a, b, c) in list(d_ for d_ in ((ID[k], fix[k]) for k in fix)): pin[v] = np.array([a, b, c])
for v, a, b in d['halves']:
    if a in par and b in par and par[a][0] == par[b][0]: par[v] = (par[a][0], (par[a][1] + par[b][1]) / 2, (par[a][2] + par[b][2]) / 2)
for v, (s, u, t) in par.items(): Y, Z = (upper if s == 'u' else lower)(u, t); pin[v] = np.array([u, float(Y), float(Z)])
for v in np.where(head & (q[:, 0] > -0.02) & (q[:, 0] < 6.6) & (q[:, 1] > 1597.6) & (q[:, 1] < 1606.4) & (q[:, 2] > 84))[0]:   # the groove between nose and lip: shallow
    if v not in pin: pin[v] = np.array([q[v, 0], q[v, 1], float(np.interp(q[v, 1], [1597, 1598.5, 1600.5, 1603, 1605, 1606.6], [93.9, 92.9, 92.1, 91.5, 91.4, 91.7]) + np.interp(q[v, 0], [0, 1.2, 2.6, 4.2, 5.4, 7], [-.5, -.42, -.12, .12, -.02, -.6]))])
for v in list(pin):
    w = twin(v)
    if w >= 0 and w != v: pin[w] = pin[v] * [-1, 1, 1]
    elif w < 0: print('no twin', v, base[v])
# the skin round about follows softly, further away nothing moves
P0 = q0; A, s = lap(P0); L = diags(np.ones(m)) - A; Lb = (L @ L).tocsr(); ax = abs(q0[:, 0])
free = head & (ax < 38) & (q0[:, 1] > 1557) & (q0[:, 1] < 1606) & (q0[:, 2] > 40) & (s > 0); hold = np.zeros((m, 3)); known = ~free
for v, p in pin.items(): hold[v] = p - q[v]; known[v] = True
f = np.where(~known)[0]; k = np.where(known)[0]; rhs = -(Lb[f][:, k] @ hold[k]); M = Lb[f][:, f].tocsc()
for c in range(3): hold[f, c] = spsolve(M, rhs[:, c])
q += hold
# ---- 3. a last soft hand: wings of the nose, lower face, in front of the ear. Not the lips, the eyes and the nostrils
X, y, z = abs(q[:, 0]), q[:, 1], q[:, 2]; lip = np.zeros(m); lip[list(pin)] = 1; lip[(y > 1597.6) & (X < 7)] *= .4
w = 0.75 * sm(6, 10, X) * (1 - sm(22, 30, X)) * sm(1601, 1606, y) * (1 - sm(1624, 1632, y)) * sm(76, 82, z)
w = np.maximum(w, 0.6 * (1 - sm(1610, 1625, y)) * sm(1530, 1545, y) * sm(-45, -30, z) * sm(26, 32, X)); w = np.maximum(w, 0.5 * sm(1545, 1552, y) * (1 - sm(1566, 1574, y)) * sm(60, 70, z)); w = np.maximum(w, 0.45 * sm(1594, 1598, y) * (1 - sm(1603, 1607, y)) * sm(8, 12, X) * sm(60, 70, z))
w = np.maximum(w, 0.7 * G(X, 27.5, 4) * G(y, 1588, 6) * sm(60, 68, z)); w = np.maximum(w, 0.6 * G(X, 0, 5) * G(y, 1606.5, 2.2) * sm(86, 89, z) * (1 - sm(95, 97, z))); w = np.maximum(w, 0.6 * G(X, 60, 9) * G(y, 1612, 22) * sm(-14, 0, z)); smooth(q, w * (1 - lip) * head, 7)
# ---- both sides the same, points in the same place stay together
o = q - q0; tw = np.array([twin(v) if head[v] else -1 for v in range(m)]); ok = tw >= 0; a = o.copy(); a[ok] = (o[ok] + o[tw[ok]] * [-1, 1, 1]) / 2; o = a; same = {}
for v in np.where(head)[0]: same.setdefault(tuple(np.round(q0[v] * 100).astype(int)), []).append(v)
for g in same.values():
    if len(g) > 1: o[g] = o[g].mean(0)
o[(abs(q0[:, 0]) < 0.12) & (q0[:, 2] > 60), 0] = 0; ids = np.where(head & (np.abs(o).max(1) > 0.004))[0]; v = np.clip(np.round(o[ids] * 1000), -32767, 32767).astype('<i2')
out = root / 'models/characters/face_g.bin'; out.write_bytes(struct.pack('<HH', m, len(ids)) + ids.astype('<u2').tobytes() + v.tobytes()); np.save(Path(sys.argv[1]).with_suffix('.q.npy'), q0 + o)
json.dump(dict(up=[float(up_y(u)) for u in np.arange(0, 24.01, .5)], lo=[float(lo_y(u)) for u in np.arange(0, 24.01, .5)], slit=[float(slit_y(u)) for u in np.arange(0, 24.01, .5)], lips=[int(k) for k in par]), open(Path(sys.argv[1]).with_suffix('.lips.json'), 'w'))
print('points moved', len(ids), 'of', int(head.sum()), 'biggest', round(float(np.abs(o).max()), 2), 'mm, no partner', int((~ok & head).sum()), 'lips', len(par), out.stat().st_size, 'bytes; lowest', round(float(q0[ids][:, 1].min()), 1))
