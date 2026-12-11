"use client";

import { useCallback, useEffect, useState } from "react";
import { LANG_EVENT, readLang, writeLang, type Lang } from "@/lib/lang";
import { translateString } from "@/lib/lang-strings";

/** The language chosen on this device, kept current across the page. */
export function useLang(): [Lang, (lang: Lang) => void] {
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => {
    setLang(readLang());
    const onChange = (e: Event) => setLang((e as CustomEvent<Lang>).detail ?? readLang());
    window.addEventListener(LANG_EVENT, onChange);
    return () => window.removeEventListener(LANG_EVENT, onChange);
  }, []);
  return [lang, (next) => setLang(writeLang(next))];
}

/**
 * t("Check answer") in the chosen language, or the English when there is no
 * entry. `vars` fills {name} slots: t("{n} today", { n: 3 }).
 */
export function useT(): (english: string, vars?: Record<string, string | number>) => string {
  const [lang] = useLang();
  return useCallback((english: string, vars?: Record<string, string | number>) => translateString(lang, english, vars), [lang]);
}
