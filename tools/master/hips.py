# The bend of the hip and of the deep knee, worked out from her own standing shape. The skin swings round the joint (no straight cut through
# the corner, as bones alone do), so the buttock keeps its depth and stays round; the fold under it opens and the groin gets a soft crease.
# Nothing here knows of a chair: the flat seat is a shape of its own (fix_seat, see build.py).
import os,numpy as np,scipy.sparse as sp,scipy.sparse.linalg as sl
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation as Q
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));unit=lambda n:n/np.maximum(np.linalg.norm(n,axis=-1,keepdims=True),1e-12)
LIM=float(os.environ.get('LIM',24));HI=float(os.environ.get('HI',2.));FREE=float(os.environ.get('FREE',1.2e-4));VOL=float(os.environ.get('VOL',5e4));PULL,PULL1,KPULL=float(os.environ.get('PULL',300)),float(os.environ.get('PULL1',150)),float(os.environ.get('KPULL',1500))
_k=np.arange(96)+.5;_a,_b=np.arccos(1-2*_k/96),np.pi*(1+5**.5)*_k;RAYS=np.c_[np.cos(_b)*np.sin(_a),np.sin(_b)*np.sin(_a),np.cos(_a)]      # 96 directions all round
class Hips:
    def __init__(s,p,tri,hip,knee,arm):                          # p: resting points of the body, hip and knee: joints of the left leg, arm: points that belong to the arms
        n=len(p);pr=cKDTree(p).query_pairs(2e-5,output_type='ndarray');s.g=connected_components(sp.coo_matrix((np.ones(len(pr)),(pr[:,0],pr[:,1])),shape=(n,n)))[1];s.cnt=np.bincount(s.g);s.p=s.down(p);s.arm=s.down(arm[:,None].astype(float))[:,0]>.5;s.hip,s.kn=hip,knee
        t=s.g[tri];s.t=t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])];P,m=s.p,len(s.cnt);I,J,V=[],[],[];ar=np.zeros(m)
        for a in range(3):
            i,j,k=t[:,a],t[:,(a+1)%3],t[:,(a+2)%3];u,v=P[i]-P[k],P[j]-P[k];c=np.clip((u*v).sum(1)/np.maximum(np.linalg.norm(np.cross(u,v),axis=1),1e-9),.02,5)/2;I+=[i,j];J+=[j,i];V+=[c,c]
        A=np.linalg.norm(np.cross(P[t[:,1]]-P[t[:,0]],P[t[:,2]]-P[t[:,0]]),axis=1)/6
        for a in range(3):np.add.at(ar,t[:,a],A)
        W=sp.csr_matrix((np.concatenate(V),(np.concatenate(I),np.concatenate(J))),shape=(m,m));s.L=sp.diags(np.asarray(W.sum(1)).ravel())-W;s.ar=ar+1e-10;s.Mi=sp.diags(1/np.maximum(ar,1e-8));
        x,y,z=P.T;line=.865+.62*np.clip(abs(x)-.01,0,.2)         # the line of the groin
        s.crease=sm(-.09,-.02,z)*np.exp(-((y-line+.02)/.045)**2);s.fold=sm(-.02,-.09,z)*sm(.64,.76,y)*sm(.93,.83,y)*(.6+.4*sm(0,.03,abs(x)));s.cap=sm(.43,.49,y)*sm(.74,.64,y)*sm(-.075,-.045,z);s.mid=np.exp(-(x/.03)**2)*sm(.76,.80,y)*sm(.92,.86,y)*sm(.0,-.04,z);s.K=(s.L@s.Mi@s.L).tocsc();E=np.sort(np.vstack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1);fa=np.tile(np.arange(len(t)),3);o=np.lexsort((E[:,1],E[:,0]));i=np.nonzero((E[o][1:]==E[o][:-1]).all(1))[0];s.e=E[o[i]];s.ef=np.c_[fa[o[i]],fa[o[i+1]]];s.used=np.zeros(m,bool);s.used[t]=1;s.w1={1:s.share(1),-1:s.share(-1)};s.w2=s.share(0);s.wb={1:s.share(1,.90,.72),-1:s.share(-1,.90,.72)};s.wk={1:s.kshare(1),-1:s.kshare(-1)}
    def down(s,a):
        o=np.zeros((s.g.max()+1,a.shape[1]));np.add.at(o,s.g,a);return o/s.cnt[:,None]
    def solve(s,A,b):return sl.splu(A.tocsc()).solve(np.asarray(b))
    def soft(s,q,a):return s.solve(sp.diags(s.ar)+sp.diags(a**2)@s.L,s.ar[:,None]*q)                                     # rounds off; a = how far it reaches, metres
    def fair(s,q,a):return s.solve(sp.diags(s.ar)+sp.diags(a**2)@s.L@s.Mi@sp.diags(a**2)@s.L,s.ar[:,None]*q)             # the same, but keeps the roundness
    def share(s,sd,hi=1.04,lo=.70):                                        # how much of the turn of the thigh each point takes: smooth over the skin, wide behind, narrow at the groin
        x,y,z=s.p.T;both=sd==0;x=abs(x) if both else x*sd;f=sm(-.075,0,z);line=.865+.62*np.clip(x-.01,0,.2);w0=f*sm(line+.045,line-.105,y)+(1-f)*sm(hi,lo,y);e=sm(-.002,.035,x);m=(.34 if both else .12)*(1-f)*sm(1,.84,y);w0=w0*e+(1-e)*np.where(x>-.02,np.minimum(w0,m),0)
        zero=(y>np.maximum(1.06,line+.07))|(x<-.03)|s.arm|((x<=.004)&(y<.77)&(not both));one=(y<np.where(f>.5,line-.13,.70))&(x>.004)&~zero;used=np.zeros(len(x),bool);used[s.t]=1;F=np.nonzero(~(zero|one)&used)[0];C=np.nonzero(zero|one)[0]
        K=(s.L@s.Mi@s.L).tocsc();S=sp.diags(s.ar)*3e6;w=one.astype(float);w[F]=sl.spsolve((K+S).tocsc()[F][:,F],(S@w0)[F]-K[F][:,C]@w[C]);return np.clip(w,0,1)
    def cloth(s,q,m,pull=0):                                     # the points of m lie like stretched cloth between the good skin round them: least bending, smooth at the edge, pull = tension (1/m2). What they did before does not count
        F=np.nonzero(m)[0];B=np.nonzero(~m)[0];K=(s.K+pull*s.L).tocsc();o=q.copy();o[F]=sl.splu((K[F][:,F]+sp.eye(len(F))*1e-12).tocsc()).solve(-(K[F][:,B]@q[B]));return o
    def bends(s,q):                                              # the angle between each two neighbouring faces, degrees
        t=s.t;n=np.cross(q[t[:,1]]-q[t[:,0]],q[t[:,2]]-q[t[:,0]]);l=np.linalg.norm(n,axis=1);n=n/np.maximum(l,1e-14)[:,None];a=np.degrees(np.arccos(np.clip((n[s.ef[:,0]]*n[s.ef[:,1]]).sum(1),-1,1)));a[np.minimum(l[s.ef[:,0]],l[s.ef[:,1]])<2e-9]=0;return a
    def seen(s,q,e):                                             # can the edges e be seen from outside, or do they lie hidden where thigh and belly, thigh and calf press together?
        from bpy import app as _;from mathutils.bvhtree import BVHTree
        b=BVHTree.FromPolygons(q.tolist(),s.t.tolist());t=s.t;n=unit(np.cross(q[t[:,1]]-q[t[:,0]],q[t[:,2]]-q[t[:,0]]));N=n[s.ef[e,0]]+n[s.ef[e,1]];l=np.linalg.norm(N,axis=1,keepdims=True);N=np.where(l>.05,N/np.maximum(l,.05),n[s.ef[e,0]]);o=np.zeros(len(e))
        for i,(p,v) in enumerate(zip(q[s.e[e]].mean(1)+N*.0006,N)):D=RAYS[RAYS@v>.1];o[i]=np.mean([b.ray_cast(p.tolist(),d.tolist(),2.)[0] is None for d in D])
        return o>=.06
    def settle(s,q,m_,pull,lim=LIM,rounds=8,sd=0,keep=None):      # cloth, and where a fold sharper than lim degrees is left that can be seen, the patch grows there and is laid again. The best round counts
        x,y,z=s.p.T;zone=(y>.3)&(y<1.03)&~s.arm&s.used&~((abs(x)<.025)&(z<-.07)&(y>.82))&((x*sd>-.03) if sd else True)&(True if keep is None else ~keep);tr=cKDTree(s.p)
        A_=np.cross(q[s.t[:,1]]-q[s.t[:,0]],q[s.t[:,2]]-q[s.t[:,0]])/2*sm(HI,HI-.05,s.p[s.t,1].mean(1))[:,None]
        def swept(o):v=(((q-o)[s.t]).mean(1)*A_).sum(1);return np.add.reduce(v)                                                    # how much of her (m3) the cloth has cut off: tight cloth may take a corner, not the thickness of the thigh
        def left(o):                                             # the folds that are left: how bad in all, and where
            a=s.bends(o);e=np.nonzero((a>lim)&zone[s.e].all(1))[0];e=e[s.seen(o,e)];return (np.linalg.norm(o[s.e[e,0]]-o[s.e[e,1]],axis=1)*(a[e]-lim)**1.5).sum()+VOL*max(0,swept(o)-(FREE*1.6 if sd==0 else FREE)),e
        def near(e,w):k=np.zeros(len(s.p),bool);k[np.unique(np.concatenate(tr.query_ball_point(s.p[np.unique(s.e[e])],w)).astype(int))]=1;return k&zone
        best=None;many=isinstance(m_,list)                       # one place to begin, or several to choose from
        for m0,pull_,grow_ in[(k,*v) for k in(m_ if many else [m_]) for v in(((0,.012),(pull,.02),(pull*3,.012)) if many else ((0,.012),(0,.02),(pull,.012),(pull,.02),(pull*3,.012)))]:
            m=m0
            for i in range(rounds):
                o=s.cloth(q,m,pull_) if m.any() else q;c,e=left(o)
                if best is None or c<best[0]*.97:best=(c,o,m,e)
                if not len(e):break
                m2=m|near(e,grow_)
                if (m2==m).all():break
                m=m2
            if not len(best[3]):break
        c,o,m,e=best
        for w in(.012,.018,.025,.012,.018,.03):                  # and small pieces round what is still sharp, from the shape reached so far
            for pull_ in(0,pull):
                if not len(e):break
                k=near(e,w);o2=s.cloth(o,k,pull_);c2,e2=left(o2)
                if c2<c*.97:c,o,m,e=c2,o2,m|k,e2
        s.last=m;return o
    def between(s,sd=0):                                         # where the leggings begin to be laid like cloth: a narrow piece round the middle line; settle lets it grow only where a corner is left. sd: 1 or -1 one leg alone
        x,y,z=s.p.T;ax=abs(x);return ((ax<.05)&(y>.72)&(y<.925)&(z>-.15)&(z<.06) if sd==0 else (ax<.034)&(y>.80)&(y<.925)&(z>-.155)|(ax<.034)&(y<.865)&(y>.80))&s.used
    def squat(s):                                                # the squat: a smooth cloth over the front, the crease and the whole insides of the thighs
        x,y,z=s.p.T;ax=abs(x);line=.865+.62*np.clip(ax-.01,0,.2);return ((ax<.085)&(y>.62)&(y<.86)&(z>-.15)&(z<.06)|(ax<.075)&(y>.8)&(y<.925)&(z>-.06)&(z<.2)|(abs(y-line+.015)<.055)&(ax<.115)&(z>-.06)|(ax<.17)&(abs(y-line+.02)<.055)&(z>-.075))&s.used
    def puff(s,q,m,pull,rounds=5):                               # cloth over the points of m, filled from inside until it holds as much of her as before: the folds go, the thickness of the thighs stays
        F=np.nonzero(m)[0];K=(s.K+pull*s.L).tocsc();S=sl.splu((K[F][:,F]+sp.eye(len(F))*1e-12).tocsc());o=s.cloth(q,m,pull);t=s.t;w=np.clip((abs(s.p[:,0])-.02)/.03,0,1)[:,None]
        A=lambda a:np.cross(a[t[:,1]]-a[t[:,0]],a[t[:,2]]-a[t[:,0]])/2;vol=lambda a,b:((b-a)[t].mean(1)*(A(a)+A(b))/2).sum()
        for _ in range(rounds):
            n=unit(s.soft(s.normals(o),np.full(len(q),.02)));u=np.zeros_like(o);u[F]=S.solve((s.ar[:,None]*n*w)[F]);u/=max(abs(u).max(),1e-12);o=o+u*np.clip(vol(o,q)/(vol(o,o+u*1e-3)/1e-3),-.015,.015)
        s.last=m;return o
    def crease_at(s,sd,w):                                       # a band of the width 2w along the front crease of one leg
        x,y,z=s.p.T;x=x*sd;return (x>-.012)&(x<.19)&(abs(y-(.865+.62*np.clip(x-.01,0,.2))+.015)<w)&(z>-.04)&s.used
    def inknee(s,sd,w=1.):                                       # the inner and outer side of the knee, not the cap and not the hollow's middle
        x,y,z=s.p.T;x=x*sd;return (((y-s.kn[1])/(.07*w))**2+((z-s.kn[2]+.005)/(.05*w))**2<1)&(x>0)&(abs(x-s.kn[0])>.02)&s.used
    def kshare(s,sd):
        x,y,z=s.p.T;x=x*sd;f=sm(-.05,.05,z-s.kn[2]);u=y-s.kn[1];w=np.where((x>0)&~s.arm,sm(.03+.055*f,-.03-.055*f,u+.01*f),0);return np.clip(s.solve(sp.diags(s.ar)+.012**2*s.L,s.ar*w),0,1)
    def swing(s,q,w,c,deg,ax):return Q.from_rotvec(np.radians(deg)*w[:,None]*np.array(ax)).apply(q-c)+c
    def bend(s,q,l,r,raw=False):                                           # q: her resting points in one of the sizes; l, r: how far each thigh is lifted forward
        d=lambda w,sd,a:s.swing(q,w,s.hip*[sd,1,1],a,(-1,0,0))-q;D=d(s.w2,1,l) if l==r else (d(s.w1[1],1,l) if l else 0)+(d(s.w1[-1],-1,r) if r else 0)   # (turning about a line across her: the side of the joint does not matter)
        x_=s.p[:,0];a=np.where(x_>0,l,r);q=s.fair(s.soft(q+D,.022*s.crease*np.clip(a/90,0,1.3)),.028*s.fold*np.clip(a/80,0,1.2)**.5+(0 if l==r else .018*s.mid*sm(-.018,.004,x_*(1 if l>r else -1)))+.022*s.cap*np.clip(a/80,0,1));sd=0 if l==r else 1 if l>r else -1;return q if raw else s.settle(q,s.between(sd),PULL if sd==0 else PULL1,sd=sd)
    def other(s,q,sd,way,deg,raw=False):                                   # one leg to the side or to the back
        x,y,z=s.p.T;D=s.swing(q,(s.w1 if way=='side' else s.wb)[sd],s.hip*[sd,1,1],deg,(0,0,sd) if way=='side' else (1,0,0));on=sm(-.02,.02,x*sd)
        k=np.exp(-((y-.96)/.06)**2)*sm(.07,.13,x*sd) if way=='side' else sm(-.03,-.1,z)*np.exp(-((y-.83)/.06)**2)*on
        if raw:return s.fair(s.soft(D,.012*k),.03*k+.028*sm(.66,.74,y)*sm(.88,.82,y)*sm(.11,.05,x*sd)*sm(-.13,-.08,z)*on+.012*s.crease*on)   # the approved squat was made with this one
        D=s.fair(s.soft(D,.012*k),(.03*k if way=='side' else .02*k)+.012*s.crease*on);return s.settle(D,s.between(sd),PULL1,sd=sd)
    def knee(s,q,deg,sd):                                        # sd: 1 the left knee, -1 the right
        x,y,z=s.p.T;x=x*sd;a=np.exp(-((y-s.kn[1])/.05)**2)*(x>0)*~s.arm;b=sm(s.kn[2]+.02,s.kn[2]-.02,z);q=s.fair(s.soft(s.swing(q,s.wk[sd],s.kn,deg,(1,0,0)),.012*a*b*min(1.3,deg/90)),.018*a*(1-b)*min(1.2,deg/90));return s.settle(q,s.inknee(sd),KPULL,sd=sd,keep=(y>.64)|(y<.36))      # only here: the middle line of the body is not the knee's business
    def normals(s,q):
        N=np.zeros_like(q);t=s.t;f=np.cross(q[t[:,1]]-q[t[:,0]],q[t[:,2]]-q[t[:,0]])
        for a in range(3):np.add.at(N,t[:,a],f)
        return unit(N)
