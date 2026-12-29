// Long hair, plaits, ponytails and the flowers in them swing: they lag behind when we start, turn, run, jump and land. The hair bends in the picture card, so it costs next to nothing.
import * as THREE from 'three';
const _p = new THREE.Vector3(), LOW = 1.5;
export class HairSwing {
  constructor(top, len = 0.5) { this.len = 1 / len; this.u = { value: new THREE.Vector4(0, 0, 0, top) }; this.o = new THREE.Vector3(); this.v = new THREE.Vector3(); this.p = null; this.pv = new THREE.Vector3(); this.on = false; }
  // hair that ends above the neck stays still
  dress(m) {
    const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); if (g.boundingBox.min.y > LOW || m.material.userData.sw) return; this.on = true; const mat = m.material, was = mat.onBeforeCompile, key = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '', u = this.u; mat.userData.sw = 1;
    mat.onBeforeCompile = (sh, r) => { if (was) was.call(mat, sh, r); sh.uniforms.uSw = u; sh.vertexShader = 'uniform vec4 uSw;\n' + sh.vertexShader.replace('#include <project_vertex>', `{ float h = max(uSw.w - position.y, 0.0) * ${this.len.toFixed(2)}, k = min(h * h * 0.75 + h * 0.25, 1.5), f = smoothstep(-0.02, 0.05, position.z); transformed += k * vec3(uSw.x, uSw.y, mix(min(uSw.z, 0.0), max(uSw.z, 0.0) * 0.6, f)); }\n#include <project_vertex>`); };
    mat.customProgramCacheKey = () => 'swing' + this.len.toFixed(2) + (/undercap/.test(key) ? 'undercap' : key.length + ':' + (was ? was.toString().length : 0)); mat.needsUpdate = true;
  }
  step(dt, head, ry, still, calm = 1) {
    if (!this.on || dt <= 0) return; const e = head.matrixWorld.elements, bx = -Math.sin(ry) * 0.12, bz = -Math.cos(ry) * 0.12; _p.set(e[12] + bx, e[13], e[14] + bz);
    if (!this.p || still || _p.distanceTo(this.p) > 1.5 + dt * 30) { this.p = (this.p || new THREE.Vector3()).copy(_p); this.pv.set(0, 0, 0); this.o.set(0, 0, 0); this.v.set(0, 0, 0); this.put(); return; }
    dt = Math.max(dt, 0.004); const c = Math.cos(ry), s = Math.sin(ry), wx = (_p.x - this.p.x) / dt, wy = (_p.y - this.p.y) / dt, wz = (_p.z - this.p.z) / dt; this.p.copy(_p);
    const vx = (wx * c - wz * s) * calm, vz = (wx * s + wz * c) * calm, vy = wy, k = Math.min(1, dt * 30), ax = vx - this.pv.x, ay = vy - this.pv.y, az = vz - this.pv.z; this.pv.x += ax * k; this.pv.y += ay * k; this.pv.z += az * k;
    const cl = (x, m) => Math.max(-m, Math.min(m, x)), tx = cl(-this.pv.x * 0.045, 0.12), ty = Math.max(0, cl(-this.pv.y * 0.05, 0.16)) + Math.min(0.06, Math.abs(this.pv.z) * 0.007), tz = cl(-this.pv.z * 0.04, 0.17);
    this.v.x -= ax * k * 0.3; this.v.y -= cl(ay * k * 0.3, 0.8); this.v.z -= az * k * 0.3;
    let left = Math.min(dt, 0.1); while (left > 0) { const h = Math.min(left, 0.016); left -= h; this.v.x += (95 * (tx - this.o.x) - 7 * this.v.x) * h; this.v.y += (130 * (ty - this.o.y) - 11 * this.v.y) * h; this.v.z += (95 * (tz - this.o.z) - 7 * this.v.z) * h; this.o.addScaledVector(this.v, h); }
    this.o.x = cl(this.o.x, 0.15); this.o.y = Math.max(-0.02, Math.min(0.12, this.o.y)); this.o.z = cl(this.o.z, 0.2); this.put();
  }
  put() { this.u.value.x = this.o.x; this.u.value.y = this.o.y; this.u.value.z = this.o.z; }
}
