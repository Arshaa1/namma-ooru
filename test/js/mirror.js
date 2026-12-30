// Mirrors that really show the room and whoever stands in front of them. The picture is drawn from behind the glass, only for the
// nearest mirror we can see and only as big as the glass, so it costs next to nothing anywhere else.
import * as THREE from 'three';
const list = new Set(), TINT = new THREE.Vector3(0.95, 0.97, 0.97);
export function mirrorMat() {
  return new THREE.ShaderMaterial({ uniforms: { map: { value: null }, on: { value: 0 }, tint: { value: TINT }, half2: { value: new THREE.Vector2(0.5, 0.5) } },
    vertexShader: 'varying vec2 q; uniform vec2 half2; void main() { q = position.xy / half2; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 q; uniform sampler2D map; uniform float on; uniform vec3 tint; void main() { vec3 g = mix(vec3(0.52, 0.56, 0.57), vec3(0.72, 0.76, 0.77), smoothstep(-0.9, 0.9, q.x * 0.4 + q.y * 0.7)); vec3 c = texture2D(map, vec2(0.5 - q.x * 0.5, 0.5 + q.y * 0.5)).rgb * tint; c = 1.0 - pow(1.0 - min(c, 1.0), vec3(1.3)); gl_FragColor = vec4(mix(g, c, on), 1.0); }' });
}
// makes any flat glass (its own front is +z) a mirror
export function asMirror(m) { m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, u = mirrorMat(); u.uniforms.half2.value.set((b.max.x - b.min.x) / 2, (b.max.y - b.min.y) / 2); m.material = u; m.castShadow = false; m.userData.live = true; m.userData.half = u.uniforms.half2.value; list.add(m); return m; }
export function createMirrors(renderer, scene, camera, { low = () => false, hide = () => [] } = {}) {
  const cam = new THREE.PerspectiveCamera(), C = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), N = new THREE.Vector3(), E = new THREE.Vector3(), R = new THREE.Vector3(), B = new THREE.Matrix4(), vp = new THREE.Vector4(), size = new THREE.Vector2(), F = new THREE.Frustum(), PM = new THREE.Matrix4(), S = new THREE.Sphere(); let n = 0;
  const shown = (o) => { for (let a = o; a; a = a.parent) { if (!a.visible) return false; if (a === scene) return true; } return false; };
  const axes = (m) => { const e = m.matrixWorld; C.setFromMatrixPosition(e); X.setFromMatrixColumn(e, 0); Y.setFromMatrixColumn(e, 1); const sx = X.length(), sy = Y.length(); X.divideScalar(sx); Y.divideScalar(sy); N.crossVectors(X, Y); return [m.userData.half.x * sx, m.userData.half.y * sy]; };
  function draw() {
    if (!list.size) return; if (++n % 900 === 0) for (const m of list) if (m.userData.temp) { let a = m; while (a.parent) a = a.parent; if (a !== scene) list.delete(m); }   // a shop that was taken down
    camera.updateMatrixWorld(); E.setFromMatrixPosition(camera.matrixWorld); F.setFromProjectionMatrix(PM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); let best = null, bd = 9;
    for (const m of list) { C.setFromMatrixPosition(m.matrixWorld); const d = C.distanceTo(E); if (d > bd || !shown(m)) continue; const [hx, hy] = axes(m); if (R.subVectors(E, C).dot(N) < 0.12) continue; S.center.copy(C); S.radius = Math.hypot(hx, hy); if (!F.intersectsSphere(S)) continue; best = m; bd = d; }
    if (!best) return; const u = best.material.uniforms, step = bd < 4 ? 2 : 6; if (u.on.value && n % step) return;
    const [hx, hy] = axes(best), d = R.subVectors(E, C).dot(N), near = d + 0.05, k = near / d; cam.position.copy(E).addScaledVector(N, -2 * d); R.subVectors(C, cam.position);
    // we look out through the glass from behind it: the glass is exactly the edge of the picture
    B.makeBasis(X.clone().negate(), Y, N.clone().negate()); cam.quaternion.setFromRotationMatrix(B); const cx = -R.dot(X), cy = R.dot(Y); cam.near = near; cam.far = near + 40; cam.updateMatrixWorld(true); cam.projectionMatrix.makePerspective((cx - hx) * k, (cx + hx) * k, (cy + hy) * k, (cy - hy) * k, near, cam.far, cam.coordinateSystem); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    renderer.getDrawingBufferSize(size); const top = low() ? 300 : 560, q = Math.min(top / Math.max(hx, hy), size.x / hx, size.y / hy), w = Math.max(16, Math.floor(hx * q)), h = Math.max(16, Math.floor(hy * q)); let t = u.map.value;
    if (!t || t.image.width !== w || t.image.height !== h) { if (t) t.dispose(); t = u.map.value = new THREE.FramebufferTexture(w, h); t.minFilter = t.magFilter = THREE.LinearFilter; }
    const pr = renderer.getPixelRatio(), auto = renderer.shadowMap.autoUpdate, off = hide().filter((o) => o && o.visible); renderer.getViewport(vp); off.forEach((o) => { o.visible = false; }); renderer.shadowMap.autoUpdate = false;
    try { renderer.setViewport(0, 0, w / pr, h / pr); renderer.setScissor(0, 0, w / pr, h / pr); renderer.setScissorTest(true); renderer.render(scene, cam); renderer.copyFramebufferToTexture(t); u.on.value = 1; } finally { renderer.setScissorTest(false); renderer.setViewport(vp); renderer.shadowMap.autoUpdate = auto; off.forEach((o) => { o.visible = true; }); }
  }
  // the mirror somebody at p stands before: where the glass is, and which way to it
  function before(p, far = 1.7) { let r = null, b = far; for (const m of list) { C.setFromMatrixPosition(m.matrixWorld); if (Math.abs(C.x - p.x) > 3 || Math.abs(C.z - p.z) > 3 || !shown(m)) continue; const [hx] = axes(m); R.set(p.x - C.x, 0, p.z - C.z); const d = R.dot(N), s = R.dot(X); if (d < 0.15 || d > b || Math.abs(s) > hx + 0.35) continue; b = d; r = { m, d, side: s, x: C.x, y: C.y, z: C.z, ry: Math.atan2(-N.x, -N.z), X: [X.x, X.z] }; } return r; }
  return { draw, before, list };
}
