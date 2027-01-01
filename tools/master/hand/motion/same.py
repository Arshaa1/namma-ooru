# python same.py <geo folder> <dump folder before> <dump folder now> : the finished poses, every point of the right hand, before against now
import sys,numpy as np,measure as M
g=M.load(sys.argv[1]);E=[{},{}]
for k,d in enumerate(sys.argv[2:4]):
    for w in('pairs','grips'):
        for n,f in M.frames(f'{d}/{w}_[0-9].json',20):
            for q,i in zip(n.split('>'),(0,-1)):E[k].setdefault(q,M.skin(g,*f[i],light=True))
d={k:(np.linalg.norm(E[0][k][0]-E[1][k][0],axis=1).max()*1000,np.degrees(np.arccos(np.clip((E[0][k][1]*E[1][k][1]).sum(1),-1,1))).max()) for k in E[0]}
print(len(d),'finished poses, most mm moved / light direction degrees:',' '.join(f'{k} {a:.4f}/{b:.2f}' for k,(a,b) in d.items()));print('worst %.4f mm'%max(a for a,_ in d.values()))
