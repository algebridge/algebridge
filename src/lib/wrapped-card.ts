/**
 * The Wrapped share card: a 1080x1920 picture drawn on a canvas in the
 * browser, so nothing about the student leaves their device unless they
 * post it. It carries numbers and a title only, never a name.
 */
import { formatDuration, type WrappedPersona, type WrappedStats } from "@/lib/wrapped";

export const CARD_W = 1080;
export const CARD_H = 1920;

const INK = "#0b0b0f";
const LIME = "#c8f135";
const PINK = "#ff4f93";
const BLUE = "#2f6bff";
const ORANGE = "#ff8a1f";

function fontVar(name: string, fallback: string): string {
  const v = getComputedStyle(document.body).getPropertyValue(name).trim();
  return v ? `${v}, ${fallback}` : fallback;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Sets the largest font size (at most `max`) at which `text` fits `width`. */
function fit(ctx: CanvasRenderingContext2D, text: string, width: number, max: number, font: (px: number) => string): number {
  let px = max;
  ctx.font = font(px);
  while (px > 24 && ctx.measureText(text).width > width) {
    px -= 4;
    ctx.font = font(px);
  }
  return px;
}

export async function drawWrappedCard(canvas: HTMLCanvasElement, s: WrappedStats, persona: WrappedPersona): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    /* draw with fallbacks */
  }
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const display = fontVar("--font-display", "Impact, system-ui, sans-serif");
  const body = fontVar("--font-body", "system-ui, sans-serif");
  const D = (px: number) => `400 ${px}px ${display}`;
  const B = (px: number, w = 700) => `${w} ${px}px ${body}`;

  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Shapes: flat colour, cut by the edges.
  ctx.fillStyle = LIME;
  ctx.beginPath();
  ctx.arc(1010, 70, 330, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PINK;
  ctx.beginPath();
  ctx.arc(30, 300, 105, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = BLUE;
  ctx.lineWidth = 34;
  ctx.beginPath();
  ctx.arc(1040, 880, 190, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#ffffff";
  ctx.font = B(40, 800);
  ctx.fillText("MY ALGEBRIDGE WRAPPED", 80, 170);

  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.font = B(52, 600);
  ctx.fillText("On Algebridge I am", 80, 470);

  // Title, one word per line when it is long, sized to fit.
  const words = persona.name.toUpperCase().split(" ");
  const lines = words.length > 2 ? [words[0], words.slice(1).join(" ")] : words.length === 2 ? [words[0], words[1]] : words;
  let y = 692;
  ctx.fillStyle = "#ffffff";
  for (const line of lines) {
    const px = fit(ctx, line, 820, 210, D);
    ctx.fillText(line, 76, y);
    y += px * 1.02;
  }

  ctx.fillStyle = LIME;
  ctx.font = B(42, 600);
  const pl = persona.line;
  fit(ctx, pl, 920, 42, (px) => B(px, 600));
  ctx.fillText(pl, 80, y - 70);

  // Four numbers.
  const tiles: { value: string; label: string; bg: string; fg: string }[] = [
    { value: s.activeSeconds >= 60 ? formatDuration(s.activeSeconds).toUpperCase() : "DAY ONE", label: "on Algebridge", bg: LIME, fg: INK },
    { value: s.problemsSolved.toLocaleString("en-US"), label: s.problemsSolved === 1 ? "problem solved" : "problems solved", bg: PINK, fg: INK },
    s.unitsComplete > 0
      ? { value: s.unitsComplete.toLocaleString("en-US"), label: s.unitsComplete === 1 ? "unit finished" : "units finished", bg: BLUE, fg: "#ffffff" }
      : { value: s.skillsComplete.toLocaleString("en-US"), label: s.skillsComplete === 1 ? "skill complete" : "skills complete", bg: BLUE, fg: "#ffffff" },
    { value: s.bridgeysEarned.toLocaleString("en-US"), label: "Bridgeys earned", bg: ORANGE, fg: INK },
  ];
  const tw = 446;
  const th = 300;
  const gx = 28;
  const top = 1130;
  tiles.forEach((t, i) => {
    const x = 80 + (i % 2) * (tw + gx);
    const ty = top + Math.floor(i / 2) * (th + gx);
    ctx.fillStyle = t.bg;
    roundRect(ctx, x, ty, tw, th, 44);
    ctx.fill();
    ctx.fillStyle = t.fg;
    fit(ctx, t.value, tw - 80, 150, D);
    ctx.fillText(t.value, x + 40, ty + 178);
    ctx.font = B(38, 700);
    ctx.fillText(t.label, x + 40, ty + 246);
  });

  ctx.fillStyle = "#ffffff";
  ctx.font = D(64);
  ctx.fillText("ALGEBRIDGE", 80, 1838);
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.font = B(36, 600);
  const url = "learn.algebridge.org";
  ctx.fillText(url, CARD_W - 80 - ctx.measureText(url).width, 1832);
}

export function cardBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), "image/png"));
}
