# python hip/round.py <work folder> : after flow.py, before feet.py. Buttocks and hips, second round: running step, crouch, leg back, sitting, squat, and a softer fold under the buttock as she stands.
# As in flow.py the skin is laid in the pose itself and keeps its volume. High kick and leg to the side are approved: not one point moves there, every new shape has gates that are 0 in them; only ripples in the light direction are calmed, which the fine mesh of Lite would show.
# fix_hip_rest: the softer fold, only while the thigh hangs down as in standing. fix_hip_run, fix_hip_low, fix_hip_rear: one leg alone, both halves of the hip. fix_seat and fix_hip_open: made new (sitting, squat).
import sys,os;PRE,POSES='rnd_','poses2.json';exec(open(os.path.dirname(os.path.abspath(__file__))+'/common.py').read())
x0,y0,z0=cn.T;ax=abs(x0);SEAT=.4625;no=~HP.arm;FREE_=no&HP.used
def press(q,h,k=.006):                                            # nothing lies lower than the seat; the edge of the flat part is round
    o=q.copy();d=(q[:,1]-h)/k;t=(y0>.58)&no;o[:,1]=np.where((d>12)|~t,q[:,1],h+k*np.logaddexp(0,np.clip(d,-60,12.1)));return o
LINE={'run':(.012,.006),'low':(.022,.0072),'open':(.022,.0082)};PULL=(.012,.003)                # m: how deep the soft middle line is, how round the two sides are (they get back what the line takes); how far the outer side of the raised thigh goes in and the dent under the waist comes out
def middle(o,M,d,s=.024,e=.007,end=0.):                                  # two soft round sides with a shallow line between them, as thick sports leggings show; x: across the pelvis, in the pose; end: 1 = the line fades out where it would run under her
    m=M[bi['pelvis']];x=((o-m[:3,3])@m[:3,:3])[:,0];n=unit(HP.soft(HP.normals(o),np.full(len(o),.02)));f=(n@m[:3,:3])@np.array([0,-.5,-.866])
    k=sm(.15,.75,f)*sm(1.015,.95,y0)*sm(.55,.66,y0)*no;low_=1-end*sm(-.15,-.11,z0)*sm(.93,.89,y0);return o-(k*(d[0]*low_*np.exp(-(np.sqrt(x*x+e*e)-e)/s)-d[1]*np.exp(-((abs(x)-.082)/.042)**2)))[:,None]*n
def inward(o,M,sd,d):                                             # the outer side of the raised hip a little in: waist, hip, thigh and knee in one line
    m=M[bi['pelvis']];a=m[:3,0]*sd;n=unit(HP.soft(HP.normals(o),np.full(len(o),.02)));k=sm(.1,.8,n@a)*sm(.02,.08,x0*sd)*no*(d[0]*sm(.68,.82,y0)*sm(.96,.86,y0)-d[1]*sm(.86,.95,y0)*sm(1.09,1.0,y0));o=o-k[:,None]*a;return HP.fair(o,.016*sm(.05,.10,x0*sd)*sm(.60,.72,y0)*sm(1.12,1.04,y0)*no)
def goal(kind,q,sd,g='1',q0=None,M=None):
    x=x0*sd;low=sm(1.06,.97,y0)*no;mid=sm(.0,.05,ax)
    if kind=='stand':
        f=sm(-.02,-.07,z0)*sm(.70,.77,y0)*sm(.90,.84,y0)*sm(.01,.05,ax)*no;return lay(q,A_['stand']*f,f)
    if kind=='run':
        on=sm(-.02,.05,x);rear=sm(.06,-.05,z0)*sm(.52,.70,y0)*low*on;cre=np.minimum(1,1.3*HP.crease*sm(.02,.06,x)*no);a=A_['run']*np.maximum(rear*(1-cre),1.2*sm(.05,.02,ax)*sm(.05,-.02,z0)*sm(.70,.78,y0)*low)+A_['run2']*sm(.0,-.05,z0)*sm(.64,.72,y0)*low*(1-on)*no
        return middle(inward(lay(q,a,sm(.05,-.03,z0)*sm(.56,.76,y0)*sm(1.03,.92,y0)*on*(.3+.7*sm(.04,.12,x))*(1-cre)+.3*(1-on)*sm(.0,-.05,z0)*sm(.64,.72,y0)*low),M,sd,PULL),M,LINE['run'],e=.012,s=.030,end=1.)
    if kind=='low':
        rear=sm(.09,-.03,z0)*sm(.52,.70,y0)*low;cre=np.minimum(1,1.2*HP.crease*(ax<.12));a=A_['low']*rear*(1-cre);return middle(lay(q,a,rear*(.35+.65*sm(.02,.10,ax))*(1-cre)),M,LINE['low'])
    if kind=='rear':
        # the cut that shows from the side is the one of the leg she stands on: both sides are laid
        fold=sm(.02,-.05,z0)*sm(1.02,.90,y0)*no*mid;a=fold*np.where(x>0,A_['rear']*sm(.50,.78,y0),A_['rear2']*sm(.58,.72,y0));return lay(q,a,fold*sm(.60,.80,y0))
    if kind=='open':
        rear=sm(.10,-.02,z0)*sm(.54,.72,y0)*low;cre=np.minimum(1,1.2*HP.crease*(ax<.12));a=A_['open']*rear*(1-cre);return middle(lay(q,a,rear*(.6+.4*sm(.02,.10,ax))*(1-cre)),M,LINE['open'])
    if kind=='seat':                                               # q: the sitting hip without any seat. What the seat pushes away comes out at the sides and behind
        zone=sm(.10,.02,z0)*sm(.45,.58,y0)*low;o=HP.fair(HP.soft(q,.5*A_['seat']*zone),A_['seat']*zone);f_=o;o=press(f_,SEAT)
        wide=2*sm(.05,.13,ax)*sm(.60,.72,y0)*low+.8*sm(-.04,-.10,z0)*sm(.78,.86,y0)*low
        for _ in range(10):
            n=unit(HP.soft(HP.normals(o),np.full(len(q),.03)));n[:,1]*=.2;u=(wide*sm(SEAT+.16,SEAT+.01,o[:,1]))[:,None]*n;need=V(o,q)+A_['more'];e=V(o,press(f_+u*1e-3,SEAT))/1e-3;f_=f_+u*np.clip(need/max(e,1e-9),-.006,.006);o=press(f_,SEAT)
        HP.lost=V(q,o)*1e6;return o
A_={'stand':.013,'run':.05,'run2':.03,'low':.05,'rear':.05,'rear2':.07,'open':.04,'seat':.012,'more':1.1e-3}
for k_ in A_:A_[k_]=float(os.environ.get('A_'+k_,A_[k_]))
JOB={'run':('runstep','fix_hip_run'),'low':('crouch','fix_hip_low'),'rear':('back','fix_hip_rear'),'open':('squat','fix_hip_open'),'seat':('sit','fix_seat')}
CALM=sm(.60,.68,y0)*sm(1.04,.98,y0)*sm(.06,.0,z0)*no
def calm(n,a=.014):return unit(HP.soft(n,a*CALM))               # the light direction without ripples; n: merged points
def dark(A,nn,n1,a=.014):                                         # the change of the light direction that gives n1 (pose, merged), at rest
    u,_,v=np.linalg.svd(A[:,:3,:3]);rn=u@v;n0_=HP.down(unit(np.einsum('nij,nj->ni',rn,nn)));return np.einsum('nij,nj->ni',rn.transpose(0,2,1),(calm(n0_+n1,a)-unit(n0_))[G])
def job(c):
    if c[0]=='calm':
        _,pose,s=c;M,A,p,nn,st,q=posed(pose+('' if s=='l' else '_r'),'1');return c,dark(A,nn,0.),st
    kind,s,g,add=c;sd=1 if s=='l' else -1;pose,name=JOB[kind];two=kind in('open','seat')
    M,A,p,nn,st,q=posed(pose+('' if s=='l' or two else '_r'),g,add);q=HP.down(q);q0=q
    if kind=='seat':                                               # without the old seat
        p1=p.copy()
        for h in'lr':
            for e in{'',EXT[g]}:p1-=S3('fix_seat_'+h+e)[0]
        q=HP.down(ap(A,p1))
    o=goal(kind,q,sd,g,q0,M);d=(o-q0)[G];iv=np.linalg.inv(A[:,:3,:3]);dp=np.einsum('nij,nj->ni',iv,d);dn=dark(A,nn,HP.normals(o)-HP.normals(q0),.014*(1-.85*np.exp(-(ax/.035)**2)) if kind in LINE else .014);m=np.linalg.norm(dp,axis=1)>3e-5;dp[~m]=0;dn[(~m)&(np.linalg.norm(dn,axis=1)<.01)]=0;t=HP.p[:,1]>.5
    return kind,s,g,dp,dn,(angle(M,'thigh_'+s,'forward'),angle(M,'thigh_'+('r' if s=='l' else 'l'),'forward')),{'moved mm':round(np.linalg.norm(d,axis=1).max()*1000,1),'volume cm3':round(V(q0,o)*1e6,1),'widest cm':round(float(np.ptp(q0[t&no,0])*100),1),'against no seat cm3':round(getattr(HP,'lost',0),1),'now':round(float(np.ptp(o[t&no,0])*100),1)}
SIZES=os.environ.get('SIZES','103')                                # '1': only the normal size, for a fast look
if __name__=='__main__':
    import multiprocessing as mp
    run=lambda L:mp.get_context('fork').Pool(4).map(job,L,chunksize=1)
    SP,SN=w['SP'].astype('f8'),w['SN'].astype('f8');half=sm(-.012,.012,P0[:,0])
    X={}
    def new(n,at,keys,bone_,also):D_.insert(at+1,{'shape':n,'bone':bone_,'angle':'forward','keys':keys,'also':also})
    def put(n,a,b):
        global SP,SN
        si[n]=len(sh)
        z=np.zeros((2,1,len(R0),3));z[0,0,:nB]=a;z[1,0,:nB]=b;SP=np.concatenate([SP,z[0]]);SN=np.concatenate([SN,z[1]]);sh.append(n)
        for t in wj['weights'].values():t[sh[-1]]=0.
        w['SP'],w['SN']=SP,SN
    b0=HP.down(P0);b1=goal('stand',b0,1);dS=(b1-b0)[G];nS=(HP.normals(b1)-HP.normals(b0))[G];print('stand: moved mm %.2f, volume cm3 %.1f'%(np.linalg.norm(dS,axis=1).max()*1000,V(b0,b1)*1e6))
    for s in'lr':
        f=(half if s=='l' else 1-half)[:,None];at=next(j for j,d in enumerate(D_) if d['shape']=='fix_hip_side_'+s);new('fix_hip_rest_'+s,at,[[-4,0],[4,1],[12,1],[24,0]],'thigh_'+s,[{'bone':'thigh_'+s,'angle':'sideways','keys':[[6,1],[12,0]]}]);put('fix_hip_rest_'+s,dS*f,nS*f)
        for k,t in wj['weights'].items():t['fix_hip_rest_'+s]=float(k.startswith('stand'))
    # kick and leg to the side: 0 mm, only the light direction
    for (_,pose,s),dn,st in run([('calm',p,s) for p in('kick','side') for s in'lr']):
        o_='r' if s=='l' else 'l';f=(half if s=='l' else 1-half)[:,None]
        if pose=='kick':
            SN[si['fix_hip_one_'+s]][:nB]+=dn*f/st['fix_hip_one_'+s]
            for n in('fix_hip_back10_','fix_hip_back_'):SN[si[n+o_]][:nB]+=dn*(1-f)
        else:SN[si['fix_hip_side_'+s]][:nB]+=dn*f/st['fix_hip_side_'+s]
    w['SP'],w['SN']=SP,SN
    R=run([('open','l',g,{}) for g in SIZES]+[('seat','l',g,{}) for g in SIZES]);X={}
    for kind,s,g,a,b,an,i in R:
        print(kind,g,i);X[kind,g]=(a,b);a,b=(a,b) if g=='1' else (a-X[kind,'1'][0],b-X[kind,'1'][1])
        for h in'lr':k=si[f'{JOB[kind][1]}_{h}{EXT[g]}'];f=(half if h=='l' else 1-half)[:,None];SP[k][:nB]+=a*f;SN[k][:nB]+=b*f
    w['SP'],w['SN']=SP,SN                                          # the crouch uses the new squat shape
    R=run([(k,s,g,{}) for k in('run','low','rear') for s in'lr' for g in SIZES]);X={}
    for kind,s,g,a,b,an,i in R:
        print(kind,s,g,i);n=JOB[kind][1]+'_'+s;X[n,g]=(a,b)
        if g=='1':
            o_='r' if s=='l' else 'l';a1,a2=an;print('  angles %.1f %.1f'%an)
            keys={'run':([[20,0],[round(a1,1),1],[78,0]],[[round(a2,1),1],[-7,0]]),'low':([[80,0],[round(a1,1),1]],[[45,0],[round(a2,1),1],[104,0]]),'rear':([[round(a1,1),1],[0,0]],[[8,0],[round(a2,1),1],[27,0]])}[kind]
            at=next(j for j,d in enumerate(D_) if d['shape']=='fix_hip_one_'+s);D_.insert(at+1,{'shape':n,'bone':'thigh_'+s,'angle':'forward','keys':keys[0],'also':[{'bone':'thigh_'+o_,'angle':'forward','keys':keys[1]}]})
        else:a,b=a-X[n,'1'][0],b-X[n,'1'][1]
        put(n+EXT[g],a,b)
    w['sh']=np.array(sh);w['SP'],w['SN']=SP.astype('f4'),SN.astype('f4');drv['correctives']=D_;json.dump(wj,open(out+'/work.json','w'));np.savez(out+'/work.npz',**w);json.dump(drv,open(out+'/drivers.json','w'),indent=1)
