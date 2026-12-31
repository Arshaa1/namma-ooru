import sys;sys.argv=['x'];import os;exec(open(os.path.dirname(os.path.abspath(__file__))+'/fit.py').read().split("if __name__")[0])
f=os.path.dirname(os.path.abspath(__file__))+'/../shoulder.json';S=json.load(open(f))
for z,nm in((-1,'slim'),(1,'big')):
    ev(f"R.resize({z});return 1")
    for wp in('rifle','launcher'):
        w=GU.WEAPONS[wp];k=w['shoulder'][1];ax=2 if k=='pocket' else 1;part=[q for q in w['parts'] if q.get('turn') in([-20,0,0],[16,0,43])];off=spine()[1].inv().apply([-.0045,0,0]) if (wp,nm)==('launcher','big') else np.zeros(3)
        for i in range(3):
            ev(f"R.drivers.grips.shoulder['{k}'].right['{nm}']={json.dumps(off.tolist())};return 1");go(wp);d,O,m=skin();c=np.vstack([d['TankTop'][1],d['Body_rest'][1]]);P=(O@np.r_[np.array(w['shoulder'][0])/1000,1])[:3];n=c[(np.linalg.norm(c-P,axis=1)<.16)&(c[:,1]<(1.43 if k=='pocket' else 1.46))];lo,hi=-.03,.03
            if i==2:break
            for _ in range(30):
                q=(lo+hi)/2;O2=O.copy();O2[ax,3]+=q;(lo,hi)=(q,hi) if dist(part,n,O2).min()<-.0005 else (lo,q)
            v=np.zeros(3);v[ax]=hi;off=off+spine()[1].inv().apply(v)
        S[k][nm]=off.round(6).tolist();h=d['Hands'][1];h2=len(h)//2;print(wp,nm,'moved mm',(off*1000).round(1),'body in %.2f'%(-dist(w['parts'],n,O).min()*1000),'face away %.2f'%(dist(w['parts'],d['Body_face'][1],O).min()*1000),'hands in',[round(-dist(w['parts'],q,O).min()*1000,2) for q in(h[:h2],h[h2:])],flush=True)
ev("R.resize(0);return 1");json.dump(S,open(f,'w'))
