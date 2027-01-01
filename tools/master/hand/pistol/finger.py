# finger.py right : only the index finger of the pistol hand: straight along the dark part, and pressing
from common import *
rt=ARGS[0];q=json.load(open(SCR+f'pr_{rt}.json'));x0=np.array(q['x']);M=np.array(q['m']);lock=list(range(4,21));c=M[:3,3];I2=SEG[('index',2)];mv=lambda p:{**p,'at':[p['at'][0],p['at'][1],p['at'][2]-5]}
def rest(x,pt):P=pose(x);d=dist(pt,loc(P,M))*1000;f=np.isin(bone,[BI[f'index_0{a}'] for a in(1,2,3)]);return round(float(-d[f].min()),2)
ALLP=PG+GUARD+TR+FR;out={}
f=lambda x_,o_,p_:np.r_[np.sort(dist(FR,loc(p_[I2],M)))[:5].mean()*1500,(loc(p_[I2],M).mean(0)[1]*1000-54)*.6,np.minimum(x_[0]-2,0),np.maximum(loc(p_[I2],M).mean(0)[0]*1000+15,0)*1.5,(x_[2]-.5*x_[1])*.1]
best=None
LO[3]=-16
for s in([3,4,2,-8],[3,14,2,-10],[8,20,8,-4]):
    x=x0.copy();x[:4]=s;x,_,co=solve(x0=x,obj=lambda p:dist(ALLP,loc(p,M)),lock=lock,n=40,prior=.03,clear=.0004,hard=2.5,fun=f)
    if best is None or co<best[1]:best=(x,co)
x=best[0];p=state(x)[0];print('straight',best[1].round(1),x[:4].round(1),'in',rest(x,ALLP),'to frame %.1f'%(dist(FR,loc(p[I2],M)).min()*1000),'tip',(loc(p[I2],M).mean(0)*1000).round());out['straight']=x
W=[{'box':[4.5,14,12],'round':2.5,'at':[0,43,47],'turn':[-9,0,0]}];P2=PG+GUARD+[mv(t) for t in TR]+FR
x,_,co=solve(x0=x0+np.r_[[2,6,4,0],np.zeros(17)],obj=lambda p:dist(P2+W,loc(p,M)),lock=lock,n=40,prior=.03,clear=.0004,hard=2.5,fun=lambda x_,o_,p_:np.r_[np.sort(dist(W,loc(p_[I2],M)))[:4].mean()*2500,(loc(p_[I2],M).mean(0)[:2]*1000-[2,43])*.35])
p=state(x)[0];print('press',round(co,1),x[:4].round(1),'in',rest(x,P2),'to trigger %.1f'%(dist(W,loc(p[I2],M)).min()*1000),'tip',(loc(p[I2],M).mean(0)*1000).round(),'| rest: in',rest(x0,ALLP));out['press']=x
json.dump({k:v.round(3).tolist() for k,v in out.items()},open(SCR+f'pf_{rt}.json','w'))
