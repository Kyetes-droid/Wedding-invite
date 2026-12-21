import { couple, type EventConfig } from "@/lib/event";

/** Block 2: hero. The courtyard photo sits behind a translucent ivory wash so the text stays readable. */
export default function Hero({ ev, weekday, dayMonthYear }: { ev: EventConfig; weekday: string; dayMonthYear: string }) {
  return (
    <header className="hero hero-photo">
      <div className="hero-inner">
        <p className="eyebrow">{ev.heroEyebrow}</p>
        <h1 className="script hero-title">{ev.name}</h1>
        <p className="eyebrow">{ev.heroSubtitle}</p>
        <p className="eyebrow date">
          {weekday} · {dayMonthYear}
        </p>
        <p className="script hosts">{couple}</p>
      </div>
      <a className="scroll-hint" href="#details" aria-label="Scroll to event details">
        <span />
      </a>
    </header>
  );
}
