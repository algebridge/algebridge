"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { allUnits } from "@/data/curriculum";
import { Icon } from "@/components/Icon";
import { ClassMistakes } from "@/components/teacher/ClassMistakes";
import { StudentDetail } from "@/components/teacher/StudentDetail";
import { classOverview, type CellState, type Need } from "@/lib/class-overview";
import { classMistakes, slipOf } from "@/lib/class-mistakes";
import { stripVariantTag } from "@/lib/personalize";
import { promptAsText } from "@/lib/prompt-table";
import type { RewardRequest } from "@/lib/class-rewards";
import type {
  ClassAssignment,
  ClassInfo,
  ProblemLogEntry,
  RosterStudent,
} from "@/types";

/**
 * The class at a glance. Up front there are only three things: three plain
 * counts of students, a short list of what needs the teacher, and the class
 * map. Everything else (a student's answers, who practiced, where the class
 * is stuck, the last two weeks, the latest answers) opens on a click, so
 * nobody is handed numbers they did not ask for. It takes plain data, so the
 * sample page can show it with made-up students.
 */

const UNITS = allUnits();
const SKILLS: Map<string, { title: string; href: string }> = new Map(
  UNITS.flatMap((u) =>
    u.skills.map(
      (s) =>
        [s.id, { title: s.title, href: `/learn/${u.id}/${s.id}` }] as [
          string,
          { title: string; href: string },
        ],
    ),
  ),
);
const COURSE_ORDER = UNITS.flatMap((u) => u.skills.map((s) => s.id));
const skillTitle = (id: string) => SKILLS.get(id)?.title ?? id;

export type CommandTab = "students" | "assignments" | "rewards";

type Drill =
  | { kind: "cell"; studentId: string; skillId: string }
  | { kind: "now" }
  | { kind: "active" }
  | { kind: "hard" };
type More = "stuck" | "days" | "feed";

/** Finished and mastered read as one on the map: a teacher needs "done", not our levels. */
const CELL: Record<CellState, { box: string; label: string }> = {
  none: { box: "bg-slate-100 hover:bg-slate-200", label: "Not started" },
  started: { box: "bg-bridge-300 hover:bg-bridge-400", label: "Working on it" },
  struggling: { box: "bg-rose-500 hover:bg-rose-600", label: "Having trouble" },
  done: { box: "bg-emerald-500 hover:bg-emerald-600", label: "Finished" },
  mastered: { box: "bg-emerald-500 hover:bg-emerald-600", label: "Finished" },
};
const LEGEND: CellState[] = ["none", "started", "struggling", "done"];

/** How many rows Needs you shows before "Show all". */
const NEEDS_SHOWN = 4;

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

function dayKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function dayLabel(day: string, long = false): string {
  const d = new Date(`${day}T12:00:00`);
  return d.toLocaleDateString(
    undefined,
    long
      ? { weekday: "long", month: "short", day: "numeric" }
      : { weekday: "narrow" },
  );
}

function hours(minutes: number): string {
  if (minutes < 60) return `${minutes} minutes`;
  const h = Math.floor(minutes / 60);
  return `${h} hour${h === 1 ? "" : "s"} ${minutes % 60} minutes`;
}

function students(n: number): string {
  return n === 1 ? "student" : "students";
}

type Row =
  | { key: string; kind: "request"; q: RewardRequest }
  | { key: string; kind: "class"; title: string; detail: string }
  | { key: string; kind: "need"; n: Need };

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
    () =>
      classOverview(roster, assignments, {
        now: new Date(now),
        courseOrder: COURSE_ORDER,
        skillTitle,
        maxSkills: 8,
      }),
    [roster, assignments, now],
  );
  const stuck = useMemo(
    () =>
      classMistakes(
        roster.map((s) => ({
          id: s.id,
          name: s.displayName ?? s.email ?? "A student",
          log: s.progress?.problemLog ?? [],
        })),
        { days: 14, now: new Date(now) },
      ),
    [roster, now],
  );
  const byId = useMemo(() => new Map(roster.map((s) => [s.id, s])), [roster]);
  const nameOf = (id: string) =>
    byId.get(id)?.displayName ?? byId.get(id)?.email ?? "Unnamed student";

  const [drill, setDrill] = useState<Drill | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [allNeeds, setAllNeeds] = useState(false);
  const [more, setMore] = useState<Record<More, boolean>>({
    stuck: false,
    days: false,
    feed: false,
  });
  const [day, setDay] = useState<string | null>(null);
  const openStudent = openId ? (byId.get(openId) ?? null) : null;
  const inspector = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLElement>(null);

  function show(d: Drill) {
    setDrill(d);
    requestAnimationFrame(() =>
      inspector.current?.scrollIntoView({
        block: "nearest",
        behavior: "smooth",
      }),
    );
  }

  function openStuck() {
    setMore((m) => ({ ...m, stuck: true }));
    requestAnimationFrame(() =>
      moreRef.current?.scrollIntoView({ block: "start", behavior: "smooth" }),
    );
  }

  if (loading)
    return <p className="py-10 text-center text-sm text-slate-500">Loading…</p>;

  if (roster.length === 0) {
    return (
      <div className="panel px-6 py-10 text-center">
        <p className="text-sm text-slate-500">No students yet. Class code</p>
        <p className="mt-2 font-mono text-4xl font-bold tracking-[0.2em] text-slate-900">
          {classInfo.joinCode}
        </p>
        <button
          type="button"
          onClick={() => onOpenTab?.("students")}
          className="btn-primary mt-6"
        >
          Add students
        </button>
      </div>
    );
  }

  // Needs you: requests to answer, then the one skill the class is missing,
  // then single students and past-due work.
  const rows: Row[] = requests
    .filter((q) => q.status === "pending")
    .map((q) => ({ key: q.id, kind: "request", q }));
  const top = stuck.skills[0];
  if (top && top.missed * 3 >= top.tried) {
    const slip = top.patterns[0]?.label;
    rows.push({
      key: `class:${top.skillId}`,
      kind: "class",
      title:
        top.missed * 2 > top.tried
          ? `${skillTitle(top.skillId)} is tripping up most of the class`
          : `${skillTitle(top.skillId)} is tripping up ${top.missed} students`,
      detail: slip
        ? `Most common slip: ${slip.charAt(0).toLowerCase()}${slip.slice(1)}`
        : "See what the wrong answers show",
    });
  }
  for (const n of o.needs) rows.push({ key: n.key, kind: "need", n });
  const shownRows = allNeeds ? rows : rows.slice(0, NEEDS_SHOWN);

  function needClick(n: Need) {
    if (n.kind === "overdue") onOpenTab?.("assignments");
    else if (n.kind === "stuck" && n.studentId && n.skillId)
      show({ kind: "cell", studentId: n.studentId, skillId: n.skillId });
    else if (n.studentId) setOpenId(n.studentId);
  }

  const peak = Math.max(1, ...o.days.map((d) => d.tries));
  const practicedDays = o.days.filter((d) => d.tries > 0).length;
  const latest = o.feed[0];

  return (
    <div className="space-y-4">
      {/* Three counts of students. Each one opens the students behind it. */}
      <div className="panel grid grid-cols-1 divide-y divide-slate-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <Readout
          label="Working now"
          value={`${o.now.length}`}
          sub={o.now.length === 0 ? "nobody right now" : students(o.now.length)}
          live={o.now.length > 0}
          active={drill?.kind === "now"}
          onClick={() => show({ kind: "now" })}
        />
        <Readout
          label="Practiced this week"
          value={`${o.activeWeek.length} of ${o.students}`}
          sub={
            o.quietWeek.length === 0
              ? "everyone"
              : `${o.quietWeek.length} ${o.quietWeek.length === 1 ? "has" : "have"} not`
          }
          active={drill?.kind === "active"}
          onClick={() => show({ kind: "active" })}
        />
        <Readout
          label="Having a hard time"
          value={`${o.hardTime.length}`}
          sub={
            o.hardTime.length === 0
              ? "nobody this week"
              : "getting most answers wrong"
          }
          active={drill?.kind === "hard"}
          onClick={() => show({ kind: "hard" })}
        />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        {/* Needs you comes first on a phone and sits beside the map on a laptop. */}
        <section
          className="panel flex flex-col lg:order-2 lg:h-0 lg:min-h-full"
          aria-labelledby="needs-title"
        >
          <div className="panel-head">
            <h3 id="needs-title" className="panel-title">
              Needs you
            </h3>
          </div>
          {rows.length === 0 ? (
            <p className="px-5 py-6 text-sm text-slate-500">
              Nothing is waiting.
            </p>
          ) : (
            <ul
              className="min-h-0 divide-y divide-slate-100 lg:flex-1 lg:overflow-y-auto"
              data-lenis-prevent
            >
              {shownRows.map((r) =>
                r.kind === "request" ? (
                  <li key={r.key} className="px-5 py-3">
                    <p className="text-sm font-medium text-slate-900">
                      {r.q.forClass
                        ? "The class filled a goal"
                        : `${r.q.studentName ?? "A student"} asks for a reward`}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {r.q.title} · {ago(r.q.createdAt, now)}
                    </p>
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        disabled={deciding}
                        onClick={() => onDecide?.(r.q.id, "given")}
                        className="btn-primary btn-sm"
                      >
                        {r.q.forClass ? "Done" : "Give it"}
                      </button>
                      {!r.q.forClass && (
                        <button
                          type="button"
                          disabled={deciding}
                          onClick={() => onDecide?.(r.q.id, "declined")}
                          className="btn-secondary btn-sm"
                        >
                          Decline
                        </button>
                      )}
                    </div>
                  </li>
                ) : (
                  <li key={r.key}>
                    <button
                      type="button"
                      onClick={() =>
                        r.kind === "class" ? openStuck() : needClick(r.n)
                      }
                      className="flex w-full items-start gap-3 px-5 py-3 text-left transition hover:bg-slate-50"
                    >
                      <span
                        aria-hidden
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          r.kind === "class" || r.n.kind === "stuck"
                            ? "bg-rose-500"
                            : r.n.kind === "overdue"
                              ? "bg-amber-500"
                              : "bg-slate-300"
                        }`}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-slate-900">
                          {r.kind === "class" ? r.title : r.n.title}
                        </span>
                        <span className="block text-xs text-slate-500">
                          {r.kind === "class" ? r.detail : r.n.detail}
                        </span>
                      </span>
                      <Icon
                        name="arrow-right"
                        size={14}
                        className="mt-1 shrink-0 text-slate-400"
                      />
                    </button>
                  </li>
                ),
              )}
              {rows.length > NEEDS_SHOWN && (
                <li>
                  <button
                    type="button"
                    onClick={() => setAllNeeds((v) => !v)}
                    aria-expanded={allNeeds}
                    className="w-full px-5 py-3 text-left text-sm font-medium text-bridge-700 hover:bg-slate-50"
                  >
                    {allNeeds
                      ? "Show fewer"
                      : `Show ${rows.length - NEEDS_SHOWN} more`}
                  </button>
                </li>
              )}
            </ul>
          )}
        </section>

        {/* The map: every student against the skills the class is on. */}
        <section className="panel lg:order-1" aria-labelledby="class-map-title">
          <div className="panel-head">
            <h3 id="class-map-title" className="panel-title">
              Class map
            </h3>
            <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
              {LEGEND.map((s) => (
                <li key={s} className="flex items-center gap-1.5">
                  <span
                    className={`h-2.5 w-2.5 rounded-sm ${CELL[s].box.split(" ")[0]}`}
                  />
                  {CELL[s].label}
                </li>
              ))}
            </ul>
          </div>
          {o.mapSkills.length === 0 ? (
            <p className="px-5 py-6 text-sm text-slate-500">
              No practice yet. The map fills in as students answer.
            </p>
          ) : (
            <div
              tabIndex={0}
              role="region"
              aria-label="Class map, students by skill"
              className="relative overflow-x-auto px-5 pb-4 pt-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-bridge-500"
            >
              <table className="border-separate border-spacing-[3px] text-xs">
                <thead>
                  <tr>
                    <th />
                    {o.mapSkills.map((id) => (
                      <th
                        key={id}
                        scope="col"
                        className="h-32 w-7 p-0 align-bottom font-normal"
                      >
                        <span
                          title={skillTitle(id)}
                          className="mx-auto block max-h-32 w-6 rotate-180 overflow-hidden text-ellipsis whitespace-nowrap text-left text-[11px] leading-6 text-slate-600 [writing-mode:vertical-rl]"
                        >
                          {skillTitle(id)}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {o.map.map((row) => (
                    <tr key={row.studentId}>
                      <th
                        scope="row"
                        className="sticky left-0 z-[1] max-w-[9rem] bg-surface pr-2 text-left font-normal"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenId(row.studentId)}
                          className="flex max-w-full items-center gap-1.5 truncate rounded py-0.5 text-[13px] font-medium text-slate-800 hover:text-bridge-700 hover:underline"
                        >
                          {o.now.includes(row.studentId) && (
                            <span
                              aria-label="working now"
                              className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500"
                            />
                          )}
                          <span className="truncate">{row.name}</span>
                        </button>
                      </th>
                      {row.cells.map((c, i) => {
                        const skillId = o.mapSkills[i];
                        const on =
                          drill?.kind === "cell" &&
                          drill.studentId === row.studentId &&
                          drill.skillId === skillId;
                        return (
                          <td key={skillId} className="p-0">
                            <button
                              type="button"
                              onClick={() =>
                                show({
                                  kind: "cell",
                                  studentId: row.studentId,
                                  skillId,
                                })
                              }
                              aria-label={`${row.name}, ${skillTitle(skillId)}: ${CELL[c.state].label}`}
                              title={`${row.name} · ${skillTitle(skillId)} · ${CELL[c.state].label}`}
                              className={`flex h-7 w-7 items-center justify-center rounded-[5px] text-[11px] font-bold text-white transition ${CELL[c.state].box} ${on ? "ring-2 ring-slate-900 ring-offset-1" : ""}`}
                            >
                              {c.state === "struggling" ? "!" : ""}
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
      </div>

      {/* What is behind the count or square that was clicked. */}
      <div ref={inspector} className="scroll-mt-20" aria-live="polite">
        {drill && (
          <Inspector
            key={drill.kind}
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

      {/* The rest stays folded: one line each until a teacher asks for it. */}
      <section
        ref={moreRef}
        className="panel scroll-mt-20 divide-y divide-slate-100"
        aria-label="More about this class"
      >
        <MoreRow
          title="Where the class is stuck"
          summary={
            stuck.skills.length === 0
              ? "Nothing stands out"
              : stuck.skills
                  .map((s) => skillTitle(s.skillId))
                  .slice(0, 2)
                  .join(", then ")
          }
          open={more.stuck}
          onToggle={() => setMore((m) => ({ ...m, stuck: !m.stuck }))}
        >
          <ClassMistakes report={stuck} />
        </MoreRow>

        <MoreRow
          title="The last 14 days"
          summary={
            practicedDays === 0
              ? "No practice yet"
              : `Practice on ${practicedDays} of the last 14 days`
          }
          open={more.days}
          onToggle={() => setMore((m) => ({ ...m, days: !m.days }))}
        >
          <div className="px-5 pb-4 pt-4">
            <div className="flex h-28 items-end gap-1.5">
              {o.days.map((d) => {
                const h = Math.round((d.tries / peak) * 100);
                const rightShare = d.tries ? (d.right / d.tries) * 100 : 0;
                return (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => setDay(day === d.day ? null : d.day)}
                    aria-pressed={day === d.day}
                    aria-label={`${dayLabel(d.day, true)}: ${d.students} ${students(d.students)} practiced`}
                    title={`${dayLabel(d.day, true)} · ${d.students} ${students(d.students)} practiced`}
                    className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
                  >
                    <span
                      className={`flex w-full flex-col justify-end overflow-hidden rounded-sm bg-rose-300 transition group-hover:opacity-80 ${day === d.day ? "ring-2 ring-slate-900 ring-offset-1" : ""}`}
                      style={{
                        height: d.tries ? `${Math.max(h, 6)}%` : "2px",
                        background: d.tries ? undefined : "rgb(203 213 225)",
                      }}
                    >
                      <span
                        className="block w-full bg-emerald-500"
                        style={{ height: `${rightShare}%` }}
                      />
                    </span>
                    <span className="text-[10px] leading-none text-slate-400">
                      {dayLabel(d.day)}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Taller means more answers. Green is right, red is wrong. This
              week: {o.week.solved} problems solved in {hours(o.week.minutes)}.
            </p>
            {day && (
              <div className="mt-3 border-t border-slate-100 pt-3">
                <p className="mb-2 text-xs font-medium text-slate-500">
                  {dayLabel(day, true)}
                </p>
                <People
                  ids={roster
                    .filter((s) =>
                      (s.progress?.problemLog ?? []).some(
                        (e) => dayKey(e.at) === day,
                      ),
                    )
                    .map((s) => s.id)}
                  empty="Nobody practiced that day."
                  nameOf={nameOf}
                  onOpen={setOpenId}
                />
              </div>
            )}
          </div>
        </MoreRow>

        <MoreRow
          title="Latest answers"
          summary={
            latest
              ? `${latest.name} ${latest.entry.correct ? "got one right" : "missed one"} in ${skillTitle(latest.entry.skillId)}, ${ago(latest.entry.at, now)}`
              : "No answers yet"
          }
          live={o.now.length > 0}
          open={more.feed}
          onToggle={() => setMore((m) => ({ ...m, feed: !m.feed }))}
        >
          {o.feed.length === 0 ? (
            <p className="px-5 py-5 text-sm text-slate-500">No answers yet.</p>
          ) : (
            <ul
              className="max-h-96 divide-y divide-slate-100 overflow-y-auto"
              data-lenis-prevent
            >
              {o.feed.slice(0, 25).map((f, i) => (
                <li key={`${f.studentId}-${f.entry.at}-${i}`}>
                  <button
                    type="button"
                    onClick={() =>
                      show({
                        kind: "cell",
                        studentId: f.studentId,
                        skillId: f.entry.skillId,
                      })
                    }
                    className="flex w-full items-baseline gap-3 px-5 py-2.5 text-left transition hover:bg-slate-50"
                  >
                    <span
                      aria-hidden
                      className={`relative top-[-1px] h-2 w-2 shrink-0 rounded-full ${f.entry.correct ? "bg-emerald-500" : "bg-rose-500"}`}
                    />
                    <span className="min-w-0 flex-1 text-sm text-slate-700">
                      <span className="font-medium text-slate-900">
                        {f.name}
                      </span>{" "}
                      {f.entry.correct ? "got one right" : "missed one"} in{" "}
                      {skillTitle(f.entry.skillId)}
                    </span>
                    <span className="shrink-0 whitespace-nowrap text-xs tabular-nums text-slate-400">
                      {ago(f.entry.at, now)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </MoreRow>
      </section>

      {openStudent && (
        <StudentDetail
          student={openStudent}
          classInfo={classInfo}
          assignments={assignments}
          onClose={() => setOpenId(null)}
        />
      )}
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
  active,
  onClick,
}: {
  label: string;
  value: string;
  sub: string;
  live?: boolean;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`group relative flex items-center justify-between gap-3 px-5 py-3 text-left transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-bridge-500 sm:block sm:py-4 ${active ? "bg-bridge-50" : ""}`}
    >
      <span className="min-w-0">
        <span className="flex items-center gap-2 text-xs font-medium text-slate-500">
          {label}
          {live && <LiveDot />}
        </span>
        <span className="mt-0.5 block text-xs text-slate-500 sm:hidden">
          {sub}
        </span>
      </span>
      <span className="block text-2xl font-semibold tabular-nums tracking-tight text-slate-900 sm:mt-1 sm:text-3xl">
        {value}
      </span>
      <span className="mt-0.5 hidden text-xs text-slate-500 sm:block">
        {sub}
      </span>
      <Icon
        name="arrow-right"
        size={14}
        className="absolute right-4 top-4 hidden text-slate-300 transition group-hover:text-bridge-600 sm:block"
      />
    </button>
  );
}

function MoreRow({
  title,
  summary,
  open,
  live,
  onToggle,
  children,
}: {
  title: string;
  summary: string;
  open: boolean;
  live?: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-5 py-3.5 text-left transition hover:bg-slate-50"
      >
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            {title}
            {live && <LiveDot />}
          </span>
          {!open && (
            <span className="mt-0.5 block truncate text-xs text-slate-500">
              {summary}
            </span>
          )}
        </span>
        <Icon
          name={open ? "chevron-up" : "chevron-down"}
          size={16}
          className="shrink-0 text-slate-400"
        />
      </button>
      {open && <div className="border-t border-slate-100">{children}</div>}
    </div>
  );
}

function People({
  ids,
  empty,
  nameOf,
  onOpen,
}: {
  ids: string[];
  empty: string;
  nameOf: (id: string) => string;
  onOpen: (id: string) => void;
}) {
  if (ids.length === 0)
    return <p className="text-sm text-slate-500">{empty}</p>;
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1.5">
      {ids.map((id) => (
        <li key={id}>
          <button
            type="button"
            onClick={() => onOpen(id)}
            className="text-sm font-medium text-bridge-700 hover:underline"
          >
            {nameOf(id)}
          </button>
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
  const [everyone, setEveryone] = useState(false);
  let title = "";
  let body: React.ReactNode = null;

  if (drill.kind === "now") {
    title = "Working now";
    body = (
      <People
        ids={o.now}
        empty="Nobody has answered in the last 15 minutes."
        nameOf={nameOf}
        onOpen={onOpenStudent}
      />
    );
  } else if (drill.kind === "active") {
    title = "This week";
    body = (
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-xs font-medium text-slate-500">Practiced</p>
          <People
            ids={o.activeWeek}
            empty="Nobody yet."
            nameOf={nameOf}
            onOpen={onOpenStudent}
          />
        </div>
        <div>
          <p className="mb-2 text-xs font-medium text-slate-500">
            Have not practiced
          </p>
          <People
            ids={o.quietWeek}
            empty="Nobody. Everyone practiced."
            nameOf={nameOf}
            onOpen={onOpenStudent}
          />
        </div>
      </div>
    );
  } else if (drill.kind === "hard") {
    title = everyone
      ? "Everyone this week, hardest time first"
      : "Having a hard time this week";
    const since = now - 7 * 86_400_000;
    const rows = roster
      .map((s) => {
        const first = (s.progress?.problemLog ?? []).filter(
          (e) => e.attempt === 1 && new Date(e.at).getTime() >= since,
        );
        return {
          id: s.id,
          tries: first.length,
          right: first.filter((e) => e.correct).length,
        };
      })
      .filter((r) => r.tries > 0 && (everyone || o.hardTime.includes(r.id)))
      .sort((a, b) => a.right / a.tries - b.right / b.tries);
    body = (
      <div className="space-y-3">
        {rows.length === 0 ? (
          <p className="text-sm text-slate-500">
            {everyone
              ? "No answers this week."
              : "Nobody is getting most of their answers wrong this week."}
          </p>
        ) : (
          <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
            {rows.map((r) => {
              const p = Math.round((r.right / r.tries) * 100);
              return (
                <li key={r.id} className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenStudent(r.id)}
                    className="w-32 shrink-0 truncate text-left text-sm font-medium text-bridge-700 hover:underline"
                  >
                    {nameOf(r.id)}
                  </button>
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                    <span
                      className={`block h-full rounded-full ${p < 50 ? "bg-rose-500" : p < 75 ? "bg-amber-500" : "bg-emerald-500"}`}
                      style={{ width: `${p}%` }}
                    />
                  </span>
                  <span className="w-24 shrink-0 text-right text-xs tabular-nums text-slate-600">
                    {r.right} of {r.tries} right
                  </span>
                </li>
              );
            })}
          </ul>
        )}
        <button
          type="button"
          onClick={() => setEveryone((v) => !v)}
          className="btn-ghost btn-sm"
        >
          {everyone ? "Show fewer" : "Show everyone"}
        </button>
      </div>
    );
  } else {
    const student = roster.find((s) => s.id === drill.studentId);
    const p = student?.progress?.skills?.[drill.skillId];
    const tries: ProblemLogEntry[] = (student?.progress?.problemLog ?? [])
      .filter((e) => e.skillId === drill.skillId)
      .slice(-5)
      .reverse();
    const attempted = p?.problemsAttempted ?? 0;
    const correct = Math.min(p?.problemsCorrect ?? 0, attempted);
    const info = SKILLS.get(drill.skillId);
    title = `${nameOf(drill.studentId)} · ${skillTitle(drill.skillId)}`;
    body = (
      <div className="space-y-3">
        <p className="text-sm text-slate-700">
          {attempted === 0
            ? "Not started."
            : `${correct} of ${attempted} answers right.`}{" "}
          {p?.level === "mastered" || p?.level === "proficient"
            ? "Finished."
            : attempted > 0
              ? "Still working on it."
              : ""}
        </p>
        {tries.length > 0 && (
          <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
            {tries.map((e, i) => (
              <li
                key={`${e.at}-${i}`}
                className="flex items-baseline gap-3 px-3 py-2"
              >
                <span
                  aria-hidden
                  className={`relative top-[-1px] h-2 w-2 shrink-0 rounded-full ${e.correct ? "bg-emerald-500" : "bg-rose-500"}`}
                />
                <span className="min-w-0 flex-1 text-sm text-slate-700">
                  {shortPrompt(e.prompt)}
                  <span className="block text-xs text-slate-500">
                    Answered{" "}
                    <span className="font-mono">{e.given || "nothing"}</span>
                    {!e.correct &&
                      e.answer !== undefined &&
                      e.answer !== "" && (
                        <>
                          , the answer is{" "}
                          <span className="font-mono">{e.answer}</span>
                        </>
                      )}
                    {slipOf(e) && <> · {slipOf(e)}</>}
                  </span>
                </span>
                <span className="shrink-0 whitespace-nowrap text-xs tabular-nums text-slate-400">
                  {ago(e.at, now)}
                </span>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onOpenStudent(drill.studentId)}
            className="btn-secondary btn-sm"
          >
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
          {drill.kind === "active" && (
            <button
              type="button"
              onClick={() => onOpenTab?.("students")}
              className="btn-ghost btn-sm"
            >
              All students
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      </div>
      <div className="p-5">{body}</div>
    </section>
  );
}
