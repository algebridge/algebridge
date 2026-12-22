"use client";

import { useEffect, useState } from "react";
import { collectClassRefunds } from "@/components/ClassRewardsShop";
import { useClassBlocked, useSchoolOff } from "@/components/SchoolModePanel";
import { ShopFront } from "@/components/ShopFront";
import { useAuth } from "@/lib/auth";
import { hasUnlimitedBridgeys } from "@/lib/bridgeys";
import { getClassShelves, NO_SHELVES, type ClassShelves } from "@/lib/class-shelves";
import { getProgress, PROGRESS_UPDATED_EVENT } from "@/lib/progress";
import type { UserProgress } from "@/types";

/** Slow school wifi does not keep the shop shut: it opens without the class, which joins when it arrives. */
const CLASS_WAIT_MS = 4000;

/**
 * /shop: everything Bridgeys buy, one click from the menu. This page reads
 * the save and the student's classes; components/ShopFront.tsx is the shop.
 */
export default function ShopPage() {
  const { user, profile, loading } = useAuth();
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [unlimited, setUnlimited] = useState(false);
  const [classes, setClasses] = useState<ClassShelves | null>(null);
  const blocked = useClassBlocked();
  const school = useSchoolOff("leaderboard") || blocked.has("leaderboard") || blocked.has("games");

  function refresh() {
    setProgress(getProgress());
    setUnlimited(hasUnlimitedBridgeys());
  }

  useEffect(() => {
    refresh();
    window.addEventListener(PROGRESS_UPDATED_EVENT, refresh);
    return () => window.removeEventListener(PROGRESS_UPDATED_EVENT, refresh);
  }, []);

  const userId = user?.id;
  useEffect(() => {
    if (loading) return;
    if (!userId) {
      setClasses(NO_SHELVES);
      return;
    }
    let here = true;
    const open = window.setTimeout(() => here && setClasses((c) => c ?? { inClass: true, shelves: [] }), CLASS_WAIT_MS);
    collectClassRefunds()
      .then(getClassShelves)
      .then((s) => here && setClasses(s))
      .catch(() => here && setClasses((c) => c ?? { inClass: true, shelves: [] }));
    return () => {
      here = false;
      window.clearTimeout(open);
    };
  }, [loading, userId]);

  if (!progress || !classes) {
    return (
      <div className="space-y-4" aria-busy="true">
        <h1 className="sr-only">Shop</h1>
        <div className="h-24 animate-pulse rounded-xl bg-slate-100" />
        <div className="h-12 w-full max-w-lg animate-pulse rounded-lg bg-slate-100" />
        <div className="h-64 animate-pulse rounded-xl bg-slate-100" />
      </div>
    );
  }

  return (
    <ShopFront
      progress={progress}
      onUpdate={refresh}
      unlimited={unlimited}
      school={school}
      houseOff={blocked.has("house")}
      classes={classes}
      canJoin={!!user && (profile?.role ?? "student") === "student"}
    />
  );
}
