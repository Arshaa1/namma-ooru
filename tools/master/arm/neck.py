# The neck: soft strokes on the skin, metres, left side (the right one is the mirror). Each: a line of places, width, height (+ out, - in). Nothing above y = 1.478 moves (head and face are locked).
import numpy as np,scipy.sparse as sp
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
# first the hard shelf behind the collarbones (25 mm deep) is evened out like stretched cloth, then come the strokes
SHELF=dict(y=(1.380,1.398,1.432,1.462),x=(.085,.125),n=260)
STROKES=[([(.0125,1.394,-.046),(.0215,1.414,-.050),(.0330,1.436,-.055),(.0450,1.457,-.066),(.0560,1.480,-.084)],.0066,.0052),   # the muscle from the breastbone to behind the ear
         ([(.0120,1.3925,-.046),(.0300,1.3900,-.043),(.0550,1.3935,-.046),(.0850,1.402,-.056),(.1200,1.410,-.064)],.0058,.0046),    # collarbone
         ([(.0420,1.4120,-.056),(.0620,1.4170,-.064),(.0850,1.4230,-.074)],.0095,-.0044),                                            # the soft hollow above it
         ([(.0330,1.372,-.037),(.0700,1.376,-.041),(.1050,1.384,-.052)],.0080,-.0016),                                            # under it
         ([(.0,1.4110,-.050),(.0,1.3985,-.048)],.0068,-.0062)]                                                                   # the small hollow at the base of the neck
def even(P,N,key,T):                                             # points at the same place go together
    nk=key.max()+1;X=np.zeros((nk,3));X[key]=P;n=np.zeros((nk,3));n[key]=N;t=key[T];e=np.unique(np.sort(np.vstack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1),axis=0);e=e[e[:,0]!=e[:,1]];A=sp.coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(nk,nk)).tocsr();dg=np.maximum(np.asarray(A.sum(1)).ravel(),1)
    a,b,c,d=SHELF['y'];w=sm(a,b,X[:,1])*(1-sm(c,d,X[:,1]))*(1-sm(*SHELF['x'],np.abs(X[:,0])))*sm(.0,.25,n[:,2]);w[np.bincount(t.ravel(),minlength=nk)==0]=0;Y=X.copy()
    for _ in range(SHELF['n']):Y+=.6*w[:,None]*((A@Y)/dg[:,None]-Y)
    return (Y-X)[key]
def far(P,L):                                                    # distance to a line, and how far along
    L=np.array(L);b=np.full(len(P),9.);s=np.zeros(len(P));n=len(L)-1
    for i in range(n):
        d=L[i+1]-L[i];t=np.clip(((P-L[i])@d)/(d@d),0,1);r=np.linalg.norm(P-L[i]-t[:,None]*d,axis=1);m=r<b;b[m]=r[m];s[m]=(i+t[m])/n
    return b,s
def strokes(P,N):
    o=np.zeros_like(P);top=1-sm(1.462,1.478,P[:,1]);front=sm(-.1,.25,N[:,2]+.6*np.abs(N[:,0]))
    for L,w,h in STROKES:
        for g in(1,-1):
            r,s=far(P*[g,1,1],L);k=np.exp(-.5*(r/w)**2)*(1 if L[0][0]==0 else sm(-.02,.16,s)*(1-.8*sm(.78,1.02,s)));k=np.where(r>3*w,0,k-np.exp(-4.5));o+=(h*np.maximum(k,0)*top*front*(.5 if L[0][0]==0 else 1))[:,None]*N
    return o
