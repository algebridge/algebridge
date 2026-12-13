// Builds the second set of painted arcade art from the source paintings:
//   slope-rider/art/sky0..3.webp   a full sky per theme, recolored onto that theme's own sky colors
//   bridge-run/art/clouds.webp     sunset clouds stored as "what they add to the sky", wrapped around the horizon
//   bridge-city/art/ads.webp       eight billboards in a 4 x 2 sheet
//   kit/art/wood.webp              plank wood for the desk games
//   number-snake/art/floor.webp    brushed metal grain for the arena floor
//   node scripts/arcade-art-more.cjs <folder with the source pngs>
// Sources: sky-meadow, sky-desert, sky-snow, sky-night, sky-bridge (21:9), ad-* (16:9), wood, floor (square).
// They are not in the repo; Ivan keeps them.
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const SRC = process.argv[2];
const PUB = path.join(__dirname, '../public/arcade');
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const out = (dir) => { const d = path.join(PUB, dir); fs.mkdirSync(d, { recursive: true }); return d; };

async function load(file) {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { d: data, w: info.width, h: info.height };
}
// the plain sky behind the clouds: the middle value of each row, smoothed down the picture
function skyRows(im, y0, n, sigma = 60) {
  const med = new Float32Array(n * 3), res = new Float32Array(n * 3), R = Math.ceil(sigma * 2.5);
  for (let y = 0; y < n; y++) for (let c = 0; c < 3; c++) {
    const v = [];
    for (let x = 0; x < im.w; x += 4) v.push(im.d[((y + y0) * im.w + x) * 3 + c]);
    v.sort((a, b) => a - b); med[y * 3 + c] = v[v.length >> 1];
  }
  for (let y = 0; y < n; y++) for (let c = 0; c < 3; c++) {
    let s = 0, ws = 0;
    for (let k = -R; k <= R; k++) { const yy = Math.min(n - 1, Math.max(0, y + k)), g = Math.exp(-(k * k) / (2 * sigma * sigma)); s += med[yy * 3 + c] * g; ws += g; }
    res[y * 3 + c] = s / ws;
  }
  return res;
}
// what the painting adds to its own plain sky (clouds, stars, glow), made to wrap left to right
function delta(im, y0, n, o = {}) {
  const sky = skyRows(im, y0, n), ov = o.overlap || 300, w = im.w - ov, res = new Float32Array(w * n * 3);
  const f = o.linear ? lin : (v) => v / 255, ft = o.fadeTop || 0, fb = o.fadeBottom || 0;
  for (let y = 0; y < n; y++) {
    const t = y / (n - 1), fade = (ft ? ss(0, ft, t) : 1) * (fb ? 1 - ss(1 - fb, 1, t) : 1);
    for (let x = 0; x < w; x++) {
      const k = x < ov ? ss(0, 1, x / ov) : 1;
      for (let c = 0; c < 3; c++) {
        const s0 = f(sky[y * 3 + c]), a = f(im.d[((y + y0) * im.w + x) * 3 + c]) - s0;
        const b = x < ov ? f(im.d[((y + y0) * im.w + x + w) * 3 + c]) - s0 : 0;
        res[(y * w + x) * 3 + c] = (a * k + b * (1 - k)) * fade;
      }
    }
  }
  return { d: res, w, h: n, sky };
}

/** A whole 16:9 sky: the painting's clouds over the theme's own top-to-haze colors, so nothing else in the level changes. */
async function skyBaked(file, name, th, y0, o = {}) {
  const im = await load(file), W = 2048, H = 1152, PH = o.ph || 420, ov = 300, n = Math.round(((im.w - ov) * PH) / W);
  const D = delta(im, y0, n, { overlap: ov, fadeBottom: 0.2 }), c0 = hex(th[0]), c1 = hex(th[1]), c2 = hex(th[2]);
  const grad = (s, c) => (s < 0.62 ? c0[c] + (c1[c] - c0[c]) * (s / 0.62) : c1[c] + (c2[c] - c1[c]) * ((s - 0.62) / 0.38));
  const top = Buffer.alloc(D.w * n * 3), gain = o.gain || 1;
  for (let y = 0; y < n; y++) for (let x = 0; x < D.w; x++) for (let c = 0; c < 3; c++) {
    const i = (y * D.w + x) * 3 + c;
    // lighter than the sky scales by the room left up to white, darker by the room down to black, so a white cloud stays
    // white and a shadow stays a shadow whatever the theme's sky color is
    const tg = grad((y / (n - 1)) * (PH / H), c), s0 = D.sky[y * 3 + c], d = D.d[i] * 255 * gain;
    top[i] = Math.max(0, Math.min(255, Math.round(tg + (d > 0 ? (d * (255 - tg)) / Math.max(24, 255 - s0) : (d * tg) / Math.max(24, s0)))));
  }
  const base = Buffer.alloc(W * H * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) base[(y * W + x) * 3 + c] = Math.round(grad(y / (H - 1), c));
  const painted = await sharp(top, { raw: { width: D.w, height: n, channels: 3 } }).resize(W, PH, { fit: 'fill', kernel: 'lanczos3' }).png().toBuffer();
  const f = path.join(out('slope-rider/art'), `${name}.webp`);
  await sharp(base, { raw: { width: W, height: H, channels: 3 } }).composite([{ input: painted, left: 0, top: 0 }]).webp({ quality: o.q || 80, effort: 6 }).toFile(f);
  console.log(name, fs.statSync(f).size);
}

/** Clouds as a signed change in linear light (128 = no change), to add onto a sky a game already draws. */
async function cloudDelta(file, dir, name, y0, n, o = {}) {
  const im = await load(file), D = delta(im, y0, n, { linear: true, fadeTop: 0.18, fadeBottom: 0.12 }), buf = Buffer.alloc(D.w * n * 3);
  for (let i = 0; i < buf.length; i++) buf[i] = Math.max(0, Math.min(255, Math.round(128 + D.d[i] * 127.5)));
  const W = o.width || 2048, f = path.join(out(dir), `${name}.webp`);
  await sharp(buf, { raw: { width: D.w, height: n, channels: 3 } }).resize(W, Math.round((n * W) / D.w), { fit: 'fill', kernel: 'lanczos3' }).webp({ quality: o.q || 86, effort: 6 }).toFile(f);
  console.log(name, fs.statSync(f).size);
}

/** Pictures side by side in a grid, each cut to fill its cell. */
async function sheet(files, dir, name, cols, cw, ch, q = 82) {
  const rows = Math.ceil(files.length / cols), comps = [];
  for (let i = 0; i < files.length; i++) comps.push({ input: await sharp(files[i]).removeAlpha().resize(cw, ch, { fit: 'cover', kernel: 'lanczos3' }).png().toBuffer(), left: (i % cols) * cw, top: Math.floor(i / cols) * ch });
  const f = path.join(out(dir), `${name}.webp`);
  await sharp({ create: { width: cols * cw, height: rows * ch, channels: 3, background: '#222' } }).composite(comps).webp({ quality: q, effort: 6 }).toFile(f);
  console.log(name, fs.statSync(f).size);
}

async function picture(file, dir, name, crop, w, h, q = 78) {
  const f = path.join(out(dir), `${name}.webp`);
  await sharp(file).removeAlpha().extract(crop).resize(w, h, { fit: 'fill', kernel: 'lanczos3' }).webp({ quality: q, effort: 6 }).toFile(f);
  console.log(name, fs.statSync(f).size);
}

/**
 * A floor that repeats without a seam: the painting already repeats every (pw, ph) pixels, so cut a whole number of
 * repeats and fade the strip just past each edge onto the opposite edge. Then pull it toward one dark color so it
 * stays a quiet floor under bright things.
 */
async function floorTile(file, dir, name, o) {
  const im = await load(file), { x0, y0, w, h, ov, mean, contrast } = o, res = Buffer.alloc(w * h * 3), src = [0, 0, 0];
  const at = (x, y, c) => im.d[((y + y0) * im.w + x + x0) * 3 + c];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) {
    const kx = x < ov ? ss(0, 1, x / ov) : 1, ky = y < ov ? ss(0, 1, y / ov) : 1;
    const top = at(x, y, c) * kx + at(x + w, y, c) * (1 - kx), low = ky < 1 ? at(x, y + h, c) * kx + at(x + w, y + h, c) * (1 - kx) : 0;
    const v = top * ky + low * (1 - ky);
    res[(y * w + x) * 3 + c] = v; src[c] += v;
  }
  for (let c = 0; c < 3; c++) src[c] /= w * h;
  for (let i = 0; i < res.length; i++) res[i] = Math.max(0, Math.min(255, Math.round(mean[i % 3] + (res[i] - src[i % 3]) * contrast)));
  const f = path.join(out(dir), `${name}.webp`);
  await sharp(res, { raw: { width: w, height: h, channels: 3 } }).resize(o.outW, Math.round((o.outW * h) / w), { fit: 'fill', kernel: 'lanczos3' }).webp({ quality: o.q || 72, effort: 6 }).toFile(f);
  console.log(name, fs.statSync(f).size);
}

const ADS = ['soda', 'pizza', 'vertex', 'burger', 'air', 'radio', 'zoo', 'arcade'];
module.exports = { skyBaked, cloudDelta, sheet, picture, floorTile, ADS };
if (require.main === module) (async () => {
  if (!SRC) { console.error('usage: node scripts/arcade-art-more.cjs <folder with the source pngs>'); process.exit(1); }
  const D = SRC;
  // [top, low, haze] are each theme's sky colors in slope-rider/view3d.js; the number is the first row of the painting
  // to use. The mountains hide most of the sky, so the band with the big clouds goes at the top of the screen.
  await skyBaked(`${D}/sky-meadow.png`, 'sky0', ['#3fa9ff', '#dff4ff', '#d3eeff'], 700);
  await skyBaked(`${D}/sky-desert.png`, 'sky1', ['#ff8f5c', '#ffe9bd', '#ffdcae'], 640);
  await skyBaked(`${D}/sky-snow.png`, 'sky2', ['#6fa4ff', '#eef5ff', '#e6f0ff'], 360);
  await skyBaked(`${D}/sky-night.png`, 'sky3', ['#1f2266', '#b77bd0', '#9370c4'], 330);
  await cloudDelta(`${D}/sky-bridge.png`, 'bridge-run/art', 'clouds', 190, 1010);
  await sheet(ADS.map((n) => `${D}/ad-${n}.png`), 'bridge-city/art', 'ads', 4, 512, 288);
  // the hex floor repeats every 446 px across and 573 px down in the painting: 4 across by 3 down
  await floorTile(`${D}/floor.png`, 'number-snake/art', 'floor', { x0: 60, y0: 100, w: 1784, h: 1718, ov: 120, mean: [12, 21, 47], contrast: 0.6, outW: 512 });
  await picture(`${D}/wood.png`, 'kit/art', 'wood', { left: 0, top: 448, width: 2048, height: 1152 }, 1280, 720);
})();
