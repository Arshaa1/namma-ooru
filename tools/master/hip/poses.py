# the poses for tools/master/hip/poses.json: every bone as rest -> pose (3x4), normal size
import json,sys,numpy as np
d=json.load(open(sys.argv[1]));o={'bones':d['bones'],'poses':{}}
for k,v in d['runs'].items():
    n,z,h=k.split('|')
    if z=='0' and h=='1' and n in('stand','kick','kick_r','side','side_r','back','back_r','runstep','runstep_r','crouch','crouch_r','sit','squat'):
        o['poses'][n]=[[round(float(x),6) for x in np.array(m).reshape(4,4).T[:3].ravel()] for m in v['m']]
json.dump(o,open(sys.argv[2],'w'),separators=(',',':'))
