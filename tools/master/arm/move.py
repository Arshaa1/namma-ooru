# run by upper.py (exec): bending shapes of the upper body. First the elbow: it bends like a round hose, each ring turns about the joint, the two sides meet at the crease and do not go into each other.
key=np.unique(R0.round(6),axis=0,return_inverse=True)[1].ravel();nk=key.max()+1;TB=IX[(IX<seg).all(1)|(IX>=int(w['seg'][-1][2])).any(1)];geo=lambda P:normals(P,TB,key,nk);WD=dense(J,W);sh=list(sh);iS,iB=sh.index('size_slim'),sh.index('size_big')
Jt={b:w['N'][bi[b]][:3,3].copy() for b in bn}
newS,newP,newN=[],[],[]
def more(name,p,n):newS.append(name);newP.append(p);newN.append(n)
def evenout(a,T,wt,n):                                           # even out a field over the skin, places that lie on each other together
    t=key[T];e=np.unique(np.sort(np.vstack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1),axis=0);e=e[e[:,0]!=e[:,1]];A_=sp.coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(nk,nk)).tocsr();dg=np.maximum(np.asarray(A_.sum(1)).ravel(),1)[:,None];x=np.zeros((nk,3));x[key]=a;q=np.zeros(nk);q[key]=wt
    for _ in range(n):x+=.5*q[:,None]*((A_@x)/dg-x)
    return x[key]
def turn(a):                                                     # about the upright axis of the T-pose, forearm to the front
    c,s=np.cos(a),np.sin(a);o=np.zeros(np.shape(a)+(3,3));o[...,0,0]=c;o[...,0,2]=-s;o[...,1,1]=1;o[...,2,0]=s;o[...,2,2]=c;return o
ELB=[45,75,105,125,140];eld=[q for q in drv['correctives'] if q['shape']=='fix_elbow_l'][0]['keys'];print('elbow joint',Jt['lowerarm_l'].round(4))
def elbow(g,ang,k,pre=None):                                     # where LBS puts the skin, where it ought to be, and the way back
    s='l' if g>0 else 'r';a=np.radians(ang);m=np.array([g,1,1]);P=(R0+(0 if k is None else SP[k]))*m;c=Jt['lowerarm_'+s]*m;f0=WD[:,[i for i,b in enumerate(bn) if b.startswith(('lowerarm','hand','index','middle','ring','pinky','thumb')) and b.endswith(s)]].sum(1)
    st=np.interp(ang,*np.array(eld).T);i=sh.index('fix_elbow_'+s);x={None:'',iS:'_slim',iB:'_big'}[k];e=SP[i]+(SP[sh.index(f'fix_elbow_{s}{x}')] if x else 0);P0=P+e*m*st;M=np.eye(3)*(1-f0)[:,None,None]+turn(np.float64(a))*f0[:,None,None];now=np.einsum('nij,nj->ni',M,P0-c)
    q=P-c;al=q[:,0]+.18*np.clip(q[:,2],-.05,.05)*0;f=sm(-.055,.055,al);h=np.einsum('nij,nj->ni',turn(a*(f-.5)),q)           # seen from the middle between the two arms: the crease is the plane x = 0
    up=al<0;lim=.0012+.012*np.sin(a/2)*0;y=np.where(up,-h[:,0],h[:,0]);rr=.010*min(1,ang/90);t=y-lim;y2=lim+np.where(t>rr,t,np.where(t<-rr,0,(t+rr)**2/(4*rr)));front=sm(.0,.012,h[:,2]);y=y*(1-front)+y2*front;h[:,0]=np.where(up,-y,y);ok=h@turn(np.float64(a/2)).T
    win=sm(-.105,-.065,q[:,0])*(1-sm(.065,.105,q[:,0]))*(P[:,1]>1.2)*(P[:,0]>.2);T=TB[(win[TB]>0).any(1)];d=evenout((ok-now)*win[:,None],T,(win>0)*1.,3);return now,now+d,M,win,c,m
for g,s in((1,'l'),(-1,'r')):
    base={}
    for k,x in((None,''),(iS,'_slim'),(iB,'_big')):
        for ang in ELB:
            now,ok,M,win,c,m=elbow(g,ang,k);z=win>0;Mi=np.linalg.inv(M[z]);dp=np.zeros_like(R0);dp[z]=np.einsum('nij,nj->ni',Mi,(ok-now)[z])
            r0=R0+(0 if k is None else SP[k]);gr=geo(r0)*m;tr=turn(np.radians(ang)*sm(-.055,.055,(r0*m-c)[:,0]));nr=(n0+(0 if k is None else SN[k]))*m;want=unit(geo((ok+c)*m)*m+np.einsum('nij,nj->ni',tr,unit(nr)-gr));i=sh.index('fix_elbow_'+s);st=np.interp(ang,*np.array(eld).T);e=SN[i]+(SN[sh.index(f'fix_elbow_{s}{x}')] if x else 0)
            dn=np.zeros_like(R0);dn[z]=(unit(np.einsum('nji,nj->ni',M[z],want[z]))-(nr+e*m*st)[z])*win[z][:,None];dp,dn=dp*m,dn*m
            if k is None:base[ang]=(dp,dn)
            else:dp,dn=dp-base[ang][0],dn-base[ang][1]
            more(f'fix_elbow_{ang}_{s}{x}',dp,dn)
    for i,ang in enumerate(ELB):
        ks=[[20 if i==0 else ELB[i-1],0],[ang,1]]+([[ELB[i+1],0]] if i+1<len(ELB) else []);drv['correctives'].append({'shape':f'fix_elbow_{ang}_{s}','bone':'lowerarm_'+s,'keys':ks})
# the chest: a few millimetres, soft, the same form as standing (standing = all three at 0). Millimetres: out to the side, up, to the front
CHEST={'up':(0,7,-1.5),'lean':(-1,-1.5,8),'lie':(5,2.5,-7)};N0=geo(R0)
for g,s in((1,'l'),(-1,'r')):
    P=R0*[g,1,1];k=np.exp(-.5*(((P[:,0]-.075)/.040)**2+((P[:,1]-1.222)/.040)**2));k=np.maximum(k-.03,0)/.97*sm(.0,.5,N0[:,2])*sm(.0,.03,P[:,0])*(P[:,1]>.9);k=np.where(np.arange(len(R0))<seg,k,0)
    for nm,v in CHEST.items():
        dp=k[:,None]*np.array(v)/1000*[g,1,1];more(f'move_chest_{nm}_{s}',dp,(geo(R0+dp)-N0)*(k>0)[:,None])
        ks={'up':dict(bone='upperarm_'+s,angle='lift',keys=[[60,0],[150,1]]),'lean':dict(bone='spine_03',angle='tilt',keys=[[25,0],[80,1]]),'lie':dict(bone='spine_03',angle='tilt',keys=[[-80,1],[-20,0]])}[nm];drv['correctives'].append({'shape':f'move_chest_{nm}_{s}',**ks,'switch':'chest'})
drv['switches']['chest']='1 = the chest moves a little when the arms go up, when she leans forward and when she lies (move_chest_...), 0 = it stays as it is when she stands. Free to choose, 1 is the normal setting.'
drv['about']+=' angle: tilt says how far the chest looks down: take the front axis of arm_axes with spine_03 as it is now; tilt = arcsin(-its height part): 0 upright, 90 face down, -90 lying on the back.'
SP=np.concatenate([SP,np.array(newP)]);SN=np.concatenate([SN,np.array(newN)]);sh+=newS
print('bending shapes',len(newS),'most mm',round(float(np.linalg.norm(np.array(newP),axis=2).max()*1000),1))
# the poses that are kept in the file (stand, half, sit at three sizes) carry their own strengths: the new shapes get the value their angle asks for
AX_={k:np.array(v,float) for k,v in drv['arm_axes'].items() if k!='bone' and k!='about'};sts=[str(s) for s in w['st']];print('kept poses, elbow angle',end=' ')
for st_,wt in wj['weights'].items():
    Lp=w['L'][sts.index(st_)];pos=lambda b:Lp[bi[b]][:3,3];rot=lambda b:Lp[bi[b]][:3,:3]
    for s in'lr':
        ho=rot('lowerarm_'+s).T@(pos('hand_'+s)-pos('lowerarm_'+s));ro=w['N'][bi['upperarm_'+s]][:3,:3].T@(w['N'][bi['hand_'+s]][:3,3]-w['N'][bi['lowerarm_'+s]][:3,3]);hn=rot('upperarm_'+s).T@(pos('hand_'+s)-pos('lowerarm_'+s));be=np.degrees(np.arccos(np.clip(unit(hn)@unit(ro),-1,1)));R3=rot('spine_03').T@unit(pos('lowerarm_'+s)-pos('upperarm_'+s));li=np.degrees(np.arccos(np.clip(-R3@AX_['up'],-1,1)));ti=np.degrees(np.arcsin(np.clip(-(rot('spine_03')@AX_['front'])[1],-1,1)));print(st_,s,round(float(be)),'tilt',round(float(ti)),end='; ')
        x='_slim' if st_[-1]=='0' else '_big' if st_[-1]=='3' else None
        for q in drv['correctives']:
            if q['shape'] in newS and q['shape'].endswith('_'+s):
                v=float(np.interp({'lift':li,'tilt':ti}.get(q.get('angle'),be),*np.array(q['keys'],float).T));wt[q['shape']]=v
                for y in('_slim','_big'):
                    if q['shape']+y in newS:wt[q['shape']+y]=v if y==x else 0.
print()
