// Bump Arena scenery: one themed backdrop per map. The sky, the far land and two nearer layers are painted once
// into offscreen canvases when a map loads, so a frame costs three image copies plus a few live shapes
// (clouds, drifting motes, the liquid below the arena). Drawing only: nothing in here touches the physics.
import { W, H } from "./sim.js";

const TAU = Math.PI * 2, M = 28, MIDY = 170, NEARY = 290, X0 = -M, XW = W + M * 2;
const hex = (c) => { if (c.length === 4) c = "#" + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
export const mix = (a, b, t) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
export const alpha = (c, a) => { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; };
const dk = (c, t = 0.22) => mix(c, "#1e1b4b", t), lt = (c, t = 0.3) => mix(c, "#ffffff", t);
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const rng = (seed) => { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
const fr = (v) => { const s = Math.sin(v) * 43758.5453; return s - Math.floor(s); };
const wrap = (v, n) => ((v % n) + n) % n;
const blob = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const tri = (c, x1, y1, x2, y2, x3, y3) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.fill(); };
const box = (c, x, y, w, h, r = 0) => {
  if (!r) return c.fillRect(x, y, w, h);
  r = Math.min(r, w / 2, h / 2);
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.fill();
};

// ---------- props: small silhouettes that sit on a ridge. (c, x, y at the ground, scale, color, rnd, theme, live) ----------
const P = {
  peak(c, x, y, k, col, rnd, th) {
    const w = 92 * k, h = (64 + rnd() * 40) * k;
    c.fillStyle = col; tri(c, x - w, y + 4, x, y - h, x + w, y + 4);
    c.fillStyle = dk(col, 0.12); tri(c, x, y - h, x + w, y + 4, x + w * 0.16, y + 4);
    c.fillStyle = lt(col, th.snow ? 0.85 : 0.32);
    c.beginPath(); c.moveTo(x, y - h); c.lineTo(x - w * 0.3, y - h * 0.7); c.lineTo(x - w * 0.13, y - h * 0.61); c.lineTo(x, y - h * 0.72); c.lineTo(x + w * 0.12, y - h * 0.6); c.lineTo(x + w * 0.3, y - h * 0.7); c.fill();
  },
  tree(c, x, y, k, col) {
    c.fillStyle = dk(col, 0.35); c.fillRect(x - 2.5 * k, y - 22 * k, 5 * k, 25 * k);
    c.fillStyle = dk(col, 0.06); blob(c, x - 9 * k, y - 26 * k, 11 * k); blob(c, x + 9 * k, y - 27 * k, 12 * k); blob(c, x, y - 36 * k, 14 * k);
    c.fillStyle = lt(col, 0.2); blob(c, x - 4 * k, y - 40 * k, 7 * k);
  },
  pine(c, x, y, k, col, rnd, th) {
    c.fillStyle = dk(col, 0.3); c.fillRect(x - 2 * k, y - 8 * k, 4 * k, 11 * k);
    for (let i = 0; i < 3; i++) {
      const w = (15 - i * 3.5) * k, yy = y - (6 + i * 13) * k;
      c.fillStyle = dk(col, i % 2 ? 0.02 : 0.12); tri(c, x - w, yy, x, yy - 20 * k, x + w, yy);
      if (th.snow) { c.fillStyle = "rgba(255,255,255,0.85)"; tri(c, x - w * 0.42, yy - 11.5 * k, x, yy - 20 * k, x + w * 0.42, yy - 11.5 * k); }
    }
  },
  palm(c, x, y, k, col) {
    const tx = x + 7 * k, ty = y - 40 * k;
    c.lineCap = "round"; c.strokeStyle = dk(col, 0.16); c.lineWidth = 3.2 * k; c.beginPath(); c.moveTo(x, y + 2); c.quadraticCurveTo(x - 4 * k, y - 22 * k, tx, ty); c.stroke();
    c.strokeStyle = col; c.lineWidth = 4.2 * k;
    for (const a of [-2.75, -2.1, -1.25, -0.5, 0.15]) { c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + Math.cos(a) * 16 * k, ty + Math.sin(a) * 16 * k - 6 * k, tx + Math.cos(a) * 26 * k, ty + Math.sin(a) * 20 * k + 8 * k); c.stroke(); }
  },
  cactus(c, x, y, k, col) {
    c.fillStyle = col; box(c, x - 5 * k, y - 34 * k, 10 * k, 37 * k, 5 * k);
    box(c, x - 15 * k, y - 26 * k, 7 * k, 15 * k, 3.5 * k); box(c, x - 15 * k, y - 15 * k, 12 * k, 6 * k, 3 * k);
    box(c, x + 8 * k, y - 31 * k, 7 * k, 16 * k, 3.5 * k); box(c, x + 3 * k, y - 20 * k, 12 * k, 6 * k, 3 * k);
    c.fillStyle = lt(col, 0.25); box(c, x - 3 * k, y - 31 * k, 2.5 * k, 26 * k, 1.2 * k);
  },
  bush(c, x, y, k, col) {
    c.fillStyle = col; blob(c, x - 9 * k, y - 3 * k, 8 * k); blob(c, x + 8 * k, y - 4 * k, 9 * k); blob(c, x, y - 9 * k, 10 * k);
    c.fillStyle = lt(col, 0.2); blob(c, x - 3 * k, y - 12 * k, 4.5 * k);
  },
  flower(c, x, y, k, col, rnd) {
    const h = (9 + rnd() * 10) * k, pc = ["#f9a8d4", "#fde047", "#ffffff", "#fca5a5", "#c4b5fd"][(rnd() * 5) | 0];
    c.strokeStyle = dk(col, 0.2); c.lineWidth = 1.6 * k; c.beginPath(); c.moveTo(x, y + 2); c.lineTo(x, y - h); c.stroke();
    c.fillStyle = pc; for (let i = 0; i < 5; i++) blob(c, x + Math.cos(i * 1.257) * 2.6 * k, y - h + Math.sin(i * 1.257) * 2.6 * k, 2.2 * k);
    c.fillStyle = "#fbbf24"; blob(c, x, y - h, 1.5 * k);
  },
  house(c, x, y, k, col, rnd, th) {
    const w = 26 * k, h = 18 * k;
    c.fillStyle = lt(col, 0.5); c.fillRect(x - w / 2, y - h, w, h + 4);
    c.fillStyle = mix(col, "#e11d48", 0.45); tri(c, x - w / 2 - 4 * k, y - h, x, y - h - 14 * k, x + w / 2 + 4 * k, y - h);
    c.fillStyle = th.lit; c.fillRect(x - 8 * k, y - h + 5 * k, 6 * k, 6 * k);
    c.fillStyle = dk(col, 0.3); c.fillRect(x + 2 * k, y - 10 * k, 6 * k, 12 * k);
  },
  mesa(c, x, y, k, col, rnd) {
    const w = (46 + rnd() * 40) * k, h = (40 + rnd() * 36) * k;
    c.fillStyle = col; c.beginPath(); c.moveTo(x - w - 14 * k, y + 4); c.lineTo(x - w * 0.82, y - h); c.lineTo(x + w * 0.82, y - h); c.lineTo(x + w + 14 * k, y + 4); c.fill();
    c.fillStyle = lt(col, 0.22); c.fillRect(x - w * 0.82, y - h, w * 1.64, 4 * k);
    c.fillStyle = dk(col, 0.08); for (let i = 1; i < 4; i++) c.fillRect(x - w * (0.82 + i * 0.045), y - h + (h * i) / 4, w * (1.64 + i * 0.09), 2.5 * k);
  },
  rock(c, x, y, k, col, rnd) {
    const w = (10 + rnd() * 12) * k, h = (8 + rnd() * 9) * k;
    c.fillStyle = col; c.beginPath(); c.moveTo(x - w, y + 4); c.lineTo(x - w * 0.7, y - h * 0.7); c.lineTo(x - w * 0.1, y - h); c.lineTo(x + w * 0.6, y - h * 0.75); c.lineTo(x + w, y + 4); c.fill();
    c.fillStyle = lt(col, 0.2); c.beginPath(); c.moveTo(x - w * 0.7, y - h * 0.7); c.lineTo(x - w * 0.1, y - h); c.lineTo(x - w * 0.2, y - h * 0.4); c.fill();
  },
  isle(c, x, y, k, col, rnd, th) {
    c.fillStyle = col; c.beginPath(); c.ellipse(x, y + 2, 46 * k, 15 * k, 0, Math.PI, 0); c.fill();
    P.palm(c, x - 8 * k, y - 11 * k, k * 0.6, dk(col, 0.1)); if (rnd() < 0.6) P.palm(c, x + 15 * k, y - 8 * k, k * 0.45, dk(col, 0.1));
  },
  lighthouse(c, x, y, k, col) {
    c.fillStyle = col; c.beginPath(); c.ellipse(x, y + 2, 34 * k, 10 * k, 0, Math.PI, 0); c.fill();
    c.fillStyle = "rgba(255,247,194,0.3)"; tri(c, x, y - 49 * k, x + 170 * k, y - 76 * k, x + 170 * k, y - 28 * k);
    c.fillStyle = "#ffffff"; c.beginPath(); c.moveTo(x - 7 * k, y - 6 * k); c.lineTo(x - 5 * k, y - 46 * k); c.lineTo(x + 5 * k, y - 46 * k); c.lineTo(x + 7 * k, y - 6 * k); c.fill();
    c.fillStyle = "#fb7185"; c.fillRect(x - 6.3 * k, y - 22 * k, 12.6 * k, 6 * k); c.fillRect(x - 5.5 * k, y - 38 * k, 11 * k, 6 * k);
    c.fillStyle = dk(col, 0.35); c.fillRect(x - 6.5 * k, y - 52 * k, 13 * k, 6 * k); tri(c, x - 7 * k, y - 52 * k, x, y - 60 * k, x + 7 * k, y - 52 * k);
  },
  boat(c, x, y, k, col, rnd) {
    const s = rnd() < 0.5 ? 1 : -1;
    c.fillStyle = dk(col, 0.3); c.beginPath(); c.moveTo(x - 14 * k, y - 5 * k); c.lineTo(x + 14 * k, y - 5 * k); c.lineTo(x + 10 * k, y + 2); c.lineTo(x - 10 * k, y + 2); c.fill();
    c.fillStyle = "#ffffff"; tri(c, x + s * k, y - 7 * k, x + s * k, y - 32 * k, x + s * 14 * k, y - 7 * k);
    c.fillStyle = lt(col, 0.62); tri(c, x - s * k, y - 7 * k, x - s * k, y - 24 * k, x - s * 9 * k, y - 7 * k);
  },
  dish(c, x, y, k, col) {
    c.fillStyle = dk(col, 0.15); tri(c, x - 8 * k, y + 3, x, y - 24 * k, x + 8 * k, y + 3);
    c.save(); c.translate(x, y - 27 * k); c.rotate(-0.6);
    c.fillStyle = dk(col, 0.04); c.beginPath(); c.arc(0, 0, 20 * k, 0, Math.PI); c.fill();
    c.fillStyle = lt(col, 0.5); c.beginPath(); c.ellipse(0, 0, 20 * k, 6 * k, 0, 0, TAU); c.fill();
    c.strokeStyle = dk(col, 0.3); c.lineWidth = 1.6 * k; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -16 * k); c.stroke(); c.fillStyle = dk(col, 0.3); blob(c, 0, -16 * k, 2.4 * k);
    c.restore();
  },
  igloo(c, x, y, k, col) {
    c.fillStyle = "#ffffff"; c.beginPath(); c.arc(x, y + 3, 20 * k, Math.PI, 0); c.fill();
    c.strokeStyle = "rgba(127,169,214,0.55)"; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y + 3, 13 * k, Math.PI, 0); c.moveTo(x - 20 * k, y - 6 * k); c.lineTo(x + 20 * k, y - 6 * k); c.stroke();
    c.fillStyle = dk(col, 0.4); c.beginPath(); c.arc(x + 4 * k, y + 3, 7 * k, Math.PI, 0); c.fill();
  },
  crystal(c, x, y, k, col, rnd) {
    for (const [dx, h, w] of [[-7, 18, 5], [0, 28, 6.5], [8, 15, 4.5]]) {
      const hh = h * k * (0.8 + rnd() * 0.5);
      c.fillStyle = lt(col, 0.4); tri(c, x + (dx - w) * k, y + 3, x + dx * k, y - hh, x + (dx + w) * k, y + 3);
      c.fillStyle = dk(col, 0.1); tri(c, x + dx * k, y - hh, x + (dx + w) * k, y + 3, x + dx * k, y + 3);
    }
  },
  stack(c, x, y, k, col, rnd) {
    // a weathered sea rock: wide foot, a waist, a leaning rounded head with a little green on top
    const w = (15 + rnd() * 14) * k, h = (26 + rnd() * 62) * k, lean = (rnd() - 0.5) * 16 * k, waist = 0.5 + rnd() * 0.3, top = y - h;
    const shape = () => { c.beginPath(); c.moveTo(x - w * 1.5, y + 3); c.quadraticCurveTo(x - w * waist, y - h * 0.3, x - w * 0.9 + lean * 0.6, y - h * 0.62); c.quadraticCurveTo(x - w + lean, top - 2 * k, x + lean, top - 6 * k); c.quadraticCurveTo(x + w * 1.05 + lean, top, x + w * 0.8 + lean * 0.6, y - h * 0.55); c.quadraticCurveTo(x + w * waist, y - h * 0.25, x + w * 1.6, y + 3); c.closePath(); };
    c.fillStyle = col; shape(); c.fill();
    c.save(); shape(); c.clip();
    c.fillStyle = lt(col, 0.16); c.beginPath(); c.ellipse(x - w * 0.5 + lean, y - h * 0.6, w * 0.55, h * 0.5, 0, 0, 6.3); c.fill();
    c.fillStyle = dk(col, 0.07); for (let i = 1; i < 4; i++) c.fillRect(x - w * 2, y - (h * i) / 4.3 + rnd() * 4 * k, w * 4, 2 * k);
    c.restore();
    c.fillStyle = mix(col, "#8fd08a", 0.5); blob(c, x + lean - w * 0.2, top - 4 * k, w * 0.42); blob(c, x + lean + w * 0.3, top - 2.5 * k, w * 0.32);
  },
  mill(c, x, y, k, col, rnd, th, live) {
    c.fillStyle = lt(col, 0.12); c.beginPath(); c.moveTo(x - 9 * k, y + 3); c.lineTo(x - 5 * k, y - 40 * k); c.lineTo(x + 5 * k, y - 40 * k); c.lineTo(x + 9 * k, y + 3); c.fill();
    c.fillStyle = dk(col, 0.25); c.beginPath(); c.arc(x, y - 40 * k, 6 * k, Math.PI, 0); c.fill();
    live?.push({ x, y: y - 41 * k, r: 27 * k, col: "#ffffff", sp: 0.5 + rnd() * 0.4 });
  },
  bale(c, x, y, k) {
    c.fillStyle = "#efd58a"; blob(c, x, y - 5 * k, 8 * k);
    c.strokeStyle = "#d3ab52"; c.lineWidth = 1.4 * k; c.beginPath(); c.arc(x, y - 5 * k, 4.5 * k, 0, 5); c.stroke();
  },
  wheat(c, x, y, k, col, rnd) {
    c.strokeStyle = lt(col, 0.12); c.lineWidth = 1.8 * k;
    for (let i = -2; i <= 2; i++) { const h = (12 + rnd() * 10) * k, lean = i * 2.2 * k + (rnd() - 0.5) * 4; c.beginPath(); c.moveTo(x + i * 3 * k, y + 2); c.quadraticCurveTo(x + i * 3 * k, y - h * 0.6, x + i * 3 * k + lean, y - h); c.stroke(); }
  },
  fence(c, x, y, k, col) {
    c.fillStyle = lt(col, 0.55);
    for (let i = -1; i <= 1; i++) c.fillRect(x + i * 14 * k - 1.5 * k, y - 12 * k, 3 * k, 15 * k);
    c.fillRect(x - 20 * k, y - 10 * k, 40 * k, 2 * k); c.fillRect(x - 20 * k, y - 5 * k, 40 * k, 2 * k);
  },
  tower(c, x, y, k, col, rnd, th) {
    const w = (20 + rnd() * 22) * k, h = (36 + rnd() * 84) * k;
    c.fillStyle = col; c.fillRect(x - w / 2, y - h, w, h + 4);
    c.fillStyle = dk(col, 0.1); c.fillRect(x + w * 0.2, y - h, w * 0.3, h + 4);
    if (rnd() < 0.4) { c.fillStyle = col; c.fillRect(x - w * 0.25, y - h - 8 * k, w * 0.5, 8 * k); c.fillRect(x - 1, y - h - 20 * k, 2, 12 * k); }
    c.fillStyle = alpha(th.lit, 0.85);
    for (let yy = y - h + 6 * k; yy < y - 8; yy += 9 * k) for (let xx = x - w / 2 + 4 * k; xx < x + w / 2 - 5 * k; xx += 7 * k) if (rnd() < 0.55) c.fillRect(xx, yy, 3.4 * k, 4.4 * k);
  },
  lamp(c, x, y, k, col, rnd, th) {
    c.fillStyle = dk(col, 0.25); c.fillRect(x - 1.5 * k, y - 34 * k, 3 * k, 37 * k);
    const g = c.createRadialGradient(x, y - 36 * k, 0, x, y - 36 * k, 22 * k); g.addColorStop(0, alpha(th.lit, 0.8)); g.addColorStop(1, alpha(th.lit, 0));
    c.fillStyle = g; blob(c, x, y - 36 * k, 22 * k); c.fillStyle = "#ffffff"; blob(c, x, y - 36 * k, 4 * k);
  },
  column(c, x, y, k, col, rnd) {
    const h = (26 + rnd() * 34) * k, w = 9 * k;
    c.fillStyle = lt(col, 0.3); c.fillRect(x - w / 2, y - h, w, h + 3);
    c.fillStyle = dk(col, 0.06); c.fillRect(x + w * 0.15, y - h, w * 0.35, h + 3);
    c.fillStyle = lt(col, 0.42); if (rnd() < 0.6) c.fillRect(x - w * 0.8, y - h - 4 * k, w * 1.6, 4 * k); c.fillRect(x - w * 0.8, y - 3 * k, w * 1.6, 6 * k);
  },
  arch(c, x, y, k, col) {
    c.fillStyle = lt(col, 0.3); c.fillRect(x - 24 * k, y - 44 * k, 9 * k, 47 * k); c.fillRect(x + 15 * k, y - 44 * k, 9 * k, 47 * k); c.fillRect(x - 28 * k, y - 52 * k, 56 * k, 9 * k);
    c.fillStyle = dk(col, 0.06); c.fillRect(x - 28 * k, y - 45 * k, 56 * k, 2 * k);
  },
  volcano(c, x, y, k, col) {
    const w = 120 * k, h = 96 * k;
    c.fillStyle = "rgba(255,196,160,0.55)"; for (let i = 0; i < 5; i++) blob(c, x + (i - 2) * 9 * k + i * i * 3 * k, y - h - (14 + i * 15) * k, (12 + i * 4) * k);
    const g = c.createRadialGradient(x, y - h, 0, x, y - h, 50 * k); g.addColorStop(0, "rgba(253,224,71,0.85)"); g.addColorStop(1, "rgba(251,146,60,0)"); c.fillStyle = g; blob(c, x, y - h, 50 * k);
    c.fillStyle = col; c.beginPath(); c.moveTo(x - w, y + 4); c.quadraticCurveTo(x - w * 0.35, y - h * 0.5, x - 18 * k, y - h); c.lineTo(x + 18 * k, y - h); c.quadraticCurveTo(x + w * 0.35, y - h * 0.5, x + w, y + 4); c.fill();
    c.fillStyle = "#fdba74"; c.beginPath(); c.moveTo(x - 18 * k, y - h); c.lineTo(x + 18 * k, y - h); c.lineTo(x + 10 * k, y - h + 30 * k); c.lineTo(x + 3 * k, y - h + 12 * k); c.lineTo(x - 6 * k, y - h + 44 * k); c.lineTo(x - 11 * k, y - h + 10 * k); c.fill();
  },
  spire(c, x, y, k, col, rnd) {
    const w = (9 + rnd() * 9) * k, h = (24 + rnd() * 40) * k, lean = (rnd() - 0.5) * 12 * k;
    c.fillStyle = col; tri(c, x - w, y + 4, x + lean, y - h, x + w, y + 4);
    c.fillStyle = dk(col, 0.14); tri(c, x + lean, y - h, x + w, y + 4, x + w * 0.1, y + 4);
  },
  tank(c, x, y, k, col) {
    c.fillStyle = dk(col, 0.2); c.fillRect(x - 9 * k, y - 16 * k, 2 * k, 19 * k); c.fillRect(x + 7 * k, y - 16 * k, 2 * k, 19 * k);
    c.fillStyle = col; box(c, x - 12 * k, y - 36 * k, 24 * k, 22 * k, 4 * k);
    c.fillStyle = lt(col, 0.25); c.fillRect(x - 12 * k, y - 29 * k, 24 * k, 2.5 * k); tri(c, x - 12 * k, y - 35 * k, x, y - 44 * k, x + 12 * k, y - 35 * k);
  },
  antenna(c, x, y, k, col) {
    c.strokeStyle = dk(col, 0.2); c.lineWidth = 1.8 * k;
    c.beginPath(); c.moveTo(x, y + 2); c.lineTo(x, y - 34 * k); c.moveTo(x - 7 * k, y - 22 * k); c.lineTo(x + 7 * k, y - 22 * k); c.moveTo(x - 4.5 * k, y - 28 * k); c.lineTo(x + 4.5 * k, y - 28 * k); c.stroke();
    c.fillStyle = "#fb7185"; blob(c, x, y - 35 * k, 2 * k);
  },
  shroom(c, x, y, k, col, rnd) {
    const h = (20 + rnd() * 26) * k, w = (16 + rnd() * 8) * k;
    c.fillStyle = lt(col, 0.65); box(c, x - 4 * k, y - h, 8 * k, h + 3, 3 * k);
    c.fillStyle = col; c.beginPath(); c.ellipse(x, y - h, w, w * 0.72, 0, Math.PI, 0); c.fill();
    c.fillStyle = lt(col, 0.6); blob(c, x - w * 0.4, y - h - w * 0.3, w * 0.14); blob(c, x + w * 0.25, y - h - w * 0.42, w * 0.1); blob(c, x + w * 0.52, y - h - w * 0.16, w * 0.08);
  },
  chimney(c, x, y, k, col, rnd) {
    const h = (56 + rnd() * 40) * k;
    c.fillStyle = "rgba(255,255,255,0.45)"; for (let i = 0; i < 4; i++) blob(c, x + (8 + i * 12) * k, y - h - (8 + i * 9) * k, (7 + i * 3.5) * k);
    c.fillStyle = col; c.beginPath(); c.moveTo(x - 8 * k, y + 3); c.lineTo(x - 5.5 * k, y - h); c.lineTo(x + 5.5 * k, y - h); c.lineTo(x + 8 * k, y + 3); c.fill();
    c.fillStyle = lt(col, 0.35); c.fillRect(x - 5.8 * k, y - h + 5 * k, 11.6 * k, 4 * k); c.fillRect(x - 6.2 * k, y - h + 14 * k, 12.4 * k, 4 * k);
  },
  crane(c, x, y, k, col) {
    c.strokeStyle = col; c.lineWidth = 3 * k;
    c.beginPath(); c.moveTo(x, y + 2); c.lineTo(x, y - 70 * k); c.moveTo(x - 16 * k, y - 62 * k); c.lineTo(x + 46 * k, y - 62 * k); c.moveTo(x, y - 74 * k); c.lineTo(x + 40 * k, y - 62 * k); c.moveTo(x, y - 74 * k); c.lineTo(x - 14 * k, y - 62 * k); c.stroke();
    c.lineWidth = 1.2 * k; c.beginPath(); c.moveTo(x + 38 * k, y - 62 * k); c.lineTo(x + 38 * k, y - 40 * k); c.stroke();
    c.fillStyle = dk(col, 0.2); c.fillRect(x + 34 * k, y - 42 * k, 8 * k, 6 * k); c.fillRect(x - 18 * k, y - 66 * k, 8 * k, 8 * k);
  },
  gear(c, x, y, k, col, rnd) {
    const r = (14 + rnd() * 10) * k;
    c.fillStyle = col; c.beginPath();
    for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU, q = i % 2 ? r : r * 1.22; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); c.lineTo(x + Math.cos(a + 0.16) * q, y + Math.sin(a + 0.16) * q); }
    c.fill(); c.fillStyle = dk(col, 0.25); blob(c, x, y, r * 0.38);
  },
  pylon(c, x, y, k, col) {
    c.strokeStyle = col; c.lineWidth = 2 * k; c.beginPath();
    c.moveTo(x - 10 * k, y + 2); c.lineTo(x - 2 * k, y - 62 * k); c.lineTo(x + 2 * k, y - 62 * k); c.lineTo(x + 10 * k, y + 2);
    for (let i = 0; i < 4; i++) { const a = y - i * 15 * k, w1 = (10 - i * 2) * k, w2 = (8 - i * 2) * k; c.moveTo(x - w1, a); c.lineTo(x + w2, a - 15 * k); c.moveTo(x + w1, a); c.lineTo(x - w2, a - 15 * k); }
    c.moveTo(x - 17 * k, y - 46 * k); c.lineTo(x + 17 * k, y - 46 * k); c.moveTo(x - 13 * k, y - 56 * k); c.lineTo(x + 13 * k, y - 56 * k); c.stroke();
    c.lineWidth = 1; c.strokeStyle = alpha(col, 0.75);
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * 17 * k, y - 46 * k); c.quadraticCurveTo(x + s * 130, y - 46 * k + 36, x + s * 260, y - 46 * k + 6); c.stroke(); }
  },
  pagoda(c, x, y, k, col) {
    for (let i = 0; i < 3; i++) {
      const w = (22 - i * 5) * k, yy = y - i * 17 * k;
      c.fillStyle = lt(col, 0.45); c.fillRect(x - w * 0.6, yy - 12 * k, w * 1.2, 15 * k);
      c.fillStyle = mix(col, "#e11d48", 0.5); c.beginPath(); c.moveTo(x - w - 5 * k, yy - 10 * k); c.quadraticCurveTo(x - w * 0.5, yy - 13 * k, x - w * 0.4, yy - 19 * k); c.lineTo(x + w * 0.4, yy - 19 * k); c.quadraticCurveTo(x + w * 0.5, yy - 13 * k, x + w + 5 * k, yy - 10 * k); c.fill();
    }
    c.fillRect(x - 1, y - 63 * k, 2, 11 * k);
  },
  bamboo(c, x, y, k, col, rnd) {
    const h = (34 + rnd() * 40) * k;
    c.strokeStyle = col; c.lineWidth = 3.2 * k; c.beginPath(); c.moveTo(x, y + 2); c.lineTo(x + 3 * k, y - h); c.stroke();
    c.strokeStyle = lt(col, 0.35); c.lineWidth = 1; for (let yy = y - 10 * k; yy > y - h; yy -= 11 * k) { c.beginPath(); c.moveTo(x - 2 * k, yy); c.lineTo(x + 3.5 * k, yy); c.stroke(); }
    c.fillStyle = lt(col, 0.12); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + 3 * k + s * 7 * k, y - h + 5 * k, 8 * k, 2.6 * k, s * 0.5, 0, TAU); c.fill(); }
  },
  ferris(c, x, y, k, col, rnd, th) {
    const r = 42 * k, cy = y - r - 12 * k;
    c.strokeStyle = lt(col, 0.4); c.lineWidth = 2.5 * k; c.beginPath(); c.moveTo(x - 16 * k, y + 2); c.lineTo(x, cy); c.lineTo(x + 16 * k, y + 2); c.stroke();
    c.beginPath(); c.arc(x, cy, r, 0, TAU); c.stroke();
    c.lineWidth = 1.2 * k; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; c.moveTo(x, cy); c.lineTo(x + Math.cos(a) * r, cy + Math.sin(a) * r); } c.stroke();
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; c.fillStyle = mix(["#fde047", "#7dd3fc", "#ffffff", "#86efac"][i % 4], th.haze, 0.25); box(c, x + Math.cos(a) * r - 4 * k, cy + Math.sin(a) * r, 8 * k, 7 * k, 2 * k); }
  },
  tent(c, x, y, k, col, rnd, th) {
    const w = (20 + rnd() * 10) * k, h = (26 + rnd() * 10) * k, a = mix(["#fb7185", "#60a5fa", "#fbbf24", "#a78bfa"][(rnd() * 4) | 0], th.haze, 0.3);
    c.fillStyle = lt(col, 0.8); tri(c, x - w, y + 3, x, y - h, x + w, y + 3);
    c.fillStyle = a; for (const s of [-0.75, -0.25, 0.25, 0.75]) tri(c, x + s * w - w * 0.125, y + 3, x, y - h, x + s * w + w * 0.125, y + 3);
    c.strokeStyle = dk(col, 0.3); c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x, y - h - 9 * k); c.stroke();
    c.fillStyle = a; tri(c, x, y - h - 9 * k, x + 8 * k, y - h - 6.5 * k, x, y - h - 4 * k);
  },
  balloon(c, x, y, k, col) {
    c.strokeStyle = dk(col, 0.35); c.lineWidth = 0.9; c.beginPath(); c.moveTo(x - 8 * k, y + 12 * k); c.lineTo(x - 3 * k, y + 21 * k); c.moveTo(x + 8 * k, y + 12 * k); c.lineTo(x + 3 * k, y + 21 * k); c.stroke();
    c.fillStyle = col; c.beginPath(); c.ellipse(x, y, 13 * k, 16 * k, 0, 0, TAU); c.fill();
    c.fillStyle = lt(col, 0.45); c.beginPath(); c.ellipse(x - 4 * k, y - 1 * k, 4 * k, 13 * k, 0.12, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x + 6 * k, y, 2.5 * k, 12 * k, -0.15, 0, TAU); c.fill();
    c.fillStyle = dk(col, 0.4); box(c, x - 3.5 * k, y + 20 * k, 7 * k, 5.5 * k, 1.5 * k);
  },
  planet(c, x, y, r, col, rnd, th) {
    const g = c.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, lt(col, 0.6)); g.addColorStop(0.6, col); g.addColorStop(1, mix(col, th.deep, 0.65));
    c.fillStyle = g; blob(c, x, y, r);
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.fillStyle = "rgba(255,255,255,0.18)"; c.fillRect(x - r, y - r * 0.4, r * 2, r * 0.18); c.fillRect(x - r, y + r * 0.15, r * 2, r * 0.26); c.restore();
    if (r > 30) { c.strokeStyle = alpha(lt(col, 0.6), 0.85); c.lineWidth = r * 0.13; c.beginPath(); c.ellipse(x, y, r * 1.75, r * 0.42, -0.35, -0.22, Math.PI + 0.22); c.stroke(); }
  },
};

// ---------- themes: one per map, keyed by its name. deep = top of the sky; the map's own sky colors fill the rest. ----------
const L = (y, amp, col, props = [], o) => ({ y, amp, col, props, ...o });
const THEMES = {
  "Home Slab": { deep: "#5eb0ff", sun: [796, 104, 44, "#fff1a8"],
    far: [L(326, 10, "#a9b8ee", [["peak", 5, 1.5]]), L(362, 24, "#9ad6b8", [["tree", 10, 0.6]])],
    mid: L(428, 24, "#74d08c", [["tree", 6, 1.1], ["house", 2, 1.1]]), near: L(486, 14, "#4dba78", [["bush", 7, 1], ["flower", 12, 1]]),
    liq: ["water", "#9bdcff", "#3db3f5", "#0a6fc0", "#f2fbff"], mote: "pollen", post: ["#d5dcee", "#98a6c9"], dust: "#f6ead2" },
  "Tilt Board": { deep: "#4fcaa8", sun: [168, 96, 40, "#fff6b8"], skyP: [["balloon", 700, 118, 1.5, "#fb8a9c"], ["balloon", 806, 196, 1, "#fbc65a"], ["balloon", 318, 74, 0.8, "#b39df8"]],
    far: [L(340, 36, "#8fd3a6", [["tree", 13, 0.7]])],
    mid: L(424, 28, "#7bd07c", [["tree", 7, 1.25], ["fence", 3, 1]]), near: L(486, 14, "#55b968", [["flower", 14, 1.1], ["bush", 5, 1]]),
    liq: ["water", "#a7f3e4", "#2fcfbc", "#0d8a80", "#f0fffb"], mote: "leaf", moteCol: "#7fc563", post: ["#e3c39c", "#b08a62"], dust: "#f3e6c4" },
  "Twin Pills": { deep: "#ff9060", sun: [480, 262, 74, "#fff0b0"], cloud: ["#fff5ea", "#ffc9a4", 4],
    far: [L(352, 8, "#eba680", [["mesa", 5, 1.5]])],
    mid: L(430, 12, "#e79160", [["mesa", 3, 0.9], ["cactus", 6, 1, "#7dbb8a"]]), near: L(488, 12, "#d87a45", [["cactus", 5, 1.5, "#5fa877"], ["rock", 6, 1.1]]),
    liq: ["water", "#b3f5fb", "#2ccfe6", "#0b7f98", "#effeff"], mote: "dust", post: ["#ecc4a2", "#bd8a66"], dust: "#f7d9b5" },
  "Ferry Lanes": { deep: "#7d74f0", sun: [196, 150, 40, "#fff0d6"],
    far: [L(350, 0, "#9aa8f0", [["isle", 4, 1.2], ["lighthouse", 1, 1.4]], { glint: 1 })],
    mid: L(424, 0, "#8496ec", [["boat", 4, 1.3]], { glint: 1 }), near: L(490, 5, "#6f80dc", [["rock", 7, 1.2]]),
    liq: ["water", "#cfc6ff", "#8a8cf7", "#3f36c4", "#f6f4ff"], mote: "bird", post: ["#cfc9ee", "#9b93cf"], dust: "#ece8ff" },
  "The Dish": { deep: "#2bbcbd", sun: [770, 96, 42, "#fbffc2"],
    far: [L(340, 40, "#86cdb6", [["dish", 3, 1.3], ["tree", 7, 0.6]])],
    mid: L(426, 26, "#62c690", [["palm", 7, 1.1]]), near: L(488, 14, "#41b079", [["palm", 3, 1.6], ["bush", 6, 1.1]]),
    liq: ["water", "#b4f5d8", "#3ad6a0", "#0b8a68", "#f0fff8"], mote: "firefly", post: ["#c4e3da", "#86baae"], dust: "#e6f5df" },
  "Frost Deck": { deep: "#5a9aec", sun: [806, 112, 36, "#ffffff"], snow: 1, cloud: ["#ffffff", "#c9defa", 6],
    far: [L(344, 12, "#a5c0ee", [["peak", 6, 1.7]])],
    mid: L(426, 24, "#d9e8fb", [["pine", 8, 1.1, "#7fb0a8"], ["igloo", 1, 1.2]]), near: L(488, 14, "#eef5ff", [["crystal", 7, 1.1, "#9dd0f5"], ["pine", 3, 1.5, "#6aa398"]]),
    liq: ["water", "#e3f4ff", "#7dc6f5", "#2c7cc2", "#ffffff"], floes: 1, mote: "snow", post: ["#dcefff", "#a3cdec"], dust: "#ffffff", rock: ["#f4f9ff", "#bccfe6", "#7d98bd", "#9fb4d2"] },
  "Two Stacks": { deep: "#ff78ac", sun: [480, 318, 66, "#fff3c4"], cloud: ["#fff1f6", "#ffbfd8", 5],
    far: [L(356, 0, "#f3a3c0", [["stack", 6, 1]], { glint: 1 })],
    mid: L(432, 0, "#ea8db4", [["stack", 3, 1.5], ["boat", 2, 0.9]], { glint: 1 }), near: L(492, 6, "#d673a4", [["rock", 8, 1.3]]),
    liq: ["water", "#e3dbff", "#a58bf9", "#5b2fd0", "#faf7ff"], mote: "bird", dust: "#efe6ff" },
  "Windmill": { deep: "#6090f0", sun: [150, 100, 42, "#fff3b0"],
    far: [L(340, 28, "#8fbccd", [["mill", 3, 1.3]])],
    mid: L(430, 20, "#a6d870", [["house", 2, 1.2], ["tree", 5, 1], ["bale", 6, 1]]), near: L(488, 12, "#e6c858", [["wheat", 26, 1], ["fence", 4, 1]]),
    liq: ["water", "#c3e8ff", "#5fa8f8", "#1c4fd0", "#f1f9ff"], mote: "leaf", moteCol: "#e6c858", post: ["#e0cfae", "#b09a74"], dust: "#f5ecc6" },
  "Bumper Hall": { deep: "#3a2596", night: 1, sun: [806, 96, 32, "#fff1fb"], lit: "#ffd0f2", cloud: ["#b9a4f0", "#7e63d0", 3], nebula: [[240, 150, 240, "#f472b6"], [700, 260, 280, "#38bdf8"]],
    far: [L(362, 0, "#8d72e6", [["tower", 17, 1]])],
    mid: L(442, 0, "#7252d6", [["tower", 10, 1.4]]), near: L(496, 0, "#5b3cbc", [["lamp", 7, 1]]),
    liq: ["goo", "#b3f5fb", "#2ccfe6", "#0b6f98", "#effeff"], mote: "firefly", moteCol: "#f9a8d4", post: ["#9a90e0", "#6a5fc0"], dust: "#e8dcff" },
  "Crumble Row": { deep: "#ffb854", sun: [764, 128, 50, "#fff7cf"], cloud: ["#fffaf0", "#ffd9a8", 4],
    far: [L(346, 28, "#ebbc8c", [["column", 7, 1], ["arch", 2, 1.2]])],
    mid: L(430, 18, "#dfa56e", [["column", 5, 1.6], ["bush", 5, 1, "#a9c26e"]]), near: L(488, 12, "#cd8c52", [["rock", 6, 1.3], ["column", 3, 1.9]]),
    liq: ["water", "#b4f5e0", "#30cdb8", "#0e7a70", "#f0fffa"], mote: "dust", post: ["#f0cfa2", "#c79e6a"], dust: "#f8dfb4" },
  "Spike Gap": { deep: "#d94a68", sun: [190, 104, 34, "#ffe9c2"], cloud: ["#ffe1d6", "#f0a39a", 4],
    far: [L(352, 14, "#cc7e90", [["volcano", 2, 1.4]])],
    mid: L(434, 24, "#aa5e78", [["spire", 10, 1]]), near: L(490, 12, "#7f4362", [["spire", 6, 1.5], ["rock", 5, 1.1]]),
    liq: ["lava", "#fde047", "#fb923c", "#d42a2a", "#fff7c2"], mote: "ember", post: ["#c2939e", "#8f6272"], dust: "#f3c9b5" },
  "Moonlets": { deep: "#160e4a", night: 1, sun: null, cloud: ["#ffffff", "#ffffff", 0], nebula: [[200, 120, 300, "#8b5cf6"], [760, 330, 320, "#ec4899"], [480, 260, 260, "#38bdf8"]],
    skyP: [["planet", 772, 118, 50, "#f9a8d4"], ["planet", 150, 206, 20, "#7dd3fc"], ["planet", 372, 84, 9, "#fde68a"]],
    far: [], mid: null, near: null,
    liq: ["mist", "#f0dcff", "#b57bf5", "#4a1aa8", "#ffffff"], mote: "star", dust: "#e9ddff" },
  "Rooftop": { deep: "#ff824a", sun: [690, 262, 62, "#fff1c2"], lit: "#fff0b8", cloud: ["#fff3e6", "#ffc0a0", 5],
    far: [L(352, 0, "#eda48e", [["tower", 19, 1]])],
    mid: L(438, 0, "#d2848a", [["tower", 11, 1.5], ["tank", 3, 1]]), near: L(496, 0, "#ab6382", [["antenna", 5, 1.2], ["tank", 2, 1.4]]),
    liq: ["mist", "#fff0e6", "#ffc6a8", "#e88672", "#ffffff"], mote: "bird", post: ["#f3cdb8", "#cf9580"], dust: "#ffe6d6" },
  "Spring Gap": { deep: "#38b9ec", sun: [802, 96, 40, "#fffbc9"],
    far: [L(342, 34, "#93d8c6", [["shroom", 5, 1.7]])],
    mid: L(428, 22, "#78d38d", [["shroom", 5, 1.2, "#f58ac0"], ["flower", 9, 1.3]]), near: L(488, 12, "#51bf70", [["wheat", 22, 0.9, "#3fae5f"], ["shroom", 3, 1, "#fb9a4b"]]),
    liq: ["water", "#bdeeff", "#49c0f5", "#0b78c0", "#f2fcff"], mote: "pollen", post: ["#c6e6d2", "#8dbfa2"], dust: "#eaf7d8" },
  "Belt Line": { deep: "#6c80d0", sun: [824, 108, 36, "#f8fbe0"], cloud: ["#f1f4fb", "#b5c0da", 6],
    far: [L(354, 0, "#9dabd4", [["chimney", 5, 1.2], ["tower", 8, 0.8]])],
    mid: L(438, 0, "#8594c6", [["tank", 4, 1.4], ["crane", 2, 1.2]]), near: L(496, 0, "#6d7cb2", [["gear", 5, 1.3]]),
    liq: ["goo", "#dcfb9d", "#8ad41c", "#3f7f10", "#f8ffe6"], mote: "dust", post: ["#b9c4dd", "#8794b8"], dust: "#e6ebf5" },
  "Zap Drones": { deep: "#2c2770", night: 1, sun: null, cloud: ["#8d89c9", "#5a559f", 7], nebula: [[480, 120, 380, "#60a5fa"]],
    far: [L(352, 26, "#7d7bc8", [["peak", 5, 1.3]])],
    mid: L(434, 14, "#6866b8", [["pylon", 4, 1.3]]), near: L(492, 10, "#514e9f", [["pylon", 2, 1.9], ["rock", 4, 1.1]]),
    liq: ["water", "#b3f0fb", "#3fb4f5", "#1e3a9a", "#f0fdff"], mote: "rain", post: ["#a5a3dc", "#7370bb"], dust: "#dcdcf8" },
  "Stairway": { deep: "#4cc09e", sun: [140, 108, 38, "#fffbd6"],
    far: [L(342, 12, "#9fc9cb", [["peak", 5, 1.8]])],
    mid: L(428, 30, "#82c9a0", [["pagoda", 2, 1.2], ["pine", 6, 1]], { flat: 3 }), near: L(488, 12, "#5caf88", [["bamboo", 12, 1], ["rock", 3, 1.1]]),
    liq: ["mist", "#ffffff", "#e3f3ef", "#b5dad3", "#ffffff"], mote: "petal", moteCol: "#f9a8d4", post: ["#cfe3d6", "#97bca6"], dust: "#eef7ee" },
  "Carousel": { deep: "#ff78ae", sun: [150, 118, 40, "#fff6c9"], cloud: ["#fff5fa", "#ffc4dc", 5],
    far: [L(358, 8, "#f2a4c2", [["ferris", 1, 1.6], ["tent", 4, 1]])],
    mid: L(436, 8, "#ea8eb0", [["tent", 5, 1.5], ["lamp", 4, 1]]), near: L(494, 6, "#da739e", [["bush", 7, 1.1], ["fence", 4, 1.1]]),
    liq: ["mist", "#fff5fa", "#fdd2e6", "#f291c2", "#ffffff"], mote: "balloon", post: ["#f6cfe0", "#d89ab8"], dust: "#ffe9f3" },
  "Shrink Deck": { deep: "#ff9272", sun: [706, 296, 76, "#fff3b8"], cloud: ["#fff5ea", "#ffc9a4", 4],
    far: [L(352, 0, "#8fd6dc", [["isle", 3, 1.5]], { glint: 1 })],
    mid: L(428, 0, "#6ecbd8", [["boat", 3, 1.3]], { glint: 1 }), near: L(488, 10, "#f3dba8", [["palm", 4, 1.7, "#5fb38a"], ["rock", 3, 1.1, "#d9b98a"]]),
    liq: ["water", "#b9f6fb", "#2fd0e8", "#0a8cae", "#f0feff"], mote: "bird", post: ["#f0d9b8", "#c9aa80"], dust: "#fbeed2" },
  "Double Tilt": { deep: "#52b9ee", sun: [784, 100, 40, "#fff5c4"], snow: 1,
    far: [L(338, 10, "#a2bbe8", [["peak", 5, 2]])],
    mid: L(426, 22, "#72b59c", [["pine", 13, 1.1]]), near: L(488, 12, "#519e86", [["pine", 5, 1.6], ["rock", 4, 1.2], ["house", 1, 1.2]]),
    liq: ["water", "#c6ecff", "#41b8f5", "#07609a", "#f1faff"], mote: "leaf", moteCol: "#f5b85a", post: ["#d9c7a8", "#a8946e"], dust: "#eef3e6" },
};

// ---------- painting the baked layers ----------
function paintSky(c, th, sky, rnd) {
  const g = c.createLinearGradient(0, -M, 0, H + M);
  if (th.night) { g.addColorStop(0, th.deep); g.addColorStop(0.62, mix(th.deep, sky[0], 0.38)); g.addColorStop(1, mix(th.deep, sky[1], 0.72)); }
  else { g.addColorStop(0, th.deep); g.addColorStop(0.44, sky[0]); g.addColorStop(0.82, sky[1]); g.addColorStop(1, lt(sky[1], 0.3)); }
  c.fillStyle = g; c.fillRect(X0, -M, XW, H + M * 2);
  if (th.night) {
    for (const [x, y, r, col] of th.nebula || []) { const n = c.createRadialGradient(x, y, 0, x, y, r); n.addColorStop(0, alpha(col, 0.34)); n.addColorStop(1, alpha(col, 0)); c.fillStyle = n; blob(c, x, y, r); }
    for (let i = 0; i < 120; i++) { c.globalAlpha = 0.25 + rnd() * 0.7; c.fillStyle = rnd() < 0.2 ? "#fde68a" : "#ffffff"; blob(c, X0 + rnd() * XW, rnd() * 420 - M, 0.5 + rnd() * 1.3); }
    c.globalAlpha = 1;
  }
  if (th.sun) {
    const [x, y, r, col] = th.sun, k = th.night ? 0.5 : 1;
    const gl = c.createRadialGradient(x, y, r * 0.6, x, y, r * 5); gl.addColorStop(0, alpha(col, 0.7 * k)); gl.addColorStop(0.35, alpha(col, 0.28 * k)); gl.addColorStop(1, alpha(col, 0));
    c.fillStyle = gl; blob(c, x, y, r * 5);
    if (!th.night) { c.fillStyle = "rgba(255,255,255,0.075)"; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + 0.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a - 0.09) * 640, y + Math.sin(a - 0.09) * 640); c.lineTo(x + Math.cos(a + 0.09) * 640, y + Math.sin(a + 0.09) * 640); c.fill(); } }
    c.fillStyle = "rgba(255,255,255,0.35)"; blob(c, x, y, r * 1.35);
    const d = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); d.addColorStop(0, "#ffffff"); d.addColorStop(1, col); c.fillStyle = d; blob(c, x, y, r);
    if (th.night) { c.fillStyle = alpha(th.deep, 0.16); blob(c, x - r * 0.3, y + r * 0.2, r * 0.22); blob(c, x + r * 0.35, y - r * 0.25, r * 0.15); blob(c, x + r * 0.15, y + r * 0.45, r * 0.12); }
  }
  for (const [name, x, y, k, col] of th.skyP || []) P[name](c, x, y, k, col, rnd, th);
}
function ridge(c, rnd, Ly, th, haze, live) {
  if (!Ly) return;
  const col = mix(Ly.col, th.haze, haze), p1 = rnd() * TAU, p2 = rnd() * TAU, p3 = rnd() * TAU, per = Ly.per || 560;
  const hgt = (x) => {
    let v = Math.sin((x / per) * TAU + p1) * 0.55 + Math.sin((x / (per * 0.43)) * TAU + p2) * 0.3 + Math.sin((x / (per * 0.19)) * TAU + p3) * 0.15;
    if (Ly.flat) v = Math.round(v * Ly.flat) / Ly.flat;
    return Ly.y - v * Ly.amp;
  };
  for (const [name, n, k = 1, pc] of Ly.props) for (let i = 0; i < n; i++) {
    const x = X0 + ((i + 0.2 + rnd() * 0.6) / n) * XW;
    P[name](c, x, hgt(x) + 4, k * (0.8 + rnd() * 0.45), pc ? mix(pc, th.haze, haze) : dk(col, 0.1), rnd, th, live);
  }
  const g = c.createLinearGradient(0, Ly.y - Ly.amp, 0, Ly.y + 150);
  g.addColorStop(0, lt(col, 0.16)); g.addColorStop(0.22, col); g.addColorStop(1, mix(col, th.haze, 0.5));
  c.fillStyle = g; c.beginPath(); c.moveTo(X0, H + M);
  for (let x = X0; x <= X0 + XW + 8; x += 8) c.lineTo(x, hgt(x));
  c.lineTo(X0 + XW + 8, H + M); c.fill();
  if (Ly.glint) {
    c.fillStyle = "rgba(255,255,255,0.4)"; for (let i = 0; i < 28; i++) c.fillRect(X0 + rnd() * XW, Ly.y + 6 + rnd() * rnd() * 64, 8 + rnd() * 22, 1.6);
    c.fillStyle = "rgba(255,255,255,0.55)"; c.fillRect(X0, Ly.y, XW, 1.5);
  }
}
function cloudSprite(light, shade, sc, v) {
  const cv = document.createElement("canvas"); cv.width = Math.ceil(184 * sc); cv.height = Math.ceil(84 * sc);
  const c = cv.getContext("2d"); c.scale(sc, sc);
  const lobes = [[[40, 52, 22], [72, 36, 28], [108, 44, 24], [138, 54, 18]], [[34, 54, 18], [62, 40, 24], [96, 32, 28], [132, 46, 22], [152, 57, 14]], [[46, 50, 20], [82, 38, 27], [120, 52, 19]]][v];
  const g = c.createLinearGradient(0, 6, 0, 74); g.addColorStop(0, light); g.addColorStop(0.55, light); g.addColorStop(1, shade);
  c.fillStyle = g; for (const [x, y, r] of lobes) blob(c, x, y, r);
  const a = lobes[0], b = lobes[lobes.length - 1]; box(c, a[0] - a[2] * 0.75, 50, b[0] + b[2] * 0.75 - (a[0] - a[2] * 0.75), 22, 11);
  c.fillStyle = "rgba(255,255,255,0.75)"; for (const [x, y, r] of lobes) blob(c, x - r * 0.22, y - r * 0.3, r * 0.5);
  return cv;
}

// ---------- the liquid below the arena: water, lava, goo, or a sea of mist ----------
function makeLiquid(th) {
  const [kind, a, b, d, foam] = th.liq, tmp = document.createElement("canvas").getContext("2d"), back = mix(b, d, 0.55);
  const gMain = tmp.createLinearGradient(0, -8, 0, 130); gMain.addColorStop(0, a); gMain.addColorStop(0.3, b); gMain.addColorStop(1, d);
  const wave = (c, y0, amp, len, ph) => {
    c.beginPath(); c.moveTo(-40, 900);
    for (let x = -40; x <= W + 40; x += 20) c.lineTo(x, y0 + Math.sin(x / len + ph) * amp + Math.sin(x / (len * 0.41) - ph * 1.3) * amp * 0.45);
    c.lineTo(W + 40, 900); c.closePath();
  };
  const puffs = (c, y0, drift, r) => {
    c.beginPath(); c.rect(-40, y0, W + 80, 900);
    for (let i = 0; i < 24; i++) { const x = wrap(i * 46 + drift, 1104) - 70, q = r * (0.8 + fr(i * 7.13) * 0.5), y = y0 + fr(i * 3.7) * 7; c.moveTo(x + q, y); c.arc(x, y, q, 0, TAU); }
  };
  return (c, t, y, front, danger) => {
    c.save(); c.translate(0, y);
    if (!front) {
      c.fillStyle = back;
      if (kind === "mist") puffs(c, -10, -t * 7, 26); else wave(c, -9, 5, 70, -t * 1.1);
      c.fill(); c.restore(); return;
    }
    if (kind === "mist") {
      c.fillStyle = gMain; puffs(c, 4, t * 11, 24); c.fill();
      c.globalAlpha = 0.75; c.fillStyle = foam; puffs(c, 22, -t * 16 + 300, 20); c.fill(); c.globalAlpha = 1;
    } else {
      wave(c, 0, 5, 80, t * 1.5); c.fillStyle = gMain; c.fill();
      c.lineWidth = 3; c.strokeStyle = foam; c.globalAlpha = 0.9; c.stroke();
      c.globalAlpha = 0.5; c.fillStyle = a; wave(c, 14, 4, 55, -t * 1.9 + 2); c.fill();
      c.fillStyle = foam;
      for (let i = 0; i < 10; i++) { const x = wrap(i * 113 + t * (18 + (i % 3) * 9), W + 60) - 30; c.globalAlpha = 0.45 + 0.3 * Math.sin(t * 3 + i * 1.7); box(c, x, 8 + (i % 4) * 5 + Math.sin(t * 2 + i) * 2, 10 + (i % 3) * 7, 2.2, 1.1); }
      if (kind === "lava" || kind === "goo") {
        c.lineWidth = 2; c.strokeStyle = foam;
        for (let i = 0; i < 6; i++) { const ph = (t * (0.5 + fr(i * 2.9) * 0.4) + fr(i * 5.3)) % 1; c.globalAlpha = (1 - ph) * 0.9; c.beginPath(); c.arc(fr(i * 9.1) * W, 9 - ph * 5, 2 + ph * 7, 0, TAU); c.stroke(); }
      }
      if (th.floes) {
        for (let i = 0; i < 5; i++) { const x = wrap(i * 211 + t * 9, W + 120) - 60, yy = -3 + Math.sin(t * 1.6 + i * 2) * 2.5, w = 30 + (i % 3) * 12; c.globalAlpha = 1; c.fillStyle = "#bfe3fa"; box(c, x, yy + 3, w, 8, 4); c.fillStyle = "#ffffff"; box(c, x, yy, w, 8, 4); }
      }
      c.globalAlpha = 1;
    }
    if (danger > 0) { c.globalAlpha = danger * 0.42; c.fillStyle = "#f43f5e"; wave(c, 0, 5, 80, t * 1.5); c.fill(); c.globalAlpha = danger; c.lineWidth = 4; c.strokeStyle = "#ffffff"; c.stroke(); c.globalAlpha = 1; }
    c.restore();
  };
}

// ---------- live bits behind the arena: things that drift ----------
function motes(c, t, th) {
  const kind = th.mote;
  if (!kind) return;
  const n = kind === "rain" ? 28 : kind === "bird" || kind === "balloon" ? 4 : 14;
  for (let i = 0; i < n; i++) {
    const a = fr(i * 12.9898 + 1), b = fr(i * 78.233 + 2), d = fr(i * 37.719 + 3);
    if (kind === "bird") {
      const x = wrap(a * 1200 + t * (20 + b * 16), W + 200) - 100, y = 64 + b * 150 + Math.sin(t * 1.3 + i) * 8, f = Math.sin(t * 9 + i * 2) * 5, s = 0.8 + d * 0.5;
      c.strokeStyle = "rgba(30,58,138,0.42)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 9 * s, y - f); c.quadraticCurveTo(x - 4 * s, y - 3 * s, x, y); c.quadraticCurveTo(x + 4 * s, y - 3 * s, x + 9 * s, y - f); c.stroke();
    } else if (kind === "balloon") {
      const x = 90 + a * 780 + Math.sin(t * 0.4 + i) * 14, y = 420 - wrap(t * (9 + b * 7) + d * 460, 460), col = ["#fb7185", "#fde047", "#7dd3fc", "#c4b5fd"][i];
      c.globalAlpha = 0.85; c.strokeStyle = "rgba(30,58,138,0.35)"; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y + 9); c.quadraticCurveTo(x + 3, y + 17, x - 1, y + 24); c.stroke();
      c.fillStyle = col; c.beginPath(); c.ellipse(x, y, 7, 9, 0, 0, TAU); c.fill(); c.fillStyle = "rgba(255,255,255,0.6)"; blob(c, x - 2.5, y - 3, 2);
    } else if (kind === "rain") {
      const x = wrap(a * 1100 - t * 130, W + 80) - 40, y = wrap(b * 600 + t * (560 + d * 200), H + 40) - 20;
      c.strokeStyle = "rgba(200,220,255,0.32)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 4, y + 15); c.stroke();
    } else if (kind === "snow" || kind === "leaf" || kind === "petal") {
      const y = wrap(b * 560 + t * (24 + a * 30), H + 20) - 10, x = wrap(a * W + Math.sin(t * (0.8 + d) + i) * 18 + t * 7, W + 20) - 10;
      if (kind === "snow") { c.globalAlpha = 0.85; c.fillStyle = "#ffffff"; blob(c, x, y, 1.4 + d * 1.8); }
      else { c.globalAlpha = 0.8; c.fillStyle = th.moteCol || "#86c96b"; c.beginPath(); c.ellipse(x, y, 5, 2.4, t * (1 + d * 2) + i, 0, TAU); c.fill(); }
    } else if (kind === "star") {
      const x = a * W, y = b * 400, s = (1.5 + d * 2.5) * (0.6 + 0.4 * Math.sin(t * (1.5 + d * 2) + i * 2));
      c.globalAlpha = 0.9; c.fillStyle = "#ffffff"; c.beginPath(); c.moveTo(x, y - s * 2); c.lineTo(x + s * 0.4, y - s * 0.4); c.lineTo(x + s * 2, y); c.lineTo(x + s * 0.4, y + s * 0.4); c.lineTo(x, y + s * 2); c.lineTo(x - s * 0.4, y + s * 0.4); c.lineTo(x - s * 2, y); c.lineTo(x - s * 0.4, y - s * 0.4); c.fill();
    } else {
      const up = kind === "ember" ? 34 : 7, x = wrap(a * W + t * (6 + b * 12) + Math.sin(t + i) * 10, W + 20) - 10, y = H - wrap(b * H + t * (up + a * up), H + 20) + 10, r = 1.3 + d * 2;
      const col = kind === "ember" ? (i % 2 ? "#fdba74" : "#fde047") : kind === "firefly" ? th.moteCol || "#fef08a" : kind === "dust" ? th.dust : "#fffbe0";
      c.globalAlpha = 0.35 + 0.3 * Math.sin(t * (1 + d * 2) + i);
      if (kind === "firefly" || kind === "ember") { c.fillStyle = alpha(col, 0.28); blob(c, x, y, r * 3); }
      c.fillStyle = col; blob(c, x, y, r);
    }
  }
  c.globalAlpha = 1;
}

/** Bake the scene for one arena at `sc` device pixels per unit. Returns { th, back(ctx, t, px, sx, sy), liquid(ctx, t, y, front, danger) }. */
export function buildScene(arena, sc) {
  const sky = arena.sky, base = THEMES[arena.name] || THEMES["Home Slab"];
  const th = { haze: sky[1], lit: "#fff3c2", post: ["#d5dcee", "#98a6c9"], dust: "#f6ead2", rock: ["#f1ecff", "#c4b5fd", "#8a6ee6", "#a78bfa"], cloud: ["#ffffff", mix(sky[0], "#7fa8e6", 0.3), 5], ...base };
  const rnd = rng(hash(arena.name)), live = [];
  const mk = (w, h) => { const cv = document.createElement("canvas"); cv.width = Math.ceil(w * sc); cv.height = Math.ceil(h * sc); const c = cv.getContext("2d"); c.scale(sc, sc); c.lineJoin = c.lineCap = "round"; return [cv, c]; };
  const [back, bc] = mk(XW, H + M * 2); bc.translate(M, M); paintSky(bc, th, sky, rnd);
  for (const Ly of th.far) ridge(bc, rnd, Ly, th, 0.34, live);
  const [mid, mc] = mk(XW, H - MIDY + M); mc.translate(M, -MIDY); ridge(mc, rnd, th.mid, th, 0.14);
  const [near, nc] = mk(XW, H - NEARY + M); nc.translate(M, -NEARY); ridge(nc, rnd, th.near, th, 0);
  const nCloud = th.cloud[2], clouds = nCloud ? [0, 1, 2].map((v) => cloudSprite(th.cloud[0], th.cloud[1], sc, v)) : [];
  const liquid = makeLiquid(th);
  return {
    th, idx: arena.idx, sc, liquid,
    back(c, t, px, sx, sy) {
      c.drawImage(back, -M + sx * 0.3, -M + sy * 0.3, XW, H + M * 2);
      for (const b of live) {
        c.lineCap = "round"; c.beginPath();
        for (let i = 0; i < 4; i++) { const a = t * b.sp + i * (Math.PI / 2); c.moveTo(b.x + sx * 0.3, b.y + sy * 0.3); c.lineTo(b.x + sx * 0.3 + Math.cos(a) * b.r, b.y + sy * 0.3 + Math.sin(a) * b.r); }
        c.strokeStyle = "rgba(60,104,138,0.5)"; c.lineWidth = b.r * 0.27; c.stroke();
        c.strokeStyle = b.col; c.lineWidth = b.r * 0.15; c.stroke();
      }
      for (let i = 0; i < nCloud; i++) {
        const k = 0.5 + fr(i * 5.7 + 1) * 0.75, x = wrap(fr(i * 3.1 + 2) * 1300 + t * (4 + fr(i * 9.3) * 7) * k, 1300) - 200 - px * 4 * k;
        c.globalAlpha = Math.min(0.95, 0.55 + k * 0.35) * (th.night ? 0.7 : 1); c.drawImage(clouds[i % 3], x, 30 + fr(i * 7.7 + 4) * 200, 184 * k, 84 * k);
      }
      c.globalAlpha = 1;
      motes(c, t, th);
      c.drawImage(mid, -M - px * 7 + sx * 0.6, MIDY + sy * 0.6, XW, H - MIDY + M);
      c.drawImage(near, -M - px * 16 + sx * 0.85, NEARY + sy * 0.85, XW, H - NEARY + M);
    },
  };
}
