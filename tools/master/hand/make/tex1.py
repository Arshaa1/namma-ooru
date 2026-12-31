# layers of the hand picture, 2048: places, normals, height of the finest sculpture
from fitlib import *
from ras import raster
from scipy import ndimage
import sys
S=2048;D=np.load('/home/user/namma-ooru/tools/master/hand/hand.npz');O=np.array([2.0695,.0745]);SC=.895;uvn=lambda u:(u-O)/SC
P=D['P'].astype('f8');T=D['T'].astype(int);W=D['W'].astype('f8');UV=uvn(D['UV'].astype('f8'))
from skin import normals,lbsA,ap,fk
M=fk({i:D['openM'][i-1] for i in range(1,16)});Q_=ap(lbsA(W,M),P);n=normals(P);nq=normals(Q_)
what=sys.argv[1]
if what=='a':
    A,m=raster(UV,T,np.hstack([P,n,Q_,nq,W@np.eye(16)[:, [0]]]),S);np.savez('t_a.npz',A=A,m=m)
else:
    # the finest level against the one in use, both in the sculptor's pose
    H=np.load('heat.npz');V2=T_(H['V']) if 0 else None
    d2=np.load('fem2.npz');d3=np.load('fem3.npz');L=np.load('l3.npz');Tm=globals()['T'];
    import fitlib
    v2=fitlib.T(H['V']);q2=H['q'];u2=uvn(d2['uq'][H['f']]).reshape(-1,2);v3=L['V'];q3=L['Q'];u3=uvn(d3['uq'][L['fi']]).reshape(-1,2);tri=lambda n:np.vstack([np.arange(n*4).reshape(-1,4)[:,:3],np.arange(n*4).reshape(-1,4)[:,[0,2,3]]])
    def pn(v,q):
        c=np.cross(v[q[:,2]]-v[q[:,0]],v[q[:,3]]-v[q[:,1]]);o=np.zeros_like(v)
        for k in range(4):np.add.at(o,q[:,k],c)
        return unit(o)
    if what=='b':A,m=raster(u2,tri(len(q2)),np.hstack([v2[q2.ravel()],pn(v2,q2)[q2.ravel()]]),S)
    else:A,m=raster(u3,tri(len(q3)),pn(v3,q3)[q3.ravel()],S)
    np.savez(f't_{what}.npz',A=A,m=m)
