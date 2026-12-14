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
  star: "#FEF9C3",
  trophy: "#FEF3C7",
  phone: "#DCFCE7",
  dj: "#EDE9FE",
  door: "#E0F2FE",
  retry: "#DCFCE7",
  half: "#E0E7FF",
  bonus: "#FEE2E2",
  sticker: "#FCE7F3",
  pencil: "#FEF9C3",
  mug: "#FFEDD5",
  movie: "#E0E7FF",
  pizza: "#FEF3C7",
  outside: "#DCFCE7",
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
  star: (
    <>
      <rect x="10" y="12" width="44" height="40" rx="4" fill="#FFFFFF" />
      <rect x="10" y="12" width="44" height="7" rx="3" fill="#CA8A04" />
      <path d="M32 22 l4.2 8.6 9.4 1.4 -6.8 6.6 1.6 9.4 -8.4-4.4 -8.4 4.4 1.6-9.4 -6.8-6.6 9.4-1.4z" fill="#FACC15" />
      <path d="M32 22 l4.2 8.6 9.4 1.4 -6.8 6.6 1.6 9.4 -8.4-4.4z" fill="#EAB308" />
      <rect x="14" y="44" width="9" height="2.5" rx="1.2" fill="#A8A29E" transform="rotate(-8 18 45)" />
      <rect x="42" y="45" width="8" height="2.5" rx="1.2" fill="#A8A29E" transform="rotate(6 46 46)" />
    </>
  ),
  trophy: (
    <>
      <path d="M14 16 h8 v4 h-5 a5 5 0 0 0 5 8 v4 a9 9 0 0 1 -8-16z" fill="#F59E0B" />
      <path d="M50 16 h-8 v4 h5 a5 5 0 0 1 -5 8 v4 a9 9 0 0 0 8-16z" fill="#F59E0B" />
      <path d="M20 12 h24 v14 a12 12 0 0 1 -24 0z" fill="#FBBF24" />
      <path d="M32 12 h12 v14 a12 12 0 0 1 -12 12z" fill="#F59E0B" />
      <rect x="29" y="37" width="6" height="8" fill="#D97706" />
      <rect x="22" y="44" width="20" height="6" rx="2" fill="#92400E" />
      <rect x="19" y="49" width="26" height="5" rx="2" fill="#78350F" />
      <path d="M32 17 l2 4 4.4.6 -3.2 3 .8 4.4 -4-2.2 -4 2.2 .8-4.4 -3.2-3 4.4-.6z" fill="#FFFBEB" />
    </>
  ),
  phone: (
    <>
      <rect x="20" y="8" width="24" height="48" rx="5" fill="#16A34A" />
      <rect x="23" y="14" width="18" height="34" rx="2" fill="#DCFCE7" />
      <rect x="29" y="10.5" width="6" height="1.6" rx=".8" fill="#14532D" />
      <circle cx="32" cy="52" r="2" fill="#14532D" />
      <path d="M32 38 c-6-4.4 -8-7 -8-9.6 a4 4 0 0 1 8-1.2 a4 4 0 0 1 8 1.2 c0 2.6 -2 5.2 -8 9.6z" fill="#F43F5E" />
      <path d="M48 18 a8 8 0 0 1 0 12" fill="none" stroke="#22C55E" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M52 14 a14 14 0 0 1 0 20" fill="none" stroke="#86EFAC" strokeWidth="2.6" strokeLinecap="round" />
    </>
  ),
  dj: (
    <>
      <circle cx="28" cy="34" r="20" fill="#1E1B4B" />
      <circle cx="28" cy="34" r="15" fill="none" stroke="#312E81" strokeWidth="1.6" />
      <circle cx="28" cy="34" r="10" fill="none" stroke="#312E81" strokeWidth="1.6" />
      <circle cx="28" cy="34" r="6.5" fill="#A78BFA" />
      <circle cx="28" cy="34" r="1.8" fill="#1E1B4B" />
      <rect x="46" y="10" width="4" height="30" rx="2" fill="#94A3B8" transform="rotate(18 48 25)" />
      <rect x="38" y="37" width="9" height="6" rx="2" fill="#64748B" transform="rotate(18 42 40)" />
      <circle cx="49" cy="12" r="4" fill="#CBD5E1" />
      <path d="M8 14 v-6 l6 -2 v6" fill="none" stroke="#F472B6" strokeWidth="2" strokeLinecap="round" />
      <circle cx="6.5" cy="14.5" r="2" fill="#F472B6" />
      <circle cx="12.5" cy="12.5" r="2" fill="#F472B6" />
    </>
  ),
  door: (
    <>
      <rect x="16" y="8" width="32" height="48" rx="2" fill="#0284C7" />
      <rect x="20" y="12" width="24" height="44" fill="#38BDF8" />
      <path d="M20 12 l16 4 v40 l-16-0z" fill="#0EA5E9" />
      <circle cx="33" cy="35" r="1.8" fill="#FACC15" />
      <rect x="40" y="22" width="18" height="11" rx="2.5" fill="#FFFFFF" transform="rotate(-10 49 27)" />
      <rect x="43" y="25.5" width="9" height="2" rx="1" fill="#0284C7" transform="rotate(-10 47 26)" />
      <rect x="43" y="29" width="6" height="2" rx="1" fill="#7DD3FC" transform="rotate(-10 46 30)" />
    </>
  ),
  retry: (
    <>
      <rect x="14" y="10" width="36" height="44" rx="4" fill="#FFFFFF" />
      <rect x="19" y="16" width="20" height="3" rx="1.5" fill="#CBD5E1" />
      <rect x="19" y="22" width="14" height="3" rx="1.5" fill="#CBD5E1" />
      <path d="M44 38 a12 12 0 1 1 -4-9" fill="none" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" />
      <path d="M36 22 l7 6 -8 3z" fill="#16A34A" />
    </>
  ),
  half: (
    <>
      <rect x="10" y="10" width="44" height="44" rx="5" fill="#FFFFFF" />
      <rect x="15" y="15" width="16" height="16" rx="3" fill="#6366F1" />
      <rect x="33" y="15" width="16" height="16" rx="3" fill="#C7D2FE" />
      <rect x="15" y="33" width="16" height="16" rx="3" fill="#C7D2FE" />
      <rect x="33" y="33" width="16" height="16" rx="3" fill="#6366F1" />
      <path d="M36 18 l10 10 M46 18 l-10 10" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
      <path d="M18 36 l10 10 M28 36 l-10 10" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  bonus: (
    <>
      <path d="M32 6 l6 5 8-1 2 8 7 4 -3 7 3 7 -7 4 -2 8 -8-1 -6 5 -6-5 -8 1 -2-8 -7-4 3-7 -3-7 7-4 2-8 8 1z" fill="#EF4444" />
      <circle cx="32" cy="32" r="17" fill="#F87171" />
      <rect x="18" y="30" width="10" height="4" rx="2" fill="#FFFFFF" />
      <rect x="21" y="27" width="4" height="10" rx="2" fill="#FFFFFF" />
      <path d="M44 25 h-8 l-1 7 c2-1.4 8-1 8 3.6 s-6 4.6 -9 2" fill="none" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  sticker: (
    <>
      <circle cx="30" cy="34" r="20" fill="#EC4899" />
      <path d="M50 34 a20 20 0 0 1 -20 20 v-14 a6 6 0 0 1 6-6z" fill="#FBCFE8" />
      <path d="M30 54 v-14 a6 6 0 0 1 6-6 h14 z" fill="#DB2777" />
      <circle cx="23" cy="29" r="2.6" fill="#FFFFFF" />
      <circle cx="35" cy="29" r="2.6" fill="#FFFFFF" />
      <path d="M22 38 q6 6 12 0" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M50 8 l1.6 3.4 3.4 1.6 -3.4 1.6 -1.6 3.4 -1.6-3.4 -3.4-1.6 3.4-1.6z" fill="#F59E0B" />
    </>
  ),
  pencil: (
    <>
      <g transform="rotate(-40 32 32)">
        <rect x="26" y="4" width="12" height="9" rx="2" fill="#F472B6" />
        <rect x="26" y="12" width="12" height="4" fill="#A8A29E" />
        <rect x="26" y="16" width="12" height="30" fill="#FACC15" />
        <rect x="32" y="16" width="6" height="30" fill="#EAB308" />
        <path d="M26 46 h12 l-6 12z" fill="#FDE68A" />
        <path d="M30 54 h4 l-2 4z" fill="#334155" />
      </g>
      <path d="M44 46 l2 4 4 2 -4 2 -2 4 -2-4 -4-2 4-2z" fill="#8B5CF6" />
    </>
  ),
  mug: (
    <>
      <path d="M44 28 h4 a7 7 0 0 1 0 14 h-4" fill="none" stroke="#C2410C" strokeWidth="4" />
      <path d="M12 24 h34 v20 a10 10 0 0 1 -10 10 h-14 a10 10 0 0 1 -10-10z" fill="#EA580C" />
      <path d="M29 24 h17 v20 a10 10 0 0 1 -10 10 h-7z" fill="#C2410C" />
      <ellipse cx="29" cy="24" rx="17" ry="3.4" fill="#78350F" />
      <circle cx="22" cy="23" r="2.4" fill="#FFFFFF" />
      <circle cx="28" cy="22.4" r="2.4" fill="#FFFFFF" />
      <circle cx="25" cy="21" r="2.4" fill="#FFF7ED" />
      <path d="M22 16 q-3-3 0-6 M30 16 q-3-3 0-6 M38 16 q-3-3 0-6" fill="none" stroke="#FDBA74" strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),
  movie: (
    <>
      <rect x="8" y="24" width="48" height="30" rx="4" fill="#312E81" />
      <rect x="12" y="28" width="40" height="22" rx="2" fill="#6366F1" />
      <path d="M28 33 l10 6 -10 6z" fill="#FFFFFF" />
      <path d="M8 14 l46 -6 2 10 -46 6z" fill="#1E1B4B" />
      <path d="M14 13.2 l6 9 M24 11.9 l6 9 M34 10.6 l6 9 M44 9.3 l6 9" stroke="#FACC15" strokeWidth="3" />
      <rect x="8" y="22" width="48" height="4" fill="#1E1B4B" />
    </>
  ),
  pizza: (
    <>
      <path d="M32 58 L8 14 a48 48 0 0 1 48 0z" fill="#FBBF24" />
      <path d="M8 14 a48 48 0 0 1 48 0 l-3 6 a42 42 0 0 0 -42 0z" fill="#B45309" />
      <path d="M32 58 L11 20 a42 42 0 0 1 42 0z" fill="#FCD34D" />
      <circle cx="26" cy="28" r="4.5" fill="#DC2626" />
      <circle cx="39" cy="30" r="4.5" fill="#DC2626" />
      <circle cx="32" cy="42" r="4" fill="#DC2626" />
      <circle cx="22" cy="24" r="1.4" fill="#166534" />
      <circle cx="35" cy="37" r="1.4" fill="#166534" />
      <circle cx="43" cy="25" r="1.4" fill="#166534" />
    </>
  ),
  outside: (
    <>
      <circle cx="46" cy="16" r="8" fill="#FACC15" />
      <rect x="4" y="46" width="56" height="12" rx="3" fill="#22C55E" />
      <rect x="4" y="46" width="56" height="4" rx="2" fill="#4ADE80" />
      <rect x="19" y="32" width="5" height="16" rx="1.5" fill="#92400E" />
      <circle cx="21.5" cy="26" r="11" fill="#16A34A" />
      <circle cx="17" cy="22" r="5" fill="#22C55E" />
      <path d="M36 44 h18 l-2 4 h-14z" fill="#F43F5E" />
      <rect x="44" y="34" width="2" height="10" fill="#64748B" />
      <path d="M45 34 q-8 1 -8 6 h16 q0-5 -8-6z" fill="#FB7185" />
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
