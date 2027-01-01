# python knee/knee.py <work folder> : after hand/relaxed.py. The KNEE, both legs, every angle from standing to 145 degrees, one rule for all poses (guides 17 and 27).
# What was wrong: four shapes made for single angles (38, 77, 100, 122 degrees), laid like cloth one by one: a broken edge at the kneecap between and beyond them, a dent at the side, a hard corner when the leg is nearly straight.
# Now the bent leg is worked out for every 5 degrees from the leg at rest:
#   1. each point turns round the knee joint by its own share of the bend (0 on the thigh, 1 on the lower leg, even in between): the front keeps its distance from the joint, so it is round and never thin
#   2. the fold lies on the plane half-way between thigh and lower leg: neither goes through it, so calf and thigh press together and not into each other; the bottom of the fold is filled, so the knee keeps its depth
#   3. the front and the open hollow are evened out (the volume comes back), a soft kneecap on top
# What the bones alone do wrong there is then written as a few shapes fix_knee_1.. for all angles at once (the best ones: singular values), with the light directions of the bent leg. Their strength is a curve over the angle and also goes below 0.
# Standing (7.3 degrees) and straighter: all 0, not one point moves. The hip shapes end above the knee (FADE), so the knee is the same in every pose of the hip.
import sys,os,json,shutil,numpy as np
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+'/..');from hips import Hips,sm,unit
out=sys.argv[1] if len(sys.argv)>1 else os.environ['OUT']
for f in('work.npz','work.json','drivers.json'):                   # the state before this step: kept, and always the start
    if not os.path.exists(f'{out}/kne_{f}'):shutil.copy(f'{out}/{f}',f'{out}/kne_{f}')
w=dict(np.load(out+'/kne_work.npz'));wj=json.load(open(out+'/kne_work.json'));drv=json.load(open(out+'/kne_drivers.json'))
bn=[b[0] for b in wj['bones']];bi={n:i for i,n in enumerate(bn)};nb=len(bn);N=w['N'].astype('f8');R0,n0=w['R0'].astype('f8'),w['n0'].astype('f8');IX=w['IX'].reshape(-1,3).astype(int);J,W=w['J'],w['W'].astype('f8');sh=[str(s) for s in w['sh']];si={s:i for i,s in enumerate(sh)}
seg={k:slice(int(a),int(b)) for k,a,b in w['seg']};nB=seg['body'].stop;P0=R0[:nB];T=IX[(IX<nB).all(1)];arm=np.zeros(nB);KJ=N[bi['calf_l'],:3,3]
for i,b in enumerate(bn):
    if b.startswith(('upperarm','lowerarm','hand')):arm+=((J[:nB]==i)*W[:nB]).sum(1)
HP=Hips(P0,T,N[bi['thigh_l'],:3,3],KJ,arm>.01);G=HP.g
Z=np.zeros((nB,nb));np.add.at(Z,(np.arange(nB)[:,None],J[:nB]),W[:nB])
KNOB=dict(hf=.065,hb=.055,t=2.2,mar=.003,cap=.066,cap2=.056,ks=.012,gap=.0034,k=.005,fa=.04,fs=.012,wi=.15,ke=.6,fb=.020,cap_h=.0015,cap_r=.035,FADE=(.57,.65),START=(7.3,14.));KNOB.update(json.loads(os.environ.get('KN') or '{}'))
rotx=lambda a:np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]])
ramp=lambda x:np.where(x<-1,0,np.where(x>1,1,.5+.75*x-.25*x**3))
V=lambda q,o:(((o-q)[HP.t]).mean(1)*(np.cross(q[HP.t[:,1]]-q[HP.t[:,0]],q[HP.t[:,2]]-q[HP.t[:,0]])+np.cross(o[HP.t[:,1]]-o[HP.t[:,0]],o[HP.t[:,2]]-o[HP.t[:,0]]))/4).sum()
def lay(q,a,where,keep=1.,most=.03):                               # the skin evened out by the reach a (m); its volume comes back where it may come out
    o=HP.fair(HP.soft(q,a*.5),a)
    for _ in range(3):
        n=unit(HP.soft(HP.normals(o),np.full(len(q),.02)));t=where[:,None]*n;need=V(o,q)*keep;e=V(o,o+t*1e-3)/1e-3;o=o+t*np.clip(need/max(e,1e-9),-most,most)
    return o
def knee(p,deg,sd,F=KNOB):                                         # p: the resting points (merged, any size), deg: bend from rest, sd: 1 left, -1 right -> the points with the thigh at rest, and the turn of each point
    a=np.radians(deg);u=p[:,1]-KJ[1];v=p[:,2]-KJ[2];x=p[:,0]*sd;K=np.array([0,KJ[1],KJ[2]]);leg=HP.used&~HP.arm&(x>0);rb=-v[leg&(abs(u)<.012)].min()
    sh_=ramp(-u/(F['hb']+(F['hf']-F['hb'])*sm(-.045,.045,v))*.8);an=a*sh_;c,s=np.cos(an),np.sin(an);q=np.c_[p[:,0],KJ[1]+u*c-v*s,KJ[2]+u*s+v*c]
    h=a/2;b=np.array([0,np.sin(h),-np.cos(h)]);n=np.array([0,np.cos(h),np.sin(h)]);e=q-K;l=e@b;d=e@n       # b: the line of the fold, out of the joint to the back; n: to the side of the thigh
    lc=min(rb/np.cos(h)-F['mar'],rb-.056+F['cap2']+(F['cap']-F['cap2'])*sm(118,85,deg));l2=(l+lc+np.sqrt((l-lc)**2+F['ks']**2))/2;near=np.exp(-(d/.030)**2)*sm(.0,-.045,v)*sm(0,.5,a);q=q+((l2-l)*near)[:,None]*b;l=l+(l2-l)*near   # the bottom of the fold is filled
    sg=np.where(sh_<.5,1,-1);t=np.clip(abs(2*sh_-1)*F['t'],0,1);t=t*t*(3-2*t);ok=sm(.02,.055,l)*sm(.3,1.,a);m=F['gap']*t*ok;D=d*sg;k=F['k']*t*ok
    D2=np.maximum((D+m-k*.5+np.sqrt((D-m-k*.5)**2+k**2))/2,np.where(D<m,m,D));D2=np.where(ok>0,np.where(D>m+2*k,D,D2),D);o=q+((D2-D)*sg)[:,None]*n                              # nobody goes through the plane of the fold
    fr=sm(-.045,.01,v)*sm(F['wi'],.08,abs(u))*sm(.02,.06,x);o=lay(o,(F['fa']+F['fs']*sm(45,15,deg))*fr*sm(6,15,deg),fr*sm(.17,.06,abs(u)),F['ke'])
    bc=sm(.01,-.035,v)*sm(.09,.045,abs(u))*sm(.02,.06,x)*sm(8,20,deg)*sm(112,78,deg);o=lay(o,F['fb']*bc,bc,.5)
    i=np.argmin(np.where(leg,(x-.087)**2+(u-.004)**2+(v-.062)**2,9));on=sm(12,40,deg)*F['cap_h']*np.exp(-(((o-o[i])/F['cap_r'])**2).sum(1)**1.3)*(v>0);o=o+on[:,None]*unit(HP.soft(HP.normals(o),np.full(len(o),.015)))
    return o,an
def legbones(deg,s):                                               # skin matrices with the knee bent alone
    M=np.tile(np.eye(4),(nb,1,1));R=rotx(np.radians(deg));c=np.array([0,KJ[1],KJ[2]])
    for n_ in bn:
        if n_.startswith(('calf_','foot_','ball_')) and n_.endswith('_'+s):M[bi[n_],:3,:3]=R;M[bi[n_],:3,3]=c-R@c
    return np.einsum('nb,bij->nij',Z,M)
EXT={'1':'','0':'_slim','3':'_big'}
def rest(g):
    if g=='1':return P0,n0[:nB]
    k=si['size'+EXT[g]];return P0+w['SP'][k][:nB],n0[:nB]+w['SN'][k][:nB]
def add(g,deg,s):                                                  # what the knee adds at rest: places and light directions of all points of the body
    sd=1 if s=='l' else -1;P,nn=rest(g);p=HP.down(P);nn=unit(nn);o,an=knee(p,deg,sd);A=legbones(deg,s);inv=np.linalg.inv(A[:,:3,:3]);x=p[:,0]*sd
    edge=sm(.14,.20,p[:,1])*sm(.80,.74,p[:,1])*(x>0)*~HP.arm;go=float(sm(*KNOB['START'],deg))
    d=np.einsum('nij,nj->ni',inv,o[G]-A[:,:3,3])-P
    rx=lambda q,a:np.c_[q[:,0],q[:,1]*np.cos(a)-q[:,2]*np.sin(a),q[:,1]*np.sin(a)+q[:,2]*np.cos(a)]
    dn=HP.normals(o)-rx(HP.normals(p),an);dn=HP.soft(dn,np.full(len(p),.002));nt=unit(rx(nn,an[G])+dn[G]);e=unit(np.einsum('nij,nj->ni',inv,nt))-nn
    f=(edge*go)[G][:,None];d=d*f;e=e*f;d[np.linalg.norm(d,axis=1)<2e-5]=0;return d,e
GRID=np.r_[10.,13.,np.arange(17.5,146,5)]
W_=.03
if __name__=='__main__':
    import multiprocessing as mp
    JOBS=[(g,a,s) for s in'lr' for g in'103' for a in GRID];kept=os.environ.get('KEPT','')      # KEPT: a file to keep the worked-out knees in while only the number of shapes is tried
    if kept and os.path.exists(kept):X=dict(np.load(kept,allow_pickle=True)['x'].item())
    else:
        X=dict(zip(JOBS,mp.get_context('fork').Pool(4).starmap(add,JOBS,chunksize=4)))
        if kept:np.savez(kept,x=np.array(X,dtype=object))
    at={s:np.nonzero(sum((np.linalg.norm(X[g,a,s][0],axis=1)>2e-5)|(np.linalg.norm(X[g,a,s][1],axis=1)>4e-3) for g in'103' for a in GRID))[0] for s in'lr'}
    Y={(s,g):np.array([np.r_[X[g,a,s][0][at[s]].ravel(),X[g,a,s][1][at[s]].ravel()*W_] for a in GRID]) for s in'lr' for g in'103'}
    AA={s:np.array([legbones(a,s)[at[s]][:,:3,:3] for a in GRID]) for s in'lr'}
    thin={s:np.linalg.norm(AA[s],axis=(2,3)).min(0)/3**.5 for s in'lr'};wt=lambda s:np.tile(np.repeat(thin[s]**2,3),2)                                      # where the bones squeeze the skin a miss counts less
    U,S,_=np.linalg.svd(np.hstack([Y[k]*wt(k[0]) for k in Y]),full_matrices=False);n_=int(os.environ.get('SHAPES',8));B=U[:,:n_]*S[:n_]
    B=B/abs(B).max(0)*np.sign(B[np.argmax(abs(B),0),range(n_)])                # every strength stays between -1 and 1: small numbers, no noise when the shapes are packed
    KEYS=[[[0,0],[round(KNOB['START'][0]+.1,1),0]]+[[round(float(a),1),round(float(b),4)] for a,b in zip(GRID,B[:,i])] for i in range(n_)]
    new={}
    for s in'lr':
        for g in'103':
            C=np.linalg.lstsq(B,Y[s,g],rcond=None)[0];m=len(at[s]);left=(B@C-Y[s,g]).reshape(len(GRID),2,m,3);q=np.linalg.norm(np.einsum('anij,anj->ani',AA[s],left[:,0]),axis=2)
            print(s,g,'points',m,'left over in the pose, mm: most',(q.max(1)*1000).round(1).tolist(),'99 of 100 under',(np.quantile(q,.99,axis=1)*1000).round(1).tolist());C=C.reshape(n_,2,m,3)
            for i in range(n_):new[i,s,g]=(C[i,0],C[i,1]/W_)
    SP,SN=w['SP'].astype('f8'),w['SN'].astype('f8');f=sm(*KNOB['FADE'],R0[:,1])[:,None]
    for i,k in enumerate(sh):
        if k.startswith(('fix_hip','fix_seat')):SP[i]*=f;SN[i]*=f
    keep=[i for i,k in enumerate(sh) if not k.startswith('fix_knee')];SP,SN,names=list(SP[keep]),list(SN[keep]),[sh[i] for i in keep]
    for g in'103':
        for i in range(n_):
            for s in'lr':
                a,b=(x.copy() for x in new[i,s,g])
                if g!='1':a-=new[i,s,'1'][0];b-=new[i,s,'1'][1]
                z=(abs(a).max(1)<2e-5)&(abs(b).max(1)<4e-3);a[z]=b[z]=0;p,q=np.zeros((len(R0),3)),np.zeros((len(R0),3));p[at[s]],q[at[s]]=a,b;SP.append(p);SN.append(q);names.append(f'fix_knee_{i+1}_{s}{EXT[g]}')
    w['SP'],w['SN'],w['sh']=np.array(SP,'f4'),np.array(SN,'f4'),np.array(names)
    c=drv['correctives'];i0=next(i for i,d in enumerate(c) if d['shape'].startswith('fix_knee'));c=[d for d in c if not d['shape'].startswith('fix_knee')];c[i0:i0]=[{'shape':f'fix_knee_{i+1}_{s}','bone':'calf_'+s,'keys':KEYS[i]} for s in'lr' for i in range(n_)];drv['correctives']=c
    drv['about']=drv['about'].split(' The strengths of fix_knee')[0]+' The strengths of fix_knee_1, _2 ... also go below 0 (one rule for every bend of the knee).'
    st=[str(x) for x in w['st']]
    for k,t in wj['weights'].items():                              # the three movements inside the GLB
        for q in list(t):
            if q.startswith('fix_knee'):t.pop(q)
        L=w['L'][st.index(k)] if k in st else None
        for s in'lr':
            a_=0.
            if L is not None:M=np.linalg.inv(L[bi['thigh_'+s]][:3,:3])@L[bi['calf_'+s]][:3,:3];Q=np.linalg.inv(N[bi['thigh_'+s]][:3,:3])@N[bi['calf_'+s]][:3,:3];c_=unit(np.linalg.inv(N[bi['calf_'+s]][:3,:3])@(N[bi['foot_'+s],:3,3]-N[bi['calf_'+s],:3,3]));a_=float(np.degrees(np.arccos(np.clip(unit(M@c_)@unit(Q@c_),-1,1))))
            for i in range(n_):
                v=float(np.interp(a_,*zip(*KEYS[i])));t[f'fix_knee_{i+1}_{s}']=v;t[f'fix_knee_{i+1}_{s}_slim']=v*k.endswith('0');t[f'fix_knee_{i+1}_{s}_big']=v*k.endswith('3')
        if L is not None:print(k,'knee %.1f'%a_,end='  ')
    print('\nstrengths',[[q for q in k] for k in KEYS][0][:4],'shapes',len(names),'singular values',(S[:8]*1000).round(1))
    np.savez(out+'/work.npz',**w);json.dump(wj,open(out+'/work.json','w'));json.dump(drv,open(out+'/drivers.json','w'),indent=1)
