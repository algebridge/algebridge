"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { spendable } from "@/lib/bridgeys";
import { getProgress, PROGRESS_UPDATED_EVENT } from "@/lib/progress";
import {
  askForReward,
  cancelRewardRequest,
  claimClassRewardRefunds,
  getClassRewards,
  getMyRewardRequests,
  MAX_WAITING,
  rewardArt,
  type ClassReward,
  type RewardRequest,
} from "@/lib/class-rewards";
import { RewardArt } from "@/components/RewardArt";
import { prefersReducedMotion } from "@/lib/display";
import { fireConfetti, showToast } from "@/lib/notify";

/**
 * A class's rewards on the student's Classes page: what the teacher offers
 * for Bridgeys, and what this student asked for. Shows nothing until the
 * teacher lists a reward.
 */
export function ClassRewardsShop({ classId }: { classId: string }) {
  const [rewards, setRewards] = useState<ClassReward[]>([]);
  const [mine, setMine] = useState<RewardRequest[]>([]);
  const [balance, setBalance] = useState(0);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const headingId = useId();

  const load = useCallback(async () => {
    const back = await claimClassRewardRefunds();
    if (back > 0) {
      showToast({ tone: "reward", icon: "spark", title: `+${back} Bridgeys back`, description: "From a class reward that was declined or cancelled." });
    }
    const [r, m] = await Promise.all([getClassRewards(classId), getMyRewardRequests(classId)]);
    setRewards(r.rewards);
    setMine(m);
  }, [classId]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const read = () => setBalance(spendable(getProgress()));
    read();
    window.addEventListener(PROGRESS_UPDATED_EVENT, read);
    return () => window.removeEventListener(PROGRESS_UPDATED_EVENT, read);
  }, []);

  if (rewards.length === 0 && mine.length === 0) return null;

  const waiting = mine.filter((q) => q.status === "pending");
  const atLimit = waiting.length >= MAX_WAITING;
  const unlimited = !Number.isFinite(balance);

  async function ask(r: ClassReward) {
    setBusy(true);
    setNote(null);
    const res = await askForReward(r);
    setBusy(false);
    setNote({ ok: res.ok, text: res.message });
    if (res.ok && !prefersReducedMotion()) fireConfetti("small");
    await load();
  }

  async function cancel(q: RewardRequest) {
    setBusy(true);
    const err = await cancelRewardRequest(q.id);
    setBusy(false);
    setNote(err ? { ok: false, text: err } : { ok: true, text: `Cancelled. ${q.cost} Bridgeys are on their way back.` });
    await load();
  }

  return (
    <section className="border-t border-slate-100 px-5 py-4" aria-labelledby={headingId} aria-busy={busy}>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h3 id={headingId} className="text-base font-semibold text-slate-900">
          Class rewards
        </h3>
        <p className="text-sm text-slate-600">
          You have <span className="font-semibold text-slate-900">{unlimited ? "unlimited" : balance}</span> Bridgeys
        </p>
      </div>

      {rewards.length > 0 && (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-3">
          {rewards.map((r) => {
            const short = !unlimited && balance < r.cost;
            const pct = unlimited ? 100 : Math.min(100, Math.round((balance / r.cost) * 100));
            return (
              <li key={r.id} className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-surface p-3 text-center">
                <RewardArt art={rewardArt(r.title)} size={64} />
                <p className="text-sm font-medium leading-snug text-slate-900">{r.title}</p>
                <p className="text-xs text-slate-600">{r.cost} Bridgeys</p>
                {short ? (
                  <div className="mt-auto w-full">
                    <div
                      className="h-2 w-full overflow-hidden rounded-full bg-slate-100"
                      role="progressbar"
                      aria-label={`Saving for ${r.title}`}
                      aria-valuemin={0}
                      aria-valuemax={r.cost}
                      aria-valuenow={balance}
                      aria-valuetext={`${balance} of ${r.cost} Bridgeys`}
                    >
                      <div className="h-full rounded-full bg-bridge-500" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="mt-1.5 text-xs font-medium text-slate-600">{r.cost - balance} to go</p>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn-primary mt-auto min-h-11 w-full"
                    disabled={busy || atLimit}
                    aria-label={`Get ${r.title} for ${r.cost} Bridgeys`}
                    onClick={() => ask(r)}
                  >
                    Get it
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-3 min-h-5 text-sm" role="status">
        {note ? (
          <span className={note.ok ? "text-emerald-700" : "text-red-700"}>{note.text}</span>
        ) : atLimit ? (
          <span className="text-slate-600">
            {MAX_WAITING} are waiting for your teacher. Ask for more once they hand one over.
          </span>
        ) : null}
      </p>

      {mine.length > 0 && (
        <>
          <h4 className="mt-2 text-sm font-semibold text-slate-900">Yours</h4>
          <ul className="mt-2 space-y-2">
            {mine.slice(0, 6).map((q) => (
              <li key={q.id} className="flex items-center gap-3">
                <RewardArt art={rewardArt(q.title)} size={36} />
                <span className="min-w-0 flex-1 truncate text-sm text-slate-800">{q.title}</span>
                <span className={STATUS_CLASS[q.status]}>{STATUS_TEXT[q.status]}</span>
                {q.status === "pending" && (
                  <button
                    type="button"
                    className="btn-ghost min-h-11 px-3 text-xs"
                    disabled={busy}
                    aria-label={`Cancel ${q.title} and get ${q.cost} Bridgeys back`}
                    onClick={() => cancel(q)}
                  >
                    Cancel
                  </button>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

const STATUS_TEXT: Record<RewardRequest["status"], string> = {
  pending: "Waiting for your teacher",
  given: "Given",
  declined: "Declined, Bridgeys back",
  cancelled: "Cancelled, Bridgeys back",
};

const STATUS_CLASS: Record<RewardRequest["status"], string> = {
  pending: "rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800",
  given: "rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800",
  declined: "text-xs text-slate-600",
  cancelled: "text-xs text-slate-600",
};
