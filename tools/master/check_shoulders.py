# python check_shoulders.py <work folder> [<work folder of an older build>] : moves her arms with the rules in drivers.json alone, as another game would, and
# measures: folds that can be seen, thickness of the upper arm, jumps from one degree to the next, left against right, one arm alone. An older build
# without the rule of the collarbone is measured with the arm turning in the shoulder joint only.
import sys,json,numpy as np,hips
from concurrent.futures import ProcessPoolExecutor
from scipy.spatial.transform import Rotation as Q
from shoulders import short,way,look
unit=hips.unit;K=lambda k,x:float(np.interp(x,*zip(*k)))
class She:
    def __init__(s,d):
        w=np.load(d+'/work.npz');s.names=[b[0] for b in json.load(open(d+'/work.json'))['bones']];s.par=[b[1] for b in json.load(open(d+'/work.json'))['bones']];s.ID={n:i for i,n in enumerate(s.names)};s.drv=json.load(open(d+'/drivers.json'));s.N=w['N']
        nb=int([b for k,a,b in w['seg'] if k=='body'][0]);IX=w['IX'].reshape(-1,3);R0,J,W=w['R0'][:nb],w['J'][:nb],w['W'][:nb];arm=sum((W*(J==i)).sum(1) for i,n in enumerate(s.names) if n.startswith(('upperarm','lowerarm','hand')))
        s.H=hips.Hips(R0,IX[(IX<nb).all(1)],s.N[s.ID['thigh_l'],:3,3],s.N[s.ID['calf_l'],:3,3],arm>.01);f=np.unique(s.H.g,return_index=True)[1];s.J,s.W=J[f],W[f];s.sh={n:s.H.down(v[:nb].astype(float)) for n,v in zip(w['sh'],w['SP']) if n.startswith(('size','fix_arm'))}
        L=w['L'][list(w['st']).index('stand1')]@np.linalg.inv(s.N);s.roll={c:(L[s.ID['spine_03'],:3,:3].T@L[s.ID['clavicle_'+c],:3,:3]) for c in'lr'}
        P=s.H.p;s.top=(P[:,1]>1.17)&(P[:,1]<1.47)&(abs(P[:,0])<.36)&s.H.used
        E=[(s.N[s.ID['lowerarm_'+c],:3,3]-s.N[s.ID['upperarm_'+c],:3,3]) for c in'lr'];s.bone=dict(zip('lr',E))
    def move(s,l,p,sides='lr',twist=0):                          # -> turn of every bone against rest, lift, plane as another game would find them
        rot={}
        for c in sides:
            m=np.array([1,1,1]) if c=='l' else np.array([-1,1,1]);d=way(l,p)*m;k=1 if c=='l' else -1;C=Q.identity()
            if 'collarbone' in s.drv:
                b=s.drv['collarbone'];C=Q.from_rotvec([0,0,k*K(b['raise'],l)],degrees=True)*Q.from_rotvec([0,-k*K(b['reach'],p)*K(b['reach_fade'],l),0],degrees=True)
            C=C*Q.from_matrix(s.roll[c]);u=unit(s.bone[c]);A=C.inv()*short(C.apply(u),d)*C*Q.from_rotvec(u*twist,degrees=True)
            rot['clavicle_'+c]=C;rot['upperarm_'+c]=A;rot['upperarm_twist_01_'+c]=Q.from_rotvec(-u*twist,degrees=True)
        D=[None]*len(s.names)
        for i in range(len(D)):
            def go(i):
                if D[i] is None:
                    q=s.par[i];X=go(q).copy() if q>=0 else np.eye(4);a=rot.get(s.names[i])
                    if a is not None:c=s.N[i,:3,3];T=np.eye(4);T[:3,:3]=a.as_matrix();T[:3,3]=c-T[:3,:3]@c;X=X@T
                    D[i]=X
                return D[i]
            go(i)
        return np.array(D)
    def pose(s,l,p,size=0,sides='lr',twist=0):
        D=s.move(l,p,sides,twist);q=s.H.p+(s.sh['size_big'] if size>0 else s.sh['size_slim'] if size<0 else 0)
        for d in s.drv['correctives']:
            if 'fix_arm' not in d['shape'] or d['shape'][-1] not in sides:continue
            v={'lift':l,'plane':p,'twist':twist};k=K(d['keys'],v[d['angle']])*np.prod([K(e['keys'],v[e['angle']]) for e in d.get('also',[])])
            if k:
                q=q+k*s.sh[d['shape']];b=d['shape']+('_big' if size>0 else '_slim' if size<0 else '-')
                if b in s.sh:q=q+k*s.sh[b]
        A=np.einsum('nk,nkab->nab',s.W,D[s.J]);return np.einsum('nab,nb->na',A[:,:3,:3],q)+A[:,:3,3],D
    def folds(s,q):
        H=s.H;a=H.bends(q);e=np.nonzero((a>30)&s.top[H.e].all(1))[0];e=e[H.seen(q,e)];L=np.linalg.norm(q[H.e[e,0]]-q[H.e[e,1]],axis=1)*100;a=a[e];return a.max() if len(a) else 0,L[a>45].sum()
    def girth(s,q,D,c='l'):                                      # round the upper arm, cm, at a quarter, half and three quarters of its length
        g,o=[(D[s.ID[n+c]]@np.append(s.N[s.ID[n+c],:3,3],1))[:3] for n in('upperarm_','lowerarm_')];u=unit(o-g);t=s.H.t;k=1 if c=='l' else -1;near=s.H.p[:,0]*k>.10;r=[]
        for f in(.25,.5,.75):
            d=(q-g-(o-g)*f)@u;m=near&(np.linalg.norm(q-g-(o-g)*f,axis=1)<.12);T=t[m[t].all(1)&((d[t]>0).any(1)&(d[t]<=0).any(1))];n=0
            for a in T:
                P=[q[a[i]]+(q[a[j]]-q[a[i]])*d[a[i]]/(d[a[i]]-d[a[j]]) for i,j in((0,1),(1,2),(2,0)) if (d[a[i]]>0)!=(d[a[j]]>0)];n+=np.linalg.norm(P[0]-P[1])
            r.append(n*100)
        return r
G=[(l,p) for p in(0,90) for l in range(0,181,30)]+[(l,45) for l in(45,90,135)]+[(l,135) for l in(45,60,90,135)]+[(l,-75) for l in(30,45,60)]
def job(a):
    kind,i,*v=a;s=ALL[i];z=v[0]
    if kind=='fold':q,D=s.pose(v[1],v[2],z);return a,s.folds(q),s.girth(q,D)
    if kind=='twist':q,D=s.pose(90,45,z,twist=v[1]);return a,s.girth(q,D)
    o=[];Pp=None                                                 # jump: one degree at a time. How far does any point go, and how much does that change
    lp=(lambda x:(x,v[1])) if v[2]=='lift' else (lambda x:(v[1],x));R=range(0,181) if v[2]=='lift' else range(-75,136)
    for x in R:o.append(s.pose(*lp(x),z)[0][s.H.used&(abs(s.H.p[:,0])<.44)])
    o=np.diff(np.array(o),axis=0)*1000;return a,np.linalg.norm(o,axis=2).max(),np.linalg.norm(np.diff(o,axis=0),axis=2).max()
ALL=[]
if __name__=='__main__':
    ALL=[She(d) for d in sys.argv[1:3]];n=range(len(ALL));JB=[('fold',i,z,*g) for z in(0,1,-1) for g in G for i in n]+[('twist',i,0,t) for t in(-90,-60,-30,0,30,60,90) for i in n]+[('jump',i,z,x,w) for z in(0,1) for x,w in((0,'lift'),(90,'lift'),(90,'plane'),(135,'plane')) for i in n]
    import multiprocessing
    with ProcessPoolExecutor(4,mp_context=multiprocessing.get_context('fork')) as ex:r={x[0]:x[1:] for x in ex.map(job,JB,chunksize=2)}
    f=lambda g:'/'.join('%.1f'%v for v in g)
    for z in(0,1,-1):
        print({0:'NORMAL',1:'BIG',-1:'SLIM'}[z],'(new'+(' | old)' if len(ALL)>1 else ')'),'sharpest fold that can be seen, cm of folds over 45 degrees, girth of the upper arm cm')
        for g in G:print('  lift %3d plane %3d  '%g,' | '.join('%4.0f %5.1f  %s'%(*r['fold',i,z,*g][0],f(r['fold',i,z,*g][1])) for i in n))
    print('arm twist, girth');[print('  %4d'%t,' | '.join(f(r['twist',i,0,t][0]) for i in n)) for t in(-90,-60,-30,0,30,60,90)]
    print('one degree further: farthest way of any point mm, largest change of that mm')
    for a in r:
        if a[0]=='jump':print('  ','new' if a[1]==0 else 'old','size',a[2],a[4],'at',a[3],'%.2f %.2f'%r[a])
    s=ALL[0];one,_=s.pose(150,30,0,'l');two,_=s.pose(150,30,0);rest_,_=s.pose(0,0,0,'');P=s.H.p;l=P[:,0]>.03;rr=P[:,0]<-.03;print('left arm alone: left side as with both, mm %.3f; right side still, mm %.3f'%(np.linalg.norm(one-two,axis=1)[l].max()*1000,np.linalg.norm(one-rest_,axis=1)[rr].max()*1000))
    from scipy.spatial import cKDTree
    d=[]
    for g in((170,20),(90,90),(90,0),(45,-75),(90,135)):
        q,_=s.pose(*g);a=cKDTree(P[l]*[-1,1,1]).query(P[rr]);k=a[0]<1e-4;d.append(np.linalg.norm(q[rr][k]-(q[l]*[-1,1,1])[a[1][k]],axis=1).max()*1000)
    print('left against right, worst mm',np.round(d,3).tolist())
