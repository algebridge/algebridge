// CEO for a Day: you run Algebridge for one school day. Walk, decide, and see what your day turns into.
// Rules live in sim.js, the cards in content.js, the 3D rooms in world.js, the screens in ui.js.
import { createGame, math, sfx } from "../kit/kit.js";
import * as sim from "./sim.js";
import { buildWorld, animatePerson } from "./world.js";
import { createUI } from "./ui.js";
import { OUTFITS, outfitById } from "./outfits.js";

const SPOT_NAMES = {
  phone: "Phone", laptop: "Laptop", bed: "Bed", backpack: "Backpack", board: "Whiteboard", ball: "Soccer ball", door: "Door", tablet: "Tablet",
  teacher: "Teacher", friend: "Classmate", classroom: "Room 114", lunch: "Your tutors", locker: "Locker",
};
const SPOT_POSE = { phone: "phone", laptop: "type", board: "think", bed: "think", backpack: "think", tablet: "phone", teacher: "talk", friend: "talk", lunch: "talk", door: "talk", classroom: "think", locker: "phone" };
const FACE_CAMERA = new Set(["phone", "tablet", "locker", "backpack", "bed", "ball", "classroom"]);
const WHO = { teacher: ["teacher"], friend: ["friend"], tutors: ["tutorA", "tutorB"], mom: ["mom"] };
const SPEED = 3.5, REACH = 1.2;

let ui = null, menuEl = null;   // the kit draws its title screen before the screens exist, so the outfit row is put in afterwards
const g = createGame({
  slug: "ceo-day", title: "CEO for a Day", instant: true, aspect: 16 / 9, bg: "#141a33",
  prompt: matchMedia("(pointer: coarse)").matches ? "Tap to start your day" : "Click or press any key to start your day",
  controls: [{ keys: "WASD", does: "Walk" }, { keys: "E", does: "Open" }, { keys: "1 to 4", does: "Decide" }],
  onMenu: (el) => { menuEl = el; ui?.mountFits(el, wear); },
});
let outfit = outfitById(g.load("outfit", "mint"));

let size = [960, 540, 1];
let world = null;
const canvas = g.canvas3d((w, h, dpr) => { size = [w, h, dpr]; world?.resize(w, h, dpr); });
world = buildWorld(canvas, { ivan: outfit.model });
world.resize(...size);

const queue = [];
ui = createUI(g, (a) => queue.push(a));

/** Changes what Ivan wears: his 3D model and every picture of him. */
function wear(o) {
  if (!o) return;
  if (o !== outfit) sfx.play("click");
  outfit = o;
  g.save("outfit", o.id);
  world.setOutfit(o.model);
  ui.setOutfit(o);
}
ui.setOutfit(outfit);
ui.mountFits(menuEl, wear);
// on the title screen the left and right arrows flip through the outfits instead of starting the day
addEventListener("keydown", (e) => {
  if (g.state !== "menu" || (e.code !== "ArrowLeft" && e.code !== "ArrowRight")) return;
  e.preventDefault(); e.stopImmediatePropagation();
  if (!e.repeat) wear(OUTFITS[(OUTFITS.indexOf(outfit) + (e.code === "ArrowRight" ? 1 : OUTFITS.length - 1)) % OUTFITS.length]);
}, true);

// ---------------------------------------------------------------- run state
let s = null;                  // the sim state
let mode = "idle";             // walk | card | result | list | wipe | asking
let cardId = null;             // the card on screen
let after = null;              // what "Keep going" does next
let wipe = null;               // { t0, title, sub, line, swap(), swapped }
let lockUntil = 0;             // ignore "next" presses until this time
let quiz = null;               // { id, index, left, correct }
let nearSpot = null;
let spotCards = {};            // spot id -> card ids waiting there
let firstCard = false;         // the how-to line shows until the first card opens
let lastGood = 0, lastBad = 0; // for the face and the pose
let viaPhone = false;          // the card on screen came as a call
const me = { x: 0, z: 0, ry: 0, tx: null, tz: null, go: null, stuck: 0, moving: 0, pose: "stand", face: null };
const focus = { x: 0, z: 0, zoom: 1, shakeX: 0, shakeY: 0 };

const ivan = world.ivan;
const place = () => { ivan.position.set(me.x, 0, me.z); ivan.rotation.y = me.ry; };

function refreshSpots() {
  spotCards = {};
  const kinds = {};
  for (const id of s.open) {
    const c = sim.CARDS[id];
    (spotCards[c.spot] ||= []).push(id);
  }
  for (const [spot, ids] of Object.entries(spotCards)) {
    ids.sort((a, b) => (sim.CARDS[a].kind === "event" ? 0 : 1) - (sim.CARDS[b].kind === "event" ? 0 : 1));
    kinds[spot] = sim.locked(s, ids[0]) ? "locked" : sim.CARDS[ids[0]].kind;
  }
  world.setMarkers(kinds);
  return kinds;
}

function syncHud(snap = false) {
  const p = sim.phaseOf(s);
  if (p) ui.setClock(p.name, sim.clockText(sim.clock(s)), s.blocks, p.blocks);
  ui.setStats(s, snap);
  ui.setLoops(s.loops, sim.LOOPS);
}

function mood() {
  const good = g.time - lastGood < 2.2, bad = g.time - lastBad < 2.2;
  if (good && (!bad || lastGood >= lastBad)) return "excited";
  if (bad) return "stressed";
  if (mode === "card") return "thinking";
  if (s.energy < 30) return "tired";
  if (Math.min(s.trust, s.team, s.grades) < 38) return "stressed";
  return "confident";
}

function talkers(on, card) {
  for (const id of ["teacher", "friend", "tutorA", "tutorB", "mom"]) world.people[id].userData.talk = false;
  if (on && card) for (const id of WHO[card.who] || []) world.people[id].userData.talk = true;
}

// ---------------------------------------------------------------- the day
function startDay() {
  s = sim.newRun((Date.now() ^ (Math.random() * 1e9)) >>> 0);
  queue.length = 0;
  cardId = null; after = null; quiz = null; nearSpot = null; firstCard = false; lastGood = lastBad = -9; lockUntil = 0;
  ui.reset();
  ui.setStats(s, true);
  ui.setLoops(s.loops, sim.LOOPS);
  ui.setMood("confident");
  beginPhase(true);
}

function beginPhase(first = false) {
  const p = sim.nextPhase(s);
  if (!p) return finish();
  const swap = () => {
    world.setPlace(p.place, p.id);
    world.setLight(p.light);
    const sp = world.room().spawn[p.id];
    me.x = sp[0]; me.z = sp[1]; me.ry = p.place === "school" ? -Math.PI / 2 : 0.4;
    me.tx = me.tz = me.go = null; me.pose = "stand"; me.face = null;
    place();
    refreshSpots();
    syncHud(true);
    focus.x = me.x; focus.z = me.z; focus.zoom = p.place === "home" ? 1.07 : 1;
    world.snapCamera(focus);
  };
  let line = p.line;
  if (p.id === "evening" && s.flags.grounded) line = "Your grades slipped under 50. Mom has your laptop until the homework is done.";
  wipe = { t0: g.time, title: p.name, sub: sim.clockText(p.from), line, swap, swapped: false, first, art: "phase-" + p.id };
  // fetch this part's scenes now, and the next part's title picture, while the curtain is up
  const nextP = sim.PHASES[sim.PHASES.indexOf(p) + 1];
  const mine = Object.keys(sim.CARDS).filter((id) => sim.CARDS[id].phase === p.id && (!sim.CARDS[id].pool || Object.values(s.pick).includes(id)) && (sim.CARDS[id].spot !== "locker" || id === s.pick.locker));
  ui.preload([...mine.map((id) => "card-" + id), nextP ? "phase-" + nextP.id : "list-echo", "list-missed"]);
  if (first) { swap(); wipe.swapped = true; wipe.t0 = g.time - 0.45; }
  mode = "wipe";
  ui.hideCard(); ui.hideTags(); ui.setPrompt(null);
  sfx.play("whoosh");
}

const WIPE_HOLD = 2.9;   // seconds the day-part picture stays up (any key skips after 1 s)
function tickWipe() {
  const t = g.time - wipe.t0;
  if (!wipe.swapped && t >= 0.45) { wipe.swap(); wipe.swapped = true; }
  const skip = t > 1.0 && (g.keys.pressed("Space", "Enter", "KeyE") || g.pointer.pressed);
  if (skip && t < WIPE_HOLD) wipe.t0 = g.time - WIPE_HOLD;
  if (t >= WIPE_HOLD + 0.6) { wipe = null; mode = "walk"; ui.wipe(0); }
}
const wipeAlpha = () => {
  if (!wipe) return 0;
  const t = g.time - wipe.t0;
  return t < 0.45 ? t / 0.45 : t < WIPE_HOLD ? 1 : Math.max(0, 1 - (t - WIPE_HOLD) / 0.6);
};

function openCard(id, viaCall = false) {
  const c = sim.CARDS[id];
  const why = sim.locked(s, id);
  if (why) { g.toast(why, 1800, "bad"); sfx.play("wrong"); return; }
  cardId = id;
  viaPhone = viaCall;
  mode = "card";
  firstCard = true;
  me.tx = me.tz = me.go = null;
  const m = world.markers[c.spot];
  // turn to the thing you are using, or to the camera when it is in your hands
  if (!viaCall && m) { me.face = FACE_CAMERA.has(c.spot) ? [me.x + 1.3, me.z + 3] : m.face; me.pose = SPOT_POSE[c.spot] || "think"; }
  else { me.face = [me.x + 1.3, me.z + 3]; me.pose = "phone"; }
  talkers(true, viaCall ? null : c);
  showCard();
  sfx.play(c.kind === "event" ? "pop" : "click");
}

function showCard() {
  const c = sim.CARDS[cardId];
  const tried = s.mathTried[cardId];
  // the picture for each way this can go, fetched while the player is still reading
  ui.preload(c.options.map((o, i) => `out-${cardId}-${i}`));
  ui.showCard({
    art: "card-" + cardId, kind: c.kind, tag: viaPhone ? "Your phone buzzes. " + c.tag : c.tag, title: c.title, text: c.text, free: !!c.free,
    math: c.math ? tried || "open" : null,
    opts: sim.optionsOf(s, cardId).map((o) => ({ label: o.label, index: o.index, used: o.used, hint: tried === "right" ? sim.forecast(s, cardId, o.index) : null })),
  });
  ui.setPrompt(null);
}

function closeCard() {
  ui.hideCard();
  talkers(false);
  cardId = null;
  me.pose = "stand"; me.face = null;
  mode = "walk";
}

function feel(rec) {
  const m = rec.moved || {};
  const net = (m.trust || 0) + (m.team || 0) + (m.energy || 0) * 0.5 + (m.grades || 0) + (m.students || 0) * 0.4 + (rec.loop ? 12 : 0);
  ui.pop(m, g.time);
  if (rec.loop) { sfx.play("power"); lastGood = g.time; me.pose = "cheer"; }
  else if (net > 0) { sfx.play("coin"); lastGood = g.time; me.pose = "cheer"; }
  else if (net < 0) { sfx.play("hit"); lastBad = g.time; me.pose = "slump"; g.shake(0.12, 0.3); }
  else me.pose = "stand";
  syncHud();
}

function pick(index, extra) {
  const c = sim.CARDS[cardId];
  const o = c.options[index];
  if (!o || (s.done[cardId] || []).includes(index)) return;
  if (o.quiz && !extra) return startQuiz(index, o.quiz);
  const rec = sim.choose(s, cardId, index, extra);
  talkers(false);
  feel(rec);
  refreshSpots();
  mode = "result";
  lockUntil = g.time + 0.3;
  ui.showResult({ art: `out-${cardId}-${index}`, artFallback: "card-" + cardId, kind: c.kind, tag: c.tag, label: rec.label, text: rec.text, moved: rec.moved, loop: rec.loop, truth: c.truth });
  after = () => afterChoice(rec);
}

function afterChoice(rec) {
  ui.hideCard();
  cardId = null;
  me.pose = "stand"; me.face = null;
  if (rec.phaseDone) return endPhase(rec.crashed);
  const call = sim.callDue(s);
  if (call) {
    sim.startCall(s);
    refreshSpots();
    sfx.play("bounce");
    return openCard(call, true);
  }
  mode = "walk";
}

function endPhase(crashed) {
  const p = sim.phaseOf(s);
  const missed = sim.endPhase(s);
  refreshSpots();
  if (p.id === "night") {
    const ech = sim.echoes(s);
    for (const e of ech) ui.pop(e.moved, g.time);
    syncHud();
    if (!ech.length) return finish();
    mode = "list";
    lockUntil = g.time + 0.4;
    sfx.play("whoosh");
    ui.showList({ art: "list-echo", kind: "echo", tag: "While you sleep", title: "The day comes back.", sub: "What you chose today keeps going after you stop.", items: ech, button: "See your day" });
    after = finish;
    return;
  }
  if (!missed.length && !crashed) return beginPhase();
  for (const m of missed) ui.pop(m.moved, g.time);
  if (missed.some((m) => Object.values(m.moved).some((v) => v < 0))) { sfx.play("hit"); lastBad = g.time; }
  syncHud();
  mode = "list";
  lockUntil = g.time + 0.4;
  ui.showList({
    art: missed.length ? "list-missed" : null, kind: "missed", tag: p.name,
    title: crashed ? "You ran out of energy." : "Time is up.",
    sub: crashed ? "You fell asleep sitting up. Everything you had not reached happened without you." : missed.length ? "You cannot do everything. This happened without you." : "",
    items: missed,
  });
  after = () => { ui.hideCard(); beginPhase(); };
}

function startQuiz(index, n) {
  quiz = { id: cardId, index, left: n, total: n, correct: 0 };
  askQuiz();
}
function askQuiz() {
  mode = "asking";
  const p = math.problem({ level: 2, card: true });
  g.ask(p, { title: `Quiz question ${quiz.total - quiz.left + 1} of ${quiz.total}` }).then((ok) => queue.push({ type: "quizDone", ok }));
}

function runNumbers() {
  const c = sim.CARDS[cardId];
  if (!c.math || s.mathTried[cardId]) return;
  const p = sim.mathFor(s, cardId);
  mode = "asking";
  g.ask({ text: p.text, choices: p.choices, check: p.check }, { title: "Run the numbers" }).then((ok) => queue.push({ type: "mathDone", ok }));
  const qEl = g.stage.querySelector(".ak-overlay .ak-q");
  if (qEl) {
    const story = document.createElement("p");
    story.className = "ceo-story";
    story.textContent = p.story;
    qEl.parentNode.insertBefore(story, qEl);
    qEl.classList.add("ceo-eq");
  }
}

function finish() {
  ui.hideCard(); ui.hideTags(); ui.setPrompt(null);
  mode = "idle";
  const proj = sim.project(s);
  const ending = sim.ending(s);
  const found = g.load("endings", []);
  const isNew = !found.includes(ending.id);
  if (isNew) { found.push(ending.id); g.save("endings", found); }
  g.save("days", g.load("days", 0) + 1);
  const won = ending.id === "builder" || ending.id === "mechanic" ? true : ending.id === "firefighter" ? undefined : false;
  g.over({ score: proj.final, title: ending.name, won });
  const overlay = g.stage.querySelector(".ak-overlay");
  overlay.className = "ak-layer ak-overlay on ceo-over";
  overlay.innerHTML = ui.report({ ending, proj, s, start: sim.START, truths: s.truths, found, isNew });
  ui.mountFits(overlay.querySelector(".ceo-r-fits"), wear, true);
}

// ---------------------------------------------------------------- input
function handle(a) {
  if (a.type === "open") {              // test hook and tap-to-open
    if (mode !== "walk" || !s.open.includes(a.id)) return;
    const m = world.markers[sim.CARDS[a.id].spot];
    if (m && a.jump) { me.x = m.stand[0]; me.z = m.stand[1]; place(); }
    return openCard(a.id);
  }
  if (a.type === "choose") { if (mode === "card") pick(a.i); return; }
  if (a.type === "math") { if (mode === "card") runNumbers(); return; }
  if (a.type === "leave") { if (mode === "card") { closeCard(); sfx.play("click"); } return; }
  if (a.type === "next") {
    if ((mode === "result" || mode === "list") && g.time >= lockUntil && after) { const f = after; after = null; sfx.play("click"); f(); }
    return;
  }
  if (a.type === "mathDone") {
    if (!cardId) return;
    s.mathTried[cardId] = a.ok ? "right" : "wrong";
    mode = "card";
    if (a.ok) lastGood = g.time;
    showCard();
    return;
  }
  if (a.type === "quizDone") {
    if (!quiz) return;
    if (a.ok) quiz.correct += 1;
    quiz.left -= 1;
    if (quiz.left > 0) return askQuiz();
    const qz = quiz; quiz = null;
    mode = "card";
    cardId = qz.id;
    return pick(qz.index, { correct: qz.correct });
  }
}

function keys() {
  const k = g.keys;
  if (mode === "card") {
    const opts = sim.optionsOf(s, cardId);
    [["Digit1", "Numpad1"], ["Digit2", "Numpad2"], ["Digit3", "Numpad3"], ["Digit4", "Numpad4"]].forEach((codes, n) => { if (k.pressed(...codes) && opts[n] && !opts[n].used) queue.push({ type: "choose", i: opts[n].index }); });
    if (k.pressed("KeyN")) queue.push({ type: "math" });
    if (k.pressed("KeyQ", "Backspace")) queue.push({ type: "leave" });
  } else if (mode === "result" || mode === "list") {
    if (k.pressed("Space", "Enter", "KeyE")) queue.push({ type: "next" });
  } else if (mode === "walk") {
    if (k.pressed("KeyE", "Space", "Enter") && nearSpot && spotCards[nearSpot]) queue.push({ type: "open", id: spotCards[nearSpot][0] });
  }
}

function walk(dt) {
  const ax = g.keys.axis(["ArrowLeft", "KeyA"], ["ArrowRight", "KeyD"]);
  const az = g.keys.axis(["ArrowUp", "KeyW"], ["ArrowDown", "KeyS"]);
  if (ax || az) { me.tx = me.tz = me.go = null; }
  if (g.pointer.pressed) {
    // a click on a marker (or its spot on the floor) walks there and opens it
    let best = null, bd = 0.085;
    const aspect = size[0] / size[1];
    for (const [id, m] of Object.entries(world.markers)) {
      if (!m.on) continue;
      for (const pt of [[m.mark[0], m.mark[1], m.mark[2]], [m.stand[0], 0.1, m.stand[1]]]) {
        const [fx, fy] = world.project(...pt);
        const d = Math.hypot((fx - g.pointer.x) * aspect, fy - g.pointer.y);
        if (d < bd) { bd = d; best = id; }
      }
    }
    if (best) { const m = world.markers[best]; me.tx = m.stand[0]; me.tz = m.stand[1]; me.go = best; }
    else { const p = world.pick(g.pointer.x, g.pointer.y); if (p) { [me.tx, me.tz] = world.collide(p[0], p[1]); me.go = null; } }
    me.stuck = 0;
  }
  let vx = ax, vz = az;
  if (me.tx != null) {
    const dx = me.tx - me.x, dz = me.tz - me.z, d = Math.hypot(dx, dz);
    if (d < 0.12) { me.tx = me.tz = null; if (me.go && spotCards[me.go]) queue.push({ type: "open", id: spotCards[me.go][0] }); me.go = null; }
    else { vx = dx / d; vz = dz / d; }
  }
  const len = Math.hypot(vx, vz);
  if (len > 0.01) {
    vx /= len; vz /= len;
    const [nx, nz] = world.collide(me.x + vx * SPEED * dt, me.z + vz * SPEED * dt);
    const movedBy = Math.hypot(nx - me.x, nz - me.z);
    me.x = nx; me.z = nz;
    let d = Math.atan2(vx, vz) - me.ry;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    me.ry += d * (1 - Math.exp(-14 * dt));
    me.moving += (1 - me.moving) * (1 - Math.exp(-12 * dt));
    if (me.tx != null) {
      me.stuck = movedBy < SPEED * dt * 0.25 ? me.stuck + dt : 0;
      if (me.stuck > 0.5) { // furniture in the way: close enough counts
        if (me.go && spotCards[me.go] && Math.hypot(world.markers[me.go].stand[0] - me.x, world.markers[me.go].stand[1] - me.z) < 2.6) queue.push({ type: "open", id: spotCards[me.go][0] });
        me.tx = me.tz = me.go = null;
      }
    }
  } else me.moving += (0 - me.moving) * (1 - Math.exp(-12 * dt));

  nearSpot = null;
  let bd = REACH;
  for (const [id, m] of Object.entries(world.markers)) {
    if (!m.on) continue;
    const d = Math.hypot(m.stand[0] - me.x, m.stand[1] - me.z);
    if (d < bd) { bd = d; nearSpot = id; }
  }
}

// ---------------------------------------------------------------- loop
function update(dt) {
  if (!s) return;
  while (queue.length) handle(queue.shift());
  if (g.state !== "playing") return;
  keys();
  if (mode === "wipe") tickWipe();
  if (mode === "walk") walk(dt); else { me.moving += (0 - me.moving) * (1 - Math.exp(-12 * dt)); nearSpot = null; }

  if (me.face && mode !== "walk") {
    let d = Math.atan2(me.face[0] - me.x, me.face[1] - me.z) - me.ry;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    me.ry += d * (1 - Math.exp(-9 * dt));
  }
  place();
  const pose = mode === "walk" || mode === "wipe" ? "stand" : me.pose;
  animatePerson(ivan, dt, g.time, me.moving, me.moving > 0.2 ? "stand" : pose);
  for (const [id, m] of Object.entries(world.markers)) {
    m.near += ((id === nearSpot ? 1 : 0) - m.near) * (1 - Math.exp(-10 * dt));
    m.gem.visible = m.ring.visible = m.on && mode === "walk";
  }

  const open = mode === "card" || mode === "result" || mode === "list" || mode === "asking";
  focus.x = me.x; focus.z = me.z; focus.zoom = open ? 0.64 : world.place === "home" ? 1.07 : 1;
  focus.shakeX = g.shakeX; focus.shakeY = g.shakeY;
  world.update(dt, g.time, focus);

  ui.tick(dt, g.time);
  ui.setMood(mood());
  ui.busy(open);
  if (mode === "walk") {
    if (nearSpot && spotCards[nearSpot]) {
      const c = sim.CARDS[spotCards[nearSpot][0]];
      const why = sim.locked(s, spotCards[nearSpot][0]);
      ui.setPrompt(why ? `<span class="lock">${why}</span>` : `<kbd>E</kbd>${c.tag}`);
    } else if (!firstCard) ui.setPrompt(g.coarse ? "Tap a marker to walk there. Amber needs an answer. Blue is your choice." : "Walk to a marker with WASD or the arrow keys. Amber needs an answer. Blue is your choice.");
    else ui.setPrompt(null);
  } else if (mode !== "card") ui.setPrompt(null);
}

let lastFrame = 0, avg = 16, frames = 0, capped = 0;
function render() {
  if (s && g.state === "playing") {
    const now = performance.now(), ft = now - lastFrame;
    lastFrame = now;
    if (world.settling()) { frames = 0; capped = 0; avg = 16; } // models still unpacking: not a fair reading
    else if (ft > 0 && ft < 250) {
      avg = avg * 0.95 + ft * 0.05;
      if (ft > 31 && ft < 36) capped++;
      // slow frames lower the quality, but a screen that is simply capped at 30 a second is not slow
      if (++frames > 150 && avg > 27) {
        if (capped > frames * 0.8) { frames = 0; capped = 0; }
        else if (world.lowerQuality()) { frames = 0; capped = 0; avg = 16; } else frames = -1e9;
      }
    }
  }
  ui.wipe(wipeAlpha(), wipe);
  if (s && mode === "walk") {
    for (const [id, m] of Object.entries(world.markers)) {
      if (!m.on) { ui.tag(id, "", "", 0, 0, false, false); continue; }
      const [fx, fy, front] = world.project(m.mark[0], m.gem.position.y + 0.5, m.mark[2]);
      const ids = spotCards[id] || [];
      const kind = ids.length ? (sim.locked(s, ids[0]) ? "locked" : sim.CARDS[ids[0]].kind) : "work";
      ui.tag(id, SPOT_NAMES[id] || id, kind, Math.max(0.06, Math.min(0.94, fx)), Math.max(0.09, fy), id === nearSpot, front && fx > -0.05 && fx < 1.05);
    }
  } else ui.hideTags();
  world.render();
}

g.onStart = startDay;
g.onPause = () => {};
g.loop(update, render);

// Test hooks: window.__arcade.debug
g.debug = {
  get s() { return s; }, get mode() { return mode; }, get card() { return cardId; }, me, world, sim,
  act: (type, i) => queue.push({ type, i }),
  open: (id) => queue.push({ type: "open", id, jump: true }),
  show: (id, tried) => { cardId = id; viaPhone = false; mode = "card"; if (tried) s.mathTried[id] = tried; showCard(); },
  get quality() { return world.quality; },
  get outfit() { return outfit.id; }, wear: (id) => wear(outfitById(id)),
};
