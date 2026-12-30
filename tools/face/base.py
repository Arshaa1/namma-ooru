import json,struct,numpy as np
S='/tmp/claude-0/s/024810410827/scratchpad/fc/'
def load(f='w0.json'):
    d=json.load(open(S+f));P=np.array(d['pos']).reshape(-1,3);PL=np.array(d['plain']).reshape(-1,3)
    b=open('/home/user/namma-ooru/models/characters/woman.glb','rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);bn=b[28+n:]
    p=[m for m in j['meshes'] if m['name']=='Superhero_Female'][0]['primitives'][0];a=j['accessors'][p['attributes']['POSITION']];v=j['bufferViews'][a['bufferView']];st=v.get('byteStride') or 12;o=v.get('byteOffset',0)+a.get('byteOffset',0)
    B=np.array([np.frombuffer(bn,'<f4',3,o+k*st) for k in range(a['count'])]).astype(float)
    key=np.floor(B*5e3+.5).astype(int);seen={};ID=np.zeros(len(B),int);first=[]
    for i,k in enumerate(map(tuple,key)):
        if k not in seen: seen[k]=len(seen);first.append(i)
        ID[i]=seen[k]
    I=np.array(d['ix']).reshape(-1,3)
    return d,P,PL,B,ID,np.array(first),I
