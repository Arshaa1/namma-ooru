import flow,sys;from flow import *;exec(open('area2.py').read().split("def rings")[1].join(["def rings",""]).split("out={}")[0])
D=flow.D;P,Q,R,T,_=hers();nc,l=comps(len(P),edges(T)[0]);big=np.argmax(np.bincount(l));k=l==big;f=lambda A:A[k[A].all(1)]
J=dict(zip(D['names'],D['bind'][:,:3,3]));C=cc();ce=np.array(eval(sys.argv[1]));ce=np.array([ce[0],ce[2],-ce[1]])*C[4]
for nm,(P,Q,R,T),c in(('her',(P,f(Q),f(R),f(T)),J['eye_l']),('cc0',C[:4],ce)):
    L,E,nb=loops(P,Q,R);val=np.array([len(x) for x in nb]);m=(np.linalg.norm((P-c)*[1,1,.6],axis=1)<.026)&(P[:,2]>c[2])&(np.array([len(x) for x in nb])>0);S,_=stats(P,Q,R,T,m);rim=np.zeros(len(P),bool)
    S['poles']=round(100*float((val[m]!=4).mean()),1);S['rings']=rings(P,L,c,[0,0,1],.006,.034);print(nm,S,'open rim here',sum(1 for (a,b),g in E.items() if len(g)<2 and m[a]))
