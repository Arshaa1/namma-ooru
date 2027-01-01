# python paint.py <work folder>/out <captured folder> : the skin that the basic outfit covers (belly, back, upper legs, knees), for the sports swimsuit. Only the pictures: her shape stays as it is, and every dot of skin that is seen beside the basic outfit stays as it was.
# 1. colour, shine and relief even, as on her arms: old painted shade, seams and lines go away. 2. soft forms in the relief: middle line and sides of the belly, navel, spine, shoulder blades. Under the swimsuit the painted dark base layer stays.
import sys,os,re,numpy as np
from PIL import Image
from scipy import ndimage
out,cap=sys.argv[1:3];HERE=os.path.dirname(os.path.abspath(__file__));W=dict(np.load(out+'/work.npz'));R0,UV,T=W['R0'],W['UV'],W['IX'].reshape(-1,3).astype(int);sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
HEM=.098;exec(re.search(r'^def cloth\(.*?(?=^\S)',open(HERE+'/../pack.py').read(),re.S|re.M).group(0))      # the one rule of what the basic outfit covers
old=np.fromfile(cap+'/rest1.raw','f4').reshape(-1,3).astype('f8');n0=len(old);cover=np.maximum(*cloth(np.vstack([old,R0[n0:]]),R0[:,1]));cover[n0:int(W['foot_from'])]=-1
swim=np.load(out+'/swim.npz')['cv'];SIZE=4096
g1=lambda x,s:np.exp(-.5*(x/s)**2)
NAVEL=(1.054,.0046,.0078)                                        # height, half width, half height
def relief(P):                                                   # height of the fine form over the skin, metres; x is the same on both sides
    x,y,z=np.abs(P[:,0]),P[:,1],P[:,2];f=sm(-.03,.005,z);b=sm(-.05,-.09,z);h=np.zeros(len(P))
    on=sm(.99,1.02,y)*(1-sm(1.17,1.21,y));h-=f*on*.0023*g1(x,.0075)*sm(1.05,1.075,y);h-=f*on*.0005*g1(x,.006)*(1-sm(1.03,1.05,y))
    side=.058+.016*sm(.99,1.08,y)-.006*sm(1.10,1.19,y);h-=f*on*.0026*g1(x-side,.0125)
    for yy,d in((1.098,.0006),(1.138,.0006)):h-=f*d*g1(y-yy-.10*(x-.03)**2*40*.1,.0075)*sm(.004,.014,x)*(1-sm(side-.016,side-.002,x))
    h+=f*on*.0016*g1(x-side-.032,.015)                            # the muscle at the side
    n=NAVEL;r=np.sqrt((x/n[1])**2+((y-n[0])/n[2])**2);h-=f*(.0034*np.exp(-.5*(r/.85)**2)-.0007*np.exp(-.5*((r-2.)/.7)**2));h+=f*.0006*g1(x,.006)*g1(y-n[0]-.0092,.0025)
    h-=b*sm(.99,1.02,y)*(1-sm(1.40,1.44,y))*.0016*g1(x,.0075)   # the spine
    s=x-(.056+.030*sm(1.37,1.245,y));low=y-(1.243+.35*np.maximum(x-.088,0));d=np.minimum(s,low);h+=b*.0042*sm(-.012,.012,d)*(1-sm(1.37,1.41,y))*(1-sm(.13,.155,x))   # the shoulder blade: a low flat form with a soft inner edge
    return h
def shade(P):                                                    # colour: a little warmer and darker in the hollows, the navel most
    x,y,z=np.abs(P[:,0]),P[:,1],P[:,2];f=sm(-.03,.005,z);h=relief(P);n=NAVEL;r=np.sqrt((x/n[1])**2+((y-n[0])/n[2])**2);k=f*np.exp(-.5*(np.sqrt(r**2+.25*np.clip((y-n[0])/n[2],-1,0)**2)/.62)**2)*(.75+.25*sm(-1,1,(y-n[0])/n[2]));d=np.clip(-h/.0026,0,1)*(1-k)
    return 1-d[:,None]*np.array([.018,.036,.040])-k[:,None]*np.array([.25,.38,.40])
nape=lambda p:sm(.14,.11,np.abs(p[:,0]))*sm(-.07,-.10,p[:,2])*sm(1.30,1.36,p[:,1])*(1-sm(1.462,1.485,p[:,1]))   # the back of the neck: the old picture had a faint step of colour at its seam (2 of 255). Only the colour is made even there
on=((cover[T]>0).any(1)|(nape(R0)[T]>0).any(1))&(T<n0).all(1);px=UV*SIZE-.5;I=np.zeros((SIZE,SIZE),bool);V=np.zeros((SIZE,SIZE,11),'f4')       # for every dot: place, the two directions of the picture on the body, how deep under the old outfit, under the swimsuit
for t in T[on]:
    q=px[t];lo=np.maximum(np.floor(q.min(0)).astype(int),0);hi=np.minimum(np.ceil(q.max(0)).astype(int),SIZE-1);X,Y=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1));e,h=q[0]-q[2],q[1]-q[2];d=e[0]*h[1]-e[1]*h[0]
    if abs(d)<1e-9:continue
    u=(h[1]*(X-q[2,0])-h[0]*(Y-q[2,1]))/d;v=(e[0]*(Y-q[2,1])-e[1]*(X-q[2,0]))/d;m=(u>-.03)&(v>-.03)&(u+v<1.03);u,v=u[m][:,None],v[m][:,None];p=R0[t];a,b=p[0]-p[2],p[1]-p[2];tu=(a*h[1]-b*e[1])/d;tv=(b*e[0]-a*h[0])/d;tu/=np.linalg.norm(tu)+1e-12;tv/=np.linalg.norm(tv)+1e-12
    c=np.c_[p,cover[t],swim[t]];k=u*c[0]+v*c[1]+(1-u-v)*c[2];V[Y[m],X[m]]=np.c_[k[:,:3],np.tile(np.r_[tu,tv],(len(k),1)),k[:,3:]];I[Y[m],X[m]]=True
dist,i=ndimage.distance_transform_edt(~I,return_indices=True);near=(dist>0)&(dist<14);V[near]=V[i[0][near],i[1][near]];full=I|near
yx=np.nonzero(full);Q=V[yx].astype('f8');P=Q[:,:3];w=sm(.001,.016+.045*sm(1.28,1.36,P[:,1]),Q[:,9])[:,None];bare=(1-sm(.010,.016,Q[:,10]))[:,None]   # w: 0 where the skin was always seen. bare: where the swimsuit does not lie over it
e_=4e-4;hu=(relief(P+Q[:,3:6]*e_)-relief(P-Q[:,3:6]*e_))/(2*e_);hv=(relief(P+Q[:,6:9]*e_)-relief(P-Q[:,6:9]*e_))/(2*e_);sh=shade(P)
SKIN=np.array([224.,173.,139.])
def low(a,m,s):c=ndimage.gaussian_filter(m.astype('f4'),s)+1e-5;return np.stack([ndimage.gaussian_filter(np.where(m,a[...,k],0).astype('f4'),s)/c for k in range(a.shape[-1])],-1)
for name in('skin','orm','normal'):
    a=np.array(Image.open(f'{out}/{name}.png').convert('RGB'));n=a.shape[0];f=SIZE//n
    if f>1:s_=(yx[0]%f==0)&(yx[1]%f==0);at=(yx[0][s_]//f,yx[1][s_]//f)
    else:s_=slice(None);at=yx
    b=a.astype('f4');c=b[at].astype('f8');W_=((np.maximum(w,nape(P)[:,None]) if name=='skin' else w)*bare)[s_]
    if name=='skin':
        good=(np.abs(b-SKIN).sum(-1)<16)&full;fine=b-low(b,good,3.);fine=np.where(good[...,None],fine,0)[at];fine*=np.minimum(1,2.5/np.maximum(np.abs(fine),1e-6));r=(SKIN+.6*fine)*sh+np.random.default_rng(2).normal(0,.5,(len(c),1))
    elif name=='orm':r=c*0;arm=b[at][(np.abs(P[s_][:,0])<.16)&(Q[s_][:,9]<.004)];m=np.median(arm,0);print('shine beside the outfit',m);r+=m;r[:,1]+=6*np.clip((1-sh[s_][:,1])/.3,0,1)
    else:r=np.c_[128-127*np.clip(hu,-.5,.5),128+127*np.clip(hv,-.5,.5),np.full(len(c),255.)]
    d=c*(1-W_)+r*W_;d=np.where(W_>0,d,c);b[at]=d;o=np.clip(b+.5,0,255).astype('u1');o=np.where(np.abs(b-a)<1e-3,a,o);Image.fromarray(o).save(f'{out}/{name}.png',compress_level=3);print(name,'dots painted',int((o!=a).any(-1).sum()),'changed where the skin is seen beside the outfit',int(((o!=a).any(-1)[at]&(Q[s_][:,9]<=0)&(nape(P[s_])<=0)).sum()),flush=True)
