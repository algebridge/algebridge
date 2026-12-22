"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { HouseRoom } from "@/components/HouseRoom";
import { BridgeysLogo } from "@/components/house/BridgeysLogo";
import { HouseShop, houseStats } from "@/components/house/HouseShop";
import { TitlesPanel } from "@/components/house/TitlesPanel";
import { HOUSE_STYLES } from "@/data/house-catalog";
import { DISPLAY_TITLES } from "@/data/titles-catalog";
import type { UserProgress } from "@/types";

type Tab = "house" | "shop" | "titles";

export interface HouseConsoleProps {
  progress: UserProgress;
  /** Called after every purchase, placement and repaint, to load the progress again. */
  onUpdate: () => void;
  /** The founder's allowance, handed over with the profile: the shop charges nothing. */
  unlimited?: boolean;
  /** School mode turns the leaderboard and the team games off (src/lib/school-mode.ts), so the house does not point to them or sell pieces for the rink. */
  school?: boolean;
  /** Inside algebridge.org's iframe (/demo/house): links leave the frame, and nothing points at a page that needs an account. */
  embedded?: boolean;
}

/**
 * Bridgey House: the balance, the house with its shop, and the titles, on
 * whatever progress it is handed. /house gives it the student's save and
 * /demo/house a progress that lives in memory, so both show the same thing.
 */
export function HouseConsole({ progress, onUpdate, unlimited = false, school = false, embedded = false }: HouseConsoleProps) {
  const [tab, setTab] = useState<Tab>("house");
  /** A tab picked here is written to the address, so a link to another tab is always a change to follow. */
  function chooseTab(next: Tab) {
    setTab(next);
    try {
      const url = new URL(window.location.href);
      if (next === "house") url.searchParams.delete("tab");
      else url.searchParams.set("tab", next);
      window.history.replaceState(null, "", url);
    } catch {
      /* the tab still changes */
    }
  }
  /** Links that leave the house open the whole window when the house is framed. */
  const target = embedded ? "_top" : undefined;
  /** The leaderboard is for signed-in students, so the framed demo points at the course instead. */
  const leaderboard = !school && !embedded;

  const balance = unlimited ? Infinity : progress.bridgeys ?? 0;
  const stats = useMemo(() => houseStats(progress), [progress]);

  const tabs: { id: Tab; label: string }[] = [
    { id: "house", label: "My house" },
    { id: "shop", label: "Shop" },
    { id: "titles", label: "Titles" },
  ];

  return (
    <div className="space-y-6">
      {/* A link can open a tab: /house?tab=titles from the account menu and the profile, also while the house is already open. */}
      <Suspense fallback={null}>
        <TabFromAddress onTab={setTab} />
      </Suspense>
      {/* The page's name, for a screen reader's list of headings; the balance stays the largest thing on screen. */}
      <h1 className="sr-only">Bridgey House</h1>
      {/* ── Balance header ───────────────────────────────────────────
          This is a currency screen, so the balance is the largest thing on
          it. The old header was a three-colour gradient that said nothing and
          still managed to be the loudest element on the page.
          A div, not a header: the bare-route rule for /demo (globals.css)
          hides every header to take the app shell away, and this is content. */}
      <div className="panel">
        <div className="flex flex-wrap items-center justify-between gap-6 p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-bridge-50 ring-1 ring-inset ring-bridge-100">
              <BridgeysLogo size={40} />
            </div>
            <div>
              <p className="eyebrow">Your balance</p>
              <p className="font-display text-4xl leading-none tracking-tight text-slate-900 tabular-nums sm:text-5xl">
                {unlimited ? "Unlimited" : balance.toLocaleString()}
              </p>
              <p className="mt-1.5 text-sm text-slate-600">
                {unlimited ? (
                  <>Bridgeys, with no limit on this account. Every piece in the shop is yours to take.</>
                ) : (
                  <>
                    Bridgeys, earned by finishing skills.{" "}
                    <Link href="/" target={target} className="font-semibold text-bridge-600 hover:underline">
                      Earn more
                    </Link>
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Three columns on a phone, so the five stats take two rows and
              the house stays near the top; one row from sm up. */}
          <dl className="grid grid-cols-3 gap-x-4 gap-y-3 sm:flex sm:gap-x-8">
            <SummaryStat label="Furniture" value={`${stats.owned}/${stats.total}`} />
            <SummaryStat label="Houses" value={`${stats.houses}/${HOUSE_STYLES.length}`} />
            <SummaryStat label="Garden" value={`${stats.garden}`} />
            <SummaryStat label="Titles" value={`${stats.titles}/${DISPLAY_TITLES.length}`} />
            <SummaryStat label="Prestige" value={stats.prestige.toLocaleString()} />
          </dl>
        </div>
      </div>

      {/* ── Segmented tabs ──────────────────────────────────────────
          A track with a raised active chip, matching the rest of the app,
          instead of gradient pills borrowed from a different design era. */}
      <div
        role="tablist"
        aria-label="House sections"
        className="inline-flex w-full gap-1 rounded-xl bg-slate-100 p-1 sm:w-auto"
        onKeyDown={(e) => {
          // Tabs: one Tab stop, the arrow keys (and Home, End) move between them.
          const at = tabs.findIndex((t) => t.id === tab);
          const to =
            e.key === "ArrowRight" ? (at + 1) % tabs.length : e.key === "ArrowLeft" ? (at + tabs.length - 1) % tabs.length : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : -1;
          if (to < 0) return;
          e.preventDefault();
          chooseTab(tabs[to].id);
          (e.currentTarget.children[to] as HTMLElement | undefined)?.focus();
        }}
      >
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              onClick={() => chooseTab(t.id)}
              className={`flex-1 rounded-lg px-5 py-2 text-sm font-semibold transition sm:flex-none ${
                active
                  ? "bg-surface text-bridge-700 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === "house" && (
        <div className="space-y-4">
          {/* Open the shop is in the house's own decorating bar, beside what
              the house holds, so the decorate step is said once. */}
          <div data-tour="house">
            <HouseRoom progress={progress} onUpdate={onUpdate} onShop={() => chooseTab("shop")} embedded={embedded} />
          </div>

          {/* The yard art used to be followed by a screen of empty page. This
              turns that space into the next step in the loop. */}
          <div className="grid gap-4">
            {leaderboard ? (
              <NextStepCard
                title="Show it off"
                body={`Prestige from your furniture counts toward your rank, and an equipped title shows next to your name. You are carrying ${stats.prestige.toLocaleString()} prestige.`}
                action={
                  <Link href="/leaderboard" target={target} className="btn-secondary btn-sm">
                    See the leaderboard
                  </Link>
                }
              />
            ) : (
              <NextStepCard
                title="Earn more"
                body="Every skill you finish pays Bridgeys, and finishing a whole unit earns its prize for the house."
                action={
                  <Link href="/" target={target} className="btn-secondary btn-sm">
                    Back to the course
                  </Link>
                }
              />
            )}
          </div>
        </div>
      )}

      {tab === "shop" && (
        <HouseShop progress={progress} onUpdate={onUpdate} unlimited={unlimited} school={school} embedded={embedded} />
      )}

      {tab === "titles" && <TitlesPanel progress={progress} balance={balance} school={school} onUpdate={onUpdate} />}
    </div>
  );
}

function SummaryStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">{label}</dt>
      <dd className="mt-0.5 text-lg font-semibold text-slate-900 tabular-nums sm:text-xl">{value}</dd>
    </div>
  );
}

function NextStepCard({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action: React.ReactNode;
}) {
  return (
    <div className="card flex flex-col">
      {/* h2: these sit straight under the page's h1 on the My house tab. */}
      <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
      <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-600">{body}</p>
      <div className="mt-4">{action}</div>
    </div>
  );
}

/**
 * Follows ?tab= in the address. It used to be read once, on mount, and Next
 * keeps a page mounted when only the query changes, so "Change your title"
 * from the account menu did nothing while the house was already open. Its
 * own Suspense boundary keeps the rest of the house rendering on the server.
 */
function TabFromAddress({ onTab }: { onTab: (tab: Tab) => void }) {
  const asked = useSearchParams().get("tab");
  useEffect(() => {
    if (asked === "titles" || asked === "shop") onTab(asked);
    else if (asked === null) onTab("house");
  }, [asked, onTab]);
  return null;
}
