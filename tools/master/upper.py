# python upper.py <work folder> : after hands.py, before the clothes are cut and before feet.py. Arms and neck of the upper body round.
# 1. girth and form of the arms (arm/form.py), 2. the lower forearm laid anew with the clean rings of the CC0 arm and sewn to the wrist ring of the hand point for point,
# 3. neck (arm/neck.py), 4. bending shapes for the strongly bent elbow, the head, and the small movement of the chest (arm/move.py).
# Writes work.npz, work.json, drivers.json again. Point numbers of the old points stay; the new forearm points come after them.
import sys,os,json,shutil,numpy as np,scipy.sparse as sp
from scipy.ndimage import gaussian_filter1d
from scipy.interpolate import RegularGridInterpolator
H=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[H+'/arm',H+'/foot',H];import form as A,neck as NE
from mathutils_free import nearest
out=sys.argv[1]
for f in('work.npz','work.json','drivers.json'):
    if not os.path.exists(f'{out}/arm_{f}'):shutil.copy(f'{out}/{f}',f'{out}/arm_{f}')
w=dict(np.load(out+'/arm_work.npz'));wj=json.load(open(out+'/arm_work.json'));drv=json.load(open(out+'/arm_drivers.json'));D=np.load(H+'/arm/cc0_arm.npz');Hd=np.load(out+'/hands.npz')
unit,sm=NE.unit,NE.sm;bn=[b[0] for b in wj['bones']];bi={n:i for i,n in enumerate(bn)};nb=len(bn);R0,n0,UV,J,W=w['R0'].copy(),w['n0'].copy(),w['UV'],w['J'],w['W'].astype('f8');SP,SN=w['SP'].astype('f8'),w['SN'].astype('f8');sh=[str(s) for s in w['sh']];IX=w['IX'].reshape(-1,3).astype(int);n_=len(R0);seg=int(w['seg'][0][2]);FL=np.array([-1.,1,1])
ring=Hd['body_ring'];used=np.zeros(n_,bool);used[IX]=1;key=np.unique(R0.round(6),axis=0,return_inverse=True)[1].ravel();nk=key.max()+1
body=(IX<seg).all(1)|np.isin(IX,np.nonzero(np.arange(n_)>=int(w['seg'][-1][2]))[0]).any(1)      # the skin itself: the body and the points added at forearm and wrist
def normals(P,T,k=None,nk_=None):
    k=np.arange(len(P)) if k is None else k;nk_=nk_ or len(P);n=np.zeros((nk_,3));c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
    for a in range(3):np.add.at(n,k[T[:,a]],c)
    return unit(n)[k]
def sum_n(X,t):
    n=np.zeros_like(X);c=np.cross(X[t[:,1]]-X[t[:,0]],X[t[:,2]]-X[t[:,0]])
    for a in range(3):np.add.at(n,t[:,a],c)
    return n
def dense(J,W):Z=np.zeros((len(J),nb));np.add.at(Z,(np.arange(len(J))[:,None],J),W);return Z
def four(Z):o=np.argsort(-Z,1,kind='stable')[:,:4];v=np.take_along_axis(Z,o,1);v[v<2e-3]=0;v/=v.sum(1,keepdims=True);return np.where(v>0,o,0),v
WD=dense(J,W);TB=IX[body];geo=lambda P:normals(P,TB,key,nk);iS,iB=sh.index('size_slim'),sh.index('size_big')
def sew(WP,Aa,Bb):                                               # of all ways to sew two rings together the one with the shortest edges
    na,nc=len(Aa),len(Bb);co=np.full((na+1,nc+1),np.inf);co[0,0]=0;fr=np.zeros((na+1,nc+1),int);L=lambda a,b:((WP[a]-WP[b])**2).sum();o=[]
    for i in range(na+1):
        for j in range(nc+1):
            if i and (q:=co[i-1,j]+L(Aa[i%na],Bb[j%nc]))<co[i,j]:co[i,j]=q;fr[i,j]=1
            if j and (q:=co[i,j-1]+L(Aa[i%na],Bb[j%nc]))<co[i,j]:co[i,j]=q;fr[i,j]=2
    i,j=na,nc
    while i or j:
        if fr[i,j]==1:o.append((Aa[(i-1)%na],Bb[j%nc],Aa[i%na]));i-=1
        else:o.append((Aa[i%na],Bb[(j-1)%nc],Bb[j%nc]));j-=1
    return o
LT=[]
# ---------------------------------------------------------------- 1. arms and 3. neck: one change of the resting skin for the normal size, one for the slimmest, none for the biggest
V={'normal':R0,'slim':R0+SP[iS],'big':R0+SP[iB]};g0={k:geo(v) for k,v in V.items()};d={k:np.zeros_like(R0) for k in V}
arm=lambda P,g:sm(.165,.205,g*P[:,0])*sm(1.19,1.215,P[:,1])*(1-sm(.650,.685,g*P[:,0]))
for k in('normal','slim'):
    for g in(1,-1):
        P=V[k]*[g,1,1];T=TB[(P[TB][:,:,0]>.12).all(1)&(P[TB][:,:,1]>1.2).all(1)];T=T if g>0 else T[:,::-1];tab=A.factor(P,T,A.GOAL[k],.75,D);d[k]+=A.push(P,arm(R0,g),tab)*[g,1,1]
sk=(np.arange(n_)<seg);N1=unit(g0['normal'])
NW={}
for k in V:                                                      # the neck, for each size on its own
    o,wn=NE.shape(V[k],key,TB,lambda X,t:unit(sum_n(X,t)));o[~sk]=0;wn[~sk]=0;d[k]+=o;NW[k]=sm(0,.5,wn)[:,None]
print('arms: skin moves most, mm',{k:round(float(np.linalg.norm(v[(abs(R0[:,0])>.17)],axis=1).max()*1000),1) for k,v in d.items()},'neck',round(float(np.linalg.norm(d['big'],axis=1).max()*1000),1))
g1={k:geo(V[k]+d[k]) for k in V};mv=np.zeros(nk,bool)
for k in V:mv|=np.bincount(key,np.linalg.norm(d[k],axis=1),nk)>1e-7
mv=mv[key]                                                        # the light directions change only where the skin does, and one row round it
old={'normal':n0.copy(),'slim':n0+SN[iS],'big':n0+SN[iB]};R0=R0+d['normal'];new={k:unit(unit(old[k]+g1[k]-g0[k])*(1-NW[k])+g1[k]*NW[k]) for k in V}   # the new neck takes its light direction from its own surface
ch={k:np.linalg.norm(g1[k]-g0[k],axis=1)>1e-5 for k in V}
n0=np.where(ch['normal'][:,None],new['normal'],n0)
for k,i in(('slim',iS),('big',iB)):
    SP[i]+=d[k]-d['normal'];m=ch[k]|ch['normal'];t=np.where(ch[k][:,None],new[k],old[k]);SN[i][m]=(t-n0)[m]
assert np.abs(d['normal'][ring]).max()<1e-9
# ---------------------------------------------------------------- 2. elbow and forearm: 24 points round, rows of 12 mm, the edge flow of the CC0 arm
X0,X1,NR,NC=.345,.6905,30,24;Pn,Nn,Un,Jn,Wn,Tn,Sp,Snn=[],[],[],[],[],[],[],[];gone=np.zeros(len(IX),bool);base=n_;info=[]
for g in(1,-1):
    P=R0*[g,1,1];t=body&(P[IX][:,:,0]>.26).all(1)&(P[IX][:,:,1]>1.2).all(1);cutoff=t&(P[IX][:,:,0].max(1)>X0-.004);gone|=cutoff;Tc=IX[cutoff];Ta=IX[t];flip=(lambda T:T) if g>0 else (lambda T:T[:,::-1])
    nn=n0*[g,1,1];kept=IX[t&~cutoff]
    # the two rings that stay: the edge of the upper part and the wrist ring of the hand
    first={}
    for a in np.unique(Ta):first.setdefault(key[a],a)
    def loop(T,ok):
        e=np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);q=np.sort(key[e],1);_,iv,cn=np.unique(q,axis=0,return_inverse=True,return_counts=True);b=e[(cn[iv.ravel()]==1)&ok(e)];nx={}
        for a,c in b:nx.setdefault(key[a],[]).append(key[c]);nx.setdefault(key[c],[]).append(key[a])
        if min(len(v) for v in nx.values())<2:bad=[k for k,v in nx.items() if len(v)!=2];print('open ring',len(nx),len(b),[R0[first[k]].round(4).tolist()+nx[k] for k in bad][:6])
        o=[key[b[0,0]]];p=None
        while True:
            c=[v for v in nx[o[-1]] if v!=p];p=o[-1]
            if c[0]==o[0] or len(o)>200:break
            o.append(c[0])
        assert len(o)==len(nx),(len(o),len(nx));return o
    first={}
    for a in np.unique(Ta):first.setdefault(key[a],a)
    lo=np.array([first[k] for k in loop(kept,lambda e:(P[e][:,:,0]>.30).all(1))]);hi=np.array([first[k] for k in loop(Tc,lambda e:(P[e][:,:,0]>.692).all(1))])
    ang=lambda q,c:np.arctan2(q[:,1]-c[1],q[:,2]-c[0])
    # the rings: middle and distance of the finished skin, waves of the coarse old mesh taken out, both ends led onto what stays
    xs=np.linspace(X0+.004,X1,NR);C=[];Ra=[]
    for x in np.linspace(.315,.697,154):q=A.cut(P,Ta,x);c=(q.max(0)+q.min(0))/2;C.append(c);Ra.append(A.polar(q,c))
    xf=np.linspace(.315,.697,154);C=np.array(C);Ra=np.array(Ra);near=sm(.680,.697,xf)[:,None];Cs=gaussian_filter1d(C,3,axis=0);Cs=Cs*(1-near)+C*near;Ra=np.array([A.polar(A.cut(P,Ta,x),c) for x,c in zip(xf,Cs)]);Rs=gaussian_filter1d(A.soft(Ra,7),2.2,axis=0);Rs=Rs*(1-near)+A.soft(Ra,16)*near
    f=RegularGridInterpolator((xf,np.r_[A.TH,np.pi]),np.c_[Rs,Rs[:,:1]]);th0=ang(P[hi],C[-1]);th=-np.pi+(np.arange(NC)+.5)*2*np.pi/NC
    G=[]
    for x in xs:
        c=[np.interp(x,xf,Cs[:,k]) for k in(0,1)];r=f(np.c_[np.full(NC,x),th]);G.append(np.c_[np.full(NC,x),c[1]+r*np.sin(th),c[0]+r*np.cos(th)])
    G=np.array(G).reshape(-1,3);gi=np.arange(NR*NC).reshape(NR,NC)
    # welded list: grid, lower ring, wrist ring
    WP=np.vstack([G,P[lo],P[hi]]);ol,oh=len(G),len(G)+len(lo);old_i=np.r_[np.full(len(G),-1),lo,hi];T=[]
    for i in range(NR-1):
        for j in range(NC):
            a,b,c,e=gi[i,j],gi[i,(j+1)%NC],gi[i+1,(j+1)%NC],gi[i+1,j];T+=[(a,b,c),(a,c,e)] if np.linalg.norm(WP[a]-WP[c])<=np.linalg.norm(WP[b]-WP[e]) else [(a,b,e),(b,c,e)]
    def band(Aa,Bb):                                             # of all ways to sew two rings together the one with the shortest edges
        c=WP[Aa].mean(0);an=lambda I:np.arctan2(WP[I][:,1]-c[1],WP[I][:,2]-c[2]);way=lambda I:np.angle(np.exp(1j*np.diff(np.r_[an(I),an(I)[:1]]))).sum();Aa=Aa if way(Aa)>0 else Aa[::-1];Bb=Bb if way(Bb)>0 else Bb[::-1];Bb=np.roll(Bb,-int(np.argmin(np.linalg.norm(WP[Bb]-WP[Aa[0]],axis=1))));return sew(WP,Aa,Bb)
    T=np.array(T+band(np.arange(ol,oh),gi[0])+band(gi[-1],np.arange(oh,len(WP))));nf=np.cross(WP[T[:,1]]-WP[T[:,0]],WP[T[:,2]]-WP[T[:,0]]);cx=np.stack([np.interp(WP[T][:,:,0].mean(1),xf,Cs[:,k]) for k in(1,0)],1);outw=(nf[:,1:]*(WP[T].mean(1)[:,1:]-cx)).sum(1);T[outw<0]=T[outw<0][:,::-1]
    # the picture: every point lies on the old skin; where a triangle crosses an edge of the picture its corners go on past that edge
    To=Ta;_,tv,bv=nearest(WP,P,To);_,tc,_=nearest(WP[T].mean(1),P,To);own=(UV[To[tv]]*bv[...,None]).sum(1);q=P[To[tc]];x=WP[T];a,b=q[:,1]-q[:,0],q[:,2]-q[:,0];dt=lambda a,b:(a*b).sum(-1);de=dt(a,a)*dt(b,b)-dt(a,b)**2;ext=np.zeros((len(T),3,2))
    for k in range(3):
        e=x[:,k]-q[:,0];v=(dt(b,b)*dt(e,a)-dt(a,b)*dt(e,b))/de;u=(dt(a,a)*dt(e,b)-dt(a,b)*dt(e,a))/de;y=UV[To[tc]];ext[:,k]=y[:,0]*(1-v-u)[:,None]+y[:,1]*v[:,None]+y[:,2]*u[:,None]
    far=np.abs(ext-own[T]).max(2)>.006;cl={};corner=np.zeros(T.shape,int);pts=[]
    for i in range(len(T)):
        for k in range(3):
            p=T[i,k];uv=ext[i,k] if far[i,k] else own[p];L=cl.setdefault(p,[]);h=next((a for a in L if np.abs(pts[a][1]-uv).max()<.005),None)
            if h is None:h=len(pts);pts.append([p,uv,far[i,k]]);L.append(h)
            corner[i,k]=h
    src=np.array([p[0] for p in pts]);uv=np.clip(np.array([p[1] for p in pts]),.0005,.9995);onold=old_i[src]>=0
    # everything else a point carries comes from the old skin under it, evened out along the rings; the two rings that stay keep their own
    Lg=[(gi[:,j],gi[:,(j+1)%NC]) for j in range(NC)]+[(gi[i],gi[i+1]) for i in range(NR-1)];e=np.vstack([np.c_[a,b] for a,b in Lg]);AA=sp.coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(len(G),)*2).tocsr();AA=sp.diags(1/np.asarray(AA.sum(1)).ravel())@AA;inner=np.zeros(len(G));inner[gi[1:-1]]=1
    def take(a,n=14):
        v=(a[To[tv]]*bv[...,None]).sum(1);q=v[:ol]
        for _ in range(n):q=q+.5*inner[:,None]*(AA@q-q)
        v[:ol]=q;v[ol:]=a[old_i[ol:]];return v
    Zw=take(WD);j_,v_=four(Zw);j_[ol:],v_[ol:]=J[old_i[ol:]],W[old_i[ol:]];m3=np.array([g,1,1])
    ng=normals(WP,np.vstack([T]));nw=ng.copy();edge=np.minimum(sm(X0+.004,X0+.028,WP[:,0]),1-sm(X1-.02,X1+.006,WP[:,0]))[:,None];nw=unit(ng*edge+take(nn,0)*(1-edge));nw[ol:]=nn[old_i[ol:]]
    s1=np.zeros((len(sh),len(src),3));s2=s1.copy()
    for i in range(len(sh)):
        q=np.abs(SP[i][To]).max()
        if q<1e-6:continue
        v=take(SP[i]*m3,1 if sh[i].startswith('size') else 8)
        if i==iB:                                                # the biggest size keeps its girth: what the even rings took away comes back
            b_=SP[i]*m3+P;q_=nearest(WP+v,b_,To)[0];c_=(q_-WP-v)[:ol]
            for _ in range(6):c_=c_+.5*(AA@c_-c_)
            v[:ol]+=c_*edge[:ol]
        s1[i]=v[src]*m3;vn=unit(normals(WP+v,T)-ng+nw)-nw;vn=vn*edge+take(SN[i]*m3,0)*(1-edge);vn[ol:]=(SN[i]*m3)[old_i[ol:]];s2[i]=vn[src]*m3
    # points of the two rings with the same picture place are the old points themselves
    nid=np.zeros(len(src),int);add=[]
    for a in range(len(src)):
        o=old_i[src[a]]
        if o>=0:
            tw=np.nonzero((key==key[o])&used)[0];h=tw[np.abs(UV[tw]-uv[a]).max(1)<.008]
            if len(h):nid[a]=h[0];continue
        nid[a]=base+len(add);add.append(a)
    add=np.array(add);base+=len(add);TT=nid[corner];TT=TT if g>0 else TT[:,::-1];Tn.append(TT);up_=(T<ol).all(1)|(T>=oh).any(1);LT.append((np.unique(nid[corner][np.isin(T,gi[0])]),TT[up_]));Pn.append(WP[src[add]]*m3);Nn.append(nw[src[add]]*m3);Un.append(uv[add]);Jn.append(j_[src[add]]);Wn.append(v_[src[add]]);Sp.append(s1[:,add]);Snn.append(s2[:,add])
    if g>0:print('forearm: triangles',cutoff.sum(),'->',len(T),'new points',len(add),'(places',ol,') rings',len(lo),NC,len(hi),'off the old skin, mm most %.2f'%(np.linalg.norm(nearest(G,P,To)[0]-G,axis=1).max()*1000))
IX=np.vstack([IX[~gone]]+Tn);cat=lambda a,L:np.concatenate([a]+L);R0,n0,UV,J,W=cat(R0,Pn),cat(n0,Nn),cat(UV,Un).astype('f4'),cat(J,Jn),cat(W,Wn);SP,SN=np.concatenate([SP]+Sp,1),np.concatenate([SN]+Snn,1)
# Lite: the approved triangles down to the middle of the forearm, then the new rings with all their points; between them a band
LB=np.array(json.load(open(H+'/lite_body.json'))).reshape(-1,3);LN=[]
for g,(row0,top) in zip((1,-1),LT):
    P=R0*[g,1,1];a=(P[LB][:,:,0].mean(1)>.225)&(P[LB][:,:,1]>1.2).all(1);far_=a&((P[LB][:,:,0].max(1)>.338)|(LB>=n_).any(1));mine=LB[a&~far_];LB=LB[~far_];k2=np.unique(R0.round(6),axis=0,return_inverse=True)[1].ravel()
    e=np.vstack([mine[:,[0,1]],mine[:,[1,2]],mine[:,[2,0]]]);q=np.sort(k2[e],1);_,iv,cn=np.unique(q,axis=0,return_inverse=True,return_counts=True);b=e[(cn[iv.ravel()]==1)&(P[e][:,:,0]>.275).all(1)];nx={k2[x]:k2[y] for x,y in b};o=[k2[b[0,0]]]
    while nx[o[-1]]!=o[0]:o.append(nx[o[-1]])
    fi={};[fi.setdefault(k2[i],[]).append(i) for i in np.unique(np.r_[mine.ravel(),row0.ravel(),top.ravel()])];A_=[fi[x][0] for x in o];r=[];[r.append(k2[i]) for i in row0 if k2[i] not in r];B_=[fi[x][0] for x in r]
    c=P[A_].mean(0);an=lambda I:np.arctan2(P[I][:,1]-c[1],P[I][:,2]-c[2]);wy=np.angle(np.exp(1j*np.diff(np.r_[an(A_),an(A_)[:1]]))).sum();A_=A_ if wy>0 else A_[::-1];B_=sorted(B_,key=lambda i:an([i])[0]);h=int(np.argmin(np.linalg.norm(P[B_]-P[A_[0]],axis=1)));B_=B_[h:]+B_[:h];T=np.array(sew(P,np.array(A_),np.array(B_)))
    nf=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);ou=((P[T].mean(1)-c)*[0,1,1]*nf).sum(1)*g;T[ou<0]=T[ou<0][:,::-1]
    for t in T:                                                  # of the points at one place take the three that lie together in the picture
        import itertools;LN.append(min(itertools.product(*[fi[k2[i]] for i in t]),key=lambda z:sum(np.abs(UV[z[i]]-UV[z[i-1]]).sum() for i in range(3))))
    LN+=top.tolist();print('Lite, one arm: edge of the kept part',len(A_),'points, band',len(T),'rings',len(top))
# Lite: the front of the neck with all its triangles too, or the soft forms turn into dents; sewn to the approved ones round it
from scipy.spatial import cKDTree
LB=np.vstack([LB,np.array(LN)]);LN=[];k2=np.unique(R0.round(6),axis=0,return_inverse=True)[1].ravel();Fb=IX[(IX<seg).all(1)];gn=normals(R0,Fb,k2,k2.max()+1);ce=R0[Fb];box=lambda q,m:((np.abs(q[...,0])<.088+m)&(q[...,1]>1.338-m)&(q[...,1]<1.470+m)).all(-1)
fine_=Fb[box(ce,0)&(gn[Fb][:,:,2]>.02).all(1)];zone=np.zeros(len(Fb),bool)
def loops(T):
    e=np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);q=np.sort(k2[e],1);_,iv,cn=np.unique(q,axis=0,return_inverse=True,return_counts=True);b=e[cn[iv.ravel()]==1];nx={};[nx.setdefault(k2[x],[]).append(k2[y]) for x,y in b];o=[]
    while nx:
        a=next(iter(nx));l=[a]
        while True:
            z=nx[l[-1]].pop()
            if not nx[l[-1]]:nx.pop(l[-1])
            if z==a:break
            l.append(z)
        o.append(l)
    return o
def piece(T):                                                    # only the greatest connected piece, without corners that hang on one point
    import scipy.sparse.csgraph as cg
    while True:
        e=np.vstack([np.c_[np.sort(k2[T[:,[i,(i+1)%3]]],1),np.arange(len(T))] for i in range(3)]);e=e[np.lexsort(e[:,:2].T)];m=(e[1:,:2]==e[:-1,:2]).all(1);c=cg.connected_components(sp.coo_matrix((np.ones(m.sum()),(e[1:][m,2],e[:-1][m,2])),(len(T),)*2))[1];T=T[c==np.bincount(c).argmax()]
        l=max(loops(T),key=len);u,n_c=np.unique(l,return_counts=True);bad=u[n_c>1]
        if not len(bad):return T
        T=T[~np.isin(k2[T],bad).any(1)]
fine_=piece(fine_);inside=cKDTree(R0[fine_].mean(1));mid=lambda T:np.stack([R0[T]@0+0 if 0 else (R0[T]*np.array(w_)[None,:,None]).sum(1) for w_ in([1,0,0],[0,1,0],[0,0,1],[.5,.5,0],[0,.5,.5],[.5,0,.5],[1/3,1/3,1/3],[.6,.2,.2],[.2,.6,.2],[.2,.2,.6])],1)
cand=(np.abs(R0[LB][:,:,0]).min(1)<.11)&(R0[LB][:,:,1].max(1)>1.32)&(R0[LB][:,:,1].min(1)<1.50)&(LB<seg).all(1)&(gn[LB][:,:,2].max(1)>0);out_=np.zeros(len(LB),bool);ci=np.nonzero(cand)[0];out_[ci]=(inside.query(mid(LB[ci]))[0]<.0052).any(1)
hole=LB[out_];hole=piece(hole);hk=set(map(tuple,hole.tolist()));out_=np.array([tuple(t) in hk for t in LB.tolist()])&out_;rest_=LB[~out_];lo_=max(loops(hole),key=len);li_=max(loops(fine_),key=len);print('Lite neck: taken out',out_.sum(),'put in',len(fine_),'edges outside/inside',len(lo_),len(li_),'rings',len(loops(hole)),len(loops(fine_)))
fi={};[fi.setdefault(k2[i],[]).append(i) for i in np.unique(np.r_[hole.ravel(),fine_.ravel()])];c=R0[fine_].mean((0,1));A_=np.array([fi[x][0] for x in lo_]);B_=np.array([fi[x][0] for x in li_]);h=np.argmin(np.linalg.norm(R0[B_]-R0[A_[0]],axis=1));T=np.array(sew(R0,A_,np.roll(B_,-h)));T=T[(k2[T[:,0]]!=k2[T[:,1]])&(k2[T[:,1]]!=k2[T[:,2]])&(k2[T[:,0]]!=k2[T[:,2]])]
nf=np.cross(R0[T[:,1]]-R0[T[:,0]],R0[T[:,2]]-R0[T[:,0]]);f_=(nf*gn[T].sum(1)).sum(1)<0;print('   band',len(T),'turned',f_.sum())
T=T if f_.mean()<.5 else T[:,::-1]
import itertools
for t in T:LN.append(min(itertools.product(*[fi[k2[i]] for i in t]),key=lambda z:sum(np.abs(UV[z[i]]-UV[z[i-1]]).sum() for i in range(3))))
LB=np.vstack([rest_,fine_]);ex=np.sort(k2[np.vstack([LB,np.array(LN)])],1)
json.dump([int(v) for v in np.vstack([LB,LN]).ravel()],open(out+'/lite_body.json','w'),separators=(',',':'))
w['IXc']=w['IX']
if os.path.exists(H+'/arm/move.py'):exec(open(H+'/arm/move.py').read())
# the shapes of the arms carried the small dents of the old neck: in the new neck they move it softly, with light directions from its own surface
kf=np.unique(R0.round(6),axis=0,return_inverse=True)[1].ravel();Tf=IX.reshape(-1,3).astype(int);Tf=Tf[(Tf<seg).all(1)];nf_=kf.max()+1;ff=np.zeros(nf_,int);ff[kf]=np.arange(len(R0));e=kf[np.vstack([Tf[:,[0,1]],Tf[:,[1,2]],Tf[:,[2,0]]])];e=np.unique(np.sort(e,1),axis=0);e=e[e[:,0]!=e[:,1]];AF=sp.coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(nf_,nf_)).tocsr();LF=sp.diags(1/np.maximum(np.asarray(AF.sum(1)).ravel(),1))@AF
def soft(v,m,it):
    x=v[ff].astype('f8');m=m[ff][:,None]
    for _ in range(it):x=x+.5*m*(LF@x-x)
    return x[kf]
zn=np.r_[NW['normal'][:,0],np.zeros(len(R0)-n_)];zw=np.clip(soft(zn[:,None],np.ones(len(R0)),10)[:,0]*1.3,0,1);zw*=sm(1.366,1.392,R0[:,1])*(1-sm(1.462,1.476,R0[:,1]))*(1-sm(.095,.120,np.abs(R0[:,0])));zw[kf>=0]=zw;most_=0
for i,nm in enumerate(sh):
    if nm.startswith(('size','blink')) or np.abs(SP[i][zn>.3]).max()<2e-5:continue
    q=soft(SP[i],zw,120);most_=max(most_,np.linalg.norm(q-SP[i],axis=1).max()*1000);SP[i]=q;SN[i]=SN[i]*(1-zw[:,None])+(normals(R0+q,Tf,kf,nf_)-normals(R0,Tf,kf,nf_))*zw[:,None];print('   softer in the neck:',nm,end='')
print('\nsoftened by mm at most %.1f'%most_)
w.update(R0=R0,n0=n0,UV=UV,J=J,W=W.astype('f4'),IX=IX.ravel().astype('u4'),SP=SP.astype('f4'),SN=SN.astype('f4'),sh=np.array(sh),arm_from=np.array(n_));w.pop('IXc');np.savez(out+'/work.npz',**w);np.save(out+'/neck_w.npy',np.r_[NW['normal'][:,0],np.zeros(len(R0)-n_)]);json.dump(wj,open(out+'/work.json','w'));json.dump(drv,open(out+'/drivers.json','w'));print('points',n_,'->',len(R0),'triangles',len(w['IX'])//3)
