# python chest/lite.py <work folder> : after lod.mjs. Lite gets a mesh of its own on the chest: small even triangles, smaller where the surface bends (the fold), so the line under the chest is a soft curve. Only inside a border that stays point for point; only under the tank top.
import sys,json,shutil,os,numpy as np
from scipy.spatial import Delaunay,cKDTree
class Path:                                                       # is a point inside the border
    def __init__(s,B):s.B=B
    def contains_points(s,q):a,b=s.B,np.roll(s.B,-1,0);y=q[:,1:2];c=(a[:,1]>y)!=(b[:,1]>y);x=a[:,0]+(y-a[:,1])*(b[:,0]-a[:,0])/np.where(b[:,1]==a[:,1],1,b[:,1]-a[:,1]);return (c&(q[:,:1]<x)).sum(1)%2==1
out=sys.argv[1];f=out+'/lod.json'
if not os.path.exists(out+'/che_lod.json'):shutil.copy(f,out+'/che_lod.json')
lod=json.load(open(out+'/che_lod.json'));w=np.load(out+'/work.npz');R=w['R0'].astype('f8');N=w['n0'].astype('f8');seg=int(w['seg'][0][2]);IX=w['IX'].reshape(-1,3).astype(int);L=np.array(lod['lite']['body']).reshape(-1,3);key=np.unique(R.round(6),axis=0,return_inverse=True)[1].ravel()
ZC=-.05;th=np.arctan2(R[:,0],R[:,2]-ZC);U=np.c_[th*.13,R[:,1]];inn=(R[:,1]>1.135)&(R[:,1]<1.335)&(np.abs(th)<np.radians(100))&(np.hypot(R[:,0],R[:,2]-ZC)<.19)&(np.arange(len(R))<seg);lim=(np.abs(R[:,0])<.150)|(R[:,1]<1.27);inn&=lim
z=inn[L].all(1)
def loops(T):
    e=np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);k=key[e];q=np.sort(k,1);_,i,c=np.unique(q,axis=0,return_inverse=True,return_counts=True);b=k[c[i.ravel()]==1];nx={};[nx.setdefault(x,[]).append(y) for x,y in b];o=[]
    while nx:
        a=next(iter(nx));l=[a]
        while 1:
            y=nx[l[-1]].pop()
            if not nx[l[-1]]:nx.pop(l[-1])
            if y==a:break
            l.append(y)
        o.append(l)
    return o
for turn in range(30):
    for _ in range(20):                                               # one piece with one simple border
        l=loops(L[z]);u,c=np.unique(np.concatenate([np.array(x) for x in l]),return_counts=True);bad=u[c>1];big=max(l,key=len)
        if len(l)==1 and not len(bad):break
        drop=np.isin(key[L],np.r_[bad,np.concatenate([np.array(x) for x in l if x is not big]+[np.zeros(0,int)])]).any(1)&z;z&=~drop
    fi={};[fi.setdefault(key[i],i) for i in np.unique(L[z])];B=np.array([fi[x] for x in l[0]]);print('light triangles taken out',z.sum(),'border',len(B),'rings',len(l))
    # which points: far from each other by h, h smaller where the light direction turns quickly
    cand=np.nonzero(inn&np.isin(np.arange(len(R)),IX))[0];cand=cand[np.unique(key[cand],return_index=True)[1]];pa=Path(U[B]);cand=cand[pa.contains_points(U[cand])];t=cKDTree(R[cand]);_,nb=t.query(R[cand],13);tu=np.linalg.norm(N[cand][nb]-N[cand][:,None],axis=2).mean(1)/np.maximum(np.linalg.norm(R[cand][nb]-R[cand][:,None],axis=2).mean(1),1e-5)
    for _ in range(3):tu=tu[nb].mean(1)
    H0=float(os.environ.get('H','.0066'));h=np.clip(H0*np.sqrt(14/np.maximum(tu,1)),.0042,H0*1.3);bt=cKDTree(R[B]);far=bt.query(R[cand])[0]>h*.55;bl=np.linalg.norm(R[B]-R[np.roll(B,1)],axis=1);d=np.full(len(cand),9.);d=np.minimum(d,bt.query(R[cand])[0]/h*1.0);pick=[]
    mir=t.query(R[cand]*[-1,1,1])[1]
    d[~far]=0
    while 1:                                                          # always the point with the most room, and its mirror image
        i=int(np.argmax(d))
        if d[i]<1:break
        for j in({i,int(mir[i])}):
            if j==i or d[j]>.6:pick.append(j);q=t.query_ball_point(R[cand[j]],.03);d[q]=np.minimum(d[q],np.linalg.norm(R[cand[q]]-R[cand[j]],axis=1)/h[q])
    pick=np.array(pick);a,b=U[B],U[np.roll(B,-1)];mi,ra=(a+b)/2,np.linalg.norm(a-b,axis=1)/2;c=cand[pick];pick=pick[(np.linalg.norm(U[c][:,None]-mi[None],axis=2)>ra*1.001).all(1)]      # no point in the circle over an edge of the border, so every edge of the border stays
    I=np.r_[B,cand[pick]];T=Delaunay(U[I]).simplices;T=T[pa.contains_points(U[I][T].mean(1))];a=U[I][T];s=(a[:,1,0]-a[:,0,0])*(a[:,2,1]-a[:,0,1])-(a[:,1,1]-a[:,0,1])*(a[:,2,0]-a[:,0,0]);T=T[np.abs(s)>1e-10];s=s[np.abs(s)>1e-10];T=np.where(s[:,None]>0,T,T[:,::-1])
    T=I[T];nf=np.cross(R[T[:,1]]-R[T[:,0]],R[T[:,2]]-R[T[:,0]]);assert ((nf*N[T].sum(1)).sum(1)>0).mean()>.98,((nf*N[T].sum(1)).sum(1)>0).mean()
    e=np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);have={(key[x],key[y]) for x,y in e.tolist()};miss=[i for i in range(len(B)) if (key[B[i-1]],key[B[i]]) not in have]
    if not miss:break
    z&=~np.isin(key[L],[key[B[i]] for i in miss]+[key[B[i-1]] for i in miss]).any(1)
new=np.vstack([L[~z],T]);r=loops(T);assert len(r)==1 and set(r[0])==set(l[0]) and len(r[0])==len(l[0]),(len(r),len(r[0]),len(l[0]))
for k in('lite',):lod[k]['body']=[int(v) for v in new.ravel()]
json.dump(lod,open(f,'w'));print('put in',len(T),'triangles, points',len(pick),'; Lite body',len(L),'->',len(new))
