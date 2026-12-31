# python matte.py <work folder>/out : one skin from the elbow to the hand. 1. colour: the forearm gets one clean skin colour (the old picture had greenish and dark patches there), the hand comes to the same colour over 8 cm; fine relief and shade fade out at the join, so no line shows in any skin tone. 2. the skin of the forearm is made less glossy (roughness .62 -> .88 between hand and elbow), so no pale band of light lies on it when the wrist is bent and the arm is seen along its length.
# The colour and relief of the hand are painted anew from hand/pictures each time; the rest can be done twice without a change.
import sys,os,numpy as np
from PIL import Image
from scipy import ndimage
o=sys.argv[1];sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));TOP=.88
def field(f,P,UV,T,where,vals=None):                             # for every point of the picture its |x| on the body (-1: not skin of this part); vals: more values of the points that are wanted there too
    a=np.array(Image.open(f).convert('RGB'));H,W=a.shape[:2];x=np.abs(P[:,0])[:,None] if vals is None else np.c_[np.abs(P[:,0]),vals];g=np.full((H,W,x.shape[1]),-1.,'f4');px=UV%1*[W,H]-.5
    for t in T[where(P[T].mean(1))]:
        q=px[t];lo=np.floor(q.min(0)).astype(int);hi=np.ceil(q.max(0)).astype(int)
        if (hi-lo).max()>1500:print('left out, too wide',hi-lo);continue
        X,Y=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1));e,h=q[0]-q[2],q[1]-q[2];d=e[0]*h[1]-e[1]*h[0]
        if abs(d)<1e-9:continue
        X_,Y_=X-q[2,0],Y-q[2,1];u=(h[1]*X_-h[0]*Y_)/d;v=(e[0]*Y_-e[1]*X_)/d;m=(u>-.02)&(v>-.02)&(u+v<1.02)&(X>=0)&(Y>=0)&(X<W)&(Y<H);u,v=u[m][:,None],v[m][:,None];g[Y[m],X[m]]=u*x[t[0]]+v*x[t[1]]+(1-u-v)*x[t[2]]
    k=g[...,0]>0;dist,i=ndimage.distance_transform_edt(~k,return_indices=True);r=np.where((dist<8*W/4096+4)[...,None],g[i[0],i[1]],-1);return a,r[...,0] if vals is None else r
def lift(f,*q):
    f=os.path.realpath(f);a,g=field(f,*q)
    r=np.where(g>0,.60+(TOP-.60)*sm(.43,.52,g)*(1-sm(.715,.765,g)),0);b=a.copy();b[...,1]=np.maximum(a[...,1],np.where(r>.601,r*255+.5,0).astype('u1'))
    b[...,1]=np.where(a[...,1]<115,a[...,1],b[...,1]) if 'hands' in f else b[...,1]        # nails stay glossy
    Image.fromarray(b).save(f,compress_level=9);print(os.path.basename(f),'points changed %.1f %%'%((a!=b).any(-1).mean()*100))
SKIN=np.array([225.,174.,139.]);FLAT=np.array([128,128,255.])   # a colour that every picture format keeps exactly; flat relief
def paint(f,*q):                                                 # the forearm (the picture of the body)
    f=os.path.realpath(f);a,g=field(f,*q);c=a.astype('f8');on=g>0;c+=(on*sm(.44,.55,g))[...,None]*((FLAT if 'normal' in f else SKIN)-c);save(f,a,c)
def save(f,a,c):b=np.clip(c+.5,0,255).astype('u1');Image.fromarray(b).save(f,compress_level=9);print(os.path.basename(f),'points changed %.1f %%'%((a!=b).any(-1).mean()*100))
TENDON,KNUCKLE=.00047,.0006                                      # metres
SRC=os.path.join(os.path.dirname(os.path.abspath(__file__)),'hand/pictures/')
def hands(P,N,UV,T):                                             # the hand, always painted anew from hand/pictures (the first pictures, with the pink of the palm and the lines at the wrist)
    all_=lambda c:np.abs(c[:,0])<9;half=len(P)//2;t=T[(T<half).all(1)]
    # where the back of the hand ends and the palm begins: slow, over the skin itself, so the pink has no edge (at the thumb it had)
    _,u,iv=np.unique(P.round(6),axis=0,return_index=True,return_inverse=True);iv=iv.ravel();from scipy import sparse
    e=np.unique(np.sort(iv[np.vstack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]])],1),axis=0);e=e[e[:,0]!=e[:,1]];M=sparse.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(len(u),)*2).tocsr();M=sparse.diags(1/np.maximum(np.asarray(M.sum(1)).ravel(),1))@M;vb=sm(-.45,.55,N[u,1])
    for _ in range(60):vb=.4*vb+.6*(M@vb)
    a,r=field(SRC+'hands_skin.png',P,UV,t,all_,np.c_[N[:,1],P,vb[iv]]);g,ny=r[...,0],r[...,1];X=r[...,2:5];c=a.astype('f8');on=g>0;back=np.clip(r[...,5],0,1)
    s_=30*a.shape[0]/2048;k=np.maximum(ndimage.gaussian_filter(on.astype('f8'),s_),1e-3);low=np.stack([ndimage.gaussian_filter(np.where(on,c[...,i],0),s_)/k for i in range(3)],-1)
    # one skin with the forearm: the back of the hand up to the knuckles; on the palm only the last 3 cm, there the pink comes in softly
    w_=back*(1-sm(.735,.86,g))+(1-back)*(1-sm(.704,.742,g));c+=(on*w_)[...,None]*(SKIN-low)
    pink=on*(1-back)*sm(.712,.765,g);tips=on*sm(.835,.875,g)*(1-back*.7);c*=1+(pink[...,None]*np.array([.008,-.013,-.009])+tips[...,None]*np.array([.004,-.024,-.018]))
    near=on*(1-sm(.7005,.708,g));c+=near[...,None]*(SKIN-c);c+=(on*sm(.700,.704,g)*(1-sm(.80,.86,g)))[...,None]*(np.random.default_rng(1).random(g.shape)[...,None]-.5)   # the change is slow: whole steps of colour would show, mix them
    save(o+'/hands_skin.png',a,c)
    b=np.array(Image.open(SRC+'hands_normal.png').convert('RGB'));c=b.astype('f8');c+=(on*(1-sm(.7005,.708,g)))[...,None]*(FLAT-c)
    # soft tendons and knuckles on the back of the hand: only in the relief picture, the shape of the open hand stays as it is
    J=np.load(os.path.join(SRC,'../hand.npz'))['joints'];up=sm(.2,.65,ny)*sm(.704,.724,g);h_=np.zeros_like(g);W0=np.array([-.722,-.1075])
    for i in range(4):
        q=X[...,[0,2]];a_=J[i,0][[0,2]];b_=W0+[0,(i-1.5)*-.0052];t_=np.clip((q-a_)@(b_-a_)/((b_-a_)@(b_-a_)),0,1);e=np.linalg.norm(q-a_-t_[...,None]*(b_-a_),axis=-1);h_+=TENDON*[.8,1.,.95,.8][i]*np.exp(-.5*(e/(.0017+.0006*t_))**2)*sm(.02,.2,t_)*(1-sm(.5,1.,t_));h_+=KNUCKLE*np.exp(-.5*(np.linalg.norm((q-a_-[.001,0])/[.0058,.0048],axis=-1))**2)
        if i<3:m_=(a_+J[i+1,0][[0,2]])/2;h_-=KNUCKLE*.7*np.exp(-.5*(np.linalg.norm((q-m_)/[.008,.0032],axis=-1))**2)
    h_=ndimage.gaussian_filter(h_*up,2.);Xs=ndimage.gaussian_filter(X,(1,1,0));du=np.maximum(np.linalg.norm(np.gradient(Xs,axis=1),axis=-1),1e-5);dv=np.maximum(np.linalg.norm(np.gradient(Xs,axis=0),axis=-1),1e-5);z=on*(ndimage.minimum_filter(on,9))*up;c[...,0]-=np.clip(np.gradient(h_,axis=1)/du,-.5,.5)*z*127;c[...,1]+=np.clip(np.gradient(h_,axis=0)/dv,-.5,.5)*z*127
    save(o+'/hands_normal.png',b,c)
w=np.load(o+'/work.npz');h=np.load(o+'/hands.npz')
A=(w['R0'],w['UV'],w['IX'].reshape(-1,3),lambda c:(np.abs(c[:,0])>.40)&(c[:,1]>1.2));B=((h['UV']-[2.0695,.0745])/.895,h['IX'].reshape(-1,3))
JOBS={'orm':lambda:lift(o+'/orm.png',*A),'hands_orm':lambda:lift(o+'/hands_orm.png',h['P'],*B,lambda c:np.abs(c[:,0])<.78),'skin':lambda:paint(o+'/skin.png',*A),'normal':lambda:paint(o+'/normal.png',*A),'hands':lambda:hands(h['P'],h['n'],*B)}
import multiprocessing as mp                                     # the pictures do not depend on each other: side by side
R=[mp.get_context('fork').Process(target=JOBS[k]) for k in (sys.argv[2:] or JOBS)]
for r in R:r.start()
for r in R:r.join()
if any(r.exitcode for r in R):sys.exit(1)
