# the foot as a file: left foot in the resting space of the master, level rows, picture places
import numpy as np,shape;from shape import *;from loops import loops;from mathutils_free import nearest
V,Q,U=get(1);V2,Q2,_=get(2);V2=skin(V2,Q2);hi=(V2,tri(Q2));TL=IB[((R0[IB][:,:,0]>0)&(R0[IB][:,:,1]>.09)&(R0[IB][:,:,1]<.2)).all(1)];Y0=.1130
L,_,_=loops(V,Q,np.zeros((0,3),int));R=sorted([p for c,p in L if c and len(p)>14 and .10<V[p][:,1].mean()<.12],key=lambda p:abs(V[p][:,1].mean()-Y0))[0];R=R[:-1] if R[0]==R[-1] else R
V=level(V,Q,R,Y0,hi);
def snap(V):q,_,_=nearest(V,R0,TL);t=sm(.100,.112,V[:,1])[:,None];return np.where(V[:,1:2]>.09,V*(1-t)+q*t,V)
def web(V,Q):                                                    # between the toes the base mesh lies double in some places: those few points are laid flat
    T=tri(Q);n=len(V);e=np.unique(np.sort(np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1),axis=0);W=V.copy();E={}
    for a,t in enumerate(T.tolist()):
        for j in range(3):E.setdefault(tuple(sorted((t[j],t[j-1]))),[]).append(a)
    ed=np.array([(*k,*g) for k,g in E.items() if len(g)==2])
    for it in range(160):
        x=W[T];N=np.cross(x[:,1]-x[:,0],x[:,2]-x[:,0]);N/=np.maximum(np.linalg.norm(N,axis=1)[:,None],1e-15);c=(N[ed[:,2]]*N[ed[:,3]]).sum(1);b=(c<np.cos(np.radians(62)))&(V[ed[:,0],2]>.075)
        if not b.any():break
        h=np.zeros(n);h[T[ed[b][:,2:]].ravel()]=1;s_=np.zeros((n,3));k=np.zeros(n)
        for a,b_ in((0,1),(1,0)):np.add.at(s_,e[:,a],W[e[:,b_]]);np.add.at(k,e[:,a],1)
        W+=(s_/np.maximum(k,1)[:,None]-W)*(h*.4)[:,None]
    print('between the toes: rounds',it,'points moved',(np.abs(W-V).max(1)>1e-5).sum(),'most mm',np.linalg.norm(W-V,axis=1).max()*1000,'edges still over 75:',b.sum());return W
V=skin(web(V,Q),Q);V3,Q3,U3=get(3);V3=skin(V3,Q3);V=snap(V);V3=snap(V3);print('ring after',V[R][:,1].min(),V[R][:,1].max(),len(R))
# faces below the ring
rs=set(map(tuple,np.sort(np.c_[R,np.roll(R,-1)],1)));own={};[own.setdefault(tuple(sorted((int(f[i]),int(f[i-1])))),[]).append(k) for k,f in enumerate(Q) for i in range(4)]
st=[int(V[Q].mean(1)[:,2].argmax())];on=np.zeros(len(Q),bool);on[st]=1
while st:
    k=st.pop();f=Q[k]
    for i in range(4):
        e=tuple(sorted((int(f[i]),int(f[i-1]))))
        if e in rs:continue
        for j in own[e]:
            if not on[j]:on[j]=1;st.append(j)
print('faces of the foot',on.sum(),'top',V[Q[on]][:,:,1].max());up=(~on)&(V[Q][:,:,1].max(1)<.150)
# picture places: the three islands laid into the free field
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components as cc
def isl(q,uv):
    k=np.c_[q.reshape(-1,1),np.round(uv.reshape(-1,2)*20000)].astype(int);_,i=np.unique(k,axis=0,return_inverse=True);i=i.ravel().reshape(-1,4);e=np.vstack([i[:,[0,1]],i[:,[1,2]],i[:,[2,3]]]);return cc(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(i.max()+1,)*2))[1][i[:,0]]
def kind(uv):u_=uv.mean(1)[:,0];return np.where(u_<6,0,np.where(u_<8.2,1,2))
m=on|(up&(V[Q][:,:,1].max(1)<.135));K=kind(U);lo=np.array([U[m&(K==k)].reshape(-1,2).min(0) for k in range(3)]);hi_=np.array([U[m&(K==k)].reshape(-1,2).max(0) for k in range(3)]);print('islands',lo,hi_)
X,Y,Wd,H=1904+10,928+10,1260,940;s=min(H/(hi_[0]-lo[0])[1],Wd/((hi_[0]-lo[0])[0]+max((hi_[1]-lo[1])[0],(hi_[2]-lo[2])[0])+.02));w0=(hi_[0]-lo[0])*s;at=np.array([[X,Y],[X+w0[0]+20,Y],[X+w0[0]+20,Y+(hi_[1]-lo[1])[1]*s+24]]);print('px per unit',s,'boxes',at,(hi_-lo)*s)
def place(U):k=kind(U)[:,None];p=np.stack([(U[...,0]-lo[k,0])*s,(hi_[k,1]-U[...,1])*s],-1)+at[k];return p/4096
np.savez_compressed('foot_geo.npz',V=V,Q=Q[on],UV=place(U[on]),ring=np.array(R),Qup=Q[up],UVup=place(U[up]),V3=V3,Q3=Q3,U3=place(U3))
