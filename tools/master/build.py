# python build.py <captured folder> <out folder> [<lod.json>] : puts the master character together from what capture.js took out of the game.
# The rest pose is worked backwards from the approved standing body: with the clean bones she stands exactly as in the game. Whatever the bones alone
# cannot do on the chair is kept as correcting shapes, switched on by the angle of a joint (drivers.json).
import json,os,sys,struct,io
import numpy as np
from PIL import Image
from scipy import ndimage
cap,out=sys.argv[1],sys.argv[2];os.makedirs(out,exist_ok=True);meta=json.load(open(cap+'/meta.json'));T={'Float64Array':'f8','Float32Array':'f4','Uint32Array':'u4','Uint8Array':'u1'}
C=lambda k,*s:np.fromfile(f'{cap}/{k}.raw',T[meta['kinds'][k]]).reshape(*s) if s else np.fromfile(f'{cap}/{k}.raw',T[meta['kinds'][k]])
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));unit=lambda n:n/np.maximum(np.linalg.norm(n,axis=-1,keepdims=True),1e-12)
names=[b[0] for b in meta['bones']];parent=[names.index(b[1]) if b[1] else -1 for b in meta['bones']];ID={n:i for i,n in enumerate(names)};nb=len(names)
mats=lambda k:C(k,-1,4,4).transpose(0,2,1)                      # column major -> normal
def rot(M):
    u,_,v=np.linalg.svd(M[...,:3,:3]);return u@v
I_old=mats('inverse');O=np.linalg.inv(I_old);Ro=rot(O);STATES=[s+g for s in('stand','half','sit') for g in'013'];L_old={s:mats(s+'.bones') for s in STATES}
# ---- the clean skeleton: the turns of the old one, the lengths the body really has when she stands; no bone has a size of its own
# ---- the soles: the game lets her feet hang about four degrees toes down when she stands. The foot is turned at the ankle, as it is, until heel and
# front carry alike, and she is set down with the lowest point on 0. The chair poses keep their feet. OV holds the changed points.
_C=C;OV={}
def C(k,*s):
    a=OV.get(k);return _C(k,*s) if a is None else a.reshape(*s) if s else a
KEYS=('body','ear','toe','nail','eye','lash');UPY=np.array([0,1.,0])
def turn(ax,a):
    x,y,z=ax;K=np.array([[0,-z,y],[z,0,-x],[-y,x,0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
FEET={'l':[ID['foot_l'],ID['ball_l']],'r':[ID['foot_r'],ID['ball_r']]};LIFT={}
for s in STATES:
    if s.startswith('sit'): LIFT[s]=0.;continue
    pts={k:C(f'{s}.{k}.p',-1,3).copy() for k in KEYS};nrm={k:C(f'{s}.{k}.n',-1,3).copy() for k in KEYS}
    if s.startswith('stand'):
        for sd,(f,b) in FEET.items():
            an=L_old[s][f,:3,3].copy();d=L_old[s][b,:3,3]-an;d[1]=0;d/=np.linalg.norm(d);ax=np.cross(UPY,d);wt={}
            for k in('body','toe','nail'):
                j=_C(k+'.j',-1,4).astype(int);w=_C(k+'.w',-1,4).astype('f8');w/=w.sum(1,keepdims=True);wt[k]=(w*np.isin(j,(f,b))).sum(1)
            def put(k,a): return pts[k]+wt[k][:,None]*((pts[k]-an)@turn(ax,a).T+an-pts[k])
            def gap(a):
                q=np.vstack([put(k,a)[wt[k]>.5] for k in('body','toe')]);t=(q-an)@d;return q[t<.02,1].min()-q[t>.08,1].min()
            lo,hi=-.2,.2;up=gap(lo)>gap(hi)
            for _ in range(50):
                m=(lo+hi)/2
                if (gap(m)>0)==up: lo=m
                else: hi=m
            for k in wt: p=put(k,m);nrm[k]+=wt[k][:,None]*(nrm[k]@turn(ax,m).T-nrm[k]);pts[k]=p
            for i in(f,b): L_old[s][i,:3,:3]=turn(ax,m)@L_old[s][i,:3,:3];L_old[s][i,:3,3]=turn(ax,m)@(L_old[s][i,:3,3]-an)+an
            if s=='stand1': print('foot',sd,'turned up by %.2f degrees'%abs(np.degrees(m)))
    LIFT[s]=-min(pts[k][:,1].min() for k in('body','toe'));L_old[s][1:,1,3]+=LIFT[s]
    for k in KEYS: OV[f'{s}.{k}.p']=pts[k]+UPY*LIFT[s];OV[f'{s}.{k}.n']=nrm[k]
print('set down by mm',{k:round(v*1000,2) for k,v in LIFT.items()});os.makedirs(out+'/target',exist_ok=True)
for s in STATES:
    for k in KEYS: C(f'{s}.{k}.p').astype('f8').tofile(f'{out}/target/{s}.{k}.p.raw')
S1=L_old['stand1'];Rs=rot(S1);
for f in(i for v in FEET.values() for i in v):                   # and flat in the resting pose too
    u=Ro[f]@Rs[f].T@UPY;c=np.cross(u,UPY);n_=np.linalg.norm(c)
    if n_>1e-9: Ro[f]=turn(c/n_,np.arctan2(n_,u@UPY))@Ro[f]
N=np.tile(np.eye(4),(nb,1,1));order=[]
def walk(i):
    order.append(i)
    for c in range(nb):
        if parent[c]==i: walk(c)
walk(ID['root']);assert len(order)==nb
for i in order:
    N[i,:3,:3]=Ro[i];p=parent[i]
    if p>=0: N[i,:3,3]=N[p,:3,3]+Ro[p]@Rs[p].T@(S1[i,:3,3]-S1[p,:3,3])
move=np.array([0,(S1[ID['foot_l'],1,3]+S1[ID['foot_r'],1,3])/2-N[ID['foot_l'],1,3],O[ID['thigh_l'],2,3]-N[ID['thigh_l'],2,3]])
for i in order[1:]: N[i,:3,3]+=move
for n in names:                                                  # left and right alike
    if n.endswith('_l'): a,b=ID[n],ID[n[:-1]+'r'];m=(N[a,:3,3]*[1,1,1]+N[b,:3,3]*[-1,1,1])/2;N[a,:3,3]=m;N[b,:3,3]=m*[-1,1,1]
# twist bones: they lie in the limb and only turn about it. (from, to, place on the limb, how much of the skin at t along the limb)
TW=[('upperarm','lowerarm',0.0,lambda t:1-sm(.05,.92,t)),('lowerarm','hand',.6,lambda t:sm(.08,.92,t)),('thigh','calf',0.0,lambda t:1-sm(.05,.92,t))]
bones=[(n,parent[i],N[i]) for i,n in enumerate(names)];twist={}
for a,b,at,_ in TW:
    for s in 'lr':
        i,j=ID[f'{a}_{s}'],ID[f'{b}_{s}'];M=N[i].copy();M[:3,3]=N[i,:3,3]*(1-at)+N[j,:3,3]*at;twist[f'{a}_{s}']=len(bones);bones.append((f'{a}_twist_01_{s}',i,M))
hang=[(ID[k],j) for k,j in twist.items()];N=np.array([b[2] for b in bones]);NI=np.linalg.inv(N);nb2=len(bones)
def posed(st):                                                   # the clean bones in one of her poses
    L=L_old[st];M=np.tile(np.eye(4),(nb2,1,1));R=rot(L)
    for i in order:
        M[i,:3,:3]=R[i];p=parent[i];M[i,:3,3]=L[i,:3,3] if p<=0 else M[p,:3,3]+M[p,:3,:3]@N[p,:3,:3].T@(N[i,:3,3]-N[p,:3,3])
    M[0]=N[0]                                                   # the root stays on the floor, the hips carry her
    for i,j in hang: M[j]=M[i]@NI[i]@N[j]
    return M
# the eyes: a bone in the middle of each ball, lying straight with the world, so Y looks left and right and X up and down
h_=ID['Head'];q=C('stand1.eye.p',-1,3);T_=N[h_]@np.linalg.inv(posed('stand1')[h_]);q=q@T_[:3,:3].T+T_[:3,3]
for sd,m in(('l',q[:,0]>0),('r',q[:,0]<=0)):
    e=q[m];w_=np.linalg.lstsq(np.c_[2*e,np.ones(len(e))],(e*e).sum(1),rcond=None)[0];c=w_[:3];rr=np.sqrt(w_[3]+c@c);d_=np.linalg.norm(e-c,axis=1);print('eye',sd,'middle',np.round(c,4),'radius mm %.2f, points %.2f to %.2f'%(rr*1000,d_.min()*1000,d_.max()*1000),'covers degrees',np.round(np.degrees(np.arccos(np.clip((e-c)[:,2]/d_,-1,1))).max()));M=np.eye(4);M[:3,3]=c;hang.append((h_,len(bones)));bones.append((f'eye_{sd}',h_,M))
N=np.array([b[2] for b in bones]);NI=np.linalg.inv(N);nb2=len(bones)
L={s:posed(s) for s in STATES};off=max(np.abs(L[s][:nb,:3,3]-L_old[s][:,:3,3]).max() for s in STATES);print('joints: clean skeleton against the game, all poses, worst mm %.3f'%(off*1000))
# ---- the parts
def split(j,w,p):                                                # part of a limb's weight goes to its twist bone; four bones a point at most
    n=len(j);W=np.zeros((n,nb2));np.add.at(W,(np.arange(n)[:,None],j),w)
    for a,b,_,f in TW:
        for s in 'lr':
            i,k=ID[f'{a}_{s}'],ID[f'{b}_{s}'];A,B=O[i,:3,3],O[k,:3,3];d=B-A;e=f(((p-A)@d)/(d@d));q=twist[f'{a}_{s}'];W[:,q]=W[:,i]*e;W[:,i]*=1-e
    J=np.argsort(-W,axis=1,kind='stable')[:,:4];V=np.take_along_axis(W,J,1);V[V<1e-3]=0;V/=V.sum(1,keepdims=True);J[V==0]=0;return J,V.astype('f4')
blend=lambda M,J,W:np.einsum('nk,nkab->nab',W,M[J])
def apply(A,p):return np.einsum('nab,nb->na',A[:,:3,:3],p)+A[:,:3,3]
rests={k:C(k+'.rest',-1,3) for k in('ear','eye','lash')};rests['body']=C('rest1',-1,3)
PARTS={}
for k in('body','ear','toe','nail','eye','lash'):
    j=C(k+'.j',-1,4).astype(int);w=C(k+'.w',-1,4).astype('f8');w/=w.sum(1,keepdims=True);Ao=blend(np.einsum('iab,ibc->iac',S1,I_old),j,w);old=rests.get(k)
    if old is None: q=C(f'stand1.{k}.p',-1,3);old=np.einsum('nab,nb->na',np.linalg.inv(Ao)[:,:3,:3],q-Ao[:,:3,3])
    J,W=split(j,w,old);A={s:blend(np.einsum('iab,ibc->iac',L[s],NI),J,W) for s in STATES};P={'J':J,'W':W,'A':A,'old':old,'ix':C(k+'.ix').astype('u4'),'uv':C(k+'.uv',-1,2) if k+'.uv' in meta['kinds'] else None}
    back=lambda s:np.einsum('nab,nb->na',np.linalg.inv(A[s])[:,:3,:3],C(f'{s}.{k}.p',-1,3)-A[s][:,:3,3]);backn=lambda s:unit(np.einsum('nab,nb->na',np.linalg.inv(A[s][:,:3,:3]),C(f'{s}.{k}.n',-1,3)))
    P['p']={s:back(s) for s in STATES};P['n']={s:backn(s) for s in STATES};P['jaw']=np.zeros_like(old)
    if k+'.jaw' in meta['kinds']: a=C(k+'.jaw',-1,2);P['jaw']=np.einsum('nab,nb->na',np.linalg.inv(A['stand1'][:,:3,:3])@Ao[:,:3,:3],a[:,:1]*np.array([[0,-.016,-.005]]));P['rim']=a[:,1]
    PARTS[k]=P
head=ID['Head'];Hm=NI[head]@np.linalg.inv(np.eye(4))
toRest=N[head]@np.linalg.inv(L['stand1'][head])@S1[head]@I_old[head]   # a point of the old resting head -> the new one
h3=lambda p:p@toRest[:3,:3].T+toRest[:3,3]
print('head, eyes, hands the same in all sizes? mm',{k:round(float(max(np.abs(PARTS[k]['p']['stand'+g]-PARTS[k]['p']['stand1']).max() for g in'03')*1000),3) for k in PARTS})
# ---- one skin: body, ears, toes, nails, eyelids (hidden behind the eye until she blinks), the dark of the mouth (hidden in the lips until it opens)
ATLAS=meta['size'];PATCH={'nail':(3240,90,64),'mouth':(3400,90,64),'lid':(2850,70,256)};mid=lambda k:[(PATCH[k][0]+PATCH[k][2]/2)/ATLAS,(PATCH[k][1]+PATCH[k][2]/2)/ATLAS]
eye=PARTS['eye'];side=lambda p:np.where(p[:,0]>0,0,1);cen=[];ER=eye['p']['stand1']
for s in(0,1): q=ER[side(ER)==s];c=(q.min(0)+q.max(0))/2;r=(q[:,0].max()-q[:,0].min())/2;c[2]=q[:,2].max()-r;cen.append(c)
cen=np.array(cen);lp=h3(C('lid.p',-1,3));ls=side(lp);lc=cen[ls];lh=lc+(lp-lc)*.45;ln=unit(C('lid.n',-1,3));dl=C('lid.dl',-1,2);q=PATCH['lid']
lid={'p':lh,'n':ln,'d':lp-lh,'s':ls,'ix':C('lid.ix').astype('u4'),'uv':np.c_[(q[0]+q[2]*np.clip(dl[:,0]/.05+.5,.02,.98))/ATLAS,(q[1]+q[2]*np.clip(.5-dl[:,1]/.05,.02,.98))/ATLAS]}
B=PARTS['body'];tri=B['ix'].reshape(-1,3);dark=tri[B['rim'][tri].mean(1)>.11];du,di=np.unique(dark,return_inverse=True);dark=di.reshape(-1,3)
SEG={};pos=0
for k,n in(('body',len(B['old'])),('ear',len(PARTS['ear']['old'])),('toe',len(PARTS['toe']['old'])),('nail',len(PARTS['nail']['old'])),('lid',len(lp)),('mouth',len(du))): SEG[k]=slice(pos,pos+n);pos+=n
nv=pos;J=np.zeros((nv,4),int);W=np.zeros((nv,4),'f4');UV=np.zeros((nv,2),'f4');P={s:np.zeros((nv,3)) for s in STATES};NN={s:np.zeros((nv,3)) for s in STATES};jaw=np.zeros((nv,3));IX=[]
for k in('body','ear','toe','nail'):
    q,g=PARTS[k],SEG[k];J[g]=q['J'];W[g]=q['W'];jaw[g]=q['jaw'];UV[g]=q['uv'] if q['uv'] is not None else mid('nail')
    for s in STATES:P[s][g]=q['p'][s];NN[s][g]=q['n'][s]
    IX.append(q['ix']+g.start)
g=SEG['lid'];J[g,0]=head;W[g,0]=1;UV[g]=lid['uv'];IX.append(lid['ix']+g.start);blink=np.zeros((2,nv,3))
for s in(0,1): blink[s,g]=lid['d']*(lid['s']==s)[:,None]
g=SEG['mouth'];J[g]=B['J'][du];W[g]=B['W'][du];UV[g]=mid('mouth');IX.append(dark.astype('u4').ravel()+g.start)
for s in STATES:
    a=SEG['lid'];P[s][a]=lid['p'];NN[s][a]=lid['n'];P[s][g]=B['p'][s][du]-B['n'][s][du]*.00015;NN[s][g]=B['n'][s][du]
jaw[g]=B['jaw'][du]+B['n']['stand1'][du]*.0006;IX=np.concatenate(IX).astype('u4');R0=P['stand1'];n0=NN['stand1']
A={s:blend(np.einsum('iab,ibc->iac',L[s],NI),J,W) for s in STATES}
# ---- shapes
SH={};Z=np.zeros((nv,3));add=lambda n,p,q=None:SH.__setitem__(n,(p,Z if q is None else q))
add('size_slim',P['stand0']-R0,NN['stand0']-n0);add('size_big',P['stand3']-R0,NN['stand3']-n0)
arm=np.zeros(nv)
for i,b in enumerate(bones):
    if any(b[0].startswith(x) for x in('upperarm','lowerarm','hand','index','middle','ring','pinky','thumb')): arm+=(W*(J==i)).sum(1)
wl=sm(-.03,.03,R0[:,0]);LR={'l':wl[:,None],'r':1-wl[:,None]};isarm=(arm>.05)[:,None];f2={g:meta['sit'+g]['f'][2] for g in'013'}
D={};zone=lambda d:{'arms':np.abs(d[arm>.05]).max()*1000,'legs and trunk below 1.1 m':np.abs(d[(arm<=.05)&(R0[:,1]<1.1)]).max()*1000,'above':np.abs(d[(arm<=.05)&(R0[:,1]>=1.1)]).max()*1000}
for g in'013':
    for s in('half','sit'): D[s+g]=(P[s+g]-P['stand'+g],NN[s+g]-NN['stand'+g])
print('correction on the chair, mm',{k:round(float(v),2) for k,v in zone(D['sit1'][0]).items()})
up=1-sm(1.06,1.13,R0[:,1:2]);HIP=lambda s,g:[d*np.where(isarm,0,np.where(np.abs(D[s+g][0]).max(1,keepdims=True)<2e-6,0,1)) for d in D[s+g]]
KN=1-sm(.60,.72,R0[:,1:2])                                       # 1 round the knee and below, 0 on the upper thigh: that part of the sitting shape follows the knee, not the hip
ELB=lambda g:[d*isarm/f2[g] for d in D['sit'+g]]
PART=lambda s,k:lambda g:[d*k for d in HIP(s,g)]
for nm,fn in(('fix_knee_half',PART('half',KN)),('fix_knee_sit',PART('sit',KN)),('fix_elbow',ELB)):
    d={g:fn(g) for g in'013'}
    for s in'lr':
        for g,x in(('1',''),('0','_slim'),('3','_big')): add(f'{nm}_{s}{x}',*[(d[g][i]-(0 if g=='1' else d['1'][i]))*LR[s] for i in(0,1)])
# the bend of the hip, for every pose: at the half and the whole angle of the chair and at 120 degrees. What the chair itself does to her is the rest
# of the approved sitting: fix_seat, which only a game can switch on, because only the game knows that she sits on something.
from hips import Hips,PULL,PULL1,KPULL
from scipy.spatial.transform import Rotation
def fwd(D_,ax=0):                                                # how far the left thigh is lifted forward (degrees), seen from the pelvis; ax=2: to the side
    a,b=ID['thigh_l'],ID['calf_l'];M=np.linalg.inv(D_[ID['pelvis']][:3,:3])@D_[a][:3,:3];u=unit(N[b,:3,3]-N[a,:3,3]);v=M@u;c=np.cross(u,v);n_=np.linalg.norm(c);return float(np.degrees(np.arctan2(n_,u@v))*(-c[0] if ax==0 else c[2])/max(n_,1e-12))
def fk(**rot):
    D_=[np.eye(4) for _ in bones]
    for i in sorted(range(nb2),key=lambda i:depth[i]):
        p_=pid[i];M=D_[p_].copy() if p_>=0 else np.eye(4);a=rot.get(bones[i][0])
        if a is not None: R_=turn((1,0,0),np.radians(a)) if np.isscalar(a) else turn((0,0,1),np.radians(a[1])) if len(a)==2 else Rotation.from_rotvec(a,degrees=True).as_matrix();c=N[i,:3,3];T_=np.eye(4);T_[:3,:3]=R_;T_[:3,3]=c-R_@c;M=M@T_
        D_[i]=M
    return np.array(D_)
pid=[b[1] for b in bones];depth=[0]*nb2
for i in range(nb2):
    k=i
    while pid[k]>=0:k=pid[k];depth[i]+=1
DM={s:np.einsum('iab,ibc->iac',L[s],NI) for s in STATES};F0=max(fwd(DM['stand'+g]) for g in'013');F1,F2=[np.mean([fwd(DM[p_+g]) for g in'013']) for p_ in('half','sit')];HA=(F1,F2,120.);KA=121.75;KM=100.;SA,BA=60.,30.;BB=10.;S0=max(abs(fwd(DM[s],2)) for s in STATES)
b_=SEG['body'];bt=IX.reshape(-1,3);bt=bt[(bt<b_.stop).all(1)];HP=Hips(R0[b_],bt,N[ID['thigh_l'],:3,3],N[ID['calf_l'],:3,3],arm[b_]>.01);Pz={g:HP.down((R0+(P['stand'+g]-R0))[b_]) for g in'013'};NC={g:HP.normals(Pz[g]) for g in'013'};nz={g:NN['stand'+g][b_] for g in'013'}
def back_rest(q,g,D_):                                           # points as they should lie -> what has to be added to the resting body, so that the bones bring it there
    A_=blend(D_,J[b_],W[b_]);inv=np.linalg.inv(A_);p_=np.einsum('nab,nb->na',inv[:,:3,:3],q[HP.g]-A_[:,:3,3])-Pz[g][HP.g];u,_,v=np.linalg.svd(A_[:,:3,:3]);nt=HP.normals(q)[HP.g]+np.einsum('nab,nb->na',u@v,nz[g]-NC[g][HP.g]);n_=unit(np.einsum('nab,nb->na',inv[:,:3,:3],unit(nt)))-nz[g]
    still=(np.abs(p_).max(1)<5e-6);p_[still]=0;n_[still]=0;o=(Z.copy(),Z.copy());o[0][b_]=p_;o[1][b_]=n_;return o
wm=sm(-.02,.02,R0[:,0])[:,None];HB={};KD={};KE={};SD={};BD={};BE={}
# Two poses need more than the sum of the simple shapes. OPEN: thighs up and knees apart (squat). The shape for a leg to the side must not come on top of
# the bend there (that made corners between the legs), so it fades as the thigh comes up and fix_hip_open takes its place. ONE: one thigh up, the other
# down (kick). The turns below are those of the squat and the kick in the test room, seen from the pelvis.
flip=lambda v:[v[0],-v[1],-v[2]]
SQ=dict(thigh_l=[-117.29,12.56,19.82],thigh_twist_01_l=[-111.33,-.74,40.5]);KI=dict(thigh_l=[-98.14,1.83,1.64],thigh_twist_01_l=[-98.08,-.07,3.75]);KS=dict(thigh_r=[8.78,-26.18,-4.92],thigh_twist_01_r=[9.47,.04,-2.3]);other_=lambda d:{k[:-1]+('r' if k[-1]=='l' else 'l'):flip(v) for k,v in d.items()}
def world(d):                                                    # both bones are given against the pelvis; the twist bone hangs on the thigh
    o={}
    for k,v in d.items():
        R_=Rotation.from_rotvec(v,degrees=True)
        if 'twist' in k:R_=Rotation.from_rotvec(d['thigh_'+k[-1]],degrees=True).inv()*R_
        o[k]=R_.as_rotvec(degrees=True)
    return fk(**o)
DSQ,DKL,DKR=world({**SQ,**other_(SQ)}),world({**KI,**KS}),world({**other_(KI),**other_(KS)});FQ,SQ_,FK_=fwd(DSQ),fwd(DSQ,2),fwd(DKL);sq_=(SQ_-S0-.5)/(SA-S0-.5);bendw=lambda f,g,s_:[a*(1-k)+b*k for a,b in zip(HB[HA[1],g][s_],HB[HA[2],g][s_]) for k in[(f-F2)/(120-F2)]]
def mend(D_,g,base,mask,sd=0):                                        # base: what the shapes add already; the points of mask are laid like cloth in the pose itself
    A_=blend(D_,J[b_],W[b_]);q=HP.down(apply(A_,Pz[g][HP.g]+base[0][b_]));q1=HP.settle(q,[mask]+[mask|HP.crease_at(sd,w) for w in(.035,.05)],PULL1,sd=sd);mask=HP.last;full=back_rest(q1,g,D_);m_=mask.copy()
    for _ in range(2):m_[np.unique(HP.t[m_[HP.t].any(1)])]=True
    o=[]
    for f_,c_,k_ in zip(full,base,(mask,m_)):e_=Z.copy();e_[b_]=np.where(k_[HP.g][:,None],f_[b_]-c_[b_],0);o.append(e_)
    return o
OPEN={};ONE={}
def one_size(g):
    for a in HA:
        o1,o3=back_rest(HP.bend(Pz[g],a,0),g,fk(thigh_l=-a)),back_rest(HP.bend(Pz[g],0,a),g,fk(thigh_r=-a));o2=back_rest(HP.bend(Pz[g],a,a),g,fk(thigh_l=-a,thigh_r=-a));m_=[z-x-y for x,y,z in zip(o1,o3,o2)]   # what both together need more is shared out between the two
        HB[a,g]={'l':[x+wm*m for x,m in zip(o1,m_)],'r':[y+(1-wm)*m for y,m in zip(o3,m_)]}
    SD[g]={s:back_rest(HP.other(Pz[g],sd,'side',SA),g,fk(**{'thigh_'+s:(0,SA*sd)})) for s,sd in(('l',1),('r',-1))};BD[g],BE[g]=[{s:back_rest(HP.other(Pz[g],sd,'back',b),g,fk(**{'thigh_'+s:b})) for s,sd in(('l',1),('r',-1))} for b in(BA,BB)]
    KD[g]={s:back_rest(HP.knee(Pz[g],KA,sd),g,fk(**{'calf_'+s:KA})) for s,sd in(('l',1),('r',-1))}
    KE[g]={s:back_rest(HP.knee(Pz[g],KM,sd),g,fk(**{'calf_'+s:KM})) for s,sd in(('l',1),('r',-1))}
    raw=lambda q,D_:back_rest(q,g,D_)[0]                         # OPEN starts from the approved squat, as it was before the cloth: its seat and its outer line stay
    def rawbend(a):
        return raw(HP.bend(Pz[g],a,a,True),fk(thigh_l=-a,thigh_r=-a))   # both legs together
    k_=(FQ-F2)/(120-F2);ap=rawbend(HA[1])*(1-k_)+rawbend(HA[2])*k_+sq_*sum(raw(HP.other(Pz[g],sd,'side',SA,True),fk(**{'thigh_'+s:(0,SA*sd)})) for s,sd in(('l',1),('r',-1)))
    q1=HP.puff(HP.down(apply(blend(DSQ,J[b_],W[b_]),Pz[g][HP.g]+ap[b_])),HP.squat(),300);full=back_rest(q1,g,DSQ);e_=[]
    for i in(0,1):
        v=full[i]-sum(bendw(FQ,g,s)[i] for s in'lr');v[np.abs(v).max(1)<(5e-6 if i==0 else 2e-3)]=0;e_.append(v)
    OPEN[g]={'l':[wm*x for x in e_],'r':[(1-wm)*x for x in e_]};ONE[g]={}
    for s,o_,D_,sd in(('l','r',DKL,1),('r','l',DKR,-1)):ONE[g][s]=mend(D_,g,[x+np.interp(-fwd(DKR),[0,BB,BA],[0,1,0])*y+np.interp(-fwd(DKR),[BB,BA],[0,1])*v for x,y,v in zip(bendw(FK_,g,s),BE[g][o_],BD[g][o_])],HP.between(sd),sd)
    return {a:HB[a,g] for a in HA},SD[g],BD[g],BE[g],KD[g],KE[g],OPEN[g],ONE[g]
import multiprocessing
with multiprocessing.get_context('fork').Pool(3) as pool_:                # the three sizes at the same time
    for g,(h_,*q_) in zip('013',pool_.map(one_size,'013')):
        for a in HA:HB[a,g]=h_[a]
        for d_,v_ in zip((SD,BD,BE,KD,KE,OPEN,ONE),q_):d_[g]=v_
# ---- the shoulders (shoulders.py): the collarbone goes with the arm, and in key directions of the arm the skin between body and arm is laid smooth
import shoulders as SM
c_=N[ID['spine_03'],:3,:3];CH=DM['stand1'][ID['spine_03']][:3,:3];roll=[Rotation.from_matrix(CH.T@DM['stand1'][ID['clavicle_'+s]][:3,:3]).as_rotvec(degrees=True) for s in'lr'];ROLL=(roll[0]+roll[1]*[1,-1,-1])/2;print('collarbone when she stands: turned by',np.round(roll,2).tolist())   # how the collarbone lies when she stands: the rule adds to that
BONE=N[ID['lowerarm_l'],:3,3]-N[ID['upperarm_l'],:3,3];SHO=SM.Shoulders(HP)
def armshape(a):
    n,s,g=a;(l_,p_),_,_,fill=SM.KEYS[n];sd=1 if s=='l' else -1;c,u=SM.turns(BONE,l_,p_,sd,ROLL);D_=fk(**{'clavicle_'+s:c,'upperarm_'+s:u});q=HP.down(apply(blend(D_,J[b_],W[b_]),Pz[g][HP.g]));return [v.astype('f4') for v in back_rest(SHO.lay(q,sd,fill,(SM.WIDE_BIG if n=='front90' and g=='3' else SM.WIDE) if l_>=90 or p_<0 else None),g,D_)]
with multiprocessing.get_context('fork').Pool(4) as pool_:                # slim needs none of its own: the difference is under the skin's own folds
    k_=[(n,s,g) for n in SM.KEYS for s in'lr' for g in'13'];ARM=dict(zip(k_,pool_.map(armshape,k_,chunksize=1)))
for n in SM.KEYS:
    for s in'lr':add(f'fix_arm_{n}_{s}',*ARM[n,s,'1']);add(f'fix_arm_{n}_{s}_big',*[u-v for u,v in zip(ARM[n,s,'3'],ARM[n,s,'1'])])
# the upper arm turned about its own length: between bone and twist bone the skin would draw together like a sweet's wrapper. This gives the thickness back
for s in'lr':
    i,k=ID['upperarm_'+s],twist['upperarm_'+s];wi=(W*(J==i)).sum(1);wk=(W*(J==k)).sum(1);t_=wi+wk;f_=wi/np.maximum(t_,1e-6);c=N[i,:3,3];u=unit(N[ID['lowerarm_'+s],:3,3]-c);r_=R0-c;r_=r_-(r_@u)[:,None]*u;r_[np.linalg.norm(r_,axis=1)>.09]=0;add('fix_arm_twist_'+s,r_*((1/np.sqrt(1-2*f_*(1-f_))-1)*t_*(t_>.02))[:,None])
def sized(nm,fn):
    for s in'lr':
        d={g:fn(s,g) for g in'013'}
        for g,x in(('1',''),('0','_slim'),('3','_big')): add(f'{nm}_{s}{x}',*[d[g][i]-(0 if g=='1' else d['1'][i]) for i in(0,1)])
for a,n_ in zip(HA,('40','80','120')): sized('fix_hip_bend'+n_,lambda s,g:HB[a,g][s])
sized('fix_seat',lambda s,g:[a*LR[s]-b for a,b in zip(PART('sit',1-KN)(g),HB[F2,g][s])]);sized('fix_hip_side',lambda s,g:SD[g][s]);sized('fix_hip_back10',lambda s,g:BE[g][s]);sized('fix_hip_back',lambda s,g:BD[g][s]);sized('fix_hip_open',lambda s,g:OPEN[g][s]);sized('fix_hip_one',lambda s,g:ONE[g][s]);sized('fix_knee_mid',lambda s,g:KE[g][s]);sized('fix_knee_deep',lambda s,g:KD[g][s])
print('squat: forward %.1f, open %.1f; kick: forward %.1f'%(FQ,SQ_,FK_));print('hip keys, degrees forward: %.1f %.1f %.1f %.0f'%(F0,*HA),'the seat takes away, worst mm %.1f'%(np.linalg.norm(SH['fix_seat_l'][0],axis=1).max()*1000))
add('jaw_open',jaw);add('blink_l',blink[0]);add('blink_r',blink[1])
la=PARTS['lash'];lr=la['p']['stand1'];ls=side(lr);hide=(cen[ls]-lr)*.5*(np.abs(la['uv'][:,1]-.575)>.12)[:,None];LSH={'blink_l':(hide*(ls==0)[:,None],np.zeros_like(hide)),'blink_r':(hide*(ls==1)[:,None],np.zeros_like(hide))}
# ---- which joint turns on which shape
def bend(st,a,b,base):                                           # how far limb a->b is bent away from its resting line, seen from its parent bone, in degrees
    M=L[st];i,j=ID[a],ID[b];o=parent[i];v=M[o,:3,:3].T@(M[j,:3,3]-M[i,:3,3]);u=N[o,:3,:3].T@(N[j,:3,3]-N[i,:3,3]);return float(np.degrees(np.arccos(np.clip(v@u/np.linalg.norm(v)/np.linalg.norm(u),-1,1))))
ang={s:{k:(bend(s,*v,0)) for k,v in dict(thigh_l=('thigh_l','calf_l'),thigh_r=('thigh_r','calf_r'),lowerarm_l=('lowerarm_l','hand_l'),lowerarm_r=('lowerarm_r','hand_r'),calf_l=('calf_l','foot_l'),calf_r=('calf_r','foot_r')).items()} for s in STATES}
print('angles',{s:{k:round(v,1) for k,v in a.items()} for s,a in ang.items()})
line=lambda deg:(np.radians(deg)-.15)/1.05;e0=max(ang['stand'+g]['lowerarm_'+s] for g in'013' for s in'lr');h0=max(ang['stand'+g]['thigh_'+s] for g in'013' for s in'lr');h1=np.mean([ang['half'+g]['thigh_'+s] for g in'013' for s in'lr']);h2=np.mean([ang['sit'+g]['thigh_'+s] for g in'013' for s in'lr'])
k0=max(ang['stand'+g]['calf_'+s] for g in'013' for s in'lr');k1,k2=[np.mean([ang[p+g]['calf_'+s] for g in'013' for s in'lr']) for p in('half','sit')]
DR=[]
for s in'lr':
    DR+=[{'shape':f'fix_knee_half_{s}','bone':f'calf_{s}','keys':[[round(k0,1),0],[round(k1,1),1],[round(k2,1),0]]},{'shape':f'fix_knee_sit_{s}','bone':f'calf_{s}','keys':[[round(k1,1),0],[round(k2,1),1],[KM,0]]},{'shape':f'fix_knee_deep_{s}','bone':f'calf_{s}','keys':[[KM,0],[KA,1]]},{'shape':f'fix_knee_mid_{s}','bone':f'calf_{s}','keys':[[round(k2,1),0],[KM,1],[KA,0]]}]
    HD=lambda n,k,**e:{'shape':f'fix_{n}_{s}','bone':f'thigh_{s}','angle':'forward','keys':[[round(float(x),1),y] for x,y in k],**e}
    DR+=[HD('hip_bend40',[(F0,0),(F1,1),(F2,0)]),HD('hip_bend80',[(F1,0),(F2,1),(120,0)]),HD('hip_bend120',[(F2,0),(120,1)]),HD('seat',[(F1,0),(F2,1)],switch='seated'),{'shape':f'fix_hip_side_{s}','bone':f'thigh_{s}','angle':'sideways','keys':[[round(S0+.5,1),0],[SA,1]],'also':[{'bone':f'thigh_{s}','angle':'forward','keys':[[round(F1,1),1],[round(FQ,1),0]]}]},{'shape':f'fix_hip_open_{s}','bone':f'thigh_{s}','angle':'sideways','keys':[[round(S0+.5,1),0],[round(SQ_,1),1]],'also':[{'bone':f'thigh_{s}','angle':'forward','keys':[[round(F1,1),0],[round(FQ,1),1]]}]},{'shape':f'fix_hip_one_{s}','bone':f'thigh_{s}','angle':'forward','keys':[[round(F1,1),0],[round(FK_,1),1]],'also':[{'bone':'thigh_'+('r' if s=='l' else 'l'),'angle':'forward','keys':[[0,1],[40,0]]}]},{'shape':f'fix_hip_back_{s}','bone':f'thigh_{s}','angle':'forward','keys':[[-BA,1],[-BB,0]]},{'shape':f'fix_hip_back10_{s}','bone':f'thigh_{s}','angle':'forward','keys':[[-BA,0],[-BB,1],[0,0]]},{'shape':f'fix_elbow_{s}','bone':f'lowerarm_{s}','keys':[[round(e0,1),0],[round(e0+12,1),round(float(line(e0+12)),3)],[round(float(np.degrees(1.2)),1),1],[round(float(np.degrees(1.305)),1),1.1]]}]
for s in'lr':
    for n,(_,l_,p_,_) in SM.KEYS.items():DR.append({'shape':f'fix_arm_{n}_{s}','bone':f'upperarm_{s}','angle':'lift','keys':l_,**({'also':[{'bone':f'upperarm_{s}','angle':'plane','keys':p_}]} if p_ else {})})
    DR.append({'shape':f'fix_arm_twist_{s}','bone':f'upperarm_{s}','angle':'twist','keys':SM.TWIST})
drivers={'about':'The angle is how far the bone has bent away from its resting line (degrees), seen from the bone above it. Between two keys the strength goes in a straight line; outside the keys it stays at the last one. Where it says angle: forward, only the part of the bend that lifts the thigh to the front counts: take the shortest turn from the resting line of the bone to its line now, in the space of the pelvis, and of that turn (axis times degrees) the part about forward_axis; to the side it is 0, to the back it is less than 0. angle: sideways is the part about sideways_axis, away from the other leg (for a bone ending in _r take minus that part). Where it says also: work out each line of it in the same way and multiply all the strengths. Where it says switch: seated, multiply the strength by the number of that name under switches. A shape X also has X_slim and X_big: strength of X_slim = strength of X times size_slim, X_big likewise (the fix_arm shapes have only X_big). angle: lift and angle: plane say where the upper arm points, see arm_axes; angle: twist is the turn of the upper arm about its own length against its resting place on the collarbone, + or -.','switches':{'seated':'0 = she touches no seat (stand, squat, kick, walk), 1 = she sits on something. The game sets it, no angle can know it. Go from 0 to 1 while she sits down.'},'forward_axis':{'bone':'pelvis','axis':[round(float(v),6) for v in N[ID['pelvis'],:3,:3].T@np.array([-1.,0,0])]},'sideways_axis':{'bone':'pelvis','axis':[round(float(v),6) for v in N[ID['pelvis'],:3,:3].T@np.array([0,0,1.])]},'correctives':DR,
 "arm_axes":{'bone':'spine_03','out_l':[round(float(v),6) for v in c_.T@[1,0,0]],'out_r':[round(float(v),6) for v in c_.T@[-1,0,0]],'up':[round(float(v),6) for v in c_.T@[0,1,0]],'front':[round(float(v),6) for v in c_.T@[0,0,1]],'about':'Take the line from shoulder joint to elbow in the space of spine_03. x = its part along out_l (out_r for the right arm), y along up, z along front. lift = arccos(-y / length): 0 the arm hangs, 90 level, 180 straight up. plane = atan2(z, x): 0 to the side, 90 to the front, more = across the chest, less than 0 = to the back; below -160 add 360.'},
 'collarbone':{'about':'Do this before the arm is set. The collarbone and the shoulder blade (its skin hangs on the same bone) go with the arm: work out lift and plane of the direction in which the upper arm shall point. raise = value of raise at lift; reach = value of reach at plane times value of reach_fade at lift (degrees, straight lines between the keys). Turn clavicle_l and clavicle_r from the way they lie when she stands (Pose_Stand), in the space of spine_03: first by reach about the line up, so that the outer end goes to the front, then by raise about the line front, so that the outer end goes up. After that point the upper arm to where it shall point. Up to a lift of 20 degrees nothing moves.','bones':['clavicle_l','clavicle_r'],'raise':SM.RAISE,'reach':SM.FORWARD,'reach_fade':SM.FADE},
 'twist':[{'bone':f'{a}_twist_01_{s}','rule':r.replace('_s','_'+s)} for a,r in(('upperarm','turn about its own length by minus the twist of upperarm_s (so the shoulder does not wring)'),('lowerarm','turn about its own length by the full twist of hand_s (so the wrist does not wring)'),('thigh','turn about its own length by minus the twist of thigh_s')) for s in'lr'],'face':{'jaw_open':'0 shut, 1 open','blink_l':'0 open, 1 closed: switch it, do not stop half way','blink_r':'as blink_l'},'eyes':{'eye_l':'turn about Y: + looks to her left, - to her right, up to 30 degrees; about X: + down, - up, up to 20','eye_r':'the same turn as eye_l'},'size':{'size_slim':'1 = slimmest','size_big':'1 = biggest','both 0':'normal'}}
json.dump(drivers,open(out+'/drivers.json','w'),indent=1)
def strength(d,x):
    k=d['keys'];return float(np.interp(x,[a[0] for a in k],[a[1] for a in k]))
order_sh=list(SH);WGT={}
for s in STATES:
    w=dict.fromkeys(order_sh,0.0);g=s[-1];size={'0':'_slim','3':'_big'}.get(g)
    if size: w['size'+size]=1.0
    if not s.startswith('stand'):
        for x in'lr':
            w[('fix_hip_bend80_' if s.startswith('sit') else 'fix_hip_bend40_')+x]=w['fix_seat_'+x]=w[('fix_knee_sit_' if s.startswith('sit') else 'fix_knee_half_')+x]=1.0;w['fix_seat_'+x]=float(s.startswith('sit'));w['fix_elbow_'+x]=f2[g]
            for n in('fix_hip_bend40_','fix_hip_bend80_','fix_seat_','fix_knee_sit_','fix_knee_half_','fix_elbow_'):
                if size: w[n+x+size]=w[n+x]
    WGT[s]=w
    q=R0+sum(w[k]*SH[k][0] for k in order_sh if w[k]);e=apply(A[s],q)-np.concatenate([C(f'{s}.{k}.p',-1,3) for k in('body','ear','toe','nail')]+[apply(A[s],q)[SEG['lid'].start:]]);dv={d['shape']:strength(d,fwd(DM[s],2 if d['angle']=='sideways' else 0) if 'angle' in d else ang[s][d['bone']])*(s.startswith('sit') if 'switch' in d else 1)*np.prod([np.interp(fwd(DM[s],2 if e_['angle']=='sideways' else 0),*zip(*e_['keys'])) for e_ in d.get('also',[])]) for d in DR if 'fix_arm' not in d['shape']};print(s,'worst distance to the game, mm %.4f'%(np.linalg.norm(e,axis=1).max()*1000),' by the drivers:',{k:round(v,2) for k,v in dv.items() if k.endswith('_l')})
    if s.startswith('half'):
        for k in('body','ear','toe','nail'): e_=e[SEG[k]];(C(f'{s}.{k}.p',-1,3)+e_).astype('f8').tofile(f'{out}/target/{s}.{k}.p.raw')
seam=0
from scipy.spatial import cKDTree
b=SEG['body'];bo=B['old'];pr=cKDTree(bo).query_pairs(1e-7,output_type='ndarray');print('seams: points that lie on each other stay together, worst mm %.5f'%(max(np.abs(P[s][pr[:,0]]-P[s][pr[:,1]]).max() for s in STATES)*1000))
np.savez(out+'/work.npz',R0=R0,n0=n0,UV=UV,IX=IX,J=J,W=W,sh=np.array(order_sh),SP=np.array([SH[k][0] for k in order_sh],'f4'),SN=np.array([SH[k][1] for k in order_sh],'f4'),N=N,ep=eye['p']['stand1'],en=eye['n']['stand1'],eu=eye['uv'],ei=eye['ix'],lp=lr,ln=la['n']['stand1'],lu=la['uv'],li=la['ix'],lb=np.array([LSH['blink_l'][0],LSH['blink_r'][0]],'f4'),seg=np.array([[k,v.start,v.stop] for k,v in SEG.items()]),head=head,lift=LIFT['stand1'],ej=np.where(eye['p']['stand1'][:,0]>0,len(bones)-2,len(bones)-1),L=np.array([L[s] for s in STATES]),st=np.array(STATES))
json.dump({'bones':[[b[0],b[1]] for b in bones],'weights':WGT},open(out+'/work.json','w'))
print('body',nv,'points',len(IX)//3,'triangles; eyes',len(eye['ix'])//3,'lashes',len(la['ix'])//3)
i=ID;print('leg cm: thigh %.1f shin %.1f; direction thigh %s shin %s'%(np.linalg.norm(N[i['calf_l'],:3,3]-N[i['thigh_l'],:3,3])*100,np.linalg.norm(N[i['foot_l'],:3,3]-N[i['calf_l'],:3,3])*100,np.round(unit(N[i['calf_l'],:3,3]-N[i['thigh_l'],:3,3]),3),np.round(unit(N[i['foot_l'],:3,3]-N[i['calf_l'],:3,3]),3)))
print({n:np.round(N[i[n],:3,3]*100,1).tolist() for n in('pelvis','thigh_l','calf_l','foot_l','ball_l','neck_01','Head','upperarm_l','hand_l')})
