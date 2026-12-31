import json,sys,numpy as np
from solve import *
F='../hm/fr/';g=json.load(open(F+'geo.json'));hp=np.array(g['hp']).reshape(-1,3);h=len(hp)//2;hz=np.load('../hm/out/hands.npz')
print('same order as the source',np.abs(hp-hz['P']).max()*1000,'mm; hand.npz',np.abs(hp[:h]-np.load('/home/user/namma-ooru/tools/master/hand/hand.npz')['P']).max() if len(np.load('/home/user/namma-ooru/tools/master/hand/hand.npz')['P'])==h else 'other')
T3=np.array(g['hi']).reshape(-1,3);T3=T3[(T3<h).all(1)];_,un=np.unique(hp[:h].round(6),axis=0,return_inverse=True);un=un.ravel()
E_={};
for i,t in enumerate(un[T3]):
    for a in range(3):
        k=(t[a],t[(a+1)%3]);E_.setdefault((min(k),max(k)),[]).append(i)
pr=np.array([v for v in E_.values() if len(v)==2]);br=np.array(g['br']);r0=hz['ring'];r0=r0[r0<h];b0=hz['body_ring'];
def nf(v):
    n=np.cross(v[T3[:,1]]-v[T3[:,0]],v[T3[:,2]]-v[T3[:,0]]);return unit(n),np.linalg.norm(n,axis=1)
fa=np.concatenate([[f]*1 for f in range(1)]);W_=np.zeros((h,73));Jh,Wh=hz['J'][:h],hz['W'][:h];np.add.at(W_,(np.arange(h)[:,None],Jh),Wh)
work=json.load(open('../hm/out/work.json'));names=work['bones'] if 'bones' in work else None
print('masks: solve points',len(P0),'hand points',h)
from scipy.spatial import cKDTree as K
mp=K(P0).query(hp[:h])[1] if len(P0)!=h else np.arange(h);print('match mm',np.linalg.norm(P0[mp]-hp[:h],axis=1).max()*1000)
fm={n:free[n][mp] for n in ALL};hm=hand[mp]
fr=lambda k,n:np.fromfile(F+k+'.raw','f4').reshape(n,-1,3)
def norm(v):
    n=np.zeros((un.max()+1,3));c=np.cross(v[T3[:,1]]-v[T3[:,0]],v[T3[:,2]]-v[T3[:,0]])
    for a in range(3):np.add.at(n,un[T3[:,a]],c)
    return unit(n)[un]
SD=lambda p,q,n:(lambda d,i:np.where((((p-q[i])*n[i]).sum(1)<0)&(d<.008),-np.minimum(-((p-q[i])*n[i]).sum(1),d),d))(*K(q).query(p))
sd=SD
b0_=None;b=None
for q in 'abcd':
    for k,n,hh,nb in json.load(open(F+q+'.json')):
        A=fr(k,n);H=A[:,:h].astype('f8');B=A[:,h:]
        d=np.linalg.norm(np.diff(H,axis=0),axis=2).max(1)*1000;dd=np.linalg.norm(np.diff(H,2,axis=0),axis=2).max(1)*1000
        b=K(B[0]).query(H[0,r0])[1] if b is None else b;crack=max(K(H[f,r0]).query(B[f,b])[0].max() for f in range(n))*1000 
        out=[];pn=(9,'')
        for f in range(0,n,2 if n>12 else 5):
            v=H[f];nn,ar=nf(v);an=np.degrees(np.arccos(np.clip((nn[pr[:,0]]*nn[pr[:,1]]).sum(1),-1,1)));ok=np.minimum(ar[pr[:,0]],ar[pr[:,1]])>2e-8;out.append((an[ok].max(),(an[ok]>90).sum()))
            N_=norm(v)
            for i,a in enumerate(ALL):
                m=sd(v[fm[a]],v[hm],N_[hm]).min()*1000
                if m<pn[0]:pn=(m,f'{a}-hand at {f/(n-1):.0%}')
                for c in ALL[i+1:]:
                    m=min(sd(v[fm[a]],v[fm[c]],N_[fm[c]]).min(),sd(v[fm[c]],v[fm[a]],N_[fm[a]]).min())*1000
                    if m<pn[0]:pn=(m,f'{a}-{c} at {f/(n-1):.0%}')
        s='';
        if k.startswith('only'):
            mv=np.linalg.norm(H[-1]-H[0],axis=1)*1000;s=' moved mm '+str({a:round(mv[fm[a]].max(),2) for a in ALL})
        print(f'{k:12s} step most {d.max():.1f} mm, change of step {dd.max():.2f} | gap at the wrist {crack:.4f} | fold start {out[0][0]:.0f} worst {max(o[0] for o in out):.0f} deg, edges>90 start {out[0][1]} most {max(o[1] for o in out)} | through {pn[0]:.1f} mm {pn[1]}{s}',flush=True)
