// Roof Dash scenery: the sky, the sun or moon, clouds, birds, three parallax skylines and the textured rooftops.
// Drawing only. Nothing in here decides where anything is solid: it paints the grid that sim.js built, tile for tile.
// Everything static is baked to offscreen canvases (the sky pieces once per theme, the roofs in 16 x 16 tile chunks),
// so a frame is a handful of drawImage calls.
import { FONT } from "../kit/kit.js";
import { T } from "./sim.js";

export const VW = 960, VH = 540;

const hash = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const hash2 = (a, b) => hash(a * 12.9898 + b * 78.233 + 0.5);
function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const mix = (a, b, t) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
export const rgba = (h, a) => { const c = hex(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
const mk = (w, h) => { const cv = document.createElement("canvas"); cv.width = Math.max(1, Math.ceil(w)); cv.height = Math.max(1, Math.ceil(h)); return cv; };
const mod = (a, n) => ((a % n) + n) % n;

// One time of day per block of 8 levels. The roofs you can stand on are always the strongest shape on screen:
// a saturated body, a bright ledge and a dark outline, in front of a hazy pastel (or, at night, darker) city.
export const THEMES = [
  { id: "dawn",
    sky: [[0, "#86b6f2"], [0.42, "#c4d2f4"], [0.74, "#f9d2c4"], [1, "#ffe8c6"]], haze: "#ffe3cb",
    orb: { x: 706, y: 296, r: 46, col: "#fffaf0", rim: "#ffe9b0", glow: "#ffd9a8", gr: 280 },
    stars: 0, cloud: "#ffffff", cloudSh: "#f3c7d0", cloudA: 0.95, bird: "#5d6aa8",
    far: ["#dfcbe2", "#c8bbe2", "#b0abdc"], farLit: "#fff3cf", farLitP: 0.06,
    body: "#3b4b84", deep: "#1c2553", cap: "#93a9ea", capHi: "#f0f4ff", line: "#172256", tex: "brick",
    glass: "#243166", glassHi: "#6078c4", litWin: "#ffe8a8", litP: 0.14, pipe: "#5a6ba6", prop: "#8f9bd2", propHi: "#ccd4f4", dust: "#ffffff" },
  { id: "day",
    sky: [[0, "#3f9bf2"], [0.5, "#86c9fb"], [1, "#d9f2ff"]], haze: "#dff4ff",
    orb: { x: 668, y: 112, r: 34, col: "#fffdf0", rim: "#fff0a8", glow: "#fff6cc", gr: 210 },
    stars: 0, cloud: "#ffffff", cloudSh: "#c9e2f8", cloudA: 0.96, bird: "#2d5f8a",
    far: ["#c3e2f6", "#a9d2ee", "#8fc1e4"], farLit: "#effaff", farLitP: 0.05,
    body: "#1f5d78", deep: "#0c2c43", cap: "#6fcbd1", capHi: "#eafffb", line: "#0d2f45", tex: "panel",
    glass: "#133f58", glassHi: "#5cbcd9", litWin: "#c6f1ff", litP: 0.12, pipe: "#3d8399", prop: "#6aa5c7", propHi: "#c4e5f4", dust: "#ffffff" },
  { id: "golden",
    sky: [[0, "#6c9fe6"], [0.36, "#b9c0e6"], [0.66, "#fbc68f"], [1, "#ff9c62"]], haze: "#ffb07a",
    orb: { x: 690, y: 262, r: 60, col: "#fff4d0", rim: "#ffc96e", glow: "#ffb45e", gr: 340 },
    stars: 0, cloud: "#fff4e4", cloudSh: "#f3a488", cloudA: 0.92, bird: "#6b3d5c",
    far: ["#f3b594", "#e09a8c", "#c98388"], farLit: "#fff2b8", farLitP: 0.1,
    body: "#543a68", deep: "#281a3e", cap: "#f3ac86", capHi: "#fff2dc", line: "#27153a", tex: "brick",
    glass: "#35224b", glassHi: "#a8709a", litWin: "#ffd98a", litP: 0.2, pipe: "#755682", prop: "#ad708a", propHi: "#f4c6aa", dust: "#fff3e0" },
  { id: "dusk",
    sky: [[0, "#23276b"], [0.4, "#6a469c"], [0.72, "#e2769e"], [1, "#ffbd8a"]], haze: "#f89a94",
    orb: { x: 640, y: 372, r: 66, col: "#ffe0b8", rim: "#ff9a8c", glow: "#ff7fa0", gr: 330 },
    stars: 34, cloud: "#f6b4cd", cloudSh: "#a55f9f", cloudA: 0.8, bird: "#2a2466",
    far: ["#bd6fa6", "#9459a3", "#774c9c"], farLit: "#ffe6a0", farLitP: 0.2,
    body: "#2e2d70", deep: "#131340", cap: "#ff9dbb", capHi: "#ffe8ef", line: "#0e0e36", tex: "panel",
    glass: "#1b1a4e", glassHi: "#6f61b8", litWin: "#ffd27a", litP: 0.3, pipe: "#4c4996", prop: "#6f4f9c", propHi: "#d48db6", dust: "#ffdbe8" },
  { id: "night",
    sky: [[0, "#090e2e"], [0.55, "#141c52"], [1, "#34307c"]], haze: "#322e7a",
    orb: { x: 744, y: 112, r: 40, col: "#f6f8ff", rim: "#d3ddff", glow: "#9fb4ff", gr: 230, moon: true },
    stars: 110, cloud: "#3a4494", cloudSh: "#262d70", cloudA: 0.7, bird: null,
    far: ["#272c74", "#1f2467", "#181c56"], farLit: "#ffd98a", farLitP: 0.3,
    body: "#3b4e9a", deep: "#161d54", cap: "#a3bfff", capHi: "#edf3ff", line: "#070b26", tex: "brick",
    glass: "#192257", glassHi: "#617cd2", litWin: "#ffd98a", litP: 0.4, pipe: "#5668b0", prop: "#2e3a88", propHi: "#6f84d8", dust: "#cfdcff" },
];

// far, middle, near
const LAYERS = [
  { par: 0.07, drop: 4, P: 1320, H: 370, wMin: 44, wMax: 104, hMin: 130, hMax: 360, gapP: 0.18, px: 9, py: 12, ww: 3.6, wh: 5.5, haze: 0.66 },
  { par: 0.15, drop: 40, P: 1500, H: 350, wMin: 58, wMax: 136, hMin: 110, hMax: 335, gapP: 0.28, px: 12, py: 16, ww: 5, wh: 8, haze: 0.56 },
  { par: 0.27, drop: 92, P: 1740, H: 330, wMin: 78, wMax: 180, hMin: 100, hMax: 310, gapP: 0.36, px: 16, py: 21, ww: 7, wh: 11, haze: 0.48 },
];
const GLYPHS = ["+", "×", "÷", "π", "√", "="];
const CH = 16, DMAX = 10, CHUNK_KEEP = 14;

export function createScene() {
  let TH = THEMES[0], W = null, lv = 0, decor = [], depthArr = null;
  let bakedKey = "", skyG = null, skyCtx = null, orbCv = null, starCv = null, twinkle = [], clouds = [], strips = [];
  const chunks = new Map(), pool = [];
  let chunkS = 0, tick = 0;

  // ---------- bake: sky pieces ----------
  function bakeOrb(s) {
    const o = TH.orb, R = o.gr, cv = mk(2 * R * s, 2 * R * s), g = cv.getContext("2d");
    g.scale(s, s);
    let gr = g.createRadialGradient(R, R, o.r * 0.6, R, R, R);
    gr.addColorStop(0, rgba(o.glow, 0.62)); gr.addColorStop(0.35, rgba(o.glow, 0.22)); gr.addColorStop(1, rgba(o.glow, 0));
    g.fillStyle = gr; g.fillRect(0, 0, 2 * R, 2 * R);
    g.fillStyle = rgba(o.rim, 0.35); g.beginPath(); g.arc(R, R, o.r + 9, 0, 7); g.fill();
    gr = g.createRadialGradient(R - o.r * 0.3, R - o.r * 0.3, o.r * 0.1, R, R, o.r);
    gr.addColorStop(0, o.col); gr.addColorStop(0.7, o.col); gr.addColorStop(1, o.rim);
    g.fillStyle = gr; g.beginPath(); g.arc(R, R, o.r, 0, 7); g.fill();
    if (o.moon) {
      g.fillStyle = "rgba(150,168,230,0.42)";
      for (const [dx, dy, r] of [[-12, -8, 8], [10, 6, 6], [-4, 16, 4.5], [14, -16, 3.5], [-20, 10, 3]]) { g.beginPath(); g.arc(R + dx, R + dy, r, 0, 7); g.fill(); }
    }
    return cv;
  }
  function bakeStars(s) {
    const H = VH * 0.74, cv = mk(VW * s, H * s), g = cv.getContext("2d"), r = rng(7 + TH.stars);
    g.scale(s, s);
    twinkle = [];
    for (let i = 0; i < TH.stars; i++) {
      const x = r() * VW, y = r() ** 1.5 * H, z = 0.5 + r() * 1.1, a = (0.35 + r() * 0.65) * (1 - y / H);
      g.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`;
      g.beginPath(); g.arc(x, y, z, 0, 7); g.fill();
      if (z > 1.2 && twinkle.length < 9) twinkle.push({ x, y, ph: r() * 6 });
    }
    return cv;
  }
  function bakeCloud(s, seed, w, h) {
    const cv = mk((w + 8) * s, (h + 8) * s), g = cv.getContext("2d"), r = rng(seed);
    g.scale(s, s); g.translate(4, 4);
    g.fillStyle = TH.cloud;
    const n = 4 + Math.floor(r() * 3), base = h * 0.86;
    g.save(); g.beginPath(); g.rect(-4, -4, w + 8, base + 4); g.clip();
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const k = (i + 0.5) / n, rad = h * (0.2 + 0.3 * Math.sin(k * Math.PI) ** 1.3 + r() * 0.07), cx = rad + k * (w - 2 * rad) + (r() - 0.5) * 5, cy = base - rad * 0.62;
      g.moveTo(cx + rad, cy); g.arc(cx, cy, rad, 0, 7);
    }
    g.fill(); g.restore();
    g.beginPath(); g.roundRect(h * 0.06, base - h * 0.26, w - h * 0.12, h * 0.26, h * 0.13); g.fill();
    // soft underside
    g.globalCompositeOperation = "source-atop";
    const gr = g.createLinearGradient(0, h * 0.4, 0, base);
    gr.addColorStop(0, rgba(TH.cloudSh, 0)); gr.addColorStop(1, rgba(TH.cloudSh, 0.7));
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    return { cv, w: w + 8, h: h + 8 };
  }

  // ---------- bake: one tiling skyline strip ----------
  function bakeStrip(L, li, s) {
    const cv = mk(L.P * s, L.H * s), g = cv.getContext("2d"), r = rng(1000 + li * 77 + THEMES.indexOf(TH) * 13);
    g.scale(s, s);
    const col = TH.far[li], hi = mix(col, "#ffffff", TH.id === "night" ? 0.1 : 0.22), sh = mix(col, TH.deep, 0.16);
    const winD = mix(col, TH.deep, TH.id === "night" ? 0.3 : 0.17), k = 0.7 + li * 0.3, beacons = [];
    let x = 0;
    while (x < L.P - 1) {
      let w = L.wMin + r() * (L.wMax - L.wMin);
      if (x + w > L.P - L.wMin * 0.8) w = L.P - x;
      const h = L.hMin + r() ** 1.5 * (L.hMax - L.hMin), y = L.H - h, kind = r(), style = r();
      g.fillStyle = col; g.fillRect(x, y, w + 0.5, h);
      // crown
      let topY = y;
      if (kind < 0.2 && w > 50) { const cw = w * (0.4 + r() * 0.25), chh = 14 + r() * 26 * k, cx = x + (w - cw) * (0.2 + r() * 0.6); g.fillRect(cx, y - chh, cw, chh + 1); g.fillStyle = hi; g.fillRect(cx + cw - 3 * k, y - chh, 3 * k, chh); topY = y - chh; if (r() < 0.6) { g.fillStyle = col; g.fillRect(cx + cw * 0.5 - 1, topY - 22 * k, 2, 22 * k); beacons.push({ x: cx + cw * 0.5, y: topY - 22 * k }); } }
      else if (kind < 0.33) { g.beginPath(); g.moveTo(x, y + 1); g.lineTo(x + w * 0.5, y - 16 * k - r() * 14); g.lineTo(x + w, y + 1); g.closePath(); g.fill(); }
      else if (kind < 0.47) { const ax = x + w * (0.25 + r() * 0.5), ah = (22 + r() * 30) * k; g.fillRect(ax - 1, y - ah, 2, ah); g.fillRect(ax - 6 * k, y - ah * 0.72, 12 * k, 1.6); g.fillRect(ax - 4 * k, y - ah * 0.5, 8 * k, 1.6); beacons.push({ x: ax, y: y - ah }); }
      else if (kind < 0.62 && w > 44) { const tw = 20 * k, tx = x + 6 + r() * (w - tw - 12), th = 15 * k; g.fillRect(tx + 2, y - 8 * k, 2, 8 * k); g.fillRect(tx + tw - 4, y - 8 * k, 2, 8 * k); g.beginPath(); g.roundRect(tx, y - 8 * k - th, tw, th, 3); g.fill(); g.beginPath(); g.moveTo(tx - 1, y - 8 * k - th + 1); g.lineTo(tx + tw / 2, y - 8 * k - th - 7 * k); g.lineTo(tx + tw + 1, y - 8 * k - th + 1); g.closePath(); g.fill(); }
      else if (kind < 0.72 && li > 0 && w > 70) { // billboard with a math sign
        const bw = 44 * k, bh = 26 * k, bx = x + (w - bw) * (0.2 + r() * 0.6), by = y - bh - 9 * k;
        g.fillRect(bx + 5, y - 10 * k, 2.5, 10 * k); g.fillRect(bx + bw - 7.5, y - 10 * k, 2.5, 10 * k);
        g.fillRect(bx - 1.5, by - 1.5, bw + 3, bh + 3);
        g.fillStyle = hi; g.fillRect(bx, by, bw, bh);
        g.fillStyle = col; g.font = `900 ${Math.round(bh * 0.86)}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText(GLYPHS[Math.floor(r() * GLYPHS.length)], bx + bw / 2, by + bh / 2 + 1);
      }
      else if (kind < 0.8) { g.beginPath(); g.arc(x + w / 2, y + 1, Math.min(w * 0.3, 22 * k), Math.PI, 0); g.fill(); }
      // the lit side faces the sun (right)
      g.fillStyle = hi; g.fillRect(x + w - 4 * k, y, 4 * k, h);
      g.fillStyle = sh; g.fillRect(x, y, 3 * k, h);
      g.fillStyle = hi; g.fillRect(x, y, w, 1.6 * k);
      // windows
      const m = 6 * k, lit = TH.farLit;
      if (style < 0.62) {
        for (let wy = y + m + 2; wy + L.wh < L.H - 2; wy += L.py) for (let wx = x + m; wx + L.ww <= x + w - m; wx += L.px) {
          const on = r() < TH.farLitP;
          g.fillStyle = on ? lit : winD; g.globalAlpha = on ? 0.95 : 0.75;
          g.fillRect(wx, wy, L.ww, L.wh);
        }
      } else if (style < 0.84) {
        for (let wy = y + m + 2; wy + L.wh < L.H - 2; wy += L.py * 1.15) {
          g.fillStyle = winD; g.globalAlpha = 0.7; g.fillRect(x + m, wy, w - 2 * m, L.wh * 0.7);
          if (r() < TH.farLitP * 2.2) { const lw = (0.15 + r() * 0.3) * (w - 2 * m); g.fillStyle = lit; g.globalAlpha = 0.9; g.fillRect(x + m + r() * (w - 2 * m - lw), wy, lw, L.wh * 0.7); }
        }
      } else {
        for (let wx = x + m; wx + L.ww <= x + w - m; wx += L.px * 0.9) { g.fillStyle = winD; g.globalAlpha = 0.6; g.fillRect(wx, y + m + 2, L.ww * 0.7, h - m - 4); }
      }
      g.globalAlpha = 1;
      x += w + (r() < L.gapP ? Math.min(L.P - x - w, 10 + r() * 46) : 0);
      if (L.P - x < L.wMin * 0.5) x = L.P;
    }
    // the city fades into the horizon haze toward street level
    g.globalCompositeOperation = "source-atop";
    const gr = g.createLinearGradient(0, 0, 0, L.H);
    gr.addColorStop(0, rgba(TH.haze, 0.04)); gr.addColorStop(0.55, rgba(TH.haze, L.haze * 0.6)); gr.addColorStop(1, rgba(TH.haze, L.haze));
    g.fillStyle = gr; g.fillRect(0, 0, L.P, L.H);
    return { cv, L, base: mix(col, TH.haze, L.haze), beacons };
  }

  function ensure(ctx, sc) {
    const s = Math.min(1.5, Math.max(0.5, sc)), key = TH.id + "|" + s.toFixed(3);
    if (ctx !== skyCtx) { skyCtx = ctx; skyG = null; }
    if (key === bakedKey && skyG) return;
    if (key !== bakedKey) {
      bakedKey = key;
      orbCv = bakeOrb(Math.min(1, s));
      starCv = TH.stars ? bakeStars(s) : null;
      if (!TH.stars) twinkle = [];
      clouds = [bakeCloud(s, 11, 190, 58), bakeCloud(s, 23, 140, 46), bakeCloud(s, 37, 230, 54), bakeCloud(s, 51, 104, 36)];
      strips = LAYERS.map((L, i) => bakeStrip(L, i, s));
    }
    skyG = ctx.createLinearGradient(0, 0, 0, VH);
    for (const [k, col] of TH.sky) skyG.addColorStop(k, col);
  }

  /** Sky, sun or moon, clouds, birds and the three skylines, for the logical strip x0..x1. calm: poster mode, nothing busy in the top third. */
  function backdrop(ctx, sc, x0, x1, camx, camy, time, calm = false) {
    ensure(ctx, sc);
    ctx.fillStyle = skyG; ctx.fillRect(x0, 0, x1 - x0, VH);
    if (starCv) {
      for (let x = Math.floor(x0 / VW) * VW; x < x1; x += VW) ctx.drawImage(starCv, x, 0, VW, VH * 0.74);
      ctx.fillStyle = "#fff";
      for (const t of twinkle) { const a = 0.5 + 0.5 * Math.sin(time * 2.2 + t.ph), z = 1.2 + a * 1.6; ctx.globalAlpha = 0.25 + a * 0.75; ctx.fillRect(t.x - z, t.y - 0.5, 2 * z, 1); ctx.fillRect(t.x - 0.5, t.y - z, 1, 2 * z); }
      ctx.globalAlpha = 1;
    }
    const o = TH.orb, oy = o.y - camy * 0.015 + (calm ? 40 : 0);
    ctx.drawImage(orbCv, o.x - o.gr, oy - o.gr, 2 * o.gr, 2 * o.gr);
    // clouds drift on the wind and slide a little with the camera
    const span = x1 - x0 + 600;
    ctx.globalAlpha = TH.cloudA;
    for (let i = 0; i < 7; i++) {
      const cl = clouds[i % clouds.length], h1 = hash(i * 3.3 + 1), h2 = hash(i * 7.1 + 4), z = 0.55 + h2 * 0.55;
      const y = 84 + ((i * 0.37 + h1 * 0.2) % 1) * 230 - camy * 0.02, x = x0 - 300 + mod(h2 * 2600 + i * 410 + time * (5 + h1 * 9) - camx * (0.03 + z * 0.03), span);
      if (calm && y < 190) continue;
      ctx.drawImage(cl.cv, x, y, cl.w * z, cl.h * z);
    }
    ctx.globalAlpha = 1;
    // a few birds
    if (TH.bird && !calm) {
      ctx.strokeStyle = TH.bird; ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.globalAlpha = 0.7;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const h1 = hash(i * 5.7 + 2), fl = i < 3 ? 0 : 1, bx = x0 - 60 + mod(time * (26 + fl * 10) + fl * 520 + (i % 3) * 30 + h1 * 12 - camx * 0.05, x1 - x0 + 120);
        const by = 120 + fl * 70 + (i % 3) * 13 + Math.sin(time * 1.3 + i) * 6 - camy * 0.02, wg = Math.sin(time * 9 + i * 1.7) * 4.5, z = 0.8 + h1 * 0.5;
        ctx.moveTo(bx - 7 * z, by - wg * z); ctx.quadraticCurveTo(bx - 3 * z, by - 2 * z, bx, by + 1); ctx.quadraticCurveTo(bx + 3 * z, by - 2 * z, bx + 7 * z, by - wg * z);
      }
      ctx.stroke(); ctx.globalAlpha = 1;
    }
    // skylines
    for (let li = 0; li < strips.length; li++) {
      const st = strips[li], L = st.L, base = VH + L.drop - camy * L.par * 0.35, ox = mod(camx * L.par, L.P), y = base - L.H;
      for (let x = Math.floor((x0 + ox) / L.P) * L.P - ox; x < x1; x += L.P) ctx.drawImage(st.cv, x, y, L.P + 0.5, L.H);
      if (base < VH + 1) { ctx.fillStyle = st.base; ctx.fillRect(x0, base - 0.5, x1 - x0, VH - base + 1); }
      // warning lights on the masts
      if (li > 0 && !calm) {
        ctx.fillStyle = "#ff6b81";
        for (let x = Math.floor((x0 + ox) / L.P) * L.P - ox; x < x1; x += L.P) for (let b = 0; b < st.beacons.length; b++) {
          const bc = st.beacons[b], a = Math.sin(time * 2.4 + b * 1.9 + li);
          if (a < 0.2) continue;
          ctx.globalAlpha = Math.min(1, a) * (TH.stars ? 0.95 : 0.55);
          ctx.beginPath(); ctx.arc(x + bc.x, y + bc.y, 1.3 + li * 0.7, 0, 7); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    }
  }

  // ---------- the roofs ----------
  const sol = (x, y) => (x < 0 || x >= W.cols ? true : y < 0 ? false : y >= W.rows ? true : W.grid[y * W.cols + x] === 1);
  /** How many solid tiles sit straight above this one (0 = a roof surface). -1 for air. */
  const depth = (x, y) => {
    if (x < 0 || x >= W.cols) return 200;
    if (y < 0) return -1;
    if (y >= W.rows) return Math.min(250, depthArr[(W.rows - 1) * W.cols + x] + 1 + (y - W.rows + 1));
    return W.grid[y * W.cols + x] === 1 ? depthArr[y * W.cols + x] : -1;
  };

  function setLevel(world, level, theme, opts = {}) {
    W = world; lv = level; TH = theme;
    const nc = W.cols, nr = W.rows;
    depthArr = new Uint8Array(nc * nr);
    for (let x = 0; x < nc; x++) { let d = 0; for (let y = 0; y < nr; y++) { if (W.grid[y * nc + x] === 1) { depthArr[y * nc + x] = Math.min(250, d); d++; } else d = 0; } }
    // rooftop clutter: thin, pale things that stand on a roof and never look like something to land on
    decor = [];
    if (!opts.noDecor) {
      const taken = new Set();
      for (const o of [...W.springs, ...W.flags, ...W.pads, ...W.boosts, ...W.signs, ...W.doors]) taken.add(o.col);
      for (let x = 5; x < nc - 2; x++) {
        if (taken.has(x) || Math.abs(x - W.goal.col) < 3 || hash(x * 3.7 + lv * 11) > 0.16) continue;
        let r = 0;
        while (r < nr && W.grid[r * nc + x] === 0) r++;
        if (r < 5 || r >= nr || W.grid[r * nc + x] !== 1) continue;
        const wide = W.grid[r * nc + x + 1] === 1 && W.grid[(r - 1) * nc + x + 1] === 0 && !taken.has(x + 1);
        const kind = Math.floor(hash(x * 9.1 + lv) * 5);
        decor.push({ x: x * T, y: r * T, kind: kind === 1 && !wide ? 0 : kind, h: 30 + hash(x * 5.3) * 26 });
      }
    }
    clearChunks();
  }
  function clearChunks() { for (const k of chunks.values()) if (k.cv) pool.push(k.cv); chunks.clear(); }

  function paintDecor(g, bx0, bx1, by0, by1) {
    g.lineCap = "round"; g.lineJoin = "round";
    for (const d of decor) {
      if (d.x + 60 < bx0 || d.x - 10 > bx1 || d.y < by0 || d.y - 96 > by1) continue;
      const x = d.x, y = d.y;
      g.fillStyle = TH.prop; g.strokeStyle = TH.prop; g.lineWidth = 3;
      if (d.kind === 0) { // antenna
        g.beginPath(); g.moveTo(x + 15, y); g.lineTo(x + 15, y - d.h); g.moveTo(x + 7, y - d.h + 9); g.lineTo(x + 23, y - d.h + 9); g.moveTo(x + 10, y - d.h + 17); g.lineTo(x + 20, y - d.h + 17); g.stroke();
        g.fillStyle = TH.propHi; g.beginPath(); g.arc(x + 15, y - d.h - 2, 3, 0, 7); g.fill();
      } else if (d.kind === 1) { // water tank on thin legs, with a pointed lid
        g.fillRect(x + 14, y - 15, 3.5, 15); g.fillRect(x + 42.5, y - 15, 3.5, 15);
        g.beginPath(); g.moveTo(x + 16, y - 2); g.lineTo(x + 44, y - 14); g.moveTo(x + 44, y - 2); g.lineTo(x + 16, y - 14); g.lineWidth = 1.6; g.stroke();
        g.beginPath(); g.roundRect(x + 8, y - 45, 44, 31, 6); g.fill();
        g.beginPath(); g.moveTo(x + 7, y - 44); g.lineTo(x + 30, y - 60); g.lineTo(x + 53, y - 44); g.closePath(); g.fill();
        g.fillStyle = TH.propHi; g.fillRect(x + 44, y - 43, 5, 27);
        g.fillStyle = rgba(TH.deep, 0.18); g.fillRect(x + 8, y - 36, 44, 2.5); g.fillRect(x + 8, y - 25, 44, 2.5);
      } else if (d.kind === 2) { // vent cap
        g.beginPath(); g.roundRect(x + 9, y - 13, 12, 13, 2); g.fill(); g.beginPath(); g.roundRect(x + 4, y - 19, 22, 7, 3.5); g.fill();
        g.fillStyle = TH.propHi; g.fillRect(x + 18, y - 12, 3, 12);
      } else if (d.kind === 3) { // dish
        g.beginPath(); g.moveTo(x + 15, y); g.lineTo(x + 15, y - 16); g.stroke();
        g.beginPath(); g.arc(x + 15, y - 22, 11, 0.5, 0.5 + Math.PI); g.fill();
        g.strokeStyle = TH.propHi; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 13, y - 21); g.lineTo(x + 7, y - 31); g.stroke();
        g.fillStyle = TH.propHi; g.beginPath(); g.arc(x + 7, y - 31, 2.2, 0, 7); g.fill();
      } else { // two thin flues
        g.fillRect(x + 8, y - 26, 5, 26); g.fillRect(x + 18, y - 18, 5, 18);
        g.fillStyle = TH.propHi; g.fillRect(x + 6.5, y - 29, 8, 3.5); g.fillRect(x + 16.5, y - 21, 8, 3.5);
      }
    }
  }

  /** Paints the solid tiles x0..x1, y0..y1 with volume: shaded body, brick or panel texture, windows, pipes, vents, ledges and the outline. */
  function paintRoofs(g, x0, x1, y0, y1) {
    const X0 = x0 * T, X1 = (x1 + 1) * T, Y0 = y0 * T, Y1 = (y1 + 1) * T;
    const shade = [];
    for (let d = 0; d <= DMAX; d++) shade.push(mix(TH.body, TH.deep, (d / DMAX) ** 0.85 * 0.82));
    // body, a little darker with every floor down
    for (let y = y0; y <= y1; y++) {
      let run = -1, rd = 0;
      for (let x = x0; x <= x1 + 1; x++) {
        const d = x <= x1 && sol(x, y) ? Math.min(DMAX, depth(x, y)) : -1;
        if (run >= 0 && d !== rd) { g.fillStyle = shade[rd]; g.fillRect(run * T, y * T, (x - run) * T + 0.5, T + 0.5); run = -1; }
        if (d >= 0 && run < 0) { run = x; rd = d; }
      }
    }
    // texture, clipped to the solid tiles
    g.save();
    g.beginPath();
    for (let y = y0; y <= y1; y++) {
      let run = -1;
      for (let x = x0; x <= x1 + 1; x++) {
        const v = x <= x1 && sol(x, y);
        if (v && run < 0) run = x;
        if (!v && run >= 0) { g.rect(run * T, y * T, (x - run) * T, T); run = -1; }
      }
    }
    g.clip();
    g.lineWidth = 1; g.lineCap = "butt";
    if (TH.tex === "brick") {
      g.strokeStyle = rgba(TH.deep, 0.34); g.beginPath();
      for (let py = Y0; py <= Y1; py += 10) {
        g.moveTo(X0, py + 0.5); g.lineTo(X1, py + 0.5);
        const off = mod(py / 10, 2) ? 10 : 0;
        for (let px = Math.floor(X0 / 20) * 20 + off; px <= X1; px += 20) { g.moveTo(px + 0.5, py); g.lineTo(px + 0.5, py + 10); }
      }
      g.stroke();
      for (let py = Y0; py < Y1; py += 10) {
        const off = mod(py / 10, 2) ? 10 : 0;
        for (let px = Math.floor(X0 / 20) * 20 + off - 20; px <= X1; px += 20) {
          const h = hash2(px * 0.05 + lv, py * 0.1);
          if (h < 0.1) { g.fillStyle = "rgba(255,255,255,0.07)"; g.fillRect(px + 1, py + 1, 19, 9); }
          else if (h > 0.9) { g.fillStyle = rgba(TH.deep, 0.2); g.fillRect(px + 1, py + 1, 19, 9); }
        }
      }
    } else {
      g.strokeStyle = rgba(TH.deep, 0.36); g.beginPath();
      for (let py = Y0; py <= Y1; py += T) {
        g.moveTo(X0, py + 0.5); g.lineTo(X1, py + 0.5);
        const off = mod(py / T, 2) ? T : 0;
        for (let px = Math.floor(X0 / 60) * 60 + off; px <= X1; px += 60) { g.moveTo(px + 0.5, py); g.lineTo(px + 0.5, py + T); }
      }
      g.stroke();
      g.strokeStyle = "rgba(255,255,255,0.08)"; g.beginPath();
      for (let py = Y0; py <= Y1; py += T) { g.moveTo(X0, py + 1.5); g.lineTo(X1, py + 1.5); }
      g.stroke();
      g.fillStyle = rgba(TH.deep, 0.4);
      for (let py = Y0; py <= Y1; py += T) {
        const off = mod(py / T, 2) ? T : 0;
        for (let px = Math.floor(X0 / 60) * 60 + off - 60; px <= X1; px += 60) { g.fillRect(px + 4, py + 4, 2, 2); g.fillRect(px + 54, py + 4, 2, 2); g.fillRect(px + 4, py + 24, 2, 2); g.fillRect(px + 54, py + 24, 2, 2); }
      }
    }
    g.restore();
    // what is on the walls: windows, air units, vents, drain pipes, fire stairs. All of it lies flat inside the wall.
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = depth(x, y);
      if (d < 1 || d >= 200 || !sol(x - 1, y) || !sol(x + 1, y)) continue;
      const X = x * T, Y = y * T, same = depth(x - 1, y) === d && depth(x + 1, y) === d;
      if (d === 1) {
        if (same && sol(x, y + 1) && hash2(x, 91 + lv) < 0.08) { // vent grille under the ledge
          g.fillStyle = rgba(TH.deep, 0.55); g.fillRect(X + 7, Y + 13, 16, 10);
          g.fillStyle = TH.pipe; for (let k = 0; k < 3; k++) g.fillRect(X + 8.5, Y + 14.5 + k * 3, 13, 1.6);
        }
        continue;
      }
      if (!same || !sol(x, y + 1)) continue;
      const odd = mod(x, 2) === 1, hp = hash2(x, 17 + lv), top = y - d;
      if (odd && hp < 0.1) { // drain pipe
        g.fillStyle = rgba(TH.deep, 0.35); g.fillRect(X + 16.5, Y, 2, T + 0.5);
        g.fillStyle = TH.pipe; g.fillRect(X + 12.5, Y, 4, T + 0.5);
        g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(X + 15, Y, 1.2, T + 0.5);
        if (d === 2) { g.fillStyle = TH.pipe; g.fillRect(X + 10, Y, 9, 5); }
        if (d % 3 === 0) { g.fillStyle = rgba(TH.deep, 0.6); g.fillRect(X + 11, Y + 13, 7, 2.5); }
      } else if (odd && hp > 0.9 && d >= 2) { // fire stairs: landings every third floor, a flight between them
        g.save(); g.beginPath(); g.rect(X, Y, T, T); g.clip();
        g.strokeStyle = rgba(TH.deep, 0.62); g.lineWidth = 1.6; g.lineCap = "butt";
        const y0f = (top + 2) * T + 24, kf = Math.floor((Y - y0f) / 90);
        g.beginPath();
        for (let q = kf; q <= kf + 1; q++) {
          if (q < 0) continue;
          const ya = y0f + q * 90, dir = q % 2 ? 1 : -1, xa = X + 15 + dir * 11;
          g.moveTo(X + 2, ya); g.lineTo(X + 28, ya); g.moveTo(X + 2, ya - 8); g.lineTo(X + 28, ya - 8);
          for (let p = 4; p <= 26; p += 5.5) { g.moveTo(X + p, ya); g.lineTo(X + p, ya - 8); }
          g.moveTo(xa, ya); g.lineTo(X + 15 - dir * 11, ya + 90); g.moveTo(xa, ya - 6); g.lineTo(X + 15 - dir * 11, ya + 84);
        }
        g.stroke(); g.restore();
      } else if (!odd && d % 3 === 2) { // window
        const hw = hash2(x * 1.3 + lv * 7, y * 2.1), lit = hw < TH.litP;
        if (hw > 0.93) continue;
        if (lit) { g.fillStyle = rgba(TH.litWin, 0.13); g.fillRect(X + 3, Y + 1, 24, 28); }
        g.fillStyle = rgba(TH.deep, 0.75); g.fillRect(X + 7, Y + 4, 16, 21);
        g.fillStyle = lit ? TH.litWin : TH.glass; g.fillRect(X + 8.5, Y + 5.5, 13, 18);
        if (lit) { g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(X + 8.5, Y + 5.5, 13, 5); if (hw < TH.litP * 0.45) { g.fillStyle = rgba(TH.deep, 0.5); g.fillRect(X + 8.5, Y + 5.5, 5, 18); } }
        else { g.fillStyle = rgba(TH.glassHi, 0.55); g.beginPath(); g.moveTo(X + 21.5, Y + 5.5); g.lineTo(X + 21.5, Y + 14); g.lineTo(X + 12, Y + 5.5); g.closePath(); g.fill(); }
        g.fillStyle = rgba(TH.deep, 0.75); g.fillRect(X + 14.4, Y + 5.5, 1.3, 18); g.fillRect(X + 8.5, Y + 13.6, 13, 1.3);
        g.fillStyle = rgba(TH.cap, 0.7); g.fillRect(X + 5.5, Y + 25, 19, 2.4);
      } else if (!odd && d % 3 === 0 && d >= 3) { // an air unit set into the wall under some windows
        const hw = hash2(x * 1.3 + lv * 7, (y - 1) * 2.1);
        if (hw > 0.78 && hw <= 0.93) {
          g.fillStyle = rgba(TH.deep, 0.6); g.fillRect(X + 7, Y + 1, 16, 9.5);
          g.fillStyle = TH.pipe; g.fillRect(X + 8, Y + 2, 14, 7.5);
          g.fillStyle = rgba(TH.deep, 0.55); for (let k = 0; k < 3; k++) g.fillRect(X + 9.5, Y + 3.4 + k * 2, 11, 1);
        }
      }
    }
    // ledges and lit or shaded edges. Light comes from the right, where the sun is.
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (!sol(x, y)) continue;
      const X = x * T, Y = y * T;
      if (!sol(x + 1, y)) { g.fillStyle = "rgba(255,255,255,0.2)"; g.fillRect(X + T - 3.5, Y, 3.5, T + 0.5); }
      if (!sol(x - 1, y)) { g.fillStyle = rgba(TH.deep, 0.45); g.fillRect(X, Y, 4.5, T + 0.5); }
      if (!sol(x, y + 1)) { g.fillStyle = rgba(TH.deep, 0.6); g.fillRect(X, Y + T - 5.5, T + 0.5, 5.5); }
      if (!sol(x, y - 1)) {
        g.fillStyle = TH.cap; g.fillRect(X, Y, T + 0.5, 7.5);
        g.fillStyle = TH.capHi; g.fillRect(X, Y, T + 0.5, 2.6);
        g.fillStyle = rgba(TH.deep, 0.5); g.fillRect(X, Y + 7.5, T + 0.5, 2.2);
        g.fillStyle = rgba(TH.deep, 0.16); g.fillRect(X, Y + 9.7, T + 0.5, 5);
        if (mod(x, 3) === 0) { g.fillStyle = rgba(TH.deep, 0.28); g.fillRect(X, Y + 2.6, 1.2, 4.9); }
      }
    }
    // the outline: every edge of every solid tile, exactly on the grid line
    g.strokeStyle = TH.line; g.lineWidth = 2.2; g.lineCap = "square";
    g.beginPath();
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (!sol(x, y)) continue;
      const X = x * T, Y = y * T;
      if (!sol(x, y - 1)) { g.moveTo(X, Y); g.lineTo(X + T, Y); }
      if (!sol(x, y + 1)) { g.moveTo(X, Y + T); g.lineTo(X + T, Y + T); }
      if (!sol(x - 1, y)) { g.moveTo(X, Y); g.lineTo(X, Y + T); }
      if (!sol(x + 1, y)) { g.moveTo(X + T, Y); g.lineTo(X + T, Y + T); }
    }
    g.stroke();
  }

  function getChunk(cx, cy, sc) {
    const key = cx + "," + cy;
    let k = chunks.get(key);
    if (k) { k.use = ++tick; return k; }
    const tx0 = cx * CH, ty0 = cy * CH;
    // nothing to paint? remember that and skip the canvas
    let any = false;
    for (let y = ty0 - 1; y <= ty0 + CH && !any; y++) for (let x = tx0 - 1; x <= tx0 + CH; x++) if (sol(x, y)) { any = true; break; }
    const bx0 = tx0 * T, by0 = ty0 * T, bx1 = bx0 + CH * T, by1 = by0 + CH * T;
    if (!any) any = decor.some((d) => !(d.x + 60 < bx0 || d.x - 10 > bx1 || d.y < by0 || d.y - 96 > by1));
    k = { cv: null, dx: Math.round(bx0 * sc), dy: Math.round(by0 * sc), use: ++tick };
    if (any) {
      if (chunks.size >= CHUNK_KEEP) {
        let old = null, ok = null;
        for (const [kk, v] of chunks) if (v.cv && (!old || v.use < old.use)) { old = v; ok = kk; }
        if (old) { pool.push(old.cv); chunks.delete(ok); }
      }
      const size = Math.ceil(CH * T * sc) + 3, cv = pool.pop() || document.createElement("canvas");
      cv.width = size; cv.height = size;
      const g = cv.getContext("2d");
      g.setTransform(sc, 0, 0, sc, -k.dx, -k.dy);
      const pad = 4 / sc;
      paintDecor(g, bx0 - pad, bx1 + pad, by0 - pad, by1 + pad);
      paintRoofs(g, tx0 - 1, tx0 + CH, ty0 - 1, ty0 + CH);
      k.cv = cv;
    }
    chunks.set(key, k);
    return k;
  }

  /** Blits the baked roofs. dx, dy: the camera in device pixels. Leaves ctx with an identity transform. */
  function terrain(ctx, sc, dx, dy, pw, ph) {
    if (sc !== chunkS) { chunkS = sc; clearChunks(); pool.length = 0; }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const step = CH * T * sc;
    const cx0 = Math.floor((dx - 2) / step), cx1 = Math.floor((dx + pw + 2) / step), cy0 = Math.floor((dy - 2) / step), cy1 = Math.floor((dy + ph + 2) / step);
    for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
      const k = getChunk(cx, cy, sc);
      if (k.cv) ctx.drawImage(k.cv, k.dx - dx, k.dy - dy);
    }
  }
  /** Straight to the given context, for the poster (any zoom). */
  function paintWorld(g, x0, x1, y0, y1) { paintDecor(g, x0 * T, (x1 + 1) * T, y0 * T, (y1 + 1) * T); paintRoofs(g, x0, x1, y0, y1); }

  return { setLevel, backdrop, terrain, paintWorld, get theme() { return TH; } };
}
