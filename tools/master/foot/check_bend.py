# python check_bend.py <work folder> <picture> : bends the left foot in every test pose, with and without the shapes; folds over 45 degrees in cm and the sharpest one
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'make'))
import numpy as np,json;from scipy.spatial.transform import Rotation as Ro;from rend import raster;from PIL import Image,ImageDraw;from collections import defaultdict
O=sys.argv[1];W=np.load(O+'/work.npz');bn=[b[0] for b in json.load(open(O+'/work.json'))['bones']];bi={n:i for i,n in enumerate(bn)};N=W['N'];sh=[str(s) for s in W['sh']];K={d['shape']:d['keys'] for d in json.load(open(O+'/drivers.json'))['correctives'] if str(d.get('angle'))[:4]=='foot'}
R0=W['R0'];IX=W['IX'].reshape(-1,3).astype(int);x=R0[IX];t=IX[(x[:,:,0]>0).all(1)&(x[:,:,1]<.32).all(1)&(x[:,:,0]<.3).all(1)];u,i=np.unique(t,return_inverse=True);T=i.reshape(-1,3);P=R0[u];Z=np.zeros((len(u),len(bn)));np.add.at(Z,(np.arange(len(u))[:,None],W['J'][u]),W['W'][u]);n0=W['n0'][u];SP,SN=W['SP'],W['SN']
def mat(c,v):M=np.eye(4);M[:3,:3]=Ro.from_rotvec(np.radians(v)).as_matrix();M[:3,3]=c-M[:3,:3]@c;return M
def pose(foot=(0,0,0),toe=(0,0,0),fix=1):
    F=mat(N[bi['foot_l'],:3,3],foot);B=F@mat(N[bi['ball_l'],:3,3],toe);f,b=Z[:,bi['foot_l']],Z[:,bi['ball_l']];A=f[:,None,None]*F+b[:,None,None]*B+(1-f-b)[:,None,None]*np.eye(4);q=P.copy();n=n0.copy()
    if fix:
        for m,a in(('foot_down',foot[0]),('foot_up',foot[0]),('toe_up',toe[0]),('foot_in',foot[2]),('foot_out',foot[2])):s=np.interp(a,*zip(*K[f'fix_{m}_l']));k=sh.index(f'fix_{m}_l');q=q+s*SP[k][u];n=n+s*SN[k][u]
    n=np.einsum('nij,nj->ni',A[:,:3,:3],n);return np.einsum('nij,nj->ni',A[:,:3,:3],q)+A[:,:3,3],n/np.linalg.norm(n,axis=1,keepdims=True)
_,wi=np.unique(np.round(P,6),axis=0,return_inverse=True);wi=wi.ravel();E=defaultdict(list)
for a,tr in enumerate(wi[T].tolist()):
    for j in range(3):E[tuple(sorted((tr[j],tr[j-1])))].append(a)
fg=np.zeros(wi.max()+1,int);fg[wi]=np.arange(len(P));ed=np.array([(a,b,g[0],g[1]) for (a,b),g in E.items() if len(g)==2]);print('open edges, 0 to 30 cm above the floor:',sum(1 for (a,b),g in E.items() if len(g)!=2 and max(P[fg[a],1],P[fg[b],1])<.30))
def folds(q):
    x=q[T];n=np.cross(x[:,1]-x[:,0],x[:,2]-x[:,0]);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-15);return np.degrees(np.arccos(np.clip((n[ed[:,2]]*n[ed[:,3]]).sum(1),-1,1))),np.linalg.norm(q[fg[ed[:,0]]]-q[fg[ed[:,1]]],axis=1)*100
_r=folds(P)[0];z=P[fg[ed[:,0]]];zone={'ankle':(z[:,1]>.035)&(z[:,2]<.05),'under toes':(z[:,1]<.03)&(z[:,2]>.03)&(z[:,2]<.09),'seam':(z[:,1]>.108)&(z[:,1]<.133),'toes':z[:,2]>.09,'top of toe joint':(z[:,1]>=.03)&(z[:,2]>=.05)&(z[:,2]<=.09)}
new=lambda an:(an>45)&(an-_r>15)   # sharper than at rest
TEST={'standing':((0,0,0),(0,0,0)),'tiptoe':((38,0,0),(-52,0,0)),'push-off':((22,0,0),(-38,0,0)),'pointed':((55,0,0),(12,0,0)),'foot up':((-25,0,0),(-10,0,0)),'turned out':((0,0,18),(0,0,0)),'turned in':((8,0,-25),(0,0,0)),'squat':((-35,0,-8),(0,0,0)),'kick':((22,0,0),(0,0,0)),'sit':((3,0,0),(0,0,0))};ims=[]
print('at rest, over 45:',', '.join(f'{a} {folds(P)[1][m&(_r>45)].sum():.1f} cm, {_r[m].max():.0f}' for a,m in zone.items()));zz=np.argwhere(_r>100).ravel();print('sharpest at rest',[(P[fg[ed[k,0]]].round(3).tolist(),round(_r[k])) for k in zz[:12]])
for k,(f,v) in TEST.items():
    o=k.ljust(11)
    for fx in(0,1):
        q,n=pose(f,v,fx);an,l=folds(q);o+=(' || with shapes: ' if fx else ' bones only: ')+', '.join(f'{a} {l[m&new(an)].sum():.1f} cm, {max(an[m&new(an)],default=0):.0f}°' for a,m in zone.items())
    print(o)
    for cam in((-1,.15,.25),(1,.2,.35),(0,-.8,-.6)):
        im=raster(q,T,n,cam,np.array([0,1.,0]),(520,520),1500,np.array([.1,.08,.0]));ims.append(Image.fromarray((np.clip(im,0,1)*255).astype('u1')));ImageDraw.Draw(ims[-1]).text((8,6),k,fill='black')
w=Image.new('RGB',(520*10,1560))
for i,im in enumerate(ims):w.paste(im,(i//3*520,i%3*520))
w.save(sys.argv[2])
