// Bridge City: the island. Terrain, river, bridges, the road graph, every district's buildings,
// landmarks, trees and lamps. All static geometry is merged into a handful of draw calls.
import * as THREE from "../vendor/three.module.min.js";
import { math, clamp, lerp } from "../kit/kit.js";
import { Batch, canvasTex, rgb } from "./geom.js";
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
  const solid = new Batch(), flat = new Batch(), wallsA = new Batch(true), wallsB = new Batch(true), road = new Batch(true);
  const trees = { round: [], pine: [], palm: [] }, lamps = [];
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

  // ----- building kits -----
  const STONE = ["#e8dccb", "#d9c3a5", "#c98f6b", "#b5651d", "#d7d2c8", "#e3b9a0", "#c7b8d6", "#aebfd3", "#e9d8a6"];
  const GLASS = ["#bcd7f5", "#a8e0e0", "#d6e4f0", "#9fc2ea", "#c9d6e8", "#b9e3c6", "#f1d9a7"];
  const ROOFS = ["#6b7280", "#7c8594", "#59606e", "#8a8f99"];
  function roofBits(x, y, z, w, d, n) {
    for (let i = 0; i < n; i++) {
      const bx = x + rr(-0.3, 0.3) * w, bz = z + rr(-0.3, 0.3) * d, k = R();
      if (k < 0.5) solid.box(bx, y, bz, rr(1.6, 3), rr(0.9, 1.6), rr(1.6, 3), "#9aa3ad");
      else if (k < 0.75) { solid.cyl(bx, y, bz, 1.2, 2.2, 8, "#8d6e4a"); solid.cyl(bx, y + 2.2, bz, 1.35, 0.9, 8, "#6d5237", { r2: 0 }); }
      else solid.cyl(bx, y, bz, 0.14, rr(5, 11), 4, "#d1d5db");
    }
  }
  function tower(x, z, w, d, h, o = {}) {
    const glass = o.glass ?? R() < 0.6, W = glass ? wallsB : wallsA;
    const col = o.col || pick(glass ? GLASS : STONE), y = baseY(x, z, w, d);
    const tile = glass ? 2.4 : 3, pod = o.pod ?? 3.6;
    solid.box(x, y - 3, z, w + 0.9, 3 + pod, d + 0.9, o.podCol || "#4b5563");
    W.box(x, y + pod, z, w, h - pod, d, col, { noTop: true, tile, tileH: 3.2 });
    solid.box(x, y + h, z, w + 0.5, 0.6, d + 0.5, pick(ROOFS));
    let top = y + h + 0.6;
    if (o.tier ?? (h > 44 && R() < 0.65)) {
      const k = rr(0.55, 0.75), h2 = h * rr(0.18, 0.32);
      W.box(x, top, z, w * k, h2, d * k, col, { noTop: true, tile, tileH: 3.2 });
      solid.box(x, top + h2, z, w * k + 0.4, 0.5, d * k + 0.4, pick(ROOFS));
      roofBits(x, top + h2 + 0.5, z, w * k, d * k, 1);
      top += h2 + 0.5;
    } else roofBits(x, top, z, w, d, ri(1, 3));
    addBox(x, z, w + 0.9, d + 0.9, y - 3, top, "b");
    return top;
  }
  const HOUSE = ["#fde8c8", "#f6d6d0", "#d8ecf3", "#e6f0d0", "#fff4d6", "#e8dff5", "#f3e2c0"];
  const TILES = ["#b4533c", "#8b4a3a", "#566573", "#3f6b6b", "#a8493b", "#6b5b7b"];
  function house(x, z, big = false) {
    const w = big ? rr(11, 13) : rr(8, 9.6), d = big ? rr(8, 9.5) : rr(6.4, 7.6), hh = big ? 6.4 : 3.5;
    const y = baseY(x, z, w, d), wall = pick(HOUSE), roofC = pick(TILES);
    solid.box(x, y - 3, z, w, hh + 3, d, wall);
    solid.gable(x, y + hh, z, w + 0.9, big ? 2.8 : 2.5, d + 0.9, roofC, { end: wall });
    solid.box(x + w * 0.27, y + hh, z - d * 0.1, 0.9, 3, 0.9, "#9a5b45");
    solid.box(x - w * 0.18, y, z + d / 2, 1.2, 2.1, 0.14, "#7a4a2b");
    for (const sx of [0.22, -0.34]) solid.box(x + w * sx + 0.6, y + 1.2, z + d / 2, 1.5, 1.2, 0.1, "#9ad1f5");
    for (const sx of [-0.25, 0.25]) solid.box(x + w * sx, y + 1.2, z - d / 2 - 0.1, 1.5, 1.2, 0.1, "#9ad1f5");
    if (big) for (const sx of [-0.3, 0, 0.3]) solid.box(x + w * sx, y + 4.2, z + d / 2, 1.5, 1.2, 0.1, "#9ad1f5");
    addBox(x, z, w, d, y - 3, y + hh + 2.4, "b");
    if (R() < 0.7) tree(x + rr(-1, 1) * 2 - w / 2 - 2.2, z + d / 2 + rr(1.5, 3), R() < 0.8 ? "round" : "pine", 0.8);
    if (R() < 0.45) { const hz = z + d / 2 + 4.6; if (isDry(x, hz)) solid.box(x, height(x, hz), hz, w + 3, 0.9, 0.7, "#4f9a4a"); }
    if (R() < 0.35) { const cx = x + w / 2 + 1.9, cz = z + 0.5; if (free(cx, cz, 2.4, 4.6, 0)) { buildVehicle(solid.at(cx, height(cx, cz), cz, R() < 0.5 ? 0 : Math.PI), pick(["hatch", "hatch", "pickup"]), pick(CARCOLS)); solid.at(); addBox(cx, cz, 2, 4.2, -5, height(cx, cz) + 1.5, "car"); } }
  }
  const CARCOLS = ["#ef4444", "#3b82f6", "#f59e0b", "#10b981", "#f8fafc", "#64748b", "#8b5cf6", "#fb7185", "#14b8a6", "#1f2937"];
  const SHOPC = ["#ef6f6c", "#f4a259", "#5b8e7d", "#8cb369", "#bc4b51", "#5fa8d3", "#f6bd60", "#c08497", "#84a59d"];
  const AWN = ["#ef4444", "#2563eb", "#10b981", "#f59e0b", "#ec4899", "#14b8a6"];
  function shop(x, z, w, d, fx, fz) {
    const h = rr(5.4, 8.6), y = baseY(x, z, w, d), col = pick(SHOPC);
    wallsA.box(x, y + 3.1, z, w, h - 3.1, d, col, { noTop: true, tile: 3, tileH: 3.1 });
    solid.box(x, y - 3, z, w, 6.1, d, "#f3ead8");
    solid.box(x, y + h, z, w + 0.5, 0.5, d + 0.5, pick(ROOFS));
    // shopfront glass, a striped awning and a sign on the side that faces the street
    const ac = pick(AWN), n = 4, span = (fx ? d : w) / n;
    for (let i = 0; i < n; i++) {
      const o = (i - (n - 1) / 2) * span, c = i % 2 ? "#ffffff" : ac;
      if (fx) solid.box(x + fx * (w / 2 + 1), y + 2.7, z + o, 2, 0.5, span, c, { sx: -fx * 0.2, tx: 0.8 });
      else solid.box(x + o, y + 2.7, z + fz * (d / 2 + 1), span, 0.5, 2, c, { sz: -fz * 0.2, tz: 0.8 });
    }
    if (fx) { solid.box(x + fx * (w / 2 + 0.06), y + 0.5, z, 0.12, 2, d * 0.7, "#2f3e55"); solid.box(x + fx * (w / 2 + 0.2), y + h - 1.5, z, 0.3, 1.2, d * 0.6, pick(AWN)); }
    else { solid.box(x, y + 0.5, z + fz * (d / 2 + 0.06), w * 0.7, 2, 0.12, "#2f3e55"); solid.box(x, y + h - 1.5, z + fz * (d / 2 + 0.2), w * 0.6, 1.2, 0.3, pick(AWN)); }
    if (R() < 0.5) roofBits(x, y + h + 0.5, z, w, d, 1);
    addBox(x, z, w, d, y - 3, y + h + 0.5, "b");
  }
  const SHED = ["#7f9bb3", "#b07d62", "#8fa68e", "#a3a3a3", "#c2a878"];
  function warehouse(x, z, w, d, col) {
    const y = baseY(x, z, w, d), h = rr(7, 9.5), c = col || pick(SHED);
    solid.box(x, y - 3, z, w, h + 3, d, c);
    solid.gable(x, y + h, z, w + 0.8, 2.6, d + 0.8, "#59606e", { end: c });
    const along = w >= d;
    for (const s of [-0.28, 0.28]) {
      if (along) solid.box(x + w * s, y, z + d / 2, 5, 4.6, 0.14, "#374151");
      else solid.box(x + w / 2, y, z + d * s, 0.14, 4.6, 5, "#374151");
    }
    addBox(x, z, w, d, y - 3, y + h + 2.6, "b");
    return y + h + 2.6;
  }
  const BOXC = ["#d9534f", "#2e86ab", "#f6ae2d", "#3a9d5d", "#e07a2f", "#7d5ba6", "#e8e8e8"];
  function containers(x, z, alongX, n) {
    for (let i = 0; i < n; i++) {
      const cx = alongX ? x : x + (i - (n - 1) / 2) * 3, cz = alongX ? z + (i - (n - 1) / 2) * 3 : z;
      if (!free(cx, cz, alongX ? 6.2 : 2.6, alongX ? 2.6 : 6.2, 0)) continue;
      const st = ri(1, 3), y = height(cx, cz);
      for (let k = 0; k < st; k++) solid.box(cx + rr(-0.15, 0.15), y + k * 2.6, cz, alongX ? 6.1 : 2.44, 2.6, alongX ? 2.44 : 6.1, pick(BOXC));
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
    flat.box(x, 0.02, z, 44, 0.02, 44, "#d8d2c4", { bottom: false });
    for (let i = -2; i <= 2; i++) { flat.box(x + i * 9, 0.045, z, 0.5, 0.01, 44, "#c4bcab"); flat.box(x, 0.045, z + i * 9, 44, 0.01, 0.5, "#c4bcab"); }
    solid.box(x, 0, z - 6, 9, 1.2, 9, "#cbbfa8");
    solid.box(x, 1.2, z - 6, 6.6, 27, 6.6, "#e2d3b4");
    solid.box(x, 28.2, z - 6, 7.6, 1, 7.6, "#b9a67f");
    solid.box(x, 29.2, z - 6, 6, 5, 6, "#efe3c8");
    for (const [fx, fz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      solid.box(x + fx * 3.05, 30, z - 6 + fz * 3.05, fx ? 0.16 : 3.6, 3.6, fz ? 0.16 : 3.6, "#fffdf5");
      solid.box(x + fx * 3.18, 31.7, z - 6 + fz * 3.18, fx ? 0.1 : 0.3, 1.5, fz ? 0.1 : 0.3, "#1e3a8a");
      solid.box(x + fx * 3.18 + (fz ? 0.5 : 0), 31.6, z - 6 + fz * 3.18 + (fx ? 0.5 : 0), fx ? 0.1 : 1.1, 0.3, fz ? 0.1 : 1.1, "#1e3a8a");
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
    solid.box(x, -3, z, 31, 8, 31, "#3b4658");
    wallsB.box(x, 5, z, 28, 55, 28, "#9fc2ea", { noTop: true, tile: 2.4, tileH: 3.2 });
    solid.box(x, 60, z, 28.6, 0.7, 28.6, "#59606e");
    wallsB.box(x, 60.7, z, 20, 32, 20, "#bcd7f5", { noTop: true, tile: 2.4, tileH: 3.2 });
    solid.box(x, 92.7, z, 20.6, 0.7, 20.6, "#59606e");
    wallsB.box(x, 93.4, z, 12, 16, 12, "#d6e4f0", { noTop: true, tile: 2.4, tileH: 3.2 });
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
    solid.box(x, y - 3, z, w, 8.2, d, "#2563eb");
    solid.box(x, y + 5.2, z, w + 0.6, 0.6, d + 0.6, "#1e3a8a");
    if (fx) { solid.box(x + fx * (w / 2 + 0.05), y, z, 0.12, 3.8, 8, "#dbeafe"); for (let i = 1; i < 4; i++) solid.box(x + fx * (w / 2 + 0.1), y + i * 0.95, z, 0.14, 0.1, 8, "#93c5fd"); solid.box(x + fx * (w / 2 + 0.1), y + 4.1, z, 0.2, 0.9, 6, "#fde047"); }
    else { solid.box(x, y, z + fz * (d / 2 + 0.05), 8, 3.8, 0.12, "#dbeafe"); for (let i = 1; i < 4; i++) solid.box(x, y + i * 0.95, z + fz * (d / 2 + 0.1), 8, 0.1, 0.14, "#93c5fd"); solid.box(x, y + 4.1, z + fz * (d / 2 + 0.1), 6, 0.9, 0.2, "#fde047"); }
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
    wallsA.box(x, 3.2, z, 15, 4, 10, "#2a9d8f", { noTop: true, tile: 3, tileH: 4 });
    solid.box(x, -3, z, 15, 6.2, 10, "#f3ead8"); solid.box(x, 7.2, z, 15.6, 0.5, 10.6, "#59606e");
    solid.box(x, 0.5, z - 5.06, 10, 2.2, 0.12, "#2f3e55");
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
    flat.box(x, 0.03, z, 7.2, 0.02, 30, "#6b7280");
    prop("wash", "Car Wash", 3500, 95, x, z, 8.4, "Every car in town needs a rinse.");
  }
  // Harbor warehouse
  reserve(-210, 150, 40, 24);
  {
    const top = warehouse(-210, 150, 36, 20, "#2e86ab");
    solid.box(-210, top - 1.2, 160.3, 14, 2.2, 0.4, "#fde047");
    prop("depot", "Harbor Warehouse", 8000, 200, -210, 150, top + 2, "Everything the island buys passes through here.");
  }
  // Hilltop hotel
  reserve(150, -150, 34, 26);
  {
    const x = 150, z = -150, y = baseY(x, z, 30, 18);
    solid.box(x, y - 4, z, 31, 7.4, 19, "#e9e2d3");
    wallsB.box(x, y + 3.4, z, 30, 16, 18, "#f6efe2", { noTop: true, tile: 2.4, tileH: 3.2 });
    solid.box(x, y + 19.4, z, 31, 0.7, 19, "#b4533c");
    wallsB.box(x - 6, y + 20.1, z, 14, 9.6, 14, "#f6efe2", { noTop: true, tile: 2.4, tileH: 3.2 });
    solid.box(x - 6, y + 29.7, z, 14.8, 0.6, 14.8, "#b4533c");
    solid.box(x + 9, y + 20.1, z, 8, 0.5, 10, "#fffdf5", { top: "#4fc3f7" });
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
    wallsA.box(150, 0, 20, 46, 9.6, 12, brick, { noTop: true, tile: 3, tileH: 3.2 });
    wallsA.box(131, 0, 36, 10, 9.6, 20, brick, { noTop: true, tile: 3, tileH: 3.2 });
    wallsA.box(169, 0, 36, 10, 9.6, 20, brick, { noTop: true, tile: 3, tileH: 3.2 });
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
      wallsA.box(x, 0, z, 10, h, 10, col, { noTop: true, tile: 3.1, tileH: Math.max(2.6, h / Math.max(1, Math.round(h / 3.1))) });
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
  const roadPts = (e) => { const out = [], n = Math.max(1, Math.round(e.len / (e.bridge ? 4 : 6))); for (let i = 0; i <= n; i++) out.push([lerp(e.a.x, e.b.x, i / n), lerp(e.a.z, e.b.z, i / n)]); return out; };
  for (const e of edges) {
    const pts = roadPts(e), px = -e.dz, pz = e.dx;
    const strip = (half, lift, col, tex, trim) => {
      let v = 0;
      const P = (x, z, o) => [x + px * o, groundY(x + px * o, z + pz * o) + lift, z + pz * o];
      for (let i = 0; i < pts.length - 1; i++) {
        let [ax, az] = pts[i], [bx, bz] = pts[i + 1];
        if (i === 0) { ax += e.dx * trim; az += e.dz * trim; }
        if (i === pts.length - 2) { bx -= e.dx * trim; bz -= e.dz * trim; }
        const L = Math.hypot(bx - ax, bz - az);
        for (const [o0, o1, u0, u1] of [[half, 0, 0, 0.5], [0, -half, 0.5, 1]]) {
          const A0 = P(ax, az, o0), A1 = P(ax, az, o1), B0 = P(bx, bz, o0), B1 = P(bx, bz, o1);
          if (tex) {
            const k = rgb(col), n = [0, 1, 0];
            for (const [p, u, vv] of [[A0, u0, v], [B0, u0, v + L / 8], [B1, u1, v + L / 8], [A0, u0, v], [B1, u1, v + L / 8], [A1, u1, v]]) { road.p.push(...p); road.c.push(...k); road.n.push(...n); road.uv.push(u, vv); }
          } else flat.quad(A0, B0, B1, A1, col);
        }
        v += L / 8;
      }
    };
    strip(WALK_HALF, 0.05, e.bridge ? "#b9bec7" : "#cfd2d6", false, 0);
    strip(ROAD_HALF, 0.11, "#ffffff", true, e.diag ? 6 : 4.5);
    // crosswalks
    if (!e.diag && !e.bridge) for (const end of [0, 1]) {
      const n = end ? e.b : e.a, s = end ? -1 : 1;
      if (n.edges.length < 3) continue;
      for (let k = -3; k <= 3; k++) { const mx = n.x + e.dx * s * 6.6 + px * k * 1.15, mz = n.z + e.dz * s * 6.6 + pz * k * 1.15; flat.at(mx, groundY(mx, mz) + 0.16, mz, Math.atan2(e.dx, e.dz)).box(0, 0, 0, 0.6, 0.01, 2.2, "#f1f5f9"); }
      flat.at();
    }
    // lamps: two per block, on alternating sides
    if (!e.diag) for (const [t, s] of [[0.27, 1], [0.73, -1]]) {
      const lx = lerp(e.a.x, e.b.x, t) + px * s * 5.7, lz = lerp(e.a.z, e.b.z, t) + pz * s * 5.7;
      lamps.push({ x: lx, z: lz, y: groundY(lx, lz), h: Math.atan2(-px * s, -pz * s) });
    }
    // street trees on quiet blocks
    if (!e.diag && !e.bridge) { const d = district((e.a.x + e.b.x) / 2 + px, (e.a.z + e.b.z) / 2 + pz); if (d !== "harbor" && d !== "park") for (const [t, s] of [[0.5, 1], [0.5, -1]]) { const tx = lerp(e.a.x, e.b.x, t) + px * s * 8.4, tz = lerp(e.a.z, e.b.z, t) + pz * s * 8.4; if (free(tx, tz, 1, 1, 0.3) && R() < 0.7) tree(tx, tz, "round", 0.9); } }
  }
  // intersections follow the slope of the ground under them
  const patch = (x, z, half, lift, col, round) => {
    const N = 3, P = (i, j) => { let ox = (i / N * 2 - 1) * half, oz = (j / N * 2 - 1) * half; if (round) { const m = Math.max(Math.abs(ox), Math.abs(oz)), l = Math.hypot(ox, oz) || 1; ox *= m / l; oz *= m / l; } return [x + ox, groundY(x + ox, z + oz) + lift, z + oz]; };
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) flat.quad(P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), col);
  };
  for (const n of nodes) {
    if (!n.edges.length) continue;
    const diag = n.edges.some((e) => e.diag);
    patch(n.x, n.z, diag ? 9.6 : 6.5, 0.07, "#cfd2d6", diag);
    patch(n.x, n.z, diag ? 7.2 : 4.5, 0.13, "#3d4250", diag);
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

  // ----- terrain mesh -----
  {
    const X0 = -344, X1 = 344, Z0 = -276, Z1 = 276, S = 4, nx = (X1 - X0) / S, nz = (Z1 - Z0) / S;
    const pos = new Float32Array((nx + 1) * (nz + 1) * 3), col = new Float32Array((nx + 1) * (nz + 1) * 3), idx = [];
    const sand = rgb("#ecdcae"), deep = rgb("#8aa38f"), rock = rgb("#9c9a8c"), tmp = [0, 0, 0];
    let o = 0;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const x = X0 + i * S, z = Z0 + j * S, y = height(x, z), dry = dryness(x, z);
      pos[o] = x; pos[o + 1] = y; pos[o + 2] = z;
      let c;
      if (dry < 1) { const k = clamp(dry * 1.4, 0, 1); c = [lerp(deep[0], sand[0], k), lerp(deep[1], sand[1], k), lerp(deep[2], sand[2], k)]; }
      else {
        const g = rgb(DISTRICTS[district(x, z)].ground), n = 0.94 + 0.1 * (Math.sin(x * 0.31) * Math.cos(z * 0.27) * 0.5 + 0.5);
        const edge = clamp((islandD(x, z) + 16) / 9, 0, 1); // sandy rim near the sea
        const steep = clamp((Math.abs(height(x + 2, z) - height(x - 2, z)) + Math.abs(height(x, z + 2) - height(x, z - 2))) / 3.4 - 0.25, 0, 0.6);
        tmp[0] = g[0] * n; tmp[1] = g[1] * n; tmp[2] = g[2] * n;
        c = [0, 1, 2].map((q) => lerp(lerp(tmp[q], rock[q], steep), sand[q], edge));
      }
      col[o] = c[0]; col[o + 1] = c[1]; col[o + 2] = c[2];
      o += 3;
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
    m.receiveShadow = true;
    scene.add(m);
  }
  // water
  const waterMat = new THREE.MeshPhongMaterial({ color: "#2f9ee0", transparent: true, opacity: 0.82, shininess: 90, specular: "#bfe6ff" });
  {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), waterMat);
    w.rotation.x = -Math.PI / 2; w.position.y = WL;
    scene.add(w);
    const bed = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), new THREE.MeshBasicMaterial({ color: "#1c6ea4" }));
    bed.rotation.x = -Math.PI / 2; bed.position.y = -3.6;
    scene.add(bed);
  }

  // ----- materials and meshes -----
  const winA = canvasTex(64, 64, (c) => {
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, 64, 64);
    c.fillStyle = "rgba(0,0,0,0.06)"; for (let y = 0; y < 64; y += 8) c.fillRect(0, y, 64, 1);
    c.fillStyle = "#e6e2da"; c.fillRect(14, 12, 36, 40);
    c.fillStyle = "#2d3b55"; c.fillRect(17, 15, 30, 32);
    c.fillStyle = "#587ab0"; c.fillRect(17, 15, 30, 9);
    c.fillStyle = "#e6e2da"; c.fillRect(31, 15, 2, 32);
  });
  const winB = canvasTex(64, 64, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, "#8fb6e6"); g.addColorStop(1, "#4f79b3");
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    c.fillStyle = "rgba(255,255,255,0.28)"; c.beginPath(); c.moveTo(8, 60); c.lineTo(30, 4); c.lineTo(42, 4); c.lineTo(20, 60); c.fill();
    c.fillStyle = "#eef3f9"; c.fillRect(0, 0, 64, 4); c.fillRect(0, 0, 4, 64); c.fillRect(60, 0, 4, 64); c.fillRect(0, 60, 64, 4);
  });
  const glow = (rect, p) => canvasTex(256, 256, (c) => {
    c.fillStyle = "#000"; c.fillRect(0, 0, 256, 256);
    const r = math.rng(99);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if (r() < p) { c.fillStyle = r() < 0.7 ? "#ffd98a" : "#fff3d0"; c.fillRect(i * 32 + rect[0] / 2, j * 32 + rect[1] / 2, rect[2] / 2, rect[3] / 2); }
  });
  const glowA = glow([17, 15, 30, 32], 0.45), glowB = glow([5, 5, 54, 54], 0.3);
  glowA.repeat.set(1 / 8, 1 / 8); glowB.repeat.set(1 / 8, 1 / 8);
  const roadTex = canvasTex(64, 64, (c) => {
    c.fillStyle = "#3d4250"; c.fillRect(0, 0, 64, 64);
    c.fillStyle = "#f2c94c"; c.fillRect(31, 6, 2, 34);
    c.fillStyle = "rgba(255,255,255,0.75)"; c.fillRect(3, 0, 1.5, 64); c.fillRect(59.5, 0, 1.5, 64);
  }, { aniso: 8 });
  const matA = new THREE.MeshLambertMaterial({ map: winA, vertexColors: true, emissive: 0xffffff, emissiveMap: glowA, emissiveIntensity: 0 });
  const matB = new THREE.MeshLambertMaterial({ map: winB, vertexColors: true, emissive: 0xffffff, emissiveMap: glowB, emissiveIntensity: 0 });
  const matSolid = new THREE.MeshLambertMaterial({ vertexColors: true });
  const matFlat = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const matRoad = new THREE.MeshLambertMaterial({ map: roadTex, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  const add = (batch, mat, cast) => { const m = new THREE.Mesh(batch.build(), mat); m.castShadow = cast; m.receiveShadow = true; scene.add(m); return m; };
  world.stats = { solid: solid.count / 3, walls: (wallsA.count + wallsB.count) / 3, flat: flat.count / 3, road: road.count / 3, boxes: boxes.length };
  add(wallsA, matA, true); add(wallsB, matB, true); add(solid, matSolid, true); add(flat, matFlat, false); add(road, matRoad, false);

  // trees (instanced)
  {
    const o = new THREE.Object3D(), c = new THREE.Color();
    const kinds = {
      round: () => { const b = new Batch(); b.cyl(0, 0, 0, 0.28, 2.2, 5, "#7a5230", { r2: 0.2 }); b.ball(0, 3.3, 0, 1.9, "#5fae4d", 6, 4, 0.9); b.ball(0.9, 2.6, 0.5, 1.2, "#4f9a42", 5, 4); b.ball(-0.8, 2.7, -0.5, 1.25, "#6cbb57", 5, 4); return b.build(); },
      pine: () => { const b = new Batch(); b.cyl(0, 0, 0, 0.24, 1.4, 5, "#6b4a2b"); b.cyl(0, 1.2, 0, 1.9, 2.4, 7, "#2f7d4f", { r2: 0 }); b.cyl(0, 2.7, 0, 1.45, 2.1, 7, "#368a57", { r2: 0 }); b.cyl(0, 4.1, 0, 0.95, 1.8, 7, "#3f9862", { r2: 0 }); return b.build(); },
      palm: () => { const b = new Batch(); b.beam([0, 0, 0], [0.5, 2.4, 0], 0.36, "#9c7a4d"); b.beam([0.5, 2.4, 0], [0.7, 4.6, 0], 0.3, "#9c7a4d"); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; b.tri([0.7, 4.7, 0], [0.7 + Math.cos(a - 0.3) * 2.6, 3.9, Math.sin(a - 0.3) * 2.6], [0.7 + Math.cos(a + 0.3) * 2.6, 3.9, Math.sin(a + 0.3) * 2.6], "#4caf50"); b.tri([0.7, 4.7, 0], [0.7 + Math.cos(a + 0.3) * 2.6, 3.9, Math.sin(a + 0.3) * 2.6], [0.7 + Math.cos(a - 0.3) * 2.6, 3.9, Math.sin(a - 0.3) * 2.6], "#3d9443"); } return b.build(); },
    };
    world.stats.trees = 0;
    for (const k of Object.keys(trees)) {
      const list = trees[k];
      if (!list.length) continue;
      const m = new THREE.InstancedMesh(kinds[k](), new THREE.MeshLambertMaterial({ vertexColors: true }), list.length);
      list.forEach((t, i) => { o.position.set(t.x, t.y - 0.1, t.z); o.rotation.set(0, (i * 2.4) % 6.283, 0); o.scale.setScalar(t.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setRGB(t.c, t.c * (0.95 + (i % 5) * 0.03), t.c * 0.9)); });
      m.castShadow = true; m.receiveShadow = false;
      scene.add(m);
      world.stats.trees += list.length;
    }
    world.treeList = trees;
  }
  // street lamps (instanced) with glow bulbs and light pools for the evening
  let bulbMat, poolMat;
  {
    const b = new Batch(); b.cyl(0, 0, 0, 0.13, 5.2, 5, "#4b5563", { r2: 0.09 }); b.beam([0, 5.1, 0], [0, 5.3, 1.5], 0.14, "#4b5563"); b.box(0, 5.12, 1.5, 0.5, 0.16, 0.9, "#374151");
    const m = new THREE.InstancedMesh(b.build(), new THREE.MeshLambertMaterial({ vertexColors: true }), lamps.length);
    bulbMat = new THREE.MeshBasicMaterial({ color: "#fff1c2" });
    const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.26, 6, 4), bulbMat, lamps.length);
    poolMat = new THREE.MeshBasicMaterial({ color: "#ffd58a", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 });
    const pg = new THREE.CircleGeometry(5.5, 14); pg.rotateX(-Math.PI / 2);
    const pools = new THREE.InstancedMesh(pg, poolMat, lamps.length);
    const o = new THREE.Object3D();
    lamps.forEach((l, i) => {
      o.position.set(l.x, l.y, l.z); o.rotation.set(0, l.h, 0); o.scale.setScalar(1); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
      const bx = l.x + Math.sin(l.h) * 1.5, bz = l.z + Math.cos(l.h) * 1.5;
      o.position.set(bx, l.y + 5.02, bz); o.updateMatrix(); bulbs.setMatrixAt(i, o.matrix);
      o.position.set(bx, groundY(bx, bz) + 0.2, bz); o.rotation.set(0, 0, 0); o.updateMatrix(); pools.setMatrixAt(i, o.matrix);
    });
    scene.add(m, bulbs, pools);
    pools.visible = false;
    world.pools = pools;
    world.stats.lamps = lamps.length;
  }
  /** 0 = day, 1 = full evening: windows, lamps and light pools switch on. */
  world.setNight = (f) => {
    matA.emissiveIntensity = f * 1.25; matB.emissiveIntensity = f * 0.9;
    bulbMat.color.setRGB(0.25 + f * 1.2, 0.24 + f * 1.05, 0.2 + f * 0.6);
    poolMat.opacity = f * 0.16; world.pools.visible = f > 0.05;
    waterMat.color.set("#2f9ee0").lerp(_night, f * 0.7);
  };
  const _night = new THREE.Color("#22507e");

  // ----- minimap base -----
  world.MAP = { x0: -320, x1: 320, z0: -264, z1: 264 };
  world.drawMap = (ctx, W, H) => {
    const M = world.MAP, sx = W / (M.x1 - M.x0), sz = H / (M.z1 - M.z0), X = (x) => (x - M.x0) * sx, Z = (z) => (z - M.z0) * sz;
    ctx.fillStyle = "#4aa3df"; ctx.fillRect(0, 0, W, H);
    const step = 2;
    for (let py = 0; py < H; py += step) for (let px = 0; px < W; px += step) {
      const x = M.x0 + (px + step / 2) / sx, z = M.z0 + (py + step / 2) / sz, d = dryness(x, z);
      if (d < 0.55) continue;
      ctx.fillStyle = d < 1 ? "#ecdcae" : DISTRICTS[district(x, z)].map;
      ctx.fillRect(px, py, step, step);
    }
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
