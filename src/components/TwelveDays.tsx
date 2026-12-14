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
import {
  bridgeysForDay,
  checkStep,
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
 * a calendar, then the chosen day: Archie sings its verse, the tools it needs,
 * and the problem one checked step at a time.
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
              Like the song, every day adds one: day 1 takes 1 tool, day 12 takes 12. Each day names its tools first, then you work it one step at a
              time. Every day you solve puts its gift in your house, from the pear tree to the drum. Solve all twelve for the Twelfth Day Drummer
              title. None of these are ever sold.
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
            showToast({ icon: "check", tone: "info", title: `Day ${day.day} solved (preview, nothing saved).` });
            return;
          }
          const res = recordDaySolved(day.day);
          setSolved(seasonRecord(getProgress()).solved);
          if (res.title) {
            fireConfetti("big");
            showToast({ icon: "star", tone: "reward", title: "All twelve days! The Twelfth Day Drummer title is yours. Wear it from your house." });
          } else {
            fireConfetti("small");
          }
          if (res.bridgeys > 0) showToast({ icon: "coin", tone: "reward", title: `Day ${day.day} solved: +${res.bridgeys} Bridgeys` });
          const piece = res.gift ? getTwelveDaysGift(day.day) : null;
          if (piece) showToast({ icon: "star", tone: "reward", title: `${piece.name} is in your house now. Place it from Bridgey House.` });
        }}
      />

      <p className="text-center text-xs text-slate-500">
        Days stay open until {CHRISTMAS_ENDS}, so a missed day can be made up. Every day pays Bridgeys once: {bridgeysForDay(1)} on day 1, up to {bridgeysForDay(12)} on day 12.
      </p>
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
  const [step, setStep] = useState(solved ? day.steps.length : 0);
  const [input, setInput] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [hint, setHint] = useState(false);
  const [burst, setBurst] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const finished = step >= day.steps.length;
  const song = verse(day.day);
  const gift = getTwelveDaysGift(day.day);
  const owned = solved && !preview;

  function check(e: React.FormEvent) {
    e.preventDefault();
    if (finished) return;
    const verdict = checkStep(day.steps[step], input);
    if (verdict.right) {
      const next = step + 1;
      setStep(next);
      setInput("");
      setMessage(null);
      setHint(false);
      setBurst((b) => b + 1);
      if (next >= day.steps.length) onSolved();
      else requestAnimationFrame(() => inputRef.current?.focus());
    } else {
      setMessage(verdict.message);
    }
  }

  return (
    <article className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-5">
        {/* Archie sings the verse. */}
        <section className="card flex items-start gap-4 p-5">
          <Archie pose={finished ? "party" : "wave"} size={84} costume="santa" burst={burst} bob blink />
          <div className="min-w-0">
            <p className="eyebrow">Day {day.day}</p>
            <p className="mt-1 font-display text-lg leading-snug text-slate-900">{song.opening}:</p>
            <ul className="mt-1 space-y-0.5 text-sm text-slate-700">
              {song.gifts.map((g, i) => (
                <li key={i} className={i === 0 ? "font-semibold text-emerald-800" : ""}>
                  {cap(g)}
                  {i === song.gifts.length - 1 ? "." : ","}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="card p-5">
          <h2 className="section-title">{day.title}</h2>
          {open ? (
            <p className="mt-2 text-[15px] leading-relaxed text-slate-800">{day.story}</p>
          ) : (
            <p className="mt-2 text-sm text-slate-600">
              The {ordinal(day.day)} problem opens on {longDate(opens)}. The tools it takes are on the right, so you can get ready.
            </p>
          )}
        </section>

        {open && (
          <section className="card p-5" aria-live="polite">
            <ol className="space-y-4">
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

            {finished && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <div>
                  <p className="text-sm font-semibold text-amber-900">Solved. {day.solved}</p>
                  <p className="mt-0.5 text-sm text-amber-800">
                    {preview
                      ? `Your gift would be the ${gift?.name ?? day.gift}. Preview saves nothing.`
                      : `Your gift: the ${gift?.name ?? day.gift}, in your house for good, and Bridgeys.`}
                  </p>
                  {!preview && (
                    <Link href="/house" className="mt-1 inline-block text-xs font-semibold text-bridge-700 hover:underline">
                      Place it in your house
                    </Link>
                  )}
                </div>
                {!preview && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-sm font-semibold text-amber-900 ring-1 ring-amber-200">
                    <BridgeysLogo size={18} />+{bridgeysForDay(day.day)}
                  </span>
                )}
              </div>
            )}
          </section>
        )}
      </div>

      <aside className="space-y-3">
        {gift && (
          <section className="card overflow-hidden p-0">
            <div className={`flex h-36 items-center justify-center border-b border-slate-200 bg-gradient-to-b from-emerald-50 to-red-50 ${owned ? "" : "grayscale-[0.35]"}`}>
              <PieceShot itemId={gift.id} alt={gift.name} className="h-full w-full" />
            </div>
            <div className="p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-emerald-700">Day {day.day} gift for your house</p>
              <h3 className="mt-0.5 text-sm font-semibold text-slate-900">{gift.name}</h3>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                {owned ? "Yours for good. Place it from Bridgey House." : "Solve the day and it goes in your house, kept for good. Never sold in the shop."}
              </p>
            </div>
          </section>
        )}
        <section className="card p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Icon name="hint" size={16} className="text-emerald-700" />
            Tools you&apos;ll need: {day.tools.length}
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            Day {day.day} takes {day.day} {day.day === 1 ? "tool" : "tools"}. Each step shows which ones it uses.
          </p>
          <ol className="mt-3 space-y-3">
            {day.tools.map((t, i) => (
              <li key={t.name} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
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
        </section>
        <p className="px-1 text-xs leading-relaxed text-slate-500">
          These are Algebra 2 level. Stuck on a step? Open its hint, or ask Archie: he can walk you through it without giving the answer away.
        </p>
      </aside>
    </article>
  );
}
