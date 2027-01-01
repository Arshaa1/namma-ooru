# OUT=<work folder>/out python fist_paint.py : done once (the pictures from before are in the history of the repository). What one sees of the closed fist from the thumb side is plain, even skin: no zigzag lines at the base of the thumb, no crossing palm lines, no red patch on the muscle and the inside of the index finger.
# The colour there is led over smoothly from the skin round it, along the surface, not in the picture, so it has no edge. Needs thumb_over.py.
from thumb_over import *
from scipy import ndimage
U=(np.load(OUT+'/hands.npz')['UV'][:nh]-[2.0695,.0745])/.895
back=so(sm(-.25,.35,np.einsum('nj,j->n',N0,-unit(np.cross(THUMB,unit(JR['thumb'][2]-JR['thumb'][1]))))),4)
knuckle=(1-sm(.013,.020,np.linalg.norm(P0-CJ[14],axis=1)))*back                                                        # the lines over the middle joint of the thumb
muscle=(1-sm(.35,.75,W[:,2:13].sum(1)))*(1-sm(.5,.9,W[:,14]))*(1-sm(.05,.35,W[:,15]))*sm(-.732,-.744,P0[:,0])*sm(-.108,-.098,P0[:,2])*(1-sm(.0,.5,N0[:,1]))
inside=sm(.3,.7,W[:,1]+.5*W[:,2])*(1-sm(.1,.4,Wd['middle']))*(1-sm(.2,.7,N0[:,1]))*(1-sm(.5,.95,W[:,2]))*(1-sm(-.100,-.092,-P0[:,2])*0)
sys.path.insert(0,HERE+'/motion');import measure as M,ctypes
def seen(P):                                                     # the points one can see in the closed fist from the thumb side: the open hand keeps its lines everywhere else
    L=M.lib();v=np.zeros(nh);fp=lambda a,t:a.ctypes.data_as(ctypes.POINTER(t));S_=900;t=np.ascontiguousarray(T.astype('i4'))
    for d in((0,-.25,1),(-.35,.12,1),(.12,-.1,1),(0,.3,1),(-.5,-.2,1)):
        z=unit(np.array(d,float));y=np.array([-1.,0,0]);y=unit(y-z*(y@z));q=(P-P[W[:,1]>.5].mean(0))@np.stack([np.cross(y,z),y,z],1)/.00015;q[:,:2]+=S_/2;q=np.ascontiguousarray(q,'f4');a,f=np.empty(S_*S_,'i4'),np.empty(S_*S_,'i4');za,zf=np.empty(S_*S_,'f4'),np.empty(S_*S_,'f4');L.see(fp(q,ctypes.c_float),fp(t,ctypes.c_int),len(t),S_,S_,fp(a,ctypes.c_int),fp(f,ctypes.c_int),fp(za,ctypes.c_float),fp(zf,ctypes.c_float));v[T[np.unique(f[f>=0])]]=1
    return so(v[first][wk],3)
see_=seen(skin(np.array(FIST,float)));k=np.clip(so(np.maximum.reduce([knuckle,muscle,inside]),3)*1.15,0,1)*sm(.25,.75,see_);print('points',(k>.1).sum())
def raster(val):                                                 # values of the points -> dots of the picture
    g=np.full((H,H,val.shape[1]),np.nan);px=U*H-.5
    for t in T[(k[T]>0).any(1)]:
        q=px[t];lo=np.floor(q.min(0)).astype(int)-1;hi=np.ceil(q.max(0)).astype(int)+1;X,Y=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1));e,h=q[0]-q[2],q[1]-q[2];D=e[0]*h[1]-e[1]*h[0]
        if abs(D)<1e-9:continue
        u=(h[1]*(X-q[2,0])-h[0]*(Y-q[2,1]))/D;v=(e[0]*(Y-q[2,1])-e[1]*(X-q[2,0]))/D;m=(u>-.1)&(v>-.1)&(u+v<1.1)&(X>=0)&(Y>=0)&(X<H)&(Y<H);g[Y[m],X[m]]=(u[...,None]*val[t[0]]+v[...,None]*val[t[1]]+(1-u-v)[...,None]*val[t[2]])[m]
    on=np.isfinite(g[...,0]);dd,i=ndimage.distance_transform_edt(~on,return_indices=True);o=g[i[0],i[1]];o[dd>=5]=0;return o
for n,keep in(('skin',.12),('normal',.12)):
    f=f'{HERE}/pictures/hands_{n}.png';a=np.array(Image.open(f).convert('RGB')).astype('f8');H=a.shape[0];g=np.clip(raster(k[:,None]),0,1)
    if n=='normal':low=np.array([128,128,255.])[None,None]
    else:
        px=np.clip((U*H).astype(int),0,H-1);c=a[px[:,1],px[:,0]];c=(np.stack([np.bincount(wk,c[:,j]) for j in range(3)],1)/np.bincount(wk)[:,None])[wk];c=smooth(smooth(c,None,2),(k>.04).astype(float),4000,.9);low=raster(np.maximum(c,0))
    z=a*(1-g)+(low+keep*(a-low))*g;Image.fromarray(np.clip(z+.5,0,255).astype('u1')).save(f,compress_level=9);print(n,'dots',int((g>0).sum()),'most change %.0f'%np.abs(z-a).max())
