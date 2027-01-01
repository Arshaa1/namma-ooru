# python paint.py <work folder>/out : after matte.py. Paints the skin of the feet into the free field of the body picture (one island for both feet): the colour of the leg
# at the seam, pinker heel, sole and toes, nails, fine lines; the small shapes of the CC0 foot (tendons, nail edges, creases) go into the relief picture. Can be done again and again.
import sys,os,numpy as np
from PIL import Image
from scipy import ndimage
o=sys.argv[1];H=os.path.dirname(os.path.abspath(__file__));G=np.load(H+'/foot_geo.npz');w=np.load(o+'/work.npz');unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12);sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
X0,Y0,WW,HH=1904,928,1288,968;Z=4096;SKIN=np.array([224.,172.,139.]);NAIL=np.array([240.,192.,172.])
fr=int(w['foot_from']);R0,n0,UV=w['R0'],w['n0'],w['UV'];T=w['IX'].reshape(-1,3).astype(int);T=T[(T>=fr).all(1)&(R0[T][:,:,0]>0).all(1)]
def lay(uv,T,vals):                                              # values of the points, for every dot of the field
    g=np.zeros((HH,WW,vals.shape[1]),'f4');k=np.zeros((HH,WW),bool);p=uv*Z-[X0,Y0]-.5
    for t in T:
        q=p[t];lo=np.maximum(np.floor(q.min(0)-1).astype(int),0);hi=np.minimum(np.ceil(q.max(0)+1).astype(int),[WW-1,HH-1])
        if (hi<lo).any():continue
        d=(q[1,0]-q[0,0])*(q[2,1]-q[0,1])-(q[2,0]-q[0,0])*(q[1,1]-q[0,1])
        if abs(d)<1e-12:continue
        x,y=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1));a=((x-q[0,0])*(q[2,1]-q[0,1])-(q[2,0]-q[0,0])*(y-q[0,1]))/d;b=((q[1,0]-q[0,0])*(y-q[0,1])-(x-q[0,0])*(q[1,1]-q[0,1]))/d;e=.6/max(np.sqrt(abs(d)),.6);m=(a>=-e)&(b>=-e)&(a+b<=1+e);h=m&(~k[y,x]|((a>=0)&(b>=0)&(a+b<=1)));c=np.stack([1-a-b,a,b],-1)[h];g[y[h],x[h]]=c@vals[t];k[y[h],x[h]]=1
    return g,k
u=np.unique(T);L=T;tan=np.zeros_like(R0);bit=np.zeros_like(R0);e1,e2=R0[L[:,1]]-R0[L[:,0]],R0[L[:,2]]-R0[L[:,0]];d1,d2=UV[L[:,1]]-UV[L[:,0]],UV[L[:,2]]-UV[L[:,0]];D=d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1];D=np.where(abs(D)<1e-12,1e-12,D)[:,None];tt=unit((e1*d2[:,1:]-e2*d1[:,1:])/D);bb=unit(-(e2*d1[:,:1]-e1*d2[:,:1])/D);ar=np.linalg.norm(np.cross(e1,e2),axis=1)[:,None]
for k in range(3):np.add.at(tan,L[:,k],tt*ar);np.add.at(bit,L[:,k],bb*ar)
g,on=lay(UV,L,np.hstack([R0,n0,unit(tan),unit(bit)]))
V3,Q3,U3=G['V3'],G['Q3'].astype(int),G['U3'];k3=(V3[Q3][:,:,1]<.125).all(1);Q3,U3=Q3[k3],U3[k3];n3=np.zeros_like(V3)
for a,b,c in((0,1,2),(0,2,3)):
    c_=np.cross(V3[Q3[:,b]]-V3[Q3[:,a]],V3[Q3[:,c]]-V3[Q3[:,a]])
    for i in(a,b,c):np.add.at(n3,Q3[:,i],c_)
n3=unit(n3);ix=np.arange(len(Q3)*4).reshape(-1,4);h,on3=lay(U3.reshape(-1,2),np.vstack([ix[:,[0,1,2]],ix[:,[0,2,3]]]),np.hstack([n3,V3])[Q3.ravel()])
far=ndimage.distance_transform_edt(~on,return_indices=True)[1];g=g[far[0],far[1]];P=g[...,:3];N=unit(g[...,3:6]);x,y,z=P[...,0],P[...,1],P[...,2]
hn=unit(h[...,:3]);same=on3&(np.linalg.norm(h[...,3:6]-P,axis=-1)<.0025)&((hn*N).sum(-1)>.35);same=ndimage.gaussian_filter(same.astype('f4'),2)*same;calm=np.maximum(.9*(1-sm(-.075,-.055,z))*sm(.022,.040,y),.8*sm(.064,.076,z+.5*np.maximum(x-.085,0))*(1-sm(.5,.9,N[...,1])));fine=(same*(1-sm(.088,.106,y))*(1-calm))[...,None]   # calm: in the grooves beside the heel tendon and between the toes the shape itself is enough, the picture would draw it twice, as a line

hn=unit(N+(hn-N)*fine)
B_=g[...,9:12];T_=g[...,6:9];T_=unit(T_-N*(T_*N).sum(-1,keepdims=True));B_=unit(B_-N*(B_*N).sum(-1,keepdims=True)-T_*(B_*T_).sum(-1,keepdims=True));rel=np.stack([(hn*T_).sum(-1),(hn*B_).sum(-1),np.maximum((hn*N).sum(-1),.2)],-1)
# the nails: middle, direction of the tip, half width, half length (metres); the edges are those of the base mesh
nail=np.zeros((HH,WW));moon=np.zeros((HH,WW))
plate=np.zeros((HH,WW));rim=np.zeros((HH,WW));edge=np.zeros((HH,WW))
for c,t,hw,hl in(((.0787,.0192,.1298),(0,-.321,1),.0079,.0090),((.1039,.0132,.1316),(.038,-.505,1),.0045,.0051),((.1186,.0110,.1218),(.121,-.807,1),.0043,.0047),((.1334,.0092,.1091),(.076,-.824,1),.0040,.0044),((.1435,.0070,.1013),(.126,-.767,1),.0032,.0034)):
    c,t=np.array(c),unit(np.array(t,float));s=unit(np.cross([0,1.,0],t));up=np.cross(t,s);q=P-c;a,b,e=q@s/hw,q@t/hl,q@up;r=(abs(a)**2.8+abs(b)**np.where(b>0,3.5,2.6))**(1/2.8);m=(1-sm(.90,1.04,r))*(np.abs(e)<.0045)*sm(.1,.35,N@up);nail=np.maximum(nail,m);on_=(np.abs(e)<.0045)*sm(.0,.3,N@up);plate=np.maximum(plate,(1-sm(.80,1.0,r))*on_);rim=np.maximum(rim,np.exp(-.5*((r-1.07)/.055)**2)*on_);edge=np.maximum(edge,m*sm(.60,.78,b));moon=np.maximum(moon,m*(1-sm(.28,.5,np.hypot(a*1.0,(b+.95)*1.1))))
# colour
rng=np.random.default_rng(5);noise=lambda s,k=1:(lambda q:q/q.std()*k)(ndimage.gaussian_filter(rng.standard_normal((HH,WW)),s));low=ndimage.gaussian_filter(1-sm(-.90,.10,N[...,1]),5);sole=low*(1-sm(.004,.030,y));blob=lambda c,r:np.exp(-.5*(((P-np.array(c))/np.array(r))**2).sum(-1))
arch=blob([.085,.012,.0],[.020,.02,.032]);pink=np.zeros((HH,WW));pink+=sole*(.48-.30*arch);pink+=.55*blob([.0985,.012,-.108],[.030,.020,.022])*(1-sole);pink+=.45*sm(.112,.137,z+.62*np.maximum(x-.079,0));pink+=.25*sm(.085,.105,z+.62*np.maximum(x-.079,0))*(1-sole)
for c,r in(((.0755,.003,.066),(.014,.012,.016)),((.128,.003,.046),(.012,.012,.016)),((.079,.004,.126),(.010,.010,.010)),((.0985,.002,-.092),(.022,.012,.020))):pink+=.40*sole*blob(c,r)
for c in((.0615,.075,-.064),(.1335,.066,-.077)):pink+=.16*blob(c,[.014,.012,.012])
pink=np.clip(pink,0,1.15)*(1+.10*noise(18))*(1-sm(.070,.098,y));c=SKIN*(1+pink[...,None]*np.array([.012,-.088,-.070]));c=c*(1+noise(5,.004)+noise(1.2,.004))[...,None]
line=np.zeros((HH,WW))                                           # fine lines, metres deep
wob=noise(26,.0009);wb2=noise(40,.0012)
def crease(d,wid,deep,where):global line;line-=deep*np.exp(-.5*(d/wid)**2)*where
ln=z+.62*np.maximum(x-.079,0)
for i,(s0,dp) in enumerate(((.0850,.00016),(.0905,.00012))):crease(ln+wob*1.2-s0,.00045,dp,sole*sm(.064,.072,x)*(1-sm(.140,.148,x)))
for i,s0 in enumerate((-.045,-.022,-.004,.013,.028)):crease(z+wb2*2.2+.25*(x-.095)*(-1)**i-s0,.00040,.00009,sole*blob([.095+.012*(-1)**i,.004,s0],[.017,.03,.02]))
crease(x-.092+wb2*2+.12*(z-.0),.0005,.00007,sole*blob([.092,.004,.005],[.02,.03,.030]))
back=sm(.35,.75,-N[...,2])
for s0,dp,cx,w_,b_ in((.0470,.00006,.1005,.0075,.05),(.0535,.00010,.0970,.0100,-.04),(.0610,.00008,.0995,.0085,.07)):crease(y+wob*1.3+b_*(x-.0985)-9*(x-.0985)**2-s0,.00050,dp,back*blob([cx,s0,-.112],[w_,.03,.02]))
for tx,tz,hw in((.079,.104,.010),(.1035,.1135,.0055),(.1185,.1035,.0052),(.1315,.0935,.0050)):
    for q,dp in((-.0016,.00009),(.0002,.00012),(.0019,.00008)):crease(z+wob*.45-(tz+q),.00030,dp,sm(.35,.7,N[...,1])*np.exp(-.5*((x-tx)/hw)**4))
line+=noise(1.6,.0000035)*(1-nail)*(1-sm(.09,.106,y));line=ndimage.gaussian_filter(line*(1-nail),.7);c*=(1+np.clip(line/.00016,-1,0)*.075)[...,None]
c=c*(1-nail[...,None])+(NAIL*(1+.045*moon[...,None]*np.array([.2,1,1.2])))*nail[...,None];c=c*(1+edge[...,None]*np.array([.010,.055,.075]))*(1-.10*(rim*(1-nail))[...,None]*np.array([.6,1,1]));k=sm(.092,.108,y)[...,None];c=c*(1-k)+(SKIN*(1+noise(1.5,.004))[...,None])*k
du=np.maximum(np.linalg.norm(np.gradient(P,axis=1),axis=-1),4e-5);dv=np.maximum(np.linalg.norm(np.gradient(P,axis=0),axis=-1),4e-5);ins=ndimage.minimum_filter(on,5);line=line+ndimage.gaussian_filter(.00042*plate-.00022*rim,1);rel[...,0]-=np.clip(np.gradient(line,axis=1)/du,-.5,.5)*ins;rel[...,1]+=np.clip(np.gradient(line,axis=0)/dv,-.5,.5)*ins;rel=unit(rel)
rough=.62+.05*pink-.32*nail
grow=ndimage.distance_transform_edt(~on)<14;sp=lambda a:a[far[0],far[1]]
def put(f,a,s=1):
    im=np.array(Image.open(f).convert('RGB'));q=sp(a);m=grow
    if s>1:q=q[:HH//s*s,:WW//s*s].reshape(HH//s,s,WW//s,s,3).mean((1,3));m=m[:HH//s*s,:WW//s*s].reshape(HH//s,s,WW//s,s).any((1,3))
    y,x=Y0//s,X0//s;im[y:y+q.shape[0],x:x+q.shape[1]][m]=(np.clip(q,0,255)+.5).astype('u1')[m];Image.fromarray(im).save(f,compress_level=1);print(os.path.basename(f),'foot painted',m.sum(),'dots')
put(o+'/skin.png',c);put(o+'/normal.png',(rel+1)*127.5);put(o+'/orm.png',np.stack([np.full_like(rough,255),rough*255,np.zeros_like(rough)],-1),2)
print('colour at the seam',c[on&(y>.108)].mean(0).round(1),'top',c[on&(y<.09)&(N[...,1]>.4)&(nail<.1)].mean(0).round(1),'sole',c[on&(sole>.9)].mean(0).round(1),'nail dots',int((nail*on>.5).sum()),'without fine shape',round(float(1-(same>.5)[on&(y<.09)].mean()),3))
if len(sys.argv)>2:Image.fromarray(np.hstack([np.clip(np.where(on[...,None],c,255),0,255),np.where(on[...,None],(rel+1)*127.5,255)]).astype('u1')).save(sys.argv[2])
