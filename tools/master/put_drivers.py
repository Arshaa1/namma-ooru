# python put_drivers.py [work folder] : weapons and the hand in motion (hand/motion/rule.py) without a full build. Adds them to master/drivers.json and writes that file into the master GLBs that carry the grips (woman_far has a short list without them and stays; only the text part "extras" changes: the number part is copied byte for byte) and into test-room/data/lite.bin (only its header).
import sys,os,json,hashlib,struct,gzip,numpy as np
T=os.path.dirname(os.path.abspath(__file__));R=T+'/../..';sys.path[:0]=[T+'/hand',T+'/hand/motion'];import weapons,rule
M=R+'/master/';drv=json.load(open(M+'drivers.json'))
def glb(b):n=struct.unpack('<I',b[12:16])[0];return json.loads(b[20:20+n]),b[20+n:]
g,_=glb(open(M+'woman_master.glb','rb').read());nodes=g['nodes'];up={c:i for i,n in enumerate(nodes) for c in n.get('children',[])};ID={n.get('name'):i for i,n in enumerate(nodes)}
from scipy.spatial.transform import Rotation as Ro
IB={};s=g['skins'][0];a=g['accessors'][s['inverseBindMatrices']];v=g['bufferViews'][a['bufferView']];q=np.frombuffer(_[8:],'<f4',a['count']*16,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,4,4).transpose(0,2,1).astype(float)
for j,m in zip(s['joints'],q):IB[nodes[j]['name']]=m
N=lambda k:np.linalg.inv(IB[k]);FN=('index','middle','ring','pinky','thumb');BO=['hand']+[f'{n}_0{a}' for n in FN for a in(1,2,3)];PAR=[-1]+[0 if i%3==0 else i for i in range(15)];SM=weapons.SM;CJ=np.array([N(b+'_r')[:3,3] for b in BO])
def quatpose(R_):                                                # the same as in hands.py
    A=[np.eye(4)];o={}
    for i in range(1,16):m=np.eye(4);r=np.array(R_[i-1]);m[:3,:3]=r;m[:3,3]=CJ[i]-r@CJ[i];A.append(A[PAR[i]]@m)
    for i in range(1,16):
        for s in('r','l'):
            f=(lambda q:q) if s=='r' else (lambda q:SM@q@SM);b,p=BO[i]+'_'+s,BO[PAR[i]]+'_'+s;l=np.linalg.inv(f(A[PAR[i]])@N(p))@f(A[i])@N(b);o[b]=[round(float(x),5) for x in Ro.from_matrix(l[:3,:3]).as_quat()]
    return o
if __name__=='__main__':
    old=drv['hand_poses']['poses']['glass'];new=quatpose(json.load(open(T+'/hand/grips.json'))['glass']['turn']);d=max(min(np.abs(np.array(old[k])-new[k]).max(),np.abs(np.array(old[k])+new[k]).max()) for k in old);print('check: finger turns of the glass made here and in the full build differ by %.6f'%d);assert d<2e-4
    weapons.add(drv,N,quatpose);rule.add(drv);json.dump(drv,open(M+'drivers.json','w'),indent=1)
    if 'only' not in sys.argv:
        for f in sorted(os.listdir(M)):
            if not f.endswith('.glb'):continue
            b=open(M+f,'rb').read();h,rest=glb(b);hit=0
            for x in h.get('scenes',[])+h['nodes']+[h.get('asset',{})]:
                if 'grips' in x.get('extras',{}).get('drivers',{}):x['extras']['drivers']=drv;hit=1
            if hit:t=json.dumps(h,separators=(',',':')).encode();t+=b' '*(-len(t)%4);open(M+f,'wb').write(b'glTF'+struct.pack('<II',2,20+len(t)+len(rest))+struct.pack('<I',len(t))+b'JSON'+t+rest);print(f,len(b),'->',20+len(t)+len(rest))
    p=R+'/test-room/data/lite.bin';b=gzip.decompress(open(p,'rb').read());n=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+n]);h['drivers']=drv;t=json.dumps(h,separators=(',',':')).encode();o=os.path.getsize(p);open(p,'wb').write(gzip.compress(struct.pack('<I',len(t))+t+b[4+n:],9,mtime=0));z=open(p,'rb').read();print('lite.bin',o,'->',len(z));p=R+'/test-room/files.js';a,j=open(p).read().split('export default ');j=json.loads(j.rstrip().rstrip(';'));j['lite'].update(bytes=len(z),hash=hashlib.sha256(z).hexdigest());open(p,'w').write(a+'export default '+json.dumps(j,indent=1)+';\n')
