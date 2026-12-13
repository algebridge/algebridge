// Roof Dash: a minimalist precision speed-platformer across flat geometric rooftops.
// Run, slide, dive, wall-jump. Short levels, a running clock, medals, a ghost of your best run,
// and shortcut doors you open by jumping into the right answer.
// Levels live in levels.js, the world rules in sim.js, the controller in plat.js, the city art in scene.js.
import { createGame, createFx, math, sfx, FONT, clamp, damp, rand } from "../kit/kit.js";
import { LEVELS } from "./levels.js";
import { build, newState, step, syncBoxes, T, CFG, EV, ZEV } from "./sim.js";
import { createScene, THEMES, mix, rgba, VW, VH } from "./scene.js";

// OUT is the outline every character and gadget shares (the kit's navy). INK is for words.
const OUT = "#1e3a8a", INK = "#172554", HAZ = "#ff4d6a", HAZ_D = "#a3153c", HAZ_L = "#ff9aab", SUN = "#ffc93c", SUN_D = "#b9860a", MINT = "#2fbf8f", PORTAL = "#7c5cff", SKIN = "#ffe9cf";
const SUN_G = "255,201,60", HAZ_G = "255,77,106", MINT_G = "47,191,143", PORTAL_G = "140,110,255", WHITE_G = "255,255,255";
const MEDAL = ["#f5b301", "#aab4c3", "#c98448"], MEDAL_HI = ["#ffe58a", "#e4eaf2", "#f0b98a"], MEDAL_NAME = ["Gold", "Silver", "Bronze"];
const CHEER = 0.36;   // seconds of finish burst before the result strip
const HOODS = [
  { id: "blue", name: "Blue hoodie", col: "#2f7bf6", need: 0 },
  { id: "ember", name: "Ember hoodie", col: "#f08a24", need: 20 },
  { id: "mint", name: "Mint hoodie", col: "#14b88a", need: 90 },
  { id: "violet", name: "Violet hoodie", col: "#8b5cf6", need: 200 },
  { id: "night", name: "Midnight hoodie", col: "#3b4763", need: 380 },
  { id: "gold", name: "Gold hoodie", col: "#e3ad0c", need: 520 },
];
const TRAILS = [
  { id: "streak", name: "Streak trail", need: 0 },
  { id: "sparks", name: "Spark trail", need: 50 },
  { id: "ribbon", name: "Ribbon trail", need: 140 },
  { id: "comet", name: "Comet trail", need: 280 },
];

const css = document.createElement("style");
css.textContent = `
.rd-row { display: flex; gap: 0.6em; justify-content: center; margin: 0.3em 0 0.1em; }
.rd-link { font: inherit; font-weight: 900; font-size: clamp(11px, 1.7cqw, 18px); padding: 0.35em 1em; border-radius: 999px; border: 2px solid rgb(255 255 255 / 0.85); background: rgb(28 36 64 / 0.55); color: #fff; cursor: pointer; }
.rd-link:hover { background: rgb(28 36 64 / 0.8); }
.rd-grid { display: grid; grid-template-columns: repeat(8, 1fr); gap: clamp(3px, 0.7cqw, 8px); margin: 0.4em 0 0.6em; }
.rd-lv { font: inherit; display: flex; flex-direction: column; align-items: center; gap: 0.15em; padding: 0.4em 0.1em; border-radius: 10px; border: 2px solid ${INK}; background: #f4f7fd; color: ${INK}; cursor: pointer; min-width: 0; }
.rd-lv:hover:not(:disabled) { background: #dfe8fa; }
.rd-lv:disabled { opacity: 0.38; cursor: default; }
.rd-lv b { font-size: clamp(12px, 1.9cqw, 20px); font-weight: 900; line-height: 1; }
.rd-lv em { font-style: normal; font-size: clamp(7px, 1cqw, 12px); font-weight: 800; color: #51607f; font-variant-numeric: tabular-nums; display: flex; align-items: center; gap: 0.3em; }
.rd-medal { display: inline-block; width: 0.8em; height: 0.8em; border-radius: 50%; border: 1.5px solid ${INK}; }
.rd-medal.rd-none { background: transparent; border-style: dashed; border-color: #94a3b8; }
.rd-looks { display: flex; flex-wrap: wrap; gap: 0.5em; justify-content: center; margin: 0.3em 0 0.7em; }
.rd-look { font: inherit; font-weight: 800; font-size: clamp(10px, 1.4cqw, 15px); display: flex; align-items: center; gap: 0.45em; padding: 0.45em 0.8em; border-radius: 999px; border: 2px solid ${INK}; background: #f4f7fd; color: ${INK}; cursor: pointer; }
.rd-look i { width: 1.1em; height: 1.1em; border-radius: 35%; border: 1.5px solid ${INK}; display: inline-block; }
.rd-look.on { background: ${INK}; color: #fff; }
.rd-look:disabled { opacity: 0.45; cursor: default; }
.ak-root .ak-tbtn { background: rgb(255 255 255 / 0.5); color: ${INK}; border-color: rgb(30 58 138 / 0.7); }
.ak-root .ak-tbtn.on { background: rgb(255 255 255 / 0.85); }
`;
document.head.appendChild(css);

const g = createGame({
  slug: "roof-dash",
  title: "Roof Dash",
  tagline: "Run the roofs. Beat the clock.",
  instant: true,
  controls: [{ keys: "← →", does: "Run" }, { keys: "↑ / Space", does: "Jump" }, { keys: "↓", does: "Slide, dive" }],
  aspect: 16 / 9,
  bg: THEMES[0].sky[0][1],
  onMenu: (el) => {
    const row = document.createElement("div");
    row.className = "rd-row";
    for (const [label, fn] of [["Levels", showLevels], ["Hoodie", showLooks]]) {
      const b = document.createElement("button");
      b.className = "rd-link"; b.textContent = label;
      b.onclick = (e) => { e.stopPropagation(); sfx.play("click"); fn(); };
      row.appendChild(b);
    }
    el.appendChild(row);
  },
});
const c = g.canvas2d(VW, VH);
const { ctx } = c;
const fx = createFx(260);
const scene = createScene();
g.unlocks([...HOODS, ...TRAILS].filter((u) => u.need > 0));

// ---------- saves ----------
let times = g.load("times", {});            // level index -> best seconds
let look = g.load("look", { hood: "blue", trail: "streak" });
const fmt = (t) => (t >= 60 ? Math.floor(t / 60) + ":" + (t % 60).toFixed(2).padStart(5, "0") : t.toFixed(2));
const medalOf = (i, t) => (t == null ? -1 : t <= LEVELS[i].par[0] ? 0 : t <= LEVELS[i].par[1] ? 1 : t <= LEVELS[i].par[2] ? 2 : 3);
const nextLevel = () => { let n = 0; while (n < LEVELS.length && times[n] != null) n++; return n; };
const hoodCol = () => (HOODS.find((h) => h.id === look.hood && g.unlocked(h.id)) || HOODS[0]).col;
const trailId = () => (TRAILS.find((h) => h.id === look.trail && g.unlocked(h.id)) || TRAILS[0]).id;

// ---------- run state ----------
let cur = Math.min(nextLevel(), LEVELS.length - 1), W, s, TH = THEMES[0], mode = "run", labels = [], probs = [], spikeRuns = [], MAT = {};
const cam = { x: 0, y: 0 };
let squash = 0, doorAnim = [], padPop = [], springT = [], fresh = true, fixedOk = null, startAt = null, wantRetry = false;
let ghost = null, rec = [], bot = null, verifying = false, posterOn = false, runPhase = 0, hue = "";
let cheerT = 0, result = null, medalWas = 0, medalLost = [9, 9, 9], flagT = [];
const inp = { dir: 0, jump: false, down: false };
const trail = [];
const scarf = Array.from({ length: 8 }, () => ({ x: 0, y: 0 }));

const hash = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

function topicFor(i) { return i < 20 ? { topic: "quick", level: 1 } : i < 30 ? { topic: "quick", level: 2 } : { topic: "prealgebra", level: 1 }; }
function newProblems() {
  probs = []; labels = [];
  return W.doors.map(() => {
    const q = math.problem(topicFor(cur));
    const wrong = q.choices.filter((v) => !q.check(v)).slice(0, 2);
    const k = fixedOk != null ? fixedOk : Math.floor(Math.random() * 3);
    const row = [wrong[0], wrong[1]];
    row.splice(k, 0, q.answer);
    probs.push(q); labels.push(row);
    return k;
  });
}
function neck(p) { return { x: p.x + p.w / 2 - p.face * (p.slide ? 5 : 2), y: p.y + (p.slide ? 4 : 14) }; }
function resetScarf() { const n = neck(s.p); scarf.forEach((q, i) => { q.x = n.x - s.p.face * i * 3; q.y = Math.min(n.y + i * 3.5, s.p.y + s.p.h - 2); }); }
/** Looks only: hands the level to the scenery, lists the spike strips, mixes the gadget colors for this time of day. */
let dressed = null;
function dress(theme, opts) {
  TH = theme; dressed = W;
  scene.setLevel(W, cur, TH, opts);
  spikeRuns = [];
  for (let y = 0; y < W.rows; y++) for (let x = 0; x < W.cols; x++) {
    const v = W.grid[y * W.cols + x];
    if (v < 2) continue;
    let n = 1;
    while (x + n < W.cols && W.grid[y * W.cols + x + n] === v) n++;
    spikeRuns.push({ x, y, n, v });
    x += n - 1;
  }
  MAT = { mover: mix(TH.body, "#ffffff", 0.16), crumb: mix(TH.capHi, TH.cap, 0.62), crumbHi: TH.capHi, track: rgba(TH.capHi, 0.55) };
}
function load(i, ok = null) {
  cur = clamp(i, 0, LEVELS.length - 1);
  fixedOk = ok;
  const th = THEMES[Math.floor(cur / 8) % THEMES.length];
  if (!W || W.def !== LEVELS[cur]) W = build(LEVELS[cur]);
  if (!verifying && (dressed !== W || TH !== th)) dress(th);
  s = newState(W, newProblems());
  syncBoxes(W, s);
  bot = null; mode = "run"; wantRetry = false;
  trail.length = 0; rec = []; fx.clear();
  ghost = verifying ? null : g.load("ghost" + cur, null);
  doorAnim = W.doors.map(() => 0);
  padPop = W.pads.map(() => 0);
  springT = W.springs.map(() => 9);
  flagT = W.flags.map(() => 9);
  squash = 0; fresh = true; cheerT = 0; result = null; medalWas = 0; medalLost = [9, 9, 9];
  resetScarf();
  const ct = camTarget(); cam.x = ct.x; cam.y = ct.y;
  hue = hoodCol();
  g.setHud("Level", `${cur + 1}/${LEVELS.length}`);
}
function camTarget() {
  const p = s.p;
  return {
    x: clamp(p.x + p.w / 2 - VW * 0.42 + p.face * 70 + p.vx * 0.24, 0, Math.max(0, W.cols * T - VW)),
    y: clamp(p.y + p.h - VH * 0.62 + clamp(p.vy * 0.06, -20, 60), -200, Math.max(-200, W.rows * T - VH - 30)),
  };
}

const HIDE = ".ak-overlay, .ak-hud, .ak-toasts, .ak-touch";
g.onStart = () => {
  if (posterOn) { posterOn = false; g.posterMode = false; g.stage.style.setProperty("--ak-aspect", String(16 / 9)); g.stage.querySelectorAll(HIDE).forEach((e) => (e.style.visibility = "")); c.fit(); }
  g.closePanel();
  const n = startAt ?? nextLevel();
  startAt = null;
  load(n >= LEVELS.length ? 0 : n);
};
g.touchButtons([
  { code: "ArrowLeft", label: "◀", side: "left" }, { code: "ArrowRight", label: "▶", side: "left" },
  { code: "KeyR", label: "↻", side: "right", aria: "Restart" }, { code: "ArrowDown", label: "▼", side: "right", aria: "Slide" }, { code: "Space", label: "Jump", side: "right" },
]);
g.onTopic = () => { if (W && W.doors.length && s.doors.every((d) => d === 0)) s.ok = newProblems(); };
addEventListener("keydown", (e) => { if (mode === "done" && e.code === "KeyR" && !e.repeat) { wantRetry = true; g._levelGo?.(); } });

// ---------- panels ----------
const medalDot = (m) => (m >= 0 && m < 3 ? `<i class="rd-medal" style="background:${MEDAL[m]}"></i>` : `<i class="rd-medal rd-none"></i>`);
function showLevels() {
  const un = Math.min(nextLevel(), LEVELS.length - 1);
  const golds = LEVELS.filter((_, i) => medalOf(i, times[i]) === 0).length;
  const cells = LEVELS.map((d, i) => {
    const t = times[i];
    return `<button class="rd-lv" data-lv="${i}" title="${d.n}" ${i > un ? "disabled" : ""}><b>${i + 1}</b><em>${medalDot(medalOf(i, t))}${t != null ? fmt(t) : i > un ? "" : "New"}</em></button>`;
  }).join("");
  const el = g.panel(`<h2>Levels</h2><div class="rd-grid">${cells}</div>
    <p class="ak-line">${Object.keys(times).length} of ${LEVELS.length} done. ${golds} gold.</p>
    <button class="ak-btn ak-ghost" data-back="1">Back</button>`, "ak-wide");
  el.onclick = (e) => {
    e.stopPropagation();
    const b = e.target.closest("[data-lv]");
    if (b && !b.disabled) { sfx.play("click"); startAt = Number(b.dataset.lv); g.start(); }
    else if (e.target.closest("[data-back]")) { sfx.play("click"); g.menu(); }
  };
}
function showLooks() {
  const btn = (u, kind) => {
    const open = g.unlocked(u.id) || u.need === 0, on = look[kind] === u.id;
    return `<button class="rd-look ${on ? "on" : ""}" data-kind="${kind}" data-id="${u.id}" ${open ? "" : "disabled"}>${u.col ? `<i style="background:${u.col}"></i>` : ""}${u.name}${open ? "" : ` (${u.need} xp)`}</button>`;
  };
  const el = g.panel(`<h2>Your look</h2><div class="rd-looks">${HOODS.map((u) => btn(u, "hood")).join("")}</div>
    <div class="rd-looks">${TRAILS.map((u) => btn(u, "trail")).join("")}</div>
    <p class="ak-line">You have ${g.xp} xp. Finish levels and win medals to earn more.</p>
    <button class="ak-btn ak-ghost" data-back="1">Back</button>`, "ak-wide");
  el.onclick = (e) => {
    e.stopPropagation();
    const b = e.target.closest("[data-id]");
    if (b && !b.disabled) { sfx.play("click"); look[b.dataset.kind] = b.dataset.id; g.save("look", look); hue = hoodCol(); showLooks(); g.redraw?.(); }
    else if (e.target.closest("[data-back]")) { sfx.play("click"); g.menu(); }
  };
}

function finish() {
  const time = s.time / 60, medal = medalOf(cur, time), prev = times[cur], par = LEVELS[cur].par;
  const isBest = prev == null || time < prev;
  mode = "done";
  if (verifying) return;
  mode = "cheer"; cheerT = 0;   // a short burst at the exit first, then the result strip
  if (isBest) {
    times[cur] = Math.round(time * 1000) / 1000; g.save("times", times);
    if (!bot) g.save("ghost" + cur, rec);
  }
  g.addXp(10 + [20, 12, 6, 0][medal]);
  const lines = [`${fmt(time)} s${isBest && prev != null ? ", new best" : ""}`];
  if (medal === 0) lines.push("R to run it again");
  else if (W.doors.length && s.doors.some((d) => d !== 1)) lines.push(`Gold is ${fmt(par[0])} s. Take the door.`);
  else lines.push(`${MEDAL_NAME[medal - 1]} is ${fmt(par[medal - 1])} s. R to retry.`);
  result = { time, medal, lines, isBest: isBest && prev != null };
  // the medal pops out of the exit
  const gx = W.goal.col * T + 15, gy = W.goal.row * T - 48;
  g.shake(4, 0.2);
  if (medal < 3) {
    fx.burst(gx, gy - 100, { n: 14, colors: [MEDAL[medal], MEDAL_HI[medal], "#fff"], speed: 260, life: 0.6, gravity: 500, size: 4, shape: "star" });
    fx.ring(gx, gy - 100, { color: MEDAL_HI[medal], radius: 56, life: 0.4, width: 6 });
  }
}
function showStrip() {
  const { medal, lines } = result;
  mode = "done";
  const last = cur === LEVELS.length - 1;
  g.levelDone({ title: `${cur + 1}. ${LEVELS[cur].n}${medal < 3 ? ": " + MEDAL_NAME[medal] : ""}`, stars: 3 - medal, lines, auto: 1, prompt: last ? "Finish" : "Next" }).then(() => {
    if (wantRetry) return load(cur);
    if (!last) return load(cur + 1);
    if (nextLevel() < LEVELS.length) return load(nextLevel());   // jumped here from the level list: go back to the first open level
    const counts = [0, 0, 0];
    let tot = 0;
    LEVELS.forEach((_, i) => { const m = medalOf(i, times[i]); if (m >= 0 && m < 3) counts[m]++; tot += times[i] || 0; });
    startAt = 0;
    g.over({ title: "All 40 roofs clear", score: Math.round(tot * 100) / 100, higherIsBetter: false, won: true, lines: [`Gold ${counts[0]}, silver ${counts[1]}, bronze ${counts[2]}`], again: "Go back for more gold" });
  });
}

// ---------- update ----------
const DUST = () => TH.dust;
function juice(dt) {
  squash = damp(squash, 0, 14, dt);
  for (let i = 0; i < doorAnim.length; i++) doorAnim[i] = damp(doorAnim[i], s.doors[i] === 1 ? 1 : 0, 16, dt);
  W.pads.forEach((pad, i) => { if (s.doors[pad.door] !== 0) padPop[i] = Math.min(1, padPop[i] + dt * 5); });
  for (let i = 0; i < springT.length; i++) springT[i] += dt;
  for (let i = 0; i < flagT.length; i++) flagT[i] += dt;
  for (let i = 0; i < 3; i++) medalLost[i] += dt;
  fx.update(dt);
}
function update(dt) {
  if (mode === "done") return;
  if (g.keys.pressed("KeyR")) { load(cur, fixedOk); sfx.play("whoosh"); return; }
  if (mode === "cheer") {
    cheerT += dt;
    juice(dt);
    for (const t of trail) t.t += dt;
    while (trail.length && trail[0].t > 0.3) trail.shift();
    if (cheerT >= CHEER) showStrip();
    return;
  }
  const was = s.p, wasVy = was.vy, wasDive = was.dive;
  if (bot) {
    const ch = bot.acts[Math.floor(bot.i / 4)];
    bot.i++;
    if (ch == null) bot = null;
    else { const a = parseInt(ch, 12); inp.dir = [1, 0, -1][a >> 2]; inp.jump = !!(a & 2); inp.down = !!(a & 1); }
  }
  if (!bot) {
    inp.dir = g.keys.axis(["ArrowLeft", "KeyA"], ["ArrowRight", "KeyD"]);
    inp.jump = g.keys.down("ArrowUp", "KeyW", "Space", "KeyZ");
    inp.down = g.keys.down("ArrowDown", "KeyS");
  }
  step(W, s, inp);
  if (s.started) fresh = false;
  const p = s.p, ev = s.ev, cx = p.x + p.w / 2, fy = p.y + p.h;
  if (!verifying) {
    if (ev & EV.JUMP) { sfx.play("jump"); squash = -0.34; fx.burst(cx, fy, { n: 5, color: DUST(), speed: 90, angle: -Math.PI / 2, spread: 2.4, life: 0.35, gravity: 200, size: 4 }); }
    if (ev & EV.SLIDEJUMP) { sfx.tone(520, 0.12, { slide: 1040, type: "square", vol: 0.22 }); fx.ring(cx, fy - 6, { color: SUN, radius: 34, life: 0.28, width: 5 }); fx.burst(cx, fy, { n: 8, color: SUN, speed: 190, angle: Math.PI, spread: 1.2, life: 0.35, gravity: 0, size: 3, shape: "spark" }); }
    if (ev & EV.WALLJUMP) { sfx.play("jump"); squash = -0.3; fx.burst(cx + p.wallDir * 10, p.y + 18, { n: 6, color: DUST(), speed: 120, angle: p.wallDir > 0 ? Math.PI : 0, spread: 1.6, life: 0.3, gravity: 200, size: 4 }); }
    if (ev & EV.LAND) {
      const hard = wasVy > 640 || wasDive, n = hard ? 6 : 3, sp = hard ? 170 : 110;
      sfx.play("land"); sfx.tone(90, 0.09, { type: "sine", vol: 0.35, slide: 50 }); squash = hard ? 0.46 : 0.36;
      fx.burst(cx - 8, fy - 2, { n, color: DUST(), speed: sp, angle: Math.PI + 0.25, spread: 0.7, life: 0.34, gravity: -40, size: hard ? 5.5 : 4.5, drag: 3 });
      fx.burst(cx + 8, fy - 2, { n, color: DUST(), speed: sp, angle: -0.25, spread: 0.7, life: 0.34, gravity: -40, size: hard ? 5.5 : 4.5, drag: 3 });
      if (wasDive) { g.shake(4, 0.14); fx.ring(cx, fy - 4, { color: "#fff", radius: 40, life: 0.25, width: 5 }); }
      else if (hard) g.shake(2, 0.1);
    }
    if (ev & EV.SLIDE) sfx.play("whoosh");
    if (ev & EV.DIVE) { sfx.tone(700, 0.14, { slide: 240, type: "sawtooth", vol: 0.2 }); fx.ring(cx, p.y, { color: "#fff", radius: 26, life: 0.22, width: 4 }); }
    if (ev & EV.BONK) fx.burst(cx + p.face * 10, p.y + 14, { n: 4, color: DUST(), speed: 90, life: 0.25, gravity: 300, size: 3 });
    if (ev & ZEV.SPRING) {
      sfx.play("bounce"); squash = -0.5; g.hitstop(0.05); g.shake(3, 0.12);
      let bi = 0, bd = 1e9;
      W.springs.forEach((sp, i) => { const d = Math.abs(sp.col * T + 15 - cx); if (d < bd) { bd = d; bi = i; } });
      springT[bi] = 0;
      fx.ring(cx, fy, { color: SUN, radius: 44, life: 0.3, width: 6 });
      fx.burst(cx, fy, { n: 10, color: SUN, speed: 220, angle: -Math.PI / 2, spread: 1.4, life: 0.4, gravity: 500, size: 3, shape: "square" });
    }
    if (ev & ZEV.BOOST) { sfx.tone(330, 0.16, { slide: 990, type: "triangle", vol: 0.3 }); fx.burst(cx, fy - 8, { n: 8, color: SUN, speed: 260, angle: Math.PI, spread: 0.6, life: 0.3, gravity: 0, size: 3, shape: "spark" }); }
    if (ev & ZEV.CRACK) { sfx.tone(180, 0.05, { type: "square", vol: 0.12 }); fx.burst(cx, fy + 2, { n: 3, color: MAT.crumbHi, speed: 60, angle: Math.PI / 2, spread: 2, life: 0.35, gravity: 500, size: 2.5, shape: "square" }); }
    if (ev & ZEV.CRUMBLE) { const b = W.boxes[W.crBase + s.fell]; sfx.noise(0.12, { freq: 900, vol: 0.2 }); fx.burst(b.x + 15, b.y + 7, { n: 7, colors: [MAT.crumb, MAT.crumbHi, TH.line], speed: 110, life: 0.55, gravity: 900, size: 4, shape: "square" }); fx.burst(b.x + 15, b.y + 7, { n: 3, color: DUST(), speed: 50, life: 0.4, gravity: -30, size: 5, drag: 3 }); }
    if (ev & ZEV.FLAG) { sfx.play("coin"); flagT[s.cp] = 0; const f = W.flags[s.cp]; fx.ring(f.col * T + 9, f.row * T - 44, { color: SUN, radius: 46, life: 0.35, width: 5 }); fx.burst(cx, fy - 44, { n: 12, colors: [SUN, "#fff"], speed: 180, life: 0.5, gravity: 300, size: 3.5, shape: "star" }); }
    if (ev & ZEV.PAD_OK) { sfx.play("correct"); g.hitstop(0.04); fx.ring(s.hit.cx, s.hit.cy, { color: MINT, radius: 60, life: 0.35, width: 7 }); fx.burst(s.hit.cx, s.hit.cy, { n: 16, color: MINT, speed: 240, life: 0.5, gravity: 300, size: 4, shape: "star" }); fx.text(s.hit.cx, s.hit.cy - 30, "Door open", { color: MINT, size: 22, outline: "#fff" }); }
    if (ev & ZEV.PAD_BAD) { sfx.play("wrong"); g.shake(5, 0.18); fx.burst(s.hit.cx, s.hit.cy, { n: 10, color: "#9aa5bd", speed: 170, life: 0.4, gravity: 500, size: 4, shape: "square" }); fx.text(s.hit.cx, s.hit.cy - 30, "Locked", { color: "#6b7691", size: 20, outline: "#fff" }); }
    if (ev & ZEV.DIE) {
      const my = p.y + p.h / 2;
      sfx.play("hit"); g.shake(8, 0.2);
      fx.ring(cx, my, { color: HAZ, radius: 54, life: 0.25, width: 6 });
      fx.ring(cx, my, { color: "#fff", radius: 28, life: 0.18, width: 4 });
      fx.burst(cx, my, { n: 9, color: "#fff", speed: 170, life: 0.4, gravity: -60, size: 7, drag: 4 });   // the poof
      fx.burst(cx, my, { n: 12, colors: [hue, hue, SUN, SKIN], speed: 300, life: 0.5, gravity: 700, size: 4.5, shape: "square" });
    }
    if (ev & ZEV.RESPAWN) { const ct = camTarget(); cam.x = ct.x; cam.y = ct.y; trail.length = 0; resetScarf(); sfx.play("pop"); squash = -0.3; fx.ring(s.p.x + 10, s.p.y + 16, { color: "#fff", radius: 34, life: 0.25, width: 4 }); }
    if (p.slide && p.ground && (s.time & 3) === 0) fx.burst(cx - p.face * 12, fy, { n: 1, color: DUST(), speed: 50, angle: -Math.PI / 2, spread: 1, life: 0.3, gravity: 0, size: 4 });
    if (p.onWall && (s.time & 3) === 0) fx.burst(cx + p.onWall * 10, p.y + 6, { n: 1, color: DUST(), speed: 30, life: 0.3, gravity: -100, size: 3 });
  }
  if (ev & ZEV.RESET) { rec = []; fresh = true; if (!verifying) s.ok = newProblems(); padPop = W.pads.map(() => 0); }
  if (ev & ZEV.GOAL) {
    if (!verifying) { fx.ring(cx, p.y + 10, { color: PORTAL, radius: 90, life: 0.5, width: 8 }); fx.ring(cx, p.y + 10, { color: "#fff", radius: 44, life: 0.3, width: 5 }); fx.burst(cx, p.y + 10, { n: 26, colors: [PORTAL, "#fff", SUN], speed: 320, life: 0.7, gravity: 200, size: 4, shape: "star" }); }
    finish();
    return;
  }
  if (verifying) return;

  // best-run ghost: one sample every 2 frames
  if (s.started && !s.dead && (s.time & 1) === 0) rec.push(Math.round(p.x), Math.round(p.y), p.h < CFG.h ? 1 : 0);

  // juice timers
  if (p.ground && Math.abs(p.vx) > 30) runPhase += Math.abs(p.vx) * dt * 0.062;
  // a medal time just ran out: its chip in the clock drops
  const mNow = Math.min(3, medalOf(cur, Math.max(s.time / 60, 0.001)));
  if (mNow > medalWas && s.started) for (let i = medalWas; i < mNow; i++) medalLost[i] = 0;
  medalWas = mNow;
  const tk = trailId(), fast = Math.abs(p.vx) > CFG.run * 1.12 || p.dive || p.slide;
  if (!s.dead && (tk === "ribbon" || tk === "comet" ? Math.hypot(p.vx, p.vy) > 140 : fast) && (s.time & 1) === 0) {
    trail.push({ x: cx, y: p.y + p.h / 2, h: p.h, t: 0 });
    if (trail.length > 16) trail.shift();
    if (tk === "sparks") fx.burst(cx - p.face * 8, p.y + p.h / 2 + rand(-8, 8), { n: 1, colors: [SUN, "#fff"], speed: 60, life: 0.4, gravity: 200, size: 3, shape: "star" });
  }
  const tl = trailId() === "ribbon" || trailId() === "comet" ? 0.3 : 0.2;
  for (const t of trail) t.t += dt;
  while (trail.length && trail[0].t > tl) trail.shift();
  // scarf: a little chain that follows the neck
  if (!s.dead) {
    const n = neck(p);
    scarf[0].x = n.x; scarf[0].y = n.y;
    for (let i = 1; i < scarf.length; i++) {
      const q = scarf[i], a = scarf[i - 1];
      q.y += (26 + Math.sin(g.time * 9 + i) * 22) * dt;
      q.x -= p.face * 14 * dt;
      const dx = q.x - a.x, dy = q.y - a.y, d = Math.hypot(dx, dy) || 1, L = 4.6;
      if (d > L) { q.x = a.x + (dx / d) * L; q.y = a.y + (dy / d) * L; }
      if (p.ground && q.y > p.y + p.h - 2.5) q.y = p.y + p.h - 2.5;   // it rests on the roof, never in it
    }
  }
  juice(dt);
  if (!s.dead) {
    const ct = camTarget();
    cam.x = damp(cam.x, ct.x, 7, dt);
    cam.y = damp(cam.y, ct.y, p.ground ? 6 : 3.2, dt);
    if (p.y - cam.y < 90) cam.y = damp(cam.y, p.y - 90, 12, dt);
    if (p.y + p.h - cam.y > VH - 90) cam.y = damp(cam.y, p.y + p.h - VH + 90, 14, dt);
  }
}

// ---------- render ----------
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(str, x, y, size, col = INK, align = "center", weight = 900) {
  ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.fillStyle = col;
  ctx.fillText(str, x, y);
}
/** White words with a navy edge: readable on every sky, from dawn to night. */
function otext(str, x, y, size, align = "center", fill = "#fff", edge = OUT) {
  ctx.font = `900 ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(3, size * 0.24); ctx.strokeStyle = edge; ctx.strokeText(str, x, y);
  ctx.fillStyle = fill; ctx.fillText(str, x, y);
}
// soft glows are baked once per color and stamped, so nothing blurs per frame
const glows = new Map();
function glow(rgb, x, y, rx, ry, a) {
  let cv = glows.get(rgb);
  if (!cv) {
    cv = document.createElement("canvas"); cv.width = cv.height = 128;
    const q = cv.getContext("2d"), gr = q.createRadialGradient(64, 64, 2, 64, 64, 64);
    gr.addColorStop(0, `rgba(${rgb},0.9)`); gr.addColorStop(0.3, `rgba(${rgb},0.42)`); gr.addColorStop(0.65, `rgba(${rgb},0.12)`); gr.addColorStop(1, `rgba(${rgb},0)`);
    q.fillStyle = gr; q.fillRect(0, 0, 128, 128);
    glows.set(rgb, cv);
  }
  ctx.globalAlpha = Math.max(0, Math.min(1, a));
  ctx.drawImage(cv, x - rx, y - ry, rx * 2, ry * 2);
  ctx.globalAlpha = 1;
}

function billboard(str, cx, cy, size, state) {
  ctx.font = `900 ${size}px ${FONT}`;
  const w = Math.max(84, ctx.measureText(str).width + 32), h = size + 22;
  ctx.fillStyle = "rgba(23,37,84,0.3)"; rr(cx - w / 2 + 1, cy - h / 2 + 4, w, h, 10); ctx.fill();
  ctx.fillStyle = state === 1 ? "#d5f7e8" : state === 2 ? "#dfe4ee" : "#fff";
  rr(cx - w / 2, cy - h / 2, w, h, 10); ctx.fill();
  ctx.strokeStyle = state === 1 ? "#178a64" : OUT; ctx.lineWidth = 2.5; ctx.stroke();
  text(str, cx, cy + 1, size, state === 2 ? "#8a93a8" : INK);
  return w;
}

function drawThings() {
  const time = g.time, vis = (x) => x > cam.x - 400 && x < cam.x + VW + 400;
  ctx.lineJoin = "round";
  // hints: one short line painted on the sky, gone once the level is beaten
  if (times[cur] == null && !posterOn && g.state !== "menu") for (const sg of W.signs) {
    ctx.font = `900 24px ${FONT}`;
    const tw = ctx.measureText(sg.text).width, x = Math.max(sg.col * T + 15, 50 + tw / 2);
    if (!vis(x)) continue;
    // a door's problem card hangs at the same height: the hint then sits under it
    const crowded = W.doors.some((d) => Math.abs(d.zone * T + 45 - x) < tw / 2 + 90);
    const y = sg.row * T - (crowded ? 96 : 124);
    otext(sg.text, x, y, 24);
    ctx.fillStyle = OUT; rr(x - 25, y + 19, 50, 7, 3.5); ctx.fill();
    ctx.fillStyle = SUN; rr(x - 23, y + 20.5, 46, 4, 2); ctx.fill();
  }
  // boost strips: lit arrows racing along the roof
  for (const b of W.boosts) {
    const X = b.col * T, Y = b.row * T;
    if (!vis(X)) continue;
    const k = (time * 2.2 + b.col * 0.33) % 1;
    glow(SUN_G, X + 15, Y + 2, 34, 22, 0.42 + 0.14 * Math.sin(time * 7 + b.col));
    ctx.fillStyle = SUN; ctx.fillRect(X, Y, T + 0.5, 7);
    ctx.fillStyle = "#fff3bf"; ctx.fillRect(X, Y, T + 0.5, 2.2);
    ctx.fillStyle = SUN_D; ctx.fillRect(X, Y + 7, T + 0.5, 1.6);
    ctx.lineCap = "round";
    for (let j = 0; j < 2; j++) {
      const ax = X + ((k + j * 0.5) % 1) * T;
      ctx.strokeStyle = OUT; ctx.lineWidth = 6.4;
      ctx.beginPath(); ctx.moveTo(ax - 4, Y - 22); ctx.lineTo(ax + 4, Y - 15); ctx.lineTo(ax - 4, Y - 8); ctx.stroke();
      ctx.strokeStyle = SUN; ctx.lineWidth = 3.4; ctx.stroke();
    }
  }
  // spikes: the one alert color, with a slow red breath so they never read as scenery
  if (spikeRuns.length) {
    let any = false;
    for (const r of spikeRuns) {
      const X = r.x * T, w = r.n * T;
      r.on = X + w > cam.x - 60 && X < cam.x + VW + 60;
      if (!r.on) continue;
      any = true;
      const Y = r.y * T, pulse = 0.5 + 0.5 * Math.sin(time * 4.2 + r.x * 0.7);
      glow(HAZ_G, X + w / 2, r.v === 2 ? Y + T - 5 : Y + 5, w / 2 + 24, 30, 0.3 + 0.22 * pulse);
    }
    if (any) {
      ctx.fillStyle = HAZ; ctx.strokeStyle = HAZ_D; ctx.lineWidth = 1.6; ctx.lineJoin = "round";
      ctx.beginPath();
      for (const r of spikeRuns) {
        if (!r.on) continue;
        const Y = r.y * T;
        for (let k = 0; k < r.n * 3; k++) {
          const bx = r.x * T + k * 10;
          if (r.v === 2) { ctx.moveTo(bx + 0.5, Y + T); ctx.lineTo(bx + 5, Y + 11); ctx.lineTo(bx + 9.5, Y + T); }
          else { ctx.moveTo(bx + 0.5, Y); ctx.lineTo(bx + 5, Y + T - 11); ctx.lineTo(bx + 9.5, Y); }
          ctx.closePath();
        }
      }
      ctx.fill(); ctx.stroke();
      // the sunny side of every spike
      ctx.fillStyle = HAZ_L; ctx.beginPath();
      for (const r of spikeRuns) {
        if (!r.on) continue;
        const Y = r.y * T;
        for (let k = 0; k < r.n * 3; k++) {
          const bx = r.x * T + k * 10;
          if (r.v === 2) { ctx.moveTo(bx + 5.2, Y + 13.5); ctx.lineTo(bx + 8.2, Y + T - 1); ctx.lineTo(bx + 5.8, Y + T - 1); }
          else { ctx.moveTo(bx + 5.2, Y + T - 13.5); ctx.lineTo(bx + 8.2, Y + 1); ctx.lineTo(bx + 5.8, Y + 1); }
          ctx.closePath();
        }
      }
      ctx.fill();
      // a glint that runs along the tips
      ctx.fillStyle = "#fff";
      for (const r of spikeRuns) {
        if (!r.on) continue;
        const n = r.n * 3, k = Math.floor(time * 9 + r.x * 3) % (n + 8);
        if (k >= n) continue;
        const tx = r.x * T + k * 10 + 5, ty = r.v === 2 ? r.y * T + 12 : r.y * T + T - 12;
        ctx.beginPath(); ctx.moveTo(tx, ty - 4); ctx.lineTo(tx + 1.5, ty); ctx.lineTo(tx, ty + 4); ctx.lineTo(tx - 1.5, ty); ctx.closePath(); ctx.fill();
        ctx.fillRect(tx - 4, ty - 0.6, 8, 1.2);
      }
    }
  }
  // moving platforms with their track
  for (let i = 0; i < W.movers.length; i++) {
    const m = W.movers[i], b = W.boxes[i];
    if (!vis(b.x)) continue;
    ctx.strokeStyle = MAT.track; ctx.lineWidth = 2.5; ctx.setLineDash([2, 9]); ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(m.x0 + 45, m.y0 + 8); ctx.lineTo(m.x1 + 45, m.y1 + 8); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = MAT.track; ctx.beginPath(); ctx.arc(m.x0 + 45, m.y0 + 8, 3.5, 0, 7); ctx.arc(m.x1 + 45, m.y1 + 8, 3.5, 0, 7); ctx.fill();
    const hum = 0.5 + 0.5 * Math.sin(time * 6 + i * 2);
    glow(SUN_G, b.x + 16, b.y + b.h + 3, 22, 13, 0.4 + 0.25 * hum); glow(SUN_G, b.x + b.w - 16, b.y + b.h + 3, 22, 13, 0.4 + 0.25 * (1 - hum));
    ctx.fillStyle = MAT.mover; rr(b.x, b.y, b.w, b.h, 5); ctx.fill();
    ctx.fillStyle = rgba(TH.deep, 0.35); rr(b.x + 1.5, b.y + 9, b.w - 3, b.h - 10, 3); ctx.fill();
    ctx.fillStyle = TH.cap; rr(b.x + 1.5, b.y + 1.2, b.w - 3, 5.5, 3.5); ctx.fill();
    ctx.fillStyle = TH.capHi; rr(b.x + 3.5, b.y + 1.6, b.w - 7, 2, 1); ctx.fill();
    ctx.strokeStyle = TH.line; ctx.lineWidth = 2.2; rr(b.x, b.y, b.w, b.h, 5); ctx.stroke();
    ctx.fillStyle = SUN; ctx.strokeStyle = TH.line; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(b.x + 14, b.y + 11, 2.8, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(b.x + b.w - 14, b.y + 11, 2.8, 0, 7); ctx.fill(); ctx.stroke();
  }
  // crumbling tiles
  W.crumbs.forEach((k, i) => {
    const st = s.cr[i];
    if (st < 0 || !vis(k.col * T)) return;
    const jx = st > 0 ? Math.sin(st * 2.3) * 1.6 : 0, jy = st > 0 ? st * 0.12 : 0, X = k.col * T + jx, Y = k.row * T + jy;
    ctx.globalAlpha = st > 0 ? 0.82 : 1;
    ctx.fillStyle = st > 0 && (st & 4) ? MAT.crumbHi : MAT.crumb; rr(X + 1, Y, T - 2, 13, 3); ctx.fill();
    ctx.fillStyle = MAT.crumbHi; rr(X + 3, Y + 1.4, T - 6, 2.4, 1.2); ctx.fill();
    ctx.strokeStyle = TH.line; ctx.lineWidth = 1.7; ctx.setLineDash([5, 3]); rr(X + 1, Y, T - 2, 13, 3); ctx.stroke(); ctx.setLineDash([]);
    ctx.lineWidth = 1.4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(X + 9, Y + 2); ctx.lineTo(X + 13, Y + 7); ctx.lineTo(X + 10, Y + 11); ctx.moveTo(X + 20, Y + 2); ctx.lineTo(X + 18, Y + 6);
    if (st > 0) { ctx.moveTo(X + 18, Y + 6); ctx.lineTo(X + 22, Y + 11); ctx.moveTo(X + 13, Y + 7); ctx.lineTo(X + 17, Y + 9); }
    ctx.stroke();
    ctx.globalAlpha = 1;
  });
  // springs
  W.springs.forEach((sp, i) => {
    const x = sp.col * T, y = sp.row * T, k = springT[i], up = k < 0.3 ? Math.sin((k / 0.3) * Math.PI) * 10 : 0;
    if (!vis(x)) return;
    const bob = Math.sin(time * 5 + i * 1.3);
    glow(SUN_G, x + 15, y - 11 - up, 30, 20, 0.5 + 0.16 * bob);
    ctx.strokeStyle = OUT; ctx.lineWidth = 2.4; ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x + 9, y - 1); ctx.lineTo(x + 21, y - 3.5 - up * 0.3); ctx.lineTo(x + 9, y - 6 - up * 0.6); ctx.lineTo(x + 21, y - 9 - up); ctx.stroke();
    ctx.fillStyle = SUN; rr(x + 2, y - 14.5 - up, T - 4, 6.5, 3.2); ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#fff6cf"; rr(x + 5, y - 13.4 - up, T - 10, 1.8, 0.9); ctx.fill();
    // a small arrow that says up
    const ay = y - 27 - up - (bob + 1) * 2.5;
    ctx.globalAlpha = 0.55 + 0.4 * (bob + 1) / 2;
    ctx.strokeStyle = OUT; ctx.lineWidth = 5.6; ctx.beginPath(); ctx.moveTo(x + 9.5, ay + 5); ctx.lineTo(x + 15, ay); ctx.lineTo(x + 20.5, ay + 5); ctx.stroke();
    ctx.strokeStyle = SUN; ctx.lineWidth = 2.8; ctx.stroke();
    ctx.globalAlpha = 1;
  });
  // checkpoint flags
  W.flags.forEach((f, i) => {
    const x = f.col * T + 9, y = f.row * T, on = s.cp >= i;
    if (!vis(x)) return;
    const pop = on && flagT[i] < 0.35 ? Math.sin((flagT[i] / 0.35) * Math.PI) * 0.35 : 0;
    if (on) glow(SUN_G, x + 10, y - 44, 40, 34, 0.5 + 0.12 * Math.sin(time * 5));
    ctx.fillStyle = OUT; rr(x - 6, y - 4, 12, 4, 2); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, y - 2); ctx.lineTo(x, y - 56); ctx.stroke();
    const sp = on ? 9 : 2.6, am = on ? 3.4 : 1.6, w1 = Math.sin(time * sp) * am, w2 = Math.sin(time * sp - 1.3) * am, L = 25 * (1 + pop);
    ctx.fillStyle = on ? SUN : "#eef2fb";
    ctx.beginPath(); ctx.moveTo(x, y - 55); ctx.quadraticCurveTo(x + L * 0.5, y - 55 + w1, x + L, y - 45 + w2); ctx.quadraticCurveTo(x + L * 0.5, y - 37 + w1, x, y - 35); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 2.2; ctx.stroke();
    ctx.fillStyle = on ? "#fff6cf" : "#fff"; ctx.beginPath(); ctx.arc(x, y - 57.5, 3.2, 0, 7); ctx.fill(); ctx.lineWidth = 1.8; ctx.stroke();
  });
  // the exit: a glowing ring with a beam of light above it
  {
    const x = W.goal.col * T + 15, y = W.goal.row * T - 48;
    if (vis(x)) {
      const breath = 0.5 + 0.5 * Math.sin(time * 3.2), burst = mode !== "run" ? Math.max(0, 1 - cheerT / 0.3) : 0;
      glow(PORTAL_G, x, y - 70, 34, 120, 0.3 + 0.14 * breath);                 // beam
      glow(PORTAL_G, x, y, 74 + burst * 30, 84 + burst * 30, 0.6 + 0.2 * breath + burst * 0.3);
      glow(PORTAL_G, x, y + 44, 44, 10, 0.75);                                 // light on the roof
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(x, y, 20, 40, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#e3dcff"; ctx.beginPath(); ctx.ellipse(x, y, 15, 33, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#c9bcff"; ctx.beginPath(); ctx.ellipse(x + Math.sin(time * 2.1) * 2, y + Math.cos(time * 1.7) * 3, 9 + breath * 2, 23 + breath * 3, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(x - Math.sin(time * 2.1) * 2, y - Math.cos(time * 1.7) * 4, 3.5 + breath, 10 + breath * 3, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = PORTAL; ctx.lineWidth = 5.5; ctx.beginPath(); ctx.ellipse(x, y, 20, 40, 0, 0, 7); ctx.stroke();
      ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(x, y, 23.4, 43.4, 0, 0, 7); ctx.stroke();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.setLineDash([7, 15]); ctx.lineDashOffset = -time * 40; ctx.lineCap = "round";
      ctx.beginPath(); ctx.ellipse(x, y, 20, 40, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0;
      for (let k = 0; k < 5; k++) {
        const a = time * 2.4 + k * 1.257, px = x + Math.cos(a) * 31, py = y + Math.sin(a) * 53;
        ctx.fillStyle = k % 2 ? "#fff" : PORTAL; ctx.beginPath(); ctx.arc(px, py, 3.3, 0, 7); ctx.fill();
        ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; ctx.stroke();
      }
      // motes rising in the beam
      ctx.fillStyle = "#fff";
      for (let k = 0; k < 5; k++) {
        const u = (time * 0.45 + k * 0.2) % 1;
        ctx.globalAlpha = Math.sin(u * Math.PI) * 0.9;
        ctx.beginPath(); ctx.arc(x + Math.sin(k * 2.4 + time * 1.5) * 12, y - 46 - u * 90, 1.4 + (k % 2), 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // the finish: the medal pops out of the light with the time under it
      if (result && mode !== "run") {
        const k = Math.min(1, cheerT / 0.3), sc = Math.min(1, k * 1.5) * (1 + 0.32 * Math.sin(k * Math.PI)), m = result.medal;
        if (m < 3) {
          glow(m === 0 ? SUN_G : WHITE_G, x, y - 100, 46 * sc, 46 * sc, 0.8);
          medalCoin(x, y - 100, 16 * sc, m);
          ctx.fillStyle = "#fff"; ctx.beginPath();
          for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, rad = (q % 2 ? 3.4 : 8) * sc; ctx.lineTo(x + Math.cos(a) * rad, y - 100 + Math.sin(a) * rad); }
          ctx.closePath(); ctx.fill();
        }
        otext(fmt(result.time), x, y - (m < 3 ? 66 : 80), 22 * Math.min(1, 0.5 + k));
      }
    }
  }
  // shortcut doors: the problem painted above the door and at the start of the pads
  W.doors.forEach((d, i) => {
    const x = d.col * T, y = d.row * T, st = s.doors[i], open = doorAnim[i], q = probs[i];
    if (!q) return;
    if (st === 0) glow(SUN_G, x + 15, y + 30, 44, 54, 0.42 + 0.16 * Math.sin(time * 4));
    else if (st === 1) glow(MINT_G, x + 15, y + 30, 44, 54, 0.5);
    ctx.save();
    ctx.beginPath(); ctx.rect(x - 4, y, T + 8, 2 * T); ctx.clip();
    const yy = y - open * 58;
    ctx.fillStyle = st === 2 ? "#b9c2d6" : SUN; rr(x + 4, yy + 1, T - 8, 2 * T - 2, 5); ctx.fill();
    ctx.fillStyle = st === 2 ? "#d3d9e6" : "#ffe38a"; rr(x + 7, yy + 4.5, T - 14, 22, 3); ctx.fill(); rr(x + 7, yy + 32, T - 14, 23, 3); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.fillRect(x + T - 9, yy + 5, 2, 2 * T - 10);
    ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; rr(x + 4, yy + 1, T - 8, 2 * T - 2, 5); ctx.stroke();
    ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(x + 15, yy + 27, 4.2, 0, 7); ctx.fill(); ctx.fillRect(x + 13.4, yy + 28, 3.2, 10);
    ctx.restore();
    billboard(q.text, x + 15, y - 44, 22, st);
    const zx = d.zone * T + 45, zy = (d.row + 2) * T - 150;
    ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.setLineDash([3, 5]); ctx.lineCap = "butt";
    ctx.beginPath(); ctx.moveTo(zx - 26, zy - 20); ctx.lineTo(zx - 26, zy - 70); ctx.moveTo(zx + 26, zy - 20); ctx.lineTo(zx + 26, zy - 70); ctx.stroke(); ctx.setLineDash([]);
    billboard(q.text, zx, zy, 28, st);
  });
  // answer pads: big numbers on glowing lanterns
  W.pads.forEach((pad, i) => {
    const st = s.doors[pad.door], pop = padPop[i], right = pad.k === s.ok[pad.door];
    if (!labels[pad.door] || (st !== 0 && pop >= 1 && !(st === 1 && right))) return;
    if (!vis(pad.cx)) return;
    const bob = Math.sin(time * 3 + i * 1.7) * 3, x = pad.cx, y = pad.cy + bob, won = st === 1 && right;
    const sc = st === 0 ? 1 : won ? 1 + 0.25 * Math.sin(pop * Math.PI) : 1 - pop;
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.6; ctx.setLineDash([3, 5]); ctx.lineCap = "butt";
    ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(0, -70); ctx.stroke(); ctx.setLineDash([]);
    glow(won ? MINT_G : SUN_G, 0, 0, 40, 40, 0.62 + 0.2 * Math.sin(time * 4 + i * 2));
    ctx.fillStyle = won ? MINT : "#fff"; ctx.beginPath(); ctx.arc(0, 0, 20, 0, 7); ctx.fill();
    ctx.strokeStyle = won ? "#fff" : SUN; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.arc(0, 0, 16.6, 0, 7); ctx.stroke();
    ctx.lineWidth = 2.4; ctx.strokeStyle = won ? "#178a64" : OUT; ctx.beginPath(); ctx.arc(0, 0, 20, 0, 7); ctx.stroke();
    const lab = String(labels[pad.door][pad.k]);
    text(lab, 0, 1, lab.length > 3 ? 12.5 : lab.length > 2 ? 15.5 : 21, won ? "#fff" : INK);
    ctx.restore();
  });
}

/**
 * The hero: a small rounded runner in a hoodie, drawn from a few joints so every pose shares the same parts.
 * Origin is the middle of the feet. The picture stays inside the 20 x 32 hitbox to within a few pixels.
 * o: { face, vx, vy, ground, slide, dive, wall, phase, sx, sy, col, ghost, blink, happy, t }
 */
function drawHero(x, y, o) {
  const gh = !!o.ghost, col = gh ? "#ffffff" : o.col, line = gh ? "rgba(30,58,138,0.5)" : OUT;
  const sp = Math.abs(o.vx), run = o.ground && !o.slide && sp > 30, ph = o.phase;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(o.face, 1);
  if (gh) ctx.globalAlpha = 0.5;
  let rot = 0;
  if (o.dive) rot = 0.95;
  else if (o.slide) rot = 0;
  else if (o.wall) rot = -0.05;
  else if (!o.ground) rot = clamp(sp / 2600, 0, 0.18) + clamp(o.vy / 3200, -0.1, 0.16);
  else rot = clamp(sp / 2200, 0, 0.16);
  ctx.scale(o.sx, o.sy);
  ctx.rotate(rot);
  let hip, nk, hd, f1, f2, hand, tilt = 0;
  if (o.slide) { hip = [3.5, -6.6]; nk = [-4.2, -10.2]; hd = [-8.4, -14.4]; f1 = [14.5, -0.6]; f2 = [10.5, -5.2]; hand = [-15.5, -3]; tilt = -0.3; }
  else if (o.wall) { hip = [-1, -9]; nk = [0, -17.4]; hd = [0.2, -24.4]; f1 = [5.5, -0.5]; f2 = [4, -8]; hand = [8.5, -25]; }
  else if (!o.ground) {
    const t = clamp(o.vy / 520, -1, 1);
    hip = [0, -9.5]; nk = [0.6, -17.6]; hd = [1, -24.5];
    f1 = [-7 - t * 1.2, -1 + t * 0.6]; f2 = [6.6 + t * 1.2, -4.6 - t * 1.4];
    hand = o.dive ? [5.5, -33] : [3.5 - t * 8, -15.5 - (t + 1) * 3.5];
  } else if (run) {
    const sn = Math.sin(ph), cs = Math.cos(ph), bob = Math.abs(sn) * 1.2;
    hip = [0, -9 + bob * 0.5]; nk = [0.6, -17.4 + bob]; hd = [1, -24.3 + bob];
    f1 = [sn * 7.2, -Math.max(0, cs) * 4.8]; f2 = [-sn * 7.2, -Math.max(0, -cs) * 4.8];
    hand = [1 - sn * 6.8, -11 - Math.abs(sn) * 2.2];
  } else {
    const br = Math.sin((o.t || 0) * 2.6) * 0.5;
    hip = [0, -9]; nk = [0.4, -17.4 + br]; hd = [0.6, -24.3 + br]; f1 = [-4, 0]; f2 = [4.2, 0]; hand = [-1.6, -9.4 + br];
  }
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  // legs and sneakers, far leg first
  for (let k = 0; k < 2; k++) {
    const f = k ? f1 : f2;
    ctx.strokeStyle = gh ? "#fff" : k ? OUT : "#172c70"; ctx.lineWidth = 5.4;
    ctx.beginPath(); ctx.moveTo(hip[0] + (k ? -1.4 : 1.4), hip[1]); ctx.lineTo(f[0], f[1] - 2.6); ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.strokeStyle = line; ctx.lineWidth = 1.5;
    rr(f[0] - 3.4, f[1] - 4.5, 8.4, 4.5, 2.2); ctx.fill(); ctx.stroke();
  }
  // hoodie body: one fat capsule from hip to neck
  const bx0 = hip[0], by0 = hip[1] - 3, bx1 = nk[0], by1 = nk[1] + 0.6;
  ctx.strokeStyle = line; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(bx0, by0); ctx.lineTo(bx1, by1); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = gh ? 13 : 10.8; ctx.stroke();
  // hood, with its little tip trailing behind
  const flut = gh ? 0 : Math.sin((o.t || 0) * 14) * Math.min(1.5, sp / 200);
  ctx.fillStyle = col; ctx.strokeStyle = line; ctx.lineWidth = 2.1;
  ctx.save(); ctx.translate(hd[0], hd[1]); ctx.rotate(tilt);
  ctx.beginPath(); ctx.moveTo(-6.5, -7.6); ctx.lineTo(-13.4, -8.6 + flut); ctx.lineTo(-9.8, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 10.2, 0, 7); ctx.fill(); ctx.stroke();
  if (!gh) {
    ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 7, Math.PI * 1.08, Math.PI * 1.45); ctx.stroke();
    ctx.fillStyle = SKIN; ctx.beginPath(); ctx.ellipse(3.5, 0.8, 5.6, 6.2, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(30,58,138,0.35)"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = "#f9a8d4"; ctx.beginPath(); ctx.ellipse(2.6, 4.2, 2.1, 1.3, 0, 0, 7); ctx.fill();
    if (o.happy) { ctx.strokeStyle = INK; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.arc(5.6, 0.8, 2.3, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    else if (o.blink) { ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(3.6, 0.2); ctx.lineTo(7.6, 0.2); ctx.stroke(); }
    else {
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(5.5, -0.4, 2.8, 3.5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(6.3, -0.1, 2, 0, 7); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(7, -1, 0.75, 0, 7); ctx.fill();
    }
  }
  ctx.restore();
  if (!gh) {
    // scarf knot at the neck, then the near arm
    ctx.fillStyle = SUN; ctx.strokeStyle = line; ctx.lineWidth = 1.3;
    ctx.save(); ctx.translate(nk[0], nk[1] + 0.4); ctx.rotate(tilt * 2.2); rr(-7.8, -2.5, 15.6, 5, 2.5); ctx.fill(); ctx.stroke(); ctx.restore();
    const sx0 = nk[0] - 0.8, sy0 = nk[1] + 3.6;
    ctx.strokeStyle = line; ctx.lineWidth = 6.2; ctx.beginPath(); ctx.moveTo(sx0, sy0); ctx.lineTo(hand[0], hand[1]); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 3.4; ctx.stroke();
    ctx.fillStyle = SKIN; ctx.strokeStyle = line; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(hand[0], hand[1], 2.3, 0, 7); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
function drawScarf() {
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  const n = scarf.length;
  for (let pass = 0; pass < 2; pass++) {
    ctx.strokeStyle = pass ? SUN : OUT;
    for (let i = 1; i < n; i++) {
      ctx.lineWidth = (pass ? 5.4 : 8.6) - i * 0.42;
      ctx.beginPath(); ctx.moveTo(scarf[i - 1].x, scarf[i - 1].y); ctx.lineTo(scarf[i].x, scarf[i].y); ctx.stroke();
    }
  }
  // two pale stripes near the end
  ctx.strokeStyle = "#fff3bf"; ctx.lineWidth = 2.2;
  for (const i of [n - 2, n - 4]) { ctx.beginPath(); ctx.moveTo((scarf[i].x + scarf[i - 1].x) / 2, (scarf[i].y + scarf[i - 1].y) / 2); ctx.lineTo(scarf[i].x, scarf[i].y); ctx.stroke(); }
}
function drawTrail(col) {
  const tk = trailId(), n = trail.length;
  if (!n) return;
  if (tk === "ribbon") {
    ctx.lineCap = "round"; ctx.strokeStyle = SUN;
    for (let i = 1; i < n; i++) { ctx.globalAlpha = 0.6 * (i / n); ctx.lineWidth = 2 + 10 * (i / n); ctx.beginPath(); ctx.moveTo(trail[i - 1].x, trail[i - 1].y); ctx.lineTo(trail[i].x, trail[i].y); ctx.stroke(); }
  } else if (tk === "comet") {
    for (let i = 0; i < n; i++) { ctx.globalAlpha = 0.5 * (i / n); ctx.fillStyle = i % 2 ? "#fff" : col; ctx.beginPath(); ctx.arc(trail[i].x, trail[i].y, 3 + 9 * (i / n), 0, 7); ctx.fill(); }
  } else {
    for (const t of trail) { const k = Math.max(0, 1 - t.t / 0.2); ctx.globalAlpha = 0.34 * k; ctx.fillStyle = col; rr(t.x - 9 * k - 2, t.y - t.h / 2 + (1 - k) * 4, 18 * k + 4, t.h - (1 - k) * 8, 8); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
}
/** Thin white streaks behind the hero whenever he is over running speed: slides, dives, boosts, slide-jumps. */
function drawSpeedLines(p) {
  const sp = Math.hypot(p.vx, p.dive ? p.vy : 0), k = clamp((sp - CFG.run * 1.08) / (CFG.run * 0.5), 0, 1);
  if (k <= 0.02) return;
  const ang = Math.atan2(p.dive ? p.vy : 0, p.vx), cx = p.x + p.w / 2, cy = p.y + p.h / 2, f = Math.floor(g.time * 30);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
  ctx.strokeStyle = "#fff"; ctx.lineCap = "round";
  for (let i = 0; i < 5; i++) {
    const h = hash(i * 7.3 + f * 1.7), oy = (i - 2) * (p.h / 5.2) + (h - 0.5) * 4, len = (26 + h * 46) * k, bx = -14 - h * 22;
    ctx.globalAlpha = (0.35 + 0.45 * h) * k; ctx.lineWidth = 1.6 + h * 1.6;
    ctx.beginPath(); ctx.moveTo(bx, oy); ctx.lineTo(bx - len, oy); ctx.stroke();
  }
  ctx.restore(); ctx.globalAlpha = 1;
}
function drawPlayer() {
  const p = s.p;
  // ghost of the best run
  if (ghost && s.started && mode === "run" && !posterOn) {
    const k = Math.floor(s.time / 2) * 3;
    if (k + 2 < ghost.length) {
      const low = ghost[k + 2] === 1, k0 = Math.max(0, k - 3);
      drawHero(ghost[k] + 10, ghost[k + 1] + (low ? 15 : 32), { face: ghost[k] >= ghost[k0] ? 1 : -1, vx: 200, vy: 0, ground: true, slide: low, phase: s.time * 0.3, sx: 1, sy: 1, ghost: true });
    }
  }
  if (s.dead) return;
  const cx = p.x + p.w / 2, fy = p.y + p.h;
  // at the exit he is pulled into the light
  let warp = 0, hx = cx, hy = fy;
  if (mode !== "run") {
    warp = clamp(cheerT / 0.24, 0, 1);
    if (warp >= 1) return;
    const e = warp * warp;
    hx = cx + (W.goal.col * T + 15 - cx) * e; hy = fy + (W.goal.row * T - 34 - fy) * e;
  }
  if (!warp) { drawTrail(hue); drawSpeedLines(p); }
  if (p.ground && !warp) { ctx.fillStyle = "rgba(10,16,50,0.26)"; ctx.beginPath(); ctx.ellipse(cx, fy + 1.5, p.slide ? 17 : 11, 2.8, 0, 0, 7); ctx.fill(); }
  if (!posterOn) glow(WHITE_G, hx, hy - p.h * 0.55, 30, 32, 0.3 * (1 - warp));   // a soft halo keeps him in front of any wall
  if (!warp) drawScarf();
  let sy = 1 - squash * 0.72, sx = 1 + squash * 0.5;
  if (!p.ground && !p.dive && !posterOn) { const st = clamp(Math.abs(p.vy) / 900, 0, 0.1); sy *= 1 + st; sx *= 1 - st * 0.6; }
  if (p.dive) { sy *= 1.1; sx *= 0.92; }
  if (warp) { sx *= 1 - warp; sy *= 1 - warp * 0.8; }
  drawHero(hx, hy, { face: p.face, vx: p.vx, vy: p.vy, ground: p.ground, slide: p.slide, dive: p.dive, wall: p.onWall, phase: runPhase, sx, sy, col: hue, t: g.time, happy: warp > 0, blink: !posterOn && Math.floor(g.time * 60) % 200 > 193 });
}

function medalCoin(x, y, r, i, a = 1) {
  ctx.globalAlpha = a;
  ctx.fillStyle = MEDAL[i]; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.fillStyle = MEDAL_HI[i]; ctx.beginPath(); ctx.arc(x - r * 0.18, y - r * 0.2, r * 0.56, 0, 7); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = Math.max(1.2, r * 0.2); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  ctx.globalAlpha = 1;
}
function drawHud() {
  const tm = s.time / 60, t = fmt(tm), par = LEVELS[cur].par;
  const small = c.canvas.clientWidth > 0 && c.canvas.clientWidth < 560;   // phones: bigger, and left of the kit buttons
  const HX = small ? 336 : VW / 2, hs = small ? 1.42 : 1;
  ctx.save(); ctx.translate(HX, 10); ctx.scale(hs, hs);
  // the clock
  ctx.fillStyle = "rgba(23,37,84,0.32)"; rr(-84, 4, 168, 60, 18); ctx.fill();
  ctx.fillStyle = "#fff"; rr(-84, 0, 168, 60, 18); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.fillStyle = "#eef3ff"; rr(-78, 37, 156, 18, 9); ctx.fill();
  ctx.font = `900 29px ${FONT}`; ctx.textBaseline = "middle"; ctx.fillStyle = INK; ctx.textAlign = "center";
  let x = -(t.length * 16.5) / 2 + 8.25;
  for (const ch of t) { ctx.fillText(ch, x, 21); x += 16.5; }   // fixed-width digits so the clock does not wobble
  const done = mode !== "run" && result, m = done ? result.medal : medalOf(cur, Math.max(tm, 0.001));
  for (let i = 0; i < 3; i++) {
    const cx = -50 + i * 50, lost = i < m, drop = medalLost[i] < 0.4 ? medalLost[i] / 0.4 : 1;
    let r = 5.6, a = lost ? 0.3 : 1, dy = 0;
    if (lost && drop < 1) { a = 1 - 0.7 * drop; dy = Math.sin(drop * Math.PI) * -3; r = 5.6 + Math.sin(drop * Math.PI) * 2.5; }
    if (i === m && !done && s.started) r += 0.7 + 0.7 * Math.sin(g.time * 6);
    if (done && i === m) r = 5.6 + 3.4 * Math.sin(Math.min(1, cheerT / 0.3) * Math.PI * 0.8);
    medalCoin(cx - 14, 46 + dy, r, i, a);
    ctx.globalAlpha = lost ? 0.38 : 1;
    text(par[i].toFixed(1), cx - 5.5, 46.5, 12, INK, "left", 800);
    ctx.globalAlpha = 1;
  }
  if (times[cur] != null) otext("Best " + fmt(times[cur]), 94, 21, 14, "left");
  // the next door's problem stays on screen so it can be worked out on the run
  const di = s.doors.findIndex((d, i) => d === 0 && W.doors[i].col * T > s.p.x - 60), tight = small && di >= 0;
  if (fresh) {
    otext(`${cur + 1}. ${LEVELS[cur].n}`, 0, 96, 30);
    if (!tight) otext(g.coarse || small ? "The clock starts when you move" : "The clock starts when you move. R restarts.", 0, 125, 15);
  }
  if (di >= 0 && probs[di]) {
    const q = probs[di];
    ctx.font = `900 22px ${FONT}`;
    const w = ctx.measureText(q.text).width + 92, bx = -w / 2, by = fresh ? (tight ? 116 : 144) : 72;
    ctx.fillStyle = "rgba(23,37,84,0.3)"; rr(bx, by + 4, w, 38, 19); ctx.fill();
    ctx.fillStyle = SUN; rr(bx, by, w, 38, 19); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2.4; ctx.stroke();
    text("Door", bx + 16, by + 20, 13, INK, "left", 900);
    text(q.text, bx + 58 + (w - 74) / 2, by + 20, 22, INK);
  }
  ctx.restore();
}

function drawActors() {
  drawThings();
  drawPlayer();
  fx.draw(ctx);
  ctx.globalAlpha = 1;
}
function render() {
  if (!W || dressed !== W) return;
  if (posterOn) return renderPoster();
  const sc = c.scale, dx = Math.round((cam.x + g.shakeX) * sc), dy = Math.round((cam.y + g.shakeY) * sc);
  ctx.setTransform(sc, 0, 0, sc, 0, 0);
  scene.backdrop(ctx, sc, 0, VW, dx / sc, dy / sc, g.time);
  scene.terrain(ctx, sc, dx, dy, c.canvas.width, c.canvas.height);
  ctx.setTransform(sc, 0, 0, sc, -dx, -dy);   // the world, snapped to whole device pixels like the baked roofs
  drawActors();
  ctx.setTransform(sc, 0, 0, sc, 0, 0);
  if (g.state !== "menu") drawHud();
}

// ---------- poster ----------
const POSTER = { n: "Poster", d: "r9 s2 r2 sp3 r9 E", par: [9, 9, 9] };
const PZ = 4.6;
let pFocus = { x: 0, y: 0 };
function poster() {
  posterOn = true; g.posterMode = true;
  g.stage.style.setProperty("--ak-aspect", String(innerWidth / innerHeight));
  g.stage.querySelectorAll(HIDE).forEach((e) => (e.style.visibility = "hidden"));
  W = build(POSTER); cur = 0; dress(THEMES[1], { noDecor: true });
  fixedOk = 1; s = newState(W, newProblems()); syncBoxes(W, s);
  ghost = null; fx.clear(); trail.length = 0; mode = "run"; squash = 0; hue = hoodCol(); cheerT = 0; result = null;
  springT = W.springs.map(() => 9); flagT = []; doorAnim = []; padPop = [];
  const p = s.p, fy = W.start.y + CFG.h, view = VH / PZ;
  p.x = 9.35 * T; p.y = fy - 27 - CFG.h; p.vx = 430; p.vy = -520; p.ground = false; p.face = 1; s.started = true;
  for (let i = 1; i <= 4; i++) trail.push({ x: p.x + 10 - (5 - i) * 8, y: p.y + 16 + (5 - i) * 2.6, h: 32, t: 0.2 * (1 - i / 6) });
  const n = neck(p);
  scarf.forEach((q, i) => { q.x = n.x - i * 4.3; q.y = n.y + Math.sin(i * 0.9) * 2 + i * 0.5; });
  for (let i = 0; i < 7; i++) fx.burst(8.3 * T + rand(-8, 14), fy - rand(1, 9), { n: 1, color: TH.dust, speed: 0, life: 9, gravity: 0, size: rand(1.5, 3), drag: 0 });
  for (let i = 0; i < 5; i++) fx.burst(p.x - 12 - i * 9 + rand(-3, 3), p.y + 22 + i * 3 + rand(-5, 5), { n: 1, colors: [SUN, "#fff"], speed: 0, life: 9, gravity: 0, size: rand(1.6, 3.2), shape: "star", drag: 0 });
  pFocus = { x: p.x + 10 + 0.08 * view, y: p.y + 16 - 0.06 * view };
  render();
}
function renderPoster() {
  const r = g.stage.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2), cw = Math.max(1, Math.round(r.width * dpr)), ch = Math.max(1, Math.round(r.height * dpr)), sc = ch / VH;
  if (c.canvas.width !== cw || c.canvas.height !== ch) { c.canvas.width = cw; c.canvas.height = ch; }
  ctx.setTransform(sc, 0, 0, sc, cw / 2 - (VW / 2) * sc, 0);
  scene.backdrop(ctx, sc, -600, VW + 600, 0, 0, 0, true);
  ctx.save();
  ctx.translate(VW / 2, VH * 0.5); ctx.scale(PZ, PZ); ctx.translate(-pFocus.x, -pFocus.y);
  cam.x = pFocus.x - VW / 2; cam.y = pFocus.y - VH / 2;
  const hw = 1100 / PZ, hh = VH / 2 / PZ;
  scene.paintWorld(ctx, Math.floor((pFocus.x - hw) / T) - 1, Math.floor((pFocus.x + hw) / T) + 1, Math.floor((pFocus.y - hh) / T) - 1, Math.floor((pFocus.y + hh) / T) + 1);
  drawActors();
  ctx.restore();
}

load(cur);
g.loop(update, render);

// ---------- test hooks ----------
let ROUTES = null;
const routes = async () => (ROUTES ||= (await import("./routes.js")).ROUTES);
g.debug = {
  get state() { return { level: cur + 1, mode, time: s.time / 60, x: Math.round(s.p.x), y: Math.round(s.p.y), col: Math.floor(s.p.x / T), cols: W.cols, dead: s.dead, deaths: s.deaths, doors: s.doors.slice(), ok: s.ok.slice(), cp: s.cp, done: s.done, ground: s.p.ground, slide: s.p.slide, started: s.started, xp: g.xp, times, ghost: ghost ? ghost.length / 3 : 0 }; },
  get s() { return s; }, get W() { return W; },
  /** Jump to a level (1-based). ok fixes the right pad (0..2) for every door. */
  goto(n, ok = null) { g.closePanel(); load(n - 1, ok); },
  /** Let the scripted player run this level: "short" goes through the shortcut door, "long" takes the roofs. */
  async autoplay(kind = "short", n = cur + 1) {
    const R = (await routes())[n];
    if (!R) return false;
    load(n - 1, 1);
    bot = { acts: R[kind] || R.long, i: 0 };
    return true;
  },
  /** Runs the scripted player through every level, both routes, without touching saves. Returns what failed. */
  async verifyAll() {
    const R = await routes(), bad = [], out = [];
    verifying = true;
    for (let n = 1; n <= LEVELS.length; n++) for (const kind of ["long", "short"]) {
      const acts = R[n]?.[kind];
      if (!acts) { if (kind === "long" || W.doors.length) { load(n - 1, 1); if (kind === "long" || W.doors.length) bad.push(`${n} ${kind}: no route`); } continue; }
      load(n - 1, 1);
      bot = { acts, i: 0 };
      for (let f = 0; f < acts.length * 4 + 8 && mode !== "done"; f++) update(1 / 60);
      if (mode !== "done") bad.push(`${n} ${kind}: stopped at col ${Math.floor(s.p.x / T)} of ${W.cols}`);
      else { if (kind === "short" && !s.doors.every((d) => d === 1)) bad.push(`${n} short: a door stayed shut`); out.push(`${n}${kind[0]} ${(s.time / 60).toFixed(2)}`); }
    }
    verifying = false;
    load(Math.min(nextLevel(), LEVELS.length - 1));
    return { bad, runs: out.length, times: out.join(" ") };
  },
  poster, showLevels, showLooks,
  clear() { times = {}; g.save("times", times); g.save("xp", 0); for (let i = 0; i < LEVELS.length; i++) g.save("ghost" + i, null); },
};
