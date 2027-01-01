# python shape.py <work>/out <out> : builds the ponytail on her head, two versions (pony_fine.npz, pony_light.npz). Her head is only read, never changed.
# 1 a round hair form over the flat head, 2 a hairline around it, 3 hair lines from the hairline to the band, 4 strips of strands on these lines in layers, 5 the tail, 6 the band.
import bpy,numpy as np,json,sys
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from scipy.spatial import cKDTree
from scipy.interpolate import PchipInterpolator,CubicSpline
import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from strands import STRIPS
D=dict(np.load(sys.argv[1]+'/work.npz'));OUT=sys.argv[2]
P,I=D['R0'],D['IX'].reshape(-1,3).astype(int);seg={a:(int(b),int(c)) for a,b,c in D['seg']};B0,B1=seg['body']
keep=(I<B1).all(1)&(P[I][:,:,1].min(1)>1.3)&(np.abs(P[I][:,:,0]).max(1)<.2);tree=BVHTree.FromPolygons(P.tolist(),I[keep].tolist())
ear=(I>=seg['ear'][0]).all(1)&(I<seg['ear'][1]).all(1);etree=BVHTree.FromPolygons(P.tolist(),I[ear].tolist())
bones=json.load(open(sys.argv[1]+'/work.json'))['bones'];names=[b if isinstance(b,str) else b.get('name',b) if isinstance(b,dict) else b[0] for b in bones];HEAD=names.index('Head')
Y0,Z0,R0=1.60,-.066,.085;un=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-12)
# ---- a capsule in her head: every place of the hair is a direction on it and a distance
def base(p):c=np.stack([np.zeros(len(p)),np.minimum(p[:,1],Y0),np.full(len(p),Z0)],1);n=un(p-c);return c,n
def skin(p):
    c,n=base(p);o=np.zeros(len(p))
    for i in range(len(p)):
        h=tree.ray_cast(Vector(c[i]+n[i]*.25),Vector(-n[i]),.25);o[i]=.25-h[3] if h[0] is not None else np.nan
    return o
m=9000;k=np.arange(m)+.5;f=k*2.399963;y=np.linspace(1.44,Y0+R0,m);hs=y>Y0;r=np.where(hs,np.sqrt(np.maximum(R0**2-(y-Y0)**2,0)),R0);S=np.stack([r*np.cos(f),y,Z0+r*np.sin(f)],1)
rh=skin(S);S=S[~np.isnan(rh)];rh=rh[~np.isnan(rh)];T=cKDTree(S);dd,nn=T.query(S,120)
def blur(x,s):w=np.exp(-.5*(dd/s)**2);return (w*x[nn]).sum(1)/w.sum(1)
rr=rh+.004
for s in [.016]*10:rr=np.maximum(blur(rr,s),rh+.004)
for s in(.012,.012):rr=blur(rr,s)
d2,n2=T.query(S,12)
def field(v,p):d,n=T.query(p,30);w=np.exp(-.5*(d/.0058)**2)+1e-9;return (w*v[n]).sum(1)/w.sum(1)
def onbase(p):c,n=base(p);return c+n*R0
# ---- the hairline of her left side, from the middle of the forehead to the middle of the neck: y and z as seen from the side
HL=np.array([[1.6750,.018,0],[1.6742,.0165,.018],[1.6690,.011,.036],[1.657,-.002,.052],[1.640,-.0115,.064],[1.622,-.020,.071],[1.603,-.034,.076],[1.580,-.0530,.078],[1.590,-.066,.079],[1.603,-.073,.078],[1.6100,-.086,.078],[1.6080,-.101,.077],[1.599,-.112,.074],[1.580,-.119,.068],[1.558,-.121,.064],[1.540,-.120,.058],[1.524,-.126,.048],[1.514,-.130,.036],[1.511,-.136,.018],[1.512,-.139,0]])
L=np.stack([HL[:,2],HL[:,0],HL[:,1]],1);L=np.vstack([L,(L*[-1,1,1])[-2:0:-1],L[:1]]);tt=np.r_[0,np.cumsum(np.linalg.norm(np.diff(onbase(L),axis=0),axis=1))];LEN=tt[-1];tt/=LEN;hl=CubicSpline(tt,onbase(L),bc_type='periodic')
TIE=np.array([0,1.640,-.16]);TB=onbase(TIE[None])[0];AX=un(np.array([0,.30,-.95]))
earT=onbase(np.array([[.074,1.660,-.088]]))[0]
fr=tt[:len(HL)];tS=fr[7];tE=fr[10]                              # the sideburn and the top of the ear
WF=PchipInterpolator([0,fr[1],fr[4],fr[6],fr[8],fr[10],fr[12],fr[14],.5],[0,0,.22,.62,.95,.60,.20,0,0])
def noise(t,seed=3,A=((9,.0016),(23,.0013),(61,.0011))):
    R=np.random.default_rng(seed);return sum(a*np.sin(6.283*(k*t+R.random())) for k,a in A)
def curve(t,s,rough=True):                                       # place on the capsule. s 0 = hairline, 1 = band
    t=t%1;p0=hl(t);q0=np.where(t<.5,t,1-t);side=np.where(t<.5,1,-1);mid=un((p0+TB)/2-[0,Y0,Z0]);mid=np.array([0,Y0,Z0])+mid*R0
    w=WF(q0);e=earT*np.stack([side,np.ones_like(side),np.ones_like(side)],1);mid=mid*(1-w[:,None])+e*w[:,None]
    low=np.interp(q0,[fr[11],fr[14],.5],[0,.25,.3]);mid=mid+low[:,None]*.0
    if rough:p0=p0+un(mid-p0)*(noise(t)-.0035)[:,None]
    s=s[:,None];return onbase(p0*(1-s)**2+2*mid*s*(1-s)+TB*s*s)
ring=np.stack([np.array([1.,0,0]),un(np.cross(AX,[1.,0,0]))]);RING=TB+(base(TB[None])[1][0])*(field(rr,TB[None])[0]-R0)+AX*.0075
SHELL=dict(t=np.linspace(0,1,241)[:-1])
hp=onbase(hl(np.linspace(0,1,900,endpoint=False)));ht=cKDTree(hp)
def put(p,h,t,s):                                                # from the capsule to the real hair: h = height in the hair, 0 = on the skin, 1 = the outer form
    c,n=base(p);d,_=ht.query(p);e=np.clip(d/.038,0,1);full=e*e*(3-2*e);sk=field(rh,p);sd=np.abs(n[:,0]);up_=np.clip(n[:,1],0,1)**2;top=np.maximum(field(rr,p)+.0030-.0045*sd+.0030*up_,sk+.0060-.0022*sd);wd=np.clip((sd-.72)/.25,0,1);wd=wd*wd*(3-2*wd)*.8;top=top*(1-wd)+(sk+.0046)*wd;r=sk+.0007+(top-sk-.0007)*full*h
    near=np.clip((s-.80)/.2,0,1);near=near*near*(3-2*near);q=c+n*r[:,None]
    i=(s<.97)
    o=un((q-RING)-((q-RING)@AX)[:,None]*AX);goal=RING+o*(.0108+.0015*h)[:,None] if np.ndim(h) else RING+o*(.0108+.0015*h)
    return q*(1-near[:,None])+goal*near[:,None],n
def clear(q,gap=.0006):                                          # never under her skin
    c,n=base(q);s=skin(q);r=((q-c)*n).sum(1);d=np.nan_to_num(s+gap-r,nan=0);return q+n*np.maximum(d,0)[:,None]
class Hair:
    def __init__(s):s.v=[];s.n=[];s.u=[];s.c=[];s.w=[];s.i=[];s.k=0;s.tag=[]
    def grid(s,V,N,U,C,tag):                                     # rows along the hair x columns across
        a,b=V.shape[:2];i=np.arange(a*b).reshape(a,b)+s.k;q=np.stack([i[:-1,:-1],i[1:,:-1],i[:-1,1:],i[:-1,1:],i[1:,:-1],i[1:,1:]],-1).reshape(-1,3);s.i.append(q);s.k+=a*b
        for l,x,c in((s.v,V,3),(s.n,N,3),(s.u,U,2),(s.c,C,3)):l.append(np.asarray(x,float).reshape(-1,c))
        s.tag+=[tag]*(a*b)
def uv(strip,x,v):a,b=STRIPS[strip];return np.stack([a+(b-a)*x,v],-1)
def along(path):return un(np.gradient(path,axis=0))
def make(fine,seed=11):
    R=np.random.default_rng(seed);K=Hair();q=(lambda a,b:a if fine else b)
    # the cap: a closed layer of strands just under the outer form
    nt,ns=q(200,84),q(36,16);t=np.linspace(0,1,nt+1);s=np.linspace(0,1,ns+1)**1.25;tg,sg=np.meshgrid(t,s);p=curve(tg.ravel(),sg.ravel());V,N=put(p,.66,tg.ravel(),sg.ravel());V=clear(V)
    rep=8;u=(tg*rep)%1.0000001
    V=V.reshape(ns+1,nt+1,3);N=N.reshape(ns+1,nt+1,3)
    for a in range(rep):
        i=slice(a*nt//rep,(a+1)*nt//rep+1);uu=np.linspace(0,1,i.stop-i.start);g=np.broadcast_to(uu,(ns+1,len(uu)));vv=np.broadcast_to(sg[:,:1]*.85,(ns+1,len(uu)));ao=.62*(1-.45*np.clip((sg[:,i]-.85)/.15,0,1));K.grid(V[:,i],N[:,i],uv('full',g,vv),np.stack([ao,np.full_like(ao,.5),0*ao+1],-1),'cap')
    # strips of strands over it, in layers
    layers=q([(115,.76,.0150,'a'),(120,.88,.0125,'b'),(140,1.0,.0098,'c'),(90,1.06,.0075,'thin')],[(56,.80,.019,'a'),(56,.96,.016,'c'),(26,1.05,.013,'thin')]);seg_=q(16,8);cols=q(2,1)
    for n,h,wid,st in layers:
        for k in range(n):
            t0=(k+R.uniform(-.45,.45))/n;a=0 if R.random()<.62 else R.uniform(.05,.4);a+=R.uniform(.03,.075);b=1 if a<.3 or R.random()<.8 else R.uniform(.8,1);s=np.linspace(a,b,seg_+1);dr=R.normal()*.006;x=np.linspace(0,1,cols+1);hw=wid/LEN*R.uniform(.75,1.25);g=s[:,None]*0+x[None]
            tt_=t0+dr*np.sin(s*3)[:,None]+(x[None]-.5)*2*hw/1.0*.5;ss=np.broadcast_to(s[:,None],tt_.shape);p=curve(tt_.ravel(),ss.ravel());l=(s-a)/(b-a);up=np.clip(l/.16,0,1);up=up*up*(3-2*up);ha=h*(.55+.45*up)*(1+R.normal()*.03)
            hh=(ha[:,None]+ (.05*np.sin(np.pi*x))[None]).ravel() if cols>1 else np.repeat(ha,cols+1);V,N=put(p,hh,tt_.ravel(),ss.ravel());V=clear(V,.0009);V=V.reshape(seg_+1,cols+1,3);N=N.reshape(V.shape);T=along(V);side=un(np.cross(T,N));N=un(N+side*((x-.5)*.5)[None,:,None]*(1 if (V[0,-1]-V[0,0])@side[0,0]>0 else -1))
            s2=[st,{'a':'b','b':'c','c':'a','thin':'thin2'}[st]][R.random()<.4];v=.02+.9*l;tone=R.uniform(.35,.68);ao=(.86+.14*h*up)*(1-.35*np.clip((s-.86)/.14,0,1));x2=x if R.random()<.5 else 1-x
            K.grid(V,N,uv(s2,np.broadcast_to(x2,(seg_+1,cols+1)),np.broadcast_to(v[:,None],(seg_+1,cols+1))),np.stack(np.broadcast_arrays(ao[:,None],tone,(1. if a<.08 else 0.)*np.clip(1-l/.5,0,1)[:,None]),-1)+np.zeros((seg_+1,cols+1,1)),'top')
    # the soft edge: baby hairs at the forehead, the temples and the neck, rooted before and behind the hairline
    def baby(n,lo,hi,len_,wid,strip,lift,turn,back=.006):
        for k in range(n):
            q0=R.uniform(lo,hi);t0=q0 if R.random()<.5 else 1-q0;r0=R.uniform(-back,.010);p0=curve(np.array([t0]),np.array([0.]))[0];p1=curve(np.array([t0]),np.array([.12]))[0];n0=base(p0[None])[1][0];d=un(p1-p0);sd=np.cross(d,n0);d=un(d+sd*R.normal()*turn);Ln=len_*R.uniform(.6,1.5);m=q(6,4);l=np.linspace(0,1,m);bend=R.normal()*.2
            c=p0+d*r0;path=c+d*(l*Ln)[:,None]*(1-.25*l[:,None]*abs(bend))+np.cross(d,n0)*(bend*Ln*l**2)[:,None];path=onbase(path);cc,nn_=base(path);dh,_=ht.query(path);sk=skin(path);sk=np.where(np.isnan(sk),field(rh,path),sk);h=.0007+lift*Ln*(l*(1-.55*l))*R.uniform(.5,1.3)+np.clip(l*Ln-r0*0,0,.02)*.10;mid=cc+nn_*(sk+h)[:,None]
            T=along(mid);side=un(np.cross(T,nn_));w=wid*R.uniform(.7,1.3);V=np.stack([mid-side*w/2,mid+side*w/2],1);N=np.stack([nn_,nn_],1);V=clear(V.reshape(-1,3),.0005).reshape(V.shape)
            st=strip[int(R.integers(len(strip)))];K.grid(V,N,uv(st,np.broadcast_to([0.,1.],(m,2)),np.broadcast_to((.02+.96*l)[:,None],(m,2))),np.stack(np.broadcast_arrays(np.full((m,1),1.),.6,1.),-1)+np.zeros((m,2,1)),'baby')
    f=q(1,.42);g=q(1,1.5)
    baby(int(230*f),0,fr[4],.020,.0045*g,('baby2','few','baby2','few2'),.05,.20)          # forehead
    baby(int(170*f),fr[3],fr[8],.021,.0045*g,('baby2','few','baby'),.05,.22)       # temples and sideburns
    baby(int(60*f),fr[8],fr[13],.015,.005*g,('baby','baby2'),.02,.25,.002)           # over and behind the ear
    baby(int(200*f),fr[13],.5,.028,.0075*g,('baby','baby2','few','baby2'),.05,.24,.010)   # neck
    # a few loose hairs: in front of the ears, at the neck, and standing off the head
    def loose(path,w,strip,tone=.5,tag='loose'):
        m=q(9,6);o=CubicSpline(np.linspace(0,1,len(path)),path)(np.linspace(0,1,m));T=along(o);c,n=base(o);side=un(np.cross(T,n));V=np.stack([o-side*w/2,o+side*w/2],1);V=clear(V.reshape(-1,3),.0008).reshape(V.shape);K.grid(V,np.stack([n,n],1),uv(strip,np.broadcast_to([0.,1.],(m,2)),np.broadcast_to(np.linspace(.02,.98,m)[:,None],(m,2))),np.zeros((m,2,3))+[.6 if tag=='fly' else .95,tone,0],tag)
    for sd in(1,-1):
        for k in range(q(5,3)):
            a=np.array([.0740,1.632,-.041])+R.normal(size=3)*[.000,.006,.004];o=R.uniform(.7,1.25);j=lambda:R.normal(size=3)*[.0014,.002,.003];path=np.array([a,a+[.0045,-.030*o,-.003],a+[.0060,-.060*o,-.006]+j(),a+[.004,-.088*o,-.005]+j(),a+[.000,-.112*o,-.008]+j()])*[sd,1,1];loose(path,R.uniform(.003,.006),('few','few2')[int(R.integers(2))])
        for k in range(q(6,3)):
            a=np.array([R.uniform(.030,.056),1.528,-.128]);o=R.uniform(.6,1.2);j=lambda:R.normal(size=3)*[.003,.002,.002];path=np.array([a,a+[.002,-.014*o,-.008],a+[.004,-.034*o,-.008]+j(),a+[.006,-.055*o,-.006]+j()])*[sd,1,1];loose(path,R.uniform(.003,.006),('few','few2')[int(R.integers(2))])
    for k in range(q(150,44)):                                    # hairs that stand a little off
        t0=R.random();a=R.uniform(.02,.5);b=min(a+R.uniform(.3,.6),.97);s=np.linspace(a,b,5);p=curve(np.full(5,t0)+R.normal()*.02*np.linspace(0,1,5)**2,s);V,_=put(p,np.full(5,1.0),0,s);c,n=base(V);l=np.linspace(0,1,5);V=V+n*((np.sin(l*np.pi*.8)*R.uniform(.0005,.0028))[:,None]);loose(V,R.uniform(.003,.006)*g,('few','few2')[int(R.integers(2))],.6,'fly')
    # ---- the tail
    A=CubicSpline([0,.06,.16,.34,.60,.82,1.],np.array([[0,1.6455,-.1895],[0,1.6530,-.2060],[.001,1.6440,-.2290],[.002,1.5900,-.2430],[.001,1.5060,-.2420],[.000,1.4330,-.2340],[-.001,1.3740,-.2290]]))
    A0=RING+AX*.002;fix=lambda s:A(s)+(A0-A(0))*np.clip(1-s/.12,0,1)[:,None]**2
    rx=PchipInterpolator([0,.05,.16,.34,.6,.85,1.06],[.0100,.0145,.0255,.0350,.0340,.0265,.0150]);rz=PchipInterpolator([0,.05,.16,.34,.6,.85,1.06],[.0100,.0140,.0225,.0285,.0265,.0180,.0070])
    def frame(s):a=fix(s);T=un(fix(s+.004)-fix(s-.004));X=np.broadcast_to([1.,0,0],T.shape);Z=un(np.cross(T,X));X=un(np.cross(Z,T));return a,T,X,Z
    m=q(20,12);s=np.linspace(0,.70,m);a,T,X,Z=frame(s);th=np.linspace(0,2*np.pi,q(25,13));sh=.62*np.clip((.705-s)/.42,.001,1)**.6;V=a[:,None]+X[:,None]*(np.cos(th)[None]*(rx(s)*sh)[:,None])[...,None]+Z[:,None]*(np.sin(th)[None]*(rz(s)*sh)[:,None])[...,None];N=un(V-a[:,None]);half=len(th)//2
    for i in(slice(0,half+1),slice(half,len(th))):g_=np.linspace(0,1,i.stop-i.start if i.stop else 0);K.grid(V[:,i],N[:,i],uv('full',np.broadcast_to(g_,(m,len(g_))),np.broadcast_to((.2+.7*s)[:,None],(m,len(g_)))),np.zeros((m,len(g_),3))+[.45,.4,0],'core')
    nl=15;loc=[(np.sqrt((i+.5)/nl)*.86,i*2.39996+R.normal()*.2,R.random()*6.28,R.uniform(.5,1.05)) for i in range(nl)]
    def lock(n,rho,wid,strips,lo,hi,loosen,lift=0):
        m=q(18,13);cc=q(2,1)
        for k in range(n):
            th=(k+R.uniform(-.4,.4))/n*2*np.pi;ro=R.uniform(*rho);L_=R.uniform(lo,hi);s0=R.uniform(0,.05);s=s0+(L_-s0)*np.linspace(0,1,m)**q(1.,1.35);x,y=ro*np.cos(th),ro*np.sin(th);i=int(np.argmin([(x-r*np.cos(b))**2+(y-r*np.sin(b))**2 for r,b,_,_ in loc]));r,b,ph,fq=loc[i];L_*=.90+.12*np.sin(ph*7)
            g_=np.clip((s-.25)/.75,0,1);pull=.62*g_**.8*(1-loosen);px=x+(r*np.cos(b)-x)*pull;py=y+(r*np.sin(b)-y)*pull
            wv=.0125*np.clip((s-.12)/.8,0,1)**1.2;wx=wv*np.sin(6.283*fq*s*1.35+ph)+loosen*.014*g_**2*np.sin(ph*3+th*2);wz=wv*.7*np.cos(6.283*fq*s*1.1+ph*1.7)+loosen*.010*g_**2*np.cos(ph+th)
            a,T,X,Z=frame(s);mid=a+X*(px*rx(s)+wx)[:,None]+Z*(py*rz(s)+wz)[:,None];T=along(mid);rad=un(X*(np.cos(th)*rx(s))[:,None]*1+Z*(np.sin(th)*rz(s))[:,None]*1.3);tw=R.normal()*.45+.25*np.sin(s*5+ph);side=un(np.cross(T,rad));nr=un(np.cross(side,T));side=un(side*np.cos(tw)[:,None]+nr*np.sin(tw)[:,None])
            w=wid*R.uniform(.75,1.3)*np.interp(s,[0,.06,.2,.7,1.1],[.42,.6,1,.9,.55]);X_=np.linspace(-.5,.5,cc+1);V=mid[:,None]+side[:,None]*(X_[None]*w[:,None])[...,None]+(rad[:,None]*((1-4*X_**2)[None]*w[:,None]*.16)[...,None] if cc>1 else 0)
            N=un(rad[:,None]+side[:,None]*(X_*1.1)[None,:,None]);st=strips[int(R.integers(len(strips)))];l=(s-s0)/(L_-s0);deep=.55+.45*np.clip((ro-.45)/.5,0,1);under=1-.28*np.clip(-(rad@np.array([0,0,-1.])),0,1);ao=deep*under*np.interp(s,[0,.05,.15],[.55,.8,1]);tone=R.uniform(.25,.85)
            K.grid(V,N,uv(st,np.broadcast_to(X_+.5,(m,cc+1)),np.broadcast_to((.05+.94*l)[:,None],(m,cc+1))),np.stack(np.broadcast_arrays(ao[:,None],tone,0.),-1)+np.zeros((m,cc+1,1)),'tail')
    if fine:lock(44,(.5,.72),.017,('a','b','tip'),.80,.98,.15);lock(64,(.76,.9),.015,('b','c','tip'),.74,1.03,.25);lock(70,(.92,1.02),.012,('c','tip','b'),.66,1.05,.35);lock(44,(1.0,1.1),.009,('thin','thin2'),.6,1.10,.7);lock(22,(1.02,1.2),.006,('few','few2'),.5,1.08,1.)
    else:lock(18,(.52,.74),.026,('a','tip'),.80,.99,.15);lock(30,(.84,1.0),.021,('b','c','tip'),.70,1.05,.3);lock(14,(1.0,1.1),.013,('thin','thin2'),.65,1.10,.7)
    # ---- the band: a plain elastic, two turns
    BN=Hair();a_,b_=q(28,16),q(9,6);ph=np.linspace(0,2*np.pi,a_+1);qh=np.linspace(0,2*np.pi,b_)
    for o in(-.0021,.0021):
        c=RING+AX*(.0025+o);d=np.cos(ph)[:,None]*ring[0]+np.sin(ph)[:,None]*ring[1];V=c+d[:,None]*(.0128+.0026*np.cos(qh))[None,:,None]+AX*(.0024*np.sin(qh))[None,:,None];N=un(d[:,None]*np.cos(qh)[None,:,None]+AX*np.sin(qh)[None,:,None]);BN.grid(V,N,np.zeros(V.shape[:2]+(2,)),np.ones(V.shape),'band')
    sb=P[:B1];ok=(sb[:,1]>1.3);kt=cKDTree(sb[ok]);ji,wi=D['J'][:B1][ok],D['W'][:B1][ok]
    o={}
    for nm,h in(('hair',K),('band',BN)):
        assert np.isfinite(np.vstack(h.n)).all() and np.isfinite(np.vstack(h.v)).all()
        v=np.vstack(h.v);n=un(np.vstack(h.n));tg_=np.array(h.tag);J=np.zeros((len(v),4),int);J[:]=HEAD;W=np.zeros((len(v),4));W[:,0]=1
        low=(v[:,1]<1.56)&~np.isin(tg_,['tail','core','band']);_,i=kt.query(v[low]);J[low]=ji[i];W[low]=wi[i]
        o.update({nm+'_'+a:b for a,b in(('p',v),('n',n),('uv',np.vstack(h.u)),('c',np.clip(np.vstack(h.c),0,1)),('i',np.vstack(h.i)),('j',J),('w',W),('tag',tg_))})
    return o
if __name__=='__main__':
    for nm,f in(('light',False),('fine',True)):
        o=make(f);np.savez(OUT+f'/pony_{nm}.npz',**o);t=o['hair_tag'][o['hair_i'][:,0]];print(nm,'triangles',len(o['hair_i'])+len(o['band_i']),{k:int((t==k).sum()) for k in np.unique(t)},'points',len(o['hair_p']),'box',o['hair_p'].min(0).round(3),o['hair_p'].max(0).round(3),'nan',int(np.isnan(o['hair_p']).sum()))
