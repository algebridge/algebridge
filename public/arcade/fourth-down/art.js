// Fourth Down pixel art: everything is drawn in code in 320 x 180 logical units. The back buffer is
// R times bigger (R follows the real canvas size, so 2x on a Chromebook, up to 6x on a retina screen),
// which keeps the chunky retro shapes but makes edges, lines and text sharp.
export const W = 320, H = 180, PX = 6, FY0 = 46, FY1 = 140, FW = 34, ZS = (FY1 - FY0) / FW;
export const lo = document.createElement("canvas");
lo.width = W; lo.height = H;
export const L = lo.getContext("2d");
export const wy = (z) => Math.round(FY0 + z * ZS);
/** View: R is back-buffer pixels per logical unit, z the camera zoom, oy the world's vertical offset, vw the visible world width. */
export const V = { R: 1, z: 1, oy: 0, vw: W };
export function setRes(px) {
  const R = Math.max(2, Math.min(6, px / W));
  if (Math.abs(R - V.R) < 0.01 && lo.width === Math.round(W * R)) return;
  V.R = R; lo.width = Math.round(W * R); lo.height = Math.round(H * R);
}
/** Zoomed out, the field slides down so it sits just above the bottom panel with the crowd above it. */
export function setZoom(z) { V.z = z; V.oy = Math.round((1 - z) * 100); V.vw = W / z; }
export const screen = () => L.setTransform(V.R, 0, 0, V.R, 0, 0);
export const world = () => L.setTransform(V.R * V.z, 0, 0, V.R * V.z, 0, V.R * V.oy);
/** Logical screen point to world pixels (before the camera). */
export const toWorld = (x, y) => ({ x: x / V.z, y: (y - V.oy) / V.z });

// ---------- text ----------
// Real font at the back buffer's resolution: readable at any size. sc 1 is small labels, sc 2 headlines.
const TF = '800 {px}px ui-rounded, "SF Pro Rounded", "Nunito", system-ui, -apple-system, "Segoe UI", sans-serif';
const fnt = (sc) => TF.replace("{px}", (6.4 * sc).toFixed(2));
export const tw = (s, sc = 1) => { L.font = fnt(sc); return Math.ceil(L.measureText(String(s).toUpperCase()).width); };
/** Text with its top at y. al: 0 left, 1 center, 2 right. */
export function txt(s, x, y, col = "#fff", sc = 1, al = 0) {
  L.font = fnt(sc); L.textBaseline = "top"; L.textAlign = al === 1 ? "center" : al === 2 ? "right" : "left";
  L.fillStyle = col; L.fillText(String(s).toUpperCase(), x, y - 0.6 * sc);
}
/** Pixel text with a one pixel drop shadow. */
export function txs(s, x, y, col = "#fff", sc = 1, al = 0, sh = "#0b1220") { txt(s, x, y + 0.6 * sc, sh, sc, al); txt(s, x, y, col, sc, al); }
export function box(x, y, w, h, fill, edge) {
  L.fillStyle = edge || fill; L.fillRect(x + 1, y, w - 2, h); L.fillRect(x, y + 1, w, h - 2);
  if (edge) { L.fillStyle = fill; L.fillRect(x + 1, y + 1, w - 2, h - 2); }
}

// ---------- players ----------
const RUN = [[[-4, -1], [2, 0]], [[-2, 0], [0, 0]], [[2, -1], [-3, 0]], [[0, 0], [-1, 0]]];
/** A chunky helmeted player. (x, y) is the feet. f is facing (1 right, -1 left). fr is the run frame 0 to 3, or -1 standing. */
export function spr(x, y, c, f = 1, fr = -1, o = {}) {
  const R = (dx, dy, w, h, col) => { L.fillStyle = col; L.fillRect(f > 0 ? x + dx : x - dx - w, y + dy, w, h); };
  if (!o.noShadow) { L.fillStyle = "rgba(0,0,0,.3)"; L.fillRect(x - 4, y - 1, 8, 2); }
  if (o.down) {
    R(-7, -5, 5, 4, c.h); R(-6, -6, 3, 1, c.h); R(-2, -4, 5, 3, c.a); R(3, -3, 4, 2, c.p); R(7, -2, 2, 1, "#111827"); R(-8, -3, 1, 2, "#1f2937");
    return;
  }
  for (const [lx, ly] of fr < 0 ? [[-2, 0], [1, 0]] : RUN[fr]) { R(lx, -3 + ly, 2, 2, c.s || "#f8fafc"); R(lx, -1 + ly, 3, 1, "#111827"); }
  if (fr === 1 || fr === 3) y -= 1;
  R(-3, -6, 6, 3, c.p);
  R(-3, -11, 6, 5, c.a);
  R(-4, -11, 8, 2, c.a);
  R(-1, -9, 3, 2, c.b);
  if (o.arms) { R(-4, -15, 1, 4, "#e8b48a"); R(3, -15, 1, 4, "#e8b48a"); }
  else R(2, -9, 2, 2, "#e8b48a");
  if (o.ball) { R(2, -8, 4, 2, "#8b4513"); R(3, -8, 2, 1, "#f8fafc"); }
  R(-3, -16, 6, 5, c.h); R(-2, -17, 4, 1, c.h);
  R(-1, -17, 2, 3, c.b);
  R(2, -13, 2, 2, "#1f2937"); R(3, -14, 1, 1, "#1f2937");
}
export function ballSpr(x, y) { L.fillStyle = "#8b4513"; L.fillRect(x - 1, y - 2, 3, 2); L.fillStyle = "#f8fafc"; L.fillRect(x, y - 2, 1, 1); }

// ---------- stadium ----------
export function makeCrowd(cols, dark) {
  const c = document.createElement("canvas");
  c.width = 240; c.height = 24;
  const k = c.getContext("2d");
  k.fillStyle = dark; k.fillRect(0, 0, 240, 24);
  let s = 7;
  const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const skin = ["#f1c9a5", "#c68958", "#8d5a3b", "#e8b48a"];
  for (let row = 0; row < 5; row++) for (let x = (row & 1) * 2; x < 240; x += 4) {
    const y = row * 5 - 1;
    if (R() < 0.07) continue;
    k.fillStyle = cols[Math.floor(R() * cols.length)]; k.fillRect(x, y + 2, 3, 3);
    k.fillStyle = skin[Math.floor(R() * 4)]; k.fillRect(x, y, 2, 2);
  }
  return c;
}
const ADS = ["ALGEBRIDGE", "GO ARCHERS", "MATH WINS GAMES", "READ THE DEFENSE"];
export function drawStadium(cam, st, crowd, bounce) {
  const W = V.vw, top = -V.oy / V.z - 2;
  L.fillStyle = st.dark; L.fillRect(0, top, W, FY0 - top);
  const off = -(Math.round(cam * 0.7) % 240);
  for (let y = 14; y > Math.max(top - 24, -30); y -= 24) for (let x = off; x < W; x += 240) L.drawImage(crowd, x, y + (bounce ? 1 : 0));
  L.fillStyle = st.wall; L.fillRect(0, 38, W, 7);
  L.fillStyle = "rgba(255,255,255,.18)"; L.fillRect(0, 38, W, 1);
  for (let i = 0, x = -(cam % 400) - 20; x < W; x += 100, i++) txt(ADS[(i + Math.floor(cam / 400) * 4) & 3], x, 39, st.ad);
}
export function drawField(cam, st, me, opp) {
  const W = V.vw;
  L.fillStyle = st.side; L.fillRect(0, FY1, W, (H - V.oy) / V.z - FY1 + 2);
  L.fillStyle = st.f1; L.fillRect(-cam, FY0, 120 * PX, FY1 - FY0);
  for (let yd = -10; yd < 110; yd += 5) {
    const x = (yd + 10) * PX - cam;
    if (x > W || x + 30 < 0) continue;
    L.fillStyle = yd < 0 ? me.a : yd >= 100 ? opp.a : ((yd / 5) & 1 ? st.f1 : st.f2);
    L.fillRect(x, FY0, 30, FY1 - FY0);
  }
  const ez = (yd, name, col) => {
    const x = (yd + 15) * PX - cam;
    if (x < -30 || x > W + 30) return;
    const n = name.length, y0 = FY0 + Math.round((FY1 - FY0 - n * 12) / 2) + 1;
    for (let i = 0; i < n; i++) txs(name[i], x, y0 + i * 12, col, 2, 1, "rgba(0,0,0,.35)");
  };
  ez(-10, me.name, me.b); ez(100, opp.name, opp.b);
  for (let yd = 0; yd <= 100; yd++) {
    const x = (yd + 10) * PX - cam;
    if (x < -1 || x > W) continue;
    L.fillStyle = st.line;
    if (yd % 5 === 0) { L.globalAlpha = yd % 100 === 0 ? 1 : 0.75; L.fillRect(x, FY0, yd % 100 === 0 ? 2 : 1, FY1 - FY0); L.globalAlpha = 1; }
    else { L.fillRect(x, wy(13.5), 1, 1); L.fillRect(x, wy(20.5), 1, 1); L.fillRect(x, FY0 + 1, 1, 2); L.fillRect(x, FY1 - 3, 1, 2); }
  }
  L.globalAlpha = 0.75;
  for (let yd = 10; yd <= 90; yd += 10) {
    const x = (yd + 10) * PX - cam;
    if (x < -20 || x > W + 20) continue;
    const n = yd <= 50 ? yd : 100 - yd;
    txt(n, x + 1, FY0 + 9, st.line, 1, 1); txt(n, x + 1, FY1 - 15, st.line, 1, 1);
  }
  const mx = 60 * PX - cam;
  if (mx > -30 && mx < W + 30) { L.globalAlpha = 0.3; box(mx - 12, wy(17) - 9, 25, 19, me.a); L.globalAlpha = 0.6; txt("A", mx, wy(17) - 7, me.b, 3, 1); }
  L.globalAlpha = 1;
  L.fillStyle = st.line;
  const x0 = -cam, x1 = 120 * PX - cam;
  L.fillRect(x0, FY0 - 1, x1 - x0, 2); L.fillRect(x0, FY1 - 1, x1 - x0, 2);
  L.fillRect(x0 - 1, FY0 - 1, 2, FY1 - FY0 + 2); L.fillRect(x1 - 1, FY0 - 1, 2, FY1 - FY0 + 2);
}
/** Goal posts at the back of an end zone, seen a little from the side. */
export function drawPosts(cam, yd) {
  const W = V.vw;
  const x = (yd + 10) * PX - cam;
  if (x < -12 || x > W + 12) return;
  const ya = wy(13.5) - 13, yb = wy(20.5) - 13;
  L.fillStyle = "rgba(0,0,0,.25)"; L.fillRect(x - 2, wy(17) - 1, 5, 2);
  L.fillStyle = "#facc15";
  L.fillRect(x, wy(17) - 14, 2, 14);
  for (let i = 0; i <= yb - ya; i++) L.fillRect(x - 3 + Math.round((i / (yb - ya)) * 6), ya + i, 2, 1);
  L.fillRect(x - 3, ya - 20, 2, 20); L.fillRect(x + 3, yb - 20, 2, 20);
  L.fillStyle = "#fef08a"; L.fillRect(x - 3, ya - 20, 2, 1); L.fillRect(x + 3, yb - 20, 2, 1);
}
