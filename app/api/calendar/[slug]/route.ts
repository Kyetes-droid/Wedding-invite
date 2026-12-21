import { buildIcs } from "@/lib/calendar";
import { getEvent, slugs } from "@/lib/event";

export const dynamicParams = false;
export function generateStaticParams() {
  return slugs.map((slug) => ({ slug }));
}

export async function GET(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const ev = getEvent(slug);
  if (!ev) return new Response("Not found", { status: 404 });
  return new Response(buildIcs(ev), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${ev.slug}.ics"`,
    },
  });
}
