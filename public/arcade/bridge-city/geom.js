// Bridge City geometry helpers: a batch that merges many colored low-poly parts into one
// draw call, plus small canvas textures. Everything here is static data, built once.
import * as THREE from "../vendor/three.module.min.js";

const _c = new THREE.Color();
const cache = new Map();
/** Linear rgb triple for a css color or hex number. */
export function rgb(col) {
  if (Array.isArray(col)) return col;
  let v = cache.get(col);
  if (!v) { _c.set(col); v = [_c.r, _c.g, _c.b]; cache.set(col, v); }
  return v;
}

export class Batch {
  /** uv: keep texture coordinates. tiles: also keep a tile layer and a seed per vertex (see look.js). */
  constructor(uv = false, tiles = false) { this.p = []; this.n = []; this.c = []; this.uv = uv ? [] : null; this.r = tiles ? [] : null; this.layer = 0; this.seed = 0; this.ox = 0; this.oy = 0; this.oz = 0; this.rot = 0; }
  /** Tile layer (and seed) for the next parts. */
  use(layer, seed) { this.layer = layer; if (seed != null) this.seed = seed; return this; }
  /** Local frame for the next parts: translate and yaw. */
  at(x = 0, y = 0, z = 0, rot = 0) { this.ox = x; this.oy = y; this.oz = z; this.rot = rot; this.cs = Math.cos(rot); this.sn = Math.sin(rot); return this; }
  _v(pt, col, u, v) {
    let x = pt[0], z = pt[2];
    if (this.rot) { const X = x * this.cs + z * this.sn; z = -x * this.sn + z * this.cs; x = X; }
    this.p.push(x + this.ox, pt[1] + this.oy, z + this.oz);
    this.c.push(col[0], col[1], col[2]);
    if (this.uv) this.uv.push(u, v);
    if (this.r) this.r.push(this.layer, this.seed);
  }
  tri(a, b, c, col, ua = 0, va = 0, ub = 0, vb = 0, uc = 0, vc = 0) {
    const k = rgb(col);
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    if (this.rot) { const X = nx * this.cs + nz * this.sn; nz = -nx * this.sn + nz * this.cs; nx = X; }
    this._v(a, k, ua, va); this._v(b, k, ub, vb); this._v(c, k, uc, vc);
    for (let i = 0; i < 3; i++) this.n.push(nx, ny, nz);
  }
  /** Quad a b c d, counter-clockwise seen from outside. uvs: [u1, v1] is the size in tiles. */
  quad(a, b, c, d, col, nu = 0, nv = 0) {
    this.tri(a, b, c, col, 0, 0, nu, 0, nu, nv);
    this.tri(a, c, d, col, 0, 0, nu, nv, 0, nv);
  }
  /** Quad with its own texture coordinates: a (u0, v0), b (u1, v0), c (u1, v1), d (u0, v1). */
  quadUV(a, b, c, d, col, u0, v0, u1, v1) {
    this.tri(a, b, c, col, u0, v0, u1, v0, u1, v1);
    this.tri(a, c, d, col, u0, v0, u1, v1, u0, v1);
  }
  /** Convex polygon as a fan. Points go counter-clockwise seen from the side it faces. */
  fan(pts, col) { for (let i = 1; i < pts.length - 1; i++) this.tri(pts[0], pts[i], pts[i + 1], col); }
  /**
   * A band between two rings of [x, z] points at heights y0 and y1 (same count, clockwise seen from above
   * like hex8). cols: one color, or one per side. cap: color of a lid on the top ring.
   */
  slab(y0, r0, y1, r1, cols, cap) {
    const n = r0.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, c = Array.isArray(cols) && typeof cols[0] !== "number" ? cols[i % cols.length] : cols;
      if (c == null) continue;
      this.quad([r0[i][0], y0, r0[i][1]], [r0[j][0], y0, r0[j][1]], [r1[j][0], y1, r1[j][1]], [r1[i][0], y1, r1[i][1]], c);
    }
    if (cap != null) this.fan(r1.map((q) => [q[0], y1, q[1]]), cap);
  }
  /**
   * Eight corners: bottom ring b0..b3 then top ring t0..t3, each ring counter-clockwise seen from above
   * starting at (-x, -z): (-x,-z) (-x,+z) (+x,+z) (+x,-z).
   */
  hex8(q, col, o = {}) {
    const side = o.side ?? col, top = o.top ?? col;
    const tile = o.tile || 0, th = o.tileH || tile;
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      let nu = 0, nv = 0;
      if (tile) {
        nu = Math.max(1, Math.round(Math.hypot(q[j][0] - q[i][0], q[j][2] - q[i][2]) / tile));
        nv = Math.max(1, Math.round((q[4 + i][1] - q[i][1]) / th));
      }
      this.quad(q[i], q[j], q[4 + j], q[4 + i], side, nu, nv);
    }
    if (!o.noTop) this.quad(q[4], q[5], q[6], q[7], top);
    if (o.bottom) this.quad(q[3], q[2], q[1], q[0], col);
  }
  /** Box with its base center at (x, y, z). o: tx, tz (top scale), sx, sz (top shift), top, side, tile, noTop, bottom. */
  box(x, y, z, w, h, d, col, o = {}) {
    const a = w / 2, b = d / 2, ta = a * (o.tx ?? 1), tb = b * (o.tz ?? 1), sx = o.sx || 0, sz = o.sz || 0;
    this.hex8([
      [x - a, y, z - b], [x - a, y, z + b], [x + a, y, z + b], [x + a, y, z - b],
      [x - ta + sx, y + h, z - tb + sz], [x - ta + sx, y + h, z + tb + sz], [x + ta + sx, y + h, z + tb + sz], [x + ta + sx, y + h, z - tb + sz],
    ], col, o);
  }
  /** Upright cylinder or cone (r2 = top radius). */
  cyl(x, y, z, r, h, seg, col, o = {}) {
    const r2 = o.r2 ?? r, top = o.top ?? col;
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      const b0 = [x + c0 * r, y, z - s0 * r], b1 = [x + c1 * r, y, z - s1 * r];
      const t0 = [x + c0 * r2, y + h, z - s0 * r2], t1 = [x + c1 * r2, y + h, z - s1 * r2];
      if (r2 > 0.001) { this.quad(b0, b1, t1, t0, col); if (!o.noTop) this.tri([x, y + h, z], t0, t1, top); }
      else this.tri(b0, b1, [x, y + h, z], col);
      if (o.bottom) this.tri([x, y, z], b1, b0, col);
    }
  }
  /** Cylinder lying along the local x axis (a wheel), centered at (x, y, z). */
  wheel(x, y, z, r, w, seg, col, hub) {
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
      const c0 = Math.cos(a0) * r, s0 = Math.sin(a0) * r, c1 = Math.cos(a1) * r, s1 = Math.sin(a1) * r;
      const L = x - w / 2, R = x + w / 2;
      this.quad([L, y + s0, z + c0], [R, y + s0, z + c0], [R, y + s1, z + c1], [L, y + s1, z + c1], col);
      this.tri([R, y, z], [R, y + s1, z + c1], [R, y + s0, z + c0], hub ?? col);
      this.tri([L, y, z], [L, y + s0, z + c0], [L, y + s1, z + c1], hub ?? col);
    }
  }
  /** Low-poly ball. */
  ball(x, y, z, r, col, seg = 7, rings = 5, sy = 1, low = null) {
    const pt = (i, j) => { const th = (j / rings) * Math.PI, ph = (i / seg) * Math.PI * 2; return [x + Math.sin(th) * Math.cos(ph) * r, y + Math.cos(th) * r * sy, z - Math.sin(th) * Math.sin(ph) * r]; };
    // low: a second color for the underside, blended ring by ring (two-tone foliage, cloud bellies)
    const A = rgb(col), B = low ? rgb(low) : null;
    const tone = (j) => { if (!B) return A; const k = Math.min(1, Math.max(0, (j + 0.5) / rings * 1.5 - 0.2)); return [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k]; };
    for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
      const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1), k = tone(j);
      if (j > 0) this.tri(a, d, b, k);
      if (j < rings - 1) this.tri(b, d, c, k);
    }
  }
  /**
   * A soft ball for foliage: the light rolls over it (rounded shading instead of flat faces), the outline is a
   * little lumpy, and the color runs smoothly from `col` on top to `low` underneath. wob: how lumpy, 0 to 0.3.
   */
  blob(x, y, z, r, col, seg = 8, rings = 5, sy = 1, low = null, wob = 0.12, seed = 1) {
    const A = rgb(col), B = low ? rgb(low) : null;
    const hs = (i, j) => { const s = Math.sin((i % seg) * 12.9898 + j * 78.233 + seed * 37.719) * 43758.5453; return s - Math.floor(s); };
    const pt = (i, j) => {
      const th = (j / rings) * Math.PI, ph = (i / seg) * Math.PI * 2, k = j === 0 || j === rings ? 1 : 1 + (hs(i, j) - 0.5) * 2 * wob;
      const nx = Math.sin(th) * Math.cos(ph), ny = Math.cos(th), nz = -Math.sin(th) * Math.sin(ph), t = B ? Math.min(1, Math.max(0, (j / rings) * 1.6 - 0.3)) : 0;
      return { p: [x + nx * r * k, y + ny * r * sy * k, z + nz * r * k], n: [nx, ny, nz], c: B ? [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t] : A };
    };
    const put = (v) => {
      this._v(v.p, v.c, 0, 0);
      let nx = v.n[0], nz = v.n[2];
      if (this.rot) { const X = nx * this.cs + nz * this.sn; nz = -nx * this.sn + nz * this.cs; nx = X; }
      this.n.push(nx, v.n[1], nz);
    };
    for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
      const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1);
      if (j > 0) { put(a); put(d); put(b); }
      if (j < rings - 1) { put(b); put(d); put(c); }
    }
  }
  /** Gable roof over a w x d rectangle, ridge along the longer side unless o.alongX is given. */
  gable(x, y, z, w, h, d, col, o = {}) {
    const a = w / 2, b = d / 2, end = o.end ?? col;
    // o.tile: size of one roof tile, so a textured batch can repeat shingles over the slopes; o.ends: false skips the gable ends
    const t = o.tile || 0, ends = o.ends !== false;
    if (o.alongX ?? w >= d) {
      const A = [x - a, y, z - b], B = [x - a, y, z + b], C = [x + a, y, z + b], D = [x + a, y, z - b], E = [x - a, y + h, z], F = [x + a, y + h, z];
      const nu = t ? Math.max(1, Math.round(w / t)) : 0, nv = t ? Math.max(1, Math.round(Math.hypot(b, h) / t)) : 0;
      this.quad(B, C, F, E, col, nu, nv); this.quad(D, A, E, F, col, nu, nv);
      if (ends) { this.tri(A, B, E, end); this.tri(C, D, F, end); }
    } else {
      const A = [x - a, y, z - b], B = [x - a, y, z + b], C = [x + a, y, z + b], D = [x + a, y, z - b], E = [x, y + h, z - b], F = [x, y + h, z + b];
      const nu = t ? Math.max(1, Math.round(d / t)) : 0, nv = t ? Math.max(1, Math.round(Math.hypot(a, h) / t)) : 0;
      this.quad(A, B, F, E, col, nu, nv); this.quad(C, D, E, F, col, nu, nv);
      if (ends) { this.tri(B, C, F, end); this.tri(D, A, E, end); }
    }
  }
  /** A straight beam between two points with a square section. */
  beam(a, b, t, col) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
    const len = Math.hypot(dx, dy, dz) || 1;
    // two perpendiculars
    let px = -dz, pz = dx; const pl = Math.hypot(px, pz);
    if (pl < 1e-4) { px = 1; pz = 0; } else { px /= pl; pz /= pl; }
    const ux = dx / len, uy = dy / len, uz = dz / len;
    const qx = uy * pz, qy = uz * px - ux * pz, qz = -uy * px;
    const h = t / 2;
    const P = (o, s1, s2) => [o[0] + px * h * s1 + qx * h * s2, o[1] + qy * h * s2, o[2] + pz * h * s1 + qz * h * s2];
    const r0 = [P(a, -1, -1), P(a, 1, -1), P(a, 1, 1), P(a, -1, 1)], r1 = [P(b, -1, -1), P(b, 1, -1), P(b, 1, 1), P(b, -1, 1)];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      // both windings are pushed so the beam shows from any side without caring about orientation
      this.quad(r0[i], r0[j], r1[j], r1[i], col);
      this.quad(r0[j], r0[i], r1[i], r1[j], col);
    }
  }
  get count() { return this.p.length / 3; }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.c, 3));
    if (this.uv) g.setAttribute("uv", new THREE.Float32BufferAttribute(this.uv, 2));
    if (this.r) g.setAttribute("aTile", new THREE.Float32BufferAttribute(this.r, 2));
    g.computeBoundingSphere();
    this.p = this.n = this.c = this.uv = this.r = null;
    return g;
  }
}

/** Canvas texture helper. draw(ctx, w, h). */
export function canvasTex(w, h, draw, o = {}) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = o.data ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.wrapS = o.clampS ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  t.wrapT = o.clampT ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  t.anisotropy = o.aniso || 4;
  return t;
}
