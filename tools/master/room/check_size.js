// node check_size.js : what the test room loads. Lite (with all code) must stay under 5 MB; Full must not grow above what the owner has seen
const fs=require('fs'),path=require('path'),R=path.resolve(__dirname,'../../../test-room'),F=eval('('+fs.readFileSync(R+'/files.js','utf8').split('export default ')[1].replace(/;\s*$/,'')+')'),size=f=>fs.statSync(path.join(R,f)).size,MB=x=>(x/1e6).toFixed(2)+' MB';
const FULL=5.99e6,code=['index.html','room.js','activities.js','grips.js','hands.js','parts.js','hair.js','files.js','lib/three.min.js'].reduce((a,f)=>a+size(f),0),lite=code+size(F.lite.file),full=['face','feet','rest'].reduce((a,k)=>a+size(F[k].file),0),tri=k=>k.reduce((a,x)=>a+F[x].triangles,0);
console.log('Lite, first opening',MB(lite),'(code',MB(code)+'),',tri(['lite']),'triangles. Next opening',MB(code));console.log('Full, on top',MB(full)+',',tri(['face','feet','rest']),'triangles. Parts:',['face','feet','rest','hair'].map(k=>k+' '+MB(size(F[k].file))).join(', '));
if(F.swim)console.log('Sports swimsuit, only when chosen',MB(size(F.swim.file))+',',tri(['swim']),'triangles (her skin under it included)');
for(const k of['pony','ponyfine'])if(F[k])console.log(k==='pony'?'Ponytail, light':'Ponytail, fine',MB(size(F[k].file))+',',tri([k]),'triangles (only when chosen)');
if(lite>5e6||full>FULL){console.log('TOO BIG');process.exit(1)}
