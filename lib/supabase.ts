import { promises as fs } from "node:fs";
import path from "node:path";
import type { RsvpInput } from "./rsvp";

/**
 * Persists an RSVP. Server-side only: uses a Supabase secret key (sb_secret_...)
 * or the legacy service-role key, which must never be exposed to the browser
 * (no NEXT_PUBLIC_ prefix).
 *
 * In local development with no Supabase configured, falls back to
 * .data/rsvps.json so the flow can be tested. Never used in production.
 */
export async function saveRsvp(rsvp: RsvpInput): Promise<void> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (url && key) {
    const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/rsvps`, {
      method: "POST",
      headers: {
        apikey: key,
        // New sb_secret_ keys are not JWTs and go in `apikey` only; legacy keys are JWTs.
        ...(key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` }),
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(rsvp),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Supabase insert failed (${res.status})`);
    return;
  }

  if (process.env.NODE_ENV !== "production") {
    const file = path.join(process.cwd(), ".data", "rsvps.json");
    await fs.mkdir(path.dirname(file), { recursive: true });
    let rows: unknown[] = [];
    try {
      rows = JSON.parse(await fs.readFile(file, "utf8"));
    } catch {}
    rows.push({ id: crypto.randomUUID(), ...rsvp, created_at: new Date().toISOString() });
    await fs.writeFile(file, JSON.stringify(rows, null, 2));
    return;
  }

  throw new Error("RSVP storage is not configured (SUPABASE_URL / SUPABASE_SECRET_KEY).");
}
