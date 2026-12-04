// Five a Side art: the park pitch, the goals, the ball and the players. Pure drawing, no game rules.
import { FONT } from "../kit/kit.js";

// World: x runs along the pitch (0..L), z is depth (0 far touchline .. D near touchline), y is height.
export const W = 960, H = 540, L = 1400, D = 620, HZ = D / 2;
export const GW = 150, GZ0 = HZ - GW / 2, GZ1 = HZ + GW / 2, GH = 62, GD = 40, AR = 180;
const Y0 = 160, PH = 348;
export const kz = (z) => 0.8 + (0.2 * z) / D;
export const px = (x, z, cam) => W / 2 + (x - cam) * kz(z);
export const py = (z, y = 0) => Y0 + (PH * z) / D - y * kz(z);
const OUT = "#172554";
const hash = (n) => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

export const PITCHES = {
  park: { sky: ["#38bdf8", "#e0f2fe"], hill: "#8fd39a", tree: ["#2f9e5b", "#237a47"], grass: ["#57b85c", "#4aa851"], apron: "#3f9647", line: "rgba(255,255,255,.92)", stand: "#64748b", glow: 0 },
  sunset: { sky: ["#f97316", "#fde68a"], hill: "#c2607a", tree: ["#8b3f63", "#6d2f52"], grass: ["#6aa84a", "#5d9a40"], apron: "#4f8a39", line: "rgba(255,247,237,.92)", stand: "#7c5a6e", glow: 0 },
  night: { sky: ["#0b1437", "#27357a"], hill: "#1b2a5c", tree: ["#14224d", "#0f1a3d"], grass: ["#2f9950", "#288745"], apron: "#1f6e39", line: "rgba(255,255,255,.95)", stand: "#334155", glow: 1 },
};
const FAN_COLS = ["#f43f5e", "#f8fafc", "#facc15", "#38bdf8", "#a3e635", "#fb923c", "#c084fc"];
const FAN_SKIN = ["#f3c9a5", "#c98f63", "#8a5a3c", "#e8b48c", "#a86f48"];
const BOARDS = [["FIVE A SIDE", "#1d4ed8", "#fff"], ["y = mx + b", "#f8fafc", "#0f172a"], ["PLAY ON", "#dc2626", "#fff"], ["ALGEBRIDGE ARCADE", "#facc15", "#172554"], ["NEXT GOAL WINS", "#0f766e", "#fff"], ["HALF TIME ORANGES", "#fb923c", "#172554"]];

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
const quad = (ctx, cam, x0, z0, x1, z1) => {
  ctx.beginPath(); ctx.moveTo(px(x0, z0, cam), py(z0)); ctx.lineTo(px(x1, z0, cam), py(z0)); ctx.lineTo(px(x1, z1, cam), py(z1)); ctx.lineTo(px(x0, z1, cam), py(z1)); ctx.closePath();
};
const seg = (ctx, cam, x0, z0, x1, z1) => { ctx.beginPath(); ctx.moveTo(px(x0, z0, cam), py(z0)); ctx.lineTo(px(x1, z1, cam), py(z1)); ctx.stroke(); };
function arc3(ctx, cam, cx, cz, r, a0, a1) {
  ctx.beginPath();
  for (let i = 0; i <= 28; i++) { const a = a0 + ((a1 - a0) * i) / 28, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; i ? ctx.lineTo(px(x, z, cam), py(z)) : ctx.moveTo(px(x, z, cam), py(z)); }
}

/** Sky, hills, trees, the little stand and the boards. env: { pitch, t, hype, colors: [home, away] } */
export function drawBackdrop(ctx, cam, env) {
  const th = PITCHES[env.pitch] || PITCHES.park;
  const g = ctx.createLinearGradient(0, 0, 0, 150);
  g.addColorStop(0, th.sky[0]); g.addColorStop(1, th.sky[1]);
  ctx.fillStyle = g; ctx.fillRect(-30, -30, W + 60, 200);
  // clouds or stars
  for (let i = 0; i < 7; i++) {
    const x = ((i * 190 + hash(i) * 90 - cam * 0.08) % 1300 + 1300) % 1300 - 170, y = 18 + hash(i + 9) * 46;
    if (th.glow) { ctx.fillStyle = "rgba(255,255,255,.75)"; for (let j = 0; j < 4; j++) ctx.fillRect(x + hash(i * 7 + j) * 150, y + hash(i * 3 + j) * 30 - 10, 2, 2); }
    else { ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.beginPath(); ctx.ellipse(x, y, 44, 12, 0, 0, 7); ctx.ellipse(x + 26, y - 8, 26, 11, 0, 0, 7); ctx.ellipse(x - 24, y - 5, 22, 9, 0, 0, 7); ctx.fill(); }
  }
  // hills
  ctx.fillStyle = th.hill; ctx.beginPath(); ctx.moveTo(-30, 150);
  for (let x = -30; x <= W + 30; x += 30) { const wx = x + cam * 0.2; ctx.lineTo(x, 84 - Math.sin(wx * 0.006) * 16 - Math.sin(wx * 0.017 + 1) * 7); }
  ctx.lineTo(W + 30, 150); ctx.closePath(); ctx.fill();
  // trees
  for (let i = -2; i < 16; i++) {
    const base = Math.floor((cam * 0.45) / 86) + i, x = base * 86 - cam * 0.45 + hash(base) * 30, r = 20 + hash(base + 40) * 12;
    ctx.fillStyle = "#5b4636"; ctx.fillRect(x - 3, 92, 6, 26);
    ctx.fillStyle = th.tree[base & 1]; ctx.beginPath(); ctx.arc(x, 86, r, 0, 7); ctx.arc(x - r * 0.6, 96, r * 0.7, 0, 7); ctx.arc(x + r * 0.6, 96, r * 0.7, 0, 7); ctx.fill();
  }
  // the stand: three steps of neighbors
  const k = kz(-90), sx = (x) => W / 2 + (x - cam) * k;
  const x0 = sx(120), x1 = sx(L - 120);
  ctx.fillStyle = th.stand; rr(ctx, x0, 62, x1 - x0, 70, 8); ctx.fill();
  ctx.fillStyle = "rgba(15,23,42,.22)"; for (let r = 0; r < 3; r++) ctx.fillRect(x0, 84 + r * 14, x1 - x0, 3);
  ctx.fillStyle = "rgba(255,255,255,.2)"; ctx.fillRect(x0, 62, x1 - x0, 5);
  const n0 = Math.max(0, Math.floor((cam - W / 2 / k - 150) / 27)), n1 = Math.min(Math.floor((L - 280) / 27), n0 + 52);
  for (let r = 0; r < 3; r++) for (let i = n0; i <= n1; i++) {
    const id = i * 3 + r, h = hash(id + 5);
    if (h < 0.14) continue;
    const x = sx(140 + i * 27 + (r & 1) * 13), wave = Math.max(0, Math.sin(env.t * (5 + h * 4) + id)) * env.hype * 7;
    const y = 82 + r * 14 - wave;
    const col = h > 0.72 ? env.colors[0] : h > 0.56 ? env.colors[1] : FAN_COLS[((h * 97) | 0) % 7];
    ctx.fillStyle = col; rr(ctx, x - 6, y, 12, 13, 4); ctx.fill();
    ctx.fillStyle = FAN_SKIN[(hash(id + 77) * 5) | 0]; ctx.beginPath(); ctx.arc(x, y - 4, 5, 0, 7); ctx.fill();
    if (env.hype > 0.45 && h > 0.5) { ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x - 6, y + 3); ctx.lineTo(x - 9, y - 9); ctx.moveTo(x + 6, y + 3); ctx.lineTo(x + 9, y - 9); ctx.stroke(); }
  }
  // floodlights
  for (const fxw of [60, L - 60]) {
    const x = sx(fxw);
    ctx.fillStyle = "#475569"; ctx.fillRect(x - 3, 20, 6, 112);
    ctx.fillStyle = "#e2e8f0"; rr(ctx, x - 20, 12, 40, 14, 4); ctx.fill();
    ctx.fillStyle = th.glow ? "#fef9c3" : "#cbd5e1"; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x - 13.5 + i * 9, 19, 3, 0, 7); ctx.fill(); }
    if (th.glow) { const g2 = ctx.createRadialGradient(x, 19, 2, x, 19, 150); g2.addColorStop(0, "rgba(254,249,195,.5)"); g2.addColorStop(1, "rgba(254,249,195,0)"); ctx.fillStyle = g2; ctx.fillRect(x - 150, -30, 300, 200); }
  }
}

/** Grass, mowing stripes, boards and the lines of a small sided pitch (a D shaped area, no offside line). */
export function drawPitch(ctx, cam, env) {
  const th = PITCHES[env.pitch] || PITCHES.park;
  ctx.fillStyle = th.apron; ctx.fillRect(-30, py(-46), W + 60, H + 60 - py(-46));
  for (let i = -2; i < L / 100 + 2; i++) { ctx.fillStyle = th.grass[i & 1]; quad(ctx, cam, i * 100, -34, i * 100 + 100, D + 60); ctx.fill(); }
  // boards behind the far touchline
  const bz = -40, bw = 200;
  for (let i = -1; i < L / bw + 1; i++) {
    const b = BOARDS[((i % BOARDS.length) + BOARDS.length) % BOARDS.length], xa = px(i * bw, bz, cam), xb = px(i * bw + bw, bz, cam), y = py(bz);
    if (xb < -20 || xa > W + 20) continue;
    ctx.fillStyle = OUT; ctx.fillRect(xa, y - 27, xb - xa, 29);
    ctx.fillStyle = b[1]; ctx.fillRect(xa + 2, y - 25, xb - xa - 4, 24);
    ctx.fillStyle = b[2]; ctx.font = `900 13px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(b[0], (xa + xb) / 2, y - 12.5);
  }
  ctx.fillStyle = "rgba(15,23,42,.16)"; quad(ctx, cam, -200, -38, L + 200, -30); ctx.fill();
  // lines
  ctx.strokeStyle = th.line; ctx.lineWidth = 3; ctx.lineJoin = "round"; ctx.lineCap = "round";
  quad(ctx, cam, 0, 0, L, D); ctx.stroke();
  seg(ctx, cam, L / 2, 0, L / 2, D);
  arc3(ctx, cam, L / 2, HZ, 92, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = th.line; ctx.beginPath(); ctx.ellipse(px(L / 2, HZ, cam), py(HZ), 5, 3.4, 0, 0, 7); ctx.fill();
  for (const s of [0, 1]) {
    const gx = s ? L : 0, o = s ? -1 : 1;
    arc3(ctx, cam, gx, HZ, AR, s ? Math.PI / 2 : -Math.PI / 2, s ? Math.PI * 1.5 : Math.PI / 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(px(gx + o * 118, HZ, cam), py(HZ), 4, 2.8, 0, 0, 7); ctx.fill();
    for (const cz of [0, D]) { arc3(ctx, cam, gx, cz, 20, 0, Math.PI * 2); ctx.save(); ctx.clip(); quad(ctx, cam, 0, 0, L, D); ctx.stroke(); ctx.restore(); }
  }
}

/** One goal. part "back": far post, bar and net. part "front": the near post and near side net, drawn over players behind it. */
export function drawGoal(ctx, cam, side, part, shake = 0) {
  const gx = side ? L : 0, o = side ? 1 : -1, bx = gx + o * GD, sh = Math.sin(shake * 40) * shake * 5 * o;
  const P = (x, z, y) => [px(x + (x !== gx ? sh : 0), z, cam), py(z, y)];
  const ln = (a, b) => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); };
  const bh = GH * 0.72;
  ctx.lineCap = "round";
  const net = (fn, n) => { ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 1.2; for (let i = 0; i <= n; i++) fn(i / n); };
  const post = (a, b) => { ctx.strokeStyle = OUT; ctx.lineWidth = 8; ln(a, b); ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 4.5; ln(a, b); };
  if (part === "back") {
    ctx.fillStyle = "rgba(15,23,42,.18)"; ctx.beginPath(); for (const q of [P(gx, GZ0, 0), P(bx, GZ0, 0), P(bx, GZ1, 0), P(gx, GZ1, 0)]) ctx.lineTo(q[0], q[1]); ctx.fill();
    net((t) => ln(P(bx, GZ0 + GW * t, 0), P(bx, GZ0 + GW * t, bh)), 10);          // back wall
    net((t) => ln(P(bx, GZ0, bh * t), P(bx, GZ1, bh * t)), 4);
    net((t) => ln(P(gx, GZ0 + GW * t, GH), P(bx, GZ0 + GW * t, bh)), 10);         // roof
    net((t) => ln(P(gx + o * GD * t, GZ0, 0), P(gx + o * GD * t, GZ0, GH - (GH - bh) * t)), 4); // far side
    ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 2; ln(P(bx, GZ0, bh), P(bx, GZ1, bh)); ln(P(bx, GZ0, 0), P(bx, GZ0, bh)); ln(P(gx, GZ0, GH), P(bx, GZ0, bh));
    post(P(gx, GZ0, 0), P(gx, GZ0, GH));
    post(P(gx, GZ0, GH), P(gx, GZ1, GH));
  } else {
    net((t) => ln(P(gx + o * GD * t, GZ1, 0), P(gx + o * GD * t, GZ1, GH - (GH - bh) * t)), 4);
    net((t) => ln(P(gx, GZ1, GH * t), P(bx, GZ1, bh * t)), 4);
    ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 2; ln(P(bx, GZ1, 0), P(bx, GZ1, bh)); ln(P(gx, GZ1, GH), P(bx, GZ1, bh));
    post(P(gx, GZ1, 0), P(gx, GZ1, GH));
  }
}

export function drawBall(ctx, x, y, r, spin, style = "classic", hot = false) {
  const C = { classic: ["#f8fafc", "#172554"], sunny: ["#fde047", "#c2410c"], mint: ["#d1fae5", "#047857"], bubble: ["#fbcfe8", "#be185d"] }[style] || ["#f8fafc", "#172554"];
  if (hot) { const g = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 2.6); g.addColorStop(0, "rgba(251,146,60,.85)"); g.addColorStop(1, "rgba(251,146,60,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.6, 0, 7); ctx.fill(); }
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(x, y, r + 1.8, 0, 7); ctx.fill();
  ctx.fillStyle = C[0]; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
  ctx.fillStyle = C[1];
  for (let i = 0; i < 3; i++) {
    const a = spin + (i * Math.PI * 2) / 3, cx = x + Math.cos(a) * r * 0.62, cy = y + Math.sin(a) * r * 0.62;
    ctx.beginPath(); for (let j = 0; j < 5; j++) { const b = a + (j * Math.PI * 2) / 5; ctx.lineTo(cx + Math.cos(b) * r * 0.36, cy + Math.sin(b) * r * 0.36); } ctx.fill();
  }
  ctx.beginPath(); for (let j = 0; j < 5; j++) { const b = -spin + (j * Math.PI * 2) / 5; ctx.lineTo(x + Math.cos(b) * r * 0.26, y + Math.sin(b) * r * 0.26); } ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.4, r * 0.3, 0, 7); ctx.fill();
  ctx.restore();
}

function limb(ctx, a, b, w, col) {
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
  ctx.strokeStyle = OUT; ctx.lineWidth = w + 3.2; ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
}
function blob(ctx, x, y, rx, ry, col, lw = 2.4) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = lw; ctx.stroke(); }

/**
 * A player, feet at (x, y). look: { skin, hair, style, jersey, trim, shorts, socks, pattern, gk }
 * o: { dir: 1 | -1, run: phase, mv: 0..1, act: "" | kick | tackle | dive | cele | down | hold | ready, k: 0..1, t }
 */
export function drawPlayer(ctx, x, y, s, lk, o = {}) {
  const dir = o.dir || 1, act = o.act || "", k = o.k || 0, mv = o.mv || 0, ph = o.run || 0, t = o.t || 0;
  const sw = Math.sin(ph) * 7.5 * mv, bob = Math.abs(Math.cos(ph)) * 1.6 * mv;
  let fa = [-4 + sw, -Math.max(0, Math.cos(ph)) * 4 * mv], fb = [4 - sw, -Math.max(0, -Math.cos(ph)) * 4 * mv];
  let ha = [-12 + sw * 0.8, -25], hb = [12 - sw * 0.8, -25];
  let rot = mv * 0.1, lift = 0, mouth = 0, shut = false;
  if (act === "kick") { const e = Math.sin(Math.min(1, k) * Math.PI); fb = [5 + 11 * e, -1 - 8 * e]; fa = [-5, 0]; ha = [-15, -31]; hb = [9, -22]; rot = -0.14 * e; }
  else if (act === "ready") { fa = [-6, 0]; fb = [-9, -6]; ha = [-13, -30]; hb = [10, -22]; rot = 0.08; }
  else if (act === "tackle") { rot = -1.0; lift = 7; fa = [0, 0]; fb = [8, -4]; ha = [-12, -34]; hb = [8, -26]; }
  else if (act === "dive") { rot = 1.15; lift = -15; fa = [-5, 1]; fb = [2, 2]; ha = [3, -54]; hb = [9, -55]; mouth = 1; }
  else if (act === "cele") { lift = -Math.abs(Math.sin(t * 9)) * 9; ha = [-14, -51]; hb = [14, -51]; mouth = 1; fa = [-5, 0]; fb = [5, 0]; rot = 0; }
  else if (act === "down") { rot = -1.4; lift = 9; fa = [-3, 0]; fb = [5, -3]; ha = [-13, -22]; hb = [11, -20]; shut = true; }
  else if (act === "hold") { ha = [5, -27]; hb = [11, -28]; }
  else if (act === "head") { const e = Math.sin(Math.min(1, k) * Math.PI); lift = -16 * e; rot = -0.18 * e; fa = [-3, -6 * e]; fb = [4, -9 * e]; ha = [-12, -44]; hb = [12, -44]; mouth = 1; }
  else if (act === "skill") { rot = 0.16; fa = [-9, 0]; fb = [9, -5]; ha = [-16, -30]; hb = [15, -33]; }
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  ctx.translate(0, -16 + lift); ctx.rotate(rot); ctx.translate(0, 16);
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  const leg = (f, hipX) => {
    const hip = [hipX, -17], mid = [(hip[0] + f[0]) / 2, (hip[1] + f[1]) / 2];
    limb(ctx, hip, f, 5.6, lk.skin);
    ctx.beginPath(); ctx.moveTo(mid[0], mid[1]); ctx.lineTo(f[0], f[1]); ctx.strokeStyle = lk.socks; ctx.lineWidth = 5.6; ctx.stroke();
    blob(ctx, f[0] + 2, f[1], 5.4, 3.5, lk.boot || "#0f172a", 2);
  };
  const arm = (h, shX) => {
    limb(ctx, [shX, -35 - bob], h, 4.6, lk.skin);
    ctx.beginPath(); ctx.moveTo(shX, -35 - bob); ctx.lineTo(shX + (h[0] - shX) * 0.42, -35 - bob + (h[1] + 35 + bob) * 0.42); ctx.strokeStyle = lk.jersey; ctx.lineWidth = 5.4; ctx.stroke();
    if (lk.gk) blob(ctx, h[0], h[1], 4.3, 4.3, "#f8fafc", 2);
  };
  arm(ha, -8); leg(fa, -4); leg(fb, 4);
  // shorts and shirt
  ctx.fillStyle = lk.shorts; rr(ctx, -9.5, -24 - bob, 19, 10, 4); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = lk.jersey; rr(ctx, -10, -40 - bob, 20, 19, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = lk.trim;
  if (lk.pattern === "stripe") { ctx.fillRect(-6.5, -38.6 - bob, 3.4, 16.4); ctx.fillRect(3, -38.6 - bob, 3.4, 16.4); }
  else if (lk.pattern === "hoop") ctx.fillRect(-8.8, -33 - bob, 17.6, 5);
  else if (lk.pattern === "sash") { ctx.beginPath(); ctx.moveTo(-8, -38 - bob); ctx.lineTo(-3, -39 - bob); ctx.lineTo(8.6, -24 - bob); ctx.lineTo(4, -22.4 - bob); ctx.closePath(); ctx.fill(); }
  else if (lk.pattern === "half") ctx.fillRect(0, -38.6 - bob, 8.8, 16.4);
  else { ctx.fillRect(-4, -40 - bob, 8, 2.6); }
  arm(hb, 8);
  // head
  const hx = 1.5, hy = -48.5 - bob;
  if (lk.style === "pony") blob(ctx, hx - 11, hy + 2, 4.5, 6.5, lk.hair, 2);
  if (lk.style === "bun") blob(ctx, hx - 5, hy - 10.5, 4.6, 4.6, lk.hair, 2);
  blob(ctx, hx, hy, 9.8, 9.8, lk.skin);
  ctx.fillStyle = lk.hair;
  if (lk.style === "curls") { for (let i = 0; i < 6; i++) { const a = Math.PI * (1.02 + i * 0.17); ctx.beginPath(); ctx.arc(hx + Math.cos(a) * 8.2, hy + Math.sin(a) * 8.2, 4.4, 0, 7); ctx.fill(); } }
  else if (lk.style === "spike") { ctx.beginPath(); ctx.moveTo(hx - 9.5, hy - 2); for (let i = 0; i < 5; i++) { ctx.lineTo(hx - 8 + i * 4, hy - 15 + (i & 1) * 2); ctx.lineTo(hx - 5.5 + i * 4, hy - 8); } ctx.closePath(); ctx.fill(); }
  else if (lk.style === "band") { ctx.beginPath(); ctx.arc(hx, hy, 9.9, Math.PI * 0.95, Math.PI * 1.9); ctx.arc(hx, hy + 4, 9, Math.PI * 1.75, Math.PI * 1.1, true); ctx.fill(); ctx.strokeStyle = lk.trim; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(hx, hy, 9.2, Math.PI * 1.08, Math.PI * 1.86); ctx.stroke(); }
  else if (lk.style !== "bald") {
    ctx.beginPath(); ctx.arc(hx, hy, 10, Math.PI * 0.9, Math.PI * 1.88); ctx.arc(hx + 1, hy + (lk.style === "mop" ? 1 : 4.5), 9.4, Math.PI * 1.74, Math.PI * 1.06, true); ctx.closePath(); ctx.fill();
    if (lk.style === "mop") { ctx.beginPath(); ctx.arc(hx + 6, hy - 6.5, 4.2, 0, 7); ctx.fill(); }
  }
  // face
  if (shut) { ctx.strokeStyle = OUT; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(hx + 0.5, hy + 0.5); ctx.lineTo(hx + 4, hy + 0.5); ctx.moveTo(hx + 6, hy + 0.5); ctx.lineTo(hx + 9, hy + 0.5); ctx.stroke(); }
  else {
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(hx + 2, hy, 2.9, 3.6, 0, 0, 7); ctx.ellipse(hx + 7.2, hy, 2.5, 3.4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(hx + 2.9 + (o.lookX || 0), hy + 0.4 + (o.lookY || 0), 1.7, 0, 7); ctx.arc(hx + 7.9 + (o.lookX || 0), hy + 0.4 + (o.lookY || 0), 1.6, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = OUT; ctx.lineWidth = 1.5;
  if (mouth) { ctx.fillStyle = "#7f1d1d"; ctx.beginPath(); ctx.ellipse(hx + 5, hy + 5.6, 2.4, 2, 0, 0, 7); ctx.fill(); }
  else { ctx.beginPath(); ctx.arc(hx + 5, hy + 4.2, 2, 0.25, Math.PI - 0.5); ctx.stroke(); }
  ctx.restore();
}
