// Bridge City life: traffic that follows the streets and people on the sidewalks.
// Everything is instanced: one draw call per car type, two for all the people.
import * as THREE from "../vendor/three.module.min.js";
import { math, clamp } from "../kit/kit.js";
import { Batch } from "./geom.js";
import { buildVehicle, VEH } from "./vehicles.js";
import { glossy } from "./look.js";

const CAR_COLS = ["#ef4444", "#3b82f6", "#f59e0b", "#10b981", "#f8fafc", "#94a3b8", "#8b5cf6", "#fb7185", "#14b8a6", "#fde047", "#f97316"];
const SHIRTS = ["#ef4444", "#3b82f6", "#f59e0b", "#10b981", "#8b5cf6", "#ec4899", "#14b8a6", "#f97316", "#f8fafc", "#84cc16", "#0ea5e9"];
const SKIN = ["#f5d0b0", "#e8b98f", "#c98f62", "#a06a42", "#7a4a2a", "#ffe0c2"];
const angDamp = (a, b, k) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * k; };

export function createLife(scene, world, o = {}) {
  const R = math.rng(4242);
  const pick = (a) => a[Math.floor(R() * a.length)];
  const streets = world.edges;
  const dummy = new THREE.Object3D();
  dummy.rotation.order = "YXZ";
  const color = new THREE.Color();

  // ----- traffic -----
  const TYPES = [["hatch", 11], ["pickup", 6], ["van", 6], ["sports", 3]];
  const cars = [];
  const meshes = TYPES.map(([type, n]) => {
    const b = new Batch();
    buildVehicle(b, type, "#ffffff");
    const m = new THREE.InstancedMesh(b.build(), glossy(new THREE.MeshLambertMaterial({ vertexColors: true })), n);
    m.castShadow = true; m.frustumCulled = false;
    for (let i = 0; i < n; i++) {
      const e = streets[Math.floor(R() * streets.length)];
      const col = pick(CAR_COLS);
      const c = { type, col, gone: false, mesh: m, slot: i, len: VEH[type].len, e, dir: R() < 0.5 ? 0 : 1, s: 8 + R() * (e.len - 20), v: 0, cruise: 7.5 + R() * 4.5, px: 0, pz: 0, y: 0, h: 0, bump: 0, stuck: 0, release: null, first: true };
      m.setColorAt(i, color.set(col));
      cars.push(c);
    }
    scene.add(m);
    return m;
  });
  function resetCars() {
    for (const n of world.nodes) n.lock = null;
    for (const c of cars) { c.gone = false; c.e = streets[Math.floor(R() * streets.length)]; c.dir = R() < 0.5 ? 0 : 1; c.s = 8 + R() * (c.e.len - 20); c.v = 0; c.bump = 0; c.release = null; c.first = true; }
  }

  // ----- people -----
  const NP = o.people ?? 38;
  const bodyB = new Batch();
  for (const s of [-1, 1]) bodyB.box(s * 0.13, 0, 0, 0.18, 0.56, 0.2, "#39424f");
  bodyB.cyl(0, 0.52, 0, 0.3, 0.74, 8, "#ffffff", { r2: 0.23 });
  for (const s of [-1, 1]) bodyB.box(s * 0.36, 0.62, 0, 0.13, 0.56, 0.16, "#f2f2f2");
  const headB = new Batch();
  headB.ball(0, 1.5, 0, 0.25, "#ffffff", 7, 5);
  headB.ball(0, 1.6, -0.04, 0.24, "#3b2a20", 7, 4, 0.75);
  const bodies = new THREE.InstancedMesh(bodyB.build(), new THREE.MeshLambertMaterial({ vertexColors: true }), NP);
  const heads = new THREE.InstancedMesh(headB.build(), new THREE.MeshLambertMaterial({ vertexColors: true }), NP);
  bodies.castShadow = true; bodies.frustumCulled = heads.frustumCulled = false;
  scene.add(bodies, heads);
  const people = [];
  for (let i = 0; i < NP; i++) {
    let e;
    do e = streets[Math.floor(R() * streets.length)]; while (e.diag);
    people.push({ e, dir: R() < 0.5 ? 0 : 1, s: R() * e.len, sp: 1.5 + R() * 1.3, side: R() < 0.5 ? -1 : 1, px: 0, pz: 0, h: 0, hop: 0, ox: 0, oz: 0, ph: R() * 6, first: true });
    bodies.setColorAt(i, color.set(pick(SHIRTS)));
    heads.setColorAt(i, color.set(pick(SKIN)));
  }

  const ends = (c) => (c.dir ? [c.e.b, c.e.a] : [c.e.a, c.e.b]);
  const life = { cars, people, honks: 0, hops: 0, resetCars };
  const unlock = (c) => { for (const n of world.nodes) if (n.lock === c) n.lock = null; c.release = null; };
  /** The player takes a car out of traffic. Its driver hops out onto the sidewalk. */
  life.take = (c, P) => {
    c.gone = true; c.v = 0; c.bump = 0; unlock(c);
    dummy.position.set(0, -50, 0); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(0); dummy.updateMatrix();
    c.mesh.setMatrixAt(c.slot, dummy.matrix); c.mesh.instanceMatrix.needsUpdate = true;
    if (c.e.diag) return;
    // the driver: borrow the walker who is farthest from the player
    let far = null, fd = -1;
    for (const p of people) { const d = (p.px - P.x) ** 2 + (p.pz - P.z) ** 2; if (d > fd && p.hop <= 0) { fd = d; far = p; } }
    if (!far) return;
    const [from, to] = ends(c), dx = (to.x - from.x) / c.e.len, dz = (to.z - from.z) / c.e.len;
    Object.assign(far, { e: c.e, dir: c.dir, s: clamp(c.s, 0, c.e.len - 0.5), side: 1, px: c.px - dz * 1.6, pz: c.pz + dx * 1.6, h: c.h + Math.PI / 2, ox: 0, oz: 0, hop: 0.6, hx: 0, hz: 0, first: false });
    life.hops++;
  };
  /** A taken car goes back into traffic on a street away from the player. */
  life.giveBack = (c, P) => {
    let e = c.e;
    for (let k = 0; k < 24; k++) { e = streets[Math.floor(R() * streets.length)]; const mx = (e.a.x + e.b.x) / 2 - P.x, mz = (e.a.z + e.b.z) / 2 - P.z; if (mx * mx + mz * mz > 110 * 110) break; }
    c.e = e; c.dir = R() < 0.5 ? 0 : 1; c.s = 8 + R() * Math.max(1, e.len - 20); c.v = 0; c.bump = 0; c.stuck = 0; c.first = true; c.gone = false;
  };

  /** P: { x, z, vx, vz, speed, driving, boat } */
  life.update = (dt, P, time) => {
    // cars
    for (let i = 0; i < cars.length; i++) {
      const c = cars[i], e = c.e, [from, to] = ends(c);
      if (c.gone) continue;
      const dx = (to.x - from.x) / e.len, dz = (to.z - from.z) / e.len;
      let tv = c.cruise;
      if (c.s > e.len - 11) { if (to.lock === null || to.lock === c) to.lock = c; else if (c.stuck < 7) tv = 0; }
      const hx = Math.sin(c.h), hz = Math.cos(c.h);
      let byPlayer = false;
      if (!P.boat) { const ax = P.x - c.px, az = P.z - c.pz, ahead = ax * hx + az * hz, side = Math.abs(az * hx - ax * hz); if (ahead > 0 && ahead < 8 + c.v * 0.5 && side < 2.5) { tv = 0; byPlayer = true; } }
      for (let j = 0; j < cars.length && tv > 0; j++) {
        if (j === i || cars[j].gone) continue;
        const q = cars[j], ax = q.px - c.px, az = q.pz - c.pz;
        if (Math.abs(ax) > 9 || Math.abs(az) > 9) continue;
        const ahead = ax * hx + az * hz, side = Math.abs(az * hx - ax * hz);
        if (ahead > 0 && ahead < 7.5 && side < 1.9) tv = 0;
      }
      if (c.bump > 0) { c.bump -= dt; tv = 0; }
      c.v += clamp(tv - c.v, -26 * dt, 7 * dt);
      c.stuck = c.v < 0.2 && !byPlayer && c.bump <= 0 ? c.stuck + dt : 0;
      c.s += c.v * dt;
      if (c.s >= e.len) {
        const opts = to.edges.filter((x) => x !== e);
        const next = opts.length ? opts[Math.floor(R() * opts.length)] : e;
        if (c.release && c.release.lock === c) c.release.lock = null;
        c.release = to; c.e = next; c.dir = next.a === to ? 0 : 1; c.s = 0;
      } else if (c.release && c.s > 9) { if (c.release.lock === c) c.release.lock = null; c.release = null; }
      const lx = from.x + dx * c.s - dz * 2.3, lz = from.z + dz * c.s + dx * 2.3;
      if (c.first) { c.px = lx; c.pz = lz; c.h = Math.atan2(dx, dz); c.first = false; }
      const k = 1 - Math.exp(-6 * dt);
      c.px += (lx - c.px) * k; c.pz += (lz - c.pz) * k;
      c.h = angDamp(c.h, Math.atan2(dx, dz), 1 - Math.exp(-5 * dt));
      const fx = Math.sin(c.h), fz = Math.cos(c.h), r = c.len * 0.4;
      c.y = world.groundY(c.px, c.pz);
      const pitch = -Math.atan2(world.groundY(c.px + fx * r, c.pz + fz * r) - world.groundY(c.px - fx * r, c.pz - fz * r), r * 2);
      dummy.position.set(c.px, c.y + (c.bump > 0 ? Math.abs(Math.sin(c.bump * 9)) * 0.25 * c.bump : 0), c.pz);
      dummy.rotation.set(pitch, c.h, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
      c.mesh.setMatrixAt(c.slot, dummy.matrix);
    }
    for (const m of meshes) m.instanceMatrix.needsUpdate = true;
    // people
    for (let i = 0; i < people.length; i++) {
      const p = people[i], e = p.e, [from, to] = p.dir ? [e.b, e.a] : [e.a, e.b];
      const dx = (to.x - from.x) / e.len, dz = (to.z - from.z) / e.len;
      if (p.hop <= 0) p.s += p.sp * dt;
      if (p.s >= e.len) {
        const opts = to.edges.filter((x) => x !== e && !x.diag);
        const next = opts.length ? opts[Math.floor(R() * opts.length)] : e;
        p.e = next; p.dir = next.a === to ? 0 : 1; p.s = 0;
        if (R() < 0.3) p.side = -p.side;
        continue;
      }
      const lx = from.x + dx * p.s - dz * 5.5 * p.side, lz = from.z + dz * p.s + dx * 5.5 * p.side;
      if (p.first) { p.px = lx; p.pz = lz; p.h = Math.atan2(dx, dz); p.first = false; }
      const k = 1 - Math.exp(-4 * dt);
      p.px += (lx - p.px) * k; p.pz += (lz - p.pz) * k;
      p.h = angDamp(p.h, Math.atan2(dx, dz), 1 - Math.exp(-6 * dt));
      // hop out of the way of anything the player drives
      let jump = 0;
      const ax = p.px + p.ox - P.x, az = p.pz + p.oz - P.z, d2 = ax * ax + az * az;
      if (P.driving && !P.boat && P.speed > 3 && p.hop <= 0 && d2 < 20) {
        const sp = P.speed || 1, nx = -P.vz / sp, nz = P.vx / sp, sgn = ax * nx + az * nz >= 0 ? 1 : -1;
        p.hop = 0.6; p.hx = nx * sgn * 2.6; p.hz = nz * sgn * 2.6; life.hops++;
      } else if (!P.driving && d2 < 0.8) { const l = Math.sqrt(d2) || 1; p.ox += (ax / l) * 2 * dt; p.oz += (az / l) * 2 * dt; }
      if (p.hop > 0) { p.hop -= dt; const t = 1 - p.hop / 0.6; jump = Math.sin(Math.PI * clamp(t, 0, 1)) * 1.5; p.ox += (p.hx - p.ox) * Math.min(1, 9 * dt); p.oz += (p.hz - p.oz) * Math.min(1, 9 * dt); }
      else { const kk = Math.exp(-0.8 * dt); p.ox *= kk; p.oz *= kk; }
      p.ph += p.sp * 4.2 * dt;
      const x = p.px + p.ox, z = p.pz + p.oz;
      dummy.position.set(x, world.groundY(x, z) + jump + Math.abs(Math.sin(p.ph)) * 0.07, z);
      dummy.rotation.set(0, p.h, Math.sin(p.ph) * 0.05); dummy.scale.setScalar(1.08); dummy.updateMatrix();
      bodies.setMatrixAt(i, dummy.matrix); heads.setMatrixAt(i, dummy.matrix);
    }
    bodies.instanceMatrix.needsUpdate = true; heads.instanceMatrix.needsUpdate = true;
  };
  return life;
}
