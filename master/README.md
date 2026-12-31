# Master character (woman)
GLB is the main file, FBX is a copy. Metres, Y up, looks to +Z, rests in a T-pose, standard bone names (pelvis, thigh_l, calf_l ...).

| File | Triangles | Shapes |
|---|---|---|
| woman_master .glb .fbx | 123,908 | 139 (hands 46) |
| woman_phone .glb .fbx | 29,635 | 139 (hands 46) |
| woman_middle .glb | 11,655 | 137 (no blink) |
| woman_far .glb | 3,056 | 60 |
| hair_bun .glb .fbx | 39,385 | - |
| outfit_basic .glb .fbx (tank top, leggings) | 36,179 | as the body |
| outfit_basic_phone / _middle .glb | 7,190 / 2,886 | as the body |

- 73 bones: her 65, a twist bone in each upper arm, forearm and thigh, and `eye_l`, `eye_r` (Y looks left and right, X up and down; limits in `drivers.json`). One toe bone per foot.
- Shapes: `size_slim`, `size_big` (both 0 = normal); `fix_hip_bend40`, `fix_hip_bend80`, `fix_hip_bend120` (round hip bend, in every pose), `fix_seat` (the flat seat, see below), `fix_hip_side`, `fix_hip_back`, `fix_knee_half`, `fix_knee_sit`, `fix_knee_deep`, `fix_elbow` (each `_l` `_r`, and `_slim` `_big` add-ons); `jaw_open`, `blink_l`, `blink_r`.
- New in the hip round: `fix_hip_open` (both legs forward and apart: the squat), `fix_hip_one` (one leg forward, the other straight: the kick), `fix_hip_back10` (the first degrees of leg back), `fix_knee_mid` (knee at about 100 degrees).
- Shoulder round: `fix_arm_<direction>_l/_r` for 11 directions of the arm (side45, side90, side135, front45, across45, front90, across90, front135, across135, back45, up180) and `fix_arm_twist_l/_r`. Only the big size has add-ons (`_big`).
- **The collarbone must move with the arm.** Rule: `collarbone` in `drivers.json` (`raise` by the lift of the arm, `reach` by its direction, `reach_fade`). The three angles of the arm (lift, plane, twist) are explained in `arm_axes`. Set the collarbone first, then the upper arm. There is no shoulder blade bone: the skin over the blade follows the collarbone bone.
- Hand round: the hands are a mesh of their own, `Hands` (both hands, own pictures `hands_*`), joined to the arm at the wrist point for point. Give `Body` and `Hands` the same shape strengths. Shapes: `fix_<finger>_01/02/03_l/_r`, `fix_wrist_up`, `fix_wrist_down`.
- `hand_poses` in `drivers.json`: relaxed, open, fist, point, thumbs_up, pistol, ball, phone, for each finger bone its turn against the bone above it; `objects` says where the thing lies against `hand_r` (mirror for the left). The angle `wrist` is explained in `wrist_axes`. On the way to a fist the thumb must lift and come last (see `blend` in `test-room/room.js`), or it cuts through the index finger.
- The hand shape is made from "Human Base Meshes" by Blender Studio (`GEO-body_female_realistic`, Dan Ulrich), licence CC0. Fitted to her size, joints, skin and arm.
- The tank top has a hem that goes in to the skin, so nobody can look in under its edge.
- Some shapes depend on more than one joint angle: `also` in `drivers.json` is a list of further conditions with the same fields; all strengths are multiplied. A script that does not know `also` shows wrong bends.
- `drivers.json`, the small file beside the GLB: which joint angle turns on which bending shape, and how the twist bones follow. No engine does this by itself: a small script must read it.
- `fix_seat` is a switch of the game: set `seated` (see `switches` in `drivers.json`) to 1 only when she sits on something, else 0. With 0 the buttock stays round at every angle.
- The hip shapes look at the direction of the leg: forward, sideways and back are measured apart (`angle`, `forward_axis`, `sideways_axis` in `drivers.json`).
- Clips `Pose_Stand`, `Pose_HalfSit`, `Pose_Sit` (also `_slim`, `_big`) are the approved poses, GLB only.
- Hair and clothes hang on the same bones. Clothes need the same shape strengths as the body.
- The soles stand on 0, in the resting pose and in Pose_Stand. Pose_Sit is as approved (soles within 1 mm of 0).
- FBX holds every picture: colour, relief, eyes, lashes and `skin_roughness` (grey: dark = shiny). Some programs do not connect that one by themselves.
- `extras.covered_from` on the Body mesh (GLB): from this index on come the triangles that the basic outfit always covers. Do not draw them when she wears it (three.js: `geometry.setDrawRange(0, covered_from)`), then no skin can shine through.

## Known gaps
Fine pores, light through the skin, the wet film and depth of the eyes and the strand shine of the hair were programs of the game, not pictures: every engine needs its own. Hair looks darker than in the game. No smile movement exists. Blink is on or off. Raised arms have no bending shape of their own. Hip shapes are made up to 120 degrees forward, 60 to the side, 30 to the back. Pose_HalfSit has the new round hip and no longer copies the game. In the high kick and the squat a crease stays where the thigh meets the belly. The knee bent to about 80 degrees keeps a sharp fold inside: it belongs to the approved sitting shape. Between the three sizes the body is a straight blend.

Made by `tools/master/all.sh`. Never goes to `main` with a game release.

The test room does not open these files. It opens small packed copies of the same source (`test-room/data`, made by `tools/master/room/pack_room.py`). New games use the files here.
