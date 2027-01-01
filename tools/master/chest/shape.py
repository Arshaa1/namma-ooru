# python chest/shape.py <work folder> : after feet.py. The form of the chest at rest (owner, guide picture 16): lifted, round and soft, a gentle slope from the collarbone, fuller in the lower half, one smooth line from the underarm to the ribs.
# The trunk is read as distance from an upright axis (direction th from the front, height y), the old form is taken away down to the wall of the chest, the new form is laid on it. Each size on its own, so slim and big get the same form in proportion.
# Outside the window (neck, collarbones, shoulders, arms, ribs under the fold, waist, back) not one point moves. Point numbers, triangles, picture places and weights stay.
import sys,os,json,shutil,numpy as np,scipy.sparse as sp
from scipy.interpolate import RegularGridInterpolator,RBFInterpolator
from scipy.ndimage import gaussian_filter
from scipy.spatial import ConvexHull
out=sys.argv[1]
if not os.path.exists(out+'/che_work.npz'):shutil.copy(out+'/work.npz',out+'/che_work.npz')
w=dict(np.load(out+'/che_work.npz'));bn=[b[0] for b in json.load(open(out+'/work.json'))['bones']];sh=[str(s) for s in w['sh']];R0=w['R0'].astype('f8');n0=w['n0'].astype('f8');SP,SN=w['SP'].astype('f8'),w['SN'].astype('f8');seg=int(w['seg'][0][2]);IX=w['IX'].reshape(-1,3).astype(int);iS,iB=sh.index('size_slim'),sh.index('size_big')
unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12);sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
T=IX[(IX<seg).all(1)];T=T[(R0[T][:,:,1]>.95).all(1)];key=np.unique(R0.round(6),axis=0,return_inverse=True)[1].ravel();nk=key.max()+1
def geo(P):
    n=np.zeros((nk,3));c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
    for a in range(3):np.add.at(n,key[T[:,a]],c)
    return unit(n)[key]
armb=[i for i,b in enumerate(bn) if b.startswith(('upperarm','lowerarm','hand','index','thumb','middle','ring','pinky'))];aw=(w['W']*np.isin(w['J'],armb)).sum(1);trunk=T[(aw[T]<.5).all(1)]
ZC=-.05;TH=np.radians(np.arange(-130,130.1,1.));Y=np.arange(1.09,1.4001,.0025);TT,YY=np.meshgrid(TH,Y)
def radius(P):                                                    # the outline of the trunk at every height
    r=np.zeros(TT.shape)
    for k,y in enumerate(Y):
        d=P[:,1]-y-1e-7;t=trunk[(d[trunk].min(1)<0)&(d[trunk].max(1)>0)];q=[]
        for a,b in((0,1),(1,2),(2,0)):i,j=t[:,a],t[:,b];m=d[i]*d[j]<0;i,j=i[m],j[m];q.append(P[i]+(P[j]-P[i])*(d[i]/(d[i]-d[j]))[:,None])
        q=np.vstack(q);a=np.arctan2(q[:,0],q[:,2]-ZC);l=np.hypot(q[:,0],q[:,2]-ZC);o=np.argsort(a);r[k]=np.interp(TH,a[o],l[o])
    return (r+r[:,::-1])/2
def tape(r,y):x=np.array([np.interp(y,Y,r[:,j]) for j in range(len(TH))]);q=np.c_[x*np.sin(TH),x*np.cos(TH)];return q
# ---- the form, for the normal size. x across, y up, in m
F=dict(yc=1.262,xc=.078,up=.120,low=.070,inn=.082,outw=.076,pu=2.1,pl=1.0,soft=.009,fill=.013,fw=.042,tap=.12)     # height and distance from the middle of the fullest place, reach up, down, inwards, outwards, roundness above and below, softness, how much the middle is filled and how wide
F.update(json.loads(os.environ.get('FORM') or '{}'))
GOAL={'normal':90.9,'slim':85.0,'big':107.2};SHIFT={'normal':0,'slim':-.009,'big':.004}     # the tape here leaves out the middle of the back: .8 cm less than the real tape
WIDE={'normal':1,'slim':.96,'big':1.10}
def form(k,r0,rest):
    f=F;yc=f['yc']+SHIFT[k];u=WIDE[k];x0=r0*np.sin(TT);z0=r0*np.cos(TT)+ZC
    bad=(np.abs(np.degrees(TT))<88)&(YY>1.140-.012*sm(np.radians(35),np.radians(55),np.abs(TT))+SHIFT[k]*.5)&(YY<1.338);ok=~bad&(np.abs(np.degrees(TT))<118)&(YY>1.10)&(YY<1.375)|(np.abs(TT)<.02)&bad&(YY>1.30)   # where the old form is taken away
    s=np.zeros_like(ok);s[::4,::5]=1;s&=ok;wall=RBFInterpolator(np.c_[TT[s]*.17,YY[s]],r0[s],smoothing=2e-4,kernel='thin_plate_spline')(np.c_[TT.ravel()*.17,YY.ravel()]).reshape(TT.shape)
    xw=wall*np.sin(TT);b=0
    for g in(1,-1):
        dx=g*xw-f['xc']*u;dy=YY-yc;rho=(dx/np.where(dx>0,f['outw']*u*(1-f['tap']*sm(.0,.07,dy)),f['inn']*u))**2+(dy/np.where(dy>0,f['up'],f['low']*(1+(u-1)*.5)))**2;t=sm(-.045,.03,-dy);p=f['pu']*(1-t)+f['pl']*t;b=b+np.clip(1-rho,0,None)**p
    val=np.exp(-(xw/f['fw'])**2)*np.exp(-((YY-yc+.004)/.045)**2)*f['fill']
    M=(lambda q:sm(1.128-.014*q,1.160-.012*q,YY-SHIFT[k]*.5))(sm(np.radians(30),np.radians(55),np.abs(TT)))*(1-sm(1.325,1.362,YY))*(lambda b_:1-sm(np.radians(96-8*b_),np.radians(120-12*b_),np.abs(TT)))(sm(1.25,1.29,YY));A=.05
    def made(A):
        r=wall+(A*b+val)*np.cos(TT*.62);h=f['soft'];r=gaussian_filter(r,(h/.0025,h/.0031),mode='nearest');e=np.pad(r,((20,20),(0,0)),mode='reflect',reflect_type='odd');a_=np.abs(np.degrees(TT));S1,S2=sm(40,62,a_),sm(56,82,a_);g1,g2=[gaussian_filter(e,q,mode='nearest')[20:-20] for q in((4,6),(7,11))];r=r+(g1-r)*S1;r=r+(g2-r)*S2;return r0+(r-r0)*M      # the side: one smooth curve from the underarm to the ribs
    low=Y<1.195;t0=np.array([hull(tape(r0,y)) for y in Y[low]]);g_=1-sm(np.radians(95),np.radians(118),np.abs(TT[low]));lw=1-sm(1.150,1.195,Y[low])
    def ribs(r):                                                  # the ribs under the fold keep their girth
        for _ in range(4):t1=np.array([hull(tape(r,y)) for y in Y[low]]);r=r.copy();r[low]+=(gaussian_filter((t0-t1)*lw,4)/100/(2*np.pi)*1.6)[:,None]*g_
        return r
    for _ in range(12):r=made(A);g=max(hull(tape(r,y)) for y in np.arange(1.23,1.291,.005)+SHIFT[k]);A+=(GOAL[k]-g)/100/3.2
    r=ribs(r)
    return r,A,wall
def hull(q):h=q[ConvexHull(q).vertices];return np.linalg.norm(h-np.roll(h,1,0),axis=1).sum()*100
V={'normal':R0,'slim':R0+SP[iS],'big':R0+SP[iB]};g0={k:geo(P) for k,P in V.items()};d={};old={'normal':n0,'slim':n0+SN[iS],'big':n0+SN[iB]};body=np.zeros(len(R0),bool);body[:seg]=1
keep=body*(1-sm(.12,.45,aw))
for k,P in V.items():
    r0=radius(P);r1,A,wall=form(k,r0,None);D=RegularGridInterpolator((Y,TH),r1-r0,bounds_error=False,fill_value=0.);a=np.arctan2(P[:,0],P[:,2]-ZC);l=np.hypot(P[:,0],P[:,2]-ZC);rs=RegularGridInterpolator((Y,TH),r0,bounds_error=False,fill_value=0.)(np.c_[P[:,1],a]);e=D(np.c_[P[:,1],a])*keep*(1-sm(.010,.03,np.abs(l-rs)));d[k]=np.c_[np.sin(a)*e,0*e,np.cos(a)*e]
    if os.environ.get('QUICK') and k=='normal':print('th '+' '.join('%4d'%t for t in np.degrees(TH[130:250:8])));[print('%.3f'%Y[i],' '.join('%4.0f'%(v*1000) for v in (r1-r0)[i,130:250:8]),' |',' '.join('%4.0f'%(v*1000) for v in r1[i,130:250:8])) for i in range(0,len(Y),5)]
    j=np.argmin(abs(TH-np.radians(0)));z1=np.where(np.abs(TT)<1.,r1*np.cos(TT)+ZC,-9);q=np.unravel_index(z1.argmax(),z1.shape);print(k,'height of the form %.1f mm'%(A*1000),'fullest point: height %.1f cm, front %.1f, side %.1f'%(Y[q[0]]*100,z1[q]*100,abs(r1[q]*np.sin(TT[q]))*100),'moves mm',(r1-r0).min().round(4)*1000,(r1-r0).max().round(4)*1000)
if os.environ.get('MAP'):print(0)
w0=(SN[iS].copy(),SN[iB].copy());new={};ch=np.zeros(len(R0))
for k,P in V.items():
    g1=geo(P+d[k]);t=np.clip(np.linalg.norm(g1-g0[k],axis=1)/.004,0,1);new[k]=unit(old[k]*(1-t)[:,None]+g1*t[:,None]);ch=np.maximum(ch,t)
R1=R0+d['normal'];n1=np.where((ch>0)[:,None],new['normal'],n0)
for k,i in(('slim',iS),('big',iB)):SP[i]+=d[k]-d['normal'];m=ch>0;SN[i][m]=(new[k]-n1)[m]
w.update(R0=R1.astype(w['R0'].dtype),n0=n1.astype(w['n0'].dtype),SP=SP.astype('f4'),SN=SN.astype('f4'))
if os.environ.get('QUICK'):np.savez(out+'/quick.npz',R0=R1-R0,n0=n1-n0,SP=[d['slim']-d['normal'],d['big']-d['normal']],SN=[SN[iS]-w0[0],SN[iB]-w0[1]]);sys.exit()
if os.path.exists(os.path.dirname(os.path.abspath(__file__))+'/move.py') and not os.environ.get('REST'):exec(open(os.path.dirname(os.path.abspath(__file__))+'/move.py').read())
np.savez(out+'/work.npz',**w)
