import numpy as np,json
unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
S=np.load('src_joints.npz');w=np.load('../sh/e4/work.npz');bn=[x[0] for x in json.load(open('../sh/e4/work.json'))['bones']];N=w['N'];G=lambda n:N[bn.index(n),:3,3]
FN=('index','middle','ring','pinky');HL=.187;WR,nb=S['WR'],S['nb'];mc=S['middle'][0]
k=HL/(np.linalg.norm(mc-WR)+sum(np.linalg.norm(S['middle'][i+1]-S['middle'][i]) for i in range(3)))
def fr(x,n):
    x=unit(x);n=unit(n-(n@x)*x);return np.stack([x,n,np.cross(x,n)],1)
R=fr(unit(G('middle_01_r')-G('hand_r'))*[1,0,1],np.array([0,1.,0]))@fr(mc-WR,nb).T
T=lambda p:(p-WR)@R.T*k+G('hand_r')
J={n:T(S[n]) for n in FN+('thumb',)}
