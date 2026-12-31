# Master character (woman)
GLB is the main file, FBX is a copy. Metres, Y up, looks to +Z, rests in a T-pose, standard bone names (pelvis, thigh_l, calf_l ...).

| File | Triangles | Shapes |
|---|---|---|
| woman_master .glb .fbx | 84,780 | 35 |
| woman_phone .glb .fbx | 27,178 | 35 |
| woman_middle .glb | 11,658 | 33 (no blink) |
| woman_far .glb | 2,958 | 14 |
| hair_bun .glb .fbx | 39,385 | - |
| outfit_basic .glb .fbx (tank top, leggings) | 34,995 | as the body |
| outfit_basic_phone / _middle .glb | 6,504 / 2,468 | as the body |

- 71 bones: her 65 and a twist bone in each upper arm, forearm and thigh. One toe bone per foot.
- Shapes: `size_slim`, `size_big` (both 0 = normal); `fix_hip_half`, `fix_hip_sit`, `fix_knee_half`, `fix_knee_sit`, `fix_elbow` (each `_l` `_r`, and `_slim` `_big` add-ons); `jaw_open`, `blink_l`, `blink_r`.
- `drivers.json`: which joint angle turns on which bending shape, and how the twist bones follow. No engine does this by itself: a small script must read it.
- Clips `Pose_Stand`, `Pose_HalfSit`, `Pose_Sit` (also `_slim`, `_big`) are the approved poses, GLB only.
- Hair and clothes hang on the same bones. Clothes need the same shape strengths as the body.
- FBX carries no roughness picture: connect `textures/orm.jpg` by hand (green = roughness).

## Known gaps
Fine pores, light through the skin, the wet film and depth of the eyes and the strand shine of the hair were programs of the game, not pictures: every engine needs its own. Hair looks darker than in the game. No smile movement exists. Blink is on or off. Bending shapes are made for sitting; deep squat, high kick and raised arms have none of their own. Phone and middle clothes show tiny skin specks at the bent knee. Between the three sizes the body is a straight blend.

Made by `tools/master/all.sh`. Never goes to `main` with a game release.
