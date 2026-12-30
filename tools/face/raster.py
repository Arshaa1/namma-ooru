from base import *; from PIL import Image; import io,os
def imgs():
    b=open('/home/user/namma-ooru/models/characters/woman.glb','rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);bn=b[28+n:];o={}
    for i in j['images']:
        v=j['bufferViews'][i['bufferView']];o[i['name']]=Image.open(io.BytesIO(bn[v.get('byteOffset',0):][:v['byteLength']])).convert('RGB')
    return list(o.values())
def raster(uv,I,attr,N,x0,y0,size):
    """attr per vertex -> picture N x N of the uv window"""
    out=np.full((N,N,attr.shape[1]),np.nan);p=(uv-[x0,y0])/size*N-.5
    for f in I:
        a,b,c=p[f];lo=np.floor(np.minimum(np.minimum(a,b),c)).astype(int)-1;hi=np.ceil(np.maximum(np.maximum(a,b),c)).astype(int)+1
        if hi[0]<0 or hi[1]<0 or lo[0]>=N or lo[1]>=N: continue
        lo=np.maximum(lo,0);hi=np.minimum(hi,N-1);X,Y=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1));D=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
        if abs(D)<1e-9: continue
        l=((b[1]-c[1])*(X-c[0])+(c[0]-b[0])*(Y-c[1]))/D;m=((c[1]-a[1])*(X-c[0])+(a[0]-c[0])*(Y-c[1]))/D;r=1-l-m;e=-.02
        k=(l>=e)&(m>=e)&(r>=e);out[Y[k],X[k]]=l[k][:,None]*attr[f[0]]+m[k][:,None]*attr[f[1]]+r[k][:,None]*attr[f[2]]
    return out
