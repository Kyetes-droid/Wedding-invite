"use client";

import { useState } from "react";

type Status = "idle" | "sending" | "done";

export default function RSVP({ eventSlug, maxGuests }: { eventSlug: string; maxGuests: number }) {
  const [attending, setAttending] = useState<"yes" | "no" | "">("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const f = new FormData(e.currentTarget);
    setError("");
    setStatus("sending");
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: eventSlug,
          name: f.get("name"),
          attending: f.get("attending"),
          guests: f.get("guests"),
          website: f.get("website"),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("idle");
    }
  }

  if (status === "done") {
    return (
      <section id="rsvp" className="section rsvp" aria-labelledby="rsvp-h">
        <div role="status" className="thanks">
          <h2 id="rsvp-h" className="script big">[Thank-you heading]</h2>
          <p className="lede">[Thank-you message]</p>
        </div>
      </section>
    );
  }

  return (
    <section id="rsvp" className="section rsvp" aria-labelledby="rsvp-h">
      <h2 id="rsvp-h" className="serif-h" data-fx="up">[RSVP heading]</h2>
      <form className="form" onSubmit={onSubmit} noValidate={false}>
        <div className="field" data-fx="up">
          <label htmlFor="name">Name</label>
          <input id="name" name="name" type="text" autoComplete="name" required maxLength={80} />
        </div>

        <fieldset className="field choices" data-fx="up">
          <legend>Will you be joining us?</legend>
          <label className="choice">
            <input type="radio" name="attending" value="yes" required checked={attending === "yes"} onChange={() => setAttending("yes")} />
            <span>Joyfully, yes!</span>
          </label>
          <label className="choice">
            <input type="radio" name="attending" value="no" checked={attending === "no"} onChange={() => setAttending("no")} />
            <span>Sadly, I can&rsquo;t make it</span>
          </label>
        </fieldset>

        {attending !== "no" && (
          <div className="field" data-fx="up">
            <label htmlFor="guests">Number of guests</label>
            <select id="guests" name="guests" defaultValue="1">
              {Array.from({ length: maxGuests }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
        )}

        {/* Honeypot: hidden from people and assistive tech, bots fill it in. */}
        <div className="hp" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <p className="form-error" role="alert">{error}</p>
        <button className="btn btn-solid" data-fx="up" type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Confirm RSVP"}
        </button>
        <p className="script closing">[Closing line]</p>
      </form>
    </section>
  );
}
