# python measure.py <geo folder> <dump folder> <out.json> : measures every picture of every change (made by dump.js), right hand, in the space of its own bone. Numbers, for each change and each step:
# Only what can be SEEN counts, from 10 sides (see.c draws them): hole = square mm where one looks at the inside of the skin (a dark tear); edge = cm of visible sharp edges (over 75 degrees) that neither end pose has; dark = square mm where the light direction of the skin is over 75 degrees off its surface (dark smear); all three more than in the two end poses, worst side.
# bad = cm of all new folds over 100 degrees, also hidden ones; deep = how far fingers and palm go into each other more than in the first and last pose (mm); vol = volume against the way between the two poses (%); step = fastest skin point (mm a picture of 1/20 of the change); jerk = change of that step (mm); far = how far shapes push the skin from where the bones alone put it, more than in both end poses (mm)
import json,sys,glob,os,numpy as np
from multiprocessing import Pool
from scipy.spatial import cKDTree
import ctypes,subprocess,tempfile
def lib():
    o=os.path.join(tempfile.gettempdir(),'see_%d.so'%os.getuid());c=os.path.dirname(os.path.abspath(__file__))+'/see.c'
    if not os.path.exists(o) or os.path.getmtime(o)<os.path.getmtime(c):q=o+str(os.getpid());subprocess.run(['gcc','-O3','-ffast-math','-shared','-fPIC','-o',q,c,'-lm'],check=True);os.replace(q,o)
    return ctypes.CDLL(o)
PX=.0006;CUFF=-.72;LEFT=os.environ.get('SIDE')=='l';sw=lambda n:n[:-2]+{'_l':'_r','_r':'_l'}.get(n[-2:],n[-2:]) if LEFT else n;_L=None;DIRS=[(0,-1,0),(0,1,0),(0,0,1),(0,0,-1),(-1,0,0),(0,-1,1),(0,1,1),(0,-1,-1),(-1,-1,0),(-1,1,0)]   # palm, back, thumb side, little finger side, tips, and between
def seen(g,P,n,fn,sharp):
    global _L;_L=_L or lib();T=g['T'].astype('i4');fp=lambda a,t:a.ctypes.data_as(ctypes.POINTER(t));pr=g['pair'];W=H=420;c=P[g['first']].mean(0);o=[];vis=np.zeros(len(pr),bool);nf=unit(n[T].sum(1));off=(nf*fn).sum(1)<.26;cuff=(g['p'][T][:,:,0]*(-1 if LEFT else 1)>CUFF).any(1)   # cuff: the open end at the arm, one looks into it
    for d in DIRS:
        z=np.array(d,float)*[-1 if LEFT else 1,1,1];z/=np.linalg.norm(z);x=np.cross([0,0,1] if abs(z[2])<.9 else [0,1,0],z);x/=np.linalg.norm(x);y=np.cross(z,x);q=((P-c)@np.stack([x,y,z],1)/PX);q[:,:2]+=W/2;q=np.ascontiguousarray(q,'f4');a,f=np.empty(W*H,'i4'),np.empty(W*H,'i4');za,zf=np.empty(W*H,'f4'),np.empty(W*H,'f4')
        _L.see(fp(q,ctypes.c_float),fp(T,ctypes.c_int),len(T),W,H,fp(a,ctypes.c_int),fp(f,ctypes.c_int),fp(za,ctypes.c_float),fp(zf,ctypes.c_float))
        k=a>=0;back=k&(a!=f)&(za-zf>.35);back&=~cuff[a];s=np.zeros(len(T),bool);s[a[k&~back]]=1;e=sharp&(s[pr[:,0]]|s[pr[:,1]]);vis|=e;m=f[k&(f>=0)];o.append((back.sum()*PX*PX*1e6,off[m].sum()*PX*PX*1e6))
    return np.array(o),vis
def load(w):
    g=json.load(open(w+'/geo.json'));G={k:np.array(g[k],float).reshape(-1,c) for k,c in(('p',3),('n',3),('uv',2),('w',4))};J=np.array(g['j']).reshape(-1,4);I=np.array(g['i']).reshape(-1,3);N=[sw(n) for n in g['names']];B=np.array(g['bind']).reshape(-1,4,4).transpose(0,2,1)
    side=np.array([N[j].endswith('_r') for j in J[np.arange(len(J)),G['w'].argmax(1)]]);ix=np.nonzero(side)[0];_nb={};m=-np.ones(len(J),int);m[ix]=np.arange(len(ix));T=m[I];T=T[(T>=0).all(1)]
    G.update(p=G['p'][ix],n=G['n'][ix],uv=G['uv'][ix],w=G['w'][ix]);o=dict(G,J=J[ix],T=T,N=N,B=B,par=g['parent'],pos=np.array(g['pos']),S={},SN={})
    for s in g['shapes']:
        a=np.zeros((len(ix),3));i=np.array(s['i'],int);k=m[i];q=k>=0
        if q.any():a[k[q]]=np.array(s['a']).reshape(-1,3)[q];b=np.zeros_like(a);b[k[q]]=np.array(s['b']).reshape(-1,3)[q];o['S'][sw(s['name'])]=a;o['SN'][sw(s['name'])]=b
    _,f,u=np.unique(o['p'].round(6),axis=0,return_index=True,return_inverse=True);o['weld']=u.ravel();o['first']=f
    E={};W=o['weld']
    for i,t in enumerate(W[T]):
        for a in range(3):
            x,y=t[a],t[(a+1)%3];E.setdefault((min(x,y),max(x,y)),[]).append(i)
    k=[(e,v) for e,v in E.items() if len(v)==2];o['edge']=np.array([e for e,_ in k]);o['pair']=np.array([v for _,v in k])
    o['hb']=[n for n in N if n.endswith('_r') and n[:-5] in('index','middle','ring','pinky','thumb') and 'leaf' not in n];wd=np.zeros((len(ix),len(N)));np.add.at(wd,(np.arange(len(ix))[:,None],J[ix]),G['w']);o['W']=wd
    o['seg']=np.array([N[i] for i in wd.argmax(1)]);o['fin']=np.array([s.split('_')[0] for s in o['seg']]);return o
def rot(q):
    x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def mats(g,Q):                                                   # Q: name -> turn. The hand bone stays where it rests; the forearm twist bone follows by the turn of the hand
    N=g['N'];h=N.index('hand_r');M={h:np.linalg.inv(g['B'][h])};A=np.tile(np.eye(4),(len(N),1,1));H0=M[h]
    for n in g['hb']:
        i=N.index(n);l=np.eye(4);l[:3,:3]=rot(Q[n]);l[:3,3]=g['pos'][i];M[i]=M[g['par'][i]]@l;A[i]=M[i]@g['B'][i]
    l=np.eye(4);l[:3,:3]=rot(Q['hand_r']);l[:3,3]=g['pos'][h];low=H0@np.linalg.inv(l);
    for i,n in enumerate(N):
        if n=='lowerarm_r':A[i]=low@g['B'][i]
        if n=='lowerarm_twist_01_r':k=np.eye(4);k[:3,:3]=rot(Q[n]);k[:3,3]=g['pos'][i];A[i]=low@k@g['B'][i]
    return A
def skin(g,Q,V,shapes=True,light=False):
    A=mats(g,Q);p=g['p'].copy();m=g['n'].copy()
    if shapes:
        for n,d in g['S'].items():
            v=V.get(n,0)
            if v:
                p+=v*d
                if light:m+=v*g['SN'][n]
    A=np.einsum('nk,nkij->nij',g['w'],A[g['J']]);p=np.einsum('nij,nj->ni',A[:,:3,:3],p)+A[:,:3,3];return (p,unit(np.einsum('nij,nj->ni',A[:,:3,:3],m))) if light else p
unit=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-15)
def faces(g,P):t=g['T'];c=np.cross(P[t[:,1]]-P[t[:,0]],P[t[:,2]]-P[t[:,0]]);a=np.linalg.norm(c,axis=1);return c/np.maximum(a,1e-15)[:,None],a/2
def normals(g,P):
    t=g['T'];c=np.cross(P[t[:,1]]-P[t[:,0]],P[t[:,2]]-P[t[:,0]]);n=np.zeros((len(g['first']),3));[np.add.at(n,g['weld'][t[:,a]],c) for a in range(3)];return unit(n)[g['weld']]
FN=['index','middle','ring','pinky','thumb']
def depth(g,P,n):                                                # into each other, mm: every finger against the others and against the palm
    f=g['first'];o={};F={}
    for a in FN:F[a]=f[(g['fin'][f]==a)&~np.char.endswith(g['seg'][f],'01_r')]
    F['palm']=f[np.isin(g['fin'][f],['hand'])];tr={k:cKDTree(P[v]) for k,v in F.items()}
    for i,a in enumerate(FN):
        for b in FN[i+1:]+['palm']:
            m=0
            for x,y in((a,b),(b,a)) if b!='palm' else ((a,b),):
                d,k=tr[y].query(P[F[x]],distance_upper_bound=.009);q=d<.009
                if q.any():q=np.nonzero(q)[0];j=F[y][k[q]];s=((P[F[x][q]]-P[j])*n[j]).sum(1);op=(n[F[x][q]]*n[j]).sum(1)<.2;s=np.where(op&(s<0),np.minimum(-s,d[q]),0);m=max(m,np.sort(s)[-4:].mean() if len(s)>3 else 0)
            o[a+'-'+b]=m*1000
    return o
def volume(g,P):t=g['T'];c=P[g['first']].mean(0);q=P[t]-c;return np.einsum('ij,ij->i',q[:,0],np.cross(q[:,1],q[:,2])).sum()/6*1e6
def one(g,Q,V):
    P,n=skin(g,Q,V,light=True);L=skin(g,Q,V,False);fn,ar=faces(g,P);pr=g['pair'];an=np.degrees(np.arccos(np.clip((fn[pr[:,0]]*fn[pr[:,1]]).sum(1),-1,1)));e=g['edge'];F=g['first'];el=np.linalg.norm(P[F[e[:,0]]]-P[F[e[:,1]]],axis=1)*100
    ok=np.minimum(ar[pr[:,0]],ar[pr[:,1]])>1e-9;an=np.where(ok,an,0);s,vis=seen(g,P,n,fn,an>75);return dict(P=P,an=an,el=el,see=s,vis=vis,deep=depth(g,P,normals(g,P)),vol=volume(g,P),push=np.linalg.norm(P-L,axis=1)*1000)
def change(g,name,fr):                                           # fr: list of (Q,V)
    R=[one(g,*f) for f in fr];a,z=R[0],R[-1];n=len(R)-1;ba=np.maximum(a['an'],z['an']);o=[]
    X=[one(g,*_ends[q]) for q in name.split('>')[1:-2]] if name.count('>')==3 else [];E_=[a,z]+X;ba=np.maximum.reduce([e['an'] for e in E_])
    bd={k:max(e['deep'][k] for e in E_) for k in a['deep']};bs=np.maximum.reduce([e['see'] for e in E_]);pu=np.maximum.reduce([e['push'] for e in E_]);va=min(e['vol'] for e in E_)
    for i,r in enumerate(R):
        w=max(((r['deep'][k]-bd[k],k) for k in bd));x=(r['an']>100)&(ba<90);s=np.maximum(r['see']-bs,0).max(0)
        o.append(dict(hole=s[0],dark=s[1],edge=r['el'][r['vis']&(ba<60)].sum(),bad=r['el'][x].sum(),deep=max(0,w[0]),what=w[1],vol=(r['vol']/va-1)*100,far=(r['push']-pu).max(),step=np.linalg.norm(r['P']-R[i-1]['P'],axis=1).max()*1000 if i else 0,jerk=np.linalg.norm(r['P']-2*R[i-1]['P']+R[i-2]['P'],axis=1).max()*1000 if i>1 else 0))
    return name,o
_g=None;_ends={}
def _job(a):return change(_g,*a)
def frames(d,every=1):
    for f in sorted(glob.glob(d)):
        j=json.load(open(f));b,s=[sw(x) for x in j['bones']],[sw(x) for x in j['shapes']]
        for name,fr in j['runs']:yield name,[({n:q[i*4:i*4+4] for i,n in enumerate(b)},dict(zip(s,v))) for q,v in fr[::every]]
score=lambda o:max(x['hole']*.5+x['dark']*.08+x['edge']*1.+x['deep']*.7+max(0,-x['vol']-1)*.5+max(0,x['far']-1.5)*.15 for x in o)
def worst(R,n=15):
    sc=score;L=sorted(R,key=lambda r:-sc(r[1]))
    for k,o in L[:n]:
        m=lambda q,s=1:max(range(len(o)),key=lambda i:s*o[i][q]);print(f'{k:28s} score {sc(o):5.1f}',' '.join(f'{q} {o[m(q,s)][q]:.2f}@{m(q,s)/(len(o)-1):.0%}' for q,s in(('hole',1),('dark',1),('edge',1),('bad',1),('deep',1),('vol',-1),('far',1),('jerk',1),('step',1))),o[m('deep')]['what'])
    print('all',len(R),'| mean score %.2f'%np.mean([sc(o) for _,o in R]),'| most',' '.join(f'{q} {max(x[q]*(-1 if q=="vol" else 1) for _,o in R for x in o):.2f}' for q in('hole','dark','edge','bad','deep','vol','far','jerk','step')),flush=True)
if __name__=='__main__':
    W,D,OUT=sys.argv[1:4];_g=load(W);every=int(sys.argv[4]) if len(sys.argv)>4 else 2
    if 'tap' in D:
        for n,f in frames(os.path.dirname(D)+'/pairs_[0-9].json',20):_ends[n.split('>')[1]]=f[-1]
    with Pool(4) as p:R=p.map(_job,list(frames(D,every)),chunksize=2)
    json.dump(R,open(OUT,'w'),default=float);worst(R)
