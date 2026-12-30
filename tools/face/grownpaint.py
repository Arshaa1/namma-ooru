#!/usr/bin/env python3
"""Paints the skin of the grown woman's face: python3 tools/face/grownpaint.py DUMP.json (after grown.py). Starts from img/face_w.webp and face_wn.webp and writes
img/face_g.webp (colour) and face_gn.webp (relief, shine in blue). Every place is found by its millimetres on the finished face, so the paint fits the shape."""
import json, sys, struct, numpy as np
from pathlib import Path
from PIL import Image
root = Path(__file__).resolve().parent.parent.parent; IMG = root / 'img'; N = 1024; rng = np.random.default_rng(11)
D_ = Path(sys.argv[1]); d = json.load(open(D_)); ID = np.array(d['id']); q = np.load(D_.with_suffix('.q.npy')); lips = json.load(open(D_.with_suffix('.lips.json'))); I = np.array(d['ix']).reshape(-1, 3); T = ID[I]; uv = np.array(d['uv']).reshape(-1, 2)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); G = lambda v, s: np.exp(-(v / s) ** 2)
def blur(a, s): f = np.fft.fftfreq(a.shape[0])[:, None] ** 2 + np.fft.rfftfreq(a.shape[1])[None] ** 2; return np.fft.irfft2(np.fft.rfft2(a) * np.exp(-2 * np.pi ** 2 * s * s * f), a.shape)
noise = lambda s: (lambda a: a / a.std())(blur(rng.standard_normal((N, N)), s))
n = np.zeros_like(q)
for a in range(3): np.add.at(n, T[:, a], np.cross(q[T[:, 1]] - q[T[:, 0]], q[T[:, 2]] - q[T[:, 0]]))
n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12
# how much light reaches each point of the front of the face
F = np.where((q[:, 1] > 1530) & (q[:, 1] < 1720) & (q[:, 2] > 20))[0]; near = np.zeros(len(q), bool); near[F] = True; tri = q[T[near[T].all(1)]]; A, e1, e2 = tri[:, 0], tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]
K = 32; i = np.arange(K) + .5; ph = np.pi * (1 + 5 ** .5) * i; loc = np.stack([np.cos(ph) * np.sqrt(i / K), np.sin(ph) * np.sqrt(i / K), np.sqrt(1 - i / K)], 1); ao = np.ones(len(q)); mid = tri.mean(1)
for v in F:
    w = n[v]
    if not w.any(): continue
    t = np.cross(w, [0, 1, .01]); t /= np.linalg.norm(t); b = np.cross(w, t); R = loc[:, :1] * t + loc[:, 1:2] * b + loc[:, 2:] * w; o = q[v] + w * .35; k = np.linalg.norm(mid - o, axis=1) < 30; a0, u1, u2 = A[k], e1[k], e2[k]
    s = o - a0; h = np.cross(R[:, None], u2[None]); a = (u1 * h).sum(2); f = 1 / np.where(abs(a) < 1e-9, 1e-9, a); u = f * (s * h).sum(2); c = np.cross(s, u1); g = f * (R @ c.T); l = f * (u2 * c).sum(1); ao[v] = 1 - ((u >= 0) & (g >= 0) & (u + g <= 1) & (l > .02) & (l < 25)).any(1).mean()
def raster(attr):
    out = np.full((N, N, attr.shape[1]), np.nan); p = uv / .375 * N - .5
    for f in I:
        a, b, c = p[f]; lo = np.maximum(np.floor(np.minimum(np.minimum(a, b), c)).astype(int) - 1, 0); hi = np.minimum(np.ceil(np.maximum(np.maximum(a, b), c)).astype(int) + 1, N - 1)
        if (hi < lo).any(): continue
        X, Y = np.meshgrid(np.arange(lo[0], hi[0] + 1), np.arange(lo[1], hi[1] + 1)); D = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(D) < 1e-9: continue
        l = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / D; m = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / D; r = 1 - l - m; k = (l >= -.02) & (m >= -.02) & (r >= -.02)
        out[Y[k], X[k]] = l[k][:, None] * attr[f[0]] + m[k][:, None] * attr[f[1]] + r[k][:, None] * attr[f[2]]
    return out
M = raster(np.concatenate([q[ID], ao[ID][:, None]], 1)); hole = np.isnan(M[:, :, 0]); x, y, z, occ = [np.nan_to_num(M[:, :, c]) for c in range(4)]; X = abs(x)
C = np.array(Image.open(IMG / 'face_w.webp').convert('RGB')).astype(float) / 255; NM = np.array(Image.open(IMG / 'face_wn.webp').convert('RGB')).astype(float) / 255
yy, xx = np.mgrid[0:N, 0:N]; ins = (~hole) & (xx < 985) & (yy < 935); face = sm(.72, .995, blur(ins.astype(float), 16)) * ins * sm(15, 40, z)
us = np.arange(0, 24.01, .5); tab = lambda k: np.interp(X, us, lips[k]); up, lo, slit = tab('up'), tab('lo'), tab('slit')
# ---- old lips, old lids and the red cheeks go: plain skin from round about, with its own fine grain
buf = (root / 'models/characters/face_w.bin').read_bytes(); r = struct.unpack_from('<H', buf, 2)[0]; rim = np.frombuffer(buf, '<u2', r * 2, 4).reshape(2, r); RQ = q[rim[0]] if q[rim[0]][:, 0].mean() > 0 else q[rim[1]]
top = np.concatenate([RQ[-1:], RQ[:8]]); top = top[np.argsort(top[:, 0])]; bot = RQ[7:]; bot = np.concatenate([bot, RQ[:1]]); bot = bot[np.argsort(bot[:, 0])]; x0, x1 = RQ[:, 0].min(), RQ[:, 0].max(); print('eye opening', x0.round(1), x1.round(1), 'height', round(RQ[:, 1].max() - RQ[:, 1].min(), 1))
hu = y - np.interp(X, top[:, 0], top[:, 1]); hl = np.interp(X, bot[:, 0], bot[:, 1]) - y; k = np.clip((X - x0) / (x1 - x0), 0, 1); wide = sm(x0 - 5, x0 + 1, X) * (1 - sm(x1 + .5, x1 + 8, X)); fz = sm(45, 58, z)
lipz = ins & (X < 27) & (y > lo - 9) & (y < up + 5) & (z > 58); eyez = np.exp(-(((X - 34) / 21) ** 2 + ((y - 1658) / 14) ** 2) ** 2) * fz; chk = np.exp(-(((X - 44) / 20) ** 2 + ((y - 1618) / 18) ** 2)) * sm(20, 45, z)
bad = np.clip(blur(lipz.astype(float), 3) * 1.4, 0, 1) + eyez; good = (ins & (bad < .1) & (occ > .5)).astype(float); fill = np.stack([blur(C[:, :, c] * good, 26) / np.maximum(blur(good, 26), 1e-3) for c in range(3)], 2); grain = (1 + .010 * noise(1.3) + .010 * noise(6))[:, :, None]
w = np.clip(bad, 0, 1)[:, :, None] * (~((C.sum(2) < .75) & (y < 1625)))[:, :, None]; C = C * (1 - w) + fill * grain * w; mean = C[ins & (face > .9)].mean(0)
def tint(k, col, a=1.0): global C; w = np.clip(k * a, 0, 1)[:, :, None]; C = C * (1 - w) + C * np.array(col) * w
flat = np.stack([blur(np.where(ins, C[:, :, c], mean[c]), 20) for c in range(3)], 2); w = (.85 * chk)[:, :, None]; C = C * (1 - w) + C * (mean / flat) * w
tint(chk * G(y - 1622, 12), (1.0, .97, .96), .5); tint(G(x, 9) * G(y - 1617, 7) * sm(90, 98, z), (1, .93, .91), .5)
# ---- eyes: the lid, its fold, the roots of the lashes, a little shade in the socket and under the eye
fold = 1.3 + 2.9 * np.sin(np.pi * np.clip(k * .92 + .06, 0, 1)) ** .8; lid = wide * fz * sm(-.6, .2, hu)
tint(lid * (1 - sm(fold - .6, fold + .8, hu)), (.93, .87, .85)); tint(lid * G(hu - fold, .62) * sm(-.02, .2, k) * (1 - .4 * sm(.8, 1.05, k)), (.60, .50, .47), .85)
tint(lid * sm(fold - .2, fold + .6, hu) * G(np.maximum(hu - fold, 0), 3.4), (.87, .80, .78), .75); tint(lid * G(hu, .6), (.42, .36, .34), .85)
tint(wide * fz * G(X - (x0 - 3), 4) * G(y - 1662, 8), (.88, .81, .79), .7)
low = wide * fz * sm(-.4, .3, hl); tint(low * G(hl, .5), (.72, .60, .58), .6); tint(low * G(hl - 4.6 - 1.5 * np.sin(np.pi * k), 1.1), (.90, .85, .84), .55); tint(low * G(hl - 2.2, 2.6), (.95, .90, .90), .6)
# ---- lips: edge, colour, fine lines from edge to edge, darker where they meet
ed = .32; lip = sm(-ed, ed, up + .1 - y) * sm(-ed, ed, y - lo + .1) * (1 - sm(23.3, 24.6, X)) * (z > 58) * ins; lip = blur(lip, .7).clip(0, 1); isup = sm(-.3, .3, y - slit)
f = np.fft.fftfreq(N)[:, None], np.fft.rfftfreq(N)[None]; along = np.fft.irfft2(np.fft.rfft2(rng.standard_normal((N, N))) * np.exp(-2 * np.pi ** 2 * ((f[0] * 7) ** 2 + (f[1] * 1.2) ** 2)), (N, N)); along /= along.std()
rose = np.array([.885, .72, .775]); tone = np.where(isup[:, :, None] > .5, rose * np.array([.93, .90, .91]), rose * np.array([1.03, 1.04, 1.03])); LC = fill * tone * (1 + .030 * along + .012 * noise(5))[:, :, None]
LC *= (1 - .10 * G(np.minimum(up - y, y - lo), .7))[:, :, None]; LC *= (1 + .07 * G(x, 9) * G(y - (lo + (slit - lo) * .55), 2.4))[:, :, None]
w = (lip * .9)[:, :, None]; C = C * (1 - w) + LC * w; seam = G(y - slit, .5) * (1 - sm(24, 25.5, X)) * (z > 58); tint(seam, (.56, .43, .42), .8); deep = lipz & (y < up) & (y > lo + 1) & (z < np.interp(X, [0, 12, 24], [86.5, 82, 74])); tint(blur(deep.astype(float), 1), (.45, .32, .32), .8)
tint(G(np.hypot(X - 24.8, (y - 1587.4) * 1.3), 1.7) * (z > 58), (.74, .66, .64), .7); tint(G(up + .9 - y, .55) * (X < 15) * (z > 70) * ins, (1.04, 1.05, 1.05), .8)
# ---- shade of the shape itself, wings of the nose
a = blur(np.where(ins, occ, 1), 2.2); sh = (1 - sm(.25, .85, a)) * (1 - lip) * (1 - .6 * eyez) * face; C *= 1 - sh[:, :, None] * np.array([.30, .42, .46])
C = np.where(ins[:, :, None], C, np.array(Image.open(IMG / 'face_w.webp').convert('RGB')) / 255)
Image.fromarray((C.clip(0, 1) * 255 + .5).astype('uint8')).save(IMG / 'face_g.webp', quality=90, method=6)
# ---- relief in millimetres
h = .050 * along * lip - .22 * G(hu - fold, .50) * lid * sm(0, .2, k) - .10 * G(hl - 4.6 - 1.5 * np.sin(np.pi * k), .8) * low - .05 * seam; h[~ins] = 0; gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / .534; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / .534
keep = 1 - np.clip(np.clip(blur(lipz.astype(float), 2) * 1.3, 0, 1) + .8 * eyez, 0, 1); nx = (NM[:, :, 0] * 2 - 1) * keep - gx; ny = (NM[:, :, 1] * 2 - 1) * keep + gy; ro = NM[:, :, 2]; plain = np.median(ro[ins & (face > .9)]); ro = ro * keep + plain * (1 - keep); ro = ro * (1 - lip) + (.47 + .02 * along) * lip
O = np.stack([nx * .5 + .5, ny * .5 + .5, ro], 2).clip(0, 1); O = np.where(ins[:, :, None], O, NM); Image.fromarray((O * 255 + .5).astype('uint8')).save(IMG / 'face_gn.webp', quality=90, method=6)
print('painted', (IMG / 'face_g.webp').stat().st_size, (IMG / 'face_gn.webp').stat().st_size)
