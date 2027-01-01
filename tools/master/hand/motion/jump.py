# python jump.py <dump folder> : at the moment of a new tap, how far any finger bone turns at once (degrees) and any shape changes at once
import json,glob,sys,numpy as np
d=s=0;n=0
for f in sorted(glob.glob(sys.argv[1]+'/tap_*.json')):
    for name,fr in json.load(open(f))['runs']:
        k=round(float(name.split('>')[3])*20);a,b=fr[k],fr[k+1];q,r=[np.array(x[0]).reshape(-1,4) for x in(a,b)];d=max(d,np.degrees(2*np.arccos(np.clip(np.abs((q*r).sum(1)),0,1))).max());s=max(s,np.abs(np.array(a[1])-b[1]).max());n+=1
print(n,'quick taps: turn at once %.3f degrees, strength at once %.4f'%(d,s))
