"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { HouseRoom } from "@/components/HouseRoom";
import { BridgeyPrice } from "@/components/house/BridgeyPrice";
import { BridgeysLogo } from "@/components/house/BridgeysLogo";
import { CartoonFurnitureArt } from "@/components/house/CartoonFurnitureArt";
import { ColorDots } from "@/components/house/ColorDots";
import { primaryHex, swatchHex, USABLE } from "@/data/furniture-art";
import { units } from "@/data/curriculum";
import { hueVars, unitHue } from "@/lib/hues";
import { PieceShot } from "@/components/house/PieceShot";
import { RoomShot } from "@/components/house/RoomShot";
import {
  HOUSE_STYLES,
  getFurnitureItem,
  SEASONAL_ITEMS,
  SHOP_ITEMS,
  UNIT_PRIZES,
  TWELVE_DAYS_GIFTS,
} from "@/data/house-catalog";
import { DISPLAY_TITLES } from "@/data/titles-catalog";
import { ORNAMENTS } from "@/data/ornament-catalog";
import { RINK_ITEMS } from "@/data/rink-catalog";
import {
  buyFurniture,
  buyHouseStyle,
  buyOrnament,
  buyRinkItem,
  setItemColor,
} from "@/lib/bridgeys";
import { showToast } from "@/lib/notify";
import { postActivity } from "@/lib/activity-client";
import { TitlesPanel } from "@/components/house/TitlesPanel";
import { HALLOWEEN_ENDS } from "@/lib/season";
import { useSeason } from "@/lib/use-season";
import type { FurnitureItem, UserProgress } from "@/types";

type Tab = "house" | "shop" | "titles";
type Rarity = FurnitureItem["rarity"];

/**
 * Rarity is a tier, so it reads as one: a coloured dot plus a word, in the same
 * slot on every card. The previous design put a coloured ring around the whole
 * card, which looked like a focus state and was invisible next to a card that
 * genuinely had focus.
 */
const SEASON_TIER = { label: "Halloween", dot: "bg-orange-500" };

const RARITY_TIERS: { id: Rarity; label: string; dot: string; note: string }[] = [
  { id: "common", label: "Common", dot: "bg-slate-400", note: "Everyday pieces to fill the room." },
  { id: "rare", label: "Rare", dot: "bg-bridge-500", note: "Costlier, and worth more prestige." },
  { id: "legendary", label: "Legendary", dot: "bg-amber-500", note: "The pieces people notice on the leaderboard." },
];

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
  /** Colours tried on pieces not yet bought; a piece is bought in the colour it was tried in. */
  const [preview, setPreview] = useState<Record<string, string | null>>({});
  /** Links that leave the house open the whole window when the house is framed. */
  const target = embedded ? "_top" : undefined;
  /** The leaderboard is for signed-in students, so the framed demo points at the course instead. */
  const leaderboard = !school && !embedded;

  /** A piece's colour: the one it was painted, or the one being tried on. */
  function colorOf(id: string, owned: boolean): string | null {
    if (owned) return progress.itemColors?.[id] ?? null;
    return preview[id] ?? null;
  }

  function pickColor(id: string, owned: boolean, swatch: string | null) {
    if (owned) {
      const res = setItemColor(id, swatch);
      showToast({ icon: res.ok ? "check" : "x-circle", tone: res.ok ? "success" : "info", title: res.message });
      onUpdate();
    } else {
      setPreview((p) => ({ ...p, [id]: swatch }));
    }
  }

  function handlePurchase(action: () => { ok: boolean; message: string }, bought?: string) {
    const result = action();
    if (result.ok && bought) postActivity({ kind: "bought", detail: bought });
    showToast({
      icon: result.ok ? "coin" : "x-circle",
      tone: result.ok ? "reward" : "info",
      title: result.message,
    });
    onUpdate();
  }

  const balance = unlimited ? Infinity : progress.bridgeys ?? 0;
  /** In season every seasonal piece is on the shelf; out of season only the ones already owned. */
  const season = useSeason();
  const seasonalShelf = SEASONAL_ITEMS.filter((i) => season === i.season || progress.ownedFurniture.includes(i.id));

  // Derived once per render so the House tab summary and the shop share the
  // same numbers rather than each counting for themselves.
  const stats = useMemo(() => {
    const placed = progress.placedFurnitureItems ?? [];
    const prestige = progress.ownedFurniture.reduce(
      (sum, id) => sum + (getFurnitureItem(id)?.prestige ?? 0),
      0
    );
    const shopIds = new Set(SHOP_ITEMS.map((i) => i.id));
    return {
      owned: progress.ownedFurniture.filter((id) => shopIds.has(id)).length,
      total: SHOP_ITEMS.length,
      prizes: UNIT_PRIZES.filter((p) => progress.ownedFurniture.includes(p.id)).length,
      gifts: TWELVE_DAYS_GIFTS.filter((p) => progress.ownedFurniture.includes(p.id)).length,
      placed: placed.length,
      prestige,
      houses: progress.ownedHouseStyles.length,
      garden: (progress.ownedOrnaments ?? []).length,
      rink: (progress.ownedRinkItems ?? []).length,
      titles: progress.ownedTitles.length,
    };
  }, [progress]);

  /** One piece in the shop: its picture on a band in its own colour, then the details and the price. */
  const renderPiece = (item: FurnitureItem, tier: { label: string; dot: string }) => {
              const owned = progress.ownedFurniture.includes(item.id);
              const affordable = balance >= item.price;
              const color = colorOf(item.id, owned);
              const hex = color ? swatchHex(color) : primaryHex(item.id);
              return (
                <article
                  key={item.id}
                  className="card shop-card flex flex-col overflow-hidden p-0"
                >
                  {/* Same anatomy as a house-style card: art on a
                      band tinted in the piece's own colour, then
                      the details. */}
                  <div
                    className={`flex h-28 items-center justify-center border-b border-slate-100 ${
                      !owned && !affordable ? "opacity-45" : ""
                    }`}
                    style={{ background: `linear-gradient(180deg, #f8fafc, ${hex}1a)` }}
                  >
                    <PieceShot itemId={item.id} color={color} alt={item.name} className="h-full w-full" />
                  </div>

                  <div className="flex flex-1 flex-col p-3.5">
                    <h3 className="text-sm font-semibold text-slate-900">
                      {item.name}
                    </h3>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-slate-500">
                      <span className={`h-1.5 w-1.5 rounded-full ${tier.dot}`} />
                      {tier.label}
                      <span aria-hidden>·</span>
                      <span className="tabular-nums">{item.prestige} prestige</span>
                      {USABLE.has(item.id) && (
                        <>
                          <span aria-hidden>·</span>
                          <span>Has a switch</span>
                        </>
                      )}
                    </p>
                    {item.blurb && <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.blurb}</p>}
                    <div className="mt-2">
                      <ColorDots itemId={item.id} value={color} onPick={(s) => pickColor(item.id, owned, s)} size={14} />
                    </div>

                    <div className="mt-3 flex flex-1 items-end justify-between gap-2">
                      <div>
                        <BridgeyPrice
                          amount={item.price}
                          size="sm"
                          muted={!owned && !affordable}
                        />
                        {!owned && !affordable && (
                          <p className="mt-1 text-[11px] font-medium text-slate-400 tabular-nums">
                            {(item.price - balance).toLocaleString()} more to go
                          </p>
                        )}
                      </div>
                      {owned ? (
                        <span className="badge-success">Owned</span>
                      ) : (
                        <button
                          type="button"
                          disabled={!affordable}
                          onClick={() => handlePurchase(() => buyFurniture(item.id, preview[item.id]), item.name)}
                          className="btn-primary btn-sm"
                          title={
                            affordable
                              ? undefined
                              : `${(item.price - balance).toLocaleString()} more Bridgeys needed`
                          }
                        >
                          Buy
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
  };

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
        <div className="space-y-8">
          {/* ── House styles ───────────────────────────────────────── */}
          <section>
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="section-title">House styles</h2>
                <p className="mt-1 text-sm text-slate-600">
                  The building itself. You keep every one you buy and can move between them.
                </p>
              </div>
              <p className="text-sm text-slate-500 tabular-nums">
                {stats.houses} of {HOUSE_STYLES.length} owned
              </p>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {HOUSE_STYLES.map((house) => {
                const owned = progress.ownedHouseStyles.includes(house.id);
                const equipped = progress.houseStyleId === house.id;
                const affordable = owned || balance >= house.price;
                return (
                  <article
                    key={house.id}
                    className={`card flex flex-col overflow-hidden p-0 ${
                      equipped ? "ring-2 ring-bridge-500" : ""
                    }`}
                  >
                    <div className="relative h-44 border-b border-slate-200 bg-slate-50">
                      {/* The real room, rendered: the card shows the same room
                          the student will actually be standing in. */}
                      <RoomShot styleId={house.id} alt={`Inside the ${house.name}`} className="h-full w-full" />
                      {equipped && (
                        <span className="badge-brand absolute left-3 top-3">Living here</span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-4">
                      <h3 className="font-semibold text-slate-900">{house.name}</h3>
                      <p className="mt-1 flex-1 text-sm leading-relaxed text-slate-600">
                        {house.description}
                      </p>
                      <div className="mt-4 flex items-end justify-between gap-3">
                        <div>
                          <BridgeyPrice
                            amount={house.price}
                            freeWhenZero
                            muted={!affordable}
                          />
                          {!affordable && (
                            <p className="mt-1 text-[11px] font-medium text-slate-400 tabular-nums">
                              {(house.price - balance).toLocaleString()} more to go
                            </p>
                          )}
                        </div>
                        <HouseStyleAction
                          equipped={equipped}
                          owned={owned}
                          affordable={affordable}
                          shortfall={house.price - balance}
                          onClick={() => handlePurchase(() => buyHouseStyle(house.id), house.name)}
                        />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* ── Twelve Days gifts: one per day solved, never sold ───── */}
          {(season === "christmas" || stats.gifts > 0) && (
            <section>
              <div className="season-band season-band-xmas px-5 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-emerald-200">The Twelve Days of Christmas</p>
                <h2 className="mt-1 font-display text-2xl tracking-wide">Gifts for your house</h2>
                <p className="mt-1 max-w-lg text-sm text-emerald-50/90">
                  One for each day you solve, December 25 to January 5. Earned, never sold, and yours for good.
                </p>
                <p className="mt-2 text-sm font-semibold tabular-nums">
                  {stats.gifts} of {TWELVE_DAYS_GIFTS.length} earned
                </p>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {TWELVE_DAYS_GIFTS.map((item) => {
                  const earned = progress.ownedFurniture.includes(item.id);
                  return (
                    <article key={item.id} className="card shop-card flex flex-col overflow-hidden p-0">
                      <div className={`flex h-32 items-center justify-center border-b bg-gradient-to-b from-emerald-50 to-red-50 ${earned ? "" : "grayscale opacity-60"}`}>
                        <PieceShot itemId={item.id} color={colorOf(item.id, earned)} alt={item.name} className="h-full w-full" />
                      </div>
                      <div className="flex flex-1 flex-col p-3.5">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-emerald-700">Day {item.twelveDay}</p>
                        <h3 className="mt-0.5 text-sm font-semibold text-slate-900">{item.name}</h3>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{item.blurb}</p>
                        {earned && (
                          <div className="mt-2">
                            <ColorDots itemId={item.id} value={colorOf(item.id, true)} onPick={(s) => pickColor(item.id, true, s)} size={14} />
                          </div>
                        )}
                        <div className="mt-3 flex flex-1 items-end justify-between gap-2">
                          <p className="text-xs text-slate-500 tabular-nums">{item.prestige} prestige</p>
                          {earned ? (
                            <span className="badge-success">Earned</span>
                          ) : (
                            <Link href="/twelve-days" target={target} className="btn-secondary btn-sm">
                              Solve day {item.twelveDay}
                            </Link>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* ── Unit prizes: earned, never sold ────────────────────── */}
          <section>
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="section-title">Unit prizes</h2>
                <p className="mt-1 text-sm text-slate-600">
                  One piece for each unit you finish, made for that unit. These are earned, so the shop keeps its hands off them.
                </p>
              </div>
              <p className="text-sm text-slate-500 tabular-nums">
                {stats.prizes} of {UNIT_PRIZES.length} earned
              </p>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {UNIT_PRIZES.map((item) => {
                const unit = units.find((u) => u.id === item.earnedBy);
                const earned = progress.ownedFurniture.includes(item.id);
                const hue = unit ? unitHue(unit.id) : null;
                return (
                  <article key={item.id} style={hue ? hueVars(hue) : undefined} className="card shop-card flex flex-col overflow-hidden p-0">
                    <div className={`hue-tint flex h-32 items-center justify-center border-b ${earned ? "" : "grayscale opacity-60"}`}>
                      <PieceShot itemId={item.id} color={colorOf(item.id, earned)} alt={item.name} className="h-full w-full" />
                    </div>
                    <div className="flex flex-1 flex-col p-3.5">
                      <p className="hue-ink text-[11px] font-semibold uppercase tracking-[0.08em]">
                        Unit {unit?.number}
                      </p>
                      <h3 className="mt-0.5 text-sm font-semibold text-slate-900">{item.name}</h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{item.blurb}</p>
                      {earned && (
                        <div className="mt-2">
                          <ColorDots itemId={item.id} value={colorOf(item.id, true)} onPick={(s) => pickColor(item.id, true, s)} size={14} />
                        </div>
                      )}
                      <div className="mt-3 flex flex-1 items-end justify-between gap-2">
                        <p className="text-xs text-slate-500 tabular-nums">{item.prestige} prestige</p>
                        {earned ? (
                          <span className="badge-success">Earned</span>
                        ) : (
                          <Link href={`/unit/${item.earnedBy}`} target={target} className="btn-secondary btn-sm" title={unit?.title}>
                            Finish Unit {unit?.number}
                          </Link>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* ── Furniture, grouped by tier ─────────────────────────── */}
          <section>
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="section-title">Furniture</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Buy it here, then place it from inside your house.
                </p>
              </div>
              <p className="text-sm text-slate-500 tabular-nums">
                {stats.owned} of {stats.total} owned
              </p>
            </div>

            {seasonalShelf.length > 0 && (
              <div className="mt-4">
                <div className="season-band px-5 py-4">
                  <span className="season-moon" aria-hidden="true" />
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-orange-200">Halloween shop</p>
                  <h3 className="mt-1 font-display text-2xl tracking-wide">Decorate for the season</h3>
                  <p className="mt-1 max-w-lg text-sm text-orange-50/90">
                    {season === "halloween"
                      ? `Pumpkins, a cauldron, a ghost lamp and more, until ${HALLOWEEN_ENDS}. Anything you buy is yours for good.`
                      : "Yours from a past Halloween. The shelf comes back every October."}
                  </p>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {seasonalShelf.map((item) => renderPiece(item, SEASON_TIER))}
                </div>
              </div>
            )}

            <div className="mt-4 space-y-6">
              {RARITY_TIERS.map((tier) => {
                const items = SHOP_ITEMS.filter((i) => i.rarity === tier.id);
                if (items.length === 0) return null;
                return (
                  <div key={tier.id}>
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-slate-200 pb-2">
                      <span className="inline-flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${tier.dot}`} />
                        <span className="text-sm font-semibold text-slate-900">{tier.label}</span>
                      </span>
                      <span className="text-sm text-slate-500">
                        {school && tier.id === "legendary" ? "The rarest pieces in the shop." : tier.note}
                      </span>
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {items.map((item) => renderPiece(item, tier))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
          {/* ── Garden ornaments ───────────────────────────────────── */}
          <section>
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="section-title">Garden</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Ornaments for outside. Place them from the yard, and buy more than one of
                  anything you want repeated.
                </p>
              </div>
              <p className="text-sm text-slate-500 tabular-nums">{stats.garden} owned</p>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {ORNAMENTS.map((item) => {
                const affordable = balance >= item.price;
                const owned = (progress.ownedOrnaments ?? []).filter((o) => o === item.id).length;
                const tier = RARITY_TIERS.find((r) => r.id === item.rarity)!;
                return (
                  <article key={item.id} className="card flex flex-col overflow-hidden p-0">
                    <div
                      className={`flex h-28 items-center justify-center border-b border-slate-100 bg-slate-50 ${
                        affordable ? "" : "opacity-45"
                      }`}
                    >
                      <PieceShot itemId={item.id} alt={item.name} ornament className="h-full w-full" />
                    </div>

                    <div className="flex flex-1 flex-col p-3.5">
                      <h3 className="text-sm font-semibold text-slate-900">
                        {item.name}
                        {owned > 0 && (
                          <span className="ml-1.5 text-xs font-medium text-slate-500">
                            x{owned}
                          </span>
                        )}
                      </h3>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-slate-500">
                        <span className={`h-1.5 w-1.5 rounded-full ${tier.dot}`} />
                        {tier.label}
                        <span aria-hidden>·</span>
                        <span className="tabular-nums">{item.prestige} prestige</span>
                      </p>
                      <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-600">
                        {item.description}
                      </p>

                      <div className="mt-3 flex items-end justify-between gap-2">
                        <div>
                          <BridgeyPrice amount={item.price} size="sm" muted={!affordable} />
                          {!affordable && (
                            <p className="mt-1 text-[11px] font-medium text-slate-400 tabular-nums">
                              {(item.price - balance).toLocaleString()} more to go
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          disabled={!affordable}
                          onClick={() => handlePurchase(() => buyOrnament(item.id), item.name)}
                          className="btn-primary btn-sm"
                          title={
                            affordable
                              ? undefined
                              : `${(item.price - balance).toLocaleString()} more Bridgeys needed`
                          }
                        >
                          Buy
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* ── The rink ──────────────────────────────────────────── */}
          {!school && (
          <section>
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="section-title">Rink</h2>
                <p className="mt-1 text-sm text-slate-600">
                  For Veronica's rink, in Games. Each piece takes one of the seven spots by the boards.
                </p>
              </div>
              <p className="text-sm text-slate-500 tabular-nums">{stats.rink} of {RINK_ITEMS.length} owned</p>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {RINK_ITEMS.map((item) => {
                const affordable = balance >= item.price;
                const owned = (progress.ownedRinkItems ?? []).includes(item.id);
                const tier = RARITY_TIERS.find((r) => r.id === item.rarity)!;
                const color = colorOf(item.id, owned);
                const hex = color ? swatchHex(color) : primaryHex(item.id);
                return (
                  <article key={item.id} className="card shop-card flex flex-col overflow-hidden p-0">
                    <div className={`flex h-28 items-center justify-center border-b border-sky-100 ${!owned && !affordable ? "opacity-45" : ""}`} style={{ background: `${hex}22` }}>
                      <CartoonFurnitureArt itemId={item.id} size={92} variant="room" color={color} />
                    </div>
                    <div className="flex flex-1 flex-col p-3.5">
                      <h3 className="text-sm font-semibold text-slate-900">{item.name}</h3>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-slate-500">
                        <span className={`h-1.5 w-1.5 rounded-full ${tier.dot}`} />
                        {tier.label}
                        <span aria-hidden>·</span>
                        <span className="tabular-nums">{item.prestige} prestige</span>
                        {USABLE.has(item.id) && (
                          <>
                            <span aria-hidden>·</span>
                            <span>Lights up</span>
                          </>
                        )}
                      </p>
                      <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-600">{item.blurb}</p>
                      <div className="mt-2">
                        <ColorDots itemId={item.id} value={color} onPick={(s) => pickColor(item.id, owned, s)} size={14} />
                      </div>
                      <div className="mt-3 flex items-end justify-between gap-2">
                        <div>
                          <BridgeyPrice amount={item.price} size="sm" muted={!owned && !affordable} />
                          {!owned && !affordable && (
                            <p className="mt-1 text-[11px] font-medium text-slate-400 tabular-nums">
                              {(item.price - balance).toLocaleString()} more to go
                            </p>
                          )}
                        </div>
                        {owned ? (
                          <span className="badge-success">Owned</span>
                        ) : (
                          <button
                            type="button"
                            disabled={!affordable}
                            onClick={() => handlePurchase(() => buyRinkItem(item.id, preview[item.id]), item.name)}
                            className="btn-primary btn-sm"
                            title={affordable ? undefined : `${(item.price - balance).toLocaleString()} more Bridgeys needed`}
                          >
                            Buy
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
          )}
        </div>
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

function HouseStyleAction({
  equipped,
  owned,
  affordable,
  shortfall,
  onClick,
}: {
  equipped: boolean;
  owned: boolean;
  affordable: boolean;
  shortfall: number;
  onClick: () => void;
}) {
  if (equipped) return <span className="text-sm font-medium text-slate-500">Current home</span>;
  if (owned) {
    return (
      <button type="button" onClick={onClick} className="btn-secondary btn-sm">
        Move in
      </button>
    );
  }
  return (
    <button
      type="button"
      disabled={!affordable}
      onClick={onClick}
      className="btn-primary btn-sm"
      title={affordable ? undefined : `${shortfall.toLocaleString()} more Bridgeys needed`}
    >
      Buy
    </button>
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
