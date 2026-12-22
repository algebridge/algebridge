"use client";

import { useEffect, useState } from "react";
import { forgetMyClassContext } from "@/lib/my-class-context";
import { getMyClassesAsStudent, joinClassByCode } from "@/lib/teacher";

/**
 * A signed-in student on a teacher's class link who is not in that class yet:
 * one line and a button. Joining shares their name, email and progress with
 * the teacher, so the link alone never does it.
 */
export function ClassLinkOffer({ code }: { code: string }) {
  const [state, setState] = useState<"checking" | "offer" | "joining" | "gone">("checking");
  const [note, setNote] = useState("");

  useEffect(() => {
    let live = true;
    void getMyClassesAsStudent()
      .then((classes) => live && setState(classes.some((c) => c.joinCode.toUpperCase() === code) ? "gone" : "offer"))
      .catch(() => live && setState("offer"));
    return () => {
      live = false;
    };
  }, [code]);

  if (state === "checking" || (state === "gone" && !note)) return null;
  if (state === "gone")
    return (
      <p role="status" className="notice-success">
        {note}
      </p>
    );

  async function join() {
    setState("joining");
    setNote("");
    const { className, error } = await joinClassByCode(code);
    if (error) {
      setNote(error);
      setState("offer");
      return;
    }
    forgetMyClassContext();
    setNote(`You joined ${className ?? "the class"}. Your teacher can see your progress now.`);
    setState("gone");
  }

  return (
    <div className="hue-tint flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3">
      <div className="min-w-0">
        <p className="text-sm text-slate-700">
          This link is from the class with code <strong className="font-mono tracking-wider text-slate-900">{code}</strong>.
          Join it and its teacher sees your name, email and progress.
        </p>
        {note && (
          <p role="alert" className="mt-1 text-sm text-red-600">
            {note}
          </p>
        )}
      </div>
      <button type="button" onClick={() => void join()} disabled={state === "joining"} className="btn-primary btn-sm">
        {state === "joining" ? "Joining…" : "Join class"}
      </button>
    </div>
  );
}
