import Link from "next/link";
import type { Unit } from "@/types";
import { Icon } from "@/components/Icon";
import { VisitorOnly } from "@/components/VisitorOnly";

/**
 * The way from a unit to its lessons for someone without an account. Signed
 * in, the unit's path (UnitPath) is that way; signed out, the page used to
 * stop at the sign-up panel although every lesson opens on five problems.
 */
export function UnitLessons({ unit }: { unit: Unit }) {
  return (
    <VisitorOnly>
      <section aria-labelledby="unit-lessons">
        <h2 id="unit-lessons" className="section-title">
          Lessons in this unit
        </h2>
        <p className="mt-1 text-sm text-slate-600">Open any of them and solve five problems, no account needed.</p>
        <ol className="mt-3 grid gap-3 lg:grid-cols-2">
          {unit.skills.map((skill, i) => (
            <li key={skill.id} className="grid">
              <Link href={`/learn/${unit.id}/${skill.id}`} className="card-link flex items-start gap-3 !p-4">
                <span aria-hidden className="hue-wash flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold">
                  {i + 1}
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold text-slate-900">{skill.title}</span>
                  <span className="mt-0.5 block text-sm leading-relaxed text-slate-600">{skill.description}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </VisitorOnly>
  );
}

/**
 * Every lesson of a course, folded under its outline, for someone without an
 * account who knows the topic they want. No prefetch: opening the list would
 * ask the server for every lesson at once.
 */
export function CourseLessons({ units, className }: { units: Unit[]; className?: string }) {
  const lessons = units.reduce((sum, u) => sum + u.skills.length, 0);
  return (
    <VisitorOnly>
      <details className={`panel group ${className ?? ""}`}>
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
          <span>
            <span className="block font-semibold text-slate-900">Find a lesson</span>
            <span className="mt-0.5 block text-sm text-slate-600">All {lessons}, each with five problems to try without an account</span>
          </span>
          <Icon name="chevron-down" size={18} className="shrink-0 text-slate-500 transition group-open:rotate-180" />
        </summary>
        <div className="gap-8 border-t border-slate-200 px-5 pb-2 pt-5 sm:columns-2 lg:columns-3">
          {units.map((unit) => (
            <section key={unit.id} className="mb-5 break-inside-avoid">
              <h3 className="text-sm font-semibold text-slate-900">
                Unit {unit.number}: {unit.title}
              </h3>
              <ul className="mt-1">
                {unit.skills.map((skill) => (
                  <li key={skill.id}>
                    <Link
                      href={`/learn/${unit.id}/${skill.id}`}
                      prefetch={false}
                      className="inline-block py-1 text-sm text-bridge-700 underline-offset-2 hover:underline"
                    >
                      {skill.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </details>
    </VisitorOnly>
  );
}
