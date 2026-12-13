// Bridge City vehicle bodies: rounded low-poly shells built from stacked outlines, with bumpers, wheel arches,
// mirrors, a grille, door lines and two-tone glass. Looks only: the footprints match the VEH table.
import { rgb } from "./geom.js";

const G = "#2a3a57", G2 = "#6a8fbd", T = "#15171c", HUB = "#b4bcc7", HEAD = "#fff6cc", TAIL = "#ef4444", DARK = "#111827", CHROME = "#aeb6c2";
const shade = (col, k) => { const c = rgb(col); return [c[0] * k, c[1] * k, c[2] * k]; };
/** An outline with cut corners, in the order the batch expects: left side, front, right side, back. */
const ring = (w, d, c, zc = 0, cf = c) => { const a = w / 2, b = d / 2; return [[-a, zc - b + c], [-a, zc + b - cf], [-a + cf, zc + b], [a - cf, zc + b], [a, zc + b - cf], [a, zc - b + c], [a - c, zc - b], [-a + c, zc - b]]; };
const mix = (r0, r1, t) => r0.map((p, i) => [p[0] + (r1[i][0] - p[0]) * t, p[1] + (r1[i][1] - p[1]) * t]);
/** A flat patch on the side of the body (x is the side), visible from both directions. */
function side(b, x, z0, z1, y0, y1, col) { const A = [x, y0, z0], B = [x, y0, z1], C = [x, y1, z1], D = [x, y1, z0]; b.quad(A, B, C, D, col); b.quad(B, A, D, C, col); }
/** A wheel lying along x with a dark tire, a pale hub cap on the outside and a wheel arch above it. */
function wheel(b, x, y, z, r, w, arch) {
  const s = Math.sign(x) || 1, n = 9, xo = x + (s * w) / 2, xi = x - (s * w) / 2, P = (xx, a, rr) => [xx, y + Math.sin(a) * rr, z + Math.cos(a) * rr];
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * 6.283, a1 = ((i + 1) / n) * 6.283;
    if (s > 0) { b.quad(P(xi, a0, r), P(xo, a0, r), P(xo, a1, r), P(xi, a1, r), T); b.tri([xo, y, z], P(xo, a1, r), P(xo, a0, r), T); b.tri([xo + 0.012, y, z], P(xo + 0.012, a1, r * 0.62), P(xo + 0.012, a0, r * 0.62), i % 3 ? HUB : "#8d96a3"); }
    else { b.quad(P(xo, a0, r), P(xi, a0, r), P(xi, a1, r), P(xo, a1, r), T); b.tri([xo, y, z], P(xo, a0, r), P(xo, a1, r), T); b.tri([xo - 0.012, y, z], P(xo - 0.012, a0, r * 0.62), P(xo - 0.012, a1, r * 0.62), i % 3 ? HUB : "#8d96a3"); }
  }
  if (arch) { // a dark arch on the body side, just proud of it
    const xa = arch * s, m = 5, pts = [[xa, y, z]];
    for (let i = 0; i <= m; i++) { const a = (i / m) * Math.PI; pts.push([xa, y + Math.sin(a) * (r + 0.1), z + Math.cos(a) * (r + 0.1)]); }
    b.fan(pts, DARK); b.fan([pts[0], ...pts.slice(1).reverse()], DARK);
  }
}
/** Lamps, grille, plates and bumpers shared by the cars. */
function ends(b, o) {
  const f = o.len / 2, w = o.w;
  b.box(0, o.by, f - 0.04, w - 0.34, 0.2, 0.14, o.bumper, { tx: 0.96 }); b.box(0, o.by, -f + 0.04, w - 0.34, 0.2, 0.14, o.bumper, { tx: 0.96 });
  b.box(0, o.gy, f - 0.01, w * 0.42, 0.2, 0.05, DARK); for (let i = 0; i < 2; i++) b.box(0, o.gy + 0.04 + i * 0.09, f + 0.035, w * 0.38, 0.025, 0.012, CHROME);
  for (const s of [-1, 1]) {
    b.box(s * w * 0.33, o.gy - 0.01, f - 0.012, w * 0.17, 0.19, 0.05, HEAD); b.box(s * w * 0.33, o.gy + 0.02, f + 0.036, w * 0.1, 0.11, 0.012, "#ffffff");
    b.box(s * w * 0.34, o.gy + 0.03, -f - 0.012, w * 0.16, 0.15, 0.05, TAIL); b.box(s * w * 0.21, o.gy + 0.05, -f - 0.012, w * 0.06, 0.1, 0.045, "#fbbf24");
  }
  b.box(0, o.by + 0.02, -f - 0.04, 0.5, 0.15, 0.03, "#f8fafc"); b.box(0, o.by + 0.02, f + 0.025, 0.46, 0.13, 0.03, "#f8fafc");
}

export function vehicleBody(b, type, col) {
  const dk = shade(col, 0.58), mid = shade(col, 0.86);
  if (type === "hatch" || type === "sports" || type === "pickup") {
    const o = type === "hatch" ? { w: 1.86, len: 4.0, y0: 0.26, y1: 0.5, y2: 0.86, y3: 0.96, cut: 0.34, cz: -0.3, cl: 2.55, ct: 1.75, ctz: -0.4, top: 1.5, cw: 0.44, wr: 0.36, wz: 1.25, wx: 0.9, ww: 0.3, bumper: "#2a2f3a", by: 0.3, gy: 0.58 }
      : type === "sports" ? { w: 1.98, len: 4.3, y0: 0.19, y1: 0.36, y2: 0.6, y3: 0.69, cut: 0.48, cz: -0.32, cl: 2.15, ct: 1.0, ctz: -0.5, top: 1.09, cw: 0.62, wr: 0.37, wz: 1.36, wx: 0.96, ww: 0.36, bumper: "#161a22", by: 0.22, gy: 0.4 }
      : { w: 1.96, len: 4.8, y0: 0.36, y1: 0.62, y2: 1.02, y3: 1.12, cut: 0.3, cz: 0.6, cl: 1.95, ct: 1.4, ctz: 0.52, top: 1.76, cw: 0.36, wr: 0.44, wz: 1.5, wx: 0.94, ww: 0.34, bumper: CHROME, by: 0.42, gy: 0.74 };
    const { w, len } = o;
    // the shell: tucked under, widest at the door line, pulled in at the shoulder
    const r0 = ring(w - 0.24, len - 0.16, o.cut * 0.8), r1 = ring(w, len, o.cut), r3 = ring(w - 0.12, len - 0.1, o.cut + 0.03);
    b.slab(o.y0, r0, o.y1, r1, dk); b.slab(o.y1, r1, o.y2, r1, col); b.slab(o.y2, r1, o.y3, r3, mid, col);
    // the cabin: glass all round with body colored corner posts, a paler tint band along the top, then the roof
    const g0 = ring(w - 0.2, o.cl, 0.32, o.cz), g1 = ring(w - 0.2 - o.cw, o.ct, 0.28, o.ctz), gm = mix(g0, g1, 0.66), ym = o.y3 + (o.top - o.y3) * 0.66;
    b.slab(o.y3, g0, ym, gm, [G, col, G, col, G, col, G, col]); b.slab(ym, gm, o.top, g1, [G, col, G2, col, G, col, G2, col]);
    b.slab(o.top, g1, o.top + 0.07, mix(g1, g1.map(() => [0, o.ctz]), 0.05), mid, col);
    // door lines, handles, mirrors, sills
    for (const s of [-1, 1]) {
      const x = s * (w / 2 + 0.006);
      for (const z of type === "pickup" ? [1.42, 0.0] : [o.cz + o.cl * 0.36, o.cz - o.cl * 0.02, o.cz - o.cl * 0.4]) side(b, x, z - 0.014, z + 0.014, o.y1 + 0.03, o.y2 + 0.03, dk);
      side(b, x, o.cz + o.cl * 0.14, o.cz + o.cl * 0.24, o.y2 - 0.1, o.y2 - 0.055, CHROME);
      side(b, x, -o.wz + o.wr + 0.16, o.wz - o.wr - 0.16, o.y0 + 0.03, o.y1 - 0.02, DARK);
      b.box(s * (w / 2 + 0.07), o.y3 - 0.02, o.cz + o.cl * 0.34, 0.17, 0.13, 0.1, col);
    }
    ends(b, o);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) wheel(b, sx * o.wx, o.wr, sz * o.wz, o.wr, o.ww, w / 2 + 0.008);
    if (type === "sports") {
      b.box(0, o.y3 + 0.004, 1.2, 0.46, 0.012, 1.55, "#ffffff"); b.box(0, o.top + 0.072, o.ctz, 0.4, 0.012, o.ct * 0.9, "#ffffff");
      for (const s of [-1, 1]) { b.box(s * 0.72, o.y3, -1.92, 0.08, 0.3, 0.2, DARK); b.box(s * 0.5, 0.2, -2.14, 0.16, 0.1, 0.1, CHROME); }
      b.box(0, o.y3 + 0.3, -1.95, 1.94, 0.07, 0.46, DARK, { tz: 0.8 }); b.box(0, 0.16, 2.12, 1.7, 0.06, 0.16, DARK);
    } else if (type === "pickup") {
      // the bed: a dark liner inside low side walls and a tailgate
      b.box(0, o.y3 + 0.004, -1.34, 1.56, 0.012, 1.86, "#2a2f3a");
      for (const s of [-1, 1]) b.box(s * 0.87, o.y3, -1.34, 0.13, 0.26, 2.0, col);
      b.box(0, o.y3, -2.3, 1.84, 0.26, 0.12, col); b.box(0, o.y3, -0.37, 1.84, 0.3, 0.1, col);
      b.box(0, o.top + 0.07, 0.3, 1.2, 0.1, 0.12, DARK);
    } else b.box(0, o.top + 0.07, -1.18, 1.3, 0.05, 0.3, dk, { tz: 0.6 });
  } else if (type === "van" || type === "truck") {
    const w = 2.0, len = 4.6, r0 = ring(w - 0.22, len - 0.14, 0.2), r1 = ring(w, len, 0.24), r2 = ring(w - 0.08, len - 0.16, 0.3, -0.06);
    b.slab(0.36, r0, 0.6, r1, dk); b.slab(0.6, r1, 1.2, r1, col);
    // above the belt line the front leans back as a windshield
    const band = type === "truck" ? "#fde047" : "#2563eb", rm = mix(r1, r2, 0.72);
    b.slab(1.2, r1, 1.9, rm, [col, col, G, col, col, col, col, col]); b.slab(1.9, rm, 2.17, r2, [col, col, G2, col, col, col, col, col], col);
    for (const s of [-1, 1]) {
      const x = s * (w / 2 + 0.006);
      side(b, x * 0.985, 1.0, 1.98, 1.28, 1.86, G); side(b, x * 0.975, 1.0, 1.98, 1.86, 1.98, G2);
      side(b, x, -1.95, 0.75, 0.84, 1.06, band); side(b, x, 0.86, 0.888, 0.62, 2.0, dk); side(b, x, -0.5, -0.472, 0.62, 2.0, dk);
      side(b, x, -1.0, 1.0, 0.39, 0.57, DARK); side(b, x, 0.6, 0.72, 1.1, 1.145, CHROME);
      b.box(s * (w / 2 + 0.09), 1.36, 1.9, 0.2, 0.3, 0.1, DARK);
    }
    // rear doors
    for (const sx of [-1, 1]) { const z = -len / 2 - 0.006, A = [sx * 0.86, 1.34, z], B2 = [sx * 0.06, 1.34, z], C = [sx * 0.06, 1.88, z], D = [sx * 0.86, 1.88, z]; b.quad(A, B2, C, D, G); b.quad(B2, A, D, C, G); }
    { const z = -len / 2 - 0.006; b.quad([0.012, 0.64, z], [-0.012, 0.64, z], [-0.012, 2.05, z], [0.012, 2.05, z], dk); }
    ends(b, { w, len, bumper: "#2a2f3a", by: 0.38, gy: 0.74 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) wheel(b, sx * 0.93, 0.4, sz * 1.45, 0.4, 0.32, w / 2 + 0.008);
    if (type === "truck") {
      b.box(1.0, 1.1, -0.5, 0.08, 0.72, 1.9, G);
      for (let i = 0; i < 4; i++) b.box(1.5, 1.92, -1.25 + i * 0.5, 1.0, 0.1, 0.5, i % 2 ? "#ffffff" : "#fde047", { sx: 0.12 });
      b.box(1.2, 1.0, -0.5, 0.4, 0.08, 1.9, "#f3ead8");
      b.ball(0, 2.75, -0.2, 0.75, "#fde68a", 8, 5, 0.6, "#f0c35a"); b.cyl(0, 2.18, -0.2, 0.12, 0.4, 5, "#9ca3af");
    } else {
      // a roof rack with a ladder on it
      for (const s of [-1, 1]) b.box(s * 0.72, 2.3, -0.3, 0.07, 0.07, 3.0, CHROME);
      for (const z of [-1.7, -0.75, 0.2, 1.1]) { b.box(0, 2.3, z, 1.5, 0.06, 0.07, CHROME); for (const s of [-1, 1]) b.box(s * 0.72, 2.17, z, 0.06, 0.14, 0.06, CHROME, { noTop: true }); }
      b.box(0.2, 2.37, -0.4, 0.5, 0.06, 2.3, "#f59e0b");
    }
  } else if (type === "scooter") {
    b.box(0, 0.24, 0, 0.38, 0.1, 1.2, col, { tz: 0.92 }); b.box(0, 0.34, 0.05, 0.3, 0.014, 0.6, "#2a2f3a");
    b.box(0, 0.3, 0.66, 0.5, 0.72, 0.12, col, { tx: 0.72, sz: -0.12 }); b.box(0, 0.34, 0.73, 0.3, 0.5, 0.02, mid, { tx: 0.7, sz: -0.1 });
    b.beam([0, 0.34, 0.6], [0, 1.16, 0.44], 0.12, CHROME); b.beam([-0.4, 1.16, 0.44], [0.4, 1.16, 0.44], 0.08, DARK);
    for (const s of [-1, 1]) { b.box(s * 0.4, 1.12, 0.44, 0.14, 0.1, 0.1, "#2a2f3a"); b.beam([s * 0.3, 1.18, 0.44], [s * 0.42, 1.42, 0.4], 0.035, CHROME); b.box(s * 0.44, 1.4, 0.4, 0.13, 0.09, 0.03, CHROME); }
    b.box(0, 0.36, -0.4, 0.36, 0.4, 0.66, col, { tx: 0.84, tz: 0.9 }); b.box(0, 0.76, -0.36, 0.34, 0.11, 0.74, "#1f2937", { tx: 0.86, tz: 0.9 });
    b.box(0, 0.5, 0.74, 0.34, 0.06, 0.34, col, { tz: 0.7 }); b.box(0, 0.5, -0.78, 0.3, 0.05, 0.36, col, { tz: 0.7 });
    b.box(0, 0.9, 0.7, 0.22, 0.2, 0.1, HEAD); b.box(0, 0.62, -0.75, 0.22, 0.12, 0.06, TAIL); b.box(0, 0.46, -0.8, 0.2, 0.12, 0.02, "#f8fafc");
    b.wheel(0, 0.26, 0.74, 0.26, 0.14, 10, T, HUB); b.wheel(0, 0.26, -0.74, 0.26, 0.14, 10, T, HUB);
  } else if (type === "boat") {
    b.hex8([[-0.7, -0.3, -2.4], [-0.7, -0.3, 1], [0.7, -0.3, 1], [0.7, -0.3, -2.4], [-1.12, 0.55, -2.4], [-1.12, 0.55, 1], [1.12, 0.55, 1], [1.12, 0.55, -2.4]], col, { top: "#e9dcc3", bottom: true });
    b.hex8([[-0.7, -0.3, 1], [-0.05, -0.1, 2.8], [0.05, -0.1, 2.8], [0.7, -0.3, 1], [-1.12, 0.55, 1], [-0.1, 0.66, 3.05], [0.1, 0.66, 3.05], [1.12, 0.55, 1]], col, { top: "#e9dcc3", bottom: true });
    b.box(0, 0.5, -0.4, 2.3, 0.1, 5, "#ffffff", { tz: 0.98, noTop: true });
    // a white stripe along the hull, a raked windshield, two seats, a rail at the bow and an outboard motor
    for (const s of [-1, 1]) { const A = [s * 1.05, 0.34, -2.41], B2 = [s * 1.05, 0.34, 1], C = [s * 1.1, 0.46, 1], D = [s * 1.1, 0.46, -2.41]; b.quad(A, B2, C, D, "#ffffff"); b.quad(B2, A, D, C, "#ffffff"); }
    b.box(0, 0.58, 0.72, 1.6, 0.5, 0.08, G, { tx: 0.86, sz: -0.18 }); b.box(0, 1.06, 0.54, 1.42, 0.04, 0.06, CHROME);
    for (const s of [-1, 1]) { b.box(s * 0.45, 0.56, -0.5, 0.6, 0.16, 0.6, "#f8fafc"); b.box(s * 0.45, 0.72, -0.78, 0.6, 0.42, 0.12, "#f8fafc"); b.beam([s * 0.95, 0.58, 1.1], [s * 0.12, 0.9, 2.85], 0.05, CHROME); b.box(s * 0.95, 0.58, 1.1, 0.05, 0.3, 0.05, CHROME, { noTop: true }); }
    b.box(0, 0.55, -1.5, 1.8, 0.26, 0.5, "#b08968"); b.box(0, 0.1, -2.62, 0.46, 0.95, 0.42, "#374151", { tx: 0.8 }); b.box(0, 1.05, -2.62, 0.5, 0.14, 0.5, "#e5e7eb"); b.box(0, -0.25, -2.7, 0.1, 0.4, 0.3, "#111827");
  }
}
