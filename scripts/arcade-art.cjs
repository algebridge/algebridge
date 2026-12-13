// Builds Bridge City's painted art (public/arcade/bridge-city/art) from the source paintings:
// road and pavement surfaces, grain maps for grass, sand and rock, the cloud bank and the single clouds.
//   node scripts/arcade-art.cjs <folder with the source pngs> [out folder]
// Sources: asphalt, concrete, lawn, sand, rock (square, 2048), sky, sky2 (cloud banks on plain blue),
// puffs, puffs2 (single clouds on plain blue). They are not in the repo; Ivan keeps them.
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const SRC = process.argv[2];
const OUT = process.argv[3] || path.join(__dirname, '../public/arcade/bridge-city/art');
const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
const srgb = (v) => Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055));
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

async function raw(file, crop) {
  let s = sharp(file).removeAlpha();
  if (crop) s = s.extract(crop);
  const { data, info } = await s.raw().toBuffer({ resolveWithObject: true });
  return { d: Float32Array.from(data), w: info.width, h: info.height };
}
// take out slow light and dark drifts so a repeat does not show as a grid
async function flatten(im, sigma) {
  const buf = Buffer.from(Uint8Array.from(im.d));
  const bl = await sharp(buf, { raw: { width: im.w, height: im.h, channels: 3 } }).blur(sigma).raw().toBuffer();
  const mean = [0, 0, 0];
  for (let i = 0; i < im.d.length; i++) mean[i % 3] += im.d[i];
  for (let k = 0; k < 3; k++) mean[k] /= im.d.length / 3;
  for (let i = 0; i < im.d.length; i++) im.d[i] = Math.min(255, (im.d[i] * mean[i % 3]) / Math.max(8, bl[i]));
  return im;
}
// make it wrap: near each edge, fade to the same picture shifted by half, first across, then down
function wrap(im, band = 0.18) {
  const { w, h } = im;
  for (const axis of [0, 1]) {
    const src = im.d.slice(), n = axis ? h : w, half = n >> 1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = axis ? y : x, edge = Math.min(p, n - 1 - p) / n, k = ss(0, band, edge);
      if (k >= 1) continue;
      const sx = axis ? x : (x + half) % w, sy = axis ? (y + half) % h : y, o = (y * w + x) * 3, q = (sy * w + sx) * 3;
      for (let c = 0; c < 3; c++) im.d[o + c] = src[o + c] * k + src[q + c] * (1 - k);
    }
  }
  return im;
}
const toSharp = (im) => sharp(Buffer.from(Uint8Array.from(im.d.map((v) => Math.min(255, Math.max(0, Math.round(v)))))), { raw: { width: im.w, height: im.h, channels: 3 } });

// a detail map: 128 means "leave the ground color alone", brighter and darker push it
async function detail(file, name, { crop, sigma = 90, size = 512, gain = 1, lo = 0.45, hi = 1.9, sat = 1, q = 82 }) {
  const im = wrap(await flatten(await raw(file, crop), sigma));
  const small = await toSharp(im).resize(size, size, { kernel: 'lanczos3' }).raw().toBuffer();
  const m = [0, 0, 0], L = new Float32Array(small.length);
  for (let i = 0; i < small.length; i++) { L[i] = lin(small[i]); m[i % 3] += L[i]; }
  for (let k = 0; k < 3; k++) m[k] /= small.length / 3;
  const out = Buffer.alloc(small.length);
  for (let i = 0; i < small.length; i += 3) {
    const r = [0, 1, 2].map((k) => L[i + k] / m[k]), g = (r[0] + r[1] + r[2]) / 3;
    for (let k = 0; k < 3; k++) { const v = 1 + ((g + (r[k] - g) * sat) - 1) * gain; out[i + k] = Math.round(Math.min(hi, Math.max(lo, v)) * 127.5); }
  }
  await sharp(out, { raw: { width: size, height: size, channels: 3 } }).webp({ quality: q, effort: 6 }).toFile(`${OUT}/${name}.webp`);
}
// a surface with its own color, matched to the color the game already uses there
async function surface(file, name, { crop, sigma = 90, size = 512, target, contrast = 1, q = 82 }) {
  const im = wrap(await flatten(await raw(file, crop), sigma));
  const small = await toSharp(im).resize(size, size, { kernel: 'lanczos3' }).raw().toBuffer();
  const m = [0, 0, 0];
  for (let i = 0; i < small.length; i++) m[i % 3] += small[i];
  for (let k = 0; k < 3; k++) m[k] /= small.length / 3;
  const out = Buffer.alloc(small.length);
  for (let i = 0; i < small.length; i++) { const k = i % 3; out[i] = Math.min(255, Math.max(0, Math.round(target[k] + (small[i] - m[k]) * contrast * (target[k] / m[k])))); }
  await sharp(out, { raw: { width: size, height: size, channels: 3 } }).webp({ quality: q, effort: 6 }).toFile(`${OUT}/${name}.webp`);
}
// clouds cut out of their blue sky, two paintings joined into one strip that wraps
async function clouds(files, name, { top = 0.34, overlap = 340, width = 2560, q = 82 }) {
  const cut = [];
  for (const f of files) {
    const { data, info } = await sharp(f).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const y0 = Math.round(info.height * top), h = info.height - y0, w = info.width, o = new Float32Array(w * h * 4);
    let bg = [5, 130, 246];
    // thin streaks in the painted sky are not clouds: keep only pixels with cloud around them
    const am = Buffer.alloc(w * info.height);
    for (let i = 0; i < w * info.height; i++) am[i] = Math.round(ss(58, 150, data[i * 3]) * 255);
    const blurred = await sharp(am, { raw: { width: w, height: info.height, channels: 1 } }).blur(9).raw().toBuffer();
    const gate = new Float32Array(w * info.height);
    for (let i = 0; i < gate.length; i++) gate[i] = ss(0.1, 0.34, blurred[i * (blurred.length / gate.length)] / 255);
    for (let y = 0; y < h; y++) {
      const acc = [0, 0, 0]; let n = 0;
      for (let x = 0; x < w; x += 3) { const p = ((y + y0) * w + x) * 3; if (data[p] < 14) { acc[0] += data[p]; acc[1] += data[p + 1]; acc[2] += data[p + 2]; n++; } }
      if (n > 40) bg = acc.map((v) => v / n);
      for (let x = 0; x < w; x++) {
        const p = ((y + y0) * w + x) * 3, q4 = (y * w + x) * 4, a = ss(58, 150, data[p]) * gate[(y + y0) * w + x];
        for (let k = 0; k < 3; k++) o[q4 + k] = a > 0.02 ? Math.min(255, Math.max(0, (data[p + k] - (1 - a) * bg[k]) / a)) : 255;
        o[q4 + 3] = a * 255;
      }
    }
    cut.push({ o, w, h });
  }
  const h = Math.min(...cut.map((c) => c.h)), W = cut.reduce((s, c) => s + c.w - overlap, 0), pano = new Float32Array(W * h * 4), wsum = new Float32Array(W * h);
  let x0 = 0;
  for (const c of cut) {
    for (let y = 0; y < h; y++) for (let x = 0; x < c.w; x++) {
      const k = Math.min(ss(0, overlap, x + 0.5), ss(0, overlap, c.w - x - 0.5)), X = (x0 + x) % W, s = (y * c.w + x) * 4, d = (y * W + X) * 4, a = c.o[s + 3] * k;
      // premultiplied add, so a cloud fading out does not drag white into the gap
      pano[d] += c.o[s] * a; pano[d + 1] += c.o[s + 1] * a; pano[d + 2] += c.o[s + 2] * a; pano[d + 3] += a; wsum[y * W + X] += k;
    }
    x0 += c.w - overlap;
  }
  // color on top, cover underneath, in one opaque picture: no see-through pixels for the encoder to mangle
  const rgbB = Buffer.alloc(W * h * 3), covB = Buffer.alloc(W * h * 3);
  for (let i = 0; i < W * h; i++) {
    const a = pano[i * 4 + 3], cov = Math.round(Math.min(255, a / Math.max(0.001, wsum[i])));
    for (let k = 0; k < 3; k++) { rgbB[i * 3 + k] = a > 4 ? Math.min(255, Math.round(pano[i * 4 + k] / a)) : 255; covB[i * 3 + k] = cov; }
  }
  const H = Math.round((h * width) / W);
  const upper = await sharp(rgbB, { raw: { width: W, height: h, channels: 3 } }).resize(width, H, { kernel: 'lanczos3', fit: 'fill' }).png().toBuffer();
  const lower = await sharp(covB, { raw: { width: W, height: h, channels: 3 } }).resize(width, H, { kernel: 'lanczos3', fit: 'fill' }).png().toBuffer();
  await sharp({ create: { width, height: H * 2, channels: 3, background: '#000' } }).composite([{ input: upper, left: 0, top: 0 }, { input: lower, left: 0, top: H }]).webp({ quality: q, effort: 6 }).toFile(`${OUT}/${name}.webp`);
  console.log(name, width + 'x' + H * 2, 'from', W + 'x' + h);
}
// single clouds cut out and packed into a sheet: color cells on top, a black gap, cover cells underneath
async function puffs(specs, name, { cw = 384, ch = 224, cols = 4, rows = 2, gap = 32, pad = 12, q = 84 } = {}) {
  const cells = [];
  for (const { file, pick } of specs) {
    const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const w = info.width, h = info.height, A = new Float32Array(w * h);
    let bg = [0, 0, 0], n = 0;
    for (let i = 0; i < w * h; i += 7) if (data[i * 3] < 40) { bg[0] += data[i * 3]; bg[1] += data[i * 3 + 1]; bg[2] += data[i * 3 + 2]; n++; }
    bg = bg.map((v) => v / n);
    for (let i = 0; i < w * h; i++) A[i] = ss(58, 150, data[i * 3]);
    // find each cloud: flood fill on a quarter size mask
    const f = 4, mw = Math.floor(w / f), mh = Math.floor(h / f), M = new Int32Array(mw * mh), boxes = [];
    for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
      if (M[y * mw + x] || A[y * f * w + x * f] < 0.25) continue;
      const id = boxes.length + 1, st = [[x, y]], b = { x0: x, x1: x, y0: y, y1: y, n: 0 };
      M[y * mw + x] = id;
      while (st.length) {
        const [cx, cy] = st.pop(); b.n++; b.x0 = Math.min(b.x0, cx); b.x1 = Math.max(b.x1, cx); b.y0 = Math.min(b.y0, cy); b.y1 = Math.max(b.y1, cy);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= mw || ny >= mh || M[ny * mw + nx] || A[ny * f * w + nx * f] < 0.25) continue; M[ny * mw + nx] = id; st.push([nx, ny]); }
      }
      if (b.n > 400) boxes.push(b);
    }
    boxes.sort((p, r) => (Math.abs(p.y0 - r.y0) > mh / 4 ? p.y0 - r.y0 : p.x0 - r.x0));
    console.log(file.split('/').pop(), 'clouds found:', boxes.length);
    for (const i of pick) {
      const b = boxes[i], x0 = Math.max(0, b.x0 * f - 10), y0 = Math.max(0, b.y0 * f - 10), bw = Math.min(w, b.x1 * f + f + 10) - x0, bh = Math.min(h, b.y1 * f + f + 10) - y0;
      const rgbB = Buffer.alloc(bw * bh * 3), covB = Buffer.alloc(bw * bh * 3), solid = Buffer.alloc(bw * bh * 3), mask = Buffer.alloc(bw * bh * 3);
      for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
        const s = (y + y0) * w + x + x0, d = (y * bw + x) * 3, a = A[s], on = a > 0.9 ? 1 : 0;
        for (let k = 0; k < 3; k++) { solid[d + k] = on * data[s * 3 + k]; mask[d + k] = on * 255; covB[d + k] = Math.round(a * 255); }
      }
      // the soft rim takes its color from the solid cloud next to it, so no blue or noisy fringe comes along
      const sB = await sharp(solid, { raw: { width: bw, height: bh, channels: 3 } }).blur(5).raw().toBuffer(), mB = await sharp(mask, { raw: { width: bw, height: bh, channels: 3 } }).blur(5).raw().toBuffer();
      for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
        const s = (y + y0) * w + x + x0, d = (y * bw + x) * 3, a = A[s], k2 = ss(0.9, 1.0, a);
        for (let k = 0; k < 3; k++) { const near = mB[d + k] > 6 ? Math.min(255, (sB[d + k] * 255) / mB[d + k]) : 255; const own = Math.min(255, Math.max(0, (data[s * 3 + k] - (1 - a) * bg[k]) / Math.max(0.5, a))); rgbB[d + k] = Math.round(near * (1 - k2) + own * k2); }
      }
      const fit = { width: cw - pad * 2, height: ch - pad * 2, fit: 'inside', kernel: 'lanczos3' };
      cells.push({ rgb: await sharp(rgbB, { raw: { width: bw, height: bh, channels: 3 } }).resize(fit).png().toBuffer({ resolveWithObject: true }), cov: await sharp(covB, { raw: { width: bw, height: bh, channels: 3 } }).resize(fit).png().toBuffer() });
    }
  }
  const W = cw * cols, Hh = ch * rows, comps = [];
  comps.push({ input: { create: { width: W, height: Hh, channels: 3, background: '#fff' } }, left: 0, top: 0 });
  cells.slice(0, cols * rows).forEach((c, i) => {
    const col = i % cols, row = Math.floor(i / cols), left = col * cw + Math.round((cw - c.rgb.info.width) / 2), top = row * ch + Math.round((ch - c.rgb.info.height) / 2);
    comps.push({ input: c.rgb.data, left, top }, { input: c.cov, left, top: top + Hh + gap });
  });
  await sharp({ create: { width: W, height: Hh * 2 + gap, channels: 3, background: '#000' } }).composite(comps).webp({ quality: q, effort: 6 }).toFile(`${OUT}/${name}.webp`);
  console.log(name, W + 'x' + (Hh * 2 + gap), cells.length, 'cells');
}
module.exports = { detail, surface, clouds, puffs };
if (require.main === module) (async () => {
  fs.mkdirSync(OUT, { recursive: true });
  if (!SRC) { console.error('usage: node scripts/arcade-art.cjs <folder with the source pngs> [out folder]'); process.exit(1); }
  const D = SRC;
  await surface(`${D}/asphalt.png`, 'asphalt', { target: [64, 68, 79], contrast: 0.42, sigma: 120, q: 76 });
  await surface(`${D}/concrete.png`, 'concrete', { target: [233, 231, 226], contrast: 1.0, sigma: 120 });
  await detail(`${D}/lawn.png`, 'grass', { crop: { left: 512, top: 512, width: 1024, height: 1024 }, sigma: 46, gain: 0.9, sat: 0.6, lo: 0.62, hi: 1.55, q: 74 });
  await detail(`${D}/sand.png`, 'sand', { sigma: 160, gain: 0.9, sat: 0.6, q: 74 });
  if (fs.existsSync(`${D}/rock.png`)) await detail(`${D}/rock.png`, 'rock', { sigma: 200, gain: 0.9, sat: 0.6, q: 74 });
  await clouds([`${D}/sky.png`, `${D}/sky2.png`], 'clouds', {});
  await puffs([{ file: `${D}/puffs2.png`, pick: [0, 1, 3] }, { file: `${D}/puffs.png`, pick: [0, 1, 2, 3] }], 'puffs');
  for (const f of fs.readdirSync(OUT)) console.log(f, fs.statSync(`${OUT}/${f}`).size);
})();
