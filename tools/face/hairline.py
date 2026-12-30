# the first fine hairs along the hairline, drawn on the skin
import sys;sys.path.insert(0,'.')
from raster import *
from PIL import ImageDraw
rng=np.random.default_rng(5);d,P,PL,B,ID,F,I=load();uv=np.array(d['uv']).reshape(-1,2);q=np.load('q1.npy');S=512
bp=raster(uv,I,q[ID],S,0,0,.375);x,y,z=[bp[:,:,c] for c in range(3)]
L=np.array([[0,.0375],[.35,.034],[.65,.0215],[.9,.004],[1.1,-.013],[1.28,-.024],[1.42,-.022],[1.56,-.011],[1.78,-.017]])
ang=np.arctan2(x,z+.012);e=y-1.69-np.interp(np.abs(ang),L[:,0],L[:,1])      # metres above the line
ok=~np.isnan(e)&(np.abs(ang)<1.5);gy,gx=np.gradient(np.where(ok,e,np.nan));K=4
im=Image.new('L',(S*K,S*K),0);D=ImageDraw.Draw(im);ys,xs=np.where(ok&(e>-.0045)&(e<.012))
for i in rng.permutation(len(ys))[:5200]:
    r,c=ys[i],xs[i];v=e[r,c]
    if rng.random()>np.clip((v+.0045)/.0075,0.03,1): continue
    dx,dy=gx[r,c],gy[r,c];n=np.hypot(dx,dy)
    if not np.isfinite(n) or n<1e-9: continue
    dx,dy=dx/n,dy/n;s=np.sign(ang[r,c]) or 1;a=.55*s+rng.normal(0,.28);dx,dy=dx*np.cos(a)-dy*np.sin(a),dx*np.sin(a)+dy*np.cos(a)
    l=rng.uniform(7,15);p=[(c*K,r*K)]
    for k in range(1,5): b=.12*s*k;p.append((c*K+(dx*np.cos(b)-dy*np.sin(b))*l*k,r*K+(dx*np.sin(b)+dy*np.cos(b))*l*k))
    D.line(p,fill=int(np.clip(70+v*22000,50,235)),width=int(rng.integers(2,4)))
a=np.array(im.resize((S,S),Image.LANCZOS)).astype(float)
Image.fromarray(np.stack([a]*3,2).clip(0,255).astype('uint8')).save('../../img/hairline_w.webp',quality=82,method=6)
