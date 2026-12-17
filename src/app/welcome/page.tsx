"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { useAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/client";
import { signupAsOf } from "@/lib/signup-as";
import { ParentStep, TeacherStep } from "@/components/WelcomeSteps";

/**
 * The step after sign-up for the people who aren't a student doing the
 * course themselves: a teacher (who needs a class) and a parent (whose kid
 * needs their own account). Everyone else is sent on to the course.
 */
export default function WelcomePage() {
  const { user, profile, loading } = useAuth();
  const router = useRouter();
  // The context's user can predate the metadata write made on the way here,
  // so read it fresh once.
  const [fresh, setFresh] = useState<User | null>(null);
  const [read, setRead] = useState(false);

  useEffect(() => {
    if (!user) return;
    const supabase = createClient();
    if (!supabase) {
      setRead(true);
      return;
    }
    void supabase.auth.getUser().then(({ data }) => {
      setFresh(data.user ?? null);
      setRead(true);
    });
  }, [user]);

  const who = user ? (fresh ? signupAsOf(fresh) : null) ?? signupAsOf(user) : null;

  useEffect(() => {
    if (!loading && user && read && who !== "teacher" && who !== "parent") router.replace("/");
  }, [loading, user, read, who, router]);

  if (loading || (user && !read)) {
    return <p className="py-12 text-center text-sm text-slate-500">Loading…</p>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md space-y-4 py-6 text-center">
        <h1 className="page-title">Welcome to Algebridge</h1>
        <p className="page-subtitle mx-auto">Sign in to see your next step.</p>
        <Link href="/login" className="btn-primary">
          Sign in
        </Link>
      </div>
    );
  }

  if (who === "parent") return <ParentStep />;
  if (who === "teacher") return <TeacherStep approved={profile?.role === "teacher"} user={fresh ?? user} />;
  return null;
}
