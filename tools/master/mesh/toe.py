from lib import *
import bpy;from mathutils.bvhtree import BVHTree
D=load();B=D['Body'];f,i,t,_=weld(B['P'],B['T']);P=B['P'][f];n,l=comps(len(P),edges(t)[0]);sz=np.bincount(l);big=np.argmax(sz);toes=[k for k in range(n) if sz[k]==289 and P[l==k][:,0].mean()>0]
bt=t[l[t[:,0]]==big];fp=(l==big)&(P[:,1]<.07)&(P[:,2]>.05)&(P[:,0]>0);ins=np.zeros(len(P),bool);bb=BVHTree.FromPolygons(P.tolist(),bt.tolist())
def inside(v,p):                                                 # count crossings along a skew ray
    d=np.array([.31,.87,.38]);d/=np.linalg.norm(d);c=0;o=np.array(p)
    for _ in range(40):
        h=v.ray_cast(o.tolist(),d.tolist())
        if h[0] is None:break
        c+=1;o=np.array(h[0][:])+d*1e-6
    return c%2==1
for k in toes:
    v=BVHTree.FromPolygons(P.tolist(),t[l[t[:,0]]==k].tolist());m=np.array([fp[j] and inside(v,P[j]) for j in range(len(P))]);ins|=m;q=np.flatnonzero(l==k);w=[inside(bb,P[j]) for j in q];dz=[bb.find_nearest(P[j])[3]*1000 for j,a in zip(q,w) if a];print('toe',(P[q].mean(0)*100).round(1),'share of its points hidden in the foot %.0f %%'%(100*np.mean(w)),'deepest %.1f mm'%max(dz),'body points hidden inside it',m.sum())
print('front of the foot: body points',fp.sum(),'hidden in toe pieces',ins.sum(),'weights to ball bone at toes: ',np.unique([D['names'][j] for k in toes for j in B['J'][f][l==k][:,0]],return_counts=True))
X=P[bt];nm=np.cross(X[:,1]-X[:,0],X[:,2]-X[:,0]);nm/=np.maximum(np.linalg.norm(nm,axis=1,keepdims=True),1e-15)
from collections import defaultdict
E=defaultdict(list)
for a,x in enumerate(bt.tolist()):
    for j in range(3):E[tuple(sorted((x[j],x[j-1])))].append(a)
tot=hid=0
for (a,b),g in E.items():
    if len(g)==2 and fp[a] and fp[b] and nm[g[0]]@nm[g[1]]<.7071:L=np.linalg.norm(P[a]-P[b])*100;tot+=L;hid+=L*(ins[a] or ins[b])
print('sharp folds one foot cm %.0f, of them inside the toe pieces %.0f'%(tot,hid))
print(sorted({n.replace('_big','').replace('_slim','').rsplit('_',1)[0] if n[-2:] in('_l','_r') else n.replace('_big','').replace('_slim','') for n in B['sn']}))
