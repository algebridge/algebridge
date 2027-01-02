import Link from "next/link";
import { getCourse, type CourseId } from "@/data/curriculum";
import { CourseHeader } from "@/components/CourseHeader";
import { CourseGate } from "@/components/CourseGate";
import { ProgressOverview } from "@/components/ProgressOverview";
import { UnitCard } from "@/components/UnitCard";
import { CourseLessons } from "@/components/VisitorLessons";
import { AnnouncementBanner } from "@/components/AnnouncementBanner";

/** The next course to point at from the bottom of a course home. */
const NEXT: Partial<Record<CourseId, { id: CourseId; why: string }>> = {
  "pre-algebra": { id: "algebra-1", why: "the course this one gets you ready for" },
  geometry: { id: "algebra-1", why: "the algebra Geometry leans on, if a skill needs a refresher" },
};

/**
 * A course home built like the Algebra 1 home: its own header and numbers,
 * its own outline and path, the same lesson and practice pages. Used by the
 * courses that follow an outside unit order (Pre-Algebra, Geometry), which
 * it credits at the bottom.
 */
export function CourseHome({ course: id }: { course: CourseId }) {
  const course = getCourse(id);
  const skills = course.units.reduce((sum, u) => sum + u.skills.length, 0);
  const next = NEXT[id] ? getCourse(NEXT[id]!.id) : null;
  return (
    <div className="space-y-6">
      <CourseHeader course={id} />

      <AnnouncementBanner />

      <section id="units">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="section-title">Course outline</h2>
          <p className="text-sm text-slate-500">
            {course.units.length} units · {skills} skills
          </p>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {course.units.map((unit) => (
            <UnitCard key={unit.id} unit={unit} />
          ))}
        </div>
        <CourseLessons units={course.units} className="mt-3" />
      </section>

      {next && (
        <section className="panel">
          <div className="panel-head">
            <h2 className="panel-title">{next.name}</h2>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 p-5">
            <p className="max-w-xl text-sm text-slate-600">
              {next.subject} in {next.units.length} units, {NEXT[id]!.why}.
            </p>
            <Link href={`${next.href === "/" ? "" : next.href}/#units`} className="btn-primary text-sm">
              See the {next.name} outline
            </Link>
          </div>
        </section>
      )}

      {/* A visitor gets the sign-up panel here, right under the outline. */}
      <CourseGate>
        <ProgressOverview course={id} />
      </CourseGate>

      {course.source && (
        <p className="text-xs leading-relaxed text-slate-500">
          The units follow the order of{" "}
          <a href={course.source.url} className="underline hover:text-bridge-600" target="_blank" rel="noopener noreferrer">
            {course.source.name}
          </a>
          , © Illustrative Mathematics, licensed under{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/" className="underline hover:text-bridge-600" target="_blank" rel="noopener noreferrer">
            CC BY 4.0
          </a>
          . The lessons, problems and explanations here are written by AlgeBridge. AlgeBridge is not affiliated with or endorsed by Illustrative Mathematics.
        </p>
      )}
    </div>
  );
}
