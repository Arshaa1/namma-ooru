# Fitting her head to the reference sheet (Blender without a window)
1. `python find_landmarks.py OWN_FRONT.png OWN_TURNED.png 28.1 0.25 1659` finds 478 marks on `face_ref.png` and on two straight views of her own head, and the outlines of the reference → `landmarks.json`. Needs mediapipe 0.10.21 (Python 3.12). Only needed again for another reference or another head.
2. `pip install bpy` (5.3.1, Python 3.13), then `python fit_face.py` → `head_fit.npz`, `fit_report.json`, `face_preview.png`. About 50 seconds. `--quick`, `--no-render`, `--render-only`, `--close`, `--before`: see the head of the script.

- `head_base.npz`: her head as it is in the game (from `models/characters/woman.glb`, with all steps of js/ and `face_g.bin`), in millimetres. No outside head was needed.
- The fit: smooth radial basis functions (multiquadric) on the marks, then five rounds on the outlines (side, three quarter, jaw from the front). The width of the nose and the fullness of tip and lips are set by hand, because the finder reads her nose 15 mm too wide.
- Protected (vertex groups `protect_*`): ears, back of the head and neck stay; each eye moves with its lids as one stiff piece; the inside of the mouth follows the line between the lips.
- **The game does not use `head_fit.npz` yet.** After the OK on the shape: write the difference to `head_base.npz` on top of `models/characters/face_g.bin` (`body_point` gives the point of the body), move the eyes by the same step, then the skin.
