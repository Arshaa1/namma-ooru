import numpy as np
def loops(P,Q,R):                                                # edge loops: from an edge straight on over a point with 4 edges, all faces round it quads
    E={};fac=[]
    for f in np.vstack([Q]).tolist():
        for k in range(4):E.setdefault((min(f[k],f[k-1]),max(f[k],f[k-1])),[]).append(len(fac))
        fac.append(f)
    for f in R.tolist():
        for k in range(3):E.setdefault((min(f[k],f[k-1]),max(f[k],f[k-1])),[]).append(-1)
    nb=[[] for _ in P]
    for a,b in E:nb[a].append(b);nb[b].append(a)
    fs=[set() for _ in fac];
    def nxt(a,b):
        if len(nb[b])!=4:return None
        fa=set(E[(min(a,b),max(a,b))])
        if -1 in fa:return None
        for c in nb[b]:
            if c==a:continue
            fc=set(E[(min(c,b),max(c,b))])
            if -1 in fc:return None
            if not fa&fc:return c
    seen=set();L=[]
    for e in E:
        if e in seen:continue
        a,b=e;p=[a,b];seen.add(e);closed=False
        for d in(0,1):
            while True:
                c=nxt(p[-2],p[-1])
                if c is None:break
                k=(min(c,p[-1]),max(c,p[-1]))
                if k in seen:closed=c==p[0] or c==p[1];break
                seen.add(k);p.append(c)
                if c==p[0]:closed=True;break
            if closed:break
            p=p[::-1]
        L.append((closed,p))
    return L,E,nb
