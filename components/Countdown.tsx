"use client";

import { useEffect, useState } from "react";

/** `startsAtISO` is the event's UTC instant, computed from the event timezone in lib/event.ts. */
export default function Countdown({ startsAtISO }: { startsAtISO: string }) {
  const target = new Date(startsAtISO).getTime();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  const diff = now === null ? null : target - now;
  const started = diff !== null && diff <= 0;
  const mins = diff === null || started ? 0 : Math.floor(diff / 60_000);
  const days = Math.floor(mins / 1440);
  const hours = Math.floor((mins % 1440) / 60);
  const minutes = mins % 60;

  return (
    <section id="countdown" className="section countdown" aria-labelledby="countdown-h">
      <h2 id="countdown-h" className="sr-only">Countdown to the celebration</h2>
      {started ? (
        <p className="serif-h">[Today message]</p>
      ) : (
        <p className="count" aria-live="off" aria-label={diff === null ? "Countdown" : `${days} days, ${hours} hours, ${minutes} minutes to go`}>
          {([[days, "days"], [hours, "hours"], [minutes, "minutes"]] as const).map(([v, l], i) => (
            <span key={l} className="count-unit" data-fx="zoom" aria-hidden="true">
              <span className="count-num">{diff === null ? "––" : String(v).padStart(2, "0")}</span>
              <span className="count-label">{l}</span>
              {i < 2 && <span className="count-dot">·</span>}
            </span>
          ))}
        </p>
      )}
    </section>
  );
}
