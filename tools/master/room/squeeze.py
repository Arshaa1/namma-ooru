# python squeeze.py <test room folder> : after pack_room.py. Packs every data file again with a slower, better packer (pip install zopfli). What is inside stays the same to the last byte; 3 % less to load. Writes sizes and marks into files.js.
import sys,os,re,gzip,json,hashlib
from concurrent.futures import ThreadPoolExecutor
import zopfli.gzip
R=sys.argv[1];s=open(R+'/files.js').read();a=s.index('{',s.index('export default'));F=json.loads(re.sub(r'([{,]\s*)([A-Za-z_]\w*)\s*:',r'\1"\2":',s[a:].rstrip().rstrip(';')));
def one(k):
    f=os.path.join(R,F[k]['file']);b=open(f,'rb').read();d=gzip.decompress(b);z=zopfli.gzip.compress(d,numiterations=5);assert gzip.decompress(z)==d
    if len(z)<len(b):open(f,'wb').write(z)
    else:z=b
    return k,len(b),z
with ThreadPoolExecutor(3) as ex:
    for k,n,z in ex.map(one,F):
        h=hashlib.sha256(z).hexdigest();s=s.replace(F[k]['hash'],h).replace(str(F[k]['bytes']),str(len(z)));print(k,n,'->',len(z))
open(R+'/files.js','w').write(s)
