# python pack.py <captured folder> <work folder> pictures|lodin|glb : the pictures, the input for lod.mjs, and the GLB files
import json,os,sys,struct,io,numpy as np
from PIL import Image
from scipy import ndimage
cap,out,what=sys.argv[1:4];meta=json.load(open(cap+'/meta.json'));Wk=np.load(out+'/work.npz');wj=json.load(open(out+'/work.json'));S=meta['size'];SEG={k:slice(int(a),int(b)) for k,a,b in Wk['seg']};PATCH={'nail':(3240,90,64),'mouth':(3400,90,64),'lid':(2850,70,256)}
raw=lambda k,n:np.fromfile(f'{cap}/pic.{k}.raw','u1').reshape(n,n,4)
enc=lambda c:np.where(c<.0031308,c*12.92,1.055*np.maximum(c,0)**(1/2.4)-.055);dec=lambda c:np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4);sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def spread(a,m):                                                 # the colour goes on past the edge of each piece, so no seam shows
    i=ndimage.distance_transform_edt(~m,return_distances=False,return_indices=True);return a[i[0],i[1]]
if what=='pictures':
    a=raw('skin',S);m=a[...,3]>0;rgb=a[...,:3].astype('f4')/255;b=raw('brow',S)[...,:1].astype('f4')/255;rgb=rgb*(1-b)+enc(np.array(meta['brow'],'f4'))*b;rgb=spread(rgb,m)
    x,y,w=PATCH['nail'];rgb[y-8:y+w+8,x-8:x+w+8]=enc(np.array(meta['nail']));x,y,w=PATCH['mouth'];rgb[y-8:y+w+8,x-8:x+w+8]=enc(np.array([.05,.012,.012]))
    # the closed lid: plain skin, the lashes on a soft downward curve, as the game paints it
    x,y,w=PATCH['lid'];base=np.array(meta['lid']);g=(np.arange(w)+.5)/w;dx=((g-.5)*.05)[None,:];dy=((.5-g)*.05)[:,None]
    q=dy+.0061-23*dx*dx;top=.0016-17*dx*dx-dy;k=((1-sm(.0001,.0011,q))*(1-.6*sm(.004,.013,-dx)))[...,None];c=base*(1+(np.array([.24,.15,.11])-1)*k);k=sm(-.0005,.004,top)[...,None];c=c*(np.array([.97,.95,.96])*(1-k)+np.array([1.08,1.09,1.12])*k)*(.88+.12*sm(.0005,.005,q))[...,None];rgb[y:y+w,x:x+w]=enc(c)
    im=Image.fromarray((np.clip(rgb,0,1)*255+.5).astype('u1'));im.save(out+'/skin.png',compress_level=1)
    r=raw('rough',S//2);m=r[...,3]>0;ro=r[...,0]/255*(1-.35*r[...,1]/255);o=np.stack([np.ones_like(ro),ro,np.zeros_like(ro)],-1);o=spread(o,m);x,y,w=[v//2 for v in PATCH['nail']];o[y-4:y+w+4,x-4:x+w+4,1]=.3;x,y,w=[v//2 for v in PATCH['lid']];o[y:y+w,x:x+w,1]=.75;Image.fromarray((o*255+.5).astype('u1')).save(out+'/orm.png',compress_level=1)
    n,q=meta['normal'][:2];d=Image.fromarray(np.fromfile(cap+'/pic.normal.raw','u1').reshape(n,n,4)[...,:3]).resize((S,S),Image.BICUBIC);f=np.fromfile(cap+'/pic.faceN.raw','u1').reshape(q,q,4)[...,:3];e=int(S*.375);f=np.asarray(Image.fromarray(f).resize((e,e),Image.BICUBIC)).astype('f4')/127.5-1;f[...,2]=np.sqrt(np.maximum(.05,1-f[...,0]**2-f[...,1]**2));d=np.asarray(d).astype('f4')/127.5-1;d=d.copy();d[:e,:e]=f
    for k in PATCH: x,y,w=PATCH[k];d[y-8:y+w+8,x-8:x+w+8]=[0,0,1]
    d/=np.linalg.norm(d,axis=-1,keepdims=True);Image.fromarray(((d+1)*127.5+.5).astype('u1')).save(out+'/normal.png',compress_level=1)
    a=raw('eye',1024);Image.fromarray(spread(a[...,:3],a[...,3]>0)).save(out+'/eye.png');a=raw('lash',1024).copy();m=a[...,3]>40;a[...,:3]=spread(a[...,:3],m);Image.fromarray(a).save(out+'/lash.png')
    print('pictures done')
Hd=np.load(out+'/hands.npz');bone=[b[0] for b in wj['bones']];R0,J,W=Wk['R0'],Wk['J'],Wk['W']
if what=='lodin':
    reg=np.full(len(R0),2,'u1');hand=np.zeros(len(R0))
    for i,b in enumerate(bone):
        if b.startswith(('hand','index','middle','ring','pinky','thumb')): hand+=(W*(J==i)).sum(1)
    reg[(R0[:,1]>1.475)&(abs(R0[:,0])<.13)]=0;reg[hand>.5]=1
    for i,k in enumerate(('ear','toe','nail','lid','mouth')): reg[SEG[k]]=3+i
    if 'foot_from' in Wk:reg[int(Wk['foot_from']):]=8                # the new feet (feet.py)
    lk=np.zeros(len(R0),'u1');lk[Hd['body_ring']]=1;nh=len(Hd['P'])//2;hl=np.zeros(nh,'u1');hl[Hd['ring'][Hd['ring']<nh]]=1   # the ring at the wrist stays point for point; the left hand is thinned as the right one
    for k,a,t in(('block',lk,'u1'),('hp',Hd['P'][:nh],'f4'),('hn',Hd['n'][:nh],'f4'),('hu',Hd['UV'][:nh],'f4'),('hi',Hd['IX'][:len(Hd['IX'])//2],'u4'),('hlock',hl,'u1'),('bp',R0,'f4'),('bn',Wk['n0'],'f4'),('bu',Wk['UV'],'f4'),('bi',Wk['IX'],'u4'),('breg',reg,'u1'),('ep',Wk['ep'],'f4'),('en',Wk['en'],'f4'),('eu',Wk['eu'],'f4'),('ei',Wk['ei'],'u4'),('lp',Wk['lp'],'f4'),('ln',Wk['ln'],'f4'),('lu',Wk['lu'],'f4'),('li',Wk['li'],'u4')): a.astype(t).tofile(f'{out}/{k}.raw')
class Glb:
    def __init__(s):s.b=bytearray();s.g={'asset':{'version':'2.0','generator':'namma-ooru tools/master'},'scene':0,'scenes':[],'nodes':[],'meshes':[],'skins':[],'materials':[],'textures':[],'images':[],'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':33071,'wrapT':33071}],'accessors':[],'bufferViews':[],'animations':[]}
    def view(s,d,target=None):
        while len(s.b)%4:s.b.append(0)
        v={'buffer':0,'byteOffset':len(s.b),'byteLength':len(d)};s.b+=d
        if target:v['target']=target
        s.g['bufferViews'].append(v);return len(s.g['bufferViews'])-1
    def acc(s,a,kind,mm=False,target=None):
        ct={'float32':5126,'uint32':5125,'uint16':5123,'uint8':5121}[a.dtype.name];q={'bufferView':s.view(a.tobytes(),target),'componentType':ct,'count':len(a),'type':kind}
        if mm:q['min']=np.atleast_1d(a.min(0)).tolist();q['max']=np.atleast_1d(a.max(0)).tolist()
        s.g['accessors'].append(q);return len(s.g['accessors'])-1
    def few(s,a,eps,mm):                                         # only the points that move (sparse)
        a=a.astype('f4');i=np.nonzero(np.abs(a).max(1)>eps)[0];q={'componentType':5126,'count':len(a),'type':'VEC3'};k=a[i] if len(i) else a[:0]
        if len(i): q['sparse']={'count':len(i),'indices':{'bufferView':s.view(i.astype('u4').tobytes()),'componentType':5125},'values':{'bufferView':s.view(k.tobytes())}}
        else: q['sparse']={'count':1,'indices':{'bufferView':s.view(np.zeros(1,'u4').tobytes()),'componentType':5125},'values':{'bufferView':s.view(np.zeros(3,'f4').tobytes())}}
        if mm: z=np.vstack([k,np.zeros((1,3),'f4')]);q['min']=z.min(0).tolist();q['max']=z.max(0).tolist()
        s.g['accessors'].append(q);return len(s.g['accessors'])-1
    def tex(s,im,name,jpg=True):
        f=io.BytesIO();im.save(f,'JPEG',quality=94,subsampling=0) if jpg else im.save(f,'PNG',optimize=True);s.g['images'].append({'bufferView':s.view(f.getvalue()),'mimeType':'image/jpeg' if jpg else 'image/png','name':name});s.g['textures'].append({'source':len(s.g['images'])-1,'sampler':0});return{'index':len(s.g['textures'])-1}
    def save(s,f):
        for k in list(s.g):
            if s.g[k]==[]:del s.g[k]
        s.g['buffers']=[{'byteLength':len(s.b)}];j=json.dumps(s.g,separators=(',',':')).encode();j+=b' '*(-len(j)%4);b=bytes(s.b)+b'\0'*(-len(s.b)%4);open(f,'wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(b))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(b),0x004E4942)+b)
def quat(M):
    from scipy.spatial.transform import Rotation as Q
    return Q.from_matrix(M[...,:3,:3]).as_quat()
par=[b[1] for b in wj['bones']];N=Wk['N']
local=lambda M:np.array([M[i] if par[i]<0 else np.linalg.inv(M[par[i]])@M[i] for i in range(len(par))])
def skeleton(G,extra):
    l=local(N);q=quat(l);r=l[:,:3,3];q/=np.linalg.norm(q,axis=1,keepdims=True)
    for i,b in enumerate(bone):
        n={'name':b,'translation':[float(np.float32(v)) for v in r[i]],'rotation':[float(np.float32(v)) for v in q[i]]};c=[k for k,p in enumerate(par) if p==i]
        if c:n['children']=c
        G.g['nodes'].append(n)
    inv=np.linalg.inv(N).transpose(0,2,1).reshape(-1,16).astype('f4');inv[:,[3,7,11]]=0;inv[:,15]=1;G.g['skins'].append({'name':'Woman','inverseBindMatrices':G.acc(inv,'MAT4'),'joints':list(range(len(bone))),'skeleton':0})
    G.g['nodes'].append({'name':'Woman','children':[0]});G.g['scenes'].append({'name':'Woman','nodes':[len(bone)],'extras':extra})
def mesh(G,name,p,n,uv,j,w,ix,mat,shapes,weights=None):
    u=np.unique(ix);m=np.full(len(p),-1);m[u]=np.arange(len(u));f=lambda a,t='f4':np.ascontiguousarray(a[u].astype(t));A={'POSITION':G.acc(f(p),'VEC3',True,34962),'NORMAL':G.acc(f(n/np.linalg.norm(n,axis=1,keepdims=True)),'VEC3',False,34962),'TEXCOORD_0':G.acc(f(uv),'VEC2',False,34962),'JOINTS_0':G.acc(f(j,'u1'),'VEC4',False,34962),'WEIGHTS_0':G.acc(f(w),'VEC4',False,34962)}
    P={'attributes':A,'indices':G.acc(m[ix].astype('u4' if len(u)>65535 else 'u2'),'SCALAR',False,34963),'material':mat};M={'name':name,'primitives':[P]}
    if shapes:P['targets']=[{'POSITION':G.few(a[u],1e-7,True),'NORMAL':G.few(b[u],1e-4,False)} for _,a,b in shapes];M['weights']=[0]*len(shapes);M['extras']={'targetNames':[s[0] for s in shapes]}
    G.g['meshes'].append(M);G.g['nodes'].append({'name':name,'mesh':len(G.g['meshes'])-1,'skin':0});k=len(G.g['nodes'])-1;G.g['nodes'][len(bone)]['children'].append(k);return k,len(ix)//3,len(u)
def skinmat(G,sizes):
    o=lambda n,s,jpg=True:G.tex(Image.open(f'{out}/{n}.png').resize((s,s),Image.LANCZOS) if s!=Image.open(f'{out}/{n}.png').width else Image.open(f'{out}/{n}.png'),n,jpg);m={'name':'Skin','pbrMetallicRoughness':{'baseColorTexture':o('skin',sizes[0]),'metallicFactor':0,'roughnessFactor':1}}
    if sizes[1]:m['pbrMetallicRoughness']['metallicRoughnessTexture']=o('orm',sizes[1])
    else:m['pbrMetallicRoughness']['roughnessFactor']=.6
    if sizes[2]:m['normalTexture']=o('normal',sizes[2])
    G.g['materials']+=[m,{'name':'Eyes','pbrMetallicRoughness':{'baseColorTexture':o('eye',sizes[3]),'metallicFactor':0,'roughnessFactor':.12}}]
    if sizes[4]:G.g['materials'].append({'name':'Lashes','alphaMode':'BLEND','doubleSided':True,'pbrMetallicRoughness':{'baseColorTexture':o('lash',sizes[4],False),'metallicFactor':0,'roughnessFactor':.9}})
def handmat(G,z):                                                # the picture of the hands: one for both
    o=lambda n:G.tex((lambda i:i if i.width==z else i.resize((z,z),Image.LANCZOS))(Image.open(f'{out}/{n}.png')),n);m={'name':'Hands','pbrMetallicRoughness':{'baseColorTexture':o('hands_skin'),'metallicFactor':0,'roughnessFactor':1 if z>200 else .6}}
    if z>200:m['pbrMetallicRoughness']['metallicRoughnessTexture']=o('hands_orm');m['normalTexture']=o('hands_normal')
    G.g['materials'].append(m);return len(G.g['materials'])-1
HEM=.098                                                         # the hem of the leggings, metres above the floor as she stands: level all round
def cloth(old,low):                                                 # how far inside the top and the leggings each point of the skin lies
    x,y,z=abs(R0[:,0]),R0[:,1],R0[:,2];f=sm(-.128,-.102,z);dn=.07*(1-f)+.1*f;q=(1.45-y)/dn;le=np.hypot(x/.08,q);nk=np.where(q<0,x-.08,(le-1)*le/np.maximum(.001,np.hypot(x/.0064,q/dn)))   # the neckline: half an ellipse in front, a flatter one at the back, straight over the shoulder where they meet, on the skin as it is now
    ax,y=abs(old[:,0]),old[:,1];xo=.15+.05*np.clip((1.44-y)/.14,0,1);top=np.minimum(nk,np.minimum(xo-ax,1.56-y));top=np.where(y<1.19,.5,np.maximum(top,(1.24-y)*8));tank=np.minimum(top,y-1.035);leg=np.minimum(np.where(ax<.32,1,-1)*.5,np.minimum(1.062-y,low-HEM))
    return tank,leg
FT=int(Wk['foot_from']) if 'foot_from' in Wk else len(R0);len_=0
def worn(a):                                                     # the skin as the game wore it, and after it the points that were added later (wrists, feet), at rest
    global len_;len_=len(a);return np.vstack([a,R0[len_:]])
if what=='glb':
    drv=json.load(open(out+'/drivers.json'));lod=json.load(open(out+'/lod.json'));sh=list(Wk['sh']);SP,SN=Wk['SP'],Wk['SN'];eu=(Wk['eu']-[.4932,.4985])/.36720+.5;head=int(Wk['head']);one=lambda n:(np.tile([head,0,0,0],(n,1)),np.tile([1,0,0,0],(n,1)))
    keep={'woman_master':sh,'woman_phone':sh,'woman_middle':[s for s in sh if not s.startswith(('blink'))],'woman_far':['size_slim','size_big']+[s for s in sh if s.startswith(('fix_hip_bend80','fix_hip_bend120','fix_hip_open','fix_seat','fix_knee','fix_arm_front90','fix_arm_side135','fix_arm_front135','fix_arm_up180'))]};pics={'woman_master':(S,2048,S,1024,1024),'woman_phone':(2048,1024,1024,512,512),'woman_middle':(1024,512,512,256,256),'woman_far':(512,0,0,128,0)};rep={};hz={'woman_master':2048,'woman_phone':1024,'woman_middle':512,'woman_far':128};hs=[str(k) for k in Hd['sh']]
    old=np.fromfile(cap+'/rest1.raw','f4').reshape(-1,3).astype('f8');old=worn(old);cv=np.maximum(*cloth(old,R0[:,1]));cv[len_:FT]=-1
    for f in [f for f in keep if f in os.environ.get('ONLY',f).split()]:
        L=lod.get(f.split('_')[1]) or {'body':Wk['IX'],'eyes':Wk['ei'],'lash':Wk['li'],'hands':Hd['IX']};G=Glb();skeleton(G,{'drivers':drv,'licence':'CC0: made from Universal Base Characters by Quaternius; hands and feet from the Blender Studio Human Base Meshes (CC0)'});skinmat(G,pics[f]);sel=[(s,SP[i],SN[i]) for i,s in enumerate(sh) if s in keep[f]]
        bt=np.array(L['body'],'u4').reshape(-1,3);under=(cv[bt]>.007).all(1);bt=np.vstack([bt[~under],bt[under]])   # the skin that the basic outfit always covers comes last
        a=mesh(G,'Body',R0,Wk['n0'],Wk['UV'],J,W,bt.ravel(),0,sel);G.g['meshes'][-1]['extras']['covered_from']=int((~under).sum()*3);e=mesh(G,'Eyes',Wk['ep'],Wk['en'],eu,np.c_[Wk['ej'],np.zeros((len(eu),3),int)],one(len(eu))[1],np.array(L['eyes'],'u4'),1,[]);t=a[1]+e[1];v=a[2]+e[2]
        if len(L['lash']):l=mesh(G,'Lashes',Wk['lp'],Wk['ln'],Wk['lu'],*one(len(Wk['lp'])),np.array(L['lash'],'u4'),2,[(k,Wk['lb'][i],np.zeros_like(Wk['lp'])) for i,k in enumerate(('blink_l','blink_r')) if k in keep[f]]);t+=l[1];v+=l[2]
        hk=[k for k in hs if k in keep[f] or (f!='woman_far' and k not in sh)];h_=mesh(G,'Hands',Hd['P'],Hd['n'],(Hd['UV']-[2.0695,.0745])/.895,Hd['J'],Hd['W'],np.array(L['hands'],'u4'),handmat(G,hz[f]),[(k,Hd['SP'][hs.index(k)],Hd['SN'][hs.index(k)]) for k in hk]);t+=h_[1];v+=h_[2]
        # the approved poses, one picture each, with the strength of every shape
        tm=G.acc(np.array([0,1],'f4'),'SCALAR',True)
        for i,s in enumerate(Wk['st']):
            l=local(Wk['L'][i]);q=quat(l).astype('f4');q/=np.linalg.norm(q,axis=1,keepdims=True);an={'name':'Pose_'+{'stand':'Stand','half':'HalfSit','sit':'Sit'}[s[:-1]]+{'0':'_slim','1':'','3':'_big'}[s[-1]],'channels':[],'samplers':[]}
            def ch(node,path,val,kind):an['samplers'].append({'input':tm,'output':G.acc(np.ascontiguousarray(val),kind),'interpolation':'LINEAR'});an['channels'].append({'sampler':len(an['samplers'])-1,'target':{'node':node,'path':path}})
            for b in range(len(bone)):ch(b,'rotation',np.stack([q[b]]*2),'VEC4')
            rl=local(N);mv=[b for b in range(len(bone)) if b>1 and np.abs(l[b,:3,3]-rl[b,:3,3]).max()>1e-4 and bone[b].startswith('foot')]
            for b in(0,1,*mv):ch(b,'translation',np.stack([l[b,:3,3].astype('f4')]*2),'VEC3')
            ch(a[0],'weights',np.tile(np.array([wj['weights'][s][k[0]] for k in sel],'f4'),2),'SCALAR');ch(h_[0],'weights',np.tile(np.array([wj['weights'][s].get(k,0) for k in hk],'f4'),2),'SCALAR');G.g['animations'].append(an)
        G.save(f'{out}/{f}.glb');rep[f]=[t,v,len(G.b)/1e6,len(sel)];print(f,'triangles',t,'points',v,'shapes',len(sel),'MB %.1f'%(len(G.b)/1e6))
    json.dump(rep,open(out+'/report.json','w'))
def knife(V,T,f):                                                # keeps the side where f>0, cutting the triangles on the line
    c={};X=[V];n=[len(V)];o_=[]
    def edge(a,b):
        k=(min(a,b),max(a,b))
        if k not in c:a,b=k;t=f[a]/(f[a]-f[b]);X.append((V[a]*(1-t)+V[b]*t)[None]);c[k]=n[0];n[0]+=1
        return c[k]
    for t in T:
        s=f[t]>0
        if s.all():o_.append(t);continue
        if not s.any():continue
        o=[]
        for i in range(3):
            a,b=t[i],t[(i+1)%3]
            if f[a]>0:o.append(a)
            if (f[a]>0)!=(f[b]>0):o.append(edge(a,b))
        for i in range(1,len(o)-1):o_.append([o[0],o[i],o[i+1]])
    return np.vstack(X),np.array(o_,'u4')
def small(p,n,uv,j,w,ix,extra=()):
    u=np.unique(ix);m=np.full(len(p),-1);m[u]=np.arange(len(u));return[a[u] for a in(p,n,uv,j,w)]+[m[ix]]+[a[u] for a in extra]
if what=='extras':
    drv=json.load(open(out+'/drivers.json'));sh=list(Wk['sh']);SP,SN=Wk['SP'],Wk['SN'];st=list(Wk['st']).index('stand1');NI=np.linalg.inv(N);M=np.einsum('iab,ibc->iac',Wk['L'][st],NI);rf=lambda k,t='f4':np.fromfile(f'{cap}/{k}.raw',t)
    # hair, a file of its own on the same bones: the shine that the game computes along each hair is not in it
    G=Glb();skeleton(G,{'use':'join to the bones of the same name'});tri=0;ID_HEAD=int(Wk['head'])
    for k,h in enumerate(meta['hair']):
        g=lambda n,c:rf(f'hair{k}.{n}').reshape(-1,c);p,n,uv,j,w=g('p',3).astype('f8'),g('n',3).astype('f8'),g('uv',2),g('j',4).astype(int),g('w',4);ix=rf(f'hair{k}.ix','u4').astype(int);w=w/w.sum(1,keepdims=True);j=np.where(w>0,j,0);A=np.einsum('nk,nkab->nab',w,M[j]);B=np.linalg.inv(A);p=np.einsum('nab,nb->na',B[:,:3,:3],p+[0,float(Wk['lift']),0]-A[:,:3,3]);n=np.einsum('nab,nb->na',np.linalg.inv(A[:,:3,:3]),n);n/=np.linalg.norm(n,axis=1,keepdims=True)
        pic=rf(f'hair{k}.pic','u1').reshape(h['w'],h['w'],4)[...,:3]/255.;col=np.array(h['color']);H=g('h',2) if h['nh'] else None;c4=np.ones((len(p),4),'f4')
        if h['flipY']: uv=np.c_[uv[:,0],1-uv[:,1]]
        t=ix.reshape(-1,3)
        if h['alpha']:                                           # drawn on the skin: lifted a hair's breadth off it
            m3=np.array(h['uv']).reshape(3,3).T;uv=(np.c_[uv,np.ones(len(uv))]@m3.T)[:,:2];p=p+n*.00018;rgb=np.broadcast_to(enc(col),pic.shape);a=pic[...,1]*h['opacity'];inside=((uv[t]>-.001)&(uv[t]<1.001)).all((1,2));t=t[inside];jpg=False;mode='BLEND'
        else:
            pic=dec(pic)
            f=lambda q:col*((.12+1.5*q[...,1:2]**2)*(.45+.85*q[...,:1]))*(np.array([1.1,.98,.9])*(1-q[...,2:3])+np.array([.97,1,1.03])*q[...,2:3])
            if h['card']: q=np.stack([np.full(pic.shape[:2],.5),.2+.62*pic[...,0]/np.maximum(pic[...,1],.03),np.full(pic.shape[:2],.6)],-1);rgb=enc(np.clip(f(q),0,1));a=np.minimum(1,pic[...,1]*1.15);mode='BLEND';t=t[(H[t][...,0]<10).all(1)];c4[:,3]=np.clip(H[:,0],0,1)
            else: rgb=enc(np.clip(f(pic),0,1));a=None;mode=None;V,t=knife(np.hstack([p,n,uv,H]),t,np.where(H[:,0]>10,H[:,0]-20.95,H[:,0]-.35));e=len(V)-len(p);p,n,uv,H=V[:,:3],V[:,3:6],V[:,6:8],V[:,8:];j=np.vstack([j,np.tile([ID_HEAD,0,0,0],(e,1))]);w=np.vstack([w,np.tile([1,0,0,0],(e,1))]);c4=np.ones((len(p),4),'f4');ao=np.where(H[:,1]<-.002,1+H[:,1],1)*np.where(H[:,0]>10,.72+.28*sm(21,23,H[:,0]),1);c4[:,:3]=ao[:,None]
        im=(np.clip(rgb,0,1)*255+.5).astype('u1');im=Image.fromarray(im if a is None else np.dstack([im,(np.clip(a,0,1)*255+.5).astype('u1')]));mt={'name':f'Hair_{k}','doubleSided':True,'pbrMetallicRoughness':{'baseColorTexture':G.tex(im,f'hair_{k}',a is None),'metallicFactor':0,'roughnessFactor':.72 if a is None else .85}}
        if a is not None:mt['alphaMode']=mode
        G.g['materials'].append(mt);P=small(p,n,uv,j,w,t.ravel().astype('u4'),(c4,));e=mesh(G,['Hair','Hair_fine','Hair_nape','Hairline'][k],*P[:6],len(G.g['materials'])-1,[]);tri+=e[1]
        if h['nh']: G.g['meshes'][-1]['primitives'][0]['attributes']['COLOR_0']=G.acc(np.ascontiguousarray(P[6]).astype('f4'),'VEC4',False,34962)
    G.g['samplers'][0].update(wrapS=10497,wrapT=10497);G.save(out+'/hair_bun.glb');print('hair triangles',tri,'MB %.1f'%(len(G.b)/1e6))
    # a plain fitted top and leggings, cut out of her own skin and lifted off it: they have all her shapes and bends
    old=rf('rest1').reshape(-1,3).astype('f8');old=worn(old);n_=len(old);lod=json.load(open(out+'/lod.json'));WD=np.zeros((n_,len(bone)));np.add.at(WD,(np.arange(n_)[:,None],J[:n_]),W[:n_]);ks=[i for i,s in enumerate(sh) if s.startswith(('size','fix'))]
    tank,leg=cloth(old,R0[:,1]);tank[len_:]=-1;leg[len_:FT]=-1
    # (as worn, and at rest: the ring where the new feet begin)
    # points that lie on each other must be lifted the same way, or a light line opens along the seam
    from scipy.spatial import cKDTree;import scipy.sparse as sp;from scipy.sparse.csgraph import connected_components
    pr=np.vstack([cKDTree(old).query_pairs(3e-6,output_type='ndarray'),cKDTree(R0).query_pairs(3e-6,output_type='ndarray')]);gr=connected_components(sp.coo_matrix((np.ones(len(pr)),(pr[:,0],pr[:,1])),shape=(n_,n_)))[1]
    def weld(a):
        s=np.zeros((gr.max()+1,3));np.add.at(s,gr,a[:n_]);return (s/np.bincount(gr)[:,None])[gr]
    SP,SN=SP.copy(),SN.copy()
    if 'cl_i' in Wk:                                              # the leggings at the ankle have weights and foot shapes of their own (bend.py): the hem stays level
        ci=Wk['cl_i'];WD[ci]=Wk['cl_w']
        for a,k in enumerate(Wk['cl_s']):SP[sh.index(k)][ci]=Wk['cl_p'][a];SN[sh.index(k)][ci]=Wk['cl_n'][a]
    full=np.hstack([weld(Wk['R0']),weld(Wk['n0']),Wk['UV'][:n_],WD]+[weld(SP[i]) for i in ks]+[weld(SN[i]) for i in ks])
    def edge(x,y,z):x=abs(x);f=sm(-.128,-.102,z);dn=.07*(1-f)+.1*f;q=(1.45-y)/dn;le=np.hypot(x/.08,q);return np.where(q<0,x-.08,(le-1)*le/np.maximum(.001,np.hypot(x/.0064,q/dn)))   # the neckline of cloth()
    def finer(V,T,F,most):                                       # long triangles on the neckline are split before the cut, so the curve is round also where the skin has large triangles
        one=lambda V:np.array([min(a) for a in cKDTree(V[:,:3]).query_ball_point(V[:,:3],3e-6)])   # points on one place (picture seams) are treated alike
        for _ in range(5):
            r1=one(V);F=F[r1];E=np.sort(np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1);P=V[:,:3];L=np.linalg.norm(P[E[:,0]]-P[E[:,1]],axis=1);near=(np.abs(F[E]).min(1)<.0015)|(F[E[:,0]]*F[E[:,1]]<0);on=near&(L>most)&(P[E][:,:,1].mean(1)>1.31)&(np.abs(P[E][:,:,0]).mean(1)<.125);u,i=np.unique(E,axis=0,return_inverse=True);i=i.ravel();cut=np.zeros(len(u),bool);cut[i[on]]=1;_,g_=np.unique(np.sort(r1[u],1),axis=0,return_inverse=True);g_=g_.ravel();cut=(np.bincount(g_,cut)>0)[g_]
            if not cut.any():break
            id_=np.full(len(u),-1);id_[cut]=len(V)+np.arange(cut.sum());e=u[cut];N=(V[e[:,0]]+V[e[:,1]])/2;V=np.vstack([V,N]);F=np.r_[F,np.where(np.abs(F[e]).max(1)<.05,edge(N[:,0],N[:,1],N[:,2]),F[e].mean(1))];m=id_[i].reshape(3,-1).T;O=[]
            for (a,b,c),(x,y,z) in zip(T,m):
                n=int(x>=0)+int(y>=0)+int(z>=0)
                if n==0:O.append((a,b,c))
                elif n==3:O+=[(a,x,z),(x,b,y),(z,y,c),(x,y,z)]
                else:
                    while not(x>=0 and (n==1 or y>=0)):a,b,c,x,y,z=b,c,a,y,z,x
                    O+=[(a,x,c),(x,b,c)] if n==1 else [(x,b,y),(a,x,y),(a,y,c)]
            T=np.array(O)
        F=F[one(V)];F=np.where((V[:,1]>1.33)&(np.abs(V[:,0])<.13),np.where(F>0,np.maximum(F,.0004),np.minimum(F,-.0004)),F);return V,T,F   # no point right on the line: it would be cut into dust
    def taut(v,t,reach=.032,around=25,inside=60):                     # the neckline: cloth is taut, it does not sink into every hollow of the neck. Its edge (place, weights and shapes) is smoothed along its own line, and the cloth 3 cm beside it comes along; only outwards, never into the skin
        gk=cKDTree(v[:,:3]).query_ball_point(v[:,:3],2e-6);rp=np.array([min(a) for a in gk]);u,wk=np.unique(rp,return_inverse=True);X=v[u].copy();X[:,3:6]/=np.linalg.norm(X[:,3:6],axis=1,keepdims=True);k=len(u);T_=wk[t.astype(int)];E=np.sort(np.vstack([T_[:,[0,1]],T_[:,[1,2]],T_[:,[2,0]]]),1);E=E[E[:,0]!=E[:,1]];E,c=np.unique(E,axis=0,return_counts=True);P=X[:,:3].copy();B=E[c==1];B=B[((np.abs(P[B][:,:,0])<.13)&(P[B][:,:,1]>1.33)).all(1)]
        if not len(B):return v
        lp=lambda e:(lambda A:sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1e-9))@A)(sp.coo_matrix((np.tile(1/np.maximum(np.linalg.norm(P[e[:,0]]-P[e[:,1]],axis=1),3e-4),2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(k,k)).tocsr());b=np.unique(B);c2=np.r_[:6,8:X.shape[1]];LB_=lp(B);Y=X[:,c2].copy();hold=np.zeros((k,1));hold[b]=1
        step=np.mean(np.linalg.norm(P[B[:,0]]-P[B[:,1]],axis=1));n_r=int(np.clip(around*(.004/step)**2,4,1500))
        def soft(Y):
            Y=Y.copy()
            for _ in range(n_r):Z=Y[b];Y[b]=Z+.5*((LB_@Y)[b]-Z)
            return Y
        A_=soft(Y);Y=A_+soft(Y-A_);d=Y-X[:,c2];near=cKDTree(P[b]).query(P)[0];f=(1-sm(.0,reach,near))[:,None];I=np.nonzero((near<reach)&(hold[:,0]==0))[0];L_=lp(E)[I];g=d.copy()
        for _ in range(inside*3):g[I]=(L_@g)*(f[I]**.15)
        out_=(g[:,:3]*X[:,3:6]).sum(1);g[:,:3]+=X[:,3:6]*np.maximum(-out_,0)[:,None];print('neckline taut: edge',len(b),'rounds',n_r,'most mm %.1f'%(np.linalg.norm(g[:,:3],axis=1).max()*1000));X[:,c2]+=g
        sk_=cKDTree(R0);nt=np.nonzero(near<reach*1.1)[0]         # never under the skin
        for _ in range(4):
            q,i=sk_.query(X[nt,:3],k=6);s_=(((X[nt,None,:3]-R0[i])*Wk['n0'][i]).sum(2)*np.exp(-(q/.004)**2)).sum(1)/np.maximum(np.exp(-(q/.004)**2).sum(1),1e-9);h=np.zeros(k);h[nt]=np.maximum(.0003-s_,0);h=np.maximum(h,.9*(lp(E)@h));X[:,:3]+=X[:,3:6]*h[:,None]
        r=v.copy();r[:,c2]=X[wk][:,c2];r[:,8:8+len(bone)]=np.maximum(r[:,8:8+len(bone)],0);return r
    def four(v):w=v[:,8:8+len(bone)];j=np.argsort(-w,1,kind='stable')[:,:4];w=np.take_along_axis(w,j,1);w[w<1e-3]=0;w/=w.sum(1,keepdims=True);j[w==0]=0;return j,w
    for nm,ix in [q for q in(('outfit_basic',Wk['IX']),('outfit_basic_phone',np.array(lod['lite']['body'],'u4')),('outfit_basic_middle',np.array(lod['middle']['body'],'u4'))) if q[0] in os.environ.get('ONLY',q[0]).split()]:
        G=Glb();skeleton(G,{'use':'join to the bones of the same name; give it the same strengths of size_... and fix_... as the body'});tri=0;more={'outfit_basic_phone':.0016,'outfit_basic_middle':.0034}.get(nm,0);ix=ix.reshape(-1,3);ix=ix[(ix<n_).all(1)]
        for name,fld,lift,col in(('Leggings',leg,.0022,[.045,.05,.062]),('TankTop',tank,.0034,[.32,.36,.42])):
            lift+=more;v,t=knife(*(finer(full,ix.astype(int),fld,.006 if more else .014) if name=='TankTop' else (full,ix,fld)));_r=np.array([min(a) for a in cKDTree(v[:,:3]).query_ball_point(v[:,:3],2e-6)])[t.astype(int)];t=t[(_r[:,0]!=_r[:,1])&(_r[:,1]!=_r[:,2])&(_r[:,2]!=_r[:,0])];v0=v;v=taut(v,t) if name=='TankTop' else v;G.g['materials'].append({'name':name,'doubleSided':True,'pbrMetallicRoughness':{'baseColorFactor':col+[1],'metallicFactor':0,'roughnessFactor':.85}});nb=len(bone);j,w=four(v);nn=v[:,3:6]/np.linalg.norm(v[:,3:6],axis=1,keepdims=True);o=8+nb;m=len(ks);D=[];up=lift+(.0013*np.exp(-.5*((np.abs(v[:,0])-.085)**2+(v[:,1]-.110)**2+(v[:,2]+.035)**2)/.011**2)[:,None] if name=='Leggings' else 0)   # a little more room at the back of the ankle: leaning forward the skin came through
            for a,i in enumerate(ks):
                dp=v[:,o+3*a:o+3*a+3];dn_=v[:,o+3*(m+a):o+3*(m+a)+3];D.append((sh[i],dp+dn_*up,dn_))
            V_=v[:,:3]+nn*up;U_=v[:,6:8];w=w.astype('f4')
            if 1:                                                # top: every edge; leggings: only the hem at the ankles
                #                                 # a hem: the cut edge goes in to the skin, so nobody can look in under the cloth (that was the white line at the armhole)
                deep={'phone':.004,'middle':.014}.get(nm.split('_')[-1],.0012)   # large triangles bend less exactly: there it has to go in further
                gk=cKDTree(v0[:,:3]).query_ball_point(v0[:,:3],2e-6);rp=np.array([min(a) for a in gk]);E=np.vstack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]).astype(int);q=np.sort(rp[E],1);_,inv,cn=np.unique(q,axis=0,return_inverse=True,return_counts=True);E=E[(cn[inv.ravel()]==1)&(q[:,0]!=q[:,1])];E=E if name=='TankTop' else E[v[E][:,:,1].max(1)<HEM+.0005];b=np.unique(E);m_=np.full(len(v),-1);m_[b]=np.arange(len(b))+len(v);add_=lambda a:np.vstack([a,a[b]])
                n0_=v0[:,3:6]/np.linalg.norm(v0[:,3:6],axis=1,keepdims=True);D=[(k,np.vstack([dp,(v0[:,o+3*a:o+3*a+3]-v0[:,o+3*(m+a):o+3*(m+a)+3]*deep)[b]]),add_(dn_)) for a,(k,dp,dn_) in enumerate(D)];V_=np.vstack([V_,(v0[:,:3]-n0_*deep)[b]]);nn=add_(nn);U_=add_(U_);j0,w0=four(v0);j=np.vstack([j,j0[b]]);w=np.vstack([w,w0[b].astype('f4')]);t=np.vstack([t,np.c_[E[:,1],E[:,0],m_[E[:,0]]],np.c_[E[:,1],m_[E[:,0]],m_[E[:,1]]]]).astype('u4');print('hem',len(E),'edges')
            e=mesh(G,name,V_,nn,U_,j,w,t.ravel(),len(G.g['materials'])-1,D);tri+=e[1]
        G.save(f'{out}/{nm}.glb');print(nm,'triangles',tri,'MB %.1f'%(len(G.b)/1e6))
if what=='swim':                                                 # the sports swimsuit (swim/sew.py): a file like outfit_basic.glb, on the same bones, with the same shapes
    Z=dict(np.load(out+'/swim.npz'));G=Glb();skeleton(G,{'use':'join to the bones of the same name; give it the same strengths of size_... and fix_... as the body. Draw the whole body skin with it: under the swimsuit the skin picture has a plain dark base layer'});tri=0
    for n in Z['names']:n=str(n);G.g['materials'].append({'name':n,'doubleSided':True,'pbrMetallicRoughness':{'baseColorFactor':[float(c) for c in Z['colour']]+[1],'metallicFactor':0,'roughnessFactor':.7}});tri+=mesh(G,n,*[Z[n+'_'+k] for k in('P','N','UV','J','W','IX')],len(G.g['materials'])-1,[(str(k),Z[n+'_SP'][i],Z[n+'_SN'][i]) for i,k in enumerate(Z['ks'])])[1]
    G.save(out+'/outfit_swim.glb');print('swimsuit triangles',tri,'MB %.1f'%(len(G.b)/1e6))
