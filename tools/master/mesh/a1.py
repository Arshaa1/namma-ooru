from lib import *
D=load();print(D['Body']['x'].get('covered_from'))
ax=D['names']
for k in('Body','Hands','Eyes','Lashes'):
    m=D[k];f,i,t,ok=weld(m['P'],m['T']);P=m['P'][f];e,c,_=edges(t);n,l=comps(len(P),e);b=e[c==1];print(k,'points',len(m['P']),'unique places',len(P),'tris',len(m['T']),'zero-size tris',(~ok).sum(),'edges open',len(b),'edges with 3+ faces',(c>2).sum(),'pieces',n)
    for q in np.argsort(-np.bincount(l))[:40]:
        w=l==q;eb=b[w[b[:,0]]];nb=0
        if len(eb):u,ii=np.unique(eb,return_inverse=True);nb,_=comps(len(u),ii.reshape(-1,2))
        print('   piece',w.sum(),'pts, centre',(P[w].mean(0)*100).round(1),'size cm',(np.ptp(P[w],0)*100).round(1),'open rims',nb,'open edge cm %.1f'%(np.linalg.norm(P[eb[:,0]]-P[eb[:,1]],axis=1).sum()*100))
