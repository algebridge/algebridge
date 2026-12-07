/**
 * The sentence that sets a problem in one of the student's interests, shown
 * as its own quiet line above the problem: the interest by name (where the
 * card does not already carry it as a chip), then the moment. Kept apart from the problem's own words so the math reads exactly
 * as written and the line can be skipped by anyone who wants to.
 * See src/lib/interest-scenes.ts.
 */
export function SceneLine({ topic, lead, className = "" }: { topic?: string; lead: string; className?: string }) {
  return (
    <p data-scene-line className={`text-sm leading-relaxed text-slate-500 ${className}`}>
      {topic && <span className="font-semibold text-slate-700">{topic}. </span>}
      {lead}
    </p>
  );
}
