import { Fragment, type ReactNode } from "react";
import { inlines, parseRich } from "@/lib/rich-text";

/**
 * A reply of Archie's, laid out to be scanned: labels a step larger than the
 * words, the important words bold, air between ideas, and every equation on a
 * line of its own (.rt in helper.css). What a piece of text or an equation is
 * drawn with is up to the caller: plain type in the sidebar, KaTeX on
 * /endless.
 */
export function RichText({
  text,
  line,
  math,
  marker = "",
}: {
  text: string;
  /** Draws one line of words, bold and all. */
  line: (text: string) => ReactNode;
  /** Draws an equation that has a line to itself. */
  math: (text: string) => ReactNode;
  /** A class for list markers, so a reveal can bring them in with their line. */
  marker?: string;
}) {
  return (
    <div className="rt">
      {parseRich(text).map((b, i) =>
        b.kind === "label" ? (
          <p key={i} className="rt-label">
            {line(b.text)}
          </p>
        ) : b.kind === "math" ? (
          <p key={i} className="rt-math" dir="ltr">
            {math(b.text)}
          </p>
        ) : b.kind === "list" ? (
          <ul key={i} className="rt-list">
            {b.items.map((item, k) => (
              <li key={k}>
                <span className={`${item.n ? "rt-n" : "rt-dot"} ${marker}`}>{item.n}</span>
                <span className="min-w-0">{line(item.text)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p key={i}>
            {b.lines.map((l, k) => (
              <Fragment key={k}>
                {k > 0 && <br />}
                {line(l)}
              </Fragment>
            ))}
          </p>
        )
      )}
    </div>
  );
}

/** A line's bold stretches as <strong>, each stretch drawn by `draw`. */
export function Emphasis({ text, draw }: { text: string; draw: (text: string) => ReactNode }) {
  return (
    <>
      {inlines(text).map((s, i) => (s.bold ? <strong key={i}>{draw(s.text)}</strong> : <Fragment key={i}>{draw(s.text)}</Fragment>))}
    </>
  );
}
