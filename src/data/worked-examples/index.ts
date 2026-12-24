import type { WorkedExample } from "./types";
import { EXAMPLES as s0 } from "./a1-units-1-2";
import { EXAMPLES as s5 } from "./a1-units-3-5";
import { EXAMPLES as s1 } from "./a1-units-6-10";
import { EXAMPLES as s2 } from "./a1-units-11-15";
import { EXAMPLES as s3 } from "./a2-units-1-4";
import { EXAMPLES as s4 } from "./a2-units-5-8";
import { EXAMPLES as s6 } from "./a2-square-roots";
import { GRAPH_EXAMPLES } from "./a1-graphs";
import { sourceId } from "@/data/skill-source";
import { COURSE_EXAMPLES } from "@/data/courses/extras";

export type { WorkedExample, WorkedStep } from "./types";

/** Every skill's worked examples, every course. */
export const WORKED_EXAMPLES: Record<string, WorkedExample[]> = { ...s0, ...s1, ...s2, ...s3, ...s4, ...s5, ...s6, ...COURSE_EXAMPLES };

// Where the lesson is about graphing, the drawing comes first; elsewhere it follows the method it rests on.
const DRAWN_FIRST = new Set(["coordinate-plane", "graphing-lines", "graphing-inequalities", "graphing-parabolas"]);
for (const [id, list] of Object.entries(GRAPH_EXAMPLES)) {
  const own = WORKED_EXAMPLES[id] ?? [];
  WORKED_EXAMPLES[id] = DRAWN_FIRST.has(id) ? [...list, ...own] : [...own, ...list];
}

export function workedExamplesFor(skillId: string): WorkedExample[] {
  return WORKED_EXAMPLES[sourceId(skillId)] ?? [];
}
