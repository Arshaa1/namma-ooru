import flow;from flow import *
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
from matplotlib.collections import PolyCollection
D=flow.D;Pc,Qc,Rc,_,s=cc();J=dict(zip(D['names'],D['bind'][:,:3,3]));B,Hn=D['Body'],D['Hands']
f1,_,t1,_=weld(B['P'],B['T']);f2,_,t2,_=weld(Hn['P'],Hn['T'])
eye=D['Eyes'];f3,_,t3,_=weld(eye['P'],eye['T'])
hf=[(B['P'][f1],t1),(eye['P'][f3],t3)];hh=[(Hn['P'][f2],t2)];cf=[(Pc,Qc),(Pc,Rc)]
def draw(ax,parts,keep,cam,up,lw,title):
    c=u(np.array(cam,float));r=u(np.cross(up,c));v=np.cross(c,r);A=[];Z=[];C=[];X=[]
    for P,F in parts:
        F=F[keep(P)[F].all(1)];q=P[F];n=u(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]));k=n@c>0;q,n=q[k],n[k];g=.72+.27*np.clip(n@u(c+.5*v+.4*r),0,1);A+=list(np.stack([q@r,q@v],-1));Z+=list((q@c).mean(1));C+=[(a,a,a) for a in g]
    o=np.argsort(Z);ax.add_collection(PolyCollection([A[i] for i in o],facecolors=[C[i] for i in o],edgecolors='#17304f',linewidths=lw));ax.autoscale();ax.set_aspect('equal');ax.axis('off');ax.set_title(title,fontsize=15)
fig,ax=plt.subplots(2,4,figsize=(20,14));u_=np.array([0,1.,0])
draw(ax[0,0],hf,lambda P:(P[:,1]>1.52)&(np.abs(P[:,0])<.10)&(P[:,2]>-.07),(.35,0,1),u_,.35,'HER face')
draw(ax[1,0],cf,lambda P:(P[:,1]>1.44*s)&(P[:,2]>.0),(.35,0,1),u_,.5,'CC0 face')
draw(ax[0,1],hf,lambda P:(P[:,0]>.30)&(P[:,0]<.70)&(P[:,1]>1.2),(0,.25,-1),np.array([1.,0,0]),.5,'HER elbow and forearm, from behind')
draw(ax[1,1],cf,lambda P:(P[:,0]>.19*s)&(P[:,1]<1.2*s)&(P[:,1]>.84*s),(.6,.15,-1),np.array([-.18,.445,-.03]),.6,'CC0 elbow and forearm')
draw(ax[0,2],hh,lambda P:P[:,0]>0,(0,1,.1),np.array([1.,0,0]),.2,'HER hand (already made from CC0)')
draw(ax[1,2],cf,lambda P:(P[:,0]>.32*s)&(P[:,1]<.87*s)&(P[:,1]>.66*s),(1,.35,.2),np.array([.05,-1,.35]),.5,'CC0 hand')
draw(ax[0,3],hf,lambda P:(P[:,1]<.13)&(P[:,0]>0),(.45,.9,.7),np.array([0,1.,-.3]),.4,'HER foot: 10 loose toes, coarse foot')
draw(ax[1,3],cf,lambda P:(P[:,1]<.13)&(P[:,0]>0),(.45,.9,.7),np.array([0,1.,-.3]),.4,'CC0 foot: one piece')
plt.tight_layout();plt.savefig('compare.png',dpi=90)
