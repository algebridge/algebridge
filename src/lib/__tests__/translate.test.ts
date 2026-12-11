// The math lock for translated problems, run over every generated problem.
//
//   npm run test:translate
//
// For each prompt, hint and worked solution: once the math is cut out, the
// text the model would see has no digit in it, and putting the pieces back
// gives the original exactly. Then the checks that throw a bad reply away.

const store = new Map<string, string>();
Object.assign(globalThis, {
  window: { dispatchEvent: () => true, addEventListener() {}, removeEventListener() {} },
  localStorage: {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  },
});

const { COURSES } = await import("../../data/curriculum.ts");
const { generateProblemBank } = await import("../../data/skill-problem-generators.ts");
const { lockMath, unlockMath } = await import("../translate-problem.ts");
const { missingTranslations, translateString, stringKeys } = await import("../lang-strings.ts");
const { LANGS } = await import("../lang.ts");

let pass = 0, fail = 0;
const failures: string[] = [];
const ok = (name: string, cond: boolean, extra = "") => {
  if (cond) pass++;
  else {
    fail++;
    if (failures.length < 25) failures.push(`  FAIL: ${name} ${extra}`);
  }
};

const MARKER = /⟦\d+⟧/g;
let texts = 0;
for (const course of COURSES) {
  for (const unit of course.units) {
    for (const skill of unit.skills) {
      for (const seed of [1, 2]) {
        for (const p of generateProblemBank(skill.id, skill.problems, seed * 7919)) {
          for (const text of [p.prompt, p.hint, p.explanation]) {
            if (!text) continue;
            texts++;
            const locked = lockMath(text);
            const words = locked.text.replace(MARKER, "");
            ok(`${skill.id}: no digit left for the model`, !/\d/.test(words), JSON.stringify(locked.text));
            // The identity "translation" must come back as the original.
            ok(`${skill.id}: round trip`, unlockMath(locked.text, locked, text) === text, JSON.stringify(text));
          }
        }
      }
    }
  }
}

// --- replies that must be thrown away ---------------------------------------
const src = "Maya scores 12 points in each of 3 games. Solve 3x = 36 for x.";
const l = lockMath(src);
const good = l.text.replace("Maya scores", "Maya anota").replace("points in each of", "puntos en cada uno de").replace("games", "partidos");
ok("a good reply is accepted", unlockMath(good, l, src)?.includes("Maya anota 12 puntos") ?? false, String(unlockMath(good, l, src)));
ok("a dropped marker is refused", unlockMath(l.text.replace("⟦0⟧", ""), l, src) === null);
ok("a doubled marker is refused", unlockMath(l.text + " ⟦0⟧", l, src) === null);
ok("an invented marker is refused", unlockMath(l.text + " ⟦99⟧", l, src) === null);
ok("a digit from the model is refused", unlockMath(l.text + " 7", l, src) === null);
ok("an empty reply is refused", unlockMath("", l, src) === null);
const steps = "Divide both sides by 3 → x = 12";
const ls = lockMath(steps);
ok("lost step arrow is refused", unlockMath(ls.text.replace("→", ","), ls, steps) === null);
const tbl = "Use the table. [[Hours of video: 3, 4 | Battery (%): 46, 36]] Find the slope.";
const lt = lockMath(tbl);
ok("table labels go to the model", lt.text.includes("Hours of video") && lt.text.includes("Battery"), lt.text);
const trT = lt.text.replace("Hours of video", "Horas de video").replace("Battery", "Batería");
ok("translated table keeps its values", unlockMath(trT, lt, tbl)?.includes("[[Horas de video: 3, 4 | Batería (%): 46, 36]]") ?? false, String(unlockMath(trT, lt, tbl)));
ok("a label with a colon is refused", unlockMath(lt.text.replace("Hours of video", "Horas: video"), lt, tbl) === null);
ok("swapped table frame is refused", unlockMath(lt.text.replace("⟦0⟧", "§").replace("⟦1⟧", "⟦0⟧").replace("§", "⟦1⟧"), lt, tbl) === null);
ok("lone variable is locked", lockMath("Solve for x.").pieces.includes("x"));
ok("money keeps its full stop outside", lockMath("It costs $4.50.").text.endsWith("⟧."));

// --- the app's own words ----------------------------------------------------
ok("every string has all languages", missingTranslations().length === 0, JSON.stringify(missingTranslations()));
for (const { id } of LANGS) {
  for (const key of stringKeys()) {
    const out = translateString(id, key);
    const slots = (k: string) => (k.match(/\{\w+\}/g) ?? []).sort().join();
    ok(`${id}: slots kept in "${key}"`, slots(out) === slots(key), out);
    if (key.includes("Enter")) ok(`${id}: Enter kept in "${key}"`, out.includes("Enter"), out);
  }
}
ok("a digit in another script is refused", unlockMath(l.text + " ٧", l, src) === null && unlockMath(l.text + " ७", l, src) === null);
ok("slots fill", translateString("es", "Problem {n}", { n: 4 }) === "Problema 4");
ok("unknown string stays English", translateString("ru", "Nothing like this") === "Nothing like this");

for (const f of failures) console.log(f);
console.log(`${texts} texts locked. ${pass} passed, ${fail} failed.`);
if (fail) process.exit(1);
