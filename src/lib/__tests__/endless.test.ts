// Endless practice, held to account: every kind of problem is made hundreds of
// times and its answer, its working and its drawing are checked by code that
// did not write them (lib/mathexpr and KaTeX). Run: npm run test:endless
// (all four courses side by side), or COURSE=geometry for one.
import { localReply } from "@/lib/endless/chat";
import { falseMath } from "@/lib/false-math";
import { parseRich, plainRich } from "@/lib/rich-text";
import { labelHalf } from "@/lib/endless/figures";
import katex from "katex";
import { ENDLESS_COURSES, TOPICS, deal, topicsOf } from "@/lib/endless";
import { grade } from "@/lib/endless/grade";
import { splitAtRelation, toEval, toPlain, toTex, widthOf } from "@/lib/endless/notation";
import type { Dealt } from "@/lib/endless/types";
import { close, equivalentExpr, evalSafe, holds, inIntervals, isConstant, parseAnswerSet, parseChain, scanRoots, parseRelation, tryParseExpr, variablesOf, type AnswerSet, type Env } from "@/lib/mathexpr";

const SEEDS = Number(process.env.SEEDS ?? 150);
const COURSE = process.env.COURSE;
let checks = 0;
const failures = new Map<string, string>();
function ok(cond: boolean, where: string, what: string) {
  checks += 1;
  const key = `${where}: ${what.split(" ").slice(0, 2).join(" ")}`;
  if (!cond && !failures.has(key)) failures.set(key, what);
}

const relationsIn = (line: string) => line.split(/"[^"]*"|→|,(?![^(]*\))/).map((s) => toEval(s)).filter((s) => /[=<>≤≥≠]/.test(s));

/** Is a line of working true? null when it is not something the parser reads. */
function truth(line: string, env: Env): boolean | null {
  const chain = parseChain(line.replace(/<=/g, "≤").replace(/>=/g, "≥"));
  if (!chain) return null;
  if (chain.exprs.some((e) => variablesOf(e).some((v) => !(v in env)))) return null;
  const v = chain.exprs.map((e) => evalSafe(e, env));
  if (v.some((x) => !Number.isFinite(x))) return null;
  return chain.ops.every((op, i) => holds(op, v[i], v[i + 1], 1e-6) !== false);
}

function envsOf(set: AnswerSet): Env[] {
  if (set.kind === "values") return set.values.map((x) => ({ x }));
  if (set.kind === "points") return set.points.map(([x, y]) => ({ x, y }));
  return [];
}

/** Archie's own answers, with no model: every one draws cleanly and states nothing false. */
function checkReplies(p: Dealt) {
  const where = `${p.topic}/${p.kind}`;
  for (const [step, q] of [[null, "how do i know where to start"], [null, "huh"], [null, "how do i check it"], [p.steps.length - 1, "why can you do that"]] as const) {
    const r = localReply(p, step, q);
    ok(falseMath(r) === null, where, `false math in "${r}"`);
    ok(r.split("**").every((s) => s.split("$").length % 2 === 1) || /\*\*[^*]*\$[^*]*\*\*/.test(r), where, `broken bold in "${r}"`);
    ok(parseRich(r).length >= 2, where, `one block: "${r}"`);
  }
}

function check(p: Dealt) {
  if (p.seed % 5 === 0) checkReplies(p);
  const at = `${p.topic}/${p.kind}#${p.seed}`;
  const where = `${p.topic}/${p.kind}`;
  const a = p.answer;
  const say = `${p.ask} ${p.math.join(" ; ")} -> ${a.text}`;

  // Everything drawn is real TeX, and nothing odd leaked out of a template.
  const prose = [p.ask, p.typing ?? "", ...p.steps.flatMap((s) => [s.do, s.why])];
  const math = [...p.math, a.kind === "choice" ? "" : a.text, ...p.steps.flatMap((s) => s.lines), ...(p.fig?.labels.map((l) => l.t) ?? []), ...prose.flatMap((t) => t.split("$").filter((_, i) => i % 2))];
  for (const m of math) {
    try {
      katex.renderToString(toTex(m), { throwOnError: true, trust: true, strict: false });
      checks += 1;
    } catch (e) {
      ok(false, where, `TeX: ${m} => ${toTex(m)} (${(e as Error).message.slice(0, 80)}) ${at}`);
    }
    ok(!/undefined|NaN|Infinity|null|\d{12,}|e[-+]\d/.test(m), where, `odd number in "${m}" ${at}`);
    ok(!/(?<![\d.])1[xy](?!\d)|[-+] -|\+ \+|(?<![\d.])0[xy]/.test(m.replace(/\[\[|\]\]/g, "")), where, `clumsy math "${m}" ${at}`);
  }
  for (const t of prose) {
    ok(t.split("$").length % 2 === 1, where, `unpaired $ in "${t}" ${at}`);
    ok(!/undefined|NaN|—|–/.test(t), where, `prose "${t}" ${at}`);
    // Bold comes in pairs, never opens inside math, and never swallows the whole explanation of a long step.
    const stars = t.split("**");
    ok(stars.length % 2 === 1 && stars.every((s) => s.split("$").length % 2 === 1), where, `broken bold in "${t}" ${at}`);
    ok(!/\*/.test(plainRich(t)), where, `a star would show in "${t}" ${at}`);
  }
  // A phone shows a number pad and the keys under the box: between them every answer can be typed.
  if (a.kind !== "choice") {
    const wants = a.text.replace(/(?:^|"or" )[a-z] = /g, (m) => (m.startsWith('"') ? "," : "")).replace(/sqrt|<=|>=/g, (m) => (m === "<=" ? "≤" : m === ">=" ? "≥" : "")).replace(/[\d.\-/(){}^π\s°%]/g, "");
    const missing = [...new Set(wants)].filter((ch) => !p.keys?.includes(ch) && !(ch === "," && p.keys?.includes("±")));
    ok(missing.length === 0, where, `no key for ${missing.join(" ")} in ${a.text} ${at}`);
  }
  ok(p.steps.length >= 1 && p.steps.every((s) => s.lines.length > 0 && s.why.length > 10), where, `thin steps ${at}`);

  // The key is graded right, and an answer that is off by one is graded wrong.
  const typed = a.kind === "choice" ? a.text : toEval(a.text);
  const g = grade(a, typed);
  ok(g.verdict === "right", where, `own answer graded ${g.verdict} (${g.note ?? ""}): ${say} ${at}`);
  if (a.kind === "expr") ok(grade(a, `2(${typed})`).verdict === "wrong", where, `off by one accepted: ${say} ${at}`);
  if (a.kind === "set") {
    const set = parseAnswerSet(typed);
    if (set?.kind === "values") ok(grade(a, String(set.values[0] + Math.ceil(Math.abs(set.values[0]) * 0.5) + 1)).verdict === "wrong" || set.values.length > 1, where, `off by one accepted: ${say} ${at}`);
    ok(!!set, where, `unreadable key ${a.text} ${at}`);
  }

  // The working. Any line of plain numbers has to be true.
  for (const line of p.steps.flatMap((s) => s.lines)) {
    if (/≈|log|sin|cos|tan|%|"|i/.test(line) && !/ or /.test(line)) continue;
    for (const rel of relationsIn(line)) {
      const chain = parseChain(rel);
      if (chain && chain.exprs.every(isConstant)) ok(truth(rel, {}) === true, where, `false line "${line}" ${at}`);
    }
  }

  if (p.check === "same") {
    const start = p.math[0];
    const key = toEval(a.text);
    ok(equivalentExpr(toEval(start), key) || close(evalSafe(tryParseExpr(toEval(start))!), evalSafe(tryParseExpr(key)!), 1e-9), where, `answer is not the same as the problem: ${say} ${at}`);
  }

  if (p.check === "solve" && a.kind === "set") {
    const set = parseAnswerSet(toEval(a.text))!;
    const original = p.math.map(toEval);
    for (const env of envsOf(set)) {
      for (const m of original) ok(truth(m, env) === true, where, `answer fails the problem: ${say} ${at}`);
      for (const line of p.steps.flatMap((s) => s.lines)) {
        if (/±|a = |sqrt.*"/.test(line)) continue;
        const rels = relationsIn(line);
        const either = / or |"or"/.test(line);
        const t = rels.map((x) => truth(x, env));
        if (!t.length || t.some((x) => x === null)) continue;
        ok(either ? t.some(Boolean) : t.every(Boolean), where, `answer fails the step "${line}": ${say} ${at}`);
      }
    }
    // No solution left out.
    const rel = original.length === 1 ? parseRelation(original[0]) : null;
    if (rel && !/\^\(?[^)]*x/.test(original[0]) && rel.op === "=" && set.kind === "values" && variablesOf(rel.lhs).concat(variablesOf(rel.rhs)).every((v) => v === "x")) {
      const roots = scanRoots(rel, "x") as unknown as { roots?: number[] };
      if (Array.isArray(roots.roots)) for (const x of roots.roots) ok(set.values.some((v) => close(v, x, 1e-4)), where, `missed the solution ${x}: ${say} ${at}`);
    }
    if (set.kind === "intervals") {
      const ends = set.intervals.flatMap((i) => [i.lo, i.hi]).filter(Number.isFinite);
      for (const x of ends.flatMap((e) => [e - 1.5, e - 0.01, e, e + 0.01, e + 1.5])) {
        const inside = inIntervals(x, set.intervals);
        ok(truth(original[0], { x }) === inside, where, `wrong side at x = ${x}: ${say} ${at}`);
        for (const line of p.steps.flatMap((s) => s.lines)) {
          const t = truth(toEval(line), { x });
          if (t !== null) ok(t === inside, where, `the step "${line}" changes the answer at x = ${x}: ${say} ${at}`);
        }
      }
    }
  }

  // The last line of working lands on the answer.
  if (a.kind !== "choice" && a.kind !== "complex") {
    const clean = (m: string) => m.replace(/\[\[|\]\]|[{}]/g, "");
    const last = clean(p.steps[p.steps.length - 1].lines.join(" "));
    const bare = clean(a.text.replace(/^[xy] = /, ""));
    ok(last.includes(bare) || clean(p.steps.flatMap((s) => s.lines).join(" ")).includes(bare) || /"or"/.test(bare), where, `working never reaches ${bare}: ${last} ${at}`);
  }

  // Labels stay inside the drawing and off each other.
  if (p.fig) {
    const boxes = p.fig.labels.map((l) => ({ ...l, r: 4 + widthOf(l.t) * 4.2 }));
    for (const b of boxes) ok(b.x - b.r > -8 && b.x + b.r < p.fig.w + 8 && b.y > 4 && b.y < p.fig.h - 2, where, `label ${b.t} leaves the drawing (${b.x}, ${b.y}) ${at}`);
    // No label sits on a line: every straight piece of every path is walked past every label's box.
    for (const path of [...p.fig.paths, ...(p.fig.dashed ?? [])]) {
      if (!/^M[\d.\s-]+(?:L[\d.\s-]+)+Z?$/.test(path)) continue;
      const pts = path.replace("Z", "").slice(1).split("L").map((q) => q.trim().split(/\s+/).map(Number));
      if (path.endsWith("Z")) pts.push(pts[0]);
      for (let k = 1; k < pts.length; k += 1)
        for (const l of p.fig.labels) {
          const [hw, hh] = [labelHalf(l.t), 5.5];
          let hit = false;
          for (let f = 0; f <= 1; f += 0.02) {
            const [x, y] = [pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * f, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * f];
            if (Math.abs(x - l.x) < hw && Math.abs(y - l.y) < hh) hit = true;
          }
          ok(!hit, where, `label ${l.t} touches a line ${at}`);
        }
    }
    boxes.forEach((b, i) => boxes.slice(i + 1).forEach((q) => ok(Math.abs(b.x - q.x) > b.r + q.r - 6 || Math.abs(b.y - q.y) > 13, where, `labels ${b.t} and ${q.t} collide ${at}`)));
  }
}

const ids = new Set<string>();
for (const t of TOPICS.filter((x) => !COURSE || x.course === COURSE)) {
  ok(!ids.has(t.id), t.id, "used twice");
  ids.add(t.id);
  for (const kind of Object.keys(t.kinds)) {
    const faces = new Set<string>();
    for (let seed = 1; seed <= SEEDS; seed += 1) {
      try {
        const p = deal(t.id, kind, seed * 7919)!;
        faces.add(p.math.join() + p.ask + (p.fig?.labels.map((l) => l.t).join() ?? ""));
        check(p);
      } catch (e) {
        ok(false, `${t.id}/${kind}`, `threw: ${(e as Error).message} seed ${seed * 7919}`);
      }
    }
    ok(faces.size >= Math.min(4, SEEDS), `${t.id}/${kind}`, `only ${faces.size} different problems`);
  }
}

// Fair grading: worth the same but unfinished is a nudge, never a miss.
const v = (a: Parameters<typeof grade>[0], s: string) => grade(a, s).verdict;
const same = (got: string, want: string, what: string) => ok(got === want, "grading", `${what}: ${got}, wanted ${want}`);
const set = (text: string, extra = {}) => ({ kind: "set" as const, text, ...extra });
const ex = (text: string, form: "expanded" | "simplest" | "factored", factors?: number) => ({ kind: "expr" as const, text, form, factors });
same(v(set("3/4"), "6/8"), "form", "6/8 for 3/4");
same(v(set("3/4"), "0.75"), "right", "0.75 for 3/4");
same(v(set("3/4"), "3/5"), "wrong", "3/5 for 3/4");
same(v(set("x = 5"), "5"), "right", "5 for x = 5");
same(v(set("x = 5"), "2+3"), "form", "2+3 for 5");
same(v(set('x = 2 "or" x = -3'), "-3, 2"), "right", "both roots");
same(v(set('x = 2 "or" x = -3'), "2"), "form", "one root of two");
same(v(set('x = 2 "or" x = -3'), "2, 3"), "wrong", "one root wrong");
same(v(set("x <= 4"), "4≥x"), "right", "inequality turned round");
same(v(set("x <= 4"), "x<4"), "wrong", "strict for not strict");
same(v(set("(2, -1)"), "(2,-1)"), "right", "point");
same(v(set("(2, -1)"), "(-1,2)"), "wrong", "point swapped");
same(v(set("5sqrt(3)"), "5√3"), "right", "radical");
same(v(set("5sqrt(3)"), "√(75)"), "form", "unsimplified radical");
same(v(set("5sqrt(3)"), "8.66"), "form", "decimal for a radical");
same(v(set("36π"), "36π"), "right", "in terms of pi");
same(v(set("36π"), "113.10"), "form", "pi multiplied out");
same(v(set("{5π}/6"), "5π/6"), "right", "radians");
same(v(set("{5π}/6"), "10π/12"), "form", "radians unreduced");
same(v(set("x = 3 ± 2sqrt(5)"), "3±2√5"), "right", "plus or minus");
same(v(set("x = {3 ± sqrt(5)}/2"), "(6±2√5)/4"), "form", "unreduced formula");
same(v(set("1/8", { form: "fraction" }), "0.125"), "form", "decimal for a fraction");
same(v(set("4.5 × 10^3", { form: "scientific" }), "4.5*10^3"), "right", "scientific");
same(v(set("4.5 × 10^3", { form: "scientific" }), "45*10^2"), "form", "scientific, front too big");
same(v(set("(x - 3)^2 + (y + 2)^2 = 25"), "(x-3)^2+(y+2)^2=25"), "right", "circle");
same(v(set("(x - 3)^2 + (y + 2)^2 = 25"), "(x+3)^2+(y-2)^2=25"), "wrong", "circle signs");
same(v(ex("2x + 6", "expanded"), "2(x+3)"), "form", "brackets left");
same(v(ex("2x + 6", "expanded"), "6+2x"), "right", "other order");
same(v(ex("5x^2", "expanded"), "2x^2+3x^2"), "form", "like terms left");
same(v(ex("(x + 2)(x + 3)", "factored", 2), "(x+3)(x+2)"), "right", "factors swapped");
same(v(ex("(x + 2)(x + 3)", "factored", 2), "x^2+5x+6"), "form", "not factored");
same(v(ex("2(x + 1)(x + 2)", "factored", 2), "(2x+2)(x+2)"), "form", "number left inside");
same(v(ex("(x + 5)(x + 5)", "factored", 2), "(x+5)^2"), "right", "square of a factor");
same(v(ex("6x^5", "simplest"), "6x^5"), "right", "monomial");
same(v(ex("6x^5", "simplest"), "6x^2x^3"), "form", "exponents not added");
same(v(ex("{4y^3}/{x^2}", "simplest"), "4y^3x^-2"), "form", "negative exponent");
same(v({ ...ex("2x + 3", "expanded"), of: "y" }, "y=2x+3"), "right", "line");
same(v({ ...ex("2x + 3", "expanded"), of: "y" }, "2x-y=-3"), "form", "line in another form");
same(v({ ...ex("2x + 3", "expanded"), of: "y" }, "y=3x+2"), "wrong", "wrong line");
same(v({ kind: "complex", text: "11 - 10i" }, "11-10i"), "right", "complex");
same(v({ kind: "complex", text: "x = 2 ± 3i" }, "2+3i, 2-3i"), "right", "complex pair");
same(v({ kind: "round", text: "6.9", exact: 6.8829, places: 1 }, "6.88"), "form", "not rounded");
same(v({ kind: "round", text: "6.9", exact: 6.8829, places: 1 }, "6.9"), "right", "rounded");
same(v({ kind: "round", text: "6.9", exact: 6.8829, places: 1 }, "7.4"), "wrong", "wrong side length");
same(v(set("4"), "abc("), "unreadable", "gibberish");
ok(toTex("{3x}/[[3]] = 15/3").includes("\\frac"), "notation", "fraction");
ok(splitAtRelation("3x = 15")?.right === "15" && splitAtRelation('x = 1 "or" x = 2') === null, "notation", "split");
ok(toPlain("{3x}/4").length > 0 && deal("nope", "x", 5) === null && deal("slope", "toString", 5) === null, "deal", "unknown problems");

console.log(ENDLESS_COURSES.filter((c) => !COURSE || c.id === COURSE).map((c) => `${c.title}: ${topicsOf(c.id).length} topics, ${topicsOf(c.id).reduce((n, t) => n + Object.keys(t.kinds).length, 0)} kinds`).join("\n"));
console.log(`${checks} checks, ${failures.size} failures`);
for (const [, f] of [...failures].slice(0, 60)) console.log(" -", f);
if (failures.size) process.exit(1);
