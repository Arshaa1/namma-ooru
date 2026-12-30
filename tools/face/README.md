How the shape and the skin of the women's face are made. The game does not load anything from this folder.

1. `node fc.js PORT w0 1 bald null dump` against a copy of the game WITHOUT `face_w.bin` writes the points of the plain face (`w0.json`).
2. `python3 sculpt.py` moves the points and writes `models/characters/face_w.bin`.
3. `python3 paint.py` and `python3 brow.py` draw `img/face_w.webp`, `face_wn.webp`, `eye_w.webp` and `brow_w.webp`.
3b. `python3 hairline.py` draws the fine hairs of the hairline, `img/hairline_w.webp` (same line as `LINE` in js/herhair.js).
4. `node pc.js PORT name eight|slide|mix|vil|man` makes the pictures for checking.

The folders in the scripts are those of the work machine; change them first. To go back to the old face, revert the commit that added this folder.
