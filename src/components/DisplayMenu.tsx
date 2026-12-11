"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { useLang, useT } from "@/hooks/useLang";
import { LANGS, type Lang } from "@/lib/lang";
import { DEFAULT_DISPLAY, DISPLAY_EVENT, readDisplay, TEXT_SIZES, THEMES, watchDeviceTheme, writeDisplay, type DisplaySettings } from "@/lib/display";

/** The display settings saved on this device, kept current across the page. */
export function useDisplaySettings(): [DisplaySettings, (change: Partial<DisplaySettings>) => void] {
  const [settings, setSettings] = useState<DisplaySettings>(DEFAULT_DISPLAY);
  useEffect(() => {
    setSettings(readDisplay());
    const onChange = (e: Event) => setSettings((e as CustomEvent<DisplaySettings>).detail ?? readDisplay());
    window.addEventListener(DISPLAY_EVENT, onChange);
    const unwatch = watchDeviceTheme();
    return () => {
      window.removeEventListener(DISPLAY_EVENT, onChange);
      unwatch();
    };
  }, []);
  return [settings, (change) => setSettings(writeDisplay(change))];
}

/** The letter each size button shows, growing with the size it sets. */
const SAMPLE = ["text-[15px]", "text-[19px]", "text-[23px]"];

/**
 * The controls: text size as three buttons, motion as a switch. Used inside
 * the header's Display menu, in the phone menu, and on the account page.
 */
export function DisplayControls() {
  const [settings, set] = useDisplaySettings();
  const sizeId = useId();
  const motionId = useId();
  const themeId = useId();
  const motionHintId = useId();
  const langId = useId();
  const langHintId = useId();
  const [lang, setLang] = useLang();
  const t = useT();
  const reduce = settings.motion === "reduce";
  return (
    <div className="space-y-4">
      <div>
        <p id={langId} className="text-sm font-semibold text-slate-900">
          {t("Language")}
        </p>
        {/* A list of eleven reads better as a menu than as buttons. Each
            name is written in its own language, the way a reader looks for it. */}
        <select
          aria-labelledby={langId}
          aria-describedby={lang !== "en" ? langHintId : undefined}
          value={lang}
          onChange={(e) => setLang(e.target.value as Lang)}
          className="field mt-2 min-h-11 w-full"
        >
          {LANGS.map((l) => (
            <option key={l.id} value={l.id} lang={l.id}>
              {l.id === "en" ? l.name : `${l.name} (${l.english})`}
            </option>
          ))}
        </select>
        {lang !== "en" && (
          <p id={langHintId} className="mt-1.5 text-xs text-slate-500">
            {t("Problems are translated with every number kept exactly as written.")}
          </p>
        )}
      </div>

      <div>
        <p id={themeId} className="text-sm font-semibold text-slate-900">
          {t("Theme")}
        </p>
        <div role="group" aria-labelledby={themeId} className="mt-2 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
          {THEMES.map((th) => {
            const on = settings.theme === th.id;
            return (
              <button
                key={th.id}
                type="button"
                aria-pressed={on}
                title={th.hint}
                onClick={() => set({ theme: th.id })}
                className={`flex min-h-11 flex-col items-center justify-center gap-1 rounded-lg px-1 py-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bridge-500 ${
                  on ? "bg-surface text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Icon name={th.id === "light" ? "sun" : th.id === "dark" ? "moon" : "monitor"} size={16} />
                <span className="text-[11px] font-semibold leading-none">{t(th.label)}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p id={sizeId} className="text-sm font-semibold text-slate-900">
          {t("Text size")}
        </p>
        <div role="group" aria-labelledby={sizeId} className="mt-2 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
          {TEXT_SIZES.map((sz, i) => {
            const on = settings.text === sz.id;
            return (
              <button
                key={sz.id}
                type="button"
                aria-pressed={on}
                title={sz.hint}
                onClick={() => set({ text: sz.id })}
                className={`flex min-h-12 flex-col items-center justify-center rounded-lg px-1 py-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bridge-500 ${
                  on ? "bg-surface text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <span aria-hidden className={`font-display leading-none ${SAMPLE[i]}`}>
                  A
                </span>
                <span className="mt-1 text-[11px] font-semibold leading-none">{t(sz.label)}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <span className="min-w-0">
          <span id={motionId} className="block text-sm font-semibold text-slate-900">
            {t("Reduce motion")}
          </span>
          <span id={motionHintId} className="block text-xs text-slate-500">
            {t("Stops animations, like your device's own setting.")}
          </span>
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={reduce}
          aria-labelledby={motionId}
          aria-describedby={motionHintId}
          onClick={() => set({ motion: reduce ? "auto" : "reduce" })}
          className={`relative h-7 w-12 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bridge-500 focus-visible:ring-offset-2 ${
            reduce ? "bg-bridge-600" : "bg-slate-300"
          }`}
        >
          <span
            aria-hidden
            className={`absolute top-1 flex h-5 w-5 items-center justify-center rounded-full bg-surface shadow transition-[left] ${
              reduce ? "left-6 text-bridge-600" : "left-1 text-transparent"
            }`}
          >
            <Icon name="check" size={12} />
          </span>
        </button>
      </div>

      <p className="text-xs text-slate-500">{t("Saved on this device, with or without an account.")}</p>
    </div>
  );
}

/**
 * The header's Display button: text size and motion in a small panel. A
 * disclosure like the account menu: Escape and a click outside close it,
 * and the keyboard comes back to the button.
 */
export function DisplayMenu({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const t = useT();

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent) {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={wrap} className={`relative ${className}`}>
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={t("Display: theme, text size, motion and language")}
        title={t("Display: theme, text size, motion and language")}
        className={`flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-slate-100 ${
          open ? "bg-slate-100 text-slate-900" : "text-slate-500 hover:text-slate-700"
        }`}
      >
        <Icon name="text-size" size={18} />
      </button>
      {open && (
        <div
          id={panelId}
          role="group"
          aria-label="Display settings"
          className="animate-pop-in absolute right-0 top-full z-50 mt-2 w-72 rounded-xl border border-slate-200 bg-surface p-4 shadow-raised"
        >
          <DisplayControls />
        </div>
      )}
    </div>
  );
}
