import { createClient } from "@/lib/supabase/client";

/**
 * Class checks: a short test a teacher was offered. Once they assign it, each
 * student in their classes answers it before anything else, once
 * (supabase/schema-2026-12-22-class-checks.sql). The questions and the key
 * are only in the database, which hands them out while the check is assigned,
 * so nothing here or in the app's code gives one away.
 *
 * Every call answers "nothing" when the tables are missing or the network
 * fails: a student is never locked out of the site by an error.
 */

export const DONT_KNOW = "I don't know yet";

export interface CheckQuestion {
  q: string;
  type: "choice" | "number";
  choices?: string[];
}

export interface PendingCheck {
  id: string;
  title: string;
  note: string;
  questions: CheckQuestion[];
}

export interface CheckClass {
  id: string;
  name: string;
  students: number;
  finished: number;
  /** Null until 5 students have finished, so an average never points at one. */
  average: number | null;
  /** Students who finished every check in the set, and their average on this one. */
  both: number;
  bothAverage: number | null;
}

export interface TeacherCheck {
  id: string;
  set: string;
  title: string;
  position: number;
  /** False only for an admin looking at a teacher's check. */
  mine: boolean;
  teacher: string | null;
  assignedAt: string | null;
  questions: CheckQuestion[];
  key: string[];
  classes: CheckClass[];
}

function okQuestions(v: unknown): v is CheckQuestion[] {
  return Array.isArray(v) && v.length > 0 && v.every((q) => q && typeof q.q === "string" && (q.type === "number" || (q.type === "choice" && Array.isArray(q.choices))));
}

/** The check waiting for the signed-in student. Null for none; undefined when it could not be read. */
export async function getMyCheck(): Promise<PendingCheck | null | undefined> {
  const supabase = createClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.rpc("my_class_check");
    if (error) return undefined;
    if (!data || typeof data.id !== "string" || !okQuestions(data.questions)) return null;
    return { id: data.id, title: String(data.title ?? "Class check"), note: String(data.note ?? ""), questions: data.questions };
  } catch {
    return undefined;
  }
}

/** Hands it in. Null when it is saved, otherwise what to tell the student. */
export async function submitCheck(checkId: string, answers: string[]): Promise<string | null> {
  const supabase = createClient();
  if (!supabase) return "You need to be signed in.";
  try {
    const { error } = await supabase.rpc("submit_class_check", { p_check: checkId, p_answers: answers });
    if (!error) return null;
    if (/not assigned/i.test(error.message)) return "Your teacher closed this check.";
    return "That did not save. Your answers are still here, so try again.";
  } catch {
    return "That did not save. Check your internet and try again.";
  }
}

/** The checks offered to this teacher (an admin sees every teacher's). Empty for everyone else. */
export async function getTeacherChecks(): Promise<TeacherCheck[]> {
  const supabase = createClient();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase.rpc("teacher_class_checks");
    return error || !Array.isArray(data) ? [] : (data as TeacherCheck[]);
  } catch {
    return [];
  }
}

/** Assigns a check to all of the teacher's classes, or takes it back. Null when it worked. */
export async function setCheckAssigned(checkId: string, on: boolean): Promise<string | null> {
  const supabase = createClient();
  if (!supabase) return "You need to be signed in.";
  try {
    const { error } = await supabase.rpc("set_class_check", { p_check: checkId, p_on: on });
    return error?.message ?? null;
  } catch {
    return "Check your internet and try again.";
  }
}

export function checkTotals(c: TeacherCheck): { students: number; finished: number } {
  return c.classes.reduce((t, k) => ({ students: t.students + k.students, finished: t.finished + k.finished }), { students: 0, finished: 0 });
}
