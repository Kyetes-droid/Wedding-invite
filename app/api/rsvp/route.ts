import { NextResponse } from "next/server";
import { validateRsvp } from "@/lib/rsvp";
import { saveRsvp } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Best-effort per-instance throttle (serverless instances don't share memory).
const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60_000;
const MAX_HITS = 6;

function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_HITS;
}

// An RSVP is a few hundred bytes; anything near this is not a real guest.
const MAX_BODY_BYTES = 4096;

// Identical submissions within this window (double-clicks, retries) are acknowledged but saved once.
const DUPE_WINDOW_MS = 60_000;
const recent = new Map<string, number>();

function isDuplicate(fingerprint: string): boolean {
  const now = Date.now();
  for (const [k, t] of recent) if (now - t > DUPE_WINDOW_MS) recent.delete(k);
  if (recent.has(fingerprint)) return true;
  recent.set(fingerprint, now);
  return false;
}

export async function POST(req: Request) {
  const ip =
    req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (limited(ip)) {
    return NextResponse.json({ error: "Too many attempts. Please try again in a few minutes." }, { status: 429 });
  }

  // Reject cross-site form posts: browsers always send Origin on cross-origin POSTs.
  const origin = req.headers.get("origin");
  if (origin && origin !== new URL(req.url).origin) {
    return NextResponse.json({ error: "Invalid request." }, { status: 403 });
  }
  if (!req.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return NextResponse.json({ error: "Invalid request." }, { status: 415 });
  }

  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Invalid request." }, { status: 413 });
  }

  let body: unknown;
  try {
    const raw = await req.text();
    if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "Invalid request." }, { status: 413 });
    }
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: real guests never fill this hidden field. Pretend success for bots.
  if (body && typeof body === "object" && (body as Record<string, unknown>).website) {
    console.warn("RSVP skipped: honeypot field was filled");
    return NextResponse.json({ ok: true });
  }

  const result = validateRsvp(body);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });

  if (isDuplicate(JSON.stringify(result.data))) {
    console.warn("RSVP skipped: duplicate within window");
    return NextResponse.json({ ok: true });
  }

  try {
    await saveRsvp(result.data);
  } catch (e) {
    console.error("RSVP save failed:", e);
    return NextResponse.json({ error: "Something went wrong saving your RSVP. Please try again." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
