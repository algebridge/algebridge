"use client";

import { Fragment, useMemo, type ReactNode } from "react";
import { mathSpans } from "@/lib/personalize";
import { promptAsText, splitPrompt, type PromptTableRow } from "@/lib/prompt-table";
import { useLang } from "@/hooks/useLang";
import { langInfo } from "@/lib/lang";

/**
 * A power written with a caret ("x^3", "10^5", "x^(1/3)", "2^(−3)"), found so
 * it can be drawn as a superscript. The exponent is a bracketed group, a
 * signed number, or a single letter.
 */
const POWER = /\^(\([^()]{1,12}\)|[-−]?\d+(?:\.\d+)?|[a-z])/g;

/**
 * A stretch of math or Latin text: numbers, points, equations, names. In a
 * right-to-left sentence each one is set apart as left to right, or the
 * browser's own reordering turns the point (-5, 1) into "(1 ,-5)".
 */
const LTR_RUN = /[([]?[-−$]?[0-9A-Za-z][0-9A-Za-z$.,:/%+\-−×÷*=<>≤≥()[\]|√π ]*[0-9A-Za-z)%\]π]|[([]?[-−]?[0-9][)\]]?/g;

/** Plain text, with its left-to-right runs isolated when the page reads right to left. */
function Plain({ text, rtl }: { text: string; rtl: boolean }): ReactNode {
  if (!rtl) return text;
  const out: ReactNode[] = [];
  let cursor = 0;
  for (const m of text.matchAll(LTR_RUN)) {
    const at = m.index ?? 0;
    if (at > cursor) out.push(text.slice(cursor, at));
    out.push(
      <bdi key={at} dir="ltr">
        {m[0]}
      </bdi>
    );
    cursor = at + m[0].length;
  }
  if (cursor < text.length) out.push(text.slice(cursor));
  return <>{out}</>;
}

/**
 * Text with its powers drawn as powers. Students type "^" into the
 * calculator, but nobody writes it on paper, and "x^(1/3)" on a problem card
 * reads as code rather than algebra.
 */
export function MathText({ text: raw }: { text: string }): ReactNode {
  const [lang] = useLang();
  const rtl = Boolean(langInfo(lang).rtl);
  // A table marker reads as plain rows wherever only text is drawn.
  const text = promptAsText(raw);
  const out: ReactNode[] = [];
  let cursor = 0;
  let key = 0;
  for (const m of String(text ?? "").matchAll(POWER)) {
    const at = m.index ?? 0;
    if (at > cursor) out.push(<Fragment key={key++}><Plain text={text.slice(cursor, at)} rtl={rtl} /></Fragment>);
    // "(1/3)" draws as a raised 1/3; the brackets were only there for the caret.
    const exp = m[1].startsWith("(") ? m[1].slice(1, -1) : m[1];
    out.push(
      <sup key={key++} className="ml-px text-[0.72em] font-semibold">
        <span className="sr-only">to the power of </span>
        {exp.replace(/^-/, "−")}
      </sup>
    );
    cursor = at + m[0].length;
  }
  if (cursor < text.length) out.push(<Fragment key={key++}><Plain text={text.slice(cursor)} rtl={rtl} /></Fragment>);
  return <>{out}</>;
}

/**
 * The problem, with its math picked out. The equation is what gets solved and
 * the sentence around it is context, so the eye should be able to land on
 * the math without reading the rest.
 */
export function PromptText({
  text,
  className = "mt-2 text-base leading-relaxed text-slate-700",
}: {
  text: string;
  /** Size and color of the sentence; the math inside keeps its own weight. */
  className?: string;
}) {
  const parts = useMemo(() => splitPrompt(text), [text]);
  // Most prompts have no table: one paragraph, as before.
  if (parts.length <= 1 && (!parts[0] || "text" in parts[0])) return <Sentence text={text} className={className} />;
  return (
    <div className={className}>
      {parts.map((part, i) =>
        "table" in part ? <PromptTable key={i} rows={part.table} /> : <Sentence key={i} text={part.text} className="mt-2 first:mt-0" />
      )}
    </div>
  );
}

/** A table from a prompt: labels down the left, values across, numbers easy to scan. */
function PromptTable({ rows }: { rows: PromptTableRow[] }) {
  return (
    <div className="my-3 overflow-x-auto">
      <table className="border-collapse text-sm">
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={i === 0 ? "bg-slate-50" : ""}>
              <th scope="row" className="border border-slate-200 px-3 py-1.5 text-start font-semibold text-slate-800">
                {r.label}
              </th>
              {r.cells.map((c, j) => (
                <td key={j} className="border border-slate-200 px-3 py-1.5 text-center font-mono tabular-nums text-slate-900">
                  <MathText text={c} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Sentence({ text, className }: { text: string; className?: string }) {
  const parts = useMemo(() => {
    const out: { text: string; math: boolean }[] = [];
    let cursor = 0;
    for (const span of mathSpans(text)) {
      const at = text.indexOf(span, cursor);
      if (at < 0) continue;
      if (at > cursor) out.push({ text: text.slice(cursor, at), math: false });
      out.push({ text: span, math: true });
      cursor = at + span.length;
    }
    if (cursor < text.length) out.push({ text: text.slice(cursor), math: false });
    return out;
  }, [text]);

  return (
    <p className={className}>
      {parts.map((part, i) =>
        part.math ? (
          <span
            key={i}
            // Math reads left to right inside a right-to-left sentence too.
            dir="ltr"
            className={`font-semibold text-slate-950 ${part.text.length <= 28 ? "whitespace-nowrap" : ""}`}
          >
            <MathText text={part.text} />
          </span>
        ) : (
          <span key={i}>
            <MathText text={part.text} />
          </span>
        )
      )}
    </p>
  );
}
