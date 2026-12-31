# python feet.py <work folder> : after hands.py. Takes the old feet (with the 10 loose toes and nails) off above the ankle and sews the new ones to the leg,
# point by point: one skin, the rows of the CC0 body mesh. Nothing above the seam moves. foot/foot_geo.npz: left foot in the resting space, the right one is its mirror.
# Writes work.npz, work.json and drivers.json again. The leggings are still cut from the old skin (IXc), so they stay as they were.
import sys,os,json,shutil,numpy as np,scipy.sparse as sp,scipy.sparse.linalg as sl
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation as Ro
H=os.path.join(os.path.dirname(os.path.abspath(__file__)),'foot');sys.path.insert(0,H);from mathutils_free import nearest
out=sys.argv[1]
for f in('work.npz','work.json','drivers.json','lod.json'):
    if not os.path.exists(f'{out}/hand_{f}'):shutil.copy(f'{out}/{f}',f'{out}/hand_{f}')
w=dict(np.load(out+'/hand_work.npz'));wj=json.load(open(out+'/hand_work.json'));drv=json.load(open(out+'/hand_drivers.json'));G=np.load(H+'/foot_geo.npz')
unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12);sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));MX=np.array([-1.,1,1])
bn=[b[0] for b in wj['bones']];bi={n:i for i,n in enumerate(bn)};nb=len(bn);seg={str(k):(int(a),int(b)) for k,a,b in w['seg']}
R0,n0,J,W,N,L=w['R0'],w['n0'],w['J'],w['W'].astype('f8'),w['N'].copy(),w['L'].copy();IX=w['IX'].reshape(-1,3).astype(int);sh=[str(s) for s in w['sh']];SP,SN=w['SP'],w['SN'];ST=[str(s) for s in w['st']];n_=len(R0);wt=wj['weights'];MARK=.125
inb=(IX<seg['body'][1]).all(1);mean=R0[IX].mean(1);isf=(inb&(mean[:,1]<MARK))|((IX>=seg['toe'][0])&(IX<seg['nail'][1])).all(1)&(mean[:,1]<.3);print('old feet: triangles taken away',isf.sum())
keep=IX[~isf];oldf=IX[isf&inb]
def dense(J,W):Z=np.zeros((len(J),nb));np.add.at(Z,(np.arange(len(J))[:,None],J),W);return Z
def four(Z):o=np.argsort(-Z,1,kind='stable')[:,:4];v=np.take_along_axis(Z,o,1);v[v<2e-3]=0;v/=v.sum(1,keepdims=True);return np.where(v>0,o,0),v
WD=dense(J,W);C=lambda s:bi[s]
# ---------------------------------------------------------------- the joints: the toe bone stands in the row of the toe joints of the shorter foot
for s,g in(('l',1),('r',-1)):N[bi['ball_'+s],:3,3]=[g*.1045,.0165,.0590];N[bi['ball_leaf_'+s],:3,3]=[g*.1010,.0065,.1330]
NI=np.linalg.inv(N);NI_o=np.linalg.inv(w['N'])
for k in range(len(ST)):
    for s in'lr':
        if ST[k][:5]!='stand':                                  # sitting: the foot stands flat, its sole on 0 (the old heel was 8 mm up)
            f=bi['foot_'+s];A_=L[k][f]@NI[f];y_=np.arctan2(A_[0,2],A_[2,2]);M_=np.eye(4);M_[:3,:3]=Ro.from_euler('y',y_).as_matrix()@N[f][:3,:3];M_[:3,3]=L[k][f][:3,3];M_[1,3]=N[f][1,3];print('sitting foot',ST[k],s,'down mm %.1f'%((L[k][f][1,3]-M_[1,3])*1000)) if ST[k][-1]=='0' else 0;L[k][f]=M_
        for a,b in(('foot_','ball_'),('ball_','ball_leaf_')):
            a,b=bi[a+s],bi[b+s];L[k][b]=L[k][a]@NI[a]@N[b]
# ---------------------------------------------------------------- sewing: one side at a time, in the space of the left foot
V,Q,UVq,ring,Qup,UVup=G['V'],G['Q'].astype(int),G['UV'],G['ring'].astype(int),G['Qup'].astype(int),G['UVup']
P_,n__,U_,J_,W_,T_,SPn,SNn,made=[],[],[],[],[],[],[],[],{};base=n_
two=lambda Q:np.vstack([Q[:,[0,1,2]],Q[:,[0,2,3]]])
def quads(V,Q):                                                  # each quad cut over its shorter diagonal
    a=np.linalg.norm(V[Q[:,0]]-V[Q[:,2]],axis=1)<=np.linalg.norm(V[Q[:,1]]-V[Q[:,3]],axis=1);return a
def normals(P,T,wk=None):
    n=np.zeros_like(P);c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
    for k in range(3):np.add.at(n,T[:,k],c)
    return unit(n)
def share(P):                                                    # how much a point goes with the foot, and of that how much with the toes
    x,y,z=P.T;h=z+.075;fo=1-sm(.036,.112,y-.22*np.minimum(h,0)-.86*(np.sqrt(np.maximum(h,0)**2+1e-4)-.01));line=.0655-.62*np.clip(x-.078,0,1)-.10*np.clip(.078-x,0,1);to=sm(-.0175,.0205,z-line);return fo,to
for s,g in(('l',1),('r',-1)):
    m=np.array([g,1,1]);kk=keep[(keep<seg['body'][1]).all(1)];kk=kk[(g*R0[kk][:,:,0]>0).all(1)&(R0[kk][:,:,1]<.4).all(1)]
    key=np.unique(np.round(R0,6),axis=0,return_inverse=True)[1].ravel();e=np.vstack([kk[:,[0,1]],kk[:,[1,2]],kk[:,[2,0]]]);q=np.sort(key[e],1);_,inv,cn=np.unique(q,axis=0,return_inverse=True,return_counts=True);b=e[(cn[inv.ravel()]==1)&(R0[e][:,:,1].mean(1)<.15)]
    nx={key[a]:key[c] for a,c in b};first={}
    for a in np.unique(b):first.setdefault(key[a],a)
    o=[key[b[0,0]]]
    while nx[o[-1]]!=o[0]:o.append(nx[o[-1]])
    A=np.array([first[k] for k in o]);PA=R0[A]*m;assert len(o)==len(nx)
    c=V[ring].mean(0);an=lambda p:np.arctan2(p[:,0]-c[0],p[:,2]-c[2]);way=lambda p:np.angle(np.exp(1j*np.diff(np.r_[an(p),an(p)[:1]]))).sum()
    if way(PA)<0:A,PA=A[::-1],PA[::-1]
    B=ring if way(V[ring])>0 else ring[::-1];B=np.roll(B,-int(np.argmin(np.linalg.norm(V[B]-PA[0],axis=1))));na,nb_=len(A),len(B);PP=np.vstack([V,PA]);of=len(V)
    # the band between the two rings: of all ways to lay it, the one with the shortest edges
    ou_=unit(np.vstack([normals(V,two(np.vstack([Q,Qup]))),n0[A]*m]));co=np.full((na+1,nb_+1),np.inf);co[0,0]=0;fr=np.zeros((na+1,nb_+1),int)
    def cost(a,b,c):                                              # long edges are bad, and so are slivers and triangles that do not lie in the skin
        x=PP[[a,b,c]];e=((x-np.roll(x,1,0))**2).sum(1);nn=np.cross(x[1]-x[0],x[2]-x[0]);l=np.linalg.norm(nn);q=3.4641*l/e.sum();return e.max()+1.2e-3*(1-abs(nn@unit(ou_[[a,b,c]].sum(0)))/max(l,1e-12))+2e-4*(1-q)**2+(4e-4 if q<.12 else 0)
    for i in range(na+1):
        for j in range(nb_+1):
            if i and co[i-1,j]<9 and (k_:=co[i-1,j]+cost(of+(i-1)%na,B[j%nb_],of+i%na))<co[i,j]:co[i,j]=k_;fr[i,j]=1
            if j and co[i,j-1]<9 and (k_:=co[i,j-1]+cost(of+i%na,B[(j-1)%nb_],B[j%nb_]))<co[i,j]:co[i,j]=k_;fr[i,j]=2
    i,j,band=na,nb_,[]
    while i or j:
        if fr[i,j]==1:band.append((of+(i-1)%na,B[j%nb_],of+i%na));i-=1
        else:band.append((of+i%na,B[(j-1)%nb_],B[j%nb_]));j-=1
    band=np.array(band);nn=np.cross(PP[band[:,1]]-PP[band[:,0]],PP[band[:,2]]-PP[band[:,0]]);ou=(nn*(PP[band].mean(1)-c)).sum(1)>0;band[~ou]=band[~ou][:,[0,2,1]]
    # triangles of the foot with a place in the picture for every corner
    d=quads(V,Q);t1=np.vstack([Q[d][:,[0,1,2]],Q[d][:,[0,2,3]],Q[~d][:,[0,1,3]],Q[~d][:,[1,2,3]]]);u1=np.concatenate([UVq[d][:,[0,1,2]],UVq[d][:,[0,2,3]],UVq[~d][:,[0,1,3]],UVq[~d][:,[1,2,3]]])
    te=np.vstack([two(Qup),two(Q)]);ue=np.concatenate([np.concatenate([UVup[:,[0,1,2]],UVup[:,[0,2,3]]]),np.concatenate([UVq[:,[0,1,2]],UVq[:,[0,2,3]]])]);near=(V[te][:,:,1].max(1)>.095);te,ue=te[near],ue[near];isl=lambda u:np.where(u.mean(1)[:,0]*4096<2736,0,np.where(u.mean(1)[:,1]*4096<1130,1,2));ke=isl(ue)
    _,ti,_=nearest(PP[band].mean(1),V,te);kb=ke[ti];ub=np.zeros((len(band),3,2))
    for k in range(3):
        h=np.nonzero(kb==k)[0]
        if not len(h):continue
        tk,uk=te[ke==k],ue[ke==k];p=PP[band[h]].reshape(-1,3);_,t_,_=nearest(p,V,tk);x=V[tk[t_]];a_,b_,d_=x[:,1]-x[:,0],x[:,2]-x[:,0],p-x[:,0];D=lambda a,b:(a*b).sum(1);q_=D(a_,a_)*D(b_,b_)-D(a_,b_)**2;v_=(D(b_,b_)*D(d_,a_)-D(a_,b_)*D(d_,b_))/q_;w_=(D(a_,a_)*D(d_,b_)-D(a_,b_)*D(d_,a_))/q_;v_,w_=np.clip(v_,-1.5,2.5),np.clip(w_,-1.5,2.5);y=uk[t_];ub[h]=(y[:,0]*(1-v_-w_)[:,None]+y[:,1]*v_[:,None]+y[:,2]*w_[:,None]).reshape(-1,3,2)
    TT=np.vstack([t1,band]);UU=np.concatenate([u1,ub]).reshape(-1,2);k_=np.c_[TT.ravel(),np.round(UU*200000)].astype(int);_,f,iv=np.unique(k_,axis=0,return_index=True,return_inverse=True);iv=iv.ravel();src=TT.ravel()[f];T=iv.reshape(-1,3);
    welded=np.vstack([V,PA]);wT=TT
    onA=src>=of;pt=welded[src]
    if s=='l':print('new foot: points',len(f),'(places',len(np.unique(TT)),') triangles',len(T),'| ring of the leg',na,'points, ring of the foot',nb_)
    # weights
    leg=kk;lp=R0*m;lo=oldf[(g*R0[oldf][:,:,0]>0).all(1)];_,tt,bc=nearest(pt,lp,np.vstack([lo,leg]));tw=np.vstack([lo,leg])[tt];Zo=(WD[tw]*bc[...,None]).sum(1);fo,to=share(pt);Z=np.zeros((len(pt),nb));up=sm(.088,.114,pt[:,1]);cf=bi['calf_'+s],bi['foot_'+s],bi['ball_'+s];fo=fo*(1-up)+(Zo[:,cf[1]]+Zo[:,cf[2]])*up;Z[:,cf[0]]=1-fo;Z[:,cf[1]]=fo*(1-to);Z[:,cf[2]]=fo*to;j_,v_=four(Z);j_[onA],v_[onA]=J[A[src[onA]-of]],W[A[src[onA]-of]]
    # light directions: the ring keeps those of the leg
    x_=welded[band];c_=np.cross(x_[:,1]-x_[:,0],x_[:,2]-x_[:,0]);l_=np.linalg.norm(c_,axis=1);print(s,'band: flattest triangle against the skin %.2f'%(np.abs((c_/l_[:,None]*unit(ou_[band].sum(1))).sum(1)).min()),'smallest mm2 %.2f'%(l_.min()*5e5));nw_=normals(welded,np.vstack([wT]));nv=nw_[src];nA=n0[A]*m
    tr=cKDTree(PA);dd,ii=tr.query(pt,k=4);ww=1/np.maximum(dd,1e-6)**2;ww/=ww.sum(1,keepdims=True);cor=(nA-nw_[of:])[ii]*ww[...,None];fade=(1-sm(.0,.010,dd[:,0]))[:,None];ys=sm(.104,.120,pt[:,1])[:,None]
    nl=unit((n0*m)[tw]);nold=unit((nl*bc[...,None]).sum(1));nv=unit(nv*(1-ys)+nold*ys);nv[onA]=nA[src[onA]-of]
    made[s]=dict(pt=pt,src=src,T=T,nv=nv,onA=onA,A=A,Z=dense(j_,v_),of=of,welded=welded,wT=wT,tw=tw,bc=bc,lp=lp,lo=np.vstack([lo,leg]),m=m)
    P_.append(pt*m);n__.append(nv*m);U_.append(UU[f]);J_.append(j_);W_.append(v_);T_.append((T if g>0 else T[:,::-1])+base);made[s]['at']=base;base+=len(f)
nN=base-n_;ext=lambda a,b:np.concatenate([a,b]);R1,n1,UV1,J1,W1=ext(R0,np.vstack(P_)),ext(n0,np.vstack(n__)),ext(w['UV'],np.vstack(U_).astype('f4')),ext(J,np.vstack(J_)),ext(W,np.vstack(W_));IX1=np.vstack([keep]+T_)
S1=np.concatenate([SP,np.zeros((len(sh),nN,3),'f4')],1);S2=np.concatenate([SN,np.zeros((len(sh),nN,3),'f4')],1)
# ---------------------------------------------------------------- the shapes she has already: sizes and what the knee sends down to the ankle
for s,M in made.items():
    r=slice(M['at'],M['at']+len(M['pt']));y=M['pt'][:,1];kd=cKDTree(M['lp'][np.unique(M['lo'])]);uq=np.unique(M['lo']);dd,ii=kd.query(M['pt'],k=40);ww=np.exp(-.5*(dd/np.maximum(.012,dd[:,:1]*.9+.004))**2);ww/=ww.sum(1,keepdims=True);low=sm(.0,.022,y)[:,None]
    for a,k in enumerate(sh):
        if np.abs(SP[a][uq]).max()<1e-6 and np.abs(SP[a][M['A']]).max()<1e-6:continue
        ex=(SP[a][M['tw']]*M['bc'][...,None]).sum(1);xn=(SN[a][M['tw']]*M['bc'][...,None]).sum(1);so=(SP[a][uq][ii]*ww[...,None]).sum(1);t=sm(.085,.112,y)[:,None]
        if k[:4]!='size':so=so*sm(.05,.10,y)[:,None]
        d=so*(1-t)+ex*t;d[:,1]*=low[:,0];d[M['onA']]=SP[a][M['A'][M['src'][M['onA']]-M['of']]];S1[a,r]=d
        one=np.zeros_like(M['welded']);one[M['src']]=d*M['m'];n_a=normals(M['welded']+one,M['wT'])[M['src']]-normals(M['welded'],M['wT'])[M['src']];dn=n_a*M['m']*(1-t)+xn*t;dn[M['onA']]=SN[a][M['A'][M['src'][M['onA']]-M['of']]];S2[a,r]=dn
np.savez(out+'/feet_part.npz',**{f'{s}_{k}':v for s,M in made.items() for k,v in M.items()})
exec(open(H+'/bend.py').read())
w.update(R0=R1,n0=n1,UV=UV1,J=J1,W=W1.astype('f4'),IX=IX1.ravel().astype('u4'),IXc=w['IX'],SP=S1.astype('f4'),SN=S2.astype('f4'),sh=np.array(sh),N=N,L=L,foot_from=np.array(n_));np.savez(out+'/work.npz',**w)
json.dump(wj,open(out+'/work.json','w'));json.dump(drv,open(out+'/drivers.json','w'));print('points',n_,'->',len(R1),'triangles',len(IX),'->',len(IX1))
