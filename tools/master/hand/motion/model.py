# the same rules as test-room/hands.js, in numpy: bends -> strengths of the shapes, and the way of the hand from one pose to the next. For tuning; the last word has dump.js + measure.py (the real room)
import json,os,numpy as np
from scipy.spatial.transform import Rotation as Ro
import measure as M
R_=os.path.dirname(os.path.abspath(__file__))+'/../../../../';FN=M.FN;BN=[f'{f}_0{i}_r' for f in FN for i in(1,2,3)]
def slerp(a,b,t):
    a,b=np.array(a,float),np.array(b,float);d=a@b
    if d<0:b,d=-b,-d
    if d>1-1e-10:q=a+(b-a)*t;return q/np.linalg.norm(q)
    w=np.arccos(d);return (np.sin((1-t)*w)*a+np.sin(t*w)*b)/np.sin(w)
soft=lambda x:(lambda x:x*x*x*(10-15*x+6*x*x))(min(1,max(0,x)))
class Hand:
    def __init__(s,w,drv=None):
        s.g=M.load(w);s.D=drv or json.load(open(R_+'master/drivers.json'));N=s.g['N'];B=np.linalg.inv(s.g['B']);s.rest={}
        for n in BN+['hand_r','lowerarm_twist_01_r']:
            i=N.index(n);l=np.linalg.inv(B[s.g['par'][i]])@B[i];s.rest[n]=Ro.from_matrix(l[:3,:3]).as_quat()
        s.next={};
        for n in BN:k=n[:-3]+str(int(n[-3])+1)+('_leaf_r' if n[-3]=='3' else '_r');s.next[n]=M.unit(s.g['pos'][N.index(k)])
        s.r0={n:Ro.from_quat(s.rest[n]).apply(s.next[n]) for n in BN};P=s.D['hand_poses']['poses'];s.P={k:{n:np.array(v[n]) for n in BN if n in v} for k,v in P.items()}
        for k,v in s.P.items():
            for n in BN:v.setdefault(n,s.rest[n])
        s.P['half']={n:slerp(s.rest[n],s.P['fist'][n],.5) for n in BN};s.P['rest']={n:s.rest[n] for n in BN}
    def bends(s,Q):
        o={}
        for n in BN:a=Ro.from_quat(Q[n]).apply(s.next[n]);o[n]=float(np.degrees(np.arctan2(np.linalg.norm(np.cross(a,s.r0[n])),a@s.r0[n])))
        return o
    def strengths(s,Q,corr=None,wrist=None):
        b=s.bends(Q);o={}
        for d in corr or s.D['correctives']:
            if not d['shape'].endswith('_r'):continue
            if d['bone'] in b:
                v=1
                for e in[d]+d.get('also',[]):x,y=zip(*e['keys']);v*=np.interp(b[e['bone']],x,y)
                o[d['shape']]=float(v)
        if wrist:o.update(wrist)
        return o
    def full(s,Q):return {**Q,'hand_r':s.rest['hand_r'],'lowerarm_twist_01_r':s.rest['lowerarm_twist_01_r']}
