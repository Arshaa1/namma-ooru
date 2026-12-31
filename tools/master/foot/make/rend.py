# six guide views of a mesh, plain grey, software z-buffer
import numpy as np;from PIL import Image,ImageDraw
u=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
VW={'top':((0,1,0),(0,0,1)),'inner':((-1,0,0),(0,1,0)),'outer':((1,0,0),(0,1,0)),'front':((0,0.25,1),(0,1,0)),'heel':((0,0.08,-1),(0,1,0)),'sole':((0,-1,0),(0,0,1))}
def raster(P,T,N,cam,up,sz,px,cen,col=None):
    c=u(np.array(cam,float));r=u(np.cross(up,c));v=np.cross(c,r);q=np.stack([(P-cen)@r*px+sz[0]/2,sz[1]/2-(P-cen)@v*px,(P-cen)@c],1);Z=np.full((sz[1],sz[0]),-9.);I=np.full((sz[1],sz[0],3),1.)
    g=np.zeros((len(P),3));
    sh=.28+.62*np.clip(N@u(.55*c+.75*v-.35*r),0,1)+.14*np.clip(N@c,0,1);
    for t in T:
        a=q[t];x0,y0=np.floor(a[:,:2].min(0)).astype(int);x1,y1=np.ceil(a[:,:2].max(0)).astype(int);x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,sz[0]-1),min(y1,sz[1]-1)
        if x1<x0 or y1<y0:continue
        d=(a[1,0]-a[0,0])*(a[2,1]-a[0,1])-(a[2,0]-a[0,0])*(a[1,1]-a[0,1])
        if d>=0:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));w1=((X-a[0,0])*(a[2,1]-a[0,1])-(a[2,0]-a[0,0])*(Y-a[0,1]))/d;w2=((a[1,0]-a[0,0])*(Y-a[0,1])-(X-a[0,0])*(a[1,1]-a[0,1]))/d;w0=1-w1-w2;k=(w0>-1e-6)&(w1>-1e-6)&(w2>-1e-6)
        if not k.any():continue
        z=w0*a[0,2]+w1*a[1,2]+w2*a[2,2];k&=z>Z[Y,X];Z[Y[k],X[k]]=z[k];s=(w0*sh[t[0]]+w1*sh[t[1]]+w2*sh[t[2]])[k];I[Y[k],X[k]]=s[:,None]*(1 if col is None else 1)
    return I
def normals(P,T):
    n=np.zeros_like(P,dtype=float);c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
    for k in range(3):np.add.at(n,T[:,k],c)
    return u(n)
def six(P,T,f,px=2600,sz=(560,760),mir=False):
    N=normals(P,T);w=Image.new('RGB',(sz[0]*6,sz[1]),'white')
    m=P[:,1]<.12;c=(P[m].min(0)+P[m].max(0))/2
    for i,(k,(cam,up)) in enumerate(VW.items()):
        cc=c.copy()
        if k in('inner','outer','front','heel'):cc[1]=.10
        im=raster(P,T,N,cam,np.array(up,float),sz,px,cc);w.paste(Image.fromarray((np.clip(im,0,1)*255).astype('u1')),(i*sz[0],0));ImageDraw.Draw(w).text((i*sz[0]+8,6),k,fill='black')
    w.save(f)
if __name__=='__main__':
    import sys
    z=np.load(sys.argv[1]);Q=z['Q'];six(z['P'].astype(float),np.vstack([Q[:,[0,1,2]],Q[:,[0,2,3]]]),sys.argv[2],2100)
