// CEO for a Day: the rules. Pure functions over a plain state object, so a node script can play thousands of days.
import { START, PHASES, CARDS, ECHOES, ENDINGS, LOOPS } from "./content.js";

export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const METERS = ["trust", "team", "energy", "grades"];

export function newRun(seed = Date.now()) {
  const r = rng(seed);
  const pool = Object.keys(CARDS).filter((id) => CARDS[id].pool);
  // One pooled event waits on the tablet. Another one calls you in the middle of the evening.
  const a = pool.splice(Math.floor(r() * pool.length), 1)[0];
  const b = pool.splice(Math.floor(r() * pool.length), 1)[0];
  const s = {
    seed, ...START, loops: [], flags: {}, phase: -1, blocks: 0, used: 0,
    open: [], done: {}, log: [], truths: [], rolls: {}, mathTried: {},
    pick: { locker: r() < 0.5 ? "s_slow" : "s_reporter", tablet: a, call: b },
    called: false, crashed: false, over: false,
  };
  for (const id of Object.keys(CARDS)) s.rolls[id] = r();
  s.mathSeed = Math.floor(r() * 1e9);
  return s;
}

export const phaseOf = (s) => PHASES[s.phase];
export const loopPower = (s) => s.loops.reduce((a, l) => a + l.power, 0);

/** Minutes since midnight for the HUD clock. */
export function clock(s) {
  const p = phaseOf(s);
  if (!p) return PHASES[0].from;
  return Math.round(p.from + (p.to - p.from) * (s.used / p.blocks));
}
export function clockText(min) {
  const h = Math.floor(min / 60), m = min % 60;
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}

/** Applies a change and returns what really moved (after the 0..100 clamps). */
export function apply(s, fx = {}) {
  const moved = {};
  for (const k of Object.keys(fx)) {
    if (!fx[k]) continue;
    const before = s[k];
    s[k] = k === "students" ? Math.max(0, Math.round(before + fx[k])) : clamp(before + fx[k], 0, 100);
    if (s[k] !== before) moved[k] = s[k] - before;
  }
  return moved;
}

function cardIdsFor(s, phaseId) {
  const ids = Object.keys(CARDS).filter((id) => CARDS[id].phase === phaseId && !CARDS[id].pool && id !== "s_slow" && id !== "s_reporter");
  if (phaseId === "school") ids.push(s.pick.locker);
  if (phaseId === "evening") ids.push(s.pick.tablet);
  return ids;
}

/** Moves to the next part of the day. Returns the phase, or null when the day is over. */
export function nextPhase(s) {
  s.phase += 1;
  const p = phaseOf(s);
  if (!p) { s.over = true; return null; }
  s.blocks = p.blocks;
  s.used = 0;
  s.crashed = false;
  s.open = cardIdsFor(s, p.id);
  s.done = {};
  if (p.id === "evening" && s.grades < 50) s.flags.grounded = true;
  return p;
}

/** True when this card cannot be opened right now, with the reason to show. */
export function locked(s, id) {
  if (id === "e_build" && s.flags.grounded) return "Laptop is with Mom until homework is done";
  return "";
}

/** The options still on a card (work menus lose each option once it is used). */
export function optionsOf(s, id) {
  const used = s.done[id] || [];
  return CARDS[id].options.map((o, i) => ({ ...o, index: i, used: used.includes(i) }));
}

const resolve = (s, id, o, extra) => (typeof o.out === "function" ? o.out(s, s.rolls[id], extra) : o.out);

/** What an option would do, for the forecast you earn by running the numbers. Does not change anything. */
export function forecast(s, id, index) {
  const o = CARDS[id].options[index];
  const out = resolve(s, id, o, { correct: 2 });
  const fx = typeof out.fx === "function" ? out.fx(s) : out.fx || {};
  const ECHO = ["promised", "bugOpen", "fakeStat", "badProblems", "mailLocked", "ads"];
  return {
    up: Object.keys(fx).filter((k) => fx[k] > 0),
    down: Object.keys(fx).filter((k) => fx[k] < 0),
    loop: !!out.loop,
    echo: (out.set || []).some((f) => ECHO.includes(f)),
  };
}

function settle(s, out, entry) {
  const fx = typeof out.fx === "function" ? out.fx(s) : out.fx || {};
  const moved = apply(s, fx);
  for (const f of out.set || []) s.flags[f] = true;
  for (const f of out.clear || []) delete s.flags[f];
  let loop = null;
  if (out.loop) {
    const had = s.loops.find((l) => l.id === out.loop.id);
    if (had) had.power = Math.max(had.power, out.loop.power);
    else s.loops.push({ ...out.loop });
    loop = { ...out.loop, name: LOOPS[out.loop.id] };
  }
  const text = typeof out.text === "function" ? out.text(s) : out.text;
  const rec = { ...entry, text, moved, loop, at: clock(s) };
  s.log.push(rec);
  return rec;
}

/** Take an option on a card. Returns { text, moved, loop, crashed, phaseDone }. */
export function choose(s, id, index, extra) {
  const card = CARDS[id];
  const o = card.options[index];
  const out = resolve(s, id, o, extra);
  const rec = settle(s, out, { id, title: card.title, label: o.label, kind: card.kind });
  if (card.truth && !s.truths.includes(card.truth)) s.truths.push(card.truth);
  (s.done[id] ||= []).push(index);
  const left = card.options.length - s.done[id].length;
  if (!card.multi || left === 0) s.open = s.open.filter((x) => x !== id);
  if (!card.free) { s.blocks -= 1; s.used += 1; }
  rec.at = clock(s);
  if (s.energy <= 0 && phaseOf(s).id !== "night") {
    s.crashed = true;
    s.blocks = 0;
  }
  return { ...rec, crashed: s.crashed, phaseDone: s.blocks <= 0 };
}

/** The evening phone call: one pooled event that finds you wherever you are. */
export function callDue(s) {
  return phaseOf(s)?.id === "evening" && !s.called && s.used >= 2 && s.blocks > 0 ? s.pick.call : null;
}
export function startCall(s) { s.called = true; s.open.push(s.pick.call); return s.pick.call; }

/** Close the phase: everything urgent you did not get to happens without you. */
export function endPhase(s) {
  const missed = [];
  for (const id of s.open) {
    const card = CARDS[id];
    if (!card.ignore || s.done[id]) continue;
    missed.push(settle(s, card.ignore, { id, title: card.title, label: "Not done", kind: "missed" }));
  }
  s.open = [];
  return missed;
}

/** The night: earlier choices come back. */
export function echoes(s) {
  const list = [];
  for (const e of ECHOES) if (e.when(s)) list.push(settle(s, e, { id: "echo", title: "Later", label: "", kind: "echo" }));
  return list;
}

/** Thirty days that look like today. Returns the daily series and what shaped it. */
export function project(s) {
  const power = loopPower(s);
  const series = [s.students];
  let n = s.students;
  for (let day = 1; day <= 30; day++) {
    const word = n * 0.002 * (s.trust / 60);
    const loops = power * 2.2 * (0.5 + s.trust / 100) * (s.team >= 35 ? 1 : 0.5);
    const churn = s.trust < 35 ? n * 0.006 : 0;
    const you = s.energy < 25 ? 0.45 : 1;
    const laptop = s.grades < 50 && day <= 10 ? 0.25 : 1;
    n = Math.max(0, n + (word + loops) * you * laptop - churn + (s.flags.planned && day === 1 ? 6 : 0));
    series.push(Math.round(n));
  }
  const notes = [];
  if (power > 0) notes.push(`${s.loops.length} ${s.loops.length === 1 ? "thing" : "things"} you built keep bringing students in`);
  else notes.push("Nothing you did today repeats by itself tomorrow");
  if (s.trust < 35) notes.push("Low trust: classes drift away every day");
  if (s.energy < 25) notes.push("You are running on empty: less than half of your days work");
  if (s.grades < 50) notes.push("Grades below 50: no laptop for the first ten days");
  if (s.team < 35) notes.push("The team is checked out: your loops run at half strength");
  return { series, final: series[30], power, notes };
}

export function ending(s) {
  const power = loopPower(s);
  let id;
  if (s.grades < 50) id = "grounded";
  else if (s.energy < 25) id = "burnout";
  else if (s.trust < 40) id = "hype";
  else if (power >= 6 && METERS.every((k) => s[k] >= 50)) id = "builder";
  else if (power >= 4) id = "mechanic";
  else id = "firefighter";
  return { id, ...ENDINGS[id] };
}

/** Builds the four choices for a card's story problem. */
export function mathFor(s, id) {
  const make = CARDS[id].math;
  if (!make) return null;
  const r = rng(s.mathSeed + id.length * 7919 + id.charCodeAt(2) * 104729);
  const p = make(r);
  const wrongs = [];
  for (let w of p.wrongs) {
    w = Math.round(w);
    while (w === p.answer || wrongs.includes(w) || w < 0) w += 3;
    wrongs.push(w);
  }
  const choices = [p.answer, ...wrongs.slice(0, 3)];
  for (let i = choices.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [choices[i], choices[j]] = [choices[j], choices[i]]; }
  return { story: p.story, text: p.text, answer: p.answer, choices, check: (v) => Number(v) === p.answer };
}

export { CARDS, PHASES, LOOPS, ENDINGS, START };
