import json,urllib.request,numpy as np
def ev(p,js):return json.loads(urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{p}/eval',data=js.encode()),timeout=110).read().decode())
P=ev(8501,"return Object.keys(R.POSES)");print(P);o={}
nm=ev(8501,"return R.skeleton.bones.map(b=>b.name)")
for k in P:
    r=ev(8501,f"R.go('{k}');for(let i=0;i<12;i++)R.step(.3,1e9);R.scene.updateMatrixWorld(true);return [R.skeleton.bones.map(b=>b.matrixWorld.toArray()),R.strengths]");o[k]=r
json.dump({'names':nm,'poses':o},open('poses.json','w'));print(sorted(o['squat'][1])[:12],len(o['squat'][1]))
