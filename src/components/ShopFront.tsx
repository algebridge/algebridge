"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ClassRewardsShop } from "@/components/ClassRewardsShop";
import { TeacherOffPanel } from "@/components/SchoolModePanel";
import { BridgeysLogo } from "@/components/house/BridgeysLogo";
import { HouseShop, type HouseShelf } from "@/components/house/HouseShop";
import { TitlesPanel } from "@/components/house/TitlesPanel";
import type { ClassShelves } from "@/lib/class-shelves";
import { openShelf, shopShelves, type ShopShelf } from "@/lib/shop";
import type { UserProgress } from "@/types";

export interface ShopFrontProps {
  progress: UserProgress;
  onUpdate: () => void;
  /** The founder's allowance: nothing is charged. */
  unlimited?: boolean;
  /** The team games are off, so nothing for the rink is sold. */
  school?: boolean;
  /** The student's teacher turned Bridgey House off: only their class's rewards are sold. */
  houseOff?: boolean;
  classes: ClassShelves;
  /** A signed-in student who could join a class with a code. */
  canJoin?: boolean;
}

/**
 * The shop (/shop): everything Bridgeys buy, in one place, one shelf at a
 * time. A student in a class sees their class's rewards first; then the
 * furniture, houses, garden, titles and rink pieces the house sells.
 */
export function ShopFront({ progress, onUpdate, unlimited = false, school = false, houseOff = false, classes, canJoin = false }: ShopFrontProps) {
  const [asked, setAsked] = useState<string | null>(null);
  const shelves = shopShelves({ hasClass: classes.shelves.length > 0, houseOff, school });
  const open = openShelf(shelves, asked);
  const balance = unlimited ? Infinity : progress.bridgeys ?? 0;

  /** The shelf goes in the address, so it can be linked to and the menu's Shop starts over. */
  function choose(id: ShopShelf) {
    setAsked(id);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", id);
      window.history.replaceState(null, "", url);
    } catch {
      /* the shelf still opens */
    }
  }

  if (open === null) return <TeacherOffPanel feature="house" label="The shop" />;

  return (
    <div className="space-y-5">
      <Suspense fallback={null}>
        <ShelfFromAddress onShelf={setAsked} />
      </Suspense>

      <div className="panel">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 p-5">
          <div>
            <h1 className="page-title">Shop</h1>
            <p className="mt-1 text-sm text-slate-600">
              {houseOff
                ? "Spend your Bridgeys on your class's rewards."
                : classes.shelves.length > 0
                  ? "Spend your Bridgeys on class rewards, your house and your title."
                  : "Spend your Bridgeys on your house and your title."}
            </p>
            {canJoin && !classes.inClass && (
              <p className="mt-1 text-sm text-slate-600">
                Have a class code?{" "}
                <Link href="/classes" className="font-semibold text-bridge-600 hover:underline">
                  Join your class
                </Link>{" "}
                to see its rewards here.
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <div className="flex items-center gap-2.5">
              <BridgeysLogo size={32} />
              <div>
                <p className="font-display text-3xl leading-none tracking-tight text-slate-900 tabular-nums">
                  {unlimited ? "Unlimited" : balance.toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-slate-600">Bridgeys to spend</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Link href="/" className="btn-secondary min-h-11">
                Earn more
              </Link>
              {!houseOff && (
                <Link href="/house" className="btn-secondary min-h-11">
                  My house
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {shelves.length > 1 && (
        <div
          role="tablist"
          aria-label="Shop shelves"
          className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 sm:inline-flex"
          onKeyDown={(e) => {
            // One Tab stop; the arrow keys, Home and End move between shelves.
            const at = shelves.findIndex((s) => s.id === open);
            const n = shelves.length;
            const to = e.key === "ArrowRight" ? (at + 1) % n : e.key === "ArrowLeft" ? (at + n - 1) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
            if (to < 0) return;
            e.preventDefault();
            choose(shelves[to].id);
            (e.currentTarget.children[to] as HTMLElement | undefined)?.focus();
          }}
        >
          {shelves.map((s) => {
            const active = s.id === open;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                id={`shelf-${s.id}`}
                aria-selected={active}
                aria-controls="shop-shelf"
                tabIndex={active ? 0 : -1}
                onClick={() => choose(s.id)}
                className={`min-h-11 flex-1 whitespace-nowrap rounded-lg px-4 text-sm font-semibold transition sm:flex-none ${
                  active ? "bg-surface text-bridge-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      )}

      <div
        id="shop-shelf"
        role={shelves.length > 1 ? "tabpanel" : undefined}
        aria-labelledby={shelves.length > 1 ? `shelf-${open}` : undefined}
      >
        {open === "class" ? (
          <div className="space-y-5">
            {classes.shelves.map((c) => (
              <div key={c.id} className="panel">
                <div className="panel-head">
                  <h2 className="panel-title">
                    {c.name}
                    {c.period && <span className="font-normal text-slate-600"> · {c.period}</span>}
                  </h2>
                  <p className="text-xs text-slate-600">Your teacher hands these over in class</p>
                </div>
                <ClassRewardsShop classId={c.id} stock={c} />
              </div>
            ))}
          </div>
        ) : open === "titles" ? (
          <TitlesPanel progress={progress} balance={balance} school={school} onUpdate={onUpdate} />
        ) : (
          <HouseShop progress={progress} onUpdate={onUpdate} unlimited={unlimited} school={school} shelf={open satisfies HouseShelf} />
        )}
      </div>
    </div>
  );
}

/** Follows ?tab= in the address, in its own Suspense boundary so the shop still renders on the server. */
function ShelfFromAddress({ onShelf }: { onShelf: (id: string | null) => void }) {
  const asked = useSearchParams().get("tab");
  useEffect(() => onShelf(asked), [asked, onShelf]);
  return null;
}
