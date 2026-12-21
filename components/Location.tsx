import type { EventConfig } from "@/lib/event";

import { tickerPhotos } from "@/lib/photos";

/**
 * Location block: venue, directions, and a slow right-to-left "news flash" ticker
 * of venue photos plus the venue name. The track holds the set twice so the loop is seamless.
 */
export default function Location({ ev, directionsUrl }: { ev: EventConfig; directionsUrl: string }) {
  const photos = tickerPhotos(ev.slug);
  const label = `${ev.venueName} · ${ev.venueLine1} · ${ev.venueLine2} · ${ev.country}`;
  return (
    <section className="section location" aria-labelledby="loc-h">
      <div className="loc-text">
        <h2 id="loc-h" className="serif-h" data-fx="up">[Location heading]</h2>
        <address className="detail-addr" data-fx="up">
          {ev.venueName}
          <br />
          {ev.venueLine1}, {ev.venueLine2}
          <br />
          {ev.country}
        </address>
        <a className="btn btn-solid" data-fx="up" href={directionsUrl} target="_blank" rel="noopener noreferrer">
          Get Directions
        </a>
      </div>

      <div className="ticker ticker-photos" data-fx="up" role="group" aria-label="Photos of the venue">
        <div className="ticker-track">
          {[0, 1].map((copy) => (
            <ul key={copy} className="ticker-set" aria-hidden={copy === 1}>
              {photos.map((p) => (
                <li key={p.src}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.src} alt={copy === 0 ? p.alt : ""} width={p.w} height={p.h} loading="lazy" decoding="async" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      <div className="ticker ticker-text" data-fx="fade" aria-hidden="true">
        <div className="ticker-track">
          {[0, 1].map((copy) => (
            <p key={copy} className="ticker-line">
              {[0, 1, 2].map((i) => (
                <span key={i}>{label}</span>
              ))}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
