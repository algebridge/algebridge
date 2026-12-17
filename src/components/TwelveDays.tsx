"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Archie } from "@/components/archie/Archie";
import { BridgeysLogo } from "@/components/house/BridgeysLogo";
import { PieceShot } from "@/components/house/PieceShot";
import { getTwelveDaysGift } from "@/data/house-catalog";
import { Icon } from "@/components/Icon";
import { fireConfetti, showToast } from "@/lib/notify";
import { getProgress, PROGRESS_UPDATED_EVENT } from "@/lib/progress";
import { CHRISTMAS_ENDS } from "@/lib/season";
import { seasonYear } from "@/lib/season";
import {
  BOARD_TRIES,
  bridgeysForDay,
  checkStep,
  parseBoard,
  scoreGuess,
  type TileMark,
  dayOpen,
  daysUntilStart,
  isPreview,
  opensOn,
  ordinal,
  recordDaySolved,
  seasonRecord,
  songDay,
  TWELVE_DAYS,
  verse,
  windowOpen,
  type TwelveDay,
} from "@/lib/twelve-days";

/** A tool's number on the day's tools card. */
const toolNumber = (day: TwelveDay, tool: TwelveDay["tools"][number]) => day.tools.indexOf(tool) + 1;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const shortDate = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
const longDate = (d: Date) => d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

/**
 * The Twelve Days of Christmas page (lib/twelve-days.ts): the twelve gifts as
 * a calendar, then the chosen day: Archie sings its line, the story, and a
 * Wordle-style board where the answer's digits go in. Six misses open the
 * problem one checked step at a time.
 */
export function TwelveDays() {
  const [now, setNow] = useState<Date | null>(null);
  const [preview, setPreview] = useState(false);
  const [solved, setSolved] = useState<number[]>([]);
  const [previewSolved, setPreviewSolved] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => {
    const at = new Date();
    setNow(at);
    setPreview(isPreview());
    const refresh = () => setSolved(seasonRecord(getProgress(), at).solved);
    refresh();
    window.addEventListener(PROGRESS_UPDATED_EVENT, refresh);
    return () => window.removeEventListener(PROGRESS_UPDATED_EVENT, refresh);
  }, []);

  const done = useMemo(() => new Set(preview ? previewSolved : solved), [preview, previewSolved, solved]);
  const today = now ? songDay(now) : 0;

  // Start on the first open day not solved yet, else the latest open day.
  useEffect(() => {
    if (!now || selected !== null) return;
    const open = TWELVE_DAYS.filter((d) => dayOpen(d.day, now, preview)).map((d) => d.day);
    setSelected(open.find((d) => !done.has(d)) ?? open[open.length - 1] ?? 1);
  }, [now, preview, done, selected]);

  if (!now || selected === null) {
    return <div className="h-96" aria-hidden="true" />;
  }

  const inWindow = windowOpen(now);
  const before = inWindow && today === 0;
  const day = TWELVE_DAYS[selected - 1];

  return (
    <div className="space-y-6">
      <header className="season-band season-band-xmas px-5 py-6 sm:px-8 sm:py-8">
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-emerald-100/90">December 25 to January 5</p>
            <h1 className="mt-1 font-display text-3xl tracking-wide sm:text-4xl">The Twelve Days of Christmas</h1>
            <p className="mt-2 text-sm leading-relaxed text-emerald-50/90">
              One problem a day. Work it out, punch in the numbers, and you get six tries: green is the right digit in the right spot, yellow is in
              the answer somewhere else. Every day you crack pays {bridgeysForDay(1)} Bridgeys and puts its gift in your house. Solve all twelve for
              the Twelfth Day Drummer title. None of these are ever sold.
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 px-4 py-3 text-right ring-1 ring-inset ring-white/15">
            <p className="font-display text-3xl tabular-nums">
              {done.size}
              <span className="text-lg text-emerald-100/80"> / 12</span>
            </p>
            <p className="text-xs text-emerald-50/85">days solved</p>
          </div>
        </div>
      </header>

      {preview && (
        <p className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm text-amber-900">
          Preview: every day is open. Answers are checked, but nothing is saved or paid. <a href="?twelvedays=off" className="font-semibold underline">Turn preview off</a>
        </p>
      )}
      {!preview && before && (
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          Day 1 opens on December 25, {daysUntilStart(now) === 1 ? "tomorrow" : `in ${daysUntilStart(now)} days`}. Look ahead now: every day shows the tools you&apos;ll need.
        </p>
      )}
      {!preview && !inWindow && (
        <p className="rounded-xl border border-slate-200 bg-surface px-4 py-3 text-sm text-slate-700">
          The Twelve Days come back every December 25. {solved.length > 0 ? `This season you solved ${solved.length} of 12.` : ""}
        </p>
      )}

      <nav aria-label="The twelve days" className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
        {TWELVE_DAYS.map((d) => {
          const open = dayOpen(d.day, now, preview);
          const isDone = done.has(d.day);
          const active = d.day === selected;
          return (
            <button
              key={d.day}
              type="button"
              onClick={() => setSelected(d.day)}
              aria-current={active ? "true" : undefined}
              className={`flex min-h-[86px] flex-col items-start rounded-2xl border p-3 text-left transition ${
                active ? "border-emerald-600 ring-2 ring-emerald-500/40" : "border-slate-200 hover:border-slate-300"
              } ${isDone ? "bg-amber-50" : open ? "bg-surface" : "bg-slate-50"}`}
            >
              <span className="flex w-full items-center justify-between">
                <span className={`font-display text-xl tabular-nums ${isDone ? "text-amber-700" : open ? "text-emerald-700" : "text-slate-400"}`}>{d.day}</span>
                {isDone ? <Icon name="check" size={16} className="text-amber-600" /> : open ? null : <Icon name="lock" size={14} className="text-slate-400" />}
              </span>
              <span className={`mt-1 text-xs leading-snug ${open || isDone ? "text-slate-700" : "text-slate-500"}`}>{cap(d.gift)}</span>
              <span className="mt-0.5 text-[11px] font-medium text-emerald-700">
                {d.day} {d.day === 1 ? "tool" : "tools"}
              </span>
              {!open && !isDone && inWindow && <span className="mt-auto pt-1 text-[11px] font-medium text-slate-500">{shortDate(opensOn(d.day, now))}</span>}
            </button>
          );
        })}
      </nav>

      <DayView
        key={`${selected}-${preview}`}
        day={day}
        open={dayOpen(day.day, now, preview)}
        solved={done.has(day.day)}
        preview={preview}
        opens={opensOn(day.day, now)}
        onSolved={() => {
          if (preview) {
            setPreviewSolved((s) => (s.includes(day.day) ? s : [...s, day.day]));
            fireConfetti("big");
            showToast({ icon: "check", tone: "info", title: `Day ${day.day} solved (preview, nothing saved).` });
            return;
          }
          const res = recordDaySolved(day.day);
          setSolved(seasonRecord(getProgress()).solved);
          if (res.title) {
            fireConfetti("big");
            showToast({ icon: "star", tone: "reward", title: "All twelve days! The Twelfth Day Drummer title is yours. Wear it from your house." });
          } else {
            fireConfetti("big");
          }
          if (res.bridgeys > 0) showToast({ icon: "coin", tone: "reward", title: `Day ${day.day} solved: +${res.bridgeys} Bridgeys` });
          const piece = res.gift ? getTwelveDaysGift(day.day) : null;
          if (piece) showToast({ icon: "star", tone: "reward", title: `${piece.name} is in your house now. Place it from Bridgey House.` });
        }}
      />

      <p className="text-center text-xs text-slate-500">
        Days stay open until {CHRISTMAS_ENDS}, so a missed day can be made up. Every day pays {bridgeysForDay(1)} Bridgeys once, plus its gift.
      </p>
    </div>
  );
}

const boardKey = (day: number) => `algebridge:twelve-days-board:${seasonYear()}:${day}`;

const TILE: Record<TileMark | "empty" | "typed", string> = {
  right: "bg-emerald-600 text-white border-emerald-600",
  near: "bg-amber-400 text-amber-950 border-amber-400",
  out: "bg-slate-400 text-white border-slate-400",
  empty: "bg-surface text-slate-900 border-slate-300",
  typed: "bg-surface text-slate-900 border-slate-500",
};

/** One row of the board: the answer line's numbers as tiles, with or without the words around them. */
function BoardRow({
  quick,
  digits,
  marks,
  words,
  big,
}: {
  quick: string;
  digits: string;
  marks?: TileMark[];
  words: boolean;
  big?: boolean;
}) {
  const { parts } = useMemo(() => parseBoard(quick), [quick]);
  const size = big ? "h-12 w-10 text-2xl sm:h-14 sm:w-12" : "h-9 w-8 text-lg";
  const isText = (g: (typeof parts)[number]) => g.length === 1 && g[0].kind === "text";
  const textOf = (g: (typeof parts)[number]) => (g[0].kind === "text" ? g[0].text : "");

  const tiles = (group: (typeof parts)[number]) =>
    group.map((p, i) => {
      if (p.kind === "mark") {
        return (
          <span key={i} className={`font-display font-bold text-slate-600 ${big ? "text-2xl" : "text-lg"}`}>
            {p.text}
          </span>
        );
      }
      if (p.kind !== "tile") return null;
      const ch = digits[p.index] ?? "";
      const look = marks ? marks[p.index] : ch ? "typed" : "empty";
      return (
        <span
          key={i}
          className={`flex items-center justify-center rounded-lg border-2 font-display font-bold tabular-nums transition-colors duration-300 ${size} ${TILE[look]}`}
        >
          {ch}
        </span>
      );
    });

  if (!words) {
    return (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        {parts.filter((g) => !isText(g)).map((g, i) => (
          <span key={i} className="inline-flex items-center gap-1">
            {tiles(g)}
          </span>
        ))}
      </div>
    );
  }

  // The sentence flows like text. Punctuation hugging a number ("(", ",", ")") stays on its line.
  return (
    <p className={`text-[15px] text-slate-800 ${big ? "leading-[3.75rem] sm:leading-[4.25rem]" : "leading-[2.75rem]"}`}>
      {parts.map((group, g) => {
        if (isText(group)) {
          let text = textOf(group);
          if (g > 0) text = text.replace(/^[,.)]+/, "");
          if (g < parts.length - 1) text = text.replace(/\(+$/, "");
          return <span key={g}>{text}</span>;
        }
        const before = g > 0 && isText(parts[g - 1]) ? (textOf(parts[g - 1]).match(/\(+$/)?.[0] ?? "") : "";
        const after = g < parts.length - 1 && isText(parts[g + 1]) ? (textOf(parts[g + 1]).match(/^[,.)]+/)?.[0] ?? "") : "";
        return (
          <span key={g} className="inline-flex items-center gap-1 whitespace-nowrap align-middle">
            {before && <span className="text-slate-600">{before}</span>}
            {tiles(group)}
            {after && <span className="text-slate-600">{after}</span>}
          </span>
        );
      })}
    </p>
  );
}

/**
 * The day's board: type the digits of the answer line, six tries, Wordle
 * colors. Guesses are kept on this browser so a reload is not a free restart.
 */
function Board({
  day,
  solved,
  preview,
  onWin,
  onOut,
}: {
  day: TwelveDay;
  solved: boolean;
  preview: boolean;
  onWin: () => void;
  onOut: () => void;
}) {
  const answer = useMemo(() => parseBoard(day.quick).digits, [day.quick]);
  const [guesses, setGuesses] = useState<string[]>([]);
  const [current, setCurrent] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const won = solved || guesses.includes(answer);
  const out = !won && guesses.length >= BOARD_TRIES;

  useEffect(() => {
    if (preview) return;
    try {
      const saved = JSON.parse(window.localStorage.getItem(boardKey(day.day)) ?? "[]");
      if (Array.isArray(saved)) setGuesses(saved.filter((g) => typeof g === "string" && g.length === answer.length).slice(0, BOARD_TRIES));
    } catch {
      /* a bad save starts the board fresh */
    }
  }, [day.day, preview, answer.length]);

  useEffect(() => {
    if (out) onOut();
  }, [out, onOut]);

  const press = (key: string) => {
    if (won || out) return;
    setNote(null);
    if (key === "back") return setCurrent((c) => c.slice(0, -1));
    if (key === "enter") {
      if (current.length < answer.length) return setNote(`Fill all ${answer.length} tiles first.`);
      const next = [...guesses, current];
      setGuesses(next);
      setCurrent("");
      if (!preview) {
        try {
          window.localStorage.setItem(boardKey(day.day), JSON.stringify(next));
        } catch {
          /* private mode: the board just isn't kept */
        }
      }
      if (current === answer) onWin();
      else if (next.length < BOARD_TRIES) setNote(`${BOARD_TRIES - next.length} ${BOARD_TRIES - next.length === 1 ? "try" : "tries"} left.`);
      return;
    }
    if (/^\d$/.test(key)) setCurrent((c) => (c.length < answer.length ? c + key : c));
  };
  const pressRef = useRef(press);
  pressRef.current = press;

  // The real keyboard works too, unless the student is typing somewhere else (Archie's chat).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^\d$/.test(e.key)) pressRef.current(e.key);
      else if (e.key === "Backspace") pressRef.current("back");
      else if (e.key === "Enter") pressRef.current("enter");
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Best color each key has earned, like Wordle's keyboard.
  const keyMarks = useMemo(() => {
    const rank = { out: 0, near: 1, right: 2 } as const;
    const best: Record<string, TileMark> = {};
    for (const g of guesses) {
      scoreGuess(g, answer).forEach((m, i) => {
        const k = g[i];
        if (!best[k] || rank[m] > rank[best[k]]) best[k] = m;
      });
    }
    return best;
  }, [guesses, answer]);

  if (won && solved && guesses.length === 0) {
    return (
      <div className="rounded-2xl bg-emerald-50 p-4 ring-1 ring-inset ring-emerald-200">
        <BoardRow quick={day.quick} digits={answer} marks={Array(answer.length).fill("right")} words big />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {guesses.length > 0 && (
        <ol className="space-y-1.5" aria-label="Your tries">
          {guesses.map((g, i) => (
            <li key={i} className="flex items-center gap-3">
              <span className="w-4 text-right text-xs tabular-nums text-slate-400">{i + 1}</span>
              <BoardRow quick={day.quick} digits={g} marks={scoreGuess(g, answer)} words={false} />
            </li>
          ))}
        </ol>
      )}

      {!won && !out && (
        <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-inset ring-slate-200" aria-live="polite">
          <BoardRow quick={day.quick} digits={current} words big />
        </div>
      )}
      {won && (
        <div className="rounded-2xl bg-emerald-50 p-4 ring-1 ring-inset ring-emerald-200">
          <BoardRow quick={day.quick} digits={answer} marks={Array(answer.length).fill("right")} words big />
        </div>
      )}

      {!won && !out && (
        <>
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="flex gap-1" aria-label={`${BOARD_TRIES - guesses.length} tries left`}>
              {Array.from({ length: BOARD_TRIES }, (_, i) => (
                <span key={i} className={`h-2.5 w-2.5 rounded-full ${i < guesses.length ? "bg-slate-300" : "bg-emerald-500"}`} />
              ))}
            </span>
            {note && <span className="font-medium text-slate-700">{note}</span>}
          </div>
          <div className="grid max-w-md grid-cols-6 gap-1.5" role="group" aria-label="Number pad">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => press(k)}
                className={`h-12 rounded-lg border font-display text-xl font-bold transition active:scale-95 ${
                  keyMarks[k] ? TILE[keyMarks[k]] : "border-slate-200 bg-surface text-slate-900 hover:bg-slate-50"
                }`}
              >
                {k}
              </button>
            ))}
            <button
              type="button"
              onClick={() => press("back")}
              aria-label="Delete"
              className="flex h-12 items-center justify-center rounded-lg border border-slate-200 bg-surface text-slate-700 hover:bg-slate-50"
            >
              <Icon name="backspace" size={20} />
            </button>
            <button type="button" onClick={() => press("enter")} className="btn-primary h-12 justify-center px-0 text-sm">
              Go
            </button>
          </div>
        </>
      )}

      {out && (
        <p className="rounded-xl bg-sky-50 px-4 py-3 text-sm text-sky-900">
          Out of tries. No stress: the steps are open below. Work through them and the gift is still yours.
        </p>
      )}
    </div>
  );
}

function DayView({
  day,
  open,
  solved,
  preview,
  opens,
  onSolved,
}: {
  day: TwelveDay;
  open: boolean;
  solved: boolean;
  preview: boolean;
  opens: Date;
  onSolved: () => void;
}) {
  const [won, setWon] = useState(solved);
  const [walk, setWalk] = useState(false);
  const [burst, setBurst] = useState(0);
  const gift = getTwelveDaysGift(day.day);
  const owned = solved && !preview;
  const finished = won || solved;
  const line = verse(day.day);
  const openWalk = useRef(() => setWalk(true)).current;

  const win = () => {
    if (won) return;
    setWon(true);
    setBurst((b) => b + 1);
    onSolved();
  };

  return (
    <article className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-5">
        <section className="card flex items-center gap-4 p-4">
          <Archie pose={finished ? "party" : "wave"} size={64} costume="santa" burst={burst} bob blink />
          <div className="min-w-0">
            <p className="eyebrow">Day {day.day}</p>
            <p className="mt-0.5 text-sm leading-snug text-slate-700">
              {line.opening}: <span className="font-semibold text-emerald-800">{line.gifts[0]}</span>.
            </p>
          </div>
        </section>

        <section className="card p-5">
          <h2 className="section-title">{day.title}</h2>
          {open ? (
            <>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-800">{day.story}</p>
              <div className="mt-5">
                <Board day={day} solved={solved} preview={preview} onWin={win} onOut={openWalk} />
              </div>
              {!finished && !walk && (
                <button type="button" onClick={() => setWalk(true)} className="mt-4 text-sm font-semibold text-bridge-700 hover:underline">
                  Stuck? Work it step by step
                </button>
              )}
            </>
          ) : (
            <p className="mt-2 text-sm text-slate-600">
              The {ordinal(day.day)} problem opens on {longDate(opens)}. The formulas it takes are on the right, so you can get ready.
            </p>
          )}

          {finished && open && (
            <div className="mt-5 flex flex-wrap items-center gap-4 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-red-50 p-4">
              {gift && (
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-white ring-1 ring-amber-200">
                  <PieceShot itemId={gift.id} alt={gift.name} className="h-full w-full" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg text-amber-900">Solved!</p>
                <p className="text-sm text-amber-900">{day.solved}</p>
                <p className="mt-0.5 text-sm text-amber-800">
                  {preview ? `Your gift would be the ${gift?.name ?? day.gift}. Preview saves nothing.` : `The ${gift?.name ?? day.gift} is in your house for good.`}
                </p>
                {!preview && (
                  <Link href="/house" className="mt-1 inline-block text-xs font-semibold text-bridge-700 hover:underline">
                    Place it in your house
                  </Link>
                )}
              </div>
              {!preview && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 font-display text-lg text-amber-900 ring-1 ring-amber-200">
                  <BridgeysLogo size={20} />+{bridgeysForDay(day.day)}
                </span>
              )}
            </div>
          )}
        </section>

        {open && walk && !finished && <StepWalk day={day} onDone={win} />}
      </div>

      <aside className="space-y-3">
        {gift && (
          <section className="card overflow-hidden p-0">
            <div className={`flex h-36 items-center justify-center border-b border-slate-200 bg-gradient-to-b from-emerald-50 to-red-50 ${owned ? "" : "grayscale-[0.35]"}`}>
              <PieceShot itemId={gift.id} alt={gift.name} className="h-full w-full" />
            </div>
            <div className="p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-emerald-700">Day {day.day} prize</p>
              <h3 className="mt-0.5 text-sm font-semibold text-slate-900">{gift.name}</h3>
              <p className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-amber-800">
                + <BridgeysLogo size={14} /> {bridgeysForDay(day.day)} Bridgeys
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {owned ? "Yours for good. Place it from Bridgey House." : "Crack the day and it goes in your house, kept for good. Never sold in the shop."}
              </p>
            </div>
          </section>
        )}
        <details className="card group p-4">
          <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-slate-900">
            <Icon name="hint" size={16} className="text-emerald-700" />
            Formulas for this one ({day.tools.length})
            <Icon name="chevron-down" size={14} className="ml-auto text-slate-500 transition group-open:rotate-180" />
          </summary>
          <ol className="mt-3 space-y-2.5">
            {day.tools.map((t, i) => (
              <li key={t.name} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                <p className="text-sm font-semibold text-slate-900">
                  <span className="mr-1.5 text-emerald-700 tabular-nums">{i + 1}.</span>
                  {t.name}
                </p>
                <p className="mt-0.5 font-mono text-[13px] text-slate-700">{t.formula}</p>
                {t.href && (
                  <Link href={t.href} className="mt-1 inline-block text-xs font-semibold text-bridge-700 hover:underline">
                    Review the lesson
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </details>
      </aside>
    </article>
  );
}

/** The old way through, kept as the rescue: the problem one checked step at a time. */
function StepWalk({ day, onDone }: { day: TwelveDay; onDone: () => void }) {
  const [step, setStep] = useState(0);
  const [input, setInput] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [hint, setHint] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function check(e: React.FormEvent) {
    e.preventDefault();
    if (step >= day.steps.length) return;
    const verdict = checkStep(day.steps[step], input);
    if (verdict.right) {
      const next = step + 1;
      setStep(next);
      setInput("");
      setMessage(null);
      setHint(false);
      if (next >= day.steps.length) onDone();
      else requestAnimationFrame(() => inputRef.current?.focus());
    } else {
      setMessage(verdict.message);
    }
  }

  return (
    <section className="card p-5" aria-live="polite">
      <h3 className="text-sm font-semibold text-slate-900">Step by step</h3>
      <ol className="mt-3 space-y-4">
        {day.steps.map((s, i) => {
          if (i > step) return null;
          const done = i < step;
          return (
            <li key={i} className="flex gap-3">
              <span
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  done ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-700"
                }`}
              >
                {done ? <Icon name="check" size={14} /> : i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap gap-1.5" aria-label="Tools this step uses">
                  {s.tools.map((t) => (
                    <span key={t.name} className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-200">
                      {toolNumber(day, t)}. {t.name}
                    </span>
                  ))}
                </p>
                <p className="mt-1.5 text-[15px] leading-relaxed text-slate-900">{s.prompt}</p>
                {done ? (
                  <p className="mt-1 text-sm text-emerald-800">{s.why}</p>
                ) : (
                  <form onSubmit={check} className="mt-2">
                    <div className="flex flex-wrap gap-2">
                      <input
                        ref={inputRef}
                        value={input}
                        onChange={(e) => {
                          setInput(e.target.value);
                          setMessage(null);
                        }}
                        placeholder={s.placeholder ?? "your answer"}
                        aria-label={`Answer for step ${i + 1}`}
                        inputMode="text"
                        autoComplete="off"
                        className="field min-w-0 flex-1 sm:max-w-xs"
                      />
                      <button type="submit" className="btn-primary" disabled={!input.trim()}>
                        Check
                      </button>
                      <button type="button" className="btn-secondary" onClick={() => setHint((h) => !h)} aria-expanded={hint}>
                        {hint ? "Hide hint" : "Hint"}
                      </button>
                    </div>
                    {message && <p className="mt-2 text-sm font-medium text-rose-700">{message}</p>}
                    {hint && <p className="mt-2 rounded-lg bg-sky-50 px-3 py-2 text-sm text-sky-900">{s.hint}</p>}
                  </form>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
