# Hands in motion: when the shapes of the closed hand are on, and the way of the fingers and the thumb between two poses. add(drv) writes both into drivers.json (called by hands.py and put_drivers.py).
# The shapes themselves and all finished poses stay as they are (the strengths in every finished pose are the same: test.py same). Only the strengths BETWEEN the poses change:
# before, fill_80 and fill_fist were told apart by the thumb alone, so a thumb that moved before the fingers pulled the skin to a shape made for other fingers: torn skin beside the index finger.
# Now the bend of the index finger says WHICH shape, the bend of the thumb only HOW MUCH, and all shapes of the pressed thumb fade together (25 to 50 degrees).
K=lambda *k:[list(x) for x in k]
KEYS={'fist':{'middle_02':K((82,0),(88,.3333),(98,.35),(104,1)),'middle_01':K((60,0),(88,1))},
 'fist_thumb':{'thumb_03':K((25,0),(50,1)),'middle_01':K((60,0),(88,1))},
 'web':{'thumb_03':K((25,0),(42.5,.8333),(45,1)),'middle_01':K((57,0),(75,1))},
 'web_grip':{'thumb_01':K((20,1),(30,0)),'index_01':K((45,0),(60,1)),'thumb_03':K((30,1),(45,0)),'index_02':K((85,1),(100,0))},
 'fill_50':{'thumb_03':K((15.5,0),(22,1),(27.1,1),(35.3,0)),'index_01':K((20.5,0),(44.5,1)),'index_02':K((62,1),(72.4,0)),'thumb_01':K((9,1),(24.5,0))},
 'fill_80':{'thumb_03':K((35.3,0),(43.4,1),(43.715,.9711)),'index_01':K((30,0),(44,1)),'thumb_02':K((8,0),(14,1)),'index_02':K((74,0),(75.834,1),(91,1),(112,.00313))},
 'index_roll':{'index_03':K((72,0),(88,1)),'index_02':K((95,0),(112,1))},
 'fill_fist':{'thumb_03':K((26,0),(61,1)),'index_02':K((91,0),(112,1))},
 'fill_point':{'thumb_03':K((25,0),(47,1)),'middle_02':K((88,0),(103,1)),'index_01':K((10,1),(50,0))}}
# the thumb on its way to and from the cup: out to the side and almost straight (turned 28, -3, 44 degrees at its base, bends 2 and 3), so that it goes round the tip of the hooked index finger and not through it
SIDE={"thumb_01_r": [-0.62833, 0.76665, 0.06571, 0.11459], "thumb_02_r": [0.0176, -0.00019, 0.00809, 0.99981], "thumb_03_r": [0.02226, -6e-05, 0.0112, 0.99969], "thumb_01_l": [0.62833, 0.76665, 0.06571, -0.11459], "thumb_02_l": [0.0176, 0.00019, -0.00809, 0.99981], "thumb_03_l": [0.02226, 6e-05, -0.0112, 0.99969]}
MOTION={'about':"The way of the hand from one pose to another, so that no finger goes through another and no shape is pulled the wrong way. u = 0 to 1, how far the change has come; ease(x) = x*x*x*(10-15x+6xx), x held between 0 and 1; span(a,b) = ease((u-a)/(b-a)). 1) For the first and the last pose work out over: how much the thumb lies over the bent fingers, from the real bends: over has groups; in a group the strengths of the lines are multiplied (like also), the greatest group counts. A = over of the first pose, B = over of the last. When a change starts before the last one has finished, the first pose is the hand as it is at that moment. 2) Index, middle, ring and little finger: every bone turns from first to last (slerp) by span(fingers[0]*A, 1-(1-fingers[1])*B): the fingers wait for the thumb only where it lies over them. In the closed fist the thumb lies OVER the rolled fingers (wrap, worked out like over: WA for the first pose, WB for the last), so there the fingers are first all the way in and the thumb closes after them, and the other way round when it opens: the two numbers become mix(fingers[0]*A, fingers_wrap[0], WA) and mix(1-(1-fingers[1])*B, fingers_wrap[1], WB), mix(a,b,t) = a+(b-a)*t. 3) Thumb bones: first turn from the first pose towards the pose clear by span(thumb_away)*max(A,B), then from there to the last pose by span(x, thumb_back[1]), x = mix(mix(thumb_free*A, thumb_free_wrap, WA), thumb_back[0], B). hook is the number of the group in over (from 0) that means: the thumb lies over the hooked index finger (cup). Where that group counts most and is over one half, in the first or in the last pose, the thumb goes by clear_hook (turns of the thumb bones) instead of by the pose clear: round the tip of the index finger, not through it. Left and right hand each by itself. 4) The bone hand: split its turn (against its resting turn) into a swing and a turn about its own length, as for the twist bones. If the turn about the length, going the same way round as lowerarm_twist_01 does, is more than 180 degrees, do not use slerp: slerp the swing and take the turn about the length in a straight line that way. Else the wrist is pinched to a point half-way (open hand to rifle, left). 5) After that work out the strengths of all shapes (correctives) from the real angles, in every picture. Never fade shapes by the name of a pose or by time.",
 'seconds':1.2,'clear':'glass','over':[[{'bone':'thumb_03','keys':K((25,0),(35,1))},{'bone':'middle_01','keys':K((50,0),(65,1))}],[{'bone':'index_02','keys':K((75,0),(84,1))},{'bone':'thumb_01','keys':K((22,1),(30,0))},{'bone':'thumb_02','keys':K((15,1),(18,0))}]],   # the last line: in the loose fist the thumb lies beside the index finger, not over it
 'hook':1,'clear_hook':SIDE,
 'wrap':[[{'bone':'index_02','keys':K((112,0),(117,1))},{'bone':'thumb_03','keys':K((45,0),(60,1))}]],
 'when':{'thumb_away':[0,.5],'fingers_wrap':[.35,.65],'fingers':[.1,.9],'thumb_back':[.5,1],'thumb_free':.35,'thumb_free_wrap':.55}}
def line(k,s,it):
    it=[{'bone':f'{b}_{s}','keys':[list(q) for q in v]} for b,v in it.items()];return {'shape':f'fix_{k}_{s}',**it[0],'also':it[1:]}
def add(drv):
    L=drv['correctives']
    for i,d in enumerate(L):
        k=d['shape'];n=k[4:-2]
        if k[-2:] in('_l','_r') and n in KEYS:L[i]=line(n,k[-1],KEYS[n])
    drv['hand_motion']=MOTION
    s=' The way of the fingers and the thumb from one hand pose to another: see hand_motion.'
    if s not in drv['about']:drv['about']+=s
