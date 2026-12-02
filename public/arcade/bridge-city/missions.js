// Bridge City jobs: twelve missions of eight kinds, and the money math that rides along with them.
// The math never stops the car: a small card shows a total to pick with keys 1 to 4 while you drive.
import { math } from "../kit/kit.js";

// ---------- money math ----------
const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
const pick = (r, a) => a[Math.floor(r() * a.length)];
function mc(r, label, text, ans, wrongs, fmt = (v) => "$" + v) {
  const seen = new Set([ans]), w = [];
  for (const x of wrongs) if (x > 0 && Number.isInteger(x) && !seen.has(x) && w.length < 3) { seen.add(x); w.push(x); }
  for (let k = 1; w.length < 3; k++) { const x = ans + (k % 2 ? k + 1 : -(k + 1)); if (x > 0 && !seen.has(x)) { seen.add(x); w.push(x); } }
  const all = math.shuffle(r, [ans, ...w]);
  return { label, text, choices: all.map(fmt), right: all.indexOf(ans), answer: ans };
}
export const QUIZ = {
  order(r, L) { const a = int(r, 2, 4 + L), p = int(r, 3, 7 + 2 * L), b = int(r, 2, 9); return mc(r, "Order total", `${a} × $${p} + $${b}`, a * p + b, [a * (p + b), a * p, a + p + b, a * p + b + a, a * p - b]); },
  fare(r, L) { const base = int(r, 3, 6), rate = int(r, 2, 4), n = int(r, 4, 7 + 2 * L); return mc(r, "Taxi fare", `$${base} + $${rate} × ${n} blocks`, base + rate * n, [(base + rate) * n, rate * n, base + rate + n, base + rate * n + rate]); },
  hours(r, L) { const t = int(r, 2, 3 + L), v = int(r, 3, 6 + L) * 5; return r() < 0.5 ? mc(r, "How long is the trip?", `${v * t} km at ${v} km/h`, t, [t + 1, t - 1, t * 2, t + 2], (x) => x + " h") : mc(r, "How far is the trip?", `${v} km/h for ${t} h`, v * t, [v + t, v * t + v, v * t - v, v * (t + 2)], (x) => x + " km"); },
  total(r, L) { const n = [0, 0, 0, 0].map(() => int(r, 6, 14 + 6 * L)), s = n.reduce((a, b) => a + b, 0); return mc(r, "Four parcels", n.map((x) => "$" + x).join(" + "), s, [s + 10, s - 10, s + 1, s - 2, s + 5]); },
  tip(r, L) { const p = pick(r, L === 1 ? [10, 50, 25] : [10, 20, 25, 50, 15]), base = int(r, 2, 9) * (p === 25 ? 4 : p === 15 ? 20 : 10), a = (p * base) / 100; return mc(r, "The tip", `${p}% tip on $${base}`, a, [a * 2, base - a, a + 5, a / 2, a + 10]); },
  food(r, L) { const a = int(r, 2, 3 + L), p = int(r, 3, 6), b = int(r, 1, 4), q = int(r, 2, 5); return mc(r, "Order up", `${a} × $${p} + ${b} × $${q}`, a * p + b * q, [(a + b) * (p + q), a * p + q, a * p + b + q, a * p + b * q + a, a * q + b * p === a * p + b * q ? a * p + b * q + 3 : a * q + b * p]); },
  fuel(r, L) { const l = int(r, 5, 9 + 2 * L), p = int(r, 2, 4); return mc(r, "Fuel bill", `${l} L at $${p} per L`, l * p, [l + p, l * p + l, l * p - p, l * (p + 1)]); },
  /** A problem from the arcade's own math module. It follows the topic the player picked. */
  kit(r, L, label = "Sponsor bonus") { const p = math.problem({ topic: "quick", level: L, random: r }); return { label, text: p.text, choices: p.choices.map(String), right: p.choices.findIndex((c) => p.check(c)), answer: p.answer, kit: true }; },
};
/** The quiz for a job. If the player chose a topic to practice, every card uses it. */
export function makeQuiz(kind, L, r = Math.random) {
  if (!QUIZ[kind] || math.getTopic() !== "auto") return QUIZ.kit(r, L, kind === "kit" ? "Sponsor bonus" : "Bonus question");
  return QUIZ[kind](r, L);
}
/** Two offers on one price. One is a percent off, one is dollars off. best is the lower price. */
export function makeDeal(price, r = Math.random) {
  const ps = [10, 15, 20, 25, 30, 40].filter((p) => Number.isInteger((price * p) / 100));
  const p = pick(r, ps), off1 = (price * p) / 100, unit = price >= 2000 ? 100 : price >= 400 ? 10 : 5;
  let off2 = off1;
  for (let i = 0; i < 20 && (off2 === off1 || off2 <= 0 || off2 >= price); i++) off2 = Math.round((off1 * pick(r, [0.6, 0.75, 0.85, 1.15, 1.3, 1.5])) / unit) * unit;
  if (off2 === off1 || off2 <= 0) off2 = off1 + unit;
  const offers = [{ label: `${p}% off`, price: price - off1 }, { label: `$${off2.toLocaleString("en-US")} off`, price: price - off2 }];
  if (r() < 0.5) offers.reverse();
  return { list: price, offers, best: offers[0].price <= offers[1].price ? 0 : 1 };
}
/** Re-derive every answer a second way. Returns a list of problems found (empty is good). */
export function checkMath(n = 300) {
  const r = math.rng(7), bad = [];
  const calc = (s) => Function(`"use strict";return (${s.replace(/×/g, "*").replace(/÷/g, "/").replace(/\$/g, "").replace(/ blocks| per L/g, "").replace(/ L at /, "*")})`)();
  for (let i = 0; i < n; i++) for (const L of [1, 2, 3]) {
    for (const k of ["order", "fare", "total", "food", "fuel"]) { const q = QUIZ[k](r, L); if (calc(q.text) !== q.answer || q.choices[q.right] !== "$" + q.answer || new Set(q.choices).size !== 4) bad.push([k, q.text, q.answer]); }
    { const q = QUIZ.tip(r, L), m = q.text.match(/(\d+)% tip on \$(\d+)/); if ((m[1] * m[2]) / 100 !== q.answer || !Number.isInteger(q.answer) || new Set(q.choices).size !== 4 || q.choices[q.right] !== "$" + q.answer) bad.push(["tip", q.text, q.answer]); }
    { const q = QUIZ.hours(r, L), a = q.text.match(/(\d+) km at (\d+) km\/h/), b = q.text.match(/(\d+) km\/h for (\d+) h/); if ((a ? a[1] / a[2] : b[1] * b[2]) !== q.answer || new Set(q.choices).size !== 4 || parseInt(q.choices[q.right]) !== q.answer) bad.push(["hours", q.text, q.answer]); }
    { const q = QUIZ.kit(r, L); if (q.right < 0 || new Set(q.choices).size !== 4) bad.push(["kit", q.text, q.answer]); }
    { const price = pick(r, [500, 600, 1400, 1500, 2400, 3000, 3500, 8000, 9000, 18000, 40000]), d = makeDeal(price, r); if (d.offers[0].price === d.offers[1].price || d.offers.some((o) => o.price <= 0 || o.price >= price || !Number.isInteger(o.price)) || d.offers[d.best].price !== Math.min(d.offers[0].price, d.offers[1].price)) bad.push(["deal", price, d]); }
  }
  return bad;
}

// ---------- the jobs ----------
const rv = (z) => 60 + 20 * Math.sin(z / 80);
export const MISSIONS = [
  { id: "gig", kind: "delivery", name: "First Gig", need: "land", start: [-180, -12], pts: [[-210, -180]], time: 60, pay: 120, xp: 60, quiz: "order", qAt: 4,
    line: "Day one. One scooter, one order of noodles for Maple Row.", after: "Paid. That is how an empire starts." },
  { id: "taxi1", kind: "taxi", name: "Meter Running", need: "land", start: [-60, -90], pts: [[150, 60]], time: 70, pay: 180, xp: 80, quiz: "fare", qAt: 4,
    line: "A teacher is late for class. Get her across the river to the school.", after: "Word gets around. People ask for the blue driver." },
  { id: "photo1", kind: "photo", name: "Postcards", need: "any", start: [-60, -30], targets: ["clock", "band", "arch"], pay: 200, xp: 90,
    line: "The tourist office buys photos. Find three famous spots.", after: "Your photos are on every postcard rack in town." },
  { id: "race1", kind: "race", name: "Bridge Loop", need: "land", start: [0, -90], rad: 9, pts: [[60, -120], [120, -90], [120, -30], [60, 0], [0, -30], [0, -90], [60, -120], [120, -90], [120, -30], [60, 0], [0, -30], [0, -90]], time: 80, add: 2, gold: 46, silver: 58, pay: 260, xp: 110, quiz: "kit", qAt: 6,
    line: "Two laps over two bridges. The riverside club wants to see you drive.", after: "The club gives you a jacket. You are a regular now." },
  { id: "chain", kind: "courier", name: "Courier Chain", need: "land", start: [-120, 90], pts: [[-30, 120], [-150, 180], [-240, 90], [-150, 0]], time: 42, add: 22, pay: 300, xp: 120, quiz: "total", qAt: 5,
    line: "Four parcels, four doors. Each drop buys you more time.", after: "A courier company with one driver. For now." },
  { id: "lunch", kind: "food", name: "Lunch Rush", need: "loan", loan: "truck", start: [-120, -30], rad: 7, pts: [[-30, -60], [-120, 45], [-90, 120]], time: 130, pay: 340, xp: 130,
    line: "The food truck is yours for an hour. Stop, serve, add up the order.", after: "Sold out by one o'clock. You want a truck of your own." },
  { id: "river", kind: "boat", name: "River Run", need: "loan", loan: "boat", start: [52, 30], spawn: [61, 36, Math.PI], rad: 9, end: [-150, 240],
    pts: [[rv(75), 75], [rv(120), 120], [rv(165), 165], [rv(210), 212], [40, 256], [-30, 262], [-100, 258], [-141, 246]], time: 75, add: 3, pay: 320, xp: 130, quiz: "hours", qAt: 5,
    line: "The skipper lends you a skiff. Follow the buoys down the river to the harbor.", after: "Water is just another road. You could own a boat." },
  { id: "roof", kind: "roof", name: "Rooftop Dash", need: "foot", start: [-90, 67], time: 90, pay: 300, xp: 140,
    line: "Bounce on the blue pad, then jump roof to roof. Grab all nine stars.", after: "From up here you can see every block you want to buy." },
  { id: "taxi2", kind: "taxi", name: "Hill Call", need: "land", start: [180, -150], pts: [[-150, 180]], time: 85, pay: 380, xp: 150, quiz: "hours", qAt: 5,
    line: "A captain up in The Hills must catch a ship at the harbor.", after: "The captain tips well and tells the whole crew." },
  { id: "rush", kind: "delivery", name: "Rush Order", need: "land", start: [-240, -90], pts: [[210, 120]], time: 62, pay: 420, xp: 160, quiz: "tip", qAt: 5,
    line: "A birthday cake, coast to coast, before the candles go out.", after: "On time. The whole party waves at your van." },
  { id: "photo2", kind: "photo", name: "Skyline Shots", need: "any", start: [-240, 150], targets: ["light", "crane", "bell", "mast"], pay: 450, xp: 170,
    line: "The city magazine wants four big landmarks for its cover story.", after: "The cover story is about you. Local driver builds a business." },
  { id: "race2", kind: "race", name: "Grand Circuit", need: "land", start: [-210, -180], rad: 10, time: 150, add: 2, gold: 92, silver: 118, pay: 600, xp: 220, quiz: "fuel", qAt: 8,
    pts: [[-120, -180], [0, -180], [0, -120], [60, -120], [120, -120], [120, -180], [240, -180], [240, -60], [240, 60], [240, 180], [120, 180], [120, 120], [60, 120], [0, 120], [0, 180], [-120, 180], [-240, 180], [-240, 60], [-240, -60], [-240, -180], [-210, -180]],
    line: "One lap of the whole island. Three bridges, every district.", after: "Champion of Bridge City. The island knows your name." },
];
export const KIND = { delivery: "Delivery", taxi: "Taxi fare", photo: "Photo hunt", race: "Race", courier: "Courier chain", food: "Food truck", boat: "Boat run", roof: "Rooftop course" };
export const KIND_COLOR = { delivery: "#f59e0b", taxi: "#fde047", photo: "#ec4899", race: "#ef4444", courier: "#fb923c", food: "#10b981", boat: "#38bdf8", roof: "#a78bfa" };

/**
 * env: { st, world, player(): { x, y, z, speed, driving, boat, type }, level(), keys, reward(o), fail(text),
 *        loan(type, x, z, h), unloan(end), fx(kind, x, y, z), sfx }
 */
export function createMissions(env) {
  const { st, world } = env;
  const M = { active: null };
  const P0 = () => env.player();
  const uniqueDone = () => MISSIONS.filter((m) => st.done[m.id]).length;
  M.available = (i) => i <= uniqueDone() + 1;
  M.open = () => MISSIONS.filter((m, i) => M.available(i));
  M.nearStart = (x, z, r = 5.5) => (M.active ? null : M.open().find((m) => Math.hypot(m.start[0] - x, m.start[1] - z) < r) || null);
  M.quizLevel = () => Math.max(1, Math.min(3, 1 + Math.floor(uniqueDone() / 4)));

  /** Why a job cannot start right now, or "" if it can. */
  M.blocked = (m, P) => (m.need === "land" && (!P.driving || P.boat) ? "Bring something with wheels" : m.need === "foot" && P.driving ? "This one is on foot" : "");
  M.start = (m) => {
    const A = { def: m, t: 0, left: m.time || 0, i: 0, phase: "go", quiz: null, q: "none", lastT: 0, tips: 0, served: 0 };
    if (m.quiz) { A.quiz = makeQuiz(m.quiz, M.quizLevel()); A.q = "pending"; }
    if (m.kind === "roof") A.stars = world.COURSE.stars.map((s) => ({ p: s, got: false }));
    if (m.kind === "photo") A.targets = m.targets.map((id) => world.LANDMARKS.find((l) => l.id === id));
    if (m.need === "loan") { const s = m.spawn || [m.start[0], m.start[1], 0]; env.loan(m.loan, s[0], s[1], s[2]); }
    M.active = A;
    env.sfx.play("power");
    return A;
  };
  const cleanup = () => { const A = M.active; M.active = null; if (A && A.def.need === "loan") env.unloan(A.def.end || A.def.start); };
  M.abandon = () => { if (!M.active) return; cleanup(); env.fail("Job dropped. It is still on the map."); };
  const fail = (text) => { cleanup(); env.fail(text); };
  function complete() {
    const A = M.active, m = A.def;
    let medal = "";
    if (m.kind === "race") medal = A.t <= m.gold ? "Gold" : A.t <= m.silver ? "Silver" : "Bronze";
    const first = !st.done[m.id];
    st.done[m.id] = (st.done[m.id] || 0) + 1;
    if (m.kind === "race" && (!st.times[m.id] || A.t < st.times[m.id])) st.times[m.id] = Math.round(A.t * 10) / 10;
    const P = env.player();
    cleanup();
    env.reward({ def: m, first, medal, time: A.t, mathRight: A.q === "right", mathAsked: A.q !== "none" && A.q !== "pending", tips: A.tips, perk: P.perk === (m.kind === "food" ? "delivery" : m.kind) });
  }
  M.answer = (i) => {
    const A = M.active;
    if (!A || A.q !== "open") return;
    const ok = i === A.quiz.right;
    A.q = ok ? "right" : "wrong";
    A.qShown = 1.4;
    env.sfx.play(ok ? "correct" : "wrong");
    if (A.phase === "serve") { if (ok) A.tips += 30; A.served++; A.i++; A.phase = "go"; env.fx("check", P0().x, 0, P0().z, A.i); }
    if (A.phase === "last") A.lastT = 0.7;
    return ok;
  };
  M.update = (dt) => {
    const A = M.active;
    if (!A) return;
    const m = A.def, P = env.player();
    A.t += dt;
    if (A.qShown > 0) A.qShown -= dt;
    for (let k = 0; k < 4; k++) if (env.keys.pressed("Digit" + (k + 1), "Numpad" + (k + 1))) M.answer(k);
    if (A.phase === "last") { A.lastT -= dt; if (A.lastT <= 0) complete(); return; }
    if (A.phase === "serve") return; // the clock waits while you add up an order
    if (m.time) { A.left -= dt; if (A.left <= 0) return fail("Out of time. The job is still on the map."); }
    if (A.q === "pending" && m.qAt != null && A.t >= m.qAt) { A.q = "open"; env.sfx.play("pop"); }
    const done = () => { if (A.q === "open") { A.phase = "last"; A.lastT = 6; } else complete(); };
    if (m.kind === "photo") {
      const t = A.targets[A.i];
      A.near = Math.hypot(P.x - t.x, P.z - t.z) < t.r;
      A.dist = Math.hypot(P.x - t.x, P.z - t.z);
      if (A.near && env.keys.pressed("KeyE")) { env.fx("snap", t.x, 0, t.z); A.i++; if (A.i >= A.targets.length) return done(); }
    } else if (m.kind === "roof") {
      let left = 0;
      for (const s of A.stars) { if (s.got) continue; if (Math.hypot(P.x - s.p[0], P.y + 0.9 - s.p[1], P.z - s.p[2]) < 2.2) { s.got = true; A.i++; env.fx("star", s.p[0], s.p[1], s.p[2], A.i); } else left++; }
      if (!left) return done();
    } else {
      if (A.i >= m.pts.length) { if (m.kind === "food") A.q = "none"; return done(); }
      const t = m.pts[A.i], d = Math.hypot(P.x - t[0], P.z - t[1]), rad = m.rad || 6.5;
      A.dist = d;
      if (m.kind === "food") {
        if (d < rad && P.speed < 2.5) { A.phase = "serve"; A.quiz = makeQuiz("food", M.quizLevel()); A.q = "open"; env.sfx.play("pop"); }
      } else if (d < rad && (m.kind !== "boat" || P.boat)) {
        A.i++; env.fx("check", t[0], 0, t[1], A.i);
        if (m.add) A.left += m.add;
        if (A.i >= m.pts.length) return done();
      }
    }
  };
  /** Where the player should go now: [x, z] or null. */
  M.target = () => {
    const A = M.active;
    if (!A) return null;
    const m = A.def;
    if (m.kind === "photo" || m.kind === "roof") return null;
    return m.pts[Math.min(A.i, m.pts.length - 1)];
  };
  M.next = () => { const A = M.active; return A && A.def.pts && A.def.pts[A.i + 1] ? A.def.pts[A.i + 1] : null; };
  /** Text for the job card. */
  M.card = () => {
    const A = M.active;
    if (!A) return null;
    const m = A.def, n = m.pts ? m.pts.length : 0;
    let line = "";
    if (m.kind === "photo") { const t = A.targets[Math.min(A.i, A.targets.length - 1)]; const d = A.dist ?? 999; line = `Photo ${Math.min(A.i + 1, A.targets.length)} of ${A.targets.length}: ${t.clue} ${A.near ? "Press E to take it." : d > 220 ? "Far away." : d > 90 ? "Getting closer." : "Very close."}`; }
    else if (m.kind === "roof") line = `Stars ${A.i} of ${A.stars.length}`;
    else if (m.kind === "food") line = A.phase === "serve" ? "Add up the order to serve it" : `Stop ${Math.min(A.i + 1, n)} of ${n}: park in the ring`;
    else if (m.kind === "race" || m.kind === "boat") line = `Checkpoint ${Math.min(A.i + 1, n)} of ${n}`;
    else if (m.kind === "courier") line = `Drop ${Math.min(A.i + 1, n)} of ${n}`;
    else if (m.kind === "taxi") line = "Drive your passenger to the marker";
    else line = "Deliver to the marker";
    if (A.phase === "last") line = "You made it. Last call for the bonus.";
    return { title: m.name, kind: KIND[m.kind], color: KIND_COLOR[m.kind], line, time: m.time && A.phase !== "serve" ? Math.max(0, A.left) : null, dist: m.kind === "photo" || m.kind === "roof" ? null : A.dist };
  };
  M.quiz = () => { const A = M.active; return A && A.quiz && (A.q === "open" || A.qShown > 0) ? { ...A.quiz, state: A.q } : null; };
  return M;
}
