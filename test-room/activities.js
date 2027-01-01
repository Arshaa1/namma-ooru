// Every activity of the test room, in the order of the lists and of "Play all". This is the only place with names.
// A new movement: make the pose in room.js (POSES), then add one line here: [its key, 'its name'].
export const GROUPS = [
  ['Body', [
    ['stand', 'Stand'], ['sit', 'Sit'], ['squat', 'Squat'], ['crouch', 'Crouch, left leg'], ['crouch_r', 'Crouch, right leg'],
    ['kneel', 'Kneel on one knee'], ['kneel_r', 'Kneel, other knee'],
    ['twist', 'Twist'], ['lean', 'Lean forward'], ['lie', 'Lie down']]],
  ['Arms and upper body', [
    ['armsup', 'Arms up'], ['forward', 'Arms forward'], ['tside', 'Arms to side'], ['armsback', 'Arms back'], ['across', 'Arms crossed'], ['elbows', 'Elbows bent'], ['punch', 'Punch'],
    ['headleft', 'Head turned'], ['headup', 'Look up'], ['headdown', 'Look down']]],
  ['Hands', [
    ['relaxed', 'Relaxed hand'], ['open', 'Open hand'], ['half', 'Half closed'], ['loose', 'Loose fist'], ['fist', 'Fist'], ['point', 'Pointing'], ['thumbsup', 'Thumbs up'], ['pistol', 'Pistol grip'], ['ball', 'Hold ball'],
    ['wristturn', 'Palm up'], ['palmdown', 'Palm down'], ['wristup', 'Wrist up'], ['wristdown', 'Wrist down'], ['wristthumb', 'Wrist to thumb side'], ['wristlittle', 'Wrist to little finger']]],
  ['Daily grips', [
    ['phone', 'Phone'], ['glass', 'Glass'], ['cup', 'Cup'], ['spoon', 'Spoon'], ['food', 'Food'], ['knife', 'Knife'], ['pan', 'Pan'], ['bag', 'Bag'], ['box', 'Box']]],
  ['Weapons', [
    ['handgun', 'Pistol, one hand'], ['handgun_two', 'Pistol, two hands'], ['rifle', 'Rifle'], ['launcher', 'Launcher']]],
  ['Legs and feet', [
    ['kick', 'High kick, left leg'], ['kick_r', 'High kick, right leg'], ['side', 'Leg to side, left'], ['side_r', 'Leg to side, right'], ['back', 'Leg back, left'], ['back_r', 'Leg back, right'],
    ['runstep', 'Running step, left leg'], ['runstep_r', 'Running step, right leg'],
    ['heelback', 'Heel to back, left leg'], ['heelback_r', 'Heel to back, right leg'],
    ['tiptoe', 'Tiptoe'], ['pushoff', 'Push-off'], ['pointed', 'Foot pointed'], ['footup', 'Foot up'], ['footin', 'Foot turned in'], ['footout', 'Foot turned out']]],
  ['Face', [
    ['blink', 'Blink'], ['shut', 'Eyes shut'], ['mouth', 'Open mouth'], ['eyesleft', 'Eyes to her left'], ['eyesright', 'Eyes to her right']]],
];
