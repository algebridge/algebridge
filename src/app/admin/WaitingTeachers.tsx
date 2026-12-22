"use client";

import { useState } from "react";
import type { AdminUserRow } from "@/lib/admin";
import { adminDeclineTeacher, adminSetRole } from "@/lib/social";

/** Said "Teacher" at sign-up, or asked on the account page, and no admin has answered yet. */
export function waitingForTeacher(u: AdminUserRow): boolean {
  return u.signedUpAs === "teacher" && u.role !== "teacher";
}

function daysAgo(iso: string): string {
  const d = Math.floor((Date.now() - Date.parse(iso)) / 86_400_000);
  return d < 1 ? "today" : d === 1 ? "yesterday" : `${d} days ago`;
}

/** The account itself is told nothing when it is approved, so the admin gets the email ready to send. */
function newsMail(u: { email: string | null; name: string }): string {
  const body = `Hi ${u.name},\n\nYour Algebridge teacher account is approved. Open https://learn.algebridge.org/teacher to make your first class.\n\nReply here if anything gets in the way.`;
  return `mailto:${u.email ?? ""}?subject=${encodeURIComponent("Your Algebridge teacher account is ready")}&body=${encodeURIComponent(body)}`;
}

/**
 * The teachers waiting for a person to approve them, longest wait first, at
 * the top of the console. This is the only way a teacher account is made.
 */
export function WaitingTeachers({ rows, onChanged }: { rows: AdminUserRow[]; onChanged: () => Promise<void> }) {
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [approved, setApproved] = useState<{ email: string | null; name: string }[]>([]);
  const waiting = rows.filter(waitingForTeacher).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  if (waiting.length === 0 && approved.length === 0) return null;

  async function answer(u: AdminUserRow, yes: boolean) {
    const name = u.displayName ?? u.email ?? "this account";
    const ask = yes
      ? `Approve ${name} as a teacher? They will be able to make classes and see the names, emails and progress of the students who join.`
      : `Take ${name} off this list? The account stays a student account, and they can ask again.`;
    if (!window.confirm(ask)) return;
    setBusy(u.id);
    setErr("");
    const e = yes ? await adminSetRole(u.id, "teacher") : await adminDeclineTeacher(u.id);
    if (e) setErr(e);
    else {
      if (yes) setApproved((a) => [...a, { email: u.email, name }]);
      await onChanged();
    }
    setBusy("");
  }

  return (
    <div className="sbc-panel" data-panel="waiting-teachers" style={{ marginBottom: 12 }}>
      <div className="sbc-panel-head">
        <h2>Teachers waiting for approval</h2>
        <span className="sbc-meta">{waiting.length}</span>
      </div>
      <div className="sbc-panel-body" style={{ display: "grid", gap: 12, fontSize: 13 }}>
        {err && <p role="alert">{err}</p>}
        {approved.map((a) => (
          <p key={a.email ?? a.name} role="status">
            {a.name} is a teacher now, and has not been told.{" "}
            {a.email && (
              <a href={newsMail(a)} style={{ textDecoration: "underline" }}>
                Email them
              </a>
            )}
          </p>
        ))}
        {waiting.map((u) => (
          <div key={u.id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 16px" }}>
            <div style={{ flex: "1 1 240px", minWidth: 0 }}>
              <strong>{u.displayName ?? "(no name)"}</strong>
              <div style={{ overflowWrap: "anywhere" }}>{u.email ?? "no email"}</div>
              <small style={{ color: "var(--muted)" }}>
                {u.schoolName ?? "No school given"} · account made {daysAgo(u.createdAt)}
              </small>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button type="button" className="sbc-btn is-small is-primary" disabled={!!busy} onClick={() => void answer(u, true)}>
                Approve
              </button>
              <button type="button" className="sbc-btn is-small" disabled={!!busy} onClick={() => void answer(u, false)}>
                Not a teacher
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
