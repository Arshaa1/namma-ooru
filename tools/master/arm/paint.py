# python paint.py <out folder> : after matte.py. The pictures of the neck: old creases and dents were drawn there for the old form. Fine relief goes flat, colour and shine become even (only slow changes stay), softly into the skin round it.
import sys,numpy as np
from PIL import Image
from scipy import ndimage
o=sys.argv[1];w=np.load(o+'/work.npz');k=np.load(o+'/neck_w.npy');k=np.r_[k,np.zeros(len(w['R0'])-len(k))];T=w['IX'].reshape(-1,3).astype(int);T=T[(k[T]>0).any(1)];U=w['UV']
for n in('skin','orm','normal'):
    a=np.array(Image.open(f'{o}/{n}.png').convert('RGB'));H,W=a.shape[:2];g=np.zeros((H,W),'f4');px=U*[W,H]-.5
    for t in T:
        q=px[t];lo=np.maximum(np.floor(q.min(0)).astype(int)-1,0);hi=np.minimum(np.ceil(q.max(0)).astype(int)+1,[W-1,H-1]);X,Y=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1));e,h=q[0]-q[2],q[1]-q[2];d=e[0]*h[1]-e[1]*h[0]
        if abs(d)<1e-9:continue
        u=(h[1]*(X-q[2,0])-h[0]*(Y-q[2,1]))/d;v=(e[0]*(Y-q[2,1])-e[1]*(X-q[2,0]))/d;m=(u>-.1)&(v>-.1)&(u+v<1.1);g[Y[m],X[m]]=np.maximum(g[Y[m],X[m]],np.clip(u*k[t[0]]+v*k[t[1]]+(1-u-v)*k[t[2]],0,1)[m])
    on=g>0;d_,i=ndimage.distance_transform_edt(~on,return_indices=True);near=d_<6*W/2048;g=np.where(near,g[i[0],i[1]],0)[...,None];b=a.astype('f4')
    if n=='normal':r=np.broadcast_to(np.array([128,128,255.]),b.shape)
    else:
        s=70*W/4096;m=on.astype('f4');c=ndimage.gaussian_filter(m,s)+1e-6;low=np.stack([ndimage.gaussian_filter(b[...,j]*m,s)/c for j in range(3)],-1);mean=b[on].mean(0);r=mean+.35*(low-mean);r=r+(.6*(b-np.stack([ndimage.gaussian_filter(b[...,j],2.5) for j in range(3)],-1)) if n=='skin' else 0)
    z=np.where(g>0,b*(1-g)+r*g,b);Image.fromarray(np.clip(z+.5,0,255).astype('u1')).save(f'{o}/{n}.png',compress_level=3);print(n,'neck dots',int((g>0).sum()),'most change',float(np.abs(z-b).max()))
