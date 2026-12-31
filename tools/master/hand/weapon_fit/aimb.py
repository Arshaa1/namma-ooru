import sys;K=sys.argv[1:];sys.argv=['x'];from gun import *
from scipy.spatial.transform import Rotation as Ro
def rot():return {n:Ro.from_quat(q) for n,q in ev("const o={};for(const n of ['pelvis','spine_01','spine_02','spine_03','Head'])o[n]=R.bone[n].getWorldQuaternion(new R.THREE.Quaternion()).toArray();return o").items()}
for k in K:
    go(k);z=rot()
    for a in('0,0','18,0','-18,0','0,28','0,-28'):
        go(k+':'+a);b=body();r=rot();print(k,a,{n:b[n] for n in b if 'wrist' in n or 'elbow' in n},'turned',{n:round(float(np.degrees((r[n]*z[n].inv()).magnitude())),1) for n in z},flush=True)
