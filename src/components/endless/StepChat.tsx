"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Archie } from "@/components/archie/Archie";
import { CrisisCard } from "@/components/helper/CrisisCard";
import { Icon } from "@/components/Icon";
import { RichText } from "@/components/RichText";
import { BigMath, Figure, Prose, Working } from "@/components/endless/Tex";
import { CRISIS_REPLY, detectCrisisInTurns } from "@/lib/helper";
import { readLang } from "@/lib/lang";
import { another } from "@/lib/endless";
import { localReply } from "@/lib/endless/chat";
import type { Dealt } from "@/lib/endless/types";

type Entry =
  | { id: number; from: "student"; text: string; step: number | null }
  | { id: number; from: "archie"; text: string }
  | { id: number; from: "twin"; twin: Dealt }
  | { id: number; from: "crisis" };

const session = () => {
  try {
    const kept = sessionStorage.getItem("ab-endless-chat");
    if (kept) return kept;
    const made = crypto.randomUUID();
    sessionStorage.setItem("ab-endless-chat", made);
    return made;
  } catch {
    return undefined;
  }
};

const line = (t: string) => <Prose text={t} tex />;
/** An equation on its own line: its TeX at full size, a bare one ("x = 5") as it was typed. */
const equation = (t: string) => <Prose text={/^\$[^$]+\$$/.test(t) ? t.replace(/^\$/, "$\\displaystyle ") : t.includes("$") ? t : `$${t}$`} tex />;
const Reply = ({ text }: { text: string }) => <RichText text={text} line={line} math={equation} />;

/**
 * Archie beside the worked steps. Mounted fresh for each problem (keyed by
 * its seed), so a conversation is always about the problem on the sheet.
 */
export function StepChat({ problem, step, onClearStep, className = "" }: { problem: Dealt; step: number | null; onClearStep: () => void; className?: string }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [text, setText] = useState("");
  const [waiting, setWaiting] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const id = useRef(0);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  useEffect(() => {
    const el = log.current;
    if (!el || !entries.length) return;
    // A new reply is read from its top; a question of your own sits at the bottom.
    const last = el.lastElementChild as HTMLElement | null;
    const top = entries[entries.length - 1].from === "student" ? el.scrollHeight : Math.min(el.scrollHeight, (last?.offsetTop ?? 0) - el.offsetTop - 12);
    el.scrollTo({ top, behavior: "smooth" });
  }, [entries, waiting]);

  const add = (e: Entry) => setEntries((list) => [...list, e]);

  async function ask(question: string) {
    const q = question.trim();
    if (!q || waiting) return;
    setText("");
    const before = entries.filter((e) => e.from === "student").at(-1);
    if (detectCrisisInTurns(before?.from === "student" ? before.text : null, q)) {
      add({ id: (id.current += 1), from: "crisis" });
      return;
    }
    add({ id: (id.current += 1), from: "student", text: q, step });
    setWaiting(true);
    let reply: Entry | null = null;
    try {
      const messages = [
        ...entries.flatMap((e) => (e.from === "student" ? [{ role: "user", content: e.text }] : e.from === "archie" ? [{ role: "assistant", content: e.text }] : [])),
        { role: "user", content: q },
      ];
      const res = await fetch("/api/endless", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: problem.topic, kind: problem.kind, seed: problem.seed, step, messages, session: session(), lang: readLang(), rich: true }),
        signal: AbortSignal.timeout(30000),
      });
      const data = (await res.json()) as { message?: string; crisis?: boolean };
      if (data.crisis) reply = { id: (id.current += 1), from: "crisis" };
      else if (data.message) reply = { id: (id.current += 1), from: "archie", text: data.message };
    } catch {
      /* offline: answered from the sheet below */
    }
    if (!alive.current) return;
    add(reply ?? { id: (id.current += 1), from: "archie", text: localReply(problem, step, q) });
    setWaiting(false);
  }

  function showTwin() {
    add({ id: (id.current += 1), from: "twin", twin: another(problem) });
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void ask(text);
  };

  const ideas = step === null ? ["How do I know where to start?", "What is the main idea here?"] : ["Why can you do that?", "Explain it more simply"];
  const chip = "rounded-lg border border-slate-200 bg-surface px-3 py-2 text-left text-[13px] font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bridge-500 disabled:opacity-50";

  return (
    <section aria-label="Ask Archie about the steps" className={`flex flex-col ${className}`}>
      <div ref={log} className="ep-log min-h-0 flex-1 space-y-4 px-4 pb-2 pt-4" role="log" aria-live="polite">
        <div className="flex items-start gap-2.5">
          <div className="-ml-1 shrink-0">
            <Archie pose={waiting ? "thinking" : "idle"} size={46} blink shadow={false} />
          </div>
          <div className="min-w-0 pt-1.5 text-[15px] leading-relaxed">
            <Reply text={"**Tap any step** on the sheet and ask me about it.\n\nWorked it out yourself first? **Type what you did** and I'll find where it went off."} />
          </div>
        </div>
        {entries.map((e) =>
          e.from === "student" ? (
            <div key={e.id} className="ml-8 flex flex-col items-end">
              {e.step !== null && <span className="mb-1 text-xs text-slate-500">About step {e.step + 1}</span>}
              <p className="max-w-full whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-bridge-600 px-3.5 py-2 text-[15px] leading-relaxed text-white">{e.text}</p>
            </div>
          ) : e.from === "archie" ? (
            <div key={e.id} className="break-words text-[15px] leading-relaxed">
              <Reply text={e.text} />
            </div>
          ) : e.from === "twin" ? (
            <div key={e.id} className="border-l-2 border-slate-200 pl-3.5">
              <p className="text-[15px] leading-relaxed text-slate-800">Same type, different numbers:</p>
              {e.twin.fig && <Figure fig={e.twin.fig} />}
              {e.twin.math.length > 0 && <BigMath lines={e.twin.math} max={20} min={13} />}
              <Working steps={e.twin.steps} small />
            </div>
          ) : (
            <CrisisCard key={e.id} reply={CRISIS_REPLY} />
          )
        )}
        {waiting && (
          <p className="flex gap-1 py-1" role="status">
            <span className="sr-only">Archie is thinking</span>
            {[0, 1, 2].map((i) => (
              <span key={i} className="ep-dot h-1.5 w-1.5 rounded-full bg-slate-400" style={{ animationDelay: `${i * 140}ms` }} />
            ))}
          </p>
        )}
      </div>

      <div className="border-t border-slate-200 p-3">
        <div className="mb-2.5 flex flex-wrap gap-1.5">
          {ideas.map((q) => (
            <button key={q} type="button" disabled={waiting} onClick={() => void ask(q)} className={chip}>
              {q}
            </button>
          ))}
          <button type="button" disabled={waiting} onClick={showTwin} className={chip}>
            Show another example
          </button>
        </div>
        <form onSubmit={submit} className="flex items-end gap-2">
          <div className="min-w-0 flex-1">
            {step !== null && (
              <div className="mb-1.5 flex items-center gap-1 text-xs font-medium text-bridge-700">
                Asking about step {step + 1}
                <button type="button" onClick={onClearStep} aria-label="Ask about the whole problem instead" className="rounded p-1 text-slate-500 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bridge-500">
                  <Icon name="close" size={12} />
                </button>
              </div>
            )}
            <input id="ep-ask" className="field" value={text} maxLength={600} onChange={(e) => setText(e.target.value)} placeholder={step === null ? "Ask about the problem" : `Ask about step ${step + 1}`} aria-label="Your question" autoComplete="off" />
          </div>
          <button type="submit" disabled={waiting || !text.trim()} className="btn-primary h-[44px] px-4 disabled:opacity-50">
            Ask
          </button>
        </form>
      </div>
    </section>
  );
}
