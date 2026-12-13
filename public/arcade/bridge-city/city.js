// Bridge City: the island. Terrain, river, bridges, the road graph, every district's buildings,
// landmarks, trees and lamps. All static geometry is merged into a handful of draw calls.
import * as THREE from "../vendor/three.module.min.js";
import { math, clamp, lerp } from "../kit/kit.js";
import { Batch, rgb } from "./geom.js";
import { makeFacades, makeGround, tileMaterial, terrainTex, spotTex, makeWater, loadArt, terrainArtMaterial, GLOSS, foliage } from "./look.js";
import { buildVehicle } from "./vehicles.js";

export const WL = -1.0; // water level
const LX = [-240, -180, -120, -60, 0, 120, 180, 240];
const LZ = [-180, -120, -60, 0, 60, 120, 180];
const ROAD_HALF = 4.5, WALK_HALF = 6.5;
const smooth = (t) => t * t * (3 - 2 * t);

// ---------- terrain ----------
export const riverX = (z) => 60 + 20 * Math.sin(z / 80);
const RIVER_HALF = 22;
const POND = { x: -150, z: 85, r: 15 };
const HILL = { x: 205, z: -140, r: 108, h: 14 };
function islandD(x, z) {
  const qx = Math.abs(x) - 192, qz = Math.abs(z) - 122;
  const d = Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - 100;
  const a = Math.atan2(z, x);
  return d + 6 * Math.sin(a * 5) + 4 * Math.sin(a * 9 + 1);
}
const riverD = (x, z) => Math.abs(x - riverX(z)) - RIVER_HALF;
/** 1 on dry flat land, 0 in deep water, smooth in between. */
export function dryness(x, z) {
  const s = clamp((4 - islandD(x, z)) / 14, 0, 1);
  const r = clamp(riverD(x, z) / 9, 0, 1);
  const p = clamp((Math.hypot(x - POND.x, z - POND.z) - POND.r) / 6, 0, 1);
  return smooth(Math.min(s, r, p));
}
export function height(x, z) {
  const dry = dryness(x, z);
  let y = -3.5 + 3.5 * dry;
  if (dry >= 1) {
    const k = clamp(1 - Math.hypot(x - HILL.x, z - HILL.z) / HILL.r, 0, 1);
    if (k > 0) y += HILL.h * smooth(k) * clamp((riverD(x, z) - 9) / 45, 0, 1) * clamp((-10 - islandD(x, z)) / 40, 0, 1);
  }
  return y;
}
const isDry = (x, z) => dryness(x, z) >= 1;

export const DISTRICTS = {
  downtown: { name: "Downtown", ground: "#b6bac2", map: "#c9cdd6" },
  northside: { name: "Northside", ground: "#bcb6ac", map: "#d3cabb" },
  southside: { name: "Southside", ground: "#bdb8b0", map: "#d1c8c0" },
  market: { name: "Market Street", ground: "#cdbb98", map: "#e5cf9f" },
  maple: { name: "Maple Row", ground: "#86c46c", map: "#a9d98e" },
  park: { name: "Greenway Park", ground: "#6fbf5f", map: "#7fcf70" },
  harbor: { name: "Harbor", ground: "#aaa9a5", map: "#bdbbb5" },
  hills: { name: "The Hills", ground: "#7db863", map: "#9ccc7c" },
  campus: { name: "School Campus", ground: "#84c46a", map: "#b4dc8c" },
  riverside: { name: "Riverside", ground: "#88c56e", map: "#aad88e" },
};
export function district(x, z) {
  if (x > riverX(z)) return z < 0 ? "hills" : z < 60 && x > 113 ? "campus" : "riverside";
  if (z > 120) return "harbor";
  if (x < -120) return z > 0 ? "park" : z > -60 ? "market" : "maple";
  return z < -120 ? "northside" : z < 60 ? "downtown" : "southside";
}

// ---------- the world ----------
export function buildCity(scene) {
  const R = math.rng(20261202);
  const rr = (a, b) => a + R() * (b - a);
  const ri = (a, b) => Math.floor(rr(a, b + 1));
  const pick = (arr) => arr[Math.floor(R() * arr.length)];
  const world = { height, dryness, district, WL, riverX };

  // ----- decks: bridges and piers override the ground height -----
  const decks = [];
  const BRIDGES = [
    { z: -120, name: "North Bridge", arch: 4.2 },
    { z: 0, name: "Twin Arch Bridge", arch: 5.2 },
    { z: 120, name: "Harbor Bridge", arch: 4.2 },
  ];
  for (const b of BRIDGES) {
    const hA = height(0, b.z), hB = height(120, b.z);
    b.y = (x) => { const t = clamp(x / 120, 0, 1); return lerp(hA, hB, t) + b.arch * Math.sin(Math.PI * t); };
    decks.push({ x0: 0, x1: 120, z0: b.z - WALK_HALF, z1: b.z + WALK_HALF, y: (x) => b.y(x), bridge: true });
  }
  const PIERS = [
    { x0: -153, x1: -147, z0: 203, z1: 252 }, { x0: -93, x1: -87, z0: 203, z1: 248 },
    { x0: 26, x1: 56, z0: 27, z1: 33 }, { x0: 172, x1: 188, z0: 203, z1: 262 },
    { x0: 60, x1: 86, z0: -63, z1: -57 },
  ];
  for (const p of PIERS) decks.push({ ...p, y: () => 0.25 });
  function deckAt(x, z) {
    for (const d of decks) if (x >= d.x0 && x <= d.x1 && z >= d.z0 && z <= d.z1) return d;
    return null;
  }
  /** Height a land thing stands on at (x, z): bridge or pier deck, else the terrain. */
  function groundY(x, z) {
    const d = deckAt(x, z), h = height(x, z);
    return d ? Math.max(h, d.y(x, z)) : h;
  }
  /** Can a land thing (feet or wheels) be here? */
  const walkable = (x, z) => !!deckAt(x, z) || height(x, z) > WL + 0.45;
  /** Can a boat float here? */
  const floatable = (x, z) => height(x, z) < WL - 0.55;
  Object.assign(world, { groundY, walkable, floatable, deckAt, decks, BRIDGES, PIERS });

  // ----- colliders: boxes in a spatial hash -----
  const CELL = 16, hash = new Map(), boxes = [];
  function addBox(x, z, w, d, y0, y1, tag) {
    const b = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0, y1, tag };
    boxes.push(b);
    for (let cx = Math.floor(b.x0 / CELL); cx <= Math.floor(b.x1 / CELL); cx++)
      for (let cz = Math.floor(b.z0 / CELL); cz <= Math.floor(b.z1 / CELL); cz++) {
        const k = cx * 4096 + cz;
        let a = hash.get(k);
        if (!a) hash.set(k, (a = []));
        a.push(b);
      }
    return b;
  }
  const _near = [];
  /** Boxes whose cells touch the square around (x, z). The returned array is reused. */
  function near(x, z, r) {
    _near.length = 0;
    for (let cx = Math.floor((x - r) / CELL); cx <= Math.floor((x + r) / CELL); cx++)
      for (let cz = Math.floor((z - r) / CELL); cz <= Math.floor((z + r) / CELL); cz++) {
        const a = hash.get(cx * 4096 + cz);
        if (a) for (const b of a) if (!_near.includes(b)) _near.push(b);
      }
    return _near;
  }
  Object.assign(world, { near, boxes });

  // ----- road graph -----
  const nodes = [], edges = [], nodeAt = new Map();
  const nk = (x, z) => x + "," + z;
  const node = (x, z) => { let n = nodeAt.get(nk(x, z)); if (!n) { n = { id: nodes.length, x, z, edges: [], lock: null }; nodes.push(n); nodeAt.set(nk(x, z), n); } return n; };
  const REMOVED = new Set(["-180,0|-180,60", "-180,60|-180,120", "-240,60|-180,60", "-180,60|-120,60", "180,0|180,60"]);
  function edge(x0, z0, x1, z1, diag = false) {
    if (REMOVED.has(`${x0},${z0}|${x1},${z1}`)) return;
    // an edge is a street if every sample is dry land, a bridge if it crosses the river, else it does not exist
    let wet = 0;
    for (let i = 0; i <= 12; i++) if (!isDry(lerp(x0, x1, i / 12), lerp(z0, z1, i / 12))) wet++;
    const bridge = wet > 0 && x0 === 0 && x1 === 120 && BRIDGES.some((b) => b.z === z0);
    if (wet > 0 && !bridge) return;
    const a = node(x0, z0), b = node(x1, z1), len = Math.hypot(x1 - x0, z1 - z0);
    const e = { id: edges.length, a, b, len, dx: (x1 - x0) / len, dz: (z1 - z0) / len, bridge, diag };
    edges.push(e); a.edges.push(e); b.edges.push(e);
  }
  for (const z of LZ) for (let i = 0; i < LX.length - 1; i++) edge(LX[i], z, LX[i + 1], z);
  for (const x of LX) for (let i = 0; i < LZ.length - 1; i++) edge(x, LZ[i], x, LZ[i + 1]);
  const DIAGS = [[-240, 120, -180, 60], [-180, 60, -120, 0], [120, -60, 180, -120], [180, -120, 240, -180], [-120, -180, -60, -120], [-60, -120, 0, -60]];
  for (const d of DIAGS) edge(d[0], d[1], d[2], d[3], true);
  Object.assign(world, { nodes, edges });
  function nearestNode(x, z) {
    let best = null, bd = 1e9;
    for (const n of nodes) { if (!n.edges.length) continue; const d = (n.x - x) ** 2 + (n.z - z) ** 2; if (d < bd) { bd = d; best = n; } }
    return best;
  }
  function nearestEdge(x, z) {
    let best = null, bd = 1e9, bt = 0;
    for (const e of edges) {
      const t = clamp((x - e.a.x) * e.dx + (z - e.a.z) * e.dz, 0, e.len), d = Math.hypot(x - e.a.x - e.dx * t, z - e.a.z - e.dz * t);
      if (d < bd) { bd = d; best = e; bt = t; }
    }
    return { e: best, t: bt, d: bd };
  }
  /** Shortest street path between two points, as a list of [x, z] that ends at the target. */
  function route(x0, z0, x1, z1) {
    const S = nearestEdge(x0, z0), E = nearestEdge(x1, z1);
    if (S.e === E.e) return [[x1, z1]];
    const dist = new Float32Array(nodes.length).fill(1e9), prev = new Int16Array(nodes.length).fill(-1), done = new Uint8Array(nodes.length);
    dist[S.e.a.id] = S.t; dist[S.e.b.id] = S.e.len - S.t;
    for (;;) {
      let u = -1, bd = 1e9;
      for (let i = 0; i < nodes.length; i++) if (!done[i] && dist[i] < bd) { bd = dist[i]; u = i; }
      if (u < 0) break;
      done[u] = 1;
      for (const e of nodes[u].edges) { const v = e.a.id === u ? e.b.id : e.a.id; if (dist[u] + e.len < dist[v]) { dist[v] = dist[u] + e.len; prev[v] = u; } }
    }
    let u = dist[E.e.a.id] + E.t <= dist[E.e.b.id] + E.e.len - E.t ? E.e.a.id : E.e.b.id;
    const path = [[x1, z1]];
    for (; u >= 0; u = prev[u]) path.push([nodes[u].x, nodes[u].z]);
    return path.reverse();
  }
  Object.assign(world, { nearestNode, route });
  /** Distance from a point to the nearest diagonal street. */
  function diagDist(x, z) {
    let best = 1e9;
    for (const e of edges) {
      if (!e.diag) continue;
      const t = clamp(((x - e.a.x) * e.dx + (z - e.a.z) * e.dz), 0, e.len);
      best = Math.min(best, Math.hypot(x - e.a.x - e.dx * t, z - e.a.z - e.dz * t));
    }
    return best;
  }

  // ----- batches -----
  // walls: every textured wall, roof and sign (one draw call, tiles from look.js). solid: plain colored parts that
  // cast shadows. detail: small things that do not need to cast one. flat and road lie on the ground.
  const FA = makeFacades(), GA = makeGround(), T = FA.T, G = GA.G, GLOW = FA.GLOW;
  const solid = new Batch(), flat = new Batch(), walls = new Batch(true, true), road = new Batch(true, true), detail = new Batch();
  const trees = { round: [], pine: [], palm: [] }, lamps = [];
  // a second random stream for looks only: the first one decides where things stand and must not shift
  const V = math.rng(4242);
  const vr = (a, b) => a + V() * (b - a), vi = (a, b) => Math.floor(vr(a, b + 1)), vpick = (arr) => arr[Math.floor(V() * arr.length)];
  const reserved = [];
  const reserve = (x, z, w, d) => reserved.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2]);
  /** Lowest ground under a footprint, so a building on a slope has no gap under it. */
  const baseY = (x, z, w, d) => Math.min(height(x - w / 2, z - d / 2), height(x + w / 2, z - d / 2), height(x - w / 2, z + d / 2), height(x + w / 2, z + d / 2), height(x, z));
  function free(x, z, w, d, pad = 1) {
    const a = w / 2 + pad, b = d / 2 + pad;
    for (const [sx, sz] of [[0, 0], [-a, -b], [a, -b], [-a, b], [a, b]]) if (!isDry(x + sx, z + sz) || islandD(x + sx, z + sz) > -12) return false;
    if (diagDist(x, z) < WALK_HALF + Math.hypot(a, b) * 0.82) return false;
    for (const q of reserved) if (x + a > q[0] && x - a < q[1] && z + b > q[2] && z - b < q[3]) return false;
    return true;
  }
  const tree = (x, z, kind = "round", s = 1) => {
    if (!isDry(x, z) || islandD(x, z) > -7) return;
    trees[kind].push({ x, z, s: s * rr(0.85, 1.25), y: height(x, z), c: rr(0.82, 1.08) });
    addBox(x, z, 0.9, 0.9, -5, height(x, z) + 3, "tree");
  };

  // ----- facade helpers -----
  /** The four faces of a box footprint, each from its left end to its right end as seen from outside, with its outward normal. */
  const FACES = (x, z, a, b) => [[x - a, z - b, x - a, z + b, -1, 0], [x - a, z + b, x + a, z + b, 0, 1], [x + a, z + b, x + a, z - b, 1, 0], [x + a, z - b, x - a, z - b, 0, -1]];
  /** One row of bays along a face: a tile per bay. */
  function bays(f, y, h, tiles, col, seed) {
    const n = tiles.length;
    for (let i = 0; i < n; i++) {
      const ax = lerp(f[0], f[2], i / n), az = lerp(f[1], f[3], i / n), bx = lerp(f[0], f[2], (i + 1) / n), bz = lerp(f[1], f[3], (i + 1) / n);
      walls.use(tiles[i], seed + i * 0.37).quad([ax, y, az], [bx, y, bz], [bx, y + h, bz], [ax, y + h, az], col, 1, 1);
    }
  }
  /** Point on a face: s along it from the middle, o outward. */
  const onFace = (f, s, o) => { const mx = (f[0] + f[2]) / 2, mz = (f[1] + f[3]) / 2; return [mx + f[5] * s + f[4] * o, mz - f[4] * s + f[5] * o]; };
  /** A box given in the frame of a wall: (px, pz) on the wall, nx nz its normal, s along the wall, o outward. */
  function wallBox(B, px, pz, nx, nz, s0, s1, o0, o1, y0, y1, col, opt = {}) {
    const L = (s, o, y) => [px + nz * s + nx * o, y, pz - nx * s + nz * o], yo = opt.drop || 0, yi = opt.lift || 0;
    B.hex8([L(s0, o0, y0 + yi), L(s0, o1, y0 - yo), L(s1, o1, y0 - yo), L(s1, o0, y0 + yi), L(s0, o0, y1 + yi), L(s0, o1, y1 - yo), L(s1, o1, y1 - yo), L(s1, o0, y1 + yi)], col, opt);
  }
  /** A cloth awning: high at the wall, low at the street, in stripes. */
  function awning(px, pz, nx, nz, y, wdt, dep, c1, c2, n = 1) {
    const span = wdt / n;
    for (let i = 0; i < n; i++) wallBox(solid, px, pz, nx, nz, -wdt / 2 + i * span, -wdt / 2 + (i + 1) * span, 0.02, dep, y, y + 0.16, i % 2 ? c2 : c1, { drop: 0.62, bottom: true });
    wallBox(solid, px, pz, nx, nz, -wdt / 2, wdt / 2, dep - 0.05, dep, y - 0.95, y - 0.62, c1, { noTop: true });
  }
  /** A shop sign: a dark board on the wall with a name from the sign set (it glows at night). */
  function signBoard(px, py, pz, nx, nz, wdt, si, o = 0.16) {
    const hgt = wdt / 4, L = (s, yy, oo) => [px + nz * s + nx * oo, py + yy, pz - nx * s + nz * oo], [l, r2] = FA.SIGN[si % FA.SIGN.length];
    wallBox(solid, px, pz, nx, nz, -wdt / 2 - 0.1, wdt / 2 + 0.1, 0, o - 0.02, py - hgt / 2 - 0.1, py + hgt / 2 + 0.1, "#2b3140");
    walls.use(l, 0).quad(L(-wdt / 2, -hgt / 2, o), L(0, -hgt / 2, o), L(0, hgt / 2, o), L(-wdt / 2, hgt / 2, o), "#ffffff", 1, 1);
    walls.use(r2, 0).quad(L(0, -hgt / 2, o), L(wdt / 2, -hgt / 2, o), L(wdt / 2, hgt / 2, o), L(0, hgt / 2, o), "#ffffff", 1, 1);
  }
  // rooftop billboards. They draw from their own random stream, so adding one moves nothing else in the city.
  const adFaces = [], AD = math.rng(909);
  /** A billboard standing on a roof edge: two legs, a dark frame, a lamp bar, and a face for one picture of art/ads.webp. */
  function billboard(px, pz, nx, nz, y, wdt, i) {
    const hgt = (wdt * 9) / 16, y0 = y + 1.7, L = (s, yy, o) => [px + nz * s + nx * o, yy, pz - nx * s + nz * o];
    for (const s of [-wdt * 0.3, wdt * 0.3]) wallBox(solid, px, pz, nx, nz, s - 0.15, s + 0.15, -0.55, -0.24, y, y0 + hgt * 0.6, "#3b4252");
    wallBox(solid, px, pz, nx, nz, -wdt / 2 - 0.2, wdt / 2 + 0.2, -0.24, 0, y0 - 0.2, y0 + hgt + 0.2, "#2b3140", { bottom: true });
    wallBox(detail, px, pz, nx, nz, -wdt / 2, wdt / 2, 0, 0.55, y0 + hgt + 0.2, y0 + hgt + 0.32, "#4b5563", { bottom: true });
    adFaces.push({ p: [L(-wdt / 2, y0, 0.04), L(wdt / 2, y0, 0.04), L(wdt / 2, y0 + hgt, 0.04), L(-wdt / 2, y0 + hgt, 0.04)], n: [nx, 0, nz], i });
  }
  /** A flat roof with a raised rim around it. */
  function roofCap(x, y, z, w, d, rimC, floorC, rimH = 0.8) {
    solid.box(x, y, z, w, 0.6 + rimH, d, rimC, { noTop: true });
    const a = w / 2, b = d / 2, t = 0.4, Y = y + 0.6 + rimH, F = y + 0.6;
    const O = [[x - a, z - b], [x - a, z + b], [x + a, z + b], [x + a, z - b]], I = [[x - a + t, z - b + t], [x - a + t, z + b - t], [x + a - t, z + b - t], [x + a - t, z - b + t]];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      solid.quad([O[i][0], Y, O[i][1]], [O[j][0], Y, O[j][1]], [I[j][0], Y, I[j][1]], [I[i][0], Y, I[i][1]], rimC);
      solid.quad([I[j][0], F, I[j][1]], [I[i][0], F, I[i][1]], [I[i][0], Y, I[i][1]], [I[j][0], Y, I[j][1]], rimC);
    }
    solid.quad([I[0][0], F, I[0][1]], [I[1][0], F, I[1][1]], [I[2][0], F, I[2][1]], [I[3][0], F, I[3][1]], floorC);
  }
  // ----- rooftop clutter (small, so it goes in the batch that casts no shadow) -----
  const acUnit = (x, y, z, w, h, d) => { detail.box(x, y, z, w, h, d, "#b3bac4", { top: "#c9cfd7" }); detail.cyl(x, y + h, z, Math.min(w, d) * 0.34, 0.07, 8, "#4b5563", { top: "#2f3743" }); detail.box(x, y + h * 0.2, z + d / 2, w * 0.72, h * 0.55, 0.05, "#7d8794"); };
  const waterTank = (x, y, z) => {
    for (const sx of [-0.8, 0.8]) for (const sz of [-0.8, 0.8]) detail.box(x + sx, y, z + sz, 0.16, 1.1, 0.16, "#5a4634", { noTop: true });
    detail.cyl(x, y + 1.1, z, 1.25, 2.1, 9, "#a07a52", { bottom: true, noTop: true }); detail.cyl(x, y + 1.9, z, 1.29, 0.14, 9, "#4b3a2a", { noTop: true });
    detail.cyl(x, y + 3.2, z, 1.42, 0.9, 9, "#6d5237", { r2: 0 });
  };
  const antenna = (x, y, z, h) => { detail.cyl(x, y, z, 0.13, h, 4, "#d1d5db", { r2: 0.05 }); detail.box(x, y + h * 0.62, z, 1.3, 0.07, 0.07, "#d1d5db"); detail.box(x, y + h * 0.78, z, 0.8, 0.07, 0.07, "#d1d5db"); detail.box(x, y + h - 0.1, z, 0.2, 0.2, 0.2, "#ef4444"); };
  const stairHead = (x, y, z) => { detail.box(x, y, z, 2.6, 2.4, 3, "#cdd2d9", { top: "#9aa3ad" }); detail.box(x, y, z + 1.5, 1, 1.9, 0.06, "#4b5563"); };
  const roofVent = (x, y, z) => { detail.cyl(x, y, z, 0.28, 0.8, 6, "#aeb5bf", { noTop: true }); detail.cyl(x, y + 0.8, z, 0.46, 0.26, 6, "#8f98a3", { r2: 0.18 }); };
  const skylight = (x, y, z) => detail.box(x, y, z, 2.3, 0.4, 1.5, "#e3e8ef", { top: "#9fd0f0", tx: 0.82, tz: 0.78 });
  const solar = (x, y, z, n) => { for (let i = 0; i < n; i++) { const px = x + (i - (n - 1) / 2) * 1.75; detail.hex8([[px - 0.75, y + 0.15, z - 1.1], [px - 0.75, y + 0.15, z + 1.1], [px + 0.75, y + 0.15, z + 1.1], [px + 0.75, y + 0.15, z - 1.1], [px - 0.75, y + 1.0, z - 1.1], [px - 0.75, y + 0.25, z + 1.1], [px + 0.75, y + 0.25, z + 1.1], [px + 0.75, y + 1.0, z - 1.1]], "#8f98a3", { top: "#2a4a8c" }); } };
  const roofGarden = (x, y, z, w, d) => {
    detail.box(x, y, z, w, 0.4, d, "#8a6a48", { top: "#5a9a4a" });
    for (let i = 0; i < 3; i++) detail.ball(x + vr(-0.35, 0.35) * w, y + 0.75, z + vr(-0.35, 0.35) * d, vr(0.5, 0.8), vpick(["#4f9a42", "#6cbb57", "#3f8a3a"]), 5, 3);
    detail.box(x + w / 2 + 0.7, y, z, 0.5, 0.45, 1.4, "#b08968");
  };
  function roofExtras(x, y, z, w, d, tank) {
    const a = w / 2 - 1.7, b = d / 2 - 1.7;
    if (a < 0.6 || b < 0.6) return;
    const n = Math.min(4, 1 + Math.floor((w * d) / 90));
    for (let i = 0; i < n; i++) {
      const px = x + vr(-a, a), pz = z + vr(-b, b), k = V();
      if (k < 0.28) acUnit(px, y, pz, vr(1.4, 2.4), vr(0.8, 1.3), vr(1.4, 2.2));
      else if (k < 0.42) stairHead(px, y, pz);
      else if (k < 0.56) { roofVent(px, y, pz); roofVent(px + 1.1, y, pz + 0.4); }
      else if (k < 0.68) skylight(px, y, pz);
      else if (k < 0.8 && w * d > 80) roofGarden(px, y, pz, vr(3, 4.6), vr(2.4, 3.6));
      else if (k < 0.92) solar(px, y, pz, vi(2, 3));
      else if (tank) waterTank(px, y, pz);
    }
  }

  // ----- building kits -----
  const STONE = ["#e8dccb", "#d9c3a5", "#c98f6b", "#b5651d", "#d7d2c8", "#e3b9a0", "#c7b8d6", "#aebfd3", "#e9d8a6"];
  const GLASS = ["#bcd7f5", "#a8e0e0", "#d6e4f0", "#9fc2ea", "#c9d6e8", "#b9e3c6", "#f1d9a7"];
  const ROOFS = ["#6b7280", "#7c8594", "#59606e", "#8a8f99"];
  const PALS = {
    glass: ["#dfe8f2", "#cfe3e6", "#ece6da", "#c9d6ee", "#d6e6dc", "#f0e3c8", "#d3d9e6", "#bcd0ea"],
    stone: ["#eadfce", "#dccbb0", "#cfd5dc", "#e8d7c4", "#cbbba8", "#dad4ca", "#bcc6d2", "#e6cdb4"],
    brick: ["#b5573d", "#c46b4a", "#9d4c3b", "#c98f6b", "#d3a57c", "#925c4c", "#bb7c5c", "#dcbc9c", "#a8624a"],
    south: ["#aebfd3", "#c9bad8", "#ead9a8", "#d8d3c9", "#a3b8a8", "#dba88c", "#c2c9d1", "#e4bba2", "#b9a48e"],
    shop: ["#ef6f6c", "#f4a259", "#5b8e7d", "#8cb369", "#d0605e", "#5fa8d3", "#f6bd60", "#c08497", "#84a59d", "#f3e9d2", "#e8c7a0"],
    house: ["#fde8c8", "#f6d6d0", "#d8ecf3", "#e6f0d0", "#fff4d6", "#e8dff5", "#f3e2c0", "#cfe3d8", "#f1c9a8", "#c9d8ea", "#fbfaf4"],
    houseBrick: ["#c0694a", "#b5573d", "#d3a57c"],
    roof: ["#b4533c", "#8b4a3a", "#566573", "#3f6b6b", "#a8493b", "#6b5b7b", "#4a5568", "#7a4a3a"],
    gravel: ["#8f96a3", "#a39f97", "#7f8794", "#9aa39c"],
  };
  /** How a tall building looks in each district. */
  function styleFor(dist, glass) {
    if (dist === "northside") return glass ? { tiles: [T.band, T.office], cols: PALS.south, pod: "#d9d3c7", trim: "#e9e4d8" } : { tiles: [T.arch, T.brickwin, T.balc, T.brickwin], cols: PALS.brick, pod: "#e0d2bd", trim: "#efe6d4", balc: true, tank: true, posts: true };
    if (dist === "southside") return glass ? { tiles: [T.band, T.grid], cols: PALS.glass, pod: "#d5dae2", trim: "#e9eef4" } : { tiles: [T.brickwin, T.pair, T.balc, T.sash, T.office], cols: PALS.south, pod: "#dcd6ca", trim: "#f0ece2", balc: true, posts: true };
    return glass ? { tiles: [T.grid, T.band, T.fin, T.dark, T.glasswall], cols: PALS.glass, pod: "#d5dae2", trim: "#eef2f7" } : { tiles: [T.office, T.pair, T.sash, T.band], cols: PALS.stone, pod: "#e3ddd0", trim: "#f3efe6", posts: true };
  }
  function roofBits(x, y, z, w, d, n) {
    for (let i = 0; i < n; i++) {
      const bx = x + rr(-0.3, 0.3) * w, bz = z + rr(-0.3, 0.3) * d, k = R();
      if (k < 0.5) { const bw = rr(1.6, 3), bh = rr(0.9, 1.6), bd = rr(1.6, 3); acUnit(bx, y, bz, bw, bh, bd); }
      else if (k < 0.75) waterTank(bx, y, bz);
      else antenna(bx, y, bz, rr(5, 11));
    }
  }
  function tower(x, z, w, d, h, o = {}) {
    const glass = o.glass ?? R() < 0.6;
    const col0 = o.col || pick(glass ? GLASS : STONE), y = baseY(x, z, w, d);
    const S = styleFor(district(x, z), glass), col = o.col || vpick(S.cols), seed = vr(1, 90), tile = vpick(S.tiles);
    const pod = o.pod ?? 3.6, tw = 3.2, a = w / 2, b = d / 2, tH = (h - pod) / Math.max(1, Math.round((h - pod) / 3.3));
    // footing (it only shows on a slope), a ground floor of shopfronts and doors, then the floors above
    solid.box(x, y - 3, z, w + 0.9, 3.02, d + 0.9, "#6b7280", { noTop: true });
    FACES(x, z, a + 0.45, b + 0.45).forEach((f, fi) => {
      const len = Math.hypot(f[2] - f[0], f[3] - f[1]), n = Math.max(2, Math.round(len / 3.7)), door = vi(0, n - 1), tiles = [];
      for (let i = 0; i < n; i++) tiles.push(i === door ? T.door : V() < 0.8 ? vpick(SHOPS) : T.stone);
      bays(f, y, pod, tiles, S.pod, seed + fi);
      const [dx, dz] = onFace(f, (door + 0.5 - n / 2) * (len / n), 0);
      if (V() < 0.55) awning(dx, dz, f[4], f[5], y + pod - 0.55, len / n - 0.5, 1.5, vpick(AWN), "#ffffff");
      else if (n > 2 && V() < 0.6) { const si = door === 0 ? 1 : door - 1, [sx, sz] = onFace(f, (si + 0.5 - n / 2) * (len / n), 0); signBoard(sx, y + pod + 0.75, sz, f[4], f[5], Math.min(3.2, len / n - 0.3), vi(0, 19)); }
    });
    solid.box(x, y + pod - 0.28, z, w + 1.5, 0.4, d + 1.5, S.trim, { bottom: true });
    walls.use(tile, seed).box(x, y + pod, z, w, h - pod, d, col, { noTop: true, tile: tw, tileH: 3.3 });
    if (S.posts && w > 9 && d > 9) for (const sx of [-1, 1]) for (const sz of [-1, 1]) solid.box(x + sx * (a - 0.1), y + pod, z + sz * (b - 0.1), 0.6, h - pod, 0.6, S.trim, { noTop: true });
    if (S.balc) {
      // small balconies under some windows on the two long sides
      const fs = FACES(x, z, a, b), long = w >= d ? [1, 3] : [0, 2];
      let left = 7;
      for (const fi of long) {
        const f = fs[fi], len = Math.hypot(f[2] - f[0], f[3] - f[1]), n = Math.max(1, Math.round(len / tw)), floors = Math.round((h - pod) / tH), ph = vi(0, 1);
        for (let i = ph; i < n && left > 0; i += 2) for (let k = 1; k < floors && left > 0; k++) {
          if (V() > 0.55) continue;
          const [px, pz] = onFace(f, (i + 0.5 - n / 2) * (len / n), 0), by = y + pod + k * tH + 0.1;
          wallBox(solid, px, pz, f[4], f[5], -1.1, 1.1, 0, 0.9, by, by + 0.14, "#d9d5cc", { bottom: true });
          wallBox(solid, px, pz, f[4], f[5], -1.1, 1.1, 0.82, 0.9, by + 0.14, by + 1.0, "#3b4252", { noTop: false });
          left--;
        }
      }
    }
    const roofC = pick(ROOFS);
    roofCap(x, y + h, z, w + 0.5, d + 0.5, S.trim, vpick(PALS.gravel));
    let top = y + h + 0.6;
    if (o.tier ?? (h > 44 && R() < 0.65)) {
      const k = rr(0.55, 0.75), h2 = h * rr(0.18, 0.32);
      walls.use(tile, seed + 7).box(x, top, z, w * k, h2, d * k, col, { noTop: true, tile: tw, tileH: 3.3 });
      const roofC2 = pick(ROOFS);
      roofCap(x, top + h2, z, w * k + 0.4, d * k + 0.4, S.trim, vpick(PALS.gravel), 0.5);
      roofBits(x, top + h2 + 0.5, z, w * k, d * k, 1);
      if (V() < 0.5) acUnit(x + (w * (1 + k)) / 4 - 0.4, top, z, 2, 1.1, 2); else if (V() < 0.6) roofGarden(x - (w * (1 + k)) / 4 + 0.3, top, z, Math.max(1.6, (w * (1 - k)) / 2 - 1.2), Math.min(5, d * 0.5));
      top += h2 + 0.5;
    } else {
      roofBits(x, top, z, w, d, ri(1, 3)); roofExtras(x, top, z, w, d, S.tank);
      // a billboard along a long edge of some of the lower roofs, where it reads from the street
      if (h < 36 && Math.max(w, d) >= 8.5 && AD() < 0.8) {
        const f = FACES(x, z, a, b)[(w >= d ? 1 : 0) + (AD() < 0.5 ? 0 : 2)], [bx, bz] = onFace(f, 0, -0.5);
        billboard(bx, bz, f[4], f[5], y + h, Math.min(9.5, Math.max(w, d) - 1.5), adFaces.length % 8);
      }
    }
    addBox(x, z, w + 0.9, d + 0.9, y - 3, top, "b");
    return top;
  }
  const HOUSE = ["#fde8c8", "#f6d6d0", "#d8ecf3", "#e6f0d0", "#fff4d6", "#e8dff5", "#f3e2c0"];
  const TILES = ["#b4533c", "#8b4a3a", "#566573", "#3f6b6b", "#a8493b", "#6b5b7b"];
  function house(x, z, big = false) {
    const w = big ? rr(11, 13) : rr(8, 9.6), d = big ? rr(8, 9.5) : rr(6.4, 7.6), hh = big ? 6.4 : 3.5;
    const y = baseY(x, z, w, d), wall0 = pick(HOUSE), roof0 = pick(TILES);
    const brick = V() < 0.2, wall = brick ? vpick(PALS.houseBrick) : vpick(PALS.house), roofC = vpick(PALS.roof), seed = vr(1, 90), a = w / 2, b = d / 2, trim = "#fffdf7";
    const WIN = brick ? T.brickwin : T.sidingwin, BLANK = brick ? T.brick : T.siding, DOOR = brick ? T.brickdoor : T.housedoor, rows = big ? 2 : 1, th = hh / rows, rh = big ? 2.8 : 2.5;
    solid.box(x, y - 3, z, w + 0.3, 3.3, d + 0.3, "#b8b0a2");
    FACES(x, z, a, b).forEach((f, fi) => {
      for (let k = 0; k < rows; k++) {
        const tiles = fi === 1 ? (k ? [WIN, big ? T.sidingwide : WIN, WIN] : [WIN, DOOR, WIN]) : fi === 3 ? [WIN, BLANK, WIN] : V() < 0.5 ? [WIN, BLANK] : [BLANK, WIN];
        bays(f, y + k * th, th, brick && tiles[1] === T.sidingwide ? [WIN, WIN, WIN] : tiles, wall, seed + fi + k * 5);
      }
    });
    // roof: shingles on the slopes, plain gable ends, a white board along each eave
    walls.use(T.shingle, 0).gable(x, y + hh, z, w + 0.9, rh, d + 0.9, roofC, { tile: 1.7, ends: false });
    solid.tri([x - a, y + hh, z - b - 0.45], [x - a, y + hh, z + b + 0.45], [x - a, y + hh + rh, z], wall);
    solid.tri([x + a, y + hh, z + b + 0.45], [x + a, y + hh, z - b - 0.45], [x + a, y + hh + rh, z], wall);
    for (const s of [-1, 1]) solid.box(x, y + hh - 0.14, z + s * (b + 0.42), w + 0.9, 0.2, 0.12, trim);
    solid.box(x + w * 0.27, y + hh, z - d * 0.1, 0.9, 3, 0.9, "#9a5b45"); solid.box(x + w * 0.27, y + hh + 3, z - d * 0.1, 1.15, 0.18, 1.15, "#c9c2b6");
    // porch: a step, two posts and a little roof over the front door
    const pz = z + b;
    solid.box(x, y, pz + 0.95, 3, 0.32, 1.9, "#cfc8ba"); solid.box(x, y, pz + 2.2, 1.6, 0.16, 0.6, "#cfc8ba");
    for (const s of [-1, 1]) solid.box(x + s * 1.3, y + 0.32, pz + 1.7, 0.16, 2.35, 0.16, trim, { noTop: true });
    wallBox(solid, x, pz, 0, 1, -1.7, 1.7, 0, 2.05, y + 3.0, y + 3.14, big ? trim : roofC, { drop: 0.35, bottom: true });
    if (big) { solid.box(x, y + th + 0.02, pz + 0.55, w * 0.42, 0.14, 1.1, "#d9d5cc", { bottom: true }); solid.box(x, y + th + 0.16, pz + 1.06, w * 0.42, 0.85, 0.08, trim); }
    // yard: a path to the door, shrubs under the windows
    { const py = height(x, pz + 4); if (isDry(x, pz + 5.4) && Math.abs(py - y) < 0.5) flat.box(x, py + 0.04, pz + 3.9, 1.3, 0.02, 3, "#ddd5c2"); }
    for (const s of [-1, 1]) if (V() < 0.75) { const bx = x + s * w * 0.33, bz = pz + 0.9; detail.ball(bx, height(bx, bz) + 0.45, bz, vr(0.6, 0.9), vpick(["#4f9a42", "#5fae4d", "#3f8a3a"]), 6, 4, 0.8, "#2f6b33"); if (V() < 0.5) detail.ball(bx + 0.25, height(bx, bz) + 0.95, bz + 0.1, 0.22, vpick(["#f25c78", "#ffd23f", "#ffffff", "#b784f0"]), 4, 3); }
    addBox(x, z, w, d, y - 3, y + hh + 2.4, "b");
    if (R() < 0.7) tree(x + rr(-1, 1) * 2 - w / 2 - 2.2, z + d / 2 + rr(1.5, 3), R() < 0.8 ? "round" : "pine", 0.8);
    if (R() < 0.45) { const hz = z + d / 2 + 4.6; if (isDry(x, hz)) { const hy = height(x, hz); if (V() < 0.5) solid.box(x, hy, hz, w + 3, 0.9, 0.7, "#3f8a3f", { top: "#58a652" }); else { solid.box(x, hy + 0.45, hz, w + 3, 0.1, 0.08, trim); solid.box(x, hy + 0.8, hz, w + 3, 0.1, 0.08, trim); for (let i = 0; i <= 6; i++) solid.box(x - (w + 3) / 2 + ((w + 3) * i) / 6, hy, hz, 0.14, 1.05, 0.14, trim, { noTop: i % 6 !== 0 }); } } }
    if (R() < 0.35) { const cx = x + w / 2 + 1.9, cz = z + 0.5; if (free(cx, cz, 2.4, 4.6, 0)) { buildVehicle(solid.at(cx, height(cx, cz), cz, R() < 0.5 ? 0 : Math.PI), pick(["hatch", "hatch", "pickup"]), pick(CARCOLS)); solid.at(); addBox(cx, cz, 2, 4.2, -5, height(cx, cz) + 1.5, "car"); } }
  }
  const CARCOLS = ["#ef4444", "#3b82f6", "#f59e0b", "#10b981", "#f8fafc", "#64748b", "#8b5cf6", "#fb7185", "#14b8a6", "#1f2937"];
  const SHOPC = ["#ef6f6c", "#f4a259", "#5b8e7d", "#8cb369", "#bc4b51", "#5fa8d3", "#f6bd60", "#c08497", "#84a59d"];
  const SHOPS = [T.shop, T.shop2, T.shop3];
  let shopN = 0;
  const AWN = ["#ef4444", "#2563eb", "#10b981", "#f59e0b", "#ec4899", "#14b8a6"];

  function shop(x, z, w, d, fx, fz) {
    const h = rr(5.4, 8.6), y = baseY(x, z, w, d), col0 = pick(SHOPC);
    const col = vpick(PALS.shop), seed = vr(1, 90), a = w / 2, b = d / 2, up = vpick([T.sash, T.hotel, T.pair, T.brickwin, T.arch, T.balc]);
    walls.use(up, seed).box(x, y + 3.1, z, w, h - 3.1, d, col, { noTop: true, tile: 3, tileH: 3.1 });
    solid.box(x, y - 3, z, w, 3.02, d, "#b8b0a2", { noTop: true });
    const front = fx < 0 ? 0 : fx > 0 ? 2 : fz > 0 ? 1 : 3, roofC = pick(ROOFS);
    const F = FACES(x, z, a, b);
    F.forEach((f, fi) => {
      const len = Math.hypot(f[2] - f[0], f[3] - f[1]), n = Math.max(2, Math.round(len / 3.4)), tiles = [];
      for (let i = 0; i < n; i++) tiles.push(fi === front ? (i === Math.floor(n / 2) ? T.door : SHOPS[(shopN + i) % 3]) : V() < 0.3 ? T.sash : T.plain);
      bays(f, y, 3.1, tiles, fi === front ? "#f3ead8" : "#e9dfcc", seed + fi);
    });
    solid.box(x, y + 3.0, z, w + 0.3, 0.22, d + 0.3, "#f6f0e2", { bottom: true });
    roofCap(x, y + h, z, w + 0.5, d + 0.5, "#f1ebde", vpick(PALS.gravel), 0.45);
    // a striped awning and a name over the shopfront
    const ac = pick(AWN), f = F[front], len = Math.hypot(f[2] - f[0], f[3] - f[1]), [mx, mz] = onFace(f, 0, 0);
    awning(mx, mz, f[4], f[5], y + 3.35, len - 0.6, 2.1, ac, "#ffffff", Math.max(4, Math.round(len / 1.3)));
    const signC = pick(AWN);
    signBoard(mx, y + Math.min(h - 0.9, 4.75), mz, f[4], f[5], Math.min(5.2, len - 1.4), shopN++ % 20, 0.2);
    if (R() < 0.5) roofBits(x, y + h + 0.5, z, w, d, 1);
    if (V() < 0.6) roofExtras(x, y + h + 0.6, z, w, d, false);
    addBox(x, z, w, d, y - 3, y + h + 0.5, "b");
  }
  const SHED = ["#7f9bb3", "#b07d62", "#8fa68e", "#a3a3a3", "#c2a878"];
  function warehouse(x, z, w, d, col) {
    const y = baseY(x, z, w, d), h = rr(7, 9.5), c = col || pick(SHED), seed = vr(1, 90);
    solid.box(x, y - 3, z, w, 3.5, d, "#8d8d88");
    const along = w >= d, doorFace = along ? 1 : 2;
    FACES(x, z, w / 2, d / 2).forEach((f, fi) => {
      const len = Math.hypot(f[2] - f[0], f[3] - f[1]), n = Math.max(2, Math.round(len / 5.2)), tiles = [];
      for (let i = 0; i < n; i++) { const s = (i + 0.5) / n - 0.5; tiles.push(fi === doorFace && Math.abs(Math.abs(s) - 0.28) < 0.5 / n ? T.metaldoor : T.metal); }
      bays(f, y, h, tiles, c, seed + fi);
    });
    walls.use(T.metal, 0).gable(x, y + h, z, w + 0.8, 2.6, d + 0.8, "#7c8594", { tile: 4.5, ends: false });
    const a = w / 2, b = d / 2;
    if (along) { solid.tri([x - a, y + h, z - b - 0.4], [x - a, y + h, z + b + 0.4], [x - a, y + h + 2.6, z], c); solid.tri([x + a, y + h, z + b + 0.4], [x + a, y + h, z - b - 0.4], [x + a, y + h + 2.6, z], c); }
    else { solid.tri([x - a - 0.4, y + h, z + b], [x + a + 0.4, y + h, z + b], [x, y + h + 2.6, z + b], c); solid.tri([x + a + 0.4, y + h, z - b], [x - a - 0.4, y + h, z - b], [x, y + h + 2.6, z - b], c); }
    for (const s of [-0.25, 0.25]) { const vx = along ? x + w * s : x, vz = along ? z : z + d * s; detail.box(vx, y + h + 2.2, vz, 1.6, 0.9, 1.6, "#aeb5bf", { top: "#8f98a3" }); }
    addBox(x, z, w, d, y - 3, y + h + 2.6, "b");
    return y + h + 2.6;
  }
  const BOXC = ["#d9534f", "#2e86ab", "#f6ae2d", "#3a9d5d", "#e07a2f", "#7d5ba6", "#e8e8e8"];
  function containers(x, z, alongX, n) {
    for (let i = 0; i < n; i++) {
      const cx = alongX ? x : x + (i - (n - 1) / 2) * 3, cz = alongX ? z + (i - (n - 1) / 2) * 3 : z;
      if (!free(cx, cz, alongX ? 6.2 : 2.6, alongX ? 2.6 : 6.2, 0)) continue;
      const st = ri(1, 3), y = height(cx, cz);
      for (let k = 0; k < st; k++) walls.use(T.container, 0).box(cx + rr(-0.15, 0.15), y + k * 2.6, cz, alongX ? 6.1 : 2.44, 2.6, alongX ? 2.44 : 6.1, pick(BOXC), { tile: 6.3, tileH: 2.6 });
      addBox(cx, cz, alongX ? 6.1 : 2.44, alongX ? 2.44 : 6.1, y - 2, y + st * 2.6, "box");
    }
  }

  // ----- landmarks, businesses and other fixed places (reserved before the blocks fill in) -----
  const LANDMARKS = [], PROPS = [], GARAGES = [];
  world.LANDMARKS = LANDMARKS; world.PROPS = PROPS; world.GARAGES = GARAGES;
  const landmark = (id, name, x, z, r, clue) => LANDMARKS.push({ id, name, x, z, r, clue });
  const prop = (id, name, price, income, x, z, y, line) => PROPS.push({ id, name, price, income, x, z, flag: [x, y, z], line });

  // Clock Tower Plaza, a whole block
  reserve(-30, -30, 46, 46);
  {
    const x = -30, z = -30;
    road.use(G.paving).quad([x - 22, 0.04, z - 22], [x - 22, 0.04, z + 22], [x + 22, 0.04, z + 22], [x + 22, 0.04, z - 22], "#f1e8d6", 11, 11);
    for (let i = -2; i <= 2; i++) { flat.box(x + i * 9, 0.045, z, 0.5, 0.01, 44, "#b9ae98"); flat.box(x, 0.045, z + i * 9, 44, 0.01, 0.5, "#b9ae98"); }
    solid.box(x, 0, z - 6, 9, 1.2, 9, "#cbbfa8");
    solid.box(x, 1.2, z - 6, 6.6, 27, 6.6, "#e2d3b4");
    solid.box(x, 28.2, z - 6, 7.6, 1, 7.6, "#b9a67f");
    solid.box(x, 29.2, z - 6, 6, 5, 6, "#efe3c8");
    for (const [fx, fz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      solid.box(x + fx * 3.05, 30, z - 6 + fz * 3.05, fx ? 0.16 : 3.6, 3.6, fz ? 0.16 : 3.6, "#fffdf5");
      { const px = x + fx * 3.15, pz = z - 6 + fz * 3.15, L = (s2, yy) => [px + fz * s2, yy, pz - fx * s2]; walls.use(T.clock, 0).quad(L(-1.75, 30.05), L(1.75, 30.05), L(1.75, 33.55), L(-1.75, 33.55), "#ffffff", 1, 1); }
    }
    solid.at(x, 34.2, z - 6, Math.PI / 4).cyl(0, 0, 0, 5.2, 6.5, 4, "#2f6f8f", { r2: 0 }); solid.at();
    solid.cyl(x, 40.5, z - 6, 0.12, 3, 4, "#f5d76e");
    addBox(x, z - 6, 9, 9, -3, 41, "b");
    // fountain
    solid.cyl(x, 0, z + 11, 5.2, 0.8, 14, "#cfc7b4", { top: "#58b7ea" });
    solid.cyl(x, 0.8, z + 11, 0.7, 1.9, 8, "#cfc7b4");
    solid.cyl(x, 2.7, z + 11, 1.9, 0.35, 10, "#cfc7b4", { top: "#58b7ea" });
    solid.ball(x, 3.6, z + 11, 0.55, "#bfe6fb");
    addBox(x, z + 11, 9, 9, -3, 0.8, "low");
    for (const [tx, tz] of [[-18, -18], [18, -18], [-18, 18], [18, 18], [-18, 0], [18, 0]]) tree(x + tx, z + tz, "round", 1.1);
    for (const sx of [-12, 12]) { solid.box(x + sx, 0, z + 3, 3.2, 2.5, 3.2, pick(SHOPC)); solid.box(x + sx, 2.5, z + 3, 4.4, 0.35, 4.4, pick(AWN), { tx: 0.6, tz: 0.6 }); addBox(x + sx, z + 3, 3.2, 3.2, -3, 2.9, "b"); }
    landmark("clock", "Clock Tower", x, z - 6, 16, "It tells the whole city the time, in the middle of Downtown.");
    landmark("fountain", "Plaza Fountain", x, z + 11, 11, "Water jumps in a round stone bowl, south of the clock.");
  }
  // Bridge Tower, the tallest building (a business you can own)
  reserve(-90, -30, 34, 34);
  {
    const x = -90, z = -30;
    // a footing, then a tall glass lobby with two doors in the middle of every side and a pale band above it
    solid.box(x, -3, z, 31, 3.02, 31, "#6b7280", { noTop: true });
    FACES(x, z, 15.5, 15.5).forEach((f, fi) => bays(f, 0, 5, [T.dark, T.shop3, T.dark, T.door, T.door, T.dark, T.shop2, T.dark], "#d5dae2", 40 + fi));
    solid.box(x, 4.78, z, 32.2, 0.5, 32.2, "#eef2f7", { bottom: true });
    walls.use(T.grid, 3).box(x, 5, z, 28, 55, 28, "#cfe0f4", { noTop: true, tile: 3.1, tileH: 3.2 });
    solid.box(x, 60, z, 28.6, 0.7, 28.6, "#59606e");
    walls.use(T.fin, 5).box(x, 60.7, z, 20, 32, 20, "#dbe7f5", { noTop: true, tile: 3.3, tileH: 3.2 });
    solid.box(x, 92.7, z, 20.6, 0.7, 20.6, "#59606e");
    walls.use(T.glasswall, 8).box(x, 93.4, z, 12, 16, 12, "#e6eef8", { noTop: true, tile: 3, tileH: 3.2 });
    solid.box(x, 109.4, z, 12.5, 0.6, 12.5, "#59606e");
    solid.cyl(x, 110, z, 1.2, 14, 6, "#e5e7eb", { r2: 0.1 });
    addBox(x, z, 31, 31, -3, 110, "b");
    prop("tower", "Bridge Tower", 40000, 900, x, z, 124, "Forty floors with your name in the lobby.");
    landmark("tower", "Bridge Tower", x, z, 24, "The tallest glass in town. You cannot miss it.");
  }
  // Noodle stand in the market square (the first business)
  reserve(-150, -30, 15, 15);
  {
    const x = -150, z = -30;
    flat.box(x, 0.02, z, 15, 0.02, 15, "#e3d2ad");
    solid.box(x, 0, z, 6.4, 3.2, 5.2, "#d64545");
    for (let i = 0; i < 4; i++) solid.box(x - 2.7 + i * 1.8, 3.2, z, 1.8, 0.6, 7.6, i % 2 ? "#fff7e6" : "#f59e0b", { tz: 0.82 });
    solid.box(x, 0.9, z + 2.7, 5, 0.25, 0.9, "#f3ead8");
    solid.ball(x, 4.6, z, 1.5, "#fffdf5", 9, 6, 0.6);
    solid.cyl(x, 4.5, z, 1.25, 0.5, 9, "#f6c66a");
    solid.beam([x + 0.4, 4.7, z], [x + 2, 6.6, z + 0.5], 0.14, "#8b5e3c"); solid.beam([x, 4.7, z + 0.3], [x + 1.7, 6.7, z + 1], 0.14, "#8b5e3c");
    addBox(x, z, 6.4, 5.2, -3, 4, "b");
    for (const [sx, sz, c] of [[-5, 5, "#10b981"], [5, 5, "#2563eb"], [5, -5, "#ec4899"], [-5, -5, "#f59e0b"]]) { solid.cyl(x + sx, 0, z + sz, 0.1, 2.4, 4, "#e5e7eb"); solid.cyl(x + sx, 2.2, z + sz, 1.9, 0.8, 8, c, { r2: 0 }); solid.cyl(x + sx, 0, z + sz, 0.8, 0.85, 8, "#f3ead8"); }
    prop("noodle", "Noodle Stand", 600, 20, x, z, 7.2, "Your first counter. Hot bowls all day.");
  }
  // Archie's garages
  function garage(x, z, fx, fz, name) {
    const w = fx ? 9 : 13, d = fx ? 13 : 9, y = baseY(x, z, w, d);
    reserve(x, z, w + 2, d + 2);
    solid.box(x, y - 3, z, w, 3.6, d, "#1e3a8a");
    walls.use(T.metal, 41).box(x, y + 0.6, z, w, 4.6, d, "#3f7cf5", { noTop: true, tile: 2.2, tileH: 2.3 });
    solid.box(x, y + 5.2, z, w + 0.6, 0.6, d + 0.6, "#1e3a8a");
    { // two roll-up doors under the sign, and a yellow stripe around the base
      const cx = x + fx * (w / 2 + 0.13), cz = z + fz * (d / 2 + 0.13);
      solid.box(x + fx * (w / 2 + 0.03), y, z + fz * (d / 2 + 0.03), fx ? 0.12 : 8.4, 4.0, fz ? 0.12 : 8.4, "#dbe4f3");
      bays([cx - fz * 4, cz + fx * 4, cx + fz * 4, cz - fx * 4, fx, fz], y, 3.8, [T.garage, T.garage], "#ffffff", 3);
      signBoard(x + fx * (w / 2 + 0.02), y + 4.62, z + fz * (d / 2 + 0.02), fx, fz, 4.2, 20, 0.2);
      for (const s2 of [-1, 1]) solid.box(cx + fz * s2 * 5.1 + fx * 0.5, y, cz - fx * s2 * 5.1 + fz * 0.5, 0.3, 1.0, 0.3, "#fde047", { top: "#2b3140" });
    }
    solid.cyl(x, y + 5.8, z, 1.5, 0.3, 10, "#fde047"); solid.cyl(x, y + 6.1, z, 0.9, 0.5, 4, "#2563eb", { r2: 0 });
    addBox(x, z, w, d, y - 3, y + 5.8, "b");
    const sx = x + fx * (w / 2 + 4), sz = z + fz * (d / 2 + 4);
    GARAGES.push({ name, x: sx, z: sz, bx: x, bz: z, h: Math.atan2(fx, fz) });
  }
  garage(-166.5, -30, -1, 0, "Market Garage");
  garage(-30, 106.5, 0, 1, "Southside Garage");
  garage(193.5, 90, -1, 0, "Riverside Garage");
  // Bike shop, Southside
  reserve(-30, 82, 18, 14);
  {
    const x = -30, z = 82;
    walls.use(T.sash, 11).box(x, 3.2, z, 15, 4, 10, "#2a9d8f", { noTop: true, tile: 3, tileH: 4 });
    solid.box(x, -3, z, 15, 6.2, 10, "#f3ead8"); solid.box(x, 7.2, z, 15.6, 0.5, 10.6, "#59606e");
    bays([x + 5, z - 5.02, x - 5, z - 5.02, 0, -1], 0, 3.2, [T.shop3, T.door, T.shop], "#ffffff", 7);
    signBoard(x, 3.5, z - 5, 0, -1, 3.8, 22, 0.14);
    awning(x - 3.33, z - 5, 0, -1, 3.0, 3.0, 1.3, "#f59e0b", "#fffdf5", 4); awning(x + 3.33, z - 5, 0, -1, 3.0, 3.0, 1.3, "#f59e0b", "#fffdf5", 4);
    for (let i = 0; i < 12; i++) { const a0 = (i / 12) * 6.283, a1 = ((i + 1) / 12) * 6.283; solid.beam([x + Math.cos(a0) * 2.2, 10 + Math.sin(a0) * 2.2, z - 5], [x + Math.cos(a1) * 2.2, 10 + Math.sin(a1) * 2.2, z - 5], 0.3, "#f59e0b"); if (i % 2 === 0) solid.beam([x, 10, z - 5], [x + Math.cos(a0) * 2.2, 10 + Math.sin(a0) * 2.2, z - 5], 0.1, "#e5e7eb"); }
    addBox(x, z, 15, 10, -3, 7.7, "b");
    prop("bikes", "Bike Shop", 1500, 45, x, z, 13.2, "Two wheels sell fast near the park.");
  }
  // Car wash, Riverside: you can drive through it
  reserve(150, 150, 16, 22);
  {
    const x = 150, z = 150;
    for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) solid.box(x + s * 4.2, 0, z - 8 + i * 4, 1, 4.6, 4, i % 2 ? "#ffffff" : "#38bdf8"); addBox(x + s * 4.2, z, 1, 20, -3, 5.4, "b"); }
    solid.box(x, 4.6, z, 10.4, 0.8, 21, "#0ea5e9");
    for (const dz of [-6, 0, 6]) for (const s of [-1, 1]) solid.cyl(x + s * 3.1, 0.3, z + dz, 0.55, 3.9, 8, s * dz > 0 ? "#f472b6" : "#a78bfa");
    solid.box(x, 5.4, z - 9.5, 7, 1.8, 0.4, "#fde047");
    signBoard(x, 6.3, z - 9.7, 0, -1, 5.4, 23, 0.07); signBoard(x, 6.0, z + 10.5, 0, 1, 5.4, 23, 0.07);
    flat.box(x, 0.03, z, 7.2, 0.02, 30, "#6b7280");
    prop("wash", "Car Wash", 3500, 95, x, z, 8.4, "Every car in town needs a rinse.");
  }
  // Harbor warehouse
  reserve(-210, 150, 40, 24);
  {
    const top = warehouse(-210, 150, 36, 20, "#2e86ab");
    solid.box(-210, top - 1.2, 160.3, 14, 2.2, 0.4, "#fde047");
    signBoard(-210, top - 0.1, 160.5, 0, 1, 7.6, 25, 0.07);
    prop("depot", "Harbor Warehouse", 8000, 200, -210, 150, top + 2, "Everything the island buys passes through here.");
  }
  // Hilltop hotel
  reserve(150, -150, 34, 26);
  {
    const x = 150, z = -150, y = baseY(x, z, 30, 18);
    solid.box(x, y - 4, z, 31, 7.4, 19, "#e9e2d3");
    walls.use(T.hotel, 14).box(x, y + 3.4, z, 30, 16, 18, "#f6efe2", { noTop: true, tile: 3, tileH: 3.2 });
    solid.box(x, y + 19.4, z, 31, 0.7, 19, "#b4533c");
    walls.use(T.balc, 17).box(x - 6, y + 20.1, z, 14, 9.6, 14, "#f6efe2", { noTop: true, tile: 2.8, tileH: 3.2 });
    solid.box(x - 6, y + 29.7, z, 14.8, 0.6, 14.8, "#b4533c");
    solid.box(x + 9, y + 20.1, z, 8, 0.5, 10, "#fffdf5", { top: "#4fc3f7" });
    for (const s2 of [-1, 1]) { signBoard(x, y + 6.62, z + s2 * 9.0, 0, s2, 5.2, 21, 0.12); bays([x - s2 * 2.6, z + s2 * 9.53, x + s2 * 2.6, z + s2 * 9.53, 0, s2], y, 2.7, [T.door, T.door], "#ffffff", 9); }
    addBox(x, z, 31, 19, y - 4, y + 30, "b");
    prop("hotel", "Hilltop Hotel", 18000, 420, x, z, y + 33, "The best view on the island, by the night.");
    landmark("hotel", "Hilltop Hotel", x, z, 24, "White walls and a red roof, halfway up The Hills.");
  }
  // Radio mast on the summit
  {
    const x = HILL.x, z = HILL.z, y = height(x, z);
    reserve(x, z, 16, 16);
    solid.cyl(x, y - 1, z, 5, 1.4, 8, "#9ca3af");
    const H = 34;
    for (let k = 0; k < 6; k++) {
      const y0 = y + (k / 6) * H, y1 = y + ((k + 1) / 6) * H, r0 = 3.2 * (1 - k / 6.6), r1 = 3.2 * (1 - (k + 1) / 6.6), c = k % 2 ? "#f8fafc" : "#ef4444";
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * 6.283 + 0.785, b = ((i + 1) / 4) * 6.283 + 0.785;
        solid.beam([x + Math.cos(a) * r0, y0, z + Math.sin(a) * r0], [x + Math.cos(a) * r1, y1, z + Math.sin(a) * r1], 0.3, c);
        solid.beam([x + Math.cos(a) * r0, y0, z + Math.sin(a) * r0], [x + Math.cos(b) * r1, y1, z + Math.sin(b) * r1], 0.16, c);
        solid.beam([x + Math.cos(a) * r1, y1, z + Math.sin(a) * r1], [x + Math.cos(b) * r1, y1, z + Math.sin(b) * r1], 0.16, c);
      }
    }
    solid.cyl(x, y + H, z, 0.12, 6, 4, "#e5e7eb");
    solid.box(x + 5, y, z + 3, 4, 3, 3, "#d1d5db"); addBox(x + 5, z + 3, 4, 3, y - 3, y + 3, "b");
    addBox(x, z, 5, 5, y - 3, y + 8, "b");
    world.mastTop = [x, y + H + 6.2, z];
    landmark("mast", "Radio Mast", x, z, 16, "Red and white steel on the very top of The Hills.");
  }
  // Lighthouse on the south west point
  {
    const x = -258, z = 150;
    reserve(x, z, 14, 14); reserve(-249, 150, 22, 18);
    solid.cyl(x, -1, z, 5.4, 1.8, 10, "#9ca3af");
    const seg = [[3.4, 3.0, "#fffdf5"], [3.0, 2.7, "#e23d3d"], [2.7, 2.4, "#fffdf5"], [2.4, 2.1, "#e23d3d"]];
    seg.forEach(([a, b, c], i) => solid.cyl(x, 0.8 + i * 5.2, z, a, 5.2, 12, c, { r2: b }));
    solid.cyl(x, 21.6, z, 3.1, 0.5, 12, "#374151");
    solid.cyl(x, 22.1, z, 1.7, 2.6, 8, "#fff3b0");
    solid.cyl(x, 24.7, z, 2.3, 2.2, 8, "#e23d3d", { r2: 0 });
    addBox(x, z, 6.6, 6.6, -3, 27, "b");
    world.lightTop = [x, 23.4, z];
    landmark("light", "Lighthouse", x, z, 19, "Striped red and white. It watches the south west shore.");
  }
  // Greenway Park: bandstand, pond, paths
  {
    const x = -205, z = 35;
    reserve(x, z, 16, 16);
    solid.cyl(x, 0, z, 6.4, 0.9, 8, "#e8dccb", { top: "#d9c3a5" });
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; solid.cyl(x + Math.cos(a) * 5.6, 0.9, z + Math.sin(a) * 5.6, 0.22, 3.6, 5, "#fffdf5"); }
    solid.cyl(x, 4.5, z, 7.2, 2.6, 8, "#2a9d8f", { r2: 0.6 }); solid.cyl(x, 7.1, z, 0.6, 1.2, 6, "#f5d76e", { r2: 0 });
    addBox(x, z, 9, 9, -3, 0.9, "low");
    landmark("band", "Park Bandstand", x, z, 13, "Eight white posts under a green roof, deep in the park.");
    const path = (x0, z0, x1, z1) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 5); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, px = lerp(x0, x1, t), pz = lerp(z0, z1, t); if (isDry(px, pz)) flat.at(px, 0.03, pz, Math.atan2(x1 - x0, z1 - z0)).box(0, 0, 0, 3, 0.02, Math.hypot(x1 - x0, z1 - z0) / n + 0.3, "#e8d9b0"); } flat.at(); };
    path(-232, 8, -205, 35); path(-205, 35, -232, 62); path(-205, 35, -168, 20); path(-128, 112, -150, 106); path(-128, 62, -136, 78); path(-172, 112, -164, 100);
    reserve(POND.x, POND.z, 46, 46);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, rad = POND.r + 9; if (i % 2) tree(POND.x + Math.cos(a) * rad, POND.z + Math.sin(a) * rad, "round", 1.2); }
  }
  // School campus: one merged block east of the river
  reserve(180, 30, 106, 46);
  {
    const brick = "#c0694a";
    walls.use(T.school, 21).box(150, 0, 20, 46, 9.6, 12, brick, { noTop: true, tile: 3.3, tileH: 3.2 });
    walls.use(T.school, 23).box(131, 0, 36, 10, 9.6, 20, brick, { noTop: true, tile: 3.3, tileH: 3.2 });
    walls.use(T.school, 27).box(169, 0, 36, 10, 9.6, 20, brick, { noTop: true, tile: 3.3, tileH: 3.2 });
    solid.box(150, 9.6, 20, 46.6, 0.6, 12.6, "#59606e"); solid.box(131, 9.6, 36, 10.6, 0.6, 20.6, "#59606e"); solid.box(169, 9.6, 36, 10.6, 0.6, 20.6, "#59606e");
    solid.box(150, 0, 22, 8, 19, 8, "#d98c6a"); solid.box(150, 19, 22, 8.8, 0.7, 8.8, "#fffdf5");
    for (const s of [-1, 1]) for (const t of [-1, 1]) solid.box(150 + s * 3, 19.7, 22 + t * 3, 0.9, 3.4, 0.9, "#fffdf5");
    solid.ball(150, 21.3, 22, 1.1, "#f5d76e");
    solid.at(150, 23.1, 22, Math.PI / 4).cyl(0, 0, 0, 6.2, 5, 4, "#2f6f8f", { r2: 0 }); solid.at();
    solid.box(150, 0, 27.4, 10, 0.5, 3, "#d6d3cd"); solid.box(150, 0, 26.1, 4, 3.4, 0.14, "#5b3a29");
    addBox(150, 20, 46, 12, -3, 10.2, "b"); addBox(131, 36, 10, 20, -3, 10.2, "b"); addBox(169, 36, 10, 20, -3, 10.2, "b"); addBox(150, 22, 8, 8, -3, 28, "b");
    solid.cyl(150, 0, 44, 0.14, 11, 5, "#e5e7eb"); solid.box(151.4, 9, 44, 2.6, 1.7, 0.08, "#2563eb");
    flat.box(150, 0.02, 40, 26, 0.02, 14, "#d8d2c4");
    // sports field with a running track
    const fx = 210, fz = 30;
    for (let i = 0; i < 28; i++) { const a0 = (i / 28) * 6.283, a1 = ((i + 1) / 28) * 6.283; const P = (a, r, sq) => [fx + Math.cos(a) * r * 1.45, 0.05, fz + Math.sin(a) * r * sq]; flat.quad(P(a0, 17, 1), P(a0, 13.4, 0.96), P(a1, 13.4, 0.96), P(a1, 17, 1), "#c96f4a"); }
    flat.box(fx, 0.04, fz, 34, 0.02, 22, "#57a84f");
    for (const o of [-16.8, 0, 16.8]) flat.box(fx + o, 0.07, fz, 0.35, 0.01, 22, "#ffffff");
    for (const o of [-10.9, 10.9]) flat.box(fx, 0.07, fz + o, 34, 0.01, 0.35, "#ffffff");
    for (const s of [-1, 1]) { solid.beam([fx + s * 16.8, 0, fz - 2.4], [fx + s * 16.8, 2.4, fz - 2.4], 0.16, "#ffffff"); solid.beam([fx + s * 16.8, 0, fz + 2.4], [fx + s * 16.8, 2.4, fz + 2.4], 0.16, "#ffffff"); solid.beam([fx + s * 16.8, 2.4, fz - 2.4], [fx + s * 16.8, 2.4, fz + 2.4], 0.16, "#ffffff"); }
    for (let i = 0; i < 3; i++) { buildVehicle(solid.at(127 + i * 3.4, 0, 52.5, Math.PI), "van", "#f6c21c"); addBox(127 + i * 3.4, 52.5, 2.2, 4.8, -3, 2.2, "car"); }
    solid.at();
    for (const tx of [186, 196, 206, 216, 226, 234]) { tree(tx, 9.5, "round"); tree(tx, 50.5, "round"); }
    landmark("bell", "School Bell Tower", 150, 22, 22, "A brick tower with a golden bell, east of the river.");
  }
  // Rooftop course, Southside: nine roofs that climb in a spiral
  const COURSE = { pad: [-103, 0, 67.6], stars: [] };
  world.COURSE = COURSE;
  reserve(-90, 90, 46, 46);
  {
    const spots = [[-103, 77], [-90, 77], [-77, 77], [-77, 90], [-77, 103], [-90, 103], [-103, 103], [-103, 90], [-90, 90]];
    spots.forEach(([x, z], i) => {
      const h = 3 + i * 1.45, col = STONE[(i * 2 + 1) % STONE.length];
      walls.use(i % 2 ? T.brickwin : T.pair, 30 + i).box(x, 0, z, 10, h, 10, PALS.south[(i * 2 + 1) % PALS.south.length], { noTop: true, tile: 3.1, tileH: Math.max(2.6, h / Math.max(1, Math.round(h / 3.1))) });
      solid.box(x, h - 0.3, z, 10.3, 0.3, 10.3, i === 8 ? "#f59e0b" : "#59606e");
      solid.box(x, h, z, 10.3, 0.02, 10.3, i === 8 ? "#fde047" : i % 2 ? "#7c8594" : "#8a8f99");
      addBox(x, z, 10, 10, -3, h, "roof");
      COURSE.stars.push([x, h + 1.3, z]);
    });
    solid.cyl(COURSE.pad[0], 0, COURSE.pad[2], 2.3, 0.5, 12, "#1e3a8a", { top: "#22d3ee" });
    flat.box(-90, 0.02, 68, 44, 0.02, 4, "#d8d2c4");
  }
  // Harbor cranes and the piers come after the blocks; keep their ground clear
  reserve(-37, 199, 46, 16); reserve(-150, 207, 10, 12); reserve(-90, 207, 10, 12); reserve(180, 207, 20, 12); reserve(70, -60, 40, 10); reserve(36, 30, 30, 10);

  // ----- fill every block by district -----
  const XS = [-300, -240, -180, -120, -60, 0, 120, 180, 240, 300], ZS = [-240, -180, -120, -60, 0, 60, 120, 180, 240];
  function cells(x0, x1, z0, z1, nx, nz, fn) {
    const pad = 8.5, w = (x1 - x0 - pad * 2) / nx, d = (z1 - z0 - pad * 2) / nz;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) fn(x0 + pad + (i + 0.5) * w, z0 + pad + (j + 0.5) * d, w, d, i, j);
  }
  for (let ci = 0; ci < XS.length - 1; ci++) for (let cj = 0; cj < ZS.length - 1; cj++) {
    const x0 = XS[ci], x1 = XS[ci + 1], z0 = ZS[cj], z1 = ZS[cj + 1];
    if (x0 === 0) continue; // the river strip is handled below
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, dist = district(cx, cz);
    const ring = x0 === -300 || x1 === 300 || z0 === -240 || z1 === 240;
    if (dist === "downtown") {
      const core = 1 - Math.hypot(cx + 60, cz + 30) / 150;
      cells(x0, x1, z0, z1, 2, 2, (x, z, w, d) => { const bw = w - rr(3, 6), bd = d - rr(3, 6); if (free(x, z, bw, bd)) tower(x, z, bw, bd, rr(26, 44) + 46 * Math.max(0, core) * rr(0.5, 1)); else if (free(x, z, 9, 9)) tower(x, z, 9, 9, rr(18, 30)); });
    } else if (dist === "northside" || dist === "southside") {
      cells(x0, x1, z0, z1, 3, 2, (x, z, w, d) => {
        const bw = w - rr(2.5, 4), bd = d - rr(4, 7);
        if (free(x, z, bw, bd)) tower(x, z, bw, bd, rr(10, 26), { glass: R() < 0.2, tier: false, pod: 3.2, podCol: pick(["#6b4f3a", "#4b5563", "#7a5c48"]) });
        else if (free(x, z, 8, 8)) tower(x, z, 8, 8, rr(8, 14), { glass: false, tier: false });
        else if (free(x, z, 1, 1, 2)) tree(x, z);
      });
    } else if (dist === "market") {
      cells(x0, x1, z0, z1, 3, 3, (x, z, w, d, i, j) => {
        if (i === 1 && j === 1) { if (free(x, z, 3, 3)) for (let k = 0; k < 4; k++) { const sx = x + (k % 2 ? 3.4 : -3.4), sz = z + (k < 2 ? 3.4 : -3.4); solid.box(sx, 0, sz, 2.6, 1, 2.6, "#f3ead8"); solid.cyl(sx, 1, sz, 0.08, 1.6, 4, "#e5e7eb"); solid.cyl(sx, 2.4, sz, 2.2, 0.9, 8, pick(AWN), { r2: 0 }); addBox(sx, sz, 2.6, 2.6, -3, 2.4, "b"); } return; }
        const fx = i === 0 ? -1 : i === 2 ? 1 : 0, fz = fx ? 0 : j === 0 ? -1 : 1;
        if (free(x, z, w - 2, d - 2)) shop(x, z, w - 1.6, d - 1.6, fx, fz);
      });
    } else if (dist === "maple" || dist === "riverside") {
      cells(x0, x1, z0, z1, ring ? 4 : 3, ring ? 4 : 3, (x, z) => { if (free(x, z, 10, 9, 2)) house(x, z); else if (free(x, z, 1, 1, 1) && R() < 0.6) tree(x, z, R() < 0.5 ? "round" : "pine"); });
    } else if (dist === "hills") {
      cells(x0, x1, z0, z1, 3, 3, (x, z) => {
        const jx = x + rr(-2, 2), jz = z + rr(-2, 2);
        if (!ring && R() < 0.62 && free(jx, jz, 13, 10, 2)) house(jx, jz, true);
        else for (let k = 0; k < 3; k++) { const tx = x + rr(-6, 6), tz = z + rr(-6, 6); if (free(tx, tz, 1, 1, 1.5)) tree(tx, tz, R() < 0.75 ? "pine" : "round", 1.15); }
      });
    } else if (dist === "park") {
      for (let k = 0; k < 26; k++) { const tx = rr(x0 + 9, x1 - 9), tz = rr(z0 + 9, z1 - 9); if (free(tx, tz, 1, 1, 2.5)) tree(tx, tz, R() < 0.8 ? "round" : "pine", 1.25); }
    } else if (dist === "harbor") {
      if (ring) { cells(x0, x1, z0, z1, 3, 4, (x, z, w, d, i, j) => { if (j < 3 && R() < 0.75) containers(x, z, R() < 0.5, ri(2, 4)); }); }
      else cells(x0, x1, z0, z1, 1, 2, (x, z, w, d, i, j) => { if (j === 0 && free(x, z, w - 4, d - 5)) warehouse(x, z, w - 4, d - 5); else cells(x - w / 2 - 8.5, x + w / 2 + 8.5, z - d / 2 - 8.5, z + d / 2 + 8.5, 3, 2, (bx, bz) => { if (R() < 0.8) containers(bx, bz, R() < 0.5, ri(2, 4)); }); });
    } else if (dist === "campus") {
      for (let k = 0; k < 8; k++) { const tx = rr(x0 + 9, x1 - 9), tz = rr(z0 + 9, z1 - 9); if (free(tx, tz, 1, 1, 2)) tree(tx, tz); }
    }
  }
  // riverbanks: a promenade of trees on both sides
  for (let z = -200; z <= 200; z += 13) {
    for (const s of [-1, 1]) { const x = riverX(z) + s * (RIVER_HALF + 13); if (Math.abs(((z + 6.5) % 60 + 60) % 60 - 6.5) > 9 && free(x, z, 1, 1, 0.5)) tree(x, z + rr(-2, 2), R() < 0.7 ? "round" : "pine", 1.1); }
  }
  // beach on the south east shore: palms and umbrellas
  for (let k = 0; k < 60; k++) {
    const x = rr(100, 285), z = rr(182, 235), dI = islandD(x, z);
    if (dI > -13 && dI < -3 && dryness(x, z) > 0.9) {
      if (R() < 0.45) { trees.palm.push({ x, z, s: rr(0.9, 1.3), y: height(x, z), c: rr(0.9, 1.05) }); addBox(x, z, 0.8, 0.8, -5, 4, "tree"); }
      else { const y = height(x, z); solid.cyl(x, y, z, 0.07, 2.2, 4, "#f8fafc"); solid.cyl(x, y + 1.9, z, 1.9, 0.7, 8, pick(AWN), { r2: 0.05 }); solid.box(x + 1.4, y, z + 0.4, 0.8, 0.25, 1.9, pick(["#fde047", "#fb7185", "#38bdf8"])); }
    }
  }
  // harbor cranes on the south quay
  for (const cx of [-52, -22]) {
    const z = 199, y = 0, c = "#f2b705";
    for (const sx of [-4, 4]) for (const sz of [-4, 4]) { solid.beam([cx + sx, y, z + sz], [cx + sx * 0.7, y + 24, z + sz * 0.7], 0.9, c); addBox(cx + sx, z + sz, 1.4, 1.4, -3, 12, "b"); }
    for (const sx of [-4, 4]) solid.beam([cx + sx, y + 9, z - 4], [cx + sx, y + 9, z + 4], 0.5, c);
    for (const sz of [-4, 4]) solid.beam([cx - 4, y + 9, z + sz], [cx + 4, y + 9, z + sz], 0.5, c);
    solid.box(cx, y + 24, z + 6, 3.4, 1.6, 44, c);
    solid.box(cx, y + 25.6, z - 9, 4.4, 3.4, 5, "#e85d04");
    solid.beam([cx, y + 34, z - 2], [cx, y + 25.6, z + 26], 0.3, "#374151"); solid.beam([cx, y + 34, z - 2], [cx, y + 25.6, z - 14], 0.3, "#374151"); solid.beam([cx, y + 25.6, z - 2], [cx, y + 34, z - 2], 0.7, c);
    solid.box(cx, y + 21.4, z + 20, 2.4, 2.6, 2.6, "#1f2937"); solid.beam([cx, y + 24, z + 20], [cx, y + 15, z + 20], 0.12, "#111827"); solid.box(cx, y + 12.4, z + 20, 2.44, 2.6, 6.1, pick(BOXC));
  }
  landmark("crane", "Harbor Cranes", -37, 199, 26, "Two yellow giants lift boxes on the south quay.");

  // piers
  for (const p of PIERS) {
    const w = p.x1 - p.x0, d = p.z1 - p.z0, cx = (p.x0 + p.x1) / 2, cz = (p.z0 + p.z1) / 2;
    solid.box(cx, -0.1, cz, w, 0.35, d, "#b08968", { top: "#c9a67e" });
    const along = d > w, n = Math.ceil((along ? d : w) / 7);
    { const A = [p.x0, 0.262, p.z0], B = [p.x0, 0.262, p.z1], C = [p.x1, 0.262, p.z1], D = [p.x1, 0.262, p.z0]; if (along) walls.use(T.planks, 0).quad(A, B, C, D, "#c9a67e", Math.round(d / 3.2), 1); else walls.use(T.planks, 0).quad(B, C, D, A, "#c9a67e", Math.round(w / 3.2), 1); }
    for (let i = 0; i <= n; i++) for (const s of [-1, 1]) {
      const px = along ? cx + s * (w / 2 - 0.2) : p.x0 + (i / n) * w, pz = along ? p.z0 + (i / n) * d : cz + s * (d / 2 - 0.2);
      solid.cyl(px, -4, pz, 0.32, 5.2, 6, "#7f5539");
    }
  }
  // Ferris wheel on the beach pier (the wheel itself is a separate, turning mesh)
  {
    const x = 180, z = 246, hub = 17.5;
    for (const s of [-1, 1]) for (const t of [-1, 1]) solid.beam([x + s * 3.2, 0.25, z + t * 6.5], [x + s * 1.6, hub, z], 0.7, "#f8fafc");
    solid.box(x, 0.25, z - 12, 6, 2.8, 3.4, "#fb7185"); solid.box(x, 3.05, z - 12, 7, 0.4, 4.4, "#fffdf5", { tx: 0.7, tz: 0.7 }); addBox(x, z - 12, 6, 3.4, -3, 3.4, "b");
    addBox(x, z, 8, 14, -3, 4, "b");
    const wb = new Batch(), rad = 14.5, n = 14, COL = ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6", "#ec4899", "#14b8a6"];
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * 6.283, a1 = ((i + 1) / n) * 6.283;
      for (const s of [-1.2, 1.2]) { wb.beam([s, Math.sin(a0) * rad, Math.cos(a0) * rad], [s, Math.sin(a1) * rad, Math.cos(a1) * rad], 0.34, "#f8fafc"); wb.beam([s, 0, 0], [s, Math.sin(a0) * rad, Math.cos(a0) * rad], 0.14, "#cbd5e1"); }
      wb.beam([-1.2, Math.sin(a0) * rad, Math.cos(a0) * rad], [1.2, Math.sin(a0) * rad, Math.cos(a0) * rad], 0.16, "#94a3b8");
      wb.ball(0, Math.sin(a0) * rad, Math.cos(a0) * rad, 1.25, COL[i % COL.length], 7, 5);
    }
    wb.wheel(0, 0, 0, 1.3, 3.6, 10, "#1e3a8a", "#fde047");
    world.wheelGeo = wb.build(); world.wheelPos = [x, hub, z];
    landmark("wheel", "Pier Wheel", x, z, 24, "A wheel full of colors, turning over the water at the beach.");
  }

  // ----- streets -----
  const SIDE = { downtown: "#e4e6ea", northside: "#e9e0d0", southside: "#e6e2d8", market: "#efe0c4", maple: "#ebe8e0", park: "#e6e6dc", harbor: "#d3d3cf", hills: "#ebe8e0", campus: "#ece6da", riverside: "#ebe8e0" };
  const URBAN = { downtown: 1, northside: 1, southside: 1, market: 1 }, HOMES = { maple: 1, riverside: 1, hills: 1 };
  const rq = (A, B, C, D, col, ua, va, ub, vb, uc, vc, ud, vd) => { road.tri(A, B, C, col, ua, va, ub, vb, uc, vc); road.tri(A, C, D, col, ua, va, uc, vc, ud, vd); };
  /** Four corners of a patch on the ground in the frame of a street: t along it from (ox, oz), c across it. They face up. */
  const frameQuad = (ox, oz, e, t0, t1, c0, c1, lift) => {
    const Pt = (t, c) => { const x = ox + e.dx * t - e.dz * c, z = oz + e.dz * t + e.dx * c; return [x, groundY(x, z) + lift, z]; };
    const ta = Math.min(t0, t1), tb = Math.max(t0, t1), ca = Math.max(c0, c1), cb = Math.min(c0, c1);
    return [Pt(ta, ca), Pt(tb, ca), Pt(tb, cb), Pt(ta, cb)];
  };
  const disc = (B, x, y, z, r, n, col) => { const pts = []; for (let i = 0; i < n; i++) { const a = -(i / n) * 6.283; pts.push([x + Math.cos(a) * r, y, z + Math.sin(a) * r]); } B.fan(pts, col); };
  // street furniture: looks only, no colliders. It stays off the lanes (2.3 from the center line) and off the
  // line people walk (5.5): things stand at the curb (4.95) or behind the sidewalk (7 and more).
  const keepOut = [[-174.6, -25, 6], [COURSE.pad[0], COURSE.pad[2], 5], [4, -40, 17]];
  const clearAt = (x, z, r, o) => {
    if (!isDry(x, z) || islandD(x, z) > -9 || diagDist(x, z) < 7.4 + r || nearestEdge(x, z).d < o - 0.4) return false;
    for (const b of near(x, z, r + 1)) if (x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1) return false;
    for (const q of keepOut) if (Math.hypot(x - q[0], z - q[1]) < q[2]) return false;
    for (const q of GARAGES) if (Math.hypot(x - q.x, z - q.z) < 7) return false;
    return true;
  };
  const GREENS = ["#4f9a42", "#5fae4d", "#3f8a3a", "#6cbb57"], BLOOMS = ["#f25c78", "#ffd23f", "#ffffff", "#b784f0", "#ff9d5c"];
  const FURN = {
    bench: (B) => { B.box(0, 0.4, 0, 1.9, 0.1, 0.52, "#b07a48", { bottom: true }); B.box(0, 0.58, -0.27, 1.9, 0.48, 0.08, "#b07a48"); for (const s of [-0.78, 0.78]) B.box(s, 0, 0, 0.1, 0.4, 0.46, "#3b4252", { noTop: true }); },
    bin: (B) => { B.cyl(0, 0, 0, 0.3, 0.85, 6, "#3f6f5f", { noTop: true }); B.cyl(0, 0.85, 0, 0.35, 0.09, 6, "#2c4f44", { top: "#1f2a2a" }); },
    hydrant: (B) => { B.cyl(0, 0, 0, 0.18, 0.55, 6, "#e2443c", { noTop: true }); B.cyl(0, 0.55, 0, 0.21, 0.2, 6, "#e2443c", { r2: 0.05 }); B.box(0, 0.3, 0, 0.56, 0.14, 0.14, "#f1efe9"); },
    meter: (B) => { B.cyl(0, 0, 0, 0.05, 1.05, 4, "#6b7280", { noTop: true }); B.box(0, 1.05, 0, 0.2, 0.32, 0.16, "#39414f", { tx: 0.7 }); },
    planter: (B) => { B.box(0, 0, 0, 1.3, 0.55, 1.3, "#c9c4b8", { tx: 1.1, tz: 1.1, top: "#6b4f35" }); B.ball(0, 0.88, 0, 0.62, vpick(GREENS), 6, 4, 0.8, "#2f6b33"); for (let i = 0; i < 2; i++) B.box(vr(-0.4, 0.4), 1.15 + vr(0, 0.2), vr(-0.4, 0.4), 0.18, 0.18, 0.18, vpick(BLOOMS)); },
    news: (B) => { B.box(0, 0, 0, 0.6, 1.05, 0.5, vpick(["#2f7fd6", "#e2504c", "#f0a12b", "#1f9d7a"]), { top: "#39414f" }); B.box(0, 0.5, 0.26, 0.42, 0.36, 0.03, "#dfe9f2"); },
    mailbox: (B) => { B.box(0, 0, 0, 0.1, 1.0, 0.1, "#7a5a3c", { noTop: true }); B.box(0, 1.0, 0, 0.3, 0.26, 0.52, vpick(["#2f7fd6", "#e2504c", "#fffdf7", "#39414f"])); },
    rack: (B) => { for (const s of [-0.5, 0.5]) { B.box(s - 0.3, 0, 0, 0.06, 0.8, 0.06, "#9aa3ad", { noTop: true }); B.box(s + 0.3, 0, 0, 0.06, 0.8, 0.06, "#9aa3ad", { noTop: true }); B.box(s, 0.8, 0, 0.66, 0.06, 0.06, "#9aa3ad"); } },
    bed: (B) => { B.box(0, 0, 0, 2.6, 0.14, 0.9, "#7a5a3c", { top: "#5e4630" }); for (let i = 0; i < 5; i++) { const fx = -1 + i * 0.5 + vr(-0.1, 0.1), fz = vr(-0.25, 0.25); B.box(fx, 0.14, fz, 0.2, 0.16, 0.2, vpick(GREENS)); B.box(fx, 0.3, fz, 0.2, 0.16, 0.2, vpick(BLOOMS)); } },
    bush: (B) => { const r = vr(0.7, 1.05); B.ball(0, r * 0.55, 0, r, vpick(GREENS), 6, 4, 0.75, "#2f6b33"); if (V() < 0.6) B.ball(r * 0.9, r * 0.4, 0.2, r * 0.7, vpick(GREENS), 5, 3, 0.75, "#2f6b33"); },
    barrel: (B) => { for (let i = 0; i < 2; i++) { B.cyl(i * 0.8, 0, i * 0.3, 0.36, 0.95, 7, i ? "#2e86ab" : "#d9534f", { top: "#39414f" }); } },
    bollard: (B) => { B.cyl(0, 0, 0, 0.13, 0.8, 5, "#f2c230", { top: "#39414f" }); },
    stop: (B) => {
      B.box(0, 0.25, -0.6, 3.3, 1.95, 0.06, "#bfe1f5"); for (const s of [-1.68, 1.68]) B.box(s, 0, -0.6, 0.1, 2.5, 0.1, "#39414f", { noTop: true });
      B.box(0, 2.45, -0.05, 3.7, 0.12, 1.5, "#2f6fd6", { bottom: true, top: "#3f84ea" }); B.box(0, 0.44, -0.3, 2.3, 0.08, 0.42, "#b07a48", { bottom: true }); for (const s of [-1, 1]) B.box(s, 0, -0.3, 0.08, 0.44, 0.36, "#39414f", { noTop: true });
      B.cyl(2.3, 0, 0.3, 0.06, 2.9, 4, "#6b7280");
    },
  };
  function put(kind, e, t, s, o, r, face = true) {
    const px = -e.dz, pz = e.dx, x = e.a.x + e.dx * t + px * s * o, z = e.a.z + e.dz * t + pz * s * o;
    if (!clearAt(x, z, r, o)) return false;
    const rot = Math.atan2(-px * s, -pz * s);
    FURN[kind](detail.at(x, height(x, z), z, face ? rot : rot + vr(0, 6.28)));
    detail.at();
    if (kind === "stop") { const sx = x + e.dx * 2.3 * (px * s > 0 || pz * s < 0 ? 1 : -1) * 0 , nx = -px * s, nz = -pz * s; const cx = x + nz * 2.3 + nx * 0.3, cz = z - nx * 2.3 + nz * 0.3; signBoard(cx, height(x, z) + 2.75, cz, nx, nz, 1.5, 24, 0.09); }
    return true;
  }
  function furnish(e) {
    for (const s of [1, -1]) {
      const d = district((e.a.x + e.b.x) / 2 - e.dz * s * 10, (e.a.z + e.b.z) / 2 + e.dx * s * 10), L = e.len;
      if (URBAN[d]) {
        if (V() < 0.6) put("hydrant", e, L * 0.16, s, 4.95, 0.3);
        if (V() < 0.75 && put("bench", e, L * (s > 0 ? 0.4 : 0.6), s, 7.35, 0.9) && V() < 0.8) put("bin", e, L * (s > 0 ? 0.4 : 0.6) + 1.7, s, 7.2, 0.4);
        if (V() < 0.24) put("stop", e, L * (s > 0 ? 0.64 : 0.36), s, 7.7, 1.9); else if (V() < 0.75) put("planter", e, L * (s > 0 ? 0.64 : 0.36), s, 7.5, 0.8);
        if (V() < 0.7) put(vpick(d === "market" ? ["rack", "planter", "news"] : ["planter", "news", "rack", "planter"]), e, L * (s > 0 ? 0.84 : 0.16), s, 7.4, 0.8);
        if (d === "downtown") for (const t of [0.22, 0.34, 0.66, 0.78]) put("meter", e, L * t, s, 4.95, 0.2);
        if (d === "downtown" || d === "market") for (const t of [0.145, 0.855]) put("bollard", e, L * t, s, 4.95, 0.2);
      } else if (HOMES[d]) {
        if (V() < 0.7) put("mailbox", e, L * vr(0.18, 0.3), s, 7.0, 0.3);
        if (V() < 0.8) put("bush", e, L * vr(0.34, 0.42), s, vr(7.9, 8.8), 1.1, false);
        if (V() < 0.55) put("bed", e, L * vr(0.6, 0.68), s, 7.7, 1.2);
        if (V() < 0.5) put("bush", e, L * vr(0.78, 0.86), s, vr(7.9, 8.8), 1.1, false);
        if (V() < 0.25) put("hydrant", e, L * 0.84, s, 4.95, 0.3);
      } else if (d === "harbor") {
        if (V() < 0.6) put("barrel", e, L * vr(0.2, 0.4), s, 7.6, 0.9, false);
        for (const t of [0.3, 0.5, 0.7]) put("bollard", e, L * t, s, 6.9, 0.2);
      } else {
        if (V() < 0.8 && put("bench", e, L * (s > 0 ? 0.38 : 0.62), s, 7.35, 0.9) && V() < 0.6) put("bin", e, L * (s > 0 ? 0.38 : 0.62) + 1.7, s, 7.2, 0.4);
        if (V() < 0.7) put("bed", e, L * vr(0.6, 0.7), s, 7.7, 1.2);
        if (V() < 0.7) put("bush", e, L * vr(0.14, 0.22), s, vr(7.9, 8.8), 1.1, false);
        if (d === "campus" && V() < 0.5) put("rack", e, L * 0.84, s, 7.3, 0.8);
      }
    }
  }
  const roadPts = (e) => { const out = [], n = Math.max(1, Math.round(e.len / (e.bridge ? 4 : 6))); for (let i = 0; i <= n; i++) out.push([lerp(e.a.x, e.b.x, i / n), lerp(e.a.z, e.b.z, i / n)]); return out; };
  for (const e of edges) {
    const pts = roadPts(e), px = -e.dz, pz = e.dx, mx = (e.a.x + e.b.x) / 2, mz = (e.a.z + e.b.z) / 2, dE = district(mx + px, mz + pz);
    const layer = e.bridge || e.diag ? G.road : dE === "downtown" ? G.avenue : HOMES[dE] || dE === "campus" || dE === "park" ? G.lane : G.road;
    const P = (x, z, o, lift) => [x + px * o, groundY(x + px * o, z + pz * o) + lift, z + pz * o], trim = e.diag ? 6 : 4.5;
    let vs = 0, vv = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az);
      // sidewalks: paving slabs with the curb toward the road
      road.use(G.walk);
      for (const s of [1, -1]) {
        const tint = e.bridge ? "#d3d8e0" : SIDE[district(mx + px * s * 9, mz + pz * s * 9)];
        const O = P(ax, az, s * WALK_HALF, 0.05), O2 = P(bx, bz, s * WALK_HALF, 0.05), I = P(ax, az, s * ROAD_HALF, 0.05), I2 = P(bx, bz, s * ROAD_HALF, 0.05);
        if (s > 0) rq(O, O2, I2, I, tint, 1, vs, 1, vs + L / 4, 0, vs + L / 4, 0, vs);
        else rq(I, I2, O2, O, tint, 0, vs, 0, vs + L / 4, 1, vs + L / 4, 1, vs);
      }
      vs += L / 4;
      // the roadway stops short of each crossing, where a patch takes over
      let rax = ax, raz = az, rbx = bx, rbz = bz;
      if (i === 0) { rax += e.dx * trim; raz += e.dz * trim; }
      if (i === pts.length - 2) { rbx -= e.dx * trim; rbz -= e.dz * trim; }
      const Lr = Math.hypot(rbx - rax, rbz - raz);
      road.use(layer);
      for (const [o0, o1, u0, u1] of [[ROAD_HALF, 0, 0, 0.5], [0, -ROAD_HALF, 0.5, 1]]) {
        const A0 = P(rax, raz, o0, 0.11), A1 = P(rax, raz, o1, 0.11), B0 = P(rbx, rbz, o0, 0.11), B1 = P(rbx, rbz, o1, 0.11);
        rq(A0, B0, B1, A1, "#ffffff", u0, vv, u0, vv + Lr / 9, u1, vv + Lr / 9, u1, vv);
      }
      vv += Lr / 9;
    }
    // crosswalks, and a stop line on the lane that arrives at the crossing
    if (!e.diag && !e.bridge) for (const end of [0, 1]) {
      const n = end ? e.b : e.a, s = end ? -1 : 1;
      if (n.edges.length < 3) continue;
      const q = frameQuad(n.x, n.z, e, s * 5.4, s * 7.8, 4.1, -4.1, 0.16);
      road.use(G.zebra); rq(q[0], q[1], q[2], q[3], "#ffffff", 0, 0, 1, 0, 1, 7, 0, 7);
      const side = end ? 1 : -1, l = frameQuad(n.x, n.z, e, s * 8.5, s * 8.95, side * 0.3, side * 4.15, 0.165);
      flat.quad(l[0], l[1], l[2], l[3], "#eef1f5");
    }
    // a manhole now and then
    if (!e.bridge && V() < 0.6) { const t = e.len * vr(0.25, 0.75), c = vpick([-2.3, 2.3, 0.9]), x = e.a.x + e.dx * t + px * c, z = e.a.z + e.dz * t + pz * c, y = groundY(x, z); disc(flat, x, y + 0.15, z, 0.56, 8, "#272b35"); disc(flat, x, y + 0.158, z, 0.42, 8, "#3b404c"); }
    // lamps: two per block, on alternating sides
    if (!e.diag) for (const [t, s] of [[0.27, 1], [0.73, -1]]) {
      const lx = lerp(e.a.x, e.b.x, t) + px * s * 5.7, lz = lerp(e.a.z, e.b.z, t) + pz * s * 5.7;
      lamps.push({ x: lx, z: lz, y: groundY(lx, lz), h: Math.atan2(-px * s, -pz * s) });
    }
    // street trees on quiet blocks
    if (!e.diag && !e.bridge) { const d = district((e.a.x + e.b.x) / 2 + px, (e.a.z + e.b.z) / 2 + pz); if (d !== "harbor" && d !== "park") for (const [t, s] of [[0.5, 1], [0.5, -1]]) { const tx = lerp(e.a.x, e.b.x, t) + px * s * 8.4, tz = lerp(e.a.z, e.b.z, t) + pz * s * 8.4; if (free(tx, tz, 1, 1, 0.3) && R() < 0.7) tree(tx, tz, "round", 0.9); } }
    if (!e.diag && !e.bridge) furnish(e);
  }
  // intersections follow the slope of the ground under them
  const patch = (x, z, half, lift, col, round, layer, k) => {
    const N = 3, P = (i, j) => { let ox = (i / N * 2 - 1) * half, oz = (j / N * 2 - 1) * half; if (round) { const m = Math.max(Math.abs(ox), Math.abs(oz)), l = Math.hypot(ox, oz) || 1; ox *= m / l; oz *= m / l; } return [x + ox, groundY(x + ox, z + oz) + lift, z + oz]; };
    road.use(layer);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) rq(P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), col, (i / N) * k, (j / N) * k, (i / N) * k, ((j + 1) / N) * k, ((i + 1) / N) * k, ((j + 1) / N) * k, ((i + 1) / N) * k, (j / N) * k);
  };
  for (const n of nodes) {
    if (!n.edges.length) continue;
    const diag = n.edges.some((e) => e.diag), d = district(n.x - 1, n.z - 1);
    patch(n.x, n.z, diag ? 9.6 : 6.5, 0.07, SIDE[d], diag, G.paving, diag ? 4.8 : 3.25);
    patch(n.x, n.z, diag ? 7.2 : 4.5, 0.13, "#ffffff", diag, G.asphalt, diag ? 1.6 : 1);
    // traffic lights at the big city crossings: a pole on each corner, its arm over the lane that arrives
    if (!diag && n.edges.length === 4 && (URBAN[d] || URBAN[district(n.x + 1, n.z + 1)])) for (const [sx, sz, ax, az, fx, fz, go] of [[1, 1, -1, 0, 0, 1, 1], [-1, -1, 1, 0, 0, -1, 1], [-1, 1, 0, -1, -1, 0, 0], [1, -1, 0, 1, 1, 0, 0]]) {
      const x = n.x + sx * 7.1, z = n.z + sz * 7.1;
      if (!clearAt(x, z, 0.3, 0)) continue;
      const y = groundY(x, z), hx = x + ax * 4.8, hz = z + az * 4.8;
      detail.cyl(x, y, z, 0.3, 0.45, 6, "#2b3140"); detail.cyl(x, y + 0.45, z, 0.16, 5.6, 6, "#3b4252", { r2: 0.11 });
      detail.box(x + ax * 2.45, y + 5.8, z + az * 2.45, ax ? 5.0 : 0.16, 0.16, az ? 5.0 : 0.16, "#3b4252", { bottom: true });
      detail.box(hx, y + 4.5, hz, fx ? 0.34 : 0.46, 1.3, fz ? 0.34 : 0.46, "#1d212b", { bottom: true });
      ["red", "amber", "green"].forEach((c, i) => {
        const on = go ? c === "green" : c === "red", cy = y + 5.5 - i * 0.4, o = 0.18, L = (s, yy) => [hx + fx * o + fz * s, cy + yy, hz + fz * o - fx * s];
        if (on) walls.use(GLOW[c], 0).quad(L(-0.14, -0.14), L(0.14, -0.14), L(0.14, 0.14), L(-0.14, 0.14), "#ffffff", 1, 1);
        else detail.quad(L(-0.13, -0.13), L(0.13, -0.13), L(0.13, 0.13), L(-0.13, 0.13), c === "red" ? "#4a1a18" : c === "amber" ? "#4a3a14" : "#123d24");
      });
    }
  }

  // ----- bridges -----
  for (const b of BRIDGES) {
    const main = b.z === 0, railC = main ? "#e4572e" : b.z < 0 ? "#2a9d8f" : "#4f6d8f";
    const N = 20;
    for (let i = 0; i < N; i++) {
      const xa = (i / N) * 120, xb = ((i + 1) / N) * 120, ya = b.y(xa), yb = b.y(xb);
      solid.hex8([[xa, ya - 1.3, b.z - 6.9], [xa, ya - 1.3, b.z + 6.9], [xb, yb - 1.3, b.z + 6.9], [xb, yb - 1.3, b.z - 6.9], [xa, ya, b.z - 6.9], [xa, ya, b.z + 6.9], [xb, yb, b.z + 6.9], [xb, yb, b.z - 6.9]], "#9aa3ad", { bottom: true });
      for (const s of [-1, 1]) {
        solid.beam([xa, ya + 1.15, b.z + s * 6.7], [xb, yb + 1.15, b.z + s * 6.7], 0.26, railC);
        solid.beam([xa, ya, b.z + s * 6.7], [xa, ya + 1.15, b.z + s * 6.7], 0.2, railC);
        if (!main && b.z < 0) { solid.beam([xa, ya + 1.15, b.z + s * 6.7], [xb, yb + 4.4, b.z + s * 6.7], 0.24, railC); solid.beam([xa, ya + 4.4, b.z + s * 6.7], [xb, yb + 1.15, b.z + s * 6.7], 0.24, railC); solid.beam([xa, ya + 4.4, b.z + s * 6.7], [xb, yb + 4.4, b.z + s * 6.7], 0.3, railC); }
      }
    }
    for (const t of [0.25, 0.5, 0.75]) { const x = t * 120, y = b.y(x); if (height(x, b.z) < -1) solid.box(x, -4, b.z, 3, y + 2.8, 12, "#8d96a3", { tx: 0.8 }); }
    if (main) {
      // two arches with hangers
      const A = 26, x0 = 8, x1 = 112, M = 22, ay = (t) => b.y(lerp(x0, x1, t)) + A * 4 * t * (1 - t);
      for (const s of [-1, 1]) for (let i = 0; i < M; i++) {
        const t0 = i / M, t1 = (i + 1) / M, xa = lerp(x0, x1, t0), xb = lerp(x0, x1, t1);
        solid.beam([xa, ay(t0), b.z + s * 7.4], [xb, ay(t1), b.z + s * 7.4], 1.3, railC);
        if (i > 0) solid.beam([xa, ay(t0), b.z + s * 7.4], [xa, b.y(xa) + 0.2, b.z + s * 7.2], 0.16, "#f8fafc");
      }
      for (const t of [0.3, 0.5, 0.7]) solid.beam([lerp(x0, x1, t), ay(t), b.z - 7.4], [lerp(x0, x1, t), ay(t), b.z + 7.4], 0.8, railC);
      landmark("arch", "Twin Arch Bridge", 60, 0, 34, "Two orange arches carry the main road over the river.");
    } else if (b.z > 0) {
      for (const t of [0.3, 0.7]) { const x = t * 120, y = b.y(x); for (const s of [-1, 1]) { solid.box(x, y, b.z + s * 7.3, 1.6, 13, 1.6, "#4f6d8f", { tx: 0.7, tz: 0.7 }); solid.ball(x, y + 13.6, b.z + s * 7.3, 0.8, "#fde68a"); } solid.beam([x, y + 11, b.z - 7.3], [x, y + 11, b.z + 7.3], 0.7, "#4f6d8f"); }
    }
  }

  // ----- small nature (looks only, no colliders) -----
  const xpalms = [];
  {
    const flowers = (B) => { disc(B, 0, 0.03, 0, 1.25, 6, "#5a9f4a"); for (let i = 0; i < 6; i++) { const a = vr(0, 6.28), r = vr(0.1, 1.05); B.box(Math.cos(a) * r, 0.1, Math.sin(a) * r, 0.24, 0.2, 0.24, vpick(BLOOMS)); } };
    const rock = (B, s) => B.ball(0, s * 0.18, 0, s, vpick(["#a3a39b", "#8f918c", "#b3ada0"]), 5, 3, 0.62, "#6f716c");
    const GREEN = { park: 1, campus: 1, hills: 1, riverside: 1, maple: 1 };
    for (let k = 0; k < 420; k++) {
      const x = vr(-292, 292), z = vr(-232, 232), d = district(x, z), t = V();
      if (!GREEN[d] || nearestEdge(x, z).d < 9.5 || !clearAt(x, z, 1.3, 0)) continue;
      const B = detail.at(x, height(x, z), z, vr(0, 6.28));
      if (t < (d === "park" ? 0.4 : 0.55)) FURN.bush(B); else if (t < 0.85) flowers(B); else rock(B, vr(0.5, 1));
    }
    // rocks along the waterline
    for (let k = 0, n = 0; k < 5000 && n < 80; k++) {
      const x = vr(-330, 330), z = vr(-262, 262), dr = dryness(x, z);
      if (dr < 0.66 || dr > 0.97 || deckAt(x, z) || Math.abs(riverD(x, z)) < 16) continue;
      rock(detail.at(x, height(x, z), z, vr(0, 6.28)), vr(0.5, 1.5)); if (V() < 0.5) rock(detail.at(x + vr(-1.4, 1.4), height(x, z) - 0.1, z + vr(-1.4, 1.4), vr(0, 6.28)), vr(0.4, 0.8));
      n++;
    }
    // the beach on the south east shore: more palms, parasols, towels, a lifeguard chair
    for (let k = 0, n = 0, u = 0; k < 2500 && (n < 22 || u < 16); k++) {
      const x = vr(96, 292), z = vr(150, 244), dI = islandD(x, z);
      if (dI < -15 || dI > -2.5 || !isDry(x, z) || nearestEdge(x, z).d < 8.5 || !clearAt(x, z, 1, 0)) continue;
      const y = height(x, z);
      if (n < 22 && V() < 0.5 && !xpalms.some((p) => Math.hypot(p.x - x, p.z - z) < 4.5)) { xpalms.push({ x, z, y, s: vr(0.9, 1.35), c: vr(0.9, 1.06) }); n++; }
      else if (u < 16 && dI > -10) {
        const B = detail.at(x, y, z, vr(0, 6.28)), c = vpick(AWN);
        B.cyl(0, 0, 0, 0.06, 2.2, 4, "#f8fafc", { noTop: true });
        for (let i = 0; i < 8; i++) { const a0 = (i / 8) * 6.283, a1 = ((i + 1) / 8) * 6.283; B.tri([Math.cos(a0) * 1.9, 1.85, -Math.sin(a0) * 1.9], [Math.cos(a1) * 1.9, 1.85, -Math.sin(a1) * 1.9], [0, 2.5, 0], i % 2 ? "#ffffff" : c); B.tri([Math.cos(a1) * 1.9, 1.85, -Math.sin(a1) * 1.9], [Math.cos(a0) * 1.9, 1.85, -Math.sin(a0) * 1.9], [0, 2.5, 0], i % 2 ? "#d8d8d8" : c); }
        B.box(1.5, 0.02, 0.3, 0.9, 0.05, 2, vpick(["#fde047", "#fb7185", "#38bdf8", "#a78bfa"])); if (V() < 0.5) B.ball(-1.1, 0.32, 1.0, 0.32, vpick(["#ef4444", "#ffffff", "#38bdf8"]), 6, 4);
        u++;
      }
    }
    { // lifeguard chair
      let best = null;
      for (let x = 150; x < 240 && !best; x += 4) for (let z = 236; z > 190; z -= 3) if (isDry(x, z) && islandD(x, z) < -4 && islandD(x, z) > -9 && clearAt(x, z, 2, 0)) { best = [x, z]; break; }
      if (best) { const B = detail.at(best[0], height(best[0], best[1]), best[1], 0); for (const sx of [-0.7, 0.7]) for (const sz of [-0.7, 0.7]) B.beam([sx * 1.3, 0, sz * 1.3], [sx, 2.6, sz], 0.14, "#fffdf7"); B.box(0, 2.6, 0, 1.7, 0.14, 1.7, "#fffdf7", { bottom: true }); B.box(0, 2.74, -0.75, 1.7, 1.1, 0.1, "#e2443c"); B.box(0, 4.3, 0, 2.1, 0.1, 2.1, "#e2443c", { bottom: true }); for (const sx of [-0.8, 0.8]) for (const sz of [-0.8, 0.8]) B.box(sx, 2.74, sz, 0.08, 1.56, 0.08, "#fffdf7", { noTop: true }); }
    }
    // lily pads on the park pond
    for (let k = 0, n = 0; k < 200 && n < 12; k++) { const a = vr(0, 6.28), r = vr(2, POND.r + 2), x = POND.x + Math.cos(a) * r, z = POND.z + Math.sin(a) * r; if (height(x, z) > WL - 0.5) continue; disc(detail.at(x, WL + 0.05, z, a), 0, 0, 0, vr(0.45, 0.8), 6, vpick(["#3f9a4a", "#57b05c"])); if (V() < 0.4) detail.box(0.1, 0.02, 0, 0.26, 0.2, 0.26, "#ff9ec4", { tx: 0.4, tz: 0.4 }); n++; }
    detail.at();
  }

  // ----- terrain mesh -----
  const X0 = -344, X1 = 344, Z0 = -276, Z1 = 276, GS = 4, gnx = (X1 - X0) / GS, gnz = (Z1 - Z0) / GS;
  let terrain;
  {
    const hash2 = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
    const vnoise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), fx = smooth(x - i), fz = smooth(z - j); return lerp(lerp(hash2(i, j), hash2(i + 1, j), fx), lerp(hash2(i, j + 1), hash2(i + 1, j + 1), fx), fz); };
    const nx = gnx, nz = gnz, S = GS;
    const pos = new Float32Array((nx + 1) * (nz + 1) * 3), col = new Float32Array((nx + 1) * (nz + 1) * 3), uv = new Float32Array((nx + 1) * (nz + 1) * 2), mix = new Float32Array((nx + 1) * (nz + 1) * 3), idx = [];
    const sand = rgb("#f1e3b8"), wet = rgb("#cbb887"), bed = rgb("#5d8f8d"), rock = rgb("#9c9a8c"), sun = rgb("#b5d66a"), shade = rgb("#4c9a58"), tmp = [0, 0, 0];
    const GREEN = { park: 1, campus: 0.8, hills: 1, riverside: 0.9, maple: 0.9 };
    let o = 0, q = 0;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const x = X0 + i * S, z = Z0 + j * S, y = height(x, z), dry = dryness(x, z);
      pos[o] = x; pos[o + 1] = y; pos[o + 2] = z; uv[q++] = x / 9; uv[q++] = z / 9;
      let c;
      if (dry < 1) { // sea bed, then wet sand at the waterline, then dry sand
        const a = clamp((dry - 0.4) / 0.28, 0, 1), b = clamp((dry - 0.74) / 0.2, 0, 1);
        c = [0, 1, 2].map((k) => lerp(lerp(bed[k], wet[k], a), sand[k], b));
        mix[o] = 1;
      } else {
        const dn = district(x, z), g = rgb(DISTRICTS[dn].ground), gr = GREEN[dn] || 0, n1 = vnoise(x / 34 + 3, z / 34 + 7), n2 = vnoise(x / 10 + 9, z / 10 + 4);
        const n = 0.93 + 0.12 * n2;
        const edge = clamp((islandD(x, z) + 16) / 9, 0, 1); // sandy rim near the sea
        const steep = clamp((Math.abs(height(x + 2, z) - height(x - 2, z)) + Math.abs(height(x, z + 2) - height(x, z - 2))) / 3.4 - 0.25, 0, 0.6);
        // meadows drift between a sunny yellow green and a deep cool green
        const m = (n1 - 0.5) * 1.5 * gr, tone = m > 0 ? sun : shade, am = Math.min(0.5, Math.abs(m));
        for (let k = 0; k < 3; k++) tmp[k] = lerp(g[k], tone[k], am) * n;
        c = [0, 1, 2].map((k) => lerp(lerp(tmp[k], rock[k], steep), sand[k] * (0.96 + 0.06 * n2), edge));
        mix[o] = edge; mix[o + 1] = steep * (1 - edge); mix[o + 2] = gr > 0 ? 1 : 0;
      }
      col[o] = c[0]; col[o + 1] = c[1]; col[o + 2] = c[2];
      o += 3;
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    g.setAttribute("aMix", new THREE.BufferAttribute(mix, 3)); // how sandy, how rocky, how grassy: picks the painted grain
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, map: terrainTex() }));
    m.receiveShadow = true;
    scene.add(m);
    terrain = world.terrain = m;
  }
  // water: one animated surface for the sea, the river and the pond (see look.js)
  const water = makeWater((x, z) => (WL - height(x, z)) / 2.3, { x0: X0, z0: Z0, step: GS, nx: gnx, nz: gnz }, WL);
  scene.add(water.mesh);

  // ----- materials and meshes -----
  const matWalls = tileMaterial(FA.tex, { mask: FA.mask, maskLayers: FA.maskLayers, glowFrom: FA.glowFrom });
  const matSolid = new THREE.MeshLambertMaterial({ vertexColors: true });
  const matFlat = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const matRoad = tileMaterial(GA.tex, { params: { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 } });
  const add = (batch, mat, cast) => { const m = new THREE.Mesh(batch.build(), mat); m.castShadow = cast; m.receiveShadow = true; scene.add(m); return m; };
  world.stats = { solid: solid.count / 3, walls: walls.count / 3, flat: flat.count / 3, road: road.count / 3, detail: detail.count / 3, boxes: boxes.length };
  add(walls, matWalls, true); add(solid, matSolid, true); add(detail, matSolid, false); add(flat, matFlat, false); add(road, matRoad, false);
  // billboard faces: one mesh, plain cream until the pictures arrive, lit from inside at night
  const matAd = new THREE.MeshLambertMaterial({ color: "#efe6d2", emissive: "#ffffff", emissiveIntensity: 0.04, side: THREE.DoubleSide });
  {
    const pos = [], nor = [], uv = [], idx = [], e = 0.004;
    adFaces.forEach((q, k) => {
      const c = q.i % 4, r = Math.floor(q.i / 4), u0 = c / 4 + e, u1 = (c + 1) / 4 - e, v1 = 1 - r / 2 - e, v0 = 1 - (r + 1) / 2 + e;
      for (const p of q.p) { pos.push(...p); nor.push(...q.n); }
      uv.push(u0, v0, u1, v0, u1, v1, u0, v1); idx.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = new THREE.Mesh(g, matAd); m.receiveShadow = true; scene.add(m);
    world.stats.ads = adFaces.length; world.adFaces = adFaces;
  }
  // the painted surfaces arrive a moment after the coded city is up, and are laid over it
  world.art = loadArt().then((art) => {
    if (art.ads) { matAd.map = matAd.emissiveMap = art.ads; matAd.color.set("#ffffff"); matAd.needsUpdate = true; }
    if (art.asphalt || art.concrete) GA.upgrade(art);
    if (art.walls || art.shops) FA.upgrade(art);
    if (art.clouds) { matWalls.userData.U.tCloudR.value = art.clouds; matWalls.userData.U.uCloudOn.value = 1; }
    if (art.grass && art.sand && art.rock) { const old = terrain.material; terrain.material = terrainArtMaterial(art); if (old.map) old.map.dispose(); old.dispose(); }
    return art;
  });

  // trees (instanced): four shapes, each with light tops and shaded undersides. "bloom" has pale leaves
  // that take any color, for blossom trees in the park and autumn maples on Maple Row.
  {
    const o = new THREE.Object3D(), c = new THREE.Color();
    // a crown of six soft, lumpy clumps on a trunk with two short boughs
    const leafy = (top, low, trunk) => {
      const b = new Batch();
      b.cyl(0, 0, 0, 0.34, 2.6, 7, trunk, { r2: 0.2, noTop: true });
      b.beam([0, 2.0, 0], [0.95, 3.0, 0.4], 0.13, trunk); b.beam([0, 2.1, 0], [-0.85, 3.1, -0.5], 0.13, trunk);
      b.blob(0, 3.75, 0, 1.9, top[0], 9, 6, 0.9, low, 0.14, 1);
      b.blob(1.25, 3.05, 0.55, 1.3, top[1], 8, 5, 0.92, low, 0.16, 2);
      b.blob(-1.15, 3.15, -0.6, 1.35, top[2], 8, 5, 0.92, low, 0.16, 3);
      b.blob(0.2, 3.1, -1.2, 1.2, top[1], 7, 5, 0.9, low, 0.16, 4);
      b.blob(-0.3, 3.05, 1.2, 1.15, top[2], 7, 5, 0.9, low, 0.16, 5);
      b.blob(0.15, 4.9, -0.15, 1.15, top[3], 8, 5, 0.88, top[1], 0.14, 6);
      return b.build();
    };
    const kinds = {
      round: () => leafy(["#6cc058", "#62b450", "#74c862", "#86d470"], "#3b853d", "#7a5230"),
      bloom: () => leafy(["#ffffff", "#f4f4f4", "#ffffff", "#ffffff"], "#c4c4c4", "#6b4a32"),
      pine: () => { const b = new Batch(); b.cyl(0, 0, 0, 0.25, 1.5, 5, "#6b4a2b", { noTop: true }); ["#2a6e47", "#2f7d4f", "#398d5a", "#46a068"].forEach((col, k) => b.cyl(0, 1.1 + k * 1.2, 0, 2.05 - k * 0.43, 2.2 - k * 0.15, 7, col, { r2: 0, bottom: k > 0 })); return b.build(); },
      palm: () => {
        const b = new Batch(); b.beam([0, 0, 0], [0.35, 1.7, 0], 0.42, "#a8865a"); b.beam([0.35, 1.7, 0], [0.85, 3.4, 0], 0.36, "#b08e60"); b.beam([0.85, 3.4, 0], [1.1, 5, 0], 0.3, "#a8865a");
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * 6.283 + 0.3, ca = Math.cos(a), sa = Math.sin(a), w = 0.55, T = [1.1, 5.05, 0], L = (r, y, s) => [1.1 + ca * r - sa * s, y, sa * r + ca * s], top = i % 2 ? "#4fb356" : "#43a04b";
          const b0 = L(0.1, 5.05, -w * 0.4), b1 = L(0.1, 5.05, w * 0.4), m0 = L(1.6, 5.4, -w), m1 = L(1.6, 5.4, w), tip = L(3.1, 4.1, 0);
          b.quad(b0, b1, m1, m0, top); b.quad(b1, b0, m0, m1, "#2f7d3c"); b.tri(m0, m1, tip, top); b.tri(m1, m0, tip, "#2f7d3c");
        }
        b.ball(1.25, 4.8, 0.2, 0.22, "#6b4a2b", 4, 3); b.ball(0.95, 4.8, -0.15, 0.22, "#6b4a2b", 4, 3);
        return b.build();
      },
    };
    const TINT = { maple: [0.42, ["#ff9a3c", "#ffb84a", "#e8643c", "#ffd24a", "#d94f3a"]], park: [0.2, ["#ffb3cf", "#ffffff", "#ffc9de"]], campus: [0.32, ["#ffb3cf", "#ffd0e0", "#fff1a8"]], downtown: [0.22, ["#ffe27a", "#ffd0e0", "#bfe88a"]], market: [0.3, ["#ffd0e0", "#ffb3cf", "#ffe27a"]], riverside: [0.14, ["#ffffff", "#ffc9de"]] };
    const hsh = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };
    const lists = { round: [], bloom: [], pine: trees.pine, palm: [...trees.palm, ...xpalms] };
    for (const t of trees.round) { const tn = TINT[district(t.x, t.z)], h = hsh(t.x, t.z); if (tn && h < tn[0]) lists.bloom.push({ ...t, tint: tn[1][Math.floor(hsh(t.z, t.x) * tn[1].length)] }); else lists.round.push(t); }
    world.stats.trees = 0;
    for (const k of Object.keys(lists)) {
      const list = lists[k];
      if (!list.length) continue;
      const m = new THREE.InstancedMesh(kinds[k](), foliage(new THREE.MeshLambertMaterial({ vertexColors: true })), list.length);
      list.forEach((t, i) => {
        const h = hsh(t.x + 1.7, t.z - 3.1), h2 = hsh(t.z + 5.3, t.x);
        o.position.set(t.x, t.y - 0.1, t.z); o.rotation.set(0, (i * 2.4) % 6.283, 0); o.scale.set(t.s * (0.9 + h * 0.22), t.s * (0.88 + h2 * 0.3), t.s * (0.9 + h * 0.22)); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
        if (t.tint) m.setColorAt(i, c.set(t.tint).multiplyScalar(0.92 + h * 0.12));
        else m.setColorAt(i, c.setRGB(t.c * (0.9 + h2 * 0.22), t.c * (0.95 + (i % 5) * 0.03), t.c * (0.82 + h * 0.2)));
      });
      m.castShadow = true; m.receiveShadow = false;
      scene.add(m);
      world.stats.trees += list.length;
    }
    world.treeList = trees;
  }
  // a soft dark band on the ground around every building, darkest at the wall: it seats the buildings on the
  // street instead of leaving them standing on it like boxes on a table
  {
    const P = [], C = [], W = 2.6, IN = 0.5;
    const v = (x, z, k) => { P.push(x, Math.max(height(x, z), 0) + 0.16, z); C.push(k, k, k * 1.02 > 1 ? 1 : k * 1.02); };
    for (const b of boxes) {
      if (b.tag !== "b" || b.x1 - b.x0 < 5 || b.z1 - b.z0 < 5 || b.y1 - b.y0 < 5 || b.y0 > 1) continue;
      const I = [[b.x0, b.z0], [b.x1, b.z0], [b.x1, b.z1], [b.x0, b.z1]], O = [[b.x0 - W, b.z0 - W], [b.x1 + W, b.z0 - W], [b.x1 + W, b.z1 + W], [b.x0 - W, b.z1 + W]];
      for (let i = 0; i < 4; i++) {
        const a = I[i], c = I[(i + 1) % 4], d = O[(i + 1) % 4], e = O[i];
        v(a[0], a[1], IN); v(e[0], e[1], 1); v(d[0], d[1], 1); v(a[0], a[1], IN); v(d[0], d[1], 1); v(c[0], c[1], IN);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3));
    const skirts = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor, depthWrite: false, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    skirts.renderOrder = 1; skirts.frustumCulled = false;
    scene.add(skirts);
    world.stats.skirts = P.length / 18;
  }
  // street lamps (instanced) with glowing lenses, halos and soft light pools for the evening
  let bulbMat, poolMat;
  {
    const b = new Batch(); b.cyl(0, 0, 0, 0.2, 0.5, 6, "#2b3140"); b.cyl(0, 0.5, 0, 0.11, 4.9, 5, "#3b4252", { r2: 0.08, noTop: true });
    b.beam([0, 5.3, 0], [0, 5.62, 0.7], 0.13, "#3b4252"); b.beam([0, 5.62, 0.7], [0, 5.44, 1.5], 0.13, "#3b4252"); b.box(0, 5.26, 1.5, 0.46, 0.17, 1.0, "#2b3140", { bottom: true });
    const m = new THREE.InstancedMesh(b.build(), new THREE.MeshLambertMaterial({ vertexColors: true }), lamps.length);
    bulbMat = new THREE.MeshBasicMaterial({ color: "#fff1c2", toneMapped: false });
    const bg = new THREE.BoxGeometry(0.36, 0.07, 0.84);
    const bulbs = new THREE.InstancedMesh(bg, bulbMat, lamps.length);
    poolMat = new THREE.MeshBasicMaterial({ map: spotTex(), color: "#ffc778", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 });
    // one pool on the ground under the lamp plus two crossed halo cards around the lens
    const P = [], U = [], quad = (a, b2, c2, d) => { P.push(...a, ...b2, ...c2, ...a, ...c2, ...d); U.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1); };
    quad([-9, 0, 9], [9, 0, 9], [9, 0, -9], [-9, 0, -9]);
    quad([-1.5, 3.5, 0], [1.5, 3.5, 0], [1.5, 6.5, 0], [-1.5, 6.5, 0]); quad([0, 3.5, -1.5], [0, 3.5, 1.5], [0, 6.5, 1.5], [0, 6.5, -1.5]);
    const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); pg.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2));
    const pools = new THREE.InstancedMesh(pg, poolMat, lamps.length);
    const o = new THREE.Object3D();
    lamps.forEach((l, i) => {
      o.position.set(l.x, l.y, l.z); o.rotation.set(0, l.h, 0); o.scale.setScalar(1); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
      const bx = l.x + Math.sin(l.h) * 1.5, bz = l.z + Math.cos(l.h) * 1.5;
      o.position.set(bx, l.y + 5.2, bz); o.updateMatrix(); bulbs.setMatrixAt(i, o.matrix);
      o.position.set(bx, groundY(bx, bz) + 0.2, bz); o.rotation.set(0, 0, 0); o.updateMatrix(); pools.setMatrixAt(i, o.matrix);
    });
    m.receiveShadow = true;
    scene.add(m, bulbs, pools);
    pools.visible = false; pools.renderOrder = 2;
    world.pools = pools;
    world.stats.lamps = lamps.length;
  }
  /** 0 = day, 1 = full evening: windows, signs, lamps and light pools switch on. */
  world.setNight = (f) => {
    matWalls.userData.U.uNight.value = f; matRoad.userData.U.uNight.value = f; GLOSS.gNight.value = f;
    matAd.emissiveIntensity = 0.04 + f * 0.8;
    bulbMat.color.setRGB(0.32 + f * 1.3, 0.31 + f * 1.1, 0.27 + f * 0.6);
    poolMat.opacity = f * 0.9; world.pools.visible = f > 0.05;
    water.mat.uniforms.night.value = f;
  };
  /** The sky, for everything that mirrors it: glass and water. Called by the day cycle. */
  world.setSky = (sunDir, sunCol, top, low) => {
    const A = matWalls.userData.U, B = water.mat.uniforms, R = matRoad.userData.U;
    A.uSunDir.value.copy(sunDir); A.uSunCol.value.copy(sunCol); A.uSkyTop.value.copy(top); A.uSkyLow.value.copy(low);
    R.uSunDir.value.copy(sunDir); R.uSunCol.value.copy(sunCol); R.uSkyLow.value.copy(low);
    GLOSS.gSunDir.value.copy(sunDir); GLOSS.gSunCol.value.copy(sunCol); GLOSS.gSkyTop.value.copy(top); GLOSS.gSkyLow.value.copy(low);
    B.sunDir.value.copy(sunDir); B.sunCol.value.copy(sunCol); B.skyTop.value.copy(top); B.skyLow.value.copy(low);
  };

  // ----- minimap base -----
  world.MAP = { x0: -320, x1: 320, z0: -264, z1: 264 };
  /** The island from above. o.base: a painted picture of the land and sea to draw the streets over. o.bare: land and sea only. */
  world.drawMap = (ctx, W, H, o = {}) => {
    const M = world.MAP, sx = W / (M.x1 - M.x0), sz = H / (M.z1 - M.z0), X = (x) => (x - M.x0) * sx, Z = (z) => (z - M.z0) * sz;
    if (o.base) ctx.drawImage(o.base, 0, 0, W, H);
    else {
      ctx.fillStyle = "#4aa3df"; ctx.fillRect(0, 0, W, H);
      const step = 2;
      for (let py = 0; py < H; py += step) for (let px = 0; px < W; px += step) {
        const x = M.x0 + (px + step / 2) / sx, z = M.z0 + (py + step / 2) / sz, d = dryness(x, z);
        if (d < 0.55) continue;
        ctx.fillStyle = d < 1 ? "#ecdcae" : DISTRICTS[district(x, z)].map;
        ctx.fillRect(px, py, step, step);
      }
    }
    if (o.bare) return { X, Z, sx, sz };
    ctx.fillStyle = "rgba(51,65,85,0.34)";
    for (const b of boxes) if (b.tag === "b" || b.tag === "roof") ctx.fillRect(X(b.x0), Z(b.z0), (b.x1 - b.x0) * sx, (b.z1 - b.z0) * sz);
    ctx.fillStyle = "#c9a67e"; for (const p of PIERS) ctx.fillRect(X(p.x0), Z(p.z0), (p.x1 - p.x0) * sx, (p.z1 - p.z0) * sz);
    ctx.lineCap = "round";
    for (const [w, c] of [[11 * sx, "#64748b"], [8 * sx, "#ffffff"]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (const e of edges) { ctx.moveTo(X(e.a.x), Z(e.a.z)); ctx.lineTo(X(e.b.x), Z(e.b.z)); } ctx.stroke(); }
    ctx.strokeStyle = "#e4572e"; ctx.lineWidth = 8 * sx; ctx.beginPath(); for (const e of edges) if (e.bridge) { ctx.moveTo(X(22), Z(e.a.z)); ctx.lineTo(X(98), Z(e.a.z)); } ctx.stroke();
    return { X, Z, sx, sz };
  };

  // docks: where boats wait and where a boat job starts
  world.DOCKS = [
    { name: "Harbor Pier", x: -150, z: 246, bx: -156.5, bz: 244, h: Math.PI },
    { name: "Downtown Dock", x: 52, z: 30, bx: 60, bz: 36, h: Math.PI },
    { name: "Hills Dock", x: 64, z: -60, bx: 55, bz: -53, h: Math.PI },
    { name: "Beach Pier", x: 174, z: 232, bx: 167.5, bz: 236, h: Math.PI },
  ];
  world.SPAWN = { x: -174.6, z: -25, h: 0 };
  return world;
}
