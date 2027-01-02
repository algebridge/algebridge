import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { allUnits, courseOfUnit, getUnit, isUnitVisible } from "@/data/curriculum";
import { Algebra2Gate } from "@/components/Algebra2Gate";
import { CourseGate } from "@/components/CourseGate";
import { UnitPath } from "@/components/UnitPath";
import { UnitArena } from "@/components/UnitArena";
import { UnitProgressHeader } from "@/components/UnitProgressHeader";
import { UnitLessons } from "@/components/VisitorLessons";
import { QuoteCard } from "@/components/QuoteCard";
import { quoteForUnit } from "@/data/quotes";
import { hueVars, unitHue } from "@/lib/hues";
import { Icon } from "@/components/Icon";

export function generateStaticParams() {
  return allUnits().map((unit) => ({ unitId: unit.id }));
}

/** The tab says which unit, for a teacher with many open. */
export async function generateMetadata({ params }: { params: Promise<{ unitId: string }> }): Promise<Metadata> {
  const { unitId } = await params;
  const unit = getUnit(unitId);
  if (!unit) return {};
  return { title: `Unit ${unit.number}: ${unit.title}`, ...(isUnitVisible(unitId) ? {} : { robots: { index: false, follow: false } }) };
}

export default async function UnitPage({
  params,
}: {
  params: Promise<{ unitId: string }>;
}) {
  const { unitId } = await params;
  const unit = getUnit(unitId);
  if (!unit) notFound();
  const course = courseOfUnit(unitId);
  const units = course?.units ?? [];
  const home = course?.href ?? "/";

  const page = (
    <div className="space-y-6" style={hueVars(unitHue(unit.id))}>
      <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
        <Link href={home} className="-my-1 inline-block rounded px-0.5 py-1 hover:text-bridge-600">{course && course.id !== "algebra-1" ? course.name : "Home"}</Link>
        <span aria-hidden className="mx-2">/</span>
        <span aria-current="page" className="text-slate-800">Unit {unit.number}</span>
      </nav>

      {/* The unit's banner stays open so a shared link still says what it
          leads to. Signed out, the unit's lessons are listed under it, each
          open for five problems; the path and the arena need an account. */}
      <UnitProgressHeader unit={unit} />

      <UnitLessons unit={unit} />

      <CourseGate>
        <div className="space-y-6">

          <div>
            <h2 className="eyebrow mb-2">Your path through this unit</h2>
            <UnitPath unit={unit} />
          </div>

          <div>
            <h2 className="eyebrow mb-2">Arena</h2>
            <UnitArena unit={unit} />
          </div>

          <div className="flex justify-between border-t border-slate-200 pt-4">
            {unit.number > 1 ? (
              <Link href={`/unit/${units[unit.number - 2].id}`} className="btn-secondary text-sm">
                <Icon name="arrow-left" size={16} />
                Previous unit
              </Link>
            ) : (
              <span />
            )}
            {unit.number < units.length ? (
              <Link href={`/unit/${units[unit.number].id}`} className="btn-primary text-sm">
                Next unit
                <Icon name="arrow-right" size={16} />
              </Link>
            ) : (
              <span />
            )}
          </div>
        </div>
      </CourseGate>

      {/* A mathematician on this unit's ground, source and all. Below the
          path, so the path is the first thing under the unit's banner. */}
      <QuoteCard quote={quoteForUnit(unit.id)} variant="banner" />
    </div>
  );
  // A hidden course (Algebra 2) opens for Ivan's accounts only; everyone else goes home.
  return isUnitVisible(unitId) ? page : <Algebra2Gate>{page}</Algebra2Gate>;
}
