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
    y_=rigid(Vw,Tw,q,free,60,k);return A,q,fillet(smooth(y_,free),free&(y>.022)) if any(toe) else smooth(y_,free)
def fillet(y,top):                                               # the top of the toe joint: the skin there gets short, so it is drawn as an even round hollow, not as one fold
    y=y.copy();e=np.unique(np.sort(np.vstack([Tw[:,[0,1]],Tw[:,[1,2]],Tw[:,[2,0]]]),1),axis=0);n=len(y);k=np.maximum(np.bincount(e.ravel(),minlength=n),1)[:,None];z=Vw[:,2];h=(top*np.exp(-.5*((z-.050)/.013)**2)*sm(.022,.032,Vw[:,1]))[:,None]
    def lap(v):
        m=np.zeros((n,3))
        for i,j in((0,1),(1,0)):np.add.at(m,e[:,i],v[e[:,j]])
        return m/k-v
    for _ in range(80):y+=.6*h*lap(y);y+=-.25*h*lap(y)
    return y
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
nrm=lambda P:normals(P,Tw);n_r=nrm(Vw);HOW={'foot_down':([55,0,0],[0,0,0]),'foot_up':([-30,0,0],[0,0,0]),'toe_up':([0,0,0],[-60,0,0]),'foot_in':([0,0,-28],[0,0,0]),'foot_out':([0,0,20],[0,0,0])};FIT={}
for name,(fv,tv) in HOW.items():
    A,q,y=ideal(fv,tv);inv=np.linalg.inv(A);d=ap_(inv,y)-Vw;d[~us]=0;d[np.abs(d).max(1)<3e-6]=0;ny=nrm(y);dn=np.einsum('nij,nj->ni',inv[:,:3,:3],ny)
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
