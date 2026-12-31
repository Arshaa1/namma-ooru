#!/usr/bin/env python3
"""Paints img/iris_w.webp: python3 tools/face/iris.py
The way the fibres, the collarette, the dark pits and the furrows of an iris are laid out is ported from Humanoit, src/portrait/iris.js
(MIT, Copyright (c) 2026 Avetis Zakharyan and Humanoit contributors, licence text in lib/humanoit-LICENSE.txt). Colours and sizes are ours. Colour in rgb, relief in alpha."""
import numpy as np
from pathlib import Path
from PIL import Image
S, SS, PUPIL, EDGE = 256, 2, 0.3, 1.1          # EDGE: how far the picture reaches, in iris radii
rng = np.random.default_rng(7891); table = rng.random(65536) * 2 - 1
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); bell = lambda x: np.exp(-x * x); lerp = lambda a, b, t: a + (b - a) * t
def n(turn, count, r):
    x = turn * count; i = np.floor(x).astype(int); j = np.floor(r).astype(int); u, v = sm(0, 1, x - i), sm(0, 1, r - j); a, b = (i % count) * 317, ((i + 1) % count) * 317; lo = j * 1571; hi = lo + 1571; T = lambda k: table[k & 65535]
    return lerp(lerp(T(lo + a), T(lo + b), u), lerp(T(hi + a), T(hi + b), u), v)
N = S * SS; g = (np.arange(N) + 0.5) / N * 2 - 1; X, Y = np.meshgrid(g * EDGE, g * EDGE); d = np.hypot(X, Y); a = (np.arctan2(Y, X) / (2 * np.pi)) % 1; r = np.clip((d - PUPIL) / (1 - PUPIL), 0, 1); z = np.zeros_like(r)
collar = .285 + .089 * n(a, 22, z + 5) + .064 * n(a, 52, z + 1) + .03 * n(a, 127, z + 4); pigment = n(a, 16, z + 15) * .16 + n(a, 40, z + 3) * .08
q = a + .004 * n(a, 17, r * 3) + .0018 * n(a, 53, r * 6) + .0007 * n(a, 116, r * 9); band = r - collar
crypt = sm(.09, .76, n(q, 66, r * 7) + .18 * n(q, 183, r * 19)) * (.25 + .75 * bell(band / .21)); ridge = bell((band + .028 * n(q, 90, z + 1)) / .057)
bundles = n(q, 89, r * 4) + .5 * n(q, 163, r * 6); threads = n(q, 318, r * 6) + .56 * n(q, 478, r * 11) + .36 * n(q, 380, r * 25)
groove = sm(.4, .72, r) * (.5 + .5 * np.cos(54 * r + 1.8 * n(a, 12, z + 4) + n(a, 60, r * 3))) ** 5
amber = np.clip(.42 - .88 * band + .26 * n(q, 31, r * 3) + .14 * bundles, 0, 1)
light = np.maximum(.23, .97 + pigment + .24 * ridge + .19 * bundles + .155 * threads - .46 * crypt - .17 * groove); relief = np.clip(.44 + .28 * ridge + .32 * threads + .21 * bundles - .5 * crypt, 0, 1)
inner = sm(PUPIL - .012, PUPIL + .03, d); rim = sm(.8, .99, d) * .62; lum = light * (1 - .38 * bell(r / .086)) * (1 - rim); mix = .75 * sm(.65, .06, r - .32 * amber)
out = np.zeros((N, N, 4)); COL, IN = (62, 35, 22), (98, 56, 29)
for c, (k, w) in enumerate([(9, 13), (8, 5), (7, -3)]): out[..., c] = lerp((9, 7, 8)[c], lum * (lerp(COL[c], IN[c], mix) + k * .5 + amber * w) + rim * (14, 12, 13)[c], inner)
out[..., 3] = 128 + 120 * (relief - .5) * inner * (1 - sm(.95, 1.05, d))
im = Image.fromarray(np.clip(out, 0, 255).astype('uint8'), 'RGBA').resize((S, S), Image.LANCZOS); p = Path(__file__).resolve().parents[2] / 'img/iris_w.webp'; im.save(p, quality=88, method=6); print(p, p.stat().st_size)
