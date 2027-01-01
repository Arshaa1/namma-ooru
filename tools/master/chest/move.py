# run by shape.py (exec): what moves the chest, on the new form. 1. fix_chest_up / lean / lie: the same few millimetres as before, round the new fullest place. 2. all other shapes that reach the chest keep their places and get their light direction from the new surface.
N1=geo(R1);near=ch>0
# ---- 1.
CHEST={'up':(0,7,-1.5),'lean':(-1,-1.5,8),'lie':(5,2.5,-7)}
for g,s_ in((1,'l'),(-1,'r')):
    P=R1*[g,1,1];k=np.exp(-.5*(((P[:,0]-.078)/.042)**2+((P[:,1]-1.240)/.042)**2));k=np.maximum(k-.03,0)/.97*sm(.0,.5,N1[:,2])*sm(.0,.03,P[:,0])*(P[:,1]>.9);k=np.where(np.arange(len(R1))<seg,k,0)
    for nm,v in CHEST.items():i=sh.index(f'fix_chest_{nm}_{s_}');SP[i]=k[:,None]*np.array(v)/1000*[g,1,1];SN[i]=(geo(R1+SP[i])-N1)*(k>0)[:,None]
# ---- 2. the shapes of the arms were made for the old form: on the new one they move the skin in one soft sweep, without dents
T_=key[IX[(IX<seg).all(1)]];e=np.unique(np.sort(np.vstack([T_[:,[0,1]],T_[:,[1,2]],T_[:,[2,0]]]),1),axis=0);e=e[e[:,0]!=e[:,1]];AD=sp.coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(nk,nk)).tocsr();LA=sp.diags(1/np.maximum(np.asarray(AD.sum(1)).ravel(),1))@AD
first=np.zeros(nk,int);first[key]=np.arange(len(R1));x_=np.abs(R1[:,0]);zone=body*sm(1.135,1.175,R1[:,1])*(1-sm(1.315,1.35,R1[:,1]))*(1-sm(.125,.160,x_)*sm(1.25,1.29,R1[:,1]))*(1-sm(np.radians(92),np.radians(112),np.abs(np.arctan2(R1[:,0],R1[:,2]-ZC))))*(1-sm(.1,.4,aw));zk=zone[first][:,None]
for i,nm in enumerate(sh):
    if nm.startswith('fix_arm') and np.abs(SP[i][zone>.3]).max()>3e-4:
        q=SP[i][first]
        for _ in range(int(os.environ.get('EVEN','250'))):q=q+.5*zk*(LA@q-q)
        m=zone>0;SP[i][m]=q[key][m]
# ---- light directions
z={'':0,'_slim':iS,'_big':iB};done=0
for i,nm in enumerate(sh):
    if nm.startswith(('size','fix_chest','blink')) or nm.endswith(('_slim','_big')) or np.abs(SP[i][near]).max()<5e-5:continue
    b_=geo(R1+SP[i])-N1;t=(ch*np.clip(np.linalg.norm(SP[i],axis=1)/2e-4,0,1))[:,None];o_=SN[i].copy();SN[i]=o_*(1-t)+b_*t;done+=1
    for x in('_slim','_big'):
        if nm+x in sh:j=sh.index(nm+x);Q=R1+SP[z[x]];SN[j]=SN[j]*(1-t)+(geo(Q+SP[i]+SP[j])-geo(Q)-b_)*t
print('shapes with new light directions in the chest:',done)
w.update(SP=SP.astype('f4'),SN=SN.astype('f4'))
