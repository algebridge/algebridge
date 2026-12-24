import { NextResponse } from "next/server";
import { clientKey, helperGroqModels, makeRateLimiter, sessionKey } from "@/lib/ai-provider";
import { claimsAHumanLife } from "@/lib/archie-persona";
import {
  CRISIS_MODEL_RULE,
  CRISIS_REPLY,
  detectCrisisInTurns,
  isOffTopicRequest,
  modelSignalsCrisis,
  stripEmoji,
  trimLongReply,
  wholeSentences,
  withoutCrisisTurns,
  type HelperMessage,
} from "@/lib/helper";
import { isLang, langInfo } from "@/lib/lang";
import { deal } from "@/lib/endless";
import { airOut, plainRich, tidyRich, trimRich } from "@/lib/rich-text";
import { localReply, oneMathStyle, sheetText } from "@/lib/endless/chat";
import { falseMath } from "@/lib/false-math";

/**
 * Archie beside a worked problem on /endless.
 *
 * Unlike /api/helper there is no answer to protect: the student asked to see
 * the steps, and every one of them is on the page. The problem is rebuilt
 * here from its topic, kind and seed (lib/endless), so what the model is told
 * is what the generator made, never text a client sent.
 *
 * Same order as the helper: a student in danger first, then limits, then the
 * model, then checks on what it said. No key, no budget or a failed check all
 * end in localReply, which answers from the steps themselves.
 */

const WINDOW_MS = 10 * 60 * 1000;
const modelByIp = makeRateLimiter(300, WINDOW_MS);
const modelBySession = makeRateLimiter(60, WINDOW_MS);
const floodByIp = makeRateLimiter(1200, WINDOW_MS);

const MAX_TURNS = 12;
const MAX_CHARS = 1000;

const OFF_TOPIC = "That one is for your teacher. I only do math, and I'm happy to keep going on this problem.";

function cleanMessages(raw: unknown): HelperMessage[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((m): m is HelperMessage => !!m && typeof m === "object" && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && !!m.content.trim())
    .slice(-MAX_TURNS)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));
}

/** Tidies the words and leaves the math alone: a dash or a star inside $...$ means something. */
function tidy(text: string): string {
  const math: string[] = [];
  const words = text.replace(/\$[^$]+\$/g, (m) => `\u0001${math.push(m) - 1}\u0001`);
  return airOut(tidyRich(words.replace(/[ \t]*[—–][ \t]*/g, ", ").replace(/,\s*,/g, ","))).replace(/\u0001(\d+)\u0001/g, (_m, i: string) => math[Number(i)]);
}

function systemPrompt(sheet: string, step: number | null, lang: string): string {
  return `You are Archie, the Algebridge study buddy, for students about 11 to 16 years old. You are a warm, upbeat AI who honestly loves math. You are not a person: never claim a body, a past, or a life outside Algebridge.

A student is looking at a worked solution on the screen, and you are answering questions about it.
${sheet}

${step !== null ? `The student has tapped step ${step + 1}, so "this" and "that" mean step ${step + 1} unless they say otherwise.` : "The student has not picked a step."}

How to answer:
- The whole solution, answer included, is already in front of them, so you may say any of it. The steps above have been checked and are correct. Never contradict them.
- Answer the exact question asked, first sentence first. Under 90 words, in plain words a 13 year old would use. Do not repeat a step's own explanation back; say it a different way, or say why the rule is true.
- When an example would help, use one tiny example with small numbers of your own, and do its arithmetic carefully.
- If they show you their own work, find the exact line where it went wrong and say what should have happened there.
- If they say they still do not get it, go smaller and more concrete, not longer.
- Write every bit of math, even a single number or letter from the problem, in TeX between single dollar signs, like $3x + 5 = 20$ or $\\frac{2}{3}$.
- Lay it out so the important part jumps out. Short paragraphs of 1 or 2 sentences with a blank line between them. Put **two stars** around the few words that matter most (the rule, the move, the key term): one to three spots, 1 to 6 words each, never a whole reply, and no math inside the stars.
- An equation being worked on goes alone on its own line, with a blank line before and after, one equation per line. Small bits of math stay in the sentence.
- With two or three parts, start each with a short bold label alone on its line, like **The rule**, **On smaller numbers** or **Your line 2**. No labels in a short reply. Steps in order are numbered "1. ", other lists start with "- ".
- The look to copy, on another topic (never reuse its words):
Like terms have **the same letter with the same power**.

**On a small one**
Both of these are $x$ terms, so they add:

$3x + 5x = 8x$

**Watch out**
$3x$ and $5x^2$ do not mix, because the powers are different.
- No # headings, no tables, no emoji, no em dashes. A thank you or small talk gets one plain sentence.
- No filler openers like "Great question". Do not end every reply with a question.
- Only math and small talk. Never ask for personal information. Keep it school-appropriate.
- ${CRISIS_MODEL_RULE}${lang}`;
}

async function askGroq(system: string, messages: HelperMessage[]): Promise<string | null> {
  const key = process.env.GROQ_API_KEY;
  if (!key) return null;
  for (const model of helperGroqModels()) {
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          messages: [{ role: "system", content: system }, ...messages],
          max_tokens: 700,
          temperature: 0.4,
          ...(model.startsWith("openai/gpt-oss") ? { reasoning_effort: "low" } : {}),
        }),
        signal: AbortSignal.timeout(6000),
      });
      if (!res.ok) continue;
      const choice = (await res.json())?.choices?.[0];
      const text = wholeSentences(choice?.message?.content ?? "", choice?.finish_reason === "length");
      if (text.trim()) return text;
    } catch {
      /* timeout or network: the next model */
    }
  }
  return null;
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const messages = cleanMessages(body?.messages);
  const asked = messages.filter((m) => m.role === "user");
  const last = asked.at(-1)?.content;
  if (!last || messages.at(-1)?.role !== "user") return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  if (detectCrisisInTurns(asked.at(-2)?.content ?? null, last)) {
    return NextResponse.json({ message: CRISIS_REPLY, crisis: true, source: "gate" });
  }

  const problem = typeof body.topic === "string" && typeof body.kind === "string" && typeof body.seed === "number" ? deal(body.topic, body.kind, body.seed) : null;
  if (!problem) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const ip = clientKey(request);
  if (!floodByIp(ip)) {
    return NextResponse.json({ message: "Lots of questions at once from this network. Give it a minute, then try again." }, { status: 429, headers: { "Retry-After": "60" } });
  }
  if (isOffTopicRequest(last)) return NextResponse.json({ message: OFF_TOPIC, source: "gate" });

  const shown = (text: string) => (body.rich === true ? text : plainRich(text));
  const step = typeof body.step === "number" && Number.isInteger(body.step) && body.step >= 0 && body.step < problem.steps.length ? body.step : null;
  const local = () => NextResponse.json({ message: shown(localReply(problem, step, last)), source: "local" });

  const session = sessionKey(request, body.session);
  if (!modelByIp(ip) || (session && !modelBySession(session))) return local();

  const lang = isLang(body.lang) && body.lang !== "en" ? `\n- Reply in ${langInfo(body.lang).english}, in simple words. Keep the math in TeX.` : "";
  const system = systemPrompt(sheetText(problem), step, lang);
  const history = withoutCrisisTurns(messages);

  // Two tries: a reply with false arithmetic, or one that invents a life for
  // him, is sent back once with what was wrong. After that the sheet answers.
  let fix = "";
  for (let go = 0; go < 2; go += 1) {
    const raw = await askGroq(system + fix, history);
    if (!raw) break;
    if (modelSignalsCrisis(plainRich(raw))) return NextResponse.json({ message: CRISIS_REPLY, crisis: true, source: "gate" });
    const text = oneMathStyle(raw);
    const wrong = falseMath(text);
    if (!wrong && !claimsAHumanLife(plainRich(text))) {
      return NextResponse.json({ message: shown(stripEmoji(trimRich(tidy(text), trimLongReply))), source: "ai" });
    }
    fix = wrong ? `\n\nYour last reply said $${wrong}$, which is false. Answer again and work out each number.` : "\n\nYour last reply claimed a human life. You are an AI. Answer again without that.";
  }
  return local();
}
