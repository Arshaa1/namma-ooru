# python matte.py <work folder>/out : the skin of the forearm is made less glossy (roughness .62 -> .88 between hand and elbow), so no pale band of light lies on it when the wrist is bent and the arm is seen along its length.
# Only the gloss pictures orm.png and hands_orm.png are touched, same size. Doing it twice changes nothing.
import sys,os,numpy as np
from PIL import Image
from scipy import ndimage
o=sys.argv[1];sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));TOP=.88
def lift(f,P,UV,T,where):
    f=os.path.realpath(f);a=np.array(Image.open(f).convert('RGB'));H,W=a.shape[:2];x=np.abs(P[:,0]);g=np.full((H,W),-1.,'f4');px=UV%1*[W,H]-.5
    for t in T[where(P[T].mean(1))]:
        q=px[t];lo=np.floor(q.min(0)).astype(int);hi=np.ceil(q.max(0)).astype(int)
        if (hi-lo).max()>400:continue
        X,Y=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1));M=np.array([[q[0,0]-q[2,0],q[1,0]-q[2,0]],[q[0,1]-q[2,1],q[1,1]-q[2,1]]]);d=np.linalg.det(M)
        if abs(d)<1e-9:continue
        u,v=np.einsum('ij,jab->iab',np.linalg.inv(M),np.array([X-q[2,0],Y-q[2,1]]));m=(u>-.02)&(v>-.02)&(u+v<1.02)&(X>=0)&(Y>=0)&(X<W)&(Y<H);g[Y[m],X[m]]=(u*x[t[0]]+v*x[t[1]]+(1-u-v)*x[t[2]])[m]
    k=g>0;dist,i=ndimage.distance_transform_edt(~k,return_indices=True);g=np.where(dist<6,g[i[0],i[1]],-1)
    r=np.where(g>0,.60+(TOP-.60)*sm(.43,.52,g)*(1-sm(.715,.765,g)),0);b=a.copy();b[...,1]=np.maximum(a[...,1],np.where(r>.601,r*255+.5,0).astype('u1'))
    b[...,1]=np.where(a[...,1]<115,a[...,1],b[...,1]) if 'hands' in f else b[...,1]        # nails stay glossy
    Image.fromarray(b).save(f,compress_level=9);print(os.path.basename(f),'points changed %.1f %%'%((a!=b).any(-1).mean()*100))
w=np.load(o+'/work.npz');h=np.load(o+'/hands.npz')
lift(o+'/orm.png',w['R0'],w['UV'],w['IX'].reshape(-1,3),lambda c:(np.abs(c[:,0])>.40)&(c[:,1]>1.2))
lift(o+'/hands_orm.png',h['P'],(h['UV']-[2.0695,.0745])/.895,h['IX'].reshape(-1,3),lambda c:np.abs(c[:,0])<.78)
