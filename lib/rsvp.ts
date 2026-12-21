import { getEvent } from "./event";

export type RsvpInput = {
  event: string;
  name: string;
  attending: boolean;
  guest_count: number;
  notes: string | null;
};

const clean = (s: unknown) =>
  typeof s === "string"
    ? // eslint-disable-next-line no-control-regex
      s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim()
    : "";

export function validateRsvp(body: unknown): { ok: true; data: RsvpInput } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Invalid request." };
  const b = body as Record<string, unknown>;

  const ev = typeof b.event === "string" ? getEvent(b.event) : undefined;
  if (!ev) return { ok: false, error: "Invalid request." };

  const name = clean(b.name);
  if (name.length < 1) return { ok: false, error: "Please tell us your name." };

  if (b.attending !== "yes" && b.attending !== "no") {
    return { ok: false, error: "Please let us know if you can join." };
  }
  if (name.length > 80) return { ok: false, error: "Please use a shorter name (80 characters max)." };
  const attending = b.attending === "yes";

  let guest_count = 0;
  if (attending) {
    guest_count = Number(b.guests);
    if (!Number.isInteger(guest_count) || guest_count < 1 || guest_count > ev.maxGuests) {
      return { ok: false, error: `Guests must be between 1 and ${ev.maxGuests}.` };
    }
  }

  const notes = clean(b.notes);
  if (notes.length > 500) return { ok: false, error: "Please keep your note under 500 characters." };
  return { ok: true, data: { event: ev.slug, name, attending, guest_count, notes: notes || null } };
}
