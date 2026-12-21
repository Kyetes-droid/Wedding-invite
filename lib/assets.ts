import { existsSync } from "node:fs";
import path from "node:path";

const pub = (...p: string[]) => path.join(process.cwd(), "public", ...p);

/** If public/invitation-bg.jpg exists, the hero uses it; otherwise plain ivory. */
export const hasBackground = existsSync(pub("invitation-bg.jpg"));

/** Song for an invite: public/audio/<slug>.mp3. Returns its URL, or null if the file isn't there yet. */
export function audioFor(slug: string): string | null {
  return existsSync(pub("audio", `${slug}.mp3`)) ? `/audio/${slug}.mp3` : null;
}

/** Transparent Ganesha cut-out for the wax seal (made by scripts/ganesha-mask.cjs). Null falls back to the built-in line drawing. */
export function ganeshaFor(): string | null {
  return existsSync(pub("images", "ganesh-mask.png")) ? "/images/ganesh-mask.png" : null;
}
