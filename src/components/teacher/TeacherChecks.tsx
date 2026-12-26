"use client";

import { useCallback, useEffect, useState } from "react";
import { MathText } from "@/components/PromptText";
import { showToast } from "@/lib/notify";
import { checkTotals, getTeacherChecks, setCheckAssigned, type TeacherCheck } from "@/lib/class-checks";

/**
 * Checks made for this teacher, one click to assign to all their classes.
 * Draws nothing for a teacher with none, which is almost everyone.
 */
export function TeacherChecks() {
  const [checks, setChecks] = useState<TeacherCheck[]>([]);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  // Starting one check closes the open one, so that asks first.
  const [asking, setAsking] = useState<string | null>(null);

  const load = useCallback(async () => setChecks((await getTeacherChecks()).filter((c) => c.mine)), []);
  useEffect(() => {
    void load();
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, 30_000);
    return () => window.clearInterval(id);
  }, [load]);

  if (checks.length === 0) return null;

  async function change(c: TeacherCheck, on: boolean) {
    setAsking(null);
    setBusy(true);
    const err = await setCheckAssigned(c.id, on);
    await load();
    setBusy(false);
    if (err) showToast({ icon: "x-circle", tone: "info", title: "That did not go through", description: err });
    else showToast({ icon: "check", tone: "success", title: on ? `${c.title} is assigned` : `${c.title} is closed`, description: on ? "Your students see it first when they open Algebridge." : "Finished answers are kept." });
  }

  return (
    <section className="panel" aria-labelledby="class-checks">
      <div className="panel-head">
        <h2 id="class-checks" className="panel-title">Class checks</h2>
      </div>
      <ul className="divide-y divide-slate-100">
        {checks.map((c) => {
          const running = checks.find((k) => k.set === c.set && k.id !== c.id && k.assignedAt);
          // The blue button is the next one to give, and only while none is open.
          const next = checks.some((k) => k.assignedAt) ? undefined : checks.find((k) => checkTotals(k).finished === 0);
          const { students, finished } = checkTotals(c);
          const on = !!c.assignedAt;
          return (
            <li key={c.id} className="px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">
                    {c.title} {on && <span className="ml-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">Assigned</span>}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-500">
                    {on || finished > 0 ? `${finished} of ${students} students finished` : `${c.position === 1 ? "Before you teach it" : "After you teach it"}. ${c.questions.length} questions, all your classes.`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" className="btn-ghost btn-sm" aria-expanded={open === c.id} onClick={() => setOpen(open === c.id ? null : c.id)}>
                    {open === c.id ? "Hide" : "Look inside"}
                  </button>
                  <button type="button" disabled={busy || (!on && c.classes.length === 0)} className={c.id === next?.id ? "btn-primary btn-sm" : "btn-secondary btn-sm"} onClick={() => (!on && running ? setAsking(c.id) : void change(c, !on))}>
                    {on ? "Close it" : "Assign"}
                  </button>
                </div>
              </div>
              {asking === c.id && running && !on && (
                <div role="alert" className="mt-3 flex flex-wrap items-center gap-3 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
                  <span className="min-w-0 flex-1">
                    This closes {running.title}, which {checkTotals(running).finished} of {checkTotals(running).students} students finished. Anyone who has not finished it will not be able to.
                  </span>
                  <button type="button" disabled={busy} className="btn-primary btn-sm" onClick={() => void change(c, true)}>Start {c.title}</button>
                  <button type="button" className="btn-ghost btn-sm" onClick={() => setAsking(null)}>Not yet</button>
                </div>
              )}
              {open === c.id && (
                <div className="mt-4 space-y-4">
                  <CheckClasses check={c} />
                  <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">
                    {c.questions.map((q, i) => (
                      <li key={i} className="whitespace-pre-line">
                        <MathText text={q.q} /> <strong className="whitespace-nowrap text-emerald-700"><MathText text={c.key[i] ?? ""} /></strong>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Finished and average, class by class. */
export function CheckClasses({ check }: { check: TeacherCheck }) {
  const total = check.questions.length;
  if (check.classes.length === 0) return <p className="text-sm text-slate-500">No classes yet.</p>;
  return (
    <table className="w-full text-left text-sm">
      <thead className="text-xs text-slate-500">
        <tr>
          <th className="py-1 pr-3 font-medium">Class</th>
          <th className="py-1 pr-3 font-medium">Finished</th>
          <th className="py-1 font-medium">Average</th>
        </tr>
      </thead>
      <tbody>
        {check.classes.map((k) => (
          <tr key={k.id} className="border-t border-slate-100">
            <td className="py-1.5 pr-3 text-slate-900">{k.name}</td>
            <td className="py-1.5 pr-3 tabular-nums">{k.finished} of {k.students}</td>
            <td className="py-1.5 tabular-nums">{k.average === null ? "After 5 finish" : `${k.average} of ${total}`}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
