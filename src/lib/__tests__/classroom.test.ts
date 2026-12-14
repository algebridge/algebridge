// Class controls and teacher-made accounts: what a teacher's blocks and
// assignments-only mode do to the path (lib/path.ts), how they merge across
// classes (lib/class-controls.ts), which menu items they hide
// (lib/school-mode.ts), and how a pasted class list is read
// (lib/student-accounts.ts).
//
//   npm run test:classroom

const P = await import("../path.ts");
const C = await import("../class-controls.ts");
const S = await import("../school-mode.ts");
const A = await import("../student-accounts.ts");

let pass = 0;
let fail = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) pass += 1;
  else {
    fail += 1;
    console.log(`FAIL ${name}${detail ? `: ${detail}` : ""}`);
  }
}

const empty = { skills: {} } as unknown as Parameters<typeof P.skillAccess>[0];
const first = P.PATH[0];
const second = P.PATH[1];
const done = { skills: { [first.skillId]: { level: "proficient", problemsAttempted: 5 } } } as unknown as typeof empty;

// The path as it was.
check("first skill open with no controls", P.skillAccess(empty, first.skillId).open);
check("second opens after the first", P.skillAccess(done, second.skillId).open);

// Blocks.
const blockedFirst = P.skillAccess(empty, first.skillId, { blocked: new Set([first.skillId]) });
check("a blocked skill is closed even when first", !blockedFirst.open && blockedFirst.byTeacher === true);
check("a blocked skill is closed even when finished", !P.skillAccess(done, first.skillId, { blocked: new Set([first.skillId]) }).open);
check("a blocked skill beats an assignment", !P.skillAccess(empty, first.skillId, { blocked: new Set([first.skillId]), assigned: new Set([first.skillId]) }).open);
check("staff are never blocked", P.skillAccess(empty, first.skillId, { staff: true, blocked: new Set([first.skillId]) }).open);

// Assignments only.
check("assigned-only closes the first skill", !P.skillAccess(empty, first.skillId, { assignedOnly: true }).open);
check("assigned-only opens an assigned skill far ahead", P.skillAccess(empty, P.PATH[10].skillId, { assignedOnly: true, assigned: new Set([P.PATH[10].skillId]) }).open);
check("assigned-only keeps finished work open", P.skillAccess(done, first.skillId, { assignedOnly: true }).open);
check("assigned-only closes the next skill on the path", !P.skillAccess(done, second.skillId, { assignedOnly: true }).open);

// Merging.
const unitId = first.unitId;
const merged = C.mergeControls([
  { ...C.emptyControls("a"), blockedUnits: [unitId], blockedFeatures: ["games"], blockedGames: ["bridge-run"] },
  { ...C.emptyControls("b"), blockedSkills: ["x-skill"], blockedFeatures: ["house"], assignedOnly: true },
]);
check("a blocked unit blocks its skills", merged.blockedSkills.has(first.skillId));
check("skills from every class add up", merged.blockedSkills.has("x-skill"));
check("blocked games from every class add up", merged.blockedGames.has("bridge-run") && merged.blockedGames.size === 1);
check("a row with no blocked games reads as none", C.toControls({ class_id: "c", blocked_units: null, blocked_skills: null, blocked_features: null, assigned_only: null, allow_leave: null }).blockedGames.length === 0);
check("features from every class add up", merged.blockedFeatures.has("games") && merged.blockedFeatures.has("house"));
check("assigned-only in any class applies", merged.assignedOnly);
check("unknown features in a row are dropped", C.toControls({ class_id: "c", blocked_units: null, blocked_skills: null, blocked_features: ["games", "nope"], assigned_only: null, allow_leave: null }).blockedFeatures.join() === "games");

// Menus.
const nav = [
  { title: "Learn", items: [{ href: "/" }, { href: "/games" }] },
  { title: "Rewards", items: [{ href: "/house" }, { href: "/leaderboard" }] },
];
const hrefs = (n: typeof nav) => n.flatMap((s) => s.items.map((i) => i.href)).join(" ");
check("nothing blocked, nothing hidden", hrefs(S.navForSchool(nav, false, new Set())) === "/ /games /house /leaderboard");
check("teacher blocks hide their pages", hrefs(S.navForSchool(nav, false, new Set(["games", "house"]))) === "/ /leaderboard");
check("school mode keeps the house", hrefs(S.navForSchool(nav, true, new Set())) === "/ /house");
check("the house page belongs to house", S.classFeatureForPath("/house/street") === "house");

// Class lists.
const lines = A.parseStudentLines("Maria Lopez\n\nJordan Smith, JSmith@School.edu\nSam\nAna Ruiz\tana@x\nLee Park; lee@school.org");
check("blank lines are skipped", lines.length === 5, String(lines.length));
check("a name alone has no email", lines[0].error === null && lines[0].email === null && lines[0].name === "Maria Lopez");
check("an email is read and lowercased", lines[1].email === "jsmith@school.edu" && lines[1].name === "Jordan Smith");
check("a first name alone is refused", lines[2].error !== null);
check("a bad email is refused", lines[3].error !== null);
check("a semicolon works too", lines[4].error === null && lines[4].email === "lee@school.org");

const u = A.makeUsername("María José López", () => 0.5);
check("usernames are first.last plus 4 digits, no accents", u === "maria.lopez5500", u);
check("a username signs in at the student domain", A.signInEmail(" Maria.Lopez5500 ") === `maria.lopez5500@${A.USERNAME_DOMAIN}`);
check("an email signs in as itself", A.signInEmail("A@B.org") === "a@b.org");
const pw = A.makePassword();
check("passwords are three words and two digits", /^[a-z]+-[a-z]+-[a-z]+-[2-9]{2}$/.test(pw) && pw.length >= 12, pw);
check("the three words differ", new Set(A.makePassword(() => [3, 3, 3, 0, 0]).split("-").slice(0, 3)).size === 3);
check("at least 200 words, none repeated", A.WORDS.length >= 200 && new Set(A.WORDS).size === A.WORDS.length);
check("no word has a 0, 1, capital or other misreadable mark", A.WORDS.every((w) => /^[a-z]+$/.test(w)));

// Student reports.
const R = await import("../student-report.ts");
const sp = (attempted: number, correct: number, level = "attempted") => ({ skillId: "x", level, problemsAttempted: attempted, problemsCorrect: correct, videoWatched: false });
check("accuracy adds up", R.accuracyOf([sp(10, 7), sp(10, 9), undefined]).percent === 80);
check("no answers, no accuracy", R.accuracyOf([]).percent === null);
check("correct never beats attempted", R.accuracyOf([sp(2, 5)]).percent === 100);
check("letters", ["A", "B", "C", "D", "F"].join() === [95, 85, 75, 65, 10].map(R.letterFor).join());
const u1 = P.PATH[0].unitId;
const asg = [{ id: "a1", classId: "c", unitId: u1, skillId: null, title: null, note: null, dueDate: "2000-01-01", position: 1, createdAt: "" }];
const prog = { skills: { [P.PATH[0].skillId]: sp(5, 5, "proficient") } } as unknown as typeof empty;
const g = R.classGrade(prog, asg as never, new Date("2026-10-15"));
check("grade is assigned skills done", g.total > 1 && g.done === 1 && g.percent === Math.round(100 / g.total), JSON.stringify(g));
check("unfinished past due is late", g.assignments[0].late);
check("nothing assigned, no grade", R.classGrade(prog, []).letter === null);
check("unit report covers every unit", R.unitReport(prog).length > 10 && R.unitReport(prog)[0].completed === 1);

// Pre-Algebra and Geometry: assignable, graded and in the report.
const CU = await import("../../data/curriculum.ts");
const geo = CU.getCourse("geometry").units[0];
const geoSkill = geo.skills[0].id;
const geoAsg = [{ ...asg[0], id: "g1", unitId: geo.id, skillId: geoSkill }];
const geoProg = { skills: { [geoSkill]: sp(5, 5, "proficient") } } as unknown as typeof empty;
check("a geometry skill assignment is graded", R.classGrade(geoProg, geoAsg as never).percent === 100);
check("report leaves out untouched courses", !R.unitReport(prog).some((u) => u.courseTitle === "Geometry"));
check("report shows a course the student worked in", R.unitReport(geoProg).some((u) => u.id === geo.id && u.completed === 1));
check("report shows an assigned course", R.unitReport(prog, geoAsg as never).some((u) => u.courseTitle === "Geometry"));
check("a geometry skill opens when assigned only", P.skillAccess(empty, geo.skills[1].id, { assignedOnly: true, assigned: new Set([geo.skills[1].id]) }).open);

console.log(`${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
