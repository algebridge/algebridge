// Bump Arena: round jelly characters bump each other off platforms. Last one standing wins the round.
// Momentum physics, heavy-at-impact timing, 20 maps in rotation, up to 6 in the arena.
// sim.js holds the physics, the computer players and the round flow; maps.js the layouts. This file draws, plays sound,
// reads input and runs the small between-round question. Everything advances inside update() so g.advance works.
import { createGame, createFx, math, sfx, PAL, FONT } from "../kit/kit.js";
import { S, hooks, step, newMatch, startRound, probe, edgeDist, givePerk, loadMap, PERKS, W, H, R, clamp } from "./sim.js";
import { MAPS } from "./maps.js";

const NAVY = "#1e3a8a", INK = "#0f172a";
// Looks you earn with XP. id, name, XP needed.
const COLORS = [
  { id: "blue", name: "Blue", col: "#2563eb", shine: "#60a5fa", need: 0, fam: "sky" },
  { id: "coral", name: "Coral", col: "#f43f5e", shine: "#fda4af", need: 30, fam: "red" },
  { id: "mint", name: "Mint", col: "#10b981", shine: "#6ee7b7", need: 120, fam: "green" },
  { id: "grape", name: "Grape", col: "#8b5cf6", shine: "#c4b5fd", need: 280, fam: "violet" },
  { id: "gold", name: "Gold", col: "#eab308", shine: "#fde047", need: 520, fam: "amber" },
  { id: "midnight", name: "Midnight", col: "#334155", shine: "#94a3b8", need: 860, fam: "slate" },
];
const FACES = [
  { id: "classic", name: "Classic", need: 0 }, { id: "shades", name: "Shades", need: 70 }, { id: "sleepy", name: "Sleepy", need: 190 },
  { id: "cat", name: "Cat", need: 390 }, { id: "starry", name: "Starry", need: 680 }, { id: "visor", name: "Visor", need: 1100 },
];
const OTHERS = [
  { col: "#f59e0b", shine: "#fcd34d", fam: "amber" }, { col: "#ec4899", shine: "#f9a8d4", fam: "pink" }, { col: "#14b8a6", shine: "#5eead4", fam: "green" },
  { col: "#a855f7", shine: "#d8b4fe", fam: "violet" }, { col: "#ef4444", shine: "#fca5a5", fam: "red" }, { col: "#0ea5e9", shine: "#7dd3fc", fam: "sky" }, { col: "#84cc16", shine: "#d9f99d", fam: "lime" },
];

const mode = { players: 1, total: 4, target: 5, color: "blue", face: "classic" };
try { Object.assign(mode, JSON.parse(localStorage.getItem("arcade:bump-arena:mode") || "{}")); } catch {}
if (mode.players !== 2) mode.players = 1;
mode.total = clamp(Math.round(mode.total) || 4, 2, 6);
if (![3, 5, 7].includes(mode.target)) mode.target = 5;
const saveMode = () => { try { localStorage.setItem("arcade:bump-arena:mode", JSON.stringify(mode)); } catch {} };

let ready = false;
const g = createGame({
  slug: "bump-arena",
  title: "Bump Arena",
  tagline: "Bump everyone off. Last one standing wins the round.",
  instant: true,
  prompt: "Press any key to bump",
  aspect: 16 / 9,
  bg: "#c7e9ff",
  onMenu: paintMenu,
});
g.unlocks([...COLORS, ...FACES].filter((u) => u.need > 0).map((u) => ({ id: u.id, name: `${u.name} ${COLORS.includes(u) ? "color" : "face"}`, need: u.need })));
const has = (u) => g.xp >= u.need;
if (!COLORS.some((x) => x.id === mode.color && has(x))) mode.color = "blue";
if (!FACES.some((x) => x.id === mode.face && has(x))) mode.face = "classic";
const c = g.canvas2d(W, H);
const { ctx } = c;
const fx = createFx(360);

let clock = 0, notice = { text: "", t: 0, t0: 1, sub: "" }, q = null, qRound = false, tapAns = -1, sfxT = -1, posterOn = false, matchXp = 0;

function paintMenu(el) {
  if (!ready) return; // the kit paints the title once before this module has finished setting up
  const lvl = 1 + [...COLORS, ...FACES].filter((u) => u.need > 0 && has(u)).length;
  const seg = (attr, val, label, on) => `<button class="ba-seg${on ? " on" : ""}" data-${attr}="${val}">${label}</button>`;
  el.innerHTML = `<div class="ba-row">${seg("pl", 1, "1 player", mode.players === 1)}${seg("pl", 2, "2 players", mode.players === 2)}
      <span class="ba-lab">In the arena</span>${[2, 3, 4, 5, 6].map((n) => seg("tot", n, n, mode.total === n)).join("")}
      <span class="ba-lab">First to</span>${[3, 5, 7].map((n) => seg("win", n, n, mode.target === n)).join("")}</div>
    <div class="ba-row">${COLORS.map((x) => `<button class="ba-dot${mode.color === x.id ? " on" : ""}${has(x) ? "" : " lock"}" data-col="${x.id}" style="background:${x.col}" title="${x.name}${has(x) ? "" : ": " + x.need + " XP"}" aria-label="${x.name}"></button>`).join("")}
      <span class="ba-gap"></span>${FACES.map((x) => `<button class="ba-seg ba-face${mode.face === x.id ? " on" : ""}${has(x) ? "" : " lock"}" data-face="${x.id}" title="${has(x) ? x.name : x.need + " XP"}">${x.name}</button>`).join("")}</div>
    <p class="ba-note">Level ${lvl} · ${g.xp} XP · ${mode.players === 2 ? "Player 1: W A D, Shift heavy. Player 2: arrows, / heavy." : "Arrows or W A D to move and jump. Hold Space to go heavy."}</p>`;
  el.onclick = (e) => {
    e.stopPropagation(); // repainting removes the clicked button, and the kit would then read the click as "start"
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if (d.pl) mode.players = Number(d.pl);
    if (d.tot) mode.total = Number(d.tot);
    if (d.win) mode.target = Number(d.win);
    for (const [key, list] of [["col", COLORS], ["face", FACES]]) if (d[key]) {
      const x = list.find((y) => y.id === d[key]);
      if (!has(x)) { g.toast(`${x.name} unlocks at ${x.need} XP. You have ${g.xp}.`, 1600); sfx.play("tick"); return; }
      mode[key === "col" ? "color" : "face"] = x.id;
    }
    saveMode(); sfx.play("click"); paintMenu(el); resetMatch(0); g.redraw();
  };
}

// ---------- match setup ----------
function looks() {
  const me = COLORS.find((x) => x.id === mode.color) || COLORS[0], out = [{ color: me.col, shine: me.shine, faceStyle: mode.face, hat: 0 }];
  let pool = OTHERS.filter((o) => o.fam !== me.fam);
  if (mode.players === 2) { const p2 = pool.shift(); out.push({ color: p2.col, shine: p2.shine, faceStyle: "classic", hat: 1 }); }
  pool = pool.sort(() => Math.random() - 0.5);
  const faces = ["classic", "classic", "sleepy", "shades", "cat", "starry", "visor"].sort(() => Math.random() - 0.5);
  for (let i = out.length, k = 0; i < 6; i++, k++) { const o = pool[k % pool.length]; out.push({ color: o.col, shine: o.shine, faceStyle: faces[i], hat: i }); }
  return out;
}
function resetMatch(firstMap) {
  fx.clear(); q = null; qRound = false; notice.t = 0; matchXp = 0; posterOn = false;
  const total = Math.max(mode.total, mode.players === 2 ? 2 : 2);
  // the first matches meet gentler opponents and open on the plain slab; the top level arrives after a few matches
  const played = g.load("matches", 0);
  newMatch({ humans: mode.players, total, target: mode.target, looks: looks(), skillHi: clamp(0.62 + played * 0.07, 0.62, 0.95), firstMap: firstMap ?? (played === 0 ? 0 : undefined) });
}
const humans = () => S.chars.filter((ch) => ch.human >= 0);
const who = (ch) => (ch.name === "You" ? "You" : ch.name);

// ---------- input ----------
hooks.input = (ch) => {
  const k = g.keys;
  if (mode.players === 1) return { mx: k.axis(["ArrowLeft", "KeyA"], ["ArrowRight", "KeyD"]), up: k.down("ArrowUp", "KeyW"), heavy: k.down("Space", "KeyX", "ArrowDown", "KeyS") };
  if (ch.human === 0) return { mx: k.axis(["KeyA"], ["KeyD"]), up: k.down("KeyW"), heavy: k.down("ShiftLeft", "KeyS") };
  return { mx: k.axis(["ArrowLeft"], ["ArrowRight"]), up: k.down("ArrowUp"), heavy: k.down("Slash", "ShiftRight", "ArrowDown") };
};

// ---------- sound and juice for what the sim reports ----------
const say = (text, t = 1.4, sub = "") => { notice = { text, t, t0: t, sub }; };
hooks.ev = (type, d) => {
  if (g.state !== "playing") return;
  if (type === "jump") { sfx.tone(300 + d.i * 40, 0.1, { slide: 600 + d.i * 40, type: "square", vol: d.human >= 0 ? 0.2 : 0.07 }); fx.burst(d.x, d.y + R, { n: 4, colors: ["#fff", "#e2e8f0"], speed: 90, life: 0.3, gravity: 100, size: 3 }); }
  else if (type === "airjump") { sfx.play("pop"); fx.ring(d.x, d.y + R, { color: "#fff", radius: 26, life: 0.3, width: 4 }); }
  else if (type === "land") { if (d.hard || d.ch.human >= 0) sfx.play("land"); fx.burst(d.ch.x, d.ch.y + R, { n: d.hard ? 8 : 4, colors: ["#fff", "#e2e8f0"], speed: 130, life: 0.3, gravity: 200, size: 3, spread: Math.PI, angle: -Math.PI / 2 }); }
  else if (type === "bounce") { sfx.play("bounce"); fx.burst(d.x, d.y, { n: 6, colors: ["#fff", "#f9a8d4"], speed: 200, life: 0.35, size: 4 }); }
  else if (type === "heavy") { if (d.human >= 0) sfx.tone(120, 0.09, { type: "triangle", vol: 0.25, slide: 80 }); }
  else if (type === "bump") {
    if (d.dv < 110) return;
    fx.burst(d.x, d.y, { n: 3 + Math.round(d.pow * 9), colors: ["#fde047", "#fff", "#fb923c"], speed: 160 + d.pow * 260, life: 0.4, size: 4, shape: "star" });
    if (clock - sfxT > 0.05) { sfxT = clock; sfx.play(d.pow > 0.6 ? "hit" : "bounce"); }
    if (d.pow > 0.6) { g.shake(4 + d.pow * 7, 0.18); fx.ring(d.x, d.y, { color: "#fff", radius: 30 + d.pow * 34, life: 0.25, width: 5 }); }
    if (d.perfect && d.dv > 380) { fx.text(d.x, d.y - 26, "Heavy hit!", { color: "#fde047", size: 22, outline: NAVY, life: 0.7 }); g.hitstop(0.05); sfx.tone(90, 0.16, { type: "sawtooth", vol: 0.3, slide: 50 }); }
  } else if (type === "ko") {
    const ch = d.ch, x = clamp(ch.x, 80, W - 80), y = clamp(ch.y, 40, H - 80);
    sfx.play("crash"); g.shake(10, 0.3);
    fx.burst(x, y, { n: 18, colors: [ch.color, ch.shine, "#fff"], speed: 420, life: 0.6, size: 6, shape: "star" });
    fx.ring(x, y, { color: ch.shine, radius: 80, life: 0.4, width: 7 });
    fx.text(x, clamp(y - 30, 130, H - 90), d.why === "zap" ? `${who(ch)} zapped!` : `${who(ch)} out!`, { color: "#fff", size: 20, outline: ch.color, life: 1 });
    if (d.left === 1) g.slowmo(0.35, 0.45);
    if (d.by && d.by.human >= 0) matchXp += 3;
  } else if (type === "roundEnd") {
    const w = d.w;
    if (w) { sfx.play(w.human >= 0 ? "win" : "coin"); fx.burst(w.x, w.y - 30, { n: 26, colors: [w.color, w.shine, "#fff", "#fde047"], speed: 380, life: 0.8, size: 6, shape: "star" }); }
    say(w ? (w.name === "You" ? "You win the round!" : `${w.name} wins the round!`) : "Draw! Nobody scores.", 1.5, S.champ ? "" : `Next: ${MAPS[S.nextMap].name}`);
    g.setScore(score());
    // the small question: it rides along through the break and the first seconds of the next round, and never stops play
    q = null; qRound = false;
    if (!S.champ && humans().length) {
      const p = math.problem({ topic: "quick", level: S.round < 4 ? 1 : 2 });
      q = { text: String(p.text), choices: p.choices, correct: p.choices.findIndex((v) => p.check(v)), t: 0, ans: {}, doneT: 0 };
      qRound = true;
    }
  } else if (type === "go") {
    sfx.play("power");
    if (qRound) for (const ch of S.chars) if (ch.human < 0 && Math.random() < 0.25) givePerk(ch);
  } else if (type === "sudden") { say("Bumps get stronger!", 1.3); sfx.play("power"); }
  else if (type === "tide") { say("The tide is rising!", 1.5); sfx.tone(200, 0.6, { slide: 500, type: "sine", vol: 0.3 }); }
  else if (type === "crack") sfx.play("tick");
  else if (type === "crumble") { sfx.play("crash"); fx.burst(d.x + d.w / 2, d.y + 10, { n: 7, colors: ["#fcd34d", "#f6c177", "#fff"], speed: 160, life: 0.5, size: 5, shape: "square" }); }
  else if (type === "belt") sfx.play("whoosh");
  else if (type === "match") endMatch(d.champ);
};
const score = () => (mode.players === 1 ? S.chars[0].wins : Math.max(...humans().map((h) => h.wins)));
function endMatch(champ) {
  const hs = humans(), won = champ.human >= 0, best = hs.reduce((a, b) => (b.wins > a.wins ? b : a), hs[0]);
  const xp = 10 + best.wins * 10 + matchXp + (won ? 25 : 0);
  g.addXp(xp);
  g.save("matches", g.load("matches", 0) + 1);
  const order = [...S.chars].sort((a, b) => b.wins - a.wins);
  g.over({ score: score(), scoreLabel: "Rounds won", won, title: champ.name === "You" ? "You win the match!" : `${champ.name} wins the match`,
    lines: [order.map((ch) => `${ch.name} ${ch.wins}`).join("   "), `+${xp} XP`] });
}

// ---------- the question ----------
function qLayout() {
  const k = g.coarse ? 1.3 : 1, w = 500 * k, h = 44 * k, x = W / 2 - w / 2, y = 62;
  return { k, x, y, w, h, btn: [0, 1, 2, 3].map((i) => ({ x: x + w - (4 - i) * 78 * k + 2 * k, y: y + 6 * k, w: 70 * k, h: h - 12 * k })) };
}
function answer(ch, i) {
  if (!q || !ch || q.ans[ch.i] != null || q.doneT > 0) return;
  q.ans[ch.i] = i;
  if (i === q.correct) {
    const kind = givePerk(ch);
    sfx.play("correct");
    fx.text(ch.alive ? ch.x : W / 2, (ch.alive ? ch.y : 160) - 44, PERKS[kind], { color: "#fff", size: 20, outline: "#047857", life: 1.1 });
  } else sfx.play("wrong");
}
function tickQuestion(dt) {
  if (!q) return;
  q.t += dt;
  const hs = humans(), K1 = ["Digit1", "Digit2", "Digit3", "Digit4"], N1 = ["Numpad1", "Numpad2", "Numpad3", "Numpad4"], K2 = ["Digit7", "Digit8", "Digit9", "Digit0"];
  for (let i = 0; i < 4; i++) {
    if (g.keys.pressed(K1[i], N1[i])) answer(hs[0], i);
    if (hs[1] && g.keys.pressed(K2[i])) answer(hs[1], i);
  }
  if (tapAns >= 0) answer(hs[0], tapAns);
  if (S.auto) for (const h of hs) if (q.ans[h.i] == null && q.t > 0.6) answer(h, Math.random() < 0.5 ? q.correct : (q.correct + 1) % 4);
  if (q.doneT > 0) { if ((q.doneT -= dt) <= 0) q = null; return; }
  if (hs.every((h) => q.ans[h.i] != null) || (S.phase === "fight" && S.fightT > 3.5)) q.doneT = 0.8;
}

// ---------- update ----------
function update(dt) {
  clock += dt; notice.t -= dt;
  tickQuestion(dt);
  tapAns = -1;
  step(dt);
  // nobody left to steer: run the rest of the round at double speed
  if (S.phase === "fight" && !S.auto && !humans().some((h) => h.alive)) step(dt);
  fx.update(dt);
}

// ---------- drawing ----------
function rr(x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(s, x, y, size, col, align = "center", weight = 900) { ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.fillStyle = col; ctx.fillText(s, x, y); }
function big(s, y, size, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.font = `900 ${size}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round"; ctx.lineWidth = size * 0.22; ctx.strokeStyle = NAVY; ctx.strokeText(s, W / 2, y); ctx.fillStyle = "#fff"; ctx.fillText(s, W / 2, y); ctx.restore(); }
function cloud(x, y, s) {
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.beginPath(); ctx.arc(x, y, 18 * s, 0, 7); ctx.arc(x + 24 * s, y - 10 * s, 24 * s, 0, 7); ctx.arc(x + 52 * s, y, 19 * s, 0, 7); ctx.fill();
  rr(x - 18 * s, y + 2 * s, 88 * s, 17 * s, 8 * s); ctx.fill();
}
function drawSky() {
  const th = S.arena.sky, gr = ctx.createLinearGradient(0, 0, 0, H), time = clock;
  gr.addColorStop(0, th[0]); gr.addColorStop(1, th[1]);
  ctx.fillStyle = gr; ctx.fillRect(-40, -40, W + 80, H + 80);
  ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.beginPath(); ctx.arc(800, 110, 74, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff6c2"; ctx.beginPath(); ctx.arc(800, 110, 50, 0, 7); ctx.fill();
  for (const [x, y, s] of [[120, 300, 1], [860, 330, 0.8], [520, 250, 0.55]]) {
    const yy = y + Math.sin(time * 0.5 + x) * 5;
    ctx.fillStyle = "rgba(167,139,250,0.22)"; ctx.beginPath(); ctx.moveTo(x - 70 * s, yy); ctx.quadraticCurveTo(x, yy + 90 * s, x + 70 * s, yy); ctx.fill();
    ctx.fillStyle = "rgba(110,231,183,0.4)"; rr(x - 76 * s, yy - 12 * s, 152 * s, 20 * s, 10 * s); ctx.fill();
  }
  cloud(((time * 9 + 80) % (W + 240)) - 120, 96, 1.1); cloud(((time * 5 + 520) % (W + 240)) - 120, 170, 0.8); cloud(((time * 7 + 840) % (W + 240)) - 120, 60, 0.65);
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(((i * 190 + time * 14) % (W + 200)) - 100, 520 + (i % 2) * 12, 110, 26, 0, 0, 7); ctx.fill(); }
}
const SLAB = { grass: ["#86efac", "#fcd9a8", "#eab676"], violet: ["#c4b5fd", "#ede9fe", "#c4b5fd"], indigo: ["#a5b4fc", "#e0e7ff", "#a5b4fc"], coral: ["#fda4af", "#fde2c4", "#f3bd8c"] };
const PLANK = { grass: ["#86efac", "#d1fae5"], wood: ["#f6c177", "#fde2b3"], teal: ["#5eead4", "#ccfbf1"], brick: ["#fb923c", "#fed7aa"], bouncy: ["#f472b6", "#fbcfe8"] };
function slab(s, top, body, edge) {
  rr(s.x, s.y + 5, s.w, s.h, 16); ctx.fillStyle = "rgba(30,58,138,0.18)"; ctx.fill();
  rr(s.x, s.y, s.w, s.h, 16); ctx.fillStyle = body; ctx.fill();
  ctx.save(); ctx.clip(); ctx.fillStyle = top; ctx.fillRect(s.x, s.y, s.w, 14); ctx.fillStyle = edge; ctx.fillRect(s.x, s.y + 14, s.w, 4); ctx.restore();
  rr(s.x, s.y, s.w, s.h, 16); ctx.lineWidth = 3.5; ctx.strokeStyle = NAVY; ctx.stroke();
}
function spikes(x, y, r, n, t, col) {
  ctx.beginPath();
  for (let k = 0; k < n * 2; k++) { const a = (k / (n * 2)) * 6.283 + t, rad = k % 2 ? r * 0.72 : r * 1.12; ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = NAVY; ctx.lineJoin = "round"; ctx.stroke();
}
function drawArena() {
  const A = S.arena, time = clock;
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  // stands behind the pieces
  for (const s of A.solids) {
    if (s.seesaw) { ctx.fillStyle = "#a78bfa"; ctx.beginPath(); ctx.moveTo(s.cx, s.cy + 6); ctx.lineTo(s.cx - 50, 600); ctx.lineTo(s.cx + 50, 600); ctx.closePath(); ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = NAVY; ctx.stroke(); }
    if (s.hub) { ctx.strokeStyle = NAVY; ctx.lineWidth = 17; ctx.beginPath(); ctx.moveTo(s.cx, s.cy); ctx.lineTo(s.cx, 430); ctx.stroke(); ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 10; ctx.stroke(); }
    if (s.drone) { ctx.strokeStyle = "rgba(30,58,138,0.25)"; ctx.lineWidth = 3; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.moveTo(s.hx - 136, s.y); ctx.lineTo(s.hx + 136, s.y); ctx.stroke(); ctx.setLineDash([]); }
  }
  // planks: all outlines first, then the fills, so joined planks (the dish, the roof) read as one piece
  const caps = A.solids.filter((s) => s.type === "cap" && s.alive);
  const line = (s, lw, col, dy = 0, inset = 0) => { const ux = Math.cos(s.a) * inset, uy = Math.sin(s.a) * inset; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(s.ax + ux, s.ay + uy + dy); ctx.lineTo(s.bx - ux, s.by - uy + dy); ctx.stroke(); };
  for (const s of caps) line(s, s.r * 2 + 7 + (s.pop || 0) * 6, NAVY);
  for (const s of caps) line(s, s.r * 2 + (s.pop || 0) * 6, PLANK[s.bouncy ? "bouncy" : s.skin || "grass"][0]);
  for (const s of caps) { line(s, 5, PLANK[s.bouncy ? "bouncy" : s.skin || "grass"][1], -s.r * 0.5, 7); if (s.seesaw || s.hub) { ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(s.cx, s.cy, 8, 0, 7); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = NAVY; ctx.stroke(); } }
  for (const s of A.solids) {
    if (s.type === "cap") continue;
    if (s.type === "circ") {
      if (s.hazard) {
        const pulse = 1 + Math.sin(time * 6 + s.x) * 0.05;
        if (s.drone) { ctx.strokeStyle = NAVY; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(s.x, s.y - s.r); ctx.lineTo(s.x, s.y - s.r - 9); ctx.stroke(); ctx.fillStyle = "#94a3b8"; ctx.beginPath(); ctx.ellipse(s.x, s.y - s.r - 10, 15 * Math.abs(Math.cos(time * 14)) + 3, 3, 0, 0, 7); ctx.fill(); ctx.stroke(); }
        spikes(s.x, s.y, s.r * pulse, 9, time * (s.drone ? 2 : 0.6), "#f43f5e");
        ctx.fillStyle = "#1f2937"; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 0.62, 0, 7); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = NAVY; ctx.stroke();
        ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(s.x - s.r * 0.2, s.y - s.r * 0.08, s.r * 0.13, 0, 7); ctx.arc(s.x + s.r * 0.2, s.y - s.r * 0.08, s.r * 0.13, 0, 7); ctx.fill();
      } else if (s.bouncy) {
        const p = 1 + (s.pop || 0) * 0.22;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r * p, 0, 7); ctx.fillStyle = "#f472b6"; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = NAVY; ctx.stroke();
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 0.55 * p, 0, 7); ctx.fillStyle = "#fbcfe8"; ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(s.x, s.y + 5, s.r, 0, 7); ctx.fillStyle = "rgba(30,58,138,0.18)"; ctx.fill();
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fillStyle = "#c4b5fd"; ctx.fill();
        ctx.save(); ctx.clip();
        ctx.fillStyle = "#a78bfa";
        for (const [u, v, k] of [[-0.35, 0.1, 0.2], [0.3, -0.25, 0.14], [0.15, 0.45, 0.24], [-0.55, -0.45, 0.1], [0.62, 0.2, 0.12]]) { ctx.beginPath(); ctx.arc(s.x + u * s.r, s.y + v * s.r, k * s.r, 0, 7); ctx.fill(); }
        ctx.strokeStyle = "#ede9fe"; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(s.x, s.y, s.r - 7, -2.4, -0.75); ctx.stroke();
        ctx.restore();
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.lineWidth = 3.5; ctx.strokeStyle = NAVY; ctx.stroke();
      }
      continue;
    }
    if (!s.alive) { if (s.crumble && s.back < 0.8) { ctx.setLineDash([5, 6]); rr(s.x + 4, s.y + 3, s.w - 8, s.h - 6, 12); ctx.lineWidth = 2; ctx.strokeStyle = "rgba(30,58,138,0.35)"; ctx.stroke(); ctx.setLineDash([]); } continue; }
    if (s.bouncy) {
      const p = s.pop || 0;
      rr(s.x - p * 5, s.y, s.w + p * 10, s.h, 14); ctx.fillStyle = "#f472b6"; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = NAVY; ctx.stroke();
      ctx.fillStyle = "#fbcfe8"; for (let y = s.y + 22; y < s.y + s.h - 12; y += 34) { rr(s.x + 7, y, s.w - 14, 12, 6); ctx.fill(); }
    } else if (s.crumble) {
      const sh = s.fall > 0 ? Math.sin(time * 70 + s.k) * 3 : 0, warn = clamp(s.stood / 1.5, 0, 1), gk = 1 - (s.grow || 0) * 0.5;
      ctx.save(); ctx.translate(s.x + s.w / 2 + sh, s.y + s.h / 2 + s.fall * s.fall * 40); ctx.scale(gk, gk);
      slab({ x: -s.w / 2 + 2, y: -s.h / 2, w: s.w - 4, h: s.h }, warn > 0.55 ? "#fca5a5" : "#fde68a", "#f6c177", "#e0a458");
      if (warn > 0.3) { ctx.strokeStyle = NAVY; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-10, -s.h / 2 + 3); ctx.lineTo(0, -4); ctx.lineTo(-6, 6); ctx.stroke(); }
      ctx.restore();
    } else if (s.ice) {
      slab(s, "#ffffff", "#bae6fd", "#7dd3fc");
      ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 4;
      for (let x = s.x + 40; x < s.x + s.w - 30; x += 90) { ctx.beginPath(); ctx.moveTo(x, s.y + 24); ctx.lineTo(x - 12, s.y + 38); ctx.stroke(); }
      ctx.fillStyle = "#e0f2fe"; for (let x = s.x + 30; x < s.x + s.w - 20; x += 64) { ctx.beginPath(); ctx.moveTo(x - 9, s.y + s.h - 1); ctx.lineTo(x, s.y + s.h + 16 + (x % 3) * 5); ctx.lineTo(x + 9, s.y + s.h - 1); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = NAVY; ctx.stroke(); }
    } else if (s.belt) {
      slab(s, "#94a3b8", "#64748b", "#475569");
      const d = s.dir, off = (((A.t * s.conv) % 40) + 40) % 40;
      ctx.save(); rr(s.x + 4, s.y, s.w - 8, 16, 6); ctx.clip();
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 4;
      for (let x = s.x - 40 + off; x < s.x + s.w + 40; x += 40) { ctx.beginPath(); ctx.moveTo(x - d * 6, s.y + 3); ctx.lineTo(x + d * 4, s.y + 8); ctx.lineTo(x - d * 6, s.y + 13); ctx.stroke(); }
      ctx.restore();
      for (const x of [s.x + 24, s.x + s.w - 24]) { ctx.fillStyle = "#cbd5e1"; ctx.beginPath(); ctx.arc(x, s.y + 30, 9, 0, 7); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = NAVY; ctx.stroke(); }
    } else slab(s, ...(SLAB[s.skin] || SLAB.grass));
  }
}
function drawTide() {
  if (S.tide > H + 20) return;
  const y = S.tide, time = clock;
  ctx.beginPath(); ctx.moveTo(-40, H + 60);
  for (let x = -40; x <= W + 40; x += 24) ctx.lineTo(x, y + Math.sin(x * 0.03 + time * 3) * 6);
  ctx.lineTo(W + 40, H + 60); ctx.closePath();
  ctx.fillStyle = "rgba(244,63,94,0.72)"; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = NAVY; ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  for (let i = 0; i < 9; i++) { const x = (i * 131 + time * 30) % W; ctx.beginPath(); ctx.arc(x, y + 22 + (i % 3) * 16, 4 + (i % 2) * 3, 0, 7); ctx.fill(); }
}
function drawHat(k) {
  ctx.lineWidth = 3; ctx.strokeStyle = NAVY; ctx.lineJoin = "round";
  const y = -R * 0.8;
  if (k === 0) { ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(0, y, 11, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); rr(2, y - 4, 16, 6, 3); ctx.fill(); ctx.stroke(); }
  else if (k === 1) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(-10, y); ctx.lineTo(0, y - 21); ctx.lineTo(10, y); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.arc(0, y - 22, 4, 0, 7); ctx.fill(); ctx.stroke(); }
  else if (k === 2) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-7, y - 1, 6.5, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(7, y - 1, 6.5, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(0, y, 4, 0, 7); ctx.fill(); ctx.stroke(); }
  else if (k === 3) { ctx.fillStyle = INK; rr(-9, y - 16, 18, 16, 3); ctx.fill(); ctx.stroke(); rr(-14, y - 2, 28, 6, 3); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#fde047"; ctx.fillRect(-8, y - 7, 16, 3.5); }
  else if (k === 4) { ctx.strokeStyle = NAVY; ctx.beginPath(); ctx.moveTo(0, y + 2); ctx.lineTo(0, y - 9); ctx.stroke(); ctx.fillStyle = "#4ade80"; ctx.beginPath(); ctx.ellipse(-6, y - 11, 7, 4, -0.5, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(6, y - 12, 7, 4, 0.5, 0, 7); ctx.fill(); ctx.stroke(); }
  else { ctx.fillStyle = "#f87171"; ctx.beginPath(); ctx.arc(0, y + 1, 12, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#fff"; rr(-13, y - 2, 26, 6, 3); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, y - 13, 4.5, 0, 7); ctx.fill(); ctx.stroke(); }
}
function star(x, y, r) { ctx.beginPath(); for (let k = 0; k < 10; k++) { const rad = k % 2 ? r * 0.45 : r, a = (k * Math.PI) / 5 - Math.PI / 2; ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); } ctx.closePath(); }
function drawChar(ch, small) {
  const sq = ch.sq * 0.28, style = ch.faceStyle || "classic";
  ctx.save();
  ctx.translate(ch.x, ch.y);
  if (!small) { ctx.rotate(ch.sqa); ctx.scale(1 - sq, 1 + sq); ctx.rotate(-ch.sqa); if (ch.heavy) { ctx.translate(0, R * 0.14); ctx.scale(1.14, 0.86); } }
  if (style === "cat") for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 5, -R * 0.82); ctx.lineTo(s * 15, -R * 1.42); ctx.lineTo(s * 17, -R * 0.5); ctx.closePath(); ctx.fillStyle = ch.color; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = NAVY; ctx.lineJoin = "round"; ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fillStyle = ch.color; ctx.fill();
  if (ch.heavy && !small) { ctx.fillStyle = "rgba(15,23,42,0.3)"; ctx.fill(); }
  ctx.lineWidth = ch.heavy && !small ? 5 : 3.5; ctx.strokeStyle = NAVY; ctx.stroke();
  ctx.strokeStyle = ch.shine; ctx.lineWidth = 3.5; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(0, 0, R - 5.5, -2.7, -1.9); ctx.stroke();
  let lx = ch.face * 2, ly = 0;
  const tg = !small && S.chars.filter((o) => o !== ch && o.alive).sort((a, b) => Math.abs(a.x - ch.x) - Math.abs(b.x - ch.x))[0];
  if (tg) { const dx = tg.x - ch.x, dy = tg.y - ch.y, d = Math.hypot(dx, dy) || 1; lx = (dx / d) * 2.3; ly = (dy / d) * 2.3; }
  const fx0 = small ? 0 : ch.face * 2.5;
  let mood = "calm";
  if (!small) {
    if (ch.hurtT > 0) mood = "hurt";
    else if (ch.happyT > 0) mood = "happy";
    else if (S.phase === "fight" && (ch.onGround ? Math.min(edgeDist(ch, -1, 40), edgeDist(ch, 1, 40)) < 40 : ch.vy > 220 && probe(ch.x, ch.y - 10) == null)) mood = "worried";
  }
  const ey = -3.5;
  if (style === "shades") {
    rr(fx0 - 15, ey - 6, 30, 11, 5); ctx.fillStyle = INK; ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx0 - 10, ey - 2); ctx.lineTo(fx0 - 6, ey - 2); ctx.moveTo(fx0 + 5, ey - 2); ctx.lineTo(fx0 + 9, ey - 2); ctx.stroke();
  } else if (style === "visor") {
    rr(fx0 - 15, ey - 7, 30, 13, 6); ctx.fillStyle = INK; ctx.fill();
    ctx.fillStyle = mood === "hurt" ? "#fca5a5" : "#67e8f9";
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(fx0 + s * 7 + lx * 0.7, ey - 0.5 + ly * 0.5, 2.6, 0, 7); ctx.fill(); }
  } else for (const s of [-1, 1]) {
    const x = fx0 + s * 7;
    ctx.lineCap = "round";
    if (mood === "hurt") { ctx.strokeStyle = INK; ctx.lineWidth = 2.8; ctx.beginPath(); ctx.moveTo(x - 3.5 * s, ey - 4); ctx.lineTo(x + 3 * s, ey); ctx.lineTo(x - 3.5 * s, ey + 4); ctx.stroke(); continue; }
    if (mood === "happy") { ctx.strokeStyle = INK; ctx.lineWidth = 2.8; ctx.beginPath(); ctx.arc(x, ey + 2, 4.5, Math.PI + 0.25, -0.25); ctx.stroke(); continue; }
    if (style === "starry") { star(x, ey, 6.5); ctx.fillStyle = "#fde047"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.lineJoin = "round"; ctx.stroke(); continue; }
    if (ch.heavy && !small) { ctx.strokeStyle = INK; ctx.lineWidth = 2.8; ctx.beginPath(); ctx.moveTo(x - 4 * s - 1, ey - 9); ctx.lineTo(x + 3 * s, ey - 6); ctx.stroke(); }
    else if (mood === "worried") { ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x - 4.5 * s, ey - 10); ctx.lineTo(x + 3.5 * s, ey - 8); ctx.stroke(); }
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(x, ey, 5.3, 6.2, 0, 0, 7); ctx.fill();
    ctx.fillStyle = INK; ctx.beginPath();
    if (style === "cat") ctx.ellipse(x + lx * 0.7, ey + ly * 0.6, 1.7, 4.6, 0, 0, 7); else ctx.arc(x + lx * 0.7, ey + ly * 0.8 + (style === "sleepy" ? 1.5 : 0), 3.2, 0, 7);
    ctx.fill();
    if (style !== "cat") { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x + lx * 0.7 + 1.1, ey - 1.2 + ly * 0.8, 1.05, 0, 7); ctx.fill(); }
    if (style === "sleepy") { ctx.fillStyle = ch.color; ctx.beginPath(); ctx.ellipse(x, ey, 5.8, 6.6, 0, Math.PI, 0); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x - 5.6, ey); ctx.lineTo(x + 5.6, ey); ctx.stroke(); }
  }
  ctx.fillStyle = "rgba(249,168,212,0.9)"; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(fx0 + s * 12.5, 4.5, 3.2, 2.1, 0, 0, 7); ctx.fill(); }
  if (style === "cat") { ctx.strokeStyle = INK; ctx.lineWidth = 1.4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(fx0 + s * 9, 5); ctx.lineTo(fx0 + s * 17, 3.5); ctx.moveTo(fx0 + s * 9, 7); ctx.lineTo(fx0 + s * 17, 8); ctx.stroke(); } }
  ctx.strokeStyle = INK; ctx.fillStyle = INK; ctx.lineWidth = 2.4; ctx.lineCap = "round";
  if (mood === "hurt") { ctx.beginPath(); ctx.ellipse(fx0, 9, 3.2, 4, 0, 0, 7); ctx.fill(); }
  else if (mood === "happy") { ctx.beginPath(); ctx.arc(fx0, 4.5, 6.2, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#fb7185"; ctx.beginPath(); ctx.arc(fx0, 8.6, 2.8, 0, 7); ctx.fill(); }
  else if (mood === "worried") { ctx.beginPath(); ctx.moveTo(fx0 - 5, 9); ctx.quadraticCurveTo(fx0 - 2.5, 5.5, fx0, 9); ctx.quadraticCurveTo(fx0 + 2.5, 12.5, fx0 + 5, 9); ctx.stroke(); }
  else if (ch.heavy && !small) { ctx.beginPath(); ctx.moveTo(fx0 - 4.5, 8.5); ctx.lineTo(fx0 + 4.5, 8.5); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(fx0, 5.2, 4.5, 0.3, Math.PI - 0.3); ctx.stroke(); }
  if (style !== "cat") drawHat(ch.hat);
  ctx.restore();
}
function perkIcon(kind, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = NAVY; ctx.stroke();
  ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = 2.5;
  if (kind === "double") { ctx.strokeStyle = "#10b981"; for (const yy of [-1, 5]) { ctx.beginPath(); ctx.moveTo(-5, yy); ctx.lineTo(0, yy - 5); ctx.lineTo(5, yy); ctx.stroke(); } }
  else if (kind === "heavy") { ctx.strokeStyle = "#475569"; ctx.beginPath(); ctx.arc(0, -4.5, 2.2, 0, 7); ctx.stroke(); ctx.fillStyle = "#475569"; ctx.beginPath(); ctx.moveTo(-4, -2); ctx.lineTo(4, -2); ctx.lineTo(6, 6); ctx.lineTo(-6, 6); ctx.closePath(); ctx.fill(); }
  else { ctx.strokeStyle = "#f59e0b"; ctx.beginPath(); ctx.moveTo(-7, -4); ctx.lineTo(-1, -4); ctx.moveTo(-7, 0); ctx.lineTo(1, 0); ctx.moveTo(-7, 4); ctx.lineTo(-1, 4); ctx.moveTo(3, -5); ctx.lineTo(8, 0); ctx.lineTo(3, 5); ctx.stroke(); }
  ctx.restore();
}
function drawBoard() {
  // along the bottom edge: the kit keeps its own pills in the top corners
  const n = S.chars.length, cw = Math.min(g.coarse ? 500 / n : 150, 936 / n, 150), x0 = W / 2 - (n * cw) / 2, T = S.cfg.target, live = S.phase !== "fight";
  ctx.save(); ctx.translate(0, H - 58);
  S.chars.forEach((ch, k) => {
    const x = x0 + k * cw + 3, on = ch.alive || live;
    rr(x, 9, cw - 6, 42, 21); ctx.fillStyle = ch.human >= 0 ? "rgba(255,255,255,0.96)" : "rgba(255,255,255,0.82)"; ctx.fill(); ctx.lineWidth = ch.human >= 0 ? 3.5 : 2.5; ctx.strokeStyle = on ? (ch.human >= 0 ? ch.color : NAVY) : "#94a3b8"; ctx.stroke();
    ctx.save(); ctx.translate(x + 22, 32); ctx.scale(0.66, 0.66); ctx.globalAlpha = on ? 1 : 0.35; drawChar({ ...ch, x: 0, y: 0, sq: 0, sqa: 0, heavy: false }, true); ctx.restore();
    text(ch.name, x + 42, 21, cw < 110 ? 10.5 : 12.5, on ? NAVY : "#94a3b8", "left", 800);
    const step = Math.min(13, (cw - 54) / T);
    for (let i = 0; i < T; i++) { ctx.beginPath(); ctx.arc(x + 47 + i * step, 38, Math.min(4.6, step * 0.38), 0, 7); ctx.fillStyle = i < ch.wins ? ch.color : "#e2e8f0"; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = NAVY; ctx.stroke(); }
    if (ch.perk || ch.pending) perkIcon(ch.perk || ch.pending, x + cw - 20, 21, 0.72);
  });
  ctx.restore();
}
function drawQuestion() {
  const L = qLayout(), k = L.k, hs = humans(), two = hs.length === 2;
  const a = Math.min(1, q.t / 0.2) * (q.doneT > 0 ? Math.min(1, q.doneT / 0.25) : 1);
  ctx.save(); ctx.globalAlpha = a;
  rr(L.x, L.y + 3, L.w, L.h, L.h / 2); ctx.fillStyle = "rgba(15,23,42,0.18)"; ctx.fill();
  rr(L.x, L.y, L.w, L.h, L.h / 2); ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = NAVY; ctx.stroke();
  rr(L.x + 8 * k, L.y + 11 * k, 44 * k, 22 * k, 11 * k); ctx.fillStyle = PAL.amber; ctx.fill();
  text("Perk", L.x + 30 * k, L.y + 22.5 * k, 12 * k, "#fff", "center", 900);
  ctx.font = `900 ${20 * k}px ${FONT}`;
  const tw = ctx.measureText(q.text).width, room = L.btn[0].x - (L.x + 60 * k) - 8 * k, fs = 20 * k * Math.min(1, room / tw);
  text(q.text, L.x + 60 * k + room / 2, L.y + L.h / 2 + 1, fs, INK);
  L.btn.forEach((b, i) => {
    let bg = "#eff6ff", bd = "#93c5fd", fg = NAVY;
    const picked = hs.some((h) => q.ans[h.i] === i);
    if (picked || (q.doneT > 0 && i === q.correct)) { if (i === q.correct) { bg = "#10b981"; bd = "#047857"; fg = "#fff"; } else { bg = "#ef4444"; bd = "#b91c1c"; fg = "#fff"; } }
    rr(b.x, b.y, b.w, b.h, 10 * k); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = bd; ctx.stroke();
    text(two ? `${i + 1}/${"7890"[i]}` : String(i + 1), b.x + (two ? 15 : 11) * k, b.y + b.h / 2 + 0.5, (two ? 9 : 11) * k, fg === "#fff" ? "#fff" : "#3b82f6", "center", 800);
    text(String(q.choices[i]), b.x + b.w / 2 + (two ? 12 : 7) * k, b.y + b.h / 2 + 1, 17 * k, fg);
  });
  if (q.doneT <= 0) { const left = S.phase === "fight" ? clamp(1 - S.fightT / 3.5, 0, 1) : 1; rr(L.x + 20 * k, L.y + L.h - 5, (L.w - 40 * k) * left, 3, 1.5); ctx.fillStyle = PAL.amber; ctx.fill(); }
  ctx.restore();
}
function drawWorld() {
  drawArena();
  for (const ch of S.chars) {
    if (!ch.alive) continue;
    const p = probe(ch.x, ch.y - 4);
    if (p && !p.s.hazard && p.y - ch.y < 200) { ctx.fillStyle = "rgba(30,58,138,0.16)"; ctx.beginPath(); ctx.ellipse(ch.x, p.y + 2, Math.max(6, R - (p.y - ch.y - R) * 0.1), 4.2, 0, 0, 7); ctx.fill(); }
  }
  for (const ch of S.chars) {
    if (!ch.alive) continue;
    const sp = Math.hypot(ch.vx, ch.vy);
    if (!posterOn && (ch.stun > 0 || sp > 520) && sp > 200) for (let k = 3; k >= 1; k--) { ctx.globalAlpha = 0.1 * (4 - k); ctx.fillStyle = ch.shine; ctx.beginPath(); ctx.arc(ch.x - ch.vx * 0.016 * k, ch.y - ch.vy * 0.016 * k, R - k * 2, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    drawChar(ch);
    if (posterOn) continue;
    const top = ch.y - R - (ch.faceStyle === "cat" ? 14 : ch.hat === 1 || ch.hat === 3 ? 26 : 18);
    if (ch.perk) { const bob = Math.sin(clock * 4 + ch.i) * 2; perkIcon(ch.perk, ch.x, top - 6 + bob, 0.9 + ch.perkPop * 0.7); }
    if (S.phase === "intro" && g.state !== "menu") {
      const yy = top - (ch.perk ? 30 : 8);
      if (ch.human >= 0) { const by = yy + Math.sin(clock * 6) * 3; ctx.fillStyle = ch.color; ctx.beginPath(); ctx.moveTo(ch.x - 7, by - 9); ctx.lineTo(ch.x + 7, by - 9); ctx.lineTo(ch.x, by); ctx.closePath(); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = NAVY; ctx.stroke(); text(ch.name, ch.x, by - 20, 14, NAVY); }
      else text(ch.name, ch.x, yy - 6, 12, NAVY, "center", 800);
    }
    if (ch.y < -R) { ctx.fillStyle = ch.color; ctx.beginPath(); ctx.moveTo(ch.x, 58); ctx.lineTo(ch.x - 9, 72); ctx.lineTo(ch.x + 9, 72); ctx.closePath(); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = NAVY; ctx.stroke(); }
  }
  drawTide();
  fx.draw(ctx);
}
// One composed frame for the tile art: the hero large and low, a rival flying off, no HUD and no text.
const HIDE = ".ak-overlay, .ak-hud, .ak-toasts, .ak-touch";
function renderPoster() {
  const r = g.stage.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2), cw = Math.max(1, Math.round(r.width * dpr)), chh = Math.max(1, Math.round(r.height * dpr)), sc = chh / H, vw = cw / sc, me = S.chars[0];
  if (c.canvas.width !== cw || c.canvas.height !== chh) { c.canvas.width = cw; c.canvas.height = chh; }
  ctx.setTransform(sc, 0, 0, sc, 0, 0);
  ctx.save(); ctx.translate((vw - W) / 2, 0); ctx.scale(Math.max(1, vw / W), 1); drawSky(); ctx.restore();
  ctx.save(); ctx.translate(vw * 0.42, H * 0.7); ctx.scale(3, 3); ctx.translate(-me.x - 16, -me.y);
  drawWorld();
  ctx.restore();
}
function render() {
  if (!S.arena) return;
  if (posterOn) return renderPoster();
  ctx.save();
  ctx.translate(g.shakeX, g.shakeY);
  drawSky();
  if (g.state === "menu" && S.arena.idx === 0) ctx.translate(0, -196); // on the title the slab sits above the logo
  drawWorld();
  ctx.restore();
  if (g.state === "menu") return;
  drawBoard();
  if (q) drawQuestion();
  if (S.phase === "intro") {
    const t = S.phT, a = clamp(t / 0.15, 0, 1) * clamp((S.introLen - t) / 0.2, 0, 1);
    big(S.arena.name, q ? 142 : 104, 40, a);
    ctx.globalAlpha = a; text(S.round === 0 ? `First to ${S.cfg.target} rounds` : `Round ${S.round + 1}`, W / 2, q ? 176 : 138, 15, NAVY, "center", 800); ctx.globalAlpha = 1;
  }
  if (S.phase === "fight" && S.phT < 0.55) big("Go!", 190, 70 + S.phT * 60, 1 - S.phT / 0.55);
  if (notice.t > 0 && S.phase !== "intro") {
    big(notice.text, q ? 150 : 130, 40, clamp(notice.t / 0.25, 0, 1));
    if (notice.sub) text(notice.sub, W / 2, q ? 186 : 166, 15, NAVY, "center", 800);
  }
  if (S.phase === "fight" && S.kb > 1.01) text(`Bump power x${S.kb.toFixed(1)}`, W / 2, q ? 118 : 68, 13, "#b91c1c", "center", 800);
  if (S.phase === "fight" && humans().length && !humans().some((h) => h.alive)) text("Watching the finish at double speed", W / 2, H - 70, 13, NAVY, "center", 800);
}

// ---------- input and boot ----------
c.canvas.addEventListener("pointerdown", (e) => {
  if (g.state !== "playing" || !q) return;
  const r = c.canvas.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * W, y = ((e.clientY - r.top) / r.height) * H;
  const i = qLayout().btn.findIndex((b) => x >= b.x - 3 && x <= b.x + b.w + 3 && y >= b.y - 8 && y <= b.y + b.h + 8);
  if (i >= 0) tapAns = i;
});
g.touchButtons([{ code: "ArrowLeft", label: "◀", side: "left" }, { code: "ArrowRight", label: "▶", side: "left" }, { code: "KeyX", label: "Heavy", side: "right" }, { code: "ArrowUp", label: "Jump", side: "right" }]);
g.onStart = () => {
  if (posterOn) { g.posterMode = false; g.stage.style.setProperty("--ak-aspect", String(16 / 9)); g.stage.querySelectorAll(HIDE).forEach((e) => (e.style.visibility = "")); c.fit?.(); }
  resetMatch(); g.setScore(0);
};
/** Test hook: answer the open question right or wrong for every human who has not answered. */
g.answerOpen = (right = true) => {
  if (!q || q.doneT > 0) return false;
  for (const h of humans()) answer(h, right ? q.correct : (q.correct + 1) % 4);
  return true;
};
g.debug = {
  S, MAPS,
  get state() { return { players: mode.players, total: S.chars.length, phase: S.phase, round: S.round, arena: S.arena.name, fightT: Math.round(S.fightT * 10) / 10, kb: S.kb, tide: Math.round(S.tide), q: q && { text: q.text, correct: q.correct, ans: q.ans }, xp: g.xp,
    chars: S.chars.map((ch) => ({ name: ch.name, human: ch.human, skill: Math.round(ch.skill * 100) / 100, alive: ch.alive, x: Math.round(ch.x), y: Math.round(ch.y), vx: Math.round(ch.vx), vy: Math.round(ch.vy), wins: ch.wins, perk: ch.perk, heavy: ch.heavy, ground: ch.onGround })) }; },
  setMode(o) { Object.assign(mode, o); },
  setAuto(v) { S.auto = !!v; },
  setPeace(v) { S.peace = !!v; },
  setArena(i) { S.nextMap = i; q = null; S.round = Math.max(S.round, 1); startRound(); g.redraw(); },
  ko(i) { S.chars[i].y = H + 200; },
  setWins(i, n) { S.chars[i].wins = n; },
  /** One composed frame for the tile art: no HUD, no text. Stays until the next start. */
  poster() {
    resetMatch(0);
    posterOn = true; g.posterMode = true;
    g.stage.style.setProperty("--ak-aspect", String(innerWidth / innerHeight));
    g.stage.querySelectorAll(HIDE).forEach((e) => (e.style.visibility = "hidden"));
    const P = [[400, 366, 1, { heavy: true }], [446, 344, 1, { hurtT: 9, sq: 0.7, sqa: 0 }], [342, 366, 1, { happyT: 9 }], [498, 318, -1, {}]];
    S.chars.forEach((ch, i) => { const p = P[i]; if (!p) { ch.alive = false; return; } Object.assign(ch, { x: p[0], y: p[1], face: p[2], onGround: true, vx: 0, vy: 0, stun: 0, ...p[3] }); });
    for (let k = 0; k < 9; k++) { const a = -1.9 + k * 0.42; fx.burst(424 + Math.cos(a) * (13 + (k % 3) * 5), 352 + Math.sin(a) * (13 + (k % 3) * 5), { n: 1, colors: ["#fde047", "#fff", "#fb923c"], speed: 0, life: 99, gravity: 0, size: 3.2 - (k % 3) * 0.6, shape: "star", drag: 0 }); }
    g.redraw();
  },
};
loadMap(0);
resetMatch(0);
ready = true;
if (g.menuExtra) paintMenu(g.menuExtra);
g.loop(update, render);
