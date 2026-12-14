"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/client";
import { useSchoolMode } from "@/components/SchoolModePanel";
import { inviteUrl } from "@/lib/source";
import {
  myReferralCode,
  referralStatus,
  REFERRAL_BRIDGEYS,
  REFERRAL_WEEKLY_CAP,
  REFERRAL_WELCOME,
  type ReferralStatus,
} from "@/lib/referrals";

/**
 * A student's invite link: a friend who joins with it and finishes their first
 * skill earns the student 100 Bridgeys and the friend 50 (rules in
 * supabase/schema-2026-12-14-referrals.sql; payout in GrowthKeeper).
 */
export default function InvitePage() {
  const { user, loading } = useAuth();
  const school = useSchoolMode();
  const [code, setCode] = useState<string | null>(null);
  const [status, setStatus] = useState<ReferralStatus | null>(null);
  const [failed, setFailed] = useState(false);
  const [note, setNote] = useState("");
  const [origin, setOrigin] = useState("https://learn.algebridge.org");

  useEffect(() => setOrigin(window.location.origin), []);

  useEffect(() => {
    if (!user || school) return;
    const supabase = createClient();
    if (!supabase) return;
    let live = true;
    void (async () => {
      const c = await myReferralCode(supabase);
      const s = await referralStatus(supabase);
      if (!live) return;
      setCode(c);
      setStatus(s);
      setFailed(!c);
    })();
    return () => {
      live = false;
    };
  }, [user, school]);

  if (loading) return <p className="py-12 text-center text-sm text-slate-500">Loading…</p>;

  if (!user) {
    return (
      <div className="mx-auto max-w-md space-y-4 py-6 text-center">
        <h1 className="page-title">Invite friends, earn Bridgeys</h1>
        <p className="page-subtitle mx-auto">Sign in to get your own invite link.</p>
        <Link href="/login?mode=signin" className="btn-primary">
          Sign in
        </Link>
      </div>
    );
  }

  if (school) {
    return (
      <div className="mx-auto max-w-md space-y-3 py-6 text-center">
        <h1 className="page-title">Invite friends</h1>
        <p className="page-subtitle mx-auto">Invite links are part of personal accounts. School accounts stay with their class.</p>
      </div>
    );
  }

  const link = code ? inviteUrl(origin, code) : "";

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setNote("Copied. Send it to a friend.");
    } catch {
      setNote("Select the link and copy it.");
    }
  }

  async function share() {
    try {
      await navigator.share({
        title: "Algebridge",
        text: "Practice math with me on Algebridge. It's free:",
        url: link,
      });
    } catch {}
  }

  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";
  const waiting = status ? Math.max(0, status.joined - status.counted) : 0;

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <header>
        <p className="eyebrow">Rewards</p>
        <h1 className="page-title">Invite friends, earn Bridgeys</h1>
        <p className="page-subtitle">
          Send your link to a friend. When they make an account with it and finish their first skill, you get{" "}
          <span className="font-semibold text-slate-900">{REFERRAL_BRIDGEYS} Bridgeys</span> and they get{" "}
          <span className="font-semibold text-slate-900">{REFERRAL_WELCOME}</span>.
        </p>
      </header>

      <section className="card space-y-3 p-5">
        <p className="text-sm font-semibold text-slate-900">Your invite link</p>
        {code ? (
          <>
            <input
              readOnly
              value={link}
              aria-label="Your invite link"
              onFocus={(e) => e.currentTarget.select()}
              className="field min-h-11 w-full font-mono text-sm"
            />
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={copy} className="btn-primary min-h-11">
                Copy link
              </button>
              {canShare && (
                <button type="button" onClick={share} className="btn-secondary min-h-11">
                  Share
                </button>
              )}
            </div>
            <p className="min-h-5 text-sm text-slate-600" aria-live="polite">
              {note}
            </p>
          </>
        ) : failed ? (
          <p className="text-sm text-slate-600">Your link is on its way. Try this page again in a minute.</p>
        ) : (
          <p className="text-sm text-slate-500">Making your link…</p>
        )}
      </section>

      {status && (
        <section className="card grid grid-cols-3 gap-3 p-5 text-center">
          <div>
            <p className="text-2xl font-bold text-slate-900">{status.joined}</p>
            <p className="text-xs text-slate-500">joined with your link</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900">{waiting}</p>
            <p className="text-xs text-slate-500">working on a first skill</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900">{status.paid * REFERRAL_BRIDGEYS}</p>
            <p className="text-xs text-slate-500">Bridgeys earned</p>
          </div>
        </section>
      )}

      <section className="space-y-1.5 text-sm text-slate-600">
        <p className="font-semibold text-slate-900">How it works</p>
        <p>Your friend opens your link and makes a free account.</p>
        <p>The Bridgeys arrive once they finish one skill, so it counts real practice.</p>
        <p>Up to {REFERRAL_WEEKLY_CAP} friends pay out each week. More friends wait their turn and pay the week after.</p>
        <p>
          Spend Bridgeys in the{" "}
          <Link href="/house" className="font-medium text-bridge-600 hover:underline">
            Bridgey House
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
