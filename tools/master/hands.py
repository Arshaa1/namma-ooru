# python hands.py <work folder> : after build.py. Takes the old hands off at the wrist and puts on the new ones (hand/hand.npz, right hand; the left is its mirror).
# The skin above the wrist keeps its place in the approved standing and sitting. Writes work.npz, work.json, drivers.json again and hands.npz (the mesh "Hands").
import sys,json,os,shutil,numpy as np
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation as Ro
import scipy.sparse as sp,scipy.sparse.linalg
out=sys.argv[1];H=os.path.join(os.path.dirname(os.path.abspath(__file__)),'hand')
for f in('work.npz','work.json','drivers.json'):
    if not os.path.exists(f'{out}/body_{f}'):shutil.copy(f'{out}/{f}',f'{out}/body_{f}')
w=dict(np.load(out+'/body_work.npz'));wj=json.load(open(out+'/body_work.json'));drv=json.load(open(out+'/body_drivers.json'));D=np.load(H+'/hand.npz');POSE=json.load(open(H+'/poses.json'));SI=json.load(open(H+'/strength.json'))
unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12);sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));MX=np.array([-1.,1,1])
bn=[b[0] for b in wj['bones']];par=[b[1] for b in wj['bones']];bi={n:i for i,n in enumerate(bn)};nb=len(bn);R0,n0,J,W=w['R0'].copy(),w['n0'].copy(),w['J'],w['W'].astype('f8');N=w['N'].copy();L=w['L'].copy();sh=[str(s) for s in w['sh']];SP=w['SP'];SN=w['SN'];ST=[str(s) for s in w['st']];SEG={str(k):(int(a),int(b)) for k,a,b in w['seg']};IX=w['IX'].reshape(-1,3).astype(int);nR=len(R0)
FN=('index','middle','ring','pinky','thumb');BO=['hand']+[f'{n}_0{a}' for n in FN for a in(1,2,3)]+['lowerarm_twist_01'];SD=('r','l')
CUT=.6990;IB=np.zeros(nR,bool);IB[:SEG['body'][1]]=True
def finer(lo=.605):                                              # the last 8 cm of the forearm had 16 points round and 3 cm between them, so every bend showed corners: each long edge there gets a point in its middle. Nothing is taken away; the triangles at the cut stay as they are
    global R0,n0,J,W,SP,SN,IX,IB,nR
    x=np.abs(R0[:,0]);up=R0[:,1]>1.2;gk=np.unique(R0.round(6),axis=0,return_inverse=True)[1].ravel();ed=np.stack([IX,np.roll(IX,-1,1)],-1);key=np.sort(gk[ed],-1);key=key[...,0]*(gk.max()+1)+key[...,1]
    ok=IB[IX].all(1)&up[IX].all(1);cr=ok&(x[IX].max(1)>=CUT-1e-6);good=ok[:,None]&((x[ed]>lo)&(x[ed]<CUT-1e-4)).all(-1)&(np.linalg.norm(R0[ed[...,0]]-R0[ed[...,1]],axis=-1)>.006);good&=~np.isin(key,key[cr])
    c={};new=[]
    def mid_(a,b):
        k=(min(a,b),max(a,b))
        if k not in c:c[k]=nR+len(new);new.append(k)
        return c[k]
    o=[]
    for t,g in zip(IX,good):
        if not g.any():o.append(tuple(t));continue
        k=int(g.sum());a=[int(v) for v in t]
        if k==3:m=[mid_(a[i],a[(i+1)%3]) for i in range(3)];o+=[(a[0],m[0],m[2]),(m[0],a[1],m[1]),(m[2],m[1],a[2]),tuple(m)]
        elif k==1:i=int(np.argmax(g));p,q,e=a[i],a[(i+1)%3],a[(i+2)%3];m=mid_(p,q);o+=[(p,m,e),(m,q,e)]
        else:i=int(np.argmin(g));p,q,e=a[i],a[(i+1)%3],a[(i+2)%3];m,n=mid_(q,e),mid_(e,p);o+=[(m,e,n),(p,q,m),(p,m,n)]
    a,b=np.array(new).T;av=lambda v:np.concatenate([v,(v[a]+v[b])/2]);Z=dense(J,W,nR);Z=(Z[a]+Z[b])/2;j=np.argsort(-Z,1,kind='stable')[:,:4];v=np.take_along_axis(Z,j,1);v[v<2e-3]=0;v/=v.sum(1,keepdims=True);n1=len(IX)
    J=np.vstack([J,np.where(v>0,j,0)]);W=np.vstack([W,v]);R0=av(R0);n0=np.vstack([n0,unit(n0[a]+n0[b])]);w['UV']=av(w['UV']);SP=np.stack([av(q) for q in SP]);SN=np.stack([av(q) for q in SN]);IX=np.array(o);IB=np.r_[IB,np.ones(len(a),bool)];nR=len(R0);print('finer forearm: points +%d, triangles +%d'%(len(a),len(IX)-n1))
dense=lambda J,W,n:(lambda Z:(np.add.at(Z,(np.arange(n)[:,None],J),W),Z)[1])(np.zeros((n,nb)))
def four(Z):
    o=np.argsort(-Z,1,kind='stable')[:,:4];v=np.take_along_axis(Z,o,1);v[v<2e-3]=0;v/=v.sum(1,keepdims=True);return np.where(v>0,o,0),v
finer();WD=dense(J,W,nR);NI0=np.linalg.inv(N);skin=lambda Z,M:np.einsum('nb,bij->nij',Z,M);ap=lambda A,p:np.einsum('nij,nj->ni',A[:,:3,:3],p)+A[:,:3,3];apn=lambda A,p:np.einsum('nij,nj->ni',A[:,:3,:3],p);inv=np.linalg.inv
WJ=.7006;share=lambda x:sm(WJ-.052,WJ+.052,np.abs(x))             # how much a point goes with the hand when the wrist bends: half at the joint, all of it 5 cm on
# ---------------------------------------------------------------- the cut through the wrist, both sides
def knife(V,T,f):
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
    return np.array(new),np.array(o_)
ex={};kp=[];cut=np.zeros(len(IX),bool);base=nR;ring={}
for s,g in zip(SD,(-1,1)):
    arm=(g*R0[:,0]>.3)&(R0[:,1]>1.2);t=IB[IX].all(1)&arm[IX].all(1);new,keep=knife(R0,IX[t],CUT-g*R0[:,0]);keep=np.where(keep>=nR,keep-nR+base,keep);ring[s]=np.arange(base,base+len(new));base+=len(new);ex[s]=new;kp.append(keep);cut|=t
nails=(IX>=SEG['nail'][0]).all(1)&(IX<SEG['nail'][1]).all(1)&(np.abs(R0[IX][:,:,0])>.6).all(1);cut|=nails
IX2=np.vstack([IX[~cut]]+kp).astype('u4');nw=np.vstack([ex['r'],ex['l']]);ia,ib,it=nw[:,0].astype(int),nw[:,1].astype(int),nw[:,2:]
grow=lambda a:np.concatenate([a,a[ia]*(1-it)+a[ib]*it])
print('ring points',{s:len(ring[s]) for s in SD},'triangles',len(IX),'->',len(IX2))
# ---------------------------------------------------------------- weights of the forearm: no finger or thumb pulls at it any more (that was the dark mark), the bend of the wrist is shared softly
nT=nR+len(nw);R0x,n0x,WDx=grow(R0),unit(grow(n0)),grow(WD);WN=WDx.copy();arms={};used_=np.zeros(nT,bool);used_[np.unique(IX2)]=True
for s,g in zip(SD,(-1,1)):
    hb=[i for i,b in enumerate(bn) if b.endswith('_'+s) and b.split('_')[0] in FN+('hand',)];tw,lo=bi['lowerarm_twist_01_'+s],bi['lowerarm_'+s];m=np.zeros(nT,bool);m[:nR]=IB;m[nR:]=True;m&=used_;m&=(g*R0x[:,0]>.6)&(R0x[:,1]>1.2);arms[s]=m;h=share(R0x[m,0]);a=WDx[m][:,lo];t=WDx[m][:,tw];q=np.where(a+t>1e-6,a/np.maximum(a+t,1e-6),0);Z=WN[m];Z[:]=0;Z[:,hb[[bn[i] for i in hb].index('hand_'+s)]]=h;Z[:,lo]=(1-h)*q;Z[:,tw]=(1-h)*(1-q);WN[m]=Z
Jn,Wn=four(WN);am=arms['r']|arms['l'];Jn[:nR][~am[:nR]]=J[~am[:nR]];Wn[:nR][~am[:nR]]=W[~am[:nR]];WN=dense(Jn,Wn,nT)
row=lambda A:np.vstack([A,A[ia]*(1-it)+A[ib]*it]).astype('f8')
S={k:[row(SP[i]),row(SN[i])] for i,k in enumerate(sh)};wt=wj['weights']
def state(s,Z,NI,P,n,S_):
    M=np.einsum('iab,ibc->iac',L0[s],NI);A=skin(Z,M);q=P+sum(wt[s][k]*S_[k][0] for k in S_ if wt[s].get(k));m=n+sum(wt[s][k]*S_[k][1] for k in S_ if wt[s].get(k));return ap(A,q),apn(A,m)
L0={s:L[i] for i,s in enumerate(ST)};i_=np.nonzero(am)[0];Sa={k:[v[0][i_],v[1][i_]] for k,v in S.items()}
goal={s:state(s,WDx[i_],NI0,R0x[i_],n0x[i_],Sa) for s in ST}
def undo(s,p,n):
    A=inv(skin(WN[i_],np.einsum('iab,ibc->iac',L0[s],NI0)));return ap(A,p),apn(A,n)
b1=undo('stand1',*goal['stand1']);Rn,nn=b1[0],unit(b1[1]);print('forearm: resting shape moves, mm %.2f'%(np.linalg.norm(Rn-R0x[i_],axis=1).max()*1000))
big,slim='stand3','stand0'
for k,s in(('size_slim',slim),('size_big',big)):
    a=undo(s,*goal[s]);S[k][0][i_]=Sa[k][0]=a[0]-Rn;S[k][1][i_]=Sa[k][1]=unit(a[1])-nn
R0x[i_]=Rn;n0x[i_]=nn
for g,ext in(('1',''),('0','_slim'),('3','_big')):               # what the sitting still lacks goes into fix_seat, which is on only there
    s='sit'+g;a=undo(s,*goal[s]);cur=[Rn+sum(wt[s][k]*Sa[k][0] for k in Sa if wt[s].get(k)),nn+sum(wt[s][k]*Sa[k][1] for k in Sa if wt[s].get(k))];e=[a[0]-cur[0],unit(a[1])-unit(cur[1])]
    for sd,gg in(('l',1),('r',-1)):
        m=(gg*Rn[:,0]>0)[:,None];k='fix_seat_'+sd+ext
        for q in(0,1):S[k][q][i_]+=e[q]*m;Sa[k][q]=S[k][q][i_]
    print(s,'put back, worst mm %.2f'%(np.linalg.norm(e[0],axis=1).max()*1000))
for s in ST:
    p=state(s,WN[i_],NI0,Rn,nn,Sa);print('above the wrist',s,'now away from the approved place, mm %.4f, normal %.4f'%(np.linalg.norm(p[0]-goal[s][0],axis=1).max()*1000,np.linalg.norm(unit(p[1])-unit(goal[s][1]),axis=1).max()))
# ---------------------------------------------------------------- the new hands
P,T,WH,UV=D['P'].astype('f8'),D['T'].astype(int),D['W'].astype('f8'),D['UV'];nh=len(P)
def iron(P,T,c,r,n):                                             # one small crease in the palm, sharper than 90 degrees: smoothed where it is, nothing else moves
    _,f,i=np.unique(P.round(6),axis=0,return_index=True,return_inverse=True);i=i.ravel();X=P[f].copy();t=i[T];e=np.unique(np.sort(np.vstack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1),axis=0);A=sp.coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(len(X),)*2).tocsr();d=np.asarray(A.sum(1)).ravel()
    w_=np.exp(-.5*(np.linalg.norm(X-c,axis=1)/r)**2);w_[w_<.02]=0
    for _ in range(n):X+=.5*w_[:,None]*((A@X)/d[:,None]-X)
    return X[i]
P0_=P;P=iron(P,T,np.array([-.7590,1.3420,-.0797]),.0030,40);P=iron(P,T,np.array([-.7583,1.3490,-.0752]),.0035,24);print('crease in the palm, and in the web of the thumb (it tore in every pose where the thumb moves): moved mm %.2f'%(np.linalg.norm(P-P0_,axis=1).max()*1000))
ar=D['arm'].astype(int);onr=np.nonzero(ar>=0)[0];C=D['C'];ringR=R0x[ring['r']]
assert np.abs(ex['r']-D['new']).max()<1e-6;pos0=(R0[ex['r'][:,0].astype(int)]*(1-ex['r'][:,2:])+R0[ex['r'][:,1].astype(int)]*ex['r'][:,2:]);dd_,rp=cKDTree(P[onr]).query(pos0);assert dd_.max()<1e-6   # rp: for each point of the arm's ring one of the hand that lies there
wk=np.unique(np.round(P,6),axis=0,return_inverse=True)[1].ravel();nk=wk.max()+1;fst=np.zeros(nk,int);fst[wk]=np.arange(nh)
def nor(P,T,wk,nk):
    c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);n=np.zeros((nk,3))
    for k in range(3):np.add.at(n,wk[T[:,k]],c)
    return unit(n)[wk]
ang=lambda p:np.arctan2(p[:,1]-C[1],p[:,2]-C[2]);ta=ang(P[onr]);oo=np.argsort(ta,kind='stable');oo=oo[np.r_[True,np.diff(ta[oo])>1e-7]]
def lead(v,far=.032):                                            # what the ring of the arm does (v, one row for each point of the ring), led over into the hand and faded out
    x=ta[oo];y=v[ar[onr][oo]];th=ang(P);f=np.stack([np.interp(th,np.r_[x[-1]-2*np.pi,x,x[0]+2*np.pi],np.r_[y[-1,k],y[:,k],y[0,k]]) for k in range(y.shape[1])],1);s=np.clip((-CUT-P[:,0])/far,0,1);r=f*((1-s)**2*(1+2*s))[:,None];r[onr]=v[ar[onr]];return r
# weights: the ring as the arm, then the same soft share
WH17=np.c_[WH,np.zeros(nh)];h=share(P[:,0]);WH17[:,:16]*=h[:,None];WH17[:,16]=1-h;WH17[onr]=0
rr=WN[ring['r']];WH17[onr,0]=rr[ar[onr]][:,bi['hand_r']];WH17[onr,16]=rr[ar[onr]][:,bi['lowerarm_twist_01_r']];assert np.abs(rr[:,bi['hand_r']]+rr[:,bi['lowerarm_twist_01_r']]-1).max()<1e-6
x4=np.argsort(-WH17,1,kind='stable')[:,:4];v4=np.take_along_axis(WH17,x4,1);v4[v4<2e-3]=0;v4/=v4.sum(1,keepdims=True);WH17=np.zeros_like(WH17);np.put_along_axis(WH17,x4,v4,1)
PR=P+lead(ringR-P[onr][rp])
TOP=-.672                                                        # above this line fair() moves nothing; from here down the old arm already widened to the old thumb
def fair(P,reach=-.742):                                         # the wrist: the smoothest surface between the arm and the hand
    bm=np.nonzero(arms['r'])[0];tb=IX2[np.isin(IX2,bm).all(1)].astype(int);iv=np.full(nT,-1);iv[bm]=np.arange(len(bm));A=np.vstack([R0x[bm],P]);TA=np.vstack([iv[tb],T+len(bm)]);gk=np.unique(np.round(A,6),axis=0,return_inverse=True)[1].ravel();ng=gk.max()+1;V=np.zeros((ng,3));V[gk]=A;F=gk[TA];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,2]!=F[:,0])];F=F[(V[F][:,:,0]>-.80).all(1)]
    I=[];K=[];X=[];ma=np.zeros(ng)
    for k in range(3):
        i,j,o=F[:,k],F[:,(k+1)%3],F[:,(k+2)%3];u,v=V[i]-V[o],V[j]-V[o];cr=np.linalg.norm(np.cross(u,v),axis=1);c=np.clip((u*v).sum(1)/np.maximum(cr,1e-10),-3,8)*.5;I+=[i,j];K+=[j,i];X+=[c,c];np.add.at(ma,o,cr/6)
    L_=sp.coo_matrix((np.concatenate(X),(np.concatenate(I),np.concatenate(K))),(ng,ng)).tocsr();L_=sp.diags(np.asarray(L_.sum(1)).ravel())-L_;B=L_@sp.diags(1/np.maximum(ma,1e-9))@L_
    free=np.nonzero((V[:,0]>reach)&(V[:,0]<TOP)&(ma>0))[0];fix=np.setdiff1d(np.nonzero(ma>0)[0],free);from_=sp.linalg.spsolve(B[free][:,free].tocsc(),-(B[free][:,fix]@V[fix]));Y=V.copy();t=sm(reach,-.716,V[free,0])[:,None];Y[free]=V[free]*(1-t)+from_*t
    y=Y[gk];nn=nor(y,TA,gk,ng);fg=np.zeros(ng,int);fg[gk]=np.arange(len(gk));AK=(L_!=0).astype('f8');AK.setdiag(0);dg=np.maximum(np.asarray(AK.sum(1)).ravel(),1);vn=nn[fg];z=sm(.666,.682,-V[:,0])*(1-sm(.714,.738,-V[:,0]))
    from scipy.spatial import cKDTree as KD_   # light directions across the join: a local straight-line fit, so the long thin triangles there do not show
    ii=np.where(z>0)[0];src=np.where((V[:,0]<-.655)&(V[:,0]>-.755))[0];kd=KD_(V[src]);v0=vn.copy()
    for i in ii:
        j=src[kd.query_ball_point(V[i],.014)];j=j[(v0[j]@v0[i])>.2];d=V[j]-V[i];w_=np.exp(-.5*(d**2).sum(1)/.005**2);dn=np.exp(-.5*((V[j][:,None]-V[j][None])**2).sum(2)/.0025**2).sum(1);w_=w_/dn
        A_=np.c_[np.ones(len(j)),d];M=A_.T@(A_*w_[:,None]);M[1:,1:]+=np.eye(3)*1e-7*w_.sum();c_=np.linalg.solve(M,A_.T@(v0[j]*w_[:,None]))[0];vn[i]=v0[i]*(1-z[i])+c_/np.linalg.norm(c_)*z[i]
    vn=unit(vn)
    nn=vn[gk];print('the wrist made smooth: arm points most mm %.1f, hand %.1f'%tuple(np.linalg.norm(q,axis=1).max()*1000 for q in(y[:len(bm)]-A[:len(bm)],y[len(bm):]-P)));return bm,y[:len(bm)],nn[:len(bm)],y[len(bm):],nn[len(bm):]
bmR,yb,nb_,PR,nHand=fair(PR);x_=R0x[bmR,0]
FA,FB=.612,.6935                                                 # the last 8 cm of the forearm: there was a step in the outline. Each line along the arm now runs in one soft curve from the arm (FA) into the wrist (FB, which stays)
def slice_(V,F,x):                                               # the skin cut across at x: angle and distance from the middle
    t=V[F];o=[];m=(t[:,:,0].min(1)<x)&(t[:,:,0].max(1)>x)
    for i in range(3):p,q=t[m][:,i],t[m][:,(i+1)%3];k=(p[:,0]-x)*(q[:,0]-x)<0;u=((x-p[k,0])/(q[k,0]-p[k,0]))[:,None];o.append((p[k]+(q[k]-p[k])*u)[:,1:])
    return np.vstack(o)
inv_=np.full(nT,-1);inv_[bmR]=np.arange(len(bmR));tbR=inv_[IX2[np.isin(IX2,bmR).all(1)].astype(int)];Y_=R0x.copy();Y_[bmR]=yb;VA=np.vstack([Y_,PR]);F_=IX2.astype(int);F_=np.vstack([F_[(Y_[F_][:,:,0]<-.5).all(1)&(Y_[F_][:,:,1]>1.2).all(1)],T+nT]);mid=lambda q:(q.min(0)+q.max(0))/2;cA,cB=mid(slice_(VA,F_,-FA)),mid(slice_(VA,F_,-FB));cen=lambda x:cA+(cB-cA)*((np.abs(x)-FA)/(FB-FA))[:,None]
def ray(V,F,x):
    q=slice_(V,F,-x)-cen(np.array([x]))[0];th=np.arctan2(q[:,0],q[:,1]);o=np.argsort(th);th=th[o];r=np.linalg.norm(q,axis=1)[o];return lambda a:np.interp(a,np.r_[th-2*np.pi,th,th+2*np.pi],np.r_[r,r,r])
AN=np.linspace(-np.pi,np.pi,181)[:-1];ro=lambda f,k:sum(np.roll(f(AN),i)*np.exp(-.5*(i/k)**2) for i in range(-12,13))/sum(np.exp(-.5*(i/k)**2) for i in range(-12,13))
rA,rA_,rB,rB_=(ray(VA,F_,v) for v in(FA,FA-.03,FB,FB+.024));sA=(ro(rA,4)-ro(rA_,4))/.03;sB=(ro(rB_,4)-ro(rB,4))/.024;sB=np.clip(sB,-.45,.45);per=lambda v,a:np.interp(a,np.r_[AN,np.pi],np.r_[v,v[0]])
m=(-x_>FA)&(-x_<FB)&~np.isin(bmR,ring['r']);q=yb[m][:,1:]-cen(yb[m][:,0]);a_=np.arctan2(q[:,0],q[:,1]);t=((-yb[m][:,0]-FA)/(FB-FA)).clip(0,1);h_=FB-FA;r_=(2*t**3-3*t**2+1)*rA(a_)+(t**3-2*t**2+t)*h_*per(sA,a_)+(3*t**2-2*t**3)*rB(a_)+(t**3-t**2)*h_*per(sB,a_);old_=yb.copy();yb[m,1:]=cen(yb[m][:,0])+np.c_[np.sin(a_),np.cos(a_)]*r_[:,None];print('forearm outline: points',m.sum(),'moved most mm %.1f'%(np.linalg.norm(yb-old_,axis=1).max()*1000))
A_=np.vstack([yb,PR]);gk=np.unique(np.round(A_,6),axis=0,return_inverse=True)[1].ravel();n_=nor(A_,np.vstack([tbR,T+len(bmR)]),gk,gk.max()+1)[:len(bmR)];k_=(sm(.600,.625,-x_)*(1-sm(.672,.686,-x_)))[:,None];nb_=unit(nb_*(1-k_)+n_*k_)
mvd=x_<-FA;tn=sm(.600,.625,-x_)[:,None]
# the same on her left arm: each point takes the move of the mirrored place on the right
dR=yb-R0x[bmR];bmL=np.nonzero(arms['l'])[0];tr=cKDTree(R0x[bmR]);dq,iq=tr.query(R0x[bmL]*MX,k=3);wq=1/np.maximum(dq,1e-7)**2;wq/=wq.sum(1,keepdims=True);print('left arm finds its mirror points, mm %.3f'%(dq[:,0].max()*1000))
nR_=unit(n0x[bmR]*(1-tn)+nb_*tn);dn_=nR_-n0x[bmR]
R0x[bmL]+=(dR[iq]*wq[...,None]).sum(1)*MX;n0x[bmL]=unit(n0x[bmL]+(dn_[iq]*wq[...,None]).sum(1)*MX);R0x[bmR]=yb;n0x[bmR]=nR_;ringR=R0x[ring['r']];q=ringR*MX
# the left ring against the right one
dl,ml=cKDTree(R0x[ring['l']]).query(q);print('left ring against right, mm %.3f, one to one %s'%(dl.max()*1000,len(set(ml))==len(ringR)));RI={'r':ring['r'],'l':ring['l'][ml]}
PL=PR*MX+lead(R0x[RI['l']]-q)
HP={'r':PR,'l':PL};HT={'r':T,'l':T[:,::-1]};HN={}
for s in SD:
    n=nor(HP[s],HT[s],wk,nk);b=(1-sm(.714,.738,-P[:,0]))[:,None];n=unit(n*(1-b)+nHand*(MX if s=='l' else 1)*b);v=n0x[RI[s]]-n[onr][rp];n=unit(n+lead(v,.012));n[onr]=n0x[RI[s]][ar[onr]];HN[s]=n
# the bones of the fingers stand in the real joints; their directions stay
for s in SD:
    for a,n in enumerate(FN):
        for k in range(4):b=f'{n}_0{k+1}_{s}' if k<3 else f'{n}_04_leaf_{s}';N[bi[b],:3,3]=D['joints'][a,k]*(MX if s=='l' else 1)
NI=inv(N);SM=np.diag([-1.,1,1,1]);HB={s:[bi[b+'_'+s] for b in BO] for s in SD};PARH=[-1]+[0 if i%3==0 else i for i in range(15)];CJ=np.vstack([N[bi['hand_r'],:3,3]]+[D['joints'][a,k] for a in range(5) for k in range(3)])
def turns(R_):                                                   # turns of the 15 finger bones (resting space of the right hand) -> matrices against the hand
    M=np.tile(np.eye(4),(17,1,1))
    for i in range(1,16):
        l=np.eye(4);r=np.array(R_[i-1]);l[:3,:3]=r;l[:3,3]=CJ[i]-r@CJ[i];M[i]=M[PARH[i]]@l
    return M[:16]
def setpose(l,s,R_):
    M=turns(R_);h=bi['hand_'+s];B=l[h]@NI[h]
    for i in range(1,16):
        m=M[i] if s=='r' else SM@M[i]@SM;l[HB[s][i]]=B@m@N[HB[s][i]]
        if i%3==0:lf=bi[BO[i][:-1]+'4_leaf_'+s];l[lf]=B@m@N[lf]
for k,st in enumerate(ST):
    for s in SD:
        if st.startswith('stand'):setpose(L[k],s,POSE['relaxed']['turn'])
        else:                                                    # the approved turn of every finger, from the new joints
            for b in range(nb):
                if bn[b].endswith('_'+s) and bn[b].split('_')[0] in FN:p=par[b];r=(inv(L0[st][p])@L0[st][b])[:3,:3];t=np.eye(4);t[:3,:3]=r;t[:3,3]=(NI[p]@N[b])[:3,3];L[k][b]=L[k][p]@t
# ---------------------------------------------------------------- shapes of the hands
HS={s:{} for s in SD};zero=lambda:np.zeros((nh,3))
def add(s,name,d):
    d=np.where(np.abs(d).max(1,keepdims=True)<2e-6,0,d);n=nor(HP[s]+d,HT[s],wk,nk)-nor(HP[s],HT[s],wk,nk);n[onr]=0;HS[s][name]=[d,n]
for k in D.files:
    if k.startswith('sh_'):
        for s in SD:add(s,f'fix_{k[3:]}_{s}',D[k].astype('f8')*(MX if s=='l' else 1)*sm(CUT,CUT+.012,-P[:,0])[:,None])
FX=np.load(H+'/fist.npz')                                       # flesh pressed together in the closed hand, and the skin beside a straight index finger (hand/fist.py)
for k in FX.files:
    if k[:2]=='n_':continue
    for s in SD:add(s,f'fix_{k}_{s}',FX[k].astype('f8')*(MX if s=='l' else 1)*sm(CUT,CUT+.012,-P[:,0])[:,None])
for k in FX.files:                                               # hand/full.py: the light directions of these are exact in the pose they are made for
    if k[:2]=='n_':
        for s in SD:HS[s][f'fix_{k[2:]}_{s}'][1]=FX[k].astype('f8')*(MX if s=='l' else 1)
fing=WH[:,1:].sum(1)
for k in S:                                                      # what the body's shapes do at the ring
    for s in SD:
        v=S[k][0][RI[s]];u=S[k][1][RI[s]]
        if np.abs(v).max()<1e-7 and k[:4]!='size':continue
        d=lead(v,.05)
        if k[:4]=='size':d=d+HN[s]*(({'size_slim':-.00018,'size_big':.00062}[k])*sm(CUT+.004,CUT+.05,-P[:,0]))[:,None]   # a very little less or more flesh
        add(s,k,d);HS[s][k][1]=HS[s][k][1]*sm(CUT,CUT+.01,-P[:,0])[:,None]+lead(u,.012)
# ---------------------------------------------------------------- the wrist, body and hand as one skin
WUP,WDN=65,75;U={}
for s,g in zip(SD,(-1,1)):
    bm=np.nonzero(arms[s])[0];tb=IX2[np.isin(IX2,bm).all(1)].astype(int);inv_=np.full(nT,-1);inv_[bm]=np.arange(len(bm));A_=np.vstack([R0x[bm],HP[s]]);TA=np.vstack([inv_[tb],HT[s]+len(bm)]);ZA=np.vstack([WN[bm],np.zeros((nh,nb))]);ZA[len(bm):][:,HB[s]]=WH17;gk=np.unique(np.round(A_,6),axis=0,return_inverse=True)[1].ravel();ng=gk.max()+1
    e=np.vstack([TA[:,[0,1]],TA[:,[1,2]],TA[:,[2,0]]]);e=np.unique(np.sort(gk[e],1),axis=0);e=e[e[:,0]!=e[:,1]];AK=sp.coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(ng,ng)).tocsr();dg=np.maximum(np.asarray(AK.sum(1)).ravel(),1);fg=np.zeros(ng,int);fg[gk]=np.arange(len(A_))
    c=N[bi['hand_'+s],:3,3];hs=ZA[:,HB[s][:16]].sum(1);ax=np.array([0,0,1.])*(1 if s=='r' else -1);x0=np.array([g,0,0.])
    nm_=np.vstack([n0x[bm],HN[s]]);AR=.046                        # wrist bent down: the joint is laid on an arc, 46 mm to each side of it; the skin keeps its distance from the middle line
    def arc(deg):
        r=A_-c;u=r@x0;h=np.radians(deg);Rr=AR/np.tan(h/2);f=np.clip((u+AR)/(2*AR),0,1);f=f*(1-.35)+.35*sm(0,1,f);out_=r-u[:,None]*x0;m_=-AR*x0+np.array([0,-Rr,0]);v=out_-np.array([0,-Rr,0]);v[:,2]=out_[:,2];q=c+m_+Ro.from_rotvec(np.outer(f*h,ax)).apply(v);q=np.where((u<-AR)[:,None],A_,q);far=Ro.from_rotvec(ax*h).apply(r)+c;return np.where((u>AR)[:,None],far,q)
    def lbs(deg):
        M=np.tile(np.eye(4),(nb,1,1));rot=np.eye(4);rot[:3,:3]=Ro.from_rotvec(ax*np.radians(deg)).as_matrix();rot[:3,3]=c-rot[:3,:3]@c
        for i in HB[s][:16]:M[i]=rot
        return skin(ZA,M)
    A=lbs(WDN);q=arc(WDN);d=ap(inv(A),q)-A_;d[np.abs(d).max(1)<3e-6]=0;tn_=unit(nor(q,TA,gk,ng)+apn(A,nm_-nor(A_,TA,gk,ng)));dn=np.einsum('nij,nj->ni',inv(A[:,:3,:3]),tn_)-nm_;dn*=(np.abs(d).max(1)>0)[:,None];k=f'fix_wrist_down_{s}';S[k]=[np.zeros((nT,3)),np.zeros((nT,3))];S[k][0][bm]=d[:len(bm)];S[k][1][bm]=dn[:len(bm)];HS[s][k]=[d[len(bm):],dn[len(bm):]]
    for a in(0,1):HS[s][k][a][onr]=S[k][a][RI[s]][ar[onr]]
    if s=='r':
        DK=[[0,0.]]
        for g_ in(15,30,45,60,75):
            Ai=lbs(g_);e=ap(inv(Ai),arc(g_))-A_;y_=float((e*d).sum()/(d*d).sum());DK.append([g_,round(y_,3)]);w_=ap(Ai,A_+d*y_)-arc(g_);print('wrist down',g_,'strength %.2f, away from the arc mm %.2f'%(y_,np.linalg.norm(w_,axis=1).max()*1000))
    print(k,'most mm %.1f'%(np.linalg.norm(d,axis=1).max()*1000))
    for name,deg in(('up',-WUP),('rest',WDN)):   # rest: the approved look of the wrist when it is bent down only a little (she stands with 4 degrees), at most 0.2 mm                   # + about ax takes the fingers down
        q=c+Ro.from_rotvec(np.outer(np.radians(deg)*hs,ax)).apply(A_-c);h2=np.radians(deg/2);t=Ro.from_rotvec(ax*h2).apply(x0);b=Ro.from_rotvec(ax*(np.radians(deg)*.5)).apply(np.array([0,-1. if deg>0 else 1.,0]));r=q-c;side=np.where(hs>.5,1,-1);dd=(r@t)*side;m=sm(.004,.022,r@b)*(np.linalg.norm(A_-c,axis=1)<.055);soft=.006;q=q+((soft*np.logaddexp(0,dd/soft)-dd)*side*m)[:,None]*t
        z=((hs>.01)&(hs<.99)).astype('f8')[fg];v=q[fg]
        for _ in range(16):v=v+.45*z[:,None]*((AK@v)/dg[:,None]-v)
        q=v[gk];M=np.tile(np.eye(4),(nb,1,1));rot=np.eye(4);rot[:3,:3]=Ro.from_rotvec(ax*np.radians(deg)).as_matrix();rot[:3,3]=c-rot[:3,:3]@c
        for i in HB[s][:16]:M[i]=rot
        A=skin(ZA,M);d=ap(inv(A),q)-A_;d*=sm(0,.01,hs)[:,None]*(1-sm(.99,1,hs))[:,None];
        if name=='up':                                           # one soft change: no rough spot on the inside of the wrist
            v=d[fg]
            for _ in range(14):v=v+.5*((AK@v)/dg[:,None]-v)
            d=v[gk]
        d[np.abs(d).max(1)<(3e-5 if name=='up' else 3e-6)]=0;dn=nor(A_+d,TA,gk,ng)-nor(A_,TA,gk,ng)
        if name=='up':
            v=dn[fg]
            for _ in range(4):v=v+.5*((AK@v)/dg[:,None]-v)
            dn=v[gk]*(np.abs(d).max(1)>0)[:,None]
        f_=.07*4/(.25*WDN) if name=='rest' else 1;d=d*f_;dn=dn*f_;k=f'fix_wrist_{name}_{s}';S[k]=[np.zeros((nT,3)),np.zeros((nT,3))];S[k][0][bm]=d[:len(bm)];S[k][1][bm]=dn[:len(bm)];HS[s][k]=[d[len(bm):],dn[len(bm):]]
        for a in(0,1):HS[s][k][a][onr]=S[k][a][RI[s]][ar[onr]]
        print(k,'most mm %.1f'%(np.linalg.norm(d,axis=1).max()*1000))
# ---------------------------------------------------------------- the list for games
y=[[round(a,3),round(b,3)] for a,b in zip(SI['x'],SI['y'])]
for s in('l','r'):
    for a,n in enumerate(FN):
        for k in range(3):
            nm=f'fix_{n}_0{k+1}_{s}'
            if nm in HS[s]:mx=(SI['max_thumb'] if n=='thumb' else SI['max'])[k];drv['correctives'].append({'shape':nm,'bone':f'{n}_0{k+1}_{s}','keys':[[round(q*mx,1),v] for q,v in y]})
    for nm,k in(('up',WUP),('down',-WDN)):
        kk=[[round(q*k,1),v] for q,v in((0,0),(.25,.07),(.5,.26),(.75,.57),(1,1))] if k>0 else [[-a,v] for a,v in [[0,0],[5,0]]+DK[1:]];drv['correctives'].append({'shape':f'fix_wrist_{nm}_{s}','bone':f'hand_{s}','angle':'wrist','keys':kk if k>0 else kk[::-1]})
    drv['correctives'].append({'shape':f'fix_wrist_rest_{s}','bone':f'hand_{s}','angle':'wrist','keys':[[-15,0],[-5,1.25],[0,0]]})
for s in('l','r'):                                               # hand/fist.py, KEYS
    for k,b,*b2 in(('fist_thumb',('thumb_03',[[25,0],[50,1]]),('middle_01',[[60,0],[88,1]])),('fist',('middle_02',[[82,0],[100,1]]),('middle_01',[[60,0],[88,1]])),('fist_index',('index_02',[[82,0],[98,1]]),('index_01',[[60,0],[88,1]])),('point',('middle_01',[[35,0],[90,1]]),('index_01',[[10,1],[50,0]])),('web',('thumb_03',[[30,0],[45,1]]),('middle_01',[[57,0],[75,1]])),('web_grip',('thumb_01',[[20,1],[30,0]]),('index_01',[[45,0],[60,1]]),('thumb_03',[[30,1],[45,0]]))):drv['correctives'].append({'shape':f'fix_{k}_{s}','bone':f'{b[0]}_{s}','keys':b[1],'also':[{'bone':f'{q[0]}_{s}','keys':q[1]} for q in b2]})
sys.path.insert(0,H);from fillkeys import KEYS as FK
for s in('l','r'):                                               # hand/fillkeys.py
    for k,q in {**{k:v for k,v in FK.items() if k in FX.files},'index_roll':{'index_03':[[72,0],[88,1]]}}.items():q=[{'bone':f'{b}_{s}','keys':v} for b,v in q.items()];drv['correctives'].append({'shape':f'fix_{k}_{s}',**q[0],'also':q[1:]})
tb=N[bi['lowerarm_twist_01_r'],:3,:3];tl=N[bi['lowerarm_twist_01_l'],:3,:3];r6=lambda v:[round(float(x),6) for x in v]
drv['wrist_axes']={'about':'angle: wrist is how far the hand is bent to its back (+) or to its palm (-), degrees. Take the line from hand to middle_01 in the space of lowerarm_twist_01 of the same side (turn that bone first, see twist), length 1: angle = arcsin of its part along back, less the same number at rest.','back_l':r6(tl.T@[0,1,0]),'back_r':r6(tb.T@[0,1,0])}
drv['about']+=' angle: wrist, see wrist_axes. The finger shapes (fix_index_01_l and so on) and part of size, elbow, seat and wrist are on the mesh Hands: give every mesh the same strengths.'
def quatpose(R_):
    M=turns(R_);o={}
    for i in range(1,16):
        for s in SD:
            m=(lambda q:q if s=='r' else SM@q@SM)(M[i]);p=(lambda q:q if s=='r' else SM@q@SM)(M[PARH[i]]);b=HB[s][i];pb=HB[s][PARH[i]];l=inv(p@N[pb])@m@N[b];o[bn[b]]=[round(float(v),5) for v in Ro.from_matrix(l[:3,:3]).as_quat()]
    return o
drv['hand_poses']={'about':'For each pose the turn of every finger bone against the bone above it (x, y, z, w), ready to be set. Things in the hand: place and turn against the bone hand_r (mirror for the left): object.','limits':'A finger bends 0-90, 0-105, 0-70 degrees at its three joints; the wrist 65 up, 75 down, 90 each way about its length.','poses':{k:quatpose(v['turn']) for k,v in POSE.items()}}
def inhand(d):                                                   # middle and turn of an object in the space of the bone hand_r
    m=np.eye(4);m[:3,:3]=np.array(d.get('M',np.eye(3)));m[:3,3]=d['c'];return m
hnd=NI[bi['hand_r']];ob={};GR_=json.load(open(H+'/grips.json'))   # a pose that is also a grip: the grip counts
for k,v in POSE.items():
    if 'obj' not in v or k in GR_:continue
    kind,q=v['obj'];parts=[{'c':q[0],'r':q[1]}] if kind=='ball' else ([q] if kind=='phone' else q);ob[k]=[]
    for d in parts:m=hnd@inhand(d);ob[k].append({'at':r6(m[:3,3]),'turn':r6(Ro.from_matrix(m[:3,:3]).as_quat()),**({'radius':d['r']} if 'h' not in d else {'half':d['h'],'round':d['r']})})
drv['hand_poses']['objects']=ob
sys.path.insert(0,H);from things import THINGS,POINTS,TYPES           # the grips (hand/grips.py) and the things they hold (hand/things.py)
GR=json.load(open(H+'/grips.json'));pt=lambda m:{'at':r6(m[:3,3]),'turn':r6(Ro.from_matrix(m[:3,:3]).as_quat())};drv['hand_poses']['poses'].update({k:quatpose(v['turn']) for k,v in GR.items()})
drv['grips']={'about':'hands: for each grip its type, the finger turns under the same name in hand_poses, and the holding point of the hand (right and left: place in metres and turn in the space of hand_r, hand_l). A thing in the hand: world of the thing = world of the hand x point of the hand x inverse of the point of the thing. So a new thing needs only its own points to use a grip that is there. With two hands: the thing hangs on the right hand, the left hand goes to its own point on the thing, every picture.','types':{t:{'about':a,'grips':[k for k in GR if GR[k]['type']==t]} for t,a in TYPES.items()},'hands':{}}
drv['things']={'about':'Simple things of our own. parts: numbers in mm, y is up (lathe: closed outline [radius, height] round y; box: half sizes, round edge; tube: line of points, r; plate: outline [z, y], half thickness; ball: radii). points: where right hand, left hand and right shoulder hold it, metres. both: held with two hands.'}
for k,v in GR.items():
    P_=np.eye(4);P_[:3,3]=np.array(POINTS[k][0])/1000;S_=SM if POINTS[k][1]=='x' else np.diag([1.,1,-1,1]);g_=np.array(v['m'])@P_
    drv['grips']['hands'][k]={'type':v['type'],'right':pt(hnd@g_),'left':pt(NI[bi['hand_l']]@SM@g_@SM)};drv['things'][k]={'grip':k,'both':len(POINTS[k])>2,'points':{'right':pt(P_),'left':pt(S_@P_@SM),'shoulder':None},'parts':THINGS[k]['parts']}
import weapons;weapons.add(drv,lambda k:N[bi[k]],quatpose)            # Hands Part 2: hand/weapons.py
sys.path.insert(0,H+'/motion');import rule;rule.add(drv)               # the hand in motion: hand/motion/rule.py
json.dump(drv,open(out+'/drivers.json','w'),indent=1)
# ---------------------------------------------------------------- write
order=sh+[k for k in S if k not in sh]
for s in ST:
    for k in order:wj['weights'][s].setdefault(k,0.)
hsh=[]
for k in list(HS['r'])+list(HS['l']):
    if k not in hsh:hsh.append(k)
for s in ST:                                                     # strengths of the finger shapes in the kept poses
    l=L[ST.index(s)]
    for d in drv['correctives']:
        if d['bone'].split('_')[0] in FN:
            def ben(n):
                b=bi[n];p=par[b];c=[i for i in range(nb) if par[i]==b][0];a0=(NI[b]@N[c])[:3,3];r=inv(NI[p]@N[b])[:3,:3]@(inv(l[p])@l[b])[:3,:3];return np.degrees(np.arccos(np.clip(unit(a0)@unit(r@a0),-1,1)))
            wj['weights'][s][d['shape']]=float(np.prod([np.interp(ben(e['bone']),*zip(*e['keys'])) for e in [d]+d.get('also',[])]))
get=lambda s,k,a:HS[s][k][a] if k in HS[s] else zero()
w.update(R0=R0x,n0=n0x,UV=grow(w['UV']).astype('f4'),IX=IX2.ravel().astype('u4'),J=Jn,W=Wn.astype('f4'),N=N,L=L,sh=np.array(order),SP=np.array([S[k][0] for k in order],'f4'),SN=np.array([S[k][1] for k in order],'f4'));np.savez(out+'/work.npz',**w);json.dump(wj,open(out+'/work.json','w'))
HJ=np.vstack([np.array(HB[s])[x4]*(v4>0) for s in SD]);HW=np.vstack([v4,v4])
np.savez(out+'/hands.npz',P=np.vstack([HP[s] for s in SD]),n=np.vstack([HN[s] for s in SD]),UV=np.vstack([UV,UV]),J=HJ,W=HW.astype('f4'),IX=np.vstack([HT['r'],HT['l']+nh]).ravel().astype('u4'),sh=np.array(hsh),SP=np.array([np.vstack([get(s,k,0) for s in SD]) for k in hsh],'f4'),SN=np.array([np.vstack([get(s,k,1) for s in SD]) for k in hsh],'f4'),ring=np.r_[onr,onr+nh],body_ring=np.r_[ring['r'],ring['l']],isl=np.r_[D['isl'],D['isl']])
print('Hands: points',2*nh,'triangles',2*len(T),'shapes',len(hsh),hsh)
