"use client";

import { useEffect, useId, useState } from "react";
import { usePathname } from "next/navigation";
import { isBareRoute } from "@/lib/bare-route";
import { browserLang, languageAsked, LANG_ASKED_EVENT, LANG_ASKED_KEY, LANGS, isLang, writeLang, type Lang } from "@/lib/lang";

export { languageAsked, LANG_ASKED_EVENT };

/** "Switch to …" in each language itself, so a reader sees an offer they can read. */
const SWITCH_TO: Record<Exclude<Lang, "en">, string> = {
  es: "¿Cambiar a español?",
  zh: "切换到中文？",
  vi: "Chuyển sang tiếng Việt?",
  ar: "التبديل إلى العربية؟",
  ht: "Chanje an kreyòl ayisyen?",
  pt: "Mudar para português?",
  fr: "Passer au français ?",
  hi: "हिन्दी में बदलें?",
  uk: "Перейти на українську?",
  ru: "Перейти на русский?",
};

/**
 * First visit only: a small card in the top right that asks whether to keep
 * English or switch, before anything else asks for attention. The same choice
 * stays in the Display menu ("Aa") afterwards.
 */
export function LanguagePrompt() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [suggest, setSuggest] = useState<Exclude<Lang, "en"> | null>(null);
  const titleId = useId();
  const selectId = useId();

  useEffect(() => {
    if (languageAsked() || window.top !== window.self) return;
    setSuggest(browserLang(navigator.languages?.length ? navigator.languages : [navigator.language]));
    setOpen(true);
  }, []);

  // The Pi Games page has no "Aa" menu, and the card would sit on its title.
  if (!open || isBareRoute(pathname) || pathname === "/competition") return null;

  const answer = (lang: Lang) => {
    writeLang(lang);
    try {
      localStorage.setItem(LANG_ASKED_KEY, "1");
    } catch {
      /* storage blocked: the card shows again next visit */
    }
    setOpen(false);
    window.dispatchEvent(new Event(LANG_ASKED_EVENT));
  };

  const suggestInfo = suggest ? LANGS.find((l) => l.id === suggest) : null;

  return (
    <section
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      className="lang-prompt animate-pop-in fixed right-3 top-[4.25rem] z-40 w-[min(20rem,calc(100vw-1.5rem))] rounded-2xl border border-slate-200 bg-surface p-4 shadow-raised sm:right-5"
    >
      <p id={titleId} className="text-sm font-semibold text-slate-900">
        Keep English?
      </p>
      {suggestInfo ? (
        <p className="mt-0.5 text-sm text-slate-600" lang={suggestInfo.id} dir={suggestInfo.rtl ? "rtl" : undefined}>
          {SWITCH_TO[suggestInfo.id as Exclude<Lang, "en">]}
        </p>
      ) : (
        <p className="mt-0.5 text-xs text-slate-500">Algebridge also speaks 10 other languages.</p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => answer("en")} className="btn-secondary min-h-10 flex-1 px-3 text-sm">
          Keep English
        </button>
        {suggestInfo && (
          <button
            type="button"
            onClick={() => answer(suggestInfo.id)}
            lang={suggestInfo.id}
            className="btn-primary min-h-10 flex-1 px-3 text-sm"
          >
            {suggestInfo.name}
          </button>
        )}
      </div>

      <label htmlFor={selectId} className="mt-3 block text-xs font-medium text-slate-500">
        Another language
      </label>
      <select
        id={selectId}
        className="field mt-1 min-h-10 w-full text-sm"
        defaultValue=""
        onChange={(e) => {
          const v = e.target.value;
          if (isLang(v)) answer(v);
        }}
      >
        <option value="" disabled>
          Pick a language
        </option>
        {LANGS.map((l) => (
          <option key={l.id} value={l.id} lang={l.id}>
            {l.id === "en" ? l.name : `${l.name} · ${l.english}`}
          </option>
        ))}
      </select>
      <p className="mt-2 text-[11px] text-slate-400">You can change it any time in the Aa menu.</p>
    </section>
  );
}
