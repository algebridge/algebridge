// Five a Side: small sided soccer on a scrolling park pitch. Four outfield players and a keeper each.
// Two short halves, real restarts, and a quick "fired up" problem at dead balls that never stops play.
import { createGame, createFx, math, sfx, FONT, clamp, lerp, damp, rand, choose } from "../kit/kit.js";
import { W, H, L, D, HZ, GW, GZ0, GZ1, GH, GD, AR, kz, px, py, rr, drawBackdrop, drawPitch, drawGoal, drawBall, drawPlayer } from "./art.js";

// ---------- clubs ----------
const SK = ["#f6d1b0", "#d39a6c", "#8d5b3d", "#e9b78e", "#a9714b", "#5f3d2a"];
const HS = ["crop", "mop", "pony", "bun", "curls", "spike", "band", "bald"];
const HC = ["#3b2416", "#111827", "#7c2d12", "#facc15", "#92400e", "#e2e8f0", "#b91c1c"];
const ROLES = ["GK", "DF", "ML", "MR", "FW"];
const club = (name, abbr, jersey, trim, shorts, socks, pattern, gk, skill, names, seed) => ({
  name, abbr, jersey, trim, shorts, socks, pattern, gk, skill,
  roster: names.map((n, i) => ({ name: n, role: ROLES[i], skin: SK[(seed * 3 + i * 5) % 6], hair: HC[(seed * 2 + i * 3) % 7], style: HS[(seed + i * 3) % 8] })),
});
const HOME = club("Bridge Street", "BST", "#0ea5e9", "#ffffff", "#0c4a6e", "#ffffff", "stripe", "#facc15", 0.5, ["Sam", "Hana", "Leo", "Maya", "Kofi"], 1);
const RIVALS = [
  club("Puddle Lane", "PUD", "#16a34a", "#fef9c3", "#14532d", "#fef9c3", "hoop", "#f97316", 0.05, ["Ned", "Pippa", "Arlo", "Wren", "Dot"], 2),
  club("Brick Yard", "BRK", "#b91c1c", "#fecaca", "#450a0a", "#fecaca", "sash", "#a3e635", 0.2, ["Hugo", "Tariq", "Mabel", "Finn", "Rosa"], 3),
  club("Tin Roof", "TIN", "#64748b", "#fde047", "#1e293b", "#fde047", "plain", "#f472b6", 0.34, ["Abe", "Lucia", "Omar", "Kit", "Nell"], 4),
  club("Marsh Kites", "MAR", "#7c3aed", "#ddd6fe", "#3b0764", "#ddd6fe", "half", "#fde047", 0.47, ["Yuki", "Dev", "Greta", "Sol", "Amara"], 5),
  club("Clocktower", "CLK", "#ea580c", "#1c1917", "#1c1917", "#ea580c", "stripe", "#38bdf8", 0.6, ["Rafa", "Elsie", "Jonah", "Mei", "Tobias"], 6),
  club("Harbor Lights", "HRB", "#1e3a8a", "#fbbf24", "#172554", "#fbbf24", "hoop", "#34d399", 0.74, ["Ines", "Callum", "Zara", "Emre", "Fern"], 7),
  club("Iron Gate", "IRN", "#27272a", "#f43f5e", "#09090b", "#f43f5e", "sash", "#e2e8f0", 0.88, ["Viktor", "Anya", "Dario", "Noor", "Quinn"], 8),
];
const KITS = {
  home: { jersey: "#0ea5e9", trim: "#ffffff", shorts: "#0c4a6e", socks: "#ffffff", pattern: "stripe" },
  ember: { jersey: "#f43f5e", trim: "#fff7ed", shorts: "#881337", socks: "#fff7ed", pattern: "sash" },
  lime: { jersey: "#a3e635", trim: "#14532d", shorts: "#14532d", socks: "#a3e635", pattern: "hoop" },
  ink: { jersey: "#312e81", trim: "#a5b4fc", shorts: "#1e1b4b", socks: "#a5b4fc", pattern: "half" },
};
const UNLOCKS = [
  { id: "ball_sunny", name: "Sunny ball", need: 40, kind: "ball", v: "sunny" },
  { id: "kit_ember", name: "Ember kit", need: 100, kind: "kit", v: "ember" },
  { id: "pitch_sunset", name: "Sunset pitch", need: 180, kind: "pitch", v: "sunset" },
  { id: "ball_mint", name: "Mint ball", need: 270, kind: "ball", v: "mint" },
  { id: "kit_lime", name: "Lime kit", need: 380, kind: "kit", v: "lime" },
  { id: "pitch_night", name: "Night lights", need: 500, kind: "pitch", v: "night" },
  { id: "ball_bubble", name: "Bubble ball", need: 640, kind: "ball", v: "bubble" },
  { id: "kit_ink", name: "Ink kit", need: 800, kind: "kit", v: "ink" },
];
const DIFFS = [{ name: "Easy", k: 0.08 }, { name: "Normal", k: 0.45 }, { name: "Hard", k: 0.82 }];
const KEYS1 = { l: ["ArrowLeft"], r: ["ArrowRight"], u: ["ArrowUp"], d: ["ArrowDown"], pass: ["KeyS"], shoot: ["KeyD", "Space"], chip: ["KeyA"], skill: ["KeyF"], ans: ["Digit1", "Digit2", "Digit3", "Digit4"], lab: ["1", "2", "3", "4"], n: { pass: "S", shoot: "D" } };
const KEYSA = { l: ["KeyA"], r: ["KeyD"], u: ["KeyW"], d: ["KeyS"], pass: ["KeyF"], shoot: ["KeyG"], chip: ["KeyH"], skill: ["KeyR"], ans: ["Digit1", "Digit2", "Digit3", "Digit4"], lab: ["1", "2", "3", "4"], n: { pass: "F", shoot: "G" } };
const KEYSB = { l: ["ArrowLeft"], r: ["ArrowRight"], u: ["ArrowUp"], d: ["ArrowDown"], pass: ["KeyK"], shoot: ["KeyL"], chip: ["KeyJ"], skill: ["KeyI"], ans: ["Digit7", "Digit8", "Digit9", "Digit0"], lab: ["7", "8", "9", "0"], n: { pass: "K", shoot: "L" } };

let HALF = 90, GOLD = 45;
const GRAV = 900, FIRE = 12;
const BASE = { GK: [0.03, 0], DF: [0.2, 0], ML: [0.44, -185], MR: [0.44, 185], FW: [0.66, 0] };
const MARK = { DF: "FW", FW: "DF", ML: "ML", MR: "MR" };

let G0 = null;
const key = (k) => "arcade:five-a-side:" + k;
const ld = (k, fb) => { if (G0) return G0.load(k, fb); try { const v = localStorage.getItem(key(k)); return v == null ? fb : JSON.parse(v); } catch { return fb; } };
const sv = (k, v) => { if (G0) return G0.save(k, v); try { localStorage.setItem(key(k), JSON.stringify(v)); } catch {} };
const cfg = { mode: "ladder", diff: 0, quick: 0 };
// match rules, picked in the Rules panel and saved
const RULE_DEF = { penalty: true, headers: true, fouls: true, len: 90, golden: true, banner: "normal", hints: true, skills: true };
const RULES = { ...RULE_DEF };
const loadRules = () => { Object.assign(RULES, RULE_DEF, ld("rules", {})); HALF = RULES.len; GOLD = Math.round(RULES.len / 2); };
let P = [], B = null, S = null, cam = L / 2, posterOn = false, mute = false, TEAMS = [HOME, RIVALS[0]];
const dbg = { auto: null };

const g = createGame({
  slug: "five-a-side", title: "Five a Side", tagline: "Small pitch. Quick feet. Climb the park league.",
  instant: true, prompt: "Press any key for kick-off", keepF: true, aspect: 16 / 9, bg: "#14532d",
  controls: [{ keys: "Arrows", does: "Run" }, { keys: "S", does: "Pass, switch" }, { keys: "D", does: "Shoot, tackle" }, { keys: "A", does: "Chip, cross" }, { keys: "F", does: "Quick cut" }],
  onMenu: buildMenu,
});
G0 = g;
const c = g.canvas2d(W, H), ctx = c.ctx;
const fx = createFx(260);
g.unlocks(UNLOCKS);

// ---------- small helpers ----------
const snd = (n) => { if (!mute) sfx.play(n); };
const tone = (f, d, o) => { if (!mute) sfx.tone(f, d, o); };
const noise = (d, o) => { if (!mute) sfx.noise(d, o); };
const whistle = (long) => { tone(2250, long ? 0.5 : 0.2, { type: "square", vol: 0.2 }); tone(2500, long ? 0.5 : 0.2, { type: "square", vol: 0.16 }); };
const thump = (v) => { noise(0.07, { freq: 420, vol: 0.5 }); tone(lerp(120, 190, clamp(v / 900, 0, 1)), 0.09, { type: "sine", vol: 0.5 }); };
const roar = (v = 0.5) => { noise(1.1, { freq: 900, vol: v }); noise(0.8, { freq: 1700, vol: v * 0.5 }); };
const pick = () => ({ kit: "home", ball: "classic", pitch: "park", ...ld("pick", {}) });
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const atkDir = (team) => ((team === 0) !== S.flip ? 1 : -1);
const ownX = (team) => (atkDir(team) === 1 ? 0 : L);
const goalX = (team) => L - ownX(team);
const defTeam = (side) => (atkDir(0) === 1) === (side === 0) ? 0 : 1;
const human = (team) => S.human[team];
const gkOf = (team) => P[team * 5];
const byRole = (team, role) => P.find((p) => p.team === team && p.role === role);
const inArea = (p) => Math.hypot(p.x - ownX(p.team), p.z - HZ) < AR + 4;
const scr = (x, z, y = 0) => [px(x, z, cam), py(z, y)];
function nearFoe(p) { let b = null, bd = 1e9; for (const q of P) if (q.team !== p.team && !q.gk) { const d = dist(p, q); if (d < bd) { bd = d; b = q; } } return { q: b, d: bd }; }
function segDist(a, b, q) { const dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1; const t = clamp(((q.x - a.x) * dx + (q.z - a.z) * dz) / l2, 0, 1); return { d: Math.hypot(q.x - a.x - dx * t, q.z - a.z - dz * t), t }; }
// one message at a time: a small call never covers a big one (goal, half time)
const say = (text, sub, t = 1.3, small = true) => { if (small && S.big && !S.big.small) return; S.big = { text, sub: small ? null : sub, t, T: t, small }; };
const spdMul = (team) => (S.slow[team] > 0 ? 0.8 : 1) * (S.fire[team] > 0 ? 1.12 : 1);

// ---------- menu ----------
function buildMenu(el) {
  cfg.mode = ld("mode", "ladder"); cfg.diff = ld("diff", 0);
  const seg = "font:inherit;font-weight:800;font-size:clamp(11px,1.5cqw,16px);border-radius:12px;padding:.35em .9em;cursor:pointer;border:2px solid #14532d;";
  const on = "background:#facc15;color:#172554;", off = "background:rgba(255,255,255,.92);color:#14532d;";
  const row = "display:flex;gap:.4em;justify-content:center;flex-wrap:wrap;margin:.35em 0;align-items:center;";
  const note = "margin:.2em 0;font-weight:800;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.6);font-size:clamp(11px,1.4cqw,15px)";
  const paint = () => {
    const r = clamp(ld("rung", 0), 0, RIVALS.length - 1), cups = ld("cups", 0);
    el.innerHTML = `<div style="${row}">
      <button data-m="ladder" style="${seg}${cfg.mode === "ladder" ? on : off}">Park league: match ${r + 1} of ${RIVALS.length}, ${RIVALS[r].name}</button>
      <button data-m="quick" style="${seg}${cfg.mode === "quick" ? on : off}">Quick match</button>
      <button data-m="two" style="${seg}${cfg.mode === "two" ? on : off}">2 players</button>
      <button data-k="1" style="${seg}${off}">Kit bag</button>
      <button data-r="1" style="${seg}${off}">Rules</button></div>
      ${cfg.mode === "quick" ? `<div style="${row}">${DIFFS.map((d, i) => `<button data-d="${i}" style="${seg}${cfg.diff === i ? on : off}">${d.name}</button>`).join("")}</div>` : ""}
      ${cfg.mode === "two" ? `<p style="${note}">Player 1: WASD, F pass, G shoot, H chip. Player 2: arrows, K pass, L shoot, J chip.</p>` : ""}
      ${cfg.mode === "ladder" && cups ? `<p style="${note}">League titles: ${cups}</p>` : ""}`;
  };
  paint();
  el.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    e.stopPropagation();
    snd("click");
    if (b.dataset.k) return kitBag();
    if (b.dataset.r) return rulesPanel();
    if (b.dataset.m) { cfg.mode = b.dataset.m; sv("mode", cfg.mode); if (cfg.mode === "quick") cfg.quick = (Math.random() * RIVALS.length) | 0; }
    if (b.dataset.d) { cfg.diff = +b.dataset.d; sv("diff", cfg.diff); }
    paint(); setupScene(); g.redraw();
  };
}
function kitBag() {
  const draw = () => {
    const pk = pick(), xp = g.xp;
    const item = (kind, v, name, need) => {
      const open = xp >= need, sel = pk[kind] === v;
      return `<button data-kind="${kind}" data-v="${v}" ${open ? "" : "disabled"} style="font:inherit;font-weight:800;border-radius:10px;padding:.45em .8em;margin:.2em;cursor:${open ? "pointer" : "default"};border:2px solid ${sel ? "#14532d" : "#bbf7d0"};background:${sel ? "#facc15" : open ? "#f0fdf4" : "#f1f5f9"};color:${open ? "#14532d" : "#94a3b8"}">${name}${open ? "" : ` (${need} xp)`}</button>`;
    };
    const list = (kind, base, baseName) => item(kind, base, baseName, 0) + UNLOCKS.filter((u) => u.kind === kind).map((u) => item(kind, u.v, u.name, u.need)).join("");
    const el = g.panel(`<h2 style="margin:.1em 0">Kit bag</h2><p style="margin:.1em 0 .5em;font-weight:700;color:#475569">You have ${xp} xp. Goals and wins earn more.</p>
      <p style="margin:.3em 0 0;font-weight:900;color:#14532d">Shirts</p><div>${list("kit", "home", "Home stripes")}</div>
      <p style="margin:.3em 0 0;font-weight:900;color:#14532d">Ball</p><div>${list("ball", "classic", "Classic")}</div>
      <p style="margin:.3em 0 0;font-weight:900;color:#14532d">Pitch</p><div>${list("pitch", "park", "Park")}</div>
      <button class="ak-btn" data-close="1" style="margin-top:.6em">Done</button>`, "ak-wide");
    el.onclick = (e) => {
      const b = e.target.closest("button");
      if (!b || b.disabled) return;
      e.stopPropagation(); snd("click");
      if (b.dataset.close) { g.menu(); setupScene(); g.redraw(); return; }
      const p2 = pick(); p2[b.dataset.kind] = b.dataset.v; sv("pick", p2); draw();
    };
  };
  draw();
}

function rulesPanel() {
  loadRules();
  const rows = [
    ["penalty", "Wrong answer costs", [[true, "On"], [false, "Off"]], "Slower legs for 3 s, and wait 2 s to try again."],
    ["headers", "Headers and chips", [[true, "On"], [false, "Off"]], "Lift the ball and win it in the air."],
    ["skills", "Quick cut", [[true, "On"], [false, "Off"]], "A short burst past a defender."],
    ["fouls", "Fouls", [[true, "On"], [false, "Off"]], "Tackles from behind give a free kick."],
    ["len", "Match length", [[60, "Short"], [90, "Normal"], [120, "Long"]], "Two halves of 1, 1.5 or 2 minutes."],
    ["golden", "Golden goal", [[true, "On"], [false, "Off"]], "If it is level, next goal wins. Off means a draw."],
    ["banner", "Math banners", [["normal", "Normal"], ["more", "More"]], "How often a problem shows up."],
    ["hints", "Hints", [[true, "On"], [false, "Off"]], "One short tip for new players."],
  ];
  const draw = () => {
    const btn = (k, v, label) => { const sel = RULES[k] === v; return `<button data-rk="${k}" data-rv='${JSON.stringify(v)}' style="font:inherit;font-weight:800;border-radius:10px;padding:.3em .8em;margin:0 .15em;cursor:pointer;border:2px solid ${sel ? "#14532d" : "#bbf7d0"};background:${sel ? "#facc15" : "#f0fdf4"};color:#14532d">${label}</button>`; };
    const el = g.panel(`<h2 style="margin:.1em 0">Rules</h2>
      <div style="display:flex;flex-direction:column;gap:.35em;text-align:left;margin:.4em 0">${rows.map(([k, name, opts, sub]) => `<div style="display:flex;align-items:center;justify-content:space-between;gap:.6em"><div><div style="font-weight:900;color:#14532d">${name}</div><div style="font-weight:700;color:#475569;font-size:.85em">${sub}</div></div><div style="white-space:nowrap">${opts.map(([v, l]) => btn(k, v, l)).join("")}</div></div>`).join("")}</div>
      <p style="margin:.2em 0;font-weight:700;color:#475569;font-size:.85em">No offside in five a side. Math banners never switch off.</p>
      <button class="ak-btn" data-reset="1" style="margin-top:.3em;margin-right:.4em">Defaults</button><button class="ak-btn" data-close="1" style="margin-top:.3em">Done</button>`, "ak-wide");
    el.onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      e.stopPropagation(); snd("click");
      if (b.dataset.close) { g.menu(); setupScene(); g.redraw(); return; }
      if (b.dataset.reset) sv("rules", {});
      else { const r = { ...ld("rules", {}) }; r[b.dataset.rk] = JSON.parse(b.dataset.rv); sv("rules", r); }
      loadRules(); draw();
    };
  };
  draw();
}

// ---------- setup ----------
function setupScene() {
  loadRules();
  const auto = dbg.auto, pk = pick();
  const home = { ...HOME, ...(KITS[pk.kit] || KITS.home) };
  let rival, k1;
  if (cfg.mode === "ladder") { rival = RIVALS[clamp(ld("rung", 0), 0, RIVALS.length - 1)]; k1 = rival.skill; }
  else if (cfg.mode === "quick") { rival = RIVALS[cfg.quick % RIVALS.length]; k1 = DIFFS[cfg.diff].k; }
  else { rival = RIVALS[4]; k1 = 0.5; }
  TEAMS = [home, rival];
  const tut = ld("tut", {}), two = cfg.mode === "two" && !auto;
  const first = !tut.shoot && cfg.mode === "ladder" && !auto;
  S = {
    mode: cfg.mode, ph: "dead", phT: 0, period: 1, clock: HALF, score: [0, 0], poss: 0, flip: false, t: 0, kick0: 0, auto: !!auto, two,
    human: auto ? [null, null] : two ? [KEYSA, KEYSB] : [KEYS1, null], ctrl: [null, null],
    k: auto ? auto.k.slice() : [0.5, two ? 0.5 : k1], kg: auto ? auto.k.map((v) => 0.1 + v * 0.8) : [two ? 0.5 : lerp(0.85, 0.55, k1), two ? 0.5 : 0.06 + k1 * 0.86],
    fire: [0, 0], slow: [0, 0], banner: null, bannerAt: -99, right: 0, boosts: 0, dead: null, big: null, hype: 0, netShake: [0, 0], chase: [null, null], help: [false, false],
    gentle: first, tut, moved: 0, pk, hint: null, lastGoal: null, endT: 0,
    stats: { goals: [0, 0], shots: [0, 0], saves: [0, 0], passes: [0, 0], done: [0, 0], icept: 0, tackles: 0, fouls: 0, posts: 0, blocks: 0, kickoff: 0, kickin: 0, corner: 0, goalkick: 0, freekick: 0, banners: 0, right: 0, wrong: 0, halves: 0, golden: 0, headers: [0, 0], headGoals: 0, crosses: [0, 0], cuts: 0, slowed: [0, 0] },
  };
  P = [];
  for (const team of [0, 1]) TEAMS[team].roster.forEach((r, i) => {
    const T = TEAMS[team], slow = team === 1 && !auto && !two ? lerp(0.86, 1, k1) : 1;
    P.push({
      team, idx: i, role: r.role, name: r.name, gk: i === 0,
      look: { skin: r.skin, hair: r.hair, style: r.style, jersey: i ? T.jersey : T.gk, trim: T.trim, shorts: i ? T.shorts : "#1f2937", socks: i ? T.socks : T.gk, pattern: i ? T.pattern : "plain", gk: i === 0 },
      spd: (i === 0 ? 178 : r.role === "FW" ? 204 : r.role === "DF" ? 192 : 198) * slow,
      x: 0, z: 0, vx: 0, vz: 0, mvx: 0, mvz: 0, fx: 1, fz: 0, side: 1, act: "", actT: 0, anim: i * 1.7, stun: 0, cd: 0, charge: 0, charging: false, hold: 0, tdx: 0, tdz: 0,
      ai: { think: 0, held: 0, run: { t: 0, d: 0, z: 0 }, next: rand(0.4, 2), react: 0, press: 0 },
    });
  });
  B = { x: L / 2, z: HZ, y: 0, vx: 0, vz: 0, vy: 0, cross: false, head: false, owner: null, last: 0, lastP: null, to: null, shot: false, pass: false, hot: false, inNet: false, noPick: null, spin: 0 };
  cam = L / 2; fx.clear();
  formation(0);
  S.ctrl = [byRole(0, "FW"), byRole(1, "FW")];
}
function formation(kickTeam) {
  for (const p of P) {
    const dir = atkDir(p.team), [bd, bz] = BASE[p.role];
    let d = p.gk ? 0.03 : bd * 0.6 + 0.04, z = HZ + bz * 0.8;
    if (p.role === "FW") { d = p.team === kickTeam ? 0.5 - 30 / L : 0.5 - 118 / L; if (p.team === kickTeam) z = HZ - 20; }
    if (p.role === "MR" && p.team === kickTeam) { d = 0.5 - 46 / L; z = HZ + 84; }
    Object.assign(p, { x: ownX(p.team) + dir * d * L, z, vx: 0, vz: 0, mvx: 0, mvz: 0, fx: dir, fz: 0, side: dir, act: "", actT: 0, stun: 0, cd: 0, charge: 0, charging: false, hold: 0 });
  }
}
g.onStart = () => {
  if (posterOn) { g.stage.style.setProperty("--ak-aspect", String(16 / 9)); c.fit(); }
  posterOn = false;
  mute = !!dbg.auto;
  setupScene();
  if (S.human[0] && !S.human[1]) g.touchButtons([
    { code: "ArrowLeft", label: "◀", side: "left" }, { code: "ArrowUp", label: "▲", side: "left" }, { code: "ArrowDown", label: "▼", side: "left" }, { code: "ArrowRight", label: "▶", side: "left" },
    { code: "KeyS", label: "Pass", side: "right" }, { code: "KeyD", label: "Shoot", side: "right" },
    ...(RULES.headers ? [{ code: "KeyA", label: "Chip", side: "right" }] : []), ...(RULES.skills ? [{ code: "KeyF", label: "Cut", side: "right" }] : []),
  ]); else g.touchButtons([]);
  g.setScore(0);
  restart("kickoff", 0, L / 2, HZ);
  say("Kick-off", `${TEAMS[0].name} v ${TEAMS[1].name}`, 1.5, false);
};

// ---------- ball in and out of feet ----------
function autoSwitch(team, near = B) {
  let b = null, bd = 1e9;
  for (const p of P) if (p.team === team && !p.gk && p.stun <= 0) { const d = dist(p, near); if (d < bd) { bd = d; b = p; } }
  const cur = S.ctrl[team];
  if (b && (!cur || cur.gk || cur.stun > 0 || dist(cur, near) > bd + 50)) S.ctrl[team] = b;
}
function switchCtl(team) {
  const cur = S.ctrl[team];
  let b = null, bd = 1e9;
  for (const p of P) if (p.team === team && !p.gk && p !== cur) { const d = dist(p, B); if (d < bd) { bd = d; b = p; } }
  if (b) { S.ctrl[team] = b; snd("click"); const [x, y] = scr(b.x, b.z); fx.ring(x, y, { color: "#fde047", radius: 26, life: 0.25, width: 4 }); }
}
function give(p) {
  if (B.pass && B.lastP && B.lastP.team === p.team && B.lastP !== p) S.stats.done[p.team]++;
  Object.assign(B, { owner: p, to: null, shot: false, pass: false, hot: false, cross: false, head: false, last: p.team, lastP: p, vx: 0, vz: 0, vy: 0, y: 0, noPick: null });
  if (S.poss !== p.team) { S.poss = p.team; if (human(1 - p.team)) autoSwitch(1 - p.team); }
  if (human(p.team)) S.ctrl[p.team] = p;
  p.ai.think = lerp(0.55, 0.14, S.k[p.team]); p.ai.held = 0; p.charging = false; p.charge = 0; p.hold = 0;
}
function kick(p, vx, vz, vy, o = {}) {
  const n = Math.hypot(vx, vz) || 1, hands = p.gk && B.owner === p && S.ph === "live";
  Object.assign(B, { owner: null, x: p.x + (vx / n) * 14, z: p.z + (vz / n) * 14, y: o.y != null ? o.y : hands ? 22 : 1, vx, vz, vy, last: p.team, lastP: p, to: o.to || null, shot: !!o.shot, pass: !!o.to, hot: !!o.hot, cross: !!o.cross, head: !!o.head, noPick: { p, t: 0.3 } });
  Object.assign(p, { fx: vx / n, fz: vz / n, act: "kick", actT: 0.26, charge: 0, charging: false });
  if (S.ph === "dead") { S.ph = "live"; S.dead = null; }
  thump(n);
  const [x, y] = scr(B.x, B.z); fx.burst(x, y, { n: 5, color: "#d9f99d", speed: 90, life: 0.3, size: 3, gravity: 200 });
  if (o.to && human(p.team)) S.ctrl[p.team] = o.to;
  if (o.to && human(1 - p.team)) autoSwitch(1 - p.team, o.to);
}
function pickMate(p, dx, dz) {
  let best = null, bs = -1e9;
  for (const m of P) {
    if (m.team !== p.team || m === p) continue;
    const vx = m.x - p.x, vz = m.z - p.z, d = Math.hypot(vx, vz);
    if (d < 34) continue;
    const s = ((vx * dx + vz * dz) / d) * 1.5 - d / 1000 - (m.gk ? 0.7 : 0);
    if (s > bs) { bs = s; best = m; }
  }
  return best;
}
function passTo(p, m, loftIt) {
  const d0 = dist(p, m), t = d0 / ((270 + 0.8 * d0) * 0.8);
  const tx = clamp(m.x + m.vx * t * 0.8, 14, L - 14), tz = clamp(m.z + m.vz * t * 0.8, 14, D - 14);
  const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz) || 1;
  if (loftIt == null) {
    const blocked = P.some((q) => { if (q.team === p.team) return false; const s = segDist(p, { x: tx, z: tz }, q); return s.d < 24 && s.t > 0.15 && s.t < 0.9; });
    loftIt = d > 470 || (blocked && d > 170);
  }
  if (loftIt) { const v = clamp(d * 1.1, 360, 620), tt = d / v; kick(p, (dx / d) * v, (dz / d) * v, (GRAV * tt) / 2, { to: m }); }
  else { const v = 270 + 0.8 * d; kick(p, (dx / d) * v, (dz / d) * v, 0, { to: m }); }
  S.stats.passes[p.team]++;
}
function doPass(p, dx, dz) {
  const m = pickMate(p, dx, dz);
  if (m) passTo(p, m); else kick(p, dx * 460, dz * 460, 0);
}
function loft(p, tx, tz, to) {
  const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz) || 1, v = clamp(d * 1.1, 360, 640), tt = d / v;
  kick(p, (dx / d) * v, (dz / d) * v, (GRAV * tt) / 2, { to });
}
// a lofted ball that comes down at head height on a teammate (a cross or a chip)
function crossTo(p, m) {
  const d0 = dist(p, m), t0 = clamp(d0 / 520, 0.55, 1.15);
  const tx = clamp(m.x + m.vx * t0 * 0.6, 14, L - 14), tz = clamp(m.z + m.vz * t0 * 0.6, 14, D - 14);
  const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz) || 1, tt = clamp(d / 520, 0.55, 1.15), v = (d - 14) / tt / Math.exp(-0.06 * tt);
  kick(p, (dx / d) * v, (dz / d) * v, (38 + (GRAV * tt * tt) / 2) / tt, { to: m, cross: true });
  B.land = { x: tx, z: tz };
  S.stats.passes[p.team]++; S.stats.crosses[p.team]++;
}
// the teammate best placed to attack a cross: closest to goal, not the keeper
function boxMate(p) {
  const gx = goalX(p.team);
  let best = null, bs = 1e9;
  for (const m of P) {
    if (m.team !== p.team || m === p || m.gk) continue;
    const gd = Math.hypot(gx - m.x, HZ - m.z), d = dist(p, m);
    if (d < 90 || d > 640 || gd > 330) continue;
    const s = gd + Math.max(0, 40 - nearFoe(m).d) * 2;
    if (s < bs) { bs = s; best = m; }
  }
  return best;
}
function chip(p, dx, dz) {
  const gd = Math.hypot(goalX(p.team) - p.x, HZ - p.z), m = (gd < 620 && boxMate(p)) || pickMate(p, dx, dz);
  if (m && !m.gk) return crossTo(p, m);
  kick(p, dx * 380, dz * 380, 330);
}
function cut(p) {
  if (p.cd > 0 || p.act === "skill") return;
  const nf = nearFoe(p), dir = atkDir(p.team);
  let sx = -p.fz, sz = p.fx;
  if (nf.q && (nf.q.x - p.x) * sx + (nf.q.z - p.z) * sz > 0) { sx = -sx; sz = -sz; }
  if (p.z + sz * 60 < 20 || p.z + sz * 60 > D - 20) { sx = -sx; sz = -sz; }
  const fx2 = p.fx * 0.55 + sx * 0.85 + dir * 0.1, fz2 = p.fz * 0.55 + sz * 0.85, n = Math.hypot(fx2, fz2) || 1;
  Object.assign(p, { act: "skill", actT: 0.3, cd: 1.3, tdx: fx2 / n, tdz: fz2 / n });
  S.stats.cuts++;
  snd("whoosh");
  const [x, y] = scr(p.x, p.z); fx.burst(x, y, { n: 6, color: "#e0f2fe", speed: 110, life: 0.3, size: 3, gravity: 80 });
}
// a header: automatic when a lofted ball drops onto a player
function tryHeader() {
  if (!RULES.headers || B.owner || B.inNet || B.y < 22 || B.y > 66 || B.vy > 80) return false;
  let best = null, bd = 1e9;
  for (const p of P) {
    if ((p.gk && inArea(p)) || p.stun > 0 || p.act === "head" || (B.noPick && B.noPick.p === p)) continue;
    const r = human(p.team) && S.ctrl[p.team] === p ? 26 : 22, d = Math.hypot(p.x - B.x, p.z - B.z);
    if (d < r && d < bd) { bd = d; best = p; }
  }
  if (!best) return false;
  const p = best, team = p.team, dir = atkDir(team), gx = goalX(team), gd = Math.hypot(gx - p.x, HZ - p.z), foe = B.last !== team;
  const inRange = gd < 360 && Math.abs(p.z - HZ) < 210 && (gx - p.x) * dir > 30;
  if (!inRange && !foe && !B.cross) return false; // a plain lofted pass drops to feet
  S.stats.headers[team]++;
  const y0 = 46, fire = S.fire[team] > 0;
  if (inRange) {
    const keeper = gkOf(1 - team), k = human(team) ? 0.6 : S.k[team];
    const zt = (keeper.z > HZ ? GZ0 + 24 : GZ1 - 24) + gauss() * lerp(34, 16, k) * (fire ? 0.6 : 1), dx = gx - p.x, dz = zt - p.z, d = Math.hypot(dx, dz) || 1;
    const sp = 470 + (fire ? 120 : 0), t = d / sp, h = rand(6, 40);
    kick(p, (dx / d) * sp, (dz / d) * sp, (h - y0 + (GRAV * t * t) / 2) / t, { shot: true, hot: fire, y: y0, head: true });
    S.stats.shots[team]++; S.hype = Math.max(S.hype, 0.7);
  } else if (foe) {
    const tz = clamp(p.z + rand(-160, 160), 40, D - 40), tx = clamp(p.x + dir * 300, 30, L - 30), dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz) || 1;
    kick(p, (dx / d) * 380, (dz / d) * 380, 220, { y: y0, head: true });
  } else {
    const m = pickMate(p, dir, 0);
    if (m && !m.gk && dist(p, m) < 360) { const dx = m.x - p.x, dz = m.z - p.z, d = Math.hypot(dx, dz) || 1, v = 260 + d * 0.5; kick(p, (dx / d) * v, (dz / d) * v, 60, { to: m, y: y0, head: true }); }
    else kick(p, dir * 300, 0, 120, { y: y0, head: true });
  }
  Object.assign(p, { act: "head", actT: 0.42 });
  const [x, y] = scr(B.x, B.z, B.y); fx.burst(x, y, { n: 7, color: "#fff", speed: 140, life: 0.3, size: 3, shape: "spark" });
  tone(300, 0.07, { type: "sine", vol: 0.5 }); noise(0.05, { freq: 900, vol: 0.3 });
  return true;
}
function shootAt(p, ch, zt, sigma, fire, over = 0) {
  const gx = goalX(p.team), tz = zt + gauss() * sigma, dx = gx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz) || 1;
  const sp = 500 + 360 * ch + (fire ? 140 : 0), t = d / sp, h = rand(3, 14 + 34 * ch) + over * rand(40, 170);
  kick(p, (dx / d) * sp, (dz / d) * sp, clamp((h + (GRAV * t * t) / 2) / t, 0, 540), { shot: true, hot: fire });
  S.stats.shots[p.team]++; S.hype = Math.max(S.hype, 0.55);
  if (fire) { const [x, y] = scr(p.x, p.z, 10); fx.ring(x, y, { color: "#fb923c", radius: 46, life: 0.3, width: 6 }); noise(0.18, { freq: 2400, vol: 0.4 }); }
}
function humanShot(p, ch, iz) {
  const team = p.team, keeper = gkOf(1 - team), fire = S.fire[team] > 0, over = Math.max(0, ch - 1), cc = Math.min(ch, 1);
  const zt = iz < 0 ? GZ0 + 17 : iz > 0 ? GZ1 - 17 : keeper.z > HZ ? HZ - GW * 0.3 : HZ + GW * 0.3;
  const d = Math.hypot(goalX(team) - p.x, zt - p.z);
  shootAt(p, cc, zt, (10 + 22 * cc + over * 110) * clamp(d / 260, 0.6, 2.4) * (fire ? 0.45 : 1), fire, over * 4);
}
function tackle(p) {
  if (p.cd > 0 || p.stun > 0 || p.act === "tackle") return;
  let dx = p.fx, dz = p.fz;
  const bx = B.x - p.x, bz = B.z - p.z, bd = Math.hypot(bx, bz);
  if (bd < 80 && bd > 1) { dx = bx / bd; dz = bz / bd; }
  Object.assign(p, { act: "tackle", actT: 0.34, cd: 1, tdx: dx, tdz: dz, fx: dx, fz: dz });
  snd("whoosh");
  const [x, y] = scr(p.x, p.z); fx.burst(x, y, { n: 6, color: "#bbf7d0", speed: 120, life: 0.35, size: 4, gravity: 100, angle: Math.atan2(-dz, -dx), spread: 1.2 });
}
function winBall(p, o) {
  const behind = ((o.x - p.x) * o.fx + (o.z - p.z) * o.fz) / (dist(p, o) || 1) > 0.6 && Math.hypot(o.vx, o.vz) > 60;
  Object.assign(o, { stun: 0.5, act: "down", charge: 0, charging: false });
  const [x, y] = scr(B.x, B.z); fx.burst(x, y, { n: 9, color: "#fef9c3", speed: 180, life: 0.35, size: 4, shape: "star" });
  g.hitstop(0.04); g.shake(4, 0.15); snd("hit");
  if (behind && RULES.fouls && Math.random() < 0.6 && !S.gentle) {
    S.stats.fouls++;
    const dir = atkDir(o.team), gx = goalX(o.team);
    let fxp = clamp(B.x, 20, L - 20), fzp = clamp(B.z, 20, D - 20);
    const ad = Math.hypot(fxp - gx, fzp - HZ);
    if (ad < AR + 10) { fxp = gx + ((fxp - gx) / (ad || 1)) * (AR + 12) || gx - dir * (AR + 12); fzp = HZ + ((fzp - HZ) / (ad || 1)) * (AR + 12); }
    restart("freekick", o.team, clamp(fxp, 20, L - 20), clamp(fzp, 20, D - 20));
    return say("Free kick");
  }
  S.stats.tackles++;
  if (Math.random() < 0.62) give(p);
  else { Object.assign(B, { owner: null, vx: p.tdx * 170 + rand(-60, 60), vz: p.tdz * 170 + rand(-60, 60), vy: 90, last: p.team, lastP: p, to: null, shot: false, pass: false, noPick: { p: o, t: 0.5 } }); S.poss = p.team; }
}

// ---------- restarts ----------
function restart(kind, team, x, z) {
  S.ph = "dead"; S.poss = team;
  Object.assign(B, { owner: null, x, z, y: 0, vx: 0, vz: 0, vy: 0, inNet: false, to: null, shot: false, pass: false, hot: false, noPick: null });
  if (kind === "kickoff") formation(team);
  let taker = kind === "goalkick" ? gkOf(team) : kind === "kickoff" ? byRole(team, "FW") : null;
  if (!taker) { let bd = 1e9; for (const p of P) if (p.team === team && !p.gk) { const d = Math.hypot(p.x - x, p.z - z) + (p.role === "DF" && kind === "corner" ? 400 : 0); if (d < bd) { bd = d; taker = p; } } }
  const dir = atkDir(team);
  let ax = clamp(x + dir * 260, 60, L - 60), az = HZ;
  if (kind === "kickoff") { const m = byRole(team, "MR"); ax = m.x; az = m.z; }
  if (kind === "corner") { ax = goalX(team) - dir * 90; az = HZ; }
  const n = Math.hypot(ax - x, az - z) || 1;
  S.dead = { kind, team, x, z, t: 0, taker, fx: (ax - x) / n, fz: (az - z) / n, ready: false, wait: kind === "kickoff" ? 1.5 : 1.3 };
  for (const p of P) { p.charge = 0; p.charging = false; if (p.act === "cele" || p.act === "tackle") { p.act = ""; p.actT = 0; } }
  if (human(team)) S.ctrl[team] = taker;
  if (human(1 - team)) autoSwitch(1 - team);
  S.stats[kind]++;
  whistle(false);
}
function takeKick(p, how) {
  const d = S.dead, kind = d.kind, team = p.team, dir = atkDir(team), gx = goalX(team);
  if (how === "long" && kind !== "kickoff") {
    if (kind === "corner") { const m = byRole(team, "FW"); return RULES.headers ? crossTo(p, m) : loft(p, clamp(m.x, gx - 150, gx + 150), m.z, m); }
    if (kind === "freekick" && Math.hypot(gx - p.x, HZ - p.z) < 430) return shootAt(p, 0.8, gkOf(1 - team).z > HZ ? HZ - 46 : HZ + 46, 22, S.fire[team] > 0);
    return loft(p, clamp(p.x + p.fx * 430, 30, L - 30), clamp(p.z + p.fz * 430, 30, D - 30), null);
  }
  doPass(p, p.fx, p.fz);
}
function aiRestart(p) {
  const d = S.dead, team = p.team, dir = atkDir(team), gx = goalX(team), k = S.k[team];
  if (d.kind === "corner") { const m = choose([byRole(team, "FW"), byRole(team, "ML"), byRole(team, "MR")]); return RULES.headers ? crossTo(p, m) : loft(p, m.x, m.z, m); }
  if (d.kind === "freekick" && Math.hypot(gx - p.x, HZ - p.z) < 400) return shootAt(p, 0.75, HZ + (Math.random() < 0.5 ? -44 : 44), lerp(50, 20, k), S.fire[team] > 0);
  if (d.kind === "kickoff") return passTo(p, byRole(team, "MR"), false);
  const m = bestPass(p, k, true);
  if (m) return passTo(p, m);
  const f = byRole(team, d.kind === "goalkick" ? choose(["ML", "MR"]) : "FW");
  loft(p, f.x, f.z, f);
}
function stepDead(dt) {
  const d = S.dead, p = d.taker;
  d.t += dt;
  if (!d.ready) {
    const tx = d.x - d.fx * 13, tz = d.z - d.fz * 13;
    if (Math.hypot(tx - p.x, tz - p.z) < 8 || d.t > 2.2) { Object.assign(p, { x: tx, z: tz, vx: 0, vz: 0, mvx: 0, mvz: 0, fx: d.fx, fz: d.fz, act: "", stun: 0 }); d.ready = true; d.t = Math.min(d.t, 0.6); B.owner = p; }
    else goTo(p, tx, tz, 1.8);
    return;
  }
  p.mvx = p.mvz = 0;
  const sc = human(p.team);
  if (sc) {
    const ix = g.keys.axis(sc.l, sc.r), iz = g.keys.axis(sc.u, sc.d);
    if (ix || iz) { const n = Math.hypot(ix, iz); p.fx = ix / n; p.fz = iz / n; }
    if (d.t > 0.5) { if (g.keys.pressed(...sc.pass)) return takeKick(p, "pass"); if (g.keys.pressed(...sc.shoot)) return takeKick(p, "long"); }
    if (d.t > 9) takeKick(p, "pass");
  } else {
    const b = S.banner, waitMath = b && human(1 - p.team) && b.res[1 - p.team] == null ? 1.6 : 0;
    if (d.t > d.wait + waitMath) aiRestart(p);
  }
}

// ---------- match flow ----------
function goal(side) {
  const def = defTeam(side), sc = 1 - def, scorer = B.lastP, og = scorer && scorer.team === def;
  S.score[sc]++; S.stats.goals[sc]++; if (B.head && !og) S.stats.headGoals++;
  S.ph = "goal"; S.phT = 0; S.netShake[side] = 1; S.lastGoal = { team: sc, side };
  Object.assign(B, { inNet: true, owner: null, shot: false, to: null, pass: false });
  g.setScore(S.score[0]);
  for (const p of P) { p.charge = 0; p.charging = false; if (p.team === sc) { p.act = "cele"; p.actT = 2.2; } }
  say(B.head && !og ? "Header goal!" : "Goal!", og ? `Own goal. ${TEAMS[sc].name} get it` : `${scorer ? scorer.name : TEAMS[sc].name} scores for ${TEAMS[sc].name}`, 2.2, false);
  S.hype = 1;
  const [x, y] = scr(B.x, B.z, B.y);
  fx.burst(x, y, { n: 40, colors: [TEAMS[sc].jersey, TEAMS[sc].trim, "#fde047"], speed: 420, life: 1, size: 6, shape: "square", gravity: 500 });
  fx.ring(x, y, { color: "#fff", radius: 90, life: 0.5, width: 8 });
  g.shake(12, 0.4);
  if (!S.auto) { g.hitstop(0.07); g.slowmo(0.4, 0.5); }
  roar(0.6); tone(523, 0.14, { vol: 0.4 }); tone(659, 0.14, { vol: 0.4, delay: 0.12 }); tone(784, 0.3, { vol: 0.4, delay: 0.24 });
}
function endPeriod() {
  whistle(true); tone(2250, 0.6, { type: "square", vol: 0.18, delay: 0.55 });
  const line = `${TEAMS[0].name} ${S.score[0]}, ${TEAMS[1].name} ${S.score[1]}`;
  S.phT = 0; S.banner = null; S.stats.halves++;
  for (const p of P) { p.charge = 0; p.charging = false; }
  if (S.period === 1) { S.ph = "break"; say("Half time", line, 2.6, false); }
  else if (S.period === 2 && S.score[0] === S.score[1] && RULES.golden) { S.ph = "break"; S.stats.golden++; say("Golden goal", "It is level. Next goal wins", 2.6, false); }
  else { S.ph = "final"; say("Full time", line, 2.4, false); }
}
function finish() {
  const me = S.score[0], them = S.score[1], won = me > them, draw = me === them, rival = TEAMS[1];
  const final = `Full time: ${TEAMS[0].name} ${me}, ${rival.name} ${them}`, pts = me * 10 + (won ? 20 : 0);
  const title = draw ? "It ends level" : `${TEAMS[won ? 0 : 1].name} win`;
  if (S.auto) return g.over({ score: pts, title, lines: [final] });
  sv("tut", S.tut);
  if (S.two) { g.addXp((me + them) * 4 + 5); return g.over({ score: Math.max(me, them) * 10 + (draw ? 0 : 20), won: true, title, lines: [final], again: "Space for a rematch" }); }
  g.addXp(me * 10 + (won ? 20 : draw ? 8 : 0) + S.boosts * 3 + 5);
  const lines = [final];
  if (S.mode === "ladder") {
    if (won) {
      const r = clamp(ld("rung", 0), 0, RIVALS.length - 1) + 1;
      if (r >= RIVALS.length) { sv("rung", 0); sv("cups", ld("cups", 0) + 1); lines.push("You won the park league. A new season starts now."); }
      else { sv("rung", r); lines.push(`Next up: ${RIVALS[r].name}`); }
    } else lines.push(draw ? `A draw. Play ${rival.name} again` : `Rematch with ${rival.name}`);
  }
  if (S.boosts) lines.push(`Fired up: ${S.boosts}`);
  lines.push("10 for a goal, 20 for the win");
  g.over({ score: pts, won: won ? true : draw ? undefined : false, title, lines, again: won && S.mode === "ladder" ? "Space for the next match" : "Space to play again" });
}

// ---------- fired up (quick math at dead balls) ----------
function openBanner() {
  if (S.t < 20 || S.banner || S.t - S.bannerAt < (RULES.banner === "more" ? 6 : 12) || S.ph === "final") return;
  const pr = math.problem({ topic: "quick", level: S.right >= 8 ? 3 : S.right >= 3 ? 2 : 1 });
  const ch = pr.choices.slice(0, 4);
  const right = ch.findIndex((v) => pr.check(v));
  if (right < 0 || ch.length < 2) return;
  S.banner = { pr, ch, right, t: 0, T: 7, res: [null, null], pickI: [-1, -1], wrongI: [[], []], lock: [0, 0], closeT: 0, autoT: [rand(1.4, 3), rand(1.4, 3)] };
  S.bannerAt = S.t; S.stats.banners++;
}
// Right: fired up (faster feet, power shot). Wrong, with the penalty on: slower legs for 3 s and the chips
// lock for 2 s, then you may try again for a shorter boost. Both teams play by the same rule.
function answer(team, i) {
  const b = S.banner;
  if (!b || b.res[team] != null || b.lock[team] > 0 || i >= b.ch.length || b.wrongI[team].includes(i)) return false;
  const ok = i === b.right;
  b.pickI[team] = i;
  if (!ok) {
    S.stats.wrong++; snd("wrong"); b.wrongI[team].push(i);
    if (!RULES.penalty) { b.res[team] = false; return true; }
    b.lock[team] = 2; S.slow[team] = 3; S.stats.slowed[team]++; S.fire[team] = 0;
    return true;
  }
  b.res[team] = true;
  S.right++; S.stats.right++; snd("correct");
  if (team === 0 || S.two) S.boosts++;
  S.fire[team] = b.wrongI[team].length ? FIRE * 0.5 : FIRE; S.slow[team] = 0;
  if (human(team)) say("Fired up");
  S.hype = Math.max(S.hype, 0.5);
  return true;
}
const chipRect = (i) => ({ x: W / 2 - 62 + i * 78, y: 62, w: 72, h: 34 });
function stepBanner(dt) {
  const b = S.banner; if (!b) return;
  b.t += dt;
  let open = false;
  for (const team of [0, 1]) {
    const sc = human(team);
    b.lock[team] = Math.max(0, b.lock[team] - dt);
    if (b.res[team] != null) continue;
    if (sc) { open = true; for (let i = 0; i < 4; i++) if (g.keys.pressed(sc.ans[i])) answer(team, i); }
    else {
      // the other side answers too, on the same rules: right more often when they are stronger
      open = true;
      if (b.t > b.autoT[team] && b.lock[team] <= 0) {
        const q = S.auto ? 0.55 : lerp(0.45, 0.85, S.k[team]), left = b.ch.map((_, i) => i).filter((i) => i !== b.right && !b.wrongI[team].includes(i));
        answer(team, Math.random() < q || !left.length ? b.right : choose(left));
        b.autoT[team] = b.t + rand(0.6, 1.6);
      }
    }
  }
  if (human(0) && !human(1) && b.res[0] == null && g.pointer.pressed) {
    const pt = g.pointer.at(c);
    for (let i = 0; i < b.ch.length; i++) { const r = chipRect(i); if (pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y - 6 && pt.y <= r.y + r.h + 6) answer(0, i); }
  }
  if (!open) { b.closeT += dt; if (b.closeT > 0.8) S.banner = null; }
  else if (b.t >= b.T) S.banner = null;
}

// ---------- brains ----------
function goTo(p, tx, tz, mul = 1) {
  const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz);
  if (d < 4) { p.mvx = p.mvz = 0; return; }
  const v = p.spd * mul * spdMul(p.team) * Math.min(1, d / 18);
  p.mvx = (dx / d) * v; p.mvz = (dz / d) * v;
  if (d > 8) { p.fx = dx / d; p.fz = dz / d; }
}
function intercept(p) {
  const t = clamp(Math.hypot(B.x - p.x, B.z - p.z) / (p.spd + 40), 0, 1.3), tt = B.y > 2 ? t : (1 - Math.exp(-0.8 * t)) / 0.8;
  return [clamp(B.x + B.vx * tt, 4, L - 4), clamp(B.z + B.vz * tt, 4, D - 4)];
}
function shape(p) {
  const team = p.team, dir = atkDir(team), [bd, bz] = BASE[p.role], mine = S.poss === team;
  const bp = dir === 1 ? B.x / L : 1 - B.x / L, dd = S.dead;
  if (dd && dd.kind === "corner" && dd.team === team && p.role !== "DF") {
    const gx = goalX(team);
    return p.role === "FW" ? [gx - dir * 74, HZ - 26] : [gx - dir * 128, HZ + (p.z > HZ === dd.z > HZ ? 60 : -70)];
  }
  let d, z;
  if (mine) { d = bd + (bp - 0.35) * 0.8; z = HZ + bz + (B.z - HZ) * 0.12; if (p.ai.run.t > 0) { d += p.ai.run.d; z += p.ai.run.z; } }
  else { d = bd * 0.8 + (bp - 0.5) * 0.55; z = HZ + bz * 0.7 + (B.z - HZ) * 0.35; }
  d = p.role === "DF" ? clamp(d, 0.1, mine ? 0.6 : 0.45) : p.role === "FW" ? clamp(d, mine ? 0.4 : 0.3, 0.93) : clamp(d, 0.16, 0.88);
  return [ownX(team) + dir * d * L, clamp(z, 26, D - 26)];
}
function bestPass(p, k, any) {
  const dir = atkDir(p.team);
  let best = null, bs = any ? -1e9 : 25;
  for (const m of P) {
    if (m.team !== p.team || m === p || m.gk) continue;
    const d = dist(p, m);
    if (d < 70 || d > 540) continue;
    let lane = 1e9;
    for (const q of P) if (q.team !== p.team) { const s = segDist(p, m, q); if (s.t > 0.1) lane = Math.min(lane, s.d); }
    if (lane < lerp(20, 38, k) && !any) continue;
    const s = (m.x - p.x) * dir * 0.6 + Math.min(nearFoe(m).d, 160) * 0.5 - d * 0.1 + Math.min(lane, 80) * 0.3 + rand(0, 40);
    if (s > bs) { bs = s; best = m; }
  }
  return best;
}
function aiShoot(p, k) {
  const keeper = gkOf(1 - p.team), gd = Math.hypot(goalX(p.team) - p.x, HZ - p.z);
  const away = keeper.z > HZ ? GZ0 + 28 : GZ1 - 28;
  const zt = Math.random() < lerp(0.45, 0.9, k) ? away : HZ + rand(-GW / 2, GW / 2);
  shootAt(p, rand(0.3, 0.8), zt, lerp(52, 16, k) * clamp(gd / 250, 0.6, 2), S.fire[p.team] > 0);
}
function ownerBrain(p, dt, k) {
  const team = p.team, dir = atkDir(team), gx = goalX(team), gd = Math.hypot(gx - p.x, HZ - p.z), nf = nearFoe(p);
  p.ai.held += dt; p.ai.think -= dt;
  let tx = gx - dir * 50, tz = HZ + clamp(p.z - HZ, -110, 110) * 0.7;
  if (nf.d < 95 && (nf.q.x - p.x) * dir > -12) {
    const side = p.z < 70 ? 1 : p.z > D - 70 ? -1 : p.z >= nf.q.z ? 1 : -1;
    tx = p.x + dir * 90; tz = p.z + side * 130;
  }
  goTo(p, tx, clamp(tz, 20, D - 20), lerp(0.8, 0.93, k));
  if (p.ai.think > 0) return;
  p.ai.think = lerp(0.55, 0.16, k) * rand(0.8, 1.2);
  const canShoot = gd < lerp(215, 300, k) && Math.abs(p.z - HZ) < 190;
  if (RULES.headers && gd < 560 && gd > 160 && Math.abs(p.z - HZ) > 130 && Math.random() < lerp(0.2, 0.4, k)) { const m = boxMate(p); if (m) return crossTo(p, m); }
  if (RULES.skills && nf.d < 46 && p.cd <= 0 && (nf.q.x - p.x) * dir > 0 && Math.random() < lerp(0.1, 0.35, k)) return cut(p);
  if (gd < 140 || (canShoot && (nf.d < 44 || Math.random() < lerp(0.18, 0.4, k)))) return aiShoot(p, k);
  if (nf.d < lerp(44, 72, k) || Math.random() < 0.14 || p.ai.held > 3.5) {
    const m = bestPass(p, k, p.ai.held > 5);
    if (m) return passTo(p, m);
    if (nf.d < 40 && canShoot) aiShoot(p, k);
  }
}
function brain(p, dt) {
  const team = p.team, k = S.k[team], live = S.ph === "live", hum = human(team);
  if (B.owner === p) { if (live) ownerBrain(p, dt, k); else p.mvx = p.mvz = 0; return; }
  let [tx, tz] = shape(p), mul = 1;
  const mine = S.poss === team, active = S.chase[team] === p && (!hum || S.help[team]);
  if (live && !B.owner) {
    if (B.to === p && B.cross && B.land) { tx = B.land.x; tz = B.land.z; mul = 1.06; }
    else if (B.to === p || (active && !(hum && B.to && B.to.team === team))) { [tx, tz] = intercept(p); mul = 1.06; }
  } else if (live && B.owner.team !== team) {
    const o = B.owner;
    if (!o.gk && active) {
      const gxv = ownX(team) - B.x, gzv = HZ - B.z, gn = Math.hypot(gxv, gzv) || 1, off = hum ? 40 : S.gentle ? 60 : Math.max(4, lerp(46, 4, k) - (p.ai.press += dt) * 14);
      tx = B.x + (gxv / gn) * off; tz = B.z + (gzv / gn) * off; mul = hum ? 0.96 : lerp(0.9, 1.04, k);
      if (Math.hypot(B.x - p.x, B.z - p.z) < 36 && p.cd <= 0 && !S.gentle && Math.random() < lerp(0.7, 3.4, k) * dt) tackle(p);
    } else if (!o.gk) {
      p.ai.press = 0;
      const m = byRole(1 - team, MARK[p.role]);
      if (m) { const vx = ownX(team) - m.x, vz = HZ - m.z, n = Math.hypot(vx, vz) || 1, w = lerp(0.3, 0.75, k); tx = lerp(tx, m.x + (vx / n) * 36, w); tz = lerp(tz, m.z + (vz / n) * 36, w); }
    }
  } else if (mine) {
    const r = p.ai.run; r.t -= dt; p.ai.next -= dt;
    if (p.ai.next <= 0 && live) {
      p.ai.next = rand(1.6, 3.6);
      const q = Math.random(), set = (t, d, z) => { r.t = t; r.d = d; r.z = z; };
      if (p.role === "FW") { if (q < 0.5) set(1.7, 0.16, rand(-110, 110)); else if (q < 0.75) set(1.2, -0.1, (B.z - p.z) * 0.4); }
      else if (p.role !== "DF") { if (q < 0.45) set(1.8, 0.17, 0); else if (q < 0.65) set(1.4, 0.06, (HZ - p.z) * 0.6); }
      else if (q < 0.2) set(1.4, 0.1, 0);
    }
    if (B.owner) { const d = dist(p, B.owner); if (d < 100) tz += (p.z >= B.owner.z ? 1 : -1) * (100 - d); }
  }
  goTo(p, tx, clamp(tz, 12, D - 12), mul);
  if (p.mvx === 0 && p.mvz === 0) { const d = dist(p, B) || 1; p.fx = (B.x - p.x) / d; p.fz = (B.z - p.z) / d; }
}
function keeper(p, dt) {
  const team = p.team, k = S.kg[team], own = ownX(team), dir = atkDir(team), live = S.ph === "live", sc = human(team);
  if (B.owner === p) {
    p.mvx = p.mvz = 0; p.fx = dir; p.fz = 0; p.hold += dt;
    if (live && (p.hold > 1 || (sc && p.hold > 0.25 && g.keys.pressed(...sc.pass, ...sc.shoot)))) {
      let best = null, bs = -1e9;
      for (const m of P) if (m.team === team && !m.gk) { const s = Math.min(nearFoe(m).d, 200) + (m.x - p.x) * dir * 0.25 + rand(0, 30); if (s > bs) { bs = s; best = m; } }
      passTo(p, best, dist(p, best) > 330);
    }
    return;
  }
  let tx = null, tz = 0, sp = 178, diving = false;
  if (live && !B.owner && B.vx * -dir > 220) {
    const tl = (own - B.x) / B.vx, zc = B.z + B.vz * tl;
    if (tl > 0 && tl < 1.3 && zc > GZ0 - 40 && zc < GZ1 + 40) {
      p.ai.react += dt;
      if (p.ai.react > lerp(0.22, 0.11, k)) {
        const tk = clamp((p.x - B.x) / B.vx, 0, 1.3);
        tx = p.x; tz = B.z + B.vz * tk; sp = lerp(250, 380, k); diving = Math.abs(tz - p.z) > 24;
      }
    }
  } else p.ai.react = 0;
  if (tx == null) {
    const d = Math.hypot(B.x - own, B.z - HZ) || 1, out = clamp(d * 0.13, 24, 78);
    tx = own + ((B.x - own) / d) * out; tz = clamp(HZ + ((B.z - HZ) / d) * out, GZ0 + 6, GZ1 - 6);
    if (live && !B.owner && d < AR - 16 && Math.hypot(B.vx, B.vz) < 260 && B.y < 40 && B.last !== team) { tx = B.x; tz = B.z; sp = 235; }
  }
  const dx = tx - p.x, dz = tz - p.z, dd = Math.hypot(dx, dz);
  if (dd < 3) p.mvx = p.mvz = 0; else { const v = sp * Math.min(1, dd / 10); p.mvx = (dx / dd) * v; p.mvz = (dz / dd) * v; }
  if (diving && p.act !== "dive") { p.act = "dive"; p.actT = 0.5; p.side = dz > 0 ? dir : -dir; }
  const bd = dist(p, B) || 1; p.fx = (B.x - p.x) / bd; p.fz = (B.z - p.z) / bd;
}
function humanCtl(p, sc, dt) {
  const team = p.team, ix = g.keys.axis(sc.l, sc.r), iz = g.keys.axis(sc.u, sc.d), has = B.owner === p, live = S.ph === "live";
  const sp = p.spd * (has ? 0.93 : 1) * spdMul(team) * (p.charging ? 0.6 : 1);
  if (ix || iz) { const n = Math.hypot(ix, iz); p.mvx = (ix / n) * sp; p.mvz = (iz / n) * sp; p.fx = ix / n; p.fz = iz / n; S.moved += dt; if (S.moved > 0.8) S.tut.move = 1; }
  else if (!has && B.to === p && live && !B.owner) { const [tx, tz] = B.cross && B.land ? [B.land.x, B.land.z] : intercept(p); goTo(p, tx, tz, 1); }
  else p.mvx = p.mvz = 0;
  if (!live) { p.charging = false; p.charge = 0; return; }
  if (has) {
    if (g.keys.pressed(...sc.pass)) { S.tut.pass = 1; return doPass(p, p.fx, p.fz); }
    if (RULES.headers && g.keys.pressed(...sc.chip)) return chip(p, p.fx, p.fz);
    if (RULES.skills && g.keys.pressed(...sc.skill)) return cut(p);
    if (g.keys.pressed(...sc.shoot)) { p.charging = true; p.charge = 0; }
    if (p.charging) {
      if (g.keys.down(...sc.shoot) && p.charge < 1.25) p.charge += dt / 0.7;
      else { S.tut.shoot = 1; humanShot(p, p.charge, iz); }
    }
  } else {
    p.charging = false; p.charge = 0;
    if (g.keys.pressed(...sc.pass)) switchCtl(team);
    if (g.keys.pressed(...sc.shoot)) { S.tut.tackle = 1; tackle(p); }
  }
}
function think(p, dt) {
  if (p.stun > 0 || p.act === "tackle" || p.act === "skill") return;
  if (S.ph === "dead" && S.dead.taker === p) return;
  if (S.ph === "dead" && S.dead.kind === "kickoff") { p.mvx = p.mvz = 0; return; }
  if (S.ph === "break" || S.ph === "final" || (S.ph === "goal" && p.act === "cele")) { p.mvx = p.mvz = 0; return; }
  const sc = human(p.team);
  if (sc && S.ctrl[p.team] === p && !(p.gk && B.owner === p)) return humanCtl(p, sc, dt);
  if (p.gk) return keeper(p, dt);
  brain(p, dt);
}

// ---------- physics and rules ----------
function stepPlayers(dt) {
  for (const p of P) {
    p.cd -= dt;
    if (p.actT > 0) { p.actT -= dt; if (p.actT <= 0) { if (p.act === "tackle") { p.stun = 0.24; p.act = "down"; } else if (p.act !== "down") p.act = ""; } }
    if (p.stun > 0) {
      p.stun -= dt; p.vx = damp(p.vx, 0, 8, dt); p.vz = damp(p.vz, 0, 8, dt); p.mvx = p.mvz = 0;
      if (p.stun <= 0 && p.act === "down") p.act = "";
    } else if (p.act === "skill") {
      const v = p.spd * 1.75; p.vx = p.tdx * v; p.vz = p.tdz * v; p.fx = p.tdx; p.fz = p.tdz;
    } else if (p.act === "tackle") {
      const v = p.spd * 1.8 * (0.45 + (p.actT / 0.34) * 0.55);
      p.vx = p.tdx * v; p.vz = p.tdz * v;
      const o = B.owner;
      if (S.ph === "live" && o && o.team !== p.team && !(o.gk && inArea(o)) && o.act !== "skill" && Math.hypot(B.x - p.x, B.z - p.z) < 18) winBall(p, o);
    } else { p.vx = damp(p.vx, p.mvx, 14, dt); p.vz = damp(p.vz, p.mvz, 14, dt); }
    p.x += p.vx * dt; p.z += p.vz * dt;
    if (p.gk && !(S.dead && S.dead.taker === p)) { const o = ownX(p.team), d = Math.hypot(p.x - o, p.z - HZ); if (d > AR - 8) { p.x = o + ((p.x - o) / d) * (AR - 8); p.z = HZ + ((p.z - HZ) / d) * (AR - 8); } p.x = clamp(p.x, 6, L - 6); }
    p.x = clamp(p.x, -26, L + 26); p.z = clamp(p.z, -18, D + 22);
    const v = Math.hypot(p.vx, p.vz);
    p.anim += v * dt * 0.085;
    if (Math.abs(p.fx) > 0.3 && p.act !== "dive") p.side = p.fx > 0 ? 1 : -1;
  }
  // keep bodies apart, and keep the other team off a dead ball
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
    const a = P[i], b = P[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
    if (d < 17 && d > 0.01) { const push = (17 - d) / 2, ux = dx / d, uz = dz / d; a.x -= ux * push; a.z -= uz * push; b.x += ux * push; b.z += uz * push; }
  }
  const dd = S.dead;
  if (dd) for (const p of P) if (p.team !== dd.team) { const dx = p.x - dd.x, dz = p.z - dd.z, d = Math.hypot(dx, dz) || 1; if (d < 96) { p.x = dd.x + (dx / d) * 96; p.z = clamp(dd.z + (dz / d) * 96, -10, D + 10); } }
}
function stepBall(dt) {
  if (B.noPick) { B.noPick.t -= dt; if (B.noPick.t <= 0) B.noPick = null; }
  const o = B.owner;
  if (o) {
    const hands = o.gk && S.ph !== "dead", r = hands ? 9 : 13;
    B.x = damp(B.x, o.x + o.fx * r, 24, dt); B.z = damp(B.z, o.z + o.fz * r, 24, dt); B.y = hands ? 24 : 0;
    B.vx = o.vx; B.vz = o.vz; B.vy = 0; B.spin += Math.hypot(o.vx, o.vz) * dt * 0.05 * o.side;
    return;
  }
  if (S.ph === "dead" || S.ph === "break" || S.ph === "final") return;
  if (B.y > 0 || B.vy > 0) {
    B.vy -= GRAV * dt; B.y += B.vy * dt;
    if (B.y <= 0) { B.y = 0; if (B.vy < -130) { B.vy = -B.vy * 0.5; B.vx *= 0.84; B.vz *= 0.84; noise(0.04, { freq: 500, vol: 0.2 }); } else B.vy = 0; }
  }
  const f = Math.exp(-(B.y > 0 ? 0.12 : 0.8) * dt);
  B.vx *= f; B.vz *= f;
  B.x += B.vx * dt; B.z += B.vz * dt; B.spin += B.vx * dt * 0.06;
  if (B.inNet) {
    const side = S.lastGoal.side, gx = side ? L : 0, o2 = side ? 1 : -1, back = gx + o2 * (GD - 6);
    if ((B.x - back) * o2 > 0) { B.x = back; B.vx *= -0.15; S.netShake[side] = Math.max(S.netShake[side], 0.7); }
    if ((B.x - gx) * o2 < 3) { B.x = gx + o2 * 3; B.vx = Math.abs(B.vx) * o2 * 0.2; }
    if (B.z < GZ0 + 6) { B.z = GZ0 + 6; B.vz *= -0.2; } if (B.z > GZ1 - 6) { B.z = GZ1 - 6; B.vz *= -0.2; }
    if (B.y > GH * 0.7) { B.y = GH * 0.7; B.vy = -Math.abs(B.vy) * 0.2; }
    const f2 = Math.exp(-5 * dt); B.vx *= f2; B.vz *= f2;
  }
}
function pickup() {
  if (B.owner || B.inNet) return;
  let best = null, bd = 1e9;
  for (const p of P) {
    if (p.stun > 0 || (B.noPick && B.noPick.p === p)) continue;
    const kh = p.gk && inArea(p), r = kh ? (p.act === "dive" ? 27 : 21) : B.to === p ? 20 : p.act === "tackle" ? 18 : 14;
    if (B.y > (kh ? 68 : 30)) continue;
    const d = Math.hypot(p.x - B.x, p.z - B.z);
    if (d < r && d < bd) { bd = d; best = p; }
  }
  if (!best) return;
  const p = best, v = Math.hypot(B.vx, B.vz), foe = B.last !== p.team, [x, y] = scr(B.x, B.z, B.y);
  if (p.gk && inArea(p)) {
    const k = S.kg[p.team], shot = B.shot && foe;
    if (shot) { S.stats.saves[p.team]++; S.hype = Math.max(S.hype, 0.7); say("Saved", null, 1.1); fx.burst(x, y, { n: 12, color: "#fff", speed: 220, life: 0.4, size: 4, shape: "spark" }); snd("pop"); g.shake(5, 0.15); if (!S.auto) g.hitstop(0.05); roar(0.25); }
    if (foe && v > lerp(520, 740, k) - (B.hot ? 160 : 0)) {
      const dir = atkDir(p.team), over = Math.random() < 0.4 && Math.abs(B.x - ownX(p.team)) < 80; // tipped over the bar for a corner, or pushed back out
      Object.assign(B, { vx: over ? -dir * rand(120, 170) : dir * rand(120, 260), vz: over ? B.vz * 0.15 : (B.z >= p.z ? 1 : -1) * rand(140, 300) + B.vz * 0.2, vy: over ? 430 : rand(120, 240), last: p.team, lastP: p, shot: false, to: null, hot: false, pass: false, noPick: { p, t: 0.4 } });
      return;
    }
    return give(p);
  }
  if (v > 540 && B.to !== p) {
    S.stats.blocks++;
    Object.assign(B, { vx: -B.vx * 0.3 + rand(-90, 90), vz: -B.vz * 0.3 + rand(-90, 90), vy: rand(60, 170), last: p.team, lastP: p, shot: false, to: null, hot: false, pass: false, noPick: { p, t: 0.25 } });
    p.stun = 0.15; snd("hit"); fx.burst(x, y, { n: 6, color: "#fff", speed: 150, life: 0.3, size: 3 });
    return;
  }
  if (B.pass && foe) S.stats.icept++;
  give(p);
}
function rules(x0) {
  if (S.ph !== "live" || B.inNet) return;
  const side = B.x < 0 ? 0 : B.x > L ? 1 : -1;
  if (side >= 0) {
    const gx = side ? L : 0;
    if (!B.owner && x0 >= 0 && x0 <= L && B.y < GH + 8 && (Math.abs(B.z - GZ0 + 1) < 3.5 || Math.abs(B.z - GZ1 - 1) < 3.5 || (B.z > GZ0 && B.z < GZ1 && B.y > GH - 1))) {
      B.x = gx + (side ? -3 : 3); B.vx = -B.vx * 0.55; B.vz += rand(-70, 70); B.shot = false; B.hot = false; S.stats.posts++;
      tone(880, 0.25, { type: "triangle", vol: 0.5 }); tone(1320, 0.3, { type: "triangle", vol: 0.3 });
      const [x, y] = scr(B.x, B.z, B.y); fx.text(x, y - 20, B.y > GH - 1 ? "Off the bar" : "Off the post", { color: "#fde047", size: 22 }); g.shake(6, 0.2); S.hype = Math.max(S.hype, 0.8);
      return;
    }
    if (B.z > GZ0 && B.z < GZ1 && B.y < GH) return goal(side);
    const def = defTeam(side);
    if (B.last === def) { restart("corner", 1 - def, gx + (side ? -6 : 6), B.z < HZ ? 6 : D - 6); say("Corner"); }
    else restart("goalkick", def, gx + (side ? -64 : 64), HZ + (B.z < HZ ? -44 : 44));
    return openBanner();
  }
  if (B.z < 0 || B.z > D) { const t = 1 - B.last; restart("kickin", t, clamp(B.x, 24, L - 24), B.z < 0 ? 5 : D - 5); if (RULES.banner === "more") openBanner(); }
}

function update(dt) {
  if (posterOn || !S) return;
  S.t += dt; S.hype = Math.max(0, S.hype - dt * 0.22);
  for (const i of [0, 1]) S.netShake[i] = Math.max(0, S.netShake[i] - dt * 1.6);
  if (S.big) { S.big.t -= dt; if (S.big.t <= 0) S.big = null; }
  if (S.gentle && (S.t > 26 || S.score[0] > 0)) S.gentle = false;
  stepBanner(dt); fx.update(dt);
  const live = S.ph === "live";
  if (live) { S.clock -= dt; for (const i of [0, 1]) { S.fire[i] = Math.max(0, S.fire[i] - dt); S.slow[i] = Math.max(0, S.slow[i] - dt); } }
  // who goes to the ball for each side
  for (const team of [0, 1]) {
    const hum = human(team), cur = S.ctrl[team];
    if (hum && cur && cur.gk && B.owner !== cur && !(S.dead && S.dead.taker === cur)) autoSwitch(team);
    let b = null, bd = 1e9;
    for (const p of P) if (p.team === team && !p.gk && p.stun <= 0 && !(hum && p === S.ctrl[team])) { const d = dist(p, B); if (d < bd) { bd = d; b = p; } }
    S.chase[team] = b; S.help[team] = !hum || dist(S.ctrl[team], B) > 150;
  }
  for (const p of P) think(p, dt);
  if (S.ph === "dead") stepDead(dt);
  stepPlayers(dt);
  const x0 = B.x;
  stepBall(dt);
  if (S.ph === "live") { if (!tryHeader()) pickup(); rules(x0); }
  if (S.ph === "live" && S.clock <= 0) { S.endT += dt; if (!(B.shot && !B.owner) || S.endT > 1.6) endPeriod(); } else S.endT = 0;
  if (S.ph === "goal") {
    S.phT += dt;
    if (S.phT > 2.3) {
      const def = 1 - S.lastGoal.team;
      if (S.period === 3) { S.ph = "final"; S.phT = 0; whistle(true); say("Full time", `${TEAMS[0].name} ${S.score[0]}, ${TEAMS[1].name} ${S.score[1]}`, 2.4, false); }
      else if (S.clock <= 0) endPeriod();
      else { restart("kickoff", def, L / 2, HZ); openBanner(); }
    }
  } else if (S.ph === "break") {
    S.phT += dt;
    if (S.phT > 2.8) {
      if (S.period === 1) { S.flip = !S.flip; S.period = 2; S.clock = HALF; restart("kickoff", 1 - S.kick0, L / 2, HZ); openBanner(); }
      else { S.period = 3; S.clock = GOLD; restart("kickoff", S.kick0, L / 2, HZ); }
    }
  } else if (S.ph === "final") { S.phT += dt; if (S.phT > 2.2) return finish(); }
  cam = damp(cam, clamp(B.x + clamp(B.vx * 0.22, -90, 90), 400, L - 400), 4.5, dt);
  // one short hint for a first match
  S.hint = null;
  const me = S.ctrl[0];
  if (RULES.hints && S.mode === "ladder" && human(0) && me && !S.two && S.ph !== "goal" && S.ph !== "break" && S.ph !== "final") {
    const t = S.tut, has = B.owner === me;
    if (S.ph === "dead") { if (S.dead.taker === me && S.dead.ready && !t.pass) S.hint = "S to pass"; }
    else if (!t.move) S.hint = "Arrow keys to run";
    else if (has && !t.shoot && Math.hypot(goalX(0) - me.x, HZ - me.z) < 400) S.hint = "Hold D, let go to shoot";
    else if (has && !t.pass && S.t > 14) S.hint = "S to pass";
    else if (!has && !t.tackle && B.owner && B.owner.team === 1 && dist(me, B) < 90) S.hint = "D to tackle";
  }
}

// ---------- drawing ----------
function poseOf(p) {
  const v = Math.hypot(p.vx, p.vz);
  let act = p.act, k = 0;
  if (p.stun > 0 && act !== "tackle") act = "down";
  else if (act === "kick") k = 1 - p.actT / 0.26;
  else if (act === "head") k = 1 - p.actT / 0.42;
  else if (!act && B.owner === p && p.gk && S.ph !== "dead") act = "hold";
  else if (!act && p.charging) act = "ready";
  return { dir: p.side, run: p.anim, mv: clamp(v / 150, 0, 1), act, k, t: S.t + p.idx, lookX: clamp((B.x - p.x) / 300, -1, 1) * p.side * 0.8, lookY: clamp((B.z - p.z) / 300, -0.8, 0.8) };
}
function world() {
  const env = { pitch: S.pk.pitch, t: S.t, hype: S.hype, colors: [TEAMS[0].jersey, TEAMS[1].jersey] };
  drawBackdrop(ctx, cam, env); drawPitch(ctx, cam, env);
  // shadows and markers on the grass
  for (const p of P) { const [x, y] = scr(p.x, p.z), s = kz(p.z); ctx.fillStyle = "rgba(15,23,42,.24)"; ctx.beginPath(); ctx.ellipse(x, y + 1, 13 * s, 5 * s, 0, 0, 7); ctx.fill(); }
  if (!posterOn && g.state !== "menu") for (const team of [0, 1]) {
    const p = S.ctrl[team]; if (!human(team) || !p) continue;
    const [x, y] = scr(p.x, p.z), s = kz(p.z), col = team ? "#f9a8d4" : "#fde047";
    ctx.strokeStyle = "rgba(15,23,42,.5)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(x, y + 1, 19 * s, 8 * s, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 3.5; ctx.stroke();
    if (S.slow[team] > 0) { ctx.strokeStyle = "rgba(148,163,184,.9)"; ctx.lineWidth = 3; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.ellipse(x, y + 1, 24 * s, 10.5 * s, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    if (S.fire[team] > 0) { ctx.strokeStyle = "#fb923c"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y + 1, (24 + Math.sin(S.t * 14) * 2) * s, 10.5 * s, 0, 0, 7); ctx.stroke(); }
    if (B.owner === p && S.ph !== "goal") { const m = pickMate(p, p.fx, p.fz); if (m) { const [mx, my] = scr(m.x, m.z); ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 2.5; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.ellipse(mx, my + 1, 16 * kz(m.z), 6.5 * kz(m.z), 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); } }
  }
  { const [x, y] = scr(B.x, B.z), s = kz(B.z) * clamp(1 - B.y / 260, 0.45, 1); ctx.fillStyle = "rgba(15,23,42,.3)"; ctx.beginPath(); ctx.ellipse(x, y + 1, 7.5 * s, 3.4 * s, 0, 0, 7); ctx.fill(); }
  const items = P.map((p) => ({ z: p.z, p }));
  items.push({ z: B.z + (B.owner ? B.owner.fz * 2 + 0.2 : 0.1), ball: 1 });
  for (const s of [0, 1]) { items.push({ z: GZ0 - 0.5, goal: s, part: "back" }); items.push({ z: GZ1 + 0.5, goal: s, part: "front" }); }
  items.sort((a, b) => a.z - b.z);
  for (const it of items) {
    if (it.part) drawGoal(ctx, cam, it.goal, it.part, S.netShake[it.goal]);
    else if (it.ball) { const [x, y] = scr(B.x, B.z, B.y + 6.5); drawBall(ctx, x, y, (6.4 + B.y * 0.014) * kz(B.z), B.spin, S.pk.ball, B.hot && !B.owner); }
    else { const p = it.p, [x, y] = scr(p.x, p.z); drawPlayer(ctx, x, y, kz(p.z) * 1.2, p.look, poseOf(p)); }
  }
  if (B.hot && !B.owner && !posterOn && Math.random() < 0.7) { const [x, y] = scr(B.x, B.z, B.y + 6); fx.burst(x, y, { n: 1, colors: ["#fb923c", "#fde047"], speed: 40, life: 0.3, size: 5, gravity: -60 }); }
  fx.draw(ctx);
}
function overlays() {
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
  for (const team of [0, 1]) {
    const p = S.ctrl[team]; if (!human(team) || !p) continue;
    const [x, y] = scr(p.x, p.z, 66), col = team ? "#f9a8d4" : "#fde047";
    ctx.fillStyle = "#172554"; ctx.beginPath(); ctx.moveTo(x - 8, y - 9); ctx.lineTo(x + 8, y - 9); ctx.lineTo(x, y + 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - 5, y - 7.5); ctx.lineTo(x + 5, y - 7.5); ctx.lineTo(x, y); ctx.closePath(); ctx.fill();
    ctx.font = `900 11px ${FONT}`; ctx.lineWidth = 3.5; ctx.strokeStyle = "#172554"; ctx.strokeText(p.name, x, y - 17); ctx.fillStyle = "#fff"; ctx.fillText(p.name, x, y - 17);
    if (p.charging) {
      const w = 44, f = clamp(p.charge, 0, 1.25) / 1.25;
      ctx.fillStyle = "#172554"; rr(ctx, x - w / 2 - 2, y - 36, w + 4, 10, 5); ctx.fill();
      ctx.fillStyle = p.charge > 1 ? "#ef4444" : p.charge > 0.7 ? "#fb923c" : "#4ade80"; rr(ctx, x - w / 2, y - 34, Math.max(4, w * f), 6, 3); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.fillRect(x - w / 2 + w * 0.8 - 1, y - 35, 2, 8);
    }
    if (team === 0 && S.hint) {
      ctx.font = `900 15px ${FONT}`; const tw = ctx.measureText(S.hint).width + 22, hy = y - (p.charging ? 56 : 42);
      ctx.fillStyle = "rgba(23,37,84,.9)"; rr(ctx, x - tw / 2, hy - 13, tw, 26, 13); ctx.fill();
      ctx.fillStyle = "#fef9c3"; ctx.fillText(S.hint, x, hy + 1);
    }
  }
}
function hud() {
  const y = 8, h = 42, mx = W / 2;
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
  ctx.fillStyle = "rgba(15,23,42,.35)"; rr(ctx, mx - 196, y + 3, 392, h, 12); ctx.fill();
  ctx.fillStyle = "#172554"; rr(ctx, mx - 196, y, 392, h, 12); ctx.fill();
  for (const t of [0, 1]) {
    const T = TEAMS[t], s = t ? 1 : -1, bx = mx + s * 126;
    ctx.fillStyle = T.jersey; rr(ctx, bx - 62, y + 6, 124, h - 12, 8); ctx.fill();
    ctx.fillStyle = T.trim; ctx.fillRect(bx - 62 + (t ? 112 : 6), y + 6, 6, h - 12);
    ctx.font = `900 13px ${FONT}`; ctx.lineWidth = 3; ctx.strokeStyle = "rgba(15,23,42,.55)"; ctx.strokeText(T.name, bx, y + h / 2 + 1); ctx.fillStyle = "#fff"; ctx.fillText(T.name, bx, y + h / 2 + 1);
    ctx.fillStyle = "#fff"; ctx.font = `900 26px ${FONT}`; ctx.fillText(String(S.score[t]), mx + s * 46, y + h / 2 + 1);
    if (S.fire[t] > 0) { ctx.fillStyle = "#172554"; rr(ctx, bx - 62, y + h + 3, 124, 9, 4); ctx.fill(); ctx.fillStyle = "#fb923c"; rr(ctx, bx - 60, y + h + 5, Math.max(4, 120 * (S.fire[t] / FIRE)), 5, 2.5); ctx.fill(); }
  }
  const cs = Math.ceil(clamp(S.clock, 0, 999));
  ctx.fillStyle = "#0b1437"; rr(ctx, mx - 30, y + 5, 60, h - 10, 8); ctx.fill();
  ctx.fillStyle = S.clock < 10 && S.ph === "live" ? "#f87171" : "#fde047"; ctx.font = `900 18px ${FONT}`; ctx.fillText(`${Math.floor(cs / 60)}:${String(cs % 60).padStart(2, "0")}`, mx, y + 17);
  ctx.fillStyle = "#cbd5e1"; ctx.font = `900 9px ${FONT}`; ctx.fillText(S.period === 1 ? "1ST HALF" : S.period === 2 ? "2ND HALF" : "GOLDEN GOAL", mx, y + 32);
  const b = S.banner;
  if (b) {
    const bx = W / 2 - 250, by = 56, bw = 500, bh = 46, two = !!human(1);
    ctx.fillStyle = "rgba(15,23,42,.35)"; rr(ctx, bx, by + 3, bw, bh, 12); ctx.fill();
    ctx.fillStyle = "#fffbeb"; rr(ctx, bx, by, bw, bh, 12); ctx.fill(); ctx.strokeStyle = "#f97316"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#f97316"; rr(ctx, bx + 8, by + bh - 7, (bw - 16) * clamp(1 - b.t / b.T, 0.01, 1), 4, 2); ctx.fill();
    ctx.fillStyle = "#c2410c"; ctx.font = `900 10px ${FONT}`; ctx.textAlign = "left"; ctx.fillText("FIRED UP", bx + 14, by + 12);
    ctx.fillStyle = "#172554"; ctx.font = `900 ${b.pr.text.length > 15 ? 14 : b.pr.text.length > 11 ? 17 : 21}px ${FONT}`; ctx.fillText(b.pr.text, bx + 14, by + 28);
    const done = two ? b.res[0] != null && b.res[1] != null : b.res[0] != null || (S.auto && b.res[1] != null);
    const me = two ? -1 : 0, lock = me >= 0 ? b.lock[me] : Math.max(b.lock[0], b.lock[1]);
    ctx.textAlign = "center";
    if (lock > 0 && !done) { ctx.fillStyle = "#64748b"; ctx.font = `900 10px ${FONT}`; ctx.textAlign = "left"; ctx.fillText(two ? (b.lock[0] > 0 && b.lock[1] > 0 ? "BOTH WAIT" : b.lock[0] > 0 ? "P1 WAIT" : "P2 WAIT") : "THINK FIRST", bx + 74, by + 12); ctx.textAlign = "center"; }
    for (let i = 0; i < b.ch.length; i++) {
      const r = chipRect(i), wrongMine = b.wrongI[0].includes(i) && (me !== 1) || (two && b.wrongI[1].includes(i)), rightMine = (b.res[0] && b.pickI[0] === i) || (two && b.res[1] && b.pickI[1] === i), kw = two ? 28 : 18;
      ctx.globalAlpha = lock > 0 && !done && !wrongMine ? 0.45 : 1;
      ctx.fillStyle = rightMine ? "#16a34a" : wrongMine ? "#dc2626" : done && i === b.right ? "#86efac" : "#15803d"; rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.25)"; rr(ctx, r.x + 4, r.y + 6, kw, r.h - 12, 5); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = `900 11px ${FONT}`; ctx.fillText(two ? `${KEYSA.lab[i]} ${KEYSB.lab[i]}` : KEYS1.lab[i], r.x + 4 + kw / 2, r.y + r.h / 2 + 1);
      const sv2 = String(b.ch[i]); ctx.font = `900 ${sv2.length > 4 ? 11 : sv2.length > 3 ? 13 : 17}px ${FONT}`; ctx.fillText(sv2, r.x + kw + 4 + (r.w - kw - 6) / 2, r.y + r.h / 2 + 1);
      ctx.globalAlpha = 1;
    }
    if (lock > 0 && !done) { ctx.fillStyle = "#94a3b8"; rr(ctx, bx + 8, by + bh - 7, (bw - 16) * (lock / 2), 4, 2); ctx.fill(); }
  }
  const big = S.big;
  if (big) {
    const a = clamp(big.t * 4, 0, 1), pop = 1 + clamp(1 - (big.T - big.t) * 6, 0, 1) * 0.25, yy = big.small ? (b ? 138 : 124) : 196;
    ctx.globalAlpha = a; ctx.textAlign = "center";
    ctx.font = `900 ${Math.round((big.small ? 24 : 56) * pop)}px ${FONT}`; ctx.lineWidth = big.small ? 6 : 10; ctx.strokeStyle = "#172554"; ctx.strokeText(big.text, W / 2, yy);
    ctx.fillStyle = big.small ? "#fff" : "#fde047"; ctx.fillText(big.text, W / 2, yy);
    if (big.sub) { const dy = big.small ? 23 : 42; ctx.font = `900 ${big.small ? 14 : 19}px ${FONT}`; ctx.lineWidth = 5; ctx.strokeText(big.sub, W / 2, yy + dy); ctx.fillStyle = "#fff"; ctx.fillText(big.sub, W / 2, yy + dy); }
    ctx.globalAlpha = 1;
  }
}
function render() {
  if (!S) setupScene();
  if (posterOn) return poster();
  ctx.save(); ctx.translate(g.shakeX, g.shakeY);
  world();
  if (g.state !== "menu") overlays();
  ctx.restore();
  if (g.state !== "menu") hud();
}
function poster() {
  // one composed hero shot on a square canvas: the strike, the ball on its way, the keeper at full stretch
  if (c.canvas.height !== c.canvas.width) c.canvas.height = c.canvas.width;
  const N = c.canvas.width, k = N / 960;
  const hero = byRole(0, "FW"), kp = gkOf(1), d1 = byRole(1, "DF"), m1 = byRole(0, "MR");
  S.flip = false; S.hype = 1; S.ph = "live"; S.t = 0.4; S.big = null; S.banner = null; S.netShake = [0, 0];
  for (const p of P) { p.x = -900; p.vx = p.vz = 0; p.stun = 0; p.act = ""; }
  Object.assign(hero, { x: L - 168, z: HZ + 86, act: "kick", actT: 0.11, fx: 1, fz: -0.2, side: 1 });
  Object.assign(kp, { x: L - 26, z: HZ + 30, act: "dive", actT: 0.3, fx: -1, fz: 0, side: -1 });
  Object.assign(d1, { x: L - 226, z: HZ + 118, act: "tackle", actT: 0.2, fx: 1, fz: 0, side: 1 });
  Object.assign(m1, { x: L - 262, z: HZ + 10, act: "cele", fx: 1, fz: 0, side: 1 });
  Object.assign(B, { owner: null, x: L - 96, z: HZ + 66, y: 26, vx: 800, vz: -200, hot: true, inNet: false, spin: 0.7 });
  cam = L - 250; fx.clear();
  const z = 3.5, fx0 = px(hero.x, hero.z, cam), fy0 = py(hero.z, 0);
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.fillStyle = "#38bdf8"; ctx.fillRect(0, 0, 960, 960);
  ctx.save(); ctx.translate(330, 760); ctx.scale(z, z); ctx.translate(-fx0, -fy0);
  world();
  ctx.restore();
  const gr = ctx.createLinearGradient(0, 0, 0, 420);
  gr.addColorStop(0, "rgba(20,83,45,.96)"); gr.addColorStop(0.6, "rgba(20,83,45,.7)"); gr.addColorStop(1, "rgba(20,83,45,0)");
  ctx.fillStyle = gr; ctx.fillRect(0, 0, 960, 420);
}

// ---------- wiring ----------
g.debug = {
  get auto() { return dbg.auto; }, set auto(v) { dbg.auto = v; },
  get S() { return S; }, get P() { return P; }, get B() { return B; }, get stats() { return S.stats; }, get score() { return S.score; }, cfg,
  /** Both sides play on their own brains: g.debug.autoplay(0.5, 0.5), then g.advance(seconds) until g.state is "over". */
  autoplay(k0 = 0.5, k1 = 0.5) { dbg.auto = { k: [k0, k1] }; g.start(); return "auto"; },
  answer(team, right) { const b = S.banner; if (!b) return false; answer(team, right ? b.right : (b.right + 1) % b.ch.length); return true; },
  force(kind) {
    if (kind === "clock") { S.clock = 0.5; return true; }
    if (kind === "tie") { S.score[1] = S.score[0]; S.period = 2; S.clock = 0.5; return true; }
    if (kind === "banner") { S.t = Math.max(S.t, 21); S.bannerAt = -99; openBanner(); return !!S.banner; }
    if (kind === "goal" || kind === "goal1") { const team = kind === "goal" ? 0 : 1, gx = goalX(team), dir = atkDir(team); S.ph = "live"; S.dead = null; Object.assign(B, { owner: null, x: gx - dir * 30, z: HZ + 40, y: 4, vx: dir * 700, vz: 0, vy: 0, last: team, lastP: byRole(team, "FW"), inNet: false, noPick: null, shot: true }); return true; }
    if (kind === "corner" || kind === "goalkick") { const team = kind === "corner" ? 1 : 0, gx = goalX(0); S.ph = "live"; S.dead = null; Object.assign(B, { owner: null, x: gx - atkDir(0) * 20, z: 60, y: 2, vx: atkDir(0) * 500, vz: 0, vy: 0, last: team, lastP: P[team * 5 + 1], inNet: false, noPick: null, shot: false }); return true; }
    if (kind === "kickin") { S.ph = "live"; S.dead = null; Object.assign(B, { owner: null, x: L / 2 + 80, z: 20, y: 2, vx: 0, vz: -400, vy: 0, last: 1, lastP: P[6], inNet: false, noPick: null, shot: false }); return true; }
    return false;
  },
  get rules() { return { ...RULES }; },
  /** Set rules for the next start, e.g. setRules({ headers: false }). Saved like the Rules panel. */
  setRules(r) { sv("rules", r === null ? {} : { ...ld("rules", {}), ...r }); loadRules(); return { ...RULES }; },
  /** Drop a cross onto a forward near the goal. Returns the player index; advance ~1 s and read stats.headers. */
  header(team = 0, onGoal = true) {
    const dir = atkDir(team), gx = goalX(team), m = byRole(team, "FW"), w = byRole(team, "MR");
    S.ph = "live"; S.dead = null; B.inNet = false;
    for (const q of P) if (q.team !== team && !q.gk) { q.x = ownX(q.team) + atkDir(q.team) * 420 + rand(-40, 40); q.z = rand(60, D - 60); }
    Object.assign(m, { x: onGoal ? gx - dir * 190 : L / 2, z: HZ + 20, vx: 0, vz: 0, act: "", stun: 0 });
    Object.assign(w, { x: m.x - dir * 260, z: 60, vx: 0, vz: 0, act: "", stun: 0 });
    give(w); crossTo(w, m); return P.indexOf(m);
  },
  /** Cut (step-over burst) with the player on the ball. */
  cut() { if (B.owner) { cut(B.owner); return B.owner.act; } return false; },
  give(i) { S.ph = "live"; S.dead = null; B.inNet = false; give(P[i]); return P[i].name; },
  until(fn, max = 60) { let t = 0; while (!fn() && t < max && g.state === "playing") { g.advance(0.1); t += 0.1; } return !!fn(); },
  poster() {
    setupScene(); posterOn = true; g.closePanel();
    g.stage.style.setProperty("--ak-aspect", "1");
    const n = Math.round(Math.min(innerWidth, innerHeight) * Math.min(devicePixelRatio || 1, 2));
    c.canvas.width = n; c.canvas.height = n;
    g.redraw(); setTimeout(() => g.redraw(), 150);
    return true;
  },
};
g.loop(update, render);
