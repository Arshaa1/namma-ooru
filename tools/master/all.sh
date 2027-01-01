# bash all.sh <game folder> <work folder> <python with numpy scipy pillow bpy zopfli> : makes every file of the master character again. Needs node with playwright and meshoptimizer.
set -e; T=$(cd "$(dirname "$0")"; pwd); mkdir -p "$2/out"; [ -d "$2/cap" ] || node "$T/capture.js" "$1" "$2/cap"
rm -f "$2"/out/{hand,arm}_{work,drivers,lod}.*; "$3" "$T/build.py" "$2/cap" "$2/out"; "$3" "$T/hands.py" "$2/out"; "$3" "$T/upper.py" "$2/out"; rm -f "$2"/out/wri_*; "$3" "$T/wrist.py" "$2/out"; rm -f "$2"/out/hip_*; "$3" "$T/hip/flow.py" "$2/out"; rm -f "$2"/out/rnd_*; "$3" "$T/hip/round.py" "$2/out"; cp "$T"/../../master/textures/hands_orm.png "$2/out/"; cp "$T"/hand/pictures/hands_*.png "$2/out/"
# once with the old feet: the leggings are cut from that skin; then the new feet and the light versions again
"$3" "$T/pack.py" "$2/cap" "$2/out" lodin; (cd "$2" && node "$T/lod.mjs" out); "$3" "$T/feet.py" "$2/out"
"$3" "$T/pack.py" "$2/cap" "$2/out" pictures & "$3" "$T/pack.py" "$2/cap" "$2/out" lodin; (cd "$2" && node "$T/lod.mjs" out); wait
# the chest: the new form at rest in three sizes and its movement, then a finer mesh there for Lite
rm -f "$2"/out/che_*; "$3" "$T/chest/shape.py" "$2/out"; "$3" "$T/chest/lite.py" "$2/out"
# the buttocks smaller, in three sizes and all hip poses
rm -f "$2"/out/sea_*; "$3" "$T/hip/seat.py" "$2/out"
# the turn of the forearm, both arms, every angle: even from elbow to wrist, full thickness, right light directions
rm -f "$2"/out/trn_*; "$3" "$T/arm/turn.py" "$2/out"
# the relaxed hand (thumb beside the index finger, full thumb muscle) and the loose fist for running, both hands; also the standing clip and the newest way of the hands between two poses
rm -f "$2"/out/rel_*; "$3" "$T/hand/relaxed.py" "$2/out"
# the knee, both legs, every angle from standing to 145 degrees with one rule; then "Half closed", the hand that holds the foot and the way food / spoon / half closed <-> fist
rm -f "$2"/out/kne_*; "$3" "$T/knee/knee.py" "$2/out"; "$3" "$T/hand/half.py" "$2/out"
# hand shapes (only when they must be made anew, before hands.py): OUT="$2/out" python hand/fist.py; hand/web.py; hand/full.py; hand/thumb_over.py (the closed fist; cushion.py is the older one)
"$3" "$T/matte.py" "$2/out"; "$3" "$T/foot/paint.py" "$2/out"; "$3" "$T/arm/paint.py" "$2/out"
# the sports swimsuit, cut from her skin; then the skin it shows (belly, navel, back, legs). paint.py only once, on the fresh pictures
"$3" "$T/swim/sew.py" "$2/out"; "$3" "$T/swim/paint.py" "$2/out" "$2/cap"
"$3" "$T/pack.py" "$2/cap" "$2/out" swim
"$3" "$T/pack.py" "$2/cap" "$2/out" glb & "$3" "$T/pack.py" "$2/cap" "$2/out" extras; wait
for f in woman_master woman_phone hair_bun outfit_basic outfit_swim; do "$3" "$T/fbx.py" "$2/out/$f.glb" "$2/out/$f.fbx" > "$2/out/$f.log" 2>&1 & done; wait; grep -h ^bones "$2"/out/*.log
# the files of the test room, from the same source, then the size check
"$3" "$T/room/pack_room.py" "$2/out" "$T/../../test-room" "$2/cap"; "$3" "$T/room/squeeze.py" "$T/../../test-room"
# the ponytail: strand picture, shape on her head, the two packed files
"$3" "$T/hair/strands.py" "$2/out"; "$3" "$T/hair/shape.py" "$2/out" "$2/out"; "$3" "$T/hair/pack.py" "$2/out" "$2/out" "$T/../../test-room"; node "$T/room/check_size.js"
# the owner in the information fields of the finished files (new packed game files: run owner.py on them too)
"$3" "$T/owner.py" "Arshaa1" "$2"/out/*.glb "$2"/out/*.fbx
