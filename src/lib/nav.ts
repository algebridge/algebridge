import type { IconName } from "@/components/Icon";
import { courseOfHref, courseOfUnit, getCourse, type CourseId } from "@/data/curriculum";
import type { UserRole } from "@/types";

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  badge?: number;
  /** A short word beside the label, "New" while something is new. */
  tag?: string;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

interface NavContext {
  signedIn: boolean;
  role: UserRole;
  isAdmin: boolean;
  reviewCount: number;
  unreadCount: number;
  /** The course the student is in. Each course is its own space: the menu
   *  only ever shows the one you are in, the switch top left changes it. */
  course?: CourseId;
  /** An arcade tester (lib/arcade/testers.ts): the arcade board stands in for Alge Carts and the Live Arena. */
  arcadeTester?: boolean;
}

/**
 * The single source of truth for the app's navigation, shared by the desktop
 * sidebar and the mobile sheet so the two can never drift apart.
 */
export function buildNav({
  signedIn,
  role,
  isAdmin,
  reviewCount,
  unreadCount,
  course = "algebra-1",
  arcadeTester = false,
}: NavContext): NavSection[] {
  const isTeacher = role === "teacher";
  const isTutor = role === "tutor";

  // Most used first. Course, the games and the house are where visitors go
  // (the admin console's busiest pages, Oct 2026), so they lead; the pages
  // few people open come last, under More.
  const learn: NavItem[] = [
    { href: getCourse(course).href, label: "Course", icon: "course" },
    { href: "/games", label: "Games", icon: "play" },
    ...(arcadeTester ? [] : [{ href: "/arena", label: "Live Arena", icon: "versus" } as NavItem]),
    { href: "/endless", label: "Endless practice", icon: "pen", tag: "New" },
    { href: "/review", label: "Review", icon: "review", badge: reviewCount },
    { href: "/test-review", label: "Test review", icon: "check", tag: "New" },
  ];

  // The kart arena, in a section of its own since it opened to everyone
  // (Nov 2026). It sits under /games, so school mode and a teacher's class
  // controls turn it off with the team games.
  const play: NavItem[] = [{ href: "/games/carts", label: "Alge Carts", icon: "kart", tag: "New" }];

  // The shop first, on its own page since Dec 2026: before that it was a tab
  // inside the house, and class rewards were at the bottom of My classes.
  // A teacher's menu goes without it.
  const rewards: NavItem[] = [
    ...(isTeacher ? [] : [{ href: "/shop", label: "Shop", icon: "bag", tag: "New" } as NavItem]),
    { href: "/house", label: "Bridgey House", icon: "house" },
    { href: "/leaderboard", label: "Leaderboard", icon: "leaderboard" },
    { href: "/achievements", label: "Achievements", icon: "trophy" },
    { href: "/wrapped", label: "Your Wrapped", icon: "spark", tag: "New" },
  ];
  // A personal invite link pays Bridgeys (app/invite); it needs an account.
  if (signedIn) rewards.push({ href: "/invite", label: "Invite friends", icon: "groups", tag: "New" });

  const classroom: NavItem[] = [];
  if (isTeacher) classroom.push({ href: "/teacher", label: "My classes", icon: "teach" }, { href: "/review-sheet", label: "Review sheets", icon: "printer", tag: "New" });
  else classroom.push({ href: "/classes", label: "My classes", icon: "classes" });
  if (isTutor) classroom.push({ href: "/tutor-hub", label: "Students", icon: "students" });
  else classroom.push({ href: "/tutors", label: "Find a tutor", icon: "tutors" });
  if (signedIn) {
    classroom.push({ href: "/messages", label: "Messages", icon: "messages", badge: unreadCount });
    classroom.push({ href: "/groups", label: "Group chats", icon: "groups" });
  }
  // The shared tutoring calendar. Staff only, students have no view yet.
  if (isTutor || isAdmin) classroom.push({ href: "/calendar", label: "Calendar", icon: "clock" });

  const more: NavItem[] = [
    { href: "/notebook", label: "Notebook", icon: "notebook" },
    { href: "/feedback", label: "Feedback", icon: "hint" },
  ];
  // The welcome tour again, for a visitor who skipped it (components/WelcomeTour.tsx).
  if (!signedIn) more.push({ href: "/?tour=1", label: "Take the tour", icon: "spark" });

  const sections: NavSection[] = [
    { title: "Learn", items: learn },
    ...(arcadeTester ? [] : [{ title: "Play", items: play }]),
    { title: "Rewards", items: rewards },
    { title: "Classroom", items: classroom },
    { title: "More", items: more },
  ];

  if (isTutor || isAdmin) {
    const staff: NavItem[] = [{ href: "/workspace", label: "Workspace", icon: "teach" }];
    if (isAdmin) staff.push({ href: "/admin", label: "Admin", icon: "admin" });
    sections.push({ title: "Staff", items: staff });
  }

  return sections;
}

/** Is `href` the section the user is currently in? */
export function isActivePath(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  // A unit or lesson page lights up its own course's entry.
  const home = courseOfHref(href);
  if (home) {
    const page = pathname.match(/^\/(?:unit|learn)\/([^/]+)/);
    const course = page ? courseOfUnit(page[1])?.id : null;
    return pathname === href || course === home.id;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
