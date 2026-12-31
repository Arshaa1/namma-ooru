# Master character (woman)
GLB is the main file, FBX is a copy. Metres, Y up, looks to +Z, rests in a T-pose, standard bone names (pelvis, thigh_l, calf_l ...).

| File | Triangles | Shapes |
|---|---|---|
| woman_master .glb .fbx | 84,780 | 35 |
| woman_phone .glb .fbx | 27,178 | 35 |
| woman_middle .glb | 11,657 | 33 (no blink) |
| woman_far .glb | 2,958 | 14 |
| hair_bun .glb .fbx | 39,385 | - |
| outfit_basic .glb .fbx (tank top, leggings) | 34,995 | as the body |
| outfit_basic_phone / _middle .glb | 6,502 / 2,460 | as the body |

- 73 bones: her 65, a twist bone in each upper arm, forearm and thigh, and `eye_l`, `eye_r` (Y looks left and right, X up and down; limits in `drivers.json`). One toe bone per foot.
- Shapes: `size_slim`, `size_big` (both 0 = normal); `fix_hip_half`, `fix_hip_sit`, `fix_knee_half`, `fix_knee_sit`, `fix_elbow` (each `_l` `_r`, and `_slim` `_big` add-ons); `jaw_open`, `blink_l`, `blink_r`.
- `drivers.json`, the small file beside the GLB: which joint angle turns on which bending shape, and how the twist bones follow. No engine does this by itself: a small script must read it.
- Clips `Pose_Stand`, `Pose_HalfSit`, `Pose_Sit` (also `_slim`, `_big`) are the approved poses, GLB only.
- Hair and clothes hang on the same bones. Clothes need the same shape strengths as the body.
- The soles stand on 0, in the resting pose and in Pose_Stand. Pose_Sit is as approved (soles within 1 mm of 0).
- FBX holds every picture: colour, relief, eyes, lashes and `skin_roughness` (grey: dark = shiny). Some programs do not connect that one by themselves.
- `extras.covered_from` on the Body mesh (GLB): from this index on come the triangles that the basic outfit always covers. Do not draw them when she wears it (three.js: `geometry.setDrawRange(0, covered_from)`), then no skin can shine through.

## Known gaps
Fine pores, light through the skin, the wet film and depth of the eyes and the strand shine of the hair were programs of the game, not pictures: every engine needs its own. Hair looks darker than in the game. No smile movement exists. Blink is on or off. Bending shapes are made for sitting; deep squat, high kick and raised arms have none of their own. The hip shapes look only at how far the leg is bent, not which way: a leg stretched far back or sideways would switch on the sitting shape too. Between the three sizes the body is a straight blend.

Made by `tools/master/all.sh`. Never goes to `main` with a game release.
