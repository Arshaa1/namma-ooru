# OUT=<work folder>/out python nail_paint.py : done once. The thumb nail had a wedge of skin in it; it is painted again as one whole plate: the good half of the old outline on both sides, pale moon, short white edge, soft fold round it.
# Works on hand/pictures/hands_skin.png and hands_normal.png and on master/textures/hands_orm.png.
from griplib import *
from PIL import Image
from scipy import ndimage
from scipy.spatial import ConvexHull
U=(np.load(OUT+'/hands.npz')['UV'][:nh]-[2.0695,.0745])/.895;F={k:HERE+'/'+p for k,p in(('skin','pictures/hands_skin.png'),('normal','pictures/hands_normal.png'),('orm','../../../master/textures/hands_orm.png'))};I={k:np.array(Image.open(f).convert('RGB')).astype('f8') for k,f in F.items()}
n='thumb';ax=unit(JR[n][3]-JR[n][2]);m=W[:,BI[n+'_03']]>.6;nn=np.array([.41,.01,.91]);nn=unit(nn-ax*(nn@ax));sd=np.cross(ax,nn);c=JR[n][3]
def raster(H):                                                   # dot of the picture -> place on the thumb (across, along, up; mm) and light direction
    g=np.full((H,H,6),np.nan);px=U*H-.5;v=np.c_[(P0-c)@sd*1000,(P0-c)@ax*1000,(P0-c)@nn*1000,N0]
    for t in T[m[T].all(1)]:
        q=px[t];lo=np.maximum(np.floor(q.min(0)).astype(int)-1,0);hi=np.minimum(np.ceil(q.max(0)).astype(int)+1,H-1);X,Y=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1));e,h=q[0]-q[2],q[1]-q[2];D=e[0]*h[1]-e[1]*h[0]
        if abs(D)<1e-9:continue
        u=(h[1]*(X-q[2,0])-h[0]*(Y-q[2,1]))/D;w=(e[0]*(Y-q[2,1])-e[1]*(X-q[2,0]))/D;k=(u>-.02)&(w>-.02)&(u+w<1.02);g[Y[k],X[k]]=(u[...,None]*v[t[0]]+w[...,None]*v[t[1]]+(1-u-w)[...,None]*v[t[2]])[k]
    on=np.isfinite(g[...,0]);d,i=ndimage.distance_transform_edt(~on,return_indices=True);o=g[i[0],i[1]];return o,d<5
H=I['orm'].shape[0];g,on=raster(H);up=(g[...,3:]@nn)>.05;old=on&up&(I['orm'][...,1]<100);q=g[old][:,:2];hu=ConvexHull(q);p=q[hu.vertices]
# the outline: the hull, its corners rounded, as distance from the middle in 120 directions
mid=(p.min(0)+p.max(0))/2;th=np.linspace(-np.pi,np.pi,121)[:-1];cr=np.r_[p,p[:1]]-mid;r=np.zeros(120)
for i,a in enumerate(th):
    d=np.array([np.cos(a),np.sin(a)])
    for s,e in zip(cr[:-1],cr[1:]):
        M=np.c_[d,s-e]
        if abs(np.linalg.det(M))>1e-9:
            u,w=np.linalg.solve(M,s)
            if u>0 and -1e-9<=w<=1+1e-9:r[i]=max(r[i],u)
mi=lambda v:np.interp(np.angle(np.exp(1j*(np.pi-th))),np.r_[th,np.pi],np.r_[v,v[0]]);good=sm(-.25,.25,-np.cos(th));r=r*good+mi(r)*(1-good);r=ndimage.gaussian_filter1d(r,4,mode='wrap');print('nail wide %.1f long %.1f mm'%tuple(np.ptp(np.c_[r*np.cos(th),r*np.sin(th)],axis=0)),'notch filled, dots',int(len(q)))
def inside(x,y):x,y=x-mid[0],y-mid[1];return np.interp(np.arctan2(y,x),np.r_[th,np.pi],np.r_[r,r[0]])-np.hypot(x,y)   # mm inside the outline
ov=np.median(I['orm'][old],0);near=ndimage.binary_dilation(old,iterations=9);flat=ndimage.binary_dilation(near,iterations=22)&~near&on
for k in I:                                                      # first the old nail goes: the skin round it grows over it
    a=I[k].copy();a[near]=np.median(a[flat],0) if k!='normal' else [128,128,255];b=a.copy();w=near.astype(float)[...,None]
    for _ in range(300 if k=='skin' else 0):q=slice(max(np.nonzero(near)[0].min()-3,0),np.nonzero(near)[0].max()+3),slice(max(np.nonzero(near)[1].min()-3,0),np.nonzero(near)[1].max()+3);b[q]=b[q]*(1-w[q])+ndimage.uniform_filter(b[q],(3,3,1))*w[q]
    I[k]=b
for k in I:
    a=I[k];h=a.shape[0];G,o=(g,on) if h==H else raster(h);f=inside(G[...,0],G[...,1]);f=np.where(o&((G[...,3:]@nn)>-.35),f,-9.);M=sm(-.10,.20,f)[...,None]
    if k=='orm':v=ov;z=a*(1-M)+v*M
    elif k=='skin':
        pl=np.broadcast_to(np.array([236.,176.,158.]),a.shape).copy();y=G[...,1];x=G[...,0]-mid[0];lo=mid[1]+r[np.argmin(np.abs(th+np.pi/2))]*-1;mo=(1-sm(.75,1.05,np.hypot(x/3.6,(y-lo)/3.1)))[...,None];pl+=(np.array([238.,190.,172.])-pl)*mo
        s=1-sm(-.15,.15,inside(G[...,0],y+1.35));s=(s*(y>mid[1]))[...,None];pl+=(np.array([243.,216.,198.])-pl)*s;z=a*(1-M)+pl*M
        dark=np.exp(-((f+.22)/.28)**2)*(f>-2.5)*o;far=1;z=z+(np.array([196.,122.,96.])-z)*(dark*far*.34*(1-M[...,0]))[...,None]
    else:
        inn=sm(.15,.5,f)[...,None];z=a*(1-inn)+np.array([128,128,255.])*inn;lev=np.tanh(f/.22)*.035*(f>-3);px=np.nanmedian(np.linalg.norm(np.diff(G[...,:3],axis=1),axis=-1)[(f>-1)[:,1:]&(f<9)[:,1:]]);new=(np.abs(f)<.9)
        gy,gx=np.gradient(lev,px);w=ndimage.gaussian_filter(new.astype(float),1.5)[...,None];N_=unit(np.dstack([-gx,gy,np.ones_like(gx)]));z=z*(1-w)+(N_*127.5+127.5)*w
    Image.fromarray(np.clip(z+.5,0,255).astype('u1')).save(F[k],compress_level=9);print(k,'done')
