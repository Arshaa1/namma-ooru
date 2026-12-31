import numpy as np;from scipy.spatial import cKDTree
u=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12);sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
w=np.load('../w/out/hand_work.npz');nb=int(w['seg'][0][2]);R0=w['R0'][:nb];IX=w['IX'].reshape(-1,3).astype(int);IB=IX[(IX<nb).all(1)]
LEN,WID,AX,HEEL,TOEIN,HX=.2600,.0950,.1055,None,1.5,.0985
def tri(Q):return np.vstack([Q[:,[0,1,2]],Q[:,[0,2,3]]])
old=R0[(R0[:,0]>0)&(R0[:,1]<.07)];HEEL=old[:,2].min()
T0=IB[((R0[IB][:,:,0]>0)&(R0[IB][:,:,1]>.06)&(R0[IB][:,:,1]<.33)).all(1)]
def slices(V,T,y):
    t=V[T];m=(t[:,:,1].min(1)<y)&(t[:,:,1].max(1)>y);t=t[m];o=[]
    for i in range(3):
        p,q=t[:,i],t[:,(i+1)%3];k=(p[:,1]-y)*(q[:,1]-y)<0;s=((y-p[k,1])/(q[k,1]-p[k,1]))[:,None];o.append(p[k]+(q[k]-p[k])*s)
    return np.vstack(o)[:,[0,2]]
AN=np.linspace(-np.pi,np.pi,121)[:-1]
class Leg:                                                       # radius of a leg by height and angle about a middle line
    def __init__(s,V,T,ys):
        s.ys=ys;c=[];r=[]
        for y in ys:
            q=slices(V,T,y);m=(q.min(0)+q.max(0))/2;d=q-m;a=np.arctan2(d[:,0],d[:,1]);o=np.argsort(a);a=a[o];l=np.hypot(*d.T)[o];c.append(m);r.append(np.interp(AN,np.r_[a-2*np.pi,a,a+2*np.pi],np.r_[l,l,l]))
        s.c=np.array(c);s.r=np.array(r);k=np.exp(-.5*(np.arange(-6,7)/2.)**2);k/=k.sum();s.r=sum(np.roll(s.r,i-6,1)*k[i] for i in range(13)) if 0 else s.r
    def at(s,y,a):
        i=np.clip(np.searchsorted(s.ys,y)-1,0,len(s.ys)-2);f=np.clip((y-s.ys[i])/(s.ys[i+1]-s.ys[i]),0,1);x=(a+np.pi)/(2*np.pi)*120;j=np.floor(x).astype(int);g=x-j;R=lambda i:s.r[i,j%120]*(1-g)+s.r[i,(j+1)%120]*g
        return s.c[i]*(1-f)[:,None]+s.c[i+1]*f[:,None],R(i)*(1-f)+R(i+1)*f
def base(P,ref=None):                                            # scale, turn straight, flat on the floor
    P=P.astype(float).copy()
    if ref is None:
        f=P[P[:,1]<P[:,1].min()+.055];ref={};
        # straight ahead: the line from the heel to the second toe
        hl=f[f[:,2]<f[:,2].min()+.03];hc=(hl.min(0)+hl.max(0))/2;fr=f[f[:,2]>f[:,2].max()-.045]
        ref['hc']=hc;best=None
        for a in np.radians(np.arange(4,24,.25)):                # narrowest box: the long side of the foot
            c,s=np.cos(a),np.sin(a);x=f[:,0]*c-f[:,2]*s;b=np.ptp(x)
            if best is None or b<best[0]:best=(b,a)
        ref['yaw']=best[1]+np.radians(TOEIN)
    a=ref['yaw'];c,s=np.cos(a),np.sin(a);Q=P.copy();Q[:,0]=P[:,0]*c-P[:,2]*s;Q[:,2]=P[:,0]*s+P[:,2]*c
    if 'k' not in ref:
        f=Q[Q[:,1]<Q[:,1].min()+.055];ref['len0'],ref['wid0'],ref['top']=np.ptp(f[:,2]),np.ptp(f[:,0]),0;z0=f[:,2].min();L=np.ptp(f[:,2]);t=(f[:,2]-z0)/L;h,b=f[t<.25],f[(t>.6)&(t<.8)];h=h[h[:,1].argmin()];b=b[b[:,1].argmin()];ref['pitch']=np.arctan2(h[1]-b[1],b[2]-h[2]);ref['k']=LEN/L;ref['h']=h
    p=ref['pitch'];c,s=np.cos(p),np.sin(p);d=Q-ref['h'];Q=np.c_[d[:,0],d[:,1]*c+d[:,2]*s,-d[:,1]*s+d[:,2]*c]*ref['k']
    return Q,ref
def make(P,ref=None,lead=True):
    Q,ref=base(P,ref)
    if 'z0' not in ref:
        f=Q[Q[:,1]<.05];ref['z0']=f[:,2].min();ref['s']=LEN/np.ptp(f[:,2]);t=f[:,2]>.06;ref['xm']=(f[:,0].min()+f[:,0].max())/2;ref['xw']=WID/np.ptp(f[:,0]);h=f[f[:,2]<ref['z0']+.05];ref['xh']=(h[:,0].min()+h[:,0].max())/2
    Q[:,2]=(Q[:,2]-ref['z0'])*(1+(ref['s']-1)*1)+HEEL;Q[:,0]=(Q[:,0]-ref['xm'])*(1+(ref['xw']-1)*(1-sm(.05,.11,Q[:,1])))+HX-(ref['xh']-ref['xm'])*ref['xw']
    Q=arch(Q)
    if 'y0' not in ref:
        f=Q[:,2]<-.03;h=Q[f][:,1].min();b=Q[(Q[:,2]>.03)][:,1].min();ref['y0']=min(h,b);ref['yh'],ref['yb']=h,b
    t=sm(-.06,.05,Q[:,2]);Q[:,1]-=(ref['yh']*(1-t)+ref['yb']*t)*(1-sm(.02,.09,Q[:,1]))
    Q=toes(Q,ref);y=Q[:,1];Q[:,1]=np.where(y<.006,floor(y),y)
    if lead:Q=led(Q,ref)
    return Q,ref
def toes(Q,ref):                                                 # the toe pads come down to the floor, each in its own place
    if 'tz' not in ref:
        f=(Q[:,1]<.012)&(Q[:,2]>.092);p=Q[f];ref['tz']=[];xs=np.linspace(p[:,0].min()+.004,p[:,0].max()-.003,24);lift=np.array([p[np.abs(p[:,0]-x)<.0045][:,1].min() for x in xs]);k=np.exp(-.5*(np.arange(-3,4)/1.2)**2);k/=k.sum();ref['tz']=(xs,np.convolve(np.pad(lift,3,'edge'),k,'valid'));print('toe pads were above the floor, mm',(lift*1000).round(1))
    xs,l=ref['tz'];x=Q[:,0];line=.098-.9*np.clip(x-.075,0,1)*.55;t=sm(line-.012,line+.012,Q[:,2]);Q=Q.copy();Q[:,1]-=np.interp(x,xs,l)*t*(1-sm(.03,.09,Q[:,1]));return Q
def floor(y,d=.0011,e=.0009):                                    # flesh pressed on the floor: the lowest millimetre is flat
    k=sm(.0,.006,y);z=y-d;return np.maximum(0,np.where(z>e,z,np.where(z<-e,0,(z+e)**2/(4*e))))*(1-k)+y*k
def arch(Q):                                                     # the arch on the inner side, a little higher than in the base
    x,y,z=Q.T;t=(z-HEEL)/LEN;b=np.exp(-.5*((t-.46)/.12)**2);inn=1-sm(-.022,.022,x-AX);low=1-sm(.0,.045,y);Q=Q.copy();Q[:,1]+=.0045*b*inn*low;return Q
def soft(L):                                                     # the flat triangles of the old leg do not print through
    k=np.exp(-.5*(np.arange(-5,6)/1.8)**2);k/=k.sum();r=sum(np.roll(L.r,i-5,1)*k[i] for i in range(11));f=(1-sm(.112,.126,L.ys))[:,None];L.r=r*f+L.r*(1-f);return L
def bump(Q,c,rad,h,d):                                           # a soft hill, pushed out along d
    e=((Q-c)/rad);return h*np.exp(-.5*(e**2).sum(1))[:,None]*np.array(d)
def ankle(Q):
    x,y,z=Q.T;Q=Q.copy();inn,out_=x<.0965,x>=.0965;a=np.zeros_like(Q)
    a+=bump(Q,[.062,.078,-.064],np.array([.03,.0105,.0092]),.0052,[-1,0,0])*(1-sm(.085,.100,x))[:,None]      # inner ankle bone, higher and further forward
    a+=bump(Q,[.134,.068,-.077],np.array([.03,.0110,.0086]),.0056,[1,0,0])*sm(.092,.108,x)[:,None]            # outer one, lower and further back
    for g,cx in((1,.0775),(-1,.1190)):a+=bump(Q,[cx,.081,-.0985],np.array([.0105,.021,.0085]),.0040,[g,0,.3])   # the hollows beside the Achilles tendon
    return Q+a*(1-sm(.100,.112,y))[:,None]
def led(Q,ref):                                                  # softly over into her own leg
    if 'mine' not in ref:ref['mine']=soft(Leg(R0,T0,np.arange(.094,.31,.004)))
    if 'cc' not in ref:ref['cc']=Leg(*ref['legmesh'](Q),np.arange(.094,.31,.004))
    mi,cc=ref['mine'],ref['cc'];y=Q[:,1];yy=.102+.0055*np.logaddexp(0,(y-.102)/.0055);c1,_=cc.at(yy,np.zeros(len(Q)));d=Q[:,[0,2]]-c1;a=np.arctan2(d[:,0],d[:,1]);_,r1=cc.at(yy,a);c2,r2=mi.at(yy,a);dr=np.hypot(*d.T);dv=(c2-c1)+(d/np.maximum(dr,1e-9)[:,None])*(r2-r1)[:,None]*np.clip(dr/r1,0,1)[:,None];f=sm(.022,.116,y);Q=Q.copy();Q[:,[0,2]]+=dv*f[:,None];return ankle(Q)
def build(l):
    z=np.load(f'cc{l}.npz');return z['P'].astype(float),z['Q'],z['U']
P1,Q1,U1=build(1);TT=tri(Q1);_,ref=make(P1,None,False);ref['legmesh']=lambda Q:(Q,TT)
def get(l):P,Q,U=build(l);return make(P,ref)[0],Q,U
if __name__=='__main__':
    from rend import six;
    V,Q,U=get(1);print({k:(round(float(v),4) if np.isscalar(v) else '') for k,v in ref.items()},'heel',HEEL)
    f=V[V[:,1]<.05];print('length %.2f width %.2f'%(np.ptp(f[:,2])*100,np.ptp(f[:,0])*100),'min y',V[:,1].min(),'z',f[:,2].min(),f[:,2].max(),'cc ratio',ref['wid0']/ref['len0'])
    m=(V[:,1]>.1);print('centres',ref['mine'].c[[0,3,8]],ref['cc'].c[[0,3,8]],'radius',ref['mine'].r[[0,3,8]].mean(1),ref['cc'].r[[0,3,8]].mean(1))
    V,Q,U=get(2);print('front',V[(V[:,2]>0)&(V[:,1]<.05)].min(0),V[(V[:,2]>0)&(V[:,1]<.05)].max(0));six(V,tri(Q),'new.png',2500)
    six(R0,np.vstack([IB,IX[((IX>=int(w['seg'][2][1]))&(IX<int(w['seg'][3][2]))).all(1)]])[lambda_] if 0 else None,'x') if 0 else None
    from loops import loops
    V,Q,U=get(1);L,E,nbh=loops(V,Q,np.zeros((0,3),int))
    for c,p in L:
        y=V[p][:,1]
        if c and .095<y.mean()<.14 and len(p)>14:print('ring',len(p),'y mean %.4f span %.4f'%(y.mean(),np.ptp(y)))
def level(V,Q,ring,y0,hi):                                       # the rows round the ankle lie level: each point slides on the skin
    from mathutils_free import nearest
    x=V[ring];c=(x.min(0)+x.max(0))/2;a=np.arctan2(x[:,0]-c[0],x[:,2]-c[2]);o=np.argsort(a);a,y=a[o],x[o,1];b=np.arctan2(V[:,0]-c[0],V[:,2]-c[2]);d=np.interp(b,np.r_[a-2*np.pi,a,a+2*np.pi],np.r_[y,y,y]);W=V.copy();k=sm(.055,y0-.004,V[:,1]);W[:,1]+=(y0-d)*k;m=k>0;W[m]=nearest(W[m],*hi)[0];return W
