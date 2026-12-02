"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { getProgress, PROGRESS_UPDATED_EVENT } from "@/lib/progress";
import { computeWrapped, formatDuration, type WrappedStats } from "@/lib/wrapped";
import { BridgeysLogo } from "@/components/house/BridgeysLogo";

interface Slide {
  key: string;
  kicker: string;
  big: string;
  unit: string;
  line: string;
  bg: string;
}

const fmt = (n: number) => n.toLocaleString("en-US");

function dateText(iso: string | null): string {
  if (!iso) return "today";
  return new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

function buildSlides(s: WrappedStats): Slide[] {
  const slides: Slide[] = [
    {
      key: "time",
      kicker: "Time on Algebridge",
      big: s.activeSeconds >= 60 ? formatDuration(s.activeSeconds) : "Just getting started",
      unit: s.activeDays > 0 ? `across ${fmt(s.activeDays)} ${s.activeDays === 1 ? "day" : "days"}` : "",
      line: `Counted while you were active, since ${dateText(s.activeSince)}.`,
      bg: "from-indigo-600 to-violet-600",
    },
    {
      key: "problems",
      kicker: "Problems solved",
      big: fmt(s.problemsSolved),
      unit: s.problemsSolved === 1 ? "problem" : "problems",
      line:
        s.accuracy != null
          ? `${fmt(s.problemsAttempted)} answers given, ${s.accuracy}% of them right.`
          : "Your first problem is waiting.",
      bg: "from-sky-600 to-cyan-600",
    },
    {
      key: "units",
      kicker: "Units finished",
      big: fmt(s.unitsComplete),
      unit: s.unitsComplete === 1 ? "unit" : "units",
      line: `${fmt(s.skillsComplete)} ${s.skillsComplete === 1 ? "skill" : "skills"} complete${
        s.coursesStarted.length ? ` in ${s.coursesStarted.join(", ")}` : ""
      }.`,
      bg: "from-emerald-600 to-teal-600",
    },
    {
      key: "bridgeys",
      kicker: "Bridgeys earned",
      big: fmt(s.bridgeysEarned),
      unit: "Bridgeys",
      line: `${fmt(s.bridgeysNow)} in your pocket now, ${fmt(s.furnitureOwned)} pieces in your house.`,
      bg: "from-amber-500 to-orange-600",
    },
  ];
  if (s.topSkill) {
    slides.push({
      key: "top",
      kicker: "The skill you worked hardest on",
      big: s.topSkill.title,
      unit: s.topSkill.unitTitle,
      line: `${fmt(s.topSkill.attempted)} answers on this one skill.`,
      bg: "from-rose-600 to-pink-600",
    });
  }
  slides.push({
    key: "streak",
    kicker: "Showing up",
    big: fmt(s.streak),
    unit: "day streak",
    line: `${fmt(s.goalDays)} daily goals hit recently, ${fmt(s.badges)} badges, ${fmt(s.xp)} XP.`,
    bg: "from-fuchsia-600 to-purple-700",
  });
  return slides;
}

export default function WrappedPage() {
  const [stats, setStats] = useState<WrappedStats | null>(null);
  const [i, setI] = useState(0);

  useEffect(() => {
    const refresh = () => setStats(computeWrapped(getProgress()));
    refresh();
    window.addEventListener(PROGRESS_UPDATED_EVENT, refresh);
    return () => window.removeEventListener(PROGRESS_UPDATED_EVENT, refresh);
  }, []);

  const slides = useMemo(() => (stats ? buildSlides(stats) : []), [stats]);
  const total = slides.length + 1; // last screen is the summary
  const next = useCallback(() => setI((v) => Math.min(v + 1, total - 1)), [total]);
  const prev = useCallback(() => setI((v) => Math.max(v - 1, 0)), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  if (!stats) return <div className="min-h-[60vh]" />;
  const onSummary = i >= slides.length;
  const slide = slides[i];

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Your Algebridge Wrapped</h1>
        {!onSummary && (
          <button onClick={() => setI(slides.length)} className="text-sm font-medium text-slate-500 hover:text-slate-800">
            Skip to summary
          </button>
        )}
      </div>

      <div className="mb-3 flex gap-1" aria-hidden>
        {Array.from({ length: total }).map((_, k) => (
          <span key={k} className={`h-1 flex-1 rounded-full ${k <= i ? "bg-indigo-500" : "bg-slate-200"}`} />
        ))}
      </div>

      {!onSummary && slide ? (
        <section
          key={slide.key}
          onClick={next}
          className={`wrapped-in relative flex min-h-[420px] cursor-pointer select-none flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br ${slide.bg} p-8 text-white shadow-lg`}
          aria-live="polite"
        >
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-white/10" />
          <p className="relative text-sm font-semibold uppercase tracking-wider text-white/80">{slide.kicker}</p>
          <div className="relative">
            {slide.key === "bridgeys" && <BridgeysLogo size={56} className="mb-3" />}
            <p className={`font-black leading-none ${slide.big.length > 14 ? "text-4xl sm:text-5xl" : "text-6xl sm:text-7xl"}`}>
              {slide.big}
            </p>
            {slide.unit && <p className="mt-2 text-xl font-semibold text-white/90">{slide.unit}</p>}
          </div>
          <p className="relative text-base text-white/90">{slide.line}</p>
        </section>
      ) : (
        <Summary stats={stats} />
      )}

      <div className="mt-4 flex items-center justify-between">
        <button
          onClick={prev}
          disabled={i === 0}
          className="rounded-full px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-40"
        >
          Back
        </button>
        {onSummary ? (
          <button onClick={() => setI(0)} className="rounded-full px-4 py-2 text-sm font-semibold text-indigo-600 hover:bg-slate-100">
            Watch again
          </button>
        ) : (
          <button onClick={next} className="rounded-full bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            Next
          </button>
        )}
      </div>
    </main>
  );
}

function Summary({ stats: s }: { stats: WrappedStats }) {
  const rows: { label: string; value: string }[] = [
    { label: "Time active", value: s.activeSeconds >= 60 ? formatDuration(s.activeSeconds) : "under a minute" },
    { label: "Days active", value: fmt(s.activeDays) },
    { label: "Problems solved", value: fmt(s.problemsSolved) },
    { label: "Answers given", value: fmt(s.problemsAttempted) },
    { label: "Accuracy", value: s.accuracy != null ? `${s.accuracy}%` : "-" },
    { label: "Skills complete", value: `${fmt(s.skillsComplete)}` },
    { label: "Units finished", value: fmt(s.unitsComplete) },
    { label: "Lesson videos watched", value: fmt(s.videosWatched) },
    { label: "Bridgeys earned", value: fmt(s.bridgeysEarned) },
    { label: "Bridgeys now", value: fmt(s.bridgeysNow) },
    { label: "XP", value: fmt(s.xp) },
    { label: "Current streak", value: `${fmt(s.streak)} ${s.streak === 1 ? "day" : "days"}` },
    { label: "Badges", value: fmt(s.badges) },
    { label: "Unit bosses beaten", value: fmt(s.bossesBeaten) },
    { label: "House pieces owned", value: fmt(s.furnitureOwned) },
    { label: "Titles owned", value: fmt(s.titlesOwned) },
  ];
  return (
    <section className="wrapped-in rounded-3xl border border-slate-200 bg-surface p-6 shadow-sm">
      <h2 className="text-lg font-bold text-slate-900">Everything so far</h2>
      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {rows.map((r) => (
          <div key={r.label} className="rounded-2xl bg-slate-50 p-3">
            <dt className="text-xs font-medium text-slate-500">{r.label}</dt>
            <dd className="mt-1 text-xl font-bold text-slate-900">{r.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-xs text-slate-500">
        Time counts only while this tab is open and you are active, starting {dateText(s.activeSince)}. Everything else
        comes from your saved progress.
      </p>
      <Link href="/" className="mt-4 inline-block text-sm font-semibold text-indigo-600 hover:underline">
        Keep learning
      </Link>
    </section>
  );
}
