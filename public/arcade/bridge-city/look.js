// Bridge City look: the facade tile set, the street tile set, the materials that draw them, and the water.
// Everything is painted in code on small canvases, once, and packed into two array textures (one layer per tile),
// so every wall in the city is still a single draw call and tiles repeat cleanly at any distance.
import * as THREE from "../vendor/three.module.min.js";
import { math } from "../kit/kit.js";
import { canvasTex } from "./geom.js";

const S = 128, COLS = 8;
// Facade tiles are laid out on a 128 unit grid and painted at twice that (256 px a tile), so windows, frames and
// sign lettering stay crisp when you stand at a wall. Machines short on memory paint them at 128 px.
const HD = typeof navigator !== "undefined" && navigator.deviceMemory && navigator.deviceMemory < 8 ? 1 : 2;
const FONT = 'ui-rounded, "SF Pro Rounded", "Nunito", "Varela Round", system-ui, -apple-system, "Segoe UI", sans-serif';
/** Shop names: all invented, short, and a little bit about math. */
export const SIGN_NAMES = [
  "Pi Pies", "Sum Sweets", "Angle Cafe", "Slope Bikes", "Graph Books", "Vertex Toys", "Median Diner", "Odd Socks",
  "Even Bakery", "Axis Arcade", "Root Flowers", "Cube Ice", "Tangent Tacos", "Factor Tools", "Decimal Donuts", "Digit Games",
  "Fraction Pizza", "Radius Records", "Square Meals", "Prime Pets",
  "Garage", "Hotel", "Bike Shop", "Car Wash", "Bus Stop", "Harbor Depot",
];
/** Flat colors that glow at night (signal lamps, porch lights). They sit after the signs in the tile set. */
const GLOWS = { red: "#ff4b3e", amber: "#ffb52e", green: "#38e07b", warm: "#ffe2a0", cool: "#dff1ff", pink: "#ff7ab0" };
const SIGN_BG = ["#e2504c", "#2f7fd6", "#1f9d7a", "#f0a12b", "#7a5bd0", "#e2668f", "#22a3b8", "#394a6b"];

/** Rows of a canvas region copied bottom-up into one layer of an array texture. */
function copyLayer(ctx, sx, sy, size, out, layer) {
  const src = ctx.getImageData(sx, sy, size, size).data, row = size * 4, base = layer * size * row;
  for (let y = 0; y < size; y++) out.set(src.subarray((size - 1 - y) * row, (size - y) * row), base + y * row);
}
function arrayTex(data, size, layers, srgb, aniso) {
  const t = new THREE.DataArrayTexture(data, size, size, layers);
  t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true; t.anisotropy = aniso;
  t.needsUpdate = true;
  return t;
}

/**
 * The facade tile set. Returns { tex, mask, T: name -> layer, SIGN: [[left layer, right layer], ...] }.
 * Mask channels: red = window glass (lit at night, window by window), green = always glows at night
 * (shop windows, signs), blue = trim that keeps its own color instead of the wall tint.
 */
export function makeFacades() {
  const TILE_ROWS = 4, SIGN_ROWS = Math.ceil((SIGN_NAMES.length * 2 + Object.keys(GLOWS).length) / COLS);
  const cv = document.createElement("canvas"), mk = document.createElement("canvas");
  cv.width = mk.width = S * COLS * HD; cv.height = mk.height = S * (TILE_ROWS + SIGN_ROWS) * HD;
  const c = cv.getContext("2d", { willReadFrequently: true }), m = mk.getContext("2d", { willReadFrequently: true });
  c.scale(HD, HD); m.scale(HD, HD); // everything below is drawn in 128 unit tiles
  const Z = S * HD;
  const T = {}, SIGN = [], GLOW = {};
  // art: the painted sheets from loadArt (walls, shops) once they are in; null means every surface is drawn in code
  let r, idx, art = null;
  /** One cell of art/walls.webp (4 across, 2 down), laid over the whole tile. */
  const WALL_CELL = { brick: 0, siding: 1, metal: 2, stone: 3, panel: 4, stucco: 5, shingle: 6, planks: 7 };
  const cell = (name) => { const i = WALL_CELL[name]; const n = art.walls.width / 4; c.drawImage(art.walls, (i % 4) * n, Math.floor(i / 4) * n, n, n, 0, 0, S, S); };
  /** One window display of art/shops.webp (a w x h patch starting sx along the sheet) behind the glass at x, y. */
  const display = (sx, sw, sh, x, y, w, h) => c.drawImage(art.shops, sx, 0, sw, sh, x, y, w, h);
  const C = (style, x, y, w, h) => { c.fillStyle = style; c.fillRect(x, y, w, h); };
  const MK = { r: "#f00", g: "#0f0", b: "#00f", 0: "#000", y: "#ff0" };
  const M = (ch, x, y, w, h) => { m.fillStyle = MK[ch]; m.fillRect(x, y, w, h); };
  const tile = (name, fn) => {
    const col = idx % COLS, row = Math.floor(idx / COLS);
    for (const k of [c, m]) { k.save(); k.translate(col * S, row * S); k.beginPath(); k.rect(0, 0, S, S); k.clip(); }
    fn();
    c.restore(); m.restore();
    T[name] = idx++;
  };
  // ----- wall surfaces: drawn pale, because the wall color comes from the building -----
  const wall = (kind) => {
    if (art && art.walls) {
      cell(WALL_CELL[kind] === undefined ? "stucco" : kind);
      // a concrete panel keeps its drawn joints: the painting only brings the surface
      if (kind === "panel") { C("rgba(30,35,50,0.16)", 0, S - 3, S, 3); C("rgba(255,255,255,0.6)", 0, 0, S, 2); C("rgba(30,35,50,0.1)", 0, 0, 1.5, S); C("rgba(30,35,50,0.1)", S - 1.5, 0, 1.5, S); }
      return;
    }
    if (kind === "brick") {
      C("#d6d2cc", 0, 0, S, S);
      for (let y = 0; y < S; y += 8) for (let x = -8; x < S; x += 16) { const o = (y / 8) % 2 ? 8 : 0; C(r() < 0.5 ? `rgba(60,30,20,${0.03 + r() * 0.12})` : `rgba(255,236,214,${0.05 + r() * 0.16})`, x + o, y, 16, 8); }
      c.fillStyle = "rgba(255,250,242,0.62)";
      for (let y = 0; y < S; y += 8) { c.fillRect(0, y, S, 1.2); const o = (y / 8) % 2 ? 8 : 0; for (let x = o; x < S; x += 16) c.fillRect(x, y, 1.2, 8); }
    } else if (kind === "siding") {
      C("#f1efeb", 0, 0, S, S);
      for (let y = 0; y < S; y += 10.67) { C("rgba(40,40,50,0.2)", 0, y + 9, S, 1.67); C("rgba(255,255,255,0.5)", 0, y, S, 1.4); C("rgba(40,40,50,0.05)", 0, y + 5, S, 4); }
    } else if (kind === "metal") {
      C("#e6e6e4", 0, 0, S, S);
      for (let x = 0; x < S; x += 8) { C("rgba(255,255,255,0.55)", x, 0, 2.5, S); C("rgba(30,35,45,0.2)", x + 5, 0, 2.5, S); }
      C("rgba(30,35,45,0.12)", 0, 0, S, 2);
    } else if (kind === "stone") {
      C("#e6e3dd", 0, 0, S, S);
      for (let y = 0; y < S; y += 32) for (let x = -32; x < S; x += 64) { const o = (y / 32) % 2 ? 32 : 0; C(`rgba(${r() < 0.5 ? "0,0,0" : "255,255,255"},${0.03 + r() * 0.07})`, x + o, y, 64, 32); C("rgba(40,40,50,0.22)", x + o, y + 30, 64, 2); C("rgba(40,40,50,0.22)", x + o + 62, y, 2, 32); C("rgba(255,255,255,0.5)", x + o, y, 64, 1.5); }
    } else if (kind === "panel") {
      C("#f0efec", 0, 0, S, S);
      C("rgba(30,35,50,0.16)", 0, S - 3, S, 3); C("rgba(255,255,255,0.6)", 0, 0, S, 2); C("rgba(30,35,50,0.1)", 0, 0, 1.5, S); C("rgba(30,35,50,0.1)", S - 1.5, 0, 1.5, S);
    } else {
      C("#f2f0ec", 0, 0, S, S);
      for (let i = 0; i < 90; i++) C(`rgba(${r() < 0.5 ? "0,0,0" : "255,255,255"},${0.03 + r() * 0.05})`, r() * S, r() * S, 2 + r() * 5, 1.5 + r() * 2);
      C("rgba(30,35,50,0.07)", 0, S - 2, S, 2);
    }
  };
  const glass = (x, y, w, h, top = "#86b6ea", bot = "#2e5590", streak = 0.17) => {
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, top); g.addColorStop(1, bot);
    c.fillStyle = g; c.fillRect(x, y, w, h);
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.fillStyle = `rgba(255,255,255,${streak})`; c.beginPath(); c.moveTo(x + w * 0.1, y + h); c.lineTo(x + w * 0.5, y); c.lineTo(x + w * 0.78, y); c.lineTo(x + w * 0.38, y + h); c.fill();
    c.fillStyle = "rgba(8,16,36,0.3)"; c.fillRect(x, y, w, 3.5); c.fillRect(x, y, 2, h);
    c.restore();
    M("r", x, y, w, h);
  };
  /** A framed window. o: frame color, fw frame width, cols, rows, sill, blind (0..1 height of a pale blind), top/bot glass colors. */
  const win = (x, y, w, h, o = {}) => {
    const fc = o.frame || "#ffffff", fw = o.fw ?? 3.5;
    C("rgba(20,20,35,0.2)", x - fw - 1, y - fw + 2, w + fw * 2 + 2, h + fw * 2 + 2);
    C(fc, x - fw, y - fw, w + fw * 2, h + fw * 2); M("b", x - fw, y - fw, w + fw * 2, h + fw * 2);
    glass(x, y, w, h, o.top, o.bot);
    if (o.blind) { C("rgba(250,244,228,0.9)", x, y, w, h * o.blind); C("rgba(120,110,90,0.35)", x, y + h * o.blind - 1.5, w, 1.5); }
    const cols = o.cols ?? 2, rows = o.rows ?? 2, t = o.bar ?? 2.5;
    for (let i = 1; i < cols; i++) { C(fc, x + (w * i) / cols - t / 2, y, t, h); M("b", x + (w * i) / cols - t / 2, y, t, h); }
    for (let i = 1; i < rows; i++) { C(fc, x, y + (h * i) / rows - t / 2, w, t); M("b", x, y + (h * i) / rows - t / 2, w, t); }
    if (o.sill !== false) { C("#ffffff", x - fw - 3, y + h + fw, w + fw * 2 + 6, 4); M("b", x - fw - 3, y + h + fw, w + fw * 2 + 6, 4); C("rgba(20,20,35,0.22)", x - fw - 3, y + h + fw + 4, w + fw * 2 + 6, 3); }
  };

  const paint = () => {
  r = math.rng(77); idx = 0; SIGN.length = 0;
  c.textAlign = "start"; c.textBaseline = "alphabetic";
  m.fillStyle = "#000"; m.fillRect(0, 0, mk.width, mk.height);
  // ----- 32 facade tiles -----
  tile("sash", () => { wall("stucco"); win(37, 26, 54, 72, { cols: 2, rows: 2 }); });
  tile("pair", () => { wall("panel"); win(20, 22, 34, 78, { cols: 1, rows: 3 }); win(74, 22, 34, 78, { cols: 1, rows: 3 }); });
  tile("arch", () => {
    wall("brick");
    for (const k of [c, m]) { k.save(); k.beginPath(); k.moveTo(34, 104); k.lineTo(34, 52); k.arc(64, 52, 30, Math.PI, 0); k.lineTo(94, 104); k.closePath(); }
    c.fillStyle = "#fffaf0"; c.fill(); m.fillStyle = MK.b; m.fill(); c.restore(); m.restore();
    for (const k of [c, m]) { k.save(); k.beginPath(); k.moveTo(39, 100); k.lineTo(39, 52); k.arc(64, 52, 25, Math.PI, 0); k.lineTo(89, 100); k.closePath(); k.clip(); }
    glass(34, 22, 60, 82); C("#fffaf0", 62.5, 22, 3, 82); M("b", 62.5, 22, 3, 82); C("#fffaf0", 34, 62, 60, 3); M("b", 34, 62, 60, 3);
    c.restore(); m.restore();
    C("#fffaf0", 28, 104, 72, 5); M("b", 28, 104, 72, 5); C("rgba(20,20,35,0.22)", 28, 109, 72, 3);
  });
  tile("balc", () => {
    wall("stucco"); win(40, 20, 48, 88, { cols: 2, rows: 1, sill: false, blind: 0.22 });
    C("#3b4252", 26, 70, 76, 3); M("b", 26, 70, 76, 3); C("#3b4252", 26, 108, 76, 5); M("b", 26, 108, 76, 5);
    for (let x = 27; x < 102; x += 7) { C("#3b4252", x, 70, 2, 40); M("b", x, 70, 2, 40); }
    C("rgba(20,20,35,0.25)", 26, 113, 76, 3);
  });
  tile("brickwin", () => {
    wall("brick"); C("#efe9dc", 28, 18, 72, 9); M("b", 28, 18, 72, 9);
    win(34, 30, 60, 66, { cols: 2, rows: 2, frame: "#f6f1e6" });
  });
  tile("grid", () => {
    C("#e9eef5", 0, 0, S, S); M("b", 0, 0, S, S);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) glass(4 + i * 62, 4 + j * 62, 58, 58, j ? "#5f8fd0" : "#8fbdee", j ? "#2a4f8c" : "#4d7dc0", 0.14);
    C("rgba(20,30,60,0.35)", 0, S - 3, S, 3);
  });
  tile("band", () => {
    wall("panel"); C("rgba(20,30,50,0.1)", 0, 84, S, 44);
    C("#2b3345", 0, 10, S, 74); M("b", 0, 10, S, 74);
    for (let i = 0; i < 3; i++) glass(2 + i * 42.2, 13, 39.6, 68, "#7fb0e6", "#2a4c84", 0.15);
    C("rgba(255,255,255,0.55)", 0, 84, S, 2.5);
  });
  tile("fin", () => {
    C("#f4f6f9", 0, 0, S, S); M("b", 0, 0, S, S);
    for (let i = 0; i < 4; i++) glass(5 + i * 32, 0, 22, S, "#7db0e8", "#3a66a8", 0.12);
    C("#dfe5ee", 0, S - 12, S, 12); M("b", 0, S - 12, S, 12); C("rgba(20,30,60,0.3)", 0, S - 13, S, 1.5);
    for (let i = 0; i < 4; i++) C("rgba(20,30,60,0.14)", 27 + i * 32, 0, 2, S);
  });
  tile("office", () => {
    wall("panel"); C("rgba(20,25,40,0.14)", 9, 17, 110, 96);
    C("#262d3d", 11, 19, 106, 90); M("b", 11, 19, 106, 90);
    for (let i = 0; i < 3; i++) glass(14 + i * 34, 22, 32, 84, "#6d9cd6", "#223f72", 0.16);
    for (let i = 0; i < 3; i++) if (r() < 0.6) C("rgba(246,240,225,0.85)", 14 + i * 34, 22, 32, 10 + r() * 26);
  });
  tile("shop", () => {
    wall("stone"); C("#2a3140", 6, 10, 116, 112); M("b", 6, 10, 116, 112);
    const g = c.createLinearGradient(0, 30, 0, 104); g.addColorStop(0, "#a9cdee"); g.addColorStop(1, "#5c86b8");
    c.fillStyle = g; c.fillRect(10, 30, 108, 76); M("g", 10, 30, 108, 76);
    // a display: shelves with little boxes, and a pale back wall
    if (art && art.shops) display(0, 216, 152, 10, 30, 108, 76);
    else {
      C("rgba(255,246,222,0.55)", 10, 30, 108, 76);
      for (let j = 0; j < 2; j++) { C("rgba(110,80,50,0.75)", 16, 66 + j * 26, 96, 3); for (let i = 0; i < 7; i++) if (r() < 0.8) { const hh = 8 + r() * 12; C(["#e2504c", "#2f7fd6", "#f0a12b", "#1f9d7a", "#e2668f", "#fffdf5"][Math.floor(r() * 6)], 19 + i * 13, 66 + j * 26 - hh, 9, hh); } }
    }
    c.fillStyle = "rgba(255,255,255,0.2)"; c.beginPath(); c.moveTo(20, 106); c.lineTo(58, 30); c.lineTo(80, 30); c.lineTo(42, 106); c.fill();
    C("#8fb6e0", 10, 14, 108, 12); M("r", 10, 14, 108, 12); C("#2a3140", 62, 14, 3, 12); M("b", 62, 14, 3, 12);
    C("#39414f", 6, 108, 116, 14); C("rgba(255,255,255,0.12)", 6, 108, 116, 2);
  });
  tile("door", () => {
    wall("stone"); C("#2a3140", 30, 12, 68, 116); M("b", 30, 12, 68, 116);
    C("#8fb6e0", 34, 16, 60, 14); M("r", 34, 16, 60, 14);
    for (const x of [34, 65]) { const g = c.createLinearGradient(0, 34, 0, 124); g.addColorStop(0, "#9cc4ea"); g.addColorStop(1, "#4f79ac"); c.fillStyle = g; c.fillRect(x, 34, 29, 90); M("g", x, 34, 29, 90); C("rgba(255,246,222,0.35)", x, 34, 29, 90); }
    C("#e9d9a8", 59, 74, 2.5, 16); C("#e9d9a8", 66.5, 74, 2.5, 16);
    C("#8b8f98", 22, 124, 84, 4);
  });
  tile("garage", () => {
    wall("stucco"); C("#434a59", 12, 20, 104, 108); M("b", 12, 20, 104, 108);
    for (let y = 24; y < 126; y += 9) { C("#dfe3ea", 15, y, 98, 7); C("rgba(255,255,255,0.6)", 15, y, 98, 1.5); C("rgba(20,25,40,0.25)", 15, y + 6, 98, 1.5); }
    C("#9aa2b1", 54, 112, 20, 4);
  });
  tile("plain", () => wall("stucco"));
  tile("brick", () => wall("brick"));
  tile("sidingwin", () => {
    wall("siding"); win(42, 30, 44, 56, { cols: 2, rows: 2 });
    for (const x of [24, 91]) { C("#4a6a8a", x, 26, 13, 64); M("b", x, 26, 13, 64); for (let y = 30; y < 88; y += 6) C("rgba(255,255,255,0.22)", x + 2, y, 9, 1.5); }
    C("#6aa84f", 36, 96, 56, 7); M("b", 36, 96, 56, 7); for (let i = 0; i < 7; i++) { C(["#f25c78", "#ffd23f", "#ffffff"][i % 3], 39 + i * 7.5, 93, 4, 4); M("b", 39 + i * 7.5, 93, 4, 4); }
  });
  tile("siding", () => wall("siding"));
  tile("housedoor", () => {
    wall("siding"); C("#ffffff", 40, 22, 48, 106); M("b", 40, 22, 48, 106);
    C("#a8553a", 45, 27, 38, 101); C("rgba(0,0,0,0.14)", 49, 62, 30, 28); C("rgba(0,0,0,0.14)", 49, 96, 30, 26);
    glass(50, 32, 28, 22, "#bfe0f7", "#7fb0dc", 0.2); C("#f3d27a", 76, 80, 4, 4);
    C("#f6d98a", 94, 34, 7, 9); M("g", 94, 34, 7, 9); C("#39414f", 93, 31, 9, 3); M("b", 93, 31, 9, 3);
  });
  tile("metal", () => wall("metal"));
  tile("metaldoor", () => {
    wall("metal"); C("#4a5160", 14, 18, 100, 110); M("b", 14, 18, 100, 110);
    for (let x = 18; x < 110; x += 12) { C("#8e97a8", x, 22, 10, 102); C("rgba(255,255,255,0.3)", x, 22, 2, 102); }
    C("#2f3542", 10, 12, 108, 6); M("b", 10, 12, 108, 6);
    for (let x = 14; x < 114; x += 14) { C("#f2c230", x, 120, 7, 8); C("#2a2f3a", x + 7, 120, 7, 8); }
  });
  tile("hotel", () => {
    wall("stucco"); win(38, 28, 52, 70, { cols: 2, rows: 1, blind: 0.3 });
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? "#ffffff" : "#d2573f"; c.beginPath(); c.moveTo(30 + i * 11.3, 14); c.lineTo(41.3 + i * 11.3, 14); c.lineTo(41.3 + i * 11.3, 27); c.lineTo(30 + i * 11.3, 27); c.fill(); }
    M("b", 30, 14, 68, 13); C("rgba(20,20,35,0.2)", 30, 27, 68, 3);
  });
  tile("shingle", () => {
    if (art && art.walls) return cell("shingle");
    C("#e9e6e0", 0, 0, S, S);
    for (let y = 0; y < S; y += 16) for (let x = -16; x < S; x += 16) { const o = (y / 16) % 2 ? 8 : 0; C(`rgba(${r() < 0.5 ? "0,0,0" : "255,255,255"},${0.04 + r() * 0.12})`, x + o, y, 16, 16); C("rgba(20,20,30,0.3)", x + o, y + 13.5, 16, 2.5); C("rgba(20,20,30,0.16)", x + o + 14.5, y, 1.5, 14); }
  });
  tile("container", () => {
    C("#f2f1ee", 0, 0, S, S);
    for (let x = 6; x < S - 6; x += 7) { C("rgba(255,255,255,0.55)", x, 8, 2.5, S - 16); C("rgba(20,25,40,0.2)", x + 4, 8, 2.5, S - 16); }
    C("rgba(20,25,40,0.2)", 0, S - 7, S, 7); C("rgba(20,25,40,0.14)", 0, 7, S, 2); C("rgba(20,25,40,0.14)", S - 6, 0, 6, S); C("rgba(255,255,255,0.5)", 0, 0, S, 6); C("rgba(255,255,255,0.5)", 0, 0, 5, S);
    C("#f4f4f4", 40, 44, 48, 26); M("b", 40, 44, 48, 26); C("#394a6b", 44, 50, 40, 5); C("#394a6b", 44, 59, 26, 5);
  });
  tile("school", () => { wall("brick"); C("#efe9dc", 14, 14, 100, 8); M("b", 14, 14, 100, 8); win(22, 26, 84, 72, { cols: 4, rows: 3, frame: "#f6f1e6", bar: 2 }); });
  tile("dark", () => {
    C("#dfe6f0", 0, 0, S, S); M("b", 0, 0, S, S);
    for (let i = 0; i < 3; i++) glass(3 + i * 42, 3, 38, 104, "#4f7fc0", "#16305f", 0.12);
    C("#c2cbd8", 0, 108, S, 20); C("rgba(20,30,60,0.3)", 0, 107, S, 2);
  });
  tile("stone", () => wall("stone"));
  tile("planks", () => {
    if (art && art.walls) return cell("planks");
    C("#efe7d6", 0, 0, S, S);
    for (let x = 0; x < S; x += 16) { C(`rgba(${r() < 0.5 ? "70,40,10" : "255,240,210"},${0.05 + r() * 0.14})`, x, 0, 16, S); C("rgba(50,30,10,0.38)", x + 14.5, 0, 1.5, S); const y = r() * S; C("rgba(50,30,10,0.3)", x, y, 14.5, 1.5); }
  });
  tile("clock", () => {
    C("#fffdf5", 0, 0, S, S); M("g", 0, 0, S, S);
    c.strokeStyle = "#1e3a8a"; c.lineWidth = 6; c.beginPath(); c.arc(64, 64, 56, 0, 6.283); c.stroke();
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; c.lineWidth = i % 3 ? 3 : 6; c.beginPath(); c.moveTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44); c.lineTo(64 + Math.cos(a) * 51, 64 + Math.sin(a) * 51); c.stroke(); }
    c.lineCap = "round"; c.lineWidth = 7; c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 28); c.stroke(); c.lineWidth = 8; c.beginPath(); c.moveTo(64, 64); c.lineTo(88, 64); c.stroke();
    c.fillStyle = "#e2504c"; c.beginPath(); c.arc(64, 64, 6, 0, 6.283); c.fill();
  });
  tile("glasswall", () => {
    C("#e9eef5", 0, 0, S, S); M("b", 0, 0, S, S);
    glass(3, 3, 122, 122, "#93c2f0", "#3f6fb2", 0.2); C("#e9eef5", 62.5, 0, 3, S); M("b", 62.5, 0, 3, S);
  });
  tile("brickdoor", () => {
    wall("brick"); C("#f6f1e6", 40, 22, 48, 106); M("b", 40, 22, 48, 106);
    C("#3f6b6b", 45, 27, 38, 101); C("rgba(0,0,0,0.16)", 49, 62, 30, 28); C("rgba(0,0,0,0.16)", 49, 96, 30, 26);
    glass(50, 32, 28, 22, "#bfe0f7", "#7fb0dc", 0.2); C("#f3d27a", 76, 80, 4, 4);
    C("#f6d98a", 94, 34, 7, 9); M("g", 94, 34, 7, 9); C("#39414f", 93, 31, 9, 3); M("b", 93, 31, 9, 3);
  });
  tile("sidingwide", () => { wall("siding"); win(22, 34, 84, 50, { cols: 3, rows: 1 }); });
  tile("shop2", () => { // a cafe: warm inside, a counter, hanging lamps
    wall("stone"); C("#3a2f2a", 6, 10, 116, 112); M("b", 6, 10, 116, 112);
    const g = c.createLinearGradient(0, 16, 0, 106); g.addColorStop(0, "#f3d9a4"); g.addColorStop(1, "#c98f58"); c.fillStyle = g; c.fillRect(10, 16, 108, 90); M("g", 10, 16, 108, 90);
    if (art && art.shops) display(216, 216, 180, 10, 16, 108, 90);
    else {
      C("rgba(90,55,30,0.85)", 10, 84, 108, 22); C("rgba(255,255,255,0.25)", 10, 84, 108, 2);
      for (const x of [30, 64, 98]) { C("rgba(60,40,25,0.8)", x - 0.75, 16, 1.5, 20); c.fillStyle = "#fff3c4"; c.beginPath(); c.arc(x, 40, 6, 0, 6.283); c.fill(); }
      for (const x of [22, 50, 78, 104]) { c.fillStyle = "rgba(60,40,30,0.8)"; c.beginPath(); c.arc(x, 72, 6, 0, 6.283); c.fill(); c.fillRect(x - 5, 76, 10, 9); }
    }
    c.fillStyle = "rgba(255,255,255,0.16)"; c.beginPath(); c.moveTo(70, 106); c.lineTo(100, 16); c.lineTo(116, 16); c.lineTo(86, 106); c.fill();
    C("#3a2f2a", 62.5, 16, 3, 90); M("b", 62.5, 16, 3, 90); C("#4a3d36", 6, 108, 116, 14);
  });
  tile("shop3", () => { // a clothes or toy shop: three tall panes with a figure in each
    wall("stone"); C("#f4f1ea", 6, 10, 116, 112); M("b", 6, 10, 116, 112);
    for (let i = 0; i < 3; i++) {
      const x = 11 + i * 36; const g = c.createLinearGradient(0, 16, 0, 108); g.addColorStop(0, "#bfe0f2"); g.addColorStop(1, "#7fb0d0"); c.fillStyle = g; c.fillRect(x, 16, 33, 92); M("g", x, 16, 33, 92);
      if (art && art.shops) { display(432 + (x - 11) * 2, 66, 184, x, 16, 33, 92); continue; }
      C("rgba(255,250,235,0.5)", x, 16, 33, 92);
      const col = ["#e2504c", "#2f7fd6", "#f0a12b", "#1f9d7a", "#7a5bd0"][Math.floor(r() * 5)];
      c.fillStyle = "#f2d5b8"; c.beginPath(); c.arc(x + 16.5, 46, 6, 0, 6.283); c.fill(); C(col, x + 8.5, 53, 16, 26); C("#39414f", x + 10.5, 79, 5, 22); C("#39414f", x + 17.5, 79, 5, 22);
      C("rgba(200,190,170,0.9)", x, 101, 33, 7);
    }
    c.fillStyle = "rgba(255,255,255,0.18)"; c.beginPath(); c.moveTo(14, 108); c.lineTo(44, 16); c.lineTo(58, 16); c.lineTo(28, 108); c.fill();
    C("#d9d4c8", 6, 110, 116, 12);
  });

  // ----- signs: each is two layers wide -----
  c.textAlign = "center"; c.textBaseline = "middle";
  SIGN_NAMES.forEach((name, i) => {
    const slot = TILE_ROWS * COLS + i * 2, x = (slot % COLS) * S, y = Math.floor(slot / COLS) * S, W = S * 2, H = S;
    const bg = SIGN_BG[(i * 3) % SIGN_BG.length];
    C(bg, x, y, W, H);
    // a sign is four times as wide as it is tall but gets a 2:1 patch, so everything is drawn at half width
    c.fillStyle = "rgba(255,255,255,0.92)"; c.fillRect(x + 6, y + 12, W - 12, 7); c.fillRect(x + 6, y + H - 19, W - 12, 7); c.fillRect(x + 6, y + 12, 3.5, H - 24); c.fillRect(x + W - 9.5, y + 12, 3.5, H - 24);
    c.save(); c.translate(x + W / 2, y + H / 2 + 3); c.scale(0.5, 1);
    let fs = 80; c.font = `800 ${fs}px ${FONT}`;
    const tw = c.measureText(name).width; if (tw > (W - 40) * 2) fs *= ((W - 40) * 2) / tw;
    c.font = `800 ${fs}px ${FONT}`; c.fillStyle = "rgba(0,0,0,0.22)"; c.fillText(name, 4, 4); c.fillStyle = "#ffffff"; c.fillText(name, 0, 0);
    c.restore();
    SIGN.push([slot, slot + 1]);
  });

  // ----- glow colors -----
  let gi = TILE_ROWS * COLS + SIGN_NAMES.length * 2;
  for (const k of Object.keys(GLOWS)) { C(GLOWS[k], (gi % COLS) * S, Math.floor(gi / COLS) * S, S, S); GLOW[k] = gi++; }
  return gi;
  };
  const layers = paint();
  const data = new Uint8Array(layers * Z * Z * 4), mdata = new Uint8Array(TILE_ROWS * COLS * Z * Z * 4);
  const bake = () => { for (let i = 0; i < layers; i++) copyLayer(c, (i % COLS) * Z, Math.floor(i / COLS) * Z, Z, data, i); };
  bake();
  for (let i = 0; i < TILE_ROWS * COLS; i++) copyLayer(m, (i % COLS) * Z, Math.floor(i / COLS) * Z, Z, mdata, i);
  const tex = arrayTex(data, Z, layers, true, 8);
  /** Paints the tiles again over the painted sheets (a: what loadArt gave). Windows, frames and the night masks are the same either way, so only the color layers change. */
  const upgrade = (a) => { art = a; paint(); bake(); tex.needsUpdate = true; };
  return { tex, mask: arrayTex(mdata, Z, TILE_ROWS * COLS, false, 4), T, SIGN, GLOW, maskLayers: TILE_ROWS * COLS, glowFrom: TILE_ROWS * COLS + SIGN_NAMES.length * 2, upgrade };
}

/** Street tile set, 512 px a layer. Returns { tex, G: name -> layer }. */
export function makeGround() {
  const Z = 512, names = ["road", "avenue", "lane", "walk", "asphalt", "zebra", "paving"];
  const cv = document.createElement("canvas"); cv.width = Z * names.length; cv.height = Z;
  const c = cv.getContext("2d", { willReadFrequently: true }), G = {};
  let r = math.rng(31), art = null; // art: painted surfaces, once they have loaded
  const U = Z / 9; // pixels per world unit across a 9 unit road
  const asphalt = (x0, w, base = "#40444f") => {
    if (art && art.asphalt) { c.drawImage(art.asphalt, x0, 0, w, Z); return; }
    c.fillStyle = base; c.fillRect(x0, 0, w, Z);
    for (let i = 0; i < (w * Z) / 260; i++) { c.fillStyle = `rgba(${r() < 0.55 ? "255,255,255" : "0,0,0"},${0.02 + r() * 0.06})`; c.fillRect(x0 + r() * w, r() * Z, 1.5 + r() * 3, 1.5 + r() * 3); }
  };
  const road = (i, kind) => {
    const x0 = i * Z; asphalt(x0, Z);
    c.save(); c.beginPath(); c.rect(x0, 0, Z, Z); c.clip();
    // worn wheel tracks and a patch or two
    for (const o of [-3.05, -1.55, 1.55, 3.05]) { const g = c.createLinearGradient(x0 + Z / 2 + o * U - 22, 0, x0 + Z / 2 + o * U + 22, 0); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.5, "rgba(10,12,20,0.13)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(x0 + Z / 2 + o * U - 22, 0, 44, Z); }
    c.fillStyle = "rgba(20,22,30,0.2)"; c.fillRect(x0 + 120 + r() * 60, 300, 70, 44); c.fillStyle = "rgba(255,255,255,0.035)"; c.fillRect(x0 + 300, 90, 90, 60);
    c.strokeStyle = "rgba(14,16,24,0.32)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + 70, 0); c.bezierCurveTo(x0 + 120, 120, x0 + 60, 260, x0 + 96, 512); c.stroke();
    // gutters, edge lines, center line
    c.fillStyle = "rgba(12,14,22,0.42)"; c.fillRect(x0, 0, 9, Z); c.fillRect(x0 + Z - 9, 0, 9, Z);
    c.fillStyle = "rgba(245,247,250,0.86)";
    if (kind !== "lane") { c.fillRect(x0 + 20, 0, 6, Z); c.fillRect(x0 + Z - 26, 0, 6, Z); }
    if (kind === "avenue") {
      c.fillStyle = "#f2c230"; c.fillRect(x0 + Z / 2 - 9, 0, 6, Z); c.fillRect(x0 + Z / 2 + 3, 0, 6, Z);
      c.fillStyle = "rgba(245,247,250,0.8)"; for (const y of [0, 256]) { c.fillRect(x0 + 26, y, 62, 5); c.fillRect(x0 + Z - 88, y, 62, 5); }
    } else if (kind === "lane") {
      c.fillStyle = "rgba(245,247,250,0.7)"; c.fillRect(x0 + Z / 2 - 3, 20, 6, 110); c.fillRect(x0 + Z / 2 - 3, 276, 6, 110);
    } else { c.fillStyle = "#f2c230"; c.fillRect(x0 + Z / 2 - 4, 20, 8, 120); c.fillRect(x0 + Z / 2 - 4, 276, 8, 120); }
    c.restore();
    G[names[i]] = i;
  };
  const paint = () => {
  r = math.rng(31);
  road(0, "road"); road(1, "avenue"); road(2, "lane");
  { // sidewalk: u = 0 is the curb at the road side
    const x0 = 3 * Z; c.fillStyle = "#e9e7e2"; c.fillRect(x0, 0, Z, Z); if (art && art.concrete) c.drawImage(art.concrete, x0, 0, Z, Z);
    for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "0,0,0"},${0.03 + r() * 0.05})`; c.fillRect(x0 + r() * Z, r() * Z, 2 + r() * 4, 2 + r() * 4); }
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { c.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "0,0,0"},${0.02 + r() * 0.05})`; c.fillRect(x0 + 96 + i * 208, j * 256, 208, 256); }
    c.fillStyle = "rgba(60,60,70,0.34)"; for (const y of [0, 256]) c.fillRect(x0 + 96, y, Z - 96, 5); c.fillRect(x0 + 300, 0, 5, Z);
    c.fillStyle = "#f7f6f3"; c.fillRect(x0, 0, 88, Z); c.fillStyle = "rgba(60,60,70,0.4)"; c.fillRect(x0 + 88, 0, 7, Z); c.fillStyle = "rgba(60,60,70,0.3)"; for (const y of [0, 128, 256, 384]) c.fillRect(x0, y, 88, 4);
    c.fillStyle = "rgba(40,40,50,0.5)"; c.fillRect(x0, 0, 10, Z);
    G.walk = 3;
  }
  { asphalt(4 * Z, Z); G.asphalt = 4; }
  { // zebra: v runs across the road, so the bars repeat
    asphalt(5 * Z, Z); c.fillStyle = "rgba(246,248,251,0.93)"; c.fillRect(5 * Z + 22, 110, Z - 44, 292);
    for (let i = 0; i < 40; i++) { c.fillStyle = "rgba(60,64,75,0.25)"; c.fillRect(5 * Z + 22 + r() * (Z - 60), 110 + r() * 292, 4 + r() * 14, 3); }
    G.zebra = 5;
  }
  { // plaza paving
    const x0 = 6 * Z; c.fillStyle = "#ecebe7"; c.fillRect(x0, 0, Z, Z); if (art && art.concrete) c.drawImage(art.concrete, x0, 0, Z, Z);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { c.fillStyle = `rgba(${(i + j) % 2 ? "0,0,0" : "255,255,255"},${0.05 + r() * 0.06})`; c.fillRect(x0 + i * 128, j * 128, 128, 128); c.fillStyle = "rgba(60,60,70,0.3)"; c.fillRect(x0 + i * 128, j * 128, 128, 3); c.fillRect(x0 + i * 128, j * 128, 3, 128); }
    G.paving = 6;
  }
  };
  const data = new Uint8Array(names.length * Z * Z * 4);
  const bake = () => { paint(); for (let i = 0; i < names.length; i++) copyLayer(c, i * Z, 0, Z, data, i); };
  bake();
  const tex = arrayTex(data, Z, names.length, true, 8);
  /** Paint the set again over the painted asphalt and concrete, and send it to the card. */
  const upgrade = (a) => { art = a; bake(); tex.needsUpdate = true; };
  return { tex, G, upgrade };
}

/**
 * The painted art: road and pavement surfaces, grain for grass, sand and rock, and a bank of clouds.
 * These are the only picture files in the arcade. The city is drawn in code first and is complete without them;
 * each one is laid over that look when it arrives, so a download that fails only leaves the plainer version.
 * Resolves to { asphalt, concrete } as images and { grass, sand, rock, clouds, puffs } as textures, null for any that failed.
 */
export function loadArt() {
  const img = (n) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = new URL(`./art/${n}.webp`, import.meta.url).href; });
  const tex = (n, set) => img(n).then((i) => { if (!i) return null; const t = new THREE.Texture(i); set(t); t.needsUpdate = true; return t; });
  // grain maps hold a multiplier, not a color: mid grey leaves the ground color as it is
  const grain = (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; };
  // the cloud strip wraps around the horizon; no mip levels, so the wrap seam cannot show as a line
  const strip = (t) => { t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; };
  const sheet = (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; };
  // walls, shops and map stay plain images: they are drawn onto canvases (the building tiles, the minimap), not sent to the GPU as they are
  return Promise.all([img("asphalt"), img("concrete"), tex("grass", grain), tex("sand", grain), tex("rock", grain), tex("clouds", strip), tex("puffs", sheet), tex("ads", sheet), img("walls"), img("shops"), img("map")])
    .then(([asphalt, concrete, grass, sand, rock, clouds, puffs, ads, walls, shops, map]) => ({ asphalt, concrete, grass, sand, rock, clouds, puffs, ads, walls, shops, map }));
}

/**
 * Painted clouds drifting over the city: cards that always face the camera, all in one mesh.
 * The sheet holds 7 clouds in a 4 by 2 grid, color cells in its top part and cover cells in its bottom part.
 * `tint` is a THREE.Color the day cycle keeps up to date.
 */
export function cloudCards(tex, tint) {
  const N = 20, SHAPES = 7, r = math.rng(5), pos = [], corner = [], info = [], idx = [];
  for (let i = 0; i < N; i++) {
    const x = (r() - 0.5) * 1500, z = (r() - 0.5) * 1300, y = 135 + r() * 75, half = 52 + r() * 50, cell = 1 + Math.floor(r() * SHAPES), flip = r() < 0.5 ? -1 : 1;
    for (const [cx, cy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x, y, z); corner.push(cx, cy); info.push(half, half * (224 / 384), cell * flip); }
    idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aCorner", new THREE.Float32BufferAttribute(corner, 2));
  g.setAttribute("aInfo", new THREE.Float32BufferAttribute(info, 3)); // half width, half height, cell number (negative = mirrored)
  g.setIndex(idx);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { tPuff: { value: tex }, tint: { value: tint } },
    vertexShader: `attribute vec2 aCorner; attribute vec3 aInfo; varying vec2 vUv;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        mv.xy += aCorner * aInfo.xy;
        gl_Position = projectionMatrix * mv;
        float cell = abs(aInfo.z) - 1.0, u = aCorner.x * 0.5 + 0.5;
        if (aInfo.z < 0.0) u = 1.0 - u;
        vUv = vec2((mod(cell, 4.0) + u) / 4.0, (1.0 - floor(cell / 4.0) + aCorner.y * 0.5 + 0.5) / 2.0);
      }`,
    // 448 of the sheet's 928 rows are color (top), 448 are cover (bottom), with a gap between so they never bleed
    fragmentShader: `uniform sampler2D tPuff; uniform vec3 tint; varying vec2 vUv;
      void main(){
        float a = texture2D(tPuff, vec2(vUv.x, vUv.y * 0.48276)).g;
        if (a < 0.01) discard;
        gl_FragColor = vec4(texture2D(tPuff, vec2(vUv.x, vUv.y * 0.48276 + 0.51724)).rgb * tint, a * 0.96);
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(g, mat);
  m.frustumCulled = false; m.renderOrder = -5;
  return m;
}

/**
 * The terrain once its grain has loaded. The ground color still comes from the vertices; grass, sand and rock each
 * add their own grain on top, mixed by aMix (x = how sandy, y = how rocky, z = lawn or bare town ground).
 */
export function terrainArtMaterial(art) {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { tGrass: { value: art.grass }, tSand: { value: art.sand }, tRock: { value: art.rock } });
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec3 aMix;\nvarying vec3 vMix;\nvarying vec2 vGuv;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvMix = aMix; vGuv = uv;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform sampler2D tGrass, tSand, tRock;\nvarying vec3 vMix;\nvarying vec2 vGuv;")
      .replace("#include <map_fragment>", `
        // a second, wider read of the grass breaks up the repeat on big lawns
        vec3 dG = texture2D(tGrass, vGuv * 1.5).rgb * 2.0;
        dG *= mix(vec3(1.0), texture2D(tGrass, vGuv * 0.41 + 0.31).rgb * 2.0, 0.5);
        vec3 dS = texture2D(tSand, vGuv * 0.9).rgb * 2.0;
        vec3 dR = texture2D(tRock, vGuv * 0.75).rgb * 2.0;
        // town lots are bare ground: a fine, faint grit instead of grass
        vec3 dT = mix(vec3(1.0), texture2D(tSand, vGuv * 2.6).rgb * 2.0, 0.45);
        // 0.87 keeps the ground as deep as the coded grain it replaces
        diffuseColor.rgb *= 0.87 * mix(mix(mix(dT, dG, vMix.z), dR, vMix.y), dS, vMix.x);`);
  };
  mat.customProgramCacheKey = () => "bc-terrain-art";
  return mat;
}

/**
 * A Lambert material that reads its texture from an array texture: uv repeats per tile, aTile.x picks the layer.
 * With o.mask it is the facade material: windows reflect the sky by day and light up one by one at night.
 */
export function tileMaterial(tex, o = {}) {
  const U = {
    tArr: { value: tex }, tMask: { value: o.mask || null }, uMaskLayers: { value: o.maskLayers || 0 }, uGlowFrom: { value: o.glowFrom || 1e6 },
    uNight: { value: 0 }, uSkyTop: { value: new THREE.Color("#3f93ea") }, uSkyLow: { value: new THREE.Color("#cfe7fb") },
    uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color("#fff0d6") },
    tCloudR: { value: null }, uCloudOn: { value: 0 },
  };
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, ...(o.params || {}) });
  const facade = !!o.mask;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec2 aTile;\nvarying vec2 vFuv;\nvarying vec2 vTile;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvFuv = uv; vTile = aTile;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>
        uniform highp sampler2DArray tArr;
        ${facade ? "uniform highp sampler2DArray tMask; uniform sampler2D tCloudR; uniform float uMaskLayers, uGlowFrom, uCloudOn;" : ""}
        uniform float uNight; uniform vec3 uSkyTop, uSkyLow, uSunDir, uSunCol;
        varying vec2 vFuv; varying vec2 vTile;`)
      .replace("#include <map_fragment>", `float tLayer = floor(vTile.x + 0.5);
        vec4 tTex = texture(tArr, vec3(vFuv, tLayer));
        ${facade ? "vec3 tMk = mix(texture(tMask, vec3(vFuv, min(tLayer, uMaskLayers - 1.0))).rgb, vec3(0.0, 1.0, 0.0), step(uMaskLayers - 0.5, tLayer));" : ""}
        diffuseColor.rgb *= tTex.rgb;`)
      .replace("#include <color_fragment>", facade ? "diffuseColor.rgb *= mix(vColor, vec3(1.0), max(tMk.r * 0.72, max(tMk.g, tMk.b))) * (1.0 - 0.3 * tMk.r);" : "diffuseColor.rgb *= vColor;");
    if (facade) sh.fragmentShader = sh.fragmentShader.replace("#include <emissivemap_fragment>", `{
        vec2 cell = floor(vFuv);
        float hsh = fract(sin(dot(cell + vTile.y * vec2(17.0, 59.0), vec2(127.1, 311.7))) * 43758.5453);
        float lit = step(hsh, 0.2 + 0.5 * fract(vTile.y * 7.13));
        vec3 warm = mix(vec3(1.0, 0.76, 0.4), vec3(0.74, 0.88, 1.0), step(0.84, fract(hsh * 9.7)));
        vec3 vdir = normalize(vViewPosition);
        float fr = pow(1.0 - clamp(dot(normal, vdir), 0.0, 1.0), 3.0);
        vec3 rw = (vec4(reflect(-vdir, normal), 0.0) * viewMatrix).xyz;
        vec3 skyR = mix(uSkyLow, uSkyTop, clamp(rw.y * 2.0 + 0.35, 0.0, 1.0));
        // the painted cloud bank along the horizon shows up in the glass, where the sky dome has it
        if (uCloudOn > 0.5) {
          float cv = clamp((asin(clamp(rw.y, -1.0, 1.0)) + 0.03) / 0.27, 0.0, 1.0) * 0.494 + 0.003;
          vec2 cu = vec2(atan(rw.z, rw.x) / 3.14159265, cv);
          skyR = mix(skyR, texture2D(tCloudR, cu + vec2(0.0, 0.5)).rgb * (1.0 - 0.7 * uNight), texture2D(tCloudR, cu).g * smoothstep(-0.04, 0.03, rw.y));
        }
        // looking down into the glass you see the dark street, not the sky
        skyR *= 0.35 + 0.65 * smoothstep(-0.3, 0.05, rw.y);
        float glint = pow(max(dot(rw, uSunDir), 0.0), 40.0);
        totalEmissiveRadiance += tMk.r * (skyR * (0.14 + 0.62 * fr) + uSunCol * glint * 0.5 * (1.0 - uNight));
        totalEmissiveRadiance += tTex.rgb * step(uGlowFrom - 0.5, tLayer) * 0.55;
        totalEmissiveRadiance += (tMk.r * lit * warm * (0.7 + 0.6 * fract(hsh * 5.3)) * 1.0 + tMk.g * tTex.rgb * 0.5) * uNight;
      }`);
    // roads: a sheen at low angles and a sun streak, on the dark asphalt only (paving and paint stay matte)
    else sh.fragmentShader = sh.fragmentShader.replace("#include <emissivemap_fragment>", `{
        vec3 vdir = normalize(vViewPosition);
        float fr = pow(1.0 - clamp(dot(normal, vdir), 0.0, 1.0), 5.0);
        vec3 rw = (vec4(reflect(-vdir, normal), 0.0) * viewMatrix).xyz;
        float tar = 1.0 - smoothstep(0.1, 0.3, tTex.g);
        float glint = pow(max(dot(rw, uSunDir), 0.0), 26.0);
        totalEmissiveRadiance += tar * (uSkyLow * fr * 0.16 + uSunCol * glint * 0.2 * (1.0 - uNight));
      }`);
  };
  mat.customProgramCacheKey = () => (facade ? "bc-facade2" : "bc-tiles2");
  mat.userData.U = U;
  return mat;
}

/** The sky as shiny paint sees it. One set for every glossy material; world.setSky keeps it current. */
export const GLOSS = { gSkyTop: { value: new THREE.Color("#3f93ea") }, gSkyLow: { value: new THREE.Color("#cfe7fb") }, gSunDir: { value: new THREE.Vector3(0, 1, 0) }, gSunCol: { value: new THREE.Color("#fff0d6") }, gNight: { value: 0 } };
/**
 * Car paint: the body mirrors the sky, more at glancing angles, and catches a spark of sun. Works on a plain
 * vertex-colored Lambert material, instanced or not. Very dark parts (tires, grilles) stay dull.
 */
export function glossy(mat) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, GLOSS);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec3 gSkyTop, gSkyLow, gSunDir, gSunCol; uniform float gNight;")
      .replace("#include <emissivemap_fragment>", `{
        vec3 gv = normalize(vViewPosition);
        float gf = pow(1.0 - clamp(dot(normal, gv), 0.0, 1.0), 3.0);
        vec3 gr = (vec4(reflect(-gv, normal), 0.0) * viewMatrix).xyz;
        vec3 gs = mix(gSkyLow, gSkyTop, clamp(gr.y * 1.6 + 0.3, 0.0, 1.0)) * (0.25 + 0.75 * smoothstep(-0.25, 0.1, gr.y));
        float gg = pow(max(dot(gr, gSunDir), 0.0), 70.0);
        float body = smoothstep(0.015, 0.12, max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)));
        totalEmissiveRadiance += body * (gs * (0.05 + 0.5 * gf) + gSunCol * gg * 0.8 * (1.0 - gNight));
      }`);
  };
  mat.customProgramCacheKey = () => "bc-gloss";
  return mat;
}

/**
 * Leaves: clusters of lighter and darker green inside each crown instead of one flat tone, and a warm glow when
 * the sun is behind the tree (light coming through the leaves). For the instanced tree meshes.
 */
export function foliage(mat) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, GLOSS);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vLeafP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvLeafP = position;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>
        varying vec3 vLeafP; uniform vec3 gSunDir, gSunCol; uniform float gNight;
        float lh(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
        float ln(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(lh(i), lh(i + vec3(1, 0, 0)), f.x), mix(lh(i + vec3(0, 1, 0)), lh(i + vec3(1, 1, 0)), f.x), f.y),
                     mix(mix(lh(i + vec3(0, 0, 1)), lh(i + vec3(1, 0, 1)), f.x), mix(lh(i + vec3(0, 1, 1)), lh(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        float leaf = ln(vLeafP * 2.6) * 0.55 + ln(vLeafP * 7.0) * 0.45;
        diffuseColor.rgb *= 0.74 + 0.5 * leaf;`)
      .replace("#include <emissivemap_fragment>", `{
        vec3 lv = (vec4(normalize(vViewPosition), 0.0) * viewMatrix).xyz;
        float through = pow(max(dot(lv, -gSunDir), 0.0), 2.0);
        totalEmissiveRadiance += diffuseColor.rgb * gSunCol * through * 0.4 * (1.0 - gNight);
      }`);
  };
  mat.customProgramCacheKey = () => "bc-leaf";
  return mat;
}

/** Soft grain for the terrain, so grass and sand are not one flat tone up close. */
export function terrainTex() {
  const r = math.rng(12);
  return canvasTex(256, 256, (c) => {
    c.fillStyle = "#f2f2f2"; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) {
      const x = r() * 256, y = r() * 256, s = 2 + r() * 7, dark = r() < 0.5;
      c.fillStyle = `rgba(${dark ? "30,60,20" : "255,255,235"},${0.05 + r() * 0.09})`;
      for (const [ox, oy] of [[0, 0], [256, 0], [0, 256], [-256, 0], [0, -256]]) { c.beginPath(); c.ellipse(x + ox, y + oy, s, s * (0.5 + r() * 0.6), r() * 3, 0, 6.283); c.fill(); }
    }
    for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(${r() < 0.5 ? "20,50,10" : "255,255,220"},${0.1 + r() * 0.12})`; c.fillRect(r() * 256, r() * 256, 1.5, 3 + r() * 4); }
  }, { aniso: 4 });
}

/** A soft round spot, for lamp pools and lamp halos. */
export function spotTex() {
  return canvasTex(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.3, "rgba(255,255,255,0.72)"); g.addColorStop(0.65, "rgba(255,255,255,0.26)"); g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = "#000"; c.fillRect(0, 0, 64, 64); c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  }, { clampS: true, clampT: true });
}

/**
 * The sea and the river: gentle moving ripples, the sky mirrored at shallow angles, a path of sun glints,
 * pale shallows and a breathing foam line along every shore. depthAt(x, z) gives 0 at the shore to 1 in deep water.
 */
export function makeWater(depthAt, grid, level) {
  // one sample per terrain vertex, so the foam sits exactly where the ground mesh meets the water
  const W = grid.nx + 1, H = grid.nz + 1, d = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) d[j * W + i] = Math.round(255 * Math.min(1, Math.max(0, (depthAt(grid.x0 + i * grid.step, grid.z0 + j * grid.step) + 0.35) / 1.35)));
  const ext = { x0: grid.x0 - grid.step / 2, z0: grid.z0 - grid.step / 2, x1: grid.x0 + (W - 0.5) * grid.step, z1: grid.z0 + (H - 0.5) * grid.step };
  const shore = new THREE.DataTexture(d, W, H, THREE.RedFormat, THREE.UnsignedByteType);
  shore.magFilter = shore.minFilter = THREE.LinearFilter; shore.needsUpdate = true;
  const mat = new THREE.ShaderMaterial({
    transparent: true, fog: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
      shore: { value: null }, ext: { value: new THREE.Vector4(ext.x0, ext.z0, ext.x1 - ext.x0, ext.z1 - ext.z0) }, time: { value: 0 }, night: { value: 0 },
      sunDir: { value: new THREE.Vector3(0.4, 0.6, 0.7) }, sunCol: { value: new THREE.Color("#fff0d6") }, skyTop: { value: new THREE.Color("#3f93ea") }, skyLow: { value: new THREE.Color("#cfe7fb") },
    }]),
    vertexShader: `varying vec3 vW;
      #include <fog_pars_vertex>
      void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `varying vec3 vW; uniform sampler2D shore; uniform vec4 ext; uniform float time, night; uniform vec3 sunDir, sunCol, skyTop, skyLow;
      #include <fog_pars_fragment>
      void main(){
        vec2 p = vW.xz; float t = time;
        float depth = texture2D(shore, (p - ext.xy) / ext.zw).r * 1.35 - 0.35;
        float dist = length(cameraPosition - vW), calm = 1.0 / (1.0 + dist * 0.03);
        // four small crossing swells: only their slope is needed
        vec2 g = vec2(0.0);
        g += vec2(0.83, 0.56) * cos(dot(p, vec2(0.83, 0.56)) * 0.55 + t * 1.3) * 0.20;
        g += vec2(-0.45, 0.89) * cos(dot(p, vec2(-0.45, 0.89)) * 0.9 - t * 1.6) * 0.16;
        g += vec2(0.26, -0.97) * cos(dot(p, vec2(0.26, -0.97)) * 1.9 + t * 2.1) * 0.12;
        g += vec2(0.96, -0.28) * cos(dot(p, vec2(0.96, -0.28)) * 3.4 - t * 2.6) * 0.08;
        vec3 n = normalize(vec3(-g.x * (0.12 + 0.6 * calm), 1.0, -g.y * (0.12 + 0.6 * calm)));
        vec3 v = normalize(cameraPosition - vW);
        float fr = pow(1.0 - max(dot(n, v), 0.0), 4.0);
        vec3 rd = reflect(-v, n);
        vec3 sky = mix(skyLow, skyTop, clamp(rd.y * 2.2 + 0.2, 0.0, 1.0));
        float dayL = 1.0 - night * 0.72;
        vec3 shallow = vec3(0.16, 0.72, 0.74) * dayL, deep = vec3(0.03, 0.27, 0.6) * dayL;
        vec3 c = mix(shallow, deep, smoothstep(0.0, 0.75, depth));
        if (depth < -0.02) discard;
        c *= 0.9 + 1.1 * (n.x * 0.6 + n.z * 0.8); // light and dark sides of each ripple
        c = mix(c, sky, 0.05 + 0.5 * fr);
        float sp = max(dot(rd, sunDir), 0.0);
        c += sunCol * (pow(sp, 300.0) * 1.5 + pow(sp, 30.0) * 0.1) * (1.0 - night * 0.55);
        // glitter: small hard sparkles that drift along the sun path
        float gl = sin(p.x * 1.7 + t * 1.1) * sin(p.y * 2.3 - t * 0.9) * sin((p.x + p.y) * 0.9 + t * 0.7);
        c += sunCol * smoothstep(0.9, 0.99, gl) * pow(sp, 10.0) * 1.1 * calm * (1.0 - night * 0.5);
        // foam: a solid lip at the waterline and two soft bands that slide toward the shore
        float wob = sin(p.x * 0.31 + t * 0.5) * 0.5 + cos(p.y * 0.27 - t * 0.4) * 0.5;
        float band = smoothstep(0.55, 0.95, sin(depth * 34.0 + t * 1.25 + wob * 2.0)) * smoothstep(0.3, 0.05, depth) * step(0.004, depth);
        float lip = smoothstep(0.07, 0.015, depth + wob * 0.012) * step(0.002, depth);
        float foam = clamp(lip * 0.95 + band * 0.55, 0.0, 1.0);
        c = mix(c, vec3(1.0) * (1.0 - night * 0.45), foam);
        float a = mix(0.5, 1.0, smoothstep(0.0, 0.42, depth));
        gl_FragColor = vec4(c, max(a, foam));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  mat.uniforms.shore.value = shore;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2600, 2600), mat);
  mesh.rotation.x = -Math.PI / 2; mesh.position.y = level;
  mesh.onBeforeRender = () => { mat.uniforms.time.value = (performance.now() * 0.001) % 3600; };
  return { mesh, mat };
}
