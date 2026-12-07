import { NextResponse } from "next/server";
import { clientKey, makeRateLimiter } from "@/lib/ai-provider";
import { sanitizeTopics } from "@/lib/interests";
import { libraryKeysFor } from "@/lib/story-lookup";
import { getTemplates, type StoredTemplate } from "@/lib/story-store";

/**
 * The stored story templates for a session's problems, in one request, so
 * the browser fills every story itself the moment they arrive (see
 * src/lib/story-lookup.ts). No AI call is ever made here.
 *
 * The client sends problem shapes ("Solve for x: {1}x + {2} = {3}"), never
 * numbers or answers. Shapes are only used as lookup keys, and every filled
 * story is checked in the browser against the problem's own numbers and math
 * before it is shown, so a made-up shape can only miss.
 */

// One request per practice visit; this only stops a runaway script.
const allow = makeRateLimiter(3000, 10 * 60 * 1000);

const MAX_SHAPES = 80;

export async function POST(request: Request) {
  let body: { signatures?: unknown; topics?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const signatures = Array.isArray(body.signatures)
    ? [...new Set(body.signatures.filter((s): s is string => typeof s === "string" && s.length > 0 && s.length <= 300))].slice(0, MAX_SHAPES)
    : [];
  const topics = sanitizeTopics(body.topics);
  if (!signatures.length || !topics.length) return NextResponse.json({ templates: {} });
  if (!allow(clientKey(request))) return NextResponse.json({ templates: {} });

  const found = await getTemplates(libraryKeysFor(signatures, topics));
  const templates: Record<string, StoredTemplate[]> = {};
  for (const [k, v] of found) if (v.length) templates[k] = v.map((t) => ({ template: t.template, topic: t.topic }));
  return NextResponse.json({ templates });
}
