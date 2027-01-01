# python hip/flow.py <work folder> : after wrist.py, before feet.py. The hip of one leg alone (kick, to the side, to the back, running step) and the pelvis that goes with it.
# The bones and weights stay. In the pose itself the skin of the hip is laid so that it flows into the thigh: the curve is evened out, and what that takes away comes back all round, so hip and thigh keep their volume.
# Sitting and squat do not use these shapes (fix_hip_one: only with one thigh down; side, back: 0 when both thighs are lifted). Writes work.npz, work.json, drivers.json again.
import sys,os;PRE,POSES='hip_','poses.json';exec(open(os.path.dirname(os.path.abspath(__file__))+'/common.py').read())
# the squat shape for knees apart belongs to two lifted thighs: with one thigh down it stays off
for d in D_:
    if d['shape'].startswith('fix_hip_open'):d['also'].append({'bone':'thigh_'+('r' if d['shape'][-1]=='l' else 'l'),'angle':'forward','keys':[[10,0],[55,1]]})
# ---------------------------------------------------------------- the goal
x0,y0,z0=cn.T
def goal(kind,q,sd):
    x=x0*sd;on=sm(.0,.08,x)*~HP.arm;low=sm(1.05,.98,y0)
    if kind=='kick':
        rear=sm(.07,-.07,z0)*sm(.56,.74,y0)*low*sm(-.03,.03,x)*~HP.arm;cre=HP.crease*sm(.02,.06,x)*~HP.arm   # the front fold keeps out of it
        a=.036*rear*(1-np.minimum(1,1.3*cre));wh=sm(.05,-.02,z0)*sm(.63,.81,y0)*sm(1.0,.90,y0)*on*(.25+.75*sm(.05,.13,x))*(1-np.minimum(1,1.3*cre))
        return lay(q,a,wh)
    if kind=='fold':return HP.settle(q,[HP.crease_at(sd,v) for v in(.02,.035,.05)],150,rounds=6,sd=sd,keep=(x<.02)|(z0<-.07))   # the front fold, half way up: the leggings lie over it in a soft bend
    if kind=='side':
        outer=sm(.06,.12,x)*sm(.72,.80,y0)*sm(1.10,1.0,y0);inn=sm(.11,.06,x)*sm(.60,.68,y0)*sm(.90,.83,y0)*on
        a=.03*outer*~HP.arm+.022*inn;return lay(q,a,(.25+.75*sm(.04,.12,x))*sm(.60,.72,y0)*low*on,1.)
    if kind=='back':
        fold=sm(-.0,-.06,z0)*sm(.66,.74,y0)*sm(.95,.86,y0)*on;a=.055*fold
        return lay(q,a,fold,1.)
# one pose for each shape; the change goes into the shapes that are on there, in step with the angle
JOBS=[('kick','fix_hip_one'),('side','fix_hip_side'),('back','back')];FOLD='fix_hip_fold'
def job(c):
    (k,n),s,g,*add=c;sd=1 if s=='l' else -1;M,A,p,nn,st,q=posed(('runstep' if k=='fold' else k)+('' if s=='l' else '_r'),g,add[0] if add else {});q=HP.down(q);o=goal(k,q,sd);d=(o-q)[G];iv=np.linalg.inv(A[:,:3,:3]);dp=np.einsum('nij,nj->ni',iv,d);u,_,v=np.linalg.svd(A[:,:3,:3]);rn=u@v
    dn=np.einsum('nij,nj->ni',rn.transpose(0,2,1),(HP.normals(o)-HP.normals(q))[G]);m=np.linalg.norm(dp,axis=1)>3e-5;dp[~m]=0;dn[~m]=0
    ang=angle(M,'thigh_'+s,'forward');v=max(st.get(n+'_'+s,0),.05) if n not in('back',FOLD) else 1;return n+'_'+s,g,dp/v,dn/v,ang,{'moved mm':round(np.linalg.norm(d,axis=1).max()*1000,1),'volume cm3':round(V(q,o)*1e6,1),'strength':round(v,3)}
if __name__=='__main__':
    import multiprocessing as mp
    with mp.get_context('fork').Pool(4) as pool:R=pool.map(job,[(j,s,g) for j in JOBS for s in'lr' for g in'103'],chunksize=1)
    with mp.get_context('fork').Pool(4) as pool:R+=pool.map(job,[(('fold',FOLD),n[-1],g,{n:a}) for n,g,a,*_ in R if n.startswith('fix_hip_one')],chunksize=1)
    X={(n,g):(a,b,an) for n,g,a,b,an,_ in R};[print(n,g,i) for n,g,_,_,_,i in R]
    SP,SN=w['SP'].astype('f8'),w['SN'].astype('f8')
    for s in'lr':
        for n in('fix_hip_one','fix_hip_side','back'):
            for g in'103':
                a,b,an=X[n+'_'+s,g];b0=X[n+'_'+s,'1']
                if g!='1':a,b=a-b0[0],b-b0[1]
                for name,f in([(n,1.)] if n!='back' else [('fix_hip_back10',.9),('fix_hip_back',1.4)]):
                    i=si[f'{name}_{s}{EXT[g]}'];SP[i][:nB]+=a*f;SN[i][:nB]+=b*f
    for s in'lr':                                                    # the new shape: strongest at the angle of the running step, 0 where fix_hip_one begins and ends
        one=next(d for d in D_ if d['shape']=='fix_hip_one_'+s);k=one['keys'];an=X[f'{FOLD}_{s}','1'][2]
        D_.insert(D_.index(one)+1,{**one,'shape':f'{FOLD}_{s}','keys':[[k[0][0],0],[round(an,1),1],[k[-1][0],0]]})
        for n in(FOLD,):
            for g in'103':
                a,b,_=X[f'{n}_{s}',g];b0=X[f'{n}_{s}','1']
                if g!='1':a,b=a-b0[0],b-b0[1]
                z=np.zeros((2,1,len(R0),3));z[0,0,:nB]=a;z[1,0,:nB]=b;SP=np.concatenate([SP,z[0]]);SN=np.concatenate([SN,z[1]]);sh.append(f'{n}_{s}{EXT[g]}')
                for t in wj['weights'].values():t[sh[-1]]=0.
    w['sh']=np.array(sh);json.dump(wj,open(out+'/work.json','w'))
    w['SP'],w['SN']=SP.astype('f4'),SN.astype('f4');drv['correctives']=D_
    drv['pelvis_motion']={'about':'The pelvis goes with a leg that is lifted alone, before the leg itself is set. Take the direction of the thigh in the world: angle = degrees away from straight down, ahead / out = its parts to the front and to the side of that leg (unit length on the floor; both 0..1). The pelvis tips back by tuck(angle) * ahead and its side of that leg goes up by raise_front(angle) * ahead + raise_side(angle) * out * out. With the leg to the back the pelvis tips forward by tip(angle) * back. trunk_...: how much of that turn spine_01, spine_02, spine_03, neck_01 and Head keep, against standing (1 = all of it, 0 = upright). Degrees; straight lines between the keys. Not for sitting and squat.',**json.load(open(HERE+'/pelvis.json'))}
    np.savez(out+'/work.npz',**w);json.dump(drv,open(out+'/drivers.json','w'),indent=1)
