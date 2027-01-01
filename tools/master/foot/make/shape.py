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
    Q=heel(Q);Q=tip(Q);Q=toes(Q,ref);y=Q[:,1];Q[:,1]=np.where(y<.006,floor(y),y)
    if lead:Q=led(Q,ref)
    return Q,ref
def heel(Q):                                                     # a round heel, 6.8 cm wide
    x,y,z=Q.T;f=(1-sm(-.060,.010,z))*(1-sm(.040,.078,y));Q=Q.copy();Q[:,0]=.0985+(x-.0985)*(1+.102*f);return Q
def tip(Q):                                                      # the tip of the big toe lies flatter; the small toes a little
    x,y,z=Q.T;b=1-sm(.0915,.0945,x);Q=Q.copy();Q[:,1]-=.0056*sm(.108,.139,z)*b*(1-.45*(1-sm(.002,.012,y)));return Q
ROOT=((.1020,.0975),(.1180,.0950),(.1310,.0890),(.1420,.0830));CORD=((.0790,.090,.0007),(.1035,.092,.00065),(.1180,.086,.0006),(.1305,.077,.00055),(.1415,.068,.0003))
def spread(V,e):                                                 # the small toes stand a little apart; each toe is found as a piece of its own in front of the line of the webs
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components as cc
    x,y,z=V.T;rz=np.interp(x,[.092,.110,.1245,.1395,.150],[.0975,.1000,.0965,.0935,.0905]);on=z>rz;k=e[on[e].all(1)];l=cc(coo_matrix((np.ones(len(k)),(k[:,0],k[:,1])),(len(V),)*2))[1];s=np.zeros(len(V));c=np.bincount(l[on]);big=[a for a in np.argsort(-c)[:5]];big.sort(key=lambda a:x[on&(l==a)].mean());print('toes found',[(int(c[a]),round(x[on&(l==a)].mean()*1000,1)) for a in big])
    for a,m in zip(big,(0,-.0017,-.0011,.0001,.0019)):s+=m*(on&(l==a))*sm(0,.016,z-rz)
    return s
def skin(V,Q,ref=None):                                          # along the normal: small toes fuller, the tendons on the top of the foot
    T=tri(Q);n=np.zeros_like(V);c=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]])
    for k in range(3):np.add.at(n,T[:,k],c)
    n=u(n);e_=np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);e_=np.vstack([e_,e_[:,::-1]]);kn=np.maximum(np.bincount(e_[:,0],minlength=len(V)),1);fineness=int(np.log(len(V)/5000)/np.log(4)+.5)+1;av=lambda d:np.bincount(e_[:,0],d[e_[:,1]],len(V))/kn
    V=V.copy();V[:,0]+=spread(V,e_);x,y,z=V.T;ns=n
    for _ in range({1:3,2:8,3:24}[fineness]):ns=np.stack([.5*ns[:,k]+.5*av(ns[:,k]) for k in range(3)],1)
    ns=u(ns);rz=np.interp(x,*zip(*ROOT));f=sm(.0925,.0950,x)*sm(rz+.001,rz+.013,z)*(1-sm(.05,.07,y));d=.00095*f*sm(.0003,.0065,y)
    # the gaps between the toes: never closer than 1.6 mm, so nothing touches and no dark fold is left
    near=np.nonzero((z>.078)&(x>.085)&(y<.04))[0];tr=cKDTree(V[near]);gap=np.full(len(V),.02)
    for i,js in zip(near,tr.query_ball_point(V[near],.006)):
        j=near[js];v=V[j]-V[i];l=np.linalg.norm(v,axis=1);k=(n[j]@n[i]<-.35)&(np.abs(v[:,0])>.6*l)&(l>1e-6)&(v@n[i]>.55*l)
        if k.any():gap[i]=l[k].min()
    d=np.minimum(d,np.maximum((gap-.0014)/2,0));
    for _ in range({1:2,2:4,3:12}[fineness]):d=.5*d+.5*av(d)
    top=sm(.30,.70,n[:,1])*(1-sm(.070,.090,y));a_=np.array([.0975,-.036])
    for ex,ez,h in CORD:
        b_=np.array([ex,ez]);a0=a_+[.20*(ex-.100),0];p=np.c_[x,z];t=np.clip((p-a0)@(b_-a0)/((b_-a0)@(b_-a0)),0,1);e=np.linalg.norm(p-a0-t[:,None]*(b_-a0),axis=1);w=.0023+.0009*t;d+=top*h*(np.exp(-.5*(e/w)**2)-.35*np.exp(-.5*((e-2.6*w)/w)**2))*sm(.10,.62,t)*(1-sm(.78,1.,t))
    V=V+ns*d[:,None];V[:,1]=np.maximum(V[:,1],0);return V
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
    hill=lambda cy,cz,rz,up,dn,h:h*np.exp(-.5*((z-cz)/rz)**2)*np.exp(-.5*((y-cy)/np.where(y>cy,up,dn))**2)      # steep below, running out upwards
    a[:,0]-=(hill(.0800,-.0625,.0092,.017,.0078,.0062)-hill(.0560,-.0790,.0100,.010,.010,.0016)-hill(.0620,-.0460,.0090,.010,.010,.0010))*(1-sm(.085,.100,x))      # inner ankle bone, higher and further forward, with the soft hollows round it
    a[:,0]+=(hill(.0710,-.0775,.0084,.019,.0074,.0068)-hill(.0560,-.0620,.0110,.009,.009,.0016)-hill(.0700,-.0560,.0075,.012,.010,.0014))*sm(.092,.108,x)          # outer one, lower and further back
    for g,cx in((1,.0790),(-1,.1185)):a+=bump(Q,[cx,.083,-.0990],np.array([.0095,.022,.0080]),.0062,[g,0,.3])   # the hollows beside the Achilles tendon
    a[:,2]-=.0011*np.exp(-.5*((x-.0985)/.0060)**2)*np.exp(-.5*((y-.080)/.020)**2)*(1-sm(-.100,-.085,z))         # and the tendon itself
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
