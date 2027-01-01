# part of feet.py: the shapes of the bending foot. The bones turn the skin; where it lies between two bones it is laid again so that every small piece keeps its
# own form (as rigid as possible), so nothing folds and nothing gets thin.
def cot(P,T):
    n=len(P);I=[];K=[];X=[]
    for k in range(3):
        i,j,o=T[:,k],T[:,(k+1)%3],T[:,(k+2)%3];a,b=P[i]-P[o],P[j]-P[o];c=np.clip((a*b).sum(1)/np.maximum(np.linalg.norm(np.cross(a,b),axis=1),1e-12),.05,6)*.5;I+=[i,j];K+=[j,i];X+=[c,c]
    return sp.coo_matrix((np.concatenate(X),(np.concatenate(I),np.concatenate(K))),(n,n)).tocsr()
def rigid(P,T,q,free,it=60,soft=None):                           # q: start and the places of the fixed points
    A=cot(P,T).tocoo();i,j,c=A.row,A.col,A.data;n=len(P);L_=(sp.diags(np.bincount(i,c,n))-A.tocsr()).tocsr();f=np.nonzero(free)[0];x=np.nonzero(~free)[0]
    if soft is not None:L_=L_+sp.diags(soft)
    S_=sl.splu(L_[f][:,f].tocsc());B=L_[f][:,x];e=P[i]-P[j];y=q.copy();q0=q
    for _ in range(it):
        d=y[i]-y[j];M=np.zeros((n,3,3));np.add.at(M,i,c[:,None,None]*np.einsum('na,nb->nab',e,d));u,_,vt=np.linalg.svd(M);R=np.einsum('nba,ncb->nac',vt,u);g=np.linalg.det(R)<0;vt[g,2]*=-1;R=np.einsum('nba,ncb->nac',vt,u)
        r=np.zeros((n,3));np.add.at(r,i,(.5*c)[:,None]*np.einsum('nab,nb->na',R[i]+R[j],e))
        if soft is not None:r=r+soft[:,None]*q0
        y=y.copy();y[f]=S_.solve(r[f]-B@y[x])
    return y
Ml=made['l'];Vw,Tw=Ml['welded'],Ml['wT'];Zw=np.zeros((len(Vw),nb));Zw[Ml['src']]=Ml['Z'];of=Ml['of']
# the leg above the seam belongs to the bend too, up to 16.5 cm (0 mm while the foot rests)
kk=keep[(keep<seg['body'][1]).all(1)];kk=kk[(R0[kk][:,:,0]>0).all(1)&(R0[kk][:,:,1]<.24).all(1)&(R0[kk][:,:,0]<.3).all(1)];ku=np.unique(kk);ky=np.unique(np.round(R0,6),axis=0,return_inverse=True)[1].ravel();at={ky[a]:of+i for i,a in enumerate(Ml['A'])};ex_=[]
for a in ku:
    if ky[a] not in at:at[ky[a]]=len(Vw)+len(ex_);ex_.append(a)
Tw=np.vstack([Tw,np.array([[at[ky[a]] for a in t] for t in kk])]);Vw=np.vstack([Vw,R0[ex_]]);Zw=np.vstack([Zw,WD[ex_]]);us=np.zeros(len(Vw),bool);us[np.unique(Tw)]=True;Jf,Jb=N[bi['foot_l'],:3,3],N[bi['ball_l'],:3,3];cF,cB=bi['foot_l'],bi['ball_l']
def turnmat(c,v):M=np.eye(4);M[:3,:3]=Ro.from_rotvec(np.radians(v)).as_matrix();M[:3,3]=c-M[:3,:3]@c;return M
def blend(Z,foot,toe):F=turnmat(Jf,foot);B=F@turnmat(Jb,toe);return (Z[:,cF]+Z[:,cB]*0)[:,None,None]*F+Z[:,cB][:,None,None]*B+(1-Z[:,cF]-Z[:,cB])[:,None,None]*np.eye(4)
ap_=lambda A,p:np.einsum('nij,nj->ni',A[:,:3,:3],p)+A[:,:3,3]
mi=lambda k:np.unique(Tw)
def ideal(foot,toe):
    A=blend(Zw,foot,toe);q=ap_(A,Vw);fo,to=Zw[:,cF]+Zw[:,cB],Zw[:,cB];y,z=Vw[:,1],Vw[:,2];h=z+.075;mid=.074+.22*np.minimum(h,0)+.86*np.clip(np.maximum(h,0)-.004,0,.045);far=np.abs(y-mid);free=us&(y<.165)&(Zw[:,cF]+Zw[:,cB]+Zw[:,bi['calf_l']]>.98)
    if any(foot):free&=(far<.09)
    if any(foot) and not any(toe):free&=(z<.045)
    if any(toe) and not any(foot):free&=np.where(y>.022,(z>.004)&(z<.088),(z>.018)&(z<.082))
    s_=sm(.030,.075,far) if any(foot) else np.abs(to-.5)*2;k=.004+2.5*(s_**3 if any(foot) else sm(.80,1,s_)**2)   # near the bones it stays with them
    y_=rigid(Vw,Tw,q,free,60,k);return A,q,fillet(smooth(y_,free),free&(y>.022)) if any(toe) else smooth(soft_(heelcord(y_,foot[0]),sm(.045,.062,y)*(1-sm(.135,.160,y))*(1-sm(-.085,-.058,z)),9),free) if foot[0]>0 else smooth(soft_(y_,sm(.050,.066,y)*(1-sm(.130,.158,y))*(sm(-.068,-.045,z) if foot[0]<0 else .5),7),free)
def fillet(y,top):                                               # the top of the toe joint: the skin there gets short, so it is drawn as an even round hollow, not as one fold
    y=y.copy();e=np.unique(np.sort(np.vstack([Tw[:,[0,1]],Tw[:,[1,2]],Tw[:,[2,0]]]),1),axis=0);n=len(y);k=np.maximum(np.bincount(e.ravel(),minlength=n),1)[:,None];z=Vw[:,2];h=(top*np.exp(-.5*((z-.050)/.013)**2)*sm(.022,.032,Vw[:,1]))[:,None]
    def lap(v):
        m=np.zeros((n,3))
        for i,j in((0,1),(1,0)):np.add.at(m,e[:,i],v[e[:,j]])
        return m/k-v
    for _ in range(80):y+=.6*h*lap(y);y+=-.25*h*lap(y)
    return y
def heelcord(p,deg):                                            # above the heel of the pointed foot: no notch. The skin of the back runs in one shallow curve from the calf to the heel, its points spread evenly on it
    X,Y,Z_=Vw.T;xc=.0985;lo,hi=.036-.021*deg/55,.162;m=us&(np.abs(X-xc)<.007)&(Z_<-.085)&(Y>.008)&(Y<.178);yy=np.linspace(lo,hi,80);k=np.exp(-.5*((yy[:,None]-Y[m])/.0022)**2);k/=k.sum(1,keepdims=True);g=k@p[m][:,1:];r_=k@Vw[m][:,1:]
    a,b=g[0],g[-1];ta,tb=g[4]-g[0],g[-1]-g[-5];n2=lambda v:v/np.linalg.norm(v);L_=np.linalg.norm(b-a);ta,tb=n2(ta)*L_*HA,n2(tb)*L_*HB;u_=np.linspace(0,1,400)[:,None];H_=(2*u_**3-3*u_**2+1)*a+(u_**3-2*u_**2+u_)*ta+(-2*u_**3+3*u_**2)*b+(u_**3-u_**2)*tb
    al=np.r_[0,np.cumsum(np.linalg.norm(np.diff(H_,axis=0),axis=1))];ar=np.r_[0,np.cumsum(np.linalg.norm(np.diff(r_,axis=0),axis=1))];to=np.stack([np.interp(ar/ar[-1]*al[-1],al,H_[:,c]) for c in(0,1)],1);D_=to-g
    dist=lambda q:(lambda v,d:np.max(np.abs(v[:,0]*d[1]-v[:,1]*d[0])))(q-a,n2(b-a));print('above the heel at',deg,'degrees: dent against the straight line mm %.1f'%(dist(g)*1000),'now %.1f'%(dist(to)*1000))
    dx=X-xc;w=(.80*np.exp(-.5*(np.abs(dx)/.0225)**4)+.20*np.exp(-.5*(dx/.0066)**2))*(1-sm(-.094,-.066,Z_))*us;r=p.copy()
    for c in(0,1):r[:,1+c]+=w*np.interp(Y,yy,D_[:,c],0,0)
    return r
def soft_(y,h,it):                                               # small waves and creases are rubbed round: the movement (and the small hollows of the resting shape with it) is averaged evenly in space, so no triangle turns over
    if 'SO' not in globals():
        k=np.nonzero(us&(Vw[:,1]>.03)&(Vw[:,1]<.18)&(Vw[:,2]<.03))[0];d=cKDTree(Vw[k]).sparse_distance_matrix(cKDTree(Vw[k]),.010,output_type='coo_matrix').tocoo();_,a_=np.unique(np.round(Vw[k]/.003),axis=0,return_inverse=True);a_=a_.ravel();a_=1/np.bincount(a_)[a_];M=sp.coo_matrix((np.exp(-.5*(d.data/.0042)**2)*a_[d.col],(d.row,d.col)),(len(k),)*2).tocsr()+sp.diags(a_);M=sp.diags(1/np.asarray(M.sum(1)).ravel())@M;x=Vw[k];b=x.copy()
        for _ in range(5):b=b+.5*(M@b-b);b=b-.47*(M@b-b)
        globals()['SO']=(k,M,(b-x))
    k,M,ev=SO;y=y.copy();d=(y-Vw)[k];g=(h*us)[k][:,None]
    for _ in range(it):d+=.6*g*(M@d-d)
    y[k]=Vw[k]+d+(g*ev if it>8 else 0);return y
def smooth(y,free):                                              # what is still a sharp fold after that is rubbed round
    y=y.copy();e=np.unique(np.sort(np.vstack([Tw[:,[0,1]],Tw[:,[1,2]],Tw[:,[2,0]]]),1),axis=0);n=len(y);k=np.bincount(e.ravel(),minlength=n)
    for _ in range(40):
        x=y[Tw];a=unit(np.cross(x[:,1]-x[:,0],x[:,2]-x[:,0]));c=(a[ED[:,2]]*a[ED[:,3]]).sum(1);b=(c<np.cos(np.radians(38)))&(rest_c>np.cos(np.radians(38)))
        if not b.any():break
        h=np.zeros(n);h[ED[b][:,:2].ravel()]=1;h[Tw[ED[b][:,2:]].ravel()]=1;m=np.zeros((n,3))
        for i,j in((0,1),(1,0)):np.add.at(m,e[:,i],y[e[:,j]])
        y+=(m/np.maximum(k,1)[:,None]-y)*(h*free*.35)[:,None]
    return y
_e={}
for a,t in enumerate(Tw.tolist()):
    for j in range(3):_e.setdefault(tuple(sorted((t[j],t[j-1]))),[]).append(a)
ED=np.array([(*k,*g) for k,g in _e.items() if len(g)==2]);_x=Vw[Tw];_a=unit(np.cross(_x[:,1]-_x[:,0],_x[:,2]-_x[:,0]));rest_c=(_a[ED[:,2]]*_a[ED[:,3]]).sum(1)
nrm=lambda P:normals(P,Tw);n_r=nrm(Vw);HOW={'foot_down':([55,0,0],[0,0,0]),'foot_up':([-30,0,0],[0,0,0]),'toe_up':([0,0,0],[-60,0,0]),'foot_in':([0,0,-28],[0,0,0]),'foot_out':([0,0,20],[0,0,0])};FIT={};KEEP={};HA,HB=.85,.95
for name,(fv,tv) in HOW.items():
    A,q,y=ideal(fv,tv);KEEP[name]=(A,q,y);inv=np.linalg.inv(A);d=ap_(inv,y)-Vw;d[~us]=0;d[np.abs(d).max(1)<3e-6]=0;ny=nrm(y);dn=np.einsum('nij,nj->ni',inv[:,:3,:3],ny)
    dn=unit(dn)-unit(np.einsum('nij,nj->ni',inv[:,:3,:3],np.einsum('nij,nj->ni',A[:,:3,:3],n_r)));mv=(np.abs(d).max(1)>0)[:,None];dn=dn*mv
    ks=[[2,0.]];full=float(max(np.abs(fv+tv)))
    for t in(.25,.5,.75):
        A2,q2,y2=ideal([v*t for v in fv],[v*t for v in tv]);e=ap_(np.linalg.inv(A2),y2)-Vw;e[~us]=0;ks.append([round(full*t,1),round(float((e*d).sum()/(d*d).sum()),3)])
    ks.append([full,1]);FIT[name]=ks;print('shape',name,'most mm %.1f'%(np.linalg.norm(d,axis=1).max()*1000),'strength',ks)
    for s in'lr':
        M=made[s];g=M['m'];a=np.zeros((len(R1),3),'f4');b=np.zeros((len(R1),3),'f4');src=M['src'];on=np.arange(len(src))[src<of];a[M['at']+on]=d[src[on]]*g;b[M['at']+on]=dn[src[on]]*g
        # the seam, the leg above it and the old skin below it, from which the leggings are cut
        lo=np.nonzero((R0[:seg['body'][1],0]*g[0]>0)&(R0[:seg['body'][1],1]<.2)&(R0[:seg['body'][1],1]>.07)&(np.abs(R0[:seg['body'][1],0])<.3))[0];pl=np.r_[lo,M['at']+np.nonzero(src>=of)[0]];_,t_,c_=nearest(R1[pl]*g,Vw,Tw);a[pl]=(d[Tw[t_]]*c_[...,None]).sum(1)*g;b[pl]=(dn[Tw[t_]]*c_[...,None]).sum(1)*g
        S1=np.concatenate([S1,a[None]]);S2=np.concatenate([S2,b[None]]);sh.append(f'fix_{name}_{s}')
for name,ks in FIT.items():
    b='ball_' if name[:3]=='toe' else 'foot_';side=name in('foot_in','foot_out');neg=name in('foot_up','toe_up','foot_in');k=[[-a if neg else a,v] for a,v in ks];k=k[::-1] if neg else k
    for s in'lr':drv['correctives'].append({'shape':f'fix_{name}_{s}','bone':b+s,'angle':'foot_side' if side else 'foot','keys':k})
ax={'foot':{},'foot_side':{}}
for s,g in(('l',1),('r',-1)):
    for b,p in(('foot_','calf_'),('ball_','foot_')):ax['foot'][b+s]=[round(float(v),6) for v in N[bi[p+s],:3,:3].T@np.array([1,0,0.])];ax['foot_side'][b+s]=[round(float(v),6) for v in N[bi[p+s],:3,:3].T@np.array([0,0,1.*g])]
drv['foot_axes']={'about':'angle foot: how far the foot is bent down (+) or up (-) at the ankle, or the toes at the toe bone. angle foot_side: how far the sole is turned out (+) or in (-). Both in degrees: take the turn of the bone against its resting place, both in the space of the bone above it (now times resting inverse), write it as axis times degrees, and take the part along the axis given here for the bone.',**ax}
for i,k in enumerate(ST):                                        # their strength in the standing and sitting poses
    for c in drv['correctives']:
        if str(c.get('angle'))[:4]!='foot':continue
        b=c['bone'];p=('calf_' if b[:4]=='foot' else 'foot_')+b[-1];t=(np.linalg.inv(L[i][bi[p]])@L[i][bi[b]])[:3,:3]@(NI[bi[p]]@N[bi[b]])[:3,:3].T;a=np.degrees(Ro.from_matrix(t).as_rotvec())@np.array(ax[c['angle']][b]);wt[k][c['shape']]=round(float(np.interp(a,*zip(*c['keys']))),4)
print('strength in the clips',{k:{n:v for n,v in wt[k].items() if v and any(n[4:-2]==f for f in FIT)} for k in ST[::3]})

# the old skin under the hem bends with the new skin
for s,M in made.items():
    g=M['m'];lo=np.setdiff1d(np.unique(oldf),np.unique(keep));lo=lo[(R0[lo,0]*g[0]>0)&(R0[lo,1]>.06)];pt=M['pt'];_,t_,c_=nearest(R0[lo]*g,pt,M['T']);j_,v_=four((M['Z'][M['T'][t_]]*c_[...,None]).sum(1));J1[lo],W1[lo]=j_,v_

# ---------------------------------------------------------------- the leggings at the ankle: they hang on the lower leg alone, so the hem stays level; round the ankle they lie on the skin at the same height
ci=np.nonzero((R1[:,1]>.084)&(R1[:,1]<.172)&(np.abs(R1[:,0])<.3)&np.isin(np.arange(len(R1)),np.unique(IX1)))[0];cP=np.zeros((len(FIT),2,len(ci),3),'f4');cN=np.zeros_like(cP);b_=1-sm(.148,.170,R1[ci,1]);DW=dense(J1[ci],W1[ci])
def hull(p,T,c,d,y):                                             # the outermost place of the skin p in the direction d from the middle c, at the height y
    x=p[T];lo,hi=x[:,:,1].min(1),x[:,:,1].max(1);o=np.full(len(y),np.nan)
    for i in range(len(y)):
        yi=y[i]+1.3e-6;t=x[(lo<yi)&(hi>yi)];s=t[:,:,1]-yi;e=[]   # a hair higher than the point, so the plane never goes exactly through a corner
        for a,b in((0,1),(1,2),(2,0)):
            f=s[:,a]*s[:,b]<0;q=np.full((len(t),2),np.nan);r=s[f,a]/(s[f,a]-s[f,b]);q[f]=t[f,a][:,[0,2]]*(1-r)[:,None]+t[f,b][:,[0,2]]*r[:,None];e.append(q)
        e=np.stack(e,1);z_=np.isnan(e[:,:,0]);u_=np.where(z_[:,0:1],e[:,1],e[:,0]);v_=np.where(z_[:,2:3],e[:,1],e[:,2]);u_=u_-c[i];v_=v_-c[i];D=d[i];cr=lambda a,b:a[...,0]*b[...,1]-a[...,1]*b[...,0];k=v_-u_;den=cr(D,k);ok=np.abs(den)>1e-12;r=cr(u_,k)[ok]/den[ok];g_=cr(u_,D)[ok]/den[ok];h=r[(g_>=-1e-4)&(g_<=1+1e-4)&(r>0)]
        if len(h):o[i]=h.max()
    return o
for si,(s,g) in enumerate((('l',1),('r',-1))):
    m=R1[ci,0]*g>0;k=ci[m];P0=R1[k]*np.array([g,1,1]);ys=np.linspace(.08,.18,26);cen=[]
    for y in ys:f=np.abs(Vw[:,1]-y)<.006;f&=us;q=Vw[f][:,[0,2]];cen.append((q.min(0)+q.max(0))/2)
    cen=np.array(cen);c=np.c_[np.interp(P0[:,1],ys,cen[:,0]),np.interp(P0[:,1],ys,cen[:,1])];d=P0[:,[0,2]]-c;r0=np.linalg.norm(d,axis=1);d/=r0[:,None];h0=hull(Vw,Tw,c,d,P0[:,1])
    for fi,name in enumerate(HOW):
        y_=KEEP[name][2];h=hull(y_,Tw,c,d,P0[:,1]);up_=np.zeros(len(h))
        for st in range(1,29):                                     # in front of the raised foot the back of the foot comes up under the hem: there the cloth is pushed up as little as possible
            bad=(h-h0>(.011 if name=='foot_up' else .024))&(up_==(st-1)*.0015)
            if not bad.any():break
            up_[bad]=st*.0015;h[bad]=hull(y_,Tw,c[bad],d[bad],P0[bad,1]+up_[bad])
        assert not np.isnan(h-h0)[b_[m]>0].any(),(name,int(np.isnan(h-h0)[b_[m]>0].sum()));e=np.where(np.isnan(h-h0),0,h-h0);nb2=cKDTree(P0).query(P0,k=14)[1]
        # the hem slides up as one straight edge: nothing at the heel, evenly more towards the front, just as much as the foot needs
        if up_.any():
            low=P0[:,1]<.118;z_=P0[:,2];fz=np.clip((z_-z_[low].min())/(z_[low&(P0[:,1]>.095)].max()-z_[low].min()),0,1)**1.3;k_=low&(fz>.3)&(up_>0);fa=np.clip((.171-P0[:,1])/.083,0,1);U=(up_[k_]/(fz*fa)[k_]).max() if k_.any() else 0;up_=U*fz*fa;h=hull(y_,Tw,c,d,P0[:,1]+up_);e=np.where(np.isnan(h-h0),0,np.minimum(h-h0,.011 if name=='foot_up' else .024))
        for _ in range(6):e=.5*e+.5*e[nb2].mean(1)
        e+=.0006*sm(.0003,.003,np.abs(e));xn=P0.copy();xn[:,1]+=up_;xn[:,[0,2]]+=d*e[:,None]
        A_,_,_=KEEP[name];own=blend(DW[m],*HOW[name]);skinp=ap_(own,P0+S1[sh.index(f'fix_{name}_{s}')][k]*np.array([g,1,1]));cP[fi,si][m]=((xn-P0)*b_[m][:,None]+(skinp-P0)*(1-b_[m])[:,None])*np.array([g,1,1])
        if s=='l':lw=(P0[:,1]<.11);print('leggings',name,'at the hem: out most %.1f mm, in %.1f'%(e[lw].max()*1000,-e[lw].min()*1000,),'pushed up most %.1f'%(up_[lw].max()*1000))
fo_=[cF,cB,bi['foot_r'],bi['ball_r']];cw=DW.copy()
for s in'lr':t=(DW[:,bi['foot_'+s]]+DW[:,bi['ball_'+s]])*b_;cw[:,bi['calf_'+s]]+=t;cw[:,bi['foot_'+s]]*=1-b_;cw[:,bi['ball_'+s]]*=1-b_
# where some weight of the foot is left (the soft change upwards) the shape must allow for the turn that is left
for fi,name in enumerate(HOW):
    for si,(s,g) in enumerate((('l',1),('r',-1))):
        m=R1[ci,0]*g>0;M_=np.array([g,1,1]);Zl=cw[m].copy();Zq=np.zeros_like(Zl);Zq[:,cF],Zq[:,cB]=Zl[:,bi['foot_'+s]],Zl[:,bi['ball_'+s]];B_=blend(Zq,*HOW[name]);P0=R1[ci[m]]*M_;cP[fi,si][m]=(ap_(np.linalg.inv(B_),P0+cP[fi,si][m]*M_)-P0)*M_
tc=IX1[np.isin(IX1,ci).all(1)];at_=np.full(len(R1),-1);at_[ci]=np.arange(len(ci));tc=at_[tc];nn0=normals(R1[ci],tc)
# the cloth triangles are big, so the round skin can come through in the middle of them: measured at corners, edges and middles, at the full, 3/4 and half bend, and the corners are moved out until the skin stays inside
ring=Tw[(Vw[Tw][:,:,1]>-.01).all(1)]
def fitcloth(fi,name,si,g,test=False):
    m=R1[ci,0]*g>0;M_=np.array([g,1,1]);P0=R1[ci[m]]*M_;no=np.full(len(ci),-1);no[m]=np.arange(m.sum());T=no[tc];T=T[(T>=0).all(1)];E_=np.unique(np.sort(np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1),axis=0);n=len(P0)
    I=np.vstack([np.c_[np.arange(n),np.arange(n),np.arange(n)],np.c_[E_,E_[:,1]],np.c_[E_[:,1],E_[:,0],E_[:,0]],T]);c3=np.vstack([np.tile([1,0,0.],(n,1)),np.tile([.5,.5,0.],(len(E_),1)),np.tile([.75,.125,.125],(len(E_),1)),np.full((len(T),3),1/3)])
    Zl=cw[m];Zq=np.zeros_like(Zl);Zq[:,cF],Zq[:,cB]=Zl[:,bi['foot_'+'lr'[si]]],Zl[:,bi['ball_'+'lr'[si]]];A,q,y=KEEP[name];dS=ap_(np.linalg.inv(A),y)-Vw;full=max(np.abs(np.array(HOW[name])).ravel());same=cKDTree(P0).query_pairs(2e-6,output_type='ndarray');near_=cKDTree(P0).query(P0,k=10)[1]
    def need(V,x):
        p=(x[I]*c3[...,None]).sum(1);k=(p[:,1]>.076)&(p[:,1]<.178);cc=np.c_[np.interp(p[:,1],ys,cen_[si][:,0]),np.interp(p[:,1],ys,cen_[si][:,1])];d=p[:,[0,2]]-cc;r=np.linalg.norm(d,axis=1);d/=r[:,None];o=np.zeros(len(p));o[k]=np.nan_to_num(hull(V,ring,cc[k],d[k],p[k,1])-r[k],nan=-.01);return o,d
    e0,_=need(Vw,P0);e0=np.maximum(e0,-.0010);P=cP[fi,si][m]*M_;rep=[]
    for it in range(1 if test else 4):
        for t in(1,.75,.5):
            H=[[v*t for v in h] for h in HOW[name]];st=float(np.interp(full*t,*zip(*FIT[name])));B=blend(Zq,*H);e,d=need(ap_(blend(Zw,*H),Vw+st*dS),ap_(B,P0+st*P));e-=e0;rep.append(e.max()*1000);e+=(.0012 if name in("foot_up","foot_in") else .0005)*(e>-.0012)
            if test:continue
            e=np.clip(np.where(e>.022,0,e),0,.008);u=np.zeros(n);D=np.zeros((n,2))
            for k in range(3):
                h=c3[:,k]>0;np.maximum.at(u,I[h,k],e[h])
            if len(same):b=np.maximum(u[same[:,0]],u[same[:,1]]);np.maximum.at(u,same[:,0],b);np.maximum.at(u,same[:,1],b)
            u=np.maximum(u,.7*u[near_].mean(1));v=np.zeros((n,3));v[:,[0,2]]=d[:n]*u[:,None];P+=np.einsum('nij,nj->ni',np.linalg.inv(B[:,:3,:3]),v)/max(st,.3)
    cP[fi,si][m]=P*M_;return rep
cen_=[]
for s,g in(('l',1),('r',-1)):cen_.append(cen)                     # the foot is worked out on one side, the other one is its mirror
for fi,name in enumerate(HOW):
    if name=='toe_up':continue
    for si,g in((0,1),(1,-1)):
        a=fitcloth(fi,name,si,g,True);fitcloth(fi,name,si,g);b=fitcloth(fi,name,si,g,True)
        if si==0:print('leggings',name,'skin comes closer than at rest by mm (full, 3/4, half)',np.round(a,1),'after fitting',np.round(b,1))
ky2=np.unique(np.round(R1[ci],6),axis=0,return_inverse=True)[1].ravel()
def wn(p):n=np.zeros((ky2.max()+1,3));x=p[tc];c=np.cross(x[:,1]-x[:,0],x[:,2]-x[:,0]);[np.add.at(n,ky2[tc[:,k]],c) for k in range(3)];return unit(n)[ky2]
w0_=wn(R1[ci])
for fi in range(len(FIT)):
    for si in(0,1):cN[fi,si]=(wn(R1[ci]+cP[fi,si])-w0_)*(np.abs(cP[fi,si]).max(1)>0)[:,None]
w.update(cl_i=ci,cl_w=cw.astype('f4'),cl_s=np.array([f'fix_{n}_{s}' for n in HOW for s in'lr']),cl_p=cP.reshape(-1,len(ci),3),cl_n=cN.reshape(-1,len(ci),3))
