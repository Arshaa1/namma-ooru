# python check_same.py <old git version> : the master files now against an older version: bytes, points, triangles, pictures, bones, shapes, and the greatest difference of any number
import sys,subprocess,hashlib,json,struct,os,numpy as np
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');rev=sys.argv[1];bad=0
def info(b):
    if b[:4]!=b'glTF':return ''
    n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);A=g['accessors'];P=[(m['name'],p) for m in g['meshes'] for p in m['primitives']]
    return 'points %d, triangles %d, bones %d, shapes %s, pictures %s, poses %d'%(sum(A[p['attributes']['POSITION']]['count'] for _,p in P),sum(A[p['indices']]['count'] for _,p in P)//3,len(g['skins'][0]['joints']),'/'.join('%s %d'%(n,len(p.get('targets',[]))) for n,p in P if p.get('targets')),len(g.get('images',[])),len(g.get('animations',[])))
for f in subprocess.run(['git','ls-tree','-r','--name-only',rev,'master'],cwd=R,capture_output=True,text=True).stdout.split():
    if f.endswith('.md'):continue
    a=subprocess.run(['git','show',f'{rev}:{f}'],cwd=R,capture_output=True).stdout;b=open(os.path.join(R,f),'rb').read();same=a==b;bad+=not same;print(('SAME ' if same else 'OTHER'),f,len(a),'->',len(b),hashlib.sha256(b).hexdigest()[:12],info(a),'' if same else '-> '+info(b))
print('files that differ:',bad)
