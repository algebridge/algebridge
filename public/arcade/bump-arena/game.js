// Bump Arena: round jelly characters bump each other off platforms. Last one standing wins the round.
// Momentum physics, heavy-at-impact timing, 20 maps in rotation, up to 6 in the arena.
// sim.js holds the physics, the computer players and the round flow; maps.js the layouts. This file draws, plays sound,
// reads input and runs the small between-round question. Everything advances inside update() so g.advance works.
import { createGame, createFx, math, sfx, PAL, FONT } from "../kit/kit.js";
import { S, hooks, step, newMatch, startRound, probe, edgeDist, givePerk, loadMap, PERKS, W, H, R, clamp } from "./sim.js";
import { MAPS } from "./maps.js";
import { buildScene, mix } from "./scene.js";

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
const mainCtx = c.ctx;
let ctx = mainCtx; // the current drawing target: the game canvas, or a sprite being baked
const fx = createFx(360);

let camX = 0, still = false;
let clock = 0, notice = { text: "", t: 0, t0: 1, sub: "" }, q = null, qRound = false, tapAns = -1, sfxT = -1, posterOn = false, matchXp = 0;

function paintMenu(el) {
  if (!ready) return; // the kit paints the title once before this module has finished setting up
  const lvl = 1 + [...COLORS, ...FACES].filter((u) => u.need > 0 && has(u)).length;
  const seg = (attr, val, label, on) => `<button class="ba-seg${on ? " on" : ""}" data-${attr}="${val}">${label}</button>`;
  el.innerHTML = `<div class="ba-row"><span class="ba-grp">${seg("pl", 1, "1 player", mode.players === 1)}${seg("pl", 2, "2 players", mode.players === 2)}</span>
      <span class="ba-grp"><span class="ba-lab">In the arena</span>${[2, 3, 4, 5, 6].map((n) => seg("tot", n, n, mode.total === n)).join("")}</span>
      <span class="ba-grp"><span class="ba-lab">First to</span>${[3, 5, 7].map((n) => seg("win", n, n, mode.target === n)).join("")}</span></div>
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
  clearFx(); q = null; qRound = false; notice.t = 0; matchXp = 0; posterOn = false; still = false;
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
  if (type === "round") { for (const v of vis) { v.trail.length = 0; v.py = 0; } return; }
  if (g.state !== "playing") return;
  if (type === "jump") { sfx.tone(300 + d.i * 40, 0.1, { slide: 600 + d.i * 40, type: "square", vol: d.human >= 0 ? 0.2 : 0.07 }); for (const k of [-1, 0, 1]) puff(d.x + k * 7, d.y + R - 2, k * 55, 10, 4, 0.32, dustCol()); }
  else if (type === "airjump") { sfx.play("pop"); fx.ring(d.x, d.y + R, { color: "#fff", radius: 26, life: 0.3, width: 4 }); for (const k of [-1, 1]) puff(d.x + k * 8, d.y + R, k * 70, 40, 5, 0.35, "#ffffff"); }
  else if (type === "land") {
    const ch = d.ch;
    if (d.hard || ch.human >= 0) sfx.play("land");
    for (let i = 0, n = d.hard ? 4 : 2; i < n; i++) for (const k of [-1, 1]) puff(ch.x + k * 8, ch.y + R - 2, k * (50 + i * 38 + Math.random() * 30), -8 - Math.random() * 22, 4 + Math.random() * 2.5, 0.36 + i * 0.05, dustCol());
    if (d.hard) { flash(1, ch.x, ch.y + R, 40, 0.3, "#ffffff"); if (ch.human >= 0) g.shake(3, 0.12); }
  }
  else if (type === "bounce") { sfx.play("bounce"); fx.burst(d.x, d.y, { n: 7, colors: ["#fff", "#f9a8d4", "#fde047"], speed: 220, life: 0.35, size: 4, shape: "star" }); flash(0, d.x, d.y, 20, 0.16, "#f9a8d4"); fx.ring(d.x, d.y, { color: "#fbcfe8", radius: 30, life: 0.25, width: 4 }); }
  else if (type === "heavy") { if (d.human >= 0) sfx.tone(120, 0.09, { type: "triangle", vol: 0.25, slide: 80 }); fx.ring(d.x, d.y, { color: "#312e81", radius: 30, life: 0.2, width: 4 }); }
  else if (type === "bump") {
    if (d.dv < 110) return;
    const p = d.pow;
    fx.burst(d.x, d.y, { n: 3 + Math.round(p * 9), colors: ["#fde047", "#fff", "#fb923c"], speed: 160 + p * 260, life: 0.4, size: 4, shape: "star" });
    fx.burst(d.x, d.y, { n: 2 + Math.round(p * 8), colors: ["#fff", "#fde047"], speed: 280 + p * 380, life: 0.26, size: 3, shape: "spark", gravity: 0, drag: 3 });
    flash(0, d.x, d.y, 13 + p * 30, 0.14 + p * 0.1, "#fde047");
    if (clock - sfxT > 0.05) { sfxT = clock; sfx.play(p > 0.6 ? "hit" : "bounce"); }
    if (p > 0.6) { g.shake(4 + p * 7, 0.18); fx.ring(d.x, d.y, { color: "#fff", radius: 30 + p * 34, life: 0.25, width: 5 }); }
    if (d.perfect && d.dv > 380) { fx.text(d.x, d.y - 28, "Heavy hit!", { color: "#fde047", size: 24, outline: NAVY, life: 0.7 }); fx.ring(d.x, d.y, { color: "#fde047", radius: 96, life: 0.35, width: 7 }); g.hitstop(0.05); sfx.tone(90, 0.16, { type: "sawtooth", vol: 0.3, slide: 50 }); }
  } else if (type === "ko") {
    const ch = d.ch, zap = d.why === "zap", bottom = !zap && (d.why === "tide" || ch.y > H - 30), x = clamp(ch.x, 30, W - 30), y = bottom ? Math.min(surfY(), H - 24) : clamp(ch.y, 40, H - 90), cols = [ch.color, ch.shine, "#fff"];
    sfx.play("crash"); g.shake(10, 0.3);
    if (zap) { flash(2, x, y, 64, 0.45, "#fef08a"); fx.burst(x, y, { n: 16, colors: ["#fef08a", "#fff", ch.color], speed: 460, life: 0.5, size: 4, shape: "spark", gravity: 0 }); }
    else if (bottom) { splash(x, y, 2); fx.burst(x, y, { n: 16, colors: cols, speed: 560, life: 0.75, size: 6, shape: "star", angle: -Math.PI / 2, spread: 1.1, gravity: 900 }); }
    else { flash(0, x, y, 46, 0.3, ch.shine); fx.burst(x, y, { n: 20, colors: cols, speed: 480, life: 0.6, size: 6, shape: "star", angle: ch.x < W / 2 ? 0 : Math.PI, spread: 1.8 }); }
    fx.ring(x, y, { color: ch.shine, radius: 84, life: 0.4, width: 7 });
    let ty = clamp(y - 44, 130, H - 120); const tx = clamp(x, 90, W - 90);
    if (clock - koSay.t < 1 && Math.abs(tx - koSay.x) < 230 && Math.abs(ty - koSay.y) < 30) ty = koSay.y - 30;
    koSay.t = clock; koSay.x = tx; koSay.y = ty;
    fx.text(tx, ty, zap ? (ch.name === "You" ? "You got zapped!" : `${ch.name} got zapped!`) : ch.name === "You" ? "You are out!" : `${ch.name} is out!`, { color: "#fff", size: 21, outline: NAVY, life: 1.1 });
    if (d.left === 1) g.slowmo(0.35, 0.45);
    if (d.by && d.by.human >= 0) matchXp += 3;
  } else if (type === "roundEnd") {
    const w = d.w;
    if (w) {
      sfx.play(w.human >= 0 ? "win" : "coin");
      fx.burst(w.x, w.y - 30, { n: 26, colors: [w.color, w.shine, "#fff", "#fde047"], speed: 380, life: 0.8, size: 6, shape: "star" });
      fx.ring(w.x, w.y, { color: w.shine, radius: 110, life: 0.5, width: 8 });
      confettiT = 1.5; confCols = [w.color, w.shine, "#ffffff", "#fde047", "#f9a8d4", "#7dd3fc"];
    }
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
  else if (type === "crumble") {
    sfx.play("crash");
    fx.burst(d.x + d.w / 2, d.y + 10, { n: 8, colors: ["#fcd34d", "#f6c177", "#d99a4f"], speed: 170, life: 0.6, size: 5, shape: "square" });
    for (const k of [-1, 0, 1]) puff(d.x + d.w / 2 + k * 16, d.y + 14, k * 40, 30, 7, 0.5, "#f3dcae");
  }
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
  const k = Math.max(g.coarse ? 1.3 : 1, Math.min(uiK(), 1.5)), w = 500 * k, h = 44 * k, x = W / 2 - w / 2, y = 62;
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
  tickFx(dt);
}

// ---------- drawing ----------
function rr(x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(s, x, y, size, col, align = "center", weight = 900) { ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.fillStyle = col; ctx.fillText(s, x, y); }
function big(s, y, size, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.font = `900 ${size}px ${FONT}`;
  const tw = ctx.measureText(s).width; if (tw > W - 90) { size *= (W - 90) / tw; ctx.font = `900 ${size}px ${FONT}`; }
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round"; ctx.lineWidth = size * 0.22;
  ctx.strokeStyle = "rgba(23,37,84,0.35)"; ctx.strokeText(s, W / 2, y + size * 0.1);
  ctx.strokeStyle = NAVY; ctx.strokeText(s, W / 2, y); ctx.fillStyle = "#fff"; ctx.fillText(s, W / 2, y); ctx.restore();
}
// ---------- scene and sprite caches ----------
const LIQ_Y = 512; // where the liquid below the arena rests; the tide lifts it from there
const sprites = new Map();
let scene = null, sceneKey = "", spScale = 1, spKey = "";
/** Make sure the baked backdrop and the sprite cache match this arena and this pixel scale. */
function prep(scale, spriteScale = scale) {
  const A = S.arena, bs = clamp(Math.ceil(scale * 4) / 4, 0.5, 1.5), ss = clamp(Math.ceil(spriteScale * 4) / 4, 0.5, 4);
  if (sceneKey !== A.idx + "|" + bs) { sceneKey = A.idx + "|" + bs; scene = buildScene(A, bs); }
  if (spKey !== A.idx + "|" + ss) { spKey = A.idx + "|" + ss; spScale = ss; sprites.clear(); }
}
/** A cached picture, painted once in its own little canvas. paint(w, h) draws with the usual helpers; (0, 0) is the top left of the w x h box. */
function sprite(key, w, h, pad, paint) {
  let sp = sprites.get(key);
  if (sp) return sp;
  const cv = document.createElement("canvas"), keep = ctx;
  cv.width = Math.ceil((w + pad * 2) * spScale); cv.height = Math.ceil((h + pad * 2) * spScale);
  ctx = cv.getContext("2d"); ctx.scale(spScale, spScale); ctx.translate(pad, pad); ctx.lineJoin = ctx.lineCap = "round";
  try { paint(w, h); } finally { ctx = keep; }
  sp = { cv, pad, w: w + pad * 2, h: h + pad * 2 }; sprites.set(key, sp);
  return sp;
}
const blit = (sp, x, y) => ctx.drawImage(sp.cv, x - sp.pad, y - sp.pad, sp.w, sp.h);
// ---------- platforms: every piece is painted once into a sprite (shadow, lit face, shaded underside, texture) ----------
const OUT = "rgba(30,58,138,0.5)"; // a softer outline for things you cannot stand on
const TAU = Math.PI * 2;
const seeded = (n) => { let s = Math.floor(n * 2654435761) >>> 0 || 7; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
const SKIN = {
  grass: { top: "#6ee08f", hi: "#c4f8d3", lip: "#34b869", a: "#f5cb95", b: "#d1935a", mark: "#b9773f", wavy: 5 },
  violet: { top: "#ddd2ff", hi: "#ffffff", lip: "#8f72ea", a: "#b7a2fa", b: "#7b5fe0", mark: "#5f45c8", wavy: 0 },
  indigo: { top: "#cdd6ff", hi: "#ffffff", lip: "#6470e4", a: "#939df6", b: "#5a5fd4", mark: "#4347b8", wavy: 0 },
  coral: { top: "#ffb3bd", hi: "#ffe9ec", lip: "#f0808f", a: "#fde3c6", b: "#efb184", mark: "#dd9667", wavy: 4 },
  ice: { top: "#ffffff", hi: "#ffffff", lip: "#bfe6fb", a: "#d9f1ff", b: "#86c9f2", mark: "#5fa9dc", wavy: 5 },
  belt: { top: "#334155", hi: "#64748b", lip: "#1f2937", a: "#a9b6ca", b: "#5f6d83", mark: "#46536a", wavy: 0 },
  crumble: { top: "#fde68a", hi: "#fff8d4", lip: "#e2ad55", a: "#f6c77f", b: "#d99a4f", mark: "#a86a2a", wavy: 3 },
};
const PLK = {
  grass: { a: "#84e8a2", b: "#43c276", lip: "#2fa862", c: "#edc08a", d: "#c98c52" },
  wood: { a: "#f8cd92", b: "#d6914a", mark: "#a8682a" },
  teal: { a: "#9af7e6", b: "#17b3a2", mark: "#0c8378" },
  brick: { a: "#ffab66", b: "#e2622a", mark: "#b0441a" },
  bouncy: { a: "#ffb9de", b: "#ec4899", mark: "#be2d7b" },
};
/** Fill a band from above the top edge down to a scalloped (or straight) lower edge at y. */
function band(w, y, step, amp) {
  ctx.beginPath(); ctx.moveTo(-2, -2); ctx.lineTo(w + 2, -2); ctx.lineTo(w + 2, y);
  for (let x = w + 2; x > -2; x -= step) ctx.quadraticCurveTo(x - step / 2, y + amp, x - step, y);
  ctx.closePath(); ctx.fill();
}
function softShadow(path) { ctx.save(); ctx.shadowColor = "rgba(23,37,84,0.36)"; ctx.shadowBlur = 12 * spScale; ctx.shadowOffsetY = 9 * spScale; path(); ctx.fill(); ctx.restore(); }
function rivet(x, y, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, TAU); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,0.75)"; ctx.beginPath(); ctx.arc(x - 0.7, y - 0.7, 1, 0, TAU); ctx.fill(); }
const TEX = {
  grass(w, h, k, rnd) {
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < (w * h) / 800; i++) { const x = 8 + rnd() * (w - 26), y = 21 + rnd() * Math.max(1, h - 31); ctx.fillStyle = rnd() < 0.62 ? k.mark : "#fff1d6"; rr(x, y, 6 + rnd() * 10, 3.5 + rnd() * 2.5, 2.5); ctx.fill(); }
    ctx.globalAlpha = 1;
  },
  violet(w, h, k, rnd) {
    ctx.strokeStyle = k.mark; ctx.globalAlpha = 0.42; ctx.lineWidth = 1.6; ctx.beginPath();
    for (let y = 14, row = 0; y < h; y += 20, row++) {
      if (y + 20 < h) { ctx.moveTo(0, y + 20); ctx.lineTo(w, y + 20); }
      for (let x = row % 2 ? 22 : 44; x < w - 4; x += 44) { ctx.moveTo(x, y); ctx.lineTo(x, Math.min(h, y + 20)); }
    }
    ctx.stroke(); ctx.fillStyle = "#ffffff"; ctx.globalAlpha = 0.16;
    for (let y = 14, row = 0; y < h; y += 20, row++) for (let x = row % 2 ? -22 : 0; x < w; x += 44) if (rnd() < 0.2) ctx.fillRect(x + 2, y + 2, 40, 16);
    ctx.globalAlpha = 1;
  },
  indigo(w, h, k) {
    ctx.strokeStyle = k.mark; ctx.globalAlpha = 0.5; ctx.lineWidth = 1.8; ctx.beginPath();
    for (let x = 70; x < w - 20; x += 84) { ctx.moveTo(x, 14); ctx.lineTo(x, h); }
    ctx.stroke(); ctx.globalAlpha = 1;
    for (let x = 70; x < w - 20; x += 84) { rivet(x - 8, 23, k.mark); rivet(x + 8, 23, k.mark); }
    ctx.fillStyle = "#22d3ee"; rr(16, h - 13, w - 32, 5, 2.5); ctx.fill(); ctx.fillStyle = "#cffafe"; rr(20, h - 12, w - 40, 2, 1); ctx.fill();
  },
  coral(w, h, k, rnd) {
    for (let i = 0; i < w / 11; i++) {
      const x = 8 + rnd() * (w - 16), y = 20 + rnd() * (h - 28), pr = 1.6 + rnd() * 2.6;
      ctx.fillStyle = k.mark; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(x, y, pr, 0, TAU); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(x + pr * 0.5, y + pr * 0.6, pr * 0.45, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
  },
  ice(w, h, k, rnd) {
    ctx.fillStyle = "rgba(255,255,255,0.42)";
    for (let x = 30 + rnd() * 30; x < w; x += 70 + rnd() * 50) for (const [dx, ww] of [[0, 14], [20, 5]]) { ctx.beginPath(); ctx.moveTo(x + dx, 0); ctx.lineTo(x + dx + ww, 0); ctx.lineTo(x + dx + ww - 26, h); ctx.lineTo(x + dx - 26, h); ctx.fill(); }
    ctx.strokeStyle = k.mark; ctx.globalAlpha = 0.5; ctx.lineWidth = 1.4; ctx.beginPath();
    for (let x = 60 + rnd() * 40; x < w - 30; x += 110 + rnd() * 60) { ctx.moveTo(x, h); ctx.lineTo(x + 8, h - 12); ctx.lineTo(x + 2, h - 18); ctx.moveTo(x + 8, h - 12); ctx.lineTo(x + 16, h - 15); }
    ctx.stroke(); ctx.globalAlpha = 1;
  },
  belt(w, h, k) {
    ctx.save(); ctx.beginPath(); ctx.rect(0, h - 15, w, 9); ctx.clip();
    ctx.fillStyle = "#fde047"; ctx.fillRect(0, h - 15, w, 9); ctx.fillStyle = "#1f2937";
    for (let x = -10; x < w + 10; x += 18) { ctx.beginPath(); ctx.moveTo(x, h - 6); ctx.lineTo(x + 9, h - 15); ctx.lineTo(x + 18, h - 15); ctx.lineTo(x + 9, h - 6); ctx.fill(); }
    ctx.restore();
    for (let x = 52; x < w - 40; x += 44) rivet(x, 24, k.mark);
  },
  crumble(w, h, k) {
    ctx.strokeStyle = k.mark; ctx.globalAlpha = 0.45; ctx.lineWidth = 1.5; ctx.beginPath();
    ctx.moveTo(w * 0.3, h); ctx.lineTo(w * 0.36, h - 9); ctx.lineTo(w * 0.3, h - 15); ctx.moveTo(w * 0.74, 14); ctx.lineTo(w * 0.68, 22); ctx.lineTo(w * 0.73, 28);
    ctx.stroke(); ctx.globalAlpha = 1;
  },
};
function paintSlab(w, h, name) {
  const k = SKIN[name], r = Math.min(16, h / 2, w / 2), rnd = seeded(w * 7 + h), capH = name === "belt" ? 17 : 12;
  ctx.fillStyle = k.b; softShadow(() => rr(3, 2, w - 6, h - 2, r));
  ctx.lineWidth = 2.2; ctx.strokeStyle = NAVY;
  if (name === "grass") for (let x = 18 + rnd() * 10; x < w - 18; x += 30 + rnd() * 34) {
    ctx.fillStyle = rnd() < 0.5 ? k.top : k.lip;
    ctx.beginPath(); ctx.moveTo(x - 7, 3); ctx.lineTo(x - 5, -6); ctx.lineTo(x - 2, 0); ctx.lineTo(x, -8); ctx.lineTo(x + 2.5, 0); ctx.lineTo(x + 5.5, -5); ctx.lineTo(x + 7, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  if (name === "ice") for (let x = 26; x < w - 16; x += 44 + rnd() * 30) {
    const len = 10 + rnd() * 14;
    ctx.fillStyle = "#e3f4ff"; ctx.beginPath(); ctx.moveTo(x - 7, h - 3); ctx.lineTo(x, h + len); ctx.lineTo(x + 7, h - 3); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  const g = ctx.createLinearGradient(0, 0, 0, Math.min(h, 120)); g.addColorStop(0, k.a); g.addColorStop(1, k.b);
  rr(0, 0, w, h, r); ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.clip();
  TEX[name](w, h, k, rnd);
  const uh = Math.min(h * 0.6, 28), u = ctx.createLinearGradient(0, h - uh, 0, h); u.addColorStop(0, "rgba(30,27,75,0)"); u.addColorStop(1, "rgba(30,27,75,0.3)");
  ctx.fillStyle = u; ctx.fillRect(0, h - uh, w, uh);
  const sl = ctx.createLinearGradient(0, 0, 20, 0); sl.addColorStop(0, "rgba(255,255,255,0.28)"); sl.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = sl; ctx.fillRect(0, 0, 20, h);
  const sr = ctx.createLinearGradient(w - 24, 0, w, 0); sr.addColorStop(0, "rgba(30,27,75,0)"); sr.addColorStop(1, "rgba(30,27,75,0.2)"); ctx.fillStyle = sr; ctx.fillRect(w - 24, 0, 24, h);
  ctx.fillStyle = k.lip; band(w, capH + 3.5, 22, k.wavy);
  ctx.fillStyle = k.top; band(w, capH, 22, k.wavy);
  ctx.fillStyle = k.hi; ctx.globalAlpha = 0.85; rr(9, 3.2, w - 18, 3.4, 1.7); ctx.fill(); ctx.globalAlpha = 1;
  ctx.restore();
  rr(0, 0, w, h, r); ctx.lineWidth = 3.5; ctx.strokeStyle = NAVY; ctx.stroke();
}
function paintBumper(w, h) {
  ctx.fillStyle = "#d6338f"; softShadow(() => rr(2, 2, w - 4, h - 2, 14));
  const g = ctx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "#ffa9d8"); g.addColorStop(0.45, "#f472b6"); g.addColorStop(1, "#d6338f");
  rr(0, 0, w, h, 14); ctx.fillStyle = g; ctx.fill(); ctx.save(); ctx.clip();
  for (let y = 20; y < h - 16; y += 34) { ctx.fillStyle = "rgba(255,255,255,0.6)"; rr(6, y, w - 12, 13, 6.5); ctx.fill(); ctx.fillStyle = "rgba(190,45,123,0.35)"; rr(6, y + 14, w - 12, 3, 1.5); ctx.fill(); }
  ctx.fillStyle = "rgba(255,255,255,0.55)"; rr(3.5, 9, 3.5, h - 18, 1.75); ctx.fill();
  ctx.restore(); rr(0, 0, w, h, 14); ctx.lineWidth = 3.5; ctx.strokeStyle = NAVY; ctx.stroke();
}
function paintPlank(w, h, r, name, sym) {
  const k = PLK[name], rnd = seeded(w * 3 + r), g = ctx.createLinearGradient(0, 0, 0, h);
  if (sym) { g.addColorStop(0, k.b); g.addColorStop(0.5, k.a); g.addColorStop(1, k.b); } else { g.addColorStop(0, k.a); g.addColorStop(1, k.b); }
  rr(0, 0, w, h, r); ctx.save(); ctx.clip();
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  if (name === "grass") {
    const d = ctx.createLinearGradient(0, h * 0.45, 0, h); d.addColorStop(0, k.c); d.addColorStop(1, k.d);
    ctx.fillStyle = d; ctx.fillRect(0, h * 0.4, w, h);
    ctx.fillStyle = k.lip; band(w, h * 0.55, 18, 5); ctx.fillStyle = g; band(w, h * 0.46, 18, 5);
  } else if (name === "wood") {
    ctx.strokeStyle = k.mark; ctx.lineWidth = 1.3; ctx.globalAlpha = 0.45; ctx.beginPath();
    for (const f of [0.34, 0.58, 0.8]) { ctx.moveTo(4, h * f); for (let x = 4; x < w; x += 22) ctx.quadraticCurveTo(x + 11, h * f + (rnd() - 0.5) * 4, x + 22, h * f); }
    ctx.stroke(); ctx.globalAlpha = 0.75; ctx.lineWidth = 1.8;
    for (let x = 52 + rnd() * 20; x < w - 30; x += 64 + rnd() * 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); ctx.fillStyle = k.mark; for (const dx of [-5, 5]) { ctx.beginPath(); ctx.arc(x + dx, h * 0.5, 1.6, 0, TAU); ctx.fill(); } }
    ctx.globalAlpha = 1;
  } else if (name === "teal") {
    ctx.fillStyle = "rgba(255,255,255,0.4)"; ctx.fillRect(0, h * 0.14, w, h * 0.16);
    ctx.strokeStyle = k.mark; ctx.globalAlpha = 0.5; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(w / 2, h * 0.34); ctx.lineTo(w / 2, h); ctx.stroke(); ctx.globalAlpha = 1;
    rivet(w / 2 - 7, h * 0.62, k.mark); rivet(w / 2 + 7, h * 0.62, k.mark);
  } else if (name === "brick") {
    ctx.strokeStyle = k.mark; ctx.globalAlpha = 0.55; ctx.lineWidth = 1.6;
    for (let row = 0; row < 3; row++) for (let x = (row % 2) * 9 - 9; x < w + 9; x += 18) { ctx.beginPath(); ctx.arc(x, (row * h) / 3, 9, 0.15, Math.PI - 0.15); ctx.stroke(); }
    ctx.globalAlpha = 1;
  } else {
    ctx.fillStyle = "rgba(255,255,255,0.3)";
    for (let x = -h; x < w; x += 22) { ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); ctx.lineTo(x + h + 9, 0); ctx.lineTo(x + 9, h); ctx.fill(); }
  }
  if (!sym) { const u = ctx.createLinearGradient(0, h * 0.5, 0, h); u.addColorStop(0, "rgba(30,27,75,0)"); u.addColorStop(1, "rgba(30,27,75,0.3)"); ctx.fillStyle = u; ctx.fillRect(0, h * 0.5, w, h * 0.5); }
  ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.fillRect(0, h * (sym ? 0.42 : 0.1), w, Math.max(2.4, h * 0.1));
  ctx.restore();
}
function paintOrb(r, pal, snow) {
  const rnd = seeded(r * 13), g = ctx.createRadialGradient(r * 0.62, r * 0.55, r * 0.08, r, r, r * 1.05);
  g.addColorStop(0, pal[0]); g.addColorStop(0.5, pal[1]); g.addColorStop(1, pal[2]);
  ctx.fillStyle = pal[2]; softShadow(() => { ctx.beginPath(); ctx.arc(r, r, r - 2, 0, TAU); });
  ctx.beginPath(); ctx.arc(r, r, r, 0, TAU); ctx.fillStyle = g; ctx.fill(); ctx.save(); ctx.clip();
  for (let i = 0, n = 5 + Math.round(r / 22); i < n; i++) {
    const a = rnd() * TAU, d = Math.sqrt(rnd()) * r * 0.78, x = r + Math.cos(a) * d, y = r + Math.sin(a) * d, cr = r * (0.06 + rnd() * 0.13);
    ctx.fillStyle = pal[3]; ctx.beginPath(); ctx.ellipse(x, y, cr, cr * 0.86, 0, 0, TAU); ctx.fill();
    ctx.lineWidth = Math.max(1.5, cr * 0.22); ctx.strokeStyle = pal[2]; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.arc(x, y, cr * 0.92, 3.4, 5.4); ctx.stroke();
    ctx.strokeStyle = pal[0]; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.arc(x, y, cr * 0.98, 0.3, 2.2); ctx.stroke(); ctx.globalAlpha = 1;
  }
  const t = ctx.createRadialGradient(r * 0.55, r * 0.5, r * 0.9, r * 0.55, r * 0.5, r * 1.75); t.addColorStop(0, "rgba(30,27,75,0)"); t.addColorStop(1, "rgba(30,27,75,0.42)");
  ctx.fillStyle = t; ctx.fillRect(0, 0, r * 2, r * 2);
  if (snow) { ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r * 2, 0); ctx.lineTo(r * 2, r * 0.5); for (let x = r * 2; x > 0; x -= r * 0.4) ctx.quadraticCurveTo(x - r * 0.2, r * (0.72 + rnd() * 0.12), x - r * 0.4, r * 0.5); ctx.fill(); }
  ctx.lineCap = "round"; ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = Math.max(3, r * 0.07); ctx.beginPath(); ctx.arc(r, r, r - Math.max(6, r * 0.09), -2.5, -1.0); ctx.stroke();
  ctx.restore(); ctx.beginPath(); ctx.arc(r, r, r, 0, TAU); ctx.lineWidth = 3.5; ctx.strokeStyle = NAVY; ctx.stroke();
}
function paintSpikes(r, n) {
  const g = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 1.15); g.addColorStop(0, "#be123c"); g.addColorStop(0.7, "#f43f5e"); g.addColorStop(1, "#fecdd3");
  ctx.beginPath();
  for (let k = 0; k < n * 2; k++) { const a = (k / (n * 2)) * TAU, rad = k % 2 ? r * 0.7 : r * 1.16; ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); }
  ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = NAVY; ctx.lineJoin = "round"; ctx.stroke();
}
function paintCore(r) {
  const g = ctx.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.05, 0, 0, r * 0.66); g.addColorStop(0, "#64748b"); g.addColorStop(0.5, "#1f2937"); g.addColorStop(1, "#0b1220");
  ctx.beginPath(); ctx.arc(0, 0, r * 0.64, 0, TAU); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = NAVY; ctx.stroke();
  ctx.fillStyle = "#fde047"; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * r * 0.22, -r * 0.04, r * 0.13, r * 0.16, 0, 0, TAU); ctx.fill(); }
  ctx.fillStyle = "#0b1220"; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * r * 0.42, -r * 0.3); ctx.lineTo(s * r * 0.04, -r * 0.1); ctx.lineTo(s * r * 0.06, -r * 0.24); ctx.fill(); }
  ctx.strokeStyle = "#fde047"; ctx.lineWidth = Math.max(1.4, r * 0.06); ctx.beginPath(); ctx.moveTo(-r * 0.24, r * 0.3); ctx.lineTo(-r * 0.1, r * 0.22); ctx.lineTo(0, r * 0.3); ctx.lineTo(r * 0.1, r * 0.22); ctx.lineTo(r * 0.24, r * 0.3); ctx.stroke();
}
function paintGlow(r, col) { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, col); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); }
function paintBumperOrb(r) {
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r); g.addColorStop(0, "#ffd0ea"); g.addColorStop(0.55, "#f472b6"); g.addColorStop(1, "#c0267f");
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = NAVY; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.6, 0, TAU); ctx.fillStyle = "#fff1f8"; ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke();
  star(0, 0, r * 0.4); ctx.fillStyle = "#f472b6"; ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(0, 0, r - 5, -2.5, -1.3); ctx.stroke();
}

// ---------- what holds the pieces up: drawn behind them, soft outline, never solid ----------
function pole(x, y, w = 12) {
  const P = scene.th.post;
  ctx.fillStyle = P[1]; ctx.fillRect(x - w / 2, y, w, 720); ctx.fillStyle = P[0]; ctx.fillRect(x - w / 2 + 2, y, w * 0.32, 720);
  ctx.strokeStyle = OUT; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w / 2, y + 720); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + 720); ctx.stroke();
  for (let yy = y + 44; yy < y + 330; yy += 62) { ctx.fillStyle = P[1]; rr(x - w / 2 - 3, yy, w + 6, 7, 3); ctx.fill(); ctx.stroke(); }
}
function gusset(x, y, sx) { const P = scene.th.post; ctx.beginPath(); ctx.moveTo(x + sx * 5, y + 30); ctx.lineTo(x + sx * 30, y); ctx.lineTo(x + sx * 5, y); ctx.closePath(); ctx.fillStyle = P[1]; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke(); }
function jet(x, y, time) {
  const f = 12 + Math.sin(time * 31 + x) * 4 + Math.sin(time * 17 + x * 2) * 3;
  ctx.fillStyle = "rgba(125,211,252,0.35)"; ctx.beginPath(); ctx.ellipse(x, y + 12, 11, f + 4, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = "#7dd3fc"; ctx.beginPath(); ctx.moveTo(x - 6, y + 5); ctx.quadraticCurveTo(x, y + 8 + f * 1.8, x + 6, y + 5); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(x - 3, y + 5); ctx.quadraticCurveTo(x, y + 6 + f, x + 3, y + 5); ctx.fill();
  ctx.fillStyle = "#94a3b8"; ctx.beginPath(); ctx.moveTo(x - 6, y - 3); ctx.lineTo(x + 6, y - 3); ctx.lineTo(x + 9, y + 7); ctx.lineTo(x - 9, y + 7); ctx.closePath(); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = NAVY; ctx.stroke();
}
function beam(x1, y1, x2, y2, w) { const P = scene.th.post; ctx.lineCap = "round"; ctx.strokeStyle = OUT; ctx.lineWidth = w + 5; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.strokeStyle = P[1]; ctx.lineWidth = w; ctx.stroke(); ctx.strokeStyle = P[0]; ctx.lineWidth = w * 0.3; ctx.beginPath(); ctx.moveTo(x1 - w * 0.2, y1 - w * 0.2); ctx.lineTo(x2 - w * 0.2, y2 - w * 0.2); ctx.stroke(); }
function drawSupports(A, time) {
  const P = scene.th.post, name = A.name;
  ctx.lineJoin = "round"; ctx.lineCap = "butt";
  if (name === "Rooftop") {
    ctx.beginPath(); ctx.moveTo(188, 420); ctx.lineTo(480, 364); ctx.lineTo(772, 420); ctx.lineTo(772, 800); ctx.lineTo(188, 800); ctx.closePath(); ctx.fillStyle = P[0]; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
    ctx.fillStyle = P[1]; ctx.globalAlpha = 0.35; for (let y = 432, row = 0; y < 560; y += 14, row++) for (let x = 200 + (row % 2) * 22; x < 750; x += 88) ctx.fillRect(x, y, 24, 5); ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(480, 408, 15, 0, TAU); ctx.fillStyle = "#fff3c2"; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(480, 393); ctx.lineTo(480, 423); ctx.moveTo(465, 408); ctx.lineTo(495, 408); ctx.stroke();
    for (const x of [236, 332, 592, 688]) { rr(x, 446, 36, 46, 6); ctx.fillStyle = "#fff3c2"; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + 18, 446); ctx.lineTo(x + 18, 492); ctx.moveTo(x, 468); ctx.lineTo(x + 36, 468); ctx.stroke(); }
  } else if (name === "The Dish") {
    beam(480, 470, 300, 418, 10); beam(480, 470, 660, 418, 10);
    ctx.beginPath(); ctx.moveTo(458, 418); ctx.lineTo(502, 418); ctx.lineTo(520, 800); ctx.lineTo(440, 800); ctx.closePath(); ctx.fillStyle = P[1]; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
    ctx.fillStyle = P[0]; ctx.fillRect(464, 424, 9, 300);
  } else if (name === "Carousel") {
    for (const s of A.solids) if (s.type === "box") beam(480, 378, s.x + s.w / 2, s.y + s.h / 2, 8);
    pole(480, 384, 16);
  } else if (name === "Crumble Row") {
    for (const y of [398, 416]) { ctx.strokeStyle = OUT; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(160, y); ctx.lineTo(800, y); ctx.stroke(); ctx.strokeStyle = "#c79a64"; ctx.lineWidth = 3.5; ctx.stroke(); }
  }
  for (const s of A.solids) {
    if (s.seesaw) {
      ctx.beginPath(); ctx.moveTo(s.cx, s.cy + 4); ctx.lineTo(s.cx - 52, 800); ctx.lineTo(s.cx + 52, 800); ctx.closePath(); ctx.fillStyle = P[1]; ctx.fill();
      ctx.beginPath(); ctx.moveTo(s.cx, s.cy + 4); ctx.lineTo(s.cx - 52, 800); ctx.lineTo(s.cx - 24, 800); ctx.closePath(); ctx.fillStyle = P[0]; ctx.fill();
      ctx.beginPath(); ctx.moveTo(s.cx - 52, 800); ctx.lineTo(s.cx, s.cy + 4); ctx.lineTo(s.cx + 52, 800); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
    } else if (s.hub) {
      ctx.beginPath(); ctx.moveTo(s.cx - 9, s.cy); ctx.lineTo(s.cx + 9, s.cy); ctx.lineTo(s.cx + 24, 432); ctx.lineTo(s.cx - 24, 432); ctx.closePath(); ctx.fillStyle = P[1]; ctx.fill();
      ctx.beginPath(); ctx.moveTo(s.cx - 9, s.cy); ctx.lineTo(s.cx - 3, s.cy); ctx.lineTo(s.cx - 10, 432); ctx.lineTo(s.cx - 24, 432); ctx.closePath(); ctx.fillStyle = P[0]; ctx.fill();
      ctx.beginPath(); ctx.moveTo(s.cx - 24, 432); ctx.lineTo(s.cx - 9, s.cy); ctx.lineTo(s.cx + 9, s.cy); ctx.lineTo(s.cx + 24, 432); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
      rr(s.cx - 7, 386, 14, 34, 7); ctx.fillStyle = "rgba(30,58,138,0.35)"; ctx.fill(); rr(s.cx - 5, 320, 10, 14, 5); ctx.fill();
    } else if (s.drone) {
      ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.setLineDash([3, 9]); ctx.beginPath(); ctx.moveTo(s.hx - 136, s.y); ctx.lineTo(s.hx + 136, s.y); ctx.stroke(); ctx.setLineDash([]);
      for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(s.hx + sx * 140, s.y, 4, 0, TAU); ctx.fillStyle = P[0]; ctx.fill(); ctx.lineWidth = 2; ctx.stroke(); }
    } else if (s.hazard || s.crumble || !s.alive) continue;
    else if (s.bouncy) {
      if (s.type === "cap") { // a spring pad: the coil squashes when someone lands on it
        const x = s.cx, y0 = s.cy + s.r - 2, sq = 1 - (s.pop || 0) * 0.3;
        ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(x, y0); for (let i = 0; i < 16; i++) ctx.lineTo(x + (i % 2 ? -15 : 15), y0 + (7 + i * 13) * sq); ctx.lineTo(x, y0 + 220);
        ctx.strokeStyle = NAVY; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 4.5; ctx.stroke();
      } else { // hanging bumpers
        const x = s.type === "box" ? s.x + s.w / 2 : s.x, y = s.type === "box" ? s.y : s.y - s.r;
        ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, -30); ctx.lineTo(x, y + 4); ctx.stroke(); ctx.strokeStyle = P[0]; ctx.lineWidth = 2.5; ctx.stroke();
        rr(x - 9, y - 7, 18, 10, 4); ctx.fillStyle = P[1]; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
      }
    } else if (s.type === "box") {
      const yb = s.y + s.h - 3;
      if (s.h > 90 || name === "Carousel") continue;
      if (s.noVel) { pole(480 - 44, yb); pole(480 + 44, yb); }
      else if (s.upd) { jet(s.x + s.w * 0.24, yb + 4, time); jet(s.x + s.w * 0.76, yb + 4, time); }
      else if (s.w < 110) pole(s.x + s.w / 2, yb);
      else for (const f of [0.22, 0.78]) { const x = s.x + s.w * f; pole(x, yb); gusset(x, yb + 2, -1); gusset(x, yb + 2, 1); }
    } else if (s.type === "cap" && !s.upd && s.len >= 60 && name !== "Rooftop") pole(s.cx, s.cy + s.r - 3, 12);
  }
}
function slabSprite(w, h, skin) { return sprite(`sl|${skin}|${w}|${h}`, w, h, 30, () => paintSlab(w, h, skin)); }
function drawArena() {
  const A = S.arena, time = clock, th = scene.th;
  drawSupports(A, time);
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  // planks: shadows, then all outlines, then the painted bodies, so joined planks (the dish, the roof) read as one piece
  const caps = A.solids.filter((s) => s.type === "cap" && s.alive);
  const line = (s, lw, col, dy = 0) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(s.ax, s.ay + dy); ctx.lineTo(s.bx, s.by + dy); ctx.stroke(); };
  for (const s of caps) line(s, s.r * 2 + 5, "rgba(23,37,84,0.2)", 9);
  for (const s of caps) line(s, s.r * 2 + 7 + (s.pop || 0) * 6, NAVY);
  for (const s of caps) {
    const skin = s.bouncy ? "bouncy" : s.skin || "grass", w = s.len * 2 + s.r * 2, p = s.pop || 0;
    const sp = sprite(`pl|${skin}|${w.toFixed(1)}|${s.r}|${s.hub ? 1 : 0}`, w, s.r * 2, 2, () => paintPlank(w, s.r * 2, s.r, skin, !!s.hub));
    ctx.save(); ctx.translate(s.cx, s.cy); ctx.rotate(s.a); if (p) ctx.scale(1 + p * 0.03, 1 + p * 0.2);
    blit(sp, -s.len - s.r, -s.r); ctx.restore();
  }
  for (const s of caps) if (s.seesaw || s.hub) {
    ctx.beginPath(); ctx.arc(s.cx, s.cy, 9, 0, TAU); ctx.fillStyle = "#fde047"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = NAVY; ctx.stroke();
    ctx.beginPath(); ctx.arc(s.cx - 2, s.cy - 2, 3, 0, TAU); ctx.fillStyle = "#fffbe0"; ctx.fill();
  }
  for (const s of A.solids) {
    if (s.type === "cap") continue;
    if (s.type === "circ") {
      if (s.hazard) {
        const wob = Math.sin(time * 6 + s.x), R2 = s.r * (2.5 + wob * 0.25);
        ctx.globalAlpha = 0.6 + wob * 0.25; ctx.drawImage(sprite("glowRed", 0, 0, 40, () => paintGlow(40, "rgba(244,63,94,0.85)")).cv, s.x - R2, s.y - R2, R2 * 2, R2 * 2); ctx.globalAlpha = 1;
        if (s.drone) {
          ctx.strokeStyle = NAVY; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(s.x, s.y - s.r); ctx.lineTo(s.x, s.y - s.r - 10); ctx.stroke();
          ctx.fillStyle = "rgba(203,213,225,0.75)"; ctx.beginPath(); ctx.ellipse(s.x, s.y - s.r - 11, 17, 3.5, 0, 0, TAU); ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
          // sparks that jump around the drone
          ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 2.2; ctx.beginPath();
          for (let k = 0; k < 2; k++) { const q = Math.floor(time * 14) * 7.3 + k * 3.1 + s.hx, a = Math.sin(q * 12.9898) * 43758.5453, a0 = (a - Math.floor(a)) * TAU, r0 = s.r * 1.25; ctx.moveTo(s.x + Math.cos(a0) * r0, s.y + Math.sin(a0) * r0); ctx.lineTo(s.x + Math.cos(a0 + 0.35) * (r0 + 7), s.y + Math.sin(a0 + 0.35) * (r0 + 7)); ctx.lineTo(s.x + Math.cos(a0 + 0.1) * (r0 + 13), s.y + Math.sin(a0 + 0.1) * (r0 + 13)); }
          ctx.stroke();
        }
        ctx.save(); ctx.translate(s.x, s.y); ctx.scale(1 + wob * 0.05, 1 + wob * 0.05);
        ctx.save(); ctx.rotate(time * (s.drone ? 2 : 0.6)); blit(sprite("spk" + s.r, 0, 0, s.r * 1.3 + 4, () => paintSpikes(s.r, 9)), 0, 0); ctx.restore();
        blit(sprite("core" + s.r, 0, 0, s.r, () => paintCore(s.r)), 0, 0);
        ctx.restore();
      } else if (s.bouncy) {
        const p = 1 + (s.pop || 0) * 0.22;
        ctx.globalAlpha = 0.35 + (s.pop || 0) * 0.5; ctx.drawImage(sprite("glowPink", 0, 0, 40, () => paintGlow(40, "rgba(249,168,212,0.9)")).cv, s.x - s.r * 2, s.y - s.r * 2, s.r * 4, s.r * 4); ctx.globalAlpha = 1;
        ctx.save(); ctx.translate(s.x, s.y); ctx.scale(p, p); blit(sprite("bmp" + s.r, 0, 0, s.r + 4, () => paintBumperOrb(s.r)), 0, 0); ctx.restore();
      } else blit(sprite("orb" + s.r, s.r * 2, s.r * 2, 26, () => paintOrb(s.r, th.rock, !!th.snow)), s.x - s.r, s.y - s.r);
      continue;
    }
    if (!s.alive) { if (s.crumble && s.back < 0.8) { ctx.setLineDash([5, 6]); rr(s.x + 4, s.y + 3, s.w - 8, s.h - 6, 12); ctx.lineWidth = 2; ctx.strokeStyle = OUT; ctx.stroke(); ctx.setLineDash([]); } continue; }
    if (s.bouncy) {
      const p = s.pop || 0, sp = sprite(`bw|${s.w}|${s.h}`, s.w, s.h, 30, () => paintBumper(s.w, s.h));
      ctx.save(); ctx.translate(s.x + s.w / 2, s.y + s.h / 2); ctx.scale(1 + p * 0.3, 1 + p * 0.02); blit(sp, -s.w / 2, -s.h / 2); ctx.restore();
    } else if (s.crumble) {
      const sh = s.fall > 0 ? Math.sin(time * 70 + s.k) * 3 : 0, warn = clamp(s.stood / 1.5, 0, 1), gk = 1 - (s.grow || 0) * 0.5, w = s.w - 4;
      ctx.save(); ctx.translate(s.x + s.w / 2 + sh, s.y + s.h / 2 + s.fall * s.fall * 40); ctx.scale(gk, gk); ctx.rotate(s.fall * (s.k % 2 ? 0.5 : -0.5));
      blit(slabSprite(w, s.h, "crumble"), -w / 2, -s.h / 2);
      if (warn > 0.15) {
        rr(-w / 2, -s.h / 2, w, s.h, 16); ctx.fillStyle = `rgba(239,68,68,${warn * 0.45})`; ctx.fill();
        ctx.strokeStyle = NAVY; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-10, -s.h / 2 + 3); ctx.lineTo(-1, -6); ctx.lineTo(-7, 3);
        if (warn > 0.5) { ctx.lineTo(2, 12); ctx.moveTo(-1, -6); ctx.lineTo(11, -1); }
        if (warn > 0.8) { ctx.moveTo(11, -1); ctx.lineTo(8, 10); ctx.moveTo(-7, 3); ctx.lineTo(-17, 8); }
        ctx.stroke();
      }
      ctx.restore();
    } else if (s.noVel) { // the shrinking deck: keep both ends and cut the middle out of the full-size sprite
      const w0 = (s.vw0 ??= s.w), sp = slabSprite(w0, s.h, s.skin || "grass"), k = sp.cv.width / sp.w, e = Math.min(70, s.w / 2), hh = sp.h, mid = s.w - e * 2;
      ctx.drawImage(sp.cv, 0, 0, (sp.pad + e) * k, hh * k, s.x - sp.pad, s.y - sp.pad, sp.pad + e, hh);
      if (mid > 0) ctx.drawImage(sp.cv, (sp.pad + w0 / 2 - mid / 2) * k, 0, mid * k, hh * k, s.x + e, s.y - sp.pad, mid, hh);
      ctx.drawImage(sp.cv, (sp.pad + w0 - e) * k, 0, (sp.pad + e) * k, hh * k, s.x + s.w - e, s.y - sp.pad, sp.pad + e, hh);
    } else if (s.ice) {
      blit(slabSprite(s.w, s.h, "ice"), s.x, s.y);
      ctx.fillStyle = "#ffffff";
      for (let i = 0; i < 4; i++) { const x = s.x + 50 + ((i * 173) % (s.w - 100)), y = s.y + 21 + (i % 2) * 11, k = Math.max(0, Math.sin(time * 2.2 + i * 1.9)) * 4.5; ctx.beginPath(); ctx.moveTo(x, y - k); ctx.lineTo(x + k * 0.3, y - k * 0.3); ctx.lineTo(x + k, y); ctx.lineTo(x + k * 0.3, y + k * 0.3); ctx.lineTo(x, y + k); ctx.lineTo(x - k * 0.3, y + k * 0.3); ctx.lineTo(x - k, y); ctx.lineTo(x - k * 0.3, y - k * 0.3); ctx.fill(); }
    } else if (s.belt) {
      blit(slabSprite(s.w, s.h, "belt"), s.x, s.y);
      const d = s.dir, off = (((A.t * s.conv) % 40) + 40) % 40, live = Math.abs(s.conv) > 5;
      ctx.save(); rr(s.x + 4, s.y + 2, s.w - 8, 14, 6); ctx.clip();
      ctx.strokeStyle = live ? "#fde047" : "#94a3b8"; ctx.lineWidth = 4;
      for (let x = s.x - 40 + off; x < s.x + s.w + 40; x += 40) { ctx.beginPath(); ctx.moveTo(x - d * 6, s.y + 3.5); ctx.lineTo(x + d * 4, s.y + 8.5); ctx.lineTo(x - d * 6, s.y + 13.5); ctx.stroke(); }
      ctx.restore();
      for (const x of [s.x + 24, s.x + s.w - 24]) {
        const a = (A.t * s.conv) / 9;
        ctx.fillStyle = "#e2e8f0"; ctx.beginPath(); ctx.arc(x, s.y + 28, 9, 0, TAU); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = NAVY; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * 6, s.y + 28 - Math.sin(a) * 6); ctx.lineTo(x + Math.cos(a) * 6, s.y + 28 + Math.sin(a) * 6); ctx.moveTo(x + Math.sin(a) * 6, s.y + 28 - Math.cos(a) * 6); ctx.lineTo(x - Math.sin(a) * 6, s.y + 28 + Math.cos(a) * 6); ctx.lineWidth = 2; ctx.stroke();
      }
    } else blit(slabSprite(s.w, s.h, s.skin || "grass"), s.x, s.y);
  }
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
const GR = new Map();
const cached = (k, make) => { let v = GR.get(k); if (!v) GR.set(k, (v = make())); return v; };
const bodyGrad = (col, shine) => cached("b" + col, () => { const q = mainCtx.createRadialGradient(-6, -8, 2, 0, 0, R + 1); q.addColorStop(0, mix(shine, "#ffffff", 0.35)); q.addColorStop(0.5, col); q.addColorStop(1, mix(col, "#1e1b4b", 0.42)); return q; });
const haloGrad = (heavy) => cached("halo" + heavy, () => { const q = mainCtx.createRadialGradient(0, 0, R * 0.8, 0, 0, R * 2.1); q.addColorStop(0, heavy ? "rgba(49,46,129,0.6)" : "rgba(255,255,255,0.4)"); q.addColorStop(1, heavy ? "rgba(49,46,129,0)" : "rgba(255,255,255,0)"); return q; });
function drawChar(ch, small) {
  const sq = ch.sq * 0.28, style = ch.faceStyle || "classic", time = clock, fight = S.phase === "fight", heavy = ch.heavy && !small;
  ctx.save();
  ctx.translate(ch.x, ch.y);
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  if (!small) {
    // a soft light behind, so the character reads against any backdrop; going heavy turns it dark
    ctx.fillStyle = haloGrad(heavy ? 1 : 0); ctx.beginPath(); ctx.arc(0, 0, R * 2.1, 0, TAU); ctx.fill();
    if (heavy) {
      ctx.strokeStyle = NAVY; ctx.lineWidth = 3; ctx.globalAlpha = 0.75; ctx.beginPath();
      for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) { const y = -18 + ((time * 80 + i * 13 + (sx > 0 ? 7 : 0)) % 26); ctx.moveTo(sx * (R + 9 + i * 7), y); ctx.lineTo(sx * (R + 9 + i * 7), y + 8); }
      ctx.stroke(); ctx.globalAlpha = 1;
      // the short moment when a heavy bump hits hardest
      if (fight && S.fightT - ch.heavyAt < 0.17) { ctx.strokeStyle = "#fde047"; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, R * 0.14, (R + 7) * 1.14, (R + 7) * 0.86, 0, 0, TAU); ctx.stroke(); }
    }
    const sp = Math.hypot(ch.vx, ch.vy);
    if (!ch.onGround && sp > 260 && Math.abs(sq) < 0.04) { const k = Math.min(0.14, (sp - 260) / 3500), a = Math.atan2(ch.vy, ch.vx); ctx.rotate(a); ctx.scale(1 + k, 1 - k); ctx.rotate(-a); }
    ctx.rotate(ch.sqa); ctx.scale(1 - sq, 1 + sq); ctx.rotate(-ch.sqa);
    if (heavy) { ctx.translate(0, R * 0.14); ctx.scale(1.14, 0.86); }
    else if (ch.onGround) { const b = Math.sin(time * 3.2 + ch.i * 1.7) * 0.022; ctx.translate(0, R * b); ctx.scale(1 + b * 0.6, 1 - b); }
  }
  if (style === "cat") for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 5, -R * 0.82); ctx.lineTo(s * 15, -R * 1.42); ctx.lineTo(s * 17, -R * 0.5); ctx.closePath(); ctx.fillStyle = ch.color; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = NAVY; ctx.stroke(); ctx.beginPath(); ctx.moveTo(s * 9, -R * 0.86); ctx.lineTo(s * 14, -R * 1.2); ctx.lineTo(s * 14.5, -R * 0.74); ctx.closePath(); ctx.fillStyle = "rgba(249,168,212,0.9)"; ctx.fill(); }
  const fx0 = small ? 0 : ch.face * 2.5;
  ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fillStyle = bodyGrad(ch.color, ch.shine); ctx.fill();
  if (heavy) { ctx.fillStyle = "rgba(15,23,42,0.34)"; ctx.fill(); }
  ctx.fillStyle = "rgba(255,255,255,0.2)"; ctx.beginPath(); ctx.ellipse(fx0, 9, 12, 8.6, 0, 0, TAU); ctx.fill(); // lighter belly
  ctx.strokeStyle = ch.shine; ctx.globalAlpha = 0.9; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(0, 0, R - 4.6, 0.3, 1.25); ctx.stroke(); ctx.globalAlpha = 1; // rim light
  ctx.fillStyle = "rgba(255,255,255,0.88)"; ctx.beginPath(); ctx.ellipse(-8.6, -10.6, 5.2, 2.7, -0.72, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(-13.4, -4.4, 1.5, 0, TAU); ctx.fill(); // gloss
  ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.lineWidth = heavy ? 5 : 3.5; ctx.strokeStyle = NAVY; ctx.stroke();
  let lx = ch.face * 2, ly = 0;
  const tg = !small && S.chars.filter((o) => o !== ch && o.alive).sort((a, b) => Math.hypot(a.x - ch.x, a.y - ch.y) - Math.hypot(b.x - ch.x, b.y - ch.y))[0];
  if (tg) { const dx = tg.x - ch.x, dy = tg.y - ch.y, d = Math.hypot(dx, dy) || 1; lx = (dx / d) * 2.6; ly = (dy / d) * 2.6; }
  let mood = "calm";
  if (!small) {
    if (ch.hurtT > 0) mood = "hurt";
    else if (ch.happyT > 0) mood = "happy";
    else if (fight && (ch.onGround ? Math.min(edgeDist(ch, -1, 40), edgeDist(ch, 1, 40)) < 40 : ch.vy > 220 && probe(ch.x, ch.y - 10) == null)) mood = "worried";
  }
  const ey = -3.5, blink = !small && mood === "calm" && !heavy && (time * 0.31 + ch.i * 0.43) % 1 < 0.03;
  if (style === "shades") {
    rr(fx0 - 16, ey - 6.5, 32, 12, 5.5); ctx.fillStyle = INK; ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx0 - 11, ey - 2.5); ctx.lineTo(fx0 - 6, ey - 2.5); ctx.moveTo(fx0 + 5, ey - 2.5); ctx.lineTo(fx0 + 10, ey - 2.5); ctx.stroke();
  } else if (style === "visor") {
    rr(fx0 - 16, ey - 7.5, 32, 14, 6.5); ctx.fillStyle = INK; ctx.fill();
    ctx.fillStyle = mood === "hurt" ? "#fca5a5" : "#67e8f9";
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(fx0 + s * 7.5 + lx * 0.7, ey - 0.5 + ly * 0.5, 2.9, 0, TAU); ctx.fill(); }
  } else for (const s of [-1, 1]) {
    const x = fx0 + s * 7.6;
    if (mood === "hurt") { ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 4 * s, ey - 4.5); ctx.lineTo(x + 3.4 * s, ey); ctx.lineTo(x - 4 * s, ey + 4.5); ctx.stroke(); continue; }
    if (mood === "happy") { ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, ey + 2.4, 5, Math.PI + 0.25, -0.25); ctx.stroke(); continue; }
    if (blink) { ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(x - 5, ey + 1); ctx.lineTo(x + 5, ey + 1); ctx.stroke(); continue; }
    if (style === "starry") { star(x, ey, 7); ctx.fillStyle = "#fde047"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); continue; }
    if (heavy) { ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 4.5 * s - 1, ey - 10.5); ctx.lineTo(x + 3.4 * s, ey - 7); ctx.stroke(); }
    else if (mood === "worried") { ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x - 5 * s, ey - 11.5); ctx.lineTo(x + 3.6 * s, ey - 9.5); ctx.stroke(); }
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(x, ey, 6, 7.1, 0, 0, TAU); ctx.fill(); ctx.lineWidth = 1.3; ctx.strokeStyle = "rgba(15,23,42,0.55)"; ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath();
    if (style === "cat") ctx.ellipse(x + lx * 0.7, ey + ly * 0.6, 1.9, 5.2, 0, 0, TAU); else ctx.arc(x + lx * 0.72, ey + ly * 0.85 + (style === "sleepy" ? 1.6 : 0), mood === "worried" ? 3 : 3.7, 0, TAU);
    ctx.fill();
    if (style !== "cat") { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x + lx * 0.72 + 1.3, ey - 1.4 + ly * 0.85, 1.25, 0, TAU); ctx.fill(); }
    if (style === "sleepy") { ctx.fillStyle = ch.color; ctx.beginPath(); ctx.ellipse(x, ey, 6.5, 7.5, 0, Math.PI, 0); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x - 6.2, ey); ctx.lineTo(x + 6.2, ey); ctx.stroke(); }
  }
  ctx.fillStyle = "rgba(249,168,212,0.9)"; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(fx0 + s * 13, 5, 3.2, 2.1, 0, 0, TAU); ctx.fill(); }
  if (style === "cat") { ctx.strokeStyle = INK; ctx.lineWidth = 1.4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(fx0 + s * 9, 5.5); ctx.lineTo(fx0 + s * 17, 4); ctx.moveTo(fx0 + s * 9, 7.5); ctx.lineTo(fx0 + s * 17, 8.5); ctx.stroke(); } }
  ctx.strokeStyle = INK; ctx.fillStyle = INK; ctx.lineWidth = 2.4;
  if (mood === "hurt") { ctx.beginPath(); ctx.ellipse(fx0, 9.5, 3.4, 4.2, 0, 0, TAU); ctx.fill(); }
  else if (mood === "happy") { ctx.beginPath(); ctx.arc(fx0, 5, 6.4, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#fb7185"; ctx.beginPath(); ctx.arc(fx0, 9.2, 2.9, 0, TAU); ctx.fill(); }
  else if (mood === "worried") { ctx.beginPath(); ctx.moveTo(fx0 - 5, 9.5); ctx.quadraticCurveTo(fx0 - 2.5, 6, fx0, 9.5); ctx.quadraticCurveTo(fx0 + 2.5, 13, fx0 + 5, 9.5); ctx.stroke(); }
  else if (heavy) { ctx.beginPath(); ctx.moveTo(fx0 - 5, 9); ctx.lineTo(fx0 + 5, 9); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(fx0, 5.6, 4.6, 0.3, Math.PI - 0.3); ctx.stroke(); }
  if (style !== "cat") drawHat(ch.hat);
  // a white flash on the frames right after a real bump
  if (!small && fight && S.fightT - ch.hitT < 0.075 && ch.launch > 170) { ctx.globalAlpha = 0.8; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(0, 0, R + 1.5, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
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
/** How much to enlarge the in-canvas HUD: 1 on a full-size stage, up to 1.75 on a phone-sized one. */
const uiK = () => clamp(0.8 / (c.scale / Math.min(window.devicePixelRatio || 1, 2)), 1, 1.75);
function label(s, x, y, size, bg = "rgba(23,37,84,0.86)", fg = "#fff", line = null) {
  ctx.font = `800 ${size}px ${FONT}`;
  const w = ctx.measureText(s).width + size * 1.5, h = size * 1.85;
  rr(x - w / 2, y - h / 2, w, h, h / 2); ctx.fillStyle = bg; ctx.fill();
  if (line) { ctx.lineWidth = Math.max(2, size * 0.16); ctx.strokeStyle = line; ctx.stroke(); }
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = fg; ctx.fillText(s, x, y + size * 0.06);
}
/** A round banner: a soft dark ribbon, big outlined words, one small line under it. */
function banner(title, sub, y, a, size = 40) {
  if (a <= 0) return;
  const k = Math.min(uiK(), 1.4); size *= k;
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = cached("ribbon", () => { const q = mainCtx.createLinearGradient(W / 2 - 420, 0, W / 2 + 420, 0); q.addColorStop(0, "rgba(23,37,84,0)"); q.addColorStop(0.3, "rgba(23,37,84,0.42)"); q.addColorStop(0.7, "rgba(23,37,84,0.42)"); q.addColorStop(1, "rgba(23,37,84,0)"); return q; });
  ctx.fillRect(W / 2 - 420, y - size * 0.72, 840, size * 1.44);
  big(title, y, size);
  if (sub) label(sub, W / 2, y + size * 0.72 + 15 * k, 14 * k, "#fff", NAVY, NAVY);
  ctx.restore();
}
function drawBoard() {
  // along the bottom edge: the kit keeps its own pills in the top corners
  const n = S.chars.length, uk = Math.min(uiK(), 1.6), cw = Math.min((g.coarse ? 520 : 940) / n, 152 * uk), k = Math.min(uk, Math.max(1, cw / 104)), ph = 42 * k;
  const x0 = W / 2 - (n * cw) / 2, y0 = H - 7 - ph, T = S.cfg.target, live = S.phase !== "fight", wide = cw >= 112 * k;
  S.chars.forEach((ch, i) => {
    const x = x0 + i * cw + 3, w = cw - 6, on = ch.alive || live, me = ch.human >= 0;
    rr(x, y0 + 3.5 * k, w, ph, ph / 2); ctx.fillStyle = "rgba(23,37,84,0.3)"; ctx.fill();
    rr(x, y0, w, ph, ph / 2); ctx.fillStyle = on ? "#ffffff" : "#e6ebf3"; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = on ? mix(ch.color, "#ffffff", 0.62) : "#cfd6e2"; ctx.fillRect(x, y0, ph * 1.08, ph);
    ctx.fillStyle = "rgba(30,58,138,0.07)"; ctx.fillRect(x, y0 + ph * 0.58, w, ph * 0.42);
    ctx.restore();
    rr(x, y0, w, ph, ph / 2); ctx.lineWidth = (me ? 3.5 : 2.5) * k; ctx.strokeStyle = on ? (me ? ch.color : NAVY) : "#94a3b8"; ctx.stroke();
    ctx.save(); ctx.translate(x + ph * 0.54, y0 + ph * 0.56); ctx.scale(0.62 * k, 0.62 * k); ctx.globalAlpha = on ? 1 : 0.4; drawChar({ ...ch, x: 0, y: 0, sq: 0, sqa: 0, heavy: false }, true); ctx.restore();
    const tx = x + ph * 1.2, room = w - ph * 1.2 - 8 * k - (ch.perk || ch.pending ? 16 * k : 0), step = Math.min(13 * k, room / T), pr = Math.min(4.7 * k, step * 0.4), py = y0 + ph * (wide ? 0.7 : 0.5);
    if (wide) text(ch.name, tx - 2 * k, y0 + ph * 0.31, 12.5 * k, on ? NAVY : "#94a3b8", "left", 800);
    for (let j = 0; j < T; j++) {
      const px = tx + pr + j * step, won = j < ch.wins;
      ctx.beginPath(); ctx.arc(px, py, pr, 0, TAU); ctx.fillStyle = won ? ch.color : "#e2e8f0"; ctx.fill(); ctx.lineWidth = 1.5 * k; ctx.strokeStyle = on ? NAVY : "#94a3b8"; ctx.stroke();
      if (won) { ctx.beginPath(); ctx.arc(px - pr * 0.3, py - pr * 0.3, pr * 0.3, 0, TAU); ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.fill(); }
    }
    if (ch.perk || ch.pending) perkIcon(ch.perk || ch.pending, x + w - 15 * k, y0 + ph * (wide ? 0.32 : 0.5), 0.72 * k);
  });
}
function drawQuestion() {
  const L = qLayout(), k = L.k, hs = humans(), two = hs.length === 2;
  const a = Math.min(1, q.t / 0.2) * (q.doneT > 0 ? Math.min(1, q.doneT / 0.25) : 1);
  ctx.save(); ctx.globalAlpha = a;
  rr(L.x, L.y + 4 * k, L.w, L.h, L.h / 2); ctx.fillStyle = "rgba(23,37,84,0.3)"; ctx.fill();
  rr(L.x, L.y, L.w, L.h, L.h / 2); ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 3 * k; ctx.strokeStyle = NAVY; ctx.stroke();
  rr(L.x + 8 * k, L.y + 11 * k, 44 * k, 22 * k, 11 * k); ctx.fillStyle = PAL.amber; ctx.fill();
  text("Perk", L.x + 30 * k, L.y + 22.5 * k, 12 * k, "#fff", "center", 900);
  ctx.font = `900 ${20 * k}px ${FONT}`;
  const tw = ctx.measureText(q.text).width, room = L.btn[0].x - (L.x + 60 * k) - 8 * k, fs = 20 * k * Math.min(1, room / tw);
  text(q.text, L.x + 60 * k + room / 2, L.y + L.h / 2 + 1, fs, INK);
  L.btn.forEach((b, i) => {
    let bg = "#eff6ff", bd = "#93c5fd", fg = NAVY;
    const picked = hs.some((h) => q.ans[h.i] === i);
    if (picked || (q.doneT > 0 && i === q.correct)) { if (i === q.correct) { bg = "#10b981"; bd = "#047857"; fg = "#fff"; } else { bg = "#ef4444"; bd = "#b91c1c"; fg = "#fff"; } }
    rr(b.x, b.y, b.w, b.h, 10 * k); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 2 * k; ctx.strokeStyle = bd; ctx.stroke();
    text(two ? `${i + 1}/${"7890"[i]}` : String(i + 1), b.x + (two ? 15 : 11) * k, b.y + b.h / 2 + 0.5, (two ? 9 : 11) * k, fg === "#fff" ? "#fff" : "#3b82f6", "center", 800);
    text(String(q.choices[i]), b.x + b.w / 2 + (two ? 12 : 7) * k, b.y + b.h / 2 + 1, 17 * k, fg);
  });
  if (q.doneT <= 0) { const left = S.phase === "fight" ? clamp(1 - S.fightT / 3.5, 0, 1) : 1; rr(L.x + 20 * k, L.y + L.h - 5 * k, (L.w - 40 * k) * left, 3 * k, 1.5 * k); ctx.fillStyle = PAL.amber; ctx.fill(); }
  ctx.restore();
}
function drawWorld() {
  drawArena();
  // contact shadows on whatever is below
  ctx.fillStyle = "#172554";
  for (const ch of S.chars) {
    if (!ch.alive) continue;
    const p = probe(ch.x, ch.y - 4);
    if (!p || p.s.hazard || p.y - ch.y > 220) continue;
    const k = clamp(1 - (p.y - ch.y - R) / 200, 0.2, 1);
    ctx.globalAlpha = 0.14 * k; ctx.beginPath(); ctx.ellipse(ch.x, p.y + 2.5, R * (0.6 + 0.55 * k), 5.2, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.2 * k; ctx.beginPath(); ctx.ellipse(ch.x, p.y + 2.5, R * (0.3 + 0.5 * k), 3.2, 0, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const ch of S.chars) {
    if (!ch.alive) continue;
    // a speed ribbon behind anyone flying
    const sp = Math.hypot(ch.vx, ch.vy), tr = vis[ch.i].trail, n = tr.length >> 1;
    if (!posterOn && n > 3 && (sp > 430 || (ch.stun > 0 && sp > 200))) {
      ctx.beginPath();
      for (let pass = 0; pass < 2; pass++) for (let j = 0; j < n; j++) {
        const k = pass ? n - 1 - j : j, a = Math.max(0, k - 1), b = Math.min(n - 1, k + 1), dx = tr[b * 2] - tr[a * 2], dy = tr[b * 2 + 1] - tr[a * 2 + 1], d = Math.hypot(dx, dy) || 1, w = R * 0.85 * (k / (n - 1)) * (pass ? -1 : 1);
        ctx.lineTo(tr[k * 2] - (dy / d) * w, tr[k * 2 + 1] + (dx / d) * w);
      }
      ctx.closePath(); ctx.globalAlpha = 0.45; ctx.fillStyle = ch.shine; ctx.fill(); ctx.globalAlpha = 1;
    }
    drawChar(ch);
    if (posterOn) continue;
    let top = ch.y - R - (ch.faceStyle === "cat" ? 14 : ch.hat === 1 || ch.hat === 3 ? 26 : 18);
    if (ch.perk) { const bob = Math.sin(clock * 4 + ch.i) * 2; perkIcon(ch.perk, ch.x, top - 6 + bob, 0.9 + ch.perkPop * 0.7); top -= 24; }
    if (S.phase === "intro" && g.state !== "menu") {
      const by = top - 4 + (ch.human >= 0 ? Math.sin(clock * 6) * 3 : 0);
      if (ch.human >= 0) { ctx.fillStyle = ch.color; ctx.beginPath(); ctx.moveTo(ch.x - 7, by - 9); ctx.lineTo(ch.x + 7, by - 9); ctx.lineTo(ch.x, by); ctx.closePath(); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = NAVY; ctx.stroke(); label(ch.name, ch.x, by - 22, 14, ch.color, "#fff", NAVY); }
      else label(ch.name, ch.x, by - 10, 11.5, "rgba(255,255,255,0.92)", NAVY);
    } else if (ch.human >= 0 && S.phase === "fight" && g.state !== "menu") {
      // a small marker so you never lose yourself in the pile
      const by = top - 3 + Math.sin(clock * 5) * 1.5;
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(ch.x - 5.5, by - 7); ctx.lineTo(ch.x + 5.5, by - 7); ctx.lineTo(ch.x, by); ctx.closePath(); ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = NAVY; ctx.stroke();
    }
    if (ch.y < -R) { ctx.fillStyle = ch.color; ctx.beginPath(); ctx.moveTo(ch.x, 58); ctx.lineTo(ch.x - 10, 74); ctx.lineTo(ch.x + 10, 74); ctx.closePath(); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = NAVY; ctx.stroke(); }
  }
}
// ---------- small pooled effects of our own: soft puffs (dust, spray) and flashes (impact stars, ripples, bolts) ----------
const vis = Array.from({ length: 6 }, () => ({ trail: [], py: 0, dustT: 0 }));
const PUFFS = Array.from({ length: 80 }, () => ({ t: 1, life: 0, x: 0, y: 0, vx: 0, vy: 0, r: 0, g: 0, grow: 0, a: 0, col: "#fff" }));
const FLASHES = Array.from({ length: 14 }, () => ({ t: 1, life: 0, kind: 0, x: 0, y: 0, r: 0, col: "#fff", rot: 0 }));
let puffI = 0, flashI = 0, confettiT = 0, confCols = ["#fff"];
const koSay = { t: -9, x: 0, y: 0 };
function puff(x, y, vx, vy, r, life, col, grav = -30, grow = 1.4, a = 0.7) { const p = PUFFS[(puffI = (puffI + 1) % PUFFS.length)]; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.r = r; p.life = life; p.t = 0; p.col = col; p.g = grav; p.grow = grow; p.a = a; }
/** kind 0: impact star, 1: flat ripple, 2: electric bolts. */
function flash(kind, x, y, r, life, col) { const f = FLASHES[(flashI = (flashI + 1) % FLASHES.length)]; f.kind = kind; f.x = x; f.y = y; f.r = r; f.life = life; f.t = 0; f.col = col; f.rot = Math.random() * TAU; }
const dustCol = () => (scene ? scene.th.dust : "#ffffff");
const surfY = () => Math.min(LIQ_Y, S.tide - 2);
function splash(x, y, big = 1) {
  const L = scene ? scene.th.liq : ["water", "#9bdcff", "#3db3f5", "#0a6fc0", "#ffffff"];
  for (let i = 0; i < 12 * big; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.5, v = (150 + Math.random() * 270) * (0.8 + big * 0.2); puff(x + (Math.random() - 0.5) * 18, y, Math.cos(a) * v, Math.sin(a) * v, 3 + Math.random() * 3.5, 0.55 + Math.random() * 0.3, i % 3 ? L[1] : L[4], 900, -0.5, 0.95); }
  flash(1, x, y + 5, 50, 0.5, L[4]); flash(1, x, y + 5, 28, 0.35, L[4]);
}
function clearFx() { fx.clear(); for (const p of PUFFS) p.t = p.life = 0; for (const f of FLASHES) f.t = f.life = 0; for (const v of vis) v.trail.length = 0; confettiT = 0; }
function tickFx(dt) {
  const surf = surfY();
  let cx = 0, n = 0;
  for (const ch of S.chars) {
    const v = vis[ch.i];
    if (!ch.alive) { v.trail.length = 0; continue; }
    cx += ch.x; n++;
    v.trail.push(ch.x, ch.y); if (v.trail.length > 16) v.trail.splice(0, 2);
    if (v.py < surf && ch.y >= surf && ch.x > -20 && ch.x < W + 20 && g.state === "playing") { splash(ch.x, surf); sfx.noise(0.2, { freq: 700, vol: 0.16 }); }
    v.py = ch.y;
    if (ch.onGround && Math.abs(ch.vx - ch.gvx) > 180 && (v.dustT -= dt) <= 0) { v.dustT = 0.1; puff(ch.x - Math.sign(ch.vx) * 9, ch.y + R - 3, -ch.vx * 0.1, -14, 3.5, 0.34, dustCol()); }
  }
  if (n) camX += (clamp((cx / n - W / 2) / 320, -1, 1) - camX) * Math.min(1, dt * 2.5);
  for (const p of PUFFS) { if (p.t >= p.life) continue; p.t += dt; p.vy += p.g * dt; const d = 1 - (p.g > 0 ? 0.4 : 2.6) * dt; p.vx *= d; if (p.g <= 0) p.vy *= d; p.x += p.vx * dt; p.y += p.vy * dt; }
  for (const f of FLASHES) if (f.t < f.life) f.t += dt;
  if (confettiT > 0) { confettiT -= dt; for (let k = 0; k < 2; k++) fx.burst(Math.random() * W, -8, { n: 1, colors: confCols, speed: 170, angle: Math.PI / 2, spread: 1.3, gravity: 230, life: 2.3, size: 6, shape: "square", drag: 0.8 }); }
  fx.update(dt);
}
function drawFx() {
  for (const p of PUFFS) {
    if (p.t >= p.life) continue;
    const k = p.t / p.life;
    ctx.globalAlpha = p.a * (1 - k); ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(0.5, p.r * (1 + p.grow * k)), 0, TAU); ctx.fill();
  }
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  for (const f of FLASHES) {
    if (f.t >= f.life) continue;
    const k = f.t / f.life, e = 1 - (1 - k) * (1 - k);
    ctx.globalAlpha = 1 - k;
    if (f.kind === 0) {
      const r = f.r * (0.55 + 0.45 * e);
      ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = f.rot + (i / 16) * TAU, q = i % 2 ? r * 0.42 : r * (i % 4 ? 0.8 : 1); ctx.lineTo(f.x + Math.cos(a) * q, f.y + Math.sin(a) * q); }
      ctx.closePath(); ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = f.col; ctx.stroke();
    } else if (f.kind === 1) {
      ctx.strokeStyle = f.col; ctx.lineWidth = 1 + 3.5 * (1 - k); ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r * (0.3 + e), f.r * (0.3 + e) * 0.22, 0, 0, TAU); ctx.stroke();
    } else {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) { const a = f.rot + (i / 6) * TAU, j = Math.floor(f.t * 40) + i; ctx.moveTo(f.x + Math.cos(a) * 10, f.y + Math.sin(a) * 10); for (let s = 1; s <= 3; s++) { const w = Math.sin(j * 12.9898 + s * 4.1) * 0.35; ctx.lineTo(f.x + Math.cos(a + w) * (10 + (f.r * s) / 3), f.y + Math.sin(a + w) * (10 + (f.r * s) / 3)); } }
      ctx.strokeStyle = f.col; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  fx.draw(ctx);
}
// One composed frame for the tile art: the hero large and low, a rival flying off, no HUD and no text.
const HIDE = ".ak-overlay, .ak-hud, .ak-toasts, .ak-touch";
function renderPoster() {
  const r = g.stage.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2), cw = Math.max(1, Math.round(r.width * dpr)), chh = Math.max(1, Math.round(r.height * dpr)), sc = chh / H, vw = cw / sc, me = S.chars[0];
  if (c.canvas.width !== cw || c.canvas.height !== chh) { c.canvas.width = cw; c.canvas.height = chh; }
  prep(sc, sc * 3);
  ctx.setTransform(sc, 0, 0, sc, 0, 0);
  ctx.save(); ctx.translate((vw - W) / 2, 0); ctx.scale(Math.max(1, vw / W), 1); ctx.translate(W / 2, 0); ctx.scale(1.06, 1.06); ctx.translate(-W / 2, 0); scene.back(ctx, clock, 0, 0, 0); ctx.restore();
  ctx.save(); ctx.translate(vw * 0.42, H * 0.7); ctx.scale(3, 3); ctx.translate(-me.x - 16, -me.y);
  drawWorld(); drawFx();
  ctx.restore();
}
/** One whole frame of the game world in logical units: backdrop, liquid, arena, characters, effects. */
function drawFrame(menu) {
  const sx = g.shakeX, sy = g.shakeY, surf = surfY(), danger = clamp((LIQ_Y - surf) / 40, 0, 1);
  scene.back(ctx, clock, camX, sx, sy);
  ctx.save(); ctx.translate(sx, sy);
  scene.liquid(ctx, clock, surf, false, danger);
  ctx.save(); if (menu) ctx.translate(0, -196 - 85 * (uiK() - 1)); // on the title the slab sits above the logo, higher still on a small stage
  drawWorld(); ctx.restore();
  scene.liquid(ctx, clock, surf, true, danger);
  drawFx();
  ctx.restore();
}
function render() {
  if (!S.arena) return;
  if (still) return;
  if (posterOn) return renderPoster();
  prep(c.scale);
  drawFrame(g.state === "menu" && S.arena.idx === 0);
  if (g.state === "menu") return;
  drawBoard();
  if (q) drawQuestion();
  const uk = Math.min(uiK(), 1.4), top = q ? qLayout().y + qLayout().h : 40;
  if (S.phase === "intro") {
    const t = S.phT, a = clamp(t / 0.15, 0, 1) * clamp((S.introLen - t) / 0.2, 0, 1);
    banner(S.arena.name, S.round === 0 ? `First to ${S.cfg.target} rounds` : `Round ${S.round + 1}`, top + 62 * uk, a);
  }
  if (S.phase === "fight" && S.phT < 0.55) { const k = S.phT / 0.55; ctx.save(); ctx.globalAlpha = 1 - k; ctx.translate(W / 2, 190); ctx.rotate(-0.06); ctx.translate(-W / 2, -190); big("Go!", 190, (74 + S.phT * 70) * uk); ctx.restore(); }
  if (notice.t > 0 && S.phase !== "intro" && g.state !== "over") banner(notice.text, notice.sub, top + 88 * uk, clamp(notice.t / 0.25, 0, 1));
  if (S.phase === "fight" && S.kb > 1.01) label(`Bump power x${S.kb.toFixed(1)}`, W / 2, top + 26 * uk, 13 * uk, "#dc2626", "#fff", "#7f1d1d");
  if (S.phase === "fight" && humans().length && !humans().some((h) => h.alive)) label("Watching the finish at double speed", W / 2, H - 22 - 42 * Math.min(uiK(), 1.6) - 13 * uk, 12.5 * uk);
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
  /** Test hook: a contact sheet of cols x cols maps starting at `from`, each a real frame a moment into a round. Stays until the next start. */
  sheet(from = 0, cols = 3) {
    still = false;
    for (let k = 0; k < cols * cols && from + k < MAPS.length; k++) {
      S.nextMap = from + k; q = null; startRound(); S.phase = "fight"; S.phT = 1;
      for (let j = 0; j < 100; j++) update(1 / 60);
      prep(c.scale / cols);
      ctx.save(); ctx.translate(((k % cols) * W) / cols, (Math.floor(k / cols) * H) / cols); ctx.scale(1 / cols, 1 / cols);
      ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); drawFrame(false); drawBoard(); ctx.restore();
    }
    still = true;
  },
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
