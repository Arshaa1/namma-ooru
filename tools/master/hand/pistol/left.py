# left.py tag right : left hand over the right one (solved as a mirror image: her left side is -x)
from common import *
tag,rt=ARGS[:2];qr=json.load(open(SCR+f'pr_{rt}.json'));Mr=np.array(qr['m']);Pr=pose(np.array(qr['x']));K=np.array([-1,1,1.]);nr=normals(Pr);sk=((Pr-Mr[:3,3])@Mr[:3,:3])[first]*K,(nr@Mr[:3,:3])[first]*K
bf=bone[first];own={n:np.isin(bf,[BI[f'{n}_0{a}'] for a in(1,2,3)]) for n in ALL};F3s=np.isin(bf,[BI[f'{n}_0{a}'] for n in FN[1:] for a in(1,2,3)]);tree=cKDTree(sk[0][F3s]);
# where the fingertips go: on the back of the first bones of her right fingers, between knuckle and middle joint (mirror image)
JT=(fk(rots(np.array(qr['x'])))@np.c_[CJ,np.ones(16)][:,:,None])[:,:3,0];JT=(JT-Mr[:3,3])@Mr[:3,:3]*K*1000;mid=lambda n,t:JT[BI[n+'_01']]*(1-t)+JT[BI[n+'_02']]*t;U=E('U',.45)
AIMS=np.array([0,E('DY',-7),0])+np.array([mid('middle',U)*.9+mid('index',U)*.1,mid('middle',U)*.45+mid('ring',U)*.55,mid('ring',U)*.45+mid('pinky',U)*.55,mid('pinky',U)*1.35-mid('ring',U)*.35])
FILL=[{'box':[2.2,16,30],'round':2,'at':[0,37,59]}];parts=PG+GUARD+TR+FR+SL+FILL
seed=int(E('K',0));rng=np.random.default_rng(seed)
q=json.load(open(HF+'/make/grip_support_before.json'));x=np.array(q['x']);M=np.array(q['m']);x[16:]=[10,5,0,10,10];x[:16]=[30,45,20,4,35,45,22,1,38,42,20,-4,42,36,18,-12];x[:16]+=rng.normal(size=16)*5*(seed>0);M[:3,3]+=rng.normal(size=3)*.004*(seed>0);      
YAW=E('YAW',25);PIT=E('PIT',0);c=(M@np.r_[0,.02,.0,1])[:3];a=np.degrees(np.arctan2(hdir(M)[0],hdir(M)[2]));M=moved(M,np.r_[0,0,0,M[:3,1]*-(YAW-a)],c);M=moved(M,np.r_[0,0,0,M[:3,0]*PIT],c)
# the palm beside the grip: move the gun so that the middle of the palm lies left of it, a little in front
g=loc(P0[SUB][PALM],M).mean(0)*1000;M[:3,3]+=M[:3,:3]@((g-np.array([E('SX',-42),E('SY',-6),E('SZ',8)]))/1000)
def ob(M,t=True):
    def f(p):q=loc(p,M);return np.minimum(dist(parts,q),sdd(q,*sk)+.0003)
    return f
if 'ST' in os.environ:q=json.load(open(SCR+'pl_'+os.environ['ST']+'.json'));x=np.array(q['x']);M=np.array(q['m'])
SIDES=[((a,j),(b,j)) for a,b in zip(FN,FN[1:]) for j in(1,2)]
LO[[3,7,11,15]]=(-4,-5,-9,-21);HI[19:]=(30,35);LO[19:]=(0,0);HI[[0,4,8,12]]=95;LO[[0,4,8,12]]=-5
TY,TZ=E('TY',57),E('TZ',48)
def axis(p):                                                  # points on the middle line of each finger piece
    o=[]
    for n in ALL:
        m=[p[SEG[(n,a)]].mean(0) for a in(0,1,2)];o+=[m[0]*(1-t)+m[1]*t for t in(0,.5)]+[m[1]*(1-t)+m[2]*t for t in(0,.5,1,1.25)]
    return np.array(o)
RAD=np.array([7.5,7.5,7,6.5,6,4.5])-E('RD',0)
def axgap(p,M):q=loc(axis(p),M);return np.minimum(sdd(q,*sk),dist(parts,q))*1000-np.tile(RAD,5)
def want(M0,c):
    def f(x_,o_,p_,raw=False):
        g=loc(back(p_,o_,c),M0);r=[np.minimum(axgap(back(p_,o_,c),M0),0)*E('XW',4)];dg=dist(PG,g)*1000;ds=tree.query(g)[0]*1000;dd=np.minimum(dg,sdd(g,*sk).clip(0)*1000)
        r+=[[low(dd[PALM],20)*E('PW',1.1),abs(np.sort(dd[PALM])[70])*E('PA',.4),low(dg[PALM],6)*E('PG',1)]]                       # the palm fills the free side of the grip
        r+=[[low(ds[SEG[(n,a)]],5)*w for n in FN for a,w in((0,.5*E('CW_',1)),(1,1.6*E('CW_',1)),(2,2.3*E('CW_',1)))]]                       # on the three fingers of the right hand
        tp=np.array([g[SEG[(n,2)]].mean(0) for n in FN])*1000;r+=[(tp-AIMS-np.array([11,0,12])).ravel()*E('AW',.5)]
        r+=[[low(dist(GUARD,g[SS['index']])*1000,4)*1.6]]                                                  # right under the guard
        t=g[SEG[('thumb',2)]];u=line(M0,back(p_,o_,c));r+=[[low(dist(FR,t)*1000,5)*2.2,(1-u[2])*25,max(abs(u[1]-.05)-.1,0)*12,(t[:,1].mean()*1000-TY)*.5,(t[:,2].mean()*1000-TZ)*.12,max(t[:,0].mean()*1000+8,0)*3,(x_[19]-12)*.06,(x_[20]-12)*.06]]
        R=Ro.from_rotvec(np.radians(o_[3:])).as_matrix();h=unit((R.T@(CM-CW))@M0[:3,:3]);h=unit((CM-CW)@R@M0[:3,:3]);r+=[[(h[0]-E('HX',.25))*E('HW_',35),(h[1]-E('HY',0))*30]]
        r+=[np.diff(x_[[1,5,9,13]])*.06,np.diff(x_[[2,6,10,14]])*.09,(x_[[3,7,11,15]]-[4,1,-4,-11])*.05]
        r+=[[low(cKDTree(p_[SS[b]]).query(p_[SEG[(a,j)]])[0],12)*1300 for a,b in zip(FN,FN[1:]) for j in(1,2)]]
        return r if raw else np.concatenate([np.ravel(v) for v in r])
    return f
def co(p,nn):
    g=loc(p,M);q=g[SS['thumb']];d=np.minimum(dist(parts,q),sdd(q,*sk));t=g[SEG[('thumb',2)]];u=line(M,p);return (np.minimum(np.sort(d)[:20]-.0004,0)**2).sum()*4e6+(1-u[2])*70+low(dist(FR,t),5)*1500+abs(t[:,1].mean()*1000-TY)*.3+abs(t[:,2].mean()*1000-TZ)*.1+max(8+t[:,0].mean()*1000,0)*6
thm=np.isin(np.arange(len(SUB)),SS['thumb'])|(bone[SUB]>12)
for k,(n,pr) in enumerate(((10,.02),(12,.015),(12,.01),(14,.01))):
    if k in(1,2) and 'ST' not in os.environ:x=thumb(x,co,n=300,keep=3,center=[10,5,5,12,12],seed=k+seed)[0]
    if k==0:print('aims',AIMS.round().tolist(),'right joints',{n:JT[BI[n+'_02']].round().tolist() for n in FN})
    o1=ob(M);obj=(lambda p:np.where(thm,.05,o1(p))) if k==0 and 'ST' not in os.environ else o1
    c=(M@np.r_[0,.02,0,1])[:3];x,o,cost=solve(x0=x,obj=obj,mob=c,grip=[],touch=SIDES,n=n,prior=pr,free_mob=(1,1,1,.5,.5,.5),clear=.0005,hard=2.5 if k<3 else E('HD_',6),fun=want(M,c),same=0.);M=moved(M,o,c)
q_=state(x)[0];print('parts',[round(float((np.ravel(v)**2).sum())) for v in want(M,c)(x,np.zeros(6),q_,True)])
P=pose(x);g=loc(P,M);d=dist(parts,g)*1000;s_=sdd(g,*sk)*1000;dd=np.minimum(d,s_);gap={q if isinstance(q,str) else q[0]+str(q[1]+1):round(float(dd[first[SUB_ALL[q]]].min()),1) for q in [(n,a) for n in ALL for a in(0,1,2) if (n,a) in SUB_ALL]+['palm']}
p_=state(x)[0];w=loc(p_,M)*1000;k=int(d.argmin());print(tag,'cost %.0f in gun %.2f in hand %.2f'%(cost,-d.min(),-s_.min()),g[k].round(3).tolist(),'gaps',gap,'palm to grip %.1f'%(dist(PG,w[PALM]/1000).min()*1000),'AXIS %.1f'%axgap(p_,M).min(),'guard %.1f'%(dist(GUARD,w[SS['index']]/1000).min()*1000),'thumb',line(M,p_).round(2).tolist(),w[SEG[('thumb',2)]].mean(0).round().tolist(),'knuckles',[((CJ[BI[n+'_01']]-M[:3,3])@M[:3,:3]*1000).round().tolist() for n in FN],'tips',[w[SEG[(n,2)]].mean(0).round().tolist() for n in FN],'hand',hdir(M).round(2).tolist(),{a:round(float(v),1) for a,v in through(P).items() if v<-.4},'\n  ',x.round().astype(int).tolist())
json.dump({'x':x.round(3).tolist(),'m':M.round(6).tolist(),'inside':round(float(-dd.min()),2),'gap':gap,'cost':cost},open(SCR+f'pl_{tag}.json','w'))
