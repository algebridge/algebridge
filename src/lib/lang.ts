/**
 * The language the app speaks on this device. English is the source: every
 * string in the code is written in English, and the dictionaries in
 * lang-strings.ts map that English to each other language. A string with no
 * entry stays English, so a page nobody has translated yet still works.
 *
 * Problem text is different: there are thousands of generated problems, so
 * they are translated on demand (api/translate) with every number and every
 * piece of math locked, and kept in this browser afterwards (useTranslated).
 *
 * Saved like the display settings (lib/display.ts): localStorage, with a
 * script in <head> putting lang="…" on <html> before the first paint, so a
 * screen reader and the browser's own translate offer read the right language.
 */

export type Lang = "en" | "es" | "zh" | "vi" | "ar" | "ht" | "pt" | "fr" | "hi" | "uk" | "ru";

export interface LangInfo {
  id: Lang;
  /** The language's name in itself, which is how a reader looks for it. */
  name: string;
  /** Its name in English, for a teacher reading the list. */
  english: string;
  /** BCP 47 tag for <html lang> and the speech voice. */
  tag: string;
  /** Written right to left: the problem text is set that way, the page layout stays. */
  rtl?: boolean;
}

export const LANGS: LangInfo[] = [
  { id: "en", name: "English", english: "English", tag: "en-US" },
  // The largest English-learner groups in US schools first, then the rest.
  { id: "es", name: "Español", english: "Spanish", tag: "es-US" },
  { id: "zh", name: "中文", english: "Chinese (Simplified)", tag: "zh-CN" },
  { id: "vi", name: "Tiếng Việt", english: "Vietnamese", tag: "vi-VN" },
  { id: "ar", name: "العربية", english: "Arabic", tag: "ar", rtl: true },
  { id: "ht", name: "Kreyòl ayisyen", english: "Haitian Creole", tag: "ht-HT" },
  { id: "pt", name: "Português", english: "Portuguese", tag: "pt-BR" },
  { id: "fr", name: "Français", english: "French", tag: "fr-FR" },
  { id: "hi", name: "हिन्दी", english: "Hindi", tag: "hi-IN" },
  { id: "uk", name: "Українська", english: "Ukrainian", tag: "uk-UA" },
  { id: "ru", name: "Русский", english: "Russian", tag: "ru-RU" },
];

export const LANG_KEY = "ab-lang";
/** Fired on window after a change, with the new language as `detail`. */
export const LANG_EVENT = "ab-lang-changed";

export function isLang(v: unknown): v is Lang {
  return LANGS.some((l) => l.id === v);
}

export function langInfo(lang: Lang): LangInfo {
  return LANGS.find((l) => l.id === lang) ?? LANGS[0];
}

export function readLang(): Lang {
  if (typeof window === "undefined") return "en";
  try {
    const v = localStorage.getItem(LANG_KEY);
    return isLang(v) ? v : "en";
  } catch {
    return "en";
  }
}

export function applyLang(lang: Lang): void {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("lang", langInfo(lang).tag.slice(0, 2));
}

/** Saves a change, applies it at once, and tells the page. */
export function writeLang(lang: Lang): Lang {
  try {
    if (lang === "en") localStorage.removeItem(LANG_KEY);
    else localStorage.setItem(LANG_KEY, lang);
  } catch {
    /* storage blocked: the choice holds for this page view */
  }
  applyLang(lang);
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(LANG_EVENT, { detail: lang }));
  return lang;
}

/** Inline in <head>: sets <html lang> from the saved choice before React runs. */
export function langBootScript(): string {
  const ids = JSON.stringify(LANGS.map((l) => l.id));
  return `(function(){try{var v=localStorage.getItem(${JSON.stringify(LANG_KEY)});if(${ids}.indexOf(v)>0)document.documentElement.setAttribute("lang",v)}catch(e){}})();`;
}

/** Set once a visitor answers the first-visit language card (components/LanguagePrompt). */
export const LANG_ASKED_KEY = "ab-lang-asked";
/** Fired on window when they answer; the welcome tour waits for it. */
export const LANG_ASKED_EVENT = "ab-lang-asked";

/** True once the visitor answered the card or picked a language some other way. */
export function languageAsked(): boolean {
  try {
    return Boolean(localStorage.getItem(LANG_ASKED_KEY) || localStorage.getItem(LANG_KEY));
  } catch {
    return true;
  }
}

/** The first browser language the app speaks, other than English, or null when English comes first. */
export function browserLang(languages: readonly string[]): Exclude<Lang, "en"> | null {
  for (const tag of languages) {
    const base = tag.toLowerCase().split("-")[0];
    if (base === "en") return null;
    if (isLang(base)) return base as Exclude<Lang, "en">;
  }
  return null;
}
