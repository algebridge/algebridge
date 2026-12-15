"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { MathText } from "@/components/PromptText";
import { units } from "@/data/curriculum";
import { cleanCode, cleanName, isCode, makeCode } from "@/lib/arena-live";
import { useAuth } from "@/lib/auth";
import { splitName } from "@/lib/name";
import { fireConfetti } from "@/lib/notify";
import { useSound } from "@/hooks/useSound";
import {
  ALARM_COST,
  BRACE_COST,
  BUILD_COST,
  CUT_COST,
  DARK_COST,
  DARK_MS,
  EJECT_MS,
  FRAME_COST,
  JAM_COST,
  MAX_PLAYERS,
  MIN_PLAYERS,
  REVEAL_MS,
  SCAN_COST,
  SETTING_CHOICES,
  SKIP,
  STREAK_EVERY,
  WRONG_LOCK_MS,
  maxImposters,
  type Claim,
  type Settings,
  type ClaimKind,
  type PrivateView,
  type PublicPlayer,
  type PublicView,
} from "@/lib/night-shift/engine";
import { useRoom, type Room } from "@/lib/night-shift/use-room";
import { getContinueLearning } from "@/lib/progress";
import { BridgeScene, CREW_COLORS, Helmet } from "./Scene";

/**
 * Night Shift (lib/night-shift/engine.ts for the rules, wire.ts and
 * use-room.ts for the room): start a crew, or join one with a code.
 * Everyone plays on their own screen, since a role is a secret.
 */

function myId(): string {
  try {
    const saved = window.sessionStorage.getItem("ns-id");
    if (saved) return saved;
    const id = crypto.randomUUID();
    window.sessionStorage.setItem("ns-id", id);
    return id;
  } catch {
    return `p${Date.now()}${Math.floor(Math.random() * 1e6)}`;
  }
}

export function NightShift() {
  const { profile } = useAuth();
  const profileName = splitName(profile?.displayName).first || "";
  const [seat, setSeat] = useState<{ code: string; name: string; host: boolean; id: string } | null>(null);
  const [joining, setJoining] = useState(false);
  const [startCode, setStartCode] = useState("");

  // ?code=ABCDEF (the link a host shares) opens the join form with the code in.
  useEffect(() => {
    const c = cleanCode(new URLSearchParams(window.location.search).get("code") ?? "");
    if (isCode(c)) {
      setStartCode(c);
      setJoining(true);
    }
  }, []);

  if (seat) return <RoomScreen key={seat.code} code={seat.code} me={seat} isHost={seat.host} onLeave={() => setSeat(null)} />;
  return (
    <Entrance
      profileName={profileName}
      joining={joining}
      startCode={startCode}
      onJoining={setJoining}
      onHost={(name) => setSeat({ code: makeCode(), name, host: true, id: myId() })}
      onJoin={(code, name) => setSeat({ code, name, host: false, id: myId() })}
    />
  );
}

// ---------------------------------------------------------------------------
// The way in
// ---------------------------------------------------------------------------

function Entrance({
  profileName,
  joining,
  startCode,
  onJoining,
  onHost,
  onJoin,
}: {
  profileName: string;
  joining: boolean;
  startCode: string;
  onJoining: (v: boolean) => void;
  onHost: (name: string) => void;
  onJoin: (code: string, name: string) => void;
}) {
  const [name, setName] = useState("");
  const [code, setCode] = useState(startCode);
  useEffect(() => setCode(startCode), [startCode]);
  // A signed-in student plays under their own first name; nobody types a name for them.
  const shown = profileName || cleanName(name);
  const [demo, setDemo] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setDemo((d) => (d >= 30 ? 0 : d + 1)), 420);
    return () => window.clearInterval(id);
  }, []);
  // The demo bridge builds itself, then loses a few planks, the way a night goes.
  const demoPlanks = demo < 14 ? demo : demo < 16 ? 10 : Math.min(24, demo - 6);

  return (
    <div className="space-y-5">
      <section className="ns-stage">
        <BridgeScene planks={demoPlanks} target={24} round={2} rounds={5} />
        <div className="relative px-5 pb-7 sm:px-9">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-200/90">A game of trust for 4 to {MAX_PLAYERS}</p>
          <h1 className="ns-title mt-1 font-brand leading-[0.95] tracking-wide">Night Shift</h1>
          <p className="mt-3 max-w-xl text-base text-slate-200 sm:text-lg">
            Your crew has one night to build the bridge. Every right answer is a bolt. But somebody on the crew is an imposter, and their bolts cut the cables.
          </p>

          <div className="mt-6 max-w-xl space-y-3">
            {!profileName && (
              <label className="block">
                <span className="text-xs font-bold uppercase tracking-[0.12em] text-slate-300">Your first name</span>
                <input
                  className="mt-1.5 w-full rounded-xl bg-white/10 px-4 py-3 text-lg font-semibold text-white outline-none ring-1 ring-inset ring-white/20 placeholder:text-slate-400 focus:ring-2 focus:ring-amber-300"
                  value={name}
                  maxLength={16}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="First name"
                  autoComplete="given-name"
                />
              </label>
            )}
            {joining ? (
              <form
                className="ns-panel space-y-3 p-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (isCode(code) && shown) onJoin(code, shown);
                }}
              >
                <label className="block">
                  <span className="text-xs font-bold uppercase tracking-[0.12em] text-slate-300">Crew code</span>
                  <input
                    className="mt-1.5 w-full rounded-xl bg-white/10 px-4 py-3 font-brand text-3xl uppercase tracking-[0.3em] text-white outline-none ring-1 ring-inset ring-white/20 placeholder:text-slate-500 focus:ring-2 focus:ring-amber-300"
                    value={code}
                    onChange={(e) => setCode(cleanCode(e.target.value))}
                    placeholder="ABCDEF"
                    autoComplete="off"
                    autoCapitalize="characters"
                    autoFocus
                  />
                </label>
                <div className="flex flex-wrap gap-2">
                  <button type="submit" className="ns-btn" disabled={!isCode(code) || !shown}>
                    Join the crew
                    <Icon name="arrow-right" size={16} />
                  </button>
                  <button type="button" className="ns-btn ns-btn-ghost" onClick={() => onJoining(false)}>
                    Back
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex flex-wrap gap-3">
                <button type="button" className="ns-btn px-6 py-3 text-base" disabled={!shown} onClick={() => onHost(shown)}>
                  <Icon name="plus" size={18} />
                  Start a crew
                </button>
                <button type="button" className="ns-btn ns-btn-ghost px-6 py-3 text-base" onClick={() => onJoining(true)}>
                  Join with a code
                </button>
              </div>
            )}
            {!shown && <p className="text-sm text-slate-300">Type your first name to play.</p>}
          </div>
        </div>
      </section>

      <section className="card">
        <h2 className="section-title">How a night goes</h2>
        <ol className="mt-3 grid gap-3 text-sm text-slate-700 md:grid-cols-4">
          {[
            ["Get your role", "Most of you are crew. One or two are imposters, and only they know who."],
            ["Work the shift", `Quick math against the clock. Each right answer is a bolt, and ${STREAK_EVERY} in a row pays a bonus. Spend bolts in the shop: planks, scans and braces for the crew, cut cables for imposters.`],
            ["Call the meeting", "Read the shift report, say what you found, and vote someone home. Anyone can bluff."],
            ["Beat the sunrise", "Crew wins by finishing the bridge or catching every imposter. When the last shift ends, the sun comes up. The host sets how long the night is."],
          ].map(([title, body], i) => (
            <li key={title} className="rounded-xl bg-slate-50 p-3">
              <span className="font-brand text-2xl text-slate-900">{i + 1}</span>
              <p className="mt-1 font-semibold text-slate-900">{title}</p>
              <p className="mt-0.5">{body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-xs text-slate-500">
          Everyone needs their own screen. Fewer than {MIN_PLAYERS} of you? The host can fill the table with bots.{" "}
          <Link href="/games" className="font-semibold underline">
            Back to games
          </Link>
        </p>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------
// In a room
// ---------------------------------------------------------------------------

function RoomScreen({ code, me, isHost, onLeave }: { code: string; me: { id: string; name: string }; isHost: boolean; onLeave: () => void }) {
  const seat = useMemo(() => ({ id: me.id, name: me.name }), [me.id, me.name]);
  const room = useRoom(code, seat, isHost);
  // Questions go up to the unit the host is on in Algebra 1 (Continue's unit); the host can still change it.
  const [unitCap, setUnitCap] = useState(3);
  useEffect(() => {
    const here = getContinueLearning(units);
    setUnitCap(here ? here.unitNumber : units.length);
  }, []);
  const { pub, priv, status } = room;

  if (status === "error" || status === "closed" || status === "late" || status === "lost") {
    const text =
      status === "error"
        ? "Could not reach the room. Check the connection and try again."
        : status === "late"
          ? "That crew is already on shift. Ask them for the next night, or start your own."
          : status === "lost"
            ? "Lost the host. If they closed their tab, the night is over."
            : "The host closed the room.";
    return (
      <div className="ns-stage px-6 py-10 text-center">
        <p className="font-brand text-3xl">{status === "late" ? "Too late for this one" : "The room is gone"}</p>
        <p className="mx-auto mt-2 max-w-md text-slate-200">{text}</p>
        <button type="button" className="ns-btn mt-5" onClick={onLeave}>
          Back
        </button>
      </div>
    );
  }
  if (!pub || status === "connecting") {
    return (
      <div className="ns-stage px-6 py-12 text-center">
        <p className="font-brand text-3xl">{isHost ? "Opening the room" : `Looking for crew ${code}`}</p>
        <p className="mt-2 text-slate-300">{isHost ? "One moment." : "Make sure the code matches the host's screen."}</p>
        <button type="button" className="ns-btn ns-btn-ghost mt-5" onClick={onLeave}>
          Cancel
        </button>
      </div>
    );
  }
  const dawn = pub.phase !== "lobby" && pub.phase !== "end" && pub.round >= pub.rounds;
  const won = pub.phase === "end" ? (pub.winner === "crew" ? "ns-won-crew" : "ns-won-imposter") : "";
  return (
    <div className={`ns-stage ${dawn ? "ns-dawn" : ""} ${won}`}>
      {pub.phase === "lobby" && <Lobby code={code} room={room} pub={pub} meId={me.id} unitCap={unitCap} onUnitCap={setUnitCap} onLeave={onLeave} />}
      {pub.phase === "reveal" && priv && <Reveal pub={pub} priv={priv} endsAt={room.endsAt} />}
      {pub.phase === "work" && priv && <Work room={room} pub={pub} priv={priv} meId={me.id} />}
      {pub.phase === "meeting" && priv && <Meeting room={room} pub={pub} priv={priv} meId={me.id} />}
      {pub.phase === "eject" && <Eject pub={pub} endsAt={room.endsAt} />}
      {pub.phase === "end" && <End room={room} pub={pub} priv={priv} meId={me.id} unitCap={unitCap} onLeave={onLeave} />}
    </div>
  );
}

/** Seconds left, and the bar that drains with them. */
function Clock({ endsAt, total, label }: { endsAt: number; total: number; label: string }) {
  const [, setNow] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setNow((n) => n + 1), 250);
    return () => window.clearInterval(id);
  }, []);
  const ms = Math.max(0, endsAt - Date.now());
  const left = Math.ceil(ms / 1000);
  const low = left <= 5;
  return (
    <div className="flex items-center gap-3 px-4 pt-3 sm:px-6">
      <span className="shrink-0 text-xs font-bold uppercase tracking-[0.14em] text-slate-300">{label}</span>
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/12" aria-hidden="true">
        <div className={`h-full rounded-full ${low ? "bg-rose-400" : "bg-amber-400"}`} style={{ width: `${Math.min(100, (ms / total) * 100)}%`, transition: "width 250ms linear" }} />
      </div>
      <span className={`w-8 shrink-0 text-right font-brand text-2xl tabular-nums ${low ? "text-rose-300" : ""}`} role="timer">
        {left}
      </span>
    </div>
  );
}

function Shifts({ round, rounds }: { round: number; rounds: number }) {
  return (
    <span className="flex items-center gap-1.5" aria-label={`Shift ${round} of ${rounds}`}>
      {Array.from({ length: rounds }, (_, i) => (
        <span key={i} className={`h-2 w-5 rounded-full ${i < round - 1 ? "bg-amber-400/40" : i === round - 1 ? "bg-amber-300" : "bg-white/15"}`} />
      ))}
    </span>
  );
}

function PlankCount({ pub }: { pub: PublicView }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6">
      <p className="font-brand text-2xl tracking-wide">
        <span className="text-amber-300">{pub.planks}</span>
        <span className="text-slate-400"> / {pub.target} planks</span>
        {pub.braced && <span className="ml-2.5 rounded-full bg-emerald-500/25 px-2 py-0.5 align-middle font-body text-xs font-bold tracking-normal text-emerald-200 ring-1 ring-inset ring-emerald-300/50">Cables braced</span>}
      </p>
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-slate-300">
        Shift {Math.max(1, pub.round)} of {pub.rounds}
        <Shifts round={Math.max(1, pub.round)} rounds={pub.rounds} />
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Lobby
// ---------------------------------------------------------------------------

function Lobby({ code, room, pub, meId, unitCap, onUnitCap, onLeave }: { code: string; room: Room; pub: PublicView; meId: string; unitCap: number; onUnitCap: (n: number) => void; onLeave: () => void }) {
  const [copied, setCopied] = useState(false);
  const host = room.host;
  const link = typeof window !== "undefined" ? `${window.location.origin}/games/night-shift?code=${code}` : "";
  const need = Math.max(0, MIN_PLAYERS - pub.players.length);
  return (
    <div className="px-5 py-6 sm:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-200/90">Night Shift · crew code</p>
          <p className="mt-1 font-brand text-6xl tracking-[0.22em] sm:text-7xl">{code}</p>
          <p className="mt-2 text-sm text-slate-300">
            Friends go to <span className="font-semibold text-white">{link.replace(/^https?:\/\//, "").replace(/\?.*/, "")}</span> and type the code.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="ns-btn ns-btn-ghost"
            onClick={() => {
              void navigator.clipboard?.writeText(link).then(() => {
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1600);
              });
            }}
          >
            <Icon name={copied ? "check" : "copy"} size={16} />
            {copied ? "Copied" : "Copy invite link"}
          </button>
          <button type="button" className="ns-btn ns-btn-ghost" onClick={onLeave}>
            Leave
          </button>
        </div>
      </div>

      <p className="mt-6 text-xs font-bold uppercase tracking-[0.14em] text-slate-300">
        On the crew · {pub.players.length} of {MAX_PLAYERS}
      </p>
      <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
        {pub.players.map((p) => (
          <li key={p.id} className="ns-panel ns-rise flex items-center gap-2.5 px-3 py-2.5">
            <Helmet color={p.color} />
            <span className="min-w-0">
              <span className="block truncate font-bold">{p.name}</span>
              <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-400">{p.id === pub.hostId ? "Host" : p.bot ? "Bot" : p.id === meId ? "You" : "Crew"}</span>
            </span>
          </li>
        ))}
      </ul>

      <NightSettings s={pub.settings} players={pub.players.length} unitCap={unitCap} onUnitCap={onUnitCap} onSet={host ? host.set : null} />

      <div className="ns-panel mt-4 p-4">
        {host ? (
          <div className="flex flex-wrap gap-2">
            <button type="button" className="ns-btn ns-btn-ghost" onClick={host.addBot} disabled={pub.players.length >= MAX_PLAYERS}>
              <Icon name="plus" size={16} />
              Add a bot
            </button>
            {pub.players.some((p) => p.bot) && (
              <button type="button" className="ns-btn ns-btn-ghost" onClick={host.removeBot}>
                Remove a bot
              </button>
            )}
            <button type="button" className="ns-btn ml-auto px-6" disabled={need > 0} onClick={() => host.start(unitCap)}>
              <Icon name="play" size={16} />
              Start the night
            </button>
          </div>
        ) : (
          <p className="font-semibold">You are in. The host starts the night.</p>
        )}
        <p className="mt-3 text-sm text-slate-300">
          {need > 0
            ? `${need} more to start. ${host ? "Share the code, or add bots to fill the table." : ""}`
            : `${pub.imposters === 1 ? "One imposter" : `${pub.imposters} imposters`} tonight.${pub.settings.imposters === 0 ? " Seven or more players means two." : ""}`}
        </p>
      </div>
    </div>
  );
}

/** One row of choices in the settings panel. */
function Seg<T extends string | number | boolean>({ label, value, options, onPick }: { label: string; value: T; options: readonly { v: T; text: string; off?: boolean }[]; onPick: (v: T) => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
      <span className="text-sm font-semibold text-slate-200">{label}</span>
      <span className="flex flex-wrap gap-1" role="group" aria-label={label}>
        {options.map((o) => (
          <button
            key={String(o.v)}
            type="button"
            disabled={o.off}
            aria-pressed={o.v === value}
            onClick={() => onPick(o.v)}
            className={`ns-seg ${o.v === value ? "ns-seg-on" : ""}`}
          >
            {o.text}
          </button>
        ))}
      </span>
    </div>
  );
}

const BRIDGE_NAMES: Record<Settings["bridge"], string> = { short: "Short", normal: "Normal", long: "Long" };

/** The night's settings: the host changes them, everyone else reads them. */
function NightSettings({ s, players, unitCap, onUnitCap, onSet }: { s: Settings; players: number; unitCap: number; onUnitCap: (n: number) => void; onSet: ((patch: Partial<Settings>) => void) | null }) {
  const cap = maxImposters(Math.max(MIN_PLAYERS, players));
  if (!onSet) {
    const bits = [
      `${s.rounds} shifts of ${s.workSec}s`,
      `${s.meetingSec}s meetings`,
      s.imposters ? `${Math.min(s.imposters, cap)} ${Math.min(s.imposters, cap) === 1 ? "imposter" : "imposters"}` : "imposters by table size",
      `${BRIDGE_NAMES[s.bridge].toLowerCase()} bridge`,
      s.openVotes ? "votes shown" : "secret votes",
      s.extras ? "full shop" : "basic shop",
    ];
    return (
      <div className="ns-panel mt-6 p-4">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-300">Tonight</p>
        <p className="mt-1.5 flex flex-wrap gap-1.5">
          {bits.map((b) => (
            <span key={b} className="rounded-full bg-white/10 px-2.5 py-1 text-sm font-semibold">
              {b}
            </span>
          ))}
        </p>
      </div>
    );
  }
  return (
    <div className="ns-panel mt-6 p-4">
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-slate-300">
        <Icon name="settings" size={14} />
        Night settings
      </p>
      <div className="mt-3 grid gap-x-8 gap-y-3 md:grid-cols-2">
        <Seg label="Shifts" value={s.rounds} options={SETTING_CHOICES.rounds.map((v) => ({ v: v as number, text: String(v) }))} onPick={(v) => onSet({ rounds: v })} />
        <Seg label="Shift length" value={s.workSec} options={SETTING_CHOICES.workSec.map((v) => ({ v: v as number, text: `${v}s` }))} onPick={(v) => onSet({ workSec: v })} />
        <Seg label="Meeting length" value={s.meetingSec} options={SETTING_CHOICES.meetingSec.map((v) => ({ v: v as number, text: `${v}s` }))} onPick={(v) => onSet({ meetingSec: v })} />
        <Seg label="Imposters" value={s.imposters} options={SETTING_CHOICES.imposters.map((v) => ({ v: v as number, text: v === 0 ? "Auto" : String(v), off: v > cap }))} onPick={(v) => onSet({ imposters: v })} />
        <Seg label="Bridge" value={s.bridge} options={SETTING_CHOICES.bridge.map((v) => ({ v: v as Settings["bridge"], text: BRIDGE_NAMES[v] }))} onPick={(v) => onSet({ bridge: v })} />
        <Seg
          label="Votes"
          value={s.openVotes}
          options={[
            { v: true, text: "Shown" },
            { v: false, text: "Secret" },
          ]}
          onPick={(v) => onSet({ openVotes: v })}
        />
        <Seg
          label="Shop"
          value={s.extras}
          options={[
            { v: true, text: "Full" },
            { v: false, text: "Basic" },
          ]}
          onPick={(v) => onSet({ extras: v })}
        />
        <label className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
          <span className="text-sm font-semibold text-slate-200">Questions up to</span>
          <select className="min-w-0 max-w-[15rem] rounded-lg bg-slate-900/70 px-2.5 py-1.5 text-sm font-semibold text-white ring-1 ring-inset ring-white/20" value={unitCap} onChange={(e) => onUnitCap(Number(e.target.value))}>
            {units.map((u) => (
              <option key={u.id} value={u.number}>
                Unit {u.number}: {u.title}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="mt-3 text-xs text-slate-400">
        The bridge grows with the night, so a short night is about as hard as a long one. The full shop adds the brace and the alarm for the crew, and the frame and lights out for imposters.
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Your role
// ---------------------------------------------------------------------------

function Reveal({ pub, priv, endsAt }: { pub: PublicView; priv: PrivateView; endsAt: number }) {
  const imposter = priv.role === "imposter";
  const mates = pub.players.filter((p) => priv.mates.includes(p.id));
  return (
    <div className="pb-8">
      <Clock endsAt={endsAt} total={REVEAL_MS} label="Shift starts in" />
      <div className="flex justify-center px-5 pt-8">
        <div className={`ns-card-in w-full max-w-sm rounded-3xl p-7 text-center ${imposter ? "bg-gradient-to-b from-rose-700 to-rose-950 ring-2 ring-rose-400/60" : "bg-gradient-to-b from-sky-700 to-indigo-950 ring-2 ring-sky-300/50"}`}>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/75">Keep this to yourself</p>
          <p className="mt-3 text-sm text-white/80">You are</p>
          <p className="font-brand text-5xl tracking-wide sm:text-6xl">{imposter ? "The Imposter" : "Crew"}</p>
          <p className="mt-4 text-[15px] leading-relaxed text-white/90">
            {imposter
              ? `Look busy. Your shop cuts cables: ${CUT_COST} bolts drop ${pub.cutDamage} planks. Stay on the crew until sunrise.`
              : `Answer fast and bolt planks. Your shop also sells scans: ${SCAN_COST} bolts tell you what a player is.`}
          </p>
          {imposter && mates.length > 0 && (
            <p className="mt-4 rounded-xl bg-black/25 px-3 py-2 text-sm">
              Your partner: <span className="font-bold">{mates.map((m) => m.name).join(", ")}</span>
            </p>
          )}
          {!imposter && (
            <p className="mt-4 rounded-xl bg-black/25 px-3 py-2 text-sm">
              {pub.imposters === 1 ? "One of the crew is an imposter." : `${pub.imposters} of the crew are imposters.`}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// The shift
// ---------------------------------------------------------------------------

/** Re-render a few times a second while something on screen is counting down. */
function useTicker(active: boolean) {
  const [, setN] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setN((n) => n + 1), 200);
    return () => window.clearInterval(id);
  }, [active]);
}

const FEED_LINES: Record<string, { text: string; tone: string }> = {
  cut: { text: "A cable was cut. Planks fell into the river.", tone: "font-bold text-rose-300" },
  held: { text: "Someone tried to cut a cable. The brace held.", tone: "font-bold text-emerald-300" },
  brace: { text: "Someone braced the cables.", tone: "text-emerald-200" },
  dark: { text: "The lights went out.", tone: "font-bold text-violet-300" },
};

function Work({ room, pub, priv, meId }: { room: Room; pub: PublicView; priv: PrivateView; meId: string }) {
  const me = pub.players.find((p) => p.id === meId);
  const alive = me?.alive ?? false;
  const imposter = priv.role === "imposter";
  const qs = room.questions;
  const [qi, setQi] = useState(() => (me?.color ?? 0) * 7 + (pub.round - 1) * 11);
  const [picked, setPicked] = useState<number | null>(null);
  const [note, setNote] = useState<{ key: number; text: string; tone: "good" | "bad" | "info" } | null>(null);
  const timer = useRef(0);
  const { playCorrect, playWrong, playBreak } = useSound();
  const names = useMemo(() => new Map(pub.players.map((p) => [p.id, p.name])), [pub.players]);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const lightsOut = Date.now() < room.darkUntil;
  useTicker(room.darkUntil > 0);
  // The crew's cards go dark; an imposter keeps working.
  const blind = lightsOut && !imposter;

  const q = qs.length ? qs[qi % qs.length] : null;
  function pick(i: number) {
    if (!q || picked !== null || blind) return;
    const right = i === q.answer;
    setPicked(i);
    room.ask({ t: "answer", correct: right });
    if (right) playCorrect();
    else playWrong();
    timer.current = window.setTimeout(
      () => {
        setPicked(null);
        setQi((n) => n + 1);
      },
      right ? 420 : WRONG_LOCK_MS
    );
  }

  // A scan comes back in private: say it once, loudly.
  const intelSeen = useRef(priv.intel.length ? `${priv.intel.length}:${priv.intel.at(-1)?.target}:${priv.intel.at(-1)?.round}` : "");
  useEffect(() => {
    const last = priv.intel.at(-1);
    const sig = last ? `${priv.intel.length}:${last.target}:${last.round}` : "";
    if (sig === intelSeen.current) return;
    intelSeen.current = sig;
    if (!last) return;
    const bad = last.verdict === "imposter";
    setNote({ key: Date.now(), text: `Scan: ${names.get(last.target) ?? "They"} ${bad ? "is an IMPOSTER." : "is crew."}`, tone: bad ? "bad" : "good" });
  }, [priv.intel, names]);

  // A cut is heard by everyone.
  const feedSeen = useRef(pub.feed.at(-1)?.n ?? 0);
  useEffect(() => {
    const fresh = pub.feed.filter((f) => f.n > feedSeen.current);
    feedSeen.current = pub.feed.at(-1)?.n ?? feedSeen.current;
    if (fresh.some((f) => f.kind === "cut" || f.kind === "dark")) playBreak();
  }, [pub.feed, playBreak]);

  useEffect(() => {
    if (!note) return;
    const t = window.setTimeout(() => setNote(null), 4200);
    return () => window.clearTimeout(t);
  }, [note]);

  const last = pub.feed.at(-1);
  const inStreak = priv.streak % STREAK_EVERY;

  return (
    <div className="pb-5">
      <Clock endsAt={room.endsAt} total={pub.settings.workSec * 1000} label="On shift" />
      <BridgeScene planks={pub.planks} target={pub.target} round={pub.round} rounds={pub.rounds} />
      <PlankCount pub={pub} />
      <p className="mt-1 min-h-5 px-4 text-sm sm:px-6" aria-live="polite">
        {last &&
          (last.kind === "build" ? (
            <span key={last.n} className="ns-claim inline-block text-slate-300">
              {last.by === meId ? "You" : names.get(last.by ?? "") ?? "Someone"} bolted a plank.
            </span>
          ) : (
            <span key={last.n} className={`ns-claim inline-block ${FEED_LINES[last.kind].tone}`}>
              {FEED_LINES[last.kind].text}
            </span>
          ))}
      </p>

      <div className={`mx-auto mt-3 grid gap-4 px-4 sm:px-6 ${alive ? "max-w-5xl lg:grid-cols-[minmax(0,1fr)_21rem]" : "max-w-2xl"}`}>
        {/* The work: the question, and nothing to buy here. */}
        <div className="min-w-0">
          {!alive && (
            <p className="ns-panel mb-3 px-4 py-2.5 text-sm">
              <span className="font-bold">You were sent home.</span> {imposter ? "Nothing left to cut. Watch how the night ends." : "You still count: every right answer of yours bolts a plank."}
            </p>
          )}
          <div className="ns-panel relative overflow-hidden p-4">
            {q ? (
              <>
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                  Unit {q.unitNumber} · {q.skillTitle}
                </p>
                <p className="mt-1 min-h-[2.2em] text-xl font-semibold leading-snug sm:text-2xl">
                  <MathText text={q.prompt} />
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  {q.choices.map((c, i) => {
                    const state = picked === null ? "" : i === q.answer ? "ns-choice-right" : i === picked ? "ns-choice-wrong" : "opacity-40";
                    return (
                      <button key={`${qi}-${i}`} type="button" className={`ns-choice ${state}`} disabled={picked !== null || blind} onClick={() => pick(i)}>
                        <MathText text={c} />
                      </button>
                    );
                  })}
                </div>
                <div className="mt-2.5 flex min-h-5 flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <span>{picked !== null && picked !== q.answer ? "Not that one. The green one is right. Next question in a moment." : ""}</span>
                  <span className="flex items-center gap-1.5" aria-label={`${inStreak} of ${STREAK_EVERY} right in a row toward a bonus bolt`}>
                    Streak
                    {Array.from({ length: STREAK_EVERY }, (_, i) => (
                      <span key={i} className={`h-2 w-4 rounded-full ${i < inStreak ? "bg-amber-300" : "bg-white/15"}`} />
                    ))}
                    <span className="font-semibold text-slate-300">bonus bolt</span>
                  </span>
                </div>
              </>
            ) : (
              <p className="py-6 text-center text-slate-300">Getting the questions...</p>
            )}
            {blind && (
              <div className="ns-dark absolute inset-0 flex flex-col items-center justify-center text-center" role="status">
                <Icon name="moon" size={28} />
                <p className="mt-2 font-brand text-3xl tracking-wide">Lights out</p>
                <p className="mt-1 text-sm text-slate-300">Back on in {Math.max(1, Math.ceil((room.darkUntil - Date.now()) / 1000))}s. Nobody on the crew can answer.</p>
              </div>
            )}
          </div>
          {lightsOut && imposter && <p className="mt-2 text-sm font-semibold text-violet-300">The lights are out for the crew. You can keep answering.</p>}
          {note && (
            <p key={note.key} className={`ns-rise mt-3 rounded-xl px-4 py-3 text-center font-brand text-2xl tracking-wide ${note.tone === "bad" ? "bg-rose-600" : note.tone === "good" ? "bg-emerald-600" : "bg-white/15"}`} role="status">
              {note.text}
            </p>
          )}
          <Notebook priv={priv} players={pub.players} />
        </div>

        {/* The shop: its own panel, so spending never sits on top of answering. */}
        {alive && <Shop room={room} pub={pub} priv={priv} meId={meId} onNote={(text) => setNote({ key: Date.now(), text, tone: "info" })} />}
      </div>
    </div>
  );
}

type Tone = "amber" | "sky" | "green" | "red" | "violet";
const TONE_BAR: Record<Tone, string> = { amber: "#fbbf24", sky: "#38bdf8", green: "#34d399", red: "#f87171", violet: "#a78bfa" };

/** One thing to buy: what it is, what it does, what it costs. */
function ShopItem({ name, desc, cost, tone, bolts, off, open, onBuy }: { name: string; desc: string; cost: number; tone: Tone; bolts: number; off?: boolean; open?: boolean; onBuy: () => void }) {
  const short = bolts < cost;
  return (
    <button type="button" className="ns-item" disabled={off || short} onClick={onBuy} aria-expanded={open}>
      <span className="h-9 w-1.5 shrink-0 rounded-full" style={{ background: TONE_BAR[tone] }} aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block font-bold leading-tight">{name}</span>
        <span className="mt-0.5 block text-xs leading-snug text-slate-300">{desc}</span>
      </span>
      <span className={`ns-price ${short && !off ? "ns-price-short" : ""}`}>
        {cost}
        <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2 20.7 7v10L12 22 3.3 17V7Z" fill="currentColor" />
        </svg>
      </span>
    </button>
  );
}

function Shop({ room, pub, priv, meId, onNote }: { room: Room; pub: PublicView; priv: PrivateView; meId: string; onNote: (text: string) => void }) {
  const imposter = priv.role === "imposter";
  const extras = pub.settings.extras;
  const [picking, setPicking] = useState<"scan" | "frame" | null>(null);
  const bolts = priv.energy;
  const others = pub.players.filter((p) => p.alive && p.id !== meId);
  const targets = picking === "frame" ? others.filter((p) => !priv.mates.includes(p.id)) : others;
  const cutSeen = pub.shift.cuts + pub.shift.held > 0;
  const lightsOut = Date.now() < room.darkUntil;
  const buy = (kind: "build" | "brace" | "alarm" | "cut" | "jam" | "dark") => room.ask({ t: "act", kind });
  const pickCost = picking === "frame" ? FRAME_COST : SCAN_COST;

  const alarm = extras && (
    <ShopItem
      name={priv.alarmUsed ? "Alarm used" : "Pull the alarm"}
      desc={priv.alarmUsed ? "One alarm a night each." : cutSeen ? "Stop the shift and meet right now. Everyone sees it was you." : "Opens after a cable is cut. Stops the shift and calls the meeting."}
      cost={ALARM_COST}
      tone="red"
      bolts={bolts}
      off={priv.alarmUsed || !cutSeen}
      onBuy={() => buy("alarm")}
    />
  );
  const picker = picking && (
    <div className="ns-rise rounded-xl bg-black/30 p-2.5">
      <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-300">{picking === "scan" ? "Scan who?" : "Frame who?"}</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {targets.map((p) => {
          const known = picking === "scan" ? priv.intel.find((i) => i.target === p.id) : undefined;
          return (
            <button
              key={p.id}
              type="button"
              className="ns-btn ns-btn-ghost px-2.5 py-1.5 text-sm"
              disabled={bolts < pickCost}
              onClick={() => {
                room.ask({ t: "act", kind: picking, target: p.id });
                if (picking === "frame") onNote(`Framed: the next scan on ${p.name} reads imposter.`);
                setPicking(null);
              }}
            >
              <Helmet color={p.color} size={20} />
              {p.name}
              {known && <span className={`text-[11px] ${known.verdict === "imposter" ? "text-rose-300" : "text-emerald-300"}`}>{known.verdict}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <aside className="ns-shop" aria-label="Shop">
      <div className="flex items-center justify-between gap-3">
        <p className="font-brand text-2xl tracking-wide">Shop</p>
        <p className="flex items-center gap-1.5 rounded-full bg-black/30 px-3 py-1" aria-label={`${bolts} bolts to spend`}>
          <BoltIcon />
          <span key={bolts} className="ns-bolt-pop font-brand text-2xl tabular-nums">
            {bolts}
          </span>
          <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">bolts</span>
        </p>
      </div>
      <p className="mt-0.5 text-xs text-slate-400">Right answers earn bolts. Spend them here.</p>

      <div className="mt-3 space-y-2">
        <ShopItem name="Bolt a plank" desc={imposter ? "One plank on the bridge. Your cover." : "One plank on the bridge."} cost={BUILD_COST} tone="amber" bolts={bolts} onBuy={() => buy("build")} />
        {imposter ? (
          <>
            <p className="ns-shop-head text-rose-300">Sabotage · only you see this</p>
            <ShopItem name="Cut a cable" desc={pub.braced ? "The cables are braced: this cut only breaks the brace." : `Drops ${pub.cutDamage} planks into the river. Names nobody.`} cost={CUT_COST} tone="red" bolts={bolts} off={pub.planks <= 0} onBuy={() => buy("cut")} />
            <ShopItem name={priv.jammed ? "Scanner jammed" : "Jam a scan"} desc="The next scan on you reads crew." cost={JAM_COST} tone="sky" bolts={bolts} off={priv.jammed} onBuy={() => buy("jam")} />
            {extras && <ShopItem name="Frame a player" desc="The next scan on them reads imposter." cost={FRAME_COST} tone="violet" bolts={bolts} open={picking === "frame"} onBuy={() => setPicking((m) => (m === "frame" ? null : "frame"))} />}
            {picking === "frame" && picker}
            {extras && <ShopItem name={lightsOut ? "Lights are out" : "Lights out"} desc={`The crew cannot answer for ${DARK_MS / 1000} seconds. You can.`} cost={DARK_COST} tone="violet" bolts={bolts} off={lightsOut} onBuy={() => buy("dark")} />}
            {alarm}
          </>
        ) : (
          <>
            <p className="ns-shop-head text-sky-300">Crew tools</p>
            <ShopItem name="Scan a player" desc="Learn if they are crew or an imposter. Only you see it." cost={SCAN_COST} tone="sky" bolts={bolts} open={picking === "scan"} onBuy={() => setPicking((m) => (m === "scan" ? null : "scan"))} />
            {picking === "scan" && picker}
            {extras && <ShopItem name={pub.braced ? "Cables are braced" : "Brace the cables"} desc={pub.braced ? "The next cut drops nothing." : "The next cut drops nothing. Nobody sees who bought it."} cost={BRACE_COST} tone="green" bolts={bolts} off={pub.braced} onBuy={() => buy("brace")} />}
            {alarm}
          </>
        )}
      </div>
    </aside>
  );
}

function BoltIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2 20.7 7v10L12 22 3.3 17V7Z" fill="#fbbf24" />
      <circle cx="12" cy="12" r="4.2" fill="#0c1330" />
    </svg>
  );
}

/** What your scans have told you. Private, and worth reading before a vote. */
function Notebook({ priv, players }: { priv: PrivateView; players: PublicPlayer[] }) {
  if (!priv.intel.length) return null;
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
      <span className="text-xs font-bold uppercase tracking-[0.12em] text-slate-400">Your scans</span>
      {priv.intel.map((i) => {
        const p = players.find((x) => x.id === i.target);
        if (!p) return null;
        return (
          <span key={i.target} className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold ${i.verdict === "imposter" ? "bg-rose-600/80" : "bg-emerald-600/70"}`}>
            <Helmet color={p.color} size={16} out={!p.alive} />
            {p.name}: {i.verdict}
          </span>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// The meeting
// ---------------------------------------------------------------------------

const CLAIM_LINES: Record<ClaimKind, { button: string; said: (t: string) => string; tone: string }> = {
  caught: { button: "I scanned them: imposter", said: (t) => `I scanned ${t}. Imposter.`, tone: "bg-rose-600/85" },
  clean: { button: "I scanned them: crew", said: (t) => `I scanned ${t}. Crew.`, tone: "bg-emerald-600/75" },
  sus: { button: "I suspect them", said: (t) => `I suspect ${t}.`, tone: "bg-amber-500/80 text-slate-900" },
  trust: { button: "I trust them", said: (t) => `I trust ${t}.`, tone: "bg-sky-600/75" },
};

function Meeting({ room, pub, priv, meId }: { room: Room; pub: PublicView; priv: PrivateView; meId: string }) {
  const me = pub.players.find((p) => p.id === meId);
  const alive = me?.alive ?? false;
  const [sel, setSel] = useState<string | null>(null);
  const byId = useMemo(() => new Map(pub.players.map((p) => [p.id, p])), [pub.players]);
  const voted = priv.vote !== undefined;
  const target = sel ? byId.get(sel) : undefined;
  const { playLevelUp } = useSound();
  useEffect(() => {
    playLevelUp();
  }, [playLevelUp]);
  const seats = pub.players.filter((p) => p.alive);
  const votesIn = seats.filter((p) => p.voted).length;

  return (
    <div className="pb-6">
      <Clock endsAt={room.endsAt} total={pub.settings.meetingSec * 1000} label="Meeting" />
      <div className="mx-auto max-w-3xl px-4 pt-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="font-brand text-4xl tracking-wide">Crew meeting</h2>
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-300">
            After shift {pub.round} of {pub.rounds} · {pub.planks} / {pub.target} planks
          </p>
        </div>

        {pub.alarmBy && (
          <p className="ns-rise mt-3 rounded-xl bg-rose-600/85 px-4 py-2.5 font-bold">
            {pub.alarmBy === meId ? "You" : byId.get(pub.alarmBy)?.name ?? "Someone"} pulled the alarm and stopped the shift.
          </p>
        )}

        {/* The shift report: what everyone can see. */}
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="ns-panel px-2 py-3">
            <p className="font-brand text-3xl text-amber-300">+{pub.shift.built}</p>
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-300">planks bolted</p>
          </div>
          <div className={`ns-panel px-2 py-3 ${pub.shift.cuts ? "ring-1 ring-rose-400/70" : ""}`}>
            <p className={`font-brand text-3xl ${pub.shift.cuts ? "text-rose-300" : "text-slate-300"}`}>{pub.shift.cuts}</p>
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-300">{pub.shift.cuts === 1 ? "cable cut" : "cables cut"}</p>
            {pub.shift.held > 0 && <p className="mt-0.5 text-[11px] font-semibold text-emerald-300">{pub.shift.held} stopped by a brace</p>}
          </div>
          <div className="ns-panel px-2 py-3">
            <p className={`font-brand text-3xl ${pub.shift.lost ? "text-rose-300" : "text-slate-300"}`}>-{pub.shift.lost}</p>
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-300">planks lost</p>
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-[1.15fr_1fr]">
          {/* The table: tap a player to say something about them or vote. */}
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-300">
              {alive ? (voted ? "Vote in. Waiting on the rest." : "Tap a player to speak or vote") : "You are watching this one"} · {votesIn} of {seats.length} voted
            </p>
            <ul className="mt-2 space-y-1.5">
              {pub.players.map((p) => {
                const mine = p.id === meId;
                const picked = sel === p.id;
                const intel = priv.intel.find((i) => i.target === p.id);
                const can = alive && p.alive && !mine;
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      disabled={!can}
                      onClick={() => setSel(picked ? null : p.id)}
                      aria-pressed={picked}
                      className={`ns-row flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left ${picked ? "bg-amber-400/25 ring-2 ring-amber-300" : "bg-white/7 ring-1 ring-inset ring-white/10"} ${can ? "hover:bg-white/14" : ""} ${p.alive ? "" : "opacity-55"}`}
                    >
                      <Helmet color={p.color} size={30} out={!p.alive} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-bold">
                          {p.name}
                          {mine && <span className="ml-1.5 text-xs font-semibold text-slate-400">you</span>}
                          {priv.mates.includes(p.id) && <span className="ml-1.5 rounded bg-rose-600 px-1.5 py-px text-[10px] font-bold uppercase">partner</span>}
                        </span>
                        <span className="block text-xs text-slate-300">{p.alive ? `${p.built} ${p.built === 1 ? "plank" : "planks"} this shift` : `Sent home · ${p.role === "imposter" ? "imposter" : "crew"}`}</span>
                      </span>
                      {intel && <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${intel.verdict === "imposter" ? "bg-rose-600" : "bg-emerald-600/80"}`}>scan: {intel.verdict}</span>}
                      {priv.vote === p.id && <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-bold text-slate-900">your vote</span>}
                      {p.voted && <Icon name="check" size={16} className="text-emerald-300" />}
                    </button>
                    {picked && target && (
                      <div className="ns-rise mt-1.5 rounded-xl bg-black/25 p-3">
                        <p className="text-xs font-bold uppercase tracking-[0.1em] text-slate-300">
                          Say about {target.name} · {priv.claimsLeft} {priv.claimsLeft === 1 ? "line" : "lines"} left
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {(Object.keys(CLAIM_LINES) as ClaimKind[]).map((k) => (
                            <button key={k} type="button" disabled={priv.claimsLeft <= 0} onClick={() => room.ask({ t: "claim", kind: k, target: target.id })} className={`rounded-lg px-2.5 py-1.5 text-sm font-bold disabled:opacity-40 ${CLAIM_LINES[k].tone}`}>
                              {CLAIM_LINES[k].button}
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          className="ns-btn ns-btn-red mt-3 w-full"
                          disabled={voted}
                          onClick={() => {
                            room.ask({ t: "vote", target: target.id });
                            setSel(null);
                          }}
                        >
                          Vote {target.name} home
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
            {alive && (
              <button type="button" className={`ns-btn ns-btn-ghost mt-3 w-full ${priv.vote === SKIP ? "ring-2 ring-amber-300" : ""}`} disabled={voted} onClick={() => room.ask({ t: "vote", target: SKIP })}>
                {priv.vote === SKIP ? "You voted to send nobody" : "Skip: send nobody home"}
              </button>
            )}
          </div>

          {/* What has been said. */}
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-300">What the crew says</p>
            <div className="ns-panel mt-2 min-h-40 space-y-2 p-3" aria-live="polite">
              {pub.claims.length === 0 && <p className="py-6 text-center text-sm text-slate-400">Quiet so far. Tap a player to say what you know. Or what you want them to think.</p>}
              {pub.claims.map((c) => (
                <ClaimLine key={c.n} c={c} byId={byId} meId={meId} />
              ))}
            </div>
            <Notebook priv={priv} players={pub.players} />
            {priv.role === "imposter" && alive && <p className="mt-3 text-xs text-slate-400">Nobody can check a claim. Yours included.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

function ClaimLine({ c, byId, meId }: { c: Claim; byId: Map<string, PublicPlayer>; meId: string }) {
  const by = byId.get(c.by);
  const t = byId.get(c.target);
  if (!by || !t) return null;
  return (
    <div className="ns-claim flex items-start gap-2">
      <Helmet color={by.color} size={26} />
      <div className="min-w-0">
        <p className="text-xs font-bold" style={{ color: CREW_COLORS[by.color % CREW_COLORS.length] }}>
          {by.name}
        </p>
        <p className={`mt-0.5 inline-block rounded-xl rounded-tl-sm px-2.5 py-1.5 text-sm font-semibold ${CLAIM_LINES[c.kind].tone}`}>{CLAIM_LINES[c.kind].said(t.id === meId ? "you" : t.name)}</p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// The vote, and the end of the night
// ---------------------------------------------------------------------------

function Eject({ pub, endsAt }: { pub: PublicView; endsAt: number }) {
  const e = pub.ejection;
  const out = e?.kind === "out" ? pub.players.find((p) => p.id === e.id) : undefined;
  const { playBreak, playCorrect } = useSound();
  useEffect(() => {
    if (e?.kind !== "out") return;
    const t = window.setTimeout(() => (e.role === "imposter" ? playCorrect() : playBreak()), 1900);
    return () => window.clearTimeout(t);
  }, [e, playBreak, playCorrect]);
  return (
    <div className="pb-10">
      <Clock endsAt={endsAt} total={EJECT_MS} label="The vote" />
      <div className="px-5 pt-10 text-center">
        {e?.kind === "out" ? (
          <>
            <div className="ns-rise flex justify-center">
              <Helmet color={out?.color ?? 0} size={84} />
            </div>
            <p className="ns-rise mt-3 font-brand text-4xl tracking-wide sm:text-5xl">{e.name} was sent home.</p>
            <p className="ns-rise mt-1 text-sm text-slate-300">
              {e.votes} {e.votes === 1 ? "vote" : "votes"}
            </p>
            <p className={`ns-stamp mx-auto mt-6 inline-block rounded-2xl border-4 px-6 py-2 font-brand text-4xl uppercase tracking-widest sm:text-5xl ${e.role === "imposter" ? "border-emerald-300 text-emerald-300" : "border-rose-400 text-rose-300"}`}>
              {e.role === "imposter" ? "Imposter" : "Crew"}
            </p>
            <p className="ns-late mt-5 text-lg text-slate-200">{e.role === "imposter" ? "Good call." : "The imposter is still on the bridge."}</p>
          </>
        ) : (
          <>
            <p className="ns-rise font-brand text-4xl tracking-wide sm:text-5xl">Nobody went home.</p>
            <p className="ns-rise mt-3 text-lg text-slate-200">{e?.reason === "tie" ? "The vote was a tie." : "The crew skipped the vote."}</p>
          </>
        )}
        {pub.ballots.length > 0 && (
          <div className="ns-late mx-auto mt-7 max-w-md text-left">
            <p className="text-center text-xs font-bold uppercase tracking-[0.14em] text-slate-300">Who voted for whom</p>
            <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {pub.ballots.map((b) => {
                const by = pub.players.find((p) => p.id === b.by);
                const t = pub.players.find((p) => p.id === b.target);
                if (!by) return null;
                return (
                  <li key={b.by} className="flex items-center gap-2 rounded-lg bg-white/10 px-2.5 py-1.5 text-sm">
                    <Helmet color={by.color} size={20} />
                    <span className="min-w-0 truncate font-bold">{by.name}</span>
                    <Icon name="arrow-right" size={13} className="shrink-0 text-slate-400" />
                    <span className={`min-w-0 truncate ${t ? "font-semibold" : "text-slate-400"}`}>{t ? t.name : "nobody"}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

const ENDINGS: Record<string, { title: string; line: string }> = {
  bridge: { title: "The bridge is finished", line: "Every plank is bolted down before sunrise. The crew wins." },
  caught: { title: "Imposters caught", line: "Nobody is left to cut the cables. The crew wins." },
  outnumbered: { title: "The imposters took the bridge", line: "Too many of the crew went home. The imposters win." },
  sunrise: { title: "Sunrise", line: "The night is over and the bridge is not done. The imposters win." },
};

function End({ room, pub, priv, meId, unitCap, onLeave }: { room: Room; pub: PublicView; priv: PrivateView | null; meId: string; unitCap: number; onLeave: () => void }) {
  const ending = ENDINGS[pub.ending ?? "sunrise"];
  const iWon = priv ? priv.role === pub.winner : false;
  const { playLevelUp, playBreak } = useSound();
  useEffect(() => {
    if (iWon) {
      fireConfetti("big");
      playLevelUp();
    } else playBreak();
  }, [iWon, playLevelUp, playBreak]);
  const sorted = [...pub.players].sort((a, b) => Number(b.role === "imposter") - Number(a.role === "imposter") || b.builtTotal - a.builtTotal);
  const top = (score: (p: PublicPlayer) => number) => {
    const best = [...pub.players].sort((a, b) => score(b) - score(a))[0];
    return best && score(best) > 0 ? best : undefined;
  };
  const awards = [
    { title: "Top builder", who: top((p) => p.builtTotal), line: (p: PublicPlayer) => `${p.builtTotal} planks` },
    { title: "Sharpest", who: top((p) => p.right ?? 0), line: (p: PublicPlayer) => `${p.right ?? 0} right` },
    { title: "Longest streak", who: top((p) => p.bestStreak ?? 0), line: (p: PublicPlayer) => `${p.bestStreak ?? 0} in a row` },
  ].filter((a) => a.who);
  return (
    <div className="pb-7">
      <BridgeScene planks={pub.planks} target={pub.target} round={pub.rounds} rounds={pub.rounds} />
      <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">{priv ? (iWon ? "You won" : "You lost") : "The night is over"}</p>
        <h2 className="ns-rise mt-1 font-brand text-5xl tracking-wide sm:text-6xl">{ending.title}</h2>
        <p className="mt-2 text-lg text-white/90">{ending.line}</p>
        <p className="mt-1 text-sm text-white/75">
          {pub.planks} of {pub.target} planks
        </p>

        {awards.length > 0 && (
          <div className="mt-5 grid grid-cols-3 gap-2">
            {awards.map((a) => (
              <div key={a.title} className="rounded-xl bg-black/25 px-2 py-2.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-white/70">{a.title}</p>
                <p className="mt-1 flex items-center justify-center gap-1.5 font-bold">
                  <Helmet color={a.who!.color} size={18} />
                  <span className="min-w-0 truncate">{a.who!.name}</span>
                </p>
                <p className="text-xs text-white/70">{a.line(a.who!)}</p>
              </div>
            ))}
          </div>
        )}

        <ul className="mt-4 space-y-1.5 text-left">
          {sorted.map((p) => (
            <li key={p.id} className={`flex items-center gap-3 rounded-xl px-3 py-2 ${p.role === "imposter" ? "bg-rose-900/70 ring-1 ring-rose-400/60" : "bg-black/25"}`}>
              <Helmet color={p.color} size={30} out={!p.alive} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">
                  {p.name}
                  {p.id === meId && <span className="ml-1.5 text-xs font-semibold text-white/60">you</span>}
                </span>
                <span className="block text-xs text-white/70">
                  {p.right ?? 0} right · {p.builtTotal} {p.builtTotal === 1 ? "plank" : "planks"}
                  {p.role === "imposter" ? ` · ${p.cuts ?? 0} ${p.cuts === 1 ? "cable" : "cables"} cut` : ""}
                </span>
              </span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide ${p.role === "imposter" ? "bg-rose-500" : "bg-sky-600/80"}`}>{p.role}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {room.host ? (
            <button type="button" className="ns-btn px-6" onClick={() => room.host?.start(unitCap)}>
              <Icon name="play" size={16} />
              Another night
            </button>
          ) : null}
          {room.host ? (
            <button type="button" className="ns-btn ns-btn-ghost" onClick={() => room.host?.lobby()}>
              <Icon name="settings" size={16} />
              Change settings
            </button>
          ) : (
            <p className="w-full text-sm text-white/80">The host can start another night with the same crew.</p>
          )}
          <button type="button" className="ns-btn ns-btn-ghost" onClick={onLeave}>
            Leave
          </button>
        </div>
      </div>
    </div>
  );
}
