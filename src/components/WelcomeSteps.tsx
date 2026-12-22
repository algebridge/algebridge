"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { schoolNameOf } from "@/lib/signup-as";

/** The parent's and the teacher's next step after sign-up, shown on /welcome. */
export function ParentStep() {
  const [link, setLink] = useState("https://learn.algebridge.org/login?ref=parent-share");
  const [note, setNote] = useState("");
  // Tagged, so the admin console counts the kids who joined from a parent's link.
  useEffect(() => setLink(`${window.location.origin}/login?ref=parent-share`), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setNote("Copied. Paste it in a text to your kid.");
    } catch {
      setNote("Select the link and copy it.");
    }
  }

  async function share() {
    try {
      await navigator.share({ title: "Algebridge", text: "Make your free Algebridge account for Algebra 1 practice:", url: link });
    } catch {}
  }

  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <header>
        <p className="eyebrow">Parent</p>
        <h1 className="page-title">Now set up your kid</h1>
        <p className="page-subtitle">
          Your kid makes their own free account, so practice saves under their name and they can join a class if
          their teacher uses Algebridge.
        </p>
      </header>

      <div className="panel">
        <div className="panel-head">
          <h2 className="panel-title">1. Send them this link</h2>
        </div>
        <div className="panel-body space-y-3">
          <input readOnly value={link} onFocus={(e) => e.currentTarget.select()} className="field" aria-label="Sign-up link" />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => void copy()} className="btn-primary">
              Copy link
            </button>
            {canShare && (
              <button type="button" onClick={() => void share()} className="btn-secondary">
                Share
              </button>
            )}
          </div>
          {note && (
            <p role="status" className="text-sm text-slate-600">
              {note}
            </p>
          )}
          <p className="field-hint">
            On a shared computer, sign out first (account menu, Sign out) so they make their own account.
          </p>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h2 className="panel-title">2. See how they&apos;re doing</h2>
        </div>
        <div className="panel-body space-y-2 text-sm text-slate-600">
          <p>
            Ask them to open <span className="font-semibold text-slate-900">Your Wrapped</span> in the menu. It shows
            their time practicing, problems solved and skills finished.
          </p>
          <p>A parent view of their progress is on our list.</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link href="/" className="btn-secondary">
          Try the course yourself
        </Link>
      </div>
    </div>
  );
}

export function TeacherStep({ approved, user }: { approved: boolean; user: User }) {
  const [school, setSchool] = useState(() => schoolNameOf(user));
  const [saved, setSaved] = useState(() => schoolNameOf(user));
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState("");

  async function saveSchool(e: React.FormEvent) {
    e.preventDefault();
    const name = school.trim().slice(0, 120);
    if (!name) return;
    const supabase = createClient();
    if (!supabase) return;
    setSaving(true);
    const { error } = await supabase.auth.updateUser({ data: { school_name: name } });
    setSaving(false);
    if (error) setNote("Saving failed. Try again in a moment.");
    else {
      setSaved(name);
      setNote("Saved. Thanks.");
    }
  }

  if (approved) {
    return (
      <div className="mx-auto max-w-xl space-y-5">
        <header>
          <p className="eyebrow">Teacher</p>
          <h1 className="page-title">Make your first class</h1>
          <p className="page-subtitle">
            A class gives you a code to put on the board. Students type it in, and their practice shows up on your
            dashboard.
          </p>
        </header>
        <Link href="/teacher" className="btn-primary">
          Open the teacher dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <header>
        <p className="eyebrow">Teacher</p>
        <h1 className="page-title">We&apos;re checking your teacher account</h1>
        <p className="page-subtitle">
          Teacher accounts make classes and see students&apos; work, so a person at Algebridge checks each one first.
          Once it&apos;s switched, this page shows the button to make your first class.
        </p>
      </header>

      <div className="panel">
        <div className="panel-head">
          <h2 className="panel-title">Where do you teach?</h2>
        </div>
        <form onSubmit={(e) => void saveSchool(e)} className="panel-body space-y-3">
          <label htmlFor="school-name" className="label">
            School name and town
          </label>
          <input
            id="school-name"
            value={school}
            onChange={(e) => setSchool(e.target.value)}
            maxLength={120}
            className="field"
            placeholder="Lincoln Middle School, Newark DE"
          />
          <p className="field-hint">This is what we check. It stays with the Algebridge team.</p>
          <p className="field-hint">
            To speed it up, email us from your school address:{" "}
            <a
              href={`mailto:info@algebridge.org?subject=${encodeURIComponent("Teacher account check")}&body=${encodeURIComponent(
                `Hi, please check my teacher account.\n\nAccount email: ${user.email ?? ""}\nSchool: ${saved || school.trim()}\n`
              )}`}
              className="font-medium text-bridge-700 underline underline-offset-2"
            >
              info@algebridge.org
            </a>
            .
          </p>
          <button type="submit" className="btn-primary" disabled={saving || !school.trim() || school.trim() === saved}>
            {saving ? "Saving…" : saved ? "Update" : "Save"}
          </button>
          {note && (
            <p role="status" className="text-sm text-slate-600">
              {note}
            </p>
          )}
        </form>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h2 className="panel-title">While you wait</h2>
        </div>
        <div className="grid gap-2 p-4 sm:grid-cols-2">
          <Link href="/" className="btn-secondary justify-start">
            See what students see
          </Link>
          <Link href="/schools" className="btn-secondary justify-start">
            See what teachers get
          </Link>
        </div>
      </div>
    </div>
  );
}
