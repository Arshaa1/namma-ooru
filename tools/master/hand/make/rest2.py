# source pose -> resting pose, then joined to the arm (right hand)
import numpy as np,json
from fitlib import *
H=np.load('heat.npz');WH=H['W']/H['W'].sum(1,keepdims=True);g=list(H['g']);V2=T(H['V']);Q2=H['q'];L3=np.load('l3.npz');V3=L3['V'];Q3=L3['Q'];nl=np.load('nails.npz')
R0,J0,W0,n0=w['R0'],w['J'],w['W'].astype('f8'),w['n0'];i=np.arange(len(R0));up=np.array([0,1.,0]);s3={k:(int(a),int(b)) for k,a,b in w['seg']}
m=(i>=s3['nail'][0])&(i<s3['nail'][1])&(R0[:,0]<-.7)&(J0[:,0]==bn.index('thumb_03_r'));oldnail=unit(n0[m].mean(0))
B=[f'{n}_0{a}' for n in FN+('thumb',) for a in(1,2,3)];X={};JR={}
for n in FN+('thumb',):
    o=[G(f'{n}_0{a}_r') for a in(1,2,3)]+[G(f'{n}_04_leaf_r')];JR[n]=[J[n][0]]
    if n=='thumb':                                               # one roll for the whole thumb, so that the nail looks where the old one looked
        a=J[n][3]-J[n][2];b=o[3]-o[2];na=nl[n][3:6];Rn=np.eye(3)
        print('thumb nail',na.round(2),'->',(Rn@na).round(2))
    for a in range(3):
        s_,t_=J[n][a+1]-J[n][a],unit(o[a+1]-o[a])
        if n=='thumb':q=Rn@unit(s_);c=np.cross(q,t_);sn=np.linalg.norm(c);from_=np.eye(3) if sn<1e-9 else None
        if n=='thumb':
            from scipy.spatial.transform import Rotation as Ro
            M=(Ro.from_rotvec(c/max(sn,1e-9)*np.arctan2(sn,q@t_)).as_matrix() if from_ is None else from_)@Rn;print('  thumb bone',a+1,'turned',round(np.degrees(np.arccos((np.trace(M)-1)/2))),'roll/swing')
        else:M=fr(t_,up)@fr(s_,up).T
        A=np.eye(4);A[:3,:3]=M;A[:3,3]=JR[n][a]-M@J[n][a];X[f'{n}_0{a+1}']=A;JR[n].append(JR[n][a]+t_*np.linalg.norm(s_))
names=['hand']+B;W=np.zeros((len(V2),16))
for a,x in enumerate(g):W[:,names.index(x) if x in names else 0]+=WH[:,a]
# near the wrist no finger pulls; then smoothed over the surface and cut down to four bones a point, before the resting shape is worked out: so the open hand is exactly the sculpted one
import scipy.sparse as sp
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));e=np.unique(np.sort(np.vstack([Q2[:,[k,(k+1)%4]] for k in range(4)]),1),axis=0);e=e[e[:,0]!=e[:,1]];A_=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(len(V2),)*2).tocsr();L_=sp.diags(1/np.asarray(A_.sum(1)).ravel())@A_
k_=W[:,1:]*sm(.703,.729,-V2[:,0])[:,None];W=np.c_[1-k_.sum(1),k_]
for _ in range(5):W=W+.5*(L_@W-W)
o=np.argsort(-W,1)[:,:4];v=np.take_along_axis(W,o,1);v[v<2e-3]=0;v/=v.sum(1,keepdims=True);W=np.zeros_like(W);np.put_along_axis(W,o,v,1)
M=np.array([np.eye(4)]+[np.linalg.inv(X[b]) for b in B]);A=np.einsum('nb,bij->nij',W,M);V=np.einsum('nij,nj->ni',np.linalg.inv(A[:,:3,:3]),V2-A[:,:3,3])
# with the thumb laid in, its root would stick out at the wrist: that bump is taken down to a soft line
c_=JR['thumb'][0];d_=V-c_;side=sm(-.004,.010,d_[:,2]-.0*d_[:,0]);m_=side*np.exp(-(d_[:,0]+.002)**2/2/.014**2);m_*=(W[:,1:13].sum(1)<.05);U=V.copy()
for _ in range(60):U=U+(L_@U-U)*m_[:,None]*.6
mv=np.linalg.norm(U-V,axis=1);print('thumb root taken in, most mm',round(mv.max()*1000,2),'at',V[mv.argmax()].round(3),'joint',c_.round(3));V=U
# the fine surface goes the same way: weights of the finer points from the coarse faces they lie in (level 3 = one more cut of each face)
from scipy.spatial import cKDTree
json.dump({'p':V.ravel().tolist(),'i':np.vstack([Q2[:,:3],Q2[:,[0,2,3]]]).ravel().tolist(),'pts':np.array([x for n in JR for x in JR[n]]).ravel().tolist()},open('x/rest.json','w'))
np.savez('rest_b.npz',V2=V2,V=V,Q=Q2,W=W,names=np.array(names),X=np.array([np.eye(4)]+[X[b] for b in B]),**{'R_'+n:np.array(JR[n]) for n in JR})
def sections(P,T_,xs):
    for x in xs:
        a=P[T_][:,:,0];e=[]
        for i_,j_ in((0,1),(1,2),(2,0)):
            u,v=P[T_[:,i_]],P[T_[:,j_]];k_=(u[:,0]>x)!=(v[:,0]>x);t=((x-u[k_,0])/(v[k_,0]-u[k_,0]))[:,None];e.append(u[k_]*(1-t)+v[k_]*t)
        e=np.vstack(e);e=e[e[:,1]>1.2];print('x %.3f y %.4f..%.4f z %.4f..%.4f'%(x,e[:,1].min(),e[:,1].max(),e[:,2].min(),e[:,2].max()))
IX=w['IX'].reshape(-1,3);IX=IX[(R0[IX][:,:,0]<-.55).all(1)]
print('old');sections(R0,IX,(-.67,-.69,-.70,-.71,-.72,-.74));print('new');sections(V,np.vstack([Q2[:,:3],Q2[:,[0,2,3]]]),(-.67,-.69,-.70,-.71,-.72,-.74))
