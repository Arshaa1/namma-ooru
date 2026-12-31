#!/usr/bin/env python3
"""Reads face_ref.png (panels: front, side, three quarter, back) and two straight views of the model (front, and turned like the reference) and writes landmarks.json for fit_face.py.
python find_landmarks.py OWN_FRONT.png OWN_TURNED.png TURN MM_PER_PIXEL MIDDLE_Y   (TURN in degrees; the middle of both pictures is x = 0, y = MIDDLE_Y millimetres).
The same finder reads both heads, so what it reads wrong it reads wrong twice, and that cancels. Needs mediapipe (with "solutions"), numpy, pillow."""
import json, sys, numpy as np
from pathlib import Path
from PIL import Image
import mediapipe as mp
here = Path(__file__).resolve().parent; im = Image.open(here / 'face_ref.png').convert('RGB'); s = im.width / 2000
net = mp.solutions.face_mesh.FaceMesh(static_image_mode=True, refine_landmarks=True, max_num_faces=1, min_detection_confidence=.2)
def find(c, up=1):
    r = net.process(np.array(c.resize((c.width * up, c.height * up), Image.LANCZOS))).multi_face_landmarks
    if not r: sys.exit('no face found')
    return np.array([[p.x * c.width, p.y * c.height] for p in r[0].landmark])
out = {'size': im.size}
for name, b in (('front', (40, 200, 460, 950)), ('three_quarter', (1040, 200, 1480, 950))):
    b = [int(v * s) for v in b]; out[name] = np.round(find(im.crop(b), 2) + b[:2], 2).tolist()
# outlines: the first pixel from the left that is not the plain background
a = np.array(im).astype(float); far = np.abs(a - np.median(a[20:120, 20:-20].reshape(-1, 3), 0)).max(2)
def edge(x0, x1, y0, y1, th=42):
    L = []
    for y in range(int(y0 * s), int(y1 * s)):
        r = far[y, int(x0 * s):int(x1 * s)]; k = np.where(r > th)[0]
        if len(k) and k[0] > 0: i = k[0]; L.append([round(int(x0 * s) + i - (r[i] - th) / max(r[i] - r[i - 1], 1e-6), 2), y])
    return L
out['side_outline'] = edge(480, 800, 372, 722); out['three_quarter_outline'] = edge(1050, 1240, 372, 722)
chin = []   # the underside of the chin: the first pixel from below, column by column, until the neck begins
for x in range(int(590 * s), int(690 * s)):
    k = np.where(far[int(690 * s):int(735 * s), x] > 42)[0]
    if len(k) and k[-1] < int(735 * s) - int(690 * s) - 3: chin.append([x, int(690 * s) + int(k[-1])])
out['chin_underside'] = chin
turn, k, my = map(float, sys.argv[3:6]); out['model_turn'] = turn
for name, f in (('model_front', sys.argv[1]), ('model_three_quarter', sys.argv[2])): c = Image.open(f).convert('RGB'); L = find(c); out[name] = np.round(np.c_[(L[:, 0] - c.width / 2) * k, (c.height / 2 - L[:, 1]) * k + my], 3).tolist()
json.dump(out, open(here / 'landmarks.json', 'w')); print('landmarks', len(out['front']), len(out['three_quarter']), len(out['model_front']), 'outlines', len(out['side_outline']), len(out['three_quarter_outline']))
