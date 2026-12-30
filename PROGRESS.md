# Female body, second pass

Order: 1 body → 2 face (iris, lid line) → 3 poses → 4 clothes. Clothes are not touched until the body is approved.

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
Leg line, shoulder joints and neck length kept. Head 4.5% bigger: height / head was 7.83, now 7.52. Upper arm girth 28.8 -> 26.3 (a little too much, aim 27.3), forearm 24.3 -> 23.0. Arms and armpit evened out, waist narrower, seat rounder, belly and thigh lines softer.
Not working yet: the finer collarbones (`js/herfine.js`) are written, but the finer mesh does not show up on the body.
Clothes are NOT refitted to this body: do not publish this state. Last complete version: 4bcefae.

## Remaining
1. Body: neck width, other knee, toe roots, nails, thumb base, collarbones; check of the skin weights after the new rest pose.
2. Show the grey body (front, left, back) and wait for approval.
3. Face: iris 5-8% smaller, softer upper lid line.
4. Poses: heel strike, toe-off, opposite arm swing; arms up with flat feet, clavicle turn and corrective shapes.
5. Clothes: refit, no ring creases, flat neckline points, pallu against the back when sitting.
6. All checks (man, girls, village women, saves, console).
