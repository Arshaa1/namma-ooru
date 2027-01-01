# right.py tag yaw : right hand round the grip, thumb on her left side
from common import *
tag=ARGS[0];yaw=float(ARGS[1]);q=json.load(open(HF+'/make/grip_trigger.json'));x=np.array(q['x']);M=np.array(q['m'])
# hand direction in the gun: turn to (sin yaw toward her left)
x[:]=[22,48,30,-2, 62,80,38,3, 66,78,38,-3, 68,66,36,-12, 20,0,-10,12,15]
from scipy.optimize import minimize
c=(M@np.r_[0,.02,0,1])[:3];a=np.degrees(np.arctan2(hdir(M)[0],hdir(M)[2]))
M=moved(M,np.r_[0,0,0,M[:3,1]*-(yaw-a)],c)   # turn about the y of the gun
TY=E('TY',60);WALL_=[{'box':[4.5,14,12],'round':2.5,'at':[0,43,52],'turn':[-9,0,0]}];wl=PTS+WALL_
SIDES=[((a,j),(b,j)) for a,b in zip(FN[1:],FN[2:]) for j in(1,2)]
LO[[7,11,15]]=(-3,-9,-21);HI[19:]=(35,40);LO[19:]=(0,0);HI[[0,4,8,12]]=95
IDX=SEG[('index',2)]
def want(M0,c):
    def f(x_,o_,p_):
        g=loc(back(p_,o_,c),M0);r=[];dh=dist(PG,g)*1000;df=dist(FR,g)*1000
        r+=[[low(dh[WEB],6)*2.2,low(df[WEB],3)*1.6]]                          # the web of the hand: on the back of the grip and right under the frame
        r+=[[low(dh[PALM],30)*1.5,abs(np.sort(dh[PALM])[60])*.5]]
        r+=[[low(dh[SEG[(n,a)]],5)*w for n in FN[1:] for a,w in((0,.7),(1,2),(2,2.5))]]
        t=g[SEG[('thumb',2)]];u=line(M0,back(p_,o_,c));r+=[[low(df[SEG[('thumb',2)]],5)*2.2,(1-u[2])*22,(u[1]-.05)*E("UY",6),(t[:,1].mean()*1000-TY)*.5,min(t[:,0].mean()*1000-8,0)*3]]
        i=g[IDX]*1000;dt=dist(WALL_,g[IDX])*1000;r+=[[low(dt,4)*2.5,(i[:,1].mean()-43)*.35,(i[:,0].mean()-E('IX',2))*.5,min(i[:,2].mean()-65,0)*2]]
        r+=[[max(u[1]-.2,0)*15,(x_[19]-14)*.06,(x_[20]-14)*.06,min(t[:,2].mean()*1000-E('TZ',14),0)*.25]];di=np.minimum(dh,df);r+=[[low(di[SEG[('index',0)]],5)*.45,low(di[SEG[('index',1)]],5)*.6]];y_=g[SEG[('index',0)]][:,1].mean()*1000;r+=[[min(y_-47,0)*.6]]
        r+=[[(x_[2]-.6*x_[1])*.1,(x_[1]-45)*.05]]
        R=Ro.from_rotvec(np.radians(o_[3:])).as_matrix().T;h=unit((CM-CW)@R.T@M0[:3,:3]) if 0 else unit((R@(CM-CW))@M0[:3,:3]);r+=[[(h[0]-E('HX',.2))*25,(h[1]-E('HY',.1))*18]]
        r+=[np.diff(x_[[5,9,13]])*.06,np.diff(x_[[6,10,14]])*.1,(x_[[7,11,15]]-[2,-4,-13])*.05]
        r+=[[low(cKDTree(p_[SS[b]]).query(p_[SEG[(a,j)]])[0],12)*1300 for a,b in zip(FN[1:],FN[2:]) for j in(1,2)]]
        return np.concatenate([np.ravel(v) for v in r])
    return f
def co(p,nn,c_=np.array([0,0,0,14,14.])):
    g=loc(p,M);d=dist(PTS,g[SS['thumb']]);t=g[SEG[('thumb',2)]];u=line(M,p);return (np.minimum(np.sort(d)[:20]-.0004,0)**2).sum()*4e6+(1-u[2])*60+low(dist(FR,t),5)*1500+abs(t[:,1].mean()*1000-TY)*.3+max(E('TZ',14)-t[:,2].mean()*1000,0)*.5+((c_[3:]-14)**2).sum()*.01+max(6-t[:,0].mean()*1000,0)*6
for k,(n,pr) in enumerate(((10,.02),(12,.015),(12,.01),(12,.01))):
    if k in(0,2):x=thumb(x,co,n=300,keep=3,center=[15,5,0,12,15],seed=k)[0]
    c=(M@np.r_[0,.02,0,1])[:3];x,o,cost=solve(x0=x,obj=lambda p,M=M:dist(wl,loc(p,M)),mob=c,grip=['palm'],touch=SIDES,n=n,prior=pr,strong=('palm',),free_mob=(1,1,1,.5,.5,.5),clear=.0005,hard=2.5,fun=want(M,c),same=0.);M=moved(M,o,c)
P=pose(x);g=loc(P,M);d=dist(PTS,g)*1000;gap={q if isinstance(q,str) else q[0]+str(q[1]+1):round(float(d[first[SUB_ALL[q]]].min()),1) for q in [(n,a) for n in ALL for a in(0,1,2) if (n,a) in SUB_ALL]+['palm']}
p_=state(x)[0];w=loc(p_,M)*1000;k=int(d.argmin());print(tag,'cost %.0f in %.2f'%(cost,-d.min()),g[k].round(3).tolist(),'gaps',gap,'web to grip %.1f frame %.1f'%(dist(PG,w[WEB]/1000).min()*1000,dist(FR,w[WEB]/1000).min()*1000),'thumb',line(M,p_).round(2).tolist(),w[SEG[('thumb',2)]].mean(0).round().tolist(),'index tip',w[IDX].mean(0).round().tolist(),'hand',hdir(M).round(2).tolist(),{a:round(float(v),1) for a,v in through(P).items() if v<-.4},'\n  ',x.round().astype(int).tolist())
json.dump({'x':x.round(3).tolist(),'m':M.round(6).tolist(),'inside':round(float(-d.min()),2),'gap':gap},open(SCR+f'pr_{tag}.json','w'))
