// The no-account round on a lesson link (lib/guest-round.ts): what is kept,
// for how long, and that it is credited like the practice card would.
//
//   npm run test:guest-round

class Store {
  m = new Map<string, string>();
  getItem(k: string) { return this.m.get(k) ?? null; }
  setItem(k: string, v: string) { this.m.set(k, String(v)); }
  removeItem(k: string) { this.m.delete(k); }
}
const session = new Store();
const local = new Store();
const g = globalThis as unknown as Record<string, unknown>;
g.window = { sessionStorage: session, localStorage: local, dispatchEvent: () => true, addEventListener: () => {} };
g.localStorage = local;
g.sessionStorage = session;

const G = await import("../guest-round.ts");
const Pr = await import("../progress.ts");
const { allUnits } = await import("../../data/curriculum.ts");
const { getFreshProblemsForSkill } = await import("../../data/problem-banks.ts");

let pass = 0;
let fail = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) pass += 1;
  else {
    fail += 1;
    console.log(`FAIL ${name}${detail ? `: ${detail}` : ""}`);
  }
}
const skill = allUnits()[0].skills[0].id;
const t = (correct: boolean, attempt: number) => ({ skillId: skill, prompt: "p", type: "numeric" as const, given: "1", answer: "1", correct, attempt, seconds: 4 });

// Codes and links.
check("a code is cleaned", G.cleanClassCode(" ab12co ") === "AB12C0");
check("I and L read as 1", G.cleanClassCode("ILABCD") === "11ABCD");
check("a wrong length is no code", G.cleanClassCode("ABC12") === null && G.cleanClassCode("ABC1234") === null);
check("other letters are no code", G.cleanClassCode("ABCXYZ") === null && G.cleanClassCode(null) === null);
check("the class link opens the lesson", G.classLessonPath("u", "s", "ABC123") === "/learn/u/s?class=ABC123");

// Storage.
G.startGuestRound(skill);
G.addGuestTry(t(true, 1));
G.addGuestTry(t(false, 1));
G.addGuestTry(t(true, 2));
check("tries are kept in order", G.peekGuestRound()?.tries.map((x) => x.correct).join() === "true,false,true");
check("not finished until the student is past the last one", G.peekGuestRound()?.done === false);
G.finishGuestRound(skill);
G.chooseGuestClass(skill, "abc123");
const kept = G.peekGuestRound()!;
check("the class is kept only once chosen", kept.joinCode === "ABC123" && kept.done);
check("another skill's try starts over", (() => {
  const before = session.getItem(G.GUEST_ROUND_KEY)!;
  G.addGuestTry({ ...t(true, 1), skillId: "other" });
  const r = G.peekGuestRound()!;
  session.setItem(G.GUEST_ROUND_KEY, before);
  return r.skillId === "other" && r.tries.length === 1;
})());
check("nothing is written where progress lives", local.m.size === 0);
const now = Date.now();
check("old rounds are dropped", G.parseGuestRound(JSON.stringify({ ...kept, at: now - 3 * 3600_000 }), now) === null);
check("damaged rounds are dropped", G.parseGuestRound("{", now) === null && G.parseGuestRound('{"skillId":1}', now) === null);
check("a try from another skill is not credited here", G.parseGuestRound(JSON.stringify({ ...kept, tries: [{ ...t(true, 1), skillId: "x" }] }), now)?.tries.length === 0);
check("signing out clears it: the key carries the cleared prefix", G.GUEST_ROUND_KEY.startsWith("algebridge"));
const taken = G.takeGuestRound();
check("taken once", taken !== null && G.takeGuestRound() === null);
G.restoreGuestRound({ ...taken!, at: now - 20 * 3600_000 });
check("back from a confirmation email the next day", G.takeGuestRound()?.tries.length === 3);

// Credit: the same rules as the practice card.
const credits = G.guestCredits(taken!);
check("only a first try counts first", credits.map((c) => c.opts.firstTry).join() === "true,true,false");
for (const c of credits) Pr.recordProblemAttempt(skill, c.correct, c.opts);
let p = Pr.getSkillProgress(skill);
check("two solved, one of them on the first try", p.problemsCorrect === 2 && p.problemsAttempted === 3 && p.solved === 1, JSON.stringify(p));
check("the teacher sees the tries", (Pr.getProgress().problemLog ?? []).length === 3);
local.m.clear();
G.startGuestRound(skill);
for (let i = 0; i < G.GUEST_ROUND_SIZE; i += 1) G.addGuestTry(t(true, 1));
for (const c of G.guestCredits(G.takeGuestRound()!)) Pr.recordProblemAttempt(skill, c.correct, c.opts);
p = Pr.getSkillProgress(skill);
check("a perfect round finishes the skill, as the card says", p.level === "mastered" || p.level === "proficient", p.level);

// Every lesson can offer a full round.
for (const unit of allUnits()) {
  for (const s of unit.skills) {
    let least = Infinity;
    for (const seed of [1, 2, 3]) {
      const n = getFreshProblemsForSkill(s.id, s.problems, seed).filter((q) => (q.type === "numeric" || q.type === "multiple-choice") && !q.answerForm).length;
      least = Math.min(least, n);
    }
    check(`${s.id} has a full round`, least >= G.GUEST_ROUND_SIZE, `${least}`);
  }
}

// A browser used signed out never beats an account with more work in it.
check("more work wins over a newer, emptier copy", Pr.workDone(Pr.normalizeProgress({ skills: { a: { problemsAttempted: 9 } } } as never)) > Pr.workDone(Pr.normalizeProgress({ skills: {} } as never)));

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
