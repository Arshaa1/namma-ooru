# python pack_room.py <work folder>/out <test-room folder> : the files the test room loads, from the same source as the master files (needs lod.json with "lite").
# lite.bin = the whole light model. face.bin, feet.bin, rest.bin = full detail in three parts (the full hands are inside lite.bin); together they are the full model. hair.bin = the hair.
# Every number is a whole number in fine steps (places 0.005 mm), written as the difference to a guess from the neighbours, byte by byte, then gzip. Shapes hold only the points they move.
import sys,json,struct,gzip,io,os,hashlib,subprocess,tempfile,numpy as np
from PIL import Image
out,room=sys.argv[1:3];HERE=os.path.dirname(os.path.abspath(__file__));MASTER=os.environ.get('MASTER',os.path.join(HERE,'../../../master/'))
W=dict(np.load(out+'/work.npz'));H=dict(np.load(out+'/hands.npz'));wj=json.load(open(out+'/work.json'));lod=json.load(open(out+'/lod.json'))['lite'];reg=np.fromfile(out+'/breg.raw','u1');head=int(W['head'])
PS,NS,US,WS=5e-6,1/2048,1/65536,1/16384
class Pack:
    def __init__(s):s.h={'meshes':[],'pictures':{},'step':{'place':PS,'normal':NS,'uv':US,'weight':WS}};s.b=[];s.at=0
    def put(s,b):s.b.append(b);a=s.at;s.at+=len(b);return a
    def ints(s,a,c=1,diff=True):                                   # rows of c whole numbers -> differences to the row before -> one plane for each byte
        a=np.asarray(a,'i8').reshape(-1,c)
        if diff:a=np.diff(a,axis=0,prepend=np.zeros((1,c),'i8'));a=np.where(a<0,-2*a-1,2*a)
        a=a.T.ravel();m=int(a.max()) if a.size else 0;B=1 if m<256 else 2 if m<65536 else 3 if m<1<<24 else 4
        return [s.put(b''.join(((a>>(8*k))&255).astype('u1').tobytes() for k in range(B))),len(a)//c,c,B,int(diff)]
    def near(s,a,tp,k=None):                                       # as ints, but each row is guessed from rows that came before: across each edge the far corner of the next triangle (a+b-c), else the middle of the neighbours, else the row before. Kept is only what the guess misses; nothing is lost
        a=np.asarray(a,'i8').reshape(len(a),-1);g=int(np.gcd.reduce(np.abs(a).ravel())) or 1;n,c=a.shape;u=a//g;k=np.arange(n) if k is None else k;N=tp['n'];F=np.zeros((N,c),'i8');F[k]=u;K=np.zeros(N,bool);K[k]=1;r=np.zeros(N,int);r[k]=np.arange(n);o=np.vstack([np.zeros((1,c),'i8'),u[:-1]])
        for (v,*q),W_ in((tp['edge'],(1,)),(tp['quad'],(1,1,-1))):
            m=K[v]&np.all([K[x] for x in q],0);S_=np.zeros((n,c),'i8');C=np.zeros((n,1),'i8');np.add.at(S_,r[v[m]],sum(z*F[x[m]] for z,x in zip(W_,q)));np.add.at(C,r[v[m]],1);o=np.where(C>0,(2*S_+C)//np.maximum(2*C,1),o)
        e=u-o;e=np.where(e<0,-2*e-1,2*e).T.ravel();m=int(e.max()) if e.size else 0;B=1 if m<256 else 2 if m<65536 else 3 if m<1<<24 else 4
        return [s.put(b''.join(((e>>(8*j))&255).astype('u1').tobytes() for j in range(B))),n,c,B,2,g]
    def picture(s,name,im,kind,q=90):
        f=io.BytesIO()
        if kind in('alpha','exact'):(im if kind=='alpha' else im.convert('RGB')).save(f,'WEBP',lossless=True,exact=True,method=6)
        elif kind=='colour':im.convert('RGB').save(f,'WEBP',quality=q,method=6)
        elif kind=='grey':im.convert('RGB').split()[1].save(f,'JPEG',quality=q,optimize=True,progressive=True)
        else:im.convert('RGB').save(f,'JPEG',quality=q,subsampling=0,optimize=True,progressive=True)
        b=f.getvalue();s.h['pictures'][name]=[s.put(b),len(b),'image/webp' if kind in('alpha','colour','exact') else 'image/jpeg'];return len(b)
    def save(s,f):
        j=json.dumps(s.h,separators=(',',':')).encode();b=gzip.compress(struct.pack('<I',len(j))+j+b''.join(s.b),9,mtime=0);open(f,'wb').write(b);return len(b)
def order(ix):                                                     # triangles in the order the graphics chip likes best
    d=tempfile.mkdtemp();np.asarray(ix,'u4').tofile(d+'/a');subprocess.run(['node',HERE+'/order.mjs',d+'/a'],check=True,cwd=os.path.join(out,'..'));return np.fromfile(d+'/a','u4')
def topo(ix,n):                                                    # which earlier points can guess a point: over each edge (the first two triangles that share it), and the neighbours
    t=ix.reshape(-1,3);e=np.stack([t,np.roll(t,-1,1),np.roll(t,-2,1)],2).reshape(-1,3);a,b,c=np.minimum(e[:,0],e[:,1]),np.maximum(e[:,0],e[:,1]),e[:,2];key=a*n+b;o=np.argsort(key,kind='stable');f=np.r_[True,key[o][1:]!=key[o][:-1]];i=np.nonzero(f)[0];i2=i+1;ok=i2<len(o);ok[ok]&=~f[i2[ok]]
    A,B_=a[o[i]],b[o[i]];p,q=c[o[i[ok]]],c[o[i2[ok]]];v,w=np.maximum(p,q),np.minimum(p,q);A2,B2=A[ok],B_[ok];m=v>B2;return {'n':n,'edge':(B_,A),'quad':(v[m],A2[m],B2[m],w[m])}
def mesh(K,name,slot,mat,p,n,uv,j,w,groups,shapes=(),fine=1.,col=None,extra=None):
    ix=np.concatenate([order(g) if len(g) else np.zeros(0,'u4') for g in groups]).astype(int);_,f=np.unique(ix,return_index=True);u=ix[np.sort(f)];m=np.full(len(p),-1);m[u]=np.arange(len(u));ix=m[ix];top=np.maximum.accumulate(np.r_[-1,ix[:-1]])
    n=n/np.linalg.norm(n,axis=1,keepdims=True);g=[int(len(x)) for x in groups];ww=np.round(w[u]/w[u].sum(1,keepdims=True)/WS).astype(int);ww[:,0]+=round(1/WS)-ww.sum(1)
    tp=topo(ix,len(u));o={'name':name,'slot':slot,'material':mat,'groups':g,'points':len(u),'index':K.ints(top+1-ix,1,False),'place':K.near(np.round(p[u]/PS),tp),'normal':K.near(np.round(n[u]/NS),tp),'uv':K.near(np.round(uv[u]/US),tp),'joint':K.ints(j[u]*(ww>0),4),'weight':K.ints(ww,4),'shapes':[]}
    if col is not None:o['colour']=K.ints(np.round(col[u]*255),col.shape[1])
    fineP=(np.abs(p[u][:,0])<.745)|(slot!='hands')                # near the join with the arm every number stays exact; the rest of the hand is rounded to 0.02 mm (packs smaller)
    for s,a,b in shapes:                                           # only the points that move
        a,b=a[u],b[u];new=s.startswith(('fix_chest','fix_forearm_turn','fix_elbow_4','fix_elbow_7','fix_elbow_1','fix_hip_one','fix_hip_side','fix_hip_back','fix_hip_fold')) or slot=='legs';ex=(fineP&(not new))|('rest' in s and slot!='legs');k=np.nonzero((np.abs(a).max(1)>np.where(ex,4e-6*fine,(1e-4 if new else 2e-5)*max(1,fine/3)))|(np.abs(b).max(1)>np.where(ex,1.5e-3*fine,2e-2 if new else 6e-3)))[0]
        if slot=='legs' and s.endswith(('_slim','_big')):k=np.nonzero((np.abs(a).max(1)>3e-4)|(np.abs(b).max(1)>4e-2))[0]   # the leggings: what slim and big add, in steps of .08 mm
        if 'Swim' in name:                                          # the swimsuit file: exact only where its skin meets the light head, hands and feet; else steps of .05 mm
            x_,y_=np.abs(p[u][:,0]),p[u][:,1];ex=(name=='BodySwim')&((y_>1.435)&(x_<.14)|(y_<.17)|(x_>.68));k=np.nonzero((np.abs(a).max(1)>np.where(ex,4e-6,1.5e-4))|(np.abs(b).max(1)>np.where(ex,1.5e-3,3e-2)))[0]
        turn=s.startswith('fix_forearm_turn');more=turn and s.endswith(('_slim','_big'))
        if more:k=np.nonzero((np.abs(a).max(1)>4e-4)|(np.abs(b).max(1)>6e-2))[0]
        if len(k)==0 or np.abs(a[k]).max()<2e-5:continue
        qa=np.where(ex[k],1,8)[:,None];qb=np.maximum(qa,5) if name.startswith(('Leggings','TankTop','Swim')) else qa   # cloth: the light direction to 0.1 degree is enough
        if slot=='legs':qa=qa*(2 if s.endswith(('_slim','_big')) else 1);qb=qa
        if 'Swim' in name:qa=np.where(ex[k],1,12)[:,None]*(1 if name=='BodySwim' else 2);qb=np.where(ex[k],1,20 if name=='BodySwim' else 28)[:,None]
        if turn:qa=np.full_like(qa,80 if more else 36);qb=np.full_like(qb,72 if more else 44)   # the turned forearm: .08 mm, light direction to .5 degree (Full may not grow)
        if slot!='hands' and 'Swim' not in name:nk=((p[u][k][:,1]>1.36)&(p[u][k][:,1]<1.49)&(np.abs(p[u][k][:,0])<.13))[:,None];qa=np.where(nk,3,qa);qb=np.where(nk,np.maximum(qb,16),qb)   # neck: 0.015 mm, and the light direction to 0.5 degree
        if name.startswith(('TankTop','Swim')) and s.startswith('fix_'):qa=np.maximum(qa,5);qb=np.maximum(qb,12)   # the top in a bending shape: .025 mm, light direction to .3 degree
        o['shapes'].append([s,K.ints(k),K.near(np.round(a[k]/PS/qa)*qa,tp,k),K.near(np.round(b[k]/NS/qb)*qb,tp,k),round(float(np.linalg.norm(a[k],axis=1).max()),6)])
    o.update(extra or {});K.h['meshes'].append(o);return len(ix)//3
def glb(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);B=b[28+n:];CT={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
    def raw(v,off,ct,c,k):
        q=g['bufferViews'][v];o=q.get('byteOffset',0)+off;d=np.dtype(CT[ct]);st=q.get('byteStride',d.itemsize*c);assert st==d.itemsize*c;return np.frombuffer(B,d,k*c,o).reshape(k,c)
    def acc(i):
        a=g['accessors'][i];c=NC[a['type']];r=raw(a['bufferView'],a.get('byteOffset',0),a['componentType'],c,a['count']).astype('f8') if 'bufferView' in a else np.zeros((a['count'],c))
        if 'sparse' in a:q=a['sparse'];r=r.copy();r[raw(q['indices']['bufferView'],q['indices'].get('byteOffset',0),q['indices']['componentType'],1,q['count'])[:,0]]=raw(q['values']['bufferView'],q['values'].get('byteOffset',0),a['componentType'],c,q['count'])
        return r/({5121:255,5123:65535}[a['componentType']] if a.get('normalized') else 1)
    return g,acc,lambda i:Image.open(io.BytesIO(B[g['bufferViews'][g['images'][i]['bufferView']].get('byteOffset',0):][:g['bufferViews'][g['images'][i]['bufferView']]['byteLength']]))
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def cloth(old,low):                                                 # the same rule as in pack.py: which skin the basic outfit always covers
    x,y,z=abs(R0[:,0]),R0[:,1],R0[:,2];f=sm(-.128,-.102,z);dn=.07*(1-f)+.1*f;q=(1.45-y)/dn;le=np.hypot(x/.08,q);nk=np.where(q<0,x-.08,(le-1)*le/np.maximum(.001,np.hypot(x/.0064,q/dn)))   # the neckline: half an ellipse in front, a flatter one at the back, straight over the shoulder where they meet, on the skin as it is now
    ax,y=abs(old[:,0]),old[:,1];xo=.15+.05*np.clip((1.44-y)/.14,0,1);top=np.minimum(nk,np.minimum(xo-ax,1.56-y));top=np.where(y<1.19,.5,np.maximum(top,(1.24-y)*8));tank=np.minimum(top,y-1.035);leg=np.minimum(np.where(ax<.32,1,-1)*.5,np.minimum(1.062-y,low-.098));return np.maximum(tank,leg)
R0=W['R0'];old=np.fromfile(sys.argv[3]+'/rest1.raw','f4').reshape(-1,3).astype('f8');ol=len(old);FT=int(W['foot_from']);cv=cloth(np.vstack([old,R0[ol:]]),R0[:,1]);cv[ol:FT]=-1
def split(ix,more=0):                                              # feet, rest, face; what the outfit covers is left out
    t=np.asarray(ix).reshape(-1,3).astype(int);r=reg[t].min(1);y=R0[t].mean(1)[:,1];hid=(cv[t]>.007).all(1);low=(r==2)&(y<.125+more)&(~hid|(cv[t]<=.007+more).any(1)&(more>0));face=np.isin(r,(0,3,6,7))   # more: the full foot goes this much higher under the hem, so no gap shows under the light leggings
    feet=(r==8)|low;return [t[feet&(~hid|low|(r==8))].ravel(),t[~feet&~face&~hid].ravel(),t[face&~hid].ravel()]
sh=[str(x) for x in W['sh']];BS=[(s,W['SP'][i],W['SN'][i]) for i,s in enumerate(sh)];hs=[str(x) for x in H['sh']];HS=[(s,H['SP'][i],H['SN'][i]) for i,s in enumerate(hs)];huv=(H['UV']-[2.0695,.0745])/.895;eu=(W['eu']-[.4932,.4985])/.36720+.5
one=lambda n:(np.tile([head,0,0,0],(n,1)),np.tile([1.,0,0,0],(n,1)));img=lambda n,s=None:(lambda i:i if s in(None,i.width) else i.resize((s,s),Image.LANCZOS))(Image.open(f'{out}/{n}.png'))
def eyes(K,ei,li,fine,s=''):
    t=mesh(K,'Eyes'+s,'face','Eyes',W['ep'],W['en'],eu,np.c_[W['ej'],np.zeros((len(eu),3),int)],one(len(eu))[1],[ei]);z=np.zeros_like(W['lp']);return t+mesh(K,'Lashes'+s,'face','Lashes',W['lp'],W['ln'],W['lu'],*one(len(W['lp'])),[li],[(k,W['lb'][i],z) for i,k in enumerate(('blink_l','blink_r'))],fine)
def clothes(K,f,fine,s='',only='',slot='rest'):
    g,acc,_=glb(f);t=0
    for m in g['meshes']:
        if m['name']!=only:continue
        p=m['primitives'][0];a=p['attributes'];names=m['extras']['targetNames'];P,N=acc(a['POSITION']),acc(a['NORMAL'])
        if slot=='legs':P=P-N*(.004*np.clip((P[:,1]-.994)/.012,0,1))[:,None]   # the fine leggings go 4 mm in where the (coarser) top of Lite covers them: no dark dot through it
        t+=mesh(K,m['name']+s,slot,m['name'],P,N,acc(a['TEXCOORD_0']),acc(a['JOINTS_0']).astype(int),acc(a['WEIGHTS_0']),[acc(p['indices']).ravel().astype(int)],[(n,acc(q['POSITION']),acc(q['NORMAL'])) for n,q in zip(names,p['targets'])],fine)
    return t
def atlas(ix,size=4096,pad=12):                                    # a part gets a picture of its own: its islands cut out of the big one, not scaled
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components as cc
    t=np.asarray(ix).reshape(-1,3);uv=W['UV'];e=np.vstack([t[:,:2],t[:,1:]]);_,l=cc(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(uv),)*2));L=np.unique(l[np.unique(t)]);R=[]
    for c in L:
        u=np.nonzero(l==c)[0];a=np.floor(uv[u].min(0)*size/8).astype(int)*8-pad//4*4;b=np.ceil(uv[u].max(0)*size/8).astype(int)*8+pad//4*4;R.append([*np.maximum(a,0),*np.minimum(b,size),[u]])
    go=True
    while go:                                                      # islands that lie over each other share one piece
        go=False
        for i in range(len(R)):
            for j in range(i+1,len(R)):
                a,b=R[i],R[j]
                if a[0]<b[2] and b[0]<a[2] and a[1]<b[3] and b[1]<a[3]:R[i]=[min(a[0],b[0]),min(a[1],b[1]),max(a[2],b[2]),max(a[3],b[3]),a[4]+b[4]];R.pop(j);go=True;break
            if go:break
    R.sort(key=lambda r:r[1]-r[3]);best=None
    for w in range(512,4097,128):
        x=y=h=0;P=[]
        for r in R:
            a,b=r[2]-r[0],r[3]-r[1]
            if a>w:break
            if x+a>w:x=0;y+=h;h=0
            P.append((x,y));x+=a;h=max(h,b)
        else:
            s=max(w,-(-(y+h)//128)*128)
            if best is None or s<best[0]:best=(s,P)
    s,P=best;new=uv.copy();pic={}
    for r,(x,y) in zip(R,P):
        for u in r[4]:new[u]=(uv[u]*size-[r[0],r[1]]+[x,y])/s
    for n,z in(('skin',4096),('orm',2048),('normal',4096)):
        f=z/size;i=img(n).convert('RGB');o=Image.new('RGB',(int(s*f),)*2,{'skin':(223,172,139),'orm':(255,155,0),'normal':(128,128,255)}[n])
        for r,(x,y) in zip(R,P):o.paste(i.crop([int(v*f) for v in r[:4]]),(int(x*f),int(y*f)))
        pic[n]=o
    return new,pic
def skin(K,s,pics,q=(96,94,95)):
    for (n,kind),k in zip((('skin','colour'),('orm','grey'),('normal','plain')),q):K.picture(n+s,pics[n],kind,k)
rep={};D=room+'/data';os.makedirs(D,exist_ok=True)
def done(k,K,t):
    f=f'{D}/{k}.bin';n=K.save(f);rep[k]={'file':f'./data/{k}.bin','bytes':n,'hash':hashlib.sha256(open(f,'rb').read()).hexdigest(),'triangles':t};print(k,'triangles',t,'MB %.2f'%(n/1e6),'pictures KB',{a:b[1]//1000 for a,b in K.h['pictures'].items()},'points',sum(m['points'] for m in K.h['meshes']),'shape entries',sum(s[1][1] for m in K.h['meshes'] for s in m['shapes']),flush=True)
def lite():
    K=Pack();g,acc,_=glb(MASTER+'woman_phone.glb');nb=len(g['skins'][0]['joints']);K.h['bones']=[[n['name'],n['translation'],n['rotation'],n.get('children',[])] for n in g['nodes'][:nb]];K.h['bind']=[round(float(v),9) for v in acc(g['skins'][0]['inverseBindMatrices']).ravel()];K.h['clips']={}
    for a in g['animations']:
        if 'HalfSit' in a['name']:continue
        o={}
        for c in a['channels']:
            if c['target']['node']<nb and c['target']['path']!='weights':o.setdefault(K.h['bones'][c['target']['node']][0],{})[{'rotation':'quaternion','translation':'position'}[c['target']['path']]]=[round(float(v),8) for v in acc(a['samplers'][c['sampler']]['output'])[0]]
        K.h['clips'][a['name']]=o
    # the hands are in Lite with every triangle and picture of the master: one file less, and round knuckles
    K.h['drivers']=json.load(open(MASTER+'drivers.json'));G=split(lod['body']);t=mesh(K,'Body','body','Skin',R0,W['n0'],W['UV'],W['J'],W['W'],G,BS,3)+mesh(K,'Hands','hands','Hands',H['P'],H['n'],huv,H['J'],H['W'],[H['IX']],HS)+eyes(K,np.array(lod['eyes']),np.array(lod['lash']),3)+clothes(K,MASTER+'outfit_basic_phone.glb',3,only='TankTop')+clothes(K,MASTER+'outfit_basic.glb',1,only='Leggings',slot='legs')   # the leggings are in Lite with every triangle of the master, for Lite and Full: small even triangles, a round outline
    skin(K,'',{'skin':img('skin',2048),'orm':img('orm',1024),'normal':img('normal',2048)},(92,90,90));K.picture('eye',img('eye',512),'colour',86);K.picture('lash',img('lash',512),'alpha');skin(K,'_hands',{n:img('hands_'+n) for n in('skin','orm','normal')});done('lite',K,t)
F=split(W['IX'],.02)
def part(k,i):
    K=Pack();uv,pic=atlas(F[i]);t=mesh(K,{'face':'Face+','feet':'Feet+'}[k],k,'Skin',R0,W['n0'],uv,W['J'],W['W'],[F[i]],BS,3 if k=='feet' else 1);skin(K,'',pic,*([(87,83,81)] if k=='feet' else []))   # the feet a little tighter: Full may not grow
    if k=='face':t+=eyes(K,W['ei'],W['li'],1,'+');K.picture('eye',img('eye'),'colour',92);K.picture('lash',img('lash'),'alpha')
    print(k,'picture',pic['skin'].size);done(k,K,t)
def rest():
    K=Pack();t=mesh(K,'Body+','rest','Skin',R0,W['n0'],W['UV'],W['J'],W['W'],[F[1]],BS)+clothes(K,MASTER+'outfit_basic.glb',1,'+','TankTop')
    keep=np.zeros((512,512),bool);c=(W['UV'][F[1].reshape(-1,3)]*512);a=np.clip(np.floor(c.min(1)).astype(int)-2,0,511);b=np.clip(np.ceil(c.max(1)).astype(int)+3,0,512)
    for (x,y),(p,q) in zip(a,b):keep[y:q,x:p]=1
    pic={}                                                         # where only the face, the feet or covered skin would look, the picture is plain: that costs nothing
    for n,col in(('skin',(223,172,139)),('orm',(255,155,0)),('normal',(128,128,255))):
        i=img(n).convert('RGB');pic[n]=Image.composite(i,Image.new('RGB',i.size,col),Image.fromarray((keep*255).astype('u1')).resize(i.size,Image.NEAREST))
    skin(K,'',pic);done('rest',K,t)
def swim():                                                        # the sports swimsuit: the two pieces, and the skin that the basic outfit covers. Loaded only when it is chosen
    Z=dict(np.load(out+'/swim.npz'));K=Pack();c=Z['cv'];T=W['IX'].reshape(-1,3).astype(int);key=lambda a:{tuple(x) for x in np.asarray(a).reshape(-1,3).tolist()};used=key(F[0])|key(F[2]);hid=(c[T]>.007).all(1);rest_=np.array([tuple(t) not in used for t in T.tolist()])&~hid;r=reg[T].min(1)
    low=T[np.array([tuple(t) in key_f for t in T.tolist()])] if (key_f:=key(F[0])) else T[:0];low=low[reg[low].min(1)!=8];L=np.array(lod['body']).reshape(-1,3).astype(int);foot=np.vstack([low,L[reg[L].min(1)==8]]);body=T[rest_];
    # where the light head skips a point of the neck line a tiny hole would stay: the few dots of skin are filled in
    g_=np.unique((R0/2e-6).round().astype('i8'),axis=0,return_inverse=True)[1].ravel();at={};[at.setdefault(int(k_),i) for i,k_ in enumerate(g_)]
    def rim(t):q=g_[t];e=np.sort(np.vstack([q[:,[0,1]],q[:,[1,2]],q[:,[2,0]]]),1);u,c_=np.unique(e,axis=0,return_counts=True);return {tuple(x) for x in u[c_==1].tolist()}
    fc=lambda t:np.isin(reg[t].min(1),(0,3,6,7));D_=[e for e in rim(L[fc(L)])^rim(T[~fc(T)]) if R0[at[e[0]],1]>1.44 and abs(R0[at[e[0]],0])<.12 and R0[at[e[0]],1]<1.5];nx={}
    for x,y in D_:nx.setdefault(x,[]).append(y);nx.setdefault(y,[]).append(x)
    fill=[]
    while nx:
        k_=next(iter(nx));loop=[k_]
        while True:
            z=[q for q in nx[loop[-1]] if q not in loop]
            if not z:break
            loop.append(z[0])
        for q in loop:nx.pop(q)
        for i in range(1,len(loop)-1):
            t_=[at[loop[0]],at[loop[i]],at[loop[i+1]]];n_=np.cross(R0[t_[1]]-R0[t_[0]],R0[t_[2]]-R0[t_[0]]);fill.append(t_ if n_@W['n0'][t_[0]]>0 else t_[::-1])
    print('neck line filled',len(fill),'from',len(D_),'edges');body=np.vstack([body,np.array(fill,int).reshape(-1,3)]);print('skin above the neck line that the outfit covered',int((np.isin(reg[body].min(1),(0,3,6,7))).sum()))
    t=mesh(K,'BodySwim','body','Skin',R0,W['n0'],W['UV'],W['J'],W['W'],[foot.ravel(),body.ravel(),np.zeros(0,'u4')],BS,1)
    for n in Z['names']:n=str(n);t+=mesh(K,n,'swim',n,*[Z[n+'_'+k].astype('f8') for k in('P','N','UV')],Z[n+'_J'].astype(int),Z[n+'_W'].astype('f8'),[Z[n+'_IX'].astype(int)],[(str(k),Z[n+'_SP'][i].astype('f8'),Z[n+'_SN'][i].astype('f8')) for i,k in enumerate(Z['ks'])],3)
    # the picture outside her pieces is filled with the nearest skin: the old dark gaps between the pieces made tiny dark dots along their edges
    from scipy import ndimage;from PIL import ImageDraw
    pic={};tu=W['UV'][np.vstack([foot,body])]
    for n in('skin','orm','normal'):
        i=img(n).convert('RGB');w_,h_=i.size;k_=Image.new('1',(w_,h_));d_=ImageDraw.Draw(k_)
        for q in (tu*(w_,h_)-.5).tolist():d_.polygon([tuple(x) for x in q],fill=1,outline=1)
        m_=ndimage.binary_erosion(np.asarray(k_),np.ones((3,3)),iterations=2 if w_>3000 else 1);ix=ndimage.distance_transform_edt(~m_,return_distances=False,return_indices=True);pic[n]=Image.fromarray(np.asarray(i)[ix[0],ix[1]]);del ix
    skin(K,'',pic);done('swim',K,t)
def hair():
    K=Pack();g,acc,pic=glb(MASTER+'hair_bun.glb');t=0
    for m in g['meshes']:
        p=m['primitives'][0];a=p['attributes'];mt=g['materials'][p['material']];t+=mesh(K,m['name'],'hair',mt['name'],*[acc(a[k]) for k in('POSITION','NORMAL','TEXCOORD_0')],acc(a['JOINTS_0']).astype(int),acc(a['WEIGHTS_0']),[acc(p['indices']).ravel().astype(int)],col=acc(a['COLOR_0']) if 'COLOR_0' in a else None,extra={'look':{'blend':mt.get('alphaMode')=='BLEND','rough':mt['pbrMetallicRoughness']['roughnessFactor'],'picture':g['images'][g['textures'][mt['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]['name']}})
    for i,q in enumerate(g['images']):
        im=pic(i);K.picture(q['name'],im,'colour',90) if im.mode=='RGB' else K.picture_a(q['name'],im)
    done('hair',K,t)
def picture_a(s,name,im):f=io.BytesIO();im.save(f,'WEBP',quality=88,alpha_quality=100,exact=True,method=6);b=f.getvalue();s.h['pictures'][name]=[s.put(b),len(b),'image/webp']
Pack.picture_a=picture_a
ALLF={'lite':lite,'face':lambda:part('face',2),'feet':lambda:part('feet',0),'rest':rest,'hair':hair,'swim':swim};only=sys.argv[4:]   # names after the third argument: only these are made again
if only:rep.update({k:v for k,v in json.loads(open(room+'/files.js').read().split('export default ')[1].rstrip().rstrip(';')).items() if k in ALLF})
for k,f in ALLF.items():
    if not only or k in only:f()
open(room+'/files.js','w').write('// made by tools/master/room/pack_room.py: what can be loaded, how big it is, and the mark by which the phone knows a kept copy\nexport default '+json.dumps(rep,indent=1)+';\n')
