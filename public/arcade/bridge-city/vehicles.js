// Bridge City vehicles: the six things Archie can drive, their low-poly bodies and arcade handling.
import { clamp } from "../kit/kit.js";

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

const G = "#1f2a3c", T = "#16181d", HUB = "#aab2bd", HEAD = "#fff6cc", TAIL = "#ef4444", DARK = "#111827";
/** Add a vehicle body to a batch in its current frame: +z is forward, y = 0 is the road. */
export function buildVehicle(b, type, col) {
  const wheels = (sx, sz, r, w) => { for (const x of sx ? [-sx, sx] : [0]) for (const z of [-sz, sz]) b.wheel(x, r, z, r, w, 10, T, HUB); };
  const lights = (x, y, zf, zb) => { for (const s of [-1, 1]) { b.box(s * x, y, zf, 0.4, 0.2, 0.08, HEAD); b.box(s * x, y + 0.04, zb, 0.4, 0.18, 0.08, TAIL); } };
  if (type === "hatch") {
    b.box(0, 0.3, 0, 1.86, 0.64, 4.0, col, { tx: 0.96, tz: 0.97 });
    b.box(0, 0.94, -0.25, 1.72, 0.62, 2.5, G, { tx: 0.84, tz: 0.72, sz: -0.05 });
    b.box(0, 1.56, -0.3, 1.46, 0.07, 1.82, col);
    b.box(0, 0.34, 2.0, 1.7, 0.26, 0.1, DARK); b.box(0, 0.34, -2.0, 1.7, 0.26, 0.1, DARK);
    lights(0.62, 0.66, 1.97, -1.97); wheels(0.9, 1.25, 0.36, 0.3);
  } else if (type === "pickup") {
    b.box(0, 0.42, 0, 1.96, 0.7, 4.8, col, { tx: 0.97, tz: 0.98 });
    b.box(0, 1.12, 0.55, 1.82, 0.68, 1.75, G, { tx: 0.86, tz: 0.78 });
    b.box(0, 1.8, 0.55, 1.58, 0.07, 1.38, col);
    for (const s of [-1, 1]) b.box(s * 0.9, 1.12, -1.32, 0.14, 0.36, 2.0, col);
    b.box(0, 1.12, -2.33, 1.96, 0.36, 0.14, col); b.box(0, 1.12, -0.36, 1.96, 0.36, 0.1, col);
    b.box(0, 0.44, 2.42, 1.9, 0.3, 0.12, "#9ca3af"); b.box(0, 0.44, -2.42, 1.9, 0.3, 0.12, "#9ca3af");
    lights(0.68, 0.8, 2.38, -2.38); wheels(0.94, 1.5, 0.44, 0.34);
  } else if (type === "van" || type === "truck") {
    b.box(0, 0.4, 0, 2.0, 1.78, 4.6, col, { tx: 0.95, tz: 0.985 });
    b.box(0, 1.22, 2.27, 1.72, 0.7, 0.1, G);
    for (const s of [-1, 1]) { b.box(s * 0.99, 1.26, 1.45, 0.06, 0.6, 1.1, G); b.box(s * 1.0, 0.86, -0.5, 0.05, 0.22, 2.6, type === "truck" ? "#fde047" : "#2563eb"); }
    b.box(0, 0.42, 2.3, 1.9, 0.28, 0.12, DARK); b.box(0, 0.42, -2.3, 1.9, 0.28, 0.12, DARK);
    lights(0.7, 0.78, 2.3, -2.3); wheels(0.93, 1.45, 0.4, 0.32);
    if (type === "truck") {
      b.box(1.0, 1.1, -0.5, 0.08, 0.72, 1.9, G);
      for (let i = 0; i < 4; i++) b.box(1.5, 1.92, -1.25 + i * 0.5, 1.0, 0.1, 0.5, i % 2 ? "#ffffff" : "#fde047", { sx: 0.12 });
      b.box(1.2, 1.0, -0.5, 0.4, 0.08, 1.9, "#f3ead8");
      b.ball(0, 2.75, -0.2, 0.75, "#fde68a", 8, 5, 0.6); b.cyl(0, 2.18, -0.2, 0.12, 0.4, 5, "#9ca3af");
    }
  } else if (type === "sports") {
    b.box(0, 0.24, 0, 1.98, 0.46, 4.3, col, { tx: 0.93, tz: 0.95 });
    b.box(0, 0.7, -0.35, 1.62, 0.42, 1.95, G, { tx: 0.78, tz: 0.6, sz: -0.1 });
    b.box(0, 1.12, -0.45, 1.22, 0.05, 1.1, col);
    b.box(0, 0.705, 1.15, 0.46, 0.012, 1.7, "#ffffff");
    for (const s of [-1, 1]) b.box(s * 0.72, 0.7, -1.92, 0.08, 0.3, 0.2, DARK);
    b.box(0, 1.0, -1.95, 1.94, 0.07, 0.46, DARK);
    b.box(0, 0.26, 2.14, 1.6, 0.14, 0.1, DARK);
    lights(0.66, 0.48, 2.12, -2.12); wheels(0.96, 1.36, 0.37, 0.36);
  } else if (type === "scooter") {
    b.box(0, 0.26, 0, 0.36, 0.1, 1.2, col);
    b.box(0, 0.3, 0.66, 0.46, 0.72, 0.1, col, { tx: 0.8 });
    b.beam([0, 0.34, 0.6], [0, 1.16, 0.44], 0.12, "#9ca3af");
    b.beam([-0.38, 1.16, 0.44], [0.38, 1.16, 0.44], 0.09, DARK);
    b.box(0, 0.36, -0.4, 0.32, 0.4, 0.62, col, { tx: 0.9 });
    b.box(0, 0.76, -0.4, 0.36, 0.1, 0.7, "#1f2937");
    b.box(0, 0.86, 0.72, 0.2, 0.16, 0.08, HEAD); b.box(0, 0.6, -0.74, 0.2, 0.12, 0.06, TAIL);
    b.wheel(0, 0.26, 0.74, 0.26, 0.14, 10, T, HUB); b.wheel(0, 0.26, -0.74, 0.26, 0.14, 10, T, HUB);
  } else if (type === "boat") {
    b.hex8([[-0.7, -0.3, -2.4], [-0.7, -0.3, 1], [0.7, -0.3, 1], [0.7, -0.3, -2.4], [-1.12, 0.55, -2.4], [-1.12, 0.55, 1], [1.12, 0.55, 1], [1.12, 0.55, -2.4]], col, { top: "#e9dcc3", bottom: true });
    b.hex8([[-0.7, -0.3, 1], [-0.05, -0.1, 2.8], [0.05, -0.1, 2.8], [0.7, -0.3, 1], [-1.12, 0.55, 1], [-0.1, 0.66, 3.05], [0.1, 0.66, 3.05], [1.12, 0.55, 1]], col, { top: "#e9dcc3", bottom: true });
    b.box(0, 0.5, -0.4, 2.3, 0.1, 5, "#ffffff", { tz: 0.98 , noTop: true});
    b.box(0, 0.55, 0.7, 1.5, 0.5, 0.1, G, { tx: 0.88 });
    b.box(0, 0.55, -1.25, 1.7, 0.28, 0.5, "#b08968");
    b.box(0, 0.1, -2.62, 0.5, 0.9, 0.42, "#374151");
  }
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
