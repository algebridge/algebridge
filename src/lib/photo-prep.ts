/**
 * Getting a phone photo of a test ready to send to the photo reader, in the
 * browser: HEIC turned into JPEG, shrunk to 1600 px, only the strip the user
 * kept. Shared by test review and review sheets.
 */

/**
 * Chrome and Firefox cannot open an iPhone's HEIC photo. It is turned into a
 * JPEG here, in the browser (heic2any, loaded only when needed), before the
 * crop step, so the preview and the reader both get a normal image. The
 * photo's own rotation is kept.
 */
export async function asBrowserImage(file: File): Promise<File> {
  const heic = /image\/hei[cf]/i.test(file.type) || /\.(heic|heif)$/i.test(file.name);
  if (!heic) return file;
  const { default: heic2any } = await import("heic2any");
  const out = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.9 });
  const blob = Array.isArray(out) ? out[0] : out;
  return new File([blob], file.name.replace(/\.(heic|heif)$/i, ".jpg"), { type: "image/jpeg" });
}

/**
 * A phone photo is 3 to 12 MB; the reader needs about 1600 px. JPEG at 0.85
 * keeps pencil legible. The bitmap honours the photo's orientation tag, so a
 * portrait shot stays upright. HEIC is decoded where the browser can (Safari);
 * elsewhere the <img> fallback throws and the page says what to do.
 */
export async function shrink(file: File, crop: { top: number; bottom: number } = { top: 0, bottom: 0 }): Promise<{ url: string; ink: number }> {
  const source = await decode(file);
  // Only the part the student kept is drawn, so the covered name and header never leave the device.
  const sy = Math.round((source.height * crop.top) / 100);
  const sh = Math.max(1, Math.round((source.height * (100 - crop.top - crop.bottom)) / 100));
  const scale = Math.min(1, 1600 / Math.max(source.width, sh));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(source.width * scale);
  canvas.height = Math.round(sh * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  ctx.drawImage(source, 0, sy, source.width, sh, 0, 0, canvas.width, canvas.height);
  if ("close" in source) source.close();
  return { url: canvas.toDataURL("image/jpeg", 0.85), ink: inkShare(canvas) };
}

/**
 * Percent of the page that is ink: pixels much darker than the page's own
 * median, on a 256 px grey copy. Test pages measured 1.1 to 14 percent; a
 * blank sheet under uneven light, 0. Below BLANK_INK a page is not sent.
 */
function inkShare(canvas: HTMLCanvasElement): number {
  const scale = Math.min(1, 256 / Math.max(canvas.width, canvas.height));
  const small = document.createElement("canvas");
  small.width = Math.max(1, Math.round(canvas.width * scale));
  small.height = Math.max(1, Math.round(canvas.height * scale));
  const ctx = small.getContext("2d", { willReadFrequently: true });
  if (!ctx) return 100;
  ctx.drawImage(canvas, 0, 0, small.width, small.height);
  const px = ctx.getImageData(0, 0, small.width, small.height).data;
  const grey = new Uint8Array(px.length / 4);
  for (let i = 0; i < grey.length; i++) grey[i] = (px[i * 4] * 299 + px[i * 4 + 1] * 587 + px[i * 4 + 2] * 114) / 1000;
  const median = [...grey].sort((a, b) => a - b)[grey.length >> 1];
  let ink = 0;
  for (const g of grey) if (g < median - 60) ink++;
  return (100 * ink) / grey.length;
}
export const BLANK_INK = 0.05;

async function decode(file: File): Promise<ImageBitmap | HTMLImageElement> {
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return img;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}
