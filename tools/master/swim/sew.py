# python sew.py <work folder>/out : the sports swimsuit (two pieces: top with wide straps, short high-waist shorts). Cut out of her own skin with even, smooth edges and lifted off it, so it has all her shapes, sizes and bends.
# The body is not touched. Writes swim.npz: the two pieces, and how deep every point of the skin lies under them (cv). pack.py swim makes the GLB, room/pack_room.py swim the file of the test room.
import sys,json,numpy as np,scipy.sparse as sp
from scipy.spatial import cKDTree
out=sys.argv[1];W=dict(np.load(out+'/work.npz'));bone=[b[0] for b in json.load(open(out+'/work.json'))['bones']];R0,N0,IX=W['R0'],W['n0'],W['IX'].reshape(-1,3).astype(int);sh=[str(s) for s in W['sh']];ks=[i for i,s in enumerate(sh) if s.startswith(('size','fix'))];nb=len(bone);n_=len(R0)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
WAIST=(1.012,1.038);HEM=(.752,.760);BAND=(1.152,1.150);NECK=(1.318,1.262)   # metres above the floor, standing: front, back
STRAP=(.078,.130)                                                 # the strap on the shoulder: from x to x, 5.2 cm wide
LIFT={'SwimTop':.0032,'SwimShorts':.0030};ROUND=.0032;DEEP=.0012;BRIDGE={'SwimTop':.012,'SwimShorts':.011}   # how far off the skin; the round of the edge; how far the edge goes in to the skin; how far the cloth may span a hollow
COLOUR=[.008,.018,.066]                                          # dark blue
def top(p):
    x,y,z=abs(p[:,0]),p[:,1],p[:,2];b=sm(-.035,-.085,z);top_=1.455;dn=(top_-NECK[0])*(1-b)+(top_-NECK[1])*b;q=(top_-y)/dn;w=STRAP[0]
    le=(np.abs(x/w)**2.4+np.abs(q)**2.4+1e-12)**(1/2.4);g=np.hypot(np.abs(x/w)**1.4/w/np.maximum(le,.3)**1.4,np.abs(q)**1.4/dn/np.maximum(le,.3)**1.4);neck=np.where(q<0,x-w,(le-1)/np.maximum(g,4))
    t=np.clip((1.43-y)/(1.43-1.292),0,1);xo=STRAP[1]+(.034-.006*b)*t**2.2;arm=(xo-x)/np.sqrt(1+(.11*t**1.2/.138*1)**2)
    low=(1.292-y);arm=np.maximum(arm,np.minimum(low,.20-x));return np.minimum(np.minimum(np.minimum(neck,arm),1.52-y),y-(BAND[0]*(1-b)+BAND[1]*b))
def shorts(p):
    x,y,z=abs(p[:,0]),p[:,1],p[:,2];b=sm(.03,-.11,z);s=sm(.05,.17,x);return np.minimum(np.minimum(WAIST[0]*(1-b)+WAIST[1]*b-y,y-HEM[0]-(HEM[1]-HEM[0])*s),.3-x)
def one(P,e=2e-6):                                               # points on one place (picture seams) get one number
    c=np.round(P/1e-5).astype(np.int64);t=cKDTree(P);pr=t.query_pairs(e,output_type='ndarray');from scipy.sparse.csgraph import connected_components as cc;return cc(sp.coo_matrix((np.ones(len(pr)),(pr[:,0],pr[:,1])),shape=(len(P),)*2))[1]
gr=one(R0);weld=lambda a:(lambda s:(s/np.bincount(gr)[:,None])[gr])(np.stack([np.bincount(gr,a[:,i]) for i in range(a.shape[1])],1))
WD=np.zeros((n_,nb));np.add.at(WD,(np.arange(n_)[:,None],W['J']),W['W']);full=np.hstack([weld(R0),weld(N0),W['UV'],WD]+[weld(W['SP'][i]) for i in ks]+[weld(W['SN'][i]) for i in ks])
def edges(T):e=np.sort(np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1);u,i=np.unique(e,axis=0,return_inverse=True);return u,i.reshape(3,-1).T
def parts(T,m):                                                  # triangles with new points m on their edges -> smaller triangles
    O=[]
    for (a,b,c),(x,y,z) in zip(T.tolist(),m.tolist()):
        n=(x>=0)+(y>=0)+(z>=0)
        if n==0:O.append((a,b,c))
        elif n==3:O+=[(a,x,z),(x,b,y),(z,y,c),(x,y,z)]
        else:
            while not(x>=0 and (n==1 or y>=0)):a,b,c,x,y,z=b,c,a,y,z,x
            O+=[(a,x,c),(x,b,c)] if n==1 else [(x,b,y),(a,x,y),(a,y,c)]
    return np.array(O,int)
def finer(V,T,f,most=.0055):                                     # smaller triangles along the edge, so the line is round and the cloth can turn in softly
    for _ in range(3):
        F=f(V[:,:3]);u,m=edges(T);L=np.linalg.norm(V[u[:,0],:3]-V[u[:,1],:3],axis=1);cut=(L>most)&((np.abs(F[u]).min(1)<.004)|(F[u[:,0]]*F[u[:,1]]<0))
        if not cut.any():break
        i=np.full(len(u),-1);i[cut]=len(V)+np.arange(cut.sum());V=np.vstack([V,(V[u[cut,0]]+V[u[cut,1]])/2]);T=parts(T,i[m])
    return V,T
def line(V,T,F,at):                                              # cuts every triangle along F = at; points nearly on the line are laid on it, so no dust is made
    F=np.where(np.abs(F-at)<.00025,at,F);u,m=edges(T);a,b=F[u[:,0]]-at,F[u[:,1]]-at;cut=a*b<0;t=(a/np.where(cut,a-b,1))[cut][:,None];i=np.full(len(u),-1);i[cut]=len(V)+np.arange(cut.sum());V=np.vstack([V,V[u[cut,0]]*(1-t)+V[u[cut,1]]*t]);F=np.r_[F,np.full(cut.sum(),at)];return V,parts(T,i[m]),F
res={'cv':np.maximum(top(R0),shorts(R0)),'names':np.array(['SwimTop','SwimShorts']),'ks':np.array([sh[i] for i in ks]),'colour':np.array(COLOUR)}
def four(w):w=np.maximum(w,0);j=np.argsort(-w,1,kind='stable')[:,:4];w=np.take_along_axis(w,j,1);w[w<1e-3]=0;w/=w.sum(1,keepdims=True);j[w==0]=0;return j,w
for name,f in(('SwimTop',top),('SwimShorts',shorts)):
    F=f(R0);T=IX[(F[IX]>-.02).any(1)];print(name,'skin triangles',len(T));V,T=finer(full,T,f);print('finer',len(T));F=f(V[:,:3]);r=one(V[:,:3]);F=np.bincount(r,F)[r]/np.bincount(r)[r]
    V,T,F=line(V,T,F,0.);T=T[(F[T]>=0).all(1)&(F[T]>0).any(1)];V,T,F=line(V,T,F,ROUND)
    u=np.unique(T);m=np.full(len(V),-1);m[u]=np.arange(len(u));V,F,T=V[u],F[u],m[T];r=one(V[:,:3]);Q=r[T];T=T[(Q[:,0]!=Q[:,1])&(Q[:,1]!=Q[:,2])&(Q[:,2]!=Q[:,0])];k=r.max()+1;Q=r[T]
    P,N=V[:,:3],V[:,3:6]/np.linalg.norm(V[:,3:6],axis=1,keepdims=True);f1=np.unique(r,return_index=True)[1];e,c=np.unique(np.sort(np.vstack([Q[:,[0,1]],Q[:,[1,2]],Q[:,[2,0]]]),1),axis=0,return_counts=True)
    A=sp.coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(k,k)).tocsr();A=sp.diags(1/np.asarray(A.sum(1)).ravel())@A;p1,n1,F1=P[f1],N[f1],F[f1]
    h=np.zeros(k);free=np.maximum(sm(.004,.02,F1),.8*sm(1.325,1.35,p1[:,1]))*BRIDGE[name]                      # thick cloth spans small hollows instead of sinking in: only outwards
    for _ in range(1500):x_=p1+n1*h[:,None];h=np.clip(np.maximum(.999*h,((A@x_-p1)*n1).sum(1)),0,free)
    for _ in range(6):h=.5*h+.5*(A@h)
    h*=np.maximum(sm(.0,.01,F1),sm(1.325,1.35,p1[:,1]))          # the neckline and the straps are taut too: their edge does not follow every hollow of the neck
    lift=LIFT[name]*np.sqrt(np.clip(1-(1-np.clip(F1/ROUND,0,1)*.86-.14)**2,0,1))*(1-.45*sm(.130,.150,np.abs(p1[:,0]))*sm(1.18,1.21,p1[:,1])*(1-sm(1.33,1.36,p1[:,1])))+h;lift=lift[r][:,None];o=8+nb;M=len(ks);rim=sm(ROUND*1.1,0,F)[:,None]
    # the edges stay even lines in every size and bend too: how they move is made smooth along their own line, and the cloth beside them comes along. Only along the skin, never into it or off it
    from scipy.sparse.linalg import splu
    o=8+nb;M=len(ks);eb=e[c==1];le=np.maximum(np.linalg.norm(p1[eb[:,0]]-p1[eb[:,1]],axis=1),1e-4);bd=np.unique(eb);ib=np.full(k,-1);ib[bd]=np.arange(len(bd));nbd=len(bd);a_,b_=ib[eb[:,0]],ib[eb[:,1]]
    Kb=sp.coo_matrix((np.r_[1/le,1/le,-1/le,-1/le],(np.r_[a_,b_,a_,b_],np.r_[a_,b_,b_,a_])),(nbd,nbd)).tocsc();Mb=sp.diags(np.bincount(np.r_[a_,b_],np.r_[le,le]/2,nbd)).tocsc();D=V[f1][:,o:o+3*M].reshape(k,M,3);dl=np.zeros((nbd,M,3))
    for big,len_ in((True,.045),(False,.014)):
        z_=np.array([sh[i].startswith('size') for i in ks])==big;lu=splu((Mb+len_**2*Kb).tocsc());x_=D[bd][:,z_].reshape(nbd,-1);y_=lu.solve(Mb@lu.solve(Mb@x_));dl[:,z_]=(y_-x_).reshape(nbd,-1,3)
    dl-=(dl*n1[bd][:,None]).sum(2,keepdims=True)*n1[bd][:,None];le=np.maximum(np.linalg.norm(p1[e[:,0]]-p1[e[:,1]],axis=1),1e-4);in_=np.setdiff1d(np.arange(k),bd);Kf=sp.coo_matrix((np.r_[1/le,1/le,-1/le,-1/le],(np.r_[e[:,0],e[:,1],e[:,0],e[:,1]],np.r_[e[:,0],e[:,1],e[:,1],e[:,0]])),(k,k)).tocsr()+sp.diags(np.bincount(np.r_[e[:,0],e[:,1]],np.r_[le,le]/2,k)/.014**2)
    dx=np.zeros((k,M,3));dx[bd]=dl;dx[in_]=splu(Kf[in_][:,in_].tocsc()).solve(-(Kf[in_][:,bd]@dl.reshape(nbd,-1))).reshape(len(in_),M,3);dx-=(dx*n1[:,None]).sum(2,keepdims=True)*n1[:,None];V[:,o:o+3*M]+=dx[r].reshape(len(V),-1);print('edge made even, most mm: sizes %.1f, bends %.1f'%tuple(np.linalg.norm(dl[:,np.array([sh[i].startswith('size') for i in ks])==q_],axis=2).max()*1000 for q_ in(True,False)))
    # the light direction: of the cloth itself (it is not the skin any more where it spans a hollow), round at the edge
    X=p1+n1*lift[f1];g=np.zeros((k,3));fn=np.cross(X[Q[:,1]]-X[Q[:,0]],X[Q[:,2]]-X[Q[:,0]]);[np.add.at(g,Q[:,i],fn) for i in range(3)];g/=np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-12)
    gs=g.copy()
    for _ in range(8):gs=gs+A@gs;gs/=np.linalg.norm(gs,axis=1,keepdims=True)
    w_=sm(.0002,.0015,h)[:,None];nn=n1*(1-w_)+gs*w_;nn/=np.linalg.norm(nn,axis=1,keepdims=True);nn=nn[r]
    dF=np.zeros((k,3))   # the direction out over the edge, in the surface
    e1=p1[Q[:,1]]-p1[Q[:,0]];e2=p1[Q[:,2]]-p1[Q[:,0]];nf=np.cross(e1,e2);ar=np.maximum((nf**2).sum(1),1e-20)[:,None];gf=(np.cross(e2,nf)*(F1[Q[:,1]]-F1[Q[:,0]])[:,None]+np.cross(nf,e1)*(F1[Q[:,2]]-F1[Q[:,0]])[:,None])/ar
    for i in range(3):np.add.at(dF,Q[:,i],gf*np.sqrt(ar))
    dF/=np.maximum(np.linalg.norm(dF,axis=1,keepdims=True),1e-9);nn=nn*(1-rim*.75)-dF[r]*rim*.9;nn/=np.linalg.norm(nn,axis=1,keepdims=True)
    S=[(sh[i],V[:,o+3*a:o+3*a+3]+V[:,o+3*(M+a):o+3*(M+a)+3]*lift,V[:,o+3*(M+a):o+3*(M+a)+3]) for a,i in enumerate(ks)];Y=P+N*lift
    # the hem: the edge goes in to the skin
    Eall=np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);ke=np.sort(r[Eall],1);_,iv,cn=np.unique(ke,axis=0,return_inverse=True,return_counts=True);E=Eall[cn[iv.ravel()]==1];bad=(np.abs(F[E])>1e-9).any(1);b=np.unique(E);mm=np.full(len(V),-1);mm[b]=np.arange(len(b))+len(V)
    if bad.any():q=P[E[bad]].mean(1);print('hole at',q[np.argsort(q[:,0])][::max(1,len(q)//12)].round(3).tolist())
    Y=np.vstack([Y,(P-N*DEEP)[b]]);nn=np.vstack([nn,nn[b]]);UV=np.vstack([V[:,6:8],V[b,6:8]]);w=np.vstack([V[:,8:8+nb],V[b,8:8+nb]]);S=[(s,np.vstack([a,(V[:,o+3*i:o+3*i+3]-V[:,o+3*(M+i):o+3*(M+i)+3]*DEEP)[b]]),np.vstack([d,d[b]])) for i,(s,a,d) in enumerate(S)];T=np.vstack([T,np.c_[E[:,1],E[:,0],mm[E[:,0]]],np.c_[E[:,1],mm[E[:,0]],mm[E[:,1]]]])
    j,w=four(w);print(name,'triangles',len(T),'points',len(Y),'edge',len(E),'holes in the edge',int(bad.sum()),'span most mm %.1f'%(h.max()*1000),flush=True)
    res.update({name+'_'+k_:v for k_,v in dict(P=Y.astype('f4'),N=nn.astype('f4'),UV=UV,J=j,W=w.astype('f4'),IX=T.ravel().astype('u4'),SP=np.stack([s[1] for s in S]).astype('f4'),SN=np.stack([s[2] for s in S]).astype('f4')).items()})
np.savez(out+'/swim.npz',**res)
