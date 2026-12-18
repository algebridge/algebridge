import { NextResponse } from "next/server";
import { aiConfigured, callJson, clientKey, makeRateLimiter } from "@/lib/ai-provider";
import { parseModelJson } from "@/lib/personalize";
import { visibleUnits } from "@/data/curriculum";
import { callerOf } from "@/lib/server-auth";
import { plainMath } from "@/lib/test-review";
import { MAX_SHEET_SKILLS } from "@/lib/review-sheet";

/**
 * Which course skills a test covers, for a review sheet.
 *
 * The AI only names skills here. It never writes a problem or an answer: the
 * sheet's problems and key come from the course's own generators
 * (lib/review-sheet.ts). Only text arrives (a teacher's test, typed or read
 * from a photo by /api/test-review/read), and nothing is stored.
 */

export const maxDuration = 60;

const byAccount = makeRateLimiter(20, 10 * 60 * 1000);
const byAddress = makeRateLimiter(120, 10 * 60 * 1000);
const MAX_TEXT = 6000;

const SKILLS = visibleUnits().flatMap((u) => u.skills.map((s) => ({ id: s.id, title: s.title, unit: u.title })));
const SKILL_IDS = new Set(SKILLS.map((s) => s.id));

const SYSTEM = `You match a math test to the skills of a course, so a teacher can print a review sheet for it.
Read every question on the test, one at a time. For each one, work out what solving it actually takes, then pick the single most specific skill from the list. Count the moves: 4x - 7 = 21 takes two moves (Two-Step Equations, not One-Step); 3(x + 2) = 18 needs distributing first (Multi-Step Equations); x + 3 = 2x - 5 has x on both sides. Two questions on the same topic can need different skills, and each one counts.
Return ONLY JSON:
{"subject": "short topic of the test, like Two-step equations and slope", "skills": ["skill id", ...]}
Rules: ids only from the list, in the order they first appear on the test, no repeats, at most ${MAX_SHEET_SKILLS}. Skip a question no skill fits. The text was read from a photo, so read broken symbols charitably (x2 may be x^2). Never repeat a person's name.

Skill list (id: title, unit):
${SKILLS.map((s) => `${s.id}: ${s.title} (${s.unit})`).join("\n")}`;

export async function POST(request: Request) {
  const caller = await callerOf(request);
  if (!caller.ok) return NextResponse.json({ error: caller.error }, { status: caller.status });

  let body: { text?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const text = typeof body.text === "string" ? plainMath(body.text).trim().slice(0, MAX_TEXT) : "";
  if (text.length < 8) return NextResponse.json({ error: "There is not enough test text to match yet." }, { status: 400 });
  if (!aiConfigured()) return NextResponse.json({ error: "Matching a test needs the AI service, which is not set up here. Pick the skills instead." }, { status: 503 });
  if (!caller.admin && (!byAddress(clientKey(request)) || !byAccount(caller.id ?? clientKey(request)))) {
    return NextResponse.json({ error: "That is a lot of tests in a row. It tries again by itself in a few minutes.", retryAfter: 120 }, { status: 429 });
  }

  const ask = () =>
    callJson({
      system: SYSTEM,
      user: `Test:\n"""\n${text}\n"""`,
      groqModels: ["openai/gpt-oss-120b", "openai/gpt-oss-20b"],
      maxTokens: 2000,
      temperature: 0.1,
      timeoutMs: 30000,
      retryWithinMs: 20000,
      reasoningEffort: "medium",
    });
  let result = await ask();
  let parsed = result ? parseModelJson(result.text) : null;
  if (result && !parsed) {
    result = await ask();
    parsed = result ? parseModelJson(result.text) : null;
  }
  if (!result) return NextResponse.json({ error: "The matcher is busy. It tries again by itself.", retryAfter: 60 }, { status: 429 });
  const raw = parsed && typeof parsed === "object" ? (parsed as { subject?: unknown; skills?: unknown }) : {};
  const ids = Array.isArray(raw.skills) ? raw.skills.filter((s): s is string => typeof s === "string" && SKILL_IDS.has(s)) : [];
  const skills = [...new Set(ids)].slice(0, MAX_SHEET_SKILLS);
  const subject = typeof raw.subject === "string" ? plainMath(raw.subject).trim().slice(0, 80) || null : null;
  if (!skills.length) {
    return NextResponse.json({ error: "No course skill matched that test. Pick the skills instead.", subject, skills: [] }, { status: 422 });
  }
  return NextResponse.json({ subject, skills });
}
