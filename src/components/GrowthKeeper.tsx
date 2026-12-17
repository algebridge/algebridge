"use client";

import { useEffect, useRef } from "react";
import { useAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/client";
import { awardBridgeys } from "@/lib/bridgeys";
import { getProgress, saveProgress } from "@/lib/progress";
import { showToast, fireConfetti } from "@/lib/notify";
import { schoolModeNow } from "@/lib/school-mode";
import { captureLanding, forgetInvite, storedInvite, storedSource } from "@/lib/source";
import { claimReferralRewards, recordReferral } from "@/lib/referrals";
import { claimClassRewardRefunds } from "@/lib/class-rewards";

/** How often a signed-in student asks whether an invite has paid out. */
const CLAIM_EVERY_MS = 10 * 60 * 1000;
const CLAIMED_AT_KEY = "ab-invite-claimed-at";
const REFUND_AT_KEY = "ab-class-refunds-at";
/** Long enough to cover a confirmation email opened the next day. */
const NEW_ACCOUNT_MS = 2 * 24 * 60 * 60 * 1000;

/**
 * Three small jobs with no screen of their own (src/lib/source.ts, referrals.ts):
 * 1. On every page load, remember where this browser came from and any invite.
 * 2. When a new account signs in, write that source to its metadata and tell
 *    the database whose invite brought it.
 * 3. Once progress has loaded, collect any Bridgeys an invite has earned.
 */
export function GrowthKeeper() {
  const { user, configured, progressLoaded } = useAuth();
  const tagged = useRef<string | null>(null);
  const claiming = useRef(false);

  useEffect(() => {
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
    captureLanding(
      { search: window.location.search, referrer: document.referrer, ownHost: window.location.hostname },
      nav.globalPrivacyControl === true
    );
  }, []);

  // 2. A new account: its source and its inviter, once.
  useEffect(() => {
    if (!configured || !user || tagged.current === user.id) return;
    tagged.current = user.id;
    const made = Date.parse(user.created_at ?? "");
    if (!Number.isFinite(made) || Date.now() - made > NEW_ACCOUNT_MS) return;
    const supabase = createClient();
    if (!supabase) return;
    const meta = (user.user_metadata ?? {}) as { signup_source?: unknown };
    const source = storedSource();
    void (async () => {
      if (source && typeof meta.signup_source !== "string") {
        await supabase.auth.updateUser({ data: { signup_source: source } }).catch(() => null);
      }
      const invite = storedInvite();
      if (invite && !schoolModeNow()) {
        await recordReferral(supabase, invite).catch(() => false);
        forgetInvite();
      }
    })();
  }, [configured, user]);

  // 3. Invite rewards, into this student's own Bridgeys.
  useEffect(() => {
    if (!configured || !user || !progressLoaded || claiming.current || schoolModeNow()) return;
    let last = 0;
    try {
      last = Number(sessionStorage.getItem(`${CLAIMED_AT_KEY}:${user.id}`)) || 0;
    } catch {
      /* no session storage: ask once per page load */
    }
    if (Date.now() - last < CLAIM_EVERY_MS) return;
    const supabase = createClient();
    if (!supabase) return;
    claiming.current = true;
    void (async () => {
      try {
        const claim = await claimReferralRewards(supabase).catch(() => null);
        try {
          sessionStorage.setItem(`${CLAIMED_AT_KEY}:${user.id}`, String(Date.now()));
        } catch {
          /* fine */
        }
        if (!claim || claim.bridgeys <= 0) return;
        const progress = getProgress();
        awardBridgeys(progress, claim.bridgeys);
        saveProgress(progress);
        const friends = claim.friends;
        showToast({
          tone: "reward",
          icon: "groups",
          title: `+${claim.bridgeys} Bridgeys`,
          description:
            friends > 0 && claim.welcome
              ? `For ${friends} ${friends === 1 ? "friend" : "friends"} you invited, plus your welcome gift.`
              : friends > 0
                ? `${friends === 1 ? "A friend" : `${friends} friends`} you invited finished a skill.`
                : "Your welcome gift for joining through a friend's invite.",
        });
        fireConfetti("small");
      } finally {
        claiming.current = false;
      }
    })();
  }, [configured, user, progressLoaded]);

  // 4. Class rewards a teacher declined (or the student cancelled) give their
  // Bridgeys back. Class members included, so no school-mode check here.
  const refunding = useRef(false);
  useEffect(() => {
    if (!configured || !user || !progressLoaded || refunding.current) return;
    const key = `${REFUND_AT_KEY}:${user.id}`;
    try {
      if (Date.now() - (Number(sessionStorage.getItem(key)) || 0) < CLAIM_EVERY_MS) return;
      sessionStorage.setItem(key, String(Date.now()));
    } catch {
      /* no session storage: ask once per page load */
    }
    refunding.current = true;
    void claimClassRewardRefunds()
      .then((back) => {
        if (back > 0) {
          showToast({ tone: "reward", icon: "spark", title: `+${back} Bridgeys back`, description: "From a class reward that was declined or cancelled." });
        }
      })
      .finally(() => {
        refunding.current = false;
      });
  }, [configured, user, progressLoaded]);

  return null;
}
