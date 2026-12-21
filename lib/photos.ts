import type { EventConfig } from "./event";

export type Photo = { src: string; alt: string; w: number; h: number };

const house: Photo = { src: "/images/hero-house.jpg", alt: "Colourful venue facade at sunset", w: 941, h: 1672 };
const courtyard: Photo = { src: "/images/courtyard.jpg", alt: "Courtyard lotus pond framed by garlanded pillars", w: 900, h: 1125 };
const veranda: Photo = { src: "/images/veranda.jpg", alt: "Festive veranda with marigold garlands and terracotta tiles", w: 800, h: 1421 };
const facade: Photo = { src: "/images/facade.jpg", alt: "Colourful venue facade at sunset", w: 800, h: 1421 };
const stage: Photo = { src: "/images/reception-stage.jpg", alt: "Reception stage with a lotus mural, glowing arches, flowers and lanterns", w: 1400, h: 1050 };
const backdrop: Photo = { src: "/images/reception-backdrop.jpg", alt: "Carved wooden door backdrop with a jasmine curtain and marigold tassels", w: 1000, h: 1333 };

/** Photos in the location ticker on the scrolling page. The reception leads with its two stage photos. */
export function tickerPhotos(slug: EventConfig["slug"]): Photo[] {
  return slug === "reception" ? [stage, backdrop, facade, courtyard, veranda] : [veranda, courtyard, facade];
}

type Shot = { src: string; pos: string };

/** Photos for the five scenes of the automatic film. */
export function filmShots(slug: EventConfig["slug"]): { hero: Shot; date: Shot; venue: Shot; message: Shot; final: Shot } {
  const hero = { src: house.src, pos: "50% 60%" };
  const final = { src: house.src, pos: "50% 30%" };
  if (slug === "reception") {
    return {
      hero,
      date: { src: stage.src, pos: "50% 55%" },
      venue: { src: backdrop.src, pos: "50% 40%" },
      message: { src: courtyard.src, pos: "50% 40%" },
      final,
    };
  }
  return {
    hero,
    date: { src: courtyard.src, pos: "50% 40%" },
    venue: { src: veranda.src, pos: "50% 55%" },
    message: { src: facade.src, pos: "50% 45%" },
    final,
  };
}
