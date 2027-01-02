import { llmsText } from "@/lib/llms";

// Built once at deploy, from the same data the course pages use.
export const dynamic = "force-static";

export function GET() {
  return new Response(llmsText(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
