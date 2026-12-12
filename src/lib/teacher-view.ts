/**
 * Teacher view: the founder's switch for seeing Algebridge the way a teacher
 * account does. Only an admin account is ever offered it (lib/auth.tsx), and
 * it changes nothing in the database: the account keeps its own role there,
 * and the app is simply handed a teacher's profile while the switch is on.
 * The database already lets an admin do what a teacher does
 * (caller_is_teacher() counts admins), so classes, rosters and assignments
 * made in this view are real and work.
 *
 * Kept on this device, so it survives a reload, and removed on sign-out.
 */
export const TEACHER_VIEW_KEY = "algebridge:teacher-view";

export function readTeacherView(): boolean {
  try {
    return window.localStorage.getItem(TEACHER_VIEW_KEY) === "1";
  } catch {
    return false;
  }
}

export function writeTeacherView(on: boolean): void {
  try {
    if (on) window.localStorage.setItem(TEACHER_VIEW_KEY, "1");
    else window.localStorage.removeItem(TEACHER_VIEW_KEY);
  } catch {
    /* storage blocked: the switch lasts until the page reloads */
  }
}
