# fit the shoulder points on the posed skin: the weapon points straight ahead, x and y are given, the third is found so that it presses 0.5 mm in
import sys;import os;D_=os.path.dirname(os.path.abspath(sys.argv[0] if sys.argv[0].endswith('.py') else sys.orig_argv[1]));sys.path[:0]=[D_,D_+'/..']
from gun import *;import things as TH,guns as GU,importlib
from scipy.spatial.transform import Rotation as Ro
def spine():q=ev("const b=R.bone.spine_03;return [b.getWorldPosition(new R.THREE.Vector3()).toArray(),b.getWorldQuaternion(new R.THREE.Quaternion()).toArray()]");return np.array(q[0]),Ro.from_quat(q[1])
def setpt(k,at,tn):ev(f"R.drivers.grips.shoulder['{k}'].right={json.dumps({'at':list(at),'turn':list(tn)})};return 1")
def world(k,P):p,r=spine();a=r.inv().apply(np.array(P)-p).round(6).tolist();t=r.inv().as_quat().round(6).tolist();setpt(k,a,t);return {'at':a,'turn':t}
def cloth(d):                                                    # what one sees and touches: clothes, and skin that is not under the clothes
    return {'cloth':d['TankTop'][1],'skin':d['Body_rest'][1],'hands':d['Hands'][1]}
def dist(parts,p,O):return TH.dist(parts,(p-O[:3,3])@O[:3,:3])
if __name__=='__main__':
    wp=sys.argv[1];P=np.array([float(x) for x in sys.argv[2:5]]);w=GU.WEAPONS[wp];k=w['shoulder'][1];ax=2 if k=='pocket' else 1
    for i in range(5):
        go(wp);r=world(k,P);go(wp);d,O,m=skin();c=np.vstack([d['TankTop'][1],d['Body_rest'][1]])
        face=(d['Body_face'][1]);n=c[(np.linalg.norm(c-np.array(P),axis=1)<.16)&(c[:,1]<(1.43 if k=='pocket' else 1.46))];part=[q for q in w['parts'] if q.get('turn') in([-20,0,0],[16,0,43])]
        lo,hi=-.08,.08
        for _ in range(30):
            q=(lo+hi)/2;O2=O.copy();O2[ax,3]+=q;(lo,hi)=(q,hi) if dist(part,n,O2).min()<-.0005 else (lo,q)
        hi=0 if abs(hi)>.07 else hi;P[ax]+=hi;print(i,'moved %.4f'%hi,P.round(4),'miss %.5f'%m,flush=True)
        if abs(hi)<1e-4:break
    print(k,json.dumps(r));hd=ev("return ['Head','eye_r','eye_l','upperarm_r'].map(n=>R.bone[n].getWorldPosition(new R.THREE.Vector3()).toArray().map(x=>+x.toFixed(3)))");print(hd,'weapon',O[:3,3].round(3))
    J=d['Body_rest'][1];b=J[(J[:,1]>1.4)];e=dist(w['parts'],b,O);j=np.argmin(e);print('head/neck nearest %.1f mm at'%(e[j]*1000),b[j].round(3),'in weapon mm',((b[j]-O[:3,3])@O[:3,:3]*1000).round(0))
    s=json.load(open(TH.__file__.replace('things.py','shoulder.json')));s[k]=r;json.dump(s,open(TH.__file__.replace('things.py','shoulder.json'),'w'))
