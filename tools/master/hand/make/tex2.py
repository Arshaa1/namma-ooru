# the picture of the hands: colour, roughness, small bumps. Same colour as the arm at the wrist.
from fitlib import *
from scipy import ndimage
from PIL import Image
S=2048;A=np.load('t_a.npz');B=np.load('t_b.npz');C_=np.load('t_c.npz');m=A['m'];a=A['A'];P,n,Q,nq=a[...,:3],unit(a[...,3:6]),a[...,6:9],unit(a[...,9:12]);D=np.load('/home/user/namma-ooru/tools/master/hand/hand.npz');JN=D['joints'];nl=np.load('nails.npz');W=D['W']
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));g=lambda x,s:np.exp(-.5*(x/s)**2)
idx=ndimage.distance_transform_edt(~m,return_distances=False,return_indices=True);sp=lambda x:x[idx[0],idx[1]]
P,n,Q,nq=[sp(x) for x in(P,n,Q,nq)]
enc=lambda c:np.where(c<.0031308,c*12.92,1.055*np.maximum(c,0)**(1/2.4)-.055);dec=lambda c:np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4)
m2=ndimage.binary_dilation(m,iterations=4)
# noise in space, so that no seam shows
rng=np.random.default_rng(5)
def noise(p,f,seed):
    if p.shape[:2]==(S,S):r=np.zeros((S,S));r[m2]=noise(p[m2],f,seed);return r
    L=np.random.default_rng(seed).random((64,64,64)).astype('f4');return ndimage.map_coordinates(L,(p*f).reshape(-1,3).T%64,order=1,mode='grid-wrap').reshape(p.shape[:-1])*2-1
mott=.5*noise(P,140,1)+.3*noise(P,330,2)+.2*noise(P,800,3);fine=.6*noise(P,1900,4)+.4*noise(P,3600,6);patch=noise(P,70,9)*.6+noise(P,38,8)*.4
back=sm(-.25,.35,n[...,1]);palm=1-back                          # in the resting hand the palm looks down
far=sm(-.699,-.730,P[...,0]) if 0 else 1-sm(-.735,-.700,P[...,0])
F=('index','middle','ring','pinky','thumb');pink=np.zeros((S,S));h=np.zeros((S,S));dark=np.zeros((S,S));dry=np.zeros((S,S));nail=np.full((S,S),-1.)
dist=[]                                                          # which finger a point belongs to: the nearest line of bones
for k in range(5):
    d=np.full((S,S),9.)
    for i in range(3):p,q=JN[k,i],JN[k,i+1];v=q-p;t=np.clip(((P-p)@v)/(v@v),0,1);d=np.minimum(d,np.linalg.norm(P-p-t[...,None]*v,axis=-1))
    dist.append(d)
own=np.argmin(np.stack(dist),0)
up=np.array([0,1.,0])
for k,f in enumerate(F):
    J=JN[k];me=(own==k);o=nl[f];c,no,x,z,Bn=o[:3],o[3:6],o[6:9],o[9:12],o[12:]
    r=Q-c;u,v_,hh=r@x,r@z,r@no;th=np.arctan2(v_,u);i=(th+np.pi)/(2*np.pi)*48-.5;b=np.interp(i,np.arange(-1,49),np.r_[Bn[-1],Bn,Bn[0]]);sd=np.where((hh>-.0065)&(np.linalg.norm(r,axis=-1)<.0145),b-np.hypot(u,v_),-1);nail=np.maximum(nail,np.where(me,sd,-1))
    tipd=np.linalg.norm(P-J[3],axis=-1);pink=np.maximum(pink,me*sm(.017,.004,tipd)*.95 if 0 else me*(1-sm(.004,.019,tipd))*.9)
    for j in(range(3)):
        ax=unit(J[j+1]-J[j]);bend=ax if j==0 else unit(ax+unit(J[j]-J[j-1]));s=(P-J[j])@bend;rad=np.linalg.norm(P-J[j]-s[...,None]*bend,axis=-1)
        zf=unit(np.cross(bend,up)) if f!='thumb' else unit(np.cross(bend,unit(D['joints'][4,3]*0+np.array([.45,.55,.70]))))
        dors=(n@up if f!='thumb' else n@unit(np.array([-.25,.35,.75])));lat=(P-J[j])@zf
        near=me&(rad<.016)|((j==0)&(rad<.018)&(k<4))
        if j==0:
            if k<4:pink=np.maximum(pink,.62*g(np.hypot(s+.001,lat*1.1),.0062)*sm(.2,.7,dors))
            continue
        w=.0046 if j==1 else .0032;pink=np.maximum(pink,near*.72*g(s,w*1.15)*sm(.1,.6,dors))
        # wrinkles over the joint: a few short curved lines
        amp=(1. if j==1 else .7)*(1 if f!='thumb' else .8);wav=.00045*noise(P,420,20+k*3+j)
        for q,(o_,e) in enumerate(((-.0036,.55),(-.0019,.9),(0,1.),(.0018,.9),(.0036,.55)) if j==1 else ((-.0014,.8),(.0003,1.),(.0019,.7))):
            ln=g(s-o_*(1 if f!='pinky' else .8)-(lat**2)*(22 if o_<0 else -22)*abs(o_)/.0036-wav,.00026)*g(lat,.0046 if j==1 else .0038)*sm(.25,.65,dors)*near;h-=ln*.00013*e*amp;dark=np.maximum(dark,ln*.42*e*amp)
        # the folds on the inside of the finger
        pal=sm(.15,.6,-dors)
        for o_,e in(((-.0012,1.),(.0011,.8)) if j==1 else ((0,.9),)):
            ln=g(s-o_-wav*.6,.00030)*pal*near;h-=ln*.00020*e;dark=np.maximum(dark,ln*.62*e)
# the fold where a finger leaves the palm
web=[-.8105,-.8150,-.8125,-.8005]
for k in range(4):
    z0=JN[k,0,2];s=P[...,0]-web[k]-.00035*noise(P,420,60+k);lat=P[...,2]-z0-(JN[k,1,2]-z0)*.5
    for o_,e in((0,1.),(.0021,.55 if k in(1,2) else 0)):ln=g(s-o_,.00030)*g(lat,.0062)*sm(.2,.6,-n[...,1]);h-=ln*.00018*e;dark=np.maximum(dark,ln*.55*e)
# lines of the palm (x from the wrist to the fingers, z from the little finger to the index)
def curve(p,w0,w1,depth,tone,seed):
    global h,dark
    p=np.array(p);t=np.linspace(0,1,len(p));tt=np.linspace(0,1,260)
    from scipy.interpolate import CubicSpline
    q=CubicSpline(t,p)(tt);from scipy.spatial import cKDTree
    use=(n[...,1]<.05)&(P[...,0]>-.83)&(P[...,0]<-.698)&m;xy=P[use][:,[0,2]]+.00035*np.stack([noise(P[use],130,seed),noise(P[use],130,seed+1)],1);d,i=cKDTree(q).query(xy);w=w0+(w1-w0)*tt[i];e=np.sin(np.pi*np.clip(tt[i]*.92+.05,0,1))**.45;ln=g(d,w)*e*sm(-.05,.35,-n[use][:,1]);h[use]-=ln*depth;dark[use]=np.maximum(dark[use],ln*tone)
curve([[-.7770,-.1530],[-.7850,-.1360],[-.7885,-.1180],[-.7925,-.1010],[-.8010,-.0910]],.00036,.00026,.00026,.60,30)      # upper line
curve([[-.7770,-.0690],[-.7735,-.0830],[-.7675,-.1010],[-.7600,-.1190],[-.7520,-.1350]],.00036,.00024,.00026,.60,32)      # middle line
curve([[-.7775,-.0685],[-.7680,-.0820],[-.7520,-.0945],[-.7340,-.1015],[-.7170,-.1030]],.00036,.00026,.00026,.60,34)      # round the thumb
curve([[-.7360,-.1130],[-.7560,-.1105],[-.7760,-.1080]],.00022,.00018,.00010,.26,36)
curve([[-.7055,-.0790],[-.7035,-.1000],[-.7048,-.1230]],.00030,.00026,.00016,.42,38);curve([[-.7090,-.0820],[-.7076,-.1000],[-.7088,-.1190]],.00022,.0002,.00010,.26,40)
fanz=noise(P,300,50);cross=np.clip(noise(np.stack([P[...,0]*.35+P[...,2]*.2,P[...,1]*.2,P[...,2]-P[...,0]*.4],-1),900,52)-.45,0,1)*palm*far;dark=np.maximum(dark,cross*.18);h-=cross*.00005
# colour
base=dec(np.array([223.7,172.3,139.])/255);pinkc=dec(np.array([226.,146.,122.])/255);w_=np.load('../hm/out/work.npz');hn_=np.load('../hm/out/hands.npz');bs=np.asarray(Image.open('../hm/out/skin.png').convert('RGB')).astype('f4')/255;br=hn_['body_ring'];C0=D['C'];ns=len(bs);th_=np.arctan2(w_['R0'][br,1]-C0[1],np.where(br<len(w_['R0']),w_['R0'][br,2],0)-C0[2]);uvb=w_['UV'][br];cr=np.stack([dec(np.stack([ndimage.map_coordinates(ndimage.uniform_filter(bs[...,k],9),[uvb[:,1]*ns-.5,uvb[:,0]*ns-.5],order=1) for k in(0,1,2)],1))[:,q] for q in(0,1,2)],1)
th=np.arctan2(P[...,1]-C0[1],P[...,2]-C0[2]);kern=np.exp(-.5*(((th[m2][:,None]-th_[None]+np.pi)%(2*np.pi)-np.pi)/.12)**2);kern/=kern.sum(1,keepdims=True);armc=np.zeros((S,S,3));armc[m2]=kern@cr;print('arm at the wrist',enc(cr.mean(0))*255)
palmc=dec(np.array([231.,172.,146.])/255);redc=dec(np.array([176.,104.,82.])/255)
c=base+(armc-base)*(1-far)[...,None]*m2[...,None];pm=palm*far;c=c+(palmc-c)*(pm*.85)[...,None]
k_=np.clip(pink*(1+.25*patch),0,1)*.62;c=c+(pinkc-c)*k_[...,None]
heel=pm*np.clip(.55*g(np.hypot(P[...,0]+.742,(P[...,2]+.083)),.012)+.5*g(np.hypot(P[...,0]+.745,P[...,2]+.138),.011)+.45*g(P[...,0]+.792,.007),0,1);c=c+(pinkc-c)*(heel*.42*(1+.5*patch))[...,None]
c=c*(1+far*(.030*mott+.035*patch*pm+.014*fine)[...,None]*np.array([.6,1.,1.1]))if 0 else c*(1+(far*(.030*mott+.035*patch*pm+.014*fine))[...,None]*np.array([.6,1.,1.1]))
c=c+(redc-c)*(np.clip(dark,0,1)*far*.62)[...,None]
# nails: pinkish plate, pale moon, short white edge, a soft shadow round it
nm=sm(-.00012,.00022,nail);r_nail=np.zeros((S,S));plate=dec(np.array([236.,176.,158.])/255);moon=dec(np.array([240.,200.,184.])/255);edge=dec(np.array([243.,224.,208.])/255);pl=np.broadcast_to(plate,(S,S,3)).copy();rid=np.zeros((S,S))
for k,f in enumerate(F):
    o=nl[f];cc,no,x,z,Bn=o[:3],o[3:6],o[6:9],o[9:12],o[12:];me=(own==k)&(nail>-.003);r=Q-cc;u,v_=r@x,r@z;front=(Bn[23]+Bn[24])/2;rear=(Bn[0]+Bn[47])/2;wd=(Bn[36]+Bn[12])/2
    e=sm(front-.00125,front-.00085,u+9*v_**2/ (wd*18) )*me;mo=(1-sm(.0021,.0031,np.hypot(u+rear-.0001,v_*.75)))*me;pl=pl+(moon-pl)*(mo*.6)[...,None];pl=pl+(edge-pl)*(e*.75)[...,None];rid+=me*noise(np.stack([u*.02,v_,np.zeros_like(u)],-1),2600,70+k)
    h+=me*nm*.00012*(1-(v_/max(wd,1e-6))**2)*0
c=c+(pl-c)*nm[...,None];fold=g(nail+.00022,.00028)*(nail>-.0025);c=c+(redc-c)*(fold*.34)[...,None];h-=fold*.00010;h+=nm*rid*.000004
ao=1
rough=.605-.0*palm+far*(.03*mott+.03*palm+.05*np.clip(dark,0,1));rough=rough*(1-nm)+.30*nm
h=h+far*(1-nm)*(.0000085*fine*(1-.4*palm)+.0000065*noise(P,1300,11))
# bumps: the finest sculpture (its normals against those of the mesh) and the painted lines
def grad(f):
    f=ndimage.gaussian_filter(f,.6);return np.gradient(f,axis=1),np.gradient(f,axis=0)
b=B['A'];pos=sp(b[...,:3]);n2=unit(sp(b[...,3:6]));n3=unit(sp(C_['A']));du=np.stack([np.gradient(pos[...,k],axis=1) for k in range(3)],-1);dv=np.stack([np.gradient(pos[...,k],axis=0) for k in range(3)],-1);lu,lv=np.linalg.norm(du,axis=-1),np.linalg.norm(dv,axis=-1);inn=ndimage.binary_erosion(m,iterations=2);lu=sp(np.where(inn,lu,0)) ;md=np.median(lu[inn]);lu=np.clip(lu,md*.6,md*1.8);lv=np.clip(lv,md*.6,md*1.8)
tu=unit(du-(du*n2).sum(-1,keepdims=True)*n2);tv=unit(dv-(dv*n2).sum(-1,keepdims=True)*n2);nx,ny,nz=(n3*tu).sum(-1),(n3*tv).sum(-1),np.maximum((n3*n2).sum(-1),.3)
messy=np.zeros((S,S))
for k in range(3):
    c0=(JN[k,0]+JN[k+1,0])/2;messy=np.maximum(messy,(1-sm(.0045,.0085,np.abs(P[...,2]-(JN[k,0,2]+JN[k,1,2]+JN[k+1,0,2]+JN[k+1,1,2])/4)))*sm(.006,.014,c0[0]-P[...,0])*(1-sm(.032,.038,c0[0]-P[...,0])))
messy=np.maximum(messy,1-sm(.004,.012,-.699-P[...,0]));messy=np.maximum(messy,(own==4)*0);keep=(1-messy)*ndimage.gaussian_filter(inn.astype(float),2)*.8
nx,ny=[ndimage.gaussian_filter(q/nz,.8)*keep for q in(nx,ny)];lim=np.maximum(1,np.hypot(nx,ny)/.35);nx/=lim;ny/=lim
gx,gy=grad(np.where(m,h,sp(h)));nx=nx-gx/lu*1.;ny=ny-gy/lv
N_=unit(np.stack([nx,-ny,np.ones_like(nx)],-1));N_=np.where(inn[...,None],N_,sp(N_))
print('bump strength, degrees',np.degrees(np.arccos(np.clip(N_[m][:,2],-1,1))).max().round(1),np.percentile(np.degrees(np.arccos(np.clip(N_[m][:,2],-1,1))),[50,95]).round(1))
o='../hm/out/';im=lambda x:Image.fromarray((np.clip(x,0,1)*255+.5).astype('u1'));c=sp(enc(np.clip(c,0,1)));rough=sp(rough);im(c).save(o+'hands_skin.png');im(np.stack([np.ones_like(rough),rough,np.zeros_like(rough)],-1)).save(o+'hands_orm.png');im((N_+1)/2).save(o+'hands_normal.png');w_=np.hstack([c,(N_+1)/2]);im(w_).resize((2000,1000),Image.LANCZOS).save('tex.png')
