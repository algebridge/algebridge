"use client";

import { useEffect, useMemo, useState } from "react";
import type { InterestTopic } from "@/lib/interests";
import { canPersonalize, type PersonalizableProblem } from "@/lib/personalize";
import { shapeOf, type StoredTemplate } from "@/lib/story-lookup";

const NONE: Record<string, StoredTemplate[]> = {};

/**
 * The shipped story templates for a set of problems, fetched once per set of
 * shapes and interests (/api/problems/stories). With them, the browser fills
 * stories itself through libraryStory(), so a problem the library covers is
 * a story from the moment it is on screen, with no AI call.
 *
 * `ready` turns true once the answer is in (or the request failed, or there
 * is nothing to ask), so a caller can hold the AI back until the library has
 * had its turn.
 */
export function useLibraryTemplates(
  problems: Pick<PersonalizableProblem, "id" | "type" | "prompt">[],
  topics: InterestTopic[]
): { ready: boolean; lookup: (key: string) => StoredTemplate[] | undefined; templates: Record<string, StoredTemplate[]> } {
  const signatures = useMemo(() => {
    const set = new Set<string>();
    for (const p of problems) if (canPersonalize(p as PersonalizableProblem)) set.add(shapeOf(p).signature);
    return [...set].sort();
  }, [problems]);
  const request = useMemo(
    () => (signatures.length && topics.length ? JSON.stringify({ signatures: signatures.slice(0, 80), topics }) : ""),
    [signatures, topics]
  );
  const [state, setState] = useState<{ request: string; templates: Record<string, StoredTemplate[]> }>({ request: "", templates: NONE });

  useEffect(() => {
    if (!request) return;
    let live = true;
    fetch("/api/problems/stories", { method: "POST", headers: { "Content-Type": "application/json" }, body: request })
      .then((r) => (r.ok ? r.json() : { templates: {} }))
      .then((data: { templates?: Record<string, StoredTemplate[]> }) => {
        if (live) setState({ request, templates: data.templates && typeof data.templates === "object" ? data.templates : NONE });
      })
      .catch(() => {
        if (live) setState({ request, templates: NONE });
      });
    return () => {
      live = false;
    };
  }, [request]);

  const ready = !request || state.request === request;
  const templates = request && state.request === request ? state.templates : NONE;
  const lookup = useMemo(() => (key: string) => templates[key], [templates]);
  return { ready, lookup, templates };
}
