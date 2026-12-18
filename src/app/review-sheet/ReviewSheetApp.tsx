"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { MathText } from "@/components/PromptText";
import { visibleCourses } from "@/data/curriculum";
import { createClient } from "@/lib/supabase/client";
import { BLANK_INK, asBrowserImage, shrink } from "@/lib/photo-prep";
import { splitPrompt } from "@/lib/prompt-table";
import {
  DEFAULT_PER_SKILL,
  MAX_PER_SKILL,
  MAX_SHEET_PROBLEMS,
  MAX_SHEET_SKILLS,
  buildSheet,
  courseName,
  letter,
  newSeed,
  sheetHref,
  sheetSkill,
  type Sheet,
  type SheetProblem,
} from "@/lib/review-sheet";

/**
 * Review sheets: a printable handout of problems on chosen skills, with an
 * answer key on its own page.
 *
 * A teacher gets there three ways: photograph a test (read by the same photo
 * reader as test review), paste its questions, or tick skills by hand. The AI
 * only says which skills a test covers; every problem and every answer comes
 * from the course's own generators (lib/review-sheet.ts). The sheet lives in
 * its link (skills, count, seed), so it reprints the same and nothing is
 * stored.
 */

const MAX_PHOTOS = 6;

async function authHeader(): Promise<Record<string, string>> {
  const { data } = (await createClient()?.auth.getSession()) ?? { data: { session: null } };
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function ReviewSheetApp() {
  const params = useSearchParams();
  const ids = (params.get("skills") ?? "").split(",").filter(Boolean);
  const editing = params.get("edit") === "1";
  const perSkill = Number(params.get("n")) || DEFAULT_PER_SKILL;
  const seed = Number(params.get("seed")) || 1;
  const title = params.get("title") ?? "";
  if (ids.length && !editing) return <SheetView ids={ids} perSkill={perSkill} seed={seed} title={title} />;
  return <Builder startIds={ids} startPer={perSkill} startTitle={title} />;
}

/* ------------------------------------------------------------------ */
/* Builder                                                              */
/* ------------------------------------------------------------------ */

function Builder({ startIds, startPer, startTitle }: { startIds: string[]; startPer: number; startTitle: string }) {
  const router = useRouter();
  const courses = visibleCourses();
  const [picked, setPicked] = useState<string[]>(() => startIds.filter((id) => sheetSkill(id)));
  const [per, setPer] = useState(Math.min(MAX_PER_SKILL, Math.max(1, startPer)));
  const [title, setTitle] = useState(startTitle);
  const [courseId, setCourseId] = useState(() => {
    const first = startIds[0];
    return courses.find((c) => c.units.some((u) => u.skills.some((s) => s.id === first)))?.id ?? courses.find((c) => c.id === "algebra-1")?.id ?? courses[0].id;
  });
  const course = courses.find((c) => c.id === courseId) ?? courses[0];

  // From a test.
  const [testText, setTestText] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [found, setFound] = useState<string | null>(null);
  const stopRef = useRef(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const total = picked.length * Math.min(per, Math.floor(MAX_SHEET_PROBLEMS / Math.max(1, picked.length)));

  function toggle(id: string) {
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= MAX_SHEET_SKILLS ? p : [...p, id]));
  }
  function move(id: string, by: number) {
    setPicked((p) => {
      const i = p.indexOf(id);
      const j = i + by;
      if (i < 0 || j < 0 || j >= p.length) return p;
      const next = [...p];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  /** Waits out a busy answer where the teacher can see it. false when stopped. */
  async function waitOut(seconds: number, what: string): Promise<boolean> {
    const end = Date.now() + seconds * 1000;
    while (Date.now() < end) {
      if (stopRef.current) return false;
      setBusy(`${what} is busy (it is free and shared). Trying again in ${Math.ceil((end - Date.now()) / 1000)} s.`);
      await sleep(1000);
    }
    return !stopRef.current;
  }

  async function post(url: string, body: unknown, what: string): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; error: string }> {
    let failures = 0;
    for (;;) {
      let res: Response | null = null;
      let data: Record<string, unknown> = {};
      try {
        res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...(await authHeader()) }, body: JSON.stringify(body) });
        data = await res.json().catch(() => ({}));
      } catch {
        res = null;
      }
      if (stopRef.current) return { ok: false, error: "" };
      if (res?.ok) return { ok: true, data };
      if (res?.status === 401) return { ok: false, error: "Sign in to read a test. Picking skills below works without signing in." };
      if (res?.status === 429) {
        if (!(await waitOut(Math.max(5, Number(data.retryAfter) || 60), what))) return { ok: false, error: "" };
        continue;
      }
      if ((!res || res.status >= 500) && failures < 2 && !(res?.status === 503 && /set up/i.test(String(data.error)))) {
        failures++;
        if (!(await waitOut(10, what))) return { ok: false, error: "" };
        continue;
      }
      return { ok: false, error: String(data.error ?? (res ? "That did not work." : "Could not reach Algebridge. Check your connection.")) };
    }
  }

  async function readPhotos(files: FileList | null) {
    if (!files?.length) return;
    stopRef.current = false;
    setError(null);
    setFound(null);
    const list = Array.from(files).slice(0, MAX_PHOTOS);
    const texts: string[] = [];
    for (let i = 0; i < list.length; i++) {
      setBusy(`Reading page ${i + 1} of ${list.length}...`);
      let url: string;
      try {
        const page = await shrink(await asBrowserImage(list[i]));
        if (page.ink < BLANK_INK) continue;
        url = page.url;
      } catch {
        setError(`Page ${i + 1} could not be opened. Try a JPEG or PNG, or paste the questions.`);
        continue;
      }
      const r = await post("/api/test-review/read", { images: [url], purpose: "sheet" }, "The photo reader");
      if (!r.ok) {
        if (r.error) setError(r.error);
        break;
      }
      const text = String(r.data.text ?? "").trim();
      if (text) texts.push(text);
    }
    setBusy(null);
    if (fileRef.current) fileRef.current.value = "";
    if (texts.length) {
      const all = [testText.trim(), ...texts].filter(Boolean).join("\n\n");
      setTestText(all);
      await findSkills(all);
    }
  }

  async function findSkills(text = testText) {
    if (text.trim().length < 8) {
      setError("Paste or photograph the test's questions first.");
      return;
    }
    stopRef.current = false;
    setError(null);
    setFound(null);
    setBusy("Matching the questions to course skills...");
    const r = await post("/api/review-sheet/skills", { text }, "The skill matcher");
    setBusy(null);
    if (!r.ok) {
      if (r.error) setError(r.error);
      return;
    }
    const skills = (r.data.skills as string[]).filter((id) => sheetSkill(id));
    setPicked(skills);
    const subject = typeof r.data.subject === "string" ? r.data.subject : null;
    if (subject && !title.trim()) setTitle(`${subject} review`);
    setFound(`Found ${skills.length} ${skills.length === 1 ? "skill" : "skills"} on the test. Check them below, then make the sheet.`);
    const first = skills[0];
    const c = courses.find((co) => co.units.some((u) => u.skills.some((s) => s.id === first)));
    if (c) setCourseId(c.id);
  }

  function stop() {
    stopRef.current = true;
    setBusy(null);
  }

  function make() {
    router.push(sheetHref(picked, per, newSeed(), title));
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="eyebrow">For teachers</p>
        <h1 className="page-title">Review sheets</h1>
        <p className="page-subtitle">A printable review with an answer key. New numbers every time, and every answer checked.</p>
      </header>

      <section className="panel" aria-labelledby="rs-test">
        <div className="space-y-3 p-5">
          <div>
            <h2 id="rs-test" className="text-lg font-bold text-slate-900">Start from a test</h2>
            <p className="mt-1 text-sm text-slate-600">
              Photograph the test or paste its questions. Algebridge finds the skills it covers and makes new problems on them.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <label className={`btn-secondary cursor-pointer ${busy ? "pointer-events-none opacity-60" : ""}`}>
              <Icon name="camera" size={17} />
              Add photos of the test
              <input
                ref={fileRef}
                type="file"
                accept="image/*,.heic,.heif"
                multiple
                className="sr-only"
                onChange={(e) => readPhotos(e.target.files)}
                disabled={!!busy}
              />
            </label>
          </div>
          <label className="block">
            <span className="text-sm font-semibold text-slate-900">Or paste the questions</span>
            <textarea
              value={testText}
              onChange={(e) => setTestText(e.target.value)}
              rows={5}
              placeholder={"1. Solve 3x + 5 = 20\n2. Find the slope between (1, 2) and (4, 8)\n..."}
              className="field mt-1 w-full font-mono text-sm"
              disabled={!!busy}
            />
          </label>
          {busy ? (
            <div className="notice-info flex flex-wrap items-center justify-between gap-2 text-sm" role="status">
              <span>{busy}</span>
              <button type="button" className="btn-ghost btn-sm" onClick={stop}>Stop</button>
            </div>
          ) : (
            <button type="button" className="btn-primary" onClick={() => findSkills()} disabled={testText.trim().length < 8}>
              Find the skills
            </button>
          )}
          {error && <p className="notice-error text-sm" role="alert">{error}</p>}
          {found && <p className="notice-success text-sm" role="status">{found}</p>}
          <p className="text-xs text-slate-500">Photos are read once and not kept. Leave students&apos; names off the photo.</p>
        </div>
      </section>

      <section className="panel" aria-labelledby="rs-skills">
        <div className="space-y-4 p-5">
          <div>
            <h2 id="rs-skills" className="text-lg font-bold text-slate-900">Skills on the sheet</h2>
            <p className="mt-1 text-sm text-slate-600">Tick up to {MAX_SHEET_SKILLS}. The sheet follows this order.</p>
          </div>

          {picked.length > 0 && (
            <ol className="space-y-1.5" aria-label="Chosen skills, in sheet order">
              {picked.map((id, i) => {
                const s = sheetSkill(id)!;
                return (
                  <li key={id} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-surface px-3 py-2 text-sm">
                    <span className="w-5 text-slate-500">{i + 1}.</span>
                    <span className="min-w-0 flex-1 font-semibold text-slate-900">{s.title}</span>
                    <button type="button" className="btn-ghost btn-sm" onClick={() => move(id, -1)} disabled={i === 0} aria-label={`Move ${s.title} up`}>Up</button>
                    <button type="button" className="btn-ghost btn-sm" onClick={() => move(id, 1)} disabled={i === picked.length - 1} aria-label={`Move ${s.title} down`}>Down</button>
                    <button type="button" className="btn-ghost btn-sm" onClick={() => toggle(id)} aria-label={`Remove ${s.title}`}>
                      <Icon name="close" size={15} />
                    </button>
                  </li>
                );
              })}
            </ol>
          )}

          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Course">
            {courses.map((c) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={c.id === course.id}
                className={`rounded-full px-3 py-1.5 text-sm font-semibold ${c.id === course.id ? "bg-bridge-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
                onClick={() => setCourseId(c.id)}
              >
                {c.name}
              </button>
            ))}
          </div>
          <div className="max-h-[26rem] space-y-1 overflow-y-auto rounded-xl border border-slate-200 p-2" data-lenis-prevent>
            {course.units.map((u) => {
              const on = u.skills.filter((s) => picked.includes(s.id)).length;
              return (
                <details key={u.id} open={on > 0} className="rounded-lg">
                  <summary className="cursor-pointer rounded-lg px-2 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50">
                    Unit {u.number}: {u.title}
                    {on > 0 && <span className="badge-brand ml-2">{on}</span>}
                  </summary>
                  <div className="grid gap-1 px-2 pb-2 sm:grid-cols-2">
                    {u.skills.map((s) => (
                      <label key={s.id} className="flex cursor-pointer items-start gap-2 rounded-lg px-2 py-1.5 text-sm text-slate-700 hover:bg-slate-50">
                        <input type="checkbox" className="mt-0.5" checked={picked.includes(s.id)} onChange={() => toggle(s.id)} />
                        <span>{s.title}</span>
                      </label>
                    ))}
                  </div>
                </details>
              );
            })}
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <label className="block">
              <span className="text-sm font-semibold text-slate-900">Title on the sheet</span>
              <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} placeholder="Unit 3 test review" className="field mt-1 w-full" />
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-slate-900">Problems per skill</span>
              <select value={per} onChange={(e) => setPer(Number(e.target.value))} className="field mt-1 w-full">
                {Array.from({ length: MAX_PER_SKILL }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </label>
          </div>

          <button type="button" className="btn-primary w-full min-h-[48px]" onClick={make} disabled={picked.length === 0}>
            <Icon name="printer" size={18} />
            {picked.length ? `Make the sheet (${total} problems)` : "Pick at least one skill"}
          </button>
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The sheet                                                            */
/* ------------------------------------------------------------------ */

function SheetView({ ids, perSkill, seed, title }: { ids: string[]; perSkill: number; seed: number; title: string }) {
  const router = useRouter();
  const sheet = useMemo<Sheet>(() => buildSheet(ids, perSkill, seed), [ids.join(","), perSkill, seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [withKey, setWithKey] = useState(true);
  const [steps, setSteps] = useState(false);
  const [copied, setCopied] = useState(false);
  const heading = title.trim() || (sheet.skills.length === 1 ? `${sheet.skills[0].title} review` : "Review sheet");
  const course = sheet.skills[0] ? courseName(sheet.skills[0].id) : null;
  const skillIds = sheet.skills.map((s) => s.id);

  useEffect(() => {
    document.title = `${heading} | Algebridge`;
  }, [heading]);

  if (!sheet.problems.length) {
    return (
      <div className="space-y-3">
        <p className="notice-error">That link has no skills Algebridge knows. Pick them again.</p>
        <Link href="/review-sheet" className="btn-primary">Make a review sheet</Link>
      </div>
    );
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* the address bar still has it */
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        <button type="button" className="btn-primary" onClick={() => window.print()}>
          <Icon name="printer" size={17} />
          Print
        </button>
        <button type="button" className="btn-secondary" onClick={() => router.replace(sheetHref(skillIds, perSkill, newSeed(), title))}>
          New problems
        </button>
        <Link href={`${sheetHref(skillIds, perSkill, seed, title)}&edit=1`} className="btn-ghost">Change skills</Link>
        <button type="button" className="btn-ghost" onClick={copyLink}>
          <Icon name="copy" size={16} />
          {copied ? "Link copied" : "Copy link"}
        </button>
        <label className="ml-auto flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={withKey} onChange={(e) => setWithKey(e.target.checked)} />
          Answer key
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={steps} onChange={(e) => setSteps(e.target.checked)} disabled={!withKey} />
          How in the key
        </label>
      </div>
      <p className="text-xs text-slate-500 print:hidden">
        The same link always prints this same sheet. New problems keeps the skills and changes the numbers. The key prints on its own page.
      </p>

      <article className="sheet-paper rounded-2xl border border-slate-200 bg-surface p-6 text-slate-900 shadow-sm sm:p-10">
        <header className="border-b-2 border-slate-900 pb-3">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <div>
              {course && <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{course}</p>}
              <h1 className="text-2xl font-bold leading-tight">{heading}</h1>
            </div>
            <div className="grid grid-cols-[auto_9rem] gap-x-2 gap-y-1.5 text-sm">
              <span>Name</span><span className="border-b border-slate-400" />
              <span>Date</span><span className="border-b border-slate-400" />
              <span>Period</span><span className="border-b border-slate-400" />
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-600">Show your work. {sheet.skills.map((s) => s.title).join(" · ")}</p>
        </header>

        <ol className="mt-4">
          {sheet.problems.map((p, i) => {
            const first = i === 0 || sheet.problems[i - 1].skill.id !== p.skill.id;
            return (
              <li key={p.n} className="sheet-problem">
                {first && sheet.skills.length > 1 && (
                  <p className="mb-1 mt-4 text-xs font-bold uppercase tracking-wide text-slate-500">{p.skill.title}</p>
                )}
                <Problem p={p} />
              </li>
            );
          })}
        </ol>
        <p className="mt-6 text-center text-[10px] text-slate-400">Made with Algebridge, learn.algebridge.org</p>

        <section className={`sheet-key mt-10 border-t-2 border-dashed border-slate-300 pt-6 ${withKey ? "" : "sheet-key-hidden hidden"}`} aria-label="Answer key">
          <h2 className="text-xl font-bold">Answer key</h2>
          <p className="text-xs text-slate-500">{heading}</p>
          <ol className={`mt-3 grid gap-x-8 gap-y-1.5 text-sm ${steps ? "" : "sm:grid-cols-2"}`}>
            {sheet.problems.map((p) => (
              <li key={p.n} className="sheet-problem flex gap-2">
                <span className="w-7 shrink-0 font-bold">{p.n}.</span>
                <span className="min-w-0">
                  <b className="font-semibold"><MathText text={p.key} /></b>
                  {steps && p.explanation && (
                    <span className="block text-slate-600"><MathText text={p.explanation} /></span>
                  )}
                </span>
              </li>
            ))}
          </ol>
        </section>
      </article>
    </div>
  );
}

function Problem({ p }: { p: SheetProblem }) {
  const parts = splitPrompt(p.prompt);
  return (
    <div className="flex gap-3 py-2">
      <span className="w-7 shrink-0 font-bold">{p.n}.</span>
      <div className="min-w-0 flex-1">
        {parts.map((part, i) =>
          "text" in part ? (
            <p key={i} className="leading-relaxed"><MathText text={part.text} /></p>
          ) : (
            <table key={i} className="my-2 border-collapse text-sm">
              <tbody>
                {part.table.map((row) => (
                  <tr key={row.label}>
                    <th scope="row" className="border border-slate-300 px-2 py-1 text-left font-semibold">{row.label}</th>
                    {row.cells.map((c, j) => (
                      <td key={j} className="border border-slate-300 px-3 py-1 text-center">{c}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )
        )}
        {p.type === "multiple-choice" && p.choices ? (
          <ol className="mt-1.5 grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-4">
            {p.choices.map((c, i) => (
              <li key={i} className="flex gap-1.5">
                <span className="font-semibold">{letter(i)}.</span>
                <MathText text={c} />
              </li>
            ))}
          </ol>
        ) : (
          // Room to work, then a line for the answer.
          <div className="mt-1 flex h-24 items-end justify-end">
            <span className="text-sm text-slate-500">Answer:</span>
            <span className="ml-2 inline-block w-40 border-b border-slate-400" />
          </div>
        )}
      </div>
    </div>
  );
}
