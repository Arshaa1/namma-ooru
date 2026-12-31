# The right hand as it is in the master (hands.npz of a build), ready to be posed and measured: used by fist.py and grips.py.
# A pose is 21 numbers: index, middle, ring, pinky (bend of the 3 joints, spread), thumb (turn of the whole thumb as a vector, bend of its 2 joints), in degrees. Metres, hand at rest: fingers to -x, palm to -y, thumb to +z.
import json,os,numpy as np
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation as Ro
import scipy.sparse as sp
OUT=os.environ.get('OUT','hm/out');HERE=os.path.dirname(os.path.abspath(__file__));SI=json.load(open(HERE+'/strength.json'));FN=('index','middle','ring','pinky');ALL=FN+('thumb',)
unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12);sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));rv=lambda ax,d:Ro.from_rotvec(np.asarray(ax,float)*np.radians(d)).as_matrix()
_h=np.load(OUT+'/hands.npz');_w=np.load(OUT+'/work.npz');bn=[b[0] for b in json.load(open(OUT+'/work.json'))['bones']];nh=len(_h['P'])//2
P0=_h['P'][:nh].astype('f8');N0=_h['n'][:nh].astype('f8');T=_h['IX'].reshape(-1,3).astype(int);T=T[(T<nh).all(1)];BO=['hand']+[f'{n}_0{a}' for n in ALL for a in(1,2,3)];_b=[bn.index(b+'_r') for b in BO];_N=_w['N'];CJ=_N[_b][:,:3,3];JR={n:_h_ for n,_h_ in zip(ALL,np.load(HERE+'/hand.npz')['joints'])}
W=np.zeros((nh,16));_J,_W=_h['J'][:nh],_h['W'][:nh].astype('f8')
for i,b in enumerate(_b):W[:,i]=np.where(_J==b,_W,0).sum(1)
W[:,0]+=1-W.sum(1)                                                # the wrist is straight here
BI={f'{n}_0{a+1}':1+3*i+a for i,n in enumerate(ALL) for a in range(3)};PAR=[-1]+[0 if i%3==0 else i for i in range(15)];DESC={i:[i+k for k in range(3-(i-1)%3)] for i in range(1,16)};KEY=[90,105,70];KEYT=[40,55,75]
_sh=[str(s) for s in _h['sh']];SH={BI[s[4:-2]]:_h['SP'][i][:nh].astype('f8') for i,s in enumerate(_sh) if s.endswith('_r') and s[4:-2] in BI}
wk=np.unique(np.round(P0,6),axis=0,return_inverse=True)[1].ravel();nk=wk.max()+1;first=np.zeros(nk,int);first[wk]=np.arange(nh)
_e=np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);_e=np.unique(np.sort(wk[_e],1),axis=0);EDGE=_e[_e[:,0]!=_e[:,1]];AK=sp.coo_matrix((np.ones(2*len(EDGE)),(np.r_[EDGE[:,0],EDGE[:,1]],np.r_[EDGE[:,1],EDGE[:,0]])),(nk,nk)).tocsr();LAP=sp.diags(1/np.maximum(np.asarray(AK.sum(1)).ravel(),1))@AK
def smooth(v,m=None,it=1,k=.5):
    x=v[first]
    for _ in range(it):d=LAP@x-x;x=x+k*(d if m is None else d*m[first][:,None])
    return x[wk]
def normals(P):
    c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);n=np.zeros((nk,3))
    for k in range(3):np.add.at(n,wk[T[:,k]],c)
    return unit(n)[wk]
FLEX=np.array([0,0,1.]);THUMB=np.array([.3241,-.8489,-.4176])     # the hinge of the fingers and of the thumb
def rots(x):
    o={}
    for i in range(4):
        for a in range(3):o[1+3*i+a]=rv(FLEX,x[4*i+a])@(rv([0,1,0],-x[4*i+3]) if a==0 else np.eye(3))
    o[13]=Ro.from_rotvec(np.radians(x[16:19])).as_matrix();o[14]=rv(THUMB,x[19]);o[15]=rv(THUMB,x[20]);return o
def fk(rot):
    M=np.tile(np.eye(4),(16,1,1))
    for i in range(1,16):
        L=np.eye(4);R=rot.get(i)
        if R is not None:L[:3,:3]=R;L[:3,3]=CJ[i]-R@CJ[i]
        M[i]=M[PAR[i]]@L
    return M
def bend(i,R):n=ALL[(i-1)//3];a=(i-1)%3;v=unit(JR[n][a+1]-JR[n][a]);return np.degrees(np.arccos(np.clip(v@R@v,-1,1)))
EXTRA={}                                                         # further shapes: name -> [d, f(bend of all 15 joints) -> strength]
def shape(rot,I=slice(None)):
    P=P0[I].copy();B=np.zeros(16)
    for i in rot:B[i]=bend(i,rot[i])
    for i,d in SH.items():
        s=np.interp(B[i]/(KEYT if i>12 else KEY)[(i-1)%3],SI['x'],SI['y'])
        if s:P+=d[I]*s
    for d,f in EXTRA.values():
        s=f(B)
        if s:P+=d[I]*s
    return P
def pose(x,I=slice(None),mats=False):
    r=x if isinstance(x,dict) else rots(x);A=np.einsum('nb,bij->nij',W[I],fk(r));P=np.einsum('nij,nj->ni',A[:,:3,:3],shape(r,I))+A[:,:3,3];return (P,A) if mats else P
def rotate(A,n):return unit(np.einsum('nij,nj->ni',A[:,:3,:3],n))
# ---------------------------------------------------------------- which skin belongs to what
Wd={n:W[:,DESC[BI[n+'_01']]].sum(1) for n in ALL};free={n:(Wd[n]>.985)&((P0-CJ[BI[n+'_01']])@unit(JR[n][1]-JR[n][0])>(.026 if n!='thumb' else .018)) for n in ALL};hand=np.max([Wd[n] for n in ALL],0)<.5;bone=np.argmax(W,1)
def thin(I,d):
    keep=[];t=cKDTree(P0[I]);dead=np.zeros(len(I),bool)
    for i in range(len(I)):
        if not dead[i]:keep.append(I[i]);dead[t.query_ball_point(P0[I[i]],d)]=True
    return np.array(keep)
def sd(p,q,n):                                                   # how far p lies outside the skin (q,n); under 0: inside
    d,i=cKDTree(q).query(p);s=((p-q[i])*n[i]).sum(1);return np.where((d<.007)&(s<0),-np.minimum(-s,d),d)
def through(P):                                                  # deepest place where one finger is inside another or the hand, mm
    n=normals(P);o={}
    for i,a in enumerate(ALL):
        A=free[a];o[a+'-hand']=sd(P[A],P[hand],n[hand]).min()*1000
        for b in ALL[i+1:]:B=free[b];o[a+'-'+b]=min(sd(P[A],P[B],n[B]).min(),sd(P[B],P[A],n[A]).min())*1000
    return o
def folds(P,mn=2e-8):                                            # angle between neighbouring triangles
    global _pr
    if '_pr' not in globals():
        d={}
        for i,t in enumerate(wk[T]):
            for a in range(3):k=(t[a],t[(a+1)%3]);d.setdefault((min(k),max(k)),[]).append(i)
        _pr=np.array([v for v in d.values() if len(v)==2])
    c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);ar=np.linalg.norm(c,axis=1);n=unit(c);a=np.degrees(np.arccos(np.clip((n[_pr[:,0]]*n[_pr[:,1]]).sum(1),-1,1)));ok=np.minimum(ar[_pr[:,0]],ar[_pr[:,1]])>mn;return a*ok,_pr
def holes(P,axis=(0,0,1.),up=(0,1.,0),tilt=(-30,-20,-10,0,10,20,30),px=.0005):   # can one look through? background that the hand closes in on all sides, square mm, for a fan of directions
    from PIL import Image,ImageDraw
    from scipy.ndimage import label
    a=unit(np.array(axis,float));u=np.array(up,float);u=unit(u-a*(u@a));r=np.cross(u,a);o={}
    for i in tilt:
        for j in tilt:
            R=Ro.from_rotvec(u*np.radians(i)).as_matrix()@Ro.from_rotvec(r*np.radians(j)).as_matrix();q=np.c_[P@(R@r),P@(R@u)]/px;q-=q.min(0)-4;S=np.ceil(q.max(0)).astype(int)+4;im=Image.new('L',tuple(S),0);d=ImageDraw.Draw(im)
            for t in q[T]:d.polygon([tuple(v) for v in t],fill=1,outline=1)
            m=np.asarray(im)==0;l,n=label(m);e=set(np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]));c=np.bincount(l.ravel());o[i,j]=sum(c[k] for k in range(1,n+1) if k not in e)*px*px*1e6
    return o
def dump(f,P,obj=None):                                          # for the little viewer
    n=normals(P);p,i,c=P,T,np.full((len(P),3),.42)
    if obj is not None:q,t=obj;i=np.vstack([T,t+len(P)]);p=np.vstack([P,q]);c=np.vstack([c,np.full((len(q),3),.13)])
    json.dump({'p':p.round(6).ravel().tolist(),'i':i.ravel().tolist(),'c':c.ravel().tolist()},open(f,'w'))
mats=lambda x:[r.tolist() for _,r in sorted((x if isinstance(x,dict) else rots(x)).items())]
# ---------------------------------------------------------------- looking for a pose
from scipy.optimize import least_squares
_rng=np.random.default_rng(1);SUB=thin(first[np.argsort(_rng.random(nk))],.0022);SS={n:np.nonzero(free[n][SUB])[0] for n in ALL};SH_=np.nonzero(hand[SUB])[0];SEG={(n,a):np.nonzero(free[n][SUB]&(bone[SUB]==BI[f'{n}_0{a+1}']))[0] for n in ALL for a in range(3)}
PALM=np.nonzero(hand[SUB]&(N0[SUB][:,1]<-.3)&(P0[SUB][:,0]<-.735))[0];SEG['palm']=PALM
LO=np.array([-15,0,0,-13]*4+[-25,-35,-40]+[-15,-20.]);HI=np.array([95,116,82,13]*4+[55,50,45]+[60,80.])
def state(x):P,A=pose(x,SUB,True);return P,rotate(A,N0[SUB])
def back(p,o,c):return (p-c-np.array(o[:3])/1000)@Ro.from_rotvec(np.radians(o[3:])).as_matrix()+c      # object shifted (mm) and turned (degrees) about c: the same points as the object at its first place sees them
def moved(m,o,c):R=Ro.from_rotvec(np.radians(o[3:])).as_matrix();e=np.eye(4);e[:3,:3]=R@m[:3,:3];e[:3,3]=R@(m[:3,3]-c)+c+np.array(o[:3])/1000;return e
def solve(x0,touch=(),obj=None,prior=.12,stiff=None,n=40,lock=(),mob=None,near=(),grip=(),clear=0.,hard=1.5,same=.1,free_mob=(1,)*6,fun=None,strong=()):
    """touch: pairs of fingers that lie on each other, or (finger,'palm') for its tip; grip: skin parts (finger,joint) or 'palm' that must lie on the object obj (distance function, given in the space of the resting hand);
    mob: point about which the object may shift and turn to lie well; near: ((finger,joint),(finger,joint),offset). Returns the pose and the 6 numbers of the object"""
    x0=np.array(x0,float);fr=[i for i in range(21) if i not in lock];pw=np.ones(21) if stiff is None else np.array(stiff,float);fm=np.array(free_mob,float)
    pen=lambda v:np.minimum(v,0)*1000
    def res(z):
        x=x0.copy();x[fr]=z[:len(fr)];o=z[len(fr):];p,nn=state(x);r=[o*.1,(x-x0)*prior*pw,.1*(x[[2,6,10,14]]-.6*x[[1,5,9,13]])*np.minimum(pw[[2,6,10,14]],1),same*(x[[1,5,9]]-x[[5,9,13]])*np.minimum(pw[1],1)]
        for a in ALL:
            d=np.sort(sd(p[SS[a]],p[SH_],nn[SH_]))[:12];r.append(pen(d-.0002)*hard)
        for i,a in enumerate(ALL):
            for b in ALL[i+1:]:
                if a!='thumb' and b!='thumb' and ALL.index(b)>i+1:continue
                d=np.sort(sd(p[SS[a]],p[SS[b]],nn[SS[b]]))[:12];r.append(pen(d-.0001)*hard)
        for a,b in touch:
            if b=='palm':r.append([sd(p[SEG[a,2]],p[SH_],nn[SH_]).clip(0)[np.argsort(sd(p[SEG[a,2]],p[SH_],nn[SH_]))[:6]].mean()*1500])
            else:A=SS[a] if isinstance(a,str) else SEG[a];B=SS[b] if isinstance(b,str) else SEG[b];r.append([np.maximum(np.sort(sd(p[A],p[B],nn[B]))[:5].mean(),0)*1000])
        for a,b,w in near:r.append((p[SEG[a]].mean(0)-p[SEG[b]].mean(0)-np.array(w))*250)
        if obj is not None:
            d=obj(back(p,o*fm,mob) if mob is not None else p);r.append(pen(np.sort(d)[:60]-clear)*3)
            for g in grip:r.append([np.sort(d[SEG[g]])[:5].mean()*(2500 if g in strong else 1000)])
        if fun:r.append(fun(x,o*fm if len(o) else o,p))
        return np.concatenate([np.ravel(q) for q in r])
    lo,hi=LO[fr],HI[fr];z=np.clip(x0[fr],lo+.1,hi-.1)
    if mob is not None:z=np.r_[z,np.full(6,.3)];lo=np.r_[lo,np.full(6,-60.)];hi=np.r_[hi,np.full(6,60.)]
    s=least_squares(res,z,bounds=(lo,hi),diff_step=.004,x_scale=10,max_nfev=n);x=x0.copy();x[fr]=s.x[:len(fr)];return x,s.x[len(fr):]*fm if mob is not None else None,s.cost
def thumb(x,cost,n=300,keep=3,seed=0,center=None):               # the fingers stand still, the thumb is looked for from many starts. cost(points, directions)
    r=np.random.default_rng(seed);lo,hi=LO[16:],HI[16:];c0=(lo+hi)/2 if center is None else np.array(center)
    def f(t):
        p,nn=state(np.r_[x[:16],t]);c=cost(p,nn)
        for B in [SS[b] for b in FN]+[SH_]:c+=(np.minimum(np.sort(sd(p[SS['thumb']],p[B],nn[B]))[:12]-.0002,0)**2).sum()*2e6
        return c+(((t-c0)/(hi-lo))**2).sum()*2
    S=[lo+(hi-lo)*r.random(5) for _ in range(n)];C=[f(t) for t in S];best=None
    for i in np.argsort(C)[:keep]:
        t,c,s=S[i].copy(),C[i],.12*(hi-lo)
        for _ in range(110):
            q=np.clip(t+r.normal(size=5)*s,lo,hi);d=f(q)
            if d<c:t,c=q,d;s=s*1.1
            else:s=s*.95
        if best is None or c<best[1]:best=(t,c)
    return np.r_[x[:16],best[0]],best[1]
def swell(P,part,most,it=12,far=.014,calm=8,soft=8,other=.05):             # flesh presses against flesh: skin that faces other skin grows to the middle between the two, skin inside other skin goes back. part: weight for each point
    N_=unit(smooth(normals(P),None,soft));t=np.arange(.0006,far,.0008);w=np.zeros(nh);I=first[part[first]>.02]
    for k in range(it):
        Q=P+N_*w[:,None];n=normals(Q);F=first[Wd['thumb'][first]<other];tr=cKDTree(Q[F]);gap=np.full(len(I),9.)
        for s in t[::-1]:q=Q[I]+N_[I]*s;i=F[tr.query(q)[1]];h=((q-Q[i])*n[i]).sum(1);hit=(h<0)&((N_[I]*n[i]).sum(1)<-.1);gap[hit]=s+h[hit]
        s_=sd2(Q,I,n);v=np.where(gap<8,np.maximum(gap,0)/2,0.);v=np.where(s_<0,s_*.6,v);v=np.minimum(v,0) if k>=it-4 else v;z=np.zeros(nh);z[I]=v;z=z[first][wk]*part;z=smooth(z[:,None],None,calm)[:,0]*.75;w=np.clip(w+z,-.006,most*part)
    return P+N_*smooth(w[:,None],None,2)[:,0][:,None]
def sd2(Q,I,n):                                                  # how deep a point lies in another part of the same skin (0 = not)
    lab=bone.copy();o=np.zeros(len(I));
    for b in np.unique(lab[I]):
        m=np.nonzero(lab[I]==b)[0];near={b,PAR[b]}|{c for c in range(16) if PAR[c]==b}|({0} if b==0 else set());J=np.nonzero(~np.isin(lab,list(near)))[0];J=J[np.isin(J,first)]
        if len(J)==0:continue
        d,i=cKDTree(Q[J]).query(Q[I[m]]);h=((Q[I[m]]-Q[J][i])*n[J][i]).sum(1);o[m]=np.where((h<0)&(d<.009),np.maximum(h,-d),0)
    return o
def toshape(P1,x):                                               # the same skin as a shape in the space of rest
    P,A=pose(x,mats=True);return np.einsum('nij,nj->ni',np.linalg.inv(A[:,:3,:3]),P1-P)
