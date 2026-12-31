# every contact, in every aim: hands on the weapon, shoulder, cheek, and anything that goes in where it should not
import sys;A=sys.argv[1:];sys.argv=['x'];import os;exec(open(os.path.dirname(os.path.abspath(__file__))+'/fit.py').read().split("if __name__")[0])
nm=None
for k in (A or ['handgun','handgun_two','rifle','launcher']):
    for a in('0,0','18,0','-18,0','0,28','0,-28'):
        go(k+':'+a);d,O,m=skin();pt=GU.WEAPONS[k]['parts'];H=d['Hands'][1];n=len(H)//2;o=[]
        for s,h in(('right',H[:n]),('left',H[n:])):
            e=dist(pt,h,O)*1000;o.append(f'{s} hand {-e.min():.2f} in, touching points {(e<.4).sum()}' if e.min()<5 else s+' hand free')
        b=np.vstack([d['TankTop'][1],d['Body_rest'][1],d['Leggings'][1]]);b=b[b[:,1]<(1.43 if k=='rifle' else 9)];e=dist(pt,b,O)*1000;f=dist(pt,d['Body_face'][1],O)*1000;j=np.argmin(e)
        dr=ev("const q=n=>{const b=R.bone[n],r=new R.THREE.Quaternion();b.getWorldQuaternion(r);return new R.THREE.Vector3(0,0,1).applyQuaternion(r).toArray()};return R.aim.dir.toArray()");print(k,a,'|',' | '.join(o),f'| body {-e[j]:.2f} in at',((b[j]-O[:3,3])@O[:3,:3]*1000).round(0).tolist(),f'| face {f.min():.2f} away | points up {np.degrees(np.arcsin(dr[1])):.1f}, left {np.degrees(np.arctan2(dr[0],dr[2])):.1f} | miss {m*1000:.3f} mm',flush=True)
