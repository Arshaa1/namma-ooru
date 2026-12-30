#!/usr/bin/env python3
"""Puts the fitted head into the game: face_g_sculpt.bin (what tools/face/grown.py wrote) + (head_fit.npz - head_base.npz) -> models/characters/face_g.bin, and prints the step of the eyes for EYE_STEP in js/herface.js.
Can be run as often as you like. If grown.py is run again, copy its face_g.bin to face_g_sculpt.bin and export head_base.npz again."""
import struct, numpy as np
from pathlib import Path
here = Path(__file__).resolve().parent; b = (here / 'face_g_sculpt.bin').read_bytes(); m, n = struct.unpack_from('<HH', b); ids = np.frombuffer(b, '<u2', n, 4); d = np.frombuffer(b, '<i2', n * 3, 4 + n * 2).reshape(-1, 3).astype(float)
A, B = np.load(here / 'head_base.npz'), np.load(here / 'head_fit.npz'); assert int(A['body_points']) == m
o = np.zeros((m, 3)); o[ids] = d; o[B['body_point']] += (B['verts'].astype(float) - A['verts']) * 1000; o = np.round(o); k = np.where(abs(o).max(1) >= 1)[0]; assert abs(o).max() < 32767
(here.parents[2] / 'models/characters/face_g.bin').write_bytes(struct.pack('<HH', m, len(k)) + k.astype('<u2').tobytes() + o[k].astype('<i2').tobytes())
e = B['eye_verts'].astype(float) - A['eye_verts']; L = A['eye_verts'][:, 0] > 0; print('points', n, '->', len(k), 'furthest', abs(o).max() / 1000, 'mm; EYE_STEP (metres)', np.round(e[L].mean(0) / 1000, 6).tolist())
