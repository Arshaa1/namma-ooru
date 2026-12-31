# everything the master needs of the new hand, in one small file (right hand, in the resting space of the master)
from pose import *
nl=np.load('nails.npz');d=dict(P=P0.astype('f4'),T=TR.astype('u2'),W=W4.astype('f4'),UV=K['UV'].astype('f4'),isl=K['isl'].astype('u1'),arm=(K['arm']-40872).clip(-1).astype('i2'),new=K['new'],keep=K['keep'].astype('i4'),gone=K['gone_from'].astype('i4'),C=K['C'],joints=np.array([JR[n] for n in FN+('thumb',)]),openM=np.array([m for m in json.load(open('poses.json'))['open']['m']]))
for k,v in SH.items():d['sh_'+k]=v.astype('f4')
np.savez_compressed('/home/user/namma-ooru/tools/master/hand/hand.npz',**d)
po=json.load(open('poses.json'));json.dump({k:{'turn':np.array(v['m']).round(5).tolist(),**({'obj':v['obj']} if v.get('obj') else {})} for k,v in po.items()},open('/home/user/namma-ooru/tools/master/hand/poses.json','w'),separators=(',',':'))
json.dump({'x':SI['x'],'y':SI['y'],'max':[90,105,70],'max_thumb':[40,55,75]},open('/home/user/namma-ooru/tools/master/hand/strength.json','w'))
