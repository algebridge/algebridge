// Builds Bridge City's painted map, wall and roof surfaces and shop window displays from the source paintings.
//   node scripts/arcade-art-city.cjs <folder with the source pngs>
// Sources: map-painted.png (painted over map-layout-reference.png, which is the game's own drawMap({ bare: true })
// padded to 4:3 with sea), wall-brick, wall-siding, wall-metal, wall-stone, wall-panel, wall-stucco, roof-shingle,
// deck-planks, shop-gifts, shop-cafe, shop-clothes.
// Output, all in public/arcade/bridge-city/art/:
//   map.webp    960 x 792, the island from above. The game draws streets, buildings and markers over it.
//   walls.webp  4 x 2 cells of 256 px: brick, siding, metal, stone, panel, stucco, shingle, planks. Pale on purpose:
//               the wall color comes from the building, the painting only brings the surface.
//   shops.webp  three window displays side by side, twice the size they are drawn at.
const sharp = require("sharp");
const path = require("path");

const SRC = process.argv[2];
if (!SRC) { console.error("usage: node scripts/arcade-art-city.cjs <folder with the source pngs>"); process.exit(1); }
const OUT = path.join(__dirname, "..", "public", "arcade", "bridge-city", "art");
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const raw = async (img) => { const { data, info } = await img.removeAlpha().raw().toBuffer({ resolveWithObject: true }); return { d: data, w: info.width, h: info.height }; };
const png = (d, w, h) => sharp(Buffer.from(d), { raw: { width: w, height: h, channels: 3 } });

/** A w x h piece of a painting that repeats without a seam: the strip past each edge is cross-faded back over the start. */
async function seamless(file, { x0, y0, w, h, ov }) {
  const s = await raw(sharp(path.join(SRC, file)).extract({ left: x0, top: y0, width: w + ov, height: h + ov }));
  const W = w + ov, o = new Float32Array(w * h * 3), ease = (t) => t * t * (3 - 2 * t);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++) {
    const at = (xx, yy) => s.d[(yy * W + xx) * 3 + k];
    const fx = x < ov ? ease(x / ov) : 1, fy = y < ov ? ease(y / ov) : 1;
    // past the fade strip there is nothing to mix in, and nothing to read: x + w is off the crop there
    const row = (yy) => (x < ov ? at(x, yy) * fx + at(x + w, yy) * (1 - fx) : at(x, yy));
    const top = row(y), low = y < ov ? row(y + h) : 0;
    o[(y * w + x) * 3 + k] = top * fy + low * (1 - fy);
  }
  return { d: Uint8ClampedArray.from(o), w, h };
}

const CELL = 256; // the game draws these at up to 256 px a tile (look.js, HD)
/**
 * One wall cell, CELL px square. The crop is scaled to CELL / rep and repeated rep times each way, then turned pale: every
 * pixel becomes the base color, lighter or darker by how the painting differs from its own average.
 * gain: how strongly. flat: 0..1, how much of the slow light-to-dark drift across the painting is taken out, so
 * a wall of repeated tiles shows no blotch pattern.
 */
async function wallCell(file, crop, { base, gain = 1, rep = 1, flat = 0.7, tint = 0.25 }) {
  const s = await seamless(file, crop), n = CELL / rep;
  const small = await raw(png(s.d, s.w, s.h).resize(n, n, { fit: "fill", kernel: "lanczos3" }));
  // blurred with its own repeats around it, so the blur wraps like the tile does (two steps: sharp crops before it pads)
  const wide = await raw(png(small.d, n, n).extend({ top: n, bottom: n, left: n, right: n, extendWith: "repeat" }));
  const blur = await raw(sharp(await png(wide.d, wide.w, wide.h).blur(n / 5).png().toBuffer()).extract({ left: n, top: n, width: n, height: n }));
  const B = rgb(base), lum = (d, i) => 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
  let mean = 0, mc = [0, 0, 0];
  for (let i = 0; i < n * n; i++) { mean += lum(small.d, i * 3); for (let k = 0; k < 3; k++) mc[k] += small.d[i * 3 + k]; }
  mean /= n * n; mc = mc.map((v) => v / (n * n));
  const cell = new Uint8ClampedArray(CELL * CELL * 3);
  for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) {
    const i = ((y % n) * n + (x % n)) * 3, l = lum(small.d, i), drift = lum(blur.d, i) - mean, f = 1 + (gain * (l - mean - flat * drift)) / mean;
    for (let k = 0; k < 3; k++) {
      // a little of the painting's own hue shift (a warmer brick, a cooler one) rides along
      const hue = (small.d[i + k] - l) - (mc[k] - mean);
      cell[(y * CELL + x) * 3 + k] = B[k] * f + hue * tint * gain;
    }
  }
  return cell;
}

async function walls() {
  // crops were measured with an autocorrelation of each painting: they hold a whole number of bricks, boards or tabs
  const cells = [
    // 3 bricks x 6 courses, twice each way: 6 bricks across a tile and 12 courses up it
    await wallCell("wall-brick.png", { x0: 40, y0: 30, w: 1380, h: 1200, ov: 110 }, { base: "#d9d4cd", gain: 2.4, rep: 2 }),
    // 4 boards, twice: 8 boards up a tile
    await wallCell("wall-siding.png", { x0: 60, y0: 196, w: 1120, h: 1120, ov: 120 }, { base: "#f0eee9", gain: 1.5, rep: 2, flat: 0.4 }),
    // 8 ribs, clear of the frame the painting has around its edge
    await wallCell("wall-metal.png", { x0: 150, y0: 200, w: 1344, h: 1344, ov: 100 }, { base: "#e4e4e2", gain: 1.2, flat: 0.5, tint: 0.1 }),
    // 2 blocks x 4 rows, the whole painting
    await wallCell("wall-stone.png", { x0: 4, y0: 6, w: 1984, h: 1984, ov: 56 }, { base: "#e5e2dc", gain: 1.5, flat: 0.5 }),
    await wallCell("wall-panel.png", { x0: 100, y0: 100, w: 1500, h: 1500, ov: 320 }, { base: "#efeeeb", gain: 1.3, flat: 0.85, tint: 0.1 }),
    await wallCell("wall-stucco.png", { x0: 80, y0: 80, w: 1560, h: 1560, ov: 320 }, { base: "#f1efeb", gain: 1.6, flat: 0.85 }),
    // 5 tabs x 6 rows
    await wallCell("roof-shingle.png", { x0: 20, y0: 40, w: 1720, h: 1668, ov: 110 }, { base: "#e6e3dd", gain: 1.5, flat: 0.5, tint: 0.1 }),
    // 4 planks, twice: 8 planks across a tile
    await wallCell("deck-planks.png", { x0: 30, y0: 60, w: 1376, h: 1376, ov: 140 }, { base: "#ede5d4", gain: 1.3, rep: 2, flat: 0.5 }),
  ];
  const sheet = new Uint8ClampedArray(CELL * 4 * CELL * 2 * 3);
  cells.forEach((c, i) => { const cx = (i % 4) * CELL, cy = Math.floor(i / 4) * CELL; for (let y = 0; y < CELL; y++) sheet.set(c.subarray(y * CELL * 3, y * CELL * 3 + CELL * 3), ((cy + y) * CELL * 4 + cx) * 3); });
  await png(sheet, CELL * 4, CELL * 2).webp({ quality: 92, smartSubsample: true }).toFile(path.join(OUT, "walls.webp"));
}

async function shops() {
  // [file, crop of the 2304 x 1728 painting, size in the sheet]. The sizes are twice the glass they sit behind.
  const P = [
    ["shop-gifts.png", { left: 0, top: 60, width: 2304, height: 1621 }, 216, 152],
    ["shop-cafe.png", { left: 150, top: 0, width: 2074, height: 1728 }, 216, 180],
    ["shop-clothes.png", { left: 190, top: 70, width: 1890, height: 1656 }, 210, 184],
  ];
  const parts = [];
  let x = 0;
  for (const [f, crop, w, h] of P) { parts.push({ input: await sharp(path.join(SRC, f)).extract(crop).resize(w, h, { fit: "fill" }).png().toBuffer(), left: x, top: 0 }); x += w; }
  await sharp({ create: { width: x, height: 184, channels: 3, background: "#f4ecd8" } }).composite(parts).webp({ quality: 88 }).toFile(path.join(OUT, "shops.webp"));
}

async function map() {
  const W = 960, H = 792;
  // the painting follows a reference that had 96 px of sea added left and right of the 1920 px map
  const meta = await sharp(path.join(SRC, "map-painted.png")).metadata(), k = meta.width / 2112;
  const p = await raw(sharp(path.join(SRC, "map-painted.png")).extract({ left: Math.round(96 * k), top: 0, width: Math.round(1920 * k), height: meta.height }).resize(W, H, { fit: "fill" }));
  const r = await raw(sharp(path.join(SRC, "map-layout-reference.png")).extract({ left: 96, top: 0, width: 1920, height: 1584 }).resize(W, H, { fit: "fill", kernel: "nearest" }));
  const sea = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) sea[i] = Math.abs(r.d[i * 3] - 0x4a) < 14 && Math.abs(r.d[i * 3 + 1] - 0xa3) < 14 && Math.abs(r.d[i * 3 + 2] - 0xdf) < 14 ? 1 : 0;
  // distance to the game's true coast, in pixels, a few steps out each way
  const dist = new Int8Array(W * H).fill(9);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (sea[i] !== sea[i + 1] || sea[i] !== sea[i - 1] || sea[i] !== sea[i + W] || sea[i] !== sea[i - W]) dist[i] = 0; }
  for (let pass = 1; pass < 5; pass++) for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (dist[i] > pass && (dist[i + 1] === pass - 1 || dist[i - 1] === pass - 1 || dist[i + W] === pass - 1 || dist[i - W] === pass - 1)) dist[i] = pass; }
  // a thin band of sand inside the true coast and foam outside it, so the painted shore sits exactly on the real one
  const SAND = [238, 214, 160], FOAM = [246, 252, 250], o = Uint8ClampedArray.from(p.d);
  for (let i = 0; i < W * H; i++) {
    const d = dist[i]; if (d > 3) continue;
    const c = sea[i] ? FOAM : SAND, a = sea[i] ? [0.8, 0.55, 0.25, 0][d] : [0.85, 0.7, 0.45, 0.2][d];
    for (let k2 = 0; k2 < 3; k2++) o[i * 3 + k2] = o[i * 3 + k2] * (1 - a) + c[k2] * a;
  }
  await png(o, W, H).webp({ quality: 84 }).toFile(path.join(OUT, "map.webp"));
}

(async () => {
  const only = process.argv[3];
  if (!only || only === "map") await map();
  if (!only || only === "shops") await shops();
  if (!only || only === "walls") await walls();
  const fs = require("fs");
  for (const f of ["map", "walls", "shops"]) if (fs.existsSync(path.join(OUT, f + ".webp"))) console.log(f + ".webp", fs.statSync(path.join(OUT, f + ".webp")).size, "bytes");
})();
