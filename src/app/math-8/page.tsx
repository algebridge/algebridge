import { redirect } from "next/navigation";

/** Math 8 was dissolved on Dec 8 2026; its topics now live in Pre-Algebra, Algebra 1 and Geometry. */
export default function Math8Page() {
  redirect("/");
}
