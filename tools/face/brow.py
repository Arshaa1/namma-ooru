import sys;sys.path.insert(0,'.')
from raster import *
from PIL import ImageDraw
rng=np.random.default_rng(3);d,P,PL,B,ID,F,I=load();uv=np.array(d['uv']).reshape(-1,2);q=np.load('q1.npy');S=512
bp=raster(uv,I,q[ID],S,.0933,.0667,.1875);bp[np.nan_to_num(bp[:,:,2])<.02]=np.nan
G=2048;im=Image.new('L',(G,G),0);D=ImageDraw.Draw(im)
def curve(t):   # inner end to tail, X and height in mm
    k=np.array([0,.2,.45,.68,.85,1]);return np.interp(t,k,[11.0,19.5,30,41.5,50.5,58.5]),np.interp(t,k,[73.2,76.0,79.2,80.7,79.2,75.8])
ts=np.linspace(0,1,400);cx,cy=curve(ts);sm_=lambda a:np.convolve(np.pad(a,30,mode='reflect',reflect_type='odd'),np.hanning(61)/np.hanning(61).sum(),'valid')
cx,cy=sm_(cx),sm_(cy)
for sx in(-1,1):
    V=np.argwhere(~np.isnan(bp[:,:,0])&(np.sign(np.nan_to_num(bp[:,:,0]))==sx)&(np.nan_to_num(bp[:,:,1])>1.66)&(np.nan_to_num(bp[:,:,1])<1.70)&(np.abs(np.nan_to_num(bp[:,:,0]))<.068));Q=bp[V[:,0],V[:,1]]
    A=np.c_[np.ones(len(Q)),np.abs(Q[:,0]),Q[:,1]-1.677,Q[:,0]**2,np.abs(Q[:,0])*(Q[:,1]-1.677),np.abs(Q[:,0])**3]
    cu=np.linalg.lstsq(A,V[:,1]+.5,rcond=None)[0];cv=np.linalg.lstsq(A,V[:,0]+.5,rcond=None)[0]
    def uvp(X,y): 
        X=X/1e3;y=y/1e3-.077;a=np.array([1,X,y,X*X,X*y,X**3]);return a@cu*4,(a@cv+.0018*((X-.034)/.022)/.1875*S*1)*4
    for i in range(760):
        t=rng.beta(1.05,1.0) ;j=min(399,int(t*399));half=(3.0*min(1,.55+t*2.2)*(1-.72*max(0,(t-.45)/.55)));o=rng.uniform(-1,1)*half
        X0,y0=cx[j]+rng.normal(0,.3),cy[j]+o
        tg=np.arctan2(cy[min(399,j+8)]-cy[max(0,j-8)],cx[min(399,j+8)]-cx[max(0,j-8)])
        up=(.75*(1-t/.22) if t<.22 else 0)+(.42 if o<0 else -.30)*(1 if t>.12 else .4)+rng.normal(0,.10)
        L=rng.uniform(4.0,6.6)*(1-.35*t)*(.75 if t<.1 else 1);a=tg+up;pts=[]
        for f in np.linspace(0,1,7): b=a-up*.45*f;pts.append(uvp(X0+np.cos(b)*L*f,y0+np.sin(b)*L*f))
        dens=int(255*np.clip(.6+t*1.7,0,1)*rng.uniform(.72,1))
        for f in range(6): D.line([pts[f],pts[f+1]],fill=dens,width=max(1,round((3.1 if f<3 else 2.2 if f<5 else 1.2))))
a=np.array(im.resize((S,S),Image.LANCZOS)).astype(float)
Image.fromarray(np.stack([a]*3,2).clip(0,255).astype('uint8')).save('/home/user/namma-ooru/img/brow_w.webp',quality=88,method=6);im.resize((700,700)).save('brow1.png')
