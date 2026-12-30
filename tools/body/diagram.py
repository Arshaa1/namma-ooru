#!/usr/bin/env python3
"""Body measurement diagram: front view and back view, left against right.
    node grey.js            renders the model (grey.png) and measures its mesh (grey.json)
    python3 diagram.py      draws body_diagram.png from those two files
No number is typed in here: all come from grey.json, and every difference is worked out as abs(right - left)."""
import json, math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
HERE = Path(__file__).resolve().parent; J = json.loads((HERE / 'grey.json').read_text()); SRC = Image.open(HERE / 'grey.png').convert('RGB')
M = {(m['g'], m['name']): m for m in J['M']}; VIEW = J['view']
font = lambda s, b=0: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
RED, BLUE, INK, SOFT, LINE, HEAD, PAPER = '#b3141b', '#1d4e9e', '#15181d', '#5a626d', '#cfd6de', '#dde4ec', '#f4f5f6'
COL = {'r': RED, 'l': BLUE}; half = lambda g: ' (half)' if g in ('torso', 'back') else ''
def check():
    """stops here if a value is missing, not a number, zero or below"""
    ok = lambda v: isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v) and v > 0
    bad = [f"{m['name']} {s}" for m in J['M'] for s in 'rl' if not ok(m.get(s, {}).get('c'))] + [k for k in ('height', 'sho') if not ok(J.get(k))]
    miss = [f'{f} {p}' for f in ('thumb', 'index', 'middle', 'ring', 'pinky') for p in '123L' if ('finger', f'{f} {p}') not in M]
    if bad or miss: raise SystemExit(f'STOP, bad values: {bad}; missing: {miss}')
    print(f"values: {len(J['M'])} parts, right and left, all real numbers above zero: OK"); print('fingers: 5 x (base, joint, tip, length): OK')
inch = lambda c: f'{c / 2.54:.2f}'; cm = lambda c: f'{c:.1f}'; diff = lambda m: abs(m['r']['c'] - m['l']['c'])
W, PW, PH, TOP, GAP = 3900, 1850, 2120, 190, 50
o = Image.new('RGB', (W, 5000), 'white'); d = ImageDraw.Draw(o)
d.text((W / 2, 62), 'BODY MEASUREMENTS: LEFT vs RIGHT', fill=INK, font=font(54, 1), anchor='mm')
d.text((W / 2, 130), 'Measured on the 3D mesh, medium size. "Half" is the part of the tape on that side of the body; the full size is in the table and the bar below.', fill=SOFT, font=font(26), anchor='mm')

check()
ARMS = ['Shoulder (deltoid)', 'Upper bicep', 'Lower bicep', 'Elbow', 'Forearm, upper', 'Forearm, lower', 'Wrist']; LEGS = ['Upper thigh', 'Mid thigh', 'Lower thigh (above knee)', 'Knee', 'Calf (biggest)', 'Lower calf', 'Ankle']
FRONT = [('torso', a, b) for a, b in [('Neck', 'Neck, back'), ('Bust', 'Upper back'), ('Under bust', 'Middle back'), ('Waist (narrowest)', 'Waist, back'), ('Navel / lower waist', 'Lower back'), ('High hip', 'High hip, back'), ('Full hips', 'Seat (full hips)')]]

def panel(x0, title, crop, mirror, rows):
    """rows: (measurement, shown name, where on the body for 'r' and 'l', may the dot move along its ring)"""
    d.rounded_rectangle((x0, TOP, x0 + PW, TOP + PH), 18, fill=PAPER, outline=LINE, width=3); d.rounded_rectangle((x0, TOP, x0 + PW, TOP + 70), 18, fill=HEAD); d.text((x0 + PW / 2, TOP + 35), title, fill=INK, font=font(34, 1), anchor='mm')
    H = 1880; fig = SRC.crop(crop).resize((H // 2, H), Image.LANCZOS); fx, fy = x0 + PW // 2 - H // 4, TOP + 200; cut = 150; o.paste(fig.crop((cut, 0, H // 2 - cut, H)), (fx + cut, fy))
    px = lambda p: (x0 + PW / 2 + (-1 if mirror else 1) * p[0] / VIEW['h'] * H, fy + H / 2 - (p[1] - VIEW['mid']) / VIEW['h'] * H)
    for s in 'rl':
        left = (s == 'r') != mirror; q = -1 if left else 1; col = COL[s]; d.text((x0 + (175 if left else PW - 175), TOP + 112), 'HER RIGHT' if s == 'r' else 'HER LEFT', fill=col, font=font(28, 1), anchor='mm')
        P = [[*px(at[s]), m, name, free] for m, name, at, free in sorted(rows, key=lambda t: -(t[2]['r'][1] + t[2]['l'][1]))]   # the same order on both sides
        # an arm and the trunk can be measured at the same height: the dot of the arm moves a little along its own ring, so the two lines stay apart
        for _ in range(60):
            for a, b in zip(P, P[1:]):
                if b[1] - a[1] < 16: a[1] -= 1.0 * a[4]; b[1] += 1.0 * b[4]
        Y = [p[1] for p in P]; STEP = 39
        for _ in range(900):
            for i in range(len(Y) - 1):
                g = STEP - (Y[i + 1] - Y[i])
                if g > 0: Y[i] -= g / 2; Y[i + 1] += g / 2
            Y[-1] = min(Y[-1], TOP + PH - 45)
        out, edge = x0 + PW / 2 + q * 335, x0 + PW / 2 + q * 385
        for (x, y, m, name, _), ty in zip(P, Y):
            d.line([(x, y), (out, y), (edge, ty), (edge + q * 14, ty)], fill=col, width=3, joint='curve'); d.ellipse((x - 7, y - 7, x + 7, y + 7), fill=col, outline='white', width=2)
            a = 'rm' if left else 'lm'; tx = edge + q * 26; v = f"{inch(m[s]['c'])} in | {cm(m[s]['c'])} cm"; d.text((tx, ty), v, fill=col, font=font(23, 1), anchor=a); d.text((tx + q * 262, ty), name.replace(' (above knee)', '').replace(' (narrowest)', '').replace(' (full hips)', '').replace(' / lower waist', '') + half(m['g']), fill=INK, font=font(22), anchor=a)
    k = J['sho'] / 200; A = [M['arm', 'Shoulder (deltoid)'][s]['at'] for s in 'rl']; mid = (px(A[0])[0] + px(A[1])[0]) / 2; a, b = mid - k / VIEW['h'] * H, mid + k / VIEW['h'] * H; y = fy + 45; low = min(px(p)[1] for p in A) - 20
    for x in (a, b):
        for yy in range(int(y), int(low), 16): d.line((x, yy, x, yy + 8), fill=SOFT, width=2)
    d.line((a, y, b, y), fill=INK, width=3); [d.line((x, y - 11, x, y + 11), fill=INK, width=3) for x in (a, b)]; d.text((mid, y - 28), f"Shoulder span  {inch(J['sho'])} in | {cm(J['sho'])} cm", fill=INK, font=font(23, 1), anchor='mm')
    return px

at = lambda m: {s: m[s]['at'] for s in 'rl'}; ring = lambda g, n: (M[g, n], n, at(M[g, n]), g == 'arm')
def rows(back):
    R = [((M['back', b], b) if back else (M[g, a], a)) + (at(M['back', b]), False) for g, a, b in FRONT] + [ring('arm', n) for n in ARMS + ([] if back else ['Palm width'])] + [ring('leg', n) for n in LEGS]
    return R + ([] if back else [ring('foot', 'Foot length')])
x1, x2 = GAP, W - GAP - PW
panel(x1, 'FRONT VIEW', (0, 0, 1000, 2000), False, rows(False)); panel(x2, 'BACK VIEW', (2000, 0, 3000, 2000), True, rows(True))

ROWS = []
def table(x, y, w, title, data):
    d.rectangle((x, y, x + w, y + 54), fill=HEAD); d.text((x + 16, y + 27), title, fill=INK, font=font(25, 1), anchor='lm'); c = [x + w - 590, x + w - 355, x + w - 118]
    for cx, t, k in zip(c, ('RIGHT', 'LEFT', 'DIFF'), (RED, BLUE, INK)): d.text((cx, y + 27), t, fill=k, font=font(22, 1), anchor='mm')
    y += 54
    for i, (n, m) in enumerate(data):
        d.rectangle((x, y, x + w, y + 42), fill='white' if i % 2 else '#f8fafb', outline=LINE); d.text((x + 16, y + 21), n, fill=INK, font=font(22), anchor='lm')
        for cx, v, k in zip(c, (m['r']['c'], m['l']['c'], diff(m)), (RED, BLUE, INK)): ROWS.append((n, m['r']['c'], m['l']['c'], diff(m))) if cx == c[2] else 0; d.text((cx, y + 21), f'{inch(v)} in | {v:.2f} cm' if v is not None else '', fill=k, font=font(20, 1), anchor='mm')
        y += 42
    return y + 28
y0 = TOP + PH + 40; g = lambda k, *n: [(x, M[k, x]) for x in n]
a = table(x1, y0, PW, 'TRUNK (right half and left half of the tape, not the full size)', g('torso', *[f[1] for f in FRONT])); a = table(x1, a, PW, 'ARMS', g('arm', *ARMS, 'Palm width')); a = table(x1, a, PW, 'LEGS AND FEET', g('leg', *LEGS) + g('foot', 'Foot length'))
b = table(x2, y0, PW, 'LENGTHS', [('Collarbone-to-shoulder slope', M['torso2', 'Collarbone to shoulder'])] + g('len', 'Upper arm length', 'Forearm length', 'Hip joint to knee', 'Knee to ankle joint'))
part = {'1': 'base', '2': 'joint', '3': 'tip', 'L': 'length'}; b = table(x2, b, PW, 'FINGERS (around, and length)', [(f'{n.split()[0].capitalize()}, {part[n.split()[1]]}', m) for (k, n), m in M.items() if k == 'finger'])
def full(x, y, w):   # the whole tape, right half + left half
    d.rectangle((x, y, x + w, y + 54), fill=HEAD); d.text((x + 16, y + 27), 'TRUNK, FULL SIZE (right half + left half)', fill=INK, font=font(25, 1), anchor='lm'); d.text((x + w - 236, y + 27), 'ALL THE WAY ROUND', fill=INK, font=font(22, 1), anchor='mm'); y += 54
    for i, (_, n, _) in enumerate(FRONT):
        v = whole(n); d.rectangle((x, y, x + w, y + 42), fill='white' if i % 2 else '#f8fafb', outline=LINE); d.text((x + 16, y + 21), n, fill=INK, font=font(22), anchor='lm'); d.text((x + w - 236, y + 21), f'{inch(v)} in | {v:.2f} cm', fill=INK, font=font(20, 1), anchor='mm'); y += 42
    return y + 28
whole = lambda n: M['torso', n]['r']['c'] + M['torso', n]['l']['c']; b = full(x2, b, PW); y = max(a, b) + 8; worst = max(J['M'], key=diff)
S = [('HEIGHT', J['height'], None), ('SHOULDER SPAN', J['sho'], None)] + [(t, whole(n), M['torso', n]) for t, n in (('FULL BUST', 'Bust'), ('FULL WAIST', 'Waist (narrowest)'), ('FULL HIPS', 'Full hips'))]
d.rounded_rectangle((x1, y, W - GAP, y + 170), 18, fill='#1b2330'); cw = (W - 2 * GAP) / (len(S) + 1)
for i, (t, v, m) in enumerate(S):
    cx = x1 + cw * (i + .5); d.text((cx, y + 36), t, fill='#aeb9c8', font=font(23, 1), anchor='mm'); d.text((cx, y + 82), f'{inch(v)} in | {cm(v)} cm', fill='white', font=font(29, 1), anchor='mm'); d.text((cx, y + 130), f"half: R {inch(m['r']['c'])}  L {inch(m['l']['c'])}  diff {inch(diff(m))} in" if m else 'one value', fill='#aeb9c8', font=font(19), anchor='mm')
cx = x1 + cw * (len(S) + .5); d.text((cx, y + 36), 'BIGGEST L / R DIFF', fill='#aeb9c8', font=font(23, 1), anchor='mm'); d.text((cx, y + 82), f'{inch(diff(worst))} in | {diff(worst):.2f} cm', fill='#ffd479', font=font(29, 1), anchor='mm'); d.text((cx, y + 130), worst['name'], fill='#aeb9c8', font=font(21), anchor='mm')
o.crop((0, 0, W, int(y + 210))).save(HERE / 'body_diagram.png'); assert all(D == abs(r - l) for _, r, l, D in ROWS); print(f'difference = abs(right - left) in all {len(ROWS)} rows: OK'); print('biggest difference:', worst['name'], round(diff(worst) * 10, 2), 'mm')
