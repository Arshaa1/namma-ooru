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
RIFLE=HANDLE+FRAME+[{'box':[13,18,112],'round':5,'at':[0,80,50],'look':'body'},{'box':[9.5,38,17],'round':4,'at':[0,28,124],'turn':[-10,0,0],'look':'gun'},*FORE,rod(7,328,430,80,'gun'),rod(10,428,446,80,'accent'),
 {'box':[10.5,13,92],'round':8,'at':[0,80,-146],'look':'grip'},{'box':[9,9,84],'round':7,'at':[0,38,-160],'turn':[14,0,0],'look':'grip'},{'box':[13.5,52,8],'round':6.5,'at':[0,43,-236],'look':'gun'},
 {'box':[6,5,100],'round':2,'at':[0,101,60],'look':'gun'},{'box':[5,12,14],'round':2,'at':[0,112,30],'look':'gun'},{'lathe':[[13,0],[17,0],[17,52],[13,52]],'at':[0,137,4],'turn':[90,0,0],'look':'body'},{'box':[1.2,9,1.2],'round':1,'at':[0,128,50],'look':'accent'}]
POST=[{'box':[11.3,50,11.8],'round':10,'at':[0,8,205],'look':'grip'}]
LAUNCHER=HANDLE+FRAME+POST+[{'box':[9,6,60],'round':3,'at':[0,63,185],'look':'gun'},{'lathe':[[34,-360],[42,-360],[42,330],[34,330]],'at':[0,110,0],'turn':[90,0,0],'look':'body'},{'lathe':[[34,-364],[46,-364],[47,-362],[47,-330],[45,-328],[34,-328]],'at':[0,110,0],'turn':[90,0,0],'look':'accent'},{'lathe':[[34,300],[45,300],[47,302],[47,334],[46,336],[34,336]],'at':[0,110,0],'turn':[90,0,0],'look':'accent'}]
