import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Cover from "@/components/Cover";
import Details from "@/components/Details";
import Hero from "@/components/Hero";
import ScrollFX from "@/components/ScrollFX";
import { audioFor, ganeshaFor } from "@/lib/assets";
import { couple, derive, getEvent, slugs } from "@/lib/event";
import { buildScenes } from "@/lib/story";

export const dynamicParams = false;
export function generateStaticParams() {
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const ev = getEvent((await params).slug);
  if (!ev) return {};
  const title = `${couple} | ${ev.name}`;
  return { title, openGraph: { title, type: "website" }, twitter: { title } };
}

export default async function InvitePage({ params }: { params: Promise<{ slug: string }> }) {
  const ev = getEvent((await params).slug);
  if (!ev) notFound();
  const d = derive(ev);

  return (
    <div className="invite" style={{ "--gold": ev.accent } as React.CSSProperties}>
      {/* Block 1: the closed card; its children (blocks 2 and 3) sit underneath until it opens */}
      <Cover
        names={couple}
        scenes={buildScenes(ev, d)}
        coverLine={ev.coverLine}
        eventName={ev.name}
        dateText={d.display.dayMonthYear}
        audioSrc={audioFor(ev.slug)}
        ganeshaSrc={ganeshaFor()}
        theme={ev.slug === "reception" ? "purple" : undefined}
      >
        <Hero ev={ev} weekday={d.display.weekday} dayMonthYear={d.display.dayMonthYear} />
        <Details ev={ev} />
        <ScrollFX />
      </Cover>
    </div>
  );
}
