from lib import *
import bpy,bmesh
from mathutils.bvhtree import BVHTree
from scipy.spatial import cKDTree
D=load();B=D['Body'];f,i,t,ok=weld(B['P'],B['T']);P=B['P'][f];e,c,_=edges(t);bn=D['names'];J=D['bind'][:,:3,3]
def near(p):k=np.argmin(np.linalg.norm(J-p,axis=1));return bn[k]
b=e[c==1];u,ii=np.unique(b,return_inverse=True);ii=ii.reshape(-1,2);n,l=comps(len(u),ii);nc,L=comps(len(P),e);big=np.argmax(np.bincount(L))
for k in range(n):
    q=u[l==k]
    if L[q[0]]!=big:continue
    print('rim in main body',len(q),'pts centre cm',(P[q].mean(0)*100).round(1),'size mm',(np.ptp(P[q],0)*1000).round(),near(P[q].mean(0)))
nm=e[c>2];print('3+ faces at',[(near(P[a]),(P[a]*100).round(1).tolist()) for a,_ in nm[:12]], 'counts',np.unique([near(P[a]) for a,_ in nm],return_counts=True))
# overlaps between pieces and inside the body: pairs of triangles that cut each other, no common point
allP=[];allT=[];lab=[];o=0
names=[]
def piece(p):
    y=p.mean(0)*100
    if L[p0]==big:return 'body'
for k in('Body','Hands','Eyes'):
    m=D[k];ff,_,tt,_=weld(m['P'],m['T']);p=m['P'][ff];ee,_,_=edges(tt);nn,ll=comps(len(p),ee)
    for q in range(nn):
        cc=p[ll==q].mean(0)*100;s=(ll==q).sum();nmx='body' if k=='Body' and s>9999 else ('lid ball' if s==1145 else 'toe' if s==289 else 'nail' if s==49 else 'mouth piece' if s==64 else k)+(' L' if cc[0]>0 else ' R');names.append(nmx+(f'{cc[0]:.0f}' if s in(289,49) else ''))
    lab+=[ll[tt[:,0]]+len(names)-nn];allP.append(p);allT.append(tt+o);o+=len(p)
P_=np.vstack(allP);T_=np.vstack(allT);lab=np.concatenate(lab)
v=BVHTree.FromPolygons(P_.tolist(),T_.tolist());pr=np.array(v.overlap(v));pr=pr[pr[:,0]<pr[:,1]];share=(T_[pr[:,0]][:,:,None]==T_[pr[:,1]][:,None,:]).any((1,2));pr=pr[~share]
from collections import Counter
C=Counter((names[lab[a]],names[lab[b]]) for a,b in pr);print('crossing triangle pairs');[print('  ',k,v) for k,v in C.most_common(40)]
s=pr[(lab[pr[:,0]]==lab[pr[:,1]])];C2=Counter(near(P_[T_[a]].mean(0)) for a,_ in s);print('body with itself at',C2)
x=P_[T_[s[:,0]]].mean(1);cl=np.unique(np.round(x*20)/20,axis=0,return_counts=True);[print('   near cm',(a*100).round(),b) for a,b in sorted(zip(*cl),key=lambda q:-q[1])[:14]]
