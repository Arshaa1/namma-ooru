import numpy as np,json
for v in(0,1,2,3):
    d=np.load(f'fem{v}.npz');p,q,f=d['p'],d['q'],d['f'];c=p[q].mean(1)
    if v==0:
        for k in np.unique(f):
            g=c[f==k]
            if g[:,0].mean()<-.3:print(k,(f==k).sum(),g.mean(0).round(3),g.min(0).round(3),g.max(0).round(3))
    m=(c[:,0]<-.25)&(c[:,2]<.95);u,i=np.unique(q[m],return_inverse=True);i=i.reshape(-1,4);t=np.vstack([i[:,:3],i[:,[0,2,3]]]);print(v,len(u),len(t));json.dump({'p':p[u].round(6).ravel().tolist(),'i':t.ravel().tolist(),'wire':v==0},open(f'x/fem{v}.json','w'))
