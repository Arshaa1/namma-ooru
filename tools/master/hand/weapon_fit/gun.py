# gun.py pics out.png pose[:aimx,aimy] ... ; helpers: ev, skin(pose)
import sys,json,urllib.request,base64,io,numpy as np
from PIL import Image
def ev(js,u='eval'):
    r=urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:'+__import__('os').environ.get('P','8501')+'/'+u,data=js.encode()),timeout=110).read().decode()
    if r.startswith('ERR'):raise SystemExit(r)
    return json.loads(r) if u=='eval' else r
def go(p,look='real'):
    k,*a=p.split(':');x,y=map(float,a[0].split(',')) if a else (0,0)
    ev(f"R.setLook('{look}');for(const k in R.known)if(/hand|rifle|laun/.test(k))delete R.known[k];R.go('{k}');R.aim.to=[{x},{y}];for(let i=0;i<14;i++)R.step(.3,1e9);R.scene.updateMatrixWorld(true);return 1")
def shot(a,el=4,h=2.05,c=(0,.9,.12),px=(700,1000)):
    return Image.open(io.BytesIO(base64.b64decode(ev(f"const c=R.camera;R.renderer.setPixelRatio(1);R.renderer.setSize({px[0]},{px[1]},false);c.clearViewOffset();c.aspect={px[0]/px[1]};c.updateProjectionMatrix();const f=Math.tan(c.fov*Math.PI/360)*2,d={h}/f,a={a}*Math.PI/180,e={el}*Math.PI/180;c.position.set({c[0]}+d*Math.sin(a)*Math.cos(e),{c[1]}+d*Math.sin(e),{c[2]}+d*Math.cos(a)*Math.cos(e));c.lookAt({c[0]},{c[1]},{c[2]});c.updateMatrixWorld(true);R.renderer.render(R.scene,c);return R.renderer.domElement.toDataURL()").split(',')[1]))).convert('RGB')
def sheet(rows,out):
    w=max(sum(i.width for i in r) for r in rows);h=sum(max(i.height for i in r) for r in rows);o=Image.new('RGB',(w,h),'white');y=0
    for r in rows:
        x=0
        for i in r:o.paste(i,(x,y));x+=i.width
        y+=max(i.height for i in r)
    o.save(out)
def skin():
    q=ev("const o=[];for(const m of R.meshes){if(!m.isSkinnedMesh||m.userData.fine||m.userData.kind==='hair')continue;const n=m.geometry.attributes.position.count,a=new Float32Array(n*3),v=new R.THREE.Vector3();for(let i=0;i<n;i++){m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld);v.toArray(a,i*3)}let s='';const b=new Uint8Array(a.buffer);for(let i=0;i<b.length;i+=30000)s+=String.fromCharCode(...b.subarray(i,i+30000));o.push([m.name,m.userData.kind,btoa(s),Array.from(m.geometry.index.array)])}return [o,R.aim.O&&R.aim.O.elements,R.aim.miss]")
    return {k:(kind,np.frombuffer(base64.b64decode(b),'<f4').reshape(-1,3).astype(float),np.array(t).reshape(-1,3)) for k,kind,b,t in q[0]},(np.array(q[1]).reshape(4,4).T if q[1] else None),q[2]
if __name__=='__main__':
    if sys.argv[1]=='pics':
        rows=[]
        for p in sys.argv[3:]:go(p);rows.append([shot(a) for a in(0,90,180,-90)])
        sheet(rows,sys.argv[2])
def body():
    q=ev("const o={};for(const n in R.bone)o[n]=R.bone[n].getWorldPosition(new R.THREE.Vector3()).toArray();return o");p={k:np.array(v) for k,v in q.items()};u=lambda a:a/np.linalg.norm(a);an=lambda a,b:float(np.degrees(np.arccos(np.clip(u(a)@u(b),-1,1))));o={}
    for s in 'rl':o['elbow_'+s]=an(p['lowerarm_'+s]-p['upperarm_'+s],p['hand_'+s]-p['lowerarm_'+s]);o['wrist_'+s]=an(p['hand_'+s]-p['lowerarm_'+s],p['middle_01_'+s]-p['hand_'+s]);o['knee_'+s]=an(p['calf_'+s]-p['thigh_'+s],p['foot_'+s]-p['calf_'+s])
    m=0;c=0
    for w,a,b,t in((8.1,'Head','Head',0),(43,'pelvis','neck_01',.5),(6,'pelvis','pelvis',0))+sum([((2.7,'upperarm_'+s,'lowerarm_'+s,.45),(1.6,'lowerarm_'+s,'hand_'+s,.45),(.6,'hand_'+s,'middle_01_'+s,.8),(10,'thigh_'+s,'calf_'+s,.43),(4.3,'calf_'+s,'foot_'+s,.43),(1.4,'foot_'+s,'ball_'+s,.5)) for s in 'rl'],()):m+=w;c=c+w*(p[a]*(1-t)+p[b]*t)
    c/=m;o['com']=(c[[0,2]]*1000).round().tolist();o['feet']={s:[(p['foot_'+s][[0,2]]*1000).round().tolist(),(p['ball_'+s][[0,2]]*1000).round().tolist()] for s in 'rl'};return {k:(round(v,1) if isinstance(v,float) else v) for k,v in o.items()}
