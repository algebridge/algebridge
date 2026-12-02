"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { getProgress, PROGRESS_UPDATED_EVENT } from "@/lib/progress";
import { computeWrapped, formatDuration, wrappedPersona, type WrappedPersona, type WrappedStats } from "@/lib/wrapped";
import { cardBlob, drawWrappedCard } from "@/lib/wrapped-card";

const INK = "#0b0b0f";
const LIME = "#c8f135";
const PINK = "#ff4f93";
const BLUE = "#2f6bff";
const ORANGE = "#ff8a1f";
const PLUM = "#2a1458";
const SLIDE_MS = 6500;

const fmt = (n: number) => n.toLocaleString("en-US");

function dateText(iso: string | null): string {
  if (!iso) return "today";
  return new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

function reducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** A number that counts up to its value when the slide opens. */
function CountUp({ value }: { value: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (reducedMotion() || value === 0) {
      setV(value);
      return;
    }
    const start = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - start) / 1100);
      setV(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    // A hidden tab gets no frames: land on the value anyway.
    const land = window.setTimeout(() => setV(value), 1400);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(land);
    };
  }, [value]);
  return <>{fmt(v)}</>;
}

/** A line that rises in, in turn. */
function Rise({ i, children, className = "" }: { i: number; children: ReactNode; className?: string }) {
  return (
    <div className={`wr-rise ${className}`} style={{ animationDelay: `${0.15 + i * 0.22}s` }}>
      {children}
    </div>
  );
}

type Shapes = "rings" | "burst" | "dots" | "bars" | "orbit" | "steps";

interface Slide {
  key: string;
  bg: string;
  fg: string;
  accent: string;
  shapes: Shapes;
  body: ReactNode;
}

const BIG = "font-display uppercase leading-[0.88] tracking-tight";

function buildSlides(s: WrappedStats, persona: WrappedPersona): Slide[] {
  const mins = Math.floor(s.activeSeconds / 60);
  const periods = Math.round(mins / 45);
  const timeLine =
    mins < 1
      ? "Your clock just started. Come back and watch it grow."
      : periods >= 2
        ? `That is about ${fmt(periods)} class periods of math you chose to do.`
        : "Every minute here was one you chose.";

  const slides: Slide[] = [
    {
      key: "intro",
      bg: INK,
      fg: "#ffffff",
      accent: LIME,
      shapes: "rings",
      body: (
        <>
          <Rise i={0} className="text-sm font-bold uppercase tracking-[0.2em]" >
            <span style={{ color: LIME }}>Algebridge Wrapped</span>
          </Rise>
          <div>
            <Rise i={1} className={`${BIG} text-[clamp(1.6rem,16.5cqw,5.5rem)]`}>You showed up.</Rise>
            <Rise i={2} className={`${BIG} mt-2 text-[clamp(1.6rem,16.5cqw,5.5rem)]`}>
              <span style={{ color: LIME }}>Look what you built.</span>
            </Rise>
          </div>
          <Rise i={3} className="max-w-[72%] text-base font-semibold opacity-80">Tap to keep going. Hold to pause.</Rise>
        </>
      ),
    },
    {
      key: "time",
      bg: PLUM,
      fg: "#ffffff",
      accent: PINK,
      shapes: "orbit",
      body: (
        <>
          <Rise i={0} className="text-xl font-bold">You spent</Rise>
          <div>
            <Rise i={1} className={`${BIG} text-[clamp(1.6rem,18cqw,6.5rem)]`}>
              <span style={{ color: PINK }}>{mins < 1 ? "Day one" : formatDuration(s.activeSeconds)}</span>
            </Rise>
            <Rise i={2} className="mt-3 text-2xl font-bold">
              {s.activeDays > 0
                ? `on Algebridge, across ${fmt(s.activeDays)} ${s.activeDays === 1 ? "day" : "days"}.`
                : "on Algebridge."}
            </Rise>
          </div>
          <div>
            <Rise i={3} className="text-lg font-semibold">{timeLine}</Rise>
            <Rise i={4} className="mt-2 text-xs font-medium opacity-60">Counted since {dateText(s.activeSince)}.</Rise>
          </div>
        </>
      ),
    },
    {
      key: "problems",
      bg: LIME,
      fg: INK,
      accent: INK,
      shapes: "dots",
      body: (
        <>
          <Rise i={0} className="text-xl font-bold">You solved</Rise>
          <div>
            <Rise i={1} className={`${BIG} text-[clamp(1.6rem,32cqw,10rem)]`}>
              <CountUp value={s.problemsSolved} />
            </Rise>
            <Rise i={2} className="mt-2 text-2xl font-bold">{s.problemsSolved === 1 ? "problem." : "problems."}</Rise>
          </div>
          <Rise i={3} className="text-lg font-semibold">
            {s.accuracy != null
              ? `${fmt(s.problemsAttempted)} answers given, ${s.accuracy}% right. The wrong ones taught you the most.`
              : "The first one is waiting for you."}
          </Rise>
        </>
      ),
    },
    {
      key: "units",
      bg: BLUE,
      fg: "#ffffff",
      accent: LIME,
      shapes: "steps",
      body: (
        <>
          <Rise i={0} className="text-xl font-bold">You finished</Rise>
          <div>
            <Rise i={1} className={`${BIG} text-[clamp(1.6rem,32cqw,10rem)]`}>
              <span style={{ color: LIME }}>
                <CountUp value={s.unitsComplete > 0 ? s.unitsComplete : s.skillsComplete} />
              </span>
            </Rise>
            <Rise i={2} className="mt-2 text-2xl font-bold">
              {s.unitsComplete > 0
                ? `${s.unitsComplete === 1 ? "unit" : "units"} and ${fmt(s.skillsComplete)} ${s.skillsComplete === 1 ? "skill" : "skills"}.`
                : s.skillsComplete === 1 ? "skill." : "skills."}
            </Rise>
          </div>
          <Rise i={3} className="max-w-[60%] text-lg font-semibold">
            {s.skillsComplete > 0
              ? "Each one is something you could not do before, and now you can."
              : "Your first skill is five right answers away."}
          </Rise>
        </>
      ),
    },
    {
      key: "bridgeys",
      bg: ORANGE,
      fg: INK,
      accent: "#ffffff",
      shapes: "burst",
      body: (
        <>
          <Rise i={0} className="text-xl font-bold">You earned</Rise>
          <div>
            <Rise i={1} className={`${BIG} text-[clamp(1.6rem,29cqw,9rem)]`}>
              <CountUp value={s.bridgeysEarned} />
            </Rise>
            <Rise i={2} className="mt-2 text-2xl font-bold">Bridgeys.</Rise>
          </div>
          <Rise i={3} className="text-lg font-semibold">
            {s.furnitureOwned > 0
              ? `${fmt(s.furnitureOwned)} pieces in your house, ${fmt(s.bridgeysNow)} still in your pocket.`
              : `${fmt(s.bridgeysNow)} in your pocket. Your house is waiting.`}
          </Rise>
        </>
      ),
    },
  ];

  if (s.topSkill) {
    slides.push({
      key: "top",
      bg: PINK,
      fg: INK,
      accent: "#ffffff",
      shapes: "bars",
      body: (
        <>
          <Rise i={0} className="max-w-[55%] text-xl font-bold">The skill you refused to give up on</Rise>
          <div>
            <Rise i={1} className={`${BIG} text-[clamp(1.6rem,12.5cqw,4.6rem)]`}>
              <span style={{ color: "#ffffff" }}>{s.topSkill.title}</span>
            </Rise>
            <Rise i={2} className="mt-3 text-lg font-bold opacity-80">{s.topSkill.unitTitle}</Rise>
          </div>
          <Rise i={3} className="text-lg font-semibold">
            {fmt(s.topSkill.attempted)} answers on this one. That is how hard things get easy.
          </Rise>
        </>
      ),
    });
  }

  slides.push({
    key: "persona",
    bg: INK,
    fg: "#ffffff",
    accent: PINK,
    shapes: "rings",
    body: (
      <>
        <Rise i={0} className="text-xl font-bold">All of that makes you</Rise>
        <div>
          <Rise i={2} className={`${BIG} text-[clamp(1.6rem,17cqw,6rem)]`}>
            <span style={{ color: LIME }}>{persona.name}</span>
          </Rise>
        </div>
        <Rise i={3} className="max-w-[72%] text-lg font-semibold">{persona.line}</Rise>
      </>
    ),
  });
  return slides;
}

function ShapeLayer({ kind, accent }: { kind: Shapes; accent: string }) {
  const style = { "--wr-accent": accent } as CSSProperties;
  return <div aria-hidden className={`wr-shapes wr-${kind}`} style={style}><i /><i /><i /></div>;
}

export default function WrappedPage() {
  const [stats, setStats] = useState<WrappedStats | null>(null);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const refresh = () => setStats(computeWrapped(getProgress()));
    refresh();
    window.addEventListener(PROGRESS_UPDATED_EVENT, refresh);
    return () => window.removeEventListener(PROGRESS_UPDATED_EVENT, refresh);
  }, []);

  const persona = useMemo(() => (stats ? wrappedPersona(stats) : null), [stats]);
  // The slides are rebuilt only when a number changes, so a save in the background does not restart them.
  const statsKey = stats ? JSON.stringify(stats) : "";
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const slides = useMemo(() => (stats && persona ? buildSlides(stats, persona) : []), [statsKey]);
  const total = slides.length + 1; // the last screen is the share card
  const next = useCallback(() => setI((v) => Math.min(v + 1, total - 1)), [total]);
  const prev = useCallback(() => setI((v) => Math.max(v - 1, 0)), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  const onShare = !!stats && i >= slides.length;
  useEffect(() => {
    if (onShare && canvasRef.current && stats && persona) void drawWrappedCard(canvasRef.current, stats, persona);
  }, [onShare, stats, persona]);

  if (!stats || !persona) return <div className="min-h-[70vh]" />;
  const slide = slides[i];

  const onTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    if (e.clientX - box.left < box.width * 0.3) prev();
    else next();
  };

  return (
    <main className="mx-auto flex max-w-xl flex-col items-center px-3 py-5">
      <div
        className="wr-card relative w-full overflow-hidden rounded-[28px] shadow-raised"
        style={{ background: onShare ? INK : slide.bg, color: onShare ? "#fff" : slide.fg }}
      >
        <div className="absolute inset-x-4 top-4 z-20 flex gap-1.5">
          {Array.from({ length: total }).map((_, k) => (
            <span key={k} className="h-1 flex-1 overflow-hidden rounded-full" style={{ background: "color-mix(in srgb, currentColor 28%, transparent)" }}>
              <span
                key={k === i ? `on-${i}` : "off"}
                className={k === i && !onShare ? "wr-fill block h-full" : "block h-full"}
                style={{
                  background: "currentColor",
                  width: k < i || (k === i && onShare) ? "100%" : k === i ? undefined : "0%",
                  animationDuration: `${SLIDE_MS}ms`,
                  animationPlayState: paused ? "paused" : "running",
                }}
                onAnimationEnd={k === i ? next : undefined}
              />
            </span>
          ))}
        </div>

        {onShare ? (
          <canvas ref={canvasRef} className="wr-rise absolute inset-0 block h-full w-full" aria-label={`Your share card: ${persona.name}`} />
        ) : (
          <div
            key={slide.key}
            role="button"
            tabIndex={0}
            aria-label="Next"
            onClick={onTap}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                next();
              }
            }}
            onPointerDown={() => setPaused(true)}
            onPointerUp={() => setPaused(false)}
            onPointerLeave={() => setPaused(false)}
            onPointerCancel={() => setPaused(false)}
            className="absolute inset-0 cursor-pointer select-none"
          >
            <ShapeLayer kind={slide.shapes} accent={slide.accent} />
            <div className="relative z-10 flex h-full flex-col justify-between px-7 pb-9 pt-14" aria-live="polite">
              {slide.body}
            </div>
          </div>
        )}
      </div>

      <div className="mt-3 flex w-full items-center justify-between text-sm font-semibold text-slate-600">
        <button onClick={prev} disabled={i === 0} className="rounded-full px-4 py-2 hover:bg-slate-100 disabled:opacity-40">
          Back
        </button>
        {onShare ? (
          <button onClick={() => setI(0)} className="rounded-full px-4 py-2 hover:bg-slate-100">
            Watch again
          </button>
        ) : (
          <button onClick={() => setI(slides.length)} className="rounded-full px-4 py-2 hover:bg-slate-100">
            Skip to my card
          </button>
        )}
        <button onClick={next} disabled={onShare} className="rounded-full px-4 py-2 hover:bg-slate-100 disabled:opacity-40">
          Next
        </button>
      </div>

      {onShare && <ShareButtons canvasRef={canvasRef} />}
      {onShare && <Summary stats={stats} />}
    </main>
  );
}

function ShareButtons({ canvasRef }: { canvasRef: React.RefObject<HTMLCanvasElement | null> }) {
  const [note, setNote] = useState("");
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    try {
      const probe = new File([new Blob(["x"], { type: "image/png" })], "x.png", { type: "image/png" });
      setCanShare(typeof navigator.canShare === "function" && navigator.canShare({ files: [probe] }));
    } catch {
      setCanShare(false);
    }
  }, []);

  const file = async (): Promise<File | null> => {
    if (!canvasRef.current) return null;
    const blob = await cardBlob(canvasRef.current);
    return blob ? new File([blob], "algebridge-wrapped.png", { type: "image/png" }) : null;
  };

  const save = async () => {
    const f = await file();
    if (!f) return;
    const url = URL.createObjectURL(f);
    const a = document.createElement("a");
    a.href = url;
    a.download = f.name;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
    setNote("Saved. Post it anywhere.");
  };

  const share = async () => {
    const f = await file();
    if (!f) return;
    try {
      await navigator.share({ files: [f], title: "My Algebridge Wrapped" });
    } catch {
      /* closed the share sheet */
    }
  };

  const solid = { background: INK, color: "#ffffff" };
  const line = { background: "transparent", color: "inherit", border: `2px solid currentColor` };
  return (
    <div className="mt-2 flex w-full flex-col items-center gap-2 text-slate-900">
      <div className="flex gap-2">
        {canShare && (
          <button onClick={share} className="rounded-full px-7 py-3 text-base font-bold" style={solid}>
            Share my Wrapped
          </button>
        )}
        <button onClick={save} className="rounded-full px-7 py-3 text-base font-bold" style={canShare ? line : solid}>
          Save image
        </button>
      </div>
      {note && <p className="text-xs font-semibold text-slate-600">{note}</p>}
    </div>
  );
}

function Summary({ stats: s }: { stats: WrappedStats }) {
  const rows: { label: string; value: string }[] = [
    { label: "Time active", value: s.activeSeconds >= 60 ? formatDuration(s.activeSeconds) : "under a minute" },
    { label: "Days active", value: fmt(s.activeDays) },
    { label: "Problems solved", value: fmt(s.problemsSolved) },
    { label: "Answers given", value: fmt(s.problemsAttempted) },
    { label: "Accuracy", value: s.accuracy != null ? `${s.accuracy}%` : "-" },
    { label: "Skills complete", value: fmt(s.skillsComplete) },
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
    <section className="mt-6 w-full">
      <h2 className="font-display text-2xl uppercase text-slate-900">Every number</h2>
      <dl className="mt-3 grid grid-cols-2 gap-x-6 sm:grid-cols-3">
        {rows.map((r) => (
          <div key={r.label} className="border-t border-slate-200 py-2.5">
            <dt className="text-xs font-medium text-slate-500">{r.label}</dt>
            <dd className="text-lg font-bold text-slate-900">{r.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-slate-500">
        Time counts only while Algebridge is open and you are active, starting {dateText(s.activeSince)}. The share card
        shows your numbers and title, never your name.
      </p>
      <Link href="/" className="mt-3 inline-block text-sm font-semibold text-bridge-600 hover:underline">
        Keep learning
      </Link>
    </section>
  );
}
