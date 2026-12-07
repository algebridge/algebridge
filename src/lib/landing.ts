/**
 * The visitor's landing page: someone with no account, on the home page.
 * `data-landing` on <html> drops the side menu and the student extras, so
 * the page can explain the course with room to breathe (feel.css).
 *
 * The boot script sets it before the first paint from what the browser
 * already knows: no Supabase session cookie and the home address. LandingFlag
 * keeps it true to the real auth state after that.
 */
export const LANDING_ATTR = "data-landing";

/** On <html> while the browser holds a session: hides what is for visitors only. */
export const SESSION_ATTR = "data-session";

export function isLandingPath(pathname: string | null): boolean {
  return pathname === "/";
}

export function landingBootScript(): string {
  return `(function(){try{var d=document.documentElement;if(/(^|; )sb-[^=;]*-auth-token/.test(document.cookie)){d.setAttribute("${SESSION_ATTR}","");return}if(location.pathname==="/")d.setAttribute("${LANDING_ATTR}","")}catch(e){}})()`;
}
