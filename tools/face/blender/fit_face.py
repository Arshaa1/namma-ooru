#!/usr/bin/env python3
"""Fits the head of the woman to face_ref.png with smooth radial basis functions and renders it in grey clay. Headless Blender:
    pip install bpy          (or: blender -b -P fit_face.py)
    python fit_face.py [--quick] [--no-render] [--render-only] [--close] [--before]      (--close: a nearer look, saved as face_close.png; --before: the head as it was)
In:  head_base.npz (her head from the game, millimetres, x her left, y up, z front), landmarks.json (find_landmarks.py).
Out: head_fit.npz (new places of the same points), face_preview.png (front, three quarter, side), fit_report.json. The game itself is not touched.
Protected: the neck stays; the back of the head is only made less deep at the very end; each ear keeps its form and is only drawn longer and turned out as one piece at the very end; each eye with its lids moves as one stiff piece; the inside of the mouth follows the line between the lips."""
import json, sys, numpy as np
from pathlib import Path
import bpy
from mathutils import Vector
here = Path(__file__).resolve().parent; argv = sys.argv; QUICK = '--quick' in argv
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)); G = lambda v, s: np.exp(-(np.asarray(v) / s) ** 2)
B = np.load(here / 'head_base.npz'); V0 = B['verts'].astype(float); F = B['tris']; EV0 = B['eye_verts'].astype(float); EF = B['eye_tris']; RIM = B['rims']; L = json.load(open(here / 'landmarks.json'))
front, quarter, own = (np.array(L[k]) for k in ('front', 'three_quarter', 'model_front')); LEFT, RIGHT = 473, 468

# ---------------------------------------------------------------- measuring the mesh
def normals(V):
    n = np.zeros_like(V); c = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    for i in range(3): np.add.at(n, F[:, i], c)
    return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9)
def depth(V, box, step):   # z of the skin seen from the front on a grid
    x0, x1, y0, y1 = box; W, H = int((x1 - x0) / step) + 1, int((y1 - y0) / step) + 1; D = np.full((H, W), -1e9); P = (V[:, :2] - [x0, y0]) / step
    for f in F:
        a, b, c = P[f]; lo = np.maximum(np.ceil(np.minimum(np.minimum(a, b), c)).astype(int), 0); hi = np.minimum(np.floor(np.maximum(np.maximum(a, b), c)).astype(int), [W - 1, H - 1])
        if (hi < lo).any(): continue
        d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(d) < 1e-9: continue
        X, Y = np.meshgrid(np.arange(lo[0], hi[0] + 1), np.arange(lo[1], hi[1] + 1)); u = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / d; v = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / d; w = 1 - u - v; k = (u >= -1e-6) & (v >= -1e-6) & (w >= -1e-6)
        S = D[lo[1]:hi[1] + 1, lo[0]:hi[0] + 1]; z = u * V[f[0], 2] + v * V[f[1], 2] + w * V[f[2], 2]; S[k] = np.maximum(S[k], z[k])
    return D
BOX, ST = (-90, 90, 1500, 1760), 0.5
def at(D, x, y): i, j = np.round((np.asarray(y) - BOX[2]) / ST).astype(int), np.round((np.asarray(x) - BOX[0]) / ST).astype(int); return D[np.clip(i, 0, D.shape[0] - 1), np.clip(j, 0, D.shape[1] - 1)]
def side_edge(V, turn, ys):   # leftmost edge of the turned head at each height, with the point that makes it
    t = np.radians(turn); S = -(V[:, 2] * np.sin(t) - V[:, 0] * np.cos(t)); E = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); a, b = V[E[:, 0], 1], V[E[:, 1], 1]; out = np.full(len(ys), np.nan); who = np.zeros(len(ys), int)
    for i, y in enumerate(ys):
        k = np.where((a <= y) & (b > y))[0]
        if len(k): u = (y - a[k]) / (b[k] - a[k]); s = S[E[k, 0]] * (1 - u) + S[E[k, 1]] * u; j = s.argmin(); out[i] = s[j]; who[i] = E[k[j], 0] if u[j] < .5 else E[k[j], 1]
    return out, who

# ---------------------------------------------------------------- the reference in millimetres
CONTOUR = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109]
LID = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246, 263, 249, 390, 373, 374, 380, 381, 382, 362, 398, 384, 385, 386, 387, 388, 466]
inner = np.array([i for i in range(468) if i not in CONTOUR and abs(own[i, 0]) < 52 and own[i, 1] < 1692]); fl = [1, -1]
a, b = front[inner] * fl, own[inner]; ac, bc = a.mean(0), b.mean(0); K = ((a - ac) * (b - bc)).sum() / ((a - ac) ** 2).sum(); T2 = (front[:, :2] * fl - ac) * K + bc; mid = T2[[9, 168, 6, 1, 2, 0, 13, 17, 152], 0].mean(); T2[:, 0] -= mid
O2 = own - [own[[9, 168, 6, 2, 0, 13, 17, 152], 0].mean(), 0]
def partner():   # same mark on the other side
    A = np.concatenate([T2[:468], O2[:468], quarter[:468] * 0], 1); M = A * [-1, 1, -1, 1, 0, 0]; return ((A[:, None] - M[None]) ** 2).sum(2).argmin(1)
PA = partner(); even = lambda P: np.c_[(P[:468, 0] - P[PA, 0]) / 2, (P[:468, 1] + P[PA, 1]) / 2]
T, O = even(T2), even(O2)
eye_px = (front[LEFT] + front[RIGHT])[1] / 2; row = lambda p: (ac[1] * -1 - p) * K + bc[1]          # height of a pixel row of the front view
# side view: same head, drawn a little smaller. Heights by nose, mouth and chin
SO = np.array(L['side_outline']); QO = np.array(L['three_quarter_outline']); tip = SO[SO[:, 0].argmin()]; chin_s = 921.7; eye_s = 655.0; f_s = (front[152, 1] - eye_px) / (chin_s - eye_s); m_ = [np.median(SO[max(0, i - 14):i + 15, 0]) for i in range(len(SO))]; hair = (SO[:, 1] > 585) & (SO[:, 1] < 668); SO[:, 0] = np.where(hair, m_, SO[:, 0])      # single hairs of brow and lashes stick out of the outline: taken away
side_y = row(eye_px + (SO[:, 1] - eye_s) * f_s); side_z = -(SO[:, 0] - tip[0]) * K * f_s
TIP = 107.4; side_z += TIP      # the tip of the nose keeps its distance to the ear
under = np.array(L['chin_underside'], float); UNDER = np.c_[row(eye_px + (under[:, 1] - eye_s) * f_s), TIP - (under[:, 0] - tip[0]) * K * f_s]; UNDER = UNDER[UNDER[:, 1] < 74]
PROF = np.c_[side_y, side_z]; PROF = PROF[(PROF[:, 0] < 1712) & (PROF[:, 0] > UNDER[:, 0].min()) & (PROF[:, 1] > 66)]; LINE = np.r_[PROF, UNDER]      # forehead to chin, then back under the chin to the throat
# three quarter view: how far the head is turned, from the pairs of marks, then the depth of every mark on the near side
qe = (quarter[LEFT] + quarter[RIGHT])[1] / 2; f_q = (front[152, 1] - eye_px) / (quarter[152, 1] - qe); QX, QY = quarter[:, 0] * K * f_q, row(eye_px + (quarter[:, 1] - qe) * f_q)
pairs = [i for i in inner if 8 < T[i, 0] < 40]; TURN = np.degrees(np.arccos(np.clip(np.median([(QX[i] - QX[PA[i]]) / (2 * T[i, 0]) for i in pairs]), .5, .98))); sn, cs = np.sin(np.radians(TURN)), np.cos(np.radians(TURN))
prof_z = lambda y: np.interp(y, PROF[::-1, 0], PROF[::-1, 1]); ml = [9, 8, 168, 6, 197, 195, 5, 4, 164, 199, 175, 200]; QC = np.median([QX[i] + prof_z(T[i, 1]) * sn for i in ml]); Z3 = (QC + T[:, 0] * cs - QX[:468]) / sn
own3 = np.array(L['model_three_quarter'])[:468]; ot = np.radians(L['model_turn']); ZO = (O[:, 0] * np.cos(ot) - own3[:, 0]) / np.sin(ot)
print('scale %.4f mm/pixel, turned %.1f degrees' % (K, TURN))

# ---------------------------------------------------------------- the smooth field
SOFT = 6.   # millimetres: the field is round, not pointed, at every mark
class Field:   # multiquadric in space: f(p) = plane + sum of weights * sqrt(distance^2 + SOFT^2)
    def __init__(s, P, D, soft): s.P = P; n = len(P); R = np.sqrt(((P[:, None] - P[None]) ** 2).sum(2) + SOFT ** 2); A = np.zeros((n + 4, n + 4)); A[:n, :n] = -R + np.diag(soft); A[:n, n] = 1; A[:n, n + 1:] = (P - P.mean(0)) / 50; A[n:, :n] = A[:n, n:].T; s.w = np.linalg.solve(A, np.r_[D, np.zeros((4, D.shape[1]))])
    def __call__(s, Q): n = len(s.P); return np.concatenate([-np.sqrt(((q[:, None] - s.P[None]) ** 2).sum(2) + SOFT ** 2) @ s.w[:n] + s.w[n] + (q - s.P.mean(0)) / 50 @ s.w[n + 1:] for q in np.array_split(Q, max(1, len(Q) // 800))])
D0 = depth(V0, BOX, ST); X0, Y0, Z0 = V0.T; AX = abs(X0)
# how much deeper or flatter each place of the reference is than the same place of her head, both read in the same way, evened out over about 12 mm
side_px = lambda px: TIP - (px - tip[0]) * K * f_s; ml = np.array(ml); ZO += np.median(at(D0, O[ml, 0] * 0, O[ml, 1]) - ZO[ml]); good = np.array([i for i in inner if 6 < O[i, 0] < 50 and at(D0, *O[i]) > 0]); raw = Z3[good] - ZO[good]; raw -= np.median(raw) - np.median(np.clip(raw, -6, 6))
SIDE = [([O[291, 0], O[291, 1]], side_px(768.) - at(D0, *O[291])), ([O[358, 0], O[358, 1]], side_px(751.3) - at(D0, *O[358]))]      # corner of the mouth and back of the nostril, read by eye in the side view
def deeper(x, y): w = G(np.hypot(O[good, 0] - x, O[good, 1] - y), 12); a, b = (w * np.clip(raw, -7, 7)).sum(), w.sum(); u = [3 * G(np.hypot(p[0] - x, p[1] - y), 9) for p, _ in SIDE]; return (a + sum(k * d for k, (_, d) in zip(u, SIDE))) / (b + sum(u) + 1e-6)
# ---- what is protected
ear = sm(61, 67, AX) * (1 - sm(6, 14, Z0)) * sm(1596, 1606, Y0) * (1 - sm(1686, 1696, Y0)); still = np.maximum.reduce([ear, 1 - sm(-22, 2, Z0), 1 - sm(1518, 1534, Y0 + .12 * (Z0 - 60)), sm(1694, 1722, Y0)])
EYES = []; stiff = np.zeros((2, len(V0)))
for e in range(2): R = V0[RIM[e]]; c = R.mean(0); h = np.sqrt(((V0[:, 0] - c[0]) / 1.25) ** 2 + (V0[:, 1] - c[1]) ** 2 + ((V0[:, 2] - c[2]) * .55) ** 2); stiff[e] = 1 - sm(13.5, 28, h); EYES.append((np.sign(c[0]), c))
mouth = (AX < 25) & (Y0 > 1572) & (Y0 < 1602) & (Z0 > 40) & (Z0 < at(D0, X0, Y0) - 2.2); print('inside the mouth', int(mouth.sum()), 'points, ears and still', int((still > .5).sum()), 'eyes', int((stiff.max(0) > .5).sum()))
# where each eye goes, as one piece: apart as in the front view, forward as in the side view (cornea behind the root of the nose)
gap = (front[LEFT, 0] - front[RIGHT, 0]) * K / 2 - (own[LEFT, 0] - own[RIGHT, 0]) / 2; cornea = 12.7; go = float(np.clip(prof_z(1657) - cornea - EV0[:, 2].max(), -4, 4)); EYE = [np.array([s * gap, 0.1, go]) for s, _ in EYES]; print('each eye moves', np.round(EYE[1], 2))
def protect(D):   # the field, held back where something is protected
    D = D * (1 - still)[:, None]
    for e in range(2): D = D * (1 - stiff[e])[:, None] + EYE[e] * stiff[e][:, None]
    return D
lip = np.where((AX < 25) & (abs(Y0 - 1586) < 2.2) & ~mouth & (Z0 > 60))[0]
MEET = [(i, j) for i in lip for j in lip if i < j and np.linalg.norm(V0[i] - V0[j]) < .8]      # upper and lower lip where they touch: they stay together
SAME = {}      # points of the middle line that lie on the same place stay on the same place
for i in np.where((AX < .4) & (Z0 > 30) & (abs(Y0 - 1586.5) > 2.6))[0]: SAME.setdefault(next((j for j in SAME if np.linalg.norm(V0[i] - V0[j]) < .06), i), []).append(i)
SAME = {k: v for k, v in SAME.items() if len(v) > 1}
NB = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); NB = np.unique(np.r_[NB, NB[:, ::-1]], axis=0); NC = np.bincount(NB[:, 0], minlength=len(V0))[:, None] + 1e-9
def flat(T3):   # long thin triangles without any width: which corner lies on the line between the two others, and where
    a, b, c = V0[F[:, 0]], V0[F[:, 1]], V0[F[:, 2]]; out = []; len_ = np.stack([np.linalg.norm(c - b, axis=1), np.linalg.norm(a - c, axis=1), np.linalg.norm(b - a, axis=1)], 1); h = np.linalg.norm(np.cross(b - a, c - a), axis=1) / (len_.max(1) + 1e-9)
    for f in np.where(h < T3)[0]: i = len_[f].argmax(); C, A, Q = F[f][i], F[f][(i + 1) % 3], F[f][(i + 2) % 3]; d = V0[Q] - V0[A]; out.append((C, A, Q, float(np.clip((V0[C] - V0[A]) @ d / (d @ d + 1e-12), 0, 1))))
    return out
THIN = [q for q in flat(.12) if not (mouth[list(q[:3])].any() or still[q[0]] > .5 or stiff[:, q[0]].max() > .5)]; print('triangles without width', len(THIN))
RIDGE = np.where((AX < .6) & (Y0 > 1621) & (Y0 < 1702) & (Z0 > at(D0, X0, Y0) - 1.5))[0]; CORNER = G(np.hypot(AX - 25.5, Y0 - 1587), 7) * (Z0 > 55) * ~mouth
def ridge(V):   # the many points on the middle line of the nose and forehead lie on one smooth curve
    y, z = V[RIDGE, 1], V[RIDGE, 2]; out = V.copy(); far_ = np.abs(y[:, None] - y[None]); w = G(far_, 4.5)
    for i, v in enumerate(RIDGE): c = np.polyfit(y - y[i], z, 2, w=np.sqrt(w[i])); out[v, 2] = c[2]; out[v, 0] = V[v, 0] * .5 if AX[v] < .3 else V[v, 0]
    return out
def follow(V, even=6):   # evens out the movement (never the shape itself), then the inside of the mouth goes with the line between the lips
    V = ridge(V); D = V - V0; free = (1 - np.maximum(still, stiff.max(0)))[:, None]
    for _ in range(even): A = np.zeros_like(D); np.add.at(A, NB[:, 0], D[NB[:, 1]]); D = D + (A / NC - D) * .5 * free
    for _ in range(25 if even else 0): A = np.zeros_like(D); np.add.at(A, NB[:, 0], D[NB[:, 1]]); D = D + (A / NC - D) * .6 * (free * CORNER[:, None])      # calmer at the corners of the mouth
    for _ in range(4):
        for i, j in MEET: D[i] = D[j] = (D[i] + D[j]) / 2
    for _ in range(12):
        D[AX < .02, 0] = 0      # the middle stays in the middle
        for v in SAME.values(): D[v] = D[v].mean(0)
        for C, A, Q, t in THIN: D[C] = D[A] * (1 - t) + D[Q] * t      # they stay without width, so no line shows on the nose
    for v in np.where(mouth)[0]: w = G(X0[lip] - X0[v], 2.5) + 1e-9; D[v] = (D[lip] * w[:, None]).sum(0) / w.sum()
    return V0 + D

# ---------------------------------------------------------------- 1. the marks
P, D, soft = [], [], []
def mark(p, d, s): P.append(p); D.append(d); soft.append(s)
for i in inner:
    x, y = O[i]; z = at(D0, x, y)
    if z < 0 or i in LID or min(np.hypot((x - c[0]) / 1.25, y - c[1]) for _, c in EYES) < 12: continue
    d = np.array([T[i, 0] - x, T[i, 1] - y, 0.]); near = 6 < x; j = i if near else PA[i]
    if abs(x) <= 6: dz = prof_z(T[i, 1]) - z if y > 1612 or y < 1604 else 0
    else: dz = deeper(abs(x), y)
    d[2] = np.clip(dz, -7, 7); mark([x, y, z], d, 6. if abs(x) <= 6 else 16.)
for s, c in EYES:
    for q in V0[RIM[0 if s == EYES[0][0] else 1]][::2]: mark(q, EYE[0 if s == EYES[0][0] else 1], .5)
hold = np.where(still > .97)[0]; rng = np.random.default_rng(1); pick = [hold[rng.integers(len(hold))]]; dist = np.full(len(hold), 1e9)
for _ in range(170): dist = np.minimum(dist, np.linalg.norm(V0[hold] - V0[pick[-1]], axis=1)); pick.append(hold[dist.argmax()])
for v in pick: mark(V0[v], np.zeros(3), .5)
P, D, soft = np.array(P), np.array(D), np.array(soft); med = np.median(D[(abs(P[:, 0]) > 6) & (soft == 16.), 2]); V = follow(V0 + protect(Field(P, D, soft)(V0))); print('marks', len(P), 'middle depth change', round(float(med), 2))

# ---------------------------------------------------------------- 2. the outlines, three rounds: profile, three quarter, jaw from the front
def jaw_ref(): c = T[[i for i in CONTOUR if T[i, 1] < 1625]]; c = np.r_[c, [[0, (T2[152, 1])]]]; c[:, 0] = abs(c[:, 0]); return c
J = jaw_ref(); ANG = np.radians(np.arange(-88, -8, 5)); C0 = np.array([0, 1590.])
def polar(c): d = c - C0; return np.arctan2(d[:, 1], d[:, 0]), np.hypot(*d.T)
ja, jr = polar(J); o = ja.argsort(); jr_at = lambda t: np.interp(t, ja[o], jr[o])
def jaw_own(V):   # walk outwards until the skin drops away
    D = depth(V, BOX, ST); out = []
    for t in ANG:
        r = np.arange(20, 85, .5); x, y = C0[0] + r * np.cos(t), C0[1] + r * np.sin(t); z = (at(D, x, y) + at(D, -x, y)) / 2; k = np.where((z[:-1] - z[1:] > 5) | (z[1:] < -8))[0]; k = k[0] if len(k) else len(r) - 1; out.append((r[k], x[k], y[k], z[k]))
    return np.array(out)
ys = np.arange(1548, 1700, 2.); report = {}; REDO = '--render-only' in argv or '--before' in argv
seg = np.gradient(LINE, axis=0); seg = np.array([np.convolve(np.pad(c, 4, 'edge'), np.ones(9) / 9, 'valid') for c in seg.T]).T; pn = np.c_[seg[:, 1] * -1, seg[:, 0]] * -1; pn /= np.linalg.norm(pn, axis=1, keepdims=True); pn *= np.sign(pn[len(PROF) // 3, 1])      # which way the outline looks
def middle(V):   # her own middle line, skin only
    D = depth(V, BOX, ST); return np.where((abs(V[:, 0]) < .4) & ((V[:, 1] < 1572) | (V[:, 2] > at(D, V[:, 0] * 0, V[:, 1]) - 1.2)) & (V[:, 1] > 1530) & (V[:, 1] < 1700) & (V[:, 2] > 36))[0]
def line_gap(V):   # from each place of the reference outline to the cut through the middle of her head
    global WHERE; x = V[F, 0]; k = np.where((x.min(1) <= .02) & (x.max(1) >= -.02) & (V[F, 2].min(1) > 30) & (V[F, 1].min(1) > 1530) & (V[F, 1].max(1) < 1712))[0]; E = np.concatenate([F[k][:, [0, 1]], F[k][:, [1, 2]], F[k][:, [2, 0]]]); E = E[(abs(V[E, 0]) < .4).all(1)]; a, b = V[E[:, 0], 1:], V[E[:, 1], 1:]; R = LINE[::3]; R = R[(R[:, 0] < 1700) & (R[:, 1] > 40)]; WHERE = R
    t = np.clip(((R[:, None] - a) * (b - a)).sum(2) / (((b - a) ** 2).sum(1) + 1e-9), 0, 1); return np.linalg.norm(R[:, None] - a - t[..., None] * (b - a), axis=2).min(1)
def measure(V):
    q, _ = side_edge(V, TURN, ys); r = jaw_own(V); zq = np.interp(ys, row(eye_px + (QO[::-1, 1] - qe) * f_q), QO[::-1, 0] * K * f_q) - QC
    return dict(profile=line_gap(V), three_quarter=q - zq, jaw=r[:, 0] - jr_at(ANG)), r
lab = lambda V: {k: [round(float(np.sqrt(np.nanmean(v ** 2))), 2), round(float(np.nanmax(abs(v))), 2)] for k, v in measure(V)[0].items()}
report['before'] = lab(V0); report['after marks'] = lab(V)
# fullness that marks and outlines do not show, judged by eye from the front and three quarter panels: rounder tip and back of the nose, fuller lips with a clear border, softer ends of the lips
LIPS = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146]; poly = O[LIPS]
def border(x, y):   # distance to the border of the lips, inside positive
    q = np.c_[x, y]; a, b = poly, np.roll(poly, -1, 0); d = b - a; t = np.clip(((q[:, None] - a) * d).sum(2) / (d ** 2).sum(1), 0, 1); m = np.linalg.norm(q[:, None] - a - t[..., None] * d, axis=2).min(1)
    c = ((a[:, 1] > q[:, 1:]) != (b[:, 1] > q[:, 1:])) & (q[:, :1] < d[:, 0] * (q[:, 1:] - a[:, 1]) / (d[:, 1] + 1e-12) + a[:, 0]); return m * np.where(c.sum(1) % 2, 1, -1)
bd = border(X0, Y0); in_front = sm(60, 72, Z0); ends = 1 - sm(13, 22, AX)
tip_ = G(AX - 7, 4.5) * G(Y0 - 1617.5, 7) * sm(82, 94, Z0); back_ = G(AX - 5.5, 3) * sm(1618, 1628, Y0) * (1 - sm(1648, 1664, Y0)) * sm(82, 90, Z0)
lips_ = (1.15 * sm(-.3, 2.4, bd) * (bd > -3) - .45 * G(bd + 2.2, 1.7) * (bd < 0)) * ends * in_front; end_ = -1.2 * G(np.hypot(AX - 20.2, Y0 - 1587.5), 2.6) * in_front
# the finder reads the wings of her small nose too far out. Measured by hand in the same scale: wings 34 mm in the reference and 24 mm on her, nostrils 17 and 9 mm apart
wide = np.where(AX < 10, np.sin(np.pi / 2 * np.clip(AX / 10, 0, 1)), 1 - sm(10, 27, AX)) * np.interp(Y0, [1597, 1605, 1622, 1632, 1642, 1655, 1668], [0, 4.4, 4.4, 3.2, 2.0, 1.1, 0]) * sm(60, 74, Z0)
FORM = V; V = follow(V + np.c_[np.sign(X0) * (.8 * tip_ + wide), 0 * tip_, 1.0 * tip_ + .9 * back_ + lips_ + end_] * (1 - stiff.max(0))[:, None], 1); FORM = V - FORM
RUB = (np.maximum(sm(1606, 1611, Y0) * (1 - sm(1624, 1632, Y0)) * (1 - sm(8, 13, AX)) * sm(94, 98, Z0), .8 * (1 - sm(3, 6, AX)) * sm(1595, 1598, Y0) * (1 - sm(1605, 1608, Y0)) * sm(84, 90, Z0)) * ~mouth)[:, None]
for turn in range(0 if REDO else 2 if QUICK else 5):
    M, r = measure(V); n = normals(V); P, D, soft = [], [], []
    for v in middle(V):   # nearest place on the profile that looks the same way
        d = LINE - V[v, 1:]; k = n[v, 1:] @ pn.T > .55
        if not k.any(): continue
        c = np.where(k)[0][np.hypot(*d[k].T).argmin()]; e = d[c]
        if np.hypot(*e) < 12: mark(V[v], np.r_[0, np.clip(pn[c] * (e @ pn[c]), -5, 5)], 4.)
    _, who = side_edge(V, TURN, ys)
    for y, v, e in zip(ys, who, M['three_quarter']):   # far cheek, brow and chin, and the same on the near side
        if np.isfinite(e) and abs(V[v, 0]) > 5 and stiff[:, v].max() < .3 and y < 1692:
            for s in (1, -1): mark([s * abs(V[v, 0]), *V[v, 1:]], np.array([s * cs, 0, sn]) * np.clip(e, -3, 3) * .7, 14.)
    for (rad, x, y, z), t in zip(r, ANG):   # jaw
        e = np.clip(jr_at(t) - rad, -4, 4)
        for s in (1, -1): mark([s * x, y, z], np.array([s * np.cos(t), np.sin(t), 0]) * e * .8, 10.)
    for i in inner[::2]:   # the marks keep their place in the front view
        x, y = O[i]; q = np.linalg.norm(V0[:, :2] - [x, y], axis=1) + 1e3 * (V0[:, 2] < at(D0, x, y) - 3); v = q.argmin()
        if q[v] < 2.5 and stiff[:, v].max() < .2: e = np.array([*(T[i] - [x, y] + FORM[v, :2] - (V[v] - V0[v])[:2]), 0]); mark(V[v], np.clip(e, -2, 2) * .6, 25.)
    for v in pick: mark(V[v], np.zeros(3), .5)
    for e, (s, c) in enumerate(EYES):
        for q in RIM[e][::2]: mark(V[q], np.zeros(3), .5)
    V = follow(V + Field(np.array(P), np.array(D), np.array(soft))(V) * (1 - np.maximum(still, stiff.max(0)))[:, None])
    for e in range(2): V = V + (V0 + EYE[e] - V) * (stiff[e] ** 3)[:, None]      # the skin round the eye is drawn after the eye, so the change to the cheek is gradual
    if turn < 4:      # the tip of the nose and the place under it are rubbed smooth, the next round brings the outline back
        for _ in range(3): A = np.zeros_like(V); np.add.at(A, NB[:, 0], V[NB[:, 1]]); V = V + (A / NC - V) * .4 * RUB
        V = follow(V, 0)
    report['round %d' % (turn + 1)] = lab(V)
# ---- both sides the same
key = {}; U = B['untouched'].astype(float)
for i, u in enumerate(U): key.setdefault(tuple(np.round(u / .5).astype(int)), []).append(i)
tw = np.arange(len(V))
for i, u in enumerate(U):
    k = np.round(u * [-1, 1, 1] / .5).astype(int); c = [j for a in (-1, 0, 1) for b in (-1, 0, 1) for d in (-1, 0, 1) for j in key.get((k[0] + a, k[1] + b, k[2] + d), [])]
    if c: e = np.linalg.norm(U[c] - u * [-1, 1, 1], axis=1); tw[i] = c[e.argmin()] if e.min() < .8 else i
D = V - V0; D = np.where((tw != np.arange(len(V)))[:, None] | (abs(U[:, :1]) < .1), (D + D[tw] * [-1, 1, 1]) / 2, D); V = V0 + D; V = follow(V, 0)
ball = G(AX, 5.2) * G(Y0 - 1616.5, 6.5) * sm(88, 98, Z0); dip = G(AX - 10.2, 2.6) * G(Y0 - 1618, 6.5) * sm(78, 88, Z0); low_ = G(AX, 4.5) * G(Y0 - 1609.5, 4.2) * sm(86, 95, Z0)
V = V + np.c_[-np.sign(X0) * (.9 * dip + .5 * G(AX - 7, 2.6) * G(Y0 - 1611, 4) * sm(88, 96, Z0)), -1.15 * low_ + .3 * ball, 1.2 * ball - 1.3 * dip + .3 * low_] * (1 - stiff.max(0))[:, None]
# ---- ears and neck, last of all: each ear is one piece that is drawn longer downwards and turned away from the head, without a mark on it that could pinch. Sizes from the front and the back view
skull = np.interp(Y0, [1590, 1605, 1613, 1621, 1637, 1653, 1669, 1685], [57, 55, 55.5, 57, 60, 63, 66, 70]); flap = sm(1, 8, AX - skull) * (1 - sm(4, 13, Z0)) * sm(-60, -52, Z0) * sm(1596, 1606, Y0) * (1 - sm(1684, 1692, Y0))
root_ = sm(-9, 1, AX - skull) * (1 - sm(4, 16, Z0)) * sm(-34, -22, Z0) * G(Y0 - 1606, 13)      # the skin below the lobe goes down with it
down = np.maximum(flap * 7.5 * np.clip((1660 - Y0) / 48, -.4, 1.05), root_ * 5.5); out_ = flap * 3.6 * sm(2, -26, Z0) + flap * 1.8 * G(Y0 - 1620, 12)
V = V + np.c_[np.sign(X0) * out_ + X0 / 45 * 2.8 * G(Y0 - 1563, 11) * (1 - sm(0, 24, Z0)) * sm(-70, -45, Z0), -down, 0 * down]
# the back of the head: 200 mm deep before, 186 mm in the side view without the hair. Drawn in softly behind the ears, nothing below the nape
V[:, 2] += 15.0 * sm(-52, -106, Z0) * sm(1588, 1652, Y0) * (1 - flap); D = V - V0
EV = EV0 + np.where(EV0[:, :1] > 0, EYE[1] if EYES[1][0] > 0 else EYE[0], EYE[0] if EYES[1][0] > 0 else EYE[1]); report['final'] = lab(V)
# ---- proof that nothing protected was bent
e_ = np.concatenate([F[:, [0, 1]], F[:, [1, 2]]]); ln = lambda W, k: np.linalg.norm(W[e_[k, 0]] - W[e_[k, 1]], axis=1); far = lambda k: round(float(abs(ln(V, k) - ln(V0, k)).max()), 3); rk = np.isin(e_, RIM).all(1)
flip = (np.cross(V0[F[:, 1]] - V0[F[:, 0]], V0[F[:, 2]] - V0[F[:, 0]]) * np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])).sum(1); big = np.linalg.norm(np.cross(V0[F[:, 1]] - V0[F[:, 0]], V0[F[:, 2]] - V0[F[:, 0]]), axis=1) > .05
report['protected'] = dict(ears_longest_way_mm=round(float(np.linalg.norm(D[ear > .97], axis=1).max()), 2), eyelid_edges_changed_mm=far(rk), neck_moved_mm=round(float(np.linalg.norm(D[Y0 < 1500], axis=1).max()), 3), left_right_difference_mm=round(float(max(np.linalg.norm(D - D[tw] * [-1, 1, 1], axis=1)[tw != np.arange(len(V))].max(), abs(D[AX < .02, 0]).max())), 3), triangles_turned_over=int(((flip < 0) & big).sum()), biggest_move_mm=round(float(np.linalg.norm(D, axis=1).max()), 2)); g = line_gap(V); report['profile_places_mm'] = {n: round(float(g[(WHERE[:, 0] >= a) & (WHERE[:, 0] < b) & (WHERE[:, 1] > 66)].max()), 2) for n, a, b in (('forehead', 1668, 1700), ('root_and_back_of_nose', 1624, 1668), ('tip_and_under_nose', 1604, 1624), ('lips', 1576, 1604), ('chin', 1548, 1576))}; report['profile_places_mm']['under_the_chin'] = round(float(g[WHERE[:, 1] <= 66].max()), 2); report['scale_mm_per_pixel'] = round(K, 4); report['three_quarter_turn'] = round(float(TURN), 1)
for k, v in report.items() if not REDO else (): print('%-14s' % k, v)
if REDO: S_ = np.load(here / 'head_fit.npz'); V, EV = S_['verts'].astype(float), S_['eye_verts'].astype(float)
else: json.dump(report, open(here / 'fit_report.json', 'w'), indent=1), np.savez_compressed(here / 'head_fit.npz', verts=V.astype('f4'), eye_verts=EV.astype('f4'), body_point=B['body_point'], body_points=B['body_points'])

# ---------------------------------------------------------------- 3. grey clay in Blender (Blender: z up, she looks along -y)
if '--no-render' in argv: sys.exit()
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; to = lambda W: [(x / 100, -z / 100, y / 100) for x, y, z in W]
clay = bpy.data.materials.new('clay'); clay.use_nodes = True; bs = next(n for n in clay.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); bs.inputs['Base Color'].default_value = (.36, .36, .36, 1); bs.inputs['Roughness'].default_value = .85
def turned(tris):   # the clay copy only: a triangle without width gives its longest side to the neighbour (edge flip), so the light runs over it evenly
    T3 = [list(map(int, t)) for t in tris]; own_ = {}
    for i, t in enumerate(T3):
        for k in range(3): own_.setdefault((t[k], t[(k + 1) % 3]), i)
    for _ in range(4):
        for C, A, Q, _t in flat_now(T3):
            i = next((own_.get(e) for e in ((A, Q), (Q, A)) if own_.get(e) is not None and C in T3[own_[e]]), None)
            if i is None: continue
            t = T3[i]; k = t.index(C); a, b = t[(k + 1) % 3], t[(k + 2) % 3]; j = own_.get((b, a))
            if j is None or C in T3[j]: continue
            x = next(v for v in T3[j] if v not in (a, b)); T3[i], T3[j] = [C, a, x], [C, x, b]
            for n in (i, j):
                for k in range(3): own_[(T3[n][k], T3[n][(k + 1) % 3])] = n
            own_.pop((a, b), None); own_.pop((b, a), None)
    return np.array(T3)
def flat_now(T3):
    global F; keep, F = F, np.array(T3); out = [q for q in flat(.12) if not mouth[list(q[:3])].any()]; F = keep; return out
join = np.arange(len(V0))
for k, v in SAME.items(): join[v] = k
FC = join[F]; FC = turned(FC[(FC[:, 0] != FC[:, 1]) & (FC[:, 1] != FC[:, 2]) & (FC[:, 0] != FC[:, 2])])
def even_normals(W, tris):   # smooth light over the needle triangles of the nose ridge, as js/herface.js noseLine does in the game
    a, b, c = (W[tris[:, i]] for i in range(3)); n = np.zeros_like(W); fn = np.cross(b - a, c - a); fn /= np.linalg.norm(fn, axis=1, keepdims=True) + 1e-9
    for i, (p, q, r_) in enumerate(((a, b, c), (b, c, a), (c, a, b))): u, v = q - p, r_ - p; an = np.arccos(np.clip((u * v).sum(1) / (np.linalg.norm(u, axis=1) * np.linalg.norm(v, axis=1) + 1e-9), -1, 1)); np.add.at(n, tris[:, i], fn * an[:, None])
    n = n[join]; n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9; k = ((AX < 3.5) & (Y0 > 1597) & (Y0 < 1702) & (Z0 > 60)).astype(float)[:, None]
    for _ in range(5): A = np.zeros_like(n); np.add.at(A, NB[:, 0], n[NB[:, 1]]); m_ = A / NC; n = n + (m_ - n) * .7 * k; n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    return n
if '--before' in argv: V, EV = V0, EV0
def add(name, W, tris, groups=()):
    me = bpy.data.meshes.new(name); me.from_pydata(to(W), [], [tuple(map(int, t)) for t in tris]); me.update(); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); me.materials.append(clay)
    for n, w in groups: g = ob.vertex_groups.new(name=n); [g.add([int(i)], float(w[i]), 'REPLACE') for i in np.where(w > .01)[0]]
    return ob
head = add('Head', V0, FC, [('protect_ears', ear), ('protect_eyes', stiff.max(0)), ('protect_mouth', mouth.astype(float)), ('protect_still', still)]); head.shape_key_add(name='game head'); k = head.shape_key_add(name='fit to face_ref'); k.data.foreach_set('co', np.array(to(V)).ravel()); k.value = 1; me = head.data; me.vertices.foreach_set('co', np.array(to(V)).ravel()); nn = even_normals(V, FC); me.normals_split_custom_set_from_vertices([(x, -z, y) for x, y, z in nn]); add('Eyes', EV, EF)
def lamp(p, e, size): l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = size; o = bpy.data.objects.new('l', l); o.location = p; o.rotation_euler = (Vector((0, -.2, 15.9)) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o); return o
rig = bpy.data.objects.new('rig', None); sc.collection.objects.link(rig)
for p, e, z in (((-4, -5.5, 19), 330, 2.2), ((5, -4.5, 16.2), 75, 4), ((0, 5, 19), 160, 3)): lamp(p, e, z).parent = rig
wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True; bg = next(n for n in wd.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (.82, .84, .86, 1); bg.inputs[1].default_value = .38
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; W, H = (620, 800) if QUICK else (900, 1160); cam.ortho_scale = 1.62 if '--close' in argv else 3.1
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 12 if QUICK else 24; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 3; sc.render.resolution_x, sc.render.resolution_y = W, H; sc.view_settings.view_transform = 'Standard'; sc.render.film_transparent = False; shots = []
for i, (name, turn) in enumerate((('front', 0), ('three_quarter', TURN), ('side', 90))):   # turned to the left of the picture, as in the reference
    t = np.radians(turn); co.location = (np.sin(t) * 12, -np.cos(t) * 12, 16.17) if '--close' not in argv else (np.sin(t) * 12 + np.cos(t) * (0, 0, -.62)[i], -np.cos(t) * 12 + np.sin(t) * (0, 0, -.62)[i], 16.1); co.rotation_euler = (np.pi / 2, 0, t); rig.rotation_euler = (0, 0, t)
    sc.render.filepath = str(here / ('_%d_%s.png' % (len(argv), name))); sc.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True); im = bpy.data.images.load(sc.render.filepath); a = np.empty(W * H * 4, 'f4'); im.pixels.foreach_get(a); shots.append(a.reshape(H, W, 4)); Path(sc.render.filepath).unlink()
A = np.concatenate(shots, 1); im = bpy.data.images.new('sheet', W * 3, H); im.pixels.foreach_set(A.ravel()); im.filepath_raw = str(here / (('before_' if '--before' in argv else '') + ('face_close.png' if '--close' in argv else 'face_preview.png'))); im.file_format = 'PNG'; im.save(); print('saved', im.filepath_raw)
