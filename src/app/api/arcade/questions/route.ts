import { NextResponse } from "next/server";
import { clientKey, makeRateLimiter } from "@/lib/ai-provider";
import { courseOfUnit, getUnit } from "@/data/curriculum";
import { getFreshProblemsForSkill } from "@/data/problem-banks";
import { isHeadMath } from "@/lib/rink";
import { buildUnitPool, skillsUpTo } from "@/lib/arcade/unit-questions";

/**
 * The arcade's questions for one unit: GET ?unit=<unitId>&upto=<skillId>.
 *
 * The games page knows where the student is (their progress lives in the
 * browser), so it asks for the unit and the lesson they are on; the problem
 * banks and generators stay on the server, out of the game page's bundle.
 * No account data comes in or goes out: only practice problems.
 */

// A games page asks once per visit; this only stops a runaway script.
const allow = makeRateLimiter(300, 10 * 60 * 1000);
const PER_SKILL = 60;

export async function GET(request: Request) {
  const url = new URL(request.url);
  const unitId = (url.searchParams.get("unit") ?? "").slice(0, 120);
  const upto = (url.searchParams.get("upto") ?? "").slice(0, 120);
  const unit = unitId ? getUnit(unitId) : undefined;
  const course = unit ? courseOfUnit(unit.id) : undefined;
  if (!unit || !course) return NextResponse.json({ error: "Unknown unit" }, { status: 404 });
  if (!allow(clientKey(request))) return NextResponse.json({ error: "Slow down" }, { status: 429 });

  const pool = buildUnitPool(
    { course: course.id, courseName: course.title, unitId: unit.id, unitNumber: unit.number, unitTitle: unit.title },
    skillsUpTo(unit.skills, upto),
    (s) => getFreshProblemsForSkill(s.id, s.problems).slice(0, PER_SKILL),
    { headMath: isHeadMath }
  );
  return NextResponse.json(pool, { headers: { "Cache-Control": "no-store" } });
}
