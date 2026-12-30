import sys;sys.path.insert(0,'.')
from raster import *
from PIL import ImageDraw,ImageFilter
rng=np.random.default_rng(7);N=1024;IMG='/home/user/namma-ooru/img/'
d,P,PL,B,ID,F,I=load();uv=np.array(d['uv']).reshape(-1,2);q=np.load('q1.npy');T=ID[I];mm=1e-3
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def gs(d,w): return np.exp(-d*d/(2*w*w))
def blur(a,s):
    r=max(1,int(s*3));k=gs(np.arange(-r,r+1),s);k/=k.sum()
    p=np.pad(a,r,mode='edge');p=np.apply_along_axis(lambda m:np.convolve(m,k,'valid'),0,p);return np.apply_along_axis(lambda m:np.convolve(m,k,'valid'),1,p)
def fblur(a,s):   # fast, wraps round
    f=np.fft.fftfreq(a.shape[0])[:,None]**2+np.fft.rfftfreq(a.shape[1])[None]**2;return np.fft.irfft2(np.fft.rfft2(a)*np.exp(-2*np.pi**2*s*s*f),a.shape)
def noise(s): n=fblur(rng.standard_normal((N,N)),s);return n/n.std()
# light that reaches each point (rays over the half sphere), from the real shape
E=np.array(d['eye']['pos']).reshape(-1,3);EI=np.array(d['eye']['ix']).reshape(-1,3)
hd=[k for k in range(len(q)) if q[k,1]>1.53];hs=set(hd);fr=[k for k in hd if q[k,2]>.0]
tri=np.concatenate([q[np.array([t for t in T if t[0] in hs and q[t[0],2]>-.03])],E[EI]])
n=np.zeros_like(q)
for a in range(3): np.add.at(n,T[:,a],np.cross(q[T[:,1]]-q[T[:,0]],q[T[:,2]]-q[T[:,0]]))
n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12
K=40;i=np.arange(K)+.5;ph=np.pi*(1+5**.5)*i;cz=np.sqrt(1-i/K);sr=np.sqrt(i/K);loc=np.stack([np.cos(ph)*sr,np.sin(ph)*sr,cz],1)
A0,e1,e2=tri[:,0],tri[:,1]-tri[:,0],tri[:,2]-tri[:,0];ao=np.ones(len(q))
import hashlib;key=hashlib.md5(q.tobytes()).hexdigest()[:8]
if os.path.exists('ao_%s.npy'%key): ao=np.load('ao_%s.npy'%key)
else:
    for k in fr:
        w=n[k];t=np.cross(w,[0,1,.01]);t/=np.linalg.norm(t);b=np.cross(w,t);D=loc[:,:1]*t+loc[:,1:2]*b+loc[:,2:]*w;o=q[k]+w*.0004
        s=o-A0;h=np.cross(D[:,None],e2[None]);a=(e1*h).sum(2);f=1/np.where(np.abs(a)<1e-14,1e-14,a);u=f*(s*h).sum(2);qq=np.cross(s,e1);v=f*(D@qq.T);t_=f*(e2*qq).sum(1)
        ao[k]=1-((u>=0)&(v>=0)&(u+v<=1)&(t_>1e-5)&(t_<.03)).any(1).mean()
    np.save('ao_%s.npy'%key,ao)
AT=raster(uv,I,np.concatenate([q[ID],ao[ID][:,None],n[ID]],1),N,0,0,.375);hole=np.isnan(AT[:,:,0]);x,y,z,occ=[np.nan_to_num(AT[:,:,c]) for c in range(4)];X=np.abs(x);u=y-1.6
yy,xx=np.mgrid[0:N,0:N];inside=(~hole)&(xx<985)&(yy<935)
# how deep inside the face area (so its edge stays as it was)
g=inside.astype(float);dep=sm(.72,.995,fblur(g,16))*inside
im=imgs();crop=lambda k:np.array(im[k].crop((0,0,384,384)).resize((N,N),Image.LANCZOS)).astype(float)
O=crop(5)/255;OG=crop(4)/255;OR=np.array(im[6].crop((0,0,384,384)).resize((N,N),Image.BICUBIC)).astype(float)[:,:,1]/255
red=(O[:,:,0]-O[:,:,1]);lipz=(X<.034)&(u<.004)&(u>-.032)&(z>.05)
lm=np.maximum(sm(.27,.40,red),sm(.21,.27,red)*sm(.015,.02,X)*(np.abs(u+.0085)<.006))*lipz;lm=np.where(fblur(lm,3)>.05,lm,0);lip=fblur(sm(.3,.7,fblur(lm,3.2)),2.2)
base=np.array([220,165,130])/255
low=np.stack([fblur(np.where(inside,O[:,:,c],base[c]),30) for c in range(3)],2);C=np.tile(base,(N,N,1))*.6+low*.4
def tint(k,col,a): 
    global C;w=np.clip(k*a,0,1)[:,:,None];C=C*(1-w)+C*np.array(col)*w
fr=sm(.02,.05,z)
tint(gs(X-.043,.016)*gs(u-.022,.013)*fr,(1.0,.86,.82),.5)                               # blood in the cheeks
tint(gs(x,.011)*gs(u-.017,.008)*sm(.09,.1,z),(1.0,.90,.87),.4)                            # tip of the nose
tint(gs(X-.015,.004)*gs(u-.014,.005)*sm(.08,.085,z),(.97,.83,.78),.6)
tint(gs(x,.022)*gs(u+.045,.01)*fr,(1.0,.92,.89),.5)                                       # chin
tint(sm(.075,.1,u)*fr,(1.0,1.0,.98),.5)                                                   # forehead a little yellower
ey=np.hypot((X-.0345)/1.35,(u-.056)); tint(gs(ey,.0105)*fr,(.90,.82,.80),.75)              # round the eyes
tint(gs(X-.031,.009)*gs(u-.0415,.0028)*fr,(.95,.90,.90),.6)                              # under them
tint(gs(X-.034,.0135)*gs(u-(.0665-9*(X-.033)**2),.0028)*fr,(.86,.76,.72),.75)              # the fold of the upper lid
tint(gs(x,.03)*gs(u+.003,.012)*fr*(1-lip),(.985,.93,.91),.6)
# skin is never one colour
m1,m2,m3=noise(26),noise(7),noise(2.2); C*=(1+.006*m1+.005*m2+.007*m3)[:,:,None];rd=noise(18);C[:,:,1]*=1-.006*rd;C[:,:,2]*=1-.007*rd
fk=noise(1.7);C*=(1-.05*sm(2.6,3.6,fk)*gs(u-.03,.03))[:,:,None]
# lips: the same skin, thinner and redder, with fine lines from edge to edge
ups=u>-.0075-.0*X;mid=gs(x,.013)
lc=np.array([.86,.60,.585])*1.0; LC=C*(lc[None,None]*(1+.05*m2[:,:,None]*.5))*np.where(ups,1.0,1.02)[:,:,None]
along=fblur(rng.standard_normal((N,N)),1.0);along=np.fft.irfft2(np.fft.rfft2(rng.standard_normal((N,N)))*np.exp(-2*np.pi**2*((np.fft.fftfreq(N)[:,None]*9)**2+(np.fft.rfftfreq(N)[None]*1.25)**2)),(N,N));along/=along.std()
LC*=(1+.035*along)[:,:,None]; w=(lip*(.86+.06*m2.clip(-1,1)))[:,:,None];C=C*(1-w)+LC*w
# the line between the lips is dark because no light gets in
dk=fblur(np.where(lipz,1-sm(.30,.62,O.sum(2)/3*1.35),0),1.6);C*=(1-.55*np.clip(dk*lip*1.3,0,1))[:,:,None]*1
# light and shade of the shape itself
a=fblur(np.where(inside,occ,1),2.0);sh=1-sm(.0,.82,a);sh=np.where(X>.062,sh*.6,sh);C*=1-sh[:,:,None]*np.array([.42,.60,.66])
nos=sm(.72,.42,a)*(X<.016)*(u>.004)*(u<.026)*(z>.075) if 0 else np.clip((.55-a)/.35,0,1)*(X<.0165)*(u>.006)*(u<.027)*(z>.07);nos=fblur(nos,1.5);C*=1-nos[:,:,None]*np.array([.62,.74,.76])
OUT=C*dep[:,:,None]+O*(1-dep[:,:,None]);OUT[~inside]=O[~inside]
Image.fromarray((OUT.clip(0,1)*255+.5).astype('uint8')).save(IMG+'face_w.webp',quality=88,method=6)
# relief: pores, fine lines, lip creases, the fold of the lid. heights in millimetres
po=fblur(rng.standard_normal((N,N)),1.15)-fblur(rng.standard_normal((N,N)),1.15)*0;po=po-fblur(po,3.2);po/=po.std();pore=-np.clip(-po-.35,0,3)
zone=.35+.65*np.clip(gs(x,.02)*sm(.0,.03,u)*(u<.12)+gs(X-.032,.014)*gs(u-.02,.014)+.5*gs(x,.02)*gs(u+.045,.01),0,1)
h=.048*pore*zone*(1-lip)*(1-gs(ey,.009)); h+=.020*m3*(1-lip)*.35
h+=.055*along*lip; h-=.10*fblur(lip,1.0)*0
h-=.16*gs(u-(.0660-9*(X-.033)**2),.0007)*gs(X-.034,.0115)*fr
for k,(o,a_) in enumerate([(.0405,.05),(.0378,.03)]): h-=a_*gs(u-(o+6*(X-.032)**2),.0006)*gs(X-.030,.009)*fr
h=h*dep;h[~inside]=0;ppm=.267
gx=(np.roll(h,-1,1)-np.roll(h,1,1))/(2*ppm);gy=(np.roll(h,-1,0)-np.roll(h,1,0))/(2*ppm)
keep=np.maximum(1-dep,sm(.058,.07,X))
keep=np.maximum(keep,.55*gs(x,.03)*gs(u+.02,.03));nx=(OG[:,:,0]*2-1)*keep-gx;ny=(OG[:,:,1]*2-1)*keep+gy
rough=.70-.10*gs(x,.016)*sm(0,.03,u)-.05*gs(x,.03)*sm(.07,.1,u)-.05*gs(X-.03,.012)*gs(u-.03,.01)-.24*lip+.04*m2*.6-.03*pore*.5
rough=rough*dep+OR*(1-dep);W_=np.stack([nx*.5+.5,ny*.5+.5,rough],2).clip(0,1);W_[~inside]=np.dstack([OG[:,:,0],OG[:,:,1],OR])[~inside]
Image.fromarray((W_*255+.5).astype('uint8')).save(IMG+'face_wn.webp',quality=90,method=6)
Image.fromarray((np.hstack([O,OUT.clip(0,1),W_])*255).astype('uint8')).resize((2100,700)).save('tex1.png')
# eye: drawn where the ball really shows
eu=np.array(d['eye']['uv']).reshape(-1,2);M=512;ep=raster(eu,EI,E,M,0,0,1.0);bad=np.isnan(ep[:,:,0]);ex,ez,eyy=[np.nan_to_num(ep[:,:,c]) for c in(0,2,1)]
ax=np.abs(ex)-.03462;ay=eyy-1.65613;fz=ez>.055
def eye():
    r=np.hypot(ax-0,ay);an=np.arctan2(ay,ax);R=.0074;n1=np.zeros((M,M))
    for k,amp in((23,1),(37,.8),(61,.7),(97,.5)): n1+=amp*np.sin(k*an+rng.uniform(0,6)+r*900*np.sin(k))
    n1/=2;scl=np.array([.80,.775,.74])[None,None]*np.ones((M,M,1));scl*=1-.10*sm(.010,.017,np.abs(ax))[:,:,None]*np.array([.3,1,1.1]);pk=gs(ax+.0150*1,.0022)*gs(ay+.0036,.003);scl=scl*(1-pk[:,:,None]*.55)+np.array([.72,.40,.36])*pk[:,:,None]*.55
    t=(r/R).clip(0,1);ir=np.array([.165,.088,.05])*(1+.28*n1[:,:,None])*(.75+.75*sm(.38,.7,t)*(1-sm(.78,1,t)))[:,:,None]*(1+.35*sm(.2,-1,ay/R))[:,:,None]
    ir*=(1-.75*sm(.84,1.0,t))[:,:,None];pu=1-sm(.355,.40,t);ir=ir*(1-pu[:,:,None])+.012*pu[:,:,None];e=1-sm(R-.0005,R+.00035,r);c=scl*(1-e[:,:,None])+ir*e[:,:,None]
    c*=(1-.50*sm(.0010,.0075,ay)-.10*sm(-.0045,-.009,ay))[:,:,None];ca=gs(np.hypot(ax*1.0-np.where(ex>0,-1,1)*.0021,(ay-.0027)),.00062);ca=sm(.35,.75,ca);c=c*(1-ca[:,:,None]*.85)+ca[:,:,None]*.85
    c[bad|~fz]=np.array([.80,.76,.72]);return c
c=eye();Image.fromarray((c.clip(0,1)*255).astype('uint8')).save(IMG+'eye_w.webp',quality=90,method=6);Image.fromarray((c.clip(0,1)*255).astype('uint8')).save('eye1.png')
os.system('ls -la %s*_w*.webp'%IMG)
