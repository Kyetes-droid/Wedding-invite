import { test } from "node:test";
import assert from "node:assert/strict";
import { derive, events, slugs, zonedToUtc } from "../lib/event";
import { buildIcs, googleCalendarUrl } from "../lib/calendar";
import { validateRsvp } from "../lib/rsvp";

const compact = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(".000", "");

test("two events on 17 and 19 Feb 2027 with the planned guest counts", () => {
  assert.deepEqual(slugs, ["sangeet", "reception"]);
  assert.deepEqual(slugs.map((s) => events[s].date), ["2027-02-17", "2027-02-19"]);
  assert.deepEqual(slugs.map((s) => events[s].expectedGuests), [150, 1500]);
  assert.deepEqual(slugs.map((s) => derive(events[s]).display.weekday), ["Wednesday", "Friday"]);
});
test("local time converts to UTC (DST-safe)", () => {
  assert.equal(zonedToUtc("2026-11-07", "16:00", "Europe/Rome").toISOString(), "2026-11-07T15:00:00.000Z");
  assert.equal(zonedToUtc("2026-07-01", "16:00", "Europe/Rome").toISOString(), "2026-07-01T14:00:00.000Z");
  assert.equal(zonedToUtc("2027-02-19", "19:00", "Asia/Kolkata").toISOString(), "2027-02-19T13:30:00.000Z");
});
test("ics + google link per event", () => {
  for (const s of slugs) {
    const ev = events[s];
    const d = derive(ev);
    const ics = buildIcs(ev, new Date("2026-01-01T00:00:00Z"));
    assert.ok(ics.includes(`DTSTART:${compact(d.startsAt)}`));
    assert.ok(ics.includes(`UID:${s}-${ev.date}@invite`));
    assert.ok(ics.split("\r\n").every((l) => Buffer.byteLength(l) <= 75));
    assert.ok(googleCalendarUrl(ev).includes(encodeURIComponent(ev.timezone)));
  }
});
test("rsvp validation", () => {
  const e = "sangeet";
  assert.equal(validateRsvp({ event: e, name: "", attending: "yes", guests: 1 }).ok, false);
  assert.equal(validateRsvp({ event: e, name: "A", attending: "yes", guests: 99 }).ok, false);
  assert.equal(validateRsvp({ event: e, name: "A", attending: "maybe" }).ok, false);
  assert.equal(validateRsvp({ name: "A", attending: "no" }).ok, false); // event required
  assert.equal(validateRsvp({ event: "nope", name: "A", attending: "no" }).ok, false);
  const no = validateRsvp({ event: e, name: "A", attending: "no", guests: 3 });
  assert.ok(no.ok && no.data.guest_count === 0 && no.data.attending === false && no.data.event === e);
  const yes = validateRsvp({ event: e, name: " Bo ", attending: "yes", guests: "2", notes: "veg" });
  assert.ok(yes.ok && yes.data.guest_count === 2 && yes.data.name === "Bo");
});
test("max party size is per event", () => {
  assert.equal(validateRsvp({ event: "sangeet", name: "A", attending: "yes", guests: 5 }).ok, false);
  assert.equal(validateRsvp({ event: "reception", name: "A", attending: "yes", guests: 5 }).ok, true);
});
test("rsvp rejects over-length name/notes and bad counts", () => {
  const e = "sangeet";
  assert.equal(validateRsvp({ event: e, name: "x".repeat(81), attending: "no" }).ok, false);
  assert.equal(validateRsvp({ event: e, name: "A", attending: "no", notes: "x".repeat(501) }).ok, false);
  assert.equal(validateRsvp({ event: e, name: "A", attending: "yes", guests: 0 }).ok, false);
  assert.equal(validateRsvp({ event: e, name: "A", attending: "yes", guests: 1.5 }).ok, false);
  assert.equal(validateRsvp({ event: e, name: "   ", attending: "no" }).ok, false);
  assert.equal(validateRsvp(null).ok, false);
});
