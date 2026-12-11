"use client";

import { useEffect, useMemo, useState } from "react";
import type { Lang } from "@/lib/lang";

/**
 * Problem text in the student's language. Returns the English at once and
 * swaps in the translation when it arrives (api/translate), so the problem
 * never waits on a model. Anything the server could not translate safely
 * stays English. Translations are kept in this browser, so a problem seen
 * before, or seen again in review, comes back instantly.
 */

const STORE_KEY = "ab-translations";
const STORE_MAX = 600;

type Store = Record<string, string>;

function hash(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36) + s.length.toString(36);
}

function readStore(): Store {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY) || "{}") as Store;
  } catch {
    return {};
  }
}

function saveStore(add: Store): void {
  try {
    const all = { ...readStore(), ...add };
    const keys = Object.keys(all);
    // Oldest first out: insertion order is kept by a parsed object for string keys.
    for (const k of keys.slice(0, Math.max(0, keys.length - STORE_MAX))) delete all[k];
    localStorage.setItem(STORE_KEY, JSON.stringify(all));
  } catch {
    /* storage full or blocked: this page view still has the translation */
  }
}

export type TranslateStatus = "off" | "loading" | "done" | "failed";

export function useTranslated(texts: (string | undefined)[], lang: Lang): { texts: string[]; status: TranslateStatus } {
  const source = useMemo(() => texts.map((t) => t ?? ""), [texts.join("\u0001")]); // eslint-disable-line react-hooks/exhaustive-deps
  const [got, setGot] = useState<{ key: string; texts: string[]; status: TranslateStatus } | null>(null);
  const key = `${lang}\u0001${source.join("\u0001")}`;

  useEffect(() => {
    if (lang === "en" || source.every((t) => !t.trim())) return;
    const store = readStore();
    const ids = source.map((t) => `${lang}:${hash(t)}`);
    const known = source.map((t, i) => (t.trim() ? store[ids[i]] : t));
    if (known.every((t) => t !== undefined)) {
      setGot({ key, texts: known as string[], status: "done" });
      return;
    }
    let live = true;
    setGot({ key, texts: source.map((t, i) => known[i] ?? t), status: "loading" });
    fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lang, texts: source.map((t, i) => (known[i] === undefined ? t : "")) }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { texts?: (string | null)[] } | null) => {
        if (!live) return;
        const back = data?.texts ?? [];
        const add: Store = {};
        const merged = source.map((t, i) => {
          if (known[i] !== undefined) return known[i] as string;
          const tr = back[i];
          if (typeof tr === "string" && tr) {
            add[ids[i]] = tr;
            return tr;
          }
          return t;
        });
        saveStore(add);
        const complete = source.every((t, i) => !t.trim() || known[i] !== undefined || typeof back[i] === "string");
        setGot({ key, texts: merged, status: complete ? "done" : "failed" });
      })
      .catch(() => live && setGot({ key, texts: source, status: "failed" }));
    return () => {
      live = false;
    };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  if (lang === "en") return { texts: source, status: "off" };
  if (got?.key === key) return { texts: got.texts, status: got.status };
  return { texts: source, status: "loading" };
}
