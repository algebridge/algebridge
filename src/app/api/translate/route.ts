import { NextResponse } from "next/server";
import { aiConfigured, callJson, clientKey, makeRateLimiter } from "@/lib/ai-provider";
import { isLang } from "@/lib/lang";
import { parseModelJson } from "@/lib/personalize";
import { lockMath, translateSystem, unlockMath } from "@/lib/translate-problem";

/**
 * Translates a problem's text (prompt, hint, worked solution) into the
 * student's language. Only the problem text is sent, never a name, email or
 * id, and only after the math is cut out (lib/translate-problem.ts): the
 * model sees words and markers, and a reply that loses or invents a marker
 * or writes a digit is dropped. A dropped item comes back as null and the
 * student keeps the English for it.
 */

export const maxDuration = 30;

// A student moves through a problem every 20 seconds or so at the fastest.
// This only stops a runaway script, per IP, and a class shares one IP.
const allow = makeRateLimiter(900, 10 * 60 * 1000);

const MAX_ITEMS = 6;
const MAX_CHARS = 1500;

// Same text, same language, same answer: kept while the server instance lives.
const cache = new Map<string, string>();
const CACHE_MAX = 5000;

export async function POST(request: Request) {
  let body: { lang?: unknown; texts?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const lang = body.lang;
  const texts = Array.isArray(body.texts) ? body.texts.slice(0, MAX_ITEMS) : [];
  if (!isLang(lang) || lang === "en" || !texts.every((t) => typeof t === "string" && t.length <= MAX_CHARS)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const out: (string | null)[] = texts.map((t: string) => (t.trim() ? cache.get(`${lang}\u0000${t}`) ?? null : t));
  const todo = texts.map((t: string, i: number) => ({ t, i })).filter(({ t, i }) => out[i] === null && t.trim());
  if (!todo.length) return NextResponse.json({ texts: out });
  if (!aiConfigured() || !allow(clientKey(request))) return NextResponse.json({ texts: out, partial: true });

  const locked = todo.map(({ t }) => lockMath(t));
  const result = await callJson({
    system: translateSystem(lang),
    user: JSON.stringify({ items: locked.map((l) => l.text) }),
    groqModels: ["openai/gpt-oss-120b", "openai/gpt-oss-20b"],
    maxTokens: 2500,
    temperature: 0,
    timeoutMs: 15_000,
    reasoningEffort: "low",
  });
  const parsed = result ? parseModelJson(result.text) : null;
  const items = Array.isArray(parsed?.items) ? (parsed.items as unknown[]) : [];

  todo.forEach(({ t, i }, k) => {
    // The house style has no dashes between clauses; a comma reads the same.
    // Only the words are touched: the math goes back in after this.
    const words = typeof items[k] === "string" ? (items[k] as string).replace(/\s+[–—]\s+/g, ", ") : null;
    const back = words ? unlockMath(words, locked[k], t) : null;
    if (!back) return;
    out[i] = back;
    if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value as string);
    cache.set(`${lang}\u0000${t}`, back);
  });
  return NextResponse.json({ texts: out, partial: out.some((x) => x === null) });
}
