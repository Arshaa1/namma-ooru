from lib import *
D=load()
import sys
from scipy.spatial import cKDTree
u=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
def hers():
    a,b=np.load('Body_q.npz'),np.load('Hands_q.npz');P=np.vstack([a['P'],b['P']]);n=len(a['P']);nt=len(a['T']);f,i,_,_=weld(P,np.zeros((0,3),int),5);W=lambda q,o:i[q+o]
    return P[f],np.vstack([W(a['Q'],0),W(b['Q'],n)]),np.vstack([W(a['R'],0),W(b['R'],n)]),np.vstack([W(a['T'],0),W(b['T'],n)]),1.
def cc():
    z=np.load('GEO-body_female_realistic.npz');P=z['P'];P=np.c_[P[:,0],P[:,2],-P[:,1]];P[:,1]-=P[:,1].min();o=np.r_[0,np.cumsum(z['n'])];F=[z['L'][a:b] for a,b in zip(o[:-1],o[1:])];Q=np.array([f for f in F if len(f)==4]);R=np.array([f for f in F if len(f)==3]);T=np.vstack([Q[:,[0,1,2]],Q[:,[0,2,3]],R]);return P*(1.727/1.639),Q,R,T,1.727/1.639
def loops(P,Q,R):                                                # edge loops: from an edge straight on over a point with 4 edges, all faces round it quads
    E={};fac=[]
    for f in np.vstack([Q]).tolist():
        for k in range(4):E.setdefault((min(f[k],f[k-1]),max(f[k],f[k-1])),[]).append(len(fac))
        fac.append(f)
    for f in R.tolist():
        for k in range(3):E.setdefault((min(f[k],f[k-1]),max(f[k],f[k-1])),[]).append(-1)
    nb=[[] for _ in P]
    for a,b in E:nb[a].append(b);nb[b].append(a)
    fs=[set() for _ in fac];
    def nxt(a,b):
        if len(nb[b])!=4:return None
        fa=set(E[(min(a,b),max(a,b))])
        if -1 in fa:return None
        for c in nb[b]:
            if c==a:continue
            fc=set(E[(min(c,b),max(c,b))])
            if -1 in fc:return None
            if not fa&fc:return c
    seen=set();L=[]
    for e in E:
        if e in seen:continue
        a,b=e;p=[a,b];seen.add(e);closed=False
        for d in(0,1):
            while True:
                c=nxt(p[-2],p[-1])
                if c is None:break
                k=(min(c,p[-1]),max(c,p[-1]))
                if k in seen:closed=c==p[0] or c==p[1];break
                seen.add(k);p.append(c)
                if c==p[0]:closed=True;break
            if closed:break
            p=p[::-1]
        L.append((closed,p))
    return L,E,nb
def areas(her):
    s=1.727/1.639
    if her:
        J=dict(zip(D['names'],D['bind'][:,:3,3]));g=lambda n:J[n];A={'neck':(g('neck_01')+[0,.01,.02],g('Head')-g('neck_01'),.045,.09),'shoulder and armpit':(g('upperarm_l'),[1,0,0],.07,.12),'elbow':(g('lowerarm_l'),[1,0,0],.055,.08),'wrist':(g('hand_l'),[1,0,0],.04,.06),'knee':(g('calf_l'),[0,1,0],.075,.11),'ankle':(g('foot_l')+[0,.02,0],[0,1,0],.04,.08)};hip,ey,mo=g('thigh_l'),np.array([.034,1.596,.005]),np.array([0,1.548,.02])
    else:A={'neck':(np.array([0,1.385,.02])*s,np.array([0,1,.25]),.045,.10),'shoulder and armpit':(np.array([.16,1.31,-.015])*s,np.array([.075,-.245,-.015]),.07,.12),'elbow':(np.array([.235,1.065,-.03])*s,np.array([.18,-.445,.03]),.055,.08),'wrist':(np.array([.34,.865,.015])*s,np.array([.1,-.2,.045]),.04,.06),'knee':(np.array([.112,.46,-.015])*s,np.array([.02,-1,.0]),.075,.11),'ankle':(np.array([.124,.095,-.035])*s,np.array([0,-1,0]),.04,.08)};hip=np.array([.09,.87,0])*s;ey=mo=None
    return A,hip
def stats(P,Q,R,T,m):                                            # m: points of the area
    q=m[Q].all(1);r=m[R].all(1);t=m[T].all(1);e1=np.vstack([Q[q][:,[k,(k+1)%4]] for k in range(4)]+[R[r][:,[k,(k+1)%3]] for k in range(3)]);e1=np.unique(np.sort(e1,1),axis=0);le=np.linalg.norm(P[e1[:,0]]-P[e1[:,1]],axis=1)*1000
    X=P[T[t]];a=[np.degrees(np.arccos(np.clip((u(X[:,(k+1)%3]-X[:,k])*u(X[:,(k+2)%3]-X[:,k])).sum(1),-1,1))) for k in range(3)];mn=np.min(a,0)
    qx=P[Q[q]];qa=np.stack([np.degrees(np.arccos(np.clip((u(qx[:,(k+1)%4]-qx[:,k])*u(qx[:,k-1]-qx[:,k])).sum(1),-1,1))) for k in range(4)],1);skew=np.abs(qa-90).max(1)
    return dict(points=int(m.sum()),edge=round(float(np.median(le)),1),thin=round(100*float((mn<15).mean()),1),lone=round(100*float(r.sum()/(2*q.sum()+r.sum())),1),skew=round(float(np.median(skew)),0)),e1
def run(her):
    P,Q,R,T,_=hers() if her else cc();A,hip=areas(her);L,E,nb=loops(P,Q,R);val=np.array([len(x) for x in nb]);out={}
    rim=np.zeros(len(P),bool)
    for a,b in E:
        if len(E[(a,b)])<2:rim[[a,b]]=True
    N=np.zeros((len(P),3));c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
    for k in range(3):np.add.at(N,T[:,k],c)
    N=u(N)
    for n,(o,ax,h,r) in A.items():
        ax=u(np.array(ax,float));x=(P-o)@ax;m=(np.abs(x)<h)&(np.linalg.norm(P-o-np.outer(x,ax),axis=1)<r);S,e=stats(P,Q,R,T,m)
        d=u(P[e[:,1]]-P[e[:,0]]);nm=u(N[e].sum(1));al=u(ax-nm*(nm@ax)[:,None]);an=np.degrees(np.arccos(np.clip(np.abs((d*al).sum(1)),0,1)));S['off']=round(float(np.minimum(an,90-an).mean()),1);S['poles']=round(100*float((val[m&~rim]!=4).mean()),1)
        k=0
        for cl,p in L:                                             # rings: closed loops that run round the limb inside the area
            if cl and len(p)>9:
                y=(P[p]-o)@ax
                if np.abs(y).max()<h+.02 and np.abs(np.median(y))<h and m[p].mean()>.6:
                    w=P[p]-P[p].mean(0);k+=np.linalg.norm(w,axis=1).min()>.012
        S['rings']=k;out[n]=S
    out['_']=(P,Q,R,T,L,val,rim,N,hip);return out
if __name__=='__main__':
    D=load();H,C=run(1),run(0)
    for n in H:
        if n!='_':print(n);print('   her',H[n]);print('   cc0',C[n])
    for nm,o in(('her',H),('cc0',C)):
        P,Q,R,T,L,val,rim,N,hip=o['_'];print(nm,len(P),'pts',len(Q),'quads',len(R),'tris; poles %.1f %%'%(100*(val[~rim]!=4).mean()),'closed loops',sum(c for c,_ in L),'mean loop length',round(np.mean([len(p) for _,p in L]),1),'half of all edges lie in loops longer than',sorted([len(p) for _,p in L for _ in range(len(p))])[sum(len(p) for _,p in L)//2])
