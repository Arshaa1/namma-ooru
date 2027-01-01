# python arm/even.py <work folder> : after hip/seat.py. The left forearm turned far about its length (rifle: 110 degrees, palm up under the front part).
# The two bones of the forearm share that turn so that half of it happens within a few centimetres: one sees a step. fix_forearm_even_l spreads the turn evenly from below the elbow to above the wrist and takes the small dents out. It is on only when the forearm is turned over 95 degrees AND the elbow is half bent: of all poses only the rifle. Body and hand get it together, so the join stays closed.
import sys,os,json,shutil,numpy as np
from scipy.spatial.transform import Rotation as Ro
import scipy.sparse as sp
out=sys.argv[1];NAME='fix_forearm_even_l';TW=110.;S='l'
for f in('work.npz','work.json','drivers.json','hands.npz'):
    if not os.path.exists(f'{out}/eve_{f}'):shutil.copy(f'{out}/{f}',f'{out}/eve_{f}')
w=dict(np.load(out+'/eve_work.npz'));h=dict(np.load(out+'/eve_hands.npz'));wj=json.load(open(out+'/eve_work.json'));drv=json.load(open(out+'/eve_drivers.json'))
bn=[b[0] for b in wj['bones']];bi={n:i for i,n in enumerate(bn)};N=w['N'];unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12);sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
R0,n0=w['R0'].astype('f8'),w['n0'].astype('f8');P0,Pn=h['P'].astype('f8'),h['n'].astype('f8');IX=w['IX'].reshape(-1,3).astype(int);HT=h['IX'].reshape(-1,3).astype(int);nB,nH=len(R0),len(P0);nh=nH//2
used=np.zeros(nB,bool);used[np.unique(IX)]=1;bm=np.nonzero(used&(R0[:,0]>.30)&(R0[:,1]>1.2))[0];hm=np.arange(nh)+nh;ib=np.full(nB,-1);ib[bm]=np.arange(len(bm));ih=np.full(nH,-1);ih[hm]=np.arange(nh)+len(bm)
A=np.vstack([R0[bm],P0[hm]]);n=np.vstack([n0[bm],Pn[hm]]);T=np.vstack([ib[IX[np.isin(IX,bm).all(1)]],ih[HT[np.isin(HT,hm).all(1)]]]);g=np.unique(np.round(A,5),axis=0,return_inverse=True)[1].ravel();ng=g.max()+1;first=np.zeros(ng,int);first[g]=np.arange(len(A))
Z=np.zeros((len(A),len(bn)));J=np.vstack([w['J'][bm],h['J'][hm]]);W=np.vstack([w['W'][bm],h['W'][hm]]).astype('f8');np.add.at(Z,(np.arange(len(A))[:,None],J),W)
e=g[np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]])];e=np.unique(np.sort(e,1),axis=0);e=e[e[:,0]!=e[:,1]];K=sp.coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(ng,ng)).tocsr();LAP=sp.diags(1/np.asarray(K.sum(1)).ravel())@K
def nor(P):
    c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);m=np.zeros((ng,3))
    for a in range(3):np.add.at(m,g[T[:,a]],c)
    return unit(m)[g]
el,wr=N[bi['lowerarm_l']][:3,3],N[bi['hand_l']][:3,3];ax=unit(wr-el);L=np.linalg.norm(wr-el);sh=[str(s) for s in w['sh']];hs=[str(s) for s in h['sh']]
def shape(k,i):o=np.zeros((len(A),3));o[:len(bm)]=w['SP' if i==0 else 'SN'][sh.index(k)][bm] if k in sh else 0;o[len(bm):]=h['SP' if i==0 else 'SN'][hs.index(k)][hm] if k in hs else 0;return o
keys=next(d for d in drv['correctives'] if d['shape']=='fix_forearm_twist_l')['keys'];v=float(np.interp(TW,*zip(*keys)))
turn=Z[:,[i for i,b in enumerate(bn) if b.endswith('_l') and b.split('_')[0] in('hand','index','middle','ring','pinky','thumb')]+[bi['lowerarm_twist_01_l']]].sum(1)
sgn=-1.                                                           # the way the forearm turns for the palm up (left)
def lbs(P,tu):                                                    # the forearm turned, seen from the lower arm bone
    r=P-el;R=Ro.from_rotvec(ax*np.radians(TW*sgn)).as_matrix();return el+r*(1-tu)[:,None]+(r@R.T)*tu[:,None],np.eye(3)[None]*(1-tu)[:,None,None]+R[None]*tu[:,None,None]
P1=A+v*shape('fix_forearm_twist_l',0);Q,M=lbs(P1,turn);al=(A-el)@ax/L
fi=lambda P:(lambda r:r-np.outer(r@ax,ax))(P-el)
now=np.degrees(np.arctan2(turn*np.sin(np.radians(TW)),1-turn+turn*np.cos(np.radians(TW))))
a,b=.10,.92;x=np.clip((al-a)/(b-a),0,1);goal=TW*(.55*x+.45*sm(0,1,x))                     # almost even, soft at both ends
upper=Z[:,[bi['upperarm_l'],bi['upperarm_twist_01_l']]].sum(1);on=sm(.02,.12,al)*(al<1.15)*(1-upper).clip(0,1);d=(goal-now)*on
Q2=el+Ro.from_rotvec(np.outer(np.radians(d)*sgn,ax)).apply(Q-el)
m=(sm(.08,.25,al)*sm(.97,.84,al))[first][:,None];y=Q2[first];y0=y.copy()
for _ in range(25):y=y+.5*m*(LAP@y-y);y=y-.5*m*(LAP@y-y)*1.03                            # evens dents out, keeps the thickness
Q2=y[g]
D=np.einsum('nij,nj->ni',np.linalg.inv(M),Q2-Q);D[np.linalg.norm(D,axis=1)<4e-5]=0
# light direction: what the real surface does, brought back to rest
r1=unit(np.einsum('nij,nj->ni',M,n+v*shape('fix_forearm_twist_l',1)));n2=unit(nor(Q2)+(unit(np.einsum('nij,nj->ni',(lambda u,_,vt:u@vt)(*np.linalg.svd(M)),n))-nor(Q))*0);back=np.linalg.inv(np.linalg.inv(M).transpose(0,2,1));want=unit(np.einsum('nji,nj->ni',(lambda u,_,vt:u@vt)(*np.linalg.svd(M)),n2));DN=(want-(n+v*shape('fix_forearm_twist_l',1)))*(sm(.06,.16,al)*sm(.99,.88,al))[:,None];DN[np.linalg.norm(DN,axis=1)<.01]=0
def rate(P):                                                      # how fast the skin turns, degrees per cm
    c=[];r0,r1=fi(A),fi(P);e1=unit(np.cross(ax,[0,1,0]));e2=np.cross(ax,e1);t=np.degrees(np.unwrap(np.arctan2(r1@e2,r1@e1)-np.arctan2(r0@e2,r0@e1),period=2*np.pi))*sgn%360
    b_=[np.median(t[(abs(al-q)<.02)&(upper<.5)]) for q in np.arange(.1,1.0,.05)];return np.array(b_)
def girth(P):return [float(np.linalg.norm(fi(P)[(abs(al-q)<.02)],axis=1).mean()*2*np.pi*100) for q in np.arange(.15,1,.1)]
print('turn along the forearm, before',rate(Q).round().tolist(),'\n                       now   ',rate(Q2).round().tolist());print('about the girth cm rest',np.round(girth(A),1).tolist(),'\n  before',np.round(girth(Q),1).tolist(),'\n  now   ',np.round(girth(Q2),1).tolist(),'most mm moved %.1f'%(np.linalg.norm(Q2-Q,axis=1).max()*1000))
sp_,sn_=np.zeros((1,nB,3),'f4'),np.zeros((1,nB,3),'f4');sp_[0,bm],sn_[0,bm]=D[:len(bm)],DN[:len(bm)];hp,hn=np.zeros((1,nH,3),'f4'),np.zeros((1,nH,3),'f4');hp[0,hm],hn[0,hm]=D[len(bm):],DN[len(bm):]
w['SP'],w['SN'],w['sh']=np.concatenate([w['SP'],sp_]),np.concatenate([w['SN'],sn_]),np.array(sh+[NAME]);h['SP'],h['SN'],h['sh']=np.concatenate([h['SP'],hp]),np.concatenate([h['SN'],hn]),np.array(hs+[NAME])
for t in wj['weights'].values():t[NAME]=0.
at=next(i for i,d in enumerate(drv['correctives']) if d['shape']=='fix_forearm_twist_l');drv['correctives'].insert(at+1,{'shape':NAME,'bone':'lowerarm_twist_01_l','angle':'forearm','keys':[[95,0],[107,1],[120,1]],'also':[{'bone':'lowerarm_l','keys':[[22,0],[42,1],[95,1],[120,0]]}]})
np.savez(out+'/work.npz',**w);np.savez(out+'/hands.npz',**h);json.dump(wj,open(out+'/work.json','w'));json.dump(drv,open(out+'/drivers.json','w'),indent=1)
