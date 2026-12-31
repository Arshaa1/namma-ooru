#!/usr/bin/env python3
"""Real ears for the grown woman: python3 ear.py (after fit_face.py and apply_fit.py, before photo_skin.py; needs numpy, scipy). Her own mesh has 117 points in an ear, far too few for a rim and folds.
Each ear is a fine sheet of rings that starts exactly on a closed line of edges of her head (so there is no gap), goes behind the ear, over the rim and into the hollow. The curves are traced in millimetres from face_ref.png (side panel).
Writes models/characters/ear_g.bin (js/herear.js reads it) and ear_map.npz (where each place lies in the skin picture; photo_skin.py paints it into the free corner of img/face_g.webp).
The old ear stays in her body for everything that is fitted to it (scarves, helmets); it is only not drawn."""
import struct, numpy as np
from pathlib import Path
from scipy.interpolate import RBFInterpolator
here = Path(__file__).resolve().parent; B = np.load(here / 'head_base.npz'); V = np.load(here / 'head_fit.npz')['verts'].astype(float); T = B['tris']; PT = B['body_point']; M = int(B['body_points'])
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)); A = lambda *p: np.array(p, float)
NU, NB, NF = 84, 8, 22      # points round the ear, rings behind it, rings in front
# ---------------- traced curves: (z, y)
OUT = A((-7.2, 1652), (-11, 1655.5), (-14.5, 1660), (-19, 1663.5), (-24.5, 1665.4), (-30, 1665.6), (-36, 1663.5), (-40.5, 1659.5), (-43, 1654), (-44, 1649), (-43.7, 1643), (-42, 1636), (-39, 1629), (-34.7, 1622), (-30, 1617), (-25, 1612.4), (-20, 1609.2), (-15, 1607.5), (-11, 1608), (-8.2, 1610), (-6.6, 1613.5), (-6.2, 1619), (-6.0, 1627), (-6.2, 1636), (-6.4, 1645))
C0 = A(-22.5, 1637.)
LIP = A((-18.6, 1652.5), (-19.3, 1656.3), (-22.6, 1659.6), (-27.8, 1660), (-33, 1658), (-36.8, 1654), (-38.4, 1649), (-38.7, 1643), (-37.8, 1637), (-35.6, 1631), (-32, 1625.5))      # inner edge of the rim
RIDGE = A((-29.3, 1657), (-31.5, 1652.5), (-33.2, 1648), (-34, 1643), (-33.4, 1637), (-31.4, 1631.8), (-27, 1627.4), (-22, 1625.6), (-18.5, 1625))                                       # the inner fold, down to the little bump above the lobe
BOWL = A((-18.6, 1649.6), (-22, 1647.4), (-25.5, 1645), (-28.7, 1641.8), (-30.6, 1637.5), (-30.2, 1633), (-27.6, 1629.8), (-23.5, 1628.5), (-18.5, 1627.6), (-14.5, 1626.4))                  # edge of the hollow
def along(c, step=1.2, closed=False):
    c = np.vstack([c, c[:1]]) if closed else c
    for _ in range(3): q = np.empty((len(c) * 2 - 2, 2)); q[0::2] = .75 * c[:-1] + .25 * c[1:]; q[1::2] = .25 * c[:-1] + .75 * c[1:]; c = np.vstack([q, q[:1]]) if closed else np.vstack([c[:1], q, c[-1:]])
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]; n = max(2, round(d[-1] / step)); s = np.linspace(0, d[-1], n + 1)[:-1 if closed else None]; return np.c_[np.interp(s, d, c[:, 0]), np.interp(s, d, c[:, 1])], s / d[-1]
def side_of(c, inward, dist): t = np.gradient(c, axis=0); n = np.c_[-t[:, 1], t[:, 0]]; n /= np.linalg.norm(n, axis=1, keepdims=True); n *= np.sign(((inward - c) * n).sum(1))[:, None]; return c + n * dist
def inside(p, poly):
    r = np.zeros(len(p), bool)
    for i in range(len(poly)): a, b = poly[i], poly[i - 1]; k = (a[1] > p[:, 1]) != (b[1] > p[:, 1]); r ^= k & (p[:, 0] < (b[0] - a[0]) * (p[:, 1] - a[1]) / (b[1] - a[1] + 1e-12) + a[0])
    return r
def dist(p, poly):
    d = np.full(len(p), 9e9)
    for i in range(len(poly)): a, b = poly[i - 1], poly[i]; u = np.clip(((p - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1); d = np.minimum(d, np.linalg.norm(p - a - u[:, None] * (b - a), axis=1))
    return d
OLD = np.vstack([OUT[:19], A((-8, 1610), (-4, 1613), (-1, 1620), (1, 1630), (1, 1640), (-2, 1648))])      # the place of the old ear reaches a little further forwards
nb = [set() for _ in V]
for a in T:
    for i in range(3): nb[a[i]].add(a[(i + 1) % 3]); nb[a[(i + 1) % 3]].add(a[i])
def hole(S):      # points of the old ear and the closed line round them
    p = V[:, [2, 1]]; ok = (V[:, 0] * S > 48) & (inside(p, OLD) | (dist(p, OLD) < 5)); lab = np.full(len(V), -1); size = []
    for s in range(len(V)):
        if ok[s] or lab[s] >= 0: continue
        st = [s]; lab[s] = len(size); n = 0
        while st:
            v = st.pop(); n += 1
            for w in nb[v]:
                if not ok[w] and lab[w] < 0: lab[w] = len(size); st.append(w)
        size.append(n)
    inn = (lab != int(np.argmax(size))) & (V[:, 0] * S > 30); t = T[inn[T].any(1)]; e = {(a[i], a[(i + 1) % 3]) for a in t for i in range(3)}; bd = {p: q for p, q in e if (q, p) not in e}; s = next(iter(bd)); l = [s]; n = bd.pop(s)
    while n != s: l.append(n); n = bd.pop(n)
    assert not bd, 'more than one line round the ear'; return np.where(inn)[0], l
def build(S):
    inn, loop = hole(S); P = V * [S, 1, 1]; L2 = P[loop][:, [2, 1]]; an = np.arctan2(L2[:, 1] - C0[1], L2[:, 0] - C0[0]); turn = np.sign(np.sum(np.angle(np.exp(1j * np.diff(np.r_[an, an[0]])))))
    if turn < 0: loop = loop[::-1]; L2 = L2[::-1]
    d = np.linalg.norm(np.diff(np.vstack([P[loop], P[loop[:1]]]), axis=0), axis=1); k = np.maximum(1, np.round(d / d.sum() * NU)).astype(int)
    while k.sum() != NU: i = np.argmax(d / k) if k.sum() < NU else np.argmin(np.where(k > 1, d / k, 9e9)); k[i] += 1 if k.sum() < NU else -1
    ra, rb, rw = [], [], []
    for i in range(len(loop)):
        for j in range(k[i]): ra.append(loop[i]); rb.append(loop[(i + 1) % len(loop)]); rw.append(j / k[i])
    ra, rb, rw = np.array(ra), np.array(rb), np.array(rw); ring0 = P[ra] * (1 - rw)[:, None] + P[rb] * rw[:, None]
    # skin of the head below the ear, without the ear
    far = np.array(sorted({w for v in loop for w in nb[v]} | {x for v in loop for w in nb[v] for x in nb[w]})); far = far[~np.isin(far, inn)]; far = far[P[far, 0] > 40]; skull = RBFInterpolator(P[far][:, [2, 1]], P[far, 0], smoothing=1.0, kernel='thin_plate_spline')
    # how far the rim stands out, from the front and the back view
    rim = lambda y: np.interp(y, [1606, 1609, 1612, 1618, 1624, 1630, 1636, 1642, 1648, 1654, 1660, 1666], [64.5, 67, 69.5, 72.5, 75.5, 77.8, 79.6, 81.4, 82.8, 83.2, 82.2, 79.5]); lift = lambda p: sm(-3, -31, p[:, 0]) * .8 + .2 * sm(-5, -14, p[:, 0]); lid = lambda p: skull(p) * (1 - lift(p)) + rim(p[:, 1]) * lift(p)
    pts, h = [], []
    def put(c, v, step=1.2, w=None): q, s = along(c, step) if len(c) > 2 else (c, np.linspace(0, 1, len(c))); v = np.interp(s, np.linspace(0, 1, len(v)), v) if np.ndim(v) else np.full(len(q), float(v)); pts.append(q); h.append(lid(q) + v)
    free = OUT[1:19]; put(free, [-.6, -2.0, -2.2, -2.2, -2.2, -2.0, -1.6]); fq, _ = along(free); q = side_of(fq, C0, 1.0); pts.append(q); h.append(lid(q) - .55); q = side_of(fq, C0, 2.7); pts.append(q); h.append(lid(q) + .15)
    put(LIP, [-.5, -.3, -.3, -.3, -.3, -.4, -.5]); lq, ls = along(LIP); q = side_of(lq, C0, 1.5); pts.append(q); h.append(lid(q) - np.interp(ls, [0, .12, .5, .8, 1], [4.2, 4.6, 4.0, 2.6, 1.0])); q = side_of(lq, C0, 2.6); pts.append(q); h.append(lid(q) - np.interp(ls, [0, .12, .5, .8, 1], [4.4, 4.6, 3.6, 2.2, .8]))
    put(RIDGE, [-2.3, -1.3, -.5, -.2, -.2, -.4, -.7, -.5, -.3]); put(A((-31, 1647), (-26.5, 1648.3), (-21, 1650.6)), [-1.0, -1.7, -3.0]); put(A((-22.5, 1655.8), (-26.5, 1653), (-29.5, 1650.5)), [-4.6, -3.7, -2.0])
    put(BOWL, [-3.4, -2.6, -2.3, -2.2, -2.0, -2.0, -2.0, -2.0, -1.8, -2.4]); bq, bs = along(BOWL); q = side_of(bq, A(-20., 1637.5), 1.7); pts.append(q); h.append(lid(q) - np.interp(bs, [0, .2, .5, .8, 1], [7.5, 8.0, 8.0, 6.0, 4.6]))
    put(A((-19.5, 1645.8), (-23.5, 1643), (-27.3, 1639.2)), [-9, -10, -9.5]); put(A((-17, 1634.5), (-20.5, 1633), (-25, 1633.2)), [-13, -12.2, -10.5]); put(A((-15.5, 1637), (-15.2, 1634), (-14, 1630.8)), [-12.5, -13, -8.5])
    put(A((-15.2, 1645), (-19, 1641.3), (-23.5, 1638), (-27, 1636)), [-3.0, -5.6, -8.4, -9.6])      # the root of the rim runs into the hollow
    put(A((-11.2, 1640), (-12, 1636), (-10.9, 1631.5)), [.8, 1.9, 1.2], .8); put(A((-13.3, 1639.8), (-13.7, 1636), (-12.5, 1631.6)), [-1.2, -.3, -.8], .8)      # the small flap in front of the canal
    put(A((-11.2, 1628.4), (-10.6, 1626.2)), [-5.0, -3.2]); put(A((-14, 1623.6), (-12, 1620.5)), [-.9, -.4]); put(A((-10, 1617), (-14, 1614), (-19, 1614.8), (-24, 1619)), [-.1, .5, .4, -.1])
    # the cheek in front of it: plain skin
    g = np.array([(z, y) for z in np.arange(-1, 19, 4.) for y in np.arange(1604, 1662, 5.)]); g = g[inside(g, L2) & (dist(g, L2) > 2)]; pts.append(g); h.append(skull(g)); k0 = (ring0[:, 2] > -8); pts.append(ring0[k0][:, [2, 1]]); h.append(ring0[k0, 0])
    Q, H = np.vstack(pts), np.concatenate(h); front = RBFInterpolator(Q, H, smoothing=.12, kernel='thin_plate_spline')
    # ---------------- the rings. Each point of the loop looks for its place on the outline by the angle
    oc, _ = along(OUT, .25, True); oa = np.arctan2(oc[:, 1] - C0[1], oc[:, 0] - C0[0]); La = np.unwrap(np.arctan2(ring0[:, 1] - C0[1], ring0[:, 2] - C0[0])); s0 = np.r_[0, np.cumsum(np.linalg.norm(np.diff(oc, axis=0), axis=1))]; tot = s0[-1] + np.linalg.norm(oc[0] - oc[-1])
    start = np.argmin(abs(np.angle(np.exp(1j * (oa - La[0]))))); want = np.unwrap(oa[np.r_[start:len(oa), 0:start]]); ow = oc[np.r_[start:len(oa), 0:start]]; want += np.round((La[0] - want[0]) / (2 * np.pi)) * 2 * np.pi; sl = np.arange(len(ow)) / len(ow); byangle = np.interp(La, np.maximum.accumulate(want), sl); even = np.arange(NU) / NU; even += np.mean(byangle - even); t = .45 * byangle + .55 * even
    for _ in range(12): t = t + .5 * ((np.roll(t, 1) - (np.arange(NU) == 0) + np.roll(t, -1) + (np.arange(NU) == NU - 1)) / 2 - t) * .6
    f = (t % 1) * len(ow); i = np.floor(f).astype(int) % len(ow); C = ow[i] * (1 - f % 1)[:, None] + ow[(i + 1) % len(ow)] * (f % 1)[:, None]
    b = sm(-9, -18, C[:, 0]); inn_ = C0 - C; inn_ /= np.linalg.norm(inn_, axis=1, keepdims=True); Kp = C + inn_ * (4 + 5 * sm(1612, 1626, C[:, 1]))[:, None]; L = ring0[:, [2, 1]]; cx = front(C); rows = []; gap = ring0[:, 0] - (front(L) * (1 - b) + skull(L) * b); wrap = lambda q, s: (lambda n: sum(np.roll(q, i, 0) * np.exp(-(i / s) ** 2 / 2) for i in range(-n, n + 1)) / sum(np.exp(-(i / s) ** 2 / 2) for i in range(-n, n + 1)))(int(3 * s) + 1); Kp = wrap(Kp, 2.); Ls = wrap(L, 3.)
    for r in range(NB):
        a = r / NB; L_ = L * (1 - sm(0, .4, a)) + Ls * sm(0, .4, a); st = L_ + (C - L_) * a; xs = front(st) if r else ring0[:, 0]; k = 3 / NB
        if a <= k: u = a / k; q = L_ + (Kp - L_) * u; x = skull(q) + .4 * u; x = ring0[:, 0] if r == 0 else x
        else: u = (a - k) / (1 - k); q = Kp + (C - Kp) * (1 - (1 - u) ** 1.25); x0 = skull(Kp) + .4; x = x0 + (cx - x0) * np.sin(u * np.pi / 2) ** .9
        rows.append(np.c_[xs * (1 - b) + x * b + (gap * (1 - a) ** 2.5 if r else 0), (st * (1 - b)[:, None] + q * b[:, None])[:, ::-1]])
    v = np.arange(NF) / NF
    for a in 1 - (1 - v) ** .92 if False else np.r_[0, np.cumsum(np.r_[.022, .03, .042, np.full(NF - 4, 1.)] * np.r_[1, 1, 1, np.full(NF - 4, (1 - .094) / (NF - 3.4))])]: q = C + (C0 - C) * a; rows.append(np.c_[front(q), q[:, ::-1]])
    G = np.concatenate(rows + [np.c_[front(C0[None]), [[C0[1], C0[0]]]]]); nr = NB + NF
    # ---------------- picture: the front lies flat in the side view, everything behind the edge follows outside it in a narrow band
    nrm = np.roll(C, -1, 0) - np.roll(C, 1, 0); nrm = np.c_[nrm[:, 1], -nrm[:, 0]]; nrm /= np.linalg.norm(nrm, axis=1, keepdims=True); nrm *= np.sign(((C - C0) * nrm).sum(1))[:, None]; flat = np.concatenate([C + nrm * (NB - r) * .62 for r in range(NB)] + [G[NB * NU:][:, [2, 1]]])
    # ---------------- it hangs on the points of the old ear, so it goes along with every face shape
    cand = np.concatenate([inn, loop]); ids, w = np.zeros((len(G), 4), int), np.zeros((len(G), 4)); dd = np.linalg.norm(G[:, None] - P[cand][None], axis=2); o = np.argsort(dd, 1)[:, :4]; w = 1 / (np.take_along_axis(dd, o, 1) + 2.) ** 2; ids = cand[o]
    ids[:NU] = np.c_[ra, rb, ra, ra]; w[:NU] = np.c_[1 - rw, rw, 0 * rw, 0 * rw]; w = np.round(w / w.sum(1, keepdims=True) * 255); w[:, 0] += 255 - w.sum(1); off = G - (P[ids] * (w / 255)[:, :, None]).sum(1); off[:NU] = np.where(abs(off[:NU]) < .2, 0, off[:NU])
    ix = [(r * NU + j, r * NU + (j + 1) % NU, (r + 1) * NU + j, (r + 1) * NU + (j + 1) % NU) for r in range(nr - 1) for j in range(NU)]; ix = [t for a, b_, c, e in ix for t in ((a, b_, c), (b_, e, c))] + [((nr - 1) * NU + j, (nr - 1) * NU + (j + 1) % NU, nr * NU) for j in range(NU)]
    return dict(G=G, flat=flat, ids=ids, w=w, off=off * [S, 1, 1], inn=inn, loop=ring0, ra=ra, rb=rb, rw=rw, C=C, ix=np.array(ix), S=S)
E_ = [build(1), build(-1)]; a = E_[0]; print('points of an ear', len(a['G']), 'triangles', len(a['ix']), 'old points not drawn', [len(e['inn']) for e in E_], 'left and right differ by', round(float(abs(np.sort(E_[0]['G'][:, 0]) - np.sort(E_[1]['G'][:, 0])).max()), 2), 'mm, stands out', a['G'][:, 0].max().round(1))
# place in the skin picture: the free corner at its top left, 126 x 158 pixels of 1024
z0, y0 = a['flat'].min(0) - .7, a['flat'].max(0) + .7; Z0, Z1, Y0, Y1 = a['flat'][:, 0].max() + .7, a['flat'][:, 0].min() - .7, a['flat'][:, 1].max() + .7, a['flat'][:, 1].min() - .7; k = min(126 / (Z0 - Z1), 158 / (Y0 - Y1)); print('picture', round(k, 2), 'pixels per mm')
uvs = [np.c_[(Z0 - e['flat'][:, 0]) * k + 1, (Y0 - e['flat'][:, 1]) * k + 1] / 1024 * .375 for e in E_]
out = struct.pack('<4H', M, NU, NB + NF, len(E_[0]['inn']))
for e, uv in zip(E_, uvs): assert len(e['inn']) == len(E_[0]['inn']); out += PT[e['inn']].astype('<u2').tobytes() + PT[e['ids']].astype('<u2').tobytes() + np.round(e['off'] * 500).astype('<i2').tobytes() + np.round(uv * 160000).astype('<u2').tobytes() + e['w'].astype('u1').tobytes()
(here.parents[2] / 'models/characters/ear_g.bin').write_bytes(out); np.savez_compressed(here / 'ear_map.npz', C=a['C'], z0=Z0, y0=Y0, k=k, G=a['G'].astype('f4'), ix=a['ix'], uv=uvs[0], ra=PT[a['ra']], rb=PT[a['rb']], rw=a['rw'], out=along(OUT, .25, True)[0]); print('file', len(out))
