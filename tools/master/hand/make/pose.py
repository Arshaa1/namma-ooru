from skin import *
SH=dict(np.load('shp.npz'));W4=SH.pop('W4');MAXA={0:90,1:105,2:70};TMAX={0:40,1:55,2:75};SI=json.load(open('strength.json')) if __import__('os').path.exists('strength.json') else None
def rots(curl,spread={},thumb=None):
    o={}
    for n,c in curl.items():
        for a,d in enumerate(c):o[BI[f'{n}_0{a+1}']]=rv(FLEX,d)@(rv([0,1,0],-spread.get(n,0)) if a==0 else np.eye(3))
    if thumb is not None:
        for a,v in enumerate(thumb):o[BI[f'thumb_0{a+1}']]=v if np.ndim(v)==2 else rv(v,1)
    return o
def angle(i,R_):
    n=(FN+('thumb',))[(i-1)//3];a=(i-1)%3;x=unit(JR[n][a+1]-JR[n][a]);return np.degrees(np.arccos(np.clip(x@R_@x,-1,1)))
def shape(rot):
    P=P0.copy()
    for k,d in SH.items():
        i=BI[k];
        if i in rot:
            m=(TMAX if k.startswith('thumb') else MAXA)[(i-1)%3];x=min(angle(i,rot[i])/m,1.1);P=P+d*(np.interp(x,SI['x'],SI['y']) if SI else x*x)
    return P
def pose(rot):return ap(lbsA(W4,fk(rot)),shape(rot))
def dump(name,P,**k):json.dump({'p':P.round(6).ravel().tolist(),'n':normals(P).round(4).ravel().tolist(),'i':TR.ravel().tolist(),**k},open(f'x/{name}.json','w'))
def parts():
    F_=np.argmax(np.stack([W[:,DESC[BI[n+'_01']]].sum(1) for n in FN+('thumb',)]+[W[:,0]],1),1);return F_
if __name__=='__main__':
    f={n:[85,100,55] for n in FN};dump('fist',pose(rots(f)));
    dump('fist0',ap(lbsA(W4,fk(rots(f))),P0));dump('half',pose(rots({n:[45,50,28] for n in FN})));dump('restn',P0)
