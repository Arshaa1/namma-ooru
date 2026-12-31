#!/usr/bin/env python3
"""Skin and eyebrows of the grown woman from face_ref.png: python3 photo_skin.py (after fit_face.py; needs numpy, pillow, scipy). Writes img/face_g.webp and img/brow_g.webp.
Only the detail of the photo is taken (how much lighter, darker or redder a place is than the skin round it), never its light or its skin colour: the game gives her any skin tone. Front panel for the face, side panel for the cheeks.
Eyebrows, hair and lashes are taken out of the skin; the eyebrows get a picture of their own, so they keep the colour of her hair."""
import json, numpy as np
from pathlib import Path
from PIL import Image
from scipy.interpolate import RBFInterpolator
from scipy.ndimage import gaussian_filter as gf, map_coordinates as mc, median_filter, grey_closing
here = Path(__file__).resolve().parent; IMG = here.parents[2] / 'img'; N = 1024; rng = np.random.default_rng(5)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)); G = lambda v, s: np.exp(-(np.asarray(v) / s) ** 2)
A, F, U = np.load(here / 'head_base.npz'), np.load(here / 'head_fit.npz'), np.load(here / 'head_uv.npz'); L = json.load(open(here / 'landmarks.json')); R = json.load(open(here / 'fit_report.json')); K = R['scale_mm_per_pixel']
m = int(A['body_points']); new, old = np.full((m, 3), np.nan), np.full((m, 3), np.nan); new[A['body_point']] = F['verts']; old[A['body_point']] = A['verts']; P, O, uv, T = new[U['point']], old[U['point']], U['uv'].astype(float), U['tris']; T = T[np.isfinite(P[T]).all((1, 2))]
n = np.zeros((m, 3)); W = U['point'][T]; c = np.cross(new[W[:, 1]] - new[W[:, 0]], new[W[:, 2]] - new[W[:, 0]])
for i in range(3): np.add.at(n, W[:, i], c)
n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12
def raster(attr, size=N, at=(0, 0), span=.375, uv=uv):
    out = np.full((size, size, attr.shape[1]), np.nan); p = (uv - at) / span * size - .5
    for f in T:
        a, b, c = p[f]; lo = np.maximum(np.floor(np.minimum(np.minimum(a, b), c)).astype(int) - 1, 0); hi = np.minimum(np.ceil(np.maximum(np.maximum(a, b), c)).astype(int) + 1, size - 1)
        if (hi < lo).any(): continue
        X, Y = np.meshgrid(np.arange(lo[0], hi[0] + 1), np.arange(lo[1], hi[1] + 1)); D = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(D) < 1e-9: continue
        l = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / D; q = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / D; r = 1 - l - q; k = (l >= -.03) & (q >= -.03) & (r >= -.03)
        out[Y[k], X[k]] = l[k][:, None] * attr[f[0]] + q[k][:, None] * attr[f[1]] + r[k][:, None] * attr[f[2]]
    return out
M = raster(np.concatenate([P, n[U['point']], O], 1)); hole = np.isnan(M[:, :, 0]); x, y, z, nx, ny, nz, ox, oy, oz = np.nan_to_num(M).transpose(2, 0, 1); X = abs(x)
# ---------------- the photo, in millimetres. ex, ey: height of the eyes in the panel
ph = np.array(Image.open(here / 'face_ref.png').convert('RGB')).astype(float) / 255; front = np.array(L['front']); eye = front[[468, 473]].mean(0); mid = front[[9, 168, 6, 1, 2, 0, 13, 17, 152], 0].mean(); EY = 1655.0
to_mm = lambda p: np.c_[(p[:, 0] - mid) * K, EY - (p[:, 1] - eye[1]) * K]; to_px = lambda a, b: (a / K + mid, (EY - b) / K + eye[1]); FM = to_mm(front)
# ---------------- marks on both: opening of the eyes, borders of the lips. The photo is bent (about a millimetre) until they lie on each other
V = F['verts'].astype(float); C1, C2 = [], []
RINGS = ([263, 249, 390, 373, 374, 380, 381, 382, 362, 398, 384, 385, 386, 387, 388, 466], [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246])
for rim in A['rims']:
    q = V[rim][:, :2]; ring = FM[RINGS[0 if q[:, 0].mean() > 0 else 1]]; cq, cr = q.mean(0), ring.mean(0); half = lambda a: (a.max(0) - a.min(0)) / 2; ca, cb = (q.max(0) + q.min(0)) / 2, (ring.max(0) + ring.min(0)) / 2; an = np.arctan2((q[:, 1] - ca[1]) / half(q)[1], (q[:, 0] - ca[0]) / half(q)[0]); bn = np.arctan2((ring[:, 1] - cb[1]) / half(ring)[1], (ring[:, 0] - cb[0]) / half(ring)[0])
    for t, r in zip(bn, ring): j = np.argsort(abs(np.angle(np.exp(1j * (an - t)))))[:2]; w = 1 / (abs(np.angle(np.exp(1j * (an[j] - t)))) + 1e-3); C1.append((q[j] * w[:, None]).sum(0) / w.sum()); C2.append(r)
us = np.arange(0, 24.01, .5); lipmask = (~hole) & (oz > 58) & (abs(ox) < 27) & (oy > 1565) & (oy < 1605)
def lipline(name, ids):
    c = FM[ids]; c = c[np.argsort(c[:, 0])]
    for X_ in (-23, -18, -12, -6, 0, 6, 12, 18, 23):
        yy = np.interp(abs(X_), us, U[name]); d = np.where(lipmask, np.hypot(ox - X_, oy - yy), 9e9); j = d.argmin()
        if d.flat[j] < 1: px = x.flat[j]; C1.append([px, y.flat[j]]); C2.append([np.clip(px, c[0, 0], c[-1, 0]), np.interp(px, c[:, 0], c[:, 1])])
lipline('lip_up', [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291]); lipline('lip_lo', [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291]); lipline('lip_slit', [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308])
for p in ((0, 1612), (-17, 1615), (17, 1615), (0, 1640), (0, 1700), (-45, 1700), (45, 1700), (-55, 1650), (55, 1650), (-50, 1610), (50, 1610), (-35, 1565), (35, 1565), (0, 1555), (-30, 1625), (30, 1625), (-34, 1680), (34, 1680), (-9, 1670), (9, 1670)): C1.append(p); C2.append(p)
C1, C2 = np.array(C1), np.array(C2); print('marks', len(C1), 'photo is bent by', np.linalg.norm(C1 - C2, axis=1).mean().round(2), 'mm, most', np.linalg.norm(C1 - C2, axis=1).max().round(2)); bend = RBFInterpolator(C1, C2 - C1, smoothing=.6, kernel='thin_plate_spline')
def warp(a, b): o = np.zeros(a.shape + (2,)); k = ~hole if a.shape == hole.shape else np.ones(a.shape, bool); g = np.c_[a[k], b[k]]; near = np.exp(-np.maximum(0, abs(g[:, 0]) - 55) ** 2 / 200)[:, None]; o[k] = g + bend(g) * near; return o[..., 0], o[..., 1]
# ---------------- how each place of the photo differs from the skin round it
FOLD = 0.0      # mm, where the fold of the lid lies above the place measured in the photo
def crease(D, k): return 1 + (D - 1) * (1 - k)[:, :, None]
def detail(im, skin, s):   # im: photo, skin: 1 where there is plain skin, s: pixels
    b = np.stack([gf(im[:, :, c] * skin, s) for c in range(3)], 2) / (gf(skin, s)[:, :, None] + 1e-4); return im / np.maximum(b, .05)
lum = ph.mean(2); yy, xx = np.mgrid[0:ph.shape[0], 0:ph.shape[1]]; fx, fy = (xx - mid) * K, EY - (yy - eye[1]) * K
red = ph[:, :, 0] - ph[:, :, 2]; skin = ((lum > .42) & (red > .10)).astype(float)
for ids in RINGS: e = FM[ids]; ce = e.mean(0); skin *= 1 - np.exp(-(((fx - ce[0]) / 20) ** 2 + ((fy - ce[1] - 1) / 11) ** 2) ** 3)
lipc = FM[[0, 17]].mean(0); skin *= 1 - np.exp(-((fx / 29) ** 2 + ((fy - lipc[1]) / 13) ** 2) ** 3); BX, BY = [8, 14, 22, 30, 38, 44, 48, 53, 59, 64], [1672.5, 1673.5, 1675, 1676.8, 1678, 1678, 1676.6, 1673, 1667.8, 1663.5]; brow = lambda a, b: np.exp(-(((abs(a) - 35) / 29.5) ** 8 + ((b - np.interp(abs(a), BX, BY)) / np.interp(abs(a), [20, 40, 60], [8.5, 7.5, 6])) ** 6)); skin *= 1 - brow(fx, fy); skin = gf(skin, 1.5) ** 2
FD = detail(ph, skin, 17 / K)
# the lashes of the photo go (she has real ones): dark strokes thinner than 2 mm close to the edge of the lids are filled from beside them
for ids in RINGS:
    e = FM[ids]; ce = (e.max(0) + e.min(0)) / 2; h_ = (e.max(0) - e.min(0)) / 2; rr = np.hypot((fx - ce[0]) / (h_[0] + 4.5), (fy - ce[1] - .4) / (h_[1] + 3.4)); k = gf((rr < 1).astype(float), 1.2)[:, :, None]; q = np.stack([gf(grey_closing(FD[:, :, c], (3, 7)), 1.) for c in range(3)], 2); FD = FD * (1 - k) + q * k
# side panel: she looks to the left, so the picture shows her left side
SO = np.array(L['side_outline']); tip = SO[SO[:, 0].argmin()]; f_s = (front[152, 1] - eye[1]) / (921.7 - 655.0); sz, sy = 107.4 - (xx - tip[0]) * K * f_s, EY - (yy - 655.0) * K * f_s
sk = ((lum > .42) & (red > .10)).astype(float) * sm(-40, -20, sz); sk *= 1 - np.exp(-(((sz - 66) / 16) ** 2 + ((sy - 1656) / 11) ** 2) ** 3); sk = gf(sk, 1.5) ** 2; SD = detail(ph, sk, 17 / K)
pick = lambda I, px, py: np.stack([mc(I[:, :, c], [py, px], order=3, mode='nearest') for c in range(3)], 2)
wx, wy = warp(x, y); f = pick(FD, *to_px(wx, wy)); s = pick(SD, (107.4 - z) / (K * f_s) + tip[0], (EY - y) / (K * f_s) + 655.0); fs, ss = [mc(k, p, order=1) for k, p in ((skin, to_px(wx, wy)[::-1]), (sk, [(EY - y) / (K * f_s) + 655.0, (107.4 - z) / (K * f_s) + tip[0]]))]
# what is trusted where: front picture where the skin looks forwards, side picture on the cheek
feature = np.maximum.reduce([np.exp(-((x / 29) ** 2 + ((y - 1586) / 13) ** 2) ** 3), np.exp(-(((X - 33) / 21) ** 2 + ((y - 1655) / 12) ** 2) ** 3)]) * (z > 45)
wf = sm(.22, .62, nz) * np.maximum(fs, feature); ws = sm(.45, .85, abs(nx)) * ss * (1 - sm(1676, 1690, y)) * sm(8, 26, z) * (1 - feature); br = brow(x, y) * (z > 30); wf *= 1 - np.maximum(sm(1706, 1722, y + .004 * x * x), 0)
from PIL import ImageDraw
op = Image.new('L', (ph.shape[1], ph.shape[0]), 0); [ImageDraw.Draw(op).polygon([tuple(p) for p in front[ids]], fill=255) for ids in RINGS]; op = gf(np.array(op) / 255., .8); inside = sm(.12, .5, mc(op, to_px(wx, wy)[::-1], order=1)) * (z > 45); behind = (z < 70) & (np.abs(X - 33) < 17) & (abs(y - 1655) < 9) & (nz < .1); inside = np.maximum(inside, behind)
wf *= 1 - inside; temple = sm(46, 56, X) * sm(1660, 1672, y); wf *= 1 - temple; ws *= 1 - sm(1655, 1668, y) * sm(50, 60, X); ws *= 1 - sm(1634, 1650, y) * (1 - sm(24, 42, z))
tot = np.maximum(wf + ws, 1e-6); D = (f * wf[:, :, None] + s * ws[:, :, None]) / tot[:, :, None]; w = np.clip(wf + ws, 0, 1) * (~hole); w *= 1 - br * .97
soft_ = np.exp(-(((X - 33) / 23) ** 2 + ((y - 1666.5) / 7.5) ** 2) ** 2) * (z > 45); D = np.stack([D[:, :, c] * (1 - soft_ * .85) + gf(D[:, :, c], 3.6) * soft_ * .85 for c in range(3)], 2); D = crease(D, .55 * soft_)      # the fold of the upper lid, softer
D = np.where((wf + ws)[:, :, None] < .02, 1, np.nan_to_num(D, nan=1.))
# no stains: broad light and dark, and every broad change of colour, belong to the light of the photo and not to her skin. Only what is finer than about 2 mm stays, more round the lips, the lids and the wings of the nose
keep = np.clip(np.maximum(feature, np.exp(-((x / 21) ** 2 + ((y - 1621) / 13) ** 2) ** 3) * (z > 60) * .8), 0, 1); keep = gf(keep, 5); low = np.stack([gf(D[:, :, c], 10) for c in range(3)], 2); l_ = low.mean(2, keepdims=True); k_ = keep[:, :, None]
D = D / np.maximum(low, .05) * ((1 + (l_ - 1) * .12) * (1 - k_) + low * k_)
mid4 = np.maximum(np.stack([gf(D[:, :, c], 4) for c in range(3)], 2), .05); D = D * k_ + mid4 * (1 + (D / mid4 - 1) * .55) * (1 - k_)      # pores and fine lines, but no grain of the picture file
D = np.clip(D, .25, 1.35); D = 1 + (D - 1) * np.where(feature > .5, 1, .85)[:, :, None]
# ---------------- on her: plain skin of the old picture, its fine grain, and the detail
C = np.array(Image.open(IMG / 'face_w.webp').convert('RGB')).astype(float) / 255; E = np.array(Image.open(IMG / 'face_g.webp' if not (here / 'face_g_paint.webp').exists() else here / 'face_g_paint.webp').convert('RGB')).astype(float) / 255
ok = (~hole) & (z > 20) & (nz > .3) & (feature < .05); mean = np.median(E[ok], 0); print('skin colour of the picture', (mean * 255).round()); grain = np.stack([gf(rng.standard_normal((N, N)), k) for k in (.8, 2.2, 7)], 2); grain /= grain.std((0, 1)); grain = 1 + (grain * [.009, .006, .004]).sum(2)
edge = gf(((~hole) & (z > 5)).astype(float), 10); plain = mean * grain[:, :, None]; body = sm(.5, .98, edge)[:, :, None] * (~hole)[:, :, None]; Z = gf(w, 3)[:, :, None]; new_ = plain * (1 + (D - 1) * Z)
lid = gf(inside.astype(float), 2)[:, :, None]; new_ = new_ * (1 - lid) + plain * np.array([.90, .85, .84]) * lid
for c in range(3): q = median_filter(new_[:, :, c], (1, 13)); k = G(x, .55) * (~hole) * (z > 60) * (1 - sm(1.2, .2, np.abs(x)) * 0); new_[:, :, c] = new_[:, :, c] * (1 - k) + q * k
seam = (G(y - np.interp(np.abs(ox), us, U['lip_slit']) - (y - oy), .55) * (np.abs(ox) < 24.5) * (z > 58) * (~hole))[:, :, None]; new_ = new_ * (1 - .75 * seam) + new_ * np.array([.50, .38, .37]) * .75 * seam
# nostrils and the inside of the mouth stay dark as painted
dark = ((E.mean(2) < .33) & (y < 1625) & (~hole)).astype(float); dark = gf(dark, 1.2)[:, :, None]; new_ = new_ * (1 - dark) + E * dark; Q = E * (1 - body) + new_ * body
# ---------------- the ears (ear.py): their place in the picture is its free corner. The front is the side panel seen flat, behind the edge plain skin that runs into the colour of the head
em = np.load(here / 'ear_map.npz'); gy, gx = np.mgrid[0:172, 0:136]; ez, ey_ = em['z0'] - (gx + .5 - 1) / em['k'], em['y0'] - (gy + .5 - 1) / em['k']; oc = em['out']; p_ = np.c_[ez.ravel(), ey_.ravel()]; dd = np.linalg.norm(p_[:, None] - oc[None], axis=2); near = dd.argmin(1); dm = dd.min(1).reshape(gx.shape); poly = Image.new('L', (136, 172), 0); ImageDraw.Draw(poly).polygon([((em['z0'] - a) * em['k'] + .5, (em['y0'] - b) * em['k'] + .5) for a, b in oc], fill=1); inn = np.array(poly) > 0; sd = np.where(inn, dm, -dm)
pull = oc[near].reshape(gx.shape + (2,)); cen = np.array([-22.5, 1637.]); v_ = cen - pull; v_ /= np.linalg.norm(v_, axis=2, keepdims=True); short = np.maximum(0, 1.3 - sd)[:, :, None]; back = (pull[:, :, 0] < -9)[:, :, None]; at_ = np.stack([ez, ey_], 2); at_ = np.where((sd[:, :, None] < 1.3) & back, pull + v_ * 1.3, at_)      # never the hair behind the edge
KS = K * f_s; ep = pick(ph, (107.4 - at_[:, :, 0]) / KS + tip[0], (EY - at_[:, :, 1]) / KS + 655.0); qz, qy = np.meshgrid(np.linspace(2, -3, 40), np.linspace(1612, 1640, 40)); q0 = pick(ph, (107.4 - qz) / KS + tip[0], (EY - qy) / KS + 655.0).mean((0, 1)); ed_ = np.clip(ep / q0, .2, 1.25); ed_ = 1 + (ed_ - 1) * .8
top_ = np.clip(np.exp(-(((ez + 8) / 8) ** 2 + ((ey_ - 1656) / 7) ** 2) ** 2) * 1.3, 0, 1)[:, :, None] * (ed_.mean(2) < .86)[:, :, None]; top_ = np.stack([gf(top_[:, :, 0].astype(float), 1.5)] * 3, 2); ed_ = ed_ * (1 - top_) + .97 * top_; k_ = (1 - sm(.9, 2.2, sd))[:, :, None]; ed_ = ed_ * (1 - k_) + np.stack([gf(ed_[:, :, c], 2.5) for c in range(3)], 2) * k_      # no hair and no shade of hair where the rim begins
# in front of the ear the sheet runs far over the cheek: there only the plain colour, which becomes exactly that of the cheek at the seam
fr_ = (1 - sm(-10, -5.5, pull[:, :, 0]) * 1.0); fr_ = 1 - fr_; fr_ = (fr_ * (1 - sm(.4, 4.5, sd)))[:, :, None]; ed_ = ed_ * (1 - fr_) + fr_ * np.clip(gf(ed_.mean(2), 5), .99, 1.0)[:, :, None]
first = np.full(m, -1); first[U['point'][::-1]] = np.arange(len(U['point']))[::-1]; cu = np.full((len(em['ra']), 3), np.nan); Qs = np.stack([gf(Q[:, :, c], 3) for c in range(3)], 2)
for i, v in enumerate(em['ra']):
    c = first[v]
    if c >= 0 and x[tuple(np.clip((uv[c][::-1] / .375 * N).astype(int), 0, N - 1))] > 0: cu[i] = mc(Qs[:, :, 0], [[uv[c, 1] / .375 * N - .5], [uv[c, 0] / .375 * N - .5]], order=1)[0], mc(Qs[:, :, 1], [[uv[c, 1] / .375 * N - .5], [uv[c, 0] / .375 * N - .5]], order=1)[0], mc(Qs[:, :, 2], [[uv[c, 1] / .375 * N - .5], [uv[c, 0] / .375 * N - .5]], order=1)[0]
cu = np.where(np.isfinite(cu), cu, mean); cu = np.where(em['C'][:, :1] < -14, mean, cu); cu = sum(np.roll(cu, i, 0) * w_ for i, w_ in ((-1, .25), (0, .5), (1, .25))); nu_ = np.linalg.norm(p_[:, None] - em['C'][None], axis=2).argsort(1)[:, :3]; dn = 1 / (np.take_along_axis(np.linalg.norm(p_[:, None] - em['C'][None], axis=2), nu_, 1) + .3) ** 2; edge_ = ((cu[nu_] * dn[:, :, None]).sum(1) / dn.sum(1, keepdims=True)).reshape(gx.shape + (3,)) / mean; print('cheek at the seam', edge_.min().round(2), edge_.max().round(2))
out_ = sm(.3, 4.2, -sd)[:, :, None]; shade = (1 - .10 * np.exp(-((-sd - 3.0) / 1.3) ** 2) * back[:, :, 0])[:, :, None]; pores = grain[200:372, 300:436]; ear_ = mean * pores[:, :, None] * (ed_ * (1 - out_) + shade * edge_ * out_)
out2_ = np.exp(-(((X - 53) / 9) ** 2 + ((y - 1657) / 8) ** 2) ** 2) * (z > 30); out2_[:172, :136] = 0; out2_ = gf(out2_, 3)[:, :, None] * .8; Q = Q * (1 - out2_) + np.stack([np.maximum(Q[:, :, c], Q[:, :, c] - gf(Q[:, :, c], 7) + mean[c] * .97) for c in range(3)], 2) * out2_      # no dark spot beside the outer corner of the eye
FX = [17.1, 19.9, 23.2, 27.7, 32.1, 36.5, 41.5, 46, 49.5, 53]; FY = np.array([1654.7, 1658.9, 1661.4, 1663.3, 1663.7, 1663.4, 1662.2, 1659.4, 1656.2, 1652.6]) + FOLD; fd = y - np.interp(X, FX, FY); slope = np.interp(X, FX, np.gradient(FY, FX)); fd /= np.hypot(1, slope); al = sm(17.5, 24, X) * (1 - sm(47, 54, X)) * (z > 30); line_ = (np.exp(-(fd / .5) ** 2) * .34 + np.where(fd > 0, np.exp(-(fd / 2.4) ** 2), np.exp(-(fd / .9) ** 2)) * .17) * al; glow = np.exp(-((fd + 2.1) / 1.1) ** 2) * al * .05; line_[:172, :136] = glow[:172, :136] = 0; Q = Q * (1 - line_[:, :, None] * np.array([.62, .92, 1.08])) * (1 + glow[:, :, None])
Q[:172, :136] = ear_; Image.fromarray((Q.clip(0, 1) * 255 + .5).astype('uint8')).save(IMG / 'face_g.webp', quality=92, method=6)
NG = IMG / 'face_gn.webp'; np_ = here / 'face_gn_paint.webp'
if not np_.exists(): np_.write_bytes(NG.read_bytes())
RN = np.array(Image.open(np_).convert('RGB')); RN[:172, :136] = RN[560:732, 200:336]; flat_ = np.stack([gf(RN[:, :, c].astype(float), 4) for c in range(3)], 2); k_ = (soft_ * .85)[:, :, None]; k_[:172, :136] = 0; RN = (RN * (1 - k_) + flat_ * k_ + .5).astype('uint8'); Image.fromarray(RN).save(NG, quality=92, method=6)
# ---------------- eyebrows: how dark the photo is there, drawn on the place where the game reads them (browsOn in js/face.js slants them a little)
u2 = uv.copy(); u2[:, 1] -= .0018 * (abs(U['base_x']) / 1000 - .034) / .022; hole_, H = None, raster(P, 512, (.075, .0479), .225, u2); h = np.isnan(H[:, :, 0]); bx, by, bz = np.nan_to_num(H).transpose(2, 0, 1); hole = h; tk = 1 + .28 * sm(30, 46, abs(bx)); mid_ = np.interp(abs(bx), BX, BY) + .5 * np.exp(-((abs(bx) - 44) / 7) ** 2); ax, ay = warp(bx, by); ay = np.interp(abs(bx), BX, BY) + (ay - mid_) * tk; px, py = to_px(ax, ay)
base = np.stack([gf(ph[:, :, c] * skin, 9 / K) for c in range(3)], 2) / (gf(skin, 9 / K)[:, :, None] + 1e-4); ink = 1 - (lum / np.maximum(base.mean(2), .05)); a = mc(ink, [py, px], order=3) * brow(bx, by) * (bz > 25) * (~h) ; a = np.clip((a - .09) / .52, 0, 1) ** .95; uu = (np.arange(512) + .5) / 512; a = .86 * a * sm(0, .05, uu) * sm(1, .95, uu)
Image.fromarray((np.stack([a] * 3, 2).clip(0, 1) * 255).astype('uint8')).save(IMG / 'brow_g.webp', quality=90, method=6); print('eyebrow cover', round(float(a.sum() / (a > .3).sum()), 2), 'files', (IMG / 'face_g.webp').stat().st_size, (IMG / 'brow_g.webp').stat().st_size)
