from lib import *
import bpy
import sys
from mathutils.bvhtree import BVHTree
u=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
D=load(shapes=True);B=D['Body'];JT={n:p for n,p in zip(D['names'],D['bind'][:,:3,3])};po=json.load(open('poses.json'));ro=[po['names'].index(n) for n in D['names']]
c=np.load('bodycut.npz');P0,T0,src=c['P'],c['T'],c['src'];nb=len(D['names'])
W=np.zeros((len(src),nb));np.add.at(W,(np.arange(len(src))[:,None],B['J'][src]),B['W'][src]);W/=W.sum(1,keepdims=True)
z=np.load('wrap1.npz');P1,Q1=z['P'],z['Q'];k_=(z['ok']>0)&(P1[:,1]<1.49)&(np.abs(P1[:,0])<.69);Q1=Q1[k_[Q1].all(1)];uu,ii=np.unique(Q1,return_inverse=True);P1=P1[uu];Q1=ii.reshape(-1,4);bv=BVHTree.FromPolygons(P0.tolist(),T0.tolist());hit=[bv.find_nearest(p) for p in P1.tolist()];ti=np.array([h[2] for h in hit]);X=P0[T0[ti]];q=np.array([h[0][:] for h in hit]);print('clean mesh lies off her skin: median %.2f mm, worst %.2f mm'%(np.median([h[3] for h in hit])*1000,max(h[3] for h in hit)*1000))
a,b,d=X[:,1]-X[:,0],X[:,2]-X[:,0],q-X[:,0];g=lambda x,y:(x*y).sum(1);dn=g(a,a)*g(b,b)-g(a,b)**2;v=(g(b,b)*g(d,a)-g(a,b)*g(d,b))/dn;w=(g(a,a)*g(d,b)-g(a,b)*g(d,a))/dn;BC=np.clip(np.c_[1-v-w,v,w],0,1);BC/=BC.sum(1,keepdims=True)
mix=lambda A:(A[T0[ti]]*BC[...,None]).sum(1);W1=mix(W)
def split(P,Q):                                                  # a quad is drawn as two triangles, split over the shorter diagonal
    s=np.linalg.norm(P[Q[:,0]]-P[Q[:,2]],axis=1)<np.linalg.norm(P[Q[:,1]]-P[Q[:,3]],axis=1);return np.vstack([Q[s][:,[0,1,2]],Q[s][:,[0,2,3]],Q[~s][:,[0,1,3]],Q[~s][:,[1,2,3]]])
T1=split(P1,Q1)
def pairs(T):
    e=np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);fi=np.tile(np.arange(len(T)),3);s=np.sort(e,1);k=s[:,0]*10**6+s[:,1];o=np.argsort(k,kind='stable');k,s,fi=k[o],s[o],fi[o];m=np.flatnonzero((k[1:]==k[:-1]));return s[m],fi[m],fi[m+1]
E0,E1=pairs(T0),pairs(T1)
def folds(P,T,E,lim=45):
    n=u(np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]));an=np.degrees(np.arccos(np.clip((n[E[1]]*n[E[2]]).sum(1),-1,1)));L=np.linalg.norm(P[E[0][:,0]]-P[E[0][:,1]],axis=1)*100;return an,L*(an>lim)
def pose(P,W,k,fix):
    M=np.array(po['poses'][k][0]).reshape(-1,4,4).transpose(0,2,1)[ro]@D['ib'];st=po['poses'][k][1];Q=P.copy()
    if fix:
        for n,s in st.items():
            if n in B['S'] and s: Q=Q+s*(B['S'][n][src] if P is P0 else mix(B['S'][n][src]))
    return np.einsum('ij,jkl,il->ik',W,M[:,:3,:],np.c_[Q,np.ones(len(Q))])
def zone(P):
    x,y,zz=np.abs(P[:,0]),P[:,1],P[:,2];z=np.full(len(P),'other',dtype='<U12');z[(y>1.38)&(x<.1)]='neck';j=lambda n:JT[n];n_=np.linalg.norm
    z[n_(np.c_[x,y,zz]-j('upperarm_l'),axis=1)<.13]='shoulder';z[(abs(x-j('lowerarm_l')[0])<.07)&(y>1.2)]='elbow';z[(x>.66)]='wrist';leg=(y<1.)&(x<.3);z[leg&(y>.68)&(zz>j('thigh_l')[2]-.0)&(z=='other')]='groin,thigh';z[leg&(y>.68)&(zz<=j('thigh_l')[2])&(z=='other')]='buttock';z[leg&(abs(y-j('calf_l')[1])<.09)]='knee';z[leg&(y<.14)&(y>.045)&(zz<.02)]='ankle';z[leg&(y<=.09)&(zz>=.0)]='forefoot';return z
Z0,Z1=zone(P0),zone(P1);Zs=['neck','shoulder','elbow','wrist','groin,thigh','buttock','knee','ankle','forefoot']
if __name__=='__main__':
    print('edge mm',{k:(round(np.median(np.linalg.norm(P0[E0[0][Z0[E0[0][:,0]]==k]][:,0]-P0[E0[0][Z0[E0[0][:,0]]==k]][:,1],axis=1))*1000,1),round(np.median(np.linalg.norm(P1[E1[0][Z1[E1[0][:,0]]==k]][:,0]-P1[E1[0][Z1[E1[0][:,0]]==k]][:,1],axis=1))*1000,1)) for k in Zs})
    print('cm of folds over 45 deg:  her mesh bones only / clean mesh bones only || her mesh + fix shapes / clean + fix shapes')
    for k in('stand','sit','squat','kick','side','back','armsup','forward','tside','twist','punch','phone','glass'):
        r=[]
        for f in(0,1):
            for P,W_,T,E,Z in((P0,W,T0,E0,Z0),(P1,W1,T1,E1,Z1)):
                an,L=folds(pose(P,W_,k,f),T,E);r.append({q:(L[Z[E[0][:,0]]==q].sum(),an[Z[E[0][:,0]]==q].max()) for q in Zs})
        print(k.ljust(8),'  '.join(f"{q}: {r[0][q][0]:.0f}/{r[1][q][0]:.0f}||{r[2][q][0]:.0f}/{r[3][q][0]:.0f}" for q in Zs if max(x[q][0] for x in r)>=1.5))
