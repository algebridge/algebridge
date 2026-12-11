"use client";

import { useCallback, useEffect, useState } from "react";

const SYMBOL_WORDS: Record<string, string> = {
  "×": " times ",
  "÷": " divided by ",
  "≤": " less than or equal to ",
  "≥": " greater than or equal to ",
  "≠": " not equal to ",
  "√": " square root of ",
  "π": " pi ",
  "±": " plus or minus ",
  "∞": " infinity ",
  "°": " degrees ",
};

/** Makes math notation sound natural when read aloud by the browser's TTS voice. */
function cleanForSpeech(text: string): string {
  return text
    .replace(/\*\*/g, "")
    .replace(/[×÷≤≥≠√π±∞°]/g, (ch) => SYMBOL_WORDS[ch] ?? ch)
    .replace(/x²/g, "x squared")
    .replace(/x³/g, "x cubed")
    // "x^(1/3)", "2^(−3)", "10^5", "2^n": every power a problem can show.
    .replace(/\^\(([^()]{1,12})\)/g, " to the power of $1 ")
    .replace(/\^([-−]?\d+(?:[./]\d+)?|[a-z])/g, " to the power of $1 ")
    .replace(/−/g, " minus ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Client-side hook wrapping the browser's built-in text-to-speech (Web Speech API). */
export function useSpeech() {
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  /** `lang` is a BCP 47 tag ("es-US") for a problem shown in another language. */
  const speak = useCallback((text: string, lang?: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || !text) return;
    window.speechSynthesis.cancel();

    const other = lang && !lang.startsWith("en");
    // The symbol words above are English; another language's voice reads the symbols itself.
    const utterance = new SpeechSynthesisUtterance(other ? text.replace(/\*\*/g, "").replace(/\s+/g, " ").trim() : cleanForSpeech(text));
    if (other) utterance.lang = lang;
    utterance.rate = 0.95;
    utterance.pitch = 1.05;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }, []);

  const stop = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }, []);

  return { speak, stop, speaking, supported };
}
