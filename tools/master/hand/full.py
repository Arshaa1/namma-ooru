# OUT=<work folder>/out python full.py : run after fist.py and web.py (it keeps their shapes as they are and adds its own to fist.npz).
# 1. The outline of the hand from index knuckle to wrist, seen from behind and from all sides between: one gentle curve without waves. It is calculated for every position of the hand (envelope: the tightest curve without a dip), so the muscle fill follows the real thumb and fingers.
# 2. The closed fist seen from the thumb side: the index finger curls fully in, the palm lies against it like a cushion, no hollow.
# 3. Soft knuckles and tendons on the back of the closed hand.
# Shapes: fill_50, fill_65, fill_80 (hand on its way to the fist), fill_fist, fill_point. n_<name> = their change of the light direction, exact in the pose they are made for.
from griplib import *
import fist as FI
FIST=[90,114,80]                                                 # bends of the index finger in the fist
from fillkeys import KEYS
def on(k):
    v=[(BI[n],*zip(*q)) for n,q in KEYS[k].items()];return lambda B:float(np.prod([np.interp(B[i],a,b) for i,a,b in v]))
XS=np.arange(-.812,-.7005,.001)
def hull(o,keep=None):                        # upper concave hull of a row of numbers
    n=len(o);h=[]
    for i in range(n):
        while len(h)>1 and (o[h[-1]]-o[h[-2]])*(i-h[-2])<=(o[i]-o[h[-2]])*(h[-1]-h[-2]):h.pop()
        h.append(i)
    return np.interp(np.arange(n),h,o[h])
def support(P,ph,ok):
    a=np.radians(ph);q=P[:,2]*np.cos(a)+P[:,1]*np.sin(a);E=G_E[ok[G_E].all(1)];A,B=E[:,0],E[:,1];o=np.full(len(XS),np.nan);lo=np.minimum(P[A,0],P[B,0]);hi=np.maximum(P[A,0],P[B,0])
    for k,x in enumerate(XS):
        m=(lo<x)&(hi>x)
        if m.any():i,j=A[m],B[m];f=(x-P[i,0])/(P[j,0]-P[i,0]);o[k]=(q[i]+f*(q[j]-q[i])).max()
    return o
G_E=np.unique(np.sort(np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1),axis=0)
CEN=np.array([0,1.358,-.095])
def envelope(P,much=1.,x0=-.722,phis=np.arange(-20,76,5),depth=.014,goal=None):
    P=P-CEN;    ok=(W[:,15]<.3)&(W[:,2:13].sum(1)<.4);D=np.full((len(phis),nh),9.);U=np.array([[0,np.sin(np.radians(a)),np.cos(np.radians(a))] for a in phis])
    TT=[]
    for k,a in enumerate(phis if goal is None else ()):
        o=support(P,a,ok);v=np.isfinite(o);i0=np.argmax(v);sub=o[i0:].copy();m=XS[i0:]<=x0+.004;h=sub.copy();h[m]=hull(sub[m]);w=1-sm(x0-.014,x0+.004,XS[i0:]);h=sub+(h-sub)*w
        g=np.exp(-.5*(np.arange(-9,10)/3.)**2);g/=g.sum();h=np.convolve(np.pad(h,9,'edge'),g,'valid')          # no corner
        t=np.full(len(XS),np.nan);t[i0:]=h;TT.append(t)
    TT=np.array(TT) if goal is None else goal;TT=TT if goal is not None else np.array([np.interp(XS,XS[np.isfinite(t)],t[np.isfinite(t)]) for t in TT]);TT=TT if goal is not None else np.apply_along_axis(lambda c:np.convolve(np.pad(c,2,'edge'),[.1,.2,.4,.2,.1],'valid'),0,TT)
    for k in range(len(phis)):D[k]=np.interp(P[:,0],XS,TT[k])-P@U[k]
    # finer in angle
    fi=np.arange(phis[0],phis[-1]+.1,1.);DF=np.array([[0]]) ;best=np.full(nh,9.);dirn=np.zeros((nh,3))
    for a in fi:
        j=min(int((a-phis[0])//5),len(phis)-2);f=(a-phis[j])/5;t=TT[j]*(1-f)+TT[j+1]*f;u=np.array([0,np.sin(np.radians(a)),np.cos(np.radians(a))]);d=np.interp(P[:,0],XS,t)-P@u;b=d<best;best[b]=d[b];dirn[b]=u
    n=normals(P);ns=unit(smooth(n,None,6));ang=np.degrees(np.arctan2(ns[:,1],ns[:,2]))
    m=ok*(1-sm(.10,.4,W[:,2:13].sum(1)))*(1-sm(.05,.3,W[:,15]))*(1-sm(.35,.85,W[:,1]))*sm(-.45,.25,(ns*dirn).sum(1))*(1-sm(x0-.012,x0+.004,P[:,0]))*(1-sm(depth*.6,depth,best))
    va=np.degrees(np.arctan2(dirn[:,1],dirn[:,2]));m=m*sm(phis[0]+1,phis[0]+14,va)*(1-sm(phis[-1]-28,phis[-1]-2,va))
    m=smooth(m[:,None],None,6)[:,0];d=(m*np.maximum(best,-.0015)*much)[:,None]*dirn;d=smooth(d,None,3);return P+d+CEN,m,best,TT
def fill(P,it=3,goal=None,calm=(50,30,16),**k):
    Q,m,b,goal=envelope(P,goal=goal,**k)
    for i in range(it-1):Q,m,b,_=envelope(Q,goal=goal,**k)
    # the skin round the filled place comes along softly, so the web has a round edge and a thickness
    lim=(1-sm(-.712,-.702,P0[:,0]))*(1-sm(.5,.95,W[:,1:13].sum(1)))*(1-sm(.3,.9,W[:,15]))
    X=smooth(Q-P,1-sm(.15,.8,m),120,.5);X=smooth(X*lim[:,None],None,3);Q=P+X
    r=np.clip((np.linalg.norm(X,axis=1)-.0008)/.002,0,1);r=np.clip(smooth(r[:,None],None,12)[:,0]*1.2,0,1)*lim
    for n_ in calm:                                                  # calm the skin where it was filled, then bring it to the outline again
        Q=smooth(Q,r,n_,.5)
        for _ in range(2):q,m,b,_g=envelope(Q,goal=goal,**k);Q=Q+smooth(q-Q,None,5)*lim[:,None]
    return smooth(Q,r,2,.5)
def press(P,part,most,it=14,far=.016,share=.5,calm=6,soft=8,keep=.0002):  # like swell, but part may take more than half of the way
    N_=unit(smooth(normals(P),None,soft));t=np.arange(.0006,far,.0008);w=np.zeros(nh);I=first[part[first]>.02];F=first
    for k in range(it):
        Q=P+N_*w[:,None];n=normals(Q);tr=cKDTree(Q[F]);gap=np.full(len(I),9.)
        for s in t[::-1]:q=Q[I]+N_[I]*s;i=F[tr.query(q)[1]];h=((q-Q[i])*n[i]).sum(1);hit=(h<0)&((N_[I]*n[i]).sum(1)<-.1);gap[hit]=s+h[hit]
        s_=sd2(Q,I,n);v=np.where(gap<8,np.maximum(gap-keep,0)*share,0.);v=np.where(s_<0,s_*.6,v);v=np.minimum(v,0) if k>=it-3 else v;z=np.zeros(nh);z[I]=v;z=z[first][wk]*part;z=smooth(z[:,None],None,calm)[:,0]*.75;w=np.clip(w+z,-.004,most*part)
    return P+N_*smooth(w[:,None],None,2)[:,0][:,None]
def part(P):
    n=unit(smooth(normals(P),None,5));m=(1-sm(.3,.7,W[:,1:13].sum(1)))*(1-sm(.5,.95,W[:,14]))*(1-sm(.0,.2,W[:,15]))*sm(.742,.752,-P[:,0])*sm(-.112,-.100,P[:,2]);f=sm(-.1,.4,n@unit(np.array([-.5,-1.,0.])));return smooth((m*f)[:,None],None,6)[:,0]

def bends(r):return np.array([0.]+[bend(i,r[i]) for i in range(1,16)])
def mix(a,b,u):return {i:Ro.from_matrix(a[i]).as_matrix()@Ro.from_rotvec((Ro.from_matrix(a[i]).inv()*Ro.from_matrix(b[i])).as_rotvec()*u).as_matrix() for i in range(1,16)}
REST_={i:np.eye(3) for i in range(1,16)}
def cushion(P):                                                  # index finger and palm lie against each other
    Q=press(P,part(P),.016,share=1.,far=.026,calm=12,soft=16,it=20);ip=sm(.55,.9,Wd['index'])*(1-sm(.3,.7,W[:,3]))*sm(-.115,-.1,Q[:,2])
    Q=press(Q,ip,.006,share=1.,far=.02,calm=14,soft=16,it=16);Q=press(Q,part(Q),.004,share=.8,far=.02,calm=8,soft=12)
    tip=smooth((sm(.5,.9,W[:,3])*sm(-.115,-.1,Q[:,2]))[:,None],None,4)[:,0];Q[:,2]-=.0035*tip                  # the tip stays under the skin of the palm
    return smooth(Q,np.clip(np.maximum(part(Q),ip)*1.5,0,1),6)
def back_(P,r,much):                                             # knuckles like soft domes with a dip between two, tendons that run together to the wrist
    n=unit(smooth(normals(P),None,10));M=fk(r);c=CJ[[1,4,7,10]];up=sm(.15,.6,N0[:,1])*(1-sm(.5,.95,Wd['thumb']));h=np.zeros(nh);w0=np.array([-.722,0,-.1075]);bent=[min(1,bend(i,r[i])/80) for i in(1,4,7,10)]
    for k in range(4):
        h+=[.9,1.15,1.0,.9][k]*np.exp(-.5*((np.linalg.norm((P-c[k])[:,[0,2]]-[-.004*bent[k],0],axis=1))/.0052)**2)*(.35+.65*bent[k])
        a=c[k][[0,2]];b=w0[[0,2]]+[0,(k-1.5)*-.0052];t=np.clip(((P[:,[0,2]]-a)@(b-a))/((b-a)@(b-a)),0,1);e=np.linalg.norm(P[:,[0,2]]-a-t[:,None]*(b-a),axis=1);h+=[.42,.55,.5,.42][k]*np.exp(-.5*(e/.0021)**2)*sm(0,.12,t)*(1-sm(.55,1.,t))
        if k<3:m=(c[k]+c[k+1])/2;h-=.55*np.exp(-.5*(((P[:,0]-m[0]+.001)/.006)**2+((P[:,2]-m[2])/.0036)**2))*(.4+.6*min(bent[k],bent[k+1]));m2=(m+np.r_[b[0],0,(b+w0[[0,2]])[1]/2])/2;h-=.3*np.exp(-.5*(((P[:,0]-m[0]-.022)/.012)**2+((P[:,2]-m[2]*.7-w0[2]*.3)/.0032)**2))
    h=smooth((h*up*sm(.708,.728,-P0[:,0]))[:,None],None,3);return P+n*h*much/1000
if __name__=='__main__':
    F=dict(np.load(HERE+'/fist.npz'));[F.pop(k) for k in list(F) if 'fill' in k];J=json.load(open(HERE+'/poses.json'));JF=json.load(open(HERE+'/fist.json'))
    for k in F:EXTRA[k]=[F[k].astype('f8'),FI.on(k)]
    x=np.array(JF['fist']);x[:3]=FIST;fist_=rots(x);J['fist']={'turn':mats(x)};pt=rots(np.array(JF['point']))
    _h=np.load(OUT+'/hands.npz');sn={str(s)[4:-2]:_h['SN'][i][:nh].astype('f8') for i,s in enumerate(_h['sh']) if str(s).endswith('_r')}
    def light(r):                                                # light directions that the shapes made so far give in this pose
        B=bends(r);n=N0.copy()
        for i in SH:n=n+sn[next(k for k,v in BI.items() if v==i)]*np.interp(B[i]/(KEYT if i>12 else KEY)[(i-1)%3],SI['x'],SI['y'])
        for k,(d,f) in EXTRA.items():n=n+(sn[k])*f(B)
        return n
    old=dict(EXTRA)
    for name,r,much in(('fill_50',mix(REST_,fist_,.5),.6),('fill_65',mix(REST_,fist_,.65),.75),('fill_80',mix(REST_,fist_,.8),.9),('fill_fist',fist_,1.),('fill_point',pt,1.)):
        P,A=pose(r,mats=True);P1=P
        if name=='fill_fist':                                    # the older pressed shapes of index and thumb are taken out here and made anew
            for k in('fist_index','fist_thumb'):EXTRA.pop(k)
            P1=pose(r);EXTRA.clear();EXTRA.update(old)
        Q=fill(P1,depth=.03,phis=np.arange(-35,76,5)) if name in('fill_50','fill_65') else fill(P1,depth=.024 if name[-1]=='0' else .016)
        if name=='fill_fist':Q=cushion(Q)
        Q=back_(Q,r,much);iA=np.linalg.inv(A[:,:3,:3]);f=sm(.702,.715,-P0[:,0])[:,None];d=np.einsum('nij,nj->ni',iA,Q-P)*f;d[np.abs(d).max(1)<3e-5]=0
        nn=unit(np.einsum('nij,nj->ni',iA,normals(P+np.einsum('nij,nj->ni',A[:,:3,:3],d))));z=smooth((np.abs(d).max(1)>0).astype(float)[:,None],None,2);b=(nn-light(r))*f*np.clip(z*2,0,1);F[name]=d.astype('f4');F['n_'+name]=b.astype('f4');print(name,'most mm %.1f'%(np.linalg.norm(d,axis=1).max()*1000),'points',(np.abs(d).max(1)>0).sum(),'strength at its pose',on(name)(bends(r)),flush=True)
    if os.path.exists(HERE+'/fill_fist.npz'):os.remove(HERE+'/fill_fist.npz')   # made anew: cushion.py (run it next) keeps a copy
    np.savez_compressed(HERE+'/fist.npz',**F);json.dump(J,open(HERE+'/poses.json','w'))
