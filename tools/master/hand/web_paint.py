# OUT=<work folder>/out python web_paint.py : done once (the pictures from before are in the history of the repository). The palm beside the index finger: its drawn lines, small relief and red spots were pulled wide in the fist. Softer there, led into the skin round it. Needs hand/fill_fist.npz (cushion.py).
from griplib import *
from griplib import _h
from PIL import Image
from scipy import ndimage
d=np.load(HERE+'/fist.npz')['fill_fist']-np.load(HERE+'/fill_fist.npz')['d'];k=sm(.0008,.0035,np.linalg.norm(d,axis=1))*(1-sm(.3,.7,Wd['index']));k=np.clip(smooth(k[:,None],None,8)[:,0]*1.3,0,1);U=(_h['UV'][:nh]-[2.0695,.0745])/.895
for n,keep in(('skin',.25),('normal',.3)):
    f=f'{HERE}/pictures/hands_{n}.png';a=np.array(Image.open(f).convert('RGB'));H=a.shape[0];g=np.zeros((H,H));px=U*H-.5
    for t in T[(k[T]>0).any(1)]:
        q=px[t];lo=np.floor(q.min(0)).astype(int)-1;hi=np.ceil(q.max(0)).astype(int)+1;X,Y=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1));e,h=q[0]-q[2],q[1]-q[2];D=e[0]*h[1]-e[1]*h[0]
        if abs(D)<1e-9:continue
        u=(h[1]*(X-q[2,0])-h[0]*(Y-q[2,1]))/D;v=(e[0]*(Y-q[2,1])-e[1]*(X-q[2,0]))/D;m=(u>-.1)&(v>-.1)&(u+v<1.1)&(X>=0)&(Y>=0)&(X<H)&(Y<H);g[Y[m],X[m]]=np.maximum(g[Y[m],X[m]],np.clip(u*k[t[0]]+v*k[t[1]]+(1-u-v)*k[t[2]],0,1)[m])
    on=g>0;dd,i=ndimage.distance_transform_edt(~on,return_indices=True);g=np.where(dd<5,g[i[0],i[1]],0)[...,None];b=a.astype('f8');w=on.astype(float)+1e-4;w=np.where(np.abs(b-np.median(b[on],0)).max(1 if b.ndim==2 else 2)<60,w,1e-5);s=45;c=ndimage.gaussian_filter(w,s)+1e-9;low=np.stack([ndimage.gaussian_filter(b[...,j]*w,s)/c for j in range(3)],-1);z=b*(1-g)+(low+keep*(b-low))*g
    Image.fromarray(np.clip(z+.5,0,255).astype('u1')).save(f,compress_level=9);print(n,'dots',int((g>0).sum()),'most change %.0f'%np.abs(z-b).max())
