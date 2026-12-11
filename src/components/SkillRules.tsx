"use client";

import { MathText } from "@/components/PromptText";
import { rulesForSkill } from "@/data/skill-rules";
import { useLang, useT } from "@/hooks/useLang";
import { useTranslated } from "@/hooks/useTranslated";

/**
 * The golden rules of a skill: each rule in one sentence, with a tiny worked
 * example under it. Under the practice card it folds out on request, right
 * where a stuck student looks; "side" lays it out open, for a column.
 */
export function SkillRules({ skillId, variant }: { skillId: string; variant: "side" | "fold" }) {
  const rules = rulesForSkill(skillId);
  const [lang] = useLang();
  const t = useT();
  // The rule sentences in the student's language; the examples are math and stay as written.
  const ruleTexts = useTranslated(rules.map((r) => r.rule), lang).texts;
  if (!rules.length) return null;

  const list = (
    <ol className="space-y-3">
      {rules.map((r, i) => (
        <li key={i} className="flex gap-2.5">
          <span
            aria-hidden
            className="hue-wash mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
          >
            {i + 1}
          </span>
          <div className="min-w-0">
            <p className="text-sm leading-snug text-slate-800">
              <MathText text={ruleTexts[i] ?? r.rule} />
            </p>
            {r.example && (
              <p className="mt-1 rounded-lg bg-slate-50 px-2.5 py-1.5 font-mono text-[12.5px] leading-snug text-slate-600">
                <MathText text={r.example} />
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );

  if (variant === "fold") {
    return (
      <details className="group rounded-2xl border border-slate-200 bg-surface p-4 shadow-panel">
        <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-slate-800">
          {t("Rules to remember")}
          <span aria-hidden className="text-slate-400 transition group-open:rotate-180">⌄</span>
        </summary>
        <div className="mt-3">{list}</div>
      </details>
    );
  }

  return (
    <div>
      <h3 className="font-bold text-slate-900">{t("Rules to remember")}</h3>
      <div className="mt-3">{list}</div>
    </div>
  );
}
