import numpy as np,json
from fitlib import *
from scipy.spatial import cKDTree
D=np.load('rest_b.npz');V,Q,WG=D['V'].copy(),D['Q'],D['W'];names=list(D['names']);R0,n0,J0,W0=w['R0'],w['n0'],w['J'],w['W'].astype('f8');UV=w['UV'];IX=w['IX'].reshape(-1,3).astype(int)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def adj(Q,n):
    import scipy.sparse as sp
    e=np.unique(np.sort(np.vstack([Q[:,[k,(k+1)%4]] for k in range(4)]),1),axis=0);e=e[e[:,0]!=e[:,1]];A=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n)).tocsr();return A
A=adj(Q,len(V));deg=np.asarray(A.sum(1)).ravel()
# the skin between the fingers: the sculpture has small spikes there
CUT=-.7005
def websm(V,it=26):
    m=np.zeros(len(V))
    for a,b in(('index','middle'),('middle','ring'),('ring','pinky')):
        c=(D['R_'+a][0]+D['R_'+b][0])/2;ja,jb=D['R_'+a],D['R_'+b];z0=(ja[0]+ja[1])[2]/2;z1=(jb[0]+jb[1])[2]/2;r=np.abs(V[:,2]-(z0+z1)/2);x=V[:,0];web=sm(.004,.010,c[0]-x)*(1-sm(.027,.034,c[0]-x));m=np.maximum(m,web*(1-sm(.0045,.0095,r)))
    for _ in range(it):
        V=V+(np.asarray(A@V)/deg[:,None]-V)*m[:,None]*.6
        V=V-(np.asarray(A@V)/deg[:,None]-V)*m[:,None]*.35
    return V
# spikes only: compare with a smoothed copy, take points that stick out
V=websm(V)
# ring of the arm: triangles with all points above the wrist stay
CUT=-.6990
def knife(V,T,f):                                                # keeps the side f>0; new points on the cut edges: (a,b,t)
    c={};new=[];o_=[]
    def edge(a,b):
        k=(min(a,b),max(a,b))
        if k not in c:c[k]=len(V)+len(new);new.append((k[0],k[1],f[k[0]]/(f[k[0]]-f[k[1]])))
        return c[k]
    for t in T:
        s_=f[t]>0
        if s_.all():o_.append(tuple(t));continue
        if not s_.any():continue
        o=[]
        for i in range(3):
            a,b=t[i],t[(i+1)%3]
            if f[a]>0:o.append(a)
            if (f[a]>0)!=(f[b]>0):o.append(edge(a,b))
        for i in range(1,len(o)-1):o_.append((o[0],o[i],o[i+1]))
    return new,np.array(o_)
seg={k:(int(a),int(b)) for k,a,b in w['seg']};onr=(R0[:,0]<-.3)&(R0[:,1]>1.2);bt=IX[(IX<seg['body'][1]).all(1)&onr[IX].all(1)];new,keep=knife(R0,bt,R0[:,0]-CUT);nw=np.array(new);ia,ib,tt=nw[:,0].astype(int),nw[:,1].astype(int),nw[:,2:]
PN=R0[ia]*(1-tt)+R0[ib]*tt;R0x=np.vstack([R0,PN]);key=np.unique(np.round(R0x,6),axis=0,return_inverse=True)[1].ravel()
def ringof_mesh(T,key,near):
    E=np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);kE=key[E];_,inv,cn=np.unique(np.sort(kE,1),axis=0,return_inverse=True,return_counts=True);bd=E[(cn[inv.ravel()]==1)&near[E].all(1)&(kE[:,0]!=kE[:,1])];nx={key[a]:(a,b) for a,b in bd};L=[];k=st=key[bd[0,0]]
    while True:
        a,b=nx[k];L.append(a);k=key[b]
        if k==st:break
    return np.array(L),len(bd)
L,nbd=ringof_mesh(keep,key,abs(R0x[:,0]-CUT)<1e-7);print('ring of the arm',len(L),'of',nbd,'edges');R0_=R0;R0=R0x
# the new hand beyond the ring, with its shape led over from the arm's own shape
C=np.array([0,(R0[L,1].min()+R0[L,1].max())/2,(R0[L,2].min()+R0[L,2].max())/2])
ct=R0[bt[(R0[bt][:,:,0]<-.6).all(1)&(R0[bt][:,:,0]>-.78).all(1)]]
def oldr(x,th):                                                  # how far the old surface is from the middle line
    o=np.c_[x,np.full_like(x,C[1]),np.full_like(x,C[2])];d=np.c_[np.zeros_like(x),np.sin(th),np.cos(th)];a,b,c=ct[:,0],ct[:,1],ct[:,2];e1,e2=b-a,c-a;out=np.full(len(x),np.nan)
    for i in range(len(x)):
        h=np.cross(d[i],e2);de=(e1*h).sum(1);ok=abs(de)>1e-14;f=1/np.where(ok,de,1);s=o[i]-a;u=f*(s*h).sum(1);q=np.cross(s,e1);v=f*(d[i]*q).sum(1);t=f*(e2*q).sum(1);g=ok&(u>=-1e-6)&(v>=-1e-6)&(u+v<=1+1e-6)&(t>0)
        if g.any():out[i]=t[g].max()
    return out
r=V-C;rad=np.hypot(r[:,1],r[:,2]);th=np.arctan2(r[:,1],r[:,2])
ta=np.arctan2(R0[L,1]-C[1],R0[L,2]-C[2]);oo=np.argsort(ta);per=lambda v:(lambda t:np.interp(t,np.r_[ta[oo]-2*np.pi,ta[oo],ta[oo]+2*np.pi],np.tile(v[oo],3)));xr=per(R0[L,0])
g=np.linspace(-np.pi,np.pi,73)[:-1];x_=xr(g);old_=oldr(x_-.0004,g);tq=np.vstack([Q[:,:3],Q[:,[0,2,3]]]);tq=tq[(V[tq][:,:,0]<-.65).all(1)&(V[tq][:,:,0]>-.74).all(1)]
def ringof(P):
    global ct
    ct=P[tq];return oldr(x_-.0004,g)
def cov(r_):
    p=np.c_[r_*np.sin(g),r_*np.cos(g)];d=.5*(np.linalg.norm(np.roll(p,-1,0)-p,axis=1)+np.linalg.norm(np.roll(p,1,0)-p,axis=1));c=(p*d[:,None]).sum(0)/d.sum();q=p-c;K=(q*d[:,None]).T@q/d.sum();e,U=np.linalg.eigh(K);return c,U@np.diag(np.sqrt(e))@U.T
s=np.clip((xr(th)-V[:,0])/.045,0,1);s=((1-s)**2*(1+2*s))[:,None];V2=V.copy()
new_=ringof(V);co,So=cov(old_);cn_,Sn=cov(new_);K=So@np.linalg.inv(Sn);print('ring: middle moves mm',((co-cn_)*1000).round(1),'stretch',K.round(2).tolist())
yz=V[:,1:]-C[1:];V2[:,1:]=C[1:]+yz+s*((yz-cn_)@K.T+co-yz)
for rep in range(2):
    r=V2-C;rad=np.hypot(r[:,1],r[:,2]);th=np.arctan2(r[:,1],r[:,2]);new_=ringof(V2);f_=old_/new_;print('what is left, radius factor',np.nanmin(f_).round(3),np.nanmax(f_).round(3))
    for _ in range(2):f_=(np.roll(f_,1)+2*f_+np.roll(f_,-1))/4
    fac=np.interp(th,np.r_[g,np.pi],np.r_[f_,f_[0]]);s2=np.clip((xr(th)-V[:,0])/.03,0,1);s2=(1-s2)**2*(1+2*s2);V2[:,1:]=C[1:]+r[:,1:]*(1+(fac-1)*s2)[:,None]
for _ in range(10):                                              # the sculpture's own arm muscles at the join are not wanted: a quiet surface there
    m_=(sm(-.735,-.712,V2[:,0])*(V2[:,0]>-.74))[:,None];V2=V2+(np.asarray(A@V2)/deg[:,None]-V2)*m_*.6;V2=V2-(np.asarray(A@V2)/deg[:,None]-V2)*m_*.5
# the new hand as points with a place in the picture; the two pieces of the picture (palm and back) have points of their own
d2=np.load('fem2.npz');fc=np.load('heat.npz')['f'];uq=d2['uq'][fc].reshape(-1,2);pid=np.round(np.c_[Q.ravel(),uq*1e5]).astype(np.int64);uu,first,inv=np.unique(pid,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();QU=inv.reshape(-1,4);vid=uu[:,0].astype(int);uv0=uq[first]
import scipy.sparse as sp;from scipy.sparse.csgraph import connected_components
isl=connected_components(adj(QU,len(vid)))[1]
F=np.hstack([V2[vid],WG[vid],uv0]);TU=np.vstack([QU[:,:3],QU[:,[0,2,3]]]);TU=TU[(TU[:,0]!=TU[:,1])&(TU[:,1]!=TU[:,2])&(TU[:,2]!=TU[:,0])]
def cuthand(x0):
    new,T_=knife(F,TU,x0-F[:,0]);n_=np.array(new);a_,b_,t_=n_[:,0].astype(int),n_[:,1].astype(int),n_[:,2:];G_=np.vstack([F,F[a_]*(1-t_)+F[b_]*t_]);G_[len(F):,0]=x0;I_=np.r_[isl,isl[a_]];return G_,T_,I_
Gf,Tf,If=cuthand(CUT-.0022);lab=connected_components(sp.coo_matrix((np.ones(len(Tf)*2),(np.r_[Tf[:,0],Tf[:,1]],np.r_[Tf[:,1],Tf[:,2]])),(len(Gf),len(Gf))))[1]
keyh=np.unique(np.round(Gf[:,:3],6),axis=0,return_inverse=True)[1].ravel()
M,nm=ringof_mesh(Tf,keyh,abs(Gf[:,0]-(CUT-.0022))<1e-7);print('ring of the hand',len(M),'of',nm,'edges')
G0,T0,I0=cuthand(CUT);r0=np.nonzero(abs(G0[:,0]-CUT)<1e-7)[0];ang=lambda P:np.arctan2(P[:,1]-C[1],P[:,2]-C[2])
# the strip between
def start(I,t):
    o=np.argsort(t[I]);I=I[o];return np.r_[I,I[0]],np.r_[t[I],t[I[0]]+2*np.pi]
tA,tH=ang(R0),ang(Gf);a_,at=start(L,tA);b_,bt_=start(M,tH);i=j=0;Z=[]
while i<len(a_)-1 or j<len(b_)-1:
    if i<len(a_)-1 and (j==len(b_)-1 or at[i+1]+at[i]<=bt_[j+1]+bt_[j]):Z.append((-1-a_[i],-1-a_[i+1],b_[j]));i+=1
    else:Z.append((-1-a_[i],b_[j+1],b_[j]));j+=1
# island of each strip triangle: that of its hand points; the arm's points get one copy for each piece, with the place in the picture read off the uncut hand
KH=keyh;byk={}
for q_ in np.nonzero(abs(Gf[:,0]-(CUT-.0022))<1e-7)[0]:byk.setdefault(KH[q_],{})[If[q_]]=q_
mid_={}
extra=[];ex={};used=np.unique(Tf);mp=np.full(len(Gf),-1);mp[used]=np.arange(len(used));TZ=[]
def armpoint(a,k):
    if (a,k) not in ex:
        c=r0[I0[r0]==k];t=ang(G0)[c];ref=tA[a];dt=(t-ref+np.pi)%(2*np.pi)-np.pi;o=np.argsort(dt);dt,c=dt[o],c[o];uv=np.array([np.interp(0,dt,G0[c,-2+q]) for q in(0,1)]);ex[a,k]=len(used)+len(extra);extra.append((a,uv))
    return ex[a,k]
for t in Z:
    h=[v for v in t if v>=0];ks=set.intersection(*[set(byk[KH[v]]) for v in h])
    if len(ks)>1:                                                # on the border: the piece on whose side the triangle lies
        m_=np.mean([tA[-1-v] if v<0 else tH[v] for v in t]);ks=sorted(ks,key=lambda k:np.abs((ang(Gf)[np.nonzero((If==k)&(abs(Gf[:,0]-(CUT-.0022))<1e-7))[0]]-m_+np.pi)%(2*np.pi)-np.pi).mean())
    k=list(ks)[0];TZ.append([armpoint(-1-v,k) if v<0 else mp[byk[KH[v]][k]] for v in t])
TZ=np.array(TZ);P=np.vstack([Gf[used,:3],R0[[a for a,_ in extra]]]);UVh=np.vstack([Gf[used,-2:],[u for _,u in extra]]);Wh=np.vstack([Gf[used,3:19],np.zeros((len(extra),16))]);armof=np.r_[np.full(len(used),-1),[a for a,_ in extra]];tri=np.vstack([mp[Tf],TZ])
c=np.cross(P[TZ[:,1]]-P[TZ[:,0]],P[TZ[:,2]]-P[TZ[:,0]]);o=P[TZ].mean(1)-C;o[:,0]=0;out_=(c*o).sum(1);print('strip',len(TZ),'outward',(out_>0).mean().round(3),'smallest side cm of picture',np.ptp(UVh,0).round(2))
c=np.cross(P[tri[:,1]]-P[tri[:,0]],P[tri[:,2]]-P[tri[:,0]]);vol=(P[tri].mean(1)*c).sum()
np.savez('join.npz',P=P,T=tri,W=Wh,UV=UVh,arm=armof,isl=np.r_[If[used],np.zeros(len(extra),int)],C=C,new=nw,keep=keep,gone_from=bt,V2=V2,nstrip=len(TZ))
json.dump({'p':np.vstack([R0,P]).ravel().tolist(),'i':np.vstack([keep,tri+len(R0)]).ravel().tolist()},open('x/join.json','w'));print('hand points',len(P),'triangles',len(tri))
