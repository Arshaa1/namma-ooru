import sys
from pose import *
from scipy.spatial import cKDTree
from scipy.optimize import least_squares
ALL=FN+('thumb',);F_=parts();rng=np.random.default_rng(1);reps=np.unique(first);SUB=reps[np.argsort(rng.random(len(reps)))]
# coarse set of points for the search, evenly spread
def thin(I,d):
    keep=[];t=cKDTree(P0[I]);dead=np.zeros(len(I),bool)
    for i in range(len(I)):
        if not dead[i]:keep.append(I[i]);dead[t.query_ball_point(P0[I[i]],d)]=True
    return np.array(keep)
SUB=thin(SUB,.0021);N0=normals(P0);print('points in the search',len(SUB))
Wd={n:W[:,DESC[BI[n+'_01']]].sum(1) for n in ALL};free={n:(Wd[n]>.985)&((P0-CJ[BI[n+'_01']])@unit(JR[n][1]-JR[n][0])>(.026 if n!='thumb' else .018)) for n in ALL}
hand=(np.max([Wd[n] for n in ALL],0)<.5);TH=[CJ[BI['thumb_01']]]
seglab=np.argmax(W,1)                                            # nearest bone
def evalp(rot,I=SUB):
    P=shape(rot)[I];A=lbsA(W4[I],fk(rot));n=np.einsum('nij,nj->ni',A[:,:3,:3],N0[I]);return ap(A,P),unit(n)
def sd(p,q,n):                                                   # how far p lies outside the skin (q,n); under 0 = inside
    d,i=cKDTree(q).query(p,k=1);r=p-q[i];s=(r*n[i]).sum(1);return np.where(d<.014,np.where(s<0,-np.minimum(-s,d),np.minimum(d,np.maximum(s,0)+0*d)),d)
SS={n:np.nonzero(free[n][SUB])[0] for n in ALL};SH_=np.nonzero(hand[SUB])[0];SEG={(n,a):np.nonzero(free[n][SUB]&(seglab[SUB]==BI[f'{n}_0{a+1}']))[0] for n in ALL for a in range(3)}
T1=[tax(1),tax(2)];
def unpack(x,F=ALL):
    c={};s={};k=0
    for n in FN:c[n]=x[k:k+3];s[n]=x[k+3];k+=4
    t=x[k:k+5];return rots(c,s,[Ro.from_rotvec(np.radians(t[:3])).as_matrix(),rv(T1[0],t[3]),rv(T1[1],t[4])])
LO=np.array([-15,0,0,-13]*4+[-20,-30,-35]+[-10,-15.]);HI=np.array([95,112,80,13]*4+[48,45,40]+[58,80.])
def pen(v,s=1000.):return np.minimum(v,0)*s
def solve(x0,spec,obj=None,prior=.12,n=40,lock=(),mob=None):
    """mob: the object may shift (mm) and turn (degrees) a little about this point, to lie well in the hand; its 6 numbers follow the 21 of the hand"""
    x0=np.array(x0,float);freei=[i for i in range(21) if i not in lock];LO_,HI_=LO[freei],HI[freei]
    pw=np.array(spec.get('stiff',[1]*21),float)
    def res(z):
        x=x0.copy();x[freei]=z[:len(freei)];p,nn=evalp(unpack(x));oz=z[len(freei):];r=[oz*.12,(x-x0)*prior*pw,.12*(x[[2,6,10,14]]-.55*x[[1,5,9,13]]),.1*(x[[1,5,9]]-x[[5,9,13]])*np.array([x0[1]>20,1,1])*(pw[1]<5)]
        for a in ALL:                                            # nothing goes through anything
            d=sd(p[SS[a]],p[SH_],nn[SH_]);o=np.sort(d)[:12];r.append(pen(o-.0002)*spec.get('hard',1.5))
            if a in spec.get('palm',()):t=np.nonzero(np.isin(SS[a],SEG[a,2]))[0];r.append([np.sort(d[t])[:6].mean()*1000*1.5])
        for a,b in(('index','middle'),('middle','ring'),('ring','pinky'),('thumb','index'),('thumb','middle'),('thumb','ring')):
            d=sd(p[SS[a]],p[SS[b]],nn[SS[b]]);o=np.sort(d)[:12];r.append(pen(o+.0002)*1.5)
            if (a,b) in spec.get('touch',()):r.append([np.maximum(o[:5].mean(),0)*1000])
        for (a,k),(b,l),w_ in spec.get('near',()):r.append((p[SEG[a,k]].mean(0)-p[SEG[b,l]].mean(0)-np.array(w_ if np.ndim(w_) else [0,0,0]))*1000*.25)
        if obj:
            d=obj(back(p,oz,mob) if mob is not None else p);r.append(pen(np.sort(d[SH_])[:20]+.0002)*4)
            for a in ALL:
                e=d[SS[a]];r.append(pen(np.sort(e)[:20]+.0002)*4)
                for k in range(3):
                    if (a,k) in spec.get('grip',()):r.append([np.sort(d[SEG[a,k]])[:4].mean()*1000])
            r.append([np.sort(d[SH_])[:10].mean()*1000*.7] if spec.get('palmgrip') else [0])
        return np.concatenate([np.ravel(q) for q in r])
    z0=np.clip(x0[freei],LO_+.1,HI_-.1)
    if mob is not None:z0=np.r_[z0,np.full(6,.5)];LO_=np.r_[LO_,np.full(6,-25.)];HI_=np.r_[HI_,np.full(6,25.)]
    s=least_squares(res,z0,bounds=(LO_,HI_),diff_step=.004,x_scale=10,max_nfev=n);x=x0.copy();x[freei]=s.x[:len(freei)];return (x,s.cost) if mob is None else (x,s.x[len(freei):])
def back(p,o,c):return (p-c-np.array(o[:3])/1000)@Ro.from_rotvec(np.radians(o[3:])).as_matrix()+c
def moved(d,o,c):                                                # the object's own place after the shift
    R=Ro.from_rotvec(np.radians(o[3:])).as_matrix();e=dict(d);e['c']=(R@(np.array(d['c'])-c)+c+np.array(o[:3])/1000).tolist();e['M']=(R@np.array(d['M'])).tolist();return e
def report(x,obj=None):                                          # on every point of the skin
    rot=unpack(x);I=reps;p,nn=evalp(rot,I);o={}
    P=pose(rot);nn=normals(P)[I];ha=hand[I]
    for i,a in enumerate(ALL):
        A=free[a][I];d=sd(p[A],p[ha],nn[ha]);o[a+'-hand']=round(d.min()*1000,1)
        for b in ALL[i+1:]:B=free[b][I];d=min(sd(p[A],p[B],nn[B]).min(),sd(p[B],p[A],nn[A]).min());o[a+'-'+b]=round(d*1000,1)
    if obj:
        d=obj(p);o['object']=round(d.min()*1000,1);F0=np.argmax(W[I],1);print('object in',{int(k):round(d[F0==k].min()*1000,1) for k in np.unique(F0) if d[F0==k].min()<-.0004})
    return {k:v for k,v in o.items() if v<3},P
def thumbsearch(x,spec,obj=None,n=260,seed=0,keep=3,center=None):
    """the fingers stand still; the thumb is looked for from many starts, then settled"""
    r=np.random.default_rng(seed);B=[];lo,hi=LO[16:],HI[16:]
    def cost(t):
        y=np.r_[x[:16],t];p,nn=evalp(unpack(y));c=0
        for (a,k),(b,l),w_ in spec['near']:c+=(((p[SEG[a,k]].mean(0)-p[SEG[b,l]].mean(0)-np.array(w_))*1000*.25)**2).sum()
        for b in FN:d=np.sort(sd(p[SS['thumb']],p[SS[b]],nn[SS[b]]))[:12];c+=(pen(d)**2).sum()*2
        if obj:c+=(pen(np.sort(obj(p[SS['thumb']]))[:20])**2).sum()*4
        return c+(((t-(center if center is not None else (lo+hi)/2))/(hi-lo))**2).sum()*2
    T_=[lo+(hi-lo)*r.random(5) for _ in range(n)];C_=[cost(t) for t in T_];o=np.argsort(C_)[:keep];best=None
    for i in o:
        t=T_[i].copy();c=C_[i];s=.12*(hi-lo)
        for it in range(90):
            q=np.clip(t+r.normal(size=5)*s,lo,hi);d=cost(q)
            if d<c:t,c=q,d;s*=1.1
            else:s*=.95
        if best is None or c<best[1]:best=(t,c)
    return np.r_[x[:16],best[0]],best[1]
