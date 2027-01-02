"use client";

import type { Skill } from "@/types";
import { ExampleBody } from "@/components/WorkedExamples";
import { MathText } from "@/components/PromptText";
import { workedExamplesFor } from "@/data/worked-examples";
import { useT } from "@/hooks/useLang";

/**
 * What a lesson page says to someone without an account, under the five
 * problems (GuestRound): the goal, the key idea and the first worked example.
 * It is in the HTML the server sends, so a reader that runs no JavaScript gets
 * the same words a visitor does. `visitor-only` keeps it from ever painting
 * for a browser that holds a session (feel.css, lib/landing.ts).
 */
export function LessonNotes({ skill }: { skill: Skill }) {
  const t = useT();
  const example = workedExamplesFor(skill.id)[0];
  return (
    <div className="visitor-only space-y-6">
      <section className="card space-y-4" aria-label={`About ${skill.title}`}>
        <div>
          <h2 className="font-bold text-slate-900">{t("What you'll learn")}</h2>
          <p className="mt-1.5 leading-relaxed text-slate-700">
            <MathText text={skill.learningGoal} />
          </p>
        </div>
        <div>
          <h2 className="font-bold text-slate-900">{t("Key idea")}</h2>
          <p className="mt-1.5 leading-relaxed text-slate-700">
            <MathText text={skill.keyIdea} />
          </p>
        </div>
      </section>
      {example && (
        <section aria-labelledby="lesson-example">
          <h2 id="lesson-example" className="section-title">
            {t("See it done")}
          </h2>
          <div className="mt-3 rounded-2xl border border-slate-200 bg-surface p-4 shadow-panel sm:p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">Worked example: {example.kind}</p>
            <ExampleBody ex={example} />
          </div>
        </section>
      )}
    </div>
  );
}
