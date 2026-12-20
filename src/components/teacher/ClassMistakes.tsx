"use client";

import Link from "next/link";
import { useMemo } from "react";
import { allUnits } from "@/data/curriculum";
import { classMistakes, type MistakePattern, type StuckSkill } from "@/lib/class-mistakes";
import { stripVariantTag } from "@/lib/personalize";
import { promptAsText } from "@/lib/prompt-table";
import type { RosterStudent } from "@/types";

/**
 * Where the class is stuck: the skills the most students missed in the last
 * two weeks, and what their wrong answers show. It reads the tries each
 * account already keeps, so there is nothing for a teacher to set up. With
 * nothing to report it draws nothing.
 */
const SKILLS: Map<string, { title: string; href: string }> = new Map(
  allUnits().flatMap((u) => u.skills.map((s) => [s.id, { title: s.title, href: `/learn/${u.id}/${s.id}` }] as [string, { title: string; href: string }]))
);

const DAYS = 14;

function people(n: number): string {
  return n === 1 ? "1 student" : `${n} students`;
}

function nameList(names: string[], max = 4): string {
  if (names.length <= max) return names.join(", ");
  return `${names.slice(0, max).join(", ")} and ${names.length - max} more`;
}

function short(prompt: string, max = 110): string {
  const text = promptAsText(stripVariantTag(prompt)).replace(/\s+/g, " ").trim();
  return text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;
}

export function ClassMistakes({ roster }: { roster: RosterStudent[] }) {
  const report = useMemo(
    () =>
      classMistakes(
        roster.map((s) => ({ id: s.id, name: s.displayName ?? s.email ?? "A student", log: s.progress?.problemLog ?? [] })),
        { days: DAYS }
      ),
    [roster]
  );

  if (report.skills.length === 0) return null;

  return (
    <section className="panel" aria-labelledby="class-mistakes-title">
      <div className="panel-head">
        <h3 id="class-mistakes-title" className="panel-title">
          Where the class is stuck
        </h3>
        <span className="text-xs text-slate-500">
          Last {DAYS} days · {people(report.active)} practiced
        </span>
      </div>
      <ul className="divide-y divide-slate-100">
        {report.skills.map((s) => (
          <SkillRow key={s.skillId} skill={s} />
        ))}
      </ul>
    </section>
  );
}

function SkillRow({ skill }: { skill: StuckSkill }) {
  const info = SKILLS.get(skill.skillId);
  const rate = skill.firstTries ? Math.round((skill.firstRight / skill.firstTries) * 100) : 0;
  const shown = skill.patterns.slice(0, 2);
  return (
    <li className="space-y-2 px-5 py-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        {info ? (
          <Link href={info.href} className="text-sm font-semibold text-slate-900 underline-offset-2 hover:underline">
            {info.title}
          </Link>
        ) : (
          <span className="text-sm font-semibold text-slate-900">{skill.skillId}</span>
        )}
        <span className="text-xs text-slate-500">
          {skill.missed} of {people(skill.tried)} missed a first try · {rate}% right on the first try
        </span>
      </div>
      {shown.length > 0 ? (
        <ul className="space-y-2">
          {shown.map((p) => (
            <PatternRow key={p.key} pattern={p} />
          ))}
        </ul>
      ) : (
        <p className="text-sm text-slate-600">The wrong answers show no single slip. Open a student to read their tries.</p>
      )}
      <p className="text-xs text-slate-500">Missed it: {nameList(skill.missedNames)}</p>
    </li>
  );
}

function PatternRow({ pattern }: { pattern: MistakePattern }) {
  const { example } = pattern;
  return (
    <li className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
      <p className="text-sm text-slate-800">
        <strong className="font-semibold">{pattern.label}.</strong> {people(pattern.students.length)}: {nameList(pattern.students)}.
      </p>
      <p className="mt-1 text-xs text-slate-600">
        On &ldquo;{short(example.prompt)}&rdquo; one answer was <span className="font-mono">{example.given}</span>
        {example.answer !== undefined && example.answer !== "" && (
          <>
            {" "}
            where the answer is <span className="font-mono">{example.answer}</span>
          </>
        )}
        .
      </p>
    </li>
  );
}
