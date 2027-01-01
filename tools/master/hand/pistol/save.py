# save.py right left : the found hands into ../make/grip_*.json
from common import *
a,b=ARGS[:2];R,L,F=[json.load(open(SCR+n+'.json')) for n in(f'pr_{a}',f'pl_{b}',f'pf_{a}')];put=lambda n,t,x,q:json.dump({'type':t,'x':x,**{k:q[k] for k in('m','inside','gap')}},open(HF+f'/make/grip_{n}.json','w'))
put('handgun','trigger',R['x'],R);put('support','two-hand',L['x'],L)
for n in('straight','press'):put('handgun_'+n,'trigger',F[n],{**R,'gap':{}})
