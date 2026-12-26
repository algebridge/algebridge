"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { MathText } from "@/components/PromptText";
import { useAuth } from "@/lib/auth";
import { isBareRoute } from "@/lib/bare-route";
import { DONT_KNOW, getMyCheck, submitCheck, type PendingCheck } from "@/lib/class-checks";
import { CLASS_CONTEXT_EVENT } from "@/lib/my-class-context";

const draftKey = (userId: string, checkId: string) => `algebridge:class-check:${userId}:${checkId}`;
/** Moving around the site asks again at most this often. */
const AGAIN_MS = 60_000;
/** Always open: signing in, setting a new password, and the policies. */
const OPEN_ROUTES = ["/login", "/privacy", "/terms", "/safety"];

/**
 * When a student's teacher assigned a class check, it covers the whole site
 * until it is handed in. Asked for on arrival, on coming back to the tab, and
 * on joining a class. If the question cannot be answered (offline, an error),
 * the site opens as usual.
 */
export function ClassCheckGate() {
  const { user, profile, signOut } = useAuth();
  const pathname = usePathname();
  const userId = user?.id ?? null;
  const staff = !!profile && (profile.role === "teacher" || profile.role === "tutor" || profile.isAdmin);
  const [check, setCheck] = useState<PendingCheck | null>(null);
  const [thanks, setThanks] = useState(false);
  const askedAt = useRef(0);

  const ask = useCallback(
    async (now = false) => {
      if (!userId || staff) return;
      if (!now && Date.now() - askedAt.current < AGAIN_MS) return;
      askedAt.current = Date.now();
      const next = await getMyCheck();
      // Unreadable: leave things as they are. Same check: keep the student's place.
      if (next !== undefined) setCheck((c) => (c && next && c.id === next.id ? c : next));
    },
    [userId, staff]
  );

  useEffect(() => {
    askedAt.current = 0;
    setCheck(null);
    setThanks(false);
    void ask(true);
  }, [ask]);

  useEffect(() => void ask(), [pathname, ask]);

  useEffect(() => {
    const joined = () => void ask(true);
    const back = () => {
      if (document.visibilityState === "visible") void ask();
    };
    window.addEventListener(CLASS_CONTEXT_EVENT, joined);
    document.addEventListener("visibilitychange", back);
    return () => {
      window.removeEventListener(CLASS_CONTEXT_EVENT, joined);
      document.removeEventListener("visibilitychange", back);
    };
  }, [ask]);

  const open = isBareRoute(pathname) || OPEN_ROUTES.some((p) => pathname === p || pathname?.startsWith(`${p}/`));
  if (!userId || staff || open) return null;
  if (check)
    return (
      <CheckSheet
        key={check.id}
        check={check}
        userId={userId}
        onDone={() => {
          setCheck(null);
          setThanks(true);
          void ask(true);
        }}
        onClosed={() => void ask(true)}
        onSignOut={() => void signOut()}
      />
    );
  return thanks ? <Thanks onClose={() => setThanks(false)} /> : null;
}

/**
 * Covers the site and switches off everything behind it: no clicks, no Tab
 * stops, no shortcuts, and no other pop-up (the interests question, a tour)
 * can take the keyboard.
 */
function Cover({ labelledBy, className, children }: { labelledBy: string; className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const me = ref.current;
    if (!me) return;
    const off: HTMLElement[] = [];
    const cover = () => {
      for (const el of document.body.children)
        if (el instanceof HTMLElement && el !== me && !el.inert) {
          el.inert = true;
          off.push(el);
        }
    };
    cover();
    // Pop-ups that open later are added next to this one.
    const watch = new MutationObserver(cover);
    watch.observe(document.body, { childList: true });
    const quiet = (e: KeyboardEvent) => e.stopPropagation();
    window.addEventListener("keydown", quiet, true);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    me.querySelector<HTMLElement>("[data-autofocus]")?.focus({ preventScroll: true });
    return () => {
      watch.disconnect();
      window.removeEventListener("keydown", quiet, true);
      document.body.style.overflow = overflow;
      for (const el of off) el.inert = false;
    };
  }, []);
  return createPortal(
    <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={labelledBy} className={`fixed inset-0 z-[940] bg-slate-50 ${className}`}>
      {children}
    </div>,
    document.body
  );
}

function CheckSheet({
  check,
  userId,
  onDone,
  onClosed,
  onSignOut,
}: {
  check: PendingCheck;
  userId: string;
  onDone: () => void;
  onClosed: () => void;
  onSignOut: () => void;
}) {
  const key = draftKey(userId, check.id);
  const total = check.questions.length;
  const [answers, setAnswers] = useState<string[]>(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
      if (Array.isArray(saved) && saved.length === total) return saved.map((v) => String(v ?? ""));
    } catch {
      /* no draft */
    }
    return Array<string>(total).fill("");
  });
  const [showMissing, setShowMissing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function set(i: number, value: string) {
    const next = answers.map((a, k) => (k === i ? value : a));
    setAnswers(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* private window: the draft just is not kept */
    }
  }

  const answered = answers.filter((a) => a.trim() !== "").length;

  async function handIn() {
    const missing = answers.findIndex((a) => a.trim() === "");
    if (missing >= 0) {
      setShowMissing(true);
      const el = document.getElementById(`check-q-${missing}`);
      el?.scrollIntoView({ block: "center" });
      el?.querySelector<HTMLElement>("input")?.focus({ preventScroll: true });
      return;
    }
    setSaving(true);
    setError("");
    const err = await submitCheck(check.id, answers.map((a) => a.trim()));
    setSaving(false);
    if (err) {
      setError(err);
      if (/closed/.test(err)) onClosed();
      return;
    }
    try {
      localStorage.removeItem(key);
    } catch {
      /* nothing kept */
    }
    onDone();
  }

  return (
    <Cover labelledBy="check-title" className="overflow-y-auto overscroll-contain">
      <div className="mx-auto max-w-2xl px-4 pb-16 pt-6 sm:px-6">
        <div className="flex items-center justify-between gap-3 text-sm text-slate-500">
          <span>From your teacher</span>
          <button type="button" onClick={onSignOut} className="rounded-md px-2 py-1.5 font-medium hover:bg-slate-100 hover:text-slate-800">
            Sign out
          </button>
        </div>
        <h1 id="check-title" tabIndex={-1} data-autofocus className="page-title mt-3 focus:outline-none">{check.title}</h1>
        <p className="mt-2 text-slate-600">
          {total} questions, ungraded. Your teacher sees the class average. Use paper if it helps. {check.note}
        </p>

        <ol className="mt-6 space-y-4">
          {check.questions.map((q, i) => {
            const missing = showMissing && answers[i].trim() === "";
            const options = [...(q.choices ?? []), DONT_KNOW];
            return (
              <li key={i} id={`check-q-${i}`}>
                <fieldset className={`card ${missing ? "ring-2 ring-amber-400" : ""}`}>
                  <legend className="sr-only">Question {i + 1}</legend>
                  <p className="text-sm font-semibold text-slate-500">Question {i + 1}</p>
                  <p id={`check-q-${i}-text`} className="mt-1 whitespace-pre-line text-lg text-slate-900"><MathText text={q.q} /></p>
                  {q.type === "choice" ? (
                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                      {options.map((c) => (
                        <label
                          key={c}
                          className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 transition focus-within:ring-2 focus-within:ring-bridge-500 ${
                            answers[i] === c ? "border-bridge-500 bg-bridge-50 text-slate-900" : "border-slate-200 bg-surface text-slate-800 hover:border-slate-400"
                          }`}
                        >
                          <input type="radio" name={`check-${i}`} checked={answers[i] === c} onChange={() => set(i, c)} className="h-4 w-4 accent-bridge-600" />
                          <span className={c === DONT_KNOW ? "text-slate-600" : "font-medium"}><MathText text={c} /></span>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        maxLength={20}
                        aria-labelledby={`check-q-${i}-text`}
                        placeholder="Your answer"
                        value={answers[i] === DONT_KNOW ? "" : answers[i]}
                        onChange={(e) => set(i, e.target.value)}
                        className="field w-40"
                      />
                      <label className="flex cursor-pointer items-center gap-2 py-2 text-slate-600">
                        <input type="checkbox" checked={answers[i] === DONT_KNOW} onChange={(e) => set(i, e.target.checked ? DONT_KNOW : "")} className="h-4 w-4 accent-bridge-600" />
                        {DONT_KNOW}
                      </label>
                    </div>
                  )}
                </fieldset>
              </li>
            );
          })}
        </ol>

        {error && <p role="alert" className="notice-error mt-4">{error}</p>}
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button type="button" onClick={() => void handIn()} disabled={saving} className="btn-primary">
            {saving ? "Handing in…" : "Hand it in"}
          </button>
          <span aria-live="polite" className="text-sm text-slate-500">
            {answered} of {total} answered
          </span>
        </div>
      </div>
    </Cover>
  );
}

function Thanks({ onClose }: { onClose: () => void }) {
  return (
    <Cover labelledBy="check-thanks" className="flex items-center justify-center px-4">
      <div className="max-w-sm text-center">
        <h1 id="check-thanks" className="page-title">All done</h1>
        <p className="mt-2 text-slate-600">Your answers are in. Thank you for trying every question.</p>
        <button type="button" data-autofocus onClick={onClose} className="btn-primary mt-6">Go to Algebridge</button>
      </div>
    </Cover>
  );
}
