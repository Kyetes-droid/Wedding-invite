import Link from "next/link";
import Cover from "@/components/Cover";
import { audioFor, ganeshaFor } from "@/lib/assets";
import { couple, derive, events, slugs } from "@/lib/event";
import { sampleScenes } from "@/lib/sample";

/**
 * Private index for the hosts. It also carries a SAMPLE film (slides, transitions, music)
 * so the hosts can preview the storytelling here. The real invites (/sangeet, /reception) are untouched.
 * Add ?open to skip the sample and see just the links.
 */
export default function Home() {
  return (
    <div className="invite">
      <Cover
        names={couple}
        scenes={sampleScenes}
        coverLine="Sample preview"
        eventName="Sangeet & Reception"
        dateText="17 & 19 February 2027"
        audioSrc={audioFor("sample")}
        ganeshaSrc={ganeshaFor()}
        theme="placeholder"
      >
        <main className="section">
          <h1 className="serif-h">{couple}</h1>
          <p className="lede">Invitation links</p>
          <ul style={{ listStyle: "none", padding: 0, marginTop: "2rem", display: "grid", gap: "1rem" }}>
            {slugs.map((s) => (
              <li key={s}>
                <Link className="btn btn-ghost" href={`/${s}`}>
                  {events[s].name} · {derive(events[s]).display.dayMonthYear} · ~{events[s].expectedGuests} guests
                </Link>
              </li>
            ))}
          </ul>
        </main>
      </Cover>
    </div>
  );
}
