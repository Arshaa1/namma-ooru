# python hand/relaxed.py <work folder> : last step, after arm/turn.py. The RELAXED HAND (standing and every pose where the hand has nothing to do) and the LOOSE FIST (running), both hands, guide 26.
# What was wrong: the old relaxed thumb was turned far out in front of the palm: its tip met the index finger ("O"), its base was carved out and the skin to the index finger was a thin edge.
# Now: the thumb is turned from its base joint so that it lies beside the index finger, nail to the side and a little up, both joints bent softly. The skin of the thumb base is made anew for this place: the
# smoothest skin through what stays (fair: thin plate, with a light push from inside), a full muscle with a soft line round it in the palm, and a round thick web. The result is turned back through the bones and
# all other shapes into one shape for each hand: fix_relaxed. fix_loose comes on top of it in the loose fist, fix_relaxed_down when the hand is bent down (the full muscle gets a round heel over the fold of the
# wrist, not a corner). They are switched by the real place of the thumb (angle: away, in drivers.json), never by a name, and are 0 at rest and in every locked hand. hand.npz, poses.json, grips.json and the shapes that were there stay as they are (the "relaxed" in poses.json is only the start: hands.py and the steps after it use it).
import sys,os,json,shutil,numpy as np
H=os.path.dirname(os.path.abspath(__file__));out=sys.argv[1]
for f in('work.npz','work.json','drivers.json','hands.npz'):      # the state before this step: kept, and always the start
    shutil.copy(f'{out}/{f}',f'{out}/rel_{f}') if not os.path.exists(f'{out}/rel_{f}') else shutil.copy(f'{out}/rel_{f}',f'{out}/{f}')
os.environ['OUT']=out;sys.path.insert(0,H)
from griplib import *;from griplib import _h,_w,_N,_sh
import scipy.sparse.linalg as sl
from PIL import Image
# ---------------------------------------------------------------- the poses. Fingers: bend of the three joints and spread, degrees
RELAXED=[14,24,9,1, 27,46,15,1, 35,56,21,-2, 42,56,27,-7]         # index a little straighter, little finger bent most
LOOSE=[62,90,46,0, 67,94,48,0, 70,95,50,-2, 72,92,50,-5]          # softly curled, not pressed
TIP,NAIL_,BENDS=(-108,-40,51),(-.15,.25,1),(11,13)                # relaxed thumb: where the tip lies (mm from the hand joint), where the nail looks (fingers -x, back of the hand +y, thumb side +z), its two bends
HILLS={'relaxed':((3.6,1.12,82,.3,45),(1.6,.5,120,.3,35),(-3.,.1,85,.2,50)),'loose':((3.8,1.12,82,.3,45),(1.4,.5,120,.3,35),(-4.5,.15,80,.25,50))}   # fullness of the thumb base: mm, place along the thumb (0 wrist, 1 knuckle), place round it, two widths
KEEP={'relaxed':.3,'loose':.45}                                   # from here on the outer side of the thumb stays as it is
MUSCLE={'relaxed':dict(up=.0080,at=(15,-34),r=(10,16),down=.0070,wide=5.),'loose':dict(up=.0040,at=(15,-44),r=(10,14),down=.0050,wide=5.)}   # the round muscle in the palm and the soft line round it
HEEL=[[-75,1],[-55,1],[-40,.8],[-30,.65],[-20,.45],[-8,0],[0,0]]      # how strong the round heel is, by the bend of the wrist (- is down), from the outline at each bend
LIFE=np.array([[30,-73],[14,-63],[0,-44],[-3,-24],[3,-8.]])       # that line at rest (z, x in mm from the hand joint): from the web to the middle of the wrist
# ---------------------------------------------------------------- measures of the hand
O=CJ[0];MM=lambda P:(P-O)*1000;q0=MM(P0);J0=[MM(JR['thumb'][i]) for i in range(4)];KN=MM(JR['index'][0]);t2=((q0-J0[1])@unit(J0[2]-J0[1]))/np.linalg.norm(J0[2]-J0[1])
g=np.array(Image.open(H+'/../../../master/textures/hands_orm.png'))[...,1];uv=(_h['UV'][:nh]-[2.0695,.0745])/.895;nl=(g[(uv[:,1]*g.shape[0]).astype(int).clip(0,g.shape[0]-1),(uv[:,0]*g.shape[1]).astype(int).clip(0,g.shape[1]-1)]<120)&(W[:,15]>.9);nailn=unit(N0[nl].mean(0))   # the nail shines
def th(v,b2,b3):return {13:Ro.from_rotvec(np.radians(v)).as_matrix(),14:rv(THUMB,b2),15:rv(THUMB,b3)}
def fingers(x):return {1+3*i+a:rv(FLEX,x[4*i+a])@(rv([0,1,0],-x[4*i+3]) if a==0 else np.eye(3)) for i in range(4) for a in range(3)}
def info(r):                                                     # joints of the thumb, direction of its nail, joints of the index finger
    M=fk(r);at=lambda n,k:[(M[BI[n+'_01']+min(i,2)]@np.r_[JR[n][i],1])[:3] for i in range(4)];return MM(np.array(at('thumb',0))),M[15][:3,:3]@nailn,MM(np.array(at('index',0)))
def fit(tip,nail,b,w):
    def res(z):J,n,_=info(th(z[:3],z[3],z[4]));return np.r_[(J[3]-tip)*w[0],(n-unit(np.array(nail,float)))*w[1],(z[3:]-b)*w[2],z[:3]*w[3]]
    return least_squares(res,np.r_[0,0,0,b]).x
away=lambda a,b:np.degrees(np.arccos(np.clip((np.trace(np.asarray(a).T@np.asarray(b))-1)/2,-1,1)))
# ---------------------------------------------------------------- the hand with every shape of drivers.json (wrist straight)
DRV=json.load(open(out+'/drivers.json'));SHP={s:(_h['SP'][i][:nh].astype('f8'),_h['SN'][i][:nh].astype('f8')) for i,s in enumerate(_sh) if s.endswith('_r')};COR=[c for c in DRV['correctives'] if c['shape'] in SHP];NEW={}
def val(c,r,B):
    i=BI.get(c['bone'][:-2])
    if c.get('angle','').startswith('wrist') or 'switch' in c or i is None:return 0.
    s=np.interp(away(r[i],c['turn']) if c.get('angle')=='away' else B[i],*zip(*c['keys']))
    for a in c.get('also',[]):s*=val(a,r,B)
    return float(s)
def strengths(r):B=np.array([0.]+[bend(i,r[i]) for i in range(1,16)]);o={c['shape']:val(c,r,B) for c in COR+[v[2] for v in NEW.values()]};return {k:v for k,v in o.items() if abs(v)>1e-6}
def skin(r,skip=(),full=False):
    P,n=P0.copy(),N0.copy()
    for k,s in strengths(r).items():
        if k not in skip:d,l=(NEW.get(k) or SHP[k])[:2];P+=d*s;n+=l*s
    A=np.einsum('nb,bij->nij',W,fk(r));Q=np.einsum('nij,nj->ni',A[:,:3,:3],P)+A[:,:3,3];return (Q,A,n) if full else Q
def shape2(Q,r):                                                 # finished skin Q in pose r -> change of place and of light direction on top of all the others. The light is that of the finished skin, brought back through the bones
    P,A,L=skin(r,(),True);iA=np.linalg.inv(A[:,:3,:3]);d=np.einsum('nij,nj->ni',iA,Q-P);d[np.abs(d).max(1)<2e-5]=0;z=smooth((np.abs(d).max(1)>0).astype(float)[:,None],None,2);P2=P+np.einsum('nij,nj->ni',A[:,:3,:3],d)
    nn=unit(np.einsum('nij,nj->ni',iA,normals(P2)));return d,(nn*np.linalg.norm(L,axis=1,keepdims=True)-L)*np.clip(z*2,0,1)
# ---------------------------------------------------------------- the skin
def cot(P):                                                      # cotangent laplacian on the welded points, and the area of each
    t=wk[T];p=P[first][t];I,J,V=[],[],[];ar=np.zeros(nk)
    for a in range(3):i,j=t[:,a],t[:,(a+1)%3];u=p[:,a]-p[:,(a+2)%3];v=p[:,(a+1)%3]-p[:,(a+2)%3];c=np.clip((u*v).sum(1)/np.maximum(np.linalg.norm(np.cross(u,v),axis=1),1e-12),.02,8)*.5;I+=[i,j];J+=[j,i];V+=[c,c]
    A=np.linalg.norm(np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]),axis=1)/6;[np.add.at(ar,t[:,a],A) for a in range(3)];S=sp.coo_matrix((np.concatenate(V),(np.concatenate(I),np.concatenate(J))),(nk,nk)).tocsr();return sp.diags(np.asarray(S.sum(1)).ravel())-S,np.maximum(ar,1e-10)
L0,A0=cot(P0);PLATE=L0@sp.diags(1/A0)@L0
def fair(P,free,press,w,goal,force,it=6,PLATE=PLATE,A0=A0):                        # the smoothest skin over the free points; press: push outwards; w, goal: how strongly a point is held, and where
    X=P[first].copy();f,x=np.nonzero(free)[0],np.nonzero(~free)[0];lu=sl.splu((PLATE[f][:,f]+sp.diags(w[f])).tocsc());b=-(PLATE[f][:,x]@X[x])+w[f][:,None]*goal[f]+(force*A0[:,None])[f]
    for _ in range(it):X[f]=lu.solve(b+(press*A0)[f][:,None]*normals(X[wk])[first][f])
    return X[wk]
def grown(m,n):
    for _ in range(n):m=((AK@m.astype(float))>0)|m
    return m
Wt=W[:,13:].sum(1);MIX=4*Wt*(1-Wt);ang=lambda a:(a+180)%360-180
def frame(P,J):                                                  # place along the thumb (0 wrist joint, 1 knuckle, 2 last joint) and round it (0 away from the hand, 90 palm side, -90 back side, 180 to the hand)
    p=MM(P);ph=np.zeros(nh);al=np.zeros(nh);best=np.full(nh,1e9);wr=np.array([-4.,-3,14]);k_=KN-wr
    for k in range(3):
        a,b=J[k],J[k+1];t=np.clip(((p-a)@(b-a))/((b-a)@(b-a)),0,1);c=a+t[:,None]*(b-a);d=np.linalg.norm(p-c,axis=1);x=unit(b-a);f=np.clip(((c-wr)@k_)/(k_@k_),0,1);e=c-(wr+f[:,None]*k_);e=unit(e-(e@x)[:,None]*x);q=np.cross(np.tile(x,(nh,1)),e);q*=np.sign(-q[:,1:2]);rr=p-c;m=d<best;best[m]=d[m];ph[m]=np.degrees(np.arctan2((rr*q).sum(1),(rr*e).sum(1)))[m];al[m]=k+t[m]
    return al,ph
def muscle(up,at,r,down,wide):
    z,x=q0[:,2],q0[:,0];side=sm(-.1,.5,-N0[:,1]/np.linalg.norm(N0,axis=1));m=np.exp(-.5*(((z-at[0])/r[0])**2+((x-at[1])/r[1])**2));best=np.full(nh,1e9);al=np.zeros(nh);ln=np.r_[0,np.cumsum(np.linalg.norm(np.diff(LIFE,axis=0),axis=1))];q=np.c_[z,x]
    for a,b,l0,l1 in zip(LIFE[:-1],LIFE[1:],ln[:-1],ln[1:]):t=np.clip((q-a)@(b-a)/((b-a)@(b-a)),0,1);d=np.linalg.norm(q-a-t[:,None]*(b-a),axis=1);k=d<best;best[k]=d[k];al[k]=(l0+t*(l1-l0))[k]/ln[-1]
    return side*(up*m-down*np.exp(-.5*(best/wide)**2)*sm(0,.12,al)*(1-sm(.9,1,al)))
def base(r,name):                                                # the skin of pose r with the new thumb base and web
    P=pose(r);J,_,_=info(r);al,ph=frame(P,J);free=grown(((W[:,13]>.05)|((W[:,14]>.05)&(t2<.6)))[first],3)&(q0[first][:,0]<-9)   # nothing moves near the join at the wrist
    o=np.cos(np.radians(ph));inner=1-sm(-.5,.2,o);s0=1.08+np.maximum(.42*inner,.35*np.exp(-.5*(ang(ph-85)/45)**2));shaft=np.clip((al-s0)/(.25+.15*inner),0,1);shaft=sm(0,1,shaft)*(W[:,14:].sum(1)>.3);outer=sm(-.1,.5,o)*sm(.1,.5,Wt)*sm(KEEP[name],KEEP[name]+.35,al)
    keep=smooth(np.maximum(shaft,outer)[:,None],None,3)[:,0];web=smooth((MIX*sm(44,54,-q0[:,0]))[:,None],None,4)[:,0].clip(0,1);own=W[:,0]+Wt
    h=sum(a*np.exp(-.5*((al-a0)/sa)**2-.5*(ang(ph-p0)/sp_)**2) for a,a0,p0,sa,sp_ in HILLS[name])*own;goal=P+unit(smooth(normals(P),None,12))*h[:,None]/1000
    press=(.0003*(1-web)+.0004*web)*(1-keep)+muscle(**MUSCLE[name])*own*(1-.8*keep)*(1-sm(.3,.8,web));pull=(.0026*1e9*smooth(web[:,None],None,3)[first]*(1-keep[first])[:,None])*unit(unit(J[2]-J[1])+np.array([-1.,0,0]))
    return P,fair(P,free,press[first]*1e9,keep[first]*A0*1e10,goal[first],pull)
def gap(P,a='thumb',b='index'):n=normals(P);A,B=free[a],free[b];return min(sd(P[A],P[B],n[B]).min(),sd(P[B],P[A],n[A]).min())*1000   # between two fingers, mm
def beside(F,u=.1,nail=(-.15,.45,1),b=(16,20),z=46.,want=.3):     # the thumb lies on the side of the index finger near its middle joint, just touching
    f=fingers(F);I=info({**f,**th([0,0,0],0,0)})[2];c=I[1]*(1-u)+I[0]*u
    for _ in range(12):
        s=fit(np.array([c[0]+1,c[1]+1,z]),nail,b,(1.,14.,.35,.04));r={**f,**th(s[:3],s[3],s[4])};e=gap(skin(r,tuple(NEW)))-want;z-=np.clip(e,-4,4)*.8
        if abs(e)<.08:break
    return r
# ---------------------------------------------------------------- make them
drive=lambda r,L:[{'bone':b+'_r','angle':'away','turn':r[BI[b]],'keys':[[a,1],[z,0]]} for b,a,z in L];z=fit(TIP,NAIL_,BENDS,(.8,18.,.6,.05));POSES={'relaxed':{**fingers(RELAXED),**th(z[:3],z[3],z[4])}}
for name,L in(('relaxed',[('thumb_01',9,18)]),('loose',[('thumb_01',7,18),('index_02',14,34)])):
    r=POSES.setdefault(name,None) or beside(LOOSE);POSES[name]=r;P,Q=base(r,name);d,l=shape2(Q,r);c=drive(r,L);NEW[f'fix_{name}_r']=(d,l,{'shape':f'fix_{name}_r',**c[0],**({'also':c[1:]} if c[1:] else {})})
    J,n,_=info(r);print(name,'thumb turned',Ro.from_matrix(r[13]).as_rotvec(degrees=True).round(1),'bends',[round(bend(i,r[i]),1) for i in(14,15)],'tip',J[3].round(1),'nail',n.round(2),'| skin moved at most %.1f mm, this shape %.1f mm'%(np.linalg.norm(Q-P,axis=1).max()*1000,np.linalg.norm(d,axis=1).max()*1000),'| thumb to index %.1f mm'%gap(Q),'| sharpest fold %.0f degrees'%folds(Q)[0].max())
# ---------------------------------------------------------------- the relaxed hand bent down by 75 degrees, palm to the floor (the pose Hand bent down), seen from the hand: the forearm comes up
FS=1-np.stack([np.where(_h['J'][:nh]==bn.index(b+'_r'),_h['W'][:nh].astype('f8'),0).sum(1) for b in BO],1).sum(1)   # the share of the forearm
def bent(r,turn=(-2.1,-1.4,-79.),at={'wrist':-75.,'forearm':-91.}):
    P,n=P0.copy(),N0.copy();S={**strengths(r),**{c['shape']:float(np.interp(at[c['angle']],*zip(*c['keys']))) for c in COR if c.get('angle') in at}}
    for k,s in S.items():d,l=(NEW.get(k) or SHP[k])[:2];P+=d*s;n+=l*s
    M=fk(r);W2=W.copy();W2[:,0]-=FS;F=np.eye(4);F[:3,:3]=Ro.from_rotvec(np.radians(turn)).as_matrix();F[:3,3]=O-F[:3,:3]@O;A=np.einsum('nb,bij->nij',W2,M)+FS[:,None,None]*F;return np.einsum('nij,nj->ni',A[:,:3,:3],P)+A[:,:3,3],A,n
def heel(Y,press=.45e6,x=(-50,-13),z=(-2,44)):                    # the smoothest skin over the heel of the thumb muscle, with a light push from inside; more and more held towards the border
    m=sm(x[0],x[0]+12,q0[:,0])*(1-sm(x[1]-3,x[1],q0[:,0]))*sm(z[0],z[0]+8,q0[:,2])*(1-sm(z[1]-8,z[1],q0[:,2]))*sm(-.35,.05,-N0[:,1]/np.linalg.norm(N0,axis=1));m=smooth(m[:,None],None,3)[:,0][first]
    L_,A_=cot(Y);return fair(Y,m>.02,np.full(nk,press),1e9*(1-m)**4/np.maximum(m,.02)*A_,Y[first],np.zeros((nk,1)),PLATE=L_@sp.diags(1/A_)@L_,A0=A_)
Y,A,L=bent(POSES['relaxed']);iA=np.linalg.inv(A[:,:3,:3]);d=np.einsum('nij,nj->ni',iA,heel(Y)-Y);d[np.abs(d).max(1)<2e-5]=0;z=smooth((np.abs(d).max(1)>0).astype(float)[:,None],None,2);nn=unit(np.einsum('nij,nj->ni',iA,normals(Y+np.einsum('nij,nj->ni',A[:,:3,:3],d))))
NEW['fix_relaxed_down_r']=(d,(nn*np.linalg.norm(L,axis=1,keepdims=True)-L)*np.clip(z*2,0,1),{'shape':'fix_relaxed_down_r',**drive(POSES['relaxed'],[('thumb_01',9,18)])[0],'also':[{'bone':'hand_r','angle':'wrist','keys':HEEL}]})
print('heel, hand bent down: most %.1f mm,'%(np.linalg.norm(d,axis=1).max()*1000),(np.abs(d).max(1)>0).sum(),'points, nearest to the wrist joint %.1f mm'%-q0[np.abs(d).max(1)>0][:,0].max())
# ---------------------------------------------------------------- write: shapes, drivers, hand poses, the standing clips
h=dict(_h);w=dict(_w);wj=json.load(open(out+'/work.json'));NI=np.linalg.inv(_N);SM=np.diag([-1.,1,1,1]);MX=np.array([-1.,1,1]);HB={s:[bn.index(b+'_'+s) for b in BO] for s in'rl'};side=lambda m,s:m if s=='r' else SM@m@SM;f5=lambda q:[round(float(v),5) for v in q]
def turns(r):                                                    # as hands.py
    M=fk(r);o={}
    for i in range(1,16):
        for s in'rl':b,p=HB[s][i],HB[s][PAR[i]];l=np.linalg.inv(side(M[PAR[i]],s)@_N[p])@side(M[i],s)@_N[b];o[bn[b]]=f5(Ro.from_matrix(l[:3,:3]).as_quat())
    return o
def line(c,s):                                                   # one line of drivers.json, for the hand s
    o={k:v for k,v in c.items() if k not in('turn','also')};b=c['bone'][:-2];o['bone']=b+'_'+s;o['keys']=c['keys']
    if 'turn' in c:o['from']=turns({**{i:np.eye(3) for i in range(1,16)},BI[b]:c['turn']})[o['bone']]
    if 'shape' in o:o['shape']=o['shape'][:-1]+s
    if 'also' in c:o['also']=[line(a,s) for a in c['also']]
    return o
SP_,SN_,names=[h['SP']],[h['SN']],list(_sh)
for s in'rl':
    for k,(d,l,c) in NEW.items():
        p,q=np.zeros((2*nh,3),'f4'),np.zeros((2*nh,3),'f4');i=slice(0,nh) if s=='r' else slice(nh,None);m=1 if s=='r' else MX;p[i],q[i]=d*m,l*m;p[h['ring']]=0;q[h['ring']]=0;SP_.append(p[None]);SN_.append(q[None]);names.append(k[:-1]+s);DRV['correctives'].append(line(c,s))
sys.path.insert(0,H+'/motion');import rule;rule.add(DRV)           # the way of the hands between two poses
h.update(SP=np.concatenate(SP_),SN=np.concatenate(SN_),sh=np.array(names));HP=DRV['hand_poses'];HP['poses']={k:v for k,v in HP['poses'].items()};HP['poses'].update({k:turns(r) for k,r in POSES.items()})
HP['about']+=' relaxed: the hand that has nothing to do (the same as in Pose_Stand). loose: the loose fist for running, the thumb rests on the side of the index finger.'
DRV['about']+=' angle: away says how far the bone is turned away from the place given in from (x, y, z, w, its turn against the bone above it): 2 * arccos(|its turn now . from|), degrees. fix_relaxed and fix_loose use it: the thumb base and the web of the relaxed hand and of the loose fist; fix_relaxed_down: the round heel of the relaxed hand when it is bent down.'
L=w['L'].copy();M=fk(POSES['relaxed']);S_=strengths(POSES['relaxed']);fing={c['shape'][:-2] for c in COR+[v[2] for v in NEW.values()] if c['bone'][:-2] in BI and not c.get('angle','').startswith('wrist')}
for k,st in enumerate(str(x) for x in w['st']):
    for s in'rl':
        for f in fing:
            if st.startswith('stand') or f+'_'+s not in wj['weights'][st]:wj['weights'][st][f+'_'+s]=float(S_.get(f+'_r',0.)) if st.startswith('stand') else 0.
        if st.startswith('stand'):
            hb=bn.index('hand_'+s);B=L[k][hb]@NI[hb]
            for i in range(1,16):
                L[k][HB[s][i]]=B@side(M[i],s)@_N[HB[s][i]]
                if i%3==0:lf=bn.index(BO[i][:-1]+'4_leaf_'+s);L[k][lf]=B@side(M[i],s)@_N[lf]
w['L']=L.astype(_w['L'].dtype);np.savez(out+'/work.npz',**w);np.savez(out+'/hands.npz',**h);json.dump(wj,open(out+'/work.json','w'));json.dump(DRV,open(out+'/drivers.json','w'),indent=1)
json.dump({k:{'turn':mats(r)} for k,r in POSES.items()},open(H+'/relaxed.json','w'));print('hand shapes',len(names),'standing:',{k:round(v,2) for k,v in S_.items()})
