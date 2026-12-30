import * as THREE from 'three';

const std = (c, rough = 0.85) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: 0 });

export const SKIN_TONES = ['#f1c9a5', '#e0ac82', '#c68642', '#a1683a', '#7b4a2a', '#5a3622', '#bd885b', '#a86f49'];
export const HAIR_COLORS = ['#1b1210', '#3b2a20', '#6b4a2b', '#a0522d', '#c9a227', '#8a8a8a'];
export const SHIRT_COLORS = ['#3b7dd8', '#e56b9a', '#2f9e6b', '#e9a23b', '#8a5ad6', '#d94f4f'];

// Face texture: selfie (if any) cropped to an oval over the skin tone
export function makeFaceTexture(selfieImg, skin) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = skin; x.fillRect(0, 0, 256, 256);
  if (selfieImg) {
    x.save();
    x.beginPath(); x.ellipse(128, 132, 108, 124, 0, 0, Math.PI * 2); x.clip();
    const sw = selfieImg.naturalWidth || selfieImg.width, sh = selfieImg.naturalHeight || selfieImg.height, s = Math.min(sw, sh) * 0.5;
    x.drawImage(selfieImg, sw / 2 - s / 2, sh * 0.44 - s / 2, s, s, 0, 0, 256, 256);
    x.restore();
    // soft edge blend into the skin tone
    const g = x.createRadialGradient(128, 132, 80, 128, 132, 124);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, skin);
    x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  } else {
    x.fillStyle = '#fff'; x.beginPath(); x.ellipse(90, 118, 17, 11, 0, 0, 7); x.ellipse(166, 118, 17, 11, 0, 0, 7); x.fill();
    x.fillStyle = '#3b2a20'; x.beginPath(); x.arc(92, 119, 8, 0, 7); x.arc(164, 119, 8, 0, 7); x.fill();
    x.strokeStyle = '#3b2a20'; x.lineWidth = 7; x.lineCap = 'round';
    x.beginPath(); x.moveTo(66, 92); x.quadraticCurveTo(90, 80, 114, 92); x.moveTo(142, 92); x.quadraticCurveTo(166, 80, 190, 92); x.stroke();
    x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 5; x.beginPath(); x.moveTo(128, 124); x.quadraticCurveTo(138, 156, 126, 160); x.stroke();
    x.strokeStyle = '#a04a4a'; x.lineWidth = 7; x.beginPath(); x.arc(128, 172, 24, 0.3, Math.PI - 0.3); x.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// Torso: lathe profile (radius by height) squashed front to back for a natural cross-section
function torsoGeo(b) {
  const w = b === 1
    ? [[0.04, 0.9], [0.17, 0.92], [0.185, 1.0], [0.135, 1.1], [0.15, 1.24], [0.165, 1.34], [0.15, 1.43], [0.07, 1.48], [0.045, 1.5]]
    : [[0.04, 0.9], [0.165, 0.92], [0.17, 1.0], [0.155, 1.12], [0.175, 1.26], [0.195, 1.37], [0.17, 1.45], [0.075, 1.49], [0.05, 1.5]];
  const g = new THREE.LatheGeometry(w.map(([r, y]) => new THREE.Vector2(r, y)), 28);
  g.scale(1.12, 1, 0.74); return g;
}

// Stylized human, ~1.75 units tall. Faces +Z.
export class Avatar {
  constructor({ skin = SKIN_TONES[1], hair = HAIR_COLORS[1], shirt = SHIRT_COLORS[0], longHair = false, build = 0, name = '', selfieImg = null } = {}) {
    this.group = new THREE.Group();
    this.walk = 0; this.speed = 0; this.waveT = 0; this.pose = null; this.poseT = 0; this.kissSide = 1;
    this.build({ skin, hair, shirt, longHair, build, selfieImg });
    this.group.scale.setScalar(build === 1 ? 0.95 : 1);
    this.setName(name);
  }

  build({ skin, hair, shirt, longHair, build, selfieImg }) {
    const skinM = std(skin, 0.7), shirtM = std(shirt, 0.9), pantsM = std(build === 1 ? '#4a4470' : '#39404d', 0.9), shoeM = std('#1c1c1f', 0.6), hairM = std(hair, 0.55);
    this.body = new THREE.Group(); this.group.add(this.body);
    const W = build === 1 ? 0.185 : 0.215; // shoulder half-width

    // torso (shirt) + hips (pants)
    this.torso = new THREE.Mesh(torsoGeo(build), shirtM); this.body.add(this.torso);
    const hips = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), pantsM); hips.scale.set(build === 1 ? 1.12 : 1.0, 0.62, 0.78); hips.position.y = 0.93; this.body.add(hips);

    // neck + head
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.058, 0.12, 14), skinM); neck.position.y = 1.52; this.body.add(neck);
    const head = new THREE.Group(); head.position.y = 1.67; this.body.add(head); this.head = head;
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.118, 28, 20), skinM); skull.scale.set(0.9, 1.07, 0.98); head.add(skull);
    const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 14), skinM); jaw.scale.set(0.95, 0.88, 0.95); jaw.position.set(0, -0.07, 0.012); head.add(jaw);
    // face patch: partial ellipsoid carrying the selfie / default face
    const faceGeo = new THREE.SphereGeometry(0.119, 28, 20, Math.PI / 2 - 0.66, 1.32, Math.PI / 2 - 0.72, 1.5);
    this.faceMat = new THREE.MeshBasicMaterial({ map: makeFaceTexture(selfieImg, skin) });
    const face = new THREE.Mesh(faceGeo, this.faceMat); face.scale.set(0.9 * 1.004, 1.07 * 1.004, 0.98 * 1.004); head.add(face);
    // ears
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), skinM); e.scale.set(0.5, 1, 0.8); e.position.set(0.108 * s, -0.005, -0.005); head.add(e); }
    // hair
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.128, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.56), hairM);
    cap.scale.set(0.95, 1.1, 1.04); cap.rotation.x = -0.28; cap.position.y = 0.008; head.add(cap);
    if (longHair || build === 1) {
      const back = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, longHair ? 0.3 : 0.12, 6, 14), hairM); back.scale.set(1.15, 1, 0.8); back.position.set(0, longHair ? -0.17 : -0.07, -0.07); head.add(back);
    }

    // arms: shoulder -> elbow -> hand
    const arm = (side) => {
      const sh = new THREE.Group(); sh.position.set(W * side, 1.4, 0);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), shirtM); sh.add(cap);
      const up = new THREE.Mesh(new THREE.CapsuleGeometry(0.043, 0.2, 6, 10), shirtM); up.position.y = -0.14; sh.add(up);
      const el = new THREE.Group(); el.position.y = -0.29; sh.add(el);
      const ej = new THREE.Mesh(new THREE.SphereGeometry(0.037, 10, 8), skinM); el.add(ej);
      const fo = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.2, 6, 10), skinM); fo.position.y = -0.14; el.add(fo);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), skinM); hand.scale.set(0.8, 1.2, 0.5); hand.position.y = -0.3; el.add(hand);
      sh.elbow = el; this.body.add(sh); return sh;
    };
    this.armL = arm(-1); this.armR = arm(1);

    // legs: hip -> knee -> foot
    const leg = (side) => {
      const hp = new THREE.Group(); hp.position.set(0.085 * side, 0.93, 0);
      const th = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.3, 6, 12), pantsM); th.position.y = -0.22; hp.add(th);
      const kn = new THREE.Group(); kn.position.y = -0.44; hp.add(kn);
      const kj = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), pantsM); kn.add(kj);
      const sn = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.3, 6, 12), pantsM); sn.position.y = -0.22; kn.add(sn);
      const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.12, 6, 10), shoeM); shoe.rotation.x = Math.PI / 2; shoe.scale.set(1, 1, 0.75); shoe.position.set(0, -0.435, 0.05); kn.add(shoe);
      hp.knee = kn; this.body.add(hp); return hp;
    };
    this.legL = leg(-1); this.legR = leg(1);
  }

  setName(name) {
    if (this.tag) this.group.remove(this.tag);
    if (!name) return;
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const x = c.getContext('2d'); x.fillStyle = 'rgba(20,30,40,.7)';
    x.beginPath(); x.roundRect(8, 10, 240, 44, 22); x.fill();
    x.fillStyle = '#fff'; x.font = 'bold 26px system-ui'; x.textAlign = 'center'; x.fillText(name.slice(0, 14), 128, 42);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthWrite: false }));
    sp.scale.set(1.2, 0.3, 1); sp.position.y = 2.05; sp.renderOrder = 10; this.tag = sp; this.group.add(sp);
  }

  // speed: 0..1 movement amount
  update(dt, speed) {
    this.speed += (speed - this.speed) * Math.min(1, dt * 10);
    const s = this.speed;
    this.walk += dt * (3 + s * 6.5);
    const sw = Math.sin(this.walk), cw = Math.cos(this.walk);
    // legs swing, knees bend on the back-swing
    this.legL.rotation.x = sw * 0.75 * s; this.legR.rotation.x = -sw * 0.75 * s;
    this.legL.knee.rotation.x = Math.max(0, -cw) * 0.95 * s; this.legR.knee.rotation.x = Math.max(0, cw) * 0.95 * s;
    // arms counter-swing with relaxed elbows
    this.armL.rotation.x = -sw * 0.6 * s; this.armR.rotation.x = sw * 0.6 * s;
    this.armL.elbow.rotation.x = -0.15 - 0.5 * s; this.armR.elbow.rotation.x = -0.15 - 0.5 * s;
    if (this.waveT <= 0) { this.armL.rotation.z = 0.06; this.armR.rotation.z = -0.06; }
    // body motion: bob, slight lean, breathing when idle
    this.body.position.y = Math.abs(sw) * 0.035 * s;
    this.body.rotation.x = 0.07 * s;
    const br = 1 + Math.sin(performance.now() / 700) * 0.008 * (1 - s);
    this.torso.scale.set(1.12 * br, 1, 0.74 * br);
    this.head.rotation.set(0, Math.sin(performance.now() / 2300) * 0.08 * (1 - s), 0);
    this.body.rotation.z = 0; this.body.position.z = 0;
    if (this.pose) this.applyPose(dt); else this.poseT = 0;
  }

  setPose(p, side = 1) { this.pose = p; this.poseT = 0; this.kissSide = side; }

  applyPose(dt) {
    const t = (this.poseT += dt), b = this.body, p = this.pose;
    const set = (o, x, y, z) => o.rotation.set(x, y, z);
    if (p === 'sit') {
      b.position.y = -0.4; set(this.legL, -1.5, 0, 0.05); set(this.legR, -1.5, 0, -0.05); this.legL.knee.rotation.x = 1.5; this.legR.knee.rotation.x = 1.5;
      set(this.armL, -0.45, 0, 0.1); set(this.armR, -0.45, 0, -0.1); this.armL.elbow.rotation.x = -0.9; this.armR.elbow.rotation.x = -0.9; b.rotation.x = 0;
    } else if (p === 'sleep') {
      b.rotation.x = -Math.PI / 2; b.position.set(0, 0.08, 0.85);
      set(this.armL, 0, 0, 0.12); set(this.armR, 0, 0, -0.12); set(this.legL, 0, 0, 0.03); set(this.legR, 0, 0, -0.03);
      this.legL.knee.rotation.x = 0; this.legR.knee.rotation.x = 0; this.armL.elbow.rotation.x = -0.1; this.armR.elbow.rotation.x = -0.1;
    } else if (p === 'dance') {
      const w = t * 7;
      set(this.armL, -0.3, 0, 0.9 + Math.sin(w) * 0.4); set(this.armR, -0.3, 0, -0.9 - Math.sin(w + 1.2) * 0.4);
      this.armL.elbow.rotation.x = -0.4; this.armR.elbow.rotation.x = -0.4;
      b.position.y = Math.abs(Math.sin(w)) * 0.07; b.rotation.z = Math.sin(w / 2) * 0.09; b.rotation.x = 0.04;
      this.legL.rotation.x = Math.sin(w) * 0.4; this.legR.rotation.x = -Math.sin(w) * 0.4; this.legL.knee.rotation.x = Math.max(0, -Math.sin(w)) * 0.7; this.legR.knee.rotation.x = Math.max(0, Math.sin(w)) * 0.7;
      this.head.rotation.z = Math.sin(w / 2) * 0.12;
    } else if (p === 'hug') {
      const sq = Math.sin(t * 2.2) * 0.04;
      set(this.armL, -1.25 + sq, 0, 0.7); set(this.armR, -1.25 + sq, 0, -0.7); this.armL.elbow.rotation.x = -1.0; this.armR.elbow.rotation.x = -1.0;
      b.rotation.x = 0.09; this.head.rotation.set(0.1, 0, 0.18 * this.kissSide);
    } else if (p === 'kiss') {
      set(this.armL, -0.95, 0, 0.4); set(this.armR, -0.95, 0, -0.4); this.armL.elbow.rotation.x = -0.9; this.armR.elbow.rotation.x = -0.9;
      b.rotation.x = 0.06; this.head.rotation.set(-0.06, 0.18 * this.kissSide, 0.24 * this.kissSide);
    }
  }

  wave(t) { // raise an arm and wave
    this.armR.rotation.z = -2.5; this.armR.rotation.x = 0;
    this.armR.elbow.rotation.z = Math.sin(t * 12) * 0.45; this.armR.elbow.rotation.x = -0.5;
  }
  endWave() { this.armR.elbow.rotation.z = 0; }
}
