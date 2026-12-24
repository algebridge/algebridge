import { NextResponse } from "next/server";
import {
  actionAsWords,
  actionInstruction,
  arithmeticIsStep,
  arithmeticReply,
  answerForms,
  arithmeticStepReply,
  asksForPerson,
  classifyIntent,
  CRISIS_REPLY,
  detectCrisisInTurns,
  ESCALATION_OFFER,
  exampleFallback,
  findFormulaCard,
  forbiddenValues,
  formulaCardText,
  isHelperAction,
  isOffTopicRequest,
  modelSignalsCrisis,
  OFF_TOPIC_REPLY,
  parseArithmetic,
  generalReply,
  refuseAnswer,
  reminderReply,
  replyLeaks,
  schedulerPrompt,
  stripEmoji,
  withoutCrisisTurns,
  trimLongReply,
  withoutListMarkers,
  wholeSentences,
  type HelperAction,
  type HelperContext,
  type HelperMessage,
  type HelperMode,
} from "@/lib/helper";
import { buildLocalChatReply } from "@/lib/tutor";
import { falseLine } from "@/lib/false-math";
import { airOut, plainMath, plainRich, tidyRich, trimRich } from "@/lib/rich-text";
import { clientKey, helperGroqModels, makeRateLimiter, sessionKey } from "@/lib/ai-provider";
import { archiePersonaPrompt, claimsAHumanLife, cleanFirstName, honestAboutHimself } from "@/lib/archie-persona";
import { sanitizeTopics, type InterestTopic } from "@/lib/interests";
import { seasonFor, type Season } from "@/lib/season";
import { isLang, langInfo, type Lang } from "@/lib/lang";
import {
  ALGEBRIDGE_ONE_LINE,
  aboutAlgebridgeReply,
  algebridgeFacts,
  askingAboutAlgebridge,
  cleanSnapshot,
  snapshotNote,
  type StudentSnapshot,
} from "@/lib/archie-knowledge";

/**
 * The helper endpoint.
 *
 * Order matters and is the whole design:
 *
 *   0. A message that sounds like the student is in danger gets a fixed reply
 *      that sends them to people (CRISIS_REPLY), before anything else and
 *      whatever the rate limit says. It never reaches a model.
 *   1. Classify the request. An ask for the answer, a calculation that is a
 *      step of the problem on screen, or an ask to escalate, is answered here
 *      and the model is never called. Nothing a model returns can breach a
 *      rule it was never consulted about.
 *   2. Only then, if a key exists and the caller is inside its budget, ask a
 *      model for a hint.
 *   3. Filter the reply. If it contains a value the student was meant to
 *      derive, throw it away and fall back to the local engine.
 *
 * Who Archie is (lib/archie-persona.ts) only shapes the prompt in step 2: the
 * gates in step 1 and the filter in step 3 do not read it, so a warmer voice
 * cannot loosen either.
 *
 * A quick action ("hint", "example", ...) only shapes the prompt in step 2.
 * The gates in step 1 read the student's words, and the filter in step 3 runs
 * on every reply, so no button is a way around either.
 *
 * With no key configured every branch still works; the replies come from the
 * deterministic engine instead. That is the shipping default.
 */

interface HelperRequest {
  mode?: unknown;
  context?: unknown;
  messages?: unknown;
  action?: unknown;
  /** Optional per-tab key, see sessionKey. */
  session?: unknown;
  /** The student's first name, for Archie to use now and then. Cleaned, or dropped. */
  firstName?: unknown;
  /** The interests they picked: labels, or {label, specifics}. Cleaned like any topic, at most 6. */
  interests?: unknown;
  /** The season the student's device shows (lib/season.ts): the costume note goes in the prompt. Only a known value counts. */
  season?: unknown;
  /** The language the student reads the app in (lib/lang.ts). Only a known value counts. */
  lang?: unknown;
  /** A progress snapshot (lib/archie-knowledge.ts): counts and skill titles only. Cleaned, or dropped. */
  snapshot?: unknown;
  /** The caller draws the markup of lib/rich-text.ts. Without it a reply is sent as plain words. */
  rich?: unknown;
}

/** What the prompt may know about the student: a first name, up to six interests, and a progress snapshot. */
interface StudentForPrompt {
  firstName?: string | null;
  interests?: InterestTopic[];
  season?: Season;
  lang?: Lang;
  snapshot?: StudentSnapshot;
  /** The last message asks about Algebridge itself: the full fact sheet goes in. */
  aboutAlgebridge?: boolean;
}

type Source = "ai" | "local" | "gate";

// --- Limits ------------------------------------------------------------------
//
// Sized for a classroom behind one school IP, not for one student. Past the
// model budget the helper keeps answering from the deterministic engine, so a
// student never sees an error for asking too much; only a flood far past any
// classroom gets a 429. Per instance on serverless, which is enough to stop a
// script using this as a free model proxy. The spending cap itself belongs in
// the provider's own limits.

const WINDOW_MS = 10 * 60 * 1000;
const modelBudgetByIp = makeRateLimiter(300, WINDOW_MS);
const modelBudgetBySession = makeRateLimiter(120, WINDOW_MS);
const floodCapByIp = makeRateLimiter(1200, WINDOW_MS);

/** What the client may send, field by field. Longer text is cut, other types dropped. */
const CONTEXT_LIMITS: Record<keyof HelperContext, number> = {
  skillTitle: 160,
  skillId: 60,
  keyIdea: 600,
  problemPrompt: 1500,
  hint: 600,
  explanation: 3000,
  answer: 200,
};
const MAX_MESSAGES = 20;

/** Words that make a message a request for work, which is what the off-topic redirect is for. */
const ASKS_FOR_WORK =
  /\b(?:help|do|write|type|finish|make|answer|solve|explain|check|fix|edit|proofread|summarize|translate|can you|could you|will you|would you|please|pls|plz|how do|how to|what is|whats)\b/;
const MAX_MESSAGE_CHARS = 2000;
const MAX_HISTORY_CHARS = 8000;

function cleanContext(raw: unknown): HelperContext {
  const out: HelperContext = {};
  if (!raw || typeof raw !== "object") return out;
  const src = raw as Record<string, unknown>;
  for (const key of Object.keys(CONTEXT_LIMITS) as (keyof HelperContext)[]) {
    const v = key === "answer" && typeof src[key] === "number" && Number.isFinite(src[key]) ? String(src[key]) : src[key];
    if (typeof v === "string" && v.trim()) out[key] = v.slice(0, CONTEXT_LIMITS[key]);
  }
  return out;
}

/** Only roles and text, the newest turns first in line for the budget. */
function cleanMessages(raw: unknown[]): HelperMessage[] {
  const all = raw
    .filter(
      (m): m is HelperMessage =>
        !!m &&
        typeof m === "object" &&
        ((m as HelperMessage).role === "user" || (m as HelperMessage).role === "assistant") &&
        typeof (m as HelperMessage).content === "string"
    )
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_MESSAGE_CHARS) }))
    .slice(-MAX_MESSAGES);
  const kept: HelperMessage[] = [];
  let total = 0;
  for (let i = all.length - 1; i >= 0; i -= 1) {
    total += all[i].content.length;
    if (total > MAX_HISTORY_CHARS && kept.length) break;
    kept.unshift(all[i]);
  }
  return kept;
}

/**
 * Only a real first name and topics that pass the same check as any interest.
 * Anything else a client sends here is dropped, not trusted.
 */
function cleanStudent(body: HelperRequest): StudentForPrompt {
  const firstName = typeof body.firstName === "string" ? cleanFirstName(body.firstName.slice(0, 40)) : null;
  const sent = Array.isArray(body.interests) ? body.interests.slice(0, 6) : [];
  const topics = sent
    .map((item) => {
      if (typeof item === "string") return { label: item, details: "" };
      if (item && typeof item === "object" && typeof (item as { label?: unknown }).label === "string") {
        const { label, specifics } = item as { label: string; specifics?: unknown };
        return { label, details: "", ...(typeof specifics === "string" ? { specifics } : {}) };
      }
      return null;
    })
    .filter((t): t is { label: string; details: string; specifics?: string } => t !== null);
  // The calendar decides; the client may only ask for the season it shows (a preview out of season).
  const season: Season = body.season === "halloween" || body.season === "christmas" ? body.season : body.season === null ? null : seasonFor();
  const lang = isLang(body.lang) ? body.lang : "en";
  return { firstName, interests: sanitizeTopics(topics).slice(0, 6), season, lang, snapshot: cleanSnapshot(body.snapshot) };
}

/**
 * The house format, after the persona: what the panel can show
 * (lib/rich-text.ts). A student skims, so the layout has to carry the point.
 */
const FORMAT = `How a reply looks on the screen, so the important part jumps out:
- When you explain math, the first line says the main point. Then short paragraphs of 1 or 2 sentences, one idea each, with a blank line between them.
- Put **two stars** around the few words that matter most: the move to make, the rule, the key term. One to three spots in a reply, 1 to 6 words each. Never bold a whole reply, and never the same words twice.
- Put an equation you are working on alone on its own line, with a blank line before and after, one equation per line, no words on that line.
- That equation is never a step the student has yet to reach. On the problem on their screen, name the move in words and stop: never write the line it turns into, not even worked halfway. Show a move carried out only on a small example with different numbers.
- When an explanation has two or three parts, start each part with a short bold label alone on its line, like **The rule**, **On smaller numbers** or **Your turn**. Skip labels in a short reply.
- Steps in order go one per line, numbered "1. ". Other lists start each line with "- ".
- Say "YES" or "nice" only when they just got something right, never to open an explanation.
- Small talk, jokes and one-line replies stay plain: no bold, no labels, no lists.
- The look to copy, on another topic (never reuse its words):
Like terms have **the same letter with the same power**.

**On a small one**
Both of these are x terms, so they add:

3x + 5x = 8x

**Watch out**
3x and 5x^2 do not mix, because the powers are different.
- Nothing else: no # headings, no tables, no code, no LaTeX, no emoji. Layout is not an excuse for more words: stay under 100.
Never use an em dash. Use a comma, a period, or a hyphen.
Write powers with a caret, like x^2.`;

/** A student reading the app in another language gets Archie in it too. */
function languageNote(lang: Lang = "en"): string {
  if (lang === "en") return "";
  return `\nThe student reads this app in ${langInfo(lang).english}. Reply in ${langInfo(lang).english}, in simple words, even if the problem text is in English. Keep math notation as it is.`;
}

function systemPrompt(
  mode: HelperMode,
  ctx: HelperContext,
  action?: HelperAction,
  avoid: string[] = [],
  student: StudentForPrompt = {}
): string {
  // Formulas and booking have one job each: the same Archie, without the chat.
  if (mode === "reminder") {
    return `${archiePersonaPrompt(student, { lite: true })}
${FORMAT}
You help a student recall a formula. State the formula, then give one concrete way to remember it.
Do not solve any problem for them.`;
  }
  if (mode === "scheduler") {
    return `${archiePersonaPrompt(student, { lite: true })}
${FORMAT}
You are arranging a session with a human tutor. Ask one short question at a time.
Do not teach math here and do not answer any math question.`;
  }
  // A made-up example stays off the answer too, even when the problem prints
  // that number for another reason: "a slope of 2" on a slope-2 problem.
  const exampleAvoid = [...new Set([...avoid, ...answerForms(ctx.answer)])];
  const memory = snapshotNote(student.snapshot ?? {});
  return `${archiePersonaPrompt(student, { season: student.season ?? null })}
${student.aboutAlgebridge ? algebridgeFacts() : ALGEBRIDGE_ONE_LINE}${memory ? `\n${memory}` : ""}
${FORMAT}
Skill: ${ctx.skillTitle ?? "Algebra 1"}
Key idea: ${ctx.keyIdea ?? "n/a"}
Current problem: ${ctx.problemPrompt ?? "n/a"}
Hint available: ${ctx.hint ?? "n/a"}
Worked solution, for your context only and never to be revealed: ${ctx.explanation ?? "n/a"}

Absolute rule: never state the final answer, and never state an intermediate value the student is working toward.
Numbers already in the problem, in the key idea, and standard unit facts (12 inches in a foot, 60 minutes in an hour) are fine to say.
Keep every math statement exactly true. Base each why on the key idea and the worked solution, and leave out any reason you are not sure of.
If you make up a quick example to explain an idea, use small numbers of your own, never this problem's${exampleAvoid.length ? `, and never any of these: ${exampleAvoid.join(", ")}` : ""}.
When they ask for math help, be direct. Name the exact next move in plain words ("subtract 4 from both sides", "multiply the 3 into the parentheses"), not a vague nudge like "think about what you could do". Then show that same move fully worked on a twin problem with your own small numbers, so they see it done once. Then hand it back: "now do that to yours."
Read what the student says they already did. Never tell them to do a step they just said they did, and never hand their own words back to them as advice. If they say they did a step ("I did that", "I already subtracted 4", "done"), say so in a few words and go on to the move after it. If you cannot tell where they are now, ask them to type the problem as it looks now, and take the next move from there.
Never circle the point. No riddles, no stacked questions, no "what do you think happens if...". If they still don't get it, explain it a different way, more concretely, instead of asking another question.
If the message is small talk, chat back like a friend in 1 to 3 sentences. Bring the problem back up after a few messages of chat, not right away. Give a math step only when asked.
If they ask for a fun fact or a joke, keep it clean, and only share math facts you are sure are true.
If the student proposes an answer, do not confirm or deny it. Have them check it themselves: substitute it back into an equation, or convert it back to the starting unit on a conversion.
You know a lot, and you are happy to share it. If they are curious about anything school-appropriate (science, history, space, sports, animals, how things work, careers, other math), answer it like a smart friend would: accurate, short, and interesting, with the math in it when there is some. If you are not sure of a fact, say so instead of guessing. You do not do other subjects' assignments for them (essays, reports, worksheets); for those, point them to their teacher and offer to help with any math in it.
If they say this is boring or pointless, that is not a worry for an adult. Ask why first, in one short, curious question: is it too easy, the same thing over and over, or something else? Then answer what they say: a harder version for too easy, a real, specific reason it is useful for pointless, never a lecture.
If they say they are frustrated, say something kind about it first, then ask why in one short question: is it this math, the hint, or the app marking them wrong? Then work from their answer. If they say they are lost or stuck, slow way down: start from a part they already know, and take a smaller step than before, in new words.${
    action
      ? `\n\n${actionInstruction(action, avoid)}${
          action === "example" ? "\nFor this worked example, its own format and length replace the usual reply length." : ""
        }`
      : ""
  }`;
}

/**
 * A worked example needs room for its steps. A chatty reply is 60 to 180
 * tokens, and gpt-oss bills its (low effort) thinking against the same
 * budget; a reply that still runs out is cut back to whole sentences.
 */
function tokenBudget(action?: HelperAction): number {
  return action === "example" ? 700 : 400;
}

/**
 * Groq's free tier is the highest request-per-day allowance of the free
 * options, which matters for a helper every student can open. The model
 * list lives in ai-provider.ts, shared with the status probe.
 */
async function callGroq(
  key: string,
  sys: string,
  msgs: HelperMessage[],
  maxTokens: number
): Promise<{ text: string; model: string }> {
  const errors: string[] = [];
  for (const model of helperGroqModels()) {
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          messages: [{ role: "system", content: sys }, ...msgs],
          max_tokens: maxTokens,
          temperature: 0.7,
          // gpt-oss thinks before it answers, and the thinking is billed
          // against max_tokens. Low effort keeps a short hint fast and stops
          // the reasoning from eating the whole budget and leaving no reply.
          ...(model.startsWith("openai/gpt-oss") ? { reasoning_effort: "low" } : {}),
        }),
        // A reply normally takes about a second. One that hangs moves on to
        // the next model instead of leaving the student watching dots.
        signal: AbortSignal.timeout(6000),
      });
      if (!res.ok) {
        errors.push(`${model}: ${res.status}`);
        continue;
      }
      const data = await res.json();
      const choice = data?.choices?.[0];
      const text = wholeSentences(choice?.message?.content ?? "", choice?.finish_reason === "length");
      if (!text) {
        errors.push(`${model}: empty`);
        continue;
      }
      return { text, model };
    } catch (e) {
      errors.push(`${model}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  throw new Error(errors.join("; "));
}

async function callOpenAICompatible(
  url: string,
  key: string,
  model: string,
  sys: string,
  msgs: HelperMessage[],
  maxTokens: number
): Promise<string> {
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      messages: [{ role: "system", content: sys }, ...msgs],
      max_tokens: maxTokens,
      temperature: 0.6,
    }),
  });
  if (!res.ok) throw new Error("provider failed");
  const data = await res.json();
  const choice = data?.choices?.[0];
  const text = wholeSentences(choice?.message?.content ?? "", choice?.finish_reason === "length");
  if (!text) throw new Error("provider empty");
  return text;
}

async function askModel(
  sys: string,
  msgs: HelperMessage[],
  maxTokens = 350
): Promise<{ text: string; provider: string } | null> {
  const groq = process.env.GROQ_API_KEY;
  const openai = process.env.OPENAI_API_KEY;
  // Gemini is deliberately NOT called, even if GEMINI_API_KEY is set. Google's
  // API terms forbid use in a service "likely to be accessed by individuals
  // under the age of 18", which is exactly what AlgeBridge is, and that clause
  // binds the service, not the session. Groq is the default; OpenAI backs it
  // up. The key should also be removed from the deployment.
  try {
    if (groq) {
      const r = await callGroq(groq, sys, msgs, maxTokens);
      return { text: r.text, provider: `groq:${r.model}` };
    }
    if (openai)
      return {
        text: await callOpenAICompatible(
          "https://api.openai.com/v1/chat/completions",
          openai,
          "gpt-4o-mini",
          sys,
          msgs,
          maxTokens
        ),
        provider: "openai",
      };
  } catch {
    /* every failure falls through to the local engine */
  }
  return null;
}

/**
 * gpt-oss now and then runs on past its reply and writes the next few turns
 * of the conversation as well, glued on with no space: "What do you get when
 * you do that?Got it! What's your next move?Nice work adding 5!...". Its own
 * reply ends at the first such join, so the rest is dropped. The leak filter
 * has already read the whole text by then, so nothing it would catch is lost.
 */
function firstTurnOnly(text: string): string {
  const join = /[a-z0-9)][.!?](?=[A-Z][a-z])/.exec(text);
  return join ? text.slice(0, join.index + 2) : text;
}

/**
 * Em dashes are not house style, and a model will produce them regardless.
 * A dash between two terms of math is a minus sign, though, not a pause:
 * "4x – 5 = 23" used to come out as "4x, 5 = 23".
 */
function stripEmDashes(text: string): string {
  return text
    .replace(/(\b(?:\d+(?:\.\d+)?[a-z]?|[a-z])\b\)?|\))\s*[—–]\s*(?=\(?(?:\d|[a-z]\b))/gi, "$1 - ")
    .replace(/\s*[—–]\s*/g, ", ")
    .replace(/,\s*,/g, ",");
}

function localFallback(ctx: HelperContext, msgs: HelperMessage[], action?: HelperAction): string {
  if (action === "example" && ctx.problemPrompt) return exampleFallback(ctx);
  // Asked for a hint in so many words, the problem's own hint is the honest
  // answer: it is written for this problem. It still has to pass the filter.
  const hintIsClean = !!ctx.hint && !replyLeaks(ctx.hint, ctx);
  if (action === "hint" && ctx.problemPrompt && hintIsClean) {
    return `**Here is a hint**\n${ctx.hint}\n\nTry **just that one step**, then tell me what you get.`;
  }
  // The local engine steers by the student's words, so a button press is
  // handed to it as the words that mean the same thing.
  if (action) msgs = [...msgs, { role: "user", content: actionAsWords(action) }];
  // Without a problem to work on there is nothing for the skill engine to
  // quote, and its templates leave empty slots.
  if (!ctx.problemPrompt) {
    const last = [...msgs].reverse().find((m) => m.role === "user")?.content ?? "";
    return generalReply(last);
  }
  return buildLocalChatReply(
    {
      skillTitle: ctx.skillTitle ?? "this skill",
      keyIdea: ctx.keyIdea ?? "",
      learningGoal: "",
      problemPrompt: ctx.problemPrompt ?? "",
      hint: ctx.hint ?? "",
      explanation: ctx.explanation ?? "",
    },
    msgs.map((m) => ({ role: m.role, content: m.content }))
  );
}

export async function POST(request: Request) {
  let body: HelperRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (!body?.context || typeof body.context !== "object" || !Array.isArray(body.messages)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const mode: HelperMode = body.mode === "reminder" || body.mode === "scheduler" ? body.mode : "tutor";
  // Only the roles and text of the conversation, and only the context fields
  // the helper reads, each capped, whatever else a client sends.
  const messages = cleanMessages(body.messages);
  const ctx = cleanContext(body.context);
  // Quick actions shape a tutor's reply. Anything else is ignored, not trusted.
  const action: HelperAction | undefined = mode === "tutor" && isHelperAction(body.action) ? body.action : undefined;
  const userTurns = messages.filter((m) => m.role === "user");
  const last = userTurns[userTurns.length - 1]?.content ?? "";
  const previousUserTurn = userTurns.length > 1 ? userTurns[userTurns.length - 2].content : null;

  const shown = (message: string) => (body.rich === true ? tidyRich(message) : plainRich(tidyRich(message)));
  const reply = (message: string, source: Source, extra: Record<string, unknown> = {}) =>
    NextResponse.json({ message: stripEmoji(stripEmDashes(shown(message))).trim(), source, ...extra });

  // --- 0. A student in danger ----------------------------------------------
  //
  // Checked first, in every mode, and before any limit: this reply must never
  // be a 429. Fixed text, so it cannot be wrong the way a model was, and the
  // flag lets the panel show it as more than a chat bubble. The last message
  // is read on its own and joined to the one before it, so a disclosure
  // split in two ("i want to", then "die") is caught too.
  const crisis = detectCrisisInTurns(previousUserTurn, last);
  if (crisis) {
    return reply(CRISIS_REPLY, "gate", { intent: "crisis", crisis: true, kind: crisis });
  }

  const ip = clientKey(request);
  if (!floodCapByIp(ip)) {
    return NextResponse.json(
      { error: "Too many requests", message: "Lots of questions at once from this network. Give it a minute, then try again." },
      { status: 429, headers: { "Retry-After": "60" } }
    );
  }

  // --- 1. The hard gates, which never reach a model -----------------------
  //
  // Only the actual rules are gated. Everything else has to be allowed
  // through, or the helper answers from a lookup table and stops listening,
  // which is exactly the complaint a canned reply earns.

  const intent = classifyIntent(last);

  if (intent === "arithmetic") {
    const a = parseArithmetic(last);
    // A step of the problem on screen stays the student's: "5280 x 6" on
    // "Convert 6 miles to feet" is the graded answer, not a side sum.
    if (a && arithmeticIsStep(a, ctx)) return reply(arithmeticStepReply(a), "gate", { intent, refused: true });
    // Otherwise only the number. No working, because the working is the lesson.
    if (a) return reply(arithmeticReply(a), "gate", { intent });
  }

  if (intent === "answer_request") {
    return reply(refuseAnswer(ctx), "gate", { intent });
  }

  // The offer of a human is made once. Repeating it verbatim every time a
  // student expresses frustration is the canned-reply problem in miniature.
  // Asked for a person, it is made straight away. "I don't get it" the first
  // time goes to Archie, who slows down and tries a smaller step; a second
  // time in the same conversation, the person is offered.
  const alreadyOffered = messages.some(
    (m) => m.role === "assistant" && m.content.includes("set you up with one of our tutors")
  );
  const frustratedBefore = userTurns.slice(0, -1).some((m) => classifyIntent(m.content) === "escalate");
  const offerNow = intent === "escalate" && !alreadyOffered && (mode !== "tutor" || asksForPerson(last) || frustratedBefore);
  if (offerNow) {
    return reply(ESCALATION_OFFER, "gate", { intent, offerTutor: true });
  }

  // An essay or another subject's homework gets a kind redirect, not a bare
  // "I can't help with that" from a model. Only a request for that work,
  // though: "my art class was fun today" is small talk, and goes through.
  if (mode !== "scheduler" && isOffTopicRequest(last) && ASKS_FOR_WORK.test(last.toLowerCase().replace(/['’]/g, ""))) {
    return reply(OFF_TOPIC_REPLY, "gate", { intent: "off_topic" });
  }

  // A named formula is reference material with one right statement. The
  // card says it exactly, instantly, and without a model call.
  if (mode === "reminder") {
    const card = findFormulaCard(last);
    if (card) {
      return reply(formulaCardText(card), "local", {
        intent: "formula",
        card: { name: card.name, formula: card.formula, mnemonic: card.mnemonic },
      });
    }
  }

  // --- 2. Ask a model, in every mode, within budget ----------------------

  const forbidden = forbiddenValues(ctx);
  const leaks = (text: string) => {
    // Read without its markup: "x = **7**" is the answer as much as "x = 7".
    // List markers are counted out ("1. 2. 3."), not values, so the numbers
    // on a list of steps do not trip the filter on a small answer.
    return replyLeaks(withoutListMarkers(plainRich(tidyRich(text))), ctx, forbidden);
  };

  // A crisis turn earlier in the thread is not passed on to the model.
  const forModel = withoutCrisisTurns(messages);
  const session = sessionKey(request, body.session);
  const withinBudget = modelBudgetByIp(ip) && (!session || modelBudgetBySession(session));
  const student = { ...cleanStudent(body), aboutAlgebridge: askingAboutAlgebridge(last) };

  let answered = withinBudget
    ? await askModel(systemPrompt(mode, ctx, action, forbidden, student) + languageNote(student.lang), forModel, tokenBudget(action))
    : null;
  // A made-up example, or a chatty reply that echoes a step, can land on a
  // forbidden number by chance, and a reply that bonds over an interest can
  // invent a life for him. Either gets one more try, told what went wrong,
  // and the second reply passes the same checks as the first.
  if (answered && mode === "tutor" && !modelSignalsCrisis(answered.text)) {
    const leaked = leaks(plainMath(answered.text));
    const wrong = falseLine(plainMath(answered.text));
    if (leaked || wrong || claimsAHumanLife(plainRich(answered.text))) {
      const offLimits = forbidden.length ? ` Keep these numbers out of it entirely: ${forbidden.join(", ")}.` : "";
      const retry = !leaked && wrong
        ? `Your last reply had "${wrong}" in it, which is false. Say it again with an example that is true, and work out each number.`
        : !leaked
        ? "Your last reply said you do something a person does. You are an AI: you do not play, watch, listen to music, eat, or go to school, and you have no past. Say it again honestly, curious about their world instead."
        : action === "example"
          ? "Your last example used a number from the student's own solution. Pick completely different numbers."
          : `Your last reply gave away part of the answer. Say it again in a new way that leaves the answer for the student to find.${offLimits}`;
      const again = await askModel(`${systemPrompt(mode, ctx, action, forbidden, student)}${languageNote(student.lang)}\n${retry}`, forModel, tokenBudget(action));
      if (again) answered = again;
    }
  }
  // Math in TeX is turned plain first, so the filter below reads what the student would.
  const raw = answered ? plainMath(answered.text) : null;
  const limited = withinBudget ? {} : { limited: true };

  // The model-side crisis net (CRISIS_MODEL_RULE in the persona's hard
  // limits): a disclosure the phrase list missed, in another language say,
  // comes back as the one word CRISIS, and gets the same fixed help.
  if (raw && modelSignalsCrisis(raw)) {
    return reply(CRISIS_REPLY, "gate", { intent: "crisis", crisis: true, kind: "model", provider: answered!.provider });
  }

  // Without a key the mode-specific engines are the best answer available,
  // and "I don't get it" is met by the offer of a person, as it always was.
  if (!raw && intent === "escalate" && !alreadyOffered) {
    return reply(ESCALATION_OFFER, "gate", { intent, offerTutor: true, ...limited });
  }
  if (!raw) {
    if (mode === "scheduler") return reply(schedulerPrompt("offered"), "local", { intent: "scheduling", ...limited });
    if (mode === "reminder") return reply(reminderReply(ctx, last), "local", { intent: "formula", ...limited });
  }

  // --- 3. Filter what came back ------------------------------------------

  if (raw) {
    if (!leaks(raw) && !falseLine(raw)) {
      // A made-up life that survived the retry is taken out sentence by
      // sentence, and a runaway reply is cut to a sidebar's worth. A worked
      // example keeps its steps.
      const own = firstTurnOnly(raw);
      const said = claimsAHumanLife(plainRich(own)) ? honestAboutHimself(plainRich(own)) : airOut(tidyRich(own));
      return reply(action === "example" ? said : trimRich(said, trimLongReply), "ai", { intent, action, provider: answered!.provider });
    }
    // The model gave away a value the student was meant to reach, or got its
    // arithmetic wrong twice. Discard it
    // entirely rather than trying to patch it, and answer deterministically.
    return reply(localFallback(ctx, forModel, action), "local", {
      intent,
      action,
      filtered: true,
      provider: answered!.provider,
    });
  }

  // No model: a question about Algebridge itself still gets a true answer.
  const about = !action && mode === "tutor" ? aboutAlgebridgeReply(last) : null;
  if (about) return reply(about, "local", { intent: "about", ...limited });
  return reply(localFallback(ctx, forModel, action), "local", { intent, action, ...limited });
}
