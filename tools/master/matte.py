# python matte.py <work folder>/out : one skin from the elbow to the hand. 1. colour: the forearm gets one clean skin colour (the old picture had greenish and dark patches there), the hand comes to the same colour over 8 cm; fine relief and shade fade out at the join, so no line shows in any skin tone. 2. the skin of the forearm is made less glossy (roughness .62 -> .88 between hand and elbow), so no pale band of light lies on it when the wrist is bent and the arm is seen along its length.
# Only the gloss pictures orm.png and hands_orm.png are touched, same size. Doing it twice changes nothing.
import sys,os,numpy as np
from PIL import Image
from scipy import ndimage
o=sys.argv[1];sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));TOP=.88
def field(f,P,UV,T,where):                                       # for every point of the picture its |x| on the body (-1: not skin of this part)
    a=np.array(Image.open(f).convert('RGB'));H,W=a.shape[:2];x=np.abs(P[:,0]);g=np.full((H,W),-1.,'f4');px=UV%1*[W,H]-.5
    for t in T[where(P[T].mean(1))]:
        q=px[t];lo=np.floor(q.min(0)).astype(int);hi=np.ceil(q.max(0)).astype(int)
        if (hi-lo).max()>1500:print('left out, too wide',hi-lo);continue
        X,Y=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1));M=np.array([[q[0,0]-q[2,0],q[1,0]-q[2,0]],[q[0,1]-q[2,1],q[1,1]-q[2,1]]]);d=np.linalg.det(M)
        if abs(d)<1e-9:continue
        u,v=np.einsum('ij,jab->iab',np.linalg.inv(M),np.array([X-q[2,0],Y-q[2,1]]));m=(u>-.02)&(v>-.02)&(u+v<1.02)&(X>=0)&(Y>=0)&(X<W)&(Y<H);g[Y[m],X[m]]=(u*x[t[0]]+v*x[t[1]]+(1-u-v)*x[t[2]])[m]
    k=g>0;dist,i=ndimage.distance_transform_edt(~k,return_indices=True);return a,np.where(dist<8*W/4096+4,g[i[0],i[1]],-1)
def lift(f,*q):
    f=os.path.realpath(f);a,g=field(f,*q)
    r=np.where(g>0,.60+(TOP-.60)*sm(.43,.52,g)*(1-sm(.715,.765,g)),0);b=a.copy();b[...,1]=np.maximum(a[...,1],np.where(r>.601,r*255+.5,0).astype('u1'))
    b[...,1]=np.where(a[...,1]<115,a[...,1],b[...,1]) if 'hands' in f else b[...,1]        # nails stay glossy
    Image.fromarray(b).save(f,compress_level=9);print(os.path.basename(f),'points changed %.1f %%'%((a!=b).any(-1).mean()*100))
SKIN=np.array([225.,174.,139.]);FLAT=np.array([128,128,255.])   # a colour that every picture format keeps exactly; flat relief
def paint(f,*q):
    f=os.path.realpath(f);a,g=field(f,*q);c=a.astype('f8');n='normal' in f;on=g>0;hand='hands' in f
    if hand:
        near=on*(1-sm(.703,.752,g)) if not n else on*(1-sm(.722,.775,g))      # the relief comes in later than the colour: a crease of the old hand picture lay as a line across the inside of the wrist
       
        if n:c+=(near[...,None])*(FLAT-c)
        else:
            s_=30*a.shape[0]/2048;k=np.maximum(ndimage.gaussian_filter(on.astype('f8'),s_),1e-3);low=np.stack([ndimage.gaussian_filter(np.where(on,c[...,i],0),s_)/k for i in range(3)],-1);c+=(on*(1-sm(.712,.86,g)))[...,None]*(SKIN-low);c+=near[...,None]*(SKIN-c)
    else:c+=(on*sm(.44,.55,g))[...,None]*((FLAT if n else SKIN)-c)
    if hand and not n:c+=(on*sm(.700,.704,g)*(1-sm(.80,.86,g)))[...,None]*(np.random.default_rng(1).random(g.shape)[...,None]-.5)   # the change is so slow that whole steps of colour would show: mix them
    b=np.clip(c+.5,0,255).astype('u1');Image.fromarray(b).save(f,compress_level=9);print(os.path.basename(f),'points changed %.1f %%'%((a!=b).any(-1).mean()*100))
w=np.load(o+'/work.npz');h=np.load(o+'/hands.npz')
lift(o+'/orm.png',w['R0'],w['UV'],w['IX'].reshape(-1,3),lambda c:(np.abs(c[:,0])>.40)&(c[:,1]>1.2))
lift(o+'/hands_orm.png',h['P'],(h['UV']-[2.0695,.0745])/.895,h['IX'].reshape(-1,3),lambda c:np.abs(c[:,0])<.78)
for n in('skin','normal'):
    paint(f'{o}/{n}.png',w['R0'],w['UV'],w['IX'].reshape(-1,3),lambda c:(np.abs(c[:,0])>.40)&(c[:,1]>1.2))
    paint(f'{o}/hands_{n}.png',h['P'],(h['UV']-[2.0695,.0745])/.895,h['IX'].reshape(-1,3),lambda c:np.abs(c[:,0])<.82)
