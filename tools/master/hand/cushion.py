# The closed fist seen from the thumb side: the palm skin between thumb and index finger rises like a soft cushion until it lies against the index finger; no pocket, no small folds. Used by full.py (shape fill_fist).
# How: the depth of the hand is measured from the thumb side; a ball rolled over it gives the cushion; only palm skin is moved, mostly towards the thumb side; it stops at the skin of the finger.
from griplib import *
from scipy import ndimage
PX=.0004
def depth(P,tri,f,r,u,o,S):                                      # how near each dot is
    q=P-o;x=q@r/PX;y=q@u/PX;z=q@f;D=np.full(S,-.05);X,Y,Z=x[tri],y[tri],z[tri];ar=(X[:,1]-X[:,0])*(Y[:,2]-Y[:,0])-(X[:,2]-X[:,0])*(Y[:,1]-Y[:,0])
    for i in np.nonzero((np.abs(ar)>1e-9)&(X.max(1)>0)&(X.min(1)<S[1]-1)&(Y.max(1)>0)&(Y.min(1)<S[0]-1))[0]:
        a,b=X[i],Y[i];gx,gy=np.meshgrid(np.arange(max(0,int(a.min())),min(S[1]-1,int(a.max())+1)+1),np.arange(max(0,int(b.min())),min(S[0]-1,int(b.max())+1)+1));v=((gx-a[0])*(b[2]-b[0])-(a[2]-a[0])*(gy-b[0]))/ar[i];w=((a[1]-a[0])*(gy-b[0])-(gx-a[0])*(b[1]-b[0]))/ar[i];m=(v>=-.02)&(w>=-.02)&(v+w<=1.02);zz=Z[i,0]*(1-v-w)+Z[i,1]*v+Z[i,2]*w;D[gy[m],gx[m]]=np.maximum(D[gy[m],gx[m]],zz[m])
    return D
def ball(R,px):n=int(R/px);a=np.arange(-n,n+1)*px;X,Y=np.meshgrid(a,a);d=X*X+Y*Y;return np.where(d<=R*R,np.sqrt(np.maximum(R*R-d,0))-R,-np.inf)
def rest(P,look=(0,-.15,1),R=.020,sink=.0012,rounds=4,wide=(.013,.021),folds_=.0007,say=True):
    f=unit(np.array(look,float));r=unit(np.cross([-1,0,0],f));u=np.cross(f,r);o=P[free['index']].mean(0)-r*.045-u*.06;S=(260,240);o=o-f*(o@f)+f*(CJ[1]@f)
    palm=1-sm(.25,.6,Wd['index']);palm*=1-sm(.3,.7,Wd['middle']+Wd['ring']+Wd['pinky']);palm*=1-sm(.55,.9,W[:,14]+W[:,15]);X0=P;B=ball(R,2*PX);fp2=np.isfinite(B);h2=np.where(fp2,B,0);D0=depth(P,T,f,r,u,o,S);q=P-o;g=np.array([q@u/PX,q@r/PX]);z0=q@f;at=lambda A:ndimage.map_coordinates(A,g,order=1,mode='nearest')
    close=lambda D:np.kron(ndimage.grey_closing(ndimage.zoom(D,.5,order=1),footprint=fp2,structure=h2),np.ones((2,2)))
    G0=close(D0)-D0;hole=(G0>.004)&(D0>-.045);l,n=ndimage.label(hole);c=(P[free['index']].mean(0)+CJ[1])/2+[.012,0,0]-.0092*r+.0037*u-o;yy,xx=np.nonzero(hole);j=np.argmin((xx-c@r/PX)**2+(yy-c@u/PX)**2);hole=(l==l[yy[j],xx[j]])&(np.hypot(np.arange(S[1])[None]-c@r/PX,np.arange(S[0])[:,None]-c@u/PX)*PX<.022);far=ndimage.distance_transform_edt(~hole)*PX;win=at(1-sm(.0005,.007,far));DF=depth(P,T[(palm[T]<.5).all(1)],f,r,u,o,S);hide=at(DF)-z0;see=np.where(hide<0,1,1-sm(.010,.022,hide));h=np.zeros(nh);lim=palm*win*see;lim=np.minimum(lim,smooth(lim[:,None],None,3)[:,0]*1.15)
    if say:print('  points in the pocket',int((lim>.5).sum()),'of them under a finger',int(((lim>.5)&(hide>.001)).sum()))
    for k in range(rounds):
        D=depth(X0+h[:,None]*f,T,f,r,u,o,S);C=ndimage.gaussian_filter(np.where(D0>-.045,np.maximum(close(D),D),D0),2.5);up=np.clip(at(C)-sink-z0,0,.026)*lim;h=smooth(np.maximum(h,up)[:,None],None,4)[:,0]
    if say:print('  cushion: pocket deep mm %.1f'%(G0[hole].max()*1000),'skin up mm %.1f'%(h.max()*1000),'pocket left mm %.1f'%((lambda E:(close(E)-E)[hole].max()*1000)(depth(X0+h[:,None]*f,T,f,r,u,o,S))))
    return X0+h[:,None]*f
def close_(P,press,say=True):                                      # cushion up, then palm and finger pressed together, and the fold between the two lobes of the palm made round
    Q=rest(P,say=say);m=np.clip(smooth((np.linalg.norm(Q-P,axis=1)>.0015).astype(float)[:,None],None,5)[:,0]*1.6,0,1)
    palm=(1-sm(.25,.6,Wd['index']))*(1-sm(.55,.9,W[:,14]+W[:,15]));m=m*palm;X=smooth(Q,m,10,.5);Q=X
    Q=press(Q,m,.007,share=.9,far=.012,calm=5,soft=10,it=16)
    near=cKDTree(Q[m>.3]).query(Q)[0];ip=sm(.6,.9,Wd['index'])*(1-sm(.004,.010,near));ip=smooth(ip[:,None],None,4)[:,0]
    Q=press(Q,ip,.0035,share=.9,far=.010,calm=6,soft=10,it=12)
    Q=smooth(Q,np.clip(np.maximum(m,ip*.5),0,1),5,.5)
    # where thumb and palm meet: one soft fold, no small pleats beside it
    f=unit(np.array([0,-.15,1.]));r=unit(np.cross([-1,0,0],f));u=np.cross(f,r);c=(P[free['index']].mean(0)+CJ[1])/2+[.012,0,0]-.0083*r-.0170*u;e=Q-c;a=np.hypot(e@r,e@u);near=(a<.004)&(Wd['index']<.3);top=(e@f)[near].max();z=(1-sm(.004,.009,a))*(1-sm(.006,.012,top-e@f))*(Wd['index']<.3);X=smooth(Q,z,16,.5);return Q+smooth(X-Q,None,1)
if __name__=='__main__':                                         # OUT=<work folder>/out python cushion.py : after full.py. Starts from fill_fist as full.py made it (kept in fill_fist.npz), so it can be run again.
    import sys,fist as FI,full as FU
    F=dict(np.load(HERE+'/fist.npz'));kp=HERE+'/fill_fist.npz'
    if not os.path.exists(kp):np.savez_compressed(kp,d=F['fill_fist'],n=F['n_fill_fist'])
    K=np.load(kp);d0=K['d'].astype('f8');F['fill_fist']=d0
    for k in F:
        if k[:2]!='n_':EXTRA[k]=[F[k].astype('f8'),FU.on(k) if 'fill' in k else FI.on(k)]
    x=np.array(json.load(open(HERE+'/fist.json'))['fist']);x[:3]=FU.FIST;P,A=pose(x,mats=True);Q=close_(P,FU.press);iA=np.linalg.inv(A[:,:3,:3]);f=sm(.702,.715,-P0[:,0])[:,None];d=np.einsum('nij,nj->ni',iA,Q-P)*f;d[np.abs(d).max(1)<3e-5]=0
    m=np.clip(smooth((np.abs(d).max(1)>0).astype(float)[:,None],None,2)*2,0,1);to=lambda V:unit(np.einsum('nij,nj->ni',iA,normals(V)));dn=(to(P+np.einsum('nij,nj->ni',A[:,:3,:3],d))-to(P))*m*f
    F['fill_fist']=(d0+d).astype('f4');F['n_fill_fist']=(K['n']+dn).astype('f4');np.savez_compressed(HERE+'/fist.npz',**F);print('points moved',(np.abs(d).max(1)>0).sum(),'most mm %.1f'%(np.linalg.norm(d,axis=1).max()*1000))
