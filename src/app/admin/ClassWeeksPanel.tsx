"use client";

import type { ClassWeeksResult } from "@/lib/admin";

function weekLabel(start: string): string {
  const d = new Date(`${start}T12:00:00`);
  return Number.isNaN(d.getTime()) ? start : d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/**
 * The main number, first on the page: classes with 10 or more students
 * solving problems this week. Everything else in the console explains why it
 * moved.
 */
export function ClassWeeksPanel({ data, loading }: { data: ClassWeeksResult | null; loading: boolean }) {
  if (!data) return loading ? <div className="sbc-panel"><div className="sbc-panel-body">Counting classes…</div></div> : null;
  if (data.status === "missing")
    return (
      <div className="sbc-notice is-info">
        The weekly class count needs one database update: run{" "}
        <code>supabase/schema-2026-12-21-class-weeks.sql</code> in the Supabase SQL editor.
      </div>
    );
  if (data.status === "error") return <div className="sbc-notice">The weekly class count could not be read. {data.message}</div>;

  const { min, weeks, classes } = data.data;
  const now = weeks[weeks.length - 1];
  const last = weeks[weeks.length - 2];
  const top = Math.max(1, ...weeks.map((w) => w.classes));
  const close = classes.filter((c) => c.thisWeek < min && c.members >= min);

  return (
    <div className="sbc-panel" data-panel="class-weeks">
      <div className="sbc-panel-head">
        <h2>Classes using Algebridge this week</h2>
        <span className="sbc-meta">{min}+ students solving</span>
      </div>
      <div className="sbc-panel-body">
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: "16px 40px" }}>
          <div className="sbc-stat" style={{ border: 0, padding: 0, background: "none", boxShadow: "none" }}>
            <strong style={{ fontSize: 56, lineHeight: 1 }}>{now?.classes ?? 0}</strong>
            <span>since Monday{now ? `, ${weekLabel(now.start)}` : ""}</span>
            <b className="is-quiet">
              {last?.classes ?? 0} last week · {now?.any ?? 0} with at least one student solving
            </b>
          </div>
          <div style={{ flex: "1 1 220px", minWidth: 0 }}>
            <div className="sbc-histo" style={{ height: 64 }} role="img" aria-label={weeks.map((w) => `${weekLabel(w.start)}: ${w.classes}`).join(", ")}>
              {weeks.map((w) => (
                <span
                  key={w.start}
                  className={`sbc-histo-col${w.classes === 0 ? " is-empty" : ""}`}
                  title={`Week of ${weekLabel(w.start)}: ${w.classes} ${w.classes === 1 ? "class" : "classes"}`}
                >
                  <i style={{ height: w.classes === 0 ? 2 : `${Math.round((w.classes / top) * 100)}%` }} />
                </span>
              ))}
            </div>
            <div className="sbc-axis">
              <span>{weeks[0] ? weekLabel(weeks[0].start) : ""}</span>
              <span>this week</span>
            </div>
          </div>
        </div>

        {classes.length > 0 && (
          <details style={{ marginTop: 14 }}>
            <summary style={{ cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
              Every class with someone solving{close.length ? ` · ${close.length} short of ${min}` : ""}
            </summary>
            <div className="sbc-table-wrap" style={{ marginTop: 8 }}>
              <table className="sbc-table">
                <thead>
                  <tr>
                    <th>Class</th>
                    <th className="sbc-num">This week</th>
                    <th className="sbc-num">Last week</th>
                    <th className="sbc-num">In the class</th>
                  </tr>
                </thead>
                <tbody>
                  {classes.map((c, i) => (
                    <tr key={`${c.name}-${i}`}>
                      <td>
                        <strong>{c.name}</strong>
                        <small>{c.teacher}</small>
                      </td>
                      <td className="sbc-num">{c.thisWeek}</td>
                      <td className="sbc-num">{c.lastWeek}</td>
                      <td className="sbc-num">{c.members}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        )}
        <p style={{ marginTop: 10, fontSize: 12, color: "var(--muted)" }}>
          A student counts once a week, for at least one right answer. Each account keeps its newest 200 answers, so weeks
          before last can read low.
        </p>
      </div>
    </div>
  );
}
