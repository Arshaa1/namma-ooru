# nearest place on a triangle mesh, with numpy and scipy only: place, triangle, weights of its corners
import numpy as np;from scipy.spatial import cKDTree
def nearest(P,V,T,k=16):
    c=V[T].mean(1);r=np.linalg.norm(V[T]-c[:,None],axis=2).max(1);k=min(k,len(T));_,i=cKDTree(c).query(P,k=k);i=i.reshape(len(P),k);A,B,C=(V[T[i]][:,:,j] for j in range(3));p=P[:,None]
    ab,ac,ap=B-A,C-A,p-A;D=lambda a,b:(a*b).sum(-1);d1,d2=D(ab,ap),D(ac,ap);bp=p-B;d3,d4=D(ab,bp),D(ac,bp);cp=p-C;d5,d6=D(ab,cp),D(ac,cp);va,vb,vc=d3*d6-d5*d4,d5*d2-d1*d6,d1*d4-d3*d2;s=np.maximum(np.abs(va+vb+vc),1e-30)
    v,w=vb/s,vc/s;e=lambda a,b:np.clip(a/np.where(np.abs(b)<1e-30,1e-30,b),0,1)
    m=(vc<=0)&(d1>=0)&(d3<=0);v=np.where(m,e(d1,d1-d3),v);w=np.where(m,0,w);m=(vb<=0)&(d2>=0)&(d6<=0);v=np.where(m,0,v);w=np.where(m,e(d2,d2-d6),w);m=(va<=0)&(d4-d3>=0)&(d5-d6>=0);t=e(d4-d3,(d4-d3)+(d5-d6));v=np.where(m,1-t,v);w=np.where(m,t,w)
    m=(d1<=0)&(d2<=0);v,w=np.where(m,0,v),np.where(m,0,w);m=(d3>=0)&(d4<=d3);v,w=np.where(m,1,v),np.where(m,0,w);m=(d6>=0)&(d5<=d6);v,w=np.where(m,0,v),np.where(m,1,w)
    q=A+ab*v[...,None]+ac*w[...,None];d=((q-p)**2).sum(-1);j=d.argmin(1);a=np.arange(len(P));return q[a,j],i[a,j],np.stack([1-v-w,v,w],-1)[a,j]
