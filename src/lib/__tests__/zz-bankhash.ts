import { createHash } from "node:crypto";
const { COURSES } = await import("../../data/curriculum.ts");
const { generateProblemBank } = await import("../../data/skill-problem-generators.ts");
const h = createHash("sha256");
for (const c of COURSES) for (const u of c.units) for (const s of u.skills) for (const seed of [0, 7, 99]) h.update(JSON.stringify(generateProblemBank(s.id, s.problems, seed)));
console.log(h.digest("hex"));
