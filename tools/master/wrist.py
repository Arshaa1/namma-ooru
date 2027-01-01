# python wrist.py <work folder> : after upper.py, before feet.py. The bend of the wrist, both sides, arm and hand as one skin.
# 1. Weights: the hand takes over within 5 cm round the joint (before: 10 cm, so the forearm bent like a pipe). Nobody else's share changes: finger weights stay, the standing body stays where it is.
# 2. A soft wrist bone on the little finger side.
# 3. Shapes: down 40/75, up 35/65, to the thumb 20, to the little finger 35. The goal of each: the middle line goes round a short arc at the joint, the skin keeps its distance from it (so the wrist keeps its thickness), on the inside lie one or two soft folds.
# 4. fix_forearm_twist: what a turned forearm loses in thickness. Writes work.npz, work.json, drivers.json, hands.npz again.
import sys,os,json,shutil,numpy as np,scipy.sparse as sp
from scipy.spatial.transform import Rotation as Ro
out=sys.argv[1]
for f in('work.npz','work.json','drivers.json','hands.npz'):
    if not os.path.exists(f'{out}/wri_{f}'):shutil.copy(f'{out}/{f}',f'{out}/wri_{f}')
w=dict(np.load(out+'/wri_work.npz'));h=dict(np.load(out+'/wri_hands.npz'));wj=json.load(open(out+'/wri_work.json'));drv=json.load(open(out+'/wri_drivers.json'))
unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12);sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));inv=np.linalg.inv
bn=[b[0] for b in wj['bones']];bi={n:i for i,n in enumerate(bn)};nb=len(bn);N=w['N'];NI=inv(N);ST=[str(s) for s in w['st']];L=w['L'];FN=('index','middle','ring','pinky','thumb')
R0,n0=w['R0'].astype('f8'),w['n0'].astype('f8');IX=w['IX'].reshape(-1,3).astype(int);P0,Pn=h['P'].astype('f8'),h['n'].astype('f8');HT=h['IX'].reshape(-1,3).astype(int);nB,nH=len(R0),len(P0);nh=nH//2
sh=[str(s) for s in w['sh']];hs=[str(s) for s in h['sh']];SP={k:[w['SP'][i].astype('f8'),w['SN'][i].astype('f8')] for i,k in enumerate(sh)};HP={k:[h['SP'][i].astype('f8'),h['SN'][i].astype('f8')] for i,k in enumerate(hs)}
def dense(J,W):Z=np.zeros((len(J),nb));np.add.at(Z,(np.arange(len(J))[:,None],J),W.astype('f8'));return Z
def four(Z):o=np.argsort(-Z,1,kind='stable')[:,:4];v=np.take_along_axis(Z,o,1);v[v<2e-3]=0;v/=v.sum(1,keepdims=True);return np.where(v>0,o,0),v
ZB,ZH=dense(w['J'],w['W']),dense(h['J'],h['W']);used=np.zeros(nB,bool);used[np.unique(IX)]=1
AR={'down':.024,'up':.025,'little':.030};HALF=.027;WJ=.7006        # the arc: this far to each side of the joint; the weights alike
share=lambda x:sm(WJ-HALF,WJ+HALF,np.abs(x))
ap=lambda A,p:np.einsum('nij,nj->ni',A[:,:3,:3],p)+A[:,:3,3];apn=lambda A,p:np.einsum('nij,nj->ni',A[:,:3,:3],p);skin=lambda Z,M:np.einsum('nb,bij->nij',Z,M)
def nor(P,T,k,nk):
    c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);n=np.zeros((nk,3))
    for a in range(3):np.add.at(n,k[T[:,a]],c)
    return unit(n)[k]
V={}
for s,g in(('r',-1),('l',1)):
    bm=np.nonzero(used&(g*R0[:,0]>.40)&(R0[:,1]>1.2))[0];hm=np.arange(nh)+(0 if s=='r' else nh);ib=np.full(nB,-1);ib[bm]=np.arange(len(bm));ih=np.full(nH,-1);ih[hm]=np.arange(nh)+len(bm)
    A_=np.vstack([R0[bm],P0[hm]]);T=np.vstack([ib[IX[np.isin(IX,bm).all(1)]],ih[HT[np.isin(HT,hm).all(1)]]]);gk=np.unique(np.round(A_,6),axis=0,return_inverse=True)[1].ravel();Z=np.vstack([ZB[bm],ZH[hm]])
    c=N[bi['hand_'+s],:3,3];hnd=bi['hand_'+s];tw,lo=bi['lowerarm_twist_01_'+s],bi['lowerarm_'+s];fi=[i for i,b in enumerate(bn) if b.endswith('_'+s) and b.split('_')[0] in FN]
    zone=np.abs(A_[:,0])>.6;Z1=Z.copy();f=Z[:,fi].sum(1);tot=share(A_[:,0]);tot=np.maximum(tot,f);new=np.where(zone,tot,f+Z[:,hnd]);a,t=Z[:,lo],Z[:,tw];q=np.where(a+t>1e-6,a/np.maximum(a+t,1e-6),0);Z1[zone,hnd]=(new-f)[zone];Z1[zone,lo]=((1-new)*q)[zone];Z1[zone,tw]=((1-new)*(1-q))[zone];j4,v4=four(Z1[zone]);Z1[zone]=dense(j4,v4)
    V[s]=dict(bm=bm,hm=hm,A=A_,T=T,gk=gk,ng=gk.max()+1,Z0=Z,Z=Z1,c=c,g=g,n=np.vstack([n0[bm],Pn[hm]]),hb=[hnd]+fi,tw=tw,lo=lo)
    e=gk[np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]])];e=np.unique(np.sort(e,1),axis=0);e=e[e[:,0]!=e[:,1]];ng=gk.max()+1;K=sp.coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(ng,ng)).tocsr();fg=np.zeros(ng,int);fg[gk]=np.arange(len(A_));V[s]['LA']=sp.diags(1/np.maximum(np.asarray(K.sum(1)).ravel(),1))@K;V[s]['fg']=fg
    get=lambda k,a:np.vstack([SP[k][a][bm] if k in SP else np.zeros((len(bm),3)),HP[k][a][hm] if k in HP else np.zeros((nh,3))]);V[s]['S']={k:[get(k,0),get(k,1)] for k in {**SP,**HP}};V[s]['S']={k:v for k,v in V[s]['S'].items() if np.abs(v[0]).max()>0 and 'fix_wrist' not in k}
# ---------------------------------------------------------------- the wrist bone
BONE,EVEN=.0042,.00030                                          # height; EVEN: so much less all round, so that the tape stays the same
for s,v in V.items():
    q=v['A'];p=np.array([v['g']*.6740,1.3885,-.1268]);d=q-p;n=v['n'];up=unit(np.array([0,.72,-.69]));l2=((d-np.outer(d@up,up))[:,1:]**2).sum(1);top=lambda a,b:np.exp(-.5*((d[:,0]/a)**2+l2/b**2));e=(top(.0088,.0072)-.18*top(.0210,.0140))*sm(0,.4,n@up)*(np.abs(q[:,0])>.6)*(1-sm(.024,.034,np.abs(d[:,0])));e[np.abs(e)<.004]=0   # a soft round top with a shallow dip round it
    o=q-v['c'];o[:,0]=0;hill=lambda k:q+up*(e*BONE*k)[:,None]-unit(o)*(EVEN*np.exp(-.5*(d[:,0]/.0095)**2)*(np.abs(d[:,0])<.028)*(np.abs(q[:,0])>.6))[:,None]
    q2=hill(1);v['n']=unit(n+nor(hill(1.5),v['T'],v['gk'],v['ng'])-nor(q,v['T'],v['gk'],v['ng']));v['A']=q2;v['R'],v['n1']=q2.copy(),v['n'].copy()   # the light shows it a little stronger than the tape does
# ---------------------------------------------------------------- the goal of a bend
g_=lambda x,a,b:np.exp(-.5*((x-a)/b)**2)
FOLD={'down':[(.0050,.0022,.0040),(.0165,.0012,.0036)],'up':[(.0065,.0013,.0038),(.0165,.0009,.0036)],'little':[(.006,.0007,.006)]}   # place along the arm from the joint, depth, half width; all on the fine skin of the hand
ROLL={'down':[(-.009,.0008,.0080),(.0108,.0006,.0036)],'up':[(-.006,.0005,.007),(.0115,.0005,.0036)],'little':[]}            # the soft skin between and beside the folds
def way(s,name):
    g=V[s]['g'];b={'down':[0,-1.,0],'up':[0,1.,0],'thumb':[0,0,1.],'little':[0,0,-1.]}[name];b=np.array(b);x0=np.array([g,0,0.]);return x0,b,np.cross(x0,b)
def goal(s,name,deg,full):
    v=V[s];x0,b,ax=way(s,name)
    if name=='thumb':return ap(turned(s,ax,deg,'Z0'),v['R'])      # this way the old soft bend was right (she stands with 15 degrees of it): it stays
    AR=globals()['AR'][name];r=v['R']-v['c'];u=r@x0;a=np.radians(deg);Rr=AR/np.tan(a/2);o=r-u[:,None]*x0;on=unit(o);inn=sm(.15,.9,on@b);k=(deg/full)**1.3
    o=o+on*(inn*k*(sum([d*g_(u,p,w_) for p,d,w_ in ROLL[name]],0*u)-sum([d*g_(u,p,w_) for p,d,w_ in FOLD[name]],0*u)))[:,None]
    f=np.clip((u+AR)/(2*AR),0,1);f=f*.6+.4*sm(0,1,f);m=-AR*x0+Rr*b;y=o-Rr*b
    q=v['c']+m+Ro.from_rotvec(np.outer(f*a,ax)).apply(y);R_=Ro.from_rotvec(ax*a);q=np.where((u<-AR)[:,None],v['c']+o+u[:,None]*x0,q);q=np.where((u>AR)[:,None],R_.apply(o+u[:,None]*x0)+v['c'],q)
    m=(1-sm(AR-.006,AR+.012,np.abs(u)))*sm(-.2,.7,on@b)*k;fg=v['fg'];y=q[fg];m=m[fg][:,None]
    for _ in range(4):y=y+.5*m*(v['LA']@y-y)                       # the pressed skin evens itself out
    return y[v['gk']]
def turned(s,ax,deg,Zn='Z'):
    M=np.tile(np.eye(4),(nb,1,1));m=np.eye(4);m[:3,:3]=Ro.from_rotvec(ax*np.radians(deg)).as_matrix();c=V[s]['c'];m[:3,3]=c-m[:3,:3]@c
    for i in V[s]['hb']:M[i]=m
    return skin(V[s][Zn],M)
LIM={'down':(40,75),'up':(35,65),'thumb':(20,),'little':(35,)};NAME={('down',40):'wrist_down_40',('down',75):'wrist_down',('up',35):'wrist_up_35',('up',65):'wrist_up',('thumb',20):'wrist_thumb',('little',35):'wrist_little'};KEY={}
def shapes():
  for s,v in V.items():
    for nm,ds in LIM.items():
        x0,b,ax=way(s,nm)
        for dg in ds:
            A=turned(s,ax,dg);q=goal(s,nm,dg,ds[-1]);d=ap(inv(A),q)-v['R'];d[np.abs(d).max(1)<4e-5]=0;tn=unit(nor(q,v['T'],v['gk'],v['ng'])+apn(A,v['n1']-nor(v['R'],v['T'],v['gk'],v['ng'])));e=np.einsum('nij,nj->ni',inv(A[:,:3,:3]),tn)-v['n1'];e*=(np.abs(d).max(1)>0)[:,None];v['S'][f'fix_{NAME[nm,dg]}_{s}']=[d,e]
        if s=='r':
            sg=1 if nm in('up','thumb') else -1;a_=ds[0];k1=[[0,0],[5,0]];d=v['S'][f'fix_{NAME[nm,a_]}_r'][0]
            for x in(10,a_*.5,a_*.75):
                A=turned(s,ax,x);e=ap(inv(A),goal(s,nm,x,ds[-1]))-v['R'];y=float((e*d).sum()/(d*d).sum());k1.append([round(x,1),round(y,3)]);print(nm,x,'strength %.2f'%y,'away from the goal, mm %.2f'%(np.linalg.norm(ap(A,v['R']+d*y)-goal(s,nm,x,ds[-1]),axis=1).max()*1000))
            k1.append([a_,1]);KEY[nm,a_]=k1+([[ds[1],0]] if len(ds)>1 else [])
            if len(ds)>1:KEY[nm,ds[1]]=[[a_,0],[ds[1],1]]
            for q in ds:KEY[nm,q]=sorted([[sg*x,y] for x,y in KEY[nm,q]])
            if len(ds)>1:
                x=(ds[0]+ds[1])/2;A=turned(s,ax,x);print(nm,x,'between, away from the goal, mm %.2f'%(np.linalg.norm(ap(A,v['R']+(d+v['S'][f'fix_{NAME[nm,ds[1]]}_r'][0])/2)-goal(s,nm,x,ds[-1]),axis=1).max()*1000))
    print(s,'shapes, most mm',{k:round(float(np.linalg.norm(x[0],axis=1).max()*1000),1) for k,x in v['S'].items() if 'fix_wrist' in k})
# ---------------------------------------------------------------- the kept poses stay: with the new weights and shapes she stands (and sits) exactly as before. Three times round, because the shapes need the resting skin and the other way round
SEAT={'sit1':('','stand1'),'sit0':('_slim','stand0'),'sit3':('_big','stand3')};along=lambda k,x:float(np.interp(x,*zip(*k)))
def angles(s,m):                                                 # up(+)/down(-) and thumb(+)/little finger(-), degrees, as in wrist_axes
    r=inv(m[bi['lowerarm_twist_01_'+s]])@m[bi['hand_'+s]];y=unit(N[bi['middle_01_'+s],:3,3]-V[s]['c']);t=r[:3,:3]@y;f=lambda q:np.degrees(np.arcsin(q));return f(t[1])-f(y[1]),f(t[2])-f(y[2])
def wrist_on(s,m):u,t=angles(s,m);return {f'fix_{NAME[k]}_{s}':along(y,t if k[0] in('thumb','little') else u) for k,y in KEY.items()}
def keep(last):
    for s,v in V.items():
        S=v['S'];M0={k:np.einsum('iab,ibc->iac',L[ST.index(k)],NI) for k in ST};wt=wj['weights'];i_=np.nonzero(np.abs(v['A'][:,0])>.6)[0];z=lambda:np.zeros((len(i_),3))
        v.setdefault('S0',{k:[x[0].copy(),x[1].copy()] for k,x in S.items() if 'fix_wrist' not in k})
        def back(k):                                             # what the new rest must be, size and seat shapes still inside
            o=[(wt[k][x],v['S0'][x]) for x in v['S0'] if wt[k].get(x)];q=v['A'][i_]+sum([a*y[0][i_] for a,y in o],z());n=v['n'][i_]+sum([a*y[1][i_] for a,y in o],z());Ao,An=skin(v['Z0'][i_],M0[k]),skin(v['Z'][i_],M0[k]);p,n=ap(inv(An),ap(Ao,q)),unit(apn(inv(An),apn(Ao,n)))
            o=[(wt[k][x],v['S0'][x]) for x in v['S0'] if wt[k].get(x) and not x.startswith(('size','fix_seat'))]+[(a,S[x]) for x,a in wrist_on(s,M0[k]).items() if a];return p-sum([a*y[0][i_] for a,y in o],z()),n-sum([a*y[1][i_] for a,y in o],z())
        B={k:back(k) for k in ST if k[:4]!='half'};v['R'][i_]=B['stand1'][0];v['n1'][i_]=unit(B['stand1'][1])
        for k,st in(('size_slim','stand0'),('size_big','stand3')):
            for a in(0,1):S[k][a][i_]=B[st][a]-B['stand1'][a]
        for st,(ext,sd) in SEAT.items():
            k=f'fix_seat_{s}{ext}';S.setdefault(k,[np.zeros_like(v['A']),np.zeros_like(v['A'])])
            for a in(0,1):S[k][a][i_]=B[st][a]-B[sd][a]-(S[f'fix_seat_{s}'][a][i_] if ext else 0)
        for k in S:                                              # what nobody can see is not stored (under .01 mm)
            if k.startswith(('size','fix_seat')):z=i_[np.linalg.norm(S[k][0][i_],axis=1)<1e-5];S[k][0][z]=0;S[k][1][z]=0
        if last:print(s,'resting shape moves, mm %.2f'%(np.linalg.norm(v['R']-v['A'],axis=1).max()*1000),'seat shape %.1f'%(np.linalg.norm(S[f'fix_seat_{s}'][0][i_],axis=1).max()*1000),'angles',{k:[round(float(x),1) for x in angles(s,M0[k])] for k in('stand1','half1','sit1')})
for turn_ in range(4):shapes();keep(turn_==3)
# the last word: the shapes again on the final resting skin would move it once more; what is left is far below .01 mm
for s,v in V.items():
    for st in('stand1','stand0','stand3','sit1','sit0','sit3'):
        m=np.einsum('iab,ibc->iac',L[ST.index(st)],NI);wt=wj['weights'][st];o=v['A'].copy();q=v['R'].copy()
        for k,x in v['S0'].items():o+=x[0]*wt.get(k,0)
        for k,x in {k:x for k,x in v['S'].items() if 'fix_wrist' not in k}.items():q+=x[0]*wt.get(k,1. if k.startswith('fix_seat') and st[:3]=='sit' and k[10:]==SEAT[st][0][0:] else 0)
        for k,a in wrist_on(s,m).items():q+=v['S'][k][0]*a
        e=np.linalg.norm(ap(skin(v['Z0'],m),o)-ap(skin(v['Z'],m),q),axis=1)*1000;print(s,st,'away from the approved pose, mm %.3f'%e.max(),end='; ')
    print()
# ---------------------------------------------------------------- the forearm turned about its length
TW=120
for s,v in V.items():
    c,x0=v['c'],np.array([v['g'],0,0.]);p0=N[bi['lowerarm_'+s],:3,3];ax=unit(c-p0);r=v['R']-c;o=r-(r@ax)[:,None]*ax;t=v['Z'][:,v['hb']+[v['tw']]].sum(1);t=t*(1-v['Z'][:,bi['upperarm_'+s]]>.5);a=np.radians(TW);m=np.abs(1-t+t*np.exp(1j*a));d=o*(1/np.maximum(m,.3)-1)[:,None]*sm(0,.02,1-m)[:,None];d[np.abs(d).max(1)<8e-5]=0;q=v['R']+d;e=nor(q,v['T'],v['gk'],v['ng'])-nor(v['R'],v['T'],v['gk'],v['ng']);e*=(np.abs(d).max(1)>0)[:,None];v['S'][f'fix_forearm_twist_{s}']=[d,e]
    print(s,'forearm twist, most mm %.1f'%(np.linalg.norm(d,axis=1).max()*1000))
f=lambda x:(1/np.cos(np.radians(x/2))-1)/(1/np.cos(np.radians(TW/2))-1);KT=[[-x,round(f(x),3)] for x in(120,105,90,75,60,45,30,15)]+[[0,0]]+[[x,round(f(x),3)] for x in(15,30,45,60,75,90,105,120)]
# ---------------------------------------------------------------- write
def write():
    gone=lambda k:'fix_wrist' in k;keep_b=[k for k in sh if not gone(k)];keep_h=[k for k in hs if not gone(k)];nm=[];[nm.append(k) for v in V.values() for k in v['S'] if k not in nm]
    R1,n1,J1,W1,P1,N1,JH,WH=R0.copy(),n0.copy(),w['J'].copy(),w['W'].astype('f8'),P0.copy(),Pn.copy(),h['J'].copy(),h['W'].astype('f8');B={k:[SP[k][0].copy(),SP[k][1].copy()] for k in keep_b};H={k:[HP[k][0].copy(),HP[k][1].copy()] for k in keep_h}
    for s,v in V.items():
        nb_=len(v['bm']);z=np.abs(v['A'][:,0])>.6;o,x=four(v['Z']);jb=np.nonzero(z[:nb_])[0];J1[v['bm'][jb]]=o[jb];W1[v['bm'][jb]]=x[jb];jh=np.nonzero(z[nb_:])[0];JH[v['hm'][jh]]=o[nb_:][jh];WH[v['hm'][jh]]=x[nb_:][jh];R1[v['bm'][jb]]=v['R'][jb];n1[v['bm'][jb]]=v['n1'][jb];P1[v['hm']]=v['R'][nb_:];N1[v['hm']]=v['n1'][nb_:]
        for k,x in v['S'].items():
            new='fix_wrist' in k or 'forearm_twist' in k
            for D,ix,y,n_ in((B,v['bm'],[q[:nb_] for q in x],nB),(H,v['hm'],[q[nb_:] for q in x],nH)):
                if k not in D:
                    if np.abs(y[0]).max()<1e-7:continue
                    D[k]=[np.zeros((n_,3)),np.zeros((n_,3))]
                for a in(0,1):D[k][a][ix]=y[a]
    from scipy.spatial import cKDTree
    r=h['ring'];far,b=cKDTree(R0[h['body_ring']]).query(P0[r]);b=h['body_ring'][b];assert far.max()<2e-6,'the ring of the arm and of the hand do not meet';JH[r]=J1[b];WH[r]=W1[b];P1[r]=R1[b];N1[r]=n1[b]
    for k in H:
        for a in(0,1):
            if k in B:H[k][a][r]=B[k][a][b]
            elif np.abs(H[k][a][r]).max()>1e-7:print('!! shape moves the join',k)
    for k in B:
        if k not in H and np.abs(B[k][0][b]).max()>1e-7:print('!! shape moves the join, body only',k,np.abs(B[k][0][b]).max()*1000)
    for s_ in ST:
        t=wj['weights'][s_];[t.pop(k) for k in list(t) if gone(k)];m=np.einsum('iab,ibc->iac',L[ST.index(s_)],NI)
        for s in V:t.update({k:float(a) for k,a in wrist_on(s,m).items()});t[f'fix_forearm_twist_{s}']=0.
        for k in B:t.setdefault(k,0.)
    c=[d for d in drv['correctives'] if not gone(d['shape'])]
    for s in('l','r'):
        for k,q in KEY.items():c.append({'shape':f'fix_{NAME[k]}_{s}','bone':f'hand_{s}','angle':'wrist_side' if k[0] in('thumb','little') else 'wrist','keys':q})
        c.append({'shape':f'fix_forearm_twist_{s}','bone':f'lowerarm_twist_01_{s}','angle':'forearm','keys':KT})
    drv['correctives']=c;X=drv['wrist_axes'];r6=lambda v:[round(float(x),6) for x in v]
    for s in V:X['thumb_'+s]=r6(N[bi['lowerarm_twist_01_'+s],:3,:3].T@[0,0,1])
    X['about']='angle: wrist is how far the hand is bent to its back (+) or to its palm (-), wrist_side how far to the thumb (+) or to the little finger (-), degrees. Take the line from hand to middle_01 in the space of lowerarm_twist_01 of the same side (turn that bone first, see twist), length 1: angle = arcsin of its part along back (wrist) or along thumb (wrist_side), less the same number at rest. angle: forearm is how far lowerarm_twist_01 is turned about its own length from rest (either way counts the same).'
    X['limits']={'down':75,'up':65,'to the thumb':20,'to the little finger':35}
    for d in drv['twist']:
        if d['bone'].startswith('lowerarm'):d['rule']=d['rule'].replace(' (so the wrist',', up to 90 degrees. What is over 90: turn lowerarm itself about its length by .55 of it and this bone by the rest (at most 115), the hand stays where it is (so the wrist')
    drv['hand_poses']['limits']='A finger bends 0-90, 0-105, 0-70 degrees at its three joints; the wrist 65 up, 75 down, 20 to the thumb, 35 to the little finger; the turn about its length belongs to the forearm.'
    kb,kh=list(B),list(H);w.update(R0=R1,n0=n1,J=J1,W=W1.astype('f4'),sh=np.array(kb),SP=np.array([B[k][0] for k in kb],'f4'),SN=np.array([B[k][1] for k in kb],'f4'));h.update(P=P1,n=N1,J=JH,W=WH.astype('f4'),sh=np.array(kh),SP=np.array([H[k][0] for k in kh],'f4'),SN=np.array([H[k][1] for k in kh],'f4'))
    np.savez(out+'/work.npz',**w);np.savez(out+'/hands.npz',**h);json.dump(wj,open(out+'/work.json','w'));json.dump(drv,open(out+'/drivers.json','w'));print('points',len(R1),'+',len(P1),'shapes',len(kb),'+',len(kh))
if __name__=='__main__' and not os.environ.get('LOOK'):write()
