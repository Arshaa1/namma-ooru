# contacts while she breathes and the aim sweeps
import sys;sys.argv=['x'];import os;exec(open(os.path.dirname(os.path.abspath(__file__))+'/fit.py').read().split("if __name__")[0])
for k in('rifle','launcher','handgun_two'):
    go(k);ev("R.life(1);R.aim.sweep=1;return 1");o=[]
    for i in range(7):
        ev("for(let i=0;i<50;i++)R.step(.03,1e9);R.scene.updateMatrixWorld(true);return 1");d,O,m=skin();pt=GU.WEAPONS[k]['parts'];H=d['Hands'][1];n=len(H)//2;b=np.vstack([d['TankTop'][1],d['Body_rest'][1]]);b=b[b[:,1]<1.44] if k=='rifle' else b;o.append([-dist(pt,q,O).min()*1000 for q in(H[:n],H[n:],b,d['Body_face'][1])]+[m*1000])
    print(k,'depth mm, smallest and greatest: right hand, left hand, body, face, miss',np.min(o,0).round(2),np.max(o,0).round(2),flush=True);ev("R.life(0);R.aim.sweep=0;R.aim.to=[0,0];return 1")
