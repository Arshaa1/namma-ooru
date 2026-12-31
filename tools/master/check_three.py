# python check_three.py <work folder that holds out, sf.png.json and ingame.json> : measures against the approved poses in out/target (not the raw capture: its feet are the old ones)
import json,sys,numpy as np
S=sys.argv[1].rstrip('/')+'/';from scipy.spatial import cKDTree
ref=lambda k:np.concatenate([np.fromfile(S+'out/target/'+{'Pose_Stand':'stand','Pose_Sit':'sit'}[k.replace('_slim','').replace('_big','')]+('0' if 'slim' in k else '3' if 'big' in k else '1')+f'.{q}.p.raw','f8').reshape(-1,3) for q in('body','ear','toe','nail')])
U=np.unique(np.load(S+'out/work.npz')['IX']);U=U[U<len(ref('Pose_Sit'))]
d=json.load(open(S+'sf.png.json'))
for k,v in d.items():
    n=[x for x in v if x.startswith('Body')][0];p=np.array(v[n]).reshape(-1,3);print('FBX in three.js',k,n,len(p),'worst mm (skin->game) %.4f'%(cKDTree(p).query(ref(k)[U])[0].max()*1000),'bbox',p.min(0).round(3),p.max(0).round(3))
w=json.load(open(S+'ingame.json'))
for k,v in w.items():a=np.array(v).reshape(-1,3);n=int(len(a)*.9);print('in game',k,'worst mm %.4f'%(cKDTree(ref(k)).query(a[:n])[0].max()*1000))
