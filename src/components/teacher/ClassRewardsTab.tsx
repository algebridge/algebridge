"use client";

import { useCallback, useEffect, useState } from "react";
import {
  decideClassReward,
  getClassRewardRequests,
  getClassRewards,
  rewardArt,
  type ClassReward,
  type RewardRequest,
} from "@/lib/class-rewards";
import { RewardArt } from "@/components/RewardArt";
import type { ClassInfo } from "@/types";

/**
 * Rewards: what is waiting to be handed over, how the class goals are
 * filling, and the last two weeks. Which rewards are on, and their prices,
 * live in Controls (onOpenControls). Short on purpose (teacher screens carry
 * no explanations).
 */
export function ClassRewardsTab({
  classInfo,
  onWaitingChange,
  onOpenControls,
}: {
  classInfo: ClassInfo;
  onWaitingChange?: (n: number) => void;
  onOpenControls?: () => void;
}) {
  const [rewards, setRewards] = useState<ClassReward[]>([]);
  const [requests, setRequests] = useState<RewardRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [said, setSaid] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [r, q] = await Promise.all([getClassRewards(classInfo.id), getClassRewardRequests(classInfo.id)]);
    setRewards(r.rewards);
    setError(r.error);
    setRequests(q);
    setLoading(false);
  }, [classInfo.id]);

  useEffect(() => {
    setLoading(true);
    void load();
    // New requests arrive while the tab is open in class.
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, 30000);
    return () => window.clearInterval(id);
  }, [load]);

  const waiting = requests.filter((q) => q.status === "pending");
  const history = requests.filter((q) => q.status !== "pending").slice(0, 20);
  const goals = rewards.filter((r) => r.kind === "class" && r.active);
  const onCount = rewards.filter((r) => r.kind === "student" && r.active).length;

  useEffect(() => {
    onWaitingChange?.(waiting.length);
  }, [waiting.length, onWaitingChange]);

  async function run(done: string, task: () => Promise<string | null>) {
    setBusy(true);
    setError(null);
    const err = await task();
    setBusy(false);
    if (err) setError(err);
    else setSaid(done);
    await load();
  }

  if (loading) return <p className="py-8 text-center text-sm text-slate-500">Loading…</p>;

  return (
    <div className="space-y-5" aria-busy={busy}>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      <section className="panel" aria-labelledby="rw-waiting">
        <div className="panel-head">
          <h2 id="rw-waiting" className="panel-title">
            Waiting
          </h2>
          <span className="text-sm text-slate-500">{waiting.length}</span>
        </div>
        {waiting.length === 0 ? (
          <p className="px-5 py-4 text-sm text-slate-500">Nothing waiting.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {waiting.map((q) => {
              const who = q.forClass ? "the whole class" : q.studentName;
              return (
                <li key={q.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                  <RewardArt art={rewardArt(q.title)} size={44} />
                  <p className="min-w-0 flex-1 text-sm text-slate-700">
                    <span className="font-semibold text-slate-900">{q.studentName}</span> · {q.title}
                    <span className="block text-xs text-slate-500">
                      {q.cost} Bridgeys · {ago(q.createdAt)}
                    </span>
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="btn-primary min-h-11"
                      disabled={busy}
                      aria-label={`Given: ${q.title} for ${who}`}
                      onClick={() => run(`Marked given for ${who}.`, () => decideClassReward(q.id, "given"))}
                    >
                      Given
                    </button>
                    <button
                      type="button"
                      className="btn-secondary min-h-11"
                      disabled={busy}
                      aria-label={`Decline ${q.title} for ${who}. The Bridgeys go back.`}
                      onClick={() => run(`Declined. The Bridgeys go back.`, () => decideClassReward(q.id, "declined"))}
                    >
                      Decline
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {goals.length > 0 && (
        <section className="panel" aria-labelledby="rw-goals">
          <div className="panel-head">
            <h2 id="rw-goals" className="panel-title">
              Class goals
            </h2>
          </div>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3 p-4">
            {goals.map((g) => {
              const pct = Math.min(100, Math.round((g.raised / g.cost) * 100));
              return (
                <li key={g.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-surface p-3">
                  <RewardArt art={rewardArt(g.title)} size={48} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium leading-snug text-slate-900">{g.title}</p>
                    <div
                      role="progressbar"
                      aria-label={`${g.title}: ${g.raised} of ${g.cost} Bridgeys`}
                      aria-valuemin={0}
                      aria-valuemax={g.cost}
                      aria-valuenow={g.raised}
                      className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100"
                    >
                      <div className="h-full rounded-full bg-bridge-500" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {g.raised} of {g.cost}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {onOpenControls && (
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm text-slate-600">{onCount} rewards on</span>
          <button type="button" className="btn-secondary min-h-11" onClick={onOpenControls}>
            Change rewards
          </button>
        </div>
      )}

      {history.length > 0 && (
        <details className="panel">
          <summary className="cursor-pointer px-5 py-3 text-sm font-semibold text-slate-700">History</summary>
          <ul className="divide-y divide-slate-100 border-t border-slate-100">
            {history.map((q) => (
              <li key={q.id} className="flex items-center gap-3 px-5 py-2.5 text-sm">
                <span className="min-w-0 flex-1 truncate text-slate-700">
                  {q.studentName} · {q.title}
                </span>
                <span className={q.status === "given" ? "font-medium text-emerald-700" : "text-slate-500"}>
                  {STATUS[q.status]}
                </span>
                <span className="w-20 text-right text-xs text-slate-500">{ago(q.decidedAt ?? q.createdAt)}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

const STATUS: Record<RewardRequest["status"], string> = {
  pending: "Waiting",
  given: "Given",
  declined: "Declined",
  cancelled: "Cancelled",
};

function ago(iso: string): string {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return "";
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  return `${Math.round(h / 24)} d ago`;
}
