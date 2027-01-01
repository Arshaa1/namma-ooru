// Real hair: strips with many painted strands. The light on it follows the direction of every strand, so the shine moves when she or the light turns (after Kajiya and Kay, own code).
import * as THREE from 'three';
// the direction of the strands at every point, from the picture coordinates (down the picture = from root to tip)
export const addAlong = (g) => { const P = g.attributes.position.array, U = g.attributes.uv.array, I = g.index.array, O = new Float32Array(P.length); for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t], I[t + 1], I[t + 2]], u1 = U[b * 2] - U[a * 2], v1 = U[b * 2 + 1] - U[a * 2 + 1], u2 = U[c * 2] - U[a * 2], v2 = U[c * 2 + 1] - U[a * 2 + 1], k = u1 * v2 - u2 * v1; if (Math.abs(k) < 1e-12) continue; const s = Math.sign(k), o = [0, 1, 2].map((j) => s * (u1 * (P[c * 3 + j] - P[a * 3 + j]) - u2 * (P[b * 3 + j] - P[a * 3 + j]))), l = Math.hypot(...o) || 1; for (const i of [a, b, c]) for (let j = 0; j < 3; j++) O[i * 3 + j] += o[j] / l; }
  for (let i = 0; i < O.length; i += 3) { const l = Math.hypot(O[i], O[i + 1], O[i + 2]) || 1; O[i] /= l; O[i + 1] /= l; O[i + 2] /= l; } g.setAttribute('along', new THREE.BufferAttribute(O, 3)); };
const LIGHT = `
uniform vec3 hairTint; varying vec3 vAlong; varying vec3 vHair; float hairTone;
void RE_Direct_Hair(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){
 vec3 L=directLight.direction,T=normalize(vAlong),H=normalize(L+geometryViewDir);float nl=dot(geometryNormal,L),tl=dot(T,L),wrap=clamp((nl+.3)/1.3,0.,1.),open=vHair.r;
 reflectedLight.directDiffuse+=directLight.color*BRDF_Lambert(material.diffuseColor)*wrap*mix(1.,sqrt(max(0.,1.-tl*tl)),.7)*mix(.5,1.,open);
 float j=(hairTone-.45)*.34+(vHair.g-.5)*.10;float a=dot(normalize(T+geometryNormal*(.07+j)),H),b=dot(normalize(T-geometryNormal*(.16-j)),H);float s1=sqrt(max(0.,1.-a*a)),s2=sqrt(max(0.,1.-b*b));
 float face=smoothstep(-.15,.45,nl)*open*open;
 reflectedLight.directSpecular+=directLight.color*face*(vec3(.125,.120,.118)*pow(s1,70.)*(.35+hairTone*1.3)+hairTint*pow(s2,14.)*(.3+1.6*hairTone));
}
#undef RE_Direct
#define RE_Direct RE_Direct_Hair
`;
// two passes over the same strips: first what is thick enough, solid; then the soft rest (thin ends, edges, baby hairs) laid over it. Looks the same on every phone
export const hairMaterial = (map, soft) => {
  map.anisotropy = 4; const m = new THREE.MeshStandardMaterial({ map, roughness: .5, metalness: 0, side: THREE.DoubleSide, vertexColors: false, alphaTest: .5, transparent: !!soft, depthWrite: !soft, shadowSide: THREE.DoubleSide }); m.defines = { ...m.defines, SOFT: +!!soft }; m.color.setRGB(0.052, .039, .034);
  m.onBeforeCompile = (h) => { h.uniforms.hairTint = { value: new THREE.Color(.062, .045, .036) };
    h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 along;attribute vec3 color;varying vec3 vAlong;varying vec3 vHair;').replace('#include <skinnormal_vertex>', '#include <skinnormal_vertex>\nvec3 al=along;\n#ifdef USE_SKINNING\nal=(skinMatrix*vec4(along,0.)).xyz;\n#endif\nvAlong=normalMatrix*al;vHair=color;');
    h.fragmentShader = h.fragmentShader.replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n' + LIGHT)
      .replace('#include <map_fragment>', `vec4 hx=texture2D(map,vMapUv,.5);hairTone=dot(hx.rgb,vec3(.333));vec2 tx=vMapUv*vec2(textureSize(map,0));float lod=max(0.,.5*log2(max(dot(dFdx(tx),dFdx(tx)),dot(dFdy(tx),dFdy(tx)))));
 diffuseColor.rgb*=hx.rgb*(.30+1.55*hairTone)*mix(vec3(2.9,2.2,1.85),vec3(1.),mix(1.,smoothstep(.02,.24,vMapUv.y),vHair.b))*mix(.75,1.3,vHair.g)*vHair.r;diffuseColor.a=clamp(hx.a*(1.+(lod+.5)*.28),0.,1.);if(vMapUv.x>.626&&vMapUv.x<.937)diffuseColor.a=min(diffuseColor.a,.71)*(vMapUv.x>.875?1.-smoothstep(1.5,3.6,lod):1.);`)
      .replace('#include <alphatest_fragment>', 'if(SOFT==1){if(diffuseColor.a>=.72||diffuseColor.a<.02)discard;diffuseColor.a=pow(diffuseColor.a/.72,1.35);}else if(diffuseColor.a<.72)discard;')
      // the room's colour step (neutral) takes dark colours down to black: here the same step backwards, so that the hair comes out as it was meant
      .replace('#include <opaque_fragment>', `#ifdef TONE_MAPPING
 {outgoingLight+=vec3(.0135,.0085,.0058)*vHair.b*(1.-smoothstep(.04,.34,vMapUv.y));float m=min(outgoingLight.r,min(outgoingLight.g,outgoingLight.b));if(m<.04)outgoingLight+=sqrt(max(m,0.)/6.25)-m;}
#endif
#include <opaque_fragment>`)
      // the room mirrors along the strand, not as on plastic; light from around goes less into the depth of the hair
      .replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''))
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
 {vec3 T=normalize(vAlong),B=normalize(geometryViewDir-T*dot(geometryViewDir,T));vec3 e=getIBLRadiance(geometryViewDir,normalize(mix(normal,B,.55)),.4);reflectedLight.indirectSpecular=(e+vec3(.19))*vec3(.046,.044,.044)*(.15+hairTone*1.5)*vHair.r*vHair.r*.8;reflectedLight.indirectDiffuse*=mix(.5,1.7,vHair.r);}`); };
  return m; };
export const bandMaterial = () => { const m = new THREE.MeshStandardMaterial({ roughness: .8 }); m.color.setRGB(.012, .012, .014); return m; };
