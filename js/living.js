// Eyes and skin of a grown woman, close up. Methods ported and cut down for a phone from Humanoit (https://github.com/azakhary/humanoit), MIT License,
// Copyright (c) 2026 Avetis Zakharyan and Humanoit contributors; the licence text is in lib/humanoit-LICENSE.txt. From src/portrait/cornea.js: the light bends at the
// cornea, so the iris lies deep in the eye and moves behind the clear dome. From src/skin/material.js: zones of oil, flush and mottling. No model or picture of theirs is used.
const EYE = `uniform sampler2D uIris; float eyGlint = 0.0;
`;
export function deepEyes(m, iris, grown) {
  m.onBeforeCompile = (sh) => { sh.uniforms.uIris = { value: iris };
    sh.fragmentShader = EYE + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    { vec2 q = (vMapUv - vec2(0.4932, 0.4985)) / 0.0765, qx = dFdx(q), qy = dFdy(q); vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), N = normalize(vNormal), V = normalize(vViewPosition); if (dot(N, V) < 0.0) N = -N;
      float det = qx.x * qy.y - qx.y * qy.x, r = length(q);${grown ? ' { float an = atan(q.y, q.x), ve = sin(an * 19.0 + 2.2 * sin(r * 5.0 + an * 3.0)) * sin(an * 7.0 - r * 4.0); diffuseColor.rgb = vec3(0.6, 0.565, 0.54) * mix(vec3(1.0), vec3(1.0, 0.95, 0.94), smoothstep(0.6, 1.0, ve) * smoothstep(1.3, 1.9, r)); }   // the white of the eye with a few fine veins\n' : ''} vec2 qa = qx / (0.5 * 2.2), qb = qy / (0.5 * 2.2);
      if (r < 1.12 && abs(det) > 1e-12) { vec3 T = normalize((px * qy.y - py * qx.y) / det), B = normalize((py * qx.x - px * qy.x) / det), v = vec3(dot(V, T), dot(V, B), max(0.2, dot(V, N)));
        vec2 dome = q / 1.39; vec3 cap = normalize(vec3(dome, sqrt(max(0.01, 1.0 - dot(dome, dome))))), ray = refract(-normalize(v), cap, 1.0 / 1.336), ax = refract(vec3(0.0, 0.0, -1.0), cap, 1.0 / 1.336);
        vec2 go = (ray.xy / max(0.32, -ray.z) - ax.xy / max(0.32, -ax.z)) * 0.46 * max(0.0, 1.0 - r * r);
        if (dot(go, go) > 1e-6) { float d = dot(q, normalize(go)), far = max(0.001, sqrt(max(0.0, d * d + 1.0 - r * r)) - d); go *= inversesqrt(1.0 + dot(go, go) / (far * far)); }
        vec4 a = textureGrad(uIris, (q + go) / 2.2 + 0.5, qa, qb), b = textureGrad(uIris, (q + go * 0.9) / 2.2 + 0.5, qa, qb); vec3 c = mix(a.rgb, b.rgb, 0.33 * b.a) * (1.0 + 0.5 * (a.a - 0.5));
        ${grown ? 'c = mix(vec3(dot(c, vec3(0.4, 0.5, 0.1))), c, 0.86) * vec3(0.94, 1.1, 0.84) + vec3(0.004, 0.0033, 0.0) * smoothstep(0.3, 0.45, r);   // warm brown\n' : ''} diffuseColor.rgb = mix(c, vec3(0.6, 0.565, 0.54), smoothstep(${grown ? '0.88, 1.12' : '0.93, 1.1'}, r));
        vec3 wet = normalize(T * cap.x + B * cap.y + N * cap.z), R = reflect(-V, wet); ${grown ? 'vec3 L = normalize(vec3(-0.07, 0.5, 0.86)), S = normalize(cross(vec3(0.0, 1.0, 0.0), L)), H = cross(L, S); vec2 w = vec2(dot(R, S), dot(R, H)) / max(0.05, dot(R, L)); w.y += 0.22 * w.x * w.x; vec2 e = abs(w) / vec2(0.36, 0.25), pane = smoothstep(0.02, 0.05, abs(w - vec2(0.03, -0.02))); eyGlint = dot(R, L) < 0.1 ? 0.0 : (1.0 - smoothstep(0.8, 1.06, pow(pow(e.x, 5.0) + pow(e.y, 5.0), 0.2))) * (0.62 + 0.38 * pane.x * pane.y) * (0.7 + 0.3 * smoothstep(-0.25, 0.2, w.y)) * (1.0 - smoothstep(0.85, 1.0, r)); }' : 'eyGlint = smoothstep(0.965, 0.985, dot(R, normalize(vec3(-0.3, 0.5, 0.8)))) * (1.0 - smoothstep(0.85, 1.0, r)); }'}   // a window in the eye: it stays where the light is
      if (abs(det) > 1e-12) { float up = dot((px * qy.y - py * qx.y) / det * q.x + (py * qx.x - px * qy.x) / det * q.y, vec3(0.0, 1.0, 0.0)) * 1000.0; diffuseColor.rgb *= (1.0 - ${grown ? '0.62 * smoothstep(1.2, 5.0, up)' : '0.5 * smoothstep(0.8, 5.2, up)'}) * (1.0 - 0.12 * smoothstep(1.2, 3.0, r));${grown ? ' diffuseColor.rgb *= 1.0 + 0.55 * (1.0 - smoothstep(-4.5, 1.5, up)) * (1.0 - smoothstep(0.86, 1.0, r)) * smoothstep(0.3, 0.42, r);' : ''} }${grown ? ' diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(1.32, 1.3, 1.33), vec3(0.9, 0.7, 0.66), smoothstep(1.2, 2.25, r)), smoothstep(0.95, 1.15, r));' : ''} }`).replace('#include <opaque_fragment>', (grown ? 'outgoingLight -= reflectedLight.indirectSpecular * 0.9;\n' : '') + 'outgoingLight += irradiance * RECIPROCAL_PI * eyGlint * 0.75;\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'deepeye' + (grown ? 'g' : ''); return m;
}
// goes into the skin's own shader after its colour is known: vBp is the place on the resting body, skn the noise that is already there
export const skinZones = `
    float szOil = 0.0;
    { float near = 1.0 - smoothstep(1.6, 4.5, length(vViewPosition)); if (near > 0.0) { vec2 q = vec2(abs(vBp.x), vBp.y - 1.658) * 1000.0; float face = smoothstep(1.53, 1.565, vBp.y), front = smoothstep(0.03, 0.075, vBp.z) * face;
      #define AT(c, s) exp(-dot((q - c) / s, (q - c) / s))
      float nose = AT(vec2(0.0, -34.0), vec2(12.0, 14.0)) + 0.6 * AT(vec2(0.0, -14.0), vec2(6.0, 18.0)), cheek = AT(vec2(39.0, -30.0), vec2(22.0, 17.0)), brow = AT(vec2(0.0, 34.0), vec2(34.0, 17.0)), chin = AT(vec2(0.0, -88.0), vec2(16.0, 10.0));
      float broad = skn(vBp * 62.0) * 0.65 + skn(vBp * 151.0) * 0.35, fine = skn(vBp * 420.0), flush = front * (0.24 * cheek + 0.2 * nose + 0.08 * chin) + 0.07 * (broad - 0.5) + 0.1 * (fine - 0.5);
      diffuseColor.rgb *= mix(vec3(1.0), exp(vec3(0.12, -0.34, -0.23) * flush) * (1.0 + 0.05 * (fine - 0.5)), near);
      szOil = near * front * clamp(0.55 * nose + 0.62 * brow + 0.6 * chin + 0.34 * AT(vec2(40.0, -20.0), vec2(16.0, 10.0)), 0.0, 0.8) * (0.55 + 0.9 * fine); } }`;
// one more, tighter reflection where the skin is oily: the broad shine of the tissue below, the small one of the film above
export const skinOil = `
    #if NUM_DIR_LIGHTS > 0
    if (szOil > 0.01) { PhysicalMaterial oily = material; oily.roughness = 0.44; float nl = clamp(dot(normal, directLight.direction), 0.0, 1.0); reflectedLight.directSpecular += directLight.color * nl * szOil * (BRDF_GGX(directLight.direction, geometryViewDir, normal, oily) - 0.75 * BRDF_GGX(directLight.direction, geometryViewDir, normal, material)); }
    #endif`;
