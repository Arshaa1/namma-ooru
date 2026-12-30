// Most of the village never moves. Where a thing stands is worked out again only when it, or something that carries it, has moved.
import { Object3D } from 'three';
let V = 1;
export const still = { on: false };   // while a picture is drawn, whatever is hidden can wait: it catches up by itself once it is shown
function local(o) {   // did its own place, turn or size change?
  const p = o.position, q = o.quaternion, s = o.scale, c = o._was;
  if (c && c[0] === p.x && c[1] === p.y && c[2] === p.z && c[3] === q._x && c[4] === q._y && c[5] === q._z && c[6] === q._w && c[7] === s.x && c[8] === s.y && c[9] === s.z) return;
  const k = c || (o._was = new Float64Array(10)); k[0] = p.x; k[1] = p.y; k[2] = p.z; k[3] = q._x; k[4] = q._y; k[5] = q._z; k[6] = q._w; k[7] = s.x; k[8] = s.y; k[9] = s.z;
  o.updateMatrix();
}
function world(o, force) {
  if (o.matrixAutoUpdate) local(o);
  const P = o.parent; if (!force && !o.matrixWorldNeedsUpdate && o._par === P && (!P || o._pv === P._wv)) return false;
  if (o.matrixWorldAutoUpdate) { if (P) o.matrixWorld.multiplyMatrices(P.matrixWorld, o.matrix); else o.matrixWorld.copy(o.matrix); }
  o._par = P; o._pv = P ? P._wv : 0; o._wv = ++V; o.matrixWorldNeedsUpdate = false; return true;
}
Object3D.prototype.updateMatrixWorld = function (force) { if (still.on && !force && !this.visible) return; world(this, force); const c = this.children; for (let i = 0, l = c.length; i < l; i++) c[i].updateMatrixWorld(force); };
Object3D.prototype.updateWorldMatrix = function (up, down, force = false) {
  if (up && this.parent) this.parent.updateWorldMatrix(true, false);
  const did = world(this, force); if (down) { const c = this.children; for (let i = 0, l = c.length; i < l; i++) c[i].updateWorldMatrix(false, true, force); } return did;
};
