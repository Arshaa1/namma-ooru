# OUT=<work folder>/out python web.py : the muscle between thumb and index finger (first dorsal interosseous). When the thumb is pressed to the closed hand it is a full, soft pillow, not a hollow. Run after fist.py, adds the shapes web and web_grip to fist.npz.
# It only pushes skin out, fades to nothing before the wrist, the index finger and the thumb, and is off (0) in relaxed, open hand, thumbs up, pistol, glass and phone: see fist.KEYS.
from griplib import *
import fist,scipy.sparse.linalg as sl
from scipy.spatial import ConvexHull
FULL,EXTRA_,GRIP=1.2,.002,.65
def tri(p,A,B,C):                                                # place of a point over the triangle thumb base - index knuckle - middle joint of the thumb
    e0,e1=B-A,C-A;v=p-A;a,b,c=e0@e0,e0@e1,e1@e1;d,e=v@e0,v@e1;D=a*c-b*b;return (c*d-b*e)/D,(a*e-b*d)/D
def outline(P):                                                  # seen from the back: the edge on the thumb side from index knuckle to wrist; how deep it dips (mm) and how sharp it turns within 6 mm
    xs=np.arange(-.79,-.703,.001);E=np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);A,B=P[E[:,0]],P[E[:,1]];o=[]
    for x in xs:k=(A[:,0]-x)*(B[:,0]-x)<0;f=(x-A[k,0])/(B[k,0]-A[k,0]);o.append((A[k,2]+f*(B[k,2]-A[k,2])).max()*1000)
    o=np.array(o);n=len(o);H=np.array([o[i] if i in(0,n-1) else max(o[a]+(o[b]-o[a])*(i-a)/(b-a) for a in range(i) for b in range(i+1,n)) for i in range(n)]);s=np.degrees(np.arctan(np.gradient(np.convolve(np.pad(o,2,'edge'),np.ones(5)/5,'valid'))));return round((H-o).max(),1),round(np.abs(s[6:]-s[:-6]).max())
if __name__=='__main__':
    F=dict(np.load(HERE+'/fist.npz'));J=json.load(open(HERE+'/fist.json'));[F.pop(k) for k in list(F) if k in('web','web_grip') or 'fill' in k]
    for k in F:EXTRA[k]=[F[k].astype('f8'),fist.on(k)]
    t0,t1,a=CJ[13],CJ[14],CJ[BI['index_01']];n=unit(np.cross(a-t0,t1-t0));n*=np.sign(n[1]);h=(P0-t0)@n;b,c=tri(P0,t0,a,t1);fr=N0@n;x=np.array(J['fist']);P=pose(x);nn=normals(P);d0=unit(nn[(b>.1)&(c>.1)&(b+c<.9)&(fr>.3)].mean(0))
    m=sm(-.12,.2,b)*sm(-.3,.05,c)*(1-sm(1.,1.18,b+c))*sm(-.75,-.2,fr)*(np.abs(h)<.035)*(1-sm(.1,.4,W[:,1:13].sum(1)))*(1-sm(.5,.95,W[:,14:].sum(1)));m=smooth(m[:,None],None,8)[:,0]*(1-sm(-.735,-.715,P0[:,0]))
    core=(b>.1)&(c>.1)&(b+c<.9)&(fr>.3);wide=(b>-.35)&(c>-.35)&(b+c<1.35)&(np.abs(h)<.04)&(fr>-.2)&(W[:,2:13].sum(1)<.5)&(W[:,15]<.5);E=ConvexHull(P[wide]).equations;E=E[E[:,:3]@d0>.05]
    # 1. the calmest surface through the skin around it
    Pk=P[first];w=1/np.maximum(np.linalg.norm(Pk[EDGE[:,0]]-Pk[EDGE[:,1]],axis=1),3e-4);A=sp.coo_matrix((np.r_[w,w],(np.r_[EDGE[:,0],EDGE[:,1]],np.r_[EDGE[:,1],EDGE[:,0]])),(nk,nk)).tocsr();L=sp.eye(nk)-sp.diags(1/np.asarray(A.sum(1)).ravel())@A;B=(L.T@L).tocsr()
    mk=m[first];fre=np.nonzero(mk>.03)[0];fx=np.setdiff1d(np.arange(nk),fre);lam=sp.diags((1e-5+.5*(1-sm(.03,.3,mk))**2)[fre]);G=Pk.copy();G[fre]=sl.spsolve((B[fre][:,fre]+lam).tocsc(),lam@Pk[fre]-B[fre][:,fx]@Pk[fx]);Q=G[wk]
    # 2. one soft swell on it, as high as the hollow is deep
    bell=sm(-.25,.35,b)*sm(-.3,.3,c)*(1-sm(.45,1.05,b+c))*sm(.02,.3,m);bell=smooth(bell[:,None],None,30)[:,0];bell/=bell.max();gap=((-E[:,3][None]-Q@E[:,:3].T)/(E[:,:3]@d0)[None]).min(1);amp=(gap[core]*bell[core]).sum()/(bell[core]**2).sum();Q=smooth(Q+(bell*(amp*FULL+EXTRA_))[:,None]*d0,np.clip(m*1.5,0,1),25)
    # 3. outward only
    Ns=unit(smooth(nn,None,6));v=((Q-P)*Ns).sum(1);o=smooth(np.maximum(v,0)[:,None],None,6)[:,0];Q=P+Ns*o[:,None]+(Q-P-Ns*v[:,None])*np.clip(o/.004,0,1)[:,None];Q=smooth(Q,np.clip(o/.003,0,1),12);d=toshape(Q,x);d[np.abs(d).max(1)<3e-5]=0
    y=np.array(J['point']);q=pose(y);F['web'],F['web_grip']=d.astype('f4'),(d*GRIP).astype('f4');EXTRA['web']=[d,fist.on('web')];print('muscle most mm',round(np.linalg.norm(d,axis=1).max()*1000,1));print('fist: dip mm, sharpest turn: before',outline(P),'now',outline(pose(x)));print('pointing: before',outline(q),'now',outline(pose(y)))
    np.savez_compressed(HERE+'/fist.npz',**F)
