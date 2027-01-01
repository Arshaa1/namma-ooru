# python arm/turn.py <work folder> : after hip/seat.py. The forearm turned about its length, both arms, every angle (palm up to palm down), one rule for all poses.
# What was wrong: 1. LIGHT: fix_forearm_twist puffs the skin up so that the two bones cannot thin it, but its light directions were those of the puffed-up form: at 100 degrees they pointed up to 26 degrees wrong, before the middle one way, behind it the other way. The eye saw a ridge. 2. the two bones do most of the turn in the middle of the forearm.
# Now: a point at the place x (0 below the elbow, 1 above the wrist, even in between, soft at both ends) turns by x times the whole turn, at the full distance from the middle line. What the bones do wrong there is known exactly for every angle; it splits into a part that is the same for both ways of turning and a part that changes its sign. fix_forearm_turn_a, _b (same) and _c (changes sign; its strength goes below 0) hold it, with the light directions of the turned skin.
# The shapes fix_forearm_twist and fix_forearm_even (rifle only) are gone. Standing (turn 0) has all three at 0.
import sys,os,json,shutil,numpy as np
out=sys.argv[1];A0,A1,SOFT=.04,.95,.14;TH=np.r_[np.arange(-120,0,5),np.arange(5,121,5)].astype(float);KEYS=[0,10,20,30,40,50,60,70,80,90,100,110,120]
for f in('work.npz','work.json','drivers.json','hands.npz'):
    if not os.path.exists(f'{out}/trn_{f}'):shutil.copy(f'{out}/{f}',f'{out}/trn_{f}')
w=dict(np.load(out+'/trn_work.npz'));h=dict(np.load(out+'/trn_hands.npz'));wj=json.load(open(out+'/trn_work.json'));drv=json.load(open(out+'/trn_drivers.json'))
bn=[b[0] for b in wj['bones']];bi={n:i for i,n in enumerate(bn)};N=w['N'];sm=lambda x:(lambda t:t*t*(3-2*t))(np.clip(x,0,1));OLD=('fix_forearm_twist','fix_forearm_even','fix_forearm_turn')
R0,n0=w['R0'].astype('f8'),w['n0'].astype('f8');sh=[str(s) for s in w['sh']];used=np.zeros(len(R0),bool);used[np.unique(w['IX'])]=1
_x=np.linspace(A0,A1,4001);_d=sm((_x-A0)/SOFT)*sm((A1-_x)/SOFT);_c=np.r_[0,np.cumsum((_d[1:]+_d[:-1])/2)];_d/=_c[-1]*(_x[1]-_x[0]);_c/=_c[-1]
place=lambda al:np.interp(al,_x,_c);speed=lambda al:np.interp(al,_x,_d,0,0)
new={};hs=[str(s) for s in h['sh']]
def frame(s):
    e,c=N[bi['lowerarm_'+s]][:3,3].astype('f8'),N[bi['hand_'+s]][:3,3].astype('f8');L=np.linalg.norm(c-e);ax=(c-e)/L;sg=-1. if s=='l' else 1.   # + = palm up
    v=np.nonzero(used&(np.sign(R0[:,0])==np.sign(c[0]))&(R0[:,1]>1.2)&((R0-e)@ax/L>A0-.02)&((R0-e)@ax/L<A1+.02)&(abs(R0[:,0])>.3))[0]
    Z=np.zeros((len(v),len(bn)));np.add.at(Z,(np.arange(len(v))[:,None],w['J'][v]),w['W'][v].astype('f8'));hand=[i for i,b in enumerate(bn) if b.endswith('_'+s) and b.split('_')[0] in('hand','index','middle','ring','pinky','thumb')]
    return e,ax*sg,ax,L,v,Z[:,hand+[bi['lowerarm_twist_01_'+s]]].sum(1)
def wrong(al,t,L,th):                                              # what to add: factor on the skin across the arm (a turn and a stretch as one complex number), and the lean of the light direction along the arm
    a=np.radians(th);return np.exp(1j*place(al)*a)/(1-t+t*np.exp(1j*a))-1,-speed(al)/L*a
def parts(s,ext):                                                 # for one size: all angles -> place and light to add, points x angles
    e,ax,ax0,L,v,t=frame(s);p=R0[v].copy();n=n0[v].copy()
    if ext:k=sh.index('size'+ext);p+=w['SP'][k][v];n+=w['SN'][k][v]
    n/=np.linalg.norm(n,axis=1,keepdims=True);r=p-e;al=(R0[v]-e)@ax0/L;r-=np.outer(r@ax0,ax0);rq=np.cross(ax,r);nr=n-np.outer(n@ax0,ax0);nq=np.cross(ax,nr);D=[];E=[]
    for th in TH:
        f,g=wrong(al,t,L,th);f=f[:,None];D.append(r*f.real+rq*f.imag);E.append(nr*f.real+nq*f.imag+np.outer(g*(n*rq).sum(1),ax0))
    return v,np.array(D),np.array(E)
W_=.03;half=len(TH)//2;FIT=np.abs(TH[half:])
def pair(s,ext):v,D,E=parts(s,ext);Y=np.concatenate([D,E*W_],2).reshape(len(TH),-1);P,M=Y[half:],Y[:half][::-1];return v,(P+M)/2,(P-M)/2
v,ev,od=pair('l','');ca=1/(1+(FIT/112)**12)                        # past 110 degrees nobody goes: those angles count little
def basis(Y,k):
    U,S,V=np.linalg.svd(Y*ca[:,None],full_matrices=False);B=V[:k];G=Y@B.T;return G
G=basis(ev,2);O=basis(od,1);i90=int(np.argmin(abs(FIT-90)));i60=int(np.argmin(abs(FIT-110)))
# strengths that read well: a is 1 at 90 and 0 at 110 degrees, b the other way round, c is 1 at 90
G=G@np.linalg.inv(G[[i90,i60]]);O=O/O[i90]
ka=[[0,0]]+[[float(k),round(float(np.interp(k,FIT,G[:,0])),4)] for k in KEYS[1:]];kb=[[0,0]]+[[float(k),round(float(np.interp(k,FIT,G[:,1])),4)] for k in KEYS[1:]];kc=[[0,0]]+[[float(k),round(float(np.interp(k,FIT,O[:,0])),4)] for k in KEYS[1:]]
both=lambda k,m=1:[[-a,round(m*b,4)] for a,b in k[:0:-1]]+k
KY={'a':both(ka),'b':both(kb),'c':both(kc,-1)};st=np.array([[np.interp(t,*zip(*KY[k])) for k in 'abc'] for t in TH])
print('strengths',{k:[b for a,b in q if a>=0] for k,q in KY.items()})
for s in'lr':
    for ext in('','_slim','_big'):
        v,D,E=parts(s,ext);Y=np.concatenate([D,E*W_],2).reshape(len(TH),-1);c_=np.r_[ca[::-1],ca][:,None];X=np.linalg.lstsq(st*c_,Y*c_,rcond=None)[0];left=(st@X-Y).reshape(len(TH),len(v),6);ok=abs(TH)<=110
        print(s,ext or 'normal','left over, mm %.2f'%(np.linalg.norm(left[ok][...,:3],axis=2).max()*1000),'light, degrees %.1f'%np.degrees(np.linalg.norm(left[ok][...,3:],axis=2).max()/W_),'biggest shape mm',(np.linalg.norm(X.reshape(3,-1,6)[...,:3],axis=2).max(1)*1000).round(1).tolist());X=X.reshape(3,-1,6)
        for j,k in enumerate('abc'):new[f'fix_forearm_turn_{k}_{s}{ext}']=(v,X[j][:,:3],X[j][:,3:]/W_)
for s in'lr':
    for k in'abc':
        for ext in('_slim','_big'):
            n_=f'fix_forearm_turn_{k}_{s}';v,a,b=new[n_+ext];new[n_+ext]=(v,a-new[n_][1],b-new[n_][2])
keep=[i for i,k in enumerate(sh) if not k.startswith(OLD)];nB=len(R0);SP=[w['SP'][i] for i in keep];SN=[w['SN'][i] for i in keep];names=[sh[i] for i in keep]
for k,(v,a,b) in new.items():
    p,q=np.zeros((nB,3),'f4'),np.zeros((nB,3),'f4');z=(abs(a).max(1)<2e-5)&(abs(b).max(1)<3e-3);a=np.where(z[:,None],0,a);b=np.where(z[:,None],0,b);p[v],q[v]=a,b
    if abs(p).max()>1e-4:SP.append(p);SN.append(q);names.append(k)
w['SP'],w['SN'],w['sh']=np.array(SP),np.array(SN),np.array(names)
kh=[i for i,k in enumerate(hs) if not k.startswith(OLD)];print('on the hand the old shapes did, mm',{hs[i]:round(float(abs(h['SP'][i]).max()*1000),3) for i in range(len(hs)) if i not in kh});h['SP'],h['SN'],h['sh']=h['SP'][kh],h['SN'][kh],np.array([hs[i] for i in kh])
for t in wj['weights'].values():
    for k in list(t):
        if k.startswith(OLD):t.pop(k)
    t.update({k:0. for k in new if k in names})
L_=drv['correctives'];at=next(i for i,d in enumerate(L_) if d['shape'].startswith(OLD));L_=[d for d in L_ if not d['shape'].startswith(OLD)]
L_[at:at]=[{'shape':f'fix_forearm_turn_{k}_{s}','bone':f'lowerarm_twist_01_{s}','angle':'forearm','keys':KY[k]} for s in'lr' for k in'abc'];drv['correctives']=L_
A=drv['wrist_axes'];A['about']=A['about'].split(' angle: forearm is')[0]+' angle: forearm is how far lowerarm_twist_01 is turned about its own length from rest, about the line along_ of its side, + is palm up, - is palm down. The strength of fix_forearm_turn_c goes below 0 when the palm turns down.'
for d in drv['twist']:
    if d['bone'].startswith('lowerarm'):d['rule']=d['rule'].split(' From one pose')[0]+' From one pose to another it turns through 0, never the other way round through 180 degrees.'
drv['about']=drv['about'].split(' The strengths of fix_forearm_turn')[0]+' The strengths of fix_forearm_turn_a, _b, _c also go below 0 and above 1: switch off any clamping of shapes in the engine.'
for s in'lr':
    ax=frame(s)[1];b=N[bi['lowerarm_twist_01_'+s]][:3,:3];A['along_'+s]=[round(float(x),6) for x in np.linalg.inv(b)@ax]
print('along',A['along_l'],A['along_r'],'shapes',len(names),'+',len(kh))
np.savez(out+'/work.npz',**w);np.savez(out+'/hands.npz',**h);json.dump(wj,open(out+'/work.json','w'));json.dump(drv,open(out+'/drivers.json','w'),indent=1)
