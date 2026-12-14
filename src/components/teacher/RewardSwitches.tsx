"use client";

import { useId, useState } from "react";
import {
  GOAL_PRICE_STEPS,
  MAX_OWN,
  PRICE_STEPS,
  REWARD_GROUPS,
  priceChoices,
  rewardArt,
  rewardGroup,
  type ClassReward,
  type RewardKind,
} from "@/lib/class-rewards";
import { RewardArt } from "@/components/RewardArt";

/**
 * The Controls tab's Rewards panel: every reward the class has, in its group,
 * each with an on/off switch and a price. Every class starts with all of
 * them on. Switches and prices wait for the tab's Save button; adding or
 * taking away one of the teacher's own happens at once.
 */
export function RewardSwitches({
  rewards,
  busy,
  onChange,
  onAddOwn,
  onRemoveOwn,
}: {
  /** With the unsaved switches and prices already applied. */
  rewards: ClassReward[];
  busy: boolean;
  onChange: (id: string, patch: { active?: boolean; cost?: number }) => void;
  onAddOwn: (title: string, cost: number, kind: RewardKind) => void;
  onRemoveOwn: (r: ClassReward) => void;
}) {
  const groups = [...REWARD_GROUPS, "Your own" as const]
    .map((g) => ({
      g,
      list: rewards.filter((r) => (r.custom && r.kind === "student" ? "Your own" : rewardGroup(r)) === g),
    }))
    .filter(({ list }) => list.length > 0);
  const ownCount = rewards.filter((r) => r.custom).length;
  const on = rewards.filter((r) => r.active).length;

  return (
    <div className="panel">
      <div className="panel-head">
        <h3 className="panel-title">Rewards</h3>
        <span className="text-xs text-slate-500">
          {on} of {rewards.length} on
        </span>
      </div>
      <ul className="divide-y divide-slate-100">
        {groups.map(({ g, list }) => {
          const onHere = list.filter((r) => r.active).length;
          const allOn = onHere === list.length;
          return (
            <li key={g}>
              <details>
                <summary className="flex min-h-11 cursor-pointer items-center gap-3 px-5 py-2.5 text-sm">
                  <span className="flex-1 font-medium text-slate-900">{g}</span>
                  <span className="text-xs text-slate-500">
                    {onHere} of {list.length} on
                  </span>
                </summary>
                <div className="px-5 pb-3">
                  <button
                    type="button"
                    className="mb-1 text-xs font-semibold text-bridge-700 underline-offset-2 hover:underline"
                    onClick={() => list.forEach((r) => onChange(r.id, { active: !allOn }))}
                  >
                    {allOn ? `Turn all ${g.toLowerCase()} off` : `Turn all ${g.toLowerCase()} on`}
                  </button>
                  <ul className="divide-y divide-slate-100">
                    {list.map((r) => (
                      <Row key={r.id} r={r} busy={busy} onChange={onChange} onRemove={r.custom ? () => onRemoveOwn(r) : undefined} />
                    ))}
                  </ul>
                </div>
              </details>
            </li>
          );
        })}
      </ul>
      {ownCount < MAX_OWN && <OwnReward busy={busy} onAdd={onAddOwn} />}
    </div>
  );
}

function Row({
  r,
  busy,
  onChange,
  onRemove,
}: {
  r: ClassReward;
  busy: boolean;
  onChange: (id: string, patch: { active?: boolean; cost?: number }) => void;
  onRemove?: () => void;
}) {
  const priceId = useId();
  const switchId = useId();
  return (
    <li className="flex flex-wrap items-center gap-3 py-2">
      <RewardArt art={rewardArt(r.title)} size={36} />
      <label htmlFor={switchId} className={`min-w-[9rem] flex-1 text-sm ${r.active ? "text-slate-900" : "text-slate-500"}`}>
        {r.title}
      </label>
      <label htmlFor={priceId} className="sr-only">
        Price of {r.title}
      </label>
      <select
        id={priceId}
        className="field min-h-11 w-auto py-1 pr-8 text-xs"
        value={r.cost}
        onChange={(e) => onChange(r.id, { cost: Number(e.target.value) })}
      >
        {priceChoices(r.cost, r.kind).map((p) => (
          <option key={p} value={p}>
            {p} Bridgeys
          </option>
        ))}
      </select>
      <span className={`w-7 text-xs font-medium ${r.active ? "text-slate-500" : "text-red-600"}`} aria-hidden>
        {r.active ? "On" : "Off"}
      </span>
      <span className="relative inline-flex min-h-11 items-center">
        <input
          id={switchId}
          type="checkbox"
          role="switch"
          checked={r.active}
          onChange={(e) => onChange(r.id, { active: e.target.checked })}
          className="peer sr-only"
        />
        <span
          aria-hidden
          className="relative h-5 w-9 shrink-0 rounded-full bg-slate-300 transition peer-checked:bg-bridge-600 peer-focus-visible:ring-2 peer-focus-visible:ring-bridge-400 after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-surface after:transition peer-checked:after:translate-x-4"
          onClick={() => onChange(r.id, { active: !r.active })}
        />
      </span>
      {onRemove && (
        <button
          type="button"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
          disabled={busy}
          aria-label={`Remove ${r.title}`}
          title="Remove"
          onClick={onRemove}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </li>
  );
}

function OwnReward({ busy, onAdd }: { busy: boolean; onAdd: (title: string, cost: number, kind: RewardKind) => void }) {
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<RewardKind>("student");
  const [cost, setCost] = useState(175);
  const nameId = useId();
  const kindId = useId();
  const priceId = useId();
  const clean = title.trim();
  const steps = kind === "class" ? GOAL_PRICE_STEPS : PRICE_STEPS;
  return (
    <form
      className="flex flex-wrap items-end gap-3 border-t border-slate-200 px-5 py-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!clean) return;
        onAdd(clean, cost, kind);
        setTitle("");
      }}
    >
      <RewardArt art={rewardArt(clean)} size={44} className="hidden sm:inline-flex" />
      <div className="min-w-[12rem] flex-1">
        <label htmlFor={nameId} className="text-sm font-medium text-slate-700">
          Your own
        </label>
        <input
          id={nameId}
          className="field mt-1 min-h-11 w-full"
          value={title}
          maxLength={60}
          placeholder="Pick the class playlist"
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>
      <div>
        <label htmlFor={kindId} className="text-sm font-medium text-slate-700">
          For
        </label>
        <select
          id={kindId}
          className="field mt-1 block min-h-11"
          value={kind}
          onChange={(e) => {
            const k = e.target.value === "class" ? "class" : "student";
            setKind(k);
            setCost(k === "class" ? 2300 : 175);
          }}
        >
          <option value="student">One student</option>
          <option value="class">Whole class</option>
        </select>
      </div>
      <div>
        <label htmlFor={priceId} className="text-sm font-medium text-slate-700">
          Price
        </label>
        <select id={priceId} className="field mt-1 block min-h-11" value={cost} onChange={(e) => setCost(Number(e.target.value))}>
          {steps.map((p) => (
            <option key={p} value={p}>
              {p} Bridgeys
            </option>
          ))}
        </select>
      </div>
      <button type="submit" className="btn-primary min-h-11" disabled={!clean || busy}>
        Add
      </button>
    </form>
  );
}
