# Hands Part 2: puts the weapons (guns.py), their grips (weapons.json, from guns_solve.py pack), the three places of the trigger finger and the shoulder points (shoulder.json) into drivers.json. hands.py calls add().
import json,os,numpy as np
from scipy.spatial.transform import Rotation as Ro
import guns as GU
H=os.path.dirname(os.path.abspath(__file__));SM=np.diag([-1.,1,1,1]);r6=lambda v:[round(float(x),6) for x in v];pt=lambda m:{'at':r6(m[:3,3]),'turn':r6(Ro.from_matrix(m[:3,:3]).as_quat())}
def at(p):m=np.eye(4);m[:3,3]=np.array(p)/1000;return m
def lean(d,low):m=at([0,-low,0]);m[:3,:3]=Ro.from_euler('x',-d,degrees=True).as_matrix();return m
def add(drv,N,quatpose):                                         # N(name) = resting matrix of a bone in the world
    W=json.load(open(H+'/weapons.json'));inv=np.linalg.inv;hr,hl,sp=inv(N('hand_r')),inv(N('hand_l')),inv(N('spine_03'));G=drv['grips'];T=drv['things']
    drv['hand_poses']['poses'].update({k:quatpose(v['turn']) for k,v in W.items()})
    hold={'trigger':[0,0,0],'handgun':[0,0,0],**GU.HOLD}
    roll={w['grips']['left']:w['roll'] for w in GU.WEAPONS.values() if 'roll' in w}
    for k,p in hold.items():g=np.array(W[k]['m'])@at(p);r=np.eye(4);a,d=roll.get(k,(0,0));r[:3,:3]=Ro.from_euler('xyz'[a],-d if a else d,degrees=True).as_matrix();g=g@r;G['hands'][k]={'type':W[k]['type'],'right':pt(hr@g),'left':pt(hl@SM@g@SM)}
    G['types']['trigger']={'about':'a handle in the fist, the index finger is free and works the trigger','grips':['trigger','handgun']};two=G['types']['two-hand'];mine=['support','fore','post'];two['about']='one thing between two hands (box), or the second hand on a weapon: over the first hand (support), under the front (fore), round a front handle (post)';two['grips']=[k for k in two['grips'] if k not in mine]+mine
    G['finger']={'about':'The index finger of the hand on the trigger moves alone: the name of the finger turns in hand_poses for each state, the other fingers are the same in all three. pressed: the part of the thing that has "move" goes that far (mm). A grip with its own three states stands here under its name.','straight':'trigger_straight','resting':'trigger','pressed':'trigger_press','handgun':{'straight':'handgun_straight','resting':'handgun','pressed':'handgun_press'}}
    G['shoulder']={'about':'Where a weapon lies on her: a place and turn in the space of the bone. World of the weapon = world of the bone x this x inverse of the shoulder point of the weapon; then both hands go to their points. pocket: the hollow in front of the shoulder, for the butt of a rifle. top: on the shoulder beside the neck, for a tube. slim and big: how far the place moves on the slimmest and biggest body.'}
    S=json.load(open(H+'/shoulder.json'))
    for k,v in S.items():
        m=np.eye(4);m[:3,3]=v['at'];m[:3,:3]=Ro.from_quat(v['turn']).as_matrix();F=sp@SM@N('spine_03');o=lambda s,m_:pt(m_) if s=='right' else pt(F@m_@SM);G['shoulder'][k]={'bone':'spine_03'}
        for s in('right','left'):
            G['shoulder'][k][s]=o(s,m)
            for z in('slim','big'):
                if z in v:n=m.copy();n[:3,3]+=v[z];G['shoulder'][k][s][z]=r6(np.array(o(s,n)['at'])-np.array(o(s,m)['at']))
    T['about']+='' if 'grips:' in T['about'] else ' Weapons: grips: the grip of each hand (right, left); shoulder: the shoulder point it wants (grips.shoulder). turn of a part: degrees about x, then y, then z, all fixed axes.'
    for k,w in GU.WEAPONS.items():T[k]={'grip':'trigger','grips':w['grips'],'both':bool(w['left']),'weapon':True,'shoulder':w['shoulder'] and w['shoulder'][1],'points':{'right':pt(lean(*w.get('lean',(0,0)))),'left':pt(at(w['left'] or [0,0,0])),'shoulder':w['shoulder'] and pt(at(w['shoulder'][0]))},'parts':w['parts']}
