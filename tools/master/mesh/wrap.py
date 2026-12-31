# the CC0 rows laid on HER surface (a test in memory, nothing of the master is touched)
import flow;from flow import *;import scipy.sparse as sp,scipy.sparse.linalg as sl
D=flow.D;J=dict(zip(D['names'],D['bind'][:,:3,3]));P,Q,R,T,s=cc();P0=P.copy();n=len(P);V=np.array
def lap(P,Q,R):
    F=[(Q[:,k],Q[:,(k+1)%4]) for k in range(4)]+[(R[:,k],R[:,(k+1)%3]) for k in range(3)];a=np.concatenate([x for x,_ in F]);b=np.concatenate([y for _,y in F]);A=sp.coo_matrix((np.ones(2*len(a)),(np.r_[a,b],np.r_[b,a])),(len(P),len(P))).tocsr();A.data[:]=1;return sp.diags(np.asarray(A.sum(1)).ravel())-A
Lp=lap(P,Q,R)
sd=lambda v:v*V([-1,1,1]);seg={};S=lambda *a:V(a)*s
c0=dict(hip=S(.085,.87,-.005),kn=S(.112,.46,-.018),an=S(.124,.075,-.035),toe=S(.14,.015,.13),sh=S(.155,1.315,-.02),el=S(.235,1.065,-.03),wr=S(.343,.86,.022),fin=S(.40,.74,.06),nk=S(0,1.37,.0),hd=S(0,1.44,.03))
h=J;c1=dict(hip=h['thigh_l'],kn=h['calf_l'],an=h['foot_l'],toe=h['ball_leaf_l'],sh=h['upperarm_l'],el=h['lowerarm_l'],wr=h['hand_l'],fin=h['hand_l']+V([.17,0,0]),nk=h['neck_01'],hd=h['Head'])
def frame(a,b,up):x=u(b-a);z=u(np.cross(x,up));y=np.cross(z,x);return np.stack([x,y,z],1)
def bone(a,b,up0,up1):
    A,B=frame(c0[a],c0[b],up0),frame(c1[a],c1[b],up1);k=np.linalg.norm(c1[b]-c1[a])/np.linalg.norm(c0[b]-c0[a]);M=B@np.diag([k,1,1])@A.T;return M,c1[a]-M@c0[a]
F=V([0,0,1.]);bo={'up':bone('sh','el',F,F),'fo':bone('el','wr',F,F),'ha':bone('wr','fin',F,F),'th':bone('hip','kn',F,F),'sn':bone('kn','an',F,F),'ft':bone('an','toe',V([0,1.,0]),V([0,1.,0]))}
def proj(a,b,p):d=c0[b]-c0[a];t=(p-c0[a])@d/(d@d);return t,np.linalg.norm(p-c0[a]-np.outer(t,d),axis=1)
ys=(c1['sh'][1]-c1['hip'][1])/(c0['sh'][1]-c0['hip'][1]);M=np.diag([c1['sh'][0]/c0['sh'][0],ys,1.]);bo['to']=(M,V([0,c1['hip'][1]-ys*c0['hip'][1],-.055]));bo['hd']=(np.eye(3),c1['hd']-c0['hd']+V([0,0,.0]))
keys=['to','hd']+[k+c for k in('up','fo','ha','th','sn','ft') for c in'lr'];C=np.full(n,-1);x=np.abs(P[:,0]);pa=np.c_[x,P[:,1:]];side=np.where(P[:,0]>0,0,1)
C[(x<.12)&(P[:,1]>.95*s)&(P[:,1]<1.27*s)]=0;C[P[:,1]>1.43*s]=1
for k,(a,b,lo,hi,r) in {'up':('sh','el',.35,.75,.075),'fo':('el','wr',.22,.85,.07),'ha':('wr','fin',.25,3,.2),'th':('hip','kn',.35,.8,.14),'sn':('kn','an',.2,.85,.1),'ft':('an','toe',.3,3,.12)}.items():
    t,r_=proj(a,b,pa);m=(t>lo)&(t<hi)&(r_<r)&(C<0)
    if k in('up','fo'):m&=x>.17
    C[m]=[keys.index(k+'l'),keys.index(k+'r')][0]+side[m]
fx=C>=0;B=np.zeros((n,len(keys)));B[fx,C[fx]]=1;I=~fx;L2=(Lp@Lp).tocsr();W=B.copy();W[I]=sl.spsolve(Lp[I][:,I].tocsc(),-Lp[I][:,fx]@B[fx]);W=np.clip(W,0,1);W/=W.sum(1,keepdims=True)
X=np.zeros((n,3))
for i,k in enumerate(keys):
    r=k.endswith('r') and k!='hd' and k!='to' and len(k)==3;M,o=bo[k if len(k)==2 else k[:2]];p=P*V([-1,1,1]) if r else P;y=p@M.T+o;X+=W[:,[i]]*(y*V([-1,1,1]) if r else y)
# her surface to fit on: body + hands + toes, up to the jaw
import bpy;from mathutils.bvhtree import BVHTree
Bd,Hn=D['Body'],D['Hands'];hp=[];ht=[];o=0
for m in(Bd,Hn):
    f,i,t,_=weld(m['P'],m['T']);p=m['P'][f];nc,l=comps(len(p),edges(t)[0]);sz=np.bincount(l);t=t[np.isin(sz[l[t[:,0]]],[k for k in sz if k>9999 or k==289])];hp.append(p);ht.append(t+o);o+=len(p)
hp=np.vstack(hp);ht=np.vstack(ht);ht=ht[(hp[ht][:,:,1]<1.52).all(1)];hn=u(np.cross(hp[ht[:,1]]-hp[ht[:,0]],hp[ht[:,2]]-hp[ht[:,0]]));bv=BVHTree.FromPolygons(hp.tolist(),ht.tolist())
def nor(P,Q,R):
    N=np.zeros_like(P);a=np.cross(P[Q[:,2]]-P[Q[:,0]],P[Q[:,3]]-P[Q[:,1]])
    for k in range(4):np.add.at(N,Q[:,k],a)
    if len(R):
        b=np.cross(P[R[:,1]]-P[R[:,0]],P[R[:,2]]-P[R[:,0]])
        for k in range(3):np.add.at(N,R[:,k],b)
    return u(N)
def fit(X,Q,R,w,Lp,far,close=False):
    N=nor(X,Q,R);q=np.zeros_like(X);ok=np.zeros(len(X));
    for i,p in enumerate(X.tolist()):
        best=None
        for c,_,k,d in bv.find_nearest_range(p,far)[:0] or [bv.find_nearest(p)]:
            if hn[k]@N[i]>.25:best=c
        if best is None:                                        # the nearest one faces away: look along the own normal, out and in
            for sg in(1,-1):
                c,_,k,d=bv.ray_cast(p,(sg*N[i]).tolist(),far)
                if c is not None and hn[k]@N[i]>.25:best=c;break
        if best is not None and np.linalg.norm(V(best[:])-p)<far:q[i]=best[:];ok[i]=1
    ok*=X[:,1]<1.505;K=(Lp.T@Lp)*w+sp.diags(ok+1e-6);r=(Lp.T@(Lp@X))*w+(q*ok[:,None]+1e-6*X);return np.stack([sl.spsolve(K.tocsc(),r[:,k]) for k in range(3)],1),q,ok
for w,far in((20,.09),(8,.08),(3,.06),(1,.05),(.3,.04),(.1,.03),(.05,.03)):
    X,q,ok=fit(X,Q,R,w,Lp,far);d=np.linalg.norm(X-q,axis=1)[ok>0]*1000;print(w,'caught %.2f'%ok.mean(),'off mm median %.2f p99 %.1f'%(np.median(d),np.percentile(d,99)))
def relax(X,Q,R,Lp,n,far,keep=0.):
    iD=sp.diags(1/Lp.diagonal());h=X[:,1]>1.60
    for it in range(n):
        N=nor(X,Q,R);d=-(iD@(Lp@X))*.6;d-=N*(d*N).sum(1)[:,None]*(.0 if it<n//2 else 1.);d[h]=0;Y=X+d;N=nor(Y,Q,R)
        for i,p in enumerate(Y.tolist()):
            if p[1]>1.505:continue
            c,_,k,l=bv.find_nearest(p)
            if l<far and hn[k]@N[i]>.2:Y[i]=c[:]
        X=Y
    return X
X=relax(X,Q,R,Lp,30,.03)
def sub(X,Q,R):
    E={};X=list(X);F=[]
    def mid(a,b):
        k=(min(a,b),max(a,b))
        if k not in E:E[k]=len(X);X.append((X[a]+X[b])/2)
        return E[k]
    for f in Q.tolist()+R.tolist():
        c=len(X);X.append(np.mean([X[a] for a in f],0));g=len(f);F+=[[f[i],mid(f[i],f[(i+1)%g]),c,mid(f[i-1],f[i])] for i in range(g)]
    return V(X),V(F)
np.savez('wrap0.npz',P=X,Q=Q,R=R);X,Q=sub(X,Q,R);R=np.zeros((0,3),int);Lp=lap(X,Q,R);X=X-.3*(sp.diags(1/Lp.diagonal())@(Lp@X))
for w,far in((.5,.02),(.1,.015),(.03,.015),(.01,.015)):
    X,q,ok=fit(X,Q,R,w,Lp,far);d=np.linalg.norm(X-q,axis=1)[ok>0]*1000;print('fine',w,'caught %.2f'%ok.mean(),'off mm median %.3f p99 %.2f'%(np.median(d),np.percentile(d,99)))
X=relax(X,Q,R,Lp,8,.01);np.savez('wrap1.npz',P=X,Q=Q,ok=ok)
