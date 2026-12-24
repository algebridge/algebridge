"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnswerField, type AnswerFieldHandle } from "@/components/AnswerField";
import { MathText } from "@/components/calc/MathField";
import { BigMath, Figure, MathLine, Prose, Working } from "@/components/endless/Tex";
import { StepChat } from "@/components/endless/StepChat";
import { Icon } from "@/components/Icon";
import { useClassBlocked } from "@/components/SchoolModePanel";
import type { CourseId } from "@/data/curriculum";
import { ENDLESS_COURSES, another, deal, getTopic, randomProblem, topicsOf } from "@/lib/endless";
import { grade } from "@/lib/endless/grade";
import type { Dealt } from "@/lib/endless/types";

/**
 * Endless practice: one worksheet, one problem on it, just numbers.
 *
 * Get it right and a new one comes. Miss it, or say you don't know where to
 * start, and the whole working is written underneath with Archie beside it;
 * then the same type comes back with new numbers until you get it right.
 *
 * Everything it remembers is on this device. It never touches lesson
 * progress or Bridgeys: practice you can leave any time should cost nothing.
 */

const KEY = "ab-endless";

interface Memory {
  course: CourseId;
  /** One topic picked from the list, or null for a mix of all of them. */
  topic: string | null;
  solved: number;
  /** Topics that went wrong and have not come right yet: they come up more. */
  missed: string[];
  recent: string[];
  /** The problem on the sheet, so a refresh does not lose it. */
  now?: { topic: string; kind: string; seed: number; again: boolean };
}

const FRESH: Memory = { course: "algebra-1", topic: null, solved: 0, missed: [], recent: [] };

function read(): Memory {
  try {
    const m = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Memory> | null;
    if (!m || !ENDLESS_COURSES.some((c) => c.id === m.course)) return FRESH;
    const known = (list: unknown) => (Array.isArray(list) ? list.filter((t): t is string => typeof t === "string" && !!getTopic(t)) : []);
    return {
      course: m.course!,
      topic: m.topic && getTopic(m.topic)?.course === m.course ? m.topic : null,
      solved: Number.isInteger(m.solved) && m.solved! > 0 ? m.solved! : 0,
      missed: known(m.missed),
      recent: known(m.recent),
      now: m.now,
    };
  } catch {
    return FRESH;
  }
}

/** try: working on it. shown: missed or stuck, the steps are open. right: done. */
type Phase = "try" | "shown" | "right";

export function EndlessPractice() {
  const [memory, setMemory] = useState<Memory>(FRESH);
  const [problem, setProblem] = useState<Dealt | null>(null);
  /** This problem is a repeat of a type just missed. */
  const [again, setAgain] = useState(false);
  const [phase, setPhase] = useState<Phase>("try");
  const [typed, setTyped] = useState("");
  const [note, setNote] = useState<string | null>(null);
  /** What they answered when it was wrong, or null when they said they were stuck. */
  const [missed, setMissed] = useState<string | null>(null);
  const [stepsOpen, setStepsOpen] = useState(false);
  const [step, setStep] = useState<number | null>(null);
  const noArchie = useClassBlocked().has("archie");
  const field = useRef<AnswerFieldHandle>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const work = useRef<HTMLHeadingElement>(null);
  const settled = useRef(0);

  const remember = useCallback((change: Partial<Memory>) => {
    setMemory((m) => {
      const next = { ...m, ...change };
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* storage blocked: remembered for this visit only */
      }
      return next;
    });
  }, []);

  const show = useCallback(
    (p: Dealt, repeat: boolean, change: Partial<Memory> = {}) => {
      setProblem(p);
      setAgain(repeat);
      setPhase("try");
      setTyped("");
      setNote(null);
      setMissed(null);
      setStepsOpen(false);
      setStep(null);
      remember({ ...change, now: { topic: p.topic, kind: p.kind, seed: p.seed, again: repeat } });
    },
    [remember]
  );

  // Random, so only once the page is in a browser.
  useEffect(() => {
    const m = read();
    setMemory(m);
    const kept = m.now && deal(m.now.topic, m.now.kind, m.now.seed);
    if (kept && getTopic(kept.topic)!.course === m.course) show(kept, m.now!.again === true, m);
    else show(randomProblem(m.course, m), false, m);
  }, [show]);

  const focusAnswer = useCallback(() => {
    // On a phone this would throw the keyboard over the problem before it is read.
    if (window.matchMedia("(pointer: fine)").matches) requestAnimationFrame(() => field.current?.focus());
  }, []);
  useEffect(() => {
    if (problem) focusAnswer();
  }, [problem, focusAnswer]);

  const fresh = (change: Partial<Memory> = {}) => {
    const m = { ...memory, ...change };
    const recent = problem ? [problem.topic, ...m.recent.filter((t) => t !== problem.topic)].slice(0, 6) : m.recent;
    show(randomProblem(m.course, { topic: m.topic, recent, missed: m.missed }), false, { ...change, recent });
    toTop();
  };
  const similar = (repeat: boolean) => {
    if (!problem) return;
    show(another(problem), repeat);
    toTop();
  };
  function toTop() {
    const el = sheet.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
  }

  function toChat() {
    const box = document.getElementById("ep-ask");
    box?.scrollIntoView({ block: "center", behavior: "smooth" });
    box?.focus({ preventScroll: true });
  }

  function open(answer: string | null) {
    if (!problem) return;
    settled.current = Date.now();
    setMissed(answer);
    setPhase("shown");
    setStepsOpen(true);
    setNote(null);
    if (!memory.missed.includes(problem.topic)) remember({ missed: [...memory.missed, problem.topic] });
    requestAnimationFrame(() => work.current?.focus({ preventScroll: true }));
  }

  function check(answer: string) {
    if (!problem || phase !== "try") return;
    if (!answer.trim()) {
      setNote("Type an answer first. Not sure how? Use the button next to Check.");
      return;
    }
    const g = grade(problem.answer, answer);
    if (g.verdict === "form" || g.verdict === "unreadable") {
      setNote(g.note ?? "I can't read that. Try writing it another way.");
      return;
    }
    if (g.verdict === "wrong") {
      open(answer);
      return;
    }
    settled.current = Date.now();
    setTyped(answer);
    setPhase("right");
    setNote(null);
    remember({ solved: memory.solved + 1, missed: memory.missed.filter((t) => t !== problem.topic) });
    requestAnimationFrame(() => nextButton.current?.focus({ preventScroll: true }));
  }

  const next = () => {
    // The Enter that checked the answer, still held down, must not skip the result.
    if (Date.now() - settled.current < 350) return;
    if (phase === "shown") similar(true);
    else fresh();
  };
  const nextRef = useRef(next);
  nextRef.current = next;

  // Enter goes on from anywhere on the page that has no use for it.
  useEffect(() => {
    if (phase === "try") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || e.repeat || e.defaultPrevented) return;
      if ((e.target as HTMLElement).closest("a, button, input, select, textarea, [contenteditable], [role=dialog]")) return;
      nextRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase]);

  const topic = problem ? getTopic(problem.topic)! : null;
  const units = [...new Set(topicsOf(memory.course).map((t) => t.unit))];
  const chat = stepsOpen && !noArchie;
  const quiet = "rounded-md px-2 py-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bridge-500";

  return (
    <div className="ep">
      <div className={`mx-auto transition-none ${chat ? "" : "max-w-3xl"}`}>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <h1 className="page-title">Endless practice</h1>
          <label className="flex min-w-0 items-center gap-2 text-sm text-slate-600">
            <span className="shrink-0">Topic</span>
            <span className="relative min-w-0">
            <select
              className="w-full max-w-[16rem] cursor-pointer appearance-none truncate rounded-lg border border-slate-300 bg-surface py-2 pl-3 pr-9 text-sm font-medium text-slate-900 focus-visible:border-bridge-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bridge-200"
              value={memory.topic ?? ""}
              onChange={(e) => fresh({ topic: e.target.value || null })}
            >
              <option value="">A mix of everything</option>
              {units.map((u) => (
                <optgroup key={u} label={u}>
                  {topicsOf(memory.course)
                    .filter((t) => t.unit === u)
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
            <Icon name="chevron-down" size={16} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
            </span>
          </label>
        </div>

        <div className="mt-4 flex gap-5 overflow-x-auto border-b border-slate-200 sm:gap-7" role="group" aria-label="Course">
          {ENDLESS_COURSES.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={memory.course === c.id}
              onClick={() => memory.course !== c.id && fresh({ course: c.id, topic: null, recent: [] })}
              className={`-mb-px shrink-0 border-b-2 pb-2.5 pt-1 font-display text-[15px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-bridge-500 ${
                memory.course === c.id ? "border-bridge-600 text-slate-900" : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              {c.title}
            </button>
          ))}
        </div>

        <div className={`mt-5 grid items-start gap-5 ${chat ? "lg:grid-cols-[minmax(0,1fr)_22.5rem]" : ""}`}>
          <div ref={sheet} className="scroll-mt-20 rounded-xl border border-slate-200 bg-surface shadow-panel">
            {!problem || !topic ? (
              <div className="h-[26rem]" aria-busy="true" />
            ) : (
              <>
                <div className="flex items-start justify-between gap-4 px-5 pt-5 sm:px-8 sm:pt-6">
                  <div className="min-w-0">
                    <h2 className="font-display text-lg font-semibold leading-snug text-slate-900">{topic.title}</h2>
                    <p className="mt-0.5 text-sm text-slate-500">{again && phase === "try" ? "Same type, new numbers. Get this one and you move on." : topic.unit}</p>
                  </div>
                  {phase === "try" && (
                    <button type="button" className={`${quiet} -mr-2 shrink-0`} onClick={() => fresh()}>
                      Skip
                    </button>
                  )}
                </div>

                <div id="ep-problem" className="px-5 pb-7 pt-6 sm:px-8 sm:pb-9 sm:pt-8">
                  <p className="ep-ask mb-5 text-center text-lg leading-relaxed text-slate-700">
                    <Prose text={problem.ask} />
                  </p>
                  {problem.fig && <Figure fig={problem.fig} />}
                  {problem.math.length > 0 && <BigMath lines={problem.math} />}
                </div>

                <div className={`mx-auto max-w-xl px-5 pb-7 sm:px-8 ${phase === "shown" && problem.answer.kind !== "choice" ? "hidden" : ""}`}>
                  {problem.answer.kind === "choice" ? (
                    <Choices options={problem.answer.options} answer={problem.answer.text} picked={typed} phase={phase} onPick={(o) => (setTyped(o), check(o))} />
                  ) : (
                    phase !== "shown" && (
                      <AnswerField
                        key={problem.seed}
                        value={typed}
                        onChange={(t) => {
                          setTyped(t);
                          setNote(null);
                        }}
                        onEnter={() => check(typed)}
                        describedBy="ep-problem"
                        tone={phase === "right" ? "right" : "idle"}
                        locked={phase === "right"}
                        handle={field}
                        extra={problem.keys}
                        note={note ? <Prose text={note} /> : problem.typing ? <Prose text={problem.typing} /> : undefined}
                      />
                    )
                  )}

                  {phase === "try" && (
                    <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-between">
                      <button type="button" className="btn-secondary min-h-[46px] px-4" onClick={() => open(null)}>
                        I don&apos;t know where to start
                      </button>
                      {problem.answer.kind !== "choice" && (
                        <button type="button" className="btn-primary min-h-[46px] px-8" onClick={() => check(typed)}>
                          Check
                        </button>
                      )}
                    </div>
                  )}

                  {phase === "right" && (
                    <div className="mt-4" role="status">
                      <p className="flex items-center gap-2 font-medium text-emerald-700">
                        <Icon name="check" size={18} />
                        {again ? "That's the one you were missing. You've got it now." : "Right."}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center gap-2.5">
                        <button ref={nextButton} type="button" className="btn-primary min-h-[46px] px-6" onClick={next}>
                          Next problem
                        </button>
                        <button type="button" className="btn-secondary min-h-[46px] px-4" onClick={() => similar(false)}>
                          Another like this
                        </button>
                        {!stepsOpen && (
                          <button type="button" className={quiet} onClick={() => setStepsOpen(true)}>
                            Show the steps
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {stepsOpen && (
                  <div className="border-t border-slate-200 px-3 pb-6 pt-5 sm:px-6">
                    <h3 ref={work} tabIndex={-1} className="px-2 font-display text-xl font-semibold leading-snug text-slate-900 focus:outline-none">
                      {phase === "right" ? "How it works" : missed === null ? "Here is how it goes" : "Not this time. Here is how it goes"}
                    </h3>
                    {missed !== null && (
                      <p className="mt-1.5 px-2 text-[15px] text-slate-600">
                        You answered <MathText text={missed} flavor="scientific" className="text-[1.1em] text-slate-900" />.
                      </p>
                    )}
                    <p className="ep-idea mt-3 px-2">
                      <Prose text={topic.idea} />
                    </p>
                    <div className="mt-4">
                      <Working steps={problem.steps} picked={step} onPick={noArchie ? undefined : (i) => setStep((s) => (s === i ? null : i))} onAsk={noArchie ? undefined : toChat} />
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 px-2 pt-5">
                      <p className="flex min-w-0 items-center gap-3 text-[17px] font-bold text-slate-900">
                        Answer
                        <span className="ep-boxed">
                          <MathLine math={problem.answer.kind === "choice" ? `"${problem.answer.text}"` : problem.answer.text} />
                        </span>
                      </p>
                      {phase === "shown" && (
                        <div className="flex flex-wrap items-center gap-2">
                          <button ref={nextButton} type="button" className="btn-primary min-h-[46px] px-6" onClick={next}>
                            Try a similar one
                          </button>
                          <button type="button" className={quiet} onClick={() => fresh()}>
                            Different topic
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {chat && problem && (
            <StepChat
              key={problem.seed}
              problem={problem}
              step={step}
              onClearStep={() => setStep(null)}
              className="max-h-[36rem] rounded-xl border border-slate-200 bg-surface shadow-panel lg:sticky lg:top-20 lg:max-h-none lg:h-[clamp(24rem,calc(100dvh-18rem),42rem)]"
            />
          )}
        </div>

        {memory.solved > 0 && (
          <p className="mt-4 text-sm text-slate-500">
            {memory.solved} solved so far on this device.
          </p>
        )}
      </div>
    </div>
  );
}

function Choices({ options, answer, picked, phase, onPick }: { options: string[]; answer: string; picked: string; phase: Phase; onPick: (o: string) => void }) {
  return (
    <div className="grid gap-2" role="group" aria-label="Pick an answer">
      {options.map((o) => {
        const tone =
          phase === "try"
            ? "border-slate-300 text-slate-900 hover:border-bridge-500 hover:bg-slate-50"
            : o === answer
              ? "border-emerald-400 bg-emerald-50 text-emerald-900"
              : o === picked
                ? "border-amber-400 text-slate-900"
                : "border-slate-200 text-slate-500";
        return (
          <button key={o} type="button" disabled={phase !== "try"} onClick={() => onPick(o)} className={`min-h-[48px] rounded-xl border bg-surface px-4 text-left text-base font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bridge-500 ${tone}`}>
            {o}
          </button>
        );
      })}
    </div>
  );
}
