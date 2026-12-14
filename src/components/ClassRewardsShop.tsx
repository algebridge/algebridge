"use client";

import { useCallback, useEffect, useState } from "react";
import { spendable } from "@/lib/bridgeys";
import { getProgress, PROGRESS_UPDATED_EVENT } from "@/lib/progress";
import {
  askForReward,
  cancelRewardRequest,
  claimClassRewardRefunds,
  getClassRewards,
  getMyRewardRequests,
  MAX_WAITING,
  type ClassReward,
  type RewardRequest,
} from "@/lib/class-rewards";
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
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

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

  async function ask(r: ClassReward) {
    setBusy(r.id);
    setNote(null);
    const res = await askForReward(r);
    setBusy(null);
    setNote({ ok: res.ok, text: res.message });
    if (res.ok) fireConfetti("small");
    await load();
  }

  async function cancel(q: RewardRequest) {
    setBusy(q.id);
    const err = await cancelRewardRequest(q.id);
    setBusy(null);
    if (err) setNote({ ok: false, text: err });
    await load();
  }

  return (
    <div className="border-t border-slate-100 px-5 py-4">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-900">Class rewards</h3>
        <span className="text-xs text-slate-500">
          You have <span className="font-semibold text-slate-800">{Number.isFinite(balance) ? balance : "unlimited"}</span> Bridgeys
        </span>
      </div>

      {rewards.length > 0 && (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-2">
          {rewards.map((r) => {
            const short = Number.isFinite(balance) && balance < r.cost;
            return (
              <li key={r.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-surface px-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900">{r.title}</p>
                  <p className="text-xs text-slate-500">{r.cost} Bridgeys</p>
                </div>
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  disabled={busy !== null || short || atLimit}
                  title={short ? `${r.cost - balance} more Bridgeys to go` : atLimit ? `${MAX_WAITING} are waiting for your teacher` : undefined}
                  onClick={() => ask(r)}
                >
                  {short ? `${r.cost - balance} to go` : "Get it"}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-2 min-h-5 text-sm" aria-live="polite">
        {note && <span className={note.ok ? "text-emerald-700" : "text-red-600"}>{note.text}</span>}
      </p>

      {mine.length > 0 && (
        <ul className="mt-1 space-y-1.5">
          {mine.slice(0, 6).map((q) => (
            <li key={q.id} className="flex items-center gap-2 text-sm">
              <span className="min-w-0 flex-1 truncate text-slate-700">{q.title}</span>
              <span className={STATUS_CLASS[q.status]}>{STATUS_TEXT[q.status]}</span>
              {q.status === "pending" && (
                <button
                  type="button"
                  className="rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100"
                  disabled={busy !== null}
                  onClick={() => cancel(q)}
                >
                  Cancel
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const STATUS_TEXT: Record<RewardRequest["status"], string> = {
  pending: "Waiting for your teacher",
  given: "Given",
  declined: "Declined, Bridgeys back",
  cancelled: "Cancelled, Bridgeys back",
};

const STATUS_CLASS: Record<RewardRequest["status"], string> = {
  pending: "text-xs font-medium text-amber-700",
  given: "text-xs font-medium text-emerald-700",
  declined: "text-xs text-slate-500",
  cancelled: "text-xs text-slate-500",
};
