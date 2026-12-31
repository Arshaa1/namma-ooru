# The bend of the hip and of the deep knee, worked out from her own standing shape. The skin swings round the joint (no straight cut through
# the corner, as bones alone do), so the buttock keeps its depth and stays round; the fold under it opens and the groin gets a soft crease.
# Nothing here knows of a chair: the flat seat is a shape of its own (fix_seat, see build.py).
import numpy as np,scipy.sparse as sp,scipy.sparse.linalg as sl
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation as Q
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));unit=lambda n:n/np.maximum(np.linalg.norm(n,axis=-1,keepdims=True),1e-12)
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
        s.crease=sm(-.09,-.02,z)*np.exp(-((y-line+.02)/.045)**2);s.fold=sm(-.02,-.09,z)*sm(.64,.76,y)*sm(.93,.83,y)*(.6+.4*sm(0,.03,abs(x)));s.cap=sm(.43,.49,y)*sm(.74,.64,y)*sm(-.075,-.045,z);s.mid=np.exp(-(x/.03)**2)*sm(.76,.80,y)*sm(.92,.86,y)*sm(.0,-.04,z);s.w1={1:s.share(1),-1:s.share(-1)};s.w2=s.share(0);s.wk={1:s.kshare(1),-1:s.kshare(-1)}
    def down(s,a):
        o=np.zeros((s.g.max()+1,a.shape[1]));np.add.at(o,s.g,a);return o/s.cnt[:,None]
    def solve(s,A,b):return sl.splu(A.tocsc()).solve(np.asarray(b))
    def soft(s,q,a):return s.solve(sp.diags(s.ar)+sp.diags(a**2)@s.L,s.ar[:,None]*q)                                     # rounds off; a = how far it reaches, metres
    def fair(s,q,a):return s.solve(sp.diags(s.ar)+sp.diags(a**2)@s.L@s.Mi@sp.diags(a**2)@s.L,s.ar[:,None]*q)             # the same, but keeps the roundness
    def share(s,sd):                                             # how much of the turn of the thigh each point takes: smooth over the skin, wide behind, narrow at the groin
        x,y,z=s.p.T;both=sd==0;x=abs(x) if both else x*sd;f=sm(-.075,0,z);line=.865+.62*np.clip(x-.01,0,.2);w0=f*sm(line+.045,line-.105,y)+(1-f)*sm(1.04,.70,y);e=sm(-.002,.035,x);m=(.34 if both else .12)*(1-f)*sm(1,.84,y);w0=w0*e+(1-e)*np.where(x>-.02,np.minimum(w0,m),0)
        zero=(y>np.maximum(1.06,line+.07))|(x<-.03)|s.arm|((x<=.004)&(y<.77)&(not both));one=(y<np.where(f>.5,line-.13,.70))&(x>.004)&~zero;used=np.zeros(len(x),bool);used[s.t]=1;F=np.nonzero(~(zero|one)&used)[0];C=np.nonzero(zero|one)[0]
        K=(s.L@s.Mi@s.L).tocsc();S=sp.diags(s.ar)*3e6;w=one.astype(float);w[F]=sl.spsolve((K+S).tocsc()[F][:,F],(S@w0)[F]-K[F][:,C]@w[C]);return np.clip(w,0,1)
    def kshare(s,sd):
        x,y,z=s.p.T;x=x*sd;f=sm(-.05,.05,z-s.kn[2]);u=y-s.kn[1];w=np.where((x>0)&~s.arm,sm(.03+.055*f,-.03-.055*f,u+.01*f),0);return np.clip(s.solve(sp.diags(s.ar)+.012**2*s.L,s.ar*w),0,1)
    def swing(s,q,w,c,deg,ax):return Q.from_rotvec(np.radians(deg)*w[:,None]*np.array(ax)).apply(q-c)+c
    def bend(s,q,l,r):                                           # q: her resting points in one of the sizes; l, r: how far each thigh is lifted forward
        d=lambda w,sd,a:s.swing(q,w,s.hip*[sd,1,1],a,(-1,0,0))-q;D=d(s.w2,1,l) if l==r else (d(s.w1[1],1,l) if l else 0)+(d(s.w1[-1],-1,r) if r else 0)   # (turning about a line across her: the side of the joint does not matter)
        x_=s.p[:,0];a=np.where(x_>0,l,r);return s.fair(s.soft(q+D,.022*s.crease*np.clip(a/90,0,1.3)),.028*s.fold*np.clip(a/80,0,1.2)**.5+(0 if l==r else .018*s.mid*sm(-.018,.004,x_*(1 if l>r else -1)))+.022*s.cap*np.clip(a/80,0,1))
    def other(s,q,sd,way,deg):                                   # one leg to the side or to the back
        x,y,z=s.p.T;D=s.swing(q,s.w1[sd],s.hip*[sd,1,1],deg,(0,0,sd) if way=='side' else (1,0,0));on=sm(-.02,.02,x*sd)
        k=np.exp(-((y-.96)/.06)**2)*sm(.07,.13,x*sd) if way=='side' else sm(-.03,-.1,z)*np.exp(-((y-.83)/.06)**2)*on
        return s.fair(s.soft(D,.012*k),(.03*k+.028*sm(.66,.74,y)*sm(.88,.82,y)*sm(.11,.05,x*sd)*sm(-.13,-.08,z)*on if way=='side' else .02*k)+.012*s.crease*on)
    def knee(s,q,deg,sd):                                        # sd: 1 the left knee, -1 the right
        x,y,z=s.p.T;x=x*sd;a=np.exp(-((y-s.kn[1])/.05)**2)*(x>0)*~s.arm;b=sm(s.kn[2]+.02,s.kn[2]-.02,z);return s.fair(s.soft(s.swing(q,s.wk[sd],s.kn,deg,(1,0,0)),.012*a*b*min(1.3,deg/90)),.018*a*(1-b)*min(1.2,deg/90))
    def normals(s,q):
        N=np.zeros_like(q);t=s.t;f=np.cross(q[t[:,1]]-q[t[:,0]],q[t[:,2]]-q[t[:,0]])
        for a in range(3):np.add.at(N,t[:,a],f)
        return unit(N)
