// Bridge City vehicles: the six things Archie can drive, their low-poly bodies and arcade handling.
import { clamp } from "../kit/kit.js";
import { vehicleBody } from "./body.js";

export const VEH = {
  scooter: { name: "Scooter", price: 0, kind: "land", max: 19, acc: 17, turn: 3.0, grip: 9, len: 1.9, r: 0.75, cam: 6.4, color: "#22c55e", blurb: "Light and quick to turn.", ride: [0, 0.98, -0.42] },
  hatch: { name: "Hatchback", price: 500, kind: "land", max: 26, acc: 15, turn: 2.35, grip: 7.5, len: 4, r: 1.2, cam: 8.6, color: "#3b82f6", blurb: "An honest little car. Taxi fares pay 20% more.", perk: "taxi" },
  pickup: { name: "Pickup", price: 1400, kind: "land", max: 29, acc: 15, turn: 2.1, grip: 7, len: 4.8, r: 1.3, cam: 9.4, color: "#f97316", blurb: "Strong and steady. Courier chains pay 20% more.", perk: "courier" },
  van: { name: "Delivery Van", price: 2400, kind: "land", max: 26, acc: 13, turn: 1.95, grip: 6.5, len: 4.6, r: 1.35, cam: 9.8, color: "#f8fafc", blurb: "Room for everything. Deliveries pay 20% more.", perk: "delivery" },
  boat: { name: "River Skiff", price: 3000, kind: "boat", max: 25, acc: 12, turn: 1.75, grip: 2.4, len: 5.2, r: 1.3, cam: 9.6, color: "#ef4444", blurb: "The river and the sea are yours. Boat runs pay 20% more.", perk: "boat", ride: [0, 0.55, -0.9] },
  sports: { name: "Comet GT", price: 9000, kind: "land", max: 42, acc: 25, turn: 2.55, grip: 8.5, len: 4.3, r: 1.25, cam: 9, color: "#e11d48", blurb: "The fastest thing on the island. Races pay 20% more.", perk: "race" },
  truck: { name: "Food Truck", price: -1, kind: "land", max: 24, acc: 13, turn: 1.95, grip: 6.5, len: 4.6, r: 1.35, cam: 9.8, color: "#fb7185", blurb: "" },
};
export const BUYABLE = ["scooter", "hatch", "pickup", "van", "boat", "sports"];

/** Add a vehicle body to a batch in its current frame: +z is forward, y = 0 is the road. The shapes live in body.js. */
export function buildVehicle(b, type, col) {
  vehicleBody(b, type, col);
}

/** A fresh simulation state for a vehicle of a type. */
export function makeState(type, x, z, h, y = 0) {
  return { type, def: VEH[type], x, y, z, h, vx: 0, vz: 0, vf: 0, vs: 0, pitch: 0, roll: 0, boost: 0, drift: 0, hit: 0 };
}

const _pts = [0, 0, 0, 0];
/**
 * One step of arcade driving. inp: { gas: -1..1, steer: -1..1 (right is +), hand: bool, boost: bool }.
 * mods: { speed, grip, tank }. Returns the strength of the hardest bump this step (0 if none).
 */
export function drive(v, inp, dt, world, mods) {
  const d = v.def, boat = d.kind === "boat";
  const ok = boat ? world.floatable : world.walkable;
  const boosting = inp.boost && v.boost > 0.02 && inp.gas > 0;
  if (boosting) v.boost = Math.max(0, v.boost - dt / 2.6);
  const max = d.max * mods.speed * (boosting ? 1.34 : 1);
  // steering first, then split the velocity in the new frame so the tail can slide
  let vf0 = v.vx * Math.sin(v.h) + v.vz * Math.cos(v.h);
  const sf = clamp(vf0 / 6, -1, 1) * (1 - 0.38 * clamp(Math.abs(vf0) / d.max, 0, 1));
  v.h -= inp.steer * d.turn * (inp.hand ? 1.5 : 1) * sf * dt;
  const fx = Math.sin(v.h), fz = Math.cos(v.h), rx = -fz, rz = fx;
  let vf = v.vx * fx + v.vz * fz, vs = v.vx * rx + v.vz * rz;
  if (inp.gas > 0) { if (vf < max) vf = Math.min(max, vf + d.acc * (boosting ? 1.9 : 1) * (vf < 0 ? 2 : 1) * inp.gas * dt); }
  else if (inp.gas < 0) { if (vf > 0.5) vf -= 34 * dt; else vf = Math.max(-d.max * 0.38, vf - d.acc * 0.7 * dt); }
  else vf -= Math.sign(vf) * Math.min(Math.abs(vf), (boat ? 3 : 5) * dt);
  if (vf > max) vf -= (vf - max) * Math.min(1, 3 * dt);
  vf *= 1 - (inp.hand ? 0.55 : 0.12) * dt;
  vs *= Math.exp(-(inp.hand ? d.grip * 0.17 : d.grip * mods.grip) * dt);
  v.drift = Math.abs(vs) > 3.2 && Math.abs(vf) > 6 ? Math.abs(vs) : 0;
  if (v.drift) v.boost = Math.min(mods.tank, v.boost + 0.3 * dt);
  else v.boost = Math.min(mods.tank, v.boost + 0.035 * dt);
  v.vx = fx * vf + rx * vs; v.vz = fz * vf + rz * vs;
  let bump = 0;
  // move, sliding along water edges (or the shore, for a boat)
  const reach = d.len * 0.42;
  const fits = (x, z) => ok(x, z) && ok(x + fx * reach, z + fz * reach) && ok(x - fx * reach, z - fz * reach);
  let nx = v.x + v.vx * dt, nz = v.z + v.vz * dt;
  if (!fits(nx, nz)) {
    const sp = Math.hypot(v.vx, v.vz);
    if (fits(nx, v.z)) { nz = v.z; v.vz *= -0.3; }
    else if (fits(v.x, nz)) { nx = v.x; v.vx *= -0.3; }
    else { nx = v.x; nz = v.z; v.vx *= -0.4; v.vz *= -0.4; }
    bump = Math.max(bump, sp * 0.5);
  }
  v.x = nx; v.z = nz;
  const gy = boat ? world.WL + 0.22 : world.groundY(v.x, v.z);
  // buildings and other solid boxes: two circles, push out and bounce
  if (!boat) {
    const n = d.len > 2.5 ? 2 : 1;
    for (let k = 0; k < n; k++) {
      const off = n === 2 ? (k ? -1 : 1) * d.len * 0.28 : 0;
      const cx = v.x + fx * off, cz = v.z + fz * off;
      const list = world.near(cx, cz, d.r + 0.5);
      for (let i = 0; i < list.length; i++) {
        const b = list[i];
        if (b.y1 < gy + 0.45 || b.y0 > gy + 2) continue;
        const qx = clamp(cx, b.x0, b.x1), qz = clamp(cz, b.z0, b.z1);
        let dx = cx - qx, dz = cz - qz, dd = Math.hypot(dx, dz);
        if (dd >= d.r) continue;
        if (dd < 1e-4) { // center inside the box: leave by the nearest side
          const l = cx - b.x0, r = b.x1 - cx, t = cz - b.z0, u = b.z1 - cz, m = Math.min(l, r, t, u);
          dx = m === l ? -1 : m === r ? 1 : 0; dz = m === t ? -1 : m === u ? 1 : 0; dd = -m;
        } else { dx /= dd; dz /= dd; }
        const push = d.r - dd;
        v.x += dx * push; v.z += dz * push;
        const vn = v.vx * dx + v.vz * dz;
        if (vn < 0) { v.vx -= 1.4 * vn * dx; v.vz -= 1.4 * vn * dz; bump = Math.max(bump, -vn); }
      }
    }
  }
  v.vf = v.vx * fx + v.vz * fz; v.vs = v.vx * rx + v.vz * rz;
  // sit on the ground and lean
  if (boat) { v.y = gy; v.pitch += (-clamp(v.vf / d.max, 0, 1) * 0.1 - v.pitch) * Math.min(1, 6 * dt); }
  else {
    v.y = world.groundY(v.x, v.z);
    const yf = world.groundY(v.x + fx * reach, v.z + fz * reach), yb = world.groundY(v.x - fx * reach, v.z - fz * reach);
    v.pitch += (-Math.atan2(yf - yb, reach * 2) - v.pitch) * Math.min(1, 10 * dt);
  }
  const lean = d.len < 2.5 || boat ? 0.3 : -0.06;
  v.roll += (inp.steer * lean * clamp(v.vf / d.max, -1, 1) + clamp(v.vs * 0.012, -0.12, 0.12) - v.roll) * Math.min(1, 8 * dt);
  return bump;
}
