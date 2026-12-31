import sys;sys.argv=['x'];import os;exec(open(os.path.dirname(os.path.abspath(__file__))+'/fit.py').read().split("if __name__")[0])
import re
go('rifle');d,O,m=skin();f=d['Body_face'][1];f=f[f[:,1]>1.44];src=open(GU.__file__).read();lo,hi=100,170
for _ in range(25):
    c=(lo+hi)/2;e=dist([{'box':[14,14,50],'round':10,'at':[0,c-14,-206]}],f,O).min();lo,hi=(c,hi) if e>-.0003 else (lo,c)
j=np.argmin(dist([{'box':[14,14,50],'round':10,'at':[0,lo-14,-206]}],f,O));print('comb',round(lo,2),'touches at',((f[j]-O[:3,3])@O[:3,:3]*1000).round(0));open(GU.__file__,'w').write(re.sub(r'COMB=[\d.]+','COMB=%.2f'%lo,src))
print('eye in weapon mm',[((np.array(q)-O[:3,3])@O[:3,:3]*1000).round(0) for q in ev("return ['eye_r','eye_l'].map(n=>R.bone[n].getWorldPosition(new R.THREE.Vector3()).toArray())")])
