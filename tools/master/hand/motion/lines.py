# python lines.py <geo folder> <dump files> [only names with this word] : the middle lines of the thumb and the fingers on the way between two poses. The distance between two skins does not see two fingers of the same thickness that
# sit inside each other; the distance between their middle lines does. Prints, for every change, the least distance between the two last parts of the thumb and every finger, as a share of both thicknesses there (1 = they just touch), and where.
import sys,json,glob,numpy as np,measure as M
def seg(a,b,c,d):                                                # least distance between two line pieces, and where (0..1) on each
    u,v,w=b-a,d-c,a-c;A,B,C,D,E=u@u,u@v,v@v,u@w,v@w;den=A*C-B*B;s=np.clip((B*E-C*D)/den,0,1) if den>1e-14 else 0.;t=np.clip((B*s+E)/C,0,1);s=np.clip((B*t-D)/A,0,1);return np.linalg.norm(a+s*u-c-t*v),s,t
def setup(g):
    N=g['N'];J={};R={};P=g['p'];F=g['first']
    for a in M.FN:
        ids=[N.index(f'{a}_0{k}_r') for k in(1,2,3)];lf=N.index(f'{a}_04_leaf_r');p=[np.linalg.inv(g['B'][i])[:3,3] for i in ids]+[np.linalg.inv(g['B'][lf])[:3,3]];J[a]=(ids,p);R[a]=[]
        for k in range(3):                                       # thickness of each part: middle distance of its skin from its line
            q=P[F][g['seg'][F]==f'{a}_0{k+1}_r'];u=p[k+1]-p[k];t=(q-p[k])@u/(u@u);m=(t>.25)&(t<.85);R[a].append(np.median(np.linalg.norm(q[m]-p[k]-t[m][:,None]*u,axis=1)))
    return J,R
def least(g,J,R,Q):
    A=M.mats(g,Q);X={}
    for a,(ids,p) in J.items():X[a]=[(A[ids[min(k,2)]]@np.r_[p[k],1])[:3] for k in range(4)]
    o=(9,'')
    for a in M.FN[:4]:
        for i in(1,2):
            for k in range(3):
                d,s,t=seg(X['thumb'][i],X['thumb'][i+1],X[a][k],X[a][k+1]);v=d/(R['thumb'][i]+R[a][k])
                if v<o[0]:o=(v,f'{a} part {k+1}')
    return o
if __name__=='__main__':
    g=M.load(sys.argv[1]);J,R=setup(g);print('thickness mm',{a:[round(x*1000,1) for x in r] for a,r in R.items()});L=[]
    for n,f in M.frames(sys.argv[2],1):
        if len(sys.argv)>3 and sys.argv[3] not in n:continue
        v=[least(g,J,R,q) for q,_ in f];e=min(v[0][0],v[-1][0]);i=min(range(len(v)),key=lambda k:v[k][0]);L.append((v[i][0]-min(e,1),n,v[i],i/(len(v)-1),v[0][0],v[-1][0]))
    for x in sorted(L)[:22]:print('%-22s least %.2f at %3d%% (%s) | first %.2f last %.2f'%(x[1],x[2][0],100*x[3],x[2][1],x[4],x[5]))
