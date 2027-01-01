# The form of the arm. Her arm is looked at in cuts across the bone: in every cut the distance of the skin from the middle, all round. Two things change it:
# 1. the FORM comes from the CC0 arm (arm/cc0_arm.npz): which side is fuller than the other. Her elbow was deep from front to back and narrow at the sides, a real one is the other way round.
# 2. the GIRTH (tape round the arm) comes from the owner's sizes: GOAL, cm at places along the upper arm and the forearm (0 = its upper joint, 1 = its lower joint).
import numpy as np
from scipy.spatial import ConvexHull
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d
SH,EL,WR=.1581,.4314,.7006;NA=72;TH=np.linspace(-np.pi,np.pi,NA,endpoint=False);sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
U=lambda t:SH+t*(EL-SH);F=lambda t:EL+t*(WR-EL)
# what the tape shows. None = as she is. Upper arm: fullest in the upper half, soft taper to the elbow. From 78 % of the forearm on nothing changes (wrist and hand)
GOAL={'normal':[(U(.20),28.6),(U(.40),28.0),(U(.55),27.3),(U(.70),25.7),(U(.85),24.0),(U(1),24.1),(F(.10),24.8),(F(.20),25.0),(F(.35),24.0),(F(.50),22.3),(F(.65),19.5),(F(.78),None)],
      'slim':[(U(.20),None,.9),(U(.40),None,1.0),(U(.55),None,.9),(U(.70),None,.6),(U(.85),None,.3),(U(1),None,.1),(F(.10),None,0),(F(.20),None,0),(F(.35),None,0),(F(.78),None)]}
XS=np.arange(.17,.6961,.006)
def cut(V,T,x):                                                  # all points of the skin at one place along the arm, seen along the bone: z = front, y = the outside when the arm hangs
    h=V[:,0]-x;t=T[(h[T].min(1)<0)&(h[T].max(1)>=0)];Q=[]
    for a,b in((0,1),(1,2),(2,0)):
        i,j=t[:,a],t[:,b];m=(h[i]<0)!=(h[j]<0);i,j=i[m],j[m];u=(h[i]/(h[i]-h[j]))[:,None];Q.append(V[i]+(V[j]-V[i])*u)
    return np.vstack(Q)[:,[2,1]]
def polar(q,c):
    d=q-c;th=np.arctan2(d[:,1],d[:,0]);o=np.argsort(th);return np.interp(TH,th[o],np.hypot(*d.T)[o],period=2*np.pi)
def table(V,T):
    C=[];R=[];G=[]
    for x in XS:q=cut(V,T,x);c=(q.max(0)+q.min(0))/2;C.append(c);R.append(polar(q,c));G.append(ConvexHull(q).area*100)
    return np.array(C),np.array(R),np.array(G)
def soft(R,k):                                                   # only the broad form round the arm: k waves
    f=np.fft.rfft(R,axis=1);f[:,k+1:]=0;return np.fft.irfft(f,NA,axis=1)
girth=lambda r:np.array([ConvexHull(np.c_[q*np.cos(TH),q*np.sin(TH)]).area*100 for q in r])
def factor(V,T,goal,much,D):                                     # how much longer the distance from the middle gets, for every place and direction
    C,R,G=table(V,T);a=D['along'];c_=np.where(XS<EL,(XS-EL)*.296/(EL-SH),(XS-EL)*.205/(WR-EL))+.005;cc=np.stack([np.interp(c_,a,D['radius'][:,j]) for j in range(NA)],1);cc=soft(cc,4);h=soft(R,4)
    form=(cc/cc.mean(1,keepdims=True))/(h/h.mean(1,keepdims=True));on=much*sm(.20,.30,XS)*(1-sm(F(.66),F(.88),XS));form=1+(form-1)*on[:,None];form=gaussian_filter1d(form,1.5,axis=0)
    old=girth(R);k=[(g[0],(0 if len(g)<3 else g[2]) if g[1] is None else g[1]-np.interp(g[0],XS,old)) for g in goal];k=[(.165,k[0][1]*.9)]+k+[(.70,0)];want=old+PchipInterpolator(*np.array(sorted(k)).T)(XS);K=np.ones(len(XS))
    for _ in range(12):K*=want/girth(R*form*K[:,None])
    return C,gaussian_filter1d(form*K[:,None],1.0,axis=0),old,want
def push(V,inarm,tab):                                           # the change for every point; inarm: how much it belongs to the arm (0 to 1)
    C,Fa=tab[:2];x=V[:,0];m=(inarm>0)&(x>XS[0]);p=V[m];i=np.clip((p[:,0]-XS[0])/(XS[1]-XS[0]),0,len(XS)-1.001);a=i.astype(int);u=i-a;c=C[a]*(1-u)[:,None]+C[a+1]*u[:,None];d=p[:,[2,1]]-c;th=(np.arctan2(d[:,1],d[:,0])+np.pi)/(2*np.pi)*NA;j=np.floor(th).astype(int);v=th-j;j0,j1=j%NA,(j+1)%NA
    f=(Fa[a,j0]*(1-v)+Fa[a,j1]*v)*(1-u)+(Fa[a+1,j0]*(1-v)+Fa[a+1,j1]*v)*u;o=np.zeros_like(V);g=d*(f-1)[:,None]*inarm[m][:,None];o[np.nonzero(m)[0],2]=g[:,0];o[np.nonzero(m)[0],1]=g[:,1];return o
