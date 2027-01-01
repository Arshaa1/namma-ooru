# touch.py new left right : the last step: the end parts of the four left fingers bend degree by degree until the fingertip touches (.3 mm), and the hand goes .3 mm down, free of the guard
from common import *
new,l,r=ARGS[:3];qr=json.load(open(SCR+f'pr_{r}.json'));Mr=np.array(qr['m']);Pr=pose(np.array(qr['x']));K=np.array([-1,1,1.]);nr=normals(Pr);sk=((Pr-Mr[:3,3])@Mr[:3,:3])[first]*K,(nr@Mr[:3,:3])[first]*K
q=json.load(open(SCR+f'pl_{l}.json'));x=np.array(q['x']);M=np.array(q['m']);M[:3,3]+=M[:3,1]*.0003
def near(x):g=loc(pose(x),M);d=np.minimum(dist(PTS,g),sdd(g,*sk))*1000;return d
for n,f in enumerate(FN):
    I=np.nonzero(np.isin(bone,[BI[f'{f}_02'],BI[f'{f}_03']]))[0];I=I[np.isin(I,first)];x0=x.copy()
    for k in range(24):
        y=x.copy();y[4*n+1]+=.35;y[4*n+2]+=1
        if near(y)[I].min()<min(.3,near(x0)[I].min()+.01):break
        x=y
d=near(x);tip={f:round(float(d[np.nonzero((bone==BI[f'{f}_03']))[0]].min()),2) for f in ALL};print('bends',x.round().astype(int).tolist(),'tips to what they hold mm',tip,'deepest %.2f'%-d[first].min());json.dump({'x':x.round(3).tolist(),'m':M.round(6).tolist(),'inside':round(float(-d[first].min()),2),'gap':tip},open(SCR+f'pl_{new}.json','w'))
