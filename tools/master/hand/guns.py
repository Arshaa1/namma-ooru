# The game props of Hands Part 2, own simple designs (no real model). Units and parts as in things.py (mm, y up, z = where it points, x = her left).
# All of them have the SAME handle, trigger and guard at the same place: 0 is the middle of the handle. So one trigger grip fits every one of them, and every new one that is built round HANDLE. Only the pistol has its own grip (PISTOL_GRIP) and its own hands (pistol/).
# A part with "move" slides that far (mm) when the trigger is pressed.
import math
HANDLE=[{'box':[12.5,45,20],'round':11,'at':[0,5,0],'turn':[18,0,0],'look':'grip'},
 {'tube':[[0,34,24],[0,27,33],[0,21,47],[0,19.5,62],[0,20,76],[0,26,88],[0,39,93],[0,54,93]],'r':2,'look':'gun'},
 {'box':[4.5,14,2.6],'round':2.5,'at':[0,43,61.5],'turn':[-9,0,0],'look':'accent','move':[0,0,-5]}]
PISTOL_GRIP={'box':[14,50,22],'round':12,'at':[0,11,0],'turn':[18,0,0],'look':'grip'}   # only the pistol: a little thicker, and its top reaches into the frame (bottom end in the same place)
FRAME=[{'box':[11,8.5,68],'round':3,'at':[0,60,34],'look':'gun'}]
rod=lambda r,a,b,y,look,x=0,e=1.5:{'lathe':[[0,a],[r-e,a],[r,a+e],[r,b-e],[r-e,b],[0,b]],'at':[x,y,0],'turn':[90,0,0],'look':look}   # a round bar along z from a to b. The turn takes its own y to z
HANDGUN=[PISTOL_GRIP]+HANDLE[1:]+FRAME+[{'box':[12.5,14,92],'round':5,'at':[0,82,40],'look':'body'},{'box':[8,2,70],'round':1.5,'at':[0,96,40],'look':'gun'},rod(8,130,137,82,'accent'),{'box':[1.6,3.4,3],'round':1,'at':[0,100,124],'look':'accent'},{'box':[7,3.4,3],'round':1,'at':[0,100,-42],'look':'gun'}]
FORE=[rod(25.3,160,330,80,'grip',e=3)];POST=[{'box':[11.3,50,11.8],'round':10,'at':[0,8,205],'look':'grip'}]   # what the left hand holds, as guns_solve.py knows it
HOLD={'support':[0,0,0],'fore':[0,80,225],'post':[0,8,205]}               # the place on it where the hand is
def leaned(parts,deg,low):                                             # weapons on the shoulder: handle, guard and trigger as one block, front end turned up. So the hand points up a little and the wrist stays straight, and the grip is the same
    a=math.radians(deg);c,s=math.cos(a),math.sin(a);f=lambda p,lo=low:[p[0],round(p[1]*c+p[2]*s-lo,3),round(p[2]*c-p[1]*s,3)];o=[]
    for q in parts:
        q=dict(q)
        for k in('at','move'):
            if k in q:q[k]=f(q[k],low if k=='at' else 0)
        if 'tube' in q:q['tube']=[f(p) for p in q['tube']]
        else:q['turn']=[round(q.get('turn',[0,0,0])[0]-deg,3),0,0]
        o.append(q)
    return o
SHORT=[{'box':[11,8.5,50],'round':3,'at':[0,60,50],'look':'gun'},{'box':[9,11,24],'round':3,'at':[0,72,24],'look':'gun'}]   # on the long weapons a shorter frame and a neck up to their own body
LEAN={'rifle':(19,10.5),'launcher':(22,7.5)}                           # degrees, and how far the block sits lower (mm)
BUTT=[0,-38,-396];COMB=86.67;SIGHT=153                                         # middle of the butt plate (its back face), top of the cheek rest
RIFLE=leaned(HANDLE+SHORT,*LEAN['rifle'])+[{'box':[13,18,104],'round':5,'at':[0,80,18],'look':'body'},{'box':[9.5,38,14],'round':4,'at':[0,28,101],'turn':[-10,0,0],'look':'gun'},rod(25.3,120,280,80,'grip',e=3),rod(7,278,372,80,'gun'),rod(10,370,388,80,'accent'),
 {'box':[9,9.5,155],'round':7,'at':[0,67,-240],'look':'grip'},{'box':[14,14,50],'round':10,'at':[0,COMB-14,-306],'look':'body'},{'box':[8,8,158],'round':7,'at':[0,16,-242],'turn':[-14,0,0],'look':'grip'},{'box':[13.5,50,8],'round':7,'at':[0,BUTT[1]+2.7,BUTT[2]+7.5],'turn':[-20,0,0],'look':'gun'},{'box':[9,42,9],'round':6,'at':[0,35,-393],'turn':[-4,0,0],'look':'grip'},
 {'box':[6,5,92],'round':2,'at':[0,101,20],'look':'gun'},{'box':[5,17,12],'round':2,'at':[0,120,-30],'look':'gun'},{'lathe':[[13,-26],[17,-26],[17,26],[13,26]],'at':[0,SIGHT,-30],'turn':[90,0,0],'look':'body'},{'box':[.6,5,.6],'round':.5,'at':[0,SIGHT-9,-10],'look':'accent'}]
LAUNCHER=leaned(HANDLE+SHORT,*LEAN['launcher'])+[{'box':[11.3,50,11.8],'round':10,'at':[0,8,140],'look':'grip'},{'box':[23,14,34],'round':9,'at':[-13,53,-438],'turn':[16,0,43],'look':'grip'},{'box':[9,12,30],'round':6,'at':[-4,68,-438],'look':'gun'},{'box':[19,3,9],'round':2,'at':[44,140,20],'look':'gun'},{'box':[3,25,7],'round':2,'at':[62,161,20],'look':'gun'},{'lathe':[[13,-8],[16.5,-8],[16.5,8],[13,8]],'at':[62,200,20],'turn':[90,0,0],'look':'body'},{'box':[9,6,32],'round':3,'at':[0,64,138],'look':'gun'},{'lathe':[[34,-609],[42,-609],[42,201],[34,201]],'at':[0,110,0],'turn':[90,0,0],'look':'body'},{'lathe':[[34,-644],[46,-644],[47,-642],[47,-610],[45,-608],[34,-608]],'at':[0,110,0],'turn':[90,0,0],'look':'accent'},{'lathe':[[34,200],[45,200],[47,202],[47,234],[46,236],[34,236]],'at':[0,110,0],'turn':[90,0,0],'look':'accent'}]
SADDLE=[-4,43,-442]                                                # where the tube lies on the shoulder (its underside)
WEAPONS={   # roll: about which axis (0 x, 1 y, 2 z) and how many degrees the left hand is turned round its round handle, so that the wrist is straight; parts, the grip of each hand and where it holds (mm), where it meets the shoulder and which shoulder point of the body it wants
 'handgun':{'parts':HANDGUN,'grips':{'right':'handgun'},'left':None,'shoulder':None},
 'handgun_two':{'parts':HANDGUN,'grips':{'right':'handgun','left':'support'},'left':[0,0,0],'shoulder':None},
 'rifle':{'parts':RIFLE,'grips':{'right':'trigger','left':'fore'},'left':[0,80,196],'lean':LEAN['rifle'],'roll':[2,49],'shoulder':(BUTT,'pocket')},
 'launcher':{'parts':LAUNCHER,'grips':{'right':'trigger','left':'post'},'left':[0,8,140],'lean':LEAN['launcher'],'roll':[1,-110],'shoulder':(SADDLE,'top')}}
