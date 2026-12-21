import { OVERLAP_MS, type Scene } from "./story";

/**
 * Sample film shown ONLY on the main page ("/"). The invites (/sangeet, /reception) do not use this.
 *
 * Timed to public/audio/sample.mp3. The clock starts at the tap (the film itself starts 0.45 s later).
 * Every transition takes OVERLAP_MS; each slide's `ms` is derived (below) so its transition MIDPOINT lands on a musical boundary:
 *   boundaries (s): 8 | 15.2 | 22.7 | 30.2 | 37.7 | 45.2 | 52.6 | 57.2 (the drop) | 65.2 | 72.7
 * `enter` = how a slide arrives (fade | slide | rise | doors | page). `flat` = decorative frame artwork.
 * Until the drop it is pure story-telling; the event details arrive from the drop on, one slide per venue.
 */
/** Seconds (from the tap) where each transition should be at its MIDPOINT: into slide 2, 3, 4 ... */
const CUTS = [8, 15.2, 22.7, 30.2, 37.7, 45.2, 52.6, 57.2, 65.2, 72.7];
const FILM_STARTS_AT_MS = 450; // the film starts 0.45 s after the tap

const raw: Scene[] = [
  // 0:00 - 0:08  the blessing opens the film (the indigo opening screen fades away over it).
  // "Pillaiyarappa" lands on the 3 s boundary; this slide is only about the blessing.
  { image: "/images/frame-1.jpg", flat: true, enter: "none", ms: 0, textIn: 450, blocks: [
    { kind: "emblem", text: "/images/ganesh-gold.png" },
    { kind: "eyebrow", text: "With the blessings of" },
    { kind: "script", text: "Pillaiyarappa", delay: 900 },
    { kind: "tamil", text: "திருமண அழைப்பிதழ்", delay: 1500 },
  ] },
  // 0:08 - 0:15
  { image: "/images/frame-3.jpg", flat: true, enter: "slide", ms: 0, blocks: [
    { kind: "big", text: "We were born *a day apart*" },
    { kind: "text", text: "and grew into two *very different* lives" },
  ] },
  // 0:15 - 0:23  "Different dreams. Different careers." drawn as a robot and a fighter, who meet in a fist bump
  { image: "", enter: "page", ms: 0, blocks: [], careers: { art: "mesh",
    line1: "Different dreams.",
    line2: "Different careers.",
    left: { who: "Krithi", role: "Humanoid robotics" },
    right: { who: "Ganesh", role: "MMA" },
  } },
  // 0:23 - 0:30  two cities
  { image: "", enter: "rise", drift: "pan-l", ms: 0, blocks: [], journey: {
    heading: "Opposite ends of the world",
    home: { who: "India", place: "Home", lat: 20, lon: 78 },
    a: { who: "Krithi", place: "Germany", lat: 51, lon: 10 },
    b: { who: "Ganesh", place: "Thailand", lat: 14, lon: 100 },
  } },
  // 0:30 - 0:38
  { image: "/images/pattern-peacock.jpg", ombre: true, tint: "78 14 12", enter: "doors", ms: 0, blocks: [
    { kind: "eyebrow", text: "And still, across every mile" },
    { kind: "script", text: "we chose love, and made it ours" },
  ] },
  // 0:38 - 1:05  ONE continuous 3D flight over Agaram Palace (world: "palace"): the fields, the fountain,
  // the welcome board, through the doors and the hall, ending on the lotus-pond stage as the drop hits.
  { image: "/images/facade.jpg", world: "palace", enter: "page", ms: 0, blocks: [
    { kind: "eyebrow", text: "Now we begin" },
    { kind: "script", text: "our most beautiful chapter" },
  ] },
  // 0:45 - 0:53
  { image: "", world: "palace", top: true, ms: 0, blocks: [
    { kind: "eyebrow", text: "We invite you" },
    { kind: "script", text: "to witness it" },
    { kind: "text", text: "bless us, and celebrate with us" },
  ] },
  // 0:53 - 0:57  build-up; the words leave in the music's break (56.2 - 56.7 s)
  { image: "", world: "palace", dense: true, ms: 0, blocks: [
    { kind: "script", text: "Three days." },
    { kind: "script", text: "Two celebrations." },
    { kind: "script", text: "One beginning." },
  ] },
  // 0:57 - 1:05  THE DROP: the first venue arrives on the hit
  { image: "", world: "palace", ms: 0, dense: true, textIn: 600, blocks: [
    { kind: "eyebrow", text: "Join us at" },
    { kind: "script", text: "Agaram Palace" },
    { kind: "card", text: "Wednesday · 17th February 2027\nEngagement|5:00 PM\nSangeet|7:00 PM" },
    { kind: "card", text: "Thursday · 18th February 2027\nMuhurtham|7:30 – 9:00 AM" },
    { kind: "address", text: "Agaramthen, Chennai" },
  ] },
  // 1:05 - 1:12  the reception, on its own slide
  { image: "/images/reception-backdrop.jpg", pos: "50% 40%", enter: "slide", dense: true, ms: 0, blocks: [
    { kind: "eyebrow", text: "And celebrate with us at" },
    { kind: "script", text: "Sree Rani Mahal" },
    { kind: "card", text: "Friday · 19th February 2027\nReception|6:30 PM" },
    { kind: "address", text: "Kovilambakkam, Tambaram, Chennai" },
  ] },
  // 1:12 -  closing, as the music fades away
  { image: "/images/reception-silk.jpg", flat: true, ms: 0, final: true, textIn: 400, blocks: [
    { kind: "names", text: "Krithi & Ganesh" },
    { kind: "small", text: "With your blessings, our forever begins" },
  ] },
];

/** Durations are derived from CUTS so every transition lands on its musical moment, whatever OVERLAP_MS is. */
export const sampleScenes: Scene[] = raw.map((sc, i) => {
  if (sc.final) return { ...sc, ms: 0 };
  const ms = i === 0 ? CUTS[0] * 1000 - OVERLAP_MS / 2 - FILM_STARTS_AT_MS : (CUTS[i] - CUTS[i - 1]) * 1000;
  return { ...sc, ms };
});
