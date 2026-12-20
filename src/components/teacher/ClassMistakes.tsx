"use client";

import Link from "next/link";
import { useState } from "react";
import { allUnits } from "@/data/curriculum";
import { Icon } from "@/components/Icon";
import type { ClassMistakes as Report, MistakePattern, StuckSkill } from "@/lib/class-mistakes";
import { stripVariantTag } from "@/lib/personalize";
import { promptAsText } from "@/lib/prompt-table";

/**
 * Where the class is stuck: the skills the most students are having trouble
 * with, and what their wrong answers show. One line per slip; who made it
 * and a real example open on a click.
 */
const SKILLS: Map<string, { title: string; href: string }> = new Map(
  allUnits().flatMap((u) => u.skills.map((s) => [s.id, { title: s.title, href: `/learn/${u.id}/${s.id}` }] as [string, { title: string; href: string }]))
);

function people(n: number): string {
  return n === 1 ? "1 student" : `${n} students`;
}

function short(prompt: string, max = 110): string {
  const text = promptAsText(stripVariantTag(prompt)).replace(/\s+/g, " ").trim();
  return text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;
}

export function ClassMistakes({ report }: { report: Report }) {
  if (report.skills.length === 0) {
    return <p className="px-5 py-5 text-sm text-slate-500">Nothing stands out in the last {report.days} days.</p>;
  }
  return (
    <ul className="divide-y divide-slate-100">
      {report.skills.map((s) => (
        <SkillRow key={s.skillId} skill={s} />
      ))}
    </ul>
  );
}

function SkillRow({ skill }: { skill: StuckSkill }) {
  const info = SKILLS.get(skill.skillId);
  const shown = skill.patterns.slice(0, 3);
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
          {skill.missed} of {people(skill.tried)} missing it
        </span>
      </div>
      {shown.length > 0 ? (
        <ul className="space-y-1.5">
          {shown.map((p) => (
            <PatternRow key={p.key} pattern={p} />
          ))}
        </ul>
      ) : (
        <p className="text-sm text-slate-600">The wrong answers show no single slip. {skill.missedNames.join(", ")}.</p>
      )}
    </li>
  );
}

function PatternRow({ pattern }: { pattern: MistakePattern }) {
  const [open, setOpen] = useState(false);
  const { example } = pattern;
  return (
    <li className="rounded-lg border border-slate-200 bg-slate-50">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center gap-3 px-3 py-2 text-left">
        <span className="min-w-0 flex-1 text-sm font-medium text-slate-800">{pattern.label}</span>
        <span className="shrink-0 text-xs text-slate-500">{people(pattern.students.length)}</span>
        <Icon name={open ? "chevron-up" : "chevron-down"} size={14} className="shrink-0 text-slate-400" />
      </button>
      {open && (
        <div className="space-y-1 border-t border-slate-200 px-3 py-2.5 text-xs text-slate-600">
          <p>{pattern.students.join(", ")}</p>
          <p>
            On &ldquo;{short(example.prompt)}&rdquo; one answer was <span className="font-mono">{example.given}</span>
            {example.answer !== undefined && example.answer !== "" && (
              <>
                {" "}
                where the answer is <span className="font-mono">{example.answer}</span>
              </>
            )}
            .
          </p>
        </div>
      )}
    </li>
  );
}
