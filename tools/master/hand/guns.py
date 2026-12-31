# The game props of Hands Part 2, own simple designs (no real model). Units and parts as in things.py (mm, y up, z = where it points, x = her left).
# All of them have the SAME handle, trigger and guard at the same place: 0 is the middle of the handle. So one trigger grip fits every one of them, and every new one that is built round HANDLE.
# A part with "move" slides that far (mm) when the trigger is pressed.
HANDLE=[{'box':[12.5,45,20],'round':11,'at':[0,5,0],'turn':[18,0,0],'look':'grip'},
 {'tube':[[0,34,24],[0,27,33],[0,21,47],[0,19.5,62],[0,20,76],[0,26,88],[0,39,93],[0,54,93]],'r':2,'look':'gun'},
 {'box':[4.5,14,2.6],'round':2.5,'at':[0,43,61.5],'turn':[-9,0,0],'look':'accent','move':[0,0,-5]}]
FRAME=[{'box':[11,8.5,68],'round':3,'at':[0,60,34],'look':'gun'}]
rod=lambda r,a,b,y,look,x=0,e=1.5:{'lathe':[[0,a],[r-e,a],[r,a+e],[r,b-e],[r-e,b],[0,b]],'at':[x,y,0],'turn':[90,0,0],'look':look}   # a round bar along z from a to b. The turn takes its own y to z
HANDGUN=HANDLE+FRAME+[{'box':[12.5,14,92],'round':5,'at':[0,82,40],'look':'body'},{'box':[8,2,70],'round':1.5,'at':[0,96,40],'look':'gun'},rod(8,130,137,82,'accent'),{'box':[1.6,3.4,3],'round':1,'at':[0,100,124],'look':'accent'},{'box':[7,3.4,3],'round':1,'at':[0,100,-42],'look':'gun'}]
FORE=[rod(19.5,160,330,80,'grip',e=3)]
BUTT=[0,-20,-296];COMB=115.73;SIGHT=184                                         # middle of the butt plate (its back face), top of the cheek rest
RIFLE=HANDLE+FRAME+[{'box':[13,18,112],'round':5,'at':[0,80,50],'look':'body'},{'box':[9.5,38,17],'round':4,'at':[0,28,124],'turn':[-10,0,0],'look':'gun'},*FORE,rod(7,328,430,80,'gun'),rod(10,428,446,80,'accent'),
 {'box':[10,11,122],'round':8,'at':[0,82,-176],'look':'grip'},{'box':[14,14,50],'round':10,'at':[0,COMB-14,-206],'look':'body'},{'box':[8,8,122],'round':7,'at':[0,38,-178],'turn':[-14,0,0],'look':'grip'},{'box':[13.5,50,8],'round':7,'at':[0,BUTT[1]+2.7,BUTT[2]+7.5],'turn':[-20,0,0],'look':'gun'},{'box':[9,38,9],'round':6,'at':[0,54,-294],'turn':[-8,0,0],'look':'grip'},
 {'box':[6,5,100],'round':2,'at':[0,101,60],'look':'gun'},{'box':[5,33,12],'round':2,'at':[0,136,30],'look':'gun'},{'lathe':[[13,-26],[17,-26],[17,26],[13,26]],'at':[0,SIGHT,30],'turn':[90,0,0],'look':'body'},{'box':[.6,5,.6],'round':.5,'at':[0,SIGHT-9,50],'look':'accent'}]
POST=[{'box':[11.3,50,11.8],'round':10,'at':[0,8,205],'look':'grip'}]
LAUNCHER=HANDLE+FRAME+POST+[{'box':[23,14,34],'round':9,'at':[-13,53,-308],'turn':[16,0,43],'look':'grip'},{'box':[9,12,30],'round':6,'at':[-4,68,-308],'look':'gun'},{'box':[19,3,9],'round':2,'at':[44,140,150],'look':'gun'},{'box':[3,25,7],'round':2,'at':[62,161,150],'look':'gun'},{'lathe':[[13,-8],[16.5,-8],[16.5,8],[13,8]],'at':[62,200,150],'turn':[90,0,0],'look':'body'},{'box':[9,6,60],'round':3,'at':[0,63,185],'look':'gun'},{'lathe':[[34,-509],[42,-509],[42,301],[34,301]],'at':[0,110,0],'turn':[90,0,0],'look':'body'},{'lathe':[[34,-544],[46,-544],[47,-542],[47,-510],[45,-508],[34,-508]],'at':[0,110,0],'turn':[90,0,0],'look':'accent'},{'lathe':[[34,300],[45,300],[47,302],[47,334],[46,336],[34,336]],'at':[0,110,0],'turn':[90,0,0],'look':'accent'}]
SADDLE=[-4,43,-312]                                                # where the tube lies on the shoulder (its underside)
WEAPONS={   # roll: about which axis (0 x, 1 y, 2 z) and how many degrees the left hand is turned round its round handle, so that the wrist is straight; parts, the grip of each hand and where it holds (mm), where it meets the shoulder and which shoulder point of the body it wants
 'handgun':{'parts':HANDGUN,'grips':{'right':'trigger'},'left':None,'shoulder':None},
 'handgun_two':{'parts':HANDGUN,'grips':{'right':'trigger','left':'support'},'left':[0,0,0],'shoulder':None},
 'rifle':{'parts':RIFLE,'grips':{'right':'trigger','left':'fore'},'left':[0,80,225],'roll':[2,30],'shoulder':(BUTT,'pocket')},
 'launcher':{'parts':LAUNCHER,'grips':{'right':'trigger','left':'post'},'left':[0,8,205],'roll':[1,-110],'shoulder':(SADDLE,'top')}}
