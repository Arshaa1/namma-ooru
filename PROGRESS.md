# Female body, second pass

Order: 1 body → 2 face (iris, lid line) → 3 poses → 4 clothes. Clothes are not touched until the body is approved.

## RULE FOR ALL TEST PICTURES (user, 31 Dec 2026), always valid
- Every test picture shows her FULLY DRESSED in the tank top and leggings, also in grey clay. No undressed renders. No close-ups between the legs. Only normal full-body camera views.
- Corners and folds are checked by NUMBERS (angles between neighbouring surfaces), not by close-up pictures.

## Reference
Approximate: summary values based on ANSUR II (women) and Drillis & Contini, worked out for her height of 1.767 m. The official tables could not be read here, so these are a guide (about 5%), not exact figures.

## Measurements (rest pose, cm)
| | Before | Target | Now |
|---|---|---|---|
| Knee bend in the rig rest pose | 8.2° | 0-5° | 1.1° |
| Standing knee | 8.1° | 0-5° | 2.8° |
| Other knee | 19.8° | 10-15° | 14.6° |
| Distance between shoulder joints | 30.4 | about 33-34 | 33.6 |
| Seat, furthest back (from the middle line) | 14.5 | less | 13.1 |
| Thigh girth, 78 cm up | 49.2 | 58-61 | 52.0 |
| Calf girth | 37.4 | 37.3 | 37.1 |
| Ankle girth | 19.3 | 22.3 | 20.7 |
| Upper arm girth | 26.4 | 28-31 | 28.8 |
| Forearm girth | 22.5 | 26.0 | 24.3 |
| Neck girth | 33.8 | 33.7 | 37.4 (too wide, to fix) |

## Changes made
- `js/herform.js` (new): straight rest pose for skin and bones together, wider shoulders, slightly longer arms, soft muscles, less seat with a smooth run into the thigh.
- `js/herstance.js`: hip, knee and ankle over each other, less pelvis tilt, arms hang down.
- `js/herlimbs.js`: shorter toes, close together.
- Only the grown woman; man and girls keep their shape.

## Second round (asked by the user)
Leg line, shoulder joints and neck length kept. Head 4.5% bigger: height / head was 7.83, now 7.52. Waist narrower (69.5 -> 67.7), seat rounder, belly and thigh lines softer, arms and armpit evened out.
Third pass: upper arm 27.3 (was 28.8, then 26.3), forearm 23.7 (was 24.3, then 23.0). Collarbones: `js/herfine.js` adds 2,223 points around them (7,376 -> 9,599).
Clothes are NOT refitted to this body: do not publish this state. Backup and live version: v305, 4bcefae.

## Surface pass (proportions approved and locked)
Heel behind the ankle with an Achilles curve; finer mesh at knees, calves, elbows, heels, under the seat and on the shoulders; no fold under the jaw (weights of the neck spread out); hip dent filled; spine line and shoulder blades; feet level on a chair.
Body mesh: v305 7,376 points / 12,812 triangles; approved body 9,599 / 17,126; now 12,603 / 22,952. Far away people use the small copy as before.
Locked sizes checked on the mesh: height 172.6, head ratio 7.52, shoulder joints 32.9, neck to chin 4.95, knee bend and leg line the same, waist width 23.3 and upper arm 27.3 the same (all cm, standing).

## Clothes
Approved and locked: body with shoulders, c18, c01. Waiting for the user's OK: n05 (second round) and the poses below.
How: list `FALL` in js/collection.js, `fall` in `robe` (js/outfits.js): straight skirt, the seam follows the bodice (`clothReach`). Short skirts (hem above 0.33) have a second shape for a seat (`userData.sit`). n05 is 6 cm longer, so the knee is covered.
Poses of the grown woman (js/herstance.js): `lapHands` measures the cloth in the lap once per outfit and lays the hands on it; `herWalkHands` turns the palms to the body; short steps in narrow skirts and sarees; with arms up both feet stay on the ground.
Next, after the OK, one picture sheet and one commit per group: sarees, long dresses, short dresses (kurta over palazzo: hem uneven on a seat; c06: a bit of the leggings shows), then c19 and n01. Then the man's right shoe. Pictures before publishing. Backup and live version: v305, 4bcefae.

## Continued (branch claude/laughing-gauss-2tyqii)
- Stance: the mesh was always the same left and right; the pose was not. `evenUp` in js/herstance.js: chest twist 8 -> 2 degrees, shoulders over the feet, hands equally far out (within about 1 cm).
- Sarees done: all seven of the collection plus `saree` and `silk` (`own: DRAPE`). `meet` lays the waist cloth on the blouse, `seatEnd` ends the pallu on the seat (`userData.sit`), room for the heel at the back hem.
- Face: `js/living.js` (methods from Humanoit, MIT): iris with depth, light in the eye, shadow of the lid, flush, mottling and oil zones. Hairline and tear line of Humanoit not taken yet.
- Body sheet (`tools/body`): grey figure in plain inners (sports top and shorts, drawn in the shader, `inner()` in grey.html) with tape measurements. Run `node grey.js` then `python3 diagram.py` in that folder: makes body_diagram.png, front and back panels, all values from the mesh, inches and cm. Only for checking, not in the game.
- Measured now, medium (cm): height 172.7, neck 32, bust 94, under bust 77, waist 67, hips 96, thigh 53, knee 36, calf 38, ankle 21, upper arm 27, forearm 24, wrist 13.5, shoulders 41, foot 25. Proposed, waiting for a yes: wrist 15, forearm 23, calf 36, knee 35, smooth waist to hip and seat to thigh, rounder shoulders; the rest stays.
- Left/right chart: `node grey.js '?tape=1' tape.png` then `python3 chart.py` (makes lr_chart.png; `chart.py back` makes back_chart.png). Left and right agree within 2 mm everywhere. Shape faults seen in the numbers: arm does not taper (lower bicep 27.0, upper 26.6), thigh does not taper (upper 53.4, mid 53.1; hips 96), wrist 13.7 thin.
- Movement faults found: `av.draw` is never set, so the bow is never pulled for the partner (no arrow, string does not follow); crawl never turns the head to breathe, low arm, bent knees; n35 tunic splits in front; eating: wrist bent back, fingers spread. No videos (usage): one picture sheet for each step.
- Next: long dresses (c25 shawl through the skirt), short ones, c19, n01, the man's right shoe, then the release checks. Live stays v305 until the user writes PUBLISH.

## Remaining
1. Body: neck width, other knee, toe roots, nails, thumb base, collarbones; check of the skin weights after the new rest pose.
2. Show the grey body (front, left, back) and wait for approval.
3. Face: iris 5-8% smaller, softer upper lid line.
4. Poses: heel strike, toe-off, opposite arm swing; arms up with flat feet, clavicle turn and corrective shapes.
5. Clothes: refit, no ring creases, flat neckline points, pallu against the back when sitting.
6. All checks (man, girls, village women, saves, console).

## Grown woman: mature, fit build (js/herfit.js)
- Last step of her shape, after herRest. Woman only; the man and the children do not use it. Medium, before -> now in cm: shoulder span 40.9 -> 42.7, bust 94.1 -> 96.9, waist 66.5 -> 67.2, high hip 87.6 -> 93.0, full hips 95.8 -> 101.6, upper thigh 53.4 -> 59.3, calf 37.7 -> 37.4, wrist 13.7 -> 14.7, height unchanged.
- js/herfine.js adds mesh points at the seat and the front of the hip.
- herSeat (last step of js/herfine.js): two round halves, middle line, fold at the thigh; HIP: hip line in one curve. `node shape.js '?v=180,145,90' out.png` in tools/body shows it close up.
- Largest left/right difference: high hip 1.4 mm.
- The user wants the body finished first; dresses come after. The dresses must be checked again on this shape.
- Checked: game starts without errors. On the shape before the seat was rebuilt: c18, n05, c01, c15, c06, c25, n35, c20 in stand, run, sit. Not checked yet: the other dresses, slim / fuller / heavy types, speed on a phone.
- Old faults still open: c06 leggings show through when running, n35 tunic splits in front, c25 green strip when sitting.
- Humanoit: its repository holds no body model; the body data it downloads has separate terms (publisher terms, or Apache 2.0 for Momentum Human Rig). Nothing of it is used for the body.
- The user chose the hips, legs and gap of commit db3966e as correct: do not change them. A version with longer hips (d2d3d6c) was turned down.
- Seat: herSeat in js/herfit.js, after the user's four reference pictures (round forms, thin middle line, curved fold): points inside one of two eggs (EGG) go straight out to its skin. The outer line of hips and legs is the same to 0.01 cm. Waist, high hip, full hips, upper thigh now (67.2, 95.8, 105.0, 62.8) cm; largest left/right difference 2.7 mm at the full hips (to be brought down). Body mesh 14394 points. Checked: game starts, n35, c18, n05 in stand, walk, run, sit. Waiting for the user's OK.
- After that: herForms (spine line, shoulder blades, lower belly, kneecaps), herBend (softer pull of thigh and pelvis at the front of the hip, no notch any more), top inside of the thighs closer (half gap 3.6 -> 2.5 cm in the rest pose). Now {'Bust': 97.4, 'Waist (narrowest)': 67.3, 'High hip': 96.5, 'Full hips': 105.4, 'Upper thigh': 63.2} cm, body mesh 15677 points.
- Left/right: the differences of 1 to 3 mm reported before came from the measuring tool (3 mm steps at the middle line). Corrected; the real largest difference is 0.27 mm.
- Then the user sent a reference picture (back, corner, side, same camera): matched with herLine (table LINE, millimetres by height and direction) and herSeat (FOLD = height of the fold, EGG = the round form), both in js/herfit.js. tools/body/outline.py compares; mean difference 0.2 to 0.7 mm, largest 3.8 mm (underside of the seat, side view). This replaces the earlier rule "do not change hips and legs of db3966e": the user asked for wider hips and fuller thighs. Hips and thighs have more points all round (body mesh 16419). grey.png has a second row: back, corner, side. Now {'Bust': 97.4, 'Waist (narrowest)': 69.4, 'Navel / lower waist': 78.4, 'High hip': 96.5, 'Full hips': 104.6, 'Upper thigh': 64.1, 'Mid thigh': 56.3, 'Lower thigh (above knee)': 43.6, 'Knee': 36.1, 'Calf (biggest)': 37.4} cm.
- The user liked it and asked for a rounder seat: lower half fuller than the reference on purpose (side view up to 8 mm further out around the fold on average, 12 mm at one point), fold a full U, middle line closed, hip line smooth. So do not run outline.py fit without the word outside: it would take the roundness away. Waist 69.3, high hip 96.7, full hips 105.0, upper thigh 64.5 cm; body mesh 16995 points.
- The user wants no dress checks until the body is approved. After approval: check every dress on this body, body types slim / fuller / heavy, speed on a phone (more mesh points).
- Still open: face looks young.

## Her face, a grown woman (30 Dec 2026)
- The BODY IS LOCKED at commit 178df60 (approved by the user). Nothing below the neck may change; the places of all points below 1.47 m stayed exactly the same in this step.
- `js/herface.js`: smaller eyes nearer together, upper lid resting on the iris, slimmer jaw, clear chin, higher nose bridge, cheekbones, softer cheeks, narrower mouth, lower brows with an arch. `js/face.js` calls it for grown women only and calms the red cheeks. `js/herfine.js` adds points on the outline of the head. `js/avatar3.js`: closed lids are one smooth ball.
- Checked: all 8 face types, closed eyes, open mouth, no holes in the mesh, girls and men exactly as before (same points), game starts without errors, body measures.
- Second round the same day ("still face is not perfect"): the upper lip stood 4 mm over the lower one and the corners of the mouth lay 4 to 5 mm too deep, like a child's. Now new lips, corners, groove under the nose, finer nose, ears nearer to the head (`tools/face/grown.py`, `models/characters/face_g.bin`), her own skin picture with natural lips, a real fold of the upper lid and no baby blush (`tools/face/grownpaint.py`, `img/face_g.webp`, `face_gn.webp`), calmer white of the eyes, hair thin at the roots. Finer net at lips and nose (20830 points). Girls and men: no pixel different.
- Still open: the hijab leaves a small gap at her slimmer jaw (picture from the front, her left side), to do with the dresses. Not checked yet: face sliders at their ends, far-away version, eating and drinking poses, speed on the phone (20830 points now, 16995 before).

## Her head fitted to the reference sheet of the user (30 Dec 2026), shape only
- `tools/face/blender/`: `fit_face.py` (Blender, no window), `face_ref.png`, `face_preview.png` (clay: front, three quarter, side), README. The game is not changed by this yet.
- Average distance to the reference, before → after: side outline 4.7 → 0.8 mm, jaw 4.8 → 0.6 mm, three quarter 2.6 → 0.9 mm. Chin 9 mm shorter, nose wings 24 → 34 mm. Eyelid edges 0.0 mm changed, ears 0.02 mm, neck 0, no triangle turned over, left and right within 0.5 mm.
- Known: ears are protected, so they are not fitted (in the reference they sit about 10 mm further back). Largest error of the side outline 2.3 mm at the root of the nose.
- Next, only after OK: put the shape into `face_g.bin`, all checks of the face again, then the skin.

## Classic woman fitted to the reference face, now in the game branch (30 Dec 2026), shape approved
Asked: "check out classic model fit with this face". Compared in the same four directions and corrected: `tools/face/blender/classic_vs_reference.png`.
- Shape of the fit is now used by the game (face_g.bin, EYE_STEP). Ears longer by 7 mm and further out; head 15 mm less deep at the back (200 -> 186 mm).
- Hair of grown women thinner, rounder hairline, down to the nape; the bun has no parting, sits lower and is a soft ring. Other hairstyles keep the parting. Eyebrows and skin detail from the reference.
- Checked: body below 1.47 m same fingerprint (221125ea3a89a3), 0 open edges, girls and men same pixels, closed eyes, open mouth, 8 faces, 12 hairstyles, hijab seen, game starts in demo without errors.
- Still different: neck 3-4 mm narrower on each side in front view (body is locked), lobe of the ear a little pointed, skin more tan than the picture, hair at nape and temples stiffer. Hijab: small gap beside the jaw. Not checked yet: face sliders at their ends, far-away version, eating and drinking, phone speed, dresses.

## Four refinements of the face asked by the user (31 Dec 2026), approved
The user said about the step before: "The overall face shape and alignment match well". Picture: `tools/face/blender/classic_vs_reference.png`.
- Ears: real 3D ears (js/herear.js, ear_g.bin, 2521 points each), on every face, slider end, skin colour and with the mouth open. One pair takes about 4 ms on the test computer and is kept.
- Hair and bun: every strand begins in the colour of the skin, finer and more curved hairs at the edge, no shine on the roots; the bun is a round twisted ring, dark in the middle.
- Eyebrows and lids: outer third thinner, higher arch, longer tail; fold of the upper lid softer in colour and relief.
- Nose and skin: round ball at the tip; skin of grown women less orange (blue x 1.16 in setSkin, face and body the same).
- Checked: body below 1.47 m same fingerprint (221125ea3a89a3), 0 open edges, men same pixels, girls same (a few pixels of hair differ by 1-2 of 255), closed eyes, open mouth, 8 faces, slider ends, 12 hairstyles, hijab seen, game starts in demo without errors.
- Still different from the picture: no loose fine hairs in the neck, lashes simpler, nostrils nearer together. The side parting of one plait is a zigzag line. Not checked yet: far-away version in the game, eating and drinking, phone speed, dresses.

## Final polish of the face (31 Dec 2026), WAITING FOR OK
The user: "The 4 changes look great". Asked: softer neck hairline with wisps, finer strands in the bun, warmer iris with light and a softer lid. Picture: `tools/face/blender/classic_vs_reference.png`.
- Neck: `js/hernape.js`, a see-through layer of single hairs on the triangles of her own neck (drawn once, follows every turn of the head). Not under open hair or a scarf.
- Bun: many fine locks, 120 thin strands laid over it, dark hole in the middle (`ring` in js/herhair.js).
- Eyes: golden brown iris lit from above, larger soft light, whites a little cooler (js/living.js, grown only); lid 0.7 mm lower; fold and dark corner softer in the picture; lashes drawn on a strip (`lashCards` in js/face.js) in place of the thick black line.
- Far-away copy: the thinner hair of the step before let the head come through; closed in js/lod.js, the bun is a ball there.
- Checked: body fingerprint 221125ea3a89a3, 0 open edges, girls and men same pixels, 8 faces, slider ends, 12 hairstyles, closed eyes, open mouth, skin colours, head turned and bent, far copy from four sides, game starts in demo without errors.
- To watch at the speed test: one woman close up has 106,000 triangles in 15 pieces (86,000 in 12 before the ears, the bun and the lashes); far away 2,500 as before.
- Still different from the picture: fewer loose hairs standing off the head and bun, wisps in the neck a little straighter.

## The list of 13 points for hair, eyes and skin (31 Dec 2026), face LOCKED by the user on 31 Dec 2026
- Compared with the picture at the same angle, crop and light (soft light from the front and above). Sheet: `tools/face/blender/classic_vs_reference.png`.
- Hair (js/hergroom.js new, js/herhair.js, js/hernape.js): near-black warm brown, shine along the strands that breaks up lock by lock, darker roots; round head without dip; hairline measured from the picture, fine baby hairs; the neck edge fades out in long thin hairs, also behind the ear; bun closer and tilted, uneven, hole off the middle, a wrapped strand, shadow on the scalp. Buzzed, curly and the fringe of "buns" got their own repair. The far copy has a fuller bun.
- Eyes (js/face.js `ballEyes`, `lashCards`; js/living.js `deepEyes`; js/herface.js `restLid`): a round ball with a clear dome instead of the flat one, so the iris is seen from the side; window reflection; lighter white with soft shade; no black line, a brown shade at the roots; more arch; curved upper lashes, short lower lashes; pink wet corner, thin wet rim; the outer corner lies 3.4 mm further back. Closed eyes: brown edge with lashes.
- Skin (tools/face/blender/photo_skin.py, js/living.js, js/herface.js `neckSoft`): the stains were light and shadow of the photo, only detail finer than about 2 mm stays. Face and body picture have the same colour (217,162,125). The band on the neck was no shadow: a small ridge in the shape where head and body meet, now smoothed (above 1.49 m), and the pores begin gradually.
- Checked: body below 1.47 m same fingerprint (221125ea3a89a3), 0 open edges, girls and men same pixels (6 pictures, difference 0), 12 hairstyles, hijab, 8 faces, 4 skin colours, closed eyes, open mouth, far copy, game starts in demo without errors.
- Still different from the picture: fewer loose hairs on the head, in front of the ear and at the bun; the hair in the neck is denser and straighter; the edge of the bun is a little bumpy from the side, and from 3/4 the head hides it; the skin is a little less pink and shines less on the forehead; the lashes are thinner; the outline of the jaw is slightly angular; from the side the eye is a little shorter; the join of the closed lid is faintly visible.
- Old faults seen again, for the hijab step: small gap at the jaw, a few loose dots at the front edge from the side.
- To watch at the speed test: one woman close up now has 138,000 triangles in 15 pieces (106,000 before); far away 2,460.

## Her chest again (asked by the user, 31 Dec 2026; body unlocked for this part only). NOT live, waiting for the user's yes
- `herChest` in js/herfit.js, after the other steps of herFit: a chest wall that slopes back to the throat, a round form on each side with a fold below, longer collarbones. Overall size about as before. Nothing below 1.14 m or on the arms moves. Seen in the slimmest, middle and biggest body and in 8 outfits.
- Same form for every body size. The dress card pictures in img/dresses.webp still show the old chest: draw them again before release 307.

## Dresses and scarves by themselves (asked by the user, 31 Dec 2026). Step 1 of 3 done, NOT live
- Wish: choose the dress, then the scarf, then how to wear it. Sarees keep the pallu.
- Step 1: no dress of the collection brings a scarf or shawl. The shawls of c04, c16, c19, c25 are scarves s04, s16, s19, s25 (17 in all). The sun hat is by itself (`outfit.sunhat`, over hair or scarf); a saved game with s29 keeps the hat. Card pictures drawn new, 7 x 7 in img/dresses.webp. The gold chain is hidden under a hijab.
- Step 2: `outfit.wear`: hijab, one shoulder, neck, both shoulders. The old parts are still in `buildCollection`: `overShoulder` (`d.dupatta`, with `dupattaPaint` edge for navy) and `scarfOn(..., true)` (`d.wrap`). The end must not go through skirt or seat when sitting.
- Step 2 STATE: PAUSED by the user (body first). Built and working: `outfit.wear` (hijab, shoulder, both, neck), "Wear as" buttons, sun hat moved to the Head tab. Still to do: small holes on top of the shoulder (dress shows through), jagged edge of the shawl seen from the side, stiff corners of the neck scarf at the shoulders, shawl longer than the short c06 top. "Nothing" in the Head tab also takes off the hat.
- Step 3: all dresses; hip bulge of abayas and gowns (use the `FALL` way of the sarees).
- Going back to 306 after this is live: 306 does not know s04, s16, s19, s25 and stops on them; the version that goes back must first change these to 'none'.

## Release 306 (31 Dec 2026): the user asked to lock the face and to publish
- Next, in this order: dresses and hairstyles, planned together with the user after a look at the live game.
- Checked before: 71 outfits standing (front, back), walking, running, sitting, arms up; a saved game of 305 opens in 306 and goes back to 305 without a lost field; walk, sit, wardrobe in the game without errors.
- Fixed: c08 inner dress came through the jacket at the waist. Hair strips and lashes (`userData.fine`) are hidden beyond about 10 m and throw no shadow.
- Faults that 305 has too, for the dress step: c25 and c04 shawl goes through the skirt or seat when sitting; c06 bit of leggings at the seat; c09 stiff front corner when running; n01 and n17 a small patch of skin when running; capes of n06, n07, n08 fold badly on a seat; n02 bows stand above the shoulders.
- The live branch `main` holds the game only: PROGRESS.md, tools/body and tools/face/blender stay on this branch (pictures and notes do not belong on the open web site).
- The GitHub project is public. The reference photo and the comparison pictures named in older notes (`face_ref.png`, `face_preview.png`, `classic_vs_reference.png`) were deleted from the files on 31 Dec 2026 at the wish of the user; old commits still hold them. Never commit photos or picture sheets again.
- One step back: on `main`, `git revert -m 1 <the merge commit of release 306>`, then set every `?v=306` to `?v=307`, so that phones load it. Version 305 is commit fccff65.

## Body sizes of the woman look too alike (measured 30 Dec 2026), to do after the face
- From Very slim to Very heavy: waist 23.0 → 31.8 cm wide but only 18.1 → 20.0 cm deep, hips 39.9 → 44.1 cm wide. Version 305: waist 23.3 → 31.4, hips 35.9 → 42.1. Weak before, and at the hips a little weaker on the new body. Wanted: slim clearly slimmer, heavy with belly, arms, thighs and face. The locked Normal size stays.

## Reports from the user, for later (30 Dec 2026, seen in version 305). NOT now: first the body and the face, 100%
- [ ] Scooter: the hands do not hold the handlebar, there is a gap (both hands float above and beside the grips). Seen near Green Leaf Plants (216.6, 146.4), the rider in the green dress.
- [ ] Sleeping: the eyes stay open, they have to be closed. A comfortable sleeping position instead of lying stiff on the back like a dead body; also the head lies in the gap between the two pillows, it belongs on a pillow. Seen in the home, on the bed.

## Chest, back and sizes, second version (not released, live is 306, waiting for OK)
- `js/herchest.js` (new, add to modulepreload in index.html at release): `herSize` (arms, ribs, back by size), `herFrameSoft`, `herBack`, `herChest` (exact height curves), `herBones` (collarbones). Replaces the old `herChest` in herfit.js.
- herfine.js adds chest points in rounds 2 and 3. They are ALWAYS appended last: face_g.bin / ear_g.bin depend on the numbering, `core` is the count they are checked against. Body points 20830 -> 29246, speed on the phone not measured.
- `FRAME` in herform.js = finer shoulders, neck, arms. OFF until the user says yes. Before release replace the `globalThis.__frame` test hook with a fixed 0 or 1.
- Necklace and sling strap are laid on the cloth (`frontAt`, `lay`, `strapWay` in collection.js). Halter cut follows the body width (`wideBy`).
- The thin neck line was drawn by the grey test page, not by the body. Fixed in tools/body/grey.html and shape.html.
- Not fixed: sling strap c21 small gap at the upper chest from the side; n02 bows and strings float; capes n06-n08 on the seat; c06 leggings when sitting; c09 stiff front corner running; c26 print stretched on the shoulder; c18 grey patches in the cloth; hip bulge on gowns; biggest size less evenly mirrored than normal. n28-n35 not checked with this body.
- Before 307: redraw img/dresses.webp with the new body.

## Round A: upper body (not released, live is 306, waiting for OK)
- Backup before Round A: commit bf2e414. Locked by the user at all sizes: head, face, hair, everything from the hip line (rest y 1.05) to the ankles, shape of hands and feet. Only exception: the hollow at the front of the pelvis.
- `js/hersoft.js` (new, add to modulepreload in index.html at release): `herSoft` smooths belly, sides and back (`round`), navel, spine line, wrists, pelvis front (`hollow`, `FILL`); `herNeck` makes the neck fuller and is called by js/face.js AFTER the face, because the face step would otherwise carry the change up into the jaw.
- `LONG` in js/herform.js: arms 3.5 cm longer (elbow 2.2 cm out, wrist 3.5 cm out), bones and skin.
- Measured: head and hip line to feet 0.0 mm moved in the standing pose at 3 sizes; pelvis front filled by up to 14.5 mm (it was real shape, not shading).
- Open: neck on the biggest size 3.8 cm under the target (the locked jaw limits it), waist at the navel on the biggest 10 cm under the target (hips are locked), two faint dents beside the navel at the hip line, faint line under the chest, clothes not fitted to the new body and arms, poses with things in the hand not checked with the longer arms.
- Next, only after OK: hands, feet; then clothes.

## Sitting (not released, live is 306, waiting for OK). Round A was approved by the user
- `js/hersit.js` (new, add to modulepreload in index.html at release): `herSit` = pose (trunk upright, knees over the ankles, feet flat, seat at 0.46), `shape` = shape key of the body on a chair, made the first time she sits (about 60 ms on the test computer), kept per body and height. `herStand` switches it off: standing is 0.0 mm changed, also after sitting and getting up.
- Cause before: hunched back and shoulders = pose of the recorded clip (trunk 14 degrees forward). Flat buttocks = the skin moved rigidly with the thigh. Pinch at the neckline = pose only.
- Used by all seated poses (sit, eat, read, sew, type, talk2, sitpray). NOT by riding (scooter, cab) and not on the ground. `sitHands` puts the hands on the thighs, `lapHands` lays them down.
- Clothes are NOT touched: the user has not approved the body yet and does not want dresses adjusted now.
- Open: knee 102 degrees (chairs are a little high for her legs), a woman 10 % shorter sinks 7 mm into the front edge of the seat, small edge at the lower back of the seat, lines above the knees.

### Sitting, second round (waiting for OK)
- The outline of the seat is led to two curves (`REAR`, `SIDES` in hersit.js), measured from the user's guide: side line 0.7 mm mean difference (max 2.8), before 13.7. Three shape keys: on the chair, half way down, elbows. They follow the bend of the hip and the elbow, not the clock.
- The work (about 250 ms) is done ahead in small steps while the player stands (`herReady`); other women work it out when they first sit down.
- `lapHands` lays every finger down. `armsDown` leads the hands over the thighs.
- Open: from behind she is about 7 mm narrower than the guide (max 18 at the seat edge, that is her own size), small folds beside the middle line at the seat, a small crease at the elbow from behind, a woman 10 % shorter sinks 7 mm at the front edge.

## FUTURE PLAN (user, not to be built now)
The woman is the MASTER CHARACTER: for this game and for other, new games. The human model is 100 % the important thing; this village game is the simple, basic one, and its dresses are not important. Do not test with or work on village dresses. If a clothed test is needed: a fitted outfit in the style of a shooter game (own design, no copy of a brand), only when the user says so.
Later activities: walk, run, sprint, jump, dance, swim, underwater, fight, shoot and more.
Every body change from now on must keep:
- One standard humanoid skeleton that works with common animation libraries, with full finger bones.
- Clean bending at the extremes: arms overhead, deep squat, high kick, full twist, fist and grip.
- One clean master file, exportable as GLB or FBX, separate from game code, clothes and hair.
- Good speed on a normal phone, with lighter versions for far away.
### Check of the present state
- Skeleton: 65 bones, Unreal style names, three bones per finger and thumb, one toe bone. CC0. No twist bones in forearm, upper arm, thigh. The bones in use do not match the resting body: shin 42.9 cm against 46.4, thigh 40.0 against 40.9. Must be made one before the export.
- Clips in use: 8 (dance, idle, idle talk, jog, sit, sit talk, sprint, walk). The source pack has 43.
- Bends (tested by turning the bones): twist good; arms overhead usable, notch on top of the shoulder; squat: hips flat, knees pointed; high kick: deep fold where buttock and thigh meet; fist closes, rough. Only the chair pose has correcting shapes.
- Master file: MISSING. woman.glb is the untouched source body (7,376 points); her real shape is made by about 15 js files when the game loads. No exporter in the project.
- Speed: body 29,246 points, 55,722 triangles, one far version (lod.js), nothing in between. Not measured on a phone.

## NEW MAIN GOAL (user): the human model. THE VILLAGE GAME IS PAUSED
- The village game stays exactly as it is: do not change it, do not test in it any more. Saved state: version 306 live on `main`; work branch at commit 3b46d0b (sitting approved). It may only be used to copy her approved poses and to compare, until the master file is finished.
- Order: 1. finish the MASTER FILE with all its checks, stop, wait for OK. 2. Only then build the MODEL TEST ROOM. 3. Hands and feet after that.
### MODEL TEST ROOM (not to be started before the user says OK)
Separate simple project or folder: no village code, dresses, houses or animals. Loads her only from the master GLB, like a new game would. Works on a phone with touch. Has a link of its own; the live village game stays untouched. Version 1:
1. Plain light grey room, floor with a 1 metre grid, soft realistic light. 2. Camera turns round her, zooms close, buttons front, side, back, face, hands, feet. 3. Slider slimmest / normal / biggest, choice of skin tone. 4. View: real skin / grey clay / skeleton. 5. Clothes: only a simple fitted tank top and leggings. 6. Poses: stand, sit on a cube, arms up, squat, high kick, twist, open hand, fist. 7. Face: blink, open mouth, smile if we have it. 8. Small display: triangles and frames per second. 9. "Take picture" button.
Later, leave space, do not build: walk, run, sprint, jump, dance, swim, underwater, fight, shoot; stairs, chair, pool, target area. A pose that looks bad is listed, not hidden. Then stop, give the link and say how to open it.

## MASTER FILE - finished on the work branch, waits for the owner's OK
- Files, sizes, shapes and known gaps: `master/README.md`. Rebuild: `tools/master/all.sh` (captures her from the game, game files not changed). Backup of the state before: commit 3b46d0b.
- Checks passed on the final files: standing 0.002 mm, sitting 0.005 mm at worst against the game, 3 sizes, in empty Blender, in plain three.js and inside the running game (no errors).
- The sitting shape is split: hip part follows the thigh, knee part follows the shin, so a straight-leg kick has no knee bump.
- At a release leave out of `main`: PROGRESS.md, tools/body, tools/face/blender, tools/master, master.
- NEXT, only after the owner's OK: MODEL TEST ROOM. Then hands and feet, then bending shapes for squat, kick, raised arms.

## MASTER approved; small fixes done; MODEL TEST ROOM built, waits for the owner's OK
- Master fixes: eye bones; feet turned up 3.77 degrees at the ankle and the standing body set down 2.03 mm higher, so the soles are on 0 (nothing above the ankle changed shape); shine picture in the FBX; seams of the clothes welded and covered skin listed (`covered_from`), so no light lines on phone and middle.
- Test room: folder `test-room` (own copy of three.js, no village code; `test-room/master` points to `master`). Private page of the owner: https://claude.ai/artifact/A12CxdSs6yMi6Ea4ueLYEf . To update it: publish the changed files to the same page. Tests: `tools/master/room`.
- It loads woman_master.glb, outfit_basic.glb and drivers.json. No hair (tank top and leggings only were asked for).
- At a release leave out of `main` also: test-room.
### Poses that look bad (seen in the test room)
- Squat: seat flat and boxy with a ragged lower edge, a hard fold at the hip. High kick: a sharp flap under the thigh at the seat, a pinch at the front of the hip, small bumps above the knee. Arms up: the arm pinches at the shoulder, corners at the armpit. Fist: knuckles angular, fingers do not touch the palm, thumb does not lie fully over them. Twist: small points of cloth under the arms. Forearm: a small dark nick near the wrist when the hand is turned. Leggings hem at the ankle uneven.
### LATER ROUNDS (do not start before the owner asks)
- FACE: real closing eyelids (now a skin-coloured ball covers the eye), teeth, tongue, smile.
- FEET: the toes are 10 separate pieces, join them to the foot.
- HANDS: full detail, grip of a gun and a ball; the fist faults above. Bending shapes for squat, high kick, raised arms.
- Room, leave space: walk, run, sprint, jump, dance, swim, underwater, fight, shoot; stairs, chair, pool, target area.

## HIPS: squat and high kick (master and test room), waits for the owner's OK
- Cause: the sitting shape (made for the chair) was switched on by the hip angle alone, so the flat seat came in the squat and the kick too. Now split: `fix_hip_bend40/80/120` (by angle, `tools/master/hips.py`) and `fix_seat` (switch `seated`, only on a chair). New too: `fix_knee_deep`, `fix_hip_side`, `fix_hip_back`.
- Checked: standing 0.0000 mm, sitting 0.003 mm at most in 3 sizes; no jump from one degree to the next (0-130 forward, 0-60 side, 30 back); the standing side in a kick moves 0.3 mm at most from 3 cm beside the middle on; no new holes in the leggings on master, phone, middle; Blender opens FBX and GLB.
- Still not good: two small lumps on the lower edge in the squat seen from below (inner thigh; a smoothing there was tried and was worse); short crease at the front of the hip in the kick; faint bump at the knee in the kick; heavy inner thigh with the leg far to the side; buttock a little pressed in with the leg back.
- NOT touched (later): shoulder in squat and arms up, fist, face, feet.

## HIPS, second round: smooth leggings (master and test room), waits for the owner's OK
- Saved last before this round: commit b09980e. The inner-thigh work begun after it was never saved and is lost; it was made again here.
- The owner's rules are in `CLAUDE.md`.
- Way: where a sharp fold can be seen, the fabric is laid again like stretched cloth between the good skin round it (`cloth`, `settle` in `tools/master/hips.py`). Tight cloth alone made the thigh thin (owner's complaint), so a volume rule holds the thickness, and in the squat the cloth is filled from inside until it holds as much as before (`puff`). New shapes and `also`: see `master/README.md`.
- Visible folds over 45 degrees at hip and thigh, cm, before -> now, normal size: squat 91 -> 9, kick 36 -> 15, side 20 -> 0, back 28 -> 0. Slim: squat 108 -> 12, kick 14 now. Big: squat 83 -> 10, kick 19 now.
- Thigh girth, 3 heights, both legs, 3 sizes: kick, side, back within 1.3 cm of before (loss at most 1.0 cm, at the very top in the kick). Squat: middle +0.3 to 0.5, lower +1.4, very top -2.5 (the fold itself was there).
- Knee in the squat, sharpest fold: normal 49 -> 49, slim 174 -> 50, big 170 -> 60 degrees.
- Locked parts: standing 0.0000 mm, sitting 0.003 mm (in the room 0.10 mm at most). Squat outline the same, but for the corners between the legs (15 mm at most from the side, 19 mm from the back).
- Also passed: no skin or holes on master, phone, middle; no jump from one degree to the next; Blender opens FBX and GLB; taps in the room without errors.
- Still not good: a crease where thigh meets belly in the kick and the squat; two small corners at the outer hip in the squat; knee at about 80 degrees has a sharp fold inside that belongs to the locked sitting shape.
- NOT touched (later): shoulders, fist, face, feet.
- **HIPS APPROVED AND LOCKED by the owner.** NEXT: shoulders, only when the owner sends the guide picture.
- `check_fbx.py` used to say 17.8 mm for standing and 247 mm for the half pose: the test was old, the files are right. `check_fbx.py` measured against the raw game capture. Standing: the approved flat feet were turned at the ankle (toes 17.8 mm). Half pose: the raw capture has her 240 mm under the floor, the file has her soles on 0; the rest is the approved round hip. The tests now measure against the approved poses (`target` in the work folder): GLB and FBX, all 9 poses, 0.003 mm at most.
- `CLAUDE.md` is on `main` too (the only model file there). Keep both copies the same.

## SHOULDERS (master and test room), waits for the owner's OK
- Cause, all three: the collarbone had no rule, the skin weights change from body to arm within 4 cm, and there were no bending shapes for the shoulder.
- Way: `tools/master/shoulders.py`: collarbone rule, then the skin between body and arm is laid again like stretched cloth and swells softly. Everything starts at 20 degrees of arm lift, so standing and sitting stay exact.
- White line in the squat: one looked in under the edge of the top. Now it has a hem (`pack.py`), deeper on phone and middle.
- `tools/master/check_shoulders.py <new> [<old>]` measures it all. Visible folds over 45 degrees, cm, normal size, before -> now: arms up 6.0 -> 0, side 150 10.7 -> 0, forward 17.0 -> 4.7, forward 120 18.0 -> 0, back 60 34.7 -> 24.5, arm hanging 10.9 -> 10.9 (locked standing pose).
- Upper arm: middle and lower girth unchanged within 0.1 cm. Twist of 90 degrees: middle 18.6 -> 26.0 cm (26.0 without twist).
- Left against right 0.6 mm at most; one arm alone 1.2 mm at most from both arms. No jumps from one degree to the next.
- Locked: standing 0.0000 mm, sitting 0.003 mm, all 89 older shapes 0.0 mm, nothing below 1.20 m height moves.
- Pixels one could look through at the edge of the top, worst pose: master 1016 -> 0, phone 1029 -> 2, middle 1201 -> 5 (between hanging arm and waist not counted). FBX and GLB open in Blender.
- Still not good: arm far back; arm at 30-60 degrees (crease of the armpit); arm across the chest; big size with the arm forward and up; small step at the armhole on phone and middle; the arm base is thinner than in the guide; files are 3 MB heavier.

## TEST ROOM: playback and cinematic mode (room only, the model was not changed), waits for the owner's OK
- Playback (`test-room/room.js`): soft moves between poses (legs lead, trunk, arms, hands last; feet held on the floor), tab "Play": play all poses, pause, slow motion, slider. "Natural life" (breathing, blinking, head and eyes) is laid over the pose; off = exactly the pose (0.00000 mm).
- Cinematic (`test-room/film.js`), tab "Film": 4 places (studio, sunset, night city, daylight), key / fill / back light, soft shadow, contact shadow, skin with soft light edge, light in the eyes, 4 camera moves, blur, glow, dark edges, hair (`hair_bun.glb`), full screen (a tap brings the buttons back). The plain view stays the default and looks as before.
- The low hero camera stays at chest height in squat, sit, kick and leg poses (owner's rule: no views between the legs).
- Quality: Auto begins with Medium on a phone, steps down under 29 pictures per second, up over 50. Low (cinematic only) uses `woman_phone.glb` and `outfit_basic_phone.glb`. The plain view always shows the master.
- The time line is gone (now `tools/master/room/play.js`). `pictures.js` switches natural life off.
- NOT measured: the speed on a real phone (here there is only a slow software picture: high 988 ms, medium 640, low 246 for one picture).
- Does not look real yet: hairline and hair (dark, few strands, bare spot at the parting), eyelids (blink), eyes stare a little, skin has no fine wetness or hairs, cloth has no weave or folds, painted backgrounds, no shade where body parts touch.

- **SHOULDERS APPROVED (for now) AND LOCKED by the owner.** For the MOVEMENT stage, still to do there: arm far back; crease of the armpit at 30-60 degrees; arm across the chest; big size with the arm forward and up; small step at the armhole on phone and middle; arm base thinner than in the guide.
- For the FACE AND HAIR round (owner): gap and bare spot at the front hairline; the hair looks like a cap.

## HANDS (master and test room), waits for the owner's OK
- Way: the old hands were too coarse. New hands (CC0 base, see `master/README.md`), 18.6 cm from the wrist joint, put on at the wrist by `tools/master/hands.py`. Data in `tools/master/hand/`, the scripts that made them in `hand/make/` (notes of the way, they expect their old work folder; not part of `all.sh`).
- Locked: standing and sitting 0.003 mm at most from the body up to 3 cm before the hand, clothes 0.0000 mm, 11 poses, 3 sizes. NOT 0: the last 3 cm before the hand were laid again so that the join is smooth (up to 10 mm). In the other poses the last 7 cm of the forearm turn otherwise than before (up to 10 mm; half-sit up to 24 mm), because the dark mark came from finger weights on the forearm.
- Checked on the real way between poses (`hand/make/frames.js`, `check_hands.py`): gap at the wrist 0.0013 mm; left against right 0.008 mm; touching parts sink into each other 1 mm at most in the finished poses; each finger alone moves the others 0.4 mm at most. Edges over 90 degrees: none in the open, half, thumbs up, pistol, ball and phone poses, one tiny edge in fist, pointing and wrist down. No jumps.
- Test room: tab Pose has "Body poses" and "Hand poses", with four sides to look from.
- Still not good: from the side one can look through the fist (tunnel), and its fingers are thinner and less pressed together than in the guide; index finger closed alone sinks 3 mm into the palm; one finger down alone makes small sharp folds in the skin between the fingers; wrist far down is square at the back; small corner at the thumb side of the wrist when sitting; faint greenish patch on the forearm (old skin picture, locked); palm on dark skin tones should be lighter; things to hold are simple test shapes; woman_master.glb is 5 MB heavier.
- **HANDS: SHAPE APPROVED by the owner; the small change above the wrist is OK.** For the NEXT HAND ROUND: close the hole in the fist; round the wrist when it is bent down; fix the fold in the pointing pose. Also seen since: with the wrist bent down, seen from the palm side, there is a pale wrinkled band at the wrist (in the master itself).

## TEST ROOM: size and speed (room only, the model was not changed), waits for the owner's OK
- Master files: 0 of 21 changed, byte for byte (`check_same.py e9095d2`). The room no longer opens the GLB files; it opens `test-room/data/*.bin`, packed from the same source by `tools/master/room/pack_room.py` (part of `all.sh`; needs lod.json with "lite").
- Download: first opening 35.4 MB + 2.4 MB code -> 2.56 MB (1.89 model, 0.66 code). Next opening: 0.66 MB code at most, the model is kept on the phone (IndexedDB, known by its hash). Full 5.98 MB on tap (127,323 triangles; before 127,157, the 166 more are ankle skin under the hem), Detail hands 1.3 / face 1.1 / feet 0.4, hair 1.0, film 0.03.
- CAUSE of the slowness, slow software picture, ms for one picture, same view: before 686. Without shape calculation 302, without shadows 454, half the sharpness 551, without her 87. So the fix shapes were the biggest part: the graphics chip went through all 139 shapes for every point, twice (shadow too), and held 286 MB of shapes. The new hands added about 200 ms (497 -> 694).
- Way: shapes are added up by the page, only those in use, only the points they move, only when a strength changes (`parts.js`, `wear`). Hands, face, feet, rest are parts of their own. The light model throws the shadow also in Full. Now Full 251 ms (2.7 times faster), Lite 189 (3.6 times); shapes in memory 286 -> 16 (Full) / 3 MB (Lite). NOT measured: a real phone.
- Auto works in the plain view: Lite aims at 50 pictures per second (first less sharp), Full and cinematic at 30; Full falls back to the Lite model and says so.
- Checked: Full against the old master room, 24 poses x 3 sizes: 0.03 mm at most, pictures the same. Joins, every mix of light and full parts the room can show: gap 0.015 mm at most, direction 0.04 degrees; the join at the ankle lies under the leggings (the full foot goes 2 cm higher under the hem, or a light spot showed under the light leggings). Lite against Full: skin 0.19 mm, hands 0.11 mm, clothes 1.4 mm on average (the phone outfit sits a little further out).
- Tests: now others, see TEST ROOM ON THE PHONE at the end. `check_size.js`.

## HANDS PART 1: fist, wrist, pointing, daily grips (master and test room), waits for the owner's OK
- CLAUDE.md is on `main` (commit 18919ff, only that file; the live game did not change).
- Fist: see-through 122 -> 0.25 square mm. New shapes `fix_fist`, `fix_fist_index`, `fix_point` (made by `hand/fist.py`), and `fix_wrist_rest` (keeps the approved look when the wrist is bent down only a little). Wrist down is laid on a true arc in `hands.py`. The pale band was shine on the forearm: `matte.py` makes the forearm matte (hand picture coordinates: (UV-[2.0695,.0745])/.895).
- Grips: glass, cup, spoon, food, knife, pan, bag, box. `hand/things.py` (objects as simple parts, holding points, types), `hand/grips.py` (finds the finger turns), result in `drivers.json` (`grips`, `things`, `hand_poses`). Only finger bones, no shape for any grip. How to use them: `master/README.md`.
- Skin inside the object, full hands, mm: glass .12, cup .09, spoon .36, food .19, knife .17, pan .06, bag .08, box .74; moving box .96. Lite: .31 at most still. The left hand follows the box within 0.03 mm.
- Locked poses against the version before, point by point (Lite): body 0.004 mm, clothes 0.000, hands 0.04 mm at most where the fingers are open. Changed on purpose: all poses with a fist (also in kick and punch), half closed, pointing, thumbs up, pistol, wrist down.
- Join at the wrist 0.0000 mm in all poses and between them. Finger shapes in the room are rounded to 0.02 mm away from the join, exact near it (with rounding there it opened by 0.03 mm).
- Master, `compare.py`: points 65,172, triangles 123,908, bones 73, the same; 8 new shapes, `fix_wrist_down` new, gloss pictures changed. GLB 22.8 -> 23.4 MB, FBX 21.7 -> 22.1 MB.
- Room: Lite 2.56 -> 2.58 MB, 30,762 triangles (same). Full 5.98 -> 5.97 MB, 127,323 (same).
- Still not good: in the fist, pressed fingers overlap up to 2.8 mm (inside, hidden); a shallow hollow is seen from the thumb side; Lite fingertips in the fist are slightly angular; the little finger stands 1.2-1.3 mm off the glass, knife and pan; the cup is held by three fingers, the little finger is free; small dent at the back of the wrist far down; glass has no water; the grips were made for the normal size only. NOT measured: a real phone.
- PART 2 (only after the OK): one-hand and two-hand pistol, rifle, launcher, trigger finger alone, shoulder point (`shoulder` is empty in `things` now).

## Hands, Part 1 again: the owner's list of 8 (Part 1 is NOT approved yet; no Part 2)
The owner measured on the phone: 60 fps in Lite, and 60 fps with 87,911 triangles. Work in progress; each point is saved when it is finished.
Built once, final look and checks still to do: thumb base (crease in the web + `fist_thumb` shape), dent and knuckles (new pressing shapes fist, fist_index, fist_thumb, point), wrist colour (`matte.py`), forearm outline (`hands.py`), bag / phone / little finger grips (`hand/grips.py`), Lite holds the full hands (`room/pack_room.py`).
Not yet copied into `master/`: the new skin pictures and the FBX files.

### Ideas for later (only after the hands are approved)
From the review of threejs-skills (nothing was installed; blender-skills: skipped, do not open again):
- Loading: `renderer.compileAsync(scene, camera)` before the first picture, so the room opens with less stutter.
- Colour steps: `material.dithering = true` on the skin, so soft shadows show fewer visible colour steps.
Test both in Lite first.

### Hands, Part 1, second round: point 10 (muscle between thumb and index finger), forearm finer (done, not yet online)
- New `tools/master/hand/web.py` (run after `fist.py`): shapes `fix_web_*` and `fix_web_grip_*`. Outline from the back, index knuckle to wrist: dip fist 8.7 -> 1.9 mm, pointing 9.8 -> 1.8 mm; sharpest turn 73 -> 25 and 68 -> 26 degrees.
- How far it is on: fist 1, pointing 1, pan .65, bag .65, knife .36, cup .26; relaxed, open, thumbs up, pistol, glass, phone, ball, box, spoon, food 0.00.
- Forearm: the last 8 cm have more points (+432 points, +772 triangles in the master, nothing taken away), the outline has no corner any more.
- Inside of the wrist: the line and the small specks came from a rough spot in `fix_wrist_up`; the shape is smooth now (hands.py), gone in all poses.
- Finished and put into the test room (artifact updated). WAITING FOR THE OWNER'S OK. Do not start Part 2 before it.
- Numbers: Lite first opening 3.65 MB, 68,045 triangles (before 2.58 MB, 30,762). Full on top 4.64 MB, 128,095 triangles (before 5.97 MB, 127,323). Master 65,604 points, 124,680 triangles, 73 bones (before 65,172 / 123,908 / 73): only added, in the last 8 cm of the forearm. GLB 24.1 MB, FBX 22.6 MB.
- Checks: join at the wrist 0.000 mm Full, 0.013 mm Lite; skin outside the last 10 cm of the forearm 0 mm changed in 22 poses, clothes 0; objects at most 0.82 mm inside the skin; bag 86 mm from the leg, 28 mm at the nearest while it moves. `test-room/data/hands.bin` removed (full hands are inside lite.bin).
- Still not perfect: small waves (under 2 mm) on the thumb side of fist and pointing; small bump above the wrist when it is bent fully down (68 degrees); hollow in the middle of the fist seen from the thumb side; she looks ahead, not at the phone; some fingertips up to .7 mm away from the thing.

### Hands, Part 1, third round: the owner's 7 details (done, online in the test room). WAITING FOR THE OWNER'S OK. Do not start Part 2.
- New `tools/master/hand/full.py` + `fillkeys.py` (run after `fist.py`, `web.py`): 5 shapes a side, `fix_fill_50/65/80/fist/point`. Outline without dips from the index knuckle to the wrist, hollow of the fist pressed closed, index bend 90/114/80 in the fist, soft knuckles. The shapes hand over to each other every 15-20 %, sum of strengths 1; looked at every 10 %.
- Outline dip in mm, seen from the back (10 degrees): fist 2.1 -> .1, pointing 1.9 -> .3, half closed 5.5 -> .3 (measured before the knuckles were added).
- Phone: little to ring finger 27 -> 2-3 mm, gaps between all fingers 2.3-3.3 mm; phone at most .35 mm in the skin. Head, neck and eyes look at the screen (`regard`, eyes in `step`, room.js): 44 -> .5 degrees off, 1.1 at most. Palm view of the phone is turned by 42 degrees, her head was in the way.
- `matte.py` paints the hand anew from `hand/pictures/` (pink palm and tips, wrist lines, tendons in relief). Pink ends slowly over the skin itself.
- Dark back of the hand: it was the light, not the skin (also in grey clay). `handLight` in room.js: in the Hands view part of the light comes from the camera. Hand against forearm 10 % darker -> 2 %. All other views and the film have the old light.
- Numbers: Lite first opening 3.99 MB (before 3.65), 68,045 triangles (same). Full on top 4.64 MB (same). Master 65,604 points, 124,680 triangles, 73 bones: the same, nothing old changed (`compare.py`), 10 new shapes. GLB 24.1 -> 25.9 MB, FBX 22.6 -> 24.1 MB.
- Checks in Lite, 31 poses against the version before: 25 poses hands 0.000 mm; changed on purpose only fist, half, pointing, phone, and the fists in punch and kick. Body and clothes 0.000 mm (phone: head and neck turn). Wrist join .015 mm at most. All tap tests without errors.
- Still not perfect: from the thumb side a shallow dent stays between index finger and thumb, the skin there lacks the fine folds of the guide; tiny step in the outline at 40-50 % where the thumb comes out; thumb crosses lower than in the guide (kept as asked); tendons and knuckles softer than the guide; eyes show some white when she looks down. NOT measured: a real phone.

**HANDS PART 1 APPROVED FOR NOW by the owner.** Part 2 is NOT started and needs the owner's word. For later:
- Fist from the thumb side: close the shallow dent, add the fine skin folds of the guide.
- Half closed: small step in the outline at 40-50 % closed, where the thumb comes out.
- Phone: too much eye white when she looks down.

## Village game: releases 307 and 308 (one-time permission; the game is PAUSED again)
- Backup of 306: branch `backup-306` (18919ff). To go back: put its files on `main` with a HIGHER number (`?v=309` or more), so phones load them. 306 has a bug: the game does not start while a crop grows and it does not rain (fixed in 307, `thirsty`).
- 307 (b0ff5b2): one village day = `DAY_MINUTES = 20` in `js/clock.js`; test mode = `TEST_MODE = true` in `js/testmode.js` (10,000,000 coins shown; the real coins in the save stay untouched; set `false` to turn it off).
- 308 (9a38aa9): the new woman in the game. Source: this branch, model of commit 7983856 (hands Part 1). `js/hernew.js` hangs her on the game's bones; `models/characters/her.bin` (1.6 MB, 30,785 triangles) is made by `python tools/master/room/pack_game.py <file> <work folder>`: body and face of Lite, hands of `woman_phone.glb`. Master files unchanged.
- There is no skin under the tank top and the leggings. A dress that fails: tank top and leggings. Model not loaded: the old woman with her dress. Villagers and the man are as before; the far copy is still cut from the old body.
- The old body is kept, not drawn, because the dresses are cut from it. Dresses were NOT refitted.
- 308 is OK for the owner. Problems seen, NOT to be fixed until the owner asks: (1) walking: the leg comes through the front of some dresses; (2) small holes at the shoulders with lifted arms, torn edges at neck and shoulders of one sleeveless dress; (3) sitting on the floor in a saree: the cloth breaks into sharp pieces; (4) lying down: the skirt falls open, leggings show; (5) hands not always in place in activities (hug: arms stiff and too high); (6) far away the old body shape is seen; (7) call to prayer five times in 20 minutes.

## Hands Part 2: weapons (done, online in the test room). APPROVED AND LOCKED with the second round.
- Four poses in Pose > Weapons: 1 hand, 2 hands, Rifle, Launcher; Aim (ahead, up 18, down 18, left 28, right 28 degrees, Move), Trigger finger (straight, on trigger, pressed), Look close (right hand, left hand). Own simple props, the same trigger handle for all.
- Contact, normal body, five aim directions: right hand 0 mm inside; left hand .24 rifle, .35 pistol, .63 launcher; shoulder .4-.6 rifle, .5 launcher; cheek on the rifle .3 mm. The hands miss their points by .02 mm at most. While breathing and moving: at most .63 (cheek .85). Slimmest and biggest body: at most .84, launcher left hand 1.23 on the biggest.
- Finger pads .03-.25 mm from the handle; straight index finger 1.1 mm from the frame.
- 31 earlier poses: 0.0000 mm changed. Master GLB: points, triangles, bones, shapes, pictures the same, only the text part grew by 16 KB; FBX and woman_far untouched. A full `hands.py` run gives the same drivers.json.
- Lite first opening 4.00 MB (3.99), 68,045 triangles (same). Full on top 4.64 MB (same). Work per picture besides drawing .2 -> .45 ms (rifle), .96 ms (two-hand pistol). NOT measured on a real phone.
- Still not perfect: right wrist bent much, launcher 60 and rifle 53 degrees; left thumb of the two-hand pistol 1 mm off the pistol and hooked; between left hand and right hand small gaps up to 4 mm at the middle joints; palm 2 mm from the round handles (rifle front, launcher front handle); butt and pad follow the shoulder only over about 45 x 18 mm within 3 mm; on the biggest body the cheek is 4 mm off the rifle; aiming down 18 degrees she bends the whole upper body; rifle sight sits high because her neck is long; only the right-handed poses are shown (left points are in the file, not tested).

## Hands Part 2, second round: the owner's 6 points (done, online in the test room). **HANDS PART 2 APPROVED AND LOCKED by the owner.** The small points left are under FOR LATER.
1. Right wrist: rifle 52 -> 28, launcher 62 -> 28 degrees, at most 28.3 in all aims. Handle 10 and 13 cm further forward and leaned; elbow further out and higher. Shoulder .4-.5 mm in, cheek .2-.6 mm in.
2. Fingers closed (`SIDE` in guns_solve.py). Mean gap middle-ring and ring-little: trigger 5-9 -> 1-2 mm, rifle front 6-11 -> 2-3.5, launcher front handle 1.4-5 -> 1.2-2.4.
3. Two-hand pistol: both thumbs forward (`trigger_two`, `support`). Gaps between left and right fingers 4 -> 1.6 mm at most.
4. Elbows: one hand 25 -> 16; two hands right 31 -> 18, left 47 -> 12 degrees.
5. Aim down 18 degrees: hips 0, lower back .7 (before 8.6), upper back 12.6 (pistols 2.7). The same rule for aim up. Two-hand pistol to the side: now the whole back turns, straight arms cannot do it.
6. Rifle sight 31 mm lower over the barrel; head 6 degrees more to the side, 8 more forward.
- Also: the left forearm of the rifle was pinched (turned 150-170 degrees), now it keeps its thickness. Straight trigger finger touches the frame (1.1 -> 0 mm). Breathing is half as strong while a long weapon is aimed.
- 31 earlier poses: 0.0000 mm changed. Lite 4.01 MB (4.00), 68,045 triangles (same). Full on top 4.64 MB (same).
- FOR LATER (from the owner's list, not to be done before the owner asks): palm 3.5 mm off the rifle front (before 2.4), launcher front handle is good now (.2); butt and pad touch only a part of the shoulder; biggest body: cheek 4 mm off the rifle, launcher 1.3 mm in the left hand; left wrist of the two-hand pistol 36 and of the rifle 33 degrees; cheek on the rifle moves between .5 mm off and .6 in while she breathes; left-handed holding not tested; speed not measured on a real phone.

## MESH CHECK (measured only, the master was not changed). The owner chose: FEET first.
- Scripts: `tools/master/mesh/` (notes of the way; they expect the CC0 file "human-base-meshes-bundle-v1.4.1" and their own work folder).
- New in the test room: Body > Show > Wireframe. Always dressed (there is no skin under the clothes in these files). Blue = skin, brown = clothes. Works in Lite and Full.
- Built: triangles only, but most pairs come back as quads (body 89 %, hands 97 %). Points with not 4 rows: whole of her 12 %, CC0 4.5 %. The source body still had closed rings at the joints (knee 2, ankle 2, neck 3); our steps that added points broke them (now 0 at neck, elbow, wrist, knee, ankle; CC0 5, 6, 2, 5, 7).
- Scores: eyelids 2, mouth 3, neck 5, shoulders and armpits 5, elbows 6, wrists 4, hands 9, hips and inner thigh 5, buttocks 5, knees 4, ankles 4, toes 2.
- Pieces: body file 24 (body, 2 lid balls, 10 toes, 10 nails, 1 mouth piece), hands 2, eyes 2, lashes 12. Holes in the main body: 2 wrists (hidden by the hands), 4 behind the ears (hidden). 30 edges with more than 2 faces, all at the mouth. Skin cuts itself at the mouth and between the buttocks. Each toe is 23-31 % inside the foot, up to 14 mm deep; the old toe ends of the body are crushed inside them (110 of 145 cm sharp folds per foot are hidden there).
- Test for the cause: CC0 rows laid on HER surface in memory (99 % of the points within .1 mm), same weights, same poses, bones only. Folds over 45 degrees in cm, her mesh / clean rows: knee squat 115 / 129, knee sitting 45 / 44, elbow kick pose 64 / 62, shoulder standing 39 / 37, groin and thigh sitting 125 / 132, squat 74 / 122. So WEIGHTS are the cause there. Ankle kick 25 / 5, twist 31 / 6, but squat 29 / 36: mostly mesh. Groin standing 34 / 6, buttocks standing 34 / 19: creases of the mesh, under the clothes. All numbers count hidden skin too. The clean rows with the old fix shapes: knee squat 19 -> 62: fix shapes would have to be made again.
- Neck and face of the CC0 fit were not good enough to judge by folds.
- Recommended: improve only some areas, no rebuild. Order: 1 feet (toes and ankle), 2 eyelids and mouth, 3 wrist and lower forearm. Hands, shoulders, hips, buttocks: keep. Knees and elbows: weights and fix shapes, not mesh.

## FEET AND ANKLES, first round (done; the owner: much better, one more round, see below)
- Backup of the state before: branch `backup-before-feet`.
- Made by `tools/master/feet.py` and `tools/master/foot/` (called in `all.sh`): the old feet and 10 loose toes cut off, one CC0 foot per side (9,310 triangles) sewn to the leg, 10 new fix shapes, own skin picture field.
- Length 27.7 -> 26.0 cm (owner's choice; ANSUR II for her height 26.0, normal 25.1-26.9). Width 9.5 (9.6), ball girth 23.2 (23.7 +- 1.0), heel 6.15 (6.9: narrow).
- Locked parts: 33,804 kept points 0.0000 mm at rest (place, light, weights, old shapes). 35 poses x 3 sizes against the version before: body above 17 cm .015 mm at most (rounding), joints .01. Leg between 12.5 and 17 cm moves softly only while the foot bends: at most 6.1 mm (pointed), 4.7 (squat).
- Soles: 0 mm in every standing pose and in squat, sit, half, leg back. Leg back and Punch floated before (standing foot 9 mm, back foot 19 mm): now the heel comes up a little and the toes stand on the floor, the body stays.
- Folds over 45 degrees more than at rest at ankle, seam, under the toes: 0 cm in stand, tiptoe, pointed, up, in, out; push-off and kick 2.2 cm, 49 degrees at the ankle, squat .7 cm, 46 degrees, sit 0. Top of the toe joint in tiptoe: was 124 degrees, 2.6 cm, now 0 (`fillet` in bend.py). No open edges in all 5 files.
- Lite 4.01 -> 4.13 MB, 68,045 -> 69,913 triangles. Full on top 4.64 MB (same), 85,237 -> 95,785 triangles. Master 124,680 -> 134,448 triangles, 65,604 -> 70,848 points, 73 bones (same), 10 more shapes, GLB 25.9 -> 27.0 MB, FBX 24.1 -> 25.4 MB.
- Not perfect: ankle bones, Achilles tendon and tendons on the top softer than in the guide; heel narrow; toe tips a little up, nails of the small toes faint; 15 cm of small folds between the toes at rest; the hem tilts with the foot in tiptoe and pointed; far model 2 edges with more than 2 faces; triangles of the lower legs in the phone file were chosen anew (shape the same). NOT measured: a real phone.

## FEET, second round: the owner's 7 points (done, online in the test room). **FEET APPROVED AND LOCKED by the owner.** The small points left are under FOR LATER.
- Backup of the state before: branch `backup-feet-round1`.
1. Ankle bones 7.27 -> 7.63 cm wide, grooves beside the Achilles tendon deeper, 5 tendons on top as real shape (`ankle`, `CORD` in foot/make/shape.py). Still softer than the guide on purpose.
2. Heel 6.15 -> 6.78 cm (`heel`).
3. Small toes .95 mm fuller all round, gaps at least 1.4 mm, big toe tip 5.6 mm lower, nails on all 10 toes bigger, lighter, with an edge (`skin`, `tip`, `spread`; paint.py). The picture relief is calm in the grooves and between the toes (`calm`), it drew dark lines there.
4. Dent above the heel against a straight line: pointed 43 -> 8 mm, 41 degrees 37 -> 9, 27 degrees 27 -> 9, 14 degrees 18 -> 7 (`heelcord`, `soft_` in bend.py; the first numbers are without the curve).
5. Folds over 45 degrees more than at rest: 0 cm at ankle, seam, toes in all 10 test poses, squat tested at 27.5/7 and 35/8 degrees.
6. Leggings: below 15-17 cm they hang on the lower leg only, so the hem stays level (tiptoe, pointed, push-off, kick, in, out: within 4 mm). When the foot comes up (squat, foot up) the hem slides up in front as one straight edge, about 2.4 cm, because the instep is there. `fitcloth` keeps the skin inside the big cloth triangles at full, 3/4 and half bend. Check: `foot/check/hem_check.py` (needs a running room with R on a port; it also counts the instep under a tilted hem, those few hits are not skin through the cloth).
7. Inner side view: only she is cut (`NEAR` in room.js), the floor stays whole.
- Same as before: length 26.00, width 9.50, ball girth 23.2, soles 0 in stand, sit, squat. Body above 17 cm .015 mm at most in 41 poses x 3 sizes, joints 0. Leg between 12.5 and 17 cm moves only while the foot bends: pointed 11.9 mm at most (before 6.1).
- Lite 4.13 MB (same), 69,954 triangles (69,913). Full on top 4.63 MB (4.64), 95,785 triangles (same). Master 134,448 triangles, 70,848 points, 73 bones, 151 shapes, all the same; GLB 27.0 MB.
- FOR LATER (small points left, not to be done before the owner asks): tendons and ankle bones softer than the guide; between the toes at rest still 9 cm of small folds, 99 degrees at the worst, and 6.5 cm under the toes (before together 21.7 cm); hem front edge not perfectly smooth in the squat; far model 2 edges with more than 2 faces (as before). NOT measured: a real phone.

## HANDS IN MOTION: the change between two hand poses (done, online in the test room). **HANDS IN MOTION APPROVED AND LOCKED by the owner.** The small points left are under FOR LATER.
- Backup of the state before: branch `backup-before-hand-motion`. This work is on the branch `claude/inspiring-mendel-g5qafx` (made from the feet branch `claude/dreamy-wright-yrh2mx`).
- Cause: the fix shapes did follow angles, but `fill_65/80/fist` and `web` were told apart by the thumb alone. When thumb and fingers did not move together, a shape made for other fingers came on and tore the skin beside the index finger. The thumb was lifted only for some pose names. The left wrist was pinched to a point on the way to the rifle (hand and forearm turned opposite ways round).
- Rule now (`hand_motion` and the new keys in `drivers.json`, made by `tools/master/hand/motion/rule.py`; used by `test-room/hands.js`, which has no part of the room in it): the index bend says which shape, the thumb bend how much; the thumb goes away first, the fingers follow, the thumb comes back last; "thumb lies over the fingers" is worked out from the real angles; the hand turns the same way round as its forearm.
- Finished poses (24): at most .0007 mm changed.
- All 110 pairs of the 11 hand poses, every 10 %, before -> now, worst of all: visible sharp edges 5.1 -> 1.2 cm, holes 1.4 -> .4 mm2, finger through finger 4.6 -> .4 mm, sudden speed change 47 -> 33 mm, wrongly lit skin 21 -> 26 mm2 (worse), hand slimmer half-way 2.7 -> 7.1 % (worse, fist <-> pointing).
- Open hand and fist to 13 grips and weapons and back (52 changes), right: sharp edges 5.8 -> 1.4 cm, through 5.5 -> 1.9 mm; left: edges 7.0 -> 1.2 cm, volume loss 6.5 -> .9 %.
- New pose tapped before the last one is finished (1,176 cases): no jump of a shape, joints turn at most .50 degrees at once; worst: sharp edges 2.8 cm, finger through finger 2.4 mm, hand 7 % slimmer, sudden speed change 85 mm (the hand stops and starts again).
- Lite 4.14 MB (4.13), 69,954 triangles (same). Full on top 4.63 MB (same), 95,785 triangles (same). `check_same.py`: points, triangles, bones, shapes, pictures the same; only the text part of the GLB files grew by 2.5 KB; FBX not touched.
- Check again: `bash tools/master/hand/motion/all.sh <room> <work>` (35 s); quick taps: `dump.js tap`, `measure.py`, `jump.py`; finished poses: `same.py`.
- FOR LATER (small points left, not to be done before the owner asks): fingertips look narrow at 35-50 % when the nails face the viewer; Half closed itself (locked) has a thin skin edge between thumb and index, seen from 70 %; soft folds in the palm beside the thumb at 40-60 % (fist -> pointing, grips -> fist); hand 7 % slimmer half-way fist <-> pointing; cup and food: thumb and index up to 1.9 mm into each other on the way; a quick tap stops the hand for an instant; hidden folds in the closed hand up to 8.6 cm. NOT measured: a real phone.

## UPPER BODY (started; the owner's list of 10 points, guide picture given: shape only, the sizes win)
- Backup of the state before: branch `backup-before-upper-body`.
- Opened by the owner for this round: arms, neck, chest (shape and size of the chest stay). LOCKED: face, head, hands, hips, buttocks, legs, feet, arm length, chest size, hands in motion.
- Hands in motion, for later (the owner's three): narrow fingertips at 35-50 %; the hand stops when a new pose is tapped early; hand 7 % thinner half-way.
- DONE, waiting for the owner's OK. New step `tools/master/upper.py` (in `all.sh` after hands.py; keeps its own start files `arm_*`), with `arm/form.py` (girths), `arm/neck.py` (neck), `arm/move.py` (bending shapes), `arm/cc0_arm.npz` (form of the CC0 arm).
- Girth, tape, cm, before -> now. Normal: upper arm 25.8 -> 27.9, above elbow 23.6 -> 24.0, forearm 24.3 -> 24.9, wrist 15.2 -> 15.2. Slimmest: 22.2 -> 23.2, 21.8 -> 22.1, 23.4 -> 23.3, 15.1 -> 15.0. Biggest: 35.3 -> 35.3, 29.1 -> 29.0, 27.6 -> 27.4, 15.3 -> 15.2.
- ANSUR II women (measured flexed, 1-1.5 cm more than relaxed), 5/50/95 %: biceps 25.9/30.4/36.0, forearm 23.5/26.3/29.6, wrist 14.2/15.4/16.8.
- Elbow and forearm (|x| .345 to the wrist ring) laid anew: 30 rings of 24 points, sewn to the old skin and to the wrist ring of the hand point for point; 1,511 -> 1,499 triangles an arm. New shapes `fix_elbow_45/75/105/125/140`. Elbow 30-140 degrees, normal: sharpest corner outside 77 -> 30 degrees; no fold over 90 up to 110 degrees of bend (biggest: 4 at 110); from 125 the two skins touch in the crease.
- Neck: the 25 mm shelf behind the collarbones filled (up to 14.7 mm), soft muscles, collarbones, hollow. Neckline of the top cut a little differently (`cloth` in pack.py and pack_room.py). Chest at rest: shape not touched (only the edge to the neck, 1.3 mm at most), mesh not laid anew.
- Chest movement: `fix_chest_up/lean/lie_l/r`, 7-9 mm at most, driver text in drivers.json (`angle: tilt`, `switch: chest`), button "Chest movement" in Pose > Upper body. Shape names must start with `fix` or `size`, else the clothes do not get them.
- Lite: `tools/master/lite_body.json` is the approved triangle list (read back from the published Lite); lod.mjs uses it, upper.py puts the new arms in it.
- Locked, moved mm: head, hips, legs, feet, hands 0.000; 24 hand poses 0.0000; quick taps 1,176: 0 jumps. Shoulder (x .125-.18) up to .7 mm where the arm gets fuller.
- Weapons: every hand contact the same. Rifle aimed up 18 degrees: butt 1.6 mm off the shoulder (before .2 in).
- Lite 4.22 MB (4.14), 71,801 triangles (69,954). Full on top 4.59 MB (4.63), 95,729 triangles (95,785). Master GLB 134,424 triangles (134,448), 187 body shapes (151). FBX against GLB in 9 poses: .001 mm.
- STILL BAD: neckline of the top slightly cornered at the bottom and pointed at the shoulder; armpit folds (arm hanging) as before, mostly under the top; biggest size: a few sharp folds in the elbow crease from 105 degrees; neck muscles soft, little seen in skin colour; arms-up pose has nearly straight arms, guide has bent ones; rifle butt see above; Lite has 1,847 triangles more.

## NECK, NECKLINE, FIST (started; backup branch `backup-before-neck-fist`)
- Owner: arms, elbows and chest APPROVED and LOCKED. Open in this round only: 1. neck (soft and simple like the guide, no dark blotches), 2. neckline of the tank top (one round curve, also when punching, aiming, arms up), 3. fist from the thumb side (no crumpled skin or hollow, index finger closed, 1-2 soft palm folds, thumb stays). Everything else locked.
- DONE, waits for the owner's OK. Nothing else was changed (head, arms, elbows, chest, hips, legs, feet and 23 of 24 hand poses 0.0000 mm; end of the collarbones at the shoulder .4 mm, size shapes .06 mm).
- NECK (`arm/neck.py`): the smudges came from narrow strokes on a rough surface, old dents in the shapes of the arms, and old creases drawn in the pictures. Now: one even surface, on it two long muscles, one hollow, collarbones; made for each size on its own, left = right. `upper.py` softens the arm shapes inside the neck. `arm/paint.py` cleans colour, shine and relief there. Lite holds the front of the neck with all its triangles.
- NECKLINE (`pack.py`, `cloth()` the same in `room/pack_room.py`): half an ellipse in front, flatter at the back, measured on the skin as it is now. Long edges are split before the cut (`finer`), and the edge is smoothed with its weights and shapes (`taut`); the hidden hem stays on the skin.
- FIST (`hand/cushion.py`, run after `full.py`; `hand/web_paint.py`, done once): palm skin rises until it lies against the index finger. Only `fix_fill_fist_l/_r` changed. Finger bends and thumb as before.
- Hands in motion again with the NEW hand (`geo.json` must be made anew, not copied): 110 changes score .88 -> .89, 52 grips and weapons 1.01 -> 1.00, 1,176 taps .499 degrees. Worst finger through finger .41 -> .57 mm, hand slimmer half-way 7.1 -> 7.3 %.
- Lite 4.39 MB, 76,420 triangles (was 4.22 / 71,801). Full on top 4.57 MB, 95,775 (was 4.59 / 95,729). Master 70,865 points, 134,424 triangles, 73 bones, 187 + 70 shapes: the same as before.
- FOR LATER: the cloth stands up as a small tip at the shoulder end of the neckline; with arms up the neckline comes in a little at the sides; faint darker spots on the cloth of the chest in Full with arms up and rifle (were there before); two drawn palm lines cross in the fist (skin).

## FIST POSE (started; backup branch `backup-before-fist-pose`)
- Owner: NECK and NECKLINE APPROVED and LOCKED. Fist NOT approved: the thumb sticks out and the fist is open; pose first, then skin. Open in this round: only the closed fist (Fist, Punch, Kick, both hands) and the way of closing (fingers first, then thumb). Open hand, other hand poses, grips, weapons locked; the fist gets its own copy where something is shared.
- DONE, waiting for the owner's OK. POSE (`hand/thumb_over.py`, run last, after `full.py`): fingers rolled tighter at all joints, thumb turned from its base across the outside, end joint bent 62 degrees, pad on the middle bones of index and middle finger. `cushion.py` (old palm filling) is no longer used.
- SKIN: `fix_fill_fist` made new (only the fist uses it), `fix_index_roll_l/r` takes the place of `fix_fill_65_l/r` (still 70 shapes). `hand/fist_paint.py` (done once): zigzag lines at the thumb joint and the red edge softened in `hands_skin`/`hands_normal`, only on skin seen from the thumb side of the closed fist. Those few lines are softer in the other poses too; the palm keeps its lines.
- MOTION (`hand_motion`, `wrap` in `drivers.json`, `test-room/hands.js`): into the fist the fingers are finished at 65 %, the thumb closes from 50 to 100 %; opening is the reverse. Only for ways to and from the fist. `half` is now its own pose (half of the old fist), so Half closed stays as approved.
- MEASURED: all other 23 poses, grips and weapons 0.0000 mm, half .002 mm (Lite) / .06 mm (full). Ways: 110 pairs mean .85 (was .89), 52 grips mean .92 (was 1.00), 1176 quick taps, biggest turn at once .56 degrees (was .50). Left = right mirrored (.12 mm, only at the wrist); slim/big change only the wrist (.4 / 1.2 mm). Master: same points, triangles, weights, UV; only the fist shapes changed. Lite 4.39 MB, 76,420 triangles; Full 4.57 MB on top, 95,775 triangles.
- Left: a very small corner (under half a mm) on the wrist edge at the root of the thumb; smoothing in the hand does not take it away.

## WRIST BENDING (started; backup branch `backup-before-wrist`)
- Owner: FIST APPROVED, pose and motion LOCKED. Two tiny fixes first: A. the wedge of skin in the thumbnail (check all nails), B. the sharp point at the index fingertip of the closed fist (round, same pose). Then the WRIST, both hands: bend down/up/side/twist, limits 75 down, 65 up, 20 thumb side, 35 little-finger side; weights first, fix shapes only where needed. Keep 15.2 cm straight, finger poses, grips, holds, elbow, upper arm, neck. Then STOP.
- DONE, waiting for the owner's OK. THUMBNAIL (`hand/nail_paint.py`, done once on hand/pictures and hands_orm): one whole nail; the other nails were whole. FINGERTIP: `round_tip` in `hand/thumb_over.py`, only `fix_fill_fist`, pose the same.
- WRIST (`wrist.py`, after upper.py): the hand takes over within 5.4 cm round the joint (was 10.4). Shapes `fix_wrist_down_40`, `fix_wrist_down`, `fix_wrist_up_35`, `fix_wrist_up`, `fix_wrist_thumb`, `fix_wrist_little`, `fix_forearm_twist` (each _l/_r; `fix_wrist_rest` is gone). Angles `wrist`, `wrist_side`, `forearm`: see `wrist_axes` in drivers.json. Soft wrist bone. Resting skin, size and seat shapes are recalculated, so standing and sitting stay.
- TURN: `share` in grips.js: over 90 degrees the elbow does .55 of the rest, the forearm bone at most 115, the remainder stays at the wrist (rifle, left hand, 208 degrees).
- ROOM: Wrist up 65, Wrist down 75, new buttons To thumb side 20, To little finger 35, Palm down. `room/squeeze.py` packs the data again without loss (zopfli), 3 % smaller.
- MEASURED: tape straight within .6 mm of before at every place; up, side and half down 150-158 mm; forearm turned 90 degrees lost up to 60 mm of girth, now 9 at most. No skin in skin in 7 bends x 3 sizes. Join: .013 mm at most (rounding, as before) in 240 states. Head, trunk, legs, upper arm, fingers .01 mm in all poses; standing only the wrist bone (2.6 mm). 1,176 taps: no jump. Hands in motion .88 / .93 (was .85 / .92).
- Lite 4.31 MB (4.39), 76,420 triangles; Full on top 4.46 MB (4.57), 95,775. Master 70,865 points, 134,424 triangles, 73 bones as before; shapes Body 195 (187), Hands 76 (70), GLB 29.07 MB (28.89).
- LEFT: at the full 75 degrees down with a fist or a rifle hand the inner crease is tight (68 / 143 degrees between faces); the small corner at the thumb root in the fist is still faintly there.

## HIPS (started; backup branch `backup-before-hips`)
- Owner: WRISTS, THUMBNAIL, FINGERTIP APPROVED and LOCKED (the two small leftovers stay as they are). Now only the HIPS, both legs; knees later. Pelvis tilts a little when a leg lifts high, lower back follows; kick: no hanging ball, no sharp edge; leg to side: smooth outer hip; leg back: no deep cut under the hip, lower back bends a little; run and crouch (add test poses): soft front fold, thigh not thin, not in the belly. Keep volume. Pelvis motion and weights first, fix shapes only where needed. Leggings follow, no skin through.
- Locked: standing shape, approved sitting, squat outline, waist, knees, feet, arms, hands, neck. Check both legs, 3 sizes, half and full: kick, side, back, sit, squat, run step, crouch. Then STOP.
- DONE, waiting for the owner's OK. PELVIS: rule `pelvis_motion` in drivers.json (from `hip/pelvis.json`), used by `hips()` in room.js for High kick, Leg to side, Leg back, Running step: pelvis first, lower back follows, chest stays.
- SKIN (`tools/master/hip/flow.py`, after wrist.py): the weights were checked and are unchanged; the cause was the still pelvis and a squat shape (`fix_hip_open`) leaking into the kick (now gated by the other thigh). Made new: `fix_hip_one`, `fix_hip_side`, `fix_hip_back10`, `fix_hip_back`; new: `fix_hip_fold_l/r` (front fold in the running step). Volume is put back to the cm3.
- ROOM: new buttons Running step, Crouch, "Leg that moves: left / right" (kick, side, back, running step, crouch). The kick goes a little higher and outward.
- MEASURED (`hip/check.py`): standing, sitting, full squat 0.0000 mm, 3 sizes; half-way down to the squat up to 2.2 mm. Tape of the moving thigh against standing: kick +1.3 / -1.5 / -.5 cm, side +1.7 / -.4 / 0, back -.6 / -.2 / 0, run +1.7 / -.4 / -.1. Front fold in the running step: worst corner 129 -> 77 degrees (left), 93 -> 66 (right). Arms, hands, neck, wrists, grips 0.000 mm. Punch changes at the front hip fold (9 mm), Pointed foot at the hip (7 mm; 1.9 mm further off). 312 ways between 13 poses: no jump.
- Lite 4.31 MB, 76,420 triangles; Full on top 4.43 MB (4.46), 95,775. Master 70,865 points, 134,424 triangles, 73 bones as before; shapes Body 201 (195), GLB 29.45 MB (29.07).
- LEFT: Leg back is only a little softer under the hip; crouch uses the approved squat shapes (small dimple at the outer hip); the front crease of the high kick is still tight (118 degrees in one place). Smoothing the crouch dimple was tried and made the fold sharper.

## BUTTOCKS AND HIPS, ROUND 2 (started; backup branch `backup-before-hips2`)
- Owner: HIGH KICK and LEG TO SIDE APPROVED and LOCKED. Hips not finished; do this before chest and knees. 1. mesh first: small even triangles on buttocks, hips, upper thighs (body and leggings), Lite room from places nobody sees, not hands, feet, face; master only if it is not fine enough. 2. running step from behind (most important): no hanging ball, pelvis method of the kick but smaller. 3. crouch: both sides round and balanced, no dimple. 4. leg back: cut under the hip a gentle curve. 5. sitting: no point, no corners, a little flat and wider on the seat, no gap, not inside. 6. squat: smooth round outline. 7. standing: same size (hip within .5 cm) and shape, only the fold under the buttock a little softer.
- Unlocked: buttock and hip shape for sitting, squat, crouch, running step, leg back only. All else locked; approved poses look the same after the mesh change. Lite < 5 MB, 60 fps. Full must not grow without telling how much first. Then STOP.
- DONE, waiting for the owner's OK. MESH: the master was fine enough (hip edges median 9-18 mm), only Lite was coarse (up to 103 mm). Lite now has the full master leggings and Full uses the same ones. In the room they go 4 mm in under the top (`clothes` in pack_room.py), so nothing dark shows through it.
- SKIN (`hip/round.py`, after flow.py; shared code in `hip/common.py`; poses from `hip/poses2.json`): new `fix_hip_run`, `fix_hip_low`, `fix_hip_rear`, `fix_hip_rest`; `fix_seat` and `fix_hip_open` made new. In High kick and Leg to side only ripples in the light direction were calmed.
- ROOM: Running step with the pelvis rule of the kick, smaller, thigh at about 56 degrees (was 63); Crouch lower, pelvis more level.
- MEASURED: High kick, Leg to side 0.00 mm at full, .6 mm half way; outside the hips 0.000 mm in all poses. Standing: fold moved up to 4.1 mm, hip tape within .2 cm, 3 sizes. Moving thigh against standing: run +4.0 / +2.4 / -.4 / +.1 cm, back +3.3 / +.5 / -.4 / -.1. Sitting: skin flat at .463 m (seat .460), 41.0 cm wide (39.5). Worst corner in run and back at full movement 54-61 degrees, big size in run 101. Punch 9.9 mm at the hip. 312 ways: no jump. Work per frame 1.0-1.2 ms (was .7-1.0) on the test computer.
- Lite 4.90 MB (4.31), 84,416 triangles (76,420); Full on top 3.38 MB (4.43), 82,994. Master points, triangles, bones, textures as before; shapes Body 221 (201); GLB 31.9 MB (29.5).
- LEFT: Lite has only .1 MB free: the chest and knees need room first. The back knee in the crouch is tight.

## HIPS, LAST SMALL ROUND (started; backup branch `backup-before-hips3`)
- Owner: SITTING, LEG BACK, STANDING, NEW MESH, HIGH KICK, LEG TO SIDE APPROVED and LOCKED. Only running step, crouch, squat now. Use BOTH cameras in every check: straight behind, and behind and above (phone camera, like a game camera).
- 1. Run: from above the raised hip is still a ball at the side; bring the outer side in, line waist-hip-thigh-knee smooth, no edge hanging over the lower leg (pelvis and thigh may change a little). 2. Squat and crouch: two soft round sides, soft shallow middle line (guide 19), not one cushion. 3. Crouch: balanced, no side hangs low. 4. Run: same soft middle line. 5. No old corners, bumps, dimple; hips not bigger.
- Size first: Lite 4.5 MB or less with no visible change (packing, unused data, hidden triangles; not hands, feet, face). Full must not grow. Then test room and STOP.
- DONE, waiting for the owner's OK. SHAPE (`hip/round.py`: `middle`, `inward`): squat and crouch have two soft sides and a shallow middle line (about 2 cm at its deepest), the running step a softer one (12 mm). Running step: thigh at about 38 degrees (was 56), pelvis nearly level, outer side of the thigh in. Crouch: pelvis level, 3 cm lower.
- PACKING (`near`, `topo` in pack_room.py, `near`, `topo` in test-room/parts.js): each number is guessed from the points before it, only the miss is kept. Nothing is lost: 5.9 million numbers compared, difference 0. Pictures: progressive JPEG, same pixels. No triangle taken away.
- MEASURED: all approved poses 0.000 mm at full, 3 sizes (on the way to the high kick up to .7 mm, punch 1.1 mm); pictures of sit, kick, side, back, stand pixel by pixel the same. Squat: hip width the same 43.1 cm, .7 cm deeper, .4 cm higher. Thigh in the running step not thinner than standing at any place (+2.1 / +2.4 / +.7 / +.4 cm). Worst fold in the running step 64 degrees (big 75, was 101). 312 ways: no jump.
- Lite 4.41 MB (4.90), 84,416 triangles; Full on top 3.02 MB (3.38), 82,994. Master: same points, triangles, bones, pictures, 221 shapes; GLB 32.0 MB (31.9).
- CAMERAS for checks: straight behind, and behind and 33 degrees above (like the phone).
- OWNER: HIPS, RUNNING STEP, CROUCH, SQUAT APPROVED. ALL HIP POSES LOCKED.
- REMEMBER for the real sprint: the knee goes higher there, so check the raised hip again from the high camera (behind, 33 degrees above).

## CHEST SHAPE (started; backup branch `backup-before-chest`)
- Owner: chest unlocked for this job only. Guide 16 = chest shape only; her own top, arms, waist, face stay. Measure first (fullest part, ribs under it, height of the fullest point). Target normal size 91-92 cm at the fullest part, ribs and waist the same, fullest point about 2 cm higher. Lifted, round, soft, gentle slope from the collarbone, fuller in the lower half; even; no dents or bulge at the side near the underarm, one smooth curve underarm to ribs. Slim and big the same in proportion. Top follows, no skin through, neckline stays.
- Movement: arms up, forward, crossed, punch, rifle, pistol, twist, lean, lying. Arms not into the chest, no sharp folds; weapon and hand poses must fit. If an arm touches: tell the owner before a pose is changed. Locked: neck, collarbones, shoulders, arms, waist, hips, hands, all else.
- Lite under 4.7 MB, Full not bigger. Fast preview first (front, 3/4, side against 16), then build. Show BEFORE/NOW/GUIDE front, 3/4, side, arms up; BEFORE/NOW rifle, arms crossed, slim, big; sizes. Then test room and STOP.
- DONE, waiting for the owner's OK. `chest/shape.py` (after feet.py): the trunk as distance from an upright axis; old form taken away, new form laid on, each size on its own; then `chest/move.py` (small chest movement round the new place, arm shapes evened out on the new form, light directions). `chest/lite.py`: own fine mesh for Lite there (after lod.mjs). All in all.sh.
- TAPE (cm, level tape): normal 88.7 -> 91.7, slim 82.8 -> 85.7, big 104.4 -> 107.9. Ribs under the bust (height 116.5): 75.2 -> 75.3, 72.2, 90.6 same. Waist same. Fullest point, height: normal 122.4 -> 124.4, slim 121.4 -> 123.3, big 123.1 -> 125.4. Moved only between 1.11 and 1.36 m height, arms 0.00 mm.
- MEASURED: sharpest fold on the chest, all poses: 88 -> 54 degrees standing, lean 129 -> 58, big 166 -> 49. Hands and forearms never in the chest. The start of the upper arm presses into the outer edge at the armpit in crossed, rifle, launcher (as before; most +3 mm normal, +4 mm big); no pose changed.
- Lite 4.39 MB, 85,154 triangles; Full on top 2.89 MB (3.02), 82,990. Packing: the top's bending shapes rounded to .025 mm. Master: same points, triangles, bones, pictures, 221 shapes; GLB 34.6 MB (32.0).
- OWNER: CHEST APPROVED AND LOCKED.

## SEAT SMALLER (job A) AND RIFLE HOLD (job B) (started; backup branch `backup-before-seat`)
- A, guide 21 (buttock shape from the side only). Normal size: about 101 cm round the hips, mostly from the back (2-3 cm less), a little from the sides; round, natural, soft fold, flowing into lower back and thighs, not flat. Slim and big in proportion. ALL approved hip poses keep their look, only smaller; she still touches the seat when sitting. Leggings without gap. Waist, belly, front of the thighs, knees the same. Show BEFORE/NOW/GUIDE: standing side and behind, running step behind, sit, squat; sizes.
- B, guide 22 (hands and arms only, our rifle design stays). Left hand under the front part, palm up, fingers up on her right side of the gun, thumb on her left side; left wrist nearly straight, no step in the forearm, elbow down under the rifle; right hand keeps grip and trigger finger; stock end on her right shoulder, cheek near the stock, right eye through the sight; no finger in the gun, no gun in the body. Same check for the launcher and every other two-hand weapon, change only if the same mistake. Unlocked: only these weapon poses. Show from her right, left, front, above.
- Both: fast preview first, 3 sizes, Lite under 4.7 MB, Full not bigger. Finish and save A, then B. Then test room and STOP.
- JOB A DONE (waiting for the owner's OK): `tools/master/hip/seat.py`, runs after chest/shape.py. What stands out behind the line small of the back - back of the thigh is made smaller by one factor, 3 mm off each side; carried by the skin into every pose, light direction of each pose set again, flat part on the seat kept. Hips normal 104.9 -> 100.9, slim 103.3 -> 99.4, big 108.3 -> 104.3 cm; back 2.4 / 2.3 / 2.6 cm less. Above 1.074 m, below 0.722 m, in front (z > 4.5 cm): 0.00 mm. Thigh girth at 60/66/72 cm the same. Folds over 40 degrees: about as before or fewer. Lite 4.39 MB, Full 2.89 MB, points and triangles the same.
- JOB B DONE (waiting for the owner's OK). Only the rifle changed: `fore` grip (hand diagonal under the front part, barrel 40 degrees in the palm, `fore()` in hand/guns_solve.py), left point 192 mm, roll 44, STANCE/POLES/SEAT of the rifle in room.js (chest turned 17 degrees more, left elbow down), shoulder point `pocket` 2.5 cm further out. Left elbow 31 -> 59 degrees bent, left wrist 33 -> 11; right wrist 28 -> 22; right eye on the line of the sight within .2 mm (aim up 2-3 mm); cheek 1.3 mm from the stock. Hands at most .2 mm in (big .8), shoulder pressed .7 mm, 5 aims, 3 sizes; up to about 1.5-1.9 mm when aiming down.
- New shape `fix_forearm_even_l` (`arm/even.py`): the turn of the left forearm spread evenly (step of 23 -> 15 degrees between two rows, most at 7 elsewhere), on only over 95 degrees of turn with a half bent elbow = only the rifle. Body 222 shapes, hands 77. 39 other poses (normal and big): 0.00-0.01 mm.
- Launcher and two-hand pistol looked at: not the same mistake (launcher hand round an upright handle, elbow bent 57, wrist 23; pistol hand lies over the right hand), NOT changed.
- Lite 4.40 MB, 85,154 triangles; Full on top 2.89 MB, 82,990. Master 70,865 points, 134,424 triangles, 73 bones.
- Left: the rifle stock is thin, so the cheek rests only on the small pad; on the biggest body the left elbow is less bent (48).
- OWNER: JOB A APPROVED, LOCKED (buttock size, all hip poses). JOB B: arm, elbow, wrist, stock, head, right hand APPROVED, LOCKED (only tiny moves needed for the left hand).

## LEFT HAND ON THE RIFLE (started; backup branch `backup-before-left-hand`, guide 23)
- It looked like a claw. Wanted: round front part 20-30 % thicker (nothing else on the rifle); gun on the palm and the base of the fingers, no empty space; four fingers together, about the same bend, up her right side, stop on the SIDE near the upper edge, not over the top; thumb relaxed along her left side, forward, touching; nothing in the gun, nothing floating, no sharp bends; wrist nearly straight. Pose only for the rifle. Preview side/above/below first. 3 sizes, aim up and down. Lite under 4.7 MB, Full not bigger. Show right, left, above, below, upper body. Then STOP.
- DONE, waiting for the owner's OK (test room, Lite first):
  - Rifle front part radius 19.5 -> 25.3 mm (+30 %), nothing else on the rifle. `guns.py`: RIFLE, FORE, `left` z 196, `roll` 49.
  - New left hand, only the pose `fore`: `guns_solve.py fore` (start `make/grip_fore_start.json`). Fingertips 1.8-13.6 mm UNDER the top edge (before: over the top), side by side, thumb forward on her left side, 0.2 mm in the gun at most (slim 0.0, big 0.8). Palm touches at its front half; towards the heel it goes away from the gun by up to about 6 mm.
  - Left wrist 15 (was 11), aiming up 16, down 13; slim 14-18, big 11-12. Elbow 63 (was 59). Eye, cheek, stock, right hand as before.
  - `arm/even.py`: the forearm shape is now on from 94 to 99 degrees (was 95-107), because the forearm turns 100 degrees now (was 110). "Turn palm" is at 93, so it stays off there.
  - All 58 other poses x 3 sizes: 0.00 mm. Lite 4.40 MB, 85,154 triangles. Full 2.89 MB on top, 82,990. Master: points, triangles, bones, shapes, pictures the same.
- OWNER: rifle stays locked from here (next message: "rifle and all other poses stay locked").

## TWO-HAND PISTOL (started; backup branch `backup-before-pistol`, guide 24)
- Main mistake: her right thumb is on her RIGHT side of the gun. Wanted: right hand deep round the back of the grip, high, thumb round the back to her LEFT side, three fingers round the front; trigger finger soft, tip on the front of the trigger; left palm on her left side of the grip, its four fingers over the three right ones, under the guard; both thumbs on her LEFT side forward on the dark lower part, right above left; grip a little bigger if needed, nothing else on the pistol; sights at eye height, arms nearly straight, elbows soft and down, wrists straight; no finger in the gun or another finger, none floats.
- Check and REPORT only: thumb side and closing of launcher, knife, all other tools. Fix the one-hand pistol if it has the same mistake. Everything else locked. Lite under 4.7 MB, Full not bigger. 3 sizes. Show right+guide, left, front, above, upper body. Then STOP.

## TWO-HAND PISTOL (done, in the test room, WAITS FOR THE OWNER'S OK)
- Tools: `tools/master/hand/pistol/` (recipe at the top of common.py), results `make/grip_handgun*.json`, `make/grip_support.json`. New hand names `handgun`, `handgun_straight`, `handgun_press`; `trigger_two` is gone. Pistol grip 25 -> 28 mm wide, 40 -> 44 mm deep, its top reaches into the dark part, bottom in the same place. Rest of the pistol the same.
- Right hand: thumb on her LEFT side, web 0.2 mm under the dark part (before 7 mm), finger soft on the trigger (0.0 mm). Left: four fingers over the three, tips 0.4-1.6 mm, palm 0.8 mm from the right fingertips. Thumbs: right above left, both on the dark part.
- Aim: sights and eyes both at the same height (before 47 mm too low), elbows 22/22 (before 12/18), wrists 14/17 degrees (before 36/22). Gun 47 mm higher, 22 mm closer (the left arm could not reach before).
- Trap 1: the distance test skin to skin does not see two fingers of the same thickness that sit inside each other: always test the middle line of the fingers too (`axgap`). Trap 2: when an arm cannot reach, the hand stays behind in the room: look at `miss` and the elbow. Trap 3: `pistol` is an old, locked hand pose: never use that name for a grip.
- Checks: 3 sizes, aim up, down, left, right, 3 finger places. Gun: 0.0-0.1 mm in (big body 0.7). Hand in hand: middle 0.2 mm, slim 0, big about 2 mm pressed (fingers swell there). One hand: same right hand, elbow 18, wrist 5. All 57 other poses x 3 sizes 0.00 mm. UI test no errors. Lite 4.40 MB, 85,154 triangles; Full 2.89 MB on top; master same points, triangles, bones, shapes.
- Tool report: rifle, launcher, knife, pan, glass, cup, bag, box, phone, spoon, food, ball: thumb on the correct side, hand closes, nothing changed. Only remark: on rifle and launcher the right hand sits 7 mm under the gun body (as the pistol before); locked, ask the owner.

Owner: rifle left hand, two-hand and one-hand pistol APPROVED and locked (hands, gun places, arms). Right hand on rifle and launcher stays as it is for now.

## FOREARM TURN (APPROVED and LOCKED: both arms, all turns, all weapon poses; guide 25; backup branch `backup-before-forearm`)
- Cause 1 (the ridge): LIGHT directions. `fix_forearm_twist` had the light directions of its own puffed-up form, not of the turned skin: wrong by up to 35 degrees at 110 degrees of turn, before the middle one way, behind it the other way. Cause 2: the two bones did up to 26 % of the turn in one tenth of the forearm, and 10-17 mm of girth was lost.
- Fix: `arm/turn.py` (was `arm/even.py`): shapes `fix_forearm_turn_a/_b/_c` (each _l/_r, and _slim/_big), exact for every angle by calculation; skin weights and bones unchanged. Gone: `fix_forearm_twist`, `fix_forearm_even_l` (rifle only). Angle `forearm` is signed now (+ palm up). Strengths go below 0 and above 1: no clamping in the engine.
- Found on the way: between palm down and palm far up the forearm turned the back way round through 180 degrees. Now through 0 (`hands.js`: `forearm`, `wrist`).
- Trap: a shape that thickens the skin to undo the thinning of the bones must get the light directions of the FINISHED skin, brought back through the bones; never those of the thick form.
- Checks: palm down to up (-110 to 110) in 5 degree steps, both arms, 3 sizes: girth -1.4 / +2.1 mm at most, most of the turn in one tenth 17 %, light error 4-5 degrees at every angle (the same as standing). 59 poses x 3 sizes: outside the forearm skin 0.0 mm, standing 0.0 mm, join at the hand 0.0 mm. Lite 4.40 MB, 85,154 triangles; Full 2.89 MB, 82,990. Master 70,865 points, 134,424 triangles, 73 bones; shapes Body 222 -> 237, Hands 77 -> 76.

## TEST ROOM ON THE PHONE (room only, the model was not changed; WAITS FOR THE OWNER'S OK; backup branch `backup-before-room-ui`)
- Names and groups: only in `test-room/activities.js`. New movement: pose in `room.js` (POSES), then one line there. The lists and "Play all" read it. 64 activities: 59 poses (both legs) and 5 of the face.
- Panel: four rows, one third of the screen, never another height; an open list takes the place of three rows. Before playing: lists, Play all / this group, speed, cameras, Body / Show / Leg / Model / More. While playing: name "x of 64", Back, Pause, Next, Stop, OK, PROBLEM, cameras. Everything old is under "More" (8 pages).
- Player: 3 s each (1.2 s move). Next, Back in the middle of a move start from where she is. The old slider (time line) and slow motion are gone: Pause, Back, Next, Speed do it.
- Camera: a button of the row frames all poses that are played, so it never has to move; turned by hand it stays; "Close to hands" goes along with the hand. She ends above the panel, measured with the real skin.
- Poses are worked out ahead, one at a time while she stands still (`warm`), and without the breath (before, the breath of that moment was in it: up to 4.5 mm at the pistol hands).
- Tests (`tools/master/room/`, no port needed): `lists.js <part> <of> [width height]`, `play.js all|slow|fast|taps`, `buttons.js a|b|c|d`, `live.js` (2 minutes), `check_size.js`.
- Checks: 59 poses x 3 sizes the same numbers as before (difference 0). Every activity opens, all of her in the free part in 5 cameras at 393x760 and 360x640 (least 6 pixels). All speeds from start to end in order, no errors. Greatest step between two pictures 98 mm (toes, high kick left to right; the change of the standing leg there is as it always was). Sums for one picture 0.3 ms in the middle, 13 at most. Lite 4.41 MB (was 4.40), 85,154 triangles; Full 2.89 MB on top.
- 60 pictures per second cannot be seen on this computer (no graphics chip): the owner looks at it on the phone.

## RELAXED HAND AND LOOSE FIST (in the test room, WAITS FOR THE OWNER'S OK; guide 26; backup branch `backup-before-relaxed-hand`)
- Owner: only the relaxed hand, mainly the thumb, both hands. No "O" with the index finger; thumb beside the index finger, nail to the side and a little up; full thumb muscle; thick soft web; fingers each a bit different; running step gets a reusable loose fist. All else locked.
- `tools/master/hand/relaxed.py` (last step in all.sh before packing): poses `relaxed` (also in the three standing clips) and `loose`; shapes `fix_relaxed`, `fix_loose`, `fix_relaxed_down` (round heel when the relaxed hand is bent down), each _l/_r. New driver angle `away` (how far a bone is from a given turn), so they are 0 in every locked hand. `poses.json` keeps the OLD relaxed hand: it is only the start for hands.py.
- New relaxed hand: stand, squat, crouch, arms up / forward / side / back, crossed, elbows, twist, lean, lie, head, leg to side, leg back, tiptoe and all foot poses, face, all wrist poses, and the free left hand with every one-hand thing. Loose fist: running step (both legs), and "Loose fist" in the list (65 activities).
- Way to and from the cup: thumb goes round the index tip (`hook`, `clear_hook` in hand_motion). Before, it went through it.
- Checks: 60 poses, 3 sizes: everything but the hands 0.000 mm; locked hands 0.0000 mm. Relaxed and loose to every hand pose and grip: thumb never nearer to a finger than in the two end poses (`motion/lines.py`, middle lines). 1728 quick taps: no jump. Free hands touch nothing (except one-hand pistol and sit, both as before, see below). Fold at thumb base 40 degrees (was 45), loose 37 (the old running hand 163).
- Lite 4.49 MB (4.41), 85,154 triangles; Full 2.89 MB on top, 82,990. Master 70,865 points, 134,424 triangles, 73 bones, same pictures; hand shapes 76 -> 82, all old numbers the same.
- SEEN, LOCKED, NOT CHANGED (ask the owner): `half` (Half closed) still has the old "O", thumb tip sits in the index tip; in one-hand pistol the free left hand sits 2-3 cm in the thigh (as before); on the quick way food/spoon <-> fist and out of `half` the thumb brushes the index tip.
- Traps: the numbers of a test are wrong when the computer is overloaded (slow play: run again alone). Screenshots of the probe are at most 1000 high.
- OWNER: relaxed hand and loose fist APPROVED and LOCKED. Unlocked only for the next job: the three old mistakes above.

## KNEES, AND THREE HAND FIXES (APPROVED AND LOCKED; backup branch `backup-before-knees`; guides 27 = now over guide, 17 = six poses)
- First: A "Half closed" no "O", thumb not in the index tip. B one-hand pistol: free left hand not in the thigh. C food/spoon -> fist and half -> fist: thumb not through the index tip.
- KNEES, both legs, 0-140 degrees, ONE general solution: front round and firm, soft kneecap, no point/ridge/broken edge/flat side; side smooth, no dent; back one or two soft folds, calf and thigh press softly, not into each other; not thinner at any angle; standing leg the same; even triangles at the knee on body and leggings (as at the hips); leggings follow, no skin; light directions checked.
- New poses for the lists: "Kneel on one knee" (knee ON the floor), "Heel to back" (guide 17).
- Locked: hips, buttocks, feet, ankles, leg length, hands, all else. Approved hip look in sit, squat, crouch, run, kicks stays.
- Fast preview first (crouch, running step, squat next to 27). Then build; both legs, 3 sizes, steps of 10 degrees. Lite under 4.8 MB, Full not bigger. Show BEFORE/NOW/GUIDE crouch, run, kneel, heel to back; BEFORE/NOW squat, sit, standing side, three hand fixes. Test room, STOP.
- DONE. Knee: `tools/master/knee/knee.py`, one rule for 7.3 to 145 degrees, kept as 8 shapes `fix_knee_1..8` (_l/_r, 3 sizes) with curves over the bend (some below 0: no clamping). Knobs in KNOB; the round kneecap comes from fa .04, hf .065, cap_h .0015, cap_r .035 (sharpest turn of the outline over 24 mm: 12 degrees, before these knobs 18).
- Knee check (`knee/check.py <ports> 0,1,-1`), 3 sizes, both legs the same: front corner 25 or less to 100 degrees, 40 at 120, 60 / 83 at 130 / 140 (old knee 146-180). Thigh and calf into each other 0 mm to 120, 0.9 at 130, 2.1 at 140 (old 17-20 mm from 90). Girth 7 to 14 cm above and below and at the knee: same or more than standing (two single cuts 0.1-0.2 cm less). Light directions (99 % of the points): sit 111 -> 7, running step 50 -> 4, crouch 35 -> 13.
- Before -> now: standing 0.02 mm, hips and buttocks 0.00 mm in all poses, feet and hem up to 0.7 mm when the knee is bent (the old knee shape pulled them).
- Triangles at the knee: already even at rest (longest side to height 1.7 in the middle, 2.9 at most), not changed.
- Sit: each forearm comes up 2.2 degrees in `hand/half.py`, as the knee is fuller. Hands in the thigh: normal 4.8 -> 1.4 mm, big 6.6 -> 4.6, slim 5.3 -> touching.
- Hand fixes: `hand/half.py` (Half closed; hand on the foot `foot`), group `near` in `hand/motion/rule.py` and `test-room/hands.js` (fingers open a little before the thumb passes), one-hand pistol free arm in `room.js` (12 mm free).
- New poses: kneel, kneel_r, heelback, heelback_r (69 activities, 64 poses). Knee 1.4 mm over the floor, hand touches the foot.
- Sizes: Lite 4.50 MB, 85,154 triangles; Full 2.89 MB on top, 82,990. Master 70,865 points, 134,424 triangles, 73 bones, same pictures; body shapes 237 -> 261.
- SEEN, OLD, NOT CHANGED: in "Lean forward" a few pixels of skin show at the ankle (big size most; the same before this job).
- Traps: data and `hands.js` / `room.js` belong together (old data + new js hangs). `lists.js` wants `1 9 360 640`, not `1/9`. After a change of the kneecap measure `KNEE.low` in room.js again (`low`: knee on the floor).
- OWNER: knees, three hand fixes, two new poses, forearm lift in Sit APPROVED and LOCKED.

## SPORTS SWIMSUIT AND THE SKIN IT SHOWS (APPROVED AND LOCKED; backup branch `backup-before-swimsuit`)
- First: "Lean forward": skin dot at the ankle, fix in the leggings only.
- Rule: the sports swimsuit is allowed in pictures like tank top and leggings. Never undressed, no close-ups of chest or hips.
- Sporty two-piece (beach volleyball): sports top with wide straps, short high-waist shorts, plain dark blue, thick, solid, close, clean soft edge, no gaps. Belly/waist natural and fit (soft middle line, light side muscle, natural navel), back soft spine line, light shoulder blades. Skin same colour and detail as the arms, no lines, blur or dark spots: belly, back, upper legs, knees.
- Every pose, 3 sizes. In the clothes choice next to the fitness dress; fitness dress stays the default. Body size and locked shapes stay. A shape change on belly or back: PREVIEW first and wait. Lite under 4.8 MB; more is loaded only when chosen.
- Show: front, side, back, twist, sit, kneel, running step in skin colours, 3 sizes from the front. Test room, STOP.
- DONE, ankle dot: leggings only, up to 1.3 mm more room at the back of the ankle (`pack.py`, `up`). Body, hands, top, leggings above the ankle 0.00 mm in 64 poses, Normal and Big. Dot gone in all 3 sizes.
- DONE, swimsuit: `swim/sew.py` cuts both pieces from her skin (39,035 triangles, no open places; edges made even in every size and bend). `swim/paint.py` makes the skin by pictures only, NO shape change: soft belly line, side muscle, navel, spine line, shoulder blades, shine. Start it only from fresh pictures (all.sh does). The old painted dark base layer stays under the swimsuit.
- Files: `master/outfit_swim.glb/.fbx`; `test-room/data/swim.bin` (pieces and the skin the fitness dress covers), loaded only when chosen. Button "Clothes" and More > Clothes; `room.dress('swim'|'fitness')`.
- Numbers: Lite 4.47 MB (4.50), 85,154 triangles. Full on top 2.89 MB, 82,990 (5 kB more, from the new skin pictures). Swimsuit 2.77 MB; about 119,300 triangles on the screen with it. Master: points, triangles, bones, shapes as before; skin pictures new only where the clothes covered her and a faint colour step at the back of the neck.
- Skin colour of belly, back, thighs, knees within 2 of 255 of the arms. 13 poses x 3 sizes: nothing comes through the swimsuit except single pixels (1 to 3 in a pose, all views together).
- Known: single dark pixels along the arm seam in some views, also in the fitness dress. The mesh is closed there (0 apart, all pairs), so it is the drawing on this computer. An inner side for the skin made it worse (471 instead of 277), not used.
- Traps: `np.load` inside a loop over shapes eats the memory: `dict(np.load())`. Page numbers in `buttons.js` move when a More page is added. A wrong pose name breaks the probe page: reload.
- OWNER: sports swimsuit and ankle fix APPROVED and LOCKED. The 5 KB more in Full is OK.
- NOTE FOR THE LATER SKIN STEP: make the navel deeper and more natural. It looks like a dot now.

## GAME RELEASE 309 (quick release, LIVE on `main`, commit 7bde745). THE VILLAGE GAME IS PAUSED AGAIN
- The owner lifted the pause for this one job: see her body shape in the game.
- Backup: branch `backup-308` (the live version before). Go back: put its files on `main` with a HIGHER number in all links (`?v=310`), as a normal commit, so phones load them. Saves stay good both ways (308 ignores `outfit.fit`).
- `tools/master/room/pack_game.py <game>/models/characters/her.bin <work>` makes `her.bin` (Lite body, phone hands, 2.33 MB, 47,894 triangles) and `her_swim.bin` (2.11 MB, loaded only when chosen). Links `?m=2`.
- `js/hernew.js`: reads the new packed format, all new angle rules, swimsuit. The choice is `profile.outfit.fit` ('swim', anything else = fitness dress). The old saved outfit stays in the save untouched and is not drawn. Barefoot, no far copy for her.
- Wardrobe and clothes shop: `WARDROBE_LOCK` in `js/main.js`: other clothes show a lock and "Coming soon". Set it to false to open them again (and let `avatar3.js` setOutfit draw them on the new woman again: `this.neu ?`). Hair, face and the men's wardrobe as before.
- One quick check only, as the owner asked: opens, both choices, moves, an old save with a locked dress loads and keeps outfit, owned things and coins. No fit, walk, climb or activity tests: mistakes in movement are possible.

## PONYTAIL HAIR, STEP 1: SHAPE AND LOOK (WAITING FOR THE OWNER'S OK; backup branch `backup-before-hair`)
- Owner's rules: real hair in thin strand groups with layers and soft ends, dark brown-black, moving shine; soft uneven hairline with baby hairs, no bald skin; head looks round from every side, the head itself stays; ponytail tied at the middle height of the back of the head, simple band, full at the top, thin at the end. Light version for play, fine one for close-ups, separate file, 60 fps on the phone. Guide: picture 28 (18 for the tail only). Bun and braid later. Own work or a clear free licence.
- STEP 2, only after the OK: movement. It swings in walk, run, jump and turn, settles softly, never goes through neck, back or shoulders. Standing: only a few loose hairs and the end of the tail move, softly, no regular rhythm. Hair under a helmet or scarf does not move.
- DONE: all own work, nothing downloaded. `tools/master/hair/strands.py` draws the strand picture, `shape.py` builds the strips on her head, `pack.py` writes `test-room/data/pony.bin` and `ponyfine.bin`. Light in `test-room/hair.js` (own code after the published method of Kajiya and Kay, 1989).
- Light: 0.18 MB, 9,184 triangles. Fine: 0.78 MB, 71,912 triangles. Loaded only when chosen. Lite 4.48 MB, 85,154 and Full 2.89 MB on top, 82,990. Nothing in `master/` changed.
- Numbers (standing): hair under the skin 0 mm; tail to neck and back at least 32 mm; hair 11 to 13 mm above the skull at the top.
- Test room: button "Hair" in the first row (Off / On = light); More > Clothes and hair: None, Ponytail, Ponytail fine, Old bun. Grey clay shows no hair. `room.hair('pony'|'ponyfine'|'hair'|'')`.
- Known: now the tail is stiff and turns with the head, so in poses with the head far back or on the floor it can go through her body: part of step 2. Light version close up: small bends and patches in the strips. Tail straighter than in the guide. Speed on the phone not measured here (no graphics chip).
- Traps: every hair mesh is drawn twice (solid part first, then the soft ends, `_soft`), so the counter shows double the triangles. The strips must stay in order from inside to outside: no reordering in the packer. One bad number (NaN) in a normal kills the shine of the whole hair; `shape.py` stops on it. `three.min.js` of the room is cut down: some parts of three.js are missing.

## PROTECTION (owner: Arshaa1)
- `LICENSE` (all rights reserved, playing in the browser allowed), `THIRD_PARTY.md` (parts by others), notice for AI tools in `README.md` and `robots.txt`. On `main` and on this branch. Backup of the live version before: `backup-309`.
- Owner field: `tools/master/owner.py "Arshaa1" <files>` writes only the information field of GLB, FBX and packed files and compares everything else. Done for all master GLB/FBX and, on `main`, `her.bin` and `her_swim.bin` (same data, checked with the game's own reader). NOT done: packed files of the test room (`test-room/data`), because the hair there waits for the OK. New packed game files: run owner.py on them.
- State on 1 Jan 2027: the repo is PUBLIC, 0 forks. Master files are not on the live address, but they can be seen and downloaded on GitHub in the work branches and backup branches. `test/`, `tools/`, `CLAUDE.md`, `ASSETS.md` can be opened from the live address and the game does not need them. Visibility, history and places of files NOT changed: wait for the owner's decision.
- A robots.txt in a project folder is only a request and most crawlers look only at `arshaa1.github.io/robots.txt`, which does not exist.
