import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allUnits, courseOfUnit, getSkill, getUnit, isUnitVisible } from "@/data/curriculum";
import { lessonDescription } from "@/lib/lesson-meta";
import { LearnContent } from "@/components/LearnContent";
import { Algebra2Gate } from "@/components/Algebra2Gate";

export function generateStaticParams() {
  return allUnits().flatMap((unit) =>
    unit.skills.map((skill) => ({
      unitId: unit.id,
      skillId: skill.id,
    }))
  );
}

/** The tab names the skill and its unit, for a teacher with many open. */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ unitId: string; skillId: string }>;
}): Promise<Metadata> {
  const { unitId, skillId } = await params;
  const unit = getUnit(unitId);
  const skill = getSkill(unitId, skillId);
  if (!unit || !skill) return {};
  const title = `${skill.title}, Unit ${unit.number}`;
  // A hidden course's pages stay out of search.
  if (!isUnitVisible(unitId)) return { title, robots: { index: false, follow: false } };
  const description = lessonDescription(skill, courseOfUnit(unitId)!.title);
  // One address per lesson: a class link (?class=) is the same page.
  const url = `/learn/${unitId}/${skillId}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: "AlgeBridge",
      title,
      description,
      url,
      images: [{ url: "https://algebridge.org/images/algebridge-free-algebra-1.png", width: 1200, height: 630, alt: "Algebridge, free Algebra 1: a two-step equation with feedback that names the mistake" }],
    },
  };
}

export default async function LearnPage({
  params,
}: {
  params: Promise<{ unitId: string; skillId: string }>;
}) {
  const { unitId, skillId } = await params;
  const unit = getUnit(unitId);
  const skill = getSkill(unitId, skillId);

  if (!unit || !skill) notFound();

  const page = <LearnContent unit={unit} skill={skill} unitId={unitId} skillId={skillId} />;
  // A hidden course (Algebra 2) opens for Ivan's accounts only; everyone else goes home.
  return isUnitVisible(unitId) ? page : <Algebra2Gate>{page}</Algebra2Gate>;
}
