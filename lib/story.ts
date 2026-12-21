import { couple, type EventConfig } from "./event";
import { filmShots } from "./photos";

export type Block = { kind: "eyebrow" | "tamil" | "script" | "names" | "big" | "text" | "small" | "event" | "card" | "address" | "emblem"; text: string; delay?: number /* extra ms before this line appears */ };
/** Length of every slide-to-slide transition. Long and soft: nothing snaps. */
export const OVERLAP_MS = 2800;

export type Enter = "none" | "fade" | "slide" | "rise" | "doors" | "page";
export type JourneyPin = { who: string; place: string; lat: number; lon: number };
export type JourneyData = { heading: string; home: JourneyPin; a: JourneyPin; b: JourneyPin };
export type CareersData = { art?: "hands" | "paths" | "mesh"; line1: string; line2: string; left: { who: string; role: string }; right: { who: string; role: string } };
export type Scene = {
  image: string;
  pos?: string; // CSS object-position for the photo
  ms: number; // how long the scene stays before auto-advancing
  blocks: Block[];
  final?: boolean; // last scene: waits for the guest, shows the buttons
  textIn?: number; // ms after the slide starts before its first line appears (default 900)
  textOut?: number; // ms relative to the slide end when its lines leave (default -450)
  drift?: "in" | "out" | "pan-l" | "pan-r" | "in-d" | "out-d" | "none"; // the slow camera move behind the slide (default: handed out in turn)
  enter?: Enter; // how this slide arrives: fade (default) | slide (from the right) | rise (from below) | doors (opens from the centre) | page (the previous slide turns like a page)
  careers?: CareersData; // draws the robot-and-fighter animation instead of a photo
  journey?: JourneyData; // draws the two-cities globe animation instead of a photo
  dense?: boolean; // lots of text: darker overlay so every line stays readable
  light?: boolean; // pale photo: dark rose-brown words on a soft cream glow instead of cream words on a dark wash
  ombre?: boolean; // soft dark glow in the centre for the text, pattern showing at the edges (for busy pattern backgrounds)
  tint?: string; // ombre colour as "r g b", e.g. "40 4 6"
  flat?: boolean; // decorative frame artwork: no dark photo overlay, so its colours stay true
  top?: boolean; // lines sit high on the screen, leaving the middle and bottom to the picture
  world?: "palace"; // play over the live 3D Agaram Palace instead of a photo; neighbouring world scenes share one camera flight
};

type Derived = {
  display: { weekday: string; dayMonthYear: string; time: string };
};

/**
 * The automatic "video" that plays after the card opens.
 * Edit the order, timing, photos and wording here; the text comes from lib/event.ts.
 */
export function buildScenes(ev: EventConfig, d: Derived): Scene[] {
  const shot = filmShots(ev.slug);
  return [
    {
      image: shot.hero.src,
      pos: shot.hero.pos,
      ms: 5600,
      blocks: [
        { kind: "eyebrow", text: ev.heroEyebrow },
        { kind: "script", text: ev.name },
        { kind: "eyebrow", text: ev.heroSubtitle },
        { kind: "names", text: couple },
      ],
    },
    {
      image: shot.date.src,
      pos: shot.date.pos,
      ms: 5000,
      blocks: [
        { kind: "eyebrow", text: "Save the date" },
        { kind: "big", text: d.display.weekday },
        { kind: "big", text: d.display.dayMonthYear },
        { kind: "small", text: d.display.time },
      ],
    },
    {
      image: shot.venue.src,
      pos: shot.venue.pos,
      ms: 5000,
      blocks: [
        { kind: "eyebrow", text: "Where" },
        { kind: "big", text: ev.venueName },
        { kind: "text", text: `${ev.venueLine1}, ${ev.venueLine2}` },
        { kind: "text", text: ev.country },
      ],
    },
    {
      image: shot.message.src,
      pos: shot.message.pos,
      ms: 5400,
      blocks: [
        { kind: "eyebrow", text: "With love" },
        { kind: "script", text: ev.messageHeading },
        { kind: "text", text: ev.messageBody },
        { kind: "small", text: `Dress code · ${ev.dressCode}` },
      ],
    },
    {
      image: shot.final.src,
      pos: shot.final.pos,
      ms: 0,
      final: true,
      blocks: [
        { kind: "names", text: couple },
        { kind: "text", text: "[Closing line]" },
      ],
    },
  ];
}
