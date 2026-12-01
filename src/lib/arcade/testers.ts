/**
 * Who can open the arcade while it is being tested. Matched on the account's
 * real name, the way the Alge Carts demo was. Everyone else keeps the games
 * page they had. Empty the gate (return true) to open the arcade to everyone.
 */
const TESTERS = ["ivan dubovyi", "zach balan", "zack balan", "zachary balan", "shaurya sethi", "vivaan babbar", "kevin frijo", "sampreeth male"];
function normalizeName(name: string | null | undefined): string {
  return (name ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

// Open to everyone since Dec 1 2026. The list stays for a quick roll-back.
const OPEN_TO_ALL = true;

export function isArcadeTester(displayName: string | null | undefined): boolean {
  return OPEN_TO_ALL || TESTERS.includes(normalizeName(displayName));
}
