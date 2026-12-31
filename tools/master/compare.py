# python compare.py <folder with older files> <folder with newer files> : what is different inside each GLB, part by part and shape by shape (largest change in mm), whatever the bytes look like
import sys,os,json,struct,glob,numpy as np
def load(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);B=b[28+n:];D={5126:'f4',5125:'u4',5123:'u2',5121:'u1'};K={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
    def view(v,ct,c,k,o=0):v=g['bufferViews'][v];return np.frombuffer(B,D[ct],c*k,v.get('byteOffset',0)+o).reshape(c,k)
    def acc(i):
        a=g['accessors'][i];k=K[a['type']];r=view(a['bufferView'],a['componentType'],a['count'],k,a.get('byteOffset',0)).copy() if 'bufferView' in a else np.zeros((a['count'],k),D[a['componentType']])
        if 'sparse' in a:s=a['sparse'];r[view(s['indices']['bufferView'],s['indices']['componentType'],s['count'],1)[:,0]]=view(s['values']['bufferView'],a['componentType'],s['count'],k)
        return r
    o={}
    for m in g['meshes']:
        for j,p in enumerate(m['primitives']):
            key=(m['name'],j);o[key]={'index':acc(p['indices']),**{k:acc(v) for k,v in p['attributes'].items()}};names=m.get('extras',{}).get('targetNames',[])
            for nm,t in zip(names,p.get('targets',[])):
                for k,v in t.items():o[key][f'{nm}.{k}']=acc(v)
    pic={i.get('name',str(k)):B[g['bufferViews'][i['bufferView']].get('byteOffset',0):][:g['bufferViews'][i['bufferView']]['byteLength']] for k,i in enumerate(g.get('images',[]))}
    bones=[(x.get('name'),np.round(x.get('translation',[0]*3),6).tolist(),np.round(x.get('rotation',[0,0,0,1]),5).tolist()) for x in g['nodes']]
    return o,pic,bones,len(g['skins'][0]['joints'])
A,B=sys.argv[1:3]
for f in sorted(glob.glob(B+'/*.glb')):
    q=os.path.join(A,os.path.basename(f))
    if not os.path.exists(q):continue
    (a,pa,ba,na),(b,pb,bb,nb)=load(q),load(f);print(os.path.basename(f),'| points',sum(len(x['POSITION']) for x in a.values()),'->',sum(len(x['POSITION']) for x in b.values()),'| triangles',sum(len(x['index'])//3 for x in a.values()),'->',sum(len(x['index'])//3 for x in b.values()),'| bones',na,'->',nb,'same' if ba==bb else 'BONES MOVED','| pictures changed',[k for k in pb if pa.get(k)!=pb[k]] or 'none')
    ch,new={},{}
    for k in b:
        for n,v in b[k].items():
            if k not in a or n not in a[k]:new.setdefault(n.split('.')[0],0);continue
            if a[k][n].shape!=v.shape:ch[n]='other size';continue
            d=np.abs(a[k][n].astype('f8')-v).max() if v.size else 0
            if d>(2e-4 if 'NORMAL' in n else 2e-6):ch[f'{k[0]}: {n}']=round(float(d)*(1000 if 'POSITION' in n else 1),4)
    print('   changed:',ch or 'nothing');print('   new shapes:',sorted(new) or 'none')
