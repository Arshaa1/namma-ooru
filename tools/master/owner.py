# python owner.py "<owner name>" <file.glb|.fbx|.bin> ... : writes the owner and "All rights reserved" into the information fields, in place. Nothing else may change: every other byte is compared before the file is saved.
# GLB: asset.copyright. FBX: Author and Comment of the scene information. Packed files (.bin): "copyright" in the head. The same name again changes nothing.
import sys,json,struct,gzip,re,os
YEARS='2026-2027'
def text(name):return f'Copyright (c) {YEARS} {name}. All rights reserved. No copying, sharing, selling, changing or AI training. See LICENSE.'
def glb(b,t):
    n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);rest=b[20+n:];old=json.loads(b[20:20+n]);g['asset']['copyright']=t
    j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4);o=b'glTF'+struct.pack('<IIII',2,20+len(j)+len(rest),len(j),0x4E4F534A)+j+rest
    h=json.loads(o[20:20+len(j)]);h['asset'].pop('copyright');old['asset'].pop('copyright',None);assert h==old and o.endswith(rest) and len(o)==struct.unpack('<I',o[8:12])[0];return o
def packed(b,t):
    u=gzip.decompress(b);n=struct.unpack('<I',u[:4])[0];h=json.loads(u[4:4+n]);d=u[4+n:];a=dict(h);a['copyright']=t
    j=json.dumps(a,separators=(',',':')).encode();v=struct.pack('<I',len(j))+j+d
    try: import zopfli.gzip as z;o=z.compress(v,numiterations=5)
    except ImportError:o=gzip.compress(v,9,mtime=0)
    w=gzip.decompress(o);m=struct.unpack('<I',w[:4])[0];k=json.loads(w[4:4+m]);k.pop('copyright');h.pop('copyright',None);assert k==h and w[4+m:]==d;return o
def nodes(b):                                                    # FBX: [name, where it starts, its end, number and length of its values, where they start], and the end of the tree
    big=struct.unpack('<I',b[23:27])[0]>=7500;F,S=('<QQQ',24) if big else ('<III',12);L=[]
    def walk(p,end,path):
        while p<end:
            e,c,l=struct.unpack(F,b[p:p+S]);k=b[p+S]
            if e==0:return p+S+1
            nm=b[p+S+1:p+S+1+k].decode();q=p+S+1+k;L.append((path+'/'+nm,p,e,c,l,q))
            if q+l<e:walk(q+l,e,path+'/'+nm)
            p=e
        return p
    return L,walk(27,len(b),''),F,S
def foot(b,end):                                                 # the last part has a gap that must end on 16
    f=b[end:];p=end+20;g=-p%16 or 16;return f[:20],f[20+g:],g
def fbx(b,t,name):
    L,end,F,S=nodes(b);ed=[]
    for nm,p,e,c,l,q in L:
        v={'/FBXHeaderExtension/SceneInfo/MetaData/Author':name,'/FBXHeaderExtension/SceneInfo/MetaData/Comment':t}.get(nm)
        if v is not None:assert b[q:q+1]==b'S' and c==1;ed.append((q,l,b'S'+struct.pack('<I',len(v.encode()))+v.encode()))
    assert len(ed)==2;o=bytearray(b[:end]);a,z,g=foot(b,end);assert b[end+20:end+20+g]==b'\0'*g
    for nm,p,e,c,l,q in L:
        e2=e+sum(len(n)-m for x,m,n in ed if x<e);l2=l+sum(len(n)-m for x,m,n in ed if x==q);o[p:p+S]=struct.pack(F,e2,c,l2)
    for x,m,n in sorted(ed,reverse=True):o[x:x+m]=n
    o=bytes(o);o+=a+b'\0'*(-(len(o)+20)%16 or 16)+z;M,end2,_,_=nodes(o);assert len(M)==len(L)
    for (n1,_,_,c1,l1,q1),(n2,_,_,c2,l2,q2) in zip(L,M):assert n1==n2 and c1==c2 and (n1.endswith(('MetaData/Author','MetaData/Comment')) or b[q1:q1+l1]==o[q2:q2+l2]),n1
    assert o[end2:end2+20]==a and o.endswith(z);return o
def write(f,name):
    b=open(f,'rb').read();t=text(name);o=glb(b,t) if b[:4]==b'glTF' else fbx(b,t,name) if b[:18]==b'Kaydara FBX Binary' else packed(b,t)
    if o!=b:open(f+'.new','wb').write(o);os.replace(f+'.new',f)
    print(f'{os.path.basename(f):26s}{len(b):10d} -> {len(o):10d} bytes, everything else the same')
if __name__=='__main__':
    for f in sys.argv[2:]:write(f,sys.argv[1])
