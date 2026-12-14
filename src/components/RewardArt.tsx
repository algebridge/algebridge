/**
 * Flat two-tone pictures for class rewards, in the house style (no outlines,
 * a darker shade for the underside). Each sits on its own pale tile so it
 * reads the same in light and dark mode. Decorative: the reward's name is
 * always written next to it, so screen readers skip the picture.
 */

import type { ReactElement } from "react";
import type { RewardArtId } from "@/lib/class-rewards";

const TILE: Record<RewardArtId, string> = {
  music: "#EDE9FE",
  helper: "#FEF3C7",
  seat: "#DBEAFE",
  game: "#FCE7F3",
  homework: "#FEF9C3",
  swap: "#E0F2FE",
  board: "#DCFCE7",
  chair: "#FEE2E2",
  note: "#FCE7F3",
  cap: "#E0E7FF",
  break: "#CCFBF1",
  snack: "#FEF3C7",
  pair: "#E0F2FE",
  calendar: "#FEE2E2",
  desk: "#F5F5F4",
  teach: "#DCFCE7",
  gift: "#FCE7F3",
};

const ART: Record<RewardArtId, ReactElement> = {
  music: (
    <>
      <path d="M14 36 a18 18 0 0 1 36 0" fill="none" stroke="#7C3AED" strokeWidth="5" strokeLinecap="round" />
      <rect x="9" y="33" width="11" height="17" rx="5" fill="#8B5CF6" />
      <rect x="44" y="33" width="11" height="17" rx="5" fill="#8B5CF6" />
      <rect x="9" y="42" width="11" height="8" rx="4" fill="#6D28D9" />
      <rect x="44" y="42" width="11" height="8" rx="4" fill="#6D28D9" />
      <circle cx="31" cy="44" r="4.5" fill="#F472B6" />
      <rect x="34" y="28" width="3" height="16" rx="1.5" fill="#F472B6" />
      <path d="M35 28 q6 1 7 6 q-3-2-7-2z" fill="#EC4899" />
    </>
  ),
  helper: (
    <>
      <path d="M24 38 l-6 18 7-4 4 7 4-15z" fill="#2563EB" />
      <path d="M40 38 l6 18 -7-4 -4 7 -4-15z" fill="#1D4ED8" />
      <circle cx="32" cy="28" r="17" fill="#F59E0B" />
      <circle cx="32" cy="28" r="12.5" fill="#FBBF24" />
      <path d="M32 18.5 l2.9 6 6.6.9 -4.8 4.6 1.2 6.5 -5.9-3.2 -5.9 3.2 1.2-6.5 -4.8-4.6 6.6-.9z" fill="#FFFBEB" />
    </>
  ),
  seat: (
    <>
      <rect x="20" y="12" width="26" height="16" rx="4" fill="#3B82F6" />
      <rect x="20" y="23" width="26" height="5" rx="2.5" fill="#2563EB" />
      <rect x="22" y="27" width="4" height="12" fill="#64748B" />
      <rect x="40" y="27" width="4" height="12" fill="#64748B" />
      <rect x="16" y="36" width="34" height="7" rx="3" fill="#3B82F6" />
      <rect x="16" y="40" width="34" height="3" rx="1.5" fill="#1D4ED8" />
      <rect x="19" y="43" width="4" height="13" rx="2" fill="#475569" />
      <rect x="43" y="43" width="4" height="13" rx="2" fill="#475569" />
    </>
  ),
  game: (
    <>
      <rect x="10" y="22" width="26" height="26" rx="6" fill="#F472B6" transform="rotate(-12 23 35)" />
      <g transform="rotate(-12 23 35)" fill="#FFF">
        <circle cx="17" cy="29" r="2.6" />
        <circle cx="23" cy="35" r="2.6" />
        <circle cx="29" cy="41" r="2.6" />
      </g>
      <rect x="30" y="16" width="24" height="24" rx="6" fill="#3B82F6" transform="rotate(10 42 28)" />
      <g transform="rotate(10 42 28)" fill="#FFF">
        <circle cx="36" cy="22" r="2.4" />
        <circle cx="48" cy="22" r="2.4" />
        <circle cx="36" cy="34" r="2.4" />
        <circle cx="48" cy="34" r="2.4" />
      </g>
      <rect x="12" y="52" width="40" height="4" rx="2" fill="#E2B6CF" />
    </>
  ),
  homework: (
    <>
      <path d="M8 22 h48 v6 a4 4 0 0 0 0 8 v6 h-48 v-6 a4 4 0 0 0 0-8z" fill="#FBBF24" />
      <path d="M8 38 h48 v4 h-48z" fill="#F59E0B" />
      <rect x="40" y="22" width="2" height="20" fill="#F59E0B" />
      <path d="M24 25 l2.4 5 5.4.7 -3.9 3.8 1 5.3 -4.9-2.6 -4.9 2.6 1-5.3 -3.9-3.8 5.4-.7z" fill="#FFFBEB" />
      <rect x="45" y="27" width="6" height="2.5" rx="1.25" fill="#B45309" />
      <rect x="45" y="32" width="6" height="2.5" rx="1.25" fill="#B45309" />
    </>
  ),
  swap: (
    <>
      <rect x="10" y="14" width="22" height="28" rx="3" fill="#FFFFFF" />
      <rect x="14" y="20" width="14" height="2.5" rx="1.25" fill="#93C5FD" />
      <rect x="14" y="26" width="10" height="2.5" rx="1.25" fill="#93C5FD" />
      <rect x="32" y="24" width="22" height="28" rx="3" fill="#0EA5E9" />
      <rect x="36" y="30" width="14" height="2.5" rx="1.25" fill="#E0F2FE" />
      <rect x="36" y="36" width="10" height="2.5" rx="1.25" fill="#E0F2FE" />
      <path d="M38 12 a12 12 0 0 1 12 8" fill="none" stroke="#0284C7" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M46 19 l5 2 1-5.5z" fill="#0284C7" />
      <path d="M26 54 a12 12 0 0 1 -12-8" fill="none" stroke="#0284C7" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M18 47 l-5-2 -1 5.5z" fill="#0284C7" />
    </>
  ),
  board: (
    <>
      <rect x="8" y="12" width="48" height="34" rx="3" fill="#92400E" />
      <rect x="11" y="15" width="42" height="28" rx="2" fill="#15803D" />
      <path d="M16 30 q5-8 10 0 t10 0" fill="none" stroke="#DCFCE7" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="40" y="22" width="8" height="2.5" rx="1.25" fill="#DCFCE7" />
      <rect x="42.75" y="19.25" width="2.5" height="8" rx="1.25" fill="#DCFCE7" />
      <rect x="8" y="45" width="48" height="4" rx="2" fill="#78350F" />
      <rect x="40" y="42" width="9" height="3.5" rx="1.5" fill="#FFFFFF" />
      <rect x="22" y="49" width="4" height="9" fill="#78350F" />
      <rect x="38" y="49" width="4" height="9" fill="#78350F" />
    </>
  ),
  chair: (
    <>
      <rect x="16" y="14" width="32" height="26" rx="10" fill="#F87171" />
      <rect x="10" y="28" width="11" height="20" rx="5" fill="#EF4444" />
      <rect x="43" y="28" width="11" height="20" rx="5" fill="#EF4444" />
      <rect x="18" y="34" width="28" height="12" rx="5" fill="#FCA5A5" />
      <rect x="12" y="44" width="40" height="6" rx="3" fill="#DC2626" />
      <rect x="15" y="50" width="4" height="6" rx="2" fill="#7F1D1D" />
      <rect x="45" y="50" width="4" height="6" rx="2" fill="#7F1D1D" />
    </>
  ),
  note: (
    <>
      <rect x="8" y="18" width="48" height="32" rx="4" fill="#FFFFFF" />
      <path d="M8 22 l24 16 24-16 v-1 a3 3 0 0 0 -3-3 h-42 a3 3 0 0 0 -3 3z" fill="#F9A8D4" />
      <path d="M8 50 l18-14 M56 50 l-18-14" stroke="#FBCFE8" strokeWidth="2" />
      <path d="M32 34 c-6-5-10-9-6-13 2.5-2.5 5 -1 6 1 1-2 3.5-3.5 6-1 4 4 0 8-6 13z" fill="#EC4899" />
    </>
  ),
  cap: (
    <>
      <path d="M12 38 a20 20 0 0 1 40 0z" fill="#6366F1" />
      <path d="M32 18 v20" stroke="#4F46E5" strokeWidth="2" />
      <circle cx="32" cy="18" r="2.5" fill="#4338CA" />
      <path d="M12 38 h28 q14 0 16 6 h-44z" fill="#4338CA" />
      <rect x="12" y="36" width="40" height="3" fill="#818CF8" />
    </>
  ),
  break: (
    <>
      <rect x="28" y="8" width="8" height="5" rx="2" fill="#0F766E" />
      <circle cx="32" cy="36" r="20" fill="#14B8A6" />
      <circle cx="32" cy="36" r="15" fill="#F0FDFA" />
      <path d="M34 24 l-8 14 h6 l-3 10 9-15 h-6z" fill="#F59E0B" />
      <rect x="47" y="15" width="5" height="7" rx="2" fill="#0F766E" transform="rotate(40 49.5 18.5)" />
    </>
  ),
  desk: (
    <>
      <rect x="6" y="30" width="52" height="7" rx="2" fill="#B45309" />
      <rect x="6" y="34" width="52" height="3" fill="#92400E" />
      <rect x="9" y="37" width="18" height="19" rx="2" fill="#D97706" />
      <rect x="12" y="42" width="12" height="2.5" rx="1.25" fill="#92400E" />
      <rect x="12" y="49" width="12" height="2.5" rx="1.25" fill="#92400E" />
      <rect x="51" y="37" width="4" height="19" fill="#92400E" />
      <circle cx="44" cy="23" r="6.5" fill="#EF4444" />
      <rect x="43" y="13" width="2" height="5" rx="1" fill="#78350F" />
      <path d="M44 15 q5-3 7 1 q-4 1-7-1z" fill="#22C55E" />
      <rect x="18" y="22" width="16" height="8" rx="1" fill="#3B82F6" />
      <rect x="18" y="27" width="16" height="3" fill="#1D4ED8" />
    </>
  ),
  teach: (
    <>
      <rect x="6" y="10" width="40" height="30" rx="3" fill="#15803D" />
      <rect x="11" y="17" width="10" height="3" rx="1.5" fill="#DCFCE7" />
      <rect x="14.5" y="13.5" width="3" height="10" rx="1.5" fill="#DCFCE7" />
      <rect x="25" y="17" width="14" height="3" rx="1.5" fill="#DCFCE7" />
      <rect x="11" y="28" width="20" height="3" rx="1.5" fill="#BBF7D0" />
      <rect x="42" y="22" width="4" height="34" rx="2" fill="#B45309" transform="rotate(-35 44 39)" />
      <circle cx="51" cy="44" r="8" fill="#FBBF24" />
      <circle cx="51" cy="44" r="4" fill="#FEF3C7" />
      <rect x="24" y="40" width="4" height="16" fill="#166534" />
    </>
  ),
  snack: (
    <>
      <path d="M12 16 h22 l-2 4 2 4 v26 l2 4 -2 2 h-22 l-2-2 2-4 v-26 l-2-4 2-4z" fill="#F97316" />
      <rect x="12" y="26" width="22" height="16" rx="2" fill="#FDBA74" />
      <circle cx="20" cy="33" r="4" fill="#FBBF24" />
      <circle cx="27" cy="36" r="3.5" fill="#F59E0B" />
      <rect x="12" y="50" width="22" height="4" fill="#EA580C" />
      <rect x="38" y="24" width="16" height="32" rx="3" fill="#22C55E" />
      <rect x="38" y="24" width="16" height="7" rx="3" fill="#16A34A" />
      <rect x="41" y="36" width="10" height="10" rx="2" fill="#DCFCE7" />
      <rect x="47" y="12" width="3" height="14" rx="1.5" fill="#F472B6" transform="rotate(12 48.5 19)" />
    </>
  ),
  pair: (
    <>
      <path d="M8 14 h28 a5 5 0 0 1 5 5 v14 a5 5 0 0 1 -5 5 h-16 l-8 7 v-7 h-4 a5 5 0 0 1 -5-5 v-14 a5 5 0 0 1 5-5z" fill="#0EA5E9" transform="translate(2 0)" />
      <rect x="15" y="22" width="18" height="3" rx="1.5" fill="#E0F2FE" />
      <rect x="15" y="28" width="12" height="3" rx="1.5" fill="#E0F2FE" />
      <path d="M30 28 h22 a5 5 0 0 1 5 5 v12 a5 5 0 0 1 -5 5 h-2 v7 l-8-7 h-12 a5 5 0 0 1 -5-5 v-12 a5 5 0 0 1 5-5z" fill="#F472B6" />
      <circle cx="35" cy="39" r="2.4" fill="#FFF" />
      <circle cx="42" cy="39" r="2.4" fill="#FFF" />
      <circle cx="49" cy="39" r="2.4" fill="#FFF" />
    </>
  ),
  calendar: (
    <>
      <rect x="10" y="14" width="44" height="40" rx="5" fill="#FFFFFF" />
      <path d="M10 19 a5 5 0 0 1 5-5 h34 a5 5 0 0 1 5 5 v6 h-44z" fill="#EF4444" />
      <rect x="19" y="9" width="4" height="10" rx="2" fill="#7F1D1D" />
      <rect x="41" y="9" width="4" height="10" rx="2" fill="#7F1D1D" />
      <g fill="#FECACA">
        <rect x="15" y="30" width="7" height="6" rx="1.5" />
        <rect x="25" y="30" width="7" height="6" rx="1.5" />
        <rect x="35" y="30" width="7" height="6" rx="1.5" />
        <rect x="15" y="40" width="7" height="6" rx="1.5" />
        <rect x="25" y="40" width="7" height="6" rx="1.5" />
      </g>
      <rect x="35" y="40" width="14" height="10" rx="2.5" fill="#22C55E" />
      <rect x="39.5" y="44" width="5" height="2" rx="1" fill="#FFF" />
      <rect x="41" y="42.5" width="2" height="5" rx="1" fill="#FFF" />
      <rect x="45" y="30" width="5" height="6" rx="1.5" fill="#FECACA" />
    </>
  ),
  gift: (
    <>
      <rect x="12" y="28" width="40" height="28" rx="3" fill="#EC4899" />
      <rect x="10" y="22" width="44" height="10" rx="3" fill="#F472B6" />
      <rect x="29" y="22" width="6" height="34" fill="#FBBF24" />
      <rect x="12" y="32" width="40" height="3" fill="#DB2777" />
      <path d="M32 22 c-4-9-14-9-12-2 1 3 7 3 12 2z" fill="#F59E0B" />
      <path d="M32 22 c4-9 14-9 12-2 -1 3-7 3-12 2z" fill="#FBBF24" />
    </>
  ),
};

export function RewardArt({ art, size = 56, className = "" }: { art: RewardArtId; size?: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-2xl ${className}`}
      style={{ width: size, height: size, background: TILE[art] ?? TILE.gift }}
    >
      <svg viewBox="0 0 64 64" width={Math.round(size * 0.82)} height={Math.round(size * 0.82)} focusable="false">
        {ART[art] ?? ART.gift}
      </svg>
    </span>
  );
}
