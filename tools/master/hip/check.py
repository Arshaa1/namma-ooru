# python hip/check.py <work folder> <poses.json from posedump> [<old work folder> <old poses>] : the hips by numbers. Girth of the moved thigh and of the hip, volume, corners that can be seen, how far the skin runs from step to step
import sys,json,numpy as np,multiprocessing as mp
from scipy.spatial import ConvexHull;from scipy.spatial.transform import Rotation as Q
import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/..');from hips import Hips
def load(out,poses):
    w=np.load(out+'/work.npz');wj=json.load(open(out+'/work.json'));bn=[b[0] for b in wj['bones']];seg={k:slice(int(a),int(b)) for k,a,b in w['seg']};nB=seg['body'].stop;sh=[str(s) for s in w['sh']];T=w['IX'].reshape(-1,3).astype(int);T=T[(T<nB).all(1)]
    return dict(bn=bn,R=w['R0'][:nB].astype('f8'),J=w['J'][:nB],W=w['W'][:nB].astype('f8'),sh={k:i for i,k in enumerate(sh)},SP=w['SP'][:,:nB].astype('f8'),T=T,N=w['N'],NI=np.linalg.inv(w['N']),po=json.load(open(poses)))
def skin(d,key):
    v=d['po']['runs'][key];B=d['po']['bones'];M=np.tile(np.eye(4),(len(d['bn']),1,1))
    for n,m in zip(B,v['m']):
        if n in d['bn']:M[d['bn'].index(n)]=np.array(m).reshape(4,4).T
    M=np.einsum('nab,nbc->nac',M,d['NI']);p=d['R'].copy()
    for s,x in v['s'].items():
        if s in d['sh']:p+=x*d['SP'][d['sh'][s]]
    A=(M[d['J']]*d['W'][...,None,None]).sum(1);return np.einsum('nij,nj->ni',A[:,:3,:3],p)+A[:,:3,3],M
def tape(d,q,c,n,r=.2):                                           # the tape round the limb at c, straight across n, cm
    h=(q-c)@n;T=d['T'];t=T[(h[T].min(1)<0)&(h[T].max(1)>0)];P=[]
    for a,b in((0,1),(1,2),(2,0)):
        i,j=t[:,a],t[:,b];m=h[i]*h[j]<0;i,j=i[m],j[m];P.append(q[i]+(q[j]-q[i])*(h[i]/(h[i]-h[j]))[:,None])
    P=np.vstack(P);P=P[np.linalg.norm(P-c,axis=1)<r];u=np.cross(n,[.3,.2,1.]);u/=np.linalg.norm(u);v=np.cross(n,u);X=np.c_[(P-c)@u,(P-c)@v];return ConvexHull(X).area*100 if len(X)>5 else 0
def leg(d,q,M,s):
    i,k=d['bn'].index('thigh_'+s),d['bn'].index('calf_'+s);a=(M[i]@d['N'][i])[:3,3];b=(M[k]@d['N'][k])[:3,3];n=(b-a)/np.linalg.norm(b-a);own=np.sign(d['R'][:,0])==(1 if s=='l' else -1);q=np.where((own|(d['R'][:,1]>.9))[:,None],q,q+5);return [tape(d,q,a+(b-a)*t,n,.17) for t in(.3,.45,.6,.8)]
def work(key):
    o={}
    for nm,d in D.items():
        if key not in d['po']['runs']:continue
        q,M=skin(d,key);k=key.split('|')[0];s='r' if k.endswith('_r') else 'l';t=d['T'];zone=(d['R'][t][:,:,1].min(1)>.5)&(d['R'][t][:,:,1].max(1)<1.08);tz=t[zone]
        hq=HP.down(q);e=HP.bends(hq);m=HP.p[HP.e].mean(1);i=np.nonzero((e>45)&(m[:,1]>.55)&(m[:,1]<1.06)&(np.abs(m[:,0])<.3))[0];i=i[HP.seen(hq,i)] if len(i) else i
        o[nm]=dict(girth=leg(d,q,M,s),other=leg(d,q,M,'l' if s=='r' else 'r'),vol=float((q[tz][:,0]*np.cross(q[tz][:,1],q[tz][:,2])).sum()/6e-3),corner=float(np.linalg.norm(hq[HP.e[i,0]]-hq[HP.e[i,1]],axis=1).sum()*100),worst=float(e[i].max()) if len(i) else 0.)
    return key,o
if __name__=='__main__':
    D={'now':load(*sys.argv[1:3])}
    if len(sys.argv)>3:D['old shapes']=load(sys.argv[3],sys.argv[2]);D['before']=load(*sys.argv[3:5])
    d=D['now'];ar=np.zeros(len(d['R']));N=d['N'];HP=Hips(d['R'],d['T'],N[d['bn'].index('thigh_l'),:3,3],N[d['bn'].index('calf_l'),:3,3],ar>1)
    with mp.get_context('fork').Pool(4) as pool:R=dict(pool.map(work,list(d['po']['runs']),chunksize=2))
    st={z:R[f'stand|{z}|1']['now'] for z in('0','-1','1')}
    print('thigh tape cm at .3 .45 .6 .8 of the thigh, against standing; corners = cm of visible folds over 45 degrees')
    for k,v in R.items():
        n,z,h=k.split('|');b=v['now'];f=lambda x:' '.join('%+.1f'%(a-c) for a,c in zip(x['girth'],st[z]['girth']));print('%-10s size %2s at %-4s'%(n,z,h),'|'.join(' %s: %s corners %.0f worst %.0f '%(m,f(x),x['corner'],x['worst']) for m,x in v.items()))
    k=[x for x in R if x.startswith(('sit','squat','stand'))]
    if len(D)>1:
        for x in k:
            a,_=skin(D['now'],x);b,_=skin(D['before'],x) if x in D['before']['po']['runs'] else (a,0);print('locked',x,'moved mm %.4f'%(np.linalg.norm(a-b,axis=1).max()*1000))
