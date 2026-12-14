/**
 * Fonts for the operator console only. The student app uses Anton + Inter; the
 * console borrows the Somba CRM's paper/ink trio (Newsreader, Manrope, DM Mono)
 * so it reads as a separate tool rather than another course page.
 *
 * The files are self-hosted in src/app/console-fonts.css (imported by the root
 * layout). This class sets --font-console-display, --font-console-body and
 * --font-console-mono; browsers only download a font where a page uses it.
 */
export const consoleFontClass = "console-fonts";
