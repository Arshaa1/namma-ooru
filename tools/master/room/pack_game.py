# python pack_game.py <file to write> <work folder> : the woman for the village game, as small as possible.
# Body, eyes, lashes, tank top and leggings are the ones of the Lite model (test-room/data/lite.bin); the hands are the phone hands of woman_phone.glb (5,598 triangles in place of 42,858).
# There is no skin under the tank top and the leggings: they are part of her and can never be missing.
import sys,json,struct,gzip,io,os,subprocess,tempfile,numpy as np
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.join(HERE,'../../..');src=open(HERE+'/pack_room.py').read()
PS,NS,US,WS=5e-6,1/2048,1/65536,1/16384;out=sys.argv[2]+'/out';exec(src[src.index('class Pack:'):src.index('def cloth(old')])
b=gzip.decompress(open(ROOT+'/test-room/data/lite.bin','rb').read());n=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+n]);d=b[4+n:]
K=Pack();K.h={**h,'meshes':[],'pictures':{}}
cp=lambda e:[K.put(d[e[0]:e[0]+e[1]*e[2]*e[3]]),*e[1:]]
SKIP=('_slim','_big')                                             # the game shows the normal size only
for m in h['meshes']:
    if m['name']=='Hands':continue
    o=dict(m)
    for k in('index','place','normal','uv','joint','weight','colour'):
        if k in m:o[k]=cp(m[k])
    o['shapes']=[[s[0],cp(s[1]),cp(s[2]),cp(s[3]),s[4]] for s in m['shapes'] if not s[0].endswith(SKIP)];K.h['meshes'].append(o)
g,acc,pic=glb(ROOT+'/master/woman_phone.glb')
for m in g['meshes']:
    if m['name']!='Hands':continue
    p=m['primitives'][0];a=p['attributes'];sh=[(s,acc(t['POSITION']),acc(t['NORMAL']) if 'NORMAL' in t else np.zeros((g['accessors'][a['POSITION']]['count'],3))) for s,t in zip(m['extras']['targetNames'],p['targets']) if not s.endswith(SKIP)]
    P=acc(a['POSITION']);print('hands triangles',mesh(K,'Hands','hands','Hands',P,acc(a['NORMAL']),acc(a['TEXCOORD_0']),acc(a['JOINTS_0']).astype(int),acc(a['WEIGHTS_0']),[acc(p['indices']).ravel().astype(int)],sh))
for k in('skin','orm','normal','eye','lash'):
    q=h['pictures'][k];K.h['pictures'][k]=[K.put(d[q[0]:q[0]+q[1]]),q[1],q[2]]
for k in('skin_hands','orm_hands','normal_hands'):
    q=h['pictures'][k];K.h['pictures'][k]=[K.put(d[q[0]:q[0]+q[1]]),q[1],q[2]]
K.h['drivers']={k:v for k,v in h['drivers'].items() if k not in('grips','things','hand_poses','about','hand_motion','pelvis_motion')};K.h['clips']={'Pose_Stand':h['clips']['Pose_Stand']}
print('bytes',K.save(sys.argv[1]),'triangles',sum(sum(m['groups']) for m in K.h['meshes'])//3,{m['name']:(sum(m['groups'])//3,m['points'],len(m['shapes'])) for m in K.h['meshes']})
# the sports swimsuit, a file of its own next to it (her_swim.bin), loaded only when it is chosen: the two pieces and the skin that the fitness dress covers
b=gzip.decompress(open(ROOT+'/test-room/data/swim.bin','rb').read());n=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+n]);d=b[4+n:];K=Pack()
for m in h['meshes']:
    o=dict(m)
    for k in('index','place','normal','uv','joint','weight'):o[k]=cp(m[k])
    o['shapes']=[[s[0],cp(s[1]),cp(s[2]),cp(s[3]),s[4]] for s in m['shapes'] if not s[0].endswith(SKIP)];K.h['meshes'].append(o)
for k,q in h['pictures'].items():K.h['pictures'][k]=[K.put(d[q[0]:q[0]+q[1]]),q[1],q[2]]
f=sys.argv[1].replace('.bin','_swim.bin');print('swimsuit bytes',K.save(f),'triangles',sum(sum(m['groups']) for m in K.h['meshes'])//3)
