/**
 * Single source of truth for the two invitations.
 * Edit an event HERE and its page, countdown, Google Calendar link,
 * .ics file and RSVP limits all update. Text in [brackets] is placeholder.
 */
export type EventConfig = {
  slug: "sangeet" | "reception";
  name: string; // e.g. "Sangeet & Engagement"
  date: string; // YYYY-MM-DD (local date at the venue)
  time: string; // 24h HH:mm, local time at the venue (placeholder until finalised)
  durationMinutes: number;
  timezone: string; // IANA zone of the venue
  venueName: string;
  venueLine1: string;
  venueLine2: string;
  country: string;
  expectedGuests: number; // approx. invitees; informational
  maxGuests: number; // max people one RSVP can cover
  dressCode: string;
  accent: string; // accent colour for this invite
  coverLine: string;
  heroEyebrow: string;
  heroSubtitle: string;
  messageHeading: string;
  messageBody: string;
  calendarDescription: string;
};

export const couple = "Krithi & Ganesh";

const placeholders = {
  venueName: "[Venue name]",
  venueLine1: "[Address line 1]",
  venueLine2: "[City, postcode]",
  country: "[Country]",
  dressCode: "[Dress code]",
  coverLine: "[Cover line]",
  heroEyebrow: "[Hero eyebrow]",
  heroSubtitle: "[Hero subtitle]",
  messageHeading: "[Message heading]",
  messageBody: "[Message body]",
  calendarDescription: "[Calendar description]",
};

export const events: Record<EventConfig["slug"], EventConfig> = {
  sangeet: {
    ...placeholders,
    slug: "sangeet",
    name: "Sangeet & Engagement",
    date: "2027-02-17",
    time: "17:00", // engagement 5 PM, sangeet 7 PM
    durationMinutes: 240,
    timezone: "Asia/Kolkata",
    expectedGuests: 150,
    maxGuests: 4,
    accent: "#a98550",
  },
  reception: {
    ...placeholders,
    venueName: "Sree Rani Mahal",
    venueLine1: "3977, Medavakkam Main Road, Eachangadu, Kovilambakkam",
    venueLine2: "Tambaram, Tamil Nadu 600129",
    country: "India",
    slug: "reception",
    name: "Reception",
    date: "2027-02-19",
    time: "18:30",
    durationMinutes: 240,
    timezone: "Asia/Kolkata",
    expectedGuests: 1500,
    maxGuests: 6,
    accent: "#8a6a8f",
  },
};

export const slugs = Object.keys(events) as EventConfig["slug"][];

export function getEvent(slug: string): EventConfig | undefined {
  return (events as Record<string, EventConfig>)[slug];
}

function offsetMs(utcMs: number, timeZone: string): number {
  const f = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const p: Record<string, number> = {};
  for (const { type, value } of f.formatToParts(new Date(utcMs))) {
    if (type !== "literal") p[type] = Number(value);
  }
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(utcMs / 1000) * 1000;
}

/** Convert a wall-clock date/time in `timeZone` to a UTC instant (DST-safe). */
export function zonedToUtc(date: string, time: string, timeZone: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  const first = guess - offsetMs(guess, timeZone);
  return new Date(guess - offsetMs(first, timeZone));
}

/** Everything derived from an event config; the weekday is computed, never typed. */
export function derive(ev: EventConfig) {
  const startsAt = zonedToUtc(ev.date, ev.time, ev.timezone);
  const endsAt = new Date(startsAt.getTime() + ev.durationMinutes * 60_000);
  const fmt = (o: Intl.DateTimeFormatOptions, locale = "en-GB") =>
    new Intl.DateTimeFormat(locale, { timeZone: ev.timezone, ...o }).format(startsAt);
  const fullAddress = `${ev.venueName}, ${ev.venueLine1}, ${ev.venueLine2}, ${ev.country}`;
  const q = encodeURIComponent(fullAddress);
  return {
    startsAt,
    endsAt,
    fullAddress,
    mapsUrl: `https://www.google.com/maps/search/?api=1&query=${q}`,
    directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${q}`,
    title: `${couple} · ${ev.name}`,
    display: {
      weekday: fmt({ weekday: "long" }),
      dayMonthYear: fmt({ day: "numeric", month: "long", year: "numeric" }),
      time: fmt({ hour: "numeric", minute: "2-digit", hour12: true }, "en-US"),
    },
  };
}
