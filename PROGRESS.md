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
Leg line, shoulder joints and neck length kept. Head 4.5% bigger: height / head was 7.83, now 7.52. Waist narrower (69.5 -> 67.7), seat rounder, belly and thigh lines softer, arms and armpit evened out.
Third pass: upper arm 27.3 (was 28.8, then 26.3), forearm 23.7 (was 24.3, then 23.0). Collarbones: `js/herfine.js` adds 2,223 points around them (7,376 -> 9,599).
Clothes are NOT refitted to this body: do not publish this state. Backup and live version: v305, 4bcefae.

## Waiting for
The user's approval of the grey body (front, left, back). Then: refit the clothes (c01, c12 skirts straight, even hem; saree pleats and hem; c19 dupatta; n01 slit; n05 armhole; ring creases), the man's right shoe, feet on the ground with arms up, test every outfit in walk, sit and arms-up, show pictures before publishing.

## Remaining
1. Body: neck width, other knee, toe roots, nails, thumb base, collarbones; check of the skin weights after the new rest pose.
2. Show the grey body (front, left, back) and wait for approval.
3. Face: iris 5-8% smaller, softer upper lid line.
4. Poses: heel strike, toe-off, opposite arm swing; arms up with flat feet, clavicle turn and corrective shapes.
5. Clothes: refit, no ring creases, flat neckline points, pallu against the back when sitting.
6. All checks (man, girls, village women, saves, console).
