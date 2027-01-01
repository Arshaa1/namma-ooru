# python hand/half.py <work folder> : after hand/relaxed.py. "Half closed": the thumb stood against the tip of the index finger (an "O", skin in skin). Now it rests beside the index finger, as in the relaxed hand, a little further round.
# Only the three thumb bones of this one pose change (drivers.json, hand_poses); no other pose, no shape. Also the hand that holds the foot (foot_hold.json), for the pose "Heel to back", and the newest way of the hands between two poses (motion/rule.py).
import sys,json,os,numpy as np
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+'/motion');import rule
out=sys.argv[1].rstrip('/');K_=.3                                 # how far from the relaxed thumb (0) to the old one (1)
old=json.load(open(out+'/rel_drivers.json'))['hand_poses']['poses']['half'];D=json.load(open(out+'/drivers.json'));P=D['hand_poses']['poses']
def slerp(a,b,t):
    a,b=np.array(a,float),np.array(b,float);d=a@b;b,d=(b,d) if d>0 else (-b,-d);w=np.arccos(min(1,d));q=(np.sin((1-t)*w)*a+np.sin(t*w)*b)/np.sin(w) if w>1e-6 else a;return [round(float(x),5) for x in q/np.linalg.norm(q)]
for n in old:
    if n.startswith('thumb'):P['half'][n]=slerp(P['relaxed'][n],old[n],K_)
J=json.load(open(H+'/foot_hold.json'));P['foot']=J['pose'];D['hand_poses']['holds']={'about':'The hand that holds her own lifted foot (pose foot): at and turn of the bone hand_r in the space of the bone foot_r, hand_l in foot_l.','foot':J['hold']}   # for "Heel to back"
rule.add(D);json.dump(D,open(out+'/drivers.json','w'),indent=1);print('half closed: thumb',{n:q for n,q in P['half'].items() if n.startswith('thumb')})
# Sitting (Pose_Sit, 3 sizes): the knee is full and round now, so the hands on the thighs come up a little: each forearm turns 2.2 degrees in the elbow (10 mm at the knuckles). Nothing else of the sitting pose moves.
w=dict(np.load(out+'/work.npz'));wj=json.load(open(out+'/work.json'));B=wj['bones'];bn=[b[0] for b in B];L=np.load(out+'/kne_work.npz')['L'].copy();UP=2.2
for k,st in enumerate(str(x) for x in w['st']):
    if not st.startswith('sit'):continue
    for s in'lr':
        e=bn.index('lowerarm_'+s);a=np.radians(-UP);M=np.eye(4);M[1:3,1:3]=[[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]];c=L[k][e][:3,3].copy();M[:3,3]=c-M[:3,:3]@c;sub=[]
        for i in range(len(bn)):                                 # the forearm and everything that hangs on it
            j=i
            while j>=0 and j!=e:j=B[j][1]
            if j==e:sub.append(i)
        for i in sub:L[k][i]=M@L[k][i]
w['L']=L;np.savez(out+'/work.npz',**w)
