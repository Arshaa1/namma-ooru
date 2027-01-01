# shared by flow.py and round.py (they run this text with PRE: the mark of their kept input, POSES: the file with the bones of the poses): her skin, bones and shapes, and how skin is laid in a pose
import sys,os,json,shutil,numpy as np,scipy.sparse as sp
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE+'/..');from hips import Hips,sm,unit
out=sys.argv[1]
for f in('work.npz','work.json','drivers.json'):
    if not os.path.exists(f'{out}/{PRE}{f}'):shutil.copy(f'{out}/{f}',f'{out}/{PRE}{f}')
w=dict(np.load(f'{out}/{PRE}work.npz'));wj=json.load(open(f'{out}/{PRE}work.json'));drv=json.load(open(f'{out}/{PRE}drivers.json'));PO=json.load(open(HERE+'/'+POSES))
bn=[b[0] for b in wj['bones']];bi={n:i for i,n in enumerate(bn)};nb=len(bn);N=w['N'];NI=np.linalg.inv(N);R0,n0=w['R0'].astype('f8'),w['n0'].astype('f8');IX=w['IX'].reshape(-1,3).astype(int);J,W=w['J'],w['W'].astype('f8');sh=[str(s) for s in w['sh']];si={s:i for i,s in enumerate(sh)}
seg={k:slice(int(a),int(b)) for k,a,b in w['seg']};b_=seg['body'];P0,Pn=R0[b_],n0[b_];nB=len(P0);T=IX[(IX<nB).all(1)];arm=np.zeros(nB)
for i,b in enumerate(bn):
    if b.startswith(('upperarm','lowerarm','hand','index','middle','ring','pinky','thumb')):arm+=((J[:nB]==i)*W[:nB]).sum(1)
HP=Hips(P0,T,N[bi['thigh_l'],:3,3],N[bi['calf_l'],:3,3],arm>.01);G=HP.g;cn=HP.down(P0)
Z=sp.csr_matrix((W[:nB].ravel(),(np.repeat(np.arange(nB),4),J[:nB].ravel())),(nB,nb));S3=lambda k:(w['SP'][si[k]][:nB].astype('f8'),w['SN'][si[k]][:nB].astype('f8')) if k in si else (np.zeros((nB,3)),)*2
def bones(k):
    m=np.tile(np.eye(4),(nb,1,1));v=PO['poses'][k]
    for n,r in zip(PO['bones'],v):
        if n in bi:m[bi[n],:3]=np.array(r).reshape(3,4)
    return np.einsum('nab,nbc->nac',m,NI)
def skin(M):return (Z@M.reshape(nb,16)).reshape(-1,4,4)
ap=lambda A,p:np.einsum('nij,nj->ni',A[:,:3,:3],p)+A[:,:3,3];turnv=lambda A,p:np.einsum('nij,nj->ni',A[:,:3,:3],p)
along=lambda k,x:float(np.interp(x,*zip(*k)));EXT={'1':'','0':'_slim','3':'_big'}
def angle(M,bone,way):                                           # as in drivers.json: forward / sideways, degrees
    s=bone[-1];c=bi[('calf_' if bone[:5]=='thigh' else 'foot_')+s];b=bi[bone];a=unit(N[c,:3,3]-N[b,:3,3]);R=M[bi['pelvis'],:3,:3].T@M[b,:3,:3];u=R@a;x=np.cross(a,u);l=np.linalg.norm(x);ax=[-1,0,0] if way=='forward' else [0,0,1 if s=='l' else -1];return np.degrees(np.arctan2(l,a@u))*(x@ax)/max(l,1e-12)
def knee(M,s):a=unit(N[bi['foot_'+s],:3,3]-N[bi['calf_'+s],:3,3]);R=M[bi['thigh_'+s],:3,:3].T@M[bi['calf_'+s],:3,:3];return np.degrees(np.arccos(np.clip(a@R@a,-1,1)))
def strength(M,D):                                               # the shapes of hip and knee in a pose
    o={}
    for d in D:
        n=d['shape']
        if not n.startswith(('fix_hip','fix_knee')):continue
        f=lambda e:along(e['keys'],angle(M,e['bone'],e['angle']) if 'angle' in e else knee(M,e['bone'][-1]));v=f(d)
        for e in d.get('also',[]):v*=f(e)
        if v:o[n]=v
    return o
D_=json.loads(json.dumps(drv['correctives']))
def rest(g):
    if g=='1':return P0,Pn
    a=S3('size'+EXT[g]);return P0+a[0],Pn+a[1]
def posed(k,g,add={}):
    M=bones(k);A=skin(M);p,n=[x.copy() for x in rest(g)];st=strength(M,D_)
    if k=='sit':st.update(fix_seat_l=1.,fix_seat_r=1.)
    for s,v in st.items():
        for e in{'',EXT[g]}:
            a=S3(s+e);p+=v*a[0];n+=v*a[1]
    for d in add:
        if d in st:p+=st[d]*add[d][0]
    return M,A,p,n,st,ap(A,p)
# ---------------------------------------------------------------- laying the skin
V=lambda q,o:(((o-q)[HP.t]).mean(1)*(np.cross(q[HP.t[:,1]]-q[HP.t[:,0]],q[HP.t[:,2]]-q[HP.t[:,0]])+np.cross(o[HP.t[:,1]]-o[HP.t[:,0]],o[HP.t[:,2]]-o[HP.t[:,0]]))/4).sum()
def lay(q,a,where,keep=1.,most=.03):                              # q: points in the pose; a: how far each point is evened out (m); where: the skin that may come out again
    o=HP.fair(HP.soft(q,a*.5),a);lost=V(o,q)
    for _ in range(4):
        n=unit(HP.soft(HP.normals(o),np.full(len(q),.02)));u=where[:,None]*n
        need=V(o,q)-(1-keep)*lost;e=V(o,o+u*1e-3)/1e-3;o=o+u*np.clip(need/max(e,1e-9),-most,most)
    return o
