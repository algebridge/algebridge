// The class command screen's numbers (lib/class-overview.ts).
//
//   npm run test:class-overview

const O = await import("../class-overview.ts");

let pass = 0;
let fail = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) pass += 1;
  else {
    fail += 1;
    console.log(`FAIL ${name}${detail ? `: ${detail}` : ""}`);
  }
}

const now = new Date("2026-12-20T15:00:00");
const at = (minsAgo: number) => new Date(now.getTime() - minsAgo * 60_000).toISOString();
const DAY = 1440;
type Student = Parameters<typeof O.classOverview>[0][number];
type Assignment = Parameters<typeof O.classOverview>[1][number];

function entry(skillId: string, correct: boolean, minsAgo: number, attempt = 1) {
  return { skillId, prompt: "Solve: 3x = -12", type: "numeric", given: correct ? "-4" : "4", answer: "-4", correct, attempt, seconds: 60, at: at(minsAgo) };
}
function student(id: string, name: string, log: ReturnType<typeof entry>[], skills: Record<string, { level: string; problemsAttempted: number; problemsCorrect: number }> = {}, joinedDaysAgo = 30): Student {
  return { id, email: null, displayName: name, joinedAt: at(joinedDaysAgo * DAY), stats: null, lastActiveAt: log.length ? log[log.length - 1].at : null, progress: { skills, problemLog: log } } as unknown as Student;
}

const roster = [
  student("a", "Ana", [entry("one-step-equations", true, 3 * DAY), entry("one-step-equations", true, 5)], { "one-step-equations": { level: "proficient", problemsAttempted: 6, problemsCorrect: 5 } }),
  student("b", "Ben", [entry("two-step-equations", false, 2 * DAY), entry("two-step-equations", false, 2 * DAY - 1, 2), entry("two-step-equations", false, 2 * DAY - 2), entry("two-step-equations", false, 2 * DAY - 3, 2), entry("two-step-equations", true, 2 * DAY - 4)], { "two-step-equations": { level: "attempted", problemsAttempted: 5, problemsCorrect: 1 } }),
  student("c", "Cy", [entry("one-step-equations", true, 10 * DAY)], { "one-step-equations": { level: "mastered", problemsAttempted: 9, problemsCorrect: 9 } }),
  student("d", "Di", []),
];
const assignments = [
  { id: "x", classId: "k", unitId: "solving-equations", skillId: "one-step-equations", title: "Warm up", note: null, dueDate: "2026-12-10", position: 1, createdAt: "" },
] as unknown as Assignment[];

const o = O.classOverview(roster, assignments, { now, courseOrder: ["one-step-equations", "two-step-equations"] });

check("four students", o.students === 4);
check("one working now", o.now.length === 1 && o.now[0] === "a", o.now.join(","));
check("two active this week, two quiet", o.activeWeek.length === 2 && o.quietWeek.length === 2, `${o.activeWeek.length} ${o.quietWeek.length}`);
check("first tries this week count only attempt 1", o.week.tries === 5 && o.week.right === 3, `${o.week.tries} ${o.week.right}`);
check("solved this week", o.week.solved === 3, String(o.week.solved));
check("fourteen day bars, oldest first", o.days.length === 14 && o.days[13].day === "2026-12-20" && o.days[13].tries === 1, JSON.stringify(o.days[13]));
check("assigned: two of four finished", o.assigned.done === 2 && o.assigned.total === 4, `${o.assigned.done}/${o.assigned.total}`);
check("map follows the course order", o.mapSkills.join(",") === "one-step-equations,two-step-equations", o.mapSkills.join(","));
check("map states", o.map[0].cells[0].state === "done" && o.map[2].cells[0].state === "mastered" && o.map[1].cells[1].state === "struggling" && o.map[3].cells[0].state === "none", JSON.stringify(o.map.map((r) => r.cells.map((c) => c.state))));
check("stuck student is flagged first", o.needs[0]?.kind === "stuck" && o.needs[0]?.studentId === "b", JSON.stringify(o.needs.map((n) => n.kind)));
check("the stuck student is the one having a hard time", o.hardTime.join(",") === "b", o.hardTime.join(","));
check("overdue assignment is flagged", o.needs.some((n) => n.kind === "overdue" && n.assignmentId === "x"));
check("quiet and never-started are told apart", o.needs.some((n) => n.kind === "quiet" && n.studentId === "c") && o.needs.some((n) => n.kind === "never" && n.studentId === "d"));
check("feed is newest first", o.feed[0]?.studentId === "a" && o.feed.length === 8, `${o.feed[0]?.studentId} ${o.feed.length}`);
check("a student who just joined is not flagged", !O.classOverview([student("e", "Eve", [], {}, 1)], [], { now }).needs.length);
check("an empty class is all zeros", O.classOverview([], [], { now }).students === 0 && O.percent(0, 0) === null);

console.log(`${pass} passed, ${fail} failed`);
if (fail > 0) process.exit(1);
