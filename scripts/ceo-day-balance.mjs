#!/usr/bin/env node
// Plays thousands of CEO for a Day runs with a few simple play styles and prints how they end.
//   node scripts/ceo-day-balance.mjs [runs]
// Checks: every ending is reachable, no style always wins, every story problem has exactly one right answer.
import * as sim from "../public/arcade/ceo-day/sim.js";

const RUNS = Number(process.argv[2]) || 3000;
const METERS = ["trust", "team", "energy", "grades"];
const fxOf = (s, id, i) => {
  const o = sim.CARDS[id].options[i];
  const out = typeof o.out === "function" ? o.out(s, s.rolls[id], { correct: 2 }) : o.out;
  return { fx: typeof out.fx === "function" ? out.fx(s) : out.fx || {}, loop: out.loop, set: out.set || [] };
};
const sum = (fx, keys) => keys.reduce((a, k) => a + (fx[k] || 0), 0);
const BAD = ["promised", "bugOpen", "fakeStat", "badProblems", "mailLocked", "ads"];

// Each style scores a (card, option) pair; the best score is played. r is the run's dice.
const STYLES = {
  random: (s, id, i, r) => r(),
  growth: (s, id, i, r) => (fxOf(s, id, i).fx.students || 0) + r() * 2,
  careful: (s, id, i, r) => sum(fxOf(s, id, i).fx, METERS) - fxOf(s, id, i).set.filter((f) => BAD.includes(f)).length * 10 + r() * 2,
  builder: (s, id, i, r) => { const f = fxOf(s, id, i); return (f.loop ? f.loop.power * 12 : 0) + (f.set.some((x) => ["teacherInsight", "insight", "sawData"].includes(x)) ? 14 : 0) + sum(f.fx, ["trust", "team"]) * 0.3 + r() * 2; },
  balanced: (s, id, i, r) => {
    const f = fxOf(s, id, i);
    let v = (f.loop ? f.loop.power * 10 : 0) + (f.set.some((x) => ["teacherInsight", "insight", "sawData"].includes(x)) ? 10 : 0) - f.set.filter((x) => BAD.includes(x)).length * 12;
    for (const k of METERS) v += (f.fx[k] || 0) * (s[k] < 45 ? 2.2 : s[k] < 60 ? 1 : 0.35);
    return v + (f.fx.students || 0) * 0.25 + r() * 2;
  },
  grind: (s, id, i, r) => { const f = fxOf(s, id, i); return (f.fx.students || 0) + (f.loop ? 20 : 0) - (f.fx.energy > 0 ? 30 : 0) - (f.fx.grades > 0 ? 30 : 0) + r(); },
};

function play(seed, style) {
  const s = sim.newRun(seed);
  const r = sim.rng(seed * 31 + 7);
  const score = STYLES[style];
  let events = 0, chosen = 0;
  while (sim.nextPhase(s)) {
    for (let guard = 0; guard < 40 && s.blocks > 0; guard++) {
      if (sim.callDue(s)) sim.startCall(s);
      let best = null;
      for (const id of s.open) {
        if (sim.locked(s, id)) continue;
        for (const o of sim.optionsOf(s, id)) {
          if (o.used) continue;
          // events are urgent: every style feels them a little
          const v = score(s, id, o.index, r) + (sim.CARDS[id].kind === "event" && style !== "random" ? 3 : 0);
          if (!best || v > best.v) best = { id, i: o.index, v };
        }
      }
      if (!best) break;
      const quiz = sim.CARDS[best.id].options[best.i].quiz;
      sim.choose(s, best.id, best.i, quiz ? { correct: [1, 2, 2, 3, 3][Math.floor(r() * 5)] } : undefined);
      chosen++;
    }
    events += sim.endPhase(s).length;
    if (sim.phaseOf(s).id === "night") sim.echoes(s);
  }
  const p = sim.project(s);
  return { end: sim.ending(s).id, final: p.final, power: p.power, s, events, chosen };
}

// 1. story problems: one right answer, four different whole numbers
let mathBad = 0, mathN = 0;
for (let seed = 1; seed <= 400; seed++) {
  const s = sim.newRun(seed);
  for (const id of Object.keys(sim.CARDS)) {
    const m = sim.mathFor(s, id);
    if (!m) continue;
    mathN++;
    const ok = m.choices.length === 4 && new Set(m.choices).size === 4 && m.choices.every((c) => Number.isInteger(c) && c >= 0) && m.choices.filter(m.check).length === 1;
    if (!ok) { mathBad++; if (mathBad < 6) console.log("BAD PROBLEM", id, seed, m.story, m.choices, m.answer); }
  }
}
console.log(`story problems checked: ${mathN}, bad: ${mathBad}`);

// 2. how each style ends
const seen = new Set();
for (const style of Object.keys(STYLES)) {
  const ends = {}, fin = [];
  const avg = { students: 0, trust: 0, team: 0, energy: 0, grades: 0, power: 0, missed: 0 };
  for (let i = 0; i < RUNS; i++) {
    const g = play(1000 + i * 7919, style);
    ends[g.end] = (ends[g.end] || 0) + 1;
    seen.add(g.end);
    fin.push(g.final);
    for (const k of ["students", ...METERS]) avg[k] += g.s[k] / RUNS;
    avg.power += g.power / RUNS; avg.missed += g.events / RUNS;
  }
  fin.sort((a, b) => a - b);
  const pct = (q) => fin[Math.floor(q * (fin.length - 1))];
  console.log(`\n${style.padEnd(9)} day-30 students: p10 ${pct(0.1)}  median ${pct(0.5)}  p90 ${pct(0.9)}  max ${pct(1)}`);
  console.log("  endings:", Object.entries(ends).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${Math.round((v / RUNS) * 100)}%`).join(", "));
  console.log("  end of day:", Object.entries(avg).map(([k, v]) => `${k} ${v.toFixed(0)}`).join("  "));
}
const all = Object.keys(sim.ENDINGS);
const missing = all.filter((e) => !seen.has(e));
console.log(`\nendings reached: ${seen.size} of ${all.length}${missing.length ? "  MISSING: " + missing.join(", ") : ""}`);
process.exit(mathBad || missing.length ? 1 : 0);
