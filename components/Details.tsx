import { googleCalendarUrl } from "@/lib/calendar";
import { derive, type EventConfig } from "@/lib/event";
import Countdown from "./Countdown";
import Location from "./Location";
import PhotoBand from "./PhotoBand";
import RSVP from "./RSVP";

/** The full scrolling page: message, when/where, location, countdown, calendar and RSVP, with photo bands between. */
export default function Details({ ev }: { ev: EventConfig }) {
  const d = derive(ev);
  return (
    <main>
      <div className="page-2" id="details">
        <section className="section message" aria-labelledby="message-h">
          <h2 id="message-h" className="serif-h" data-fx="up">{ev.messageHeading}</h2>
          <p className="lede" data-fx="up">{ev.messageBody}</p>
        </section>

        <PhotoBand src="/images/silk.jpg" alt="Handwoven silk in a bold check with gold peacock and rosette motifs" w={985} h={1311} pos="50% 42%" speed={0.1} />

        <section className="section details" aria-labelledby="details-h">
          <h2 id="details-h" className="eyebrow" data-fx="fade">Save the date</h2>
          <div className="details-grid">
            <div className="detail" data-fx="left">
              <h3 className="eyebrow">When</h3>
              <p className="detail-big">{d.display.weekday}</p>
              <p className="detail-big">{d.display.dayMonthYear}</p>
              <p className="detail-small">{d.display.time}</p>
            </div>
            <div className="rule" aria-hidden="true" data-fx="fade" />
            <div className="detail" data-fx="right">
              <h3 className="eyebrow">Where</h3>
              <address className="detail-addr">
                {ev.venueName}
                <br />
                {ev.venueLine1}
                <br />
                {ev.venueLine2}
                <br />
                {ev.country}
              </address>
              <a className="btn btn-ghost" href={d.mapsUrl} target="_blank" rel="noopener noreferrer">
                Open in Google Maps
              </a>
            </div>
          </div>
          <p className="fine" data-fx="up">Dress code: {ev.dressCode}</p>
        </section>

        <Location ev={ev} directionsUrl={d.directionsUrl} />

        <PhotoBand src="/images/pillars.jpg" alt="Green stencilled pillars and rolled bamboo blinds on a traditional veranda" w={724} h={1024} pos="50% 38%" speed={0.12} />

        <Countdown startsAtISO={d.startsAt.toISOString()} />

        <section className="section calendar" aria-labelledby="cal-h">
          <h2 id="cal-h" className="eyebrow" data-fx="fade">Add to your calendar</h2>
          <div className="btn-row" data-fx="up">
            <a className="btn btn-ghost" href={googleCalendarUrl(ev)} target="_blank" rel="noopener noreferrer">
              Add to Google Calendar
            </a>
            <a className="btn btn-ghost" href={`/api/calendar/${ev.slug}`} download={`${ev.slug}.ics`}>
              Download Calendar Event
            </a>
          </div>
          <p className="fine" data-fx="up">Apple Calendar, Outlook and other calendar apps</p>
        </section>

        <PhotoBand src="/images/ceiling.jpg" alt="Hand-painted wooden ceiling with phoenix medallions above a carved column" w={564} h={848} pos="50% 55%" speed={0.1} />

        <RSVP eventSlug={ev.slug} maxGuests={ev.maxGuests} />
      </div>
    </main>
  );
}
