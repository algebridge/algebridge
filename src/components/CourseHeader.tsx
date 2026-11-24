"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { useProgress } from "@/hooks/useProgress";
import { COURSES, type CourseId } from "@/data/curriculum";
import { DotPattern } from "@/components/ui/dot-pattern";
import { UnitMark } from "@/components/UnitMark";
import { UnitTiles } from "@/components/UnitTiles";
import { hueVars, unitHue } from "@/lib/hues";
import { DailyGoalRing } from "@/components/DailyGoalRing";
import { BRIDGEY_REWARDS } from "@/lib/gamification";

/** What the top of each course's home says, before and after sign-in. */
const COPY: Record<CourseId, { kicker: string; title: string; pitch: string }> = {
  "algebra-1": {
    kicker: "Algebra 1 · Grades 7-10",
    title: "Core Algebra\u00a01 skills, one at a time.",
    pitch:
      "Watch a short lesson, read the key idea, then practice until it sticks. Teachers can run their classes here, and students can ask a tutor for help. Free, with no ads.",
  },
  "pre-algebra": {
    kicker: "Pre-Algebra · Grade 8",
    title: "Get ready for Algebra\u00a01, one skill at a time.",
    pitch:
      "Transformations, slope, linear equations, functions, exponents and the Pythagorean theorem, in the unit order of Illustrative Mathematics Grade 8. Same lessons, same practice, same path. Free, with no ads.",
  },
  geometry: {
    kicker: "Geometry · High school",
    title: "Core Geometry skills, one at a time.",
    pitch:
      "Rigid motions, congruence, similarity, trigonometry, solids, coordinates, circles and probability, in the unit order of Illustrative Mathematics Geometry. Same lessons, same practice, same path. Free, with no ads.",
  },
  "algebra-2": {
    kicker: "Algebra 2",
    title: "Core Algebra\u00a02 skills, one at a time.",
    pitch:
      "Starts from the Algebra 1 square roots and exponent rules, then on to complex numbers, polynomials, logarithms and the unit circle. Same lessons, same practice, same path. Free, with no ads.",
  },
};

/**
 * Top of the course page. Signed-out visitors get the pitch; signed-in
 * students get their own numbers, because by then the product has to look
 * like a place they're working, not a landing page.
 */
export function CourseHeader({ course = "algebra-1" }: { course?: CourseId }) {
  const { user, profile } = useAuth();
  const { stats, continueTarget, mounted } = useProgress(course);
  const units = COURSES.find((c) => c.id === course)!.units;
  const copy = COPY[course];
  // A teacher sees the course, not the student game layer (daily goal pay,
  // streak, level).
  const teacher = profile?.role === "teacher";

  // Nobody is authenticated on the first paint, so the prerendered HTML, what
  // a visitor and a search engine see, is the course pitch, not an empty
  // dashboard. Signed-in students swap to their own numbers once auth resolves.
  if (!user) {
    return (
      <section className="season-hero relative overflow-hidden rounded-2xl bg-bridge-900 text-white">
        {/* In season, a full moon over the night sky (season.css). */}
        <span className="season-moon" aria-hidden="true" />
        <DotPattern
          width={20}
          height={20}
          cr={1}
          className="fill-white/15 [mask-image:radial-gradient(420px_circle_at_15%_20%,white,transparent)]"
        />
        {/* The course's fifteen units as tiles, beside the text on wide
            screens and as a strip under it on phones. */}
        <div className="pointer-events-none absolute inset-y-0 right-8 hidden items-center md:flex lg:right-12">
          <UnitTiles variant="mosaic" units={units} />
        </div>
        <div className="relative z-10 px-6 py-9 sm:px-10 sm:py-11 md:pr-64 lg:pr-72">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-bridge-300">
            {copy.kicker}
          </p>
          <h1 className="mt-2.5 max-w-2xl text-balance font-display text-[36px] font-normal leading-[1.04] tracking-[0.01em] sm:text-[48px]">
            {copy.title}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-bridge-100">
            {copy.pitch}
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link
              href="/login"
              className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-white px-5 text-sm font-semibold text-bridge-900 shadow-sm transition hover:-translate-y-px hover:bg-bridge-50 sm:w-auto"
            >
              Create free account
            </Link>
            <Link
              href="/login?mode=signin"
              className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-white/30 px-5 text-sm font-semibold text-white transition hover:-translate-y-px hover:bg-white/10 sm:w-auto"
            >
              I already have an account
            </Link>
          </div>
          <div className="mt-7 md:hidden">
            <UnitTiles variant="row" units={units} />
          </div>
          <dl className="mt-8 grid max-w-lg grid-cols-3 gap-6 border-t border-white/15 pt-5">
            <Stat label="Units" value={String(units.length)} />
            <Stat label="Skills" value={String(units.reduce((sum, u) => sum + u.skills.length, 0))} />
            <Stat label="Cost" value="Free" />
          </dl>
        </div>
      </section>
    );
  }

  // The header takes the color of the unit the student is in, so coming
  // back to the course looks like coming back to a place.
  const hue = unitHue(continueTarget?.unitId ?? units[0].id);
  return (
    <section style={hueVars(hue)} className="hue-banner relative overflow-hidden rounded-2xl">
      {continueTarget && (
        <UnitMark unitId={continueTarget.unitId} size={168} className="pointer-events-none absolute -right-4 -top-6 hidden opacity-[0.12] sm:block" />
      )}
      <div className="relative flex flex-wrap items-start justify-between gap-4 px-6 py-6 sm:px-8">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.1em]">{copy.kicker}</p>
          <h1 className="mt-1 text-balance font-display text-[30px] font-normal leading-[1.05] tracking-[0.01em] sm:text-[38px]">
            {mounted && continueTarget ? `Unit ${continueTarget.unitNumber}: ${continueTarget.unitTitle}` : "Your course"}
          </h1>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed">
            {mounted && continueTarget
              ? `Up next: ${continueTarget.skillTitle}.`
              : mounted
                ? "Every skill is done. Review keeps them sharp."
                : "Start with Unit 1, or jump to whatever your class is working on."}
          </p>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          {/* Today, as a ring: ten right answers is a good day, and it pays. */}
          {mounted && !teacher && (
            <div className="flex items-center gap-2.5 rounded-xl bg-black/10 px-3 py-2">
              <DailyGoalRing right={stats.todayRight} goal={stats.dailyGoal} size={40} stroke={5} tone="onColor" />
              <div className="leading-tight">
                <p className="text-sm font-semibold">
                  {stats.todayRight >= stats.dailyGoal ? "Daily goal met" : `${stats.todayRight} of ${stats.dailyGoal} today`}
                </p>
                <p className="text-xs opacity-85">
                  {stats.todayRight >= stats.dailyGoal
                    ? stats.streak > 1
                      ? `${stats.streak}-day streak`
                      : "See you tomorrow"
                    : `+${BRIDGEY_REWARDS.dailyGoal} Bridgeys at ${stats.dailyGoal} right`}
                </p>
              </div>
            </div>
          )}
          {continueTarget && (
            <Link
              href={`/learn/${continueTarget.unitId}/${continueTarget.skillId}`}
              className="inline-flex h-11 shrink-0 items-center rounded-xl bg-surface px-5 text-sm font-semibold text-slate-900 shadow-sm transition hover:-translate-y-px hover:bg-slate-50"
            >
              Continue learning
            </Link>
          )}
        </div>
      </div>

      {mounted && (
        <div className="relative border-t border-white/15 px-6 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/15">
              <div
                className="h-full rounded-full bg-surface/90 transition-all duration-500"
                style={{ width: `${stats.percent}%` }}
              />
            </div>
            <span className="text-sm font-semibold">{stats.percent}%</span>
          </div>
          <dl className={`mt-4 grid grid-cols-2 gap-4 ${teacher ? "" : "sm:grid-cols-4"}`}>
            <MiniStat label="Skills complete" value={`${stats.completedSkills}/${stats.totalSkills}`} />
            <MiniStat label="Problems solved" value={stats.problemsSolved.toLocaleString()} />
            {!teacher && <MiniStat label="Day streak" value={String(stats.streak)} />}
            {!teacher && <MiniStat label="Level" value={`${stats.level} · ${stats.levelTitle}`} />}
          </dl>
        </div>
      )}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-bridge-300">{label}</dt>
      <dd className="mt-0.5 font-display text-3xl font-normal tracking-[0.01em]">{value}</dd>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs">{label}</dt>
      <dd className="mt-0.5 truncate text-sm font-semibold">{value}</dd>
    </div>
  );
}
