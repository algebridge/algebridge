// Where a class is stuck (lib/class-mistakes.ts): which skills get listed,
// how wrong answers are grouped by what they show, and what stays out.
//
//   npm run test:class-mistakes

const M = await import("../class-mistakes.ts");

let pass = 0;
let fail = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) pass += 1;
  else {
    fail += 1;
    console.log(`FAIL ${name}${detail ? `: ${detail}` : ""}`);
  }
}

const now = new Date("2026-12-20T15:00:00Z");
const day = (n: number) => new Date(now.getTime() - n * 86400000).toISOString();
type Entry = Parameters<typeof M.classMistakes>[0][number]["log"][number];

function tryAt(skillId: string, prompt: string, answer: string, given: string, attempt = 1, daysAgo = 1): Entry {
  return { skillId, prompt, type: "numeric", given, answer, correct: given === answer, attempt, seconds: 30, at: day(daysAgo) } as Entry;
}

const SOLVE = "Solve: x + 7 = 12";

// Four students on one skill: two flip the sign, one adds instead of
// subtracting, one gets it right.
const klass = [
  { id: "a", name: "Ana", log: [tryAt("one-step", "Solve: 3x = -12", "-4", "4"), tryAt("one-step", "Solve: 3x = -12", "-4", "-4", 2)] },
  { id: "b", name: "Ben", log: [tryAt("one-step", "Solve: 2x = -10", "-5", "5"), tryAt("one-step", "Solve: 2x = -10", "-5", "5", 2)] },
  { id: "c", name: "Cy", log: [tryAt("one-step", SOLVE, "5", "19")] },
  { id: "d", name: "Di", log: [tryAt("one-step", SOLVE, "5", "5")] },
];

const r = M.classMistakes(klass, { now });
check("one skill listed", r.skills.length === 1, String(r.skills.length));
const s = r.skills[0];
check("four students active", r.active === 4);
check("four tried, three missed", s?.tried === 4 && s?.missed === 3, `${s?.tried} ${s?.missed}`);
check("first tries counted once per problem", s?.firstTries === 4 && s?.firstRight === 1, `${s?.firstTries} ${s?.firstRight}`);
check("sign slip leads, with two students", s?.patterns[0]?.kind === "sign" && s?.patterns[0]?.students.length === 2, JSON.stringify(s?.patterns[0]));
check("a repeat by the same student is one student, three tries", s?.patterns[0]?.tries === 3, String(s?.patterns[0]?.tries));
check("adding instead of subtracting is named", s?.patterns.some((p) => p.kind === "offby" && p.students[0] === "Cy") === true, JSON.stringify(s?.patterns.map((p) => p.kind)));
check("every label is filled", s?.patterns.every((p) => p.label.length > 5) === true);
check("example keeps the student's own answer", s?.patterns[0]?.example.given === "4" || s?.patterns[0]?.example.given === "5");
check("the student who missed most is named first", s?.missedNames[0] === "Ben", s?.missedNames.join(","));

// One student missing a skill is no class pattern.
const lone = M.classMistakes(
  [
    { id: "a", name: "Ana", log: [tryAt("slope", "Find the slope", "2", "-2")] },
    { id: "b", name: "Ben", log: [tryAt("slope", "Find the slope", "2", "2")] },
    { id: "c", name: "Cy", log: [tryAt("slope", "Find the slope", "2", "2")] },
  ],
  { now }
);
check("one student's miss is not listed", lone.skills.length === 0);

// One slip among right answers is practice, not trouble.
const steady = M.classMistakes(
  [
    ...klass,
    { id: "e", name: "Eli", log: [tryAt("one-step", "Solve: 3x = -12", "-4", "4"), tryAt("one-step", SOLVE, "5", "5"), tryAt("one-step", SOLVE, "5", "5"), tryAt("one-step", SOLVE, "5", "5")] },
  ],
  { now }
);
check("a student who mostly gets it right is not counted", steady.skills[0]?.tried === 5 && steady.skills[0]?.missed === 3, `${steady.skills[0]?.tried} ${steady.skills[0]?.missed}`);
check("and their slip is left out of the patterns", steady.skills[0]?.patterns[0]?.students.includes("Eli") === false);

// A class of one still gets an answer.
const solo = M.classMistakes([{ id: "a", name: "Ana", log: [tryAt("slope", "Find the slope", "2", "-2")] }], { now });
check("a class of one lists its skill", solo.skills.length === 1);

// Old tries stay out.
const old = M.classMistakes(
  klass.map((k) => ({ ...k, log: k.log.map((e) => ({ ...e, at: day(30) })) })),
  { now }
);
check("tries older than the window are left out", old.skills.length === 0 && old.active === 0);

// A wrong answer with no pattern is counted, not invented.
const odd = M.classMistakes(
  [
    { id: "a", name: "Ana", log: [tryAt("slope", "Find the slope of the line", "2", "37")] },
    { id: "b", name: "Ben", log: [tryAt("slope", "Find the slope of the line", "2", "41")] },
  ],
  { now }
);
check("no pattern means none is claimed", odd.skills[0]?.patterns.length === 0 && odd.skills[0]?.unexplained === 2, JSON.stringify(odd.skills[0]));

// A picked choice has no typed number to read.
const choice = M.classMistakes(
  [
    { id: "a", name: "Ana", log: [{ ...tryAt("slope", "Which is the slope?", "2", "B"), type: "multiple-choice" } as Entry] },
    { id: "b", name: "Ben", log: [{ ...tryAt("slope", "Which is the slope?", "2", "C"), type: "multiple-choice" } as Entry] },
  ],
  { now }
);
check("choices are counted as missed with no pattern", choice.skills[0]?.missed === 2 && choice.skills[0]?.patterns.length === 0);

// Worst first, and the limit holds.
const many = M.classMistakes(
  ["s1", "s2", "s3", "s4"].flatMap((skill, i) =>
    ["a", "b", "c", "d"].slice(0, i + 1).map((id) => ({ id, name: id, log: [tryAt(skill, "Solve: 3x = -12", "-4", "4")] }))
  ).reduce<{ id: string; name: string; log: Entry[] }[]>((acc, cur) => {
    const hit = acc.find((x) => x.id === cur.id);
    if (hit) hit.log.push(...cur.log);
    else acc.push({ ...cur, log: [...cur.log] });
    return acc;
  }, []),
  { now }
);
check("at most three skills", many.skills.length === 3);
check("most students missing comes first", many.skills[0]?.skillId === "s4" && many.skills[0]?.missed === 4, JSON.stringify(many.skills.map((x) => [x.skillId, x.missed])));

console.log(`${pass} passed, ${fail} failed`);
if (fail > 0) process.exit(1);
