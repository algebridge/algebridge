"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { allUnits } from "@/data/curriculum";
import { Icon } from "@/components/Icon";
import { ClassMistakes } from "@/components/teacher/ClassMistakes";
import { StudentDetail } from "@/components/teacher/StudentDetail";
import { classOverview, percent, type CellState, type Need } from "@/lib/class-overview";
import { slipOf } from "@/lib/class-mistakes";
import { stripVariantTag } from "@/lib/personalize";
import { promptAsText } from "@/lib/prompt-table";
import type { RewardRequest } from "@/lib/class-rewards";
import type { ClassAssignment, ClassInfo, ProblemLogEntry, RosterStudent } from "@/types";

/**
 * The class at a glance: who is working, how it is going, every student
 * against every skill, what is waiting on the teacher, and the latest
 * answers as they come in. Every number and square opens what is behind it.
 * It takes plain data, so the sample page can show it with made-up students.
 */

const UNITS = allUnits();
const SKILLS: Map<string, { title: string; href: string }> = new Map(
  UNITS.flatMap((u) => u.skills.map((s) => [s.id, { title: s.title, href: `/learn/${u.id}/${s.id}` }] as [string, { title: string; href: string }]))
);
const COURSE_ORDER = UNITS.flatMap((u) => u.skills.map((s) => s.id));
const skillTitle = (id: string) => SKILLS.get(id)?.title ?? id;

export type CommandTab = "students" | "assignments" | "rewards";

type Drill =
  | { kind: "cell"; studentId: string; skillId: string }
  | { kind: "now" }
  | { kind: "active" }
  | { kind: "accuracy" }
  | { kind: "assigned" }
  | { kind: "day"; day: string };

const CELL: Record<CellState, { box: string; label: string }> = {
  none: { box: "bg-slate-100 hover:bg-slate-200", label: "Not started" },
  started: { box: "bg-bridge-300 hover:bg-bridge-400", label: "Working on it" },
  struggling: { box: "bg-rose-500 hover:bg-rose-600", label: "Struggling" },
  done: { box: "bg-emerald-400 hover:bg-emerald-500", label: "Finished" },
  mastered: { box: "bg-emerald-600 hover:bg-emerald-700", label: "Mastered" },
};

function ago(iso: string, now: number): string {
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

function shortPrompt(prompt: string, max = 90): string {
  const t = promptAsText(stripVariantTag(prompt)).replace(/\s+/g, " ").trim();
  return t.length <= max ? t : `${t.slice(0, max - 1).trimEnd()}…`;
}

function dayLabel(day: string, long = false): string {
  const d = new Date(`${day}T12:00:00`);
  return d.toLocaleDateString(undefined, long ? { weekday: "long", month: "short", day: "numeric" } : { weekday: "narrow" });
}

function hours(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

export function ClassCommand({
  classInfo,
  roster,
  assignments,
  requests,
  loading = false,
  deciding = false,
  onDecide,
  onOpenTab,
}: {
  classInfo: ClassInfo;
  roster: RosterStudent[];
  assignments: ClassAssignment[];
  /** Reward requests for the class, any status. */
  requests: RewardRequest[];
  loading?: boolean;
  deciding?: boolean;
  onDecide?: (requestId: string, status: "given" | "declined") => void;
  onOpenTab?: (tab: CommandTab) => void;
}) {
  // The clock moves so "just now" and "working now" stay true while the
  // screen sits open on a teacher's desk.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const o = useMemo(
    () => classOverview(roster, assignments, { now: new Date(now), courseOrder: COURSE_ORDER, skillTitle }),
    [roster, assignments, now]
  );
  const byId = useMemo(() => new Map(roster.map((s) => [s.id, s])), [roster]);
  const nameOf = (id: string) => byId.get(id)?.displayName ?? byId.get(id)?.email ?? "Unnamed student";

  const [drill, setDrill] = useState<Drill | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const openStudent = openId ? byId.get(openId) ?? null : null;
  const inspector = useRef<HTMLDivElement>(null);

  function show(d: Drill) {
    setDrill(d);
    requestAnimationFrame(() => inspector.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
  }

  const waiting = requests.filter((q) => q.status === "pending");
  const needCount = waiting.length + o.needs.length;
  const acc = percent(o.week.right, o.week.tries);
  const accBefore = percent(o.lastWeek.right, o.lastWeek.tries);
  const delta = acc !== null && accBefore !== null ? acc - accBefore : null;
  const assignedPct = percent(o.assigned.done, o.assigned.total);
  const peak = Math.max(1, ...o.days.map((d) => d.tries));

  if (loading) return <p className="py-10 text-center text-sm text-slate-500">Loading…</p>;

  if (roster.length === 0) {
    return (
      <div className="panel px-6 py-10 text-center">
        <p className="text-sm text-slate-500">No students yet. Class code</p>
        <p className="mt-2 font-mono text-4xl font-bold tracking-[0.2em] text-slate-900">{classInfo.joinCode}</p>
        <button type="button" onClick={() => onOpenTab?.("students")} className="btn-primary mt-6">
          Add students
        </button>
      </div>
    );
  }

  function needClick(n: Need) {
    if (n.kind === "overdue") onOpenTab?.("assignments");
    else if (n.kind === "stuck" && n.studentId && n.skillId) show({ kind: "cell", studentId: n.studentId, skillId: n.skillId });
    else if (n.studentId) setOpenId(n.studentId);
  }

  return (
    <div className="space-y-4">
      {/* Pulse: four readouts, each one opens the students behind it. */}
      <div className="panel grid grid-cols-2 divide-slate-200 lg:grid-cols-4 lg:divide-x">
        <Readout
          label="Working now"
          value={`${o.now.length}`}
          sub={`of ${o.students} students`}
          live={o.now.length > 0}
          active={drill?.kind === "now"}
          onClick={() => show({ kind: "now" })}
        />
        <Readout
          label="Active this week"
          value={`${o.activeWeek.length}`}
          sub={o.quietWeek.length === 0 ? "everyone practiced" : `${o.quietWeek.length} quiet`}
          active={drill?.kind === "active"}
          onClick={() => show({ kind: "active" })}
        />
        <Readout
          label="Right on the first try"
          value={acc === null ? "-" : `${acc}%`}
          sub={delta === null ? `${o.week.solved} solved this week` : delta === 0 ? "same as last week" : `${delta > 0 ? "up" : "down"} ${Math.abs(delta)} from last week`}
          tone={delta !== null && delta < 0 ? "down" : delta !== null && delta > 0 ? "up" : undefined}
          active={drill?.kind === "accuracy"}
          onClick={() => show({ kind: "accuracy" })}
        />
        <Readout
          label="Assigned work finished"
          value={assignedPct === null ? "-" : `${assignedPct}%`}
          sub={o.assigned.total === 0 ? "nothing assigned" : `${assignments.length} assignment${assignments.length === 1 ? "" : "s"}`}
          active={drill?.kind === "assigned"}
          onClick={() => show({ kind: "assigned" })}
        />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        {/* The map: every student against every skill in play. */}
        <section className="panel" aria-labelledby="class-map-title">
          <div className="panel-head">
            <h3 id="class-map-title" className="panel-title">
              Class map
            </h3>
            <Legend />
          </div>
          {o.mapSkills.length === 0 ? (
            <p className="px-5 py-6 text-sm text-slate-500">No practice yet. The map fills in as students answer.</p>
          ) : (
            <div tabIndex={0} role="region" aria-label="Class map, students by skill" className="relative overflow-x-auto px-5 pb-4 pt-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-bridge-500">
              <table className="border-separate border-spacing-[3px] text-xs">
                <thead>
                  <tr>
                    <th />
                    {o.mapSkills.map((id) => (
                      <th key={id} scope="col" className="h-32 w-7 p-0 align-bottom font-normal">
                        <span title={skillTitle(id)} className="mx-auto block max-h-32 w-6 overflow-hidden text-ellipsis whitespace-nowrap text-left text-[11px] leading-6 text-slate-600 [writing-mode:vertical-rl] rotate-180">
                          {skillTitle(id)}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {o.map.map((row) => (
                    <tr key={row.studentId}>
                      <th scope="row" className="sticky left-0 z-[1] max-w-[9rem] bg-surface pr-2 text-left font-normal">
                        <button
                          type="button"
                          onClick={() => setOpenId(row.studentId)}
                          className="flex max-w-full items-center gap-1.5 truncate rounded py-0.5 text-[13px] font-medium text-slate-800 hover:text-bridge-700 hover:underline"
                        >
                          {o.now.includes(row.studentId) && <span aria-label="working now" className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />}
                          <span className="truncate">{row.name}</span>
                        </button>
                      </th>
                      {row.cells.map((c, i) => {
                        const skillId = o.mapSkills[i];
                        const on = drill?.kind === "cell" && drill.studentId === row.studentId && drill.skillId === skillId;
                        return (
                          <td key={skillId} className="p-0">
                            <button
                              type="button"
                              onClick={() => show({ kind: "cell", studentId: row.studentId, skillId })}
                              aria-label={`${row.name}, ${skillTitle(skillId)}: ${CELL[c.state].label}${c.attempted ? `, ${c.correct} of ${c.attempted} right` : ""}`}
                              title={`${row.name} · ${skillTitle(skillId)} · ${CELL[c.state].label}${c.attempted ? ` · ${c.correct}/${c.attempted} right` : ""}`}
                              className={`flex h-7 w-7 items-center justify-center rounded-[5px] text-[11px] font-bold text-white transition ${CELL[c.state].box} ${on ? "ring-2 ring-slate-900 ring-offset-1" : ""}`}
                            >
                              {c.state === "struggling" ? "!" : c.state === "mastered" ? <Icon name="check" size={13} /> : ""}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Needs you: requests to answer, then students and work to look at. */}
        <section className="panel flex flex-col lg:h-0 lg:min-h-full" aria-labelledby="needs-title">
          <div className="panel-head">
            <h3 id="needs-title" className="panel-title">
              Needs you
            </h3>
            <span className="text-xs tabular-nums text-slate-500">{needCount}</span>
          </div>
          {needCount === 0 ? (
            <p className="px-5 py-6 text-sm text-slate-500">Nothing is waiting.</p>
          ) : (
            <ul className="max-h-[26rem] min-h-0 divide-y divide-slate-100 overflow-y-auto lg:max-h-none lg:flex-1" data-lenis-prevent>
              {waiting.map((q) => (
                <li key={q.id} className="px-5 py-3">
                  <p className="text-sm font-medium text-slate-900">
                    {q.forClass ? "The class filled a goal" : `${q.studentName ?? "A student"} asks for a reward`}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {q.title} · {q.cost} Bridgeys · {ago(q.createdAt, now)}
                  </p>
                  <div className="mt-2 flex gap-2">
                    <button type="button" disabled={deciding} onClick={() => onDecide?.(q.id, "given")} className="btn-primary btn-sm">
                      {q.forClass ? "Done" : "Give it"}
                    </button>
                    {!q.forClass && (
                      <button type="button" disabled={deciding} onClick={() => onDecide?.(q.id, "declined")} className="btn-secondary btn-sm">
                        Decline
                      </button>
                    )}
                  </div>
                </li>
              ))}
              {o.needs.map((n) => (
                <li key={n.key}>
                  <button type="button" onClick={() => needClick(n)} className="flex w-full items-start gap-3 px-5 py-3 text-left transition hover:bg-slate-50">
                    <span aria-hidden className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.kind === "stuck" ? "bg-rose-500" : n.kind === "overdue" ? "bg-amber-500" : "bg-slate-300"}`} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-slate-900">{n.title}</span>
                      <span className="block text-xs text-slate-500">{n.detail}</span>
                    </span>
                    <Icon name="arrow-right" size={14} className="mt-1 shrink-0 text-slate-400" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* What is behind the number or square that was clicked. */}
      <div ref={inspector} className="scroll-mt-20" aria-live="polite">
        {drill && (
          <Inspector
            drill={drill}
            roster={roster}
            o={o}
            now={now}
            nameOf={nameOf}
            onClose={() => setDrill(null)}
            onOpenStudent={setOpenId}
            onOpenTab={onOpenTab}
          />
        )}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <section className="panel" aria-labelledby="days-title">
            <div className="panel-head">
              <h3 id="days-title" className="panel-title">
                Last 14 days
              </h3>
              <span className="text-xs text-slate-500">
                {o.week.solved} solved · {hours(o.week.minutes)} of practice this week
              </span>
            </div>
            <div className="flex h-32 items-end gap-1.5 px-5 pb-3 pt-4">
              {o.days.map((d) => {
                const h = Math.round((d.tries / peak) * 100);
                const rightShare = d.tries ? (d.right / d.tries) * 100 : 0;
                const on = drill?.kind === "day" && drill.day === d.day;
                return (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => show({ kind: "day", day: d.day })}
                    aria-label={`${dayLabel(d.day, true)}: ${d.tries} answers, ${d.right} right, ${d.students} students`}
                    title={`${dayLabel(d.day, true)} · ${d.tries} answers · ${d.right} right · ${d.students} students`}
                    className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
                  >
                    <span
                      className={`flex w-full flex-col justify-end overflow-hidden rounded-sm bg-rose-300 transition group-hover:opacity-80 ${on ? "ring-2 ring-slate-900 ring-offset-1" : ""}`}
                      style={{ height: d.tries ? `${Math.max(h, 6)}%` : "2px", background: d.tries ? undefined : "rgb(203 213 225)" }}
                    >
                      <span className="block w-full bg-emerald-500" style={{ height: `${rightShare}%` }} />
                    </span>
                    <span className="text-[10px] leading-none text-slate-400">{dayLabel(d.day)}</span>
                  </button>
                );
              })}
            </div>
          </section>
          <ClassMistakes roster={roster} />
        </div>

        <section className="panel flex flex-col lg:h-0 lg:min-h-full" aria-labelledby="feed-title">
          <div className="panel-head">
            <h3 id="feed-title" className="panel-title">
              Latest answers
            </h3>
            {o.now.length > 0 && (
              <span className="flex items-center gap-1.5 text-xs text-emerald-700">
                <LiveDot /> live
              </span>
            )}
          </div>
          {o.feed.length === 0 ? (
            <p className="px-5 py-6 text-sm text-slate-500">No answers yet.</p>
          ) : (
            <ul className="max-h-[34rem] min-h-0 divide-y divide-slate-100 overflow-y-auto lg:max-h-none lg:flex-1" data-lenis-prevent>
              {o.feed.map((f, i) => (
                <li key={`${f.studentId}-${f.entry.at}-${i}`}>
                  <button
                    type="button"
                    onClick={() => show({ kind: "cell", studentId: f.studentId, skillId: f.entry.skillId })}
                    className="flex w-full items-baseline gap-3 px-5 py-2.5 text-left transition hover:bg-slate-50"
                  >
                    <span aria-hidden className={`relative top-[-1px] h-2 w-2 shrink-0 rounded-full ${f.entry.correct ? "bg-emerald-500" : "bg-rose-500"}`} />
                    <span className="min-w-0 flex-1 text-sm text-slate-700">
                      <span className="font-medium text-slate-900">{f.name}</span>{" "}
                      {f.entry.correct ? "got one right" : "missed one"} in {skillTitle(f.entry.skillId)}
                      {!f.entry.correct && slipOf(f.entry) && <span className="block text-xs text-slate-500">{slipOf(f.entry)}</span>}
                    </span>
                    <span className="shrink-0 whitespace-nowrap text-xs tabular-nums text-slate-400">{ago(f.entry.at, now)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {openStudent && <StudentDetail student={openStudent} classInfo={classInfo} assignments={assignments} onClose={() => setOpenId(null)} />}
    </div>
  );
}

function LiveDot() {
  return (
    <span className="relative flex h-2 w-2">
      <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 motion-safe:animate-ping" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
    </span>
  );
}

function Readout({
  label,
  value,
  sub,
  live,
  tone,
  active,
  onClick,
}: {
  label: string;
  value: string;
  sub: string;
  live?: boolean;
  tone?: "up" | "down";
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`group relative px-5 py-4 text-left transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-bridge-500 ${active ? "bg-bridge-50" : ""}`}
    >
      <span className="flex items-center gap-2 text-xs font-medium text-slate-500">
        {label}
        {live && <LiveDot />}
      </span>
      <span className="mt-1 block text-3xl font-semibold tabular-nums tracking-tight text-slate-900">{value}</span>
      <span className={`mt-0.5 block text-xs ${tone === "up" ? "text-emerald-700" : tone === "down" ? "text-rose-600" : "text-slate-500"}`}>{sub}</span>
      <Icon name="arrow-right" size={14} className="absolute right-4 top-4 text-slate-300 transition group-hover:text-bridge-600" />
    </button>
  );
}

function Legend() {
  const items: CellState[] = ["none", "started", "struggling", "done", "mastered"];
  return (
    <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
      {items.map((s) => (
        <li key={s} className="flex items-center gap-1.5">
          <span className={`h-2.5 w-2.5 rounded-sm ${CELL[s].box.split(" ")[0]}`} />
          {CELL[s].label}
        </li>
      ))}
    </ul>
  );
}

function Inspector({
  drill,
  roster,
  o,
  now,
  nameOf,
  onClose,
  onOpenStudent,
  onOpenTab,
}: {
  drill: Drill;
  roster: RosterStudent[];
  o: ReturnType<typeof classOverview>;
  now: number;
  nameOf: (id: string) => string;
  onClose: () => void;
  onOpenStudent: (id: string) => void;
  onOpenTab?: (tab: CommandTab) => void;
}) {
  let title = "";
  let body: React.ReactNode = null;

  const people = (ids: string[], empty: string, note?: (id: string) => string) =>
    ids.length === 0 ? (
      <p className="text-sm text-slate-500">{empty}</p>
    ) : (
      <ul className="flex flex-wrap gap-x-5 gap-y-1.5">
        {ids.map((id) => (
          <li key={id}>
            <button type="button" onClick={() => onOpenStudent(id)} className="text-sm font-medium text-bridge-700 hover:underline">
              {nameOf(id)}
            </button>
            {note && <span className="ml-1.5 text-xs text-slate-500">{note(id)}</span>}
          </li>
        ))}
      </ul>
    );

  if (drill.kind === "now") {
    title = "Working now";
    body = people(o.now, "Nobody has answered in the last 15 minutes.");
  } else if (drill.kind === "active") {
    title = "This week";
    body = (
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-xs font-medium text-slate-500">Practiced ({o.activeWeek.length})</p>
          {people(o.activeWeek, "Nobody yet.")}
        </div>
        <div>
          <p className="mb-2 text-xs font-medium text-slate-500">Quiet ({o.quietWeek.length})</p>
          {people(o.quietWeek, "Nobody. Everyone practiced.")}
        </div>
      </div>
    );
  } else if (drill.kind === "accuracy") {
    title = "First tries this week, lowest first";
    const since = now - 7 * 86_400_000;
    const rows = roster
      .map((s) => {
        const first = (s.progress?.problemLog ?? []).filter((e) => e.attempt === 1 && new Date(e.at).getTime() >= since);
        return { id: s.id, tries: first.length, right: first.filter((e) => e.correct).length };
      })
      .filter((r) => r.tries > 0)
      .sort((a, b) => a.right / a.tries - b.right / b.tries);
    body =
      rows.length === 0 ? (
        <p className="text-sm text-slate-500">No first tries this week.</p>
      ) : (
        <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
          {rows.map((r) => {
            const p = Math.round((r.right / r.tries) * 100);
            return (
              <li key={r.id} className="flex items-center gap-3">
                <button type="button" onClick={() => onOpenStudent(r.id)} className="w-36 shrink-0 truncate text-left text-sm font-medium text-bridge-700 hover:underline">
                  {nameOf(r.id)}
                </button>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                  <span className={`block h-full rounded-full ${p < 50 ? "bg-rose-500" : p < 75 ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${p}%` }} />
                </span>
                <span className="w-20 shrink-0 text-right text-xs tabular-nums text-slate-600">
                  {p}% · {r.right}/{r.tries}
                </span>
              </li>
            );
          })}
        </ul>
      );
  } else if (drill.kind === "assigned") {
    title = "Assigned work";
    body =
      o.assigned.perAssignment.length === 0 ? (
        <p className="text-sm text-slate-500">Nothing assigned yet.</p>
      ) : (
        <ul className="space-y-2">
          {o.assigned.perAssignment.map((a) => (
            <li key={a.id} className="flex items-center gap-3">
              <span className="w-56 shrink-0 truncate text-sm font-medium text-slate-900">{a.title}</span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                <span className="block h-full rounded-full bg-emerald-500" style={{ width: `${a.total ? (a.done / a.total) * 100 : 0}%` }} />
              </span>
              <span className="w-28 shrink-0 text-right text-xs tabular-nums text-slate-600">
                {a.done} of {a.total} finished
              </span>
            </li>
          ))}
        </ul>
      );
  } else if (drill.kind === "day") {
    title = dayLabel(drill.day, true);
    const counts = new Map<string, { tries: number; right: number }>();
    for (const s of roster) {
      for (const e of s.progress?.problemLog ?? []) {
        const d = new Date(e.at);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        if (key !== drill.day) continue;
        const c = counts.get(s.id) ?? { tries: 0, right: 0 };
        c.tries += 1;
        if (e.correct) c.right += 1;
        counts.set(s.id, c);
      }
    }
    const ids = [...counts.entries()].sort((a, b) => b[1].tries - a[1].tries).map(([id]) => id);
    body = people(ids, "Nobody practiced that day.", (id) => `${counts.get(id)!.right} of ${counts.get(id)!.tries} right`);
  } else {
    const student = roster.find((s) => s.id === drill.studentId);
    const p = student?.progress?.skills?.[drill.skillId];
    const tries: ProblemLogEntry[] = (student?.progress?.problemLog ?? []).filter((e) => e.skillId === drill.skillId).slice(-6).reverse();
    const attempted = p?.problemsAttempted ?? 0;
    const correct = Math.min(p?.problemsCorrect ?? 0, attempted);
    const info = SKILLS.get(drill.skillId);
    title = `${nameOf(drill.studentId)} · ${skillTitle(drill.skillId)}`;
    body = (
      <div className="space-y-3">
        <p className="text-sm text-slate-700">
          {attempted === 0 ? "Not started." : `${correct} of ${attempted} answers right (${Math.round((correct / attempted) * 100)}%).`}{" "}
          {p?.level === "mastered" ? "Mastered." : p?.level === "proficient" ? "Finished." : attempted > 0 ? "Still working on it." : ""}
        </p>
        {tries.length > 0 && (
          <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
            {tries.map((e, i) => (
              <li key={`${e.at}-${i}`} className="flex items-baseline gap-3 px-3 py-2">
                <span aria-hidden className={`relative top-[-1px] h-2 w-2 shrink-0 rounded-full ${e.correct ? "bg-emerald-500" : "bg-rose-500"}`} />
                <span className="min-w-0 flex-1 text-sm text-slate-700">
                  {shortPrompt(e.prompt)}
                  <span className="block text-xs text-slate-500">
                    Answered <span className="font-mono">{e.given || "nothing"}</span>
                    {!e.correct && e.answer !== undefined && e.answer !== "" && (
                      <>
                        , answer <span className="font-mono">{e.answer}</span>
                      </>
                    )}
                    {slipOf(e) && <> · {slipOf(e)}</>}
                  </span>
                </span>
                <span className="shrink-0 whitespace-nowrap text-xs tabular-nums text-slate-400">{ago(e.at, now)}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => onOpenStudent(drill.studentId)} className="btn-secondary btn-sm">
            Full report
          </button>
          {info && (
            <Link href={info.href} className="btn-ghost btn-sm">
              Open the lesson
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <section className="panel border-bridge-300">
      <div className="panel-head">
        <h3 className="panel-title">{title}</h3>
        <div className="flex items-center gap-2">
          {drill.kind === "assigned" && (
            <button type="button" onClick={() => onOpenTab?.("assignments")} className="btn-ghost btn-sm">
              Open assignments
            </button>
          )}
          {drill.kind === "active" && (
            <button type="button" onClick={() => onOpenTab?.("students")} className="btn-ghost btn-sm">
              All students
            </button>
          )}
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900">
            <Icon name="close" size={16} />
          </button>
        </div>
      </div>
      <div className="p-5">{body}</div>
    </section>
  );
}
