# python pack.py <work>/out <folder with pony_*.npz and hair_*.png> <test-room> : pony.bin (light, for play) and ponyfine.bin (close-ups). Separate files, loaded only when the hair is chosen
import sys,os,json,hashlib,numpy as np
from PIL import Image
out,src,room=sys.argv[1:4];HERE=os.path.dirname(os.path.abspath(__file__));t=open(HERE+'/../room/pack_room.py').read();PS,NS,US,WS=5e-6,1/2048,1/65536,1/16384
import struct,gzip,io,subprocess,tempfile
HERE=HERE+'/../room';exec(t[t.index('class Pack:'):t.index('def cloth(old')]);order=lambda ix:np.asarray(ix,'u4')   # the order of the strips stays: inner ones first, so that soft ends lie right over each other
js=room+'/files.js';rep=json.loads(open(js).read().split('export default ')[1].rstrip().rstrip(';'))
for k,nm,qc,qa in(('pony','light',80,70),('ponyfine','fine',84,80)):
    d=dict(np.load(src+f'/pony_{nm}.npz'));K=Pack();n=0
    for a,mat in(('hair','Hair'),('band','Band')):
        i=d[a+'_i'];inner=np.isin(d[a+'_tag'][i[:,0]],['cap','core']) if a=='hair' else np.ones(len(i),bool)
        # order kept: what lies inside is drawn first
        o=mesh(K,'Pony' if a=='hair' else 'PonyBand','hair',mat,d[a+'_p'],d[a+'_n'],np.clip(d[a+'_uv'],0,1),d[a+'_j'],d[a+'_w'],[i[inner].ravel(),i[~inner].ravel()] if a=='hair' else [i.ravel()],col=d[a+'_c'],extra={'solid':int(inner.sum()*3)});n+=o
        K.h['meshes'][-1]['groups']=[sum(K.h['meshes'][-1]['groups'])]
    im=Image.open(src+f'/hair_{nm}.png');f=io.BytesIO();im.save(f,'WEBP',quality=qc,alpha_quality=qa,exact=True,method=6);b=f.getvalue();K.h['pictures']['hair']=[K.put(b),len(b),'image/webp']
    f=room+f'/data/{k}.bin';z=K.save(f);rep[k]={'file':f'./data/{k}.bin','bytes':z,'triangles':n,'hash':hashlib.sha256(open(f,'rb').read()).hexdigest()};print(k,z,'bytes',n,'triangles, picture',len(b))
open(js,'w').write('// made by tools/master/room/pack_room.py: what can be loaded, how big it is, and the mark by which the phone knows a kept copy\nexport default '+json.dumps(rep,indent=1)+';\n')
