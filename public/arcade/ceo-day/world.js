// CEO for a Day: the 3D world. Two small dioramas (your room, the school hallway), the people in them,
// and the markers you walk to. Everything static is merged into a few vertex-coloured meshes so a
// school Chromebook draws the whole scene in a handful of calls.
import * as THREE from "../vendor/three.module.min.js";
import { buildArchie3D } from "../kit/archie.js";

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _c = new THREE.Color();
const MAT = new THREE.MeshLambertMaterial({ vertexColors: true });

/** Collects coloured shapes and bakes them into one mesh. */
class Build {
  constructor() { this.p = []; this.n = []; this.c = []; }
  put(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz));
    g.applyMatrix4(_m);
    const P = g.attributes.position.array, N = g.attributes.normal.array;
    _c.set(color);
    for (let i = 0; i < P.length; i += 3) { this.p.push(P[i], P[i + 1], P[i + 2]); this.n.push(N[i], N[i + 1], N[i + 2]); this.c.push(_c.r, _c.g, _c.b); }
    g.dispose();
    if (geo !== g) geo.dispose();
    return this;
  }
  box(w, h, d, color, x, y, z, rx, ry, rz) { return this.put(new THREE.BoxGeometry(w, h, d), color, x, y, z, rx, ry, rz); }
  cyl(rt, rb, h, color, x, y, z, rx, ry, rz, sx, sy, sz, seg = 14) { return this.put(new THREE.CylinderGeometry(rt, rb, h, seg), color, x, y, z, rx, ry, rz, sx, sy, sz); }
  sph(r, color, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0, seg = 12) { return this.put(new THREE.SphereGeometry(r, seg, Math.max(6, Math.round(seg * 0.7))), color, x, y, z, rx, ry, rz, sx, sy, sz); }
  cap(r, len, color, x, y, z, rx, ry, rz) { return this.put(new THREE.CapsuleGeometry(r, len, 4, 10), color, x, y, z, rx, ry, rz); }
  mesh(shadow = true) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.c, 3));
    const m = new THREE.Mesh(g, MAT);
    m.castShadow = shadow;
    m.receiveShadow = true;
    return m;
  }
}

// ------------------------------------------------------------------ people
export const LOOKS = {
  ivan: { skin: 0xf0c6a2, hair: 0x7a4f2a, style: "fringe", top: 0xa9c7a6, collar: 0xbcd6b9, bottom: 0x8fb0d6, shoes: 0xf4f4f0 },
  teacher: { skin: 0xc98f66, hair: 0x2b1d16, style: "curly", top: 0xe0a52e, bottom: 0x3d4a66, shoes: 0x2a2a33, scale: 1.13, glasses: true, long: true },
  friend: { skin: 0x7b5237, hair: 0x15110f, style: "short", top: 0xd8453c, bottom: 0x39414f, shoes: 0xffffff, long: true },
  tutorA: { skin: 0xe6b58e, hair: 0x17131a, style: "pony", top: 0x8a5cd6, bottom: 0x2f3a55, shoes: 0xf2f2f2, long: true },
  tutorB: { skin: 0xf3d0b0, hair: 0xd9b25a, style: "short", top: 0x1fa79a, bottom: 0x4a5670, shoes: 0x333a48, glasses: true },
  mom: { skin: 0xf0c6a2, hair: 0x8a5a33, style: "bun", top: 0x6f8fb5, bottom: 0x3a4660, shoes: 0x7a5a48, scale: 1.14, long: true },
  walkerA: { skin: 0xd9a57a, hair: 0x3a2618, style: "long", top: 0xf08fb0, bottom: 0x5a6c96, shoes: 0xffffff },
  walkerB: { skin: 0x9a6a45, hair: 0x1b1512, style: "short", top: 0xf2c230, bottom: 0x2f3a4a, shoes: 0xe8e8e8 },
  walkerC: { skin: 0xf3d0b0, hair: 0xb5562b, style: "fringe", top: 0x3f7fe0, bottom: 0x6b5a48, shoes: 0xffffff, long: true },
};

/** People who have a rigged model in ./models. Everyone else stays blocky. */
const RIGGED = ["ivan", "teacher", "friend", "tutorA", "tutorB", "mom", "walkerA", "walkerB", "walkerC"];

export function makePerson(o) {
  const g = new THREE.Group();
  const inner = new THREE.Group();
  g.add(inner);
  const { skin, hair, top, bottom } = o;
  const shoes = o.shoes ?? 0xf5f5f5;
  const b = new Build();
  b.cyl(0.2, 0.235, 0.46, top, 0, 0.77, 0, 0, 0, 0, 1, 1, 0.74);
  b.sph(0.2, top, 0, 0.99, 0, 1, 0.5, 0.74);
  b.cyl(0.07, 0.078, 0.1, skin, 0, 1.05, 0);
  b.cyl(0.236, 0.236, 0.07, bottom, 0, 0.555, 0, 0, 0, 0, 1, 1, 0.74);
  if (o.collar) {
    b.box(0.14, 0.035, 0.1, o.collar, -0.075, 1.035, 0.105, 0.5, 0, 0.45);
    b.box(0.14, 0.035, 0.1, o.collar, 0.075, 1.035, 0.105, 0.5, 0, -0.45);
  }
  const body = b.mesh();
  inner.add(body);

  const head = new THREE.Group();
  head.position.y = 1.3;
  const h = new Build();
  h.sph(0.27, skin, 0, 0, 0, 1, 1.04, 0.96, 0, 0, 0, 18);
  h.sph(0.055, skin, -0.265, -0.01, 0, 0.6, 1, 0.8);
  h.sph(0.055, skin, 0.265, -0.01, 0, 0.6, 1, 0.8);
  h.sph(0.035, skin, 0, -0.03, 0.262, 1, 0.9, 0.8);
  for (const sx of [-1, 1]) {
    h.sph(0.058, 0xffffff, sx * 0.1, 0.03, 0.222, 1, 1.1, 0.45);
    h.sph(0.037, 0x5a3a22, sx * 0.1, 0.028, 0.244, 1, 1, 0.45);
    h.sph(0.02, 0x12100e, sx * 0.1, 0.028, 0.256, 1, 1, 0.45);
    h.sph(0.009, 0xffffff, sx * 0.1 + 0.014, 0.044, 0.264, 1, 1, 0.5, 0, 0, 0, 6);
    h.box(0.085, 0.018, 0.02, hair, sx * 0.1, 0.115, 0.24, 0, 0, sx * -0.12);
    h.sph(0.045, 0xf2a08f, sx * 0.165, -0.065, 0.19, 1, 0.6, 0.3);
    if (o.glasses) h.put(new THREE.TorusGeometry(0.072, 0.009, 6, 18), 0x2a2a33, sx * 0.1, 0.03, 0.255);
  }
  if (o.glasses) h.box(0.06, 0.012, 0.012, 0x2a2a33, 0, 0.035, 0.262);
  h.put(new THREE.TorusGeometry(0.06, 0.013, 6, 14, Math.PI), 0x8a3b32, 0, -0.085, 0.235, 0, 0, Math.PI);
  // hair: a dome tipped back so the forehead shows, plus a style on top of it
  h.put(new THREE.SphereGeometry(0.288, 18, 9, 0, Math.PI * 2, 0, Math.PI * 0.54), hair, 0, 0.012, -0.012, -0.38, 0, 0, 1.03, 1.06, 1.02);
  if (o.style === "fringe") {
    h.sph(0.13, hair, -0.12, 0.185, 0.185, 1.15, 0.5, 0.62, 0, 0, 0.35);
    h.sph(0.13, hair, 0.04, 0.2, 0.205, 1.25, 0.5, 0.6, 0, 0, 0.12);
    h.sph(0.11, hair, 0.18, 0.16, 0.15, 0.9, 0.6, 0.7, 0, 0, -0.5);
    h.sph(0.07, hair, -0.235, 0.09, 0.06, 0.6, 1.1, 1);
    h.sph(0.07, hair, 0.24, 0.09, 0.05, 0.6, 1.1, 1);
    h.sph(0.06, hair, 0.06, 0.3, -0.02, 1.4, 0.6, 1.2);
  } else if (o.style === "short") {
    h.sph(0.12, hair, 0, 0.2, 0.17, 1.7, 0.45, 0.7);
  } else if (o.style === "long") {
    h.sph(0.12, hair, 0, 0.19, 0.18, 1.7, 0.5, 0.7);
    h.sph(0.26, hair, 0, -0.16, -0.12, 1.05, 1.15, 0.6);
    h.sph(0.08, hair, -0.25, -0.12, 0.02, 0.7, 2.2, 1);
    h.sph(0.08, hair, 0.25, -0.12, 0.02, 0.7, 2.2, 1);
  } else if (o.style === "pony") {
    h.sph(0.12, hair, 0, 0.2, 0.18, 1.7, 0.45, 0.7);
    h.sph(0.085, hair, 0, 0.1, -0.3);
    h.cap(0.06, 0.22, hair, 0, -0.07, -0.36, 0.25, 0, 0);
  } else if (o.style === "bun") {
    h.sph(0.12, hair, 0, 0.2, 0.18, 1.7, 0.45, 0.7);
    h.sph(0.11, hair, 0, 0.27, -0.14);
  } else if (o.style === "curly") {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      h.sph(0.105, hair, Math.cos(a) * 0.23, 0.1 + Math.sin(a * 2) * 0.03, Math.sin(a) * 0.2 - 0.03);
    }
    h.sph(0.12, hair, 0, 0.26, 0.02, 1.5, 0.7, 1.3);
    h.sph(0.1, hair, -0.24, -0.12, -0.02, 0.8, 1.4, 1);
    h.sph(0.1, hair, 0.24, -0.12, -0.02, 0.8, 1.4, 1);
  }
  head.add(h.mesh());
  inner.add(head);

  const limb = (isArm, side) => {
    const piv = new THREE.Group();
    const k = new Build();
    if (isArm) {
      piv.position.set(side * 0.275, 0.965, 0);
      k.cap(0.074, 0.09, top, 0, -0.07, 0);
      k.cap(0.058, 0.2, o.long ? top : skin, 0, -0.22, 0);
      k.sph(0.072, skin, 0, -0.39, 0);
      piv.rotation.z = side * 0.1;
    } else {
      piv.position.set(side * 0.11, 0.52, 0);
      k.cap(0.088, 0.24, bottom, 0, -0.21, 0);
      k.box(0.17, 0.1, 0.27, shoes, 0, -0.47, 0.04);
    }
    piv.add(k.mesh());
    inner.add(piv);
    return piv;
  };
  const armL = limb(true, -1), armR = limb(true, 1), legL = limb(false, -1), legR = limb(false, 1);
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.34, 20), new THREE.MeshBasicMaterial({ color: 0x0b1020, transparent: true, opacity: 0.2, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2;
  blob.position.y = 0.015;
  g.add(blob);
  inner.scale.setScalar(o.scale || 1);
  g.userData = { inner, head, body, armL, armR, legL, legR, blob, phase: Math.random() * 6, pose: "stand", moving: 0, scale: o.scale || 1 };
  return g;
}

/** Walk cycle, idle breathing and a few fixed poses. moving is 0..1. */
export function animatePerson(p, dt, t, moving = 0, pose = "stand") {
  const u = p.userData;
  u.moving += (moving - u.moving) * Math.min(1, dt * 10);
  u.phase += dt * 11 * u.moving;
  const sw = Math.sin(u.phase) * 0.75 * u.moving;
  let aL = -sw * 0.8, aR = sw * 0.8, lL = sw, lR = -sw, azL = -0.1, azR = 0.1, y = Math.abs(Math.cos(u.phase)) * 0.045 * u.moving, headX = 0, lean = 0;
  const idle = 1 - u.moving;
  if (pose === "type") { aL = -1.15 + Math.sin(t * 15) * 0.07; aR = -1.15 + Math.sin(t * 15 + 2) * 0.07; headX = 0.12; }
  else if (pose === "sit") { lL = lR = -1.5; y = -0.3; aL = aR = -0.5; }
  else if (pose === "sitType") { lL = lR = -1.5; y = -0.3; aL = -1.0 + Math.sin(t * 13) * 0.06; aR = -1.0 + Math.sin(t * 13 + 2) * 0.06; headX = 0.25; }
  else if (pose === "cheer") { aL = aR = -2.7; azL = -0.5; azR = 0.5; y = Math.abs(Math.sin(t * 9)) * 0.16; }
  else if (pose === "think") { aR = -2.1; azR = -0.5; headX = -0.05; }
  else if (pose === "phone") { aR = -1.5; azR = -0.25; headX = 0.22; }
  else if (pose === "talk") { aR = -0.9 + Math.sin(t * 5) * 0.25; azR = 0.3; }
  else if (pose === "slump") { aL = aR = 0.1; headX = 0.45; lean = 0.12; }
  else if (pose === "wave") { aR = -2.6 + Math.sin(t * 9) * 0.3; azR = 0.5; }
  const headZ = Math.sin(t * 0.9 + p.id) * 0.035 * idle;
  if (u.rig) { poseRig(u, t, pose, { aL, aR, azL, azR, lL, lR, y, headX, headZ, lean, idle }); return; }
  u.armL.rotation.x = aL; u.armR.rotation.x = aR;
  u.armL.rotation.z = azL; u.armR.rotation.z = azR;
  u.legL.rotation.x = lL; u.legR.rotation.x = lR;
  u.inner.position.y = y * u.scale;
  u.inner.rotation.x = lean;
  u.body.scale.y = 1 + Math.sin(t * 2.2 + u.phase) * 0.012 * idle;
  u.head.rotation.x = headX;
  u.head.rotation.z = headZ;
}

// ---- rigged people: a model with a skeleton takes the place of the blocky person when its file arrives.
// The same walk and poses drive it, with elbows and knees on top (the blocky people have neither).
const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _ea = new THREE.Euler(), _va = new THREE.Vector3(), _vb = new THREE.Vector3();
/** A joint we turn. world rest rotation of its parent is kept so turns can be given in the model's own left/right, up/down. */
function joint(bone) {
  if (!bone) return null;
  const pw = bone.parent.getWorldQuaternion(new THREE.Quaternion());
  return { bone, rest: bone.quaternion.clone(), pw, pwInv: pw.clone().invert() };
}
/** Turns a joint by q (given in the model's frame, on top of its rest pose). */
function turn(j, q) { if (j) j.bone.quaternion.copy(j.pwInv).multiply(q).multiply(j.pw).multiply(j.rest); }

/** Swaps a blocky person for the rigged model in ./models/<file>.glb. Call it again with another file to change the model (Ivan's outfits). */
function rigPerson(g, file) {
  const u = g.userData;
  u.rigs ||= {};
  u.want = file;
  if (u.rigs[file]) return showRig(u, file);
  loadModel(file).then((scene) => {
    const B = {};
    if (u.rigs[file]) return;
    let skin = null;
    scene.traverse((o) => { if (o.isBone) B[o.name] = o; if (o.isSkinnedMesh) skin = o; });
    if (!skin || !B.Head || !B.LeftArm || !B.RightArm || !B.LeftUpLeg || !B.RightUpLeg) return;
    const map = skin.material.map || skin.material.emissiveMap || null;
    skin.material = new THREE.MeshLambertMaterial({ map, color: map ? 0xffffff : skin.material.color });
    skin.castShadow = true; skin.receiveShadow = false; skin.frustumCulled = false;
    scene.updateMatrixWorld(true);
    // which side is which: the game's "R" arm and leg are the ones at +x when the person faces the camera
    const xOf = (b) => b.getWorldPosition(_va).x;
    const flip = xOf(B.LeftArm) < xOf(B.RightArm);
    const side = (n, right) => B[(right !== flip ? "Left" : "Right") + n];
    const hang = (upper, lower, sx) => { // the turn that brings a T-pose arm down to the side
      upper.getWorldPosition(_va); lower.getWorldPosition(_vb);
      return new THREE.Quaternion().setFromUnitVectors(_vb.sub(_va).normalize(), new THREE.Vector3(sx * 0.2, -0.98, 0).normalize());
    };
    const arm = (right) => {
      const up = side("Arm", right), fore = side("ForeArm", right);
      const base = hang(up, fore || side("Hand", right) || up.children[0], right ? 1 : -1);
      return { up: joint(up), fore: joint(fore), base, baseInv: base.clone().invert() };
    };
    const leg = (right) => ({ up: joint(side("UpLeg", right)), low: joint(side("Leg", right)) });
    const box = new THREE.Box3().setFromObject(skin), size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
    const k = 1.62 / size.y;
    const hipY = (B.LeftUpLeg.getWorldPosition(_va).y - box.min.y) * k;
    const rig = { armL: arm(false), armR: arm(true), legL: leg(false), legR: leg(true), head: joint(B.Head), spine: joint(B.Spine1 || B.Spine), sitY: 0.6 / u.scale - hipY };
    const holder = new THREE.Group();
    holder.userData.rigHolder = true;
    holder.add(scene);
    holder.scale.setScalar(k);
    holder.position.set(-mid.x * k, -box.min.y * k, -mid.z * k);
    holder.visible = false;
    u.inner.add(holder);
    u.rigs[file] = { rig, holder };
    if (u.want === file) showRig(u, file); // if the player has already picked something else, this one just waits
    lastArrival = performance.now();
  }).catch(() => {});
}
/** Shows one of a person's loaded models. Until a new one arrives, whatever was on screen stays. */
function showRig(u, file) {
  for (const c of u.inner.children) c.visible = c.userData.rigHolder ? c === u.rigs[file].holder : false; // the blocky parts stay in place, hidden
  u.rig = u.rigs[file].rig;
}

function poseRig(u, t, pose, v) {
  const r = u.rig, m = u.moving;
  let { aL, aR, azL, azR, lL, lR, y, headX } = v;
  let eL = -0.25 - Math.max(0, -aL) * 0.5, eR = -0.25 - Math.max(0, -aR) * 0.5; // elbows: a little bent, more on the forward swing
  let kL = Math.max(0, lL) * 1.1, kR = Math.max(0, lR) * 1.1; // knees fold on the back swing
  if (pose === "type") { aL = -0.55; aR = -0.55; eL = -1.25 + Math.sin(t * 15) * 0.08; eR = -1.25 + Math.sin(t * 15 + 2) * 0.08; azL = 0.12; azR = -0.12; }
  else if (pose === "sit") { lL = lR = -1.5; kL = kR = 1.5; y = r.sitY; aL = aR = -0.45; eL = eR = -0.8; azL = 0.1; azR = -0.1; }
  else if (pose === "sitType") { lL = lR = -1.5; kL = kR = 1.5; y = r.sitY; aL = aR = -0.6; eL = -1.0 + Math.sin(t * 13) * 0.07; eR = -1.0 + Math.sin(t * 13 + 2) * 0.07; azL = 0.12; azR = -0.12; }
  else if (pose === "cheer") { eL = eR = -0.25; }
  else if (pose === "think") { aR = -0.85; azR = -0.5; eR = -2.15; }
  else if (pose === "phone") { aR = -0.7; azR = -0.3; eR = -1.8; }
  else if (pose === "talk") { aR = -0.45 + Math.sin(t * 5) * 0.12; azR = 0.1; eR = -1.25 + Math.sin(t * 5 + 1) * 0.3; }
  else if (pose === "slump") { eL = eR = -0.08; }
  else if (pose === "wave") { eR = -0.7 + Math.sin(t * 9) * 0.35; }
  const limb = (a, ax, az, e) => {
    turn(a.up, _qa.setFromEuler(_ea.set(ax, 0, az)).multiply(a.base));
    turn(a.fore, _qa.copy(a.baseInv).multiply(_qb.setFromEuler(_ea.set(e, 0, 0))).multiply(a.base));
  };
  limb(r.armL, aL, azL, eL); limb(r.armR, aR, azR, eR);
  turn(r.legL.up, _qa.setFromEuler(_ea.set(lL, 0, 0))); turn(r.legL.low, _qa.setFromEuler(_ea.set(kL, 0, 0)));
  turn(r.legR.up, _qa.setFromEuler(_ea.set(lR, 0, 0))); turn(r.legR.low, _qa.setFromEuler(_ea.set(kR, 0, 0)));
  turn(r.head, _qa.setFromEuler(_ea.set(headX, 0, v.headZ)));
  turn(r.spine, _qa.setFromEuler(_ea.set(Math.sin(t * 2.2 + u.phase) * 0.02 * v.idle, Math.sin(u.phase) * 0.12 * m, 0)));
  u.inner.position.y = y * u.scale;
  u.inner.rotation.x = v.lean;
}

// ------------------------------------------------------------------ rooms
const W = { wall: 0xcfdcec, wallB: 0xbccde2, trim: 0xf7f4ee, wood: 0xb98352, woodD: 0x8f5f38, woodL: 0xdcb98a, floorA: 0xd8b98c, floorB: 0xcfae80, rug: 0x3b6fd9, rugL: 0x6f9bf0 };

function glow(w, h, color, x, y, z, rx = 0, ry = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color }));
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, 0);
  return m;
}

// Painted surfaces: pictures made on Higgsfield and hung on flat parts of the rooms (window views, posters,
// screens, the rug, the floor). Each one is hidden until its file loads, so a missing file leaves the plain room.
const texLoader = new THREE.TextureLoader();
function loadTex(name, done) {
  texLoader.load(`./art/tex-${name}.jpg`, (tx) => { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; done(tx); }, undefined, () => {});
}
/** A flat picture. lit pictures take the room's light and shadows; unlit ones glow like a screen or a window. */
function paint(name, geo, x, y, z, { lit = true, rx = 0, ry = 0, rz = 0, repeat = null, onLoad = null } = {}) {
  const mat = lit ? new THREE.MeshLambertMaterial({ color: 0xffffff }) : new THREE.MeshBasicMaterial({ color: 0xffffff });
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.receiveShadow = lit;
  m.visible = false;
  loadTex(name, (tx) => {
    if (repeat) { tx.wrapS = tx.wrapT = THREE.MirroredRepeatWrapping; tx.repeat.set(repeat[0], repeat[1]); }
    mat.map = tx; mat.needsUpdate = true; m.visible = true;
    if (onLoad) onLoad(m);
  });
  return m;
}

// Real 3D models: made with Higgsfield's Blender add-on, then shrunk (about a thousand triangles and one small
// picture each). Every model stands in for a few plain shapes. Those shapes show until its file arrives, and
// they stay if it never does, so the room is whole either way.
let loaderReady = null;
let lastArrival = 0; // when a model last landed: frames hitch while files unpack, and that is not a slow computer
const modelFiles = {};
const lambertOf = new Map();
function loadModel(file) {
  if (!modelFiles[file]) {
    loaderReady ||= import("./lib/GLTFLoader.js").then((m) => new m.GLTFLoader());
    modelFiles[file] = loaderReady.then((L) => new Promise((ok, no) => L.load(`./models/${file}.glb`, (g) => ok(g.scene), undefined, no)));
  }
  return modelFiles[file];
}
/** Puts a model where plain shapes stood. Give w, h and d to stretch it to that box, or h alone to keep its proportions. */
function model(room, file, plain, { x, z, y = 0, w = 0, h = 0, d = 0, ry = 0, onLoad = null }) {
  const fallback = plain ? plain.mesh() : null;
  if (fallback) room.add(fallback);
  loadModel(file).then((src) => {
    const m = src.clone(true);
    m.traverse((o) => {
      if (!o.isMesh) return;
      let mat = lambertOf.get(o.material);
      if (!mat) { const map = o.material.map || o.material.emissiveMap || null; mat = new THREE.MeshLambertMaterial({ map, color: map ? 0xffffff : o.material.color }); lambertOf.set(o.material, mat); }
      o.material = mat;
      o.castShadow = o.receiveShadow = true;
    });
    m.rotation.y = ry;
    const holder = new THREE.Group();
    holder.add(m);
    const box = new THREE.Box3().setFromObject(holder), size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
    const sy = h ? h / size.y : 1, sx = w ? w / size.x : sy, sz = d ? d / size.z : sy;
    holder.scale.set(sx, sy, sz);
    holder.position.set(x - mid.x * sx, y - box.min.y * sy, z - mid.z * sz);
    room.add(holder);
    if (fallback) fallback.visible = false;
    if (onLoad) onLoad(holder);
    lastArrival = performance.now();
  }).catch(() => {});
}
/** Rests a small thing on top of a model: finds the surface under (x, z) that is nearest to the height it had. */
const dropRay = new THREE.Raycaster();
function restOn(holder, thing, x, z) {
  holder.updateWorldMatrix(true, true);
  dropRay.set(_p.set(x, 6, z), _s.set(0, -1, 0));
  let best = null;
  for (const hit of dropRay.intersectObject(holder, true)) if (!best || Math.abs(hit.point.y - thing.position.y) < Math.abs(best - thing.position.y)) best = hit.point.y;
  if (best !== null && Math.abs(best - thing.position.y) < 0.35) thing.position.y = best + 0.012;
}

function buildHome() {
  const room = new THREE.Group();
  const s = new Build(); // shell: floor and walls
  for (let i = 0; i < 9; i++) s.box(13, 0.2, 1, i % 2 ? W.floorA : W.floorB, 0, -0.1, -4 + i + 0.5);
  s.box(13, 4.4, 0.25, W.wall, 0, 2.2, -4.12);
  s.box(0.25, 4.4, 8.6, W.wallB, -6.6, 2.2, 0.05);
  s.box(0.25, 4.4, 8.6, W.wallB, 6.6, 2.2, 0.05);
  s.box(13, 0.22, 0.08, W.trim, 0, 0.11, -3.97);
  s.box(0.08, 0.22, 8.4, W.trim, -6.45, 0.11, 0.1);
  s.box(0.08, 0.22, 8.4, W.trim, 6.45, 0.11, 0.1);
  const shell = s.mesh(false);
  room.add(shell);

  const f = new Build(); // furniture
  // rug
  f.cyl(2.1, 2.1, 0.03, W.rug, 0.3, 0.015, 1.0, 0, 0, 0, 1, 1, 0.78, 28);
  f.cyl(1.6, 1.6, 0.035, W.rugL, 0.3, 0.02, 1.0, 0, 0, 0, 1, 1, 0.78, 28);
  f.cyl(1.2, 1.2, 0.04, W.rug, 0.3, 0.022, 1.0, 0, 0, 0, 1, 1, 0.78, 28);
  // window: frame, sill, curtains (the sky pane is a separate glowing plane)
  f.box(2.9, 0.12, 0.14, W.trim, -1.3, 3.4, -3.95); f.box(2.9, 0.12, 0.3, W.trim, -1.3, 1.42, -3.9);
  f.box(0.12, 2.1, 0.14, W.trim, -2.75, 2.4, -3.95); f.box(0.12, 2.1, 0.14, W.trim, 0.15, 2.4, -3.95);
  f.box(0.07, 2.0, 0.08, W.trim, -1.3, 2.4, -3.93); f.box(2.8, 0.07, 0.08, W.trim, -1.3, 2.45, -3.93);
  f.box(0.5, 2.5, 0.12, 0xe8dcc6, -3.05, 2.35, -3.86); f.box(0.5, 2.5, 0.12, 0xe8dcc6, 0.45, 2.35, -3.86);
  f.cyl(0.04, 0.04, 4.2, 0x8f5f38, -1.3, 3.62, -3.84, 0, 0, Math.PI / 2);
  // plant on the sill
  let k = new Build();
  k.cyl(0.13, 0.1, 0.2, 0xd9825a, -2.3, 1.6, -3.82);
  for (let i = 0; i < 5; i++) k.sph(0.13, i % 2 ? 0x4f9a55 : 0x67b56a, -2.3 + Math.cos(i * 1.3) * 0.12, 1.82 + (i % 3) * 0.07, -3.82 + Math.sin(i * 1.3) * 0.08, 0.8, 1.2, 0.8);
  model(room, "plant", k, { x: -2.3, y: 1.49, z: -3.8, h: 0.62 });
  // desk
  k = new Build();
  k.box(3.0, 0.1, 1.2, W.wood, -1.2, 0.98, -3.2);
  for (const [x, z] of [[-2.6, -3.7], [0.2, -3.7], [-2.6, -2.7], [0.2, -2.7]]) k.box(0.12, 0.94, 0.12, W.woodD, x, 0.47, z);
  k.box(2.8, 0.3, 0.06, W.woodD, -1.2, 0.8, -3.74);
  model(room, "desk", k, { x: -1.2, z: -3.2, w: 3.0, h: 1.03, d: 1.2 });
  // laptop
  f.box(0.72, 0.04, 0.5, 0xc9ced6, -1.2, 1.05, -3.05);
  f.box(0.72, 0.5, 0.035, 0xc9ced6, -1.2, 1.3, -3.34, -0.22, 0, 0);
  f.box(0.5, 0.012, 0.22, 0x8d939c, -1.2, 1.075, -3.1);
  // notebook, mug, pencil cup, model bridge
  f.box(0.42, 0.03, 0.56, 0xfdfbf5, -2.15, 1.045, -3.0, 0, 0.25, 0); f.box(0.42, 0.012, 0.03, 0x2563eb, -2.15, 1.062, -3.0, 0, 0.25, 0);
  f.cyl(0.08, 0.07, 0.15, 0xf5b83d, -0.3, 1.1, -2.9); f.cyl(0.07, 0.07, 0.17, 0x39414f, 0.05, 1.11, -3.5);
  f.box(0.02, 0.2, 0.02, 0xef4444, 0.03, 1.25, -3.5, 0.1, 0, 0.1); f.box(0.02, 0.22, 0.02, 0xf5c542, 0.08, 1.26, -3.52, -0.1, 0, -0.1);
  f.box(1.0, 0.04, 0.16, 0xb5552f, -2.0, 1.18, -3.52);
  for (const x of [-2.3, -1.7]) { f.box(0.06, 0.42, 0.1, 0xb5552f, x, 1.24, -3.52); }
  for (let i = 0; i <= 10; i++) { const u = i / 10, x = -2.45 + u * 0.9, yy = 1.2 + Math.abs(Math.sin(u * Math.PI * 1.5 + 0.75)) * 0.2; f.box(0.012, yy - 1.18, 0.012, 0xd98a5a, x, (yy + 1.18) / 2, -3.47); }
  // desk lamp
  f.cyl(0.13, 0.15, 0.04, 0x39414f, -0.15, 1.05, -3.45); f.box(0.035, 0.6, 0.035, 0x39414f, -0.15, 1.33, -3.45, 0, 0, 0.25); f.cyl(0.07, 0.17, 0.2, 0xf5b83d, -0.38, 1.6, -3.45, 0, 0, -0.9);
  // chair
  k = new Build();
  k.box(0.62, 0.08, 0.6, 0x3b4a66, -0.15, 0.58, -2.15, 0, 0.5, 0); k.box(0.62, 0.7, 0.08, 0x3b4a66, 0.0, 0.98, -1.9, 0, 0.5, 0);
  k.cyl(0.04, 0.04, 0.55, 0x2a3040, -0.15, 0.28, -2.15); k.cyl(0.3, 0.3, 0.04, 0x2a3040, -0.15, 0.03, -2.15, 0, 0, 0, 1, 1, 1, 5);
  model(room, "chair", k, { x: -0.1, z: -2.08, h: 1.36, ry: Math.PI + 0.5 });
  // bed
  k = new Build();
  k.box(2.0, 0.36, 3.5, W.woodD, -5.35, 0.22, -2.1); k.box(2.0, 1.1, 0.16, W.woodD, -5.35, 0.75, -3.86);
  k.box(1.86, 0.26, 3.36, 0xf3f1ea, -5.35, 0.52, -2.1); k.box(1.92, 0.2, 2.3, 0x3f6fd0, -5.35, 0.64, -1.55); k.box(1.92, 0.21, 0.3, 0x86aef5, -5.35, 0.645, -2.6);
  k.sph(0.42, 0xffffff, -5.35, 0.74, -3.3, 1.5, 0.45, 0.85);
  model(room, "bed", k, { x: -5.35, z: -2.14, w: 2.1, h: 1.5, d: 3.6 });
  // nightstand with a lamp (the phone on it is its own small piece, further down)
  k = new Build();
  k.box(0.8, 0.72, 0.66, W.wood, -3.85, 0.36, -3.62); k.box(0.7, 0.2, 0.03, W.woodD, -3.85, 0.48, -3.28); k.sph(0.03, 0xf5c542, -3.85, 0.48, -3.25);
  k.cyl(0.1, 0.12, 0.05, 0xf7f4ee, -4.05, 0.75, -3.7); k.cyl(0.025, 0.025, 0.3, 0xf7f4ee, -4.05, 0.9, -3.7); k.cyl(0.13, 0.2, 0.24, 0xfbe6a8, -4.05, 1.14, -3.7);
  model(room, "nightstand", k, { x: -3.85, z: -3.6, w: 0.86, h: 1.3, d: 0.7, onLoad: (m) => restOn(m, home.phone, -3.62, -3.5) });
  // poster between the bed and the window
  f.box(1.0, 1.3, 0.04, 0x1e3a8a, -4.3, 2.6, -3.97); f.box(0.9, 1.2, 0.045, 0x2563eb, -4.3, 2.6, -3.965);
  f.put(new THREE.TorusGeometry(0.26, 0.07, 8, 20, Math.PI), 0xffffff, -4.3, 2.42, -3.93);
  f.box(0.14, 0.3, 0.05, 0xffffff, -4.56, 2.3, -3.93); f.box(0.14, 0.3, 0.05, 0xffffff, -4.04, 2.3, -3.93);
  // two framed posters: one over the bed, one between the window and the whiteboard (the art is painted on below)
  f.box(0.9, 1.18, 0.04, 0xf7f4ee, -5.62, 2.72, -3.975); f.box(0.9, 1.18, 0.04, 0xf7f4ee, 1.27, 2.55, -3.975);
  // whiteboard
  f.box(2.7, 1.7, 0.06, 0x9aa3b2, 3.2, 2.35, -3.97); f.box(2.56, 1.56, 0.07, 0xfdfdfb, 3.2, 2.35, -3.965); f.box(2.7, 0.07, 0.16, 0x9aa3b2, 3.2, 1.5, -3.9);
  f.box(0.02, 1.0, 0.02, 0x39414f, 2.3, 2.3, -3.92); f.box(1.5, 0.02, 0.02, 0x39414f, 3.05, 1.8, -3.92);
  const pts = [[2.35, 1.9], [2.7, 2.15], [2.95, 2.05], [3.3, 2.45], [3.55, 2.35], [3.8, 2.8]];
  for (let i = 0; i < pts.length - 1; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1]; const len = Math.hypot(x2 - x1, y2 - y1); f.box(len, 0.035, 0.02, 0xef4444, (x1 + x2) / 2, (y1 + y2) / 2, -3.92, 0, 0, Math.atan2(y2 - y1, x2 - x1)); }
  [[4.15, 2.9, 0xfde047], [4.2, 2.55, 0xf9a8d4], [4.12, 2.2, 0x86efac], [2.3, 2.95, 0x93c5fd]].forEach(([x, y, c]) => f.box(0.22, 0.22, 0.02, c, x, y, -3.92, 0, 0, (x * 7) % 0.3 - 0.15));
  f.box(0.16, 0.05, 0.05, 0x2563eb, 2.6, 1.56, -3.86); f.box(0.16, 0.05, 0.05, 0xef4444, 2.85, 1.56, -3.86);
  // bookshelf on the right wall
  k = new Build();
  k.box(0.5, 2.6, 2.0, W.woodD, 6.2, 1.3, -2.6);
  for (let r = 0; r < 4; r++) {
    k.box(0.46, 0.05, 1.9, W.wood, 6.16, 0.35 + r * 0.62, -2.6);
    for (let i = 0; i < 7; i++) { const hh = 0.34 + ((r * 7 + i) * 37 % 17) / 100; k.box(0.3, hh, 0.16, [0x2563eb, 0xef4444, 0xf5b83d, 0x10b981, 0x8b5cf6, 0xf7f4ee, 0xfb923c][(r * 3 + i) % 7], 6.02, 0.38 + r * 0.62 + hh / 2, -3.4 + i * 0.24); }
  }
  model(room, "shelf", k, { x: 6.16, z: -2.6, w: 0.62, h: 2.7, d: 2.0, ry: -Math.PI / 2 });
  // door on the right wall
  f.box(0.1, 2.9, 1.5, 0xf7f4ee, 6.47, 1.45, 1.4); f.box(0.12, 2.7, 1.3, 0xe2c9a3, 6.44, 1.37, 1.4); f.sph(0.06, 0xf5c542, 6.36, 1.3, 0.9);
  // backpack by the shelf
  k = new Build();
  k.cap(0.26, 0.3, 0x2f55c9, 5.3, 0.42, -0.55, 0, 0, 0.12); k.box(0.36, 0.26, 0.12, 0x1e3a8a, 5.27, 0.33, -0.3, 0, 0, 0.12); k.box(0.08, 0.5, 0.06, 0x1e3a8a, 5.42, 0.5, -0.78, 0.2, 0, 0.12);
  model(room, "backpack", k, { x: 5.3, z: -0.52, h: 0.92, ry: -0.5 });
  // beanbag (the tablet on it is its own small piece, further down)
  k = new Build();
  k.sph(0.62, 0xf08a3c, 2.6, 0.33, 2.5, 1.15, 0.62, 1.1, 0, 0, 0, 16); k.sph(0.4, 0xf5a25c, 2.6, 0.6, 2.3, 1.2, 0.5, 0.9);
  model(room, "beanbag", k, { x: 2.6, z: 2.45, w: 1.5, h: 0.84, d: 1.45, onLoad: (m) => restOn(m, home.tablet, 2.55, 2.35) });
  // soccer ball
  f.sph(0.22, 0xffffff, -2.4, 0.22, 2.3, 1, 1, 1, 0, 0, 0, 14);
  for (let i = 0; i < 6; i++) { const a = i * 1.05, b2 = (i % 3) * 1.1 - 1.0; f.sph(0.075, 0x1b2233, -2.4 + Math.cos(a) * Math.cos(b2) * 0.185, 0.22 + Math.sin(b2) * 0.185, 2.3 + Math.sin(a) * Math.cos(b2) * 0.185, 1, 1, 1, 0, 0, 0, 6); }
  room.add(f.mesh());

  // things that glow and change with the time of day
  const sky = glow(2.8, 1.95, 0xffd9a8, -1.3, 2.4, -3.99);
  const city = new Build();
  city.box(2.8, 0.34, 0.01, 0x5b7aa8, -1.3, 1.62, -3.975);
  city.box(1.7, 0.035, 0.01, 0x8a5a48, -1.3, 2.0, -3.97);
  for (const x of [-1.85, -0.75]) { city.box(0.09, 0.85, 0.01, 0x8a5a48, x, 2.15, -3.97); }
  for (let i = 0; i <= 12; i++) { const u = i / 12, x = -1.85 + u * 1.1, yy = 2.0 + Math.pow(Math.abs(u - 0.5) * 2, 2) * 0.5; city.box(0.012, yy - 2.0 + 0.01, 0.01, 0x8a5a48, x, (yy + 2.0) / 2, -3.97); }
  for (let i = 0; i < 7; i++) city.box(0.16, 0.22 + (i * 53 % 30) / 100, 0.01, 0x7088b0, -2.5 + i * 0.4, 1.86 + (i * 53 % 30) / 200, -3.978);
  const cityMesh = city.mesh(false);
  cityMesh.material = new THREE.MeshBasicMaterial({ vertexColors: true });
  const screen = glow(0.66, 0.44, 0x2563eb, -1.2, 1.3, -3.318, -0.22);
  const screenArch = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.03, 6, 16, Math.PI), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  screenArch.position.set(-1.2, 1.28, -3.3); screenArch.rotation.x = -0.22;
  // the phone and the tablet: a dark slab with a lit screen, each one piece so it can rest on whatever is under it
  const slab = (w, d, color, x, y, z, tilt, turn) => {
    const g = new THREE.Group();
    const body = new Build().box(w + 0.05, 0.028, d + 0.05, 0x1b2233, 0, 0, 0).mesh();
    const lit = glow(w, d, color, 0, 0.017, 0, -Math.PI / 2);
    g.add(body, lit);
    g.position.set(x, y, z);
    g.rotation.set(tilt, turn, 0);
    return g;
  };
  const phone = slab(0.17, 0.32, 0x7dd3fc, -3.62, 0.735, -3.5, 0, 0.3);
  const tablet = slab(0.37, 0.25, 0x93c5fd, 2.55, 0.83, 2.35, 0.2, 0.4);
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.4), new THREE.MeshBasicMaterial({ color: 0xffe2b0, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending }));
  beam.rotation.x = -Math.PI / 2; beam.position.set(-1.1, 0.03, -1.4);
  const lamp = new THREE.PointLight(0xffc878, 0, 9, 1.6); lamp.position.set(-0.6, 1.9, -2.9);
  room.add(sky, cityMesh, screen, screenArch, phone, tablet, beam, lamp);

  // painted surfaces
  const views = {}; // window view by time of day
  const view = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.95), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  view.position.set(-1.3, 2.4, -3.982);
  view.visible = false;
  const home = { viewMode: "dawn", phone, tablet };
  home.setView = (mode) => {
    home.viewMode = mode;
    const tx = views[mode];
    view.visible = !!tx;
    cityMesh.visible = !tx;
    if (tx) { view.material.map = tx; view.material.needsUpdate = true; }
  };
  for (const mode of ["dawn", "dusk", "night"]) loadTex("win-" + mode, (tx) => { views[mode] = tx; if (home.viewMode === mode) home.setView(mode); });
  loadTex("screen", (tx) => { screen.material.map = tx; screen.material.color.set(0xffffff); screen.material.needsUpdate = true; screenArch.visible = false; });
  const rugArt = paint("rug", new THREE.CircleGeometry(2.1, 36), 0.3, 0.046, 1.0, { rx: -Math.PI / 2 });
  rugArt.scale.set(1, 0.78, 1);
  room.add(
    view,
    paint("floor", new THREE.PlaneGeometry(12.95, 8.75), 0, 0.004, 0.1, { rx: -Math.PI / 2, repeat: [2, 2] }),
    rugArt,
    paint("whiteboard", new THREE.PlaneGeometry(2.56, 1.56), 3.2, 2.35, -3.905),
    paint("poster-soccer", new THREE.PlaneGeometry(0.82, 1.1), -5.62, 2.72, -3.952),
    paint("poster-bridge", new THREE.PlaneGeometry(0.82, 1.1), 1.27, 2.55, -3.952),
  );

  return Object.assign(home, {
    group: room, sky, beam, lamp, screen,
    bounds: { x0: -6.1, x1: 6.0, z0: -3.5, z1: 3.6 },
    boxes: [[-6.4, -3.9, -4.3, -0.3], [-4.3, -4.0, -3.4, -3.2], [-2.75, -4.0, 0.4, -2.6], [-0.6, -2.6, 0.4, -1.7], [5.85, -3.7, 6.5, -1.5], [4.95, -0.95, 5.7, -0.1], [1.9, 1.85, 3.3, 3.1]],
    spots: {
      phone: { stand: [-3.5, -2.75], face: [-3.7, -3.5], mark: [-3.65, 1.75, -3.5] },
      laptop: { stand: [-1.2, -2.25], face: [-1.2, -3.2], mark: [-1.2, 2.05, -3.2] },
      board: { stand: [3.2, -2.95], face: [3.2, -4], mark: [3.2, 3.5, -3.8] },
      backpack: { stand: [4.6, -0.5], face: [5.3, -0.5], mark: [5.3, 1.3, -0.5] },
      bed: { stand: [-3.9, -1.3], face: [-5.3, -1.6], mark: [-5.3, 1.6, -1.8] },
      ball: { stand: [-1.75, 2.3], face: [-2.4, 2.3], mark: [-2.4, 1.0, 2.3] },
      door: { stand: [5.5, 1.4], face: [6.5, 1.4], mark: [6.2, 3.2, 1.4] },
      tablet: { stand: [1.7, 2.3], face: [2.6, 2.4], mark: [2.6, 1.55, 2.4] },
    },
    spawn: { morning: [-2.6, -0.4], evening: [4.3, 2.3], night: [-0.6, -0.6] },
  });
}

function buildSchool() {
  const room = new THREE.Group();
  const s = new Build();
  for (let i = 0; i < 20; i++) for (let j = 0; j < 7; j++) s.box(1, 0.2, 1, (i + j) % 2 ? 0xe9e4d8 : 0xdcd5c5, -9.5 + i, -0.1, -3 + j);
  s.box(20, 4.4, 0.25, 0xf2ead8, 0, 2.2, -3.62);
  s.box(20, 0.5, 0.26, 0x2563eb, 0, 2.75, -3.61);
  s.box(0.25, 4.4, 7.2, 0xe8dfca, -10.1, 2.2, 0);
  s.box(0.25, 4.4, 7.2, 0xe8dfca, 10.1, 2.2, 0);
  s.box(20, 0.2, 0.08, 0x8f99a8, 0, 0.1, -3.46);
  room.add(s.mesh(false));

  const f = new Build();
  // lockers
  for (let i = 0; i < 11; i++) {
    const x = -9.2 + i * 0.66;
    if (i === 6) continue; // your own locker stands open, built below
    const c = i % 2 ? 0x3b6fd9 : 0x2f5cc0;
    f.box(0.62, 2.1, 0.5, c, x, 1.05, -3.25);
    for (let v = 0; v < 3; v++) f.box(0.36, 0.03, 0.02, 0x1e3a8a, x, 1.75 - v * 0.08, -2.99);
    f.box(0.05, 0.14, 0.04, 0xd7dce4, x + 0.2, 1.1, -2.98);
  }
  const lx = -9.2 + 6 * 0.66;
  f.box(0.62, 2.1, 0.06, 0x1e3a8a, lx, 1.05, -3.47); f.box(0.05, 2.1, 0.5, 0x2f5cc0, lx - 0.3, 1.05, -3.25); f.box(0.05, 2.1, 0.5, 0x2f5cc0, lx + 0.3, 1.05, -3.25);
  f.box(0.6, 0.05, 0.5, 0x2f5cc0, lx, 2.08, -3.25); f.box(0.56, 0.04, 0.46, 0x9aa3b2, lx, 1.35, -3.25);
  f.box(0.05, 2.1, 0.6, 0x3b6fd9, lx + 0.33, 1.05, -2.72, 0, 0.5, 0);
  f.box(0.3, 0.38, 0.25, 0xef4444, lx - 0.05, 0.2, -3.25); f.box(0.36, 0.06, 0.3, 0xf5b83d, lx, 1.62, -3.25); f.box(0.36, 0.05, 0.3, 0x10b981, lx, 1.68, -3.25);
  f.box(0.13, 0.02, 0.24, 0x1b2233, lx + 0.02, 1.385, -3.15);
  // classroom door
  f.box(1.6, 3.0, 0.1, 0xf7f4ee, 1.2, 1.5, -3.48); f.box(1.36, 2.8, 0.12, 0x9a6b3f, 1.2, 1.4, -3.46); f.box(0.5, 0.8, 0.13, 0xbfe3ff, 1.2, 2.1, -3.455); f.sph(0.07, 0xd7dce4, 1.72, 1.3, -3.38);
  f.box(0.6, 0.3, 0.05, 0x1e3a8a, 1.2, 3.25, -3.47);
  // bulletin board and clock
  f.box(2.4, 1.4, 0.06, 0x8f5f38, 4.2, 2.1, -3.47); f.box(2.24, 1.24, 0.07, 0xd9b27a, 4.2, 2.1, -3.465);
  [[3.4, 2.4, 0xfde047], [3.95, 2.3, 0xffffff], [4.5, 2.45, 0x93c5fd], [5.0, 2.25, 0xf9a8d4], [3.6, 1.8, 0x86efac], [4.3, 1.8, 0xffffff], [4.9, 1.75, 0xfdba74]].forEach(([x, y, c], i) => f.box(0.4, 0.5, 0.02, c, x, y, -3.42, 0, 0, (i % 3 - 1) * 0.08));
  f.cyl(0.3, 0.3, 0.06, 0xffffff, -1.2, 3.3, -3.46, Math.PI / 2, 0, 0, 1, 1, 1, 20); f.cyl(0.33, 0.33, 0.05, 0x39414f, -1.2, 3.3, -3.48, Math.PI / 2, 0, 0, 1, 1, 1, 20);
  f.box(0.03, 0.2, 0.02, 0x12100e, -1.2, 3.38, -3.42); f.box(0.14, 0.03, 0.02, 0x12100e, -1.14, 3.3, -3.42);
  // a student mural by the lunch table and two high windows over the lockers (the art is painted on below)
  f.box(3.76, 1.96, 0.03, 0xf7f4ee, 7.45, 2.02, -3.475);
  for (const x of [-7.6, -4.6]) { f.box(1.96, 1.36, 0.05, 0xf7f4ee, x, 3.62, -3.47); f.box(1.8, 1.2, 0.055, 0xbfe3ff, x, 3.62, -3.47); f.box(0.06, 1.2, 0.07, 0xf7f4ee, x, 3.62, -3.465); f.box(2.06, 0.07, 0.16, 0xf7f4ee, x, 2.97, -3.43); }
  // pennants along the top
  for (let i = 0; i < 16; i++) f.put(new THREE.ConeGeometry(0.2, 0.42, 3), [0xef4444, 0xf5b83d, 0x10b981, 0x2563eb, 0x8b5cf6][i % 5], 5.6 + i * 0.27, 3.75, -3.44, Math.PI, 0, 0, 1, 1, 0.1);
  // lunch table with benches
  f.box(3.0, 0.1, 1.1, 0xf2ead8, 6.6, 0.92, 0.2); f.box(3.0, 0.08, 0.4, 0x2563eb, 6.6, 0.55, -0.75); f.box(3.0, 0.08, 0.4, 0x2563eb, 6.6, 0.55, 1.15);
  for (const x of [5.4, 7.8]) { f.box(0.1, 0.9, 1.0, 0x9aa3b2, x, 0.45, 0.2); f.box(0.08, 0.55, 0.36, 0x9aa3b2, x, 0.27, -0.75); f.box(0.08, 0.55, 0.36, 0x9aa3b2, x, 0.27, 1.15); }
  f.box(0.5, 0.04, 0.36, 0xfb923c, 6.0, 0.99, 0.1); f.cyl(0.07, 0.06, 0.14, 0xffffff, 6.3, 1.04, 0.3); f.box(0.5, 0.04, 0.36, 0x10b981, 7.2, 0.99, 0.1); f.sph(0.09, 0xef4444, 7.35, 1.07, 0.05);
  f.box(0.56, 0.03, 0.4, 0xfdfbf5, 6.6, 0.985, 0.45, 0, 0.2, 0);
  // bench where the classmate sits
  let k = new Build();
  k.box(2.0, 0.1, 0.5, 0x9a6b3f, -6.6, 0.55, 1.1); k.box(0.1, 0.5, 0.45, 0x39414f, -7.4, 0.27, 1.1); k.box(0.1, 0.5, 0.45, 0x39414f, -5.8, 0.27, 1.1);
  model(room, "bench", k, { x: -6.6, z: 1.1, w: 2.0, h: 0.6, d: 0.5 });
  f.box(0.5, 0.03, 0.36, 0xc9ced6, -6.9, 0.93, 1.5); f.box(0.5, 0.34, 0.03, 0xc9ced6, -6.9, 1.08, 1.7, 0.25, 0, 0);
  // trash can and water fountain
  f.cyl(0.26, 0.2, 0.7, 0x6b7280, 2.9, 0.35, -3.0); f.box(0.6, 0.5, 0.4, 0xd7dce4, -0.4, 1.0, -3.28); f.box(0.2, 1.0, 0.2, 0xd7dce4, -0.4, 0.5, -3.3);
  // plant
  k = new Build();
  k.cyl(0.3, 0.22, 0.5, 0xd9825a, 9.2, 0.25, -2.8);
  for (let i = 0; i < 7; i++) k.sph(0.3, i % 2 ? 0x4f9a55 : 0x67b56a, 9.2 + Math.cos(i * 0.9) * 0.25, 0.8 + (i % 4) * 0.22, -2.8 + Math.sin(i * 0.9) * 0.2, 0.7, 1.2, 0.7);
  model(room, "plant", k, { x: 9.2, z: -2.8, h: 1.75 });
  room.add(f.mesh());

  const friendScreen = glow(0.44, 0.28, 0x2563eb, -6.9, 1.085, 1.68, 0.25, Math.PI);
  const lockerPhone = glow(0.11, 0.2, 0x7dd3fc, lx + 0.02, 1.4, -3.15, -Math.PI / 2);
  const doorGlass = glow(0.46, 0.76, 0xd8efff, 1.2, 2.1, -3.385);
  room.add(friendScreen, lockerPhone, doorGlass);
  loadTex("door", (tx) => { doorGlass.material.map = tx; doorGlass.material.color.set(0xffffff); doorGlass.material.needsUpdate = true; });
  room.add(
    paint("bulletin", new THREE.PlaneGeometry(2.24, 1.24), 4.2, 2.1, -3.4),
    paint("mural", new THREE.PlaneGeometry(3.6, 1.8), 7.45, 2.02, -3.458),
    paint("win-school", new THREE.PlaneGeometry(1.8, 1.2), -7.6, 3.62, -3.44, { lit: false }),
    paint("win-school", new THREE.PlaneGeometry(1.8, 1.2), -4.6, 3.62, -3.44, { lit: false }),
  );
  return {
    group: room,
    bounds: { x0: -9.5, x1: 9.5, z0: -2.75, z1: 3.1 },
    boxes: [[4.9, -1.2, 8.3, 1.8], [-7.8, 0.6, -5.4, 1.6]],
    spots: {
      teacher: { stand: [-1.9, -1.2], face: [-2.6, -2.0], mark: [-2.7, 2.6, -2.1] },
      friend: { stand: [-5.4, 2.3], face: [-6.6, 1.2], mark: [-6.6, 2.2, 1.1] },
      classroom: { stand: [1.2, -2.3], face: [1.2, -3.5], mark: [1.2, 3.9, -3.3] },
      lunch: { stand: [6.6, 2.2], face: [6.6, 0], mark: [6.6, 2.5, -0.3] },
      locker: { stand: [lx, -2.2], face: [lx, -3.5], mark: [lx, 2.75, -3.1] },
    },
    spawn: { school: [8.6, 2.2] },
  };
}

// ------------------------------------------------------------------ the world
const LIGHTS = {
  dawn: { bg: 0xf1c9a8, hemiSky: 0xffe2c4, hemiGround: 0x8d86a6, hemi: 2.1, sun: 0xffc58f, sunI: 2.3, sunPos: [-5, 8, -3.2], sky: 0xffd49a, beam: 0.26, lamp: 0 },
  day: { bg: 0xa9cdf2, hemiSky: 0xffffff, hemiGround: 0xb9c4d6, hemi: 2.5, sun: 0xfff1d6, sunI: 2.2, sunPos: [6, 11, 7], sky: 0xbfe3ff, beam: 0, lamp: 0 },
  dusk: { bg: 0x5b4a82, hemiSky: 0xffcfa6, hemiGround: 0x5d5f8a, hemi: 1.9, sun: 0xff9a5c, sunI: 2.0, sunPos: [-6, 5, -3.5], sky: 0xff9d6b, beam: 0.2, lamp: 6 },
  night: { bg: 0x141a33, hemiSky: 0x6f7fc0, hemiGround: 0x1a1f3a, hemi: 1.15, sun: 0x8fa3ff, sunI: 0.5, sunPos: [-4, 9, 4], sky: 0x1d2a5c, beam: 0, lamp: 26 },
};

export function buildWorld(canvas, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.5, 80);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 2);
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 40;
  sun.shadow.camera.left = -12; sun.shadow.camera.right = 12; sun.shadow.camera.top = 9; sun.shadow.camera.bottom = -9;
  sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03;
  scene.add(hemi, sun, sun.target);

  lastArrival = performance.now();
  const home = buildHome(), school = buildSchool();
  scene.add(home.group, school.group);

  const people = {};
  for (const id of Object.keys(LOOKS)) { people[id] = makePerson(LOOKS[id]); scene.add(people[id]); people[id].visible = false; }
  for (const id of RIGGED) rigPerson(people[id], id === "ivan" ? opts.ivan || id : id);
  const ivan = people.ivan;
  const archie = buildArchie3D(THREE, {});
  archie.scale.setScalar(0.62);
  archie.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  scene.add(archie);

  // markers: a spinning gem over each thing you can do, and a ring where you stand
  const gemGeo = new THREE.OctahedronGeometry(0.24, 0);
  const ringGeo = new THREE.RingGeometry(0.5, 0.62, 28);
  const markers = {};
  const mk = (place, id, sp) => {
    const gem = new THREE.Mesh(gemGeo, new THREE.MeshBasicMaterial({ color: 0x2563eb }));
    gem.position.set(...sp.mark);
    const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0x2563eb, transparent: true, opacity: 0.75, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(sp.stand[0], 0.04, sp.stand[1]);
    gem.visible = ring.visible = false;
    scene.add(gem, ring);
    markers[id] = { gem, ring, place, ...sp, y: sp.mark[1], on: false, near: 0 };
  };
  for (const [id, sp] of Object.entries(home.spots)) mk("home", id, sp);
  for (const [id, sp] of Object.entries(school.spots)) mk("school", id, sp);

  const w = {
    renderer, scene, camera, home, school, people, ivan, archie, markers,
    place: "home", light: "dawn", quality: 2, cam: { x: 0, z: 0, zoom: 1, shift: 0 },
    walkers: [],
  };

  w.setLight = (mode) => {
    const L = LIGHTS[mode];
    w.light = mode;
    scene.background = new THREE.Color(L.bg);
    hemi.color.set(L.hemiSky); hemi.groundColor.set(L.hemiGround); hemi.intensity = L.hemi;
    sun.color.set(L.sun); sun.intensity = L.sunI;
    w.sunOffset = L.sunPos;
    home.sky.material.color.set(L.sky);
    home.setView(mode);
    home.beam.material.opacity = L.beam; home.beam.visible = L.beam > 0;
    home.lamp.intensity = L.lamp;
  };

  /** Shows one diorama and seats its cast. phase picks who is around. */
  w.setPlace = (place, phase) => {
    if (place !== w.place) lastArrival = performance.now();
    w.place = place;
    home.group.visible = place === "home";
    school.group.visible = place === "school";
    for (const id of Object.keys(people)) people[id].visible = false;
    ivan.visible = true;
    const seat = (id, x, z, ry, pose) => { const p = people[id]; p.visible = true; p.position.set(x, 0, z); p.rotation.y = ry; p.userData.pose = pose; p.userData.blob.visible = !pose.startsWith("sit"); };
    w.walkers = [];
    if (place === "school") {
      seat("teacher", -2.7, -2.1, 0.5, "stand");
      seat("friend", -6.6, 1.12, 0.25, "sitType");
      seat("tutorA", 6.05, -0.72, 0.15, "sit");
      seat("tutorB", 7.2, -0.72, -0.2, "sit");
      [["walkerA", 2.55, 1], ["walkerB", 1.6, -1], ["walkerC", 2.95, -1]].forEach(([id, z, dir], i) => {
        seat(id, -8 + i * 5.5, z, dir > 0 ? Math.PI / 2 : -Math.PI / 2, "stand");
        w.walkers.push({ p: people[id], dir, speed: 1.1 + i * 0.25 });
      });
    } else if (phase === "evening") {
      seat("mom", 5.7, 2.45, -1.15, "stand");
    }
    for (const m of Object.values(markers)) { m.gem.visible = m.ring.visible = false; m.on = false; }
  };

  w.room = () => (w.place === "home" ? home : school);
  /** True for a moment after models land or the place changes, so those hitches are not read as a slow computer. */
  w.settling = () => performance.now() - lastArrival < 2500;
  /** Puts Ivan in another outfit: file is a model in ./models. */
  w.setOutfit = (file) => rigPerson(ivan, file);

  /** Turns markers on for the spots that have something to do. kinds: { spotId: "event" | "work" | "locked" } */
  w.setMarkers = (kinds) => {
    for (const [id, m] of Object.entries(markers)) {
      const k = m.place === w.place ? kinds[id] : null;
      m.on = !!k;
      m.gem.visible = m.ring.visible = !!k;
      if (k) {
        const c = k === "event" ? 0xf59e0b : k === "locked" ? 0x94a3b8 : 0x2563eb;
        m.gem.material.color.set(c); m.ring.material.color.set(c);
      }
    }
  };

  /** Moves a point out of walls and furniture. Returns [x, z]. */
  w.collide = (x, z, r = 0.32) => {
    const rm = w.room();
    for (const [x0, z0, x1, z1] of rm.boxes) {
      if (x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r) {
        const dl = x - (x0 - r), dr = x1 + r - x, db = z - (z0 - r), df = z1 + r - z;
        const mn = Math.min(dl, dr, db, df);
        if (mn === dl) x = x0 - r; else if (mn === dr) x = x1 + r; else if (mn === db) z = z0 - r; else z = z1 + r;
      }
    }
    const b = rm.bounds;
    return [Math.max(b.x0, Math.min(b.x1, x)), Math.max(b.z0, Math.min(b.z1, z))];
  };

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
  /** Where on the floor a click at stage fraction (fx, fy) lands, or null. */
  w.pick = (fx, fy) => {
    ndc.set(fx * 2 - 1, -(fy * 2 - 1));
    ray.setFromCamera(ndc, camera);
    return ray.ray.intersectPlane(floor, hit) ? [hit.x, hit.z] : null;
  };
  const v = new THREE.Vector3();
  /** Stage fraction of a world point, for DOM labels. */
  w.project = (x, y, z) => { v.set(x, y, z).project(camera); return [(v.x + 1) / 2, (1 - v.y) / 2, v.z < 1]; };

  w.resize = (width, height, dpr) => {
    w.dpr = dpr; w.size = [width, height];
    renderer.setPixelRatio(Math.min(dpr, w.quality >= 2 ? 1.5 : 1));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  /** Drops shadows and resolution when frames run slow (school Chromebooks). */
  w.lowerQuality = () => {
    if (w.quality <= 0) return false;
    w.quality -= 1;
    if (w.quality === 1) { sun.shadow.mapSize.set(512, 512); sun.shadow.map?.dispose(); sun.shadow.map = null; renderer.setPixelRatio(1); }
    if (w.quality === 0) { renderer.shadowMap.enabled = false; sun.castShadow = false; scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; }); }
    return true;
  };

  /** Per-frame motion that is not the player: markers, walkers, Archie, the camera. */
  w.update = (dt, t, focus) => {
    for (const m of Object.values(markers)) {
      if (!m.on) continue;
      m.gem.rotation.y = t * 2.2;
      m.gem.position.y = m.y + Math.sin(t * 3 + m.y * 5) * 0.09;
      const sc = 1 + m.near * 0.35;
      m.gem.scale.set(sc, sc * 1.25, sc);
      m.ring.scale.setScalar(1 + Math.sin(t * 4) * 0.05 + m.near * 0.15);
    }
    for (const wk of w.walkers) {
      wk.p.position.x += wk.dir * wk.speed * dt;
      if (wk.p.position.x > 9.2) { wk.dir = -1; wk.p.rotation.y = -Math.PI / 2; }
      if (wk.p.position.x < -9.2) { wk.dir = 1; wk.p.rotation.y = Math.PI / 2; }
      animatePerson(wk.p, dt, t, 1, "stand");
    }
    for (const id of ["teacher", "friend", "tutorA", "tutorB", "mom"]) { const p = people[id]; if (p.visible) animatePerson(p, dt, t, 0, p.userData.talk ? "talk" : p.userData.pose); }
    // Archie tags along a step behind
    const ax = ivan.position.x - Math.sin(ivan.rotation.y) * 0.85 + Math.cos(ivan.rotation.y) * 0.55;
    const az = ivan.position.z - Math.cos(ivan.rotation.y) * 0.85 - Math.sin(ivan.rotation.y) * 0.55;
    const [cx, cz] = w.collide(ax, az, 0.25);
    const k = 1 - Math.exp(-4 * dt);
    const dx = cx - archie.position.x, dz = cz - archie.position.z;
    const far = Math.hypot(dx, dz);
    archie.position.x += dx * k; archie.position.z += dz * k;
    archie.position.y = far > 0.15 ? Math.abs(Math.sin(t * 9)) * 0.16 : Math.abs(Math.sin(t * 2.2)) * 0.02;
    if (far > 0.1) archie.rotation.y = Math.atan2(dx, dz); else archie.rotation.y += (Math.atan2(ivan.position.x - archie.position.x, ivan.position.z - archie.position.z) - archie.rotation.y) * k;
    // camera: a fixed three-quarter view that drifts with you and leans in when a card is open
    const c = w.cam, kc = 1 - Math.exp(-3.2 * dt);
    const half = w.place === "home" ? 0.35 : 0.8;
    c.x += ((focus.x * half + (focus.zoom < 1 ? focus.x * (1 - half) + 1.9 * (camera.aspect / 1.78) : 0)) - c.x) * kc;
    c.z += ((focus.zoom < 1 ? focus.z : focus.z * 0.25) - c.z) * kc;
    c.zoom += (focus.zoom - c.zoom) * kc;
    const d = 13.4 * c.zoom;
    camera.position.set(c.x + (focus.shakeX || 0), 1.0 + d * 0.52, c.z - 0.3 + d * 0.86 + (focus.shakeY || 0));
    camera.lookAt(c.x, 1.0 + (1 - c.zoom) * 0.5, c.z - 0.3);
    sun.target.position.set(c.x, 0, 0);
    sun.position.set(c.x + w.sunOffset[0], w.sunOffset[1], w.sunOffset[2]);
  };
  w.snapCamera = (focus) => { w.cam.x = focus.x * (w.place === "home" ? 0.35 : 0.8); w.cam.z = focus.z * 0.25; w.cam.zoom = focus.zoom; archie.position.set(focus.x + 0.6, 0, focus.z + 0.5); };
  w.render = () => renderer.render(scene, camera);

  w.setLight("dawn");
  w.setPlace("home", "morning");
  return w;
}
