/**
 * School addresses that cannot receive mail from outside their district.
 *
 * District mail (k12.de.us and the like, Christina School District included)
 * turns away outside senders, so a confirmation or reset email would never
 * arrive. These addresses are the one exception to "confirm your email":
 * their accounts are made confirmed by the school-signup Edge Function
 * (supabase/functions/school-signup), which keeps this same rule.
 *
 * Keep the two in step: a domain added here must be added there.
 */
const SCHOOL_PATTERNS: RegExp[] = [/@([a-z0-9-]+\.)*k12\.[a-z]{2}\.us$/];

export function isSchoolEmail(email: string | null | undefined): boolean {
  const typed = (email ?? "").trim().toLowerCase();
  return SCHOOL_PATTERNS.some((p) => p.test(typed));
}
