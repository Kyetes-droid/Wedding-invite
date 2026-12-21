# Wedding invitations (Sangeet & Engagement · Reception)

Next.js 16 + TypeScript, plain CSS, Supabase for RSVPs, hosted on Vercel.
Two invitations, one codebase, one Vercel project, one Supabase `rsvps` table (an `event` column says which invite each RSVP came from):

| Link | Event | Date | Guests |
|---|---|---|---|
| `/sangeet` | Sangeet & Engagement | 17 Feb 2027 | ~150 |
| `/reception` | Reception | 19 Feb 2027 | ~1500 |

`/` is a private index of the two links. Send each guest only the link for their event.
Each invite flows: **1)** royal purple silk doors with a gold wax seal (tap the seal; the song starts), **2)** the doors part onto an automatic film of dissolving scenes (hero, date, venue, message; hold to pause, a quiet Skip appears), **3)** a final "More details & RSVP" button fades in the full scrolling page (details, location photo ticker, countdown, calendar, RSVP). Everything is laid out as a 9:16 phone screen, centred on wider displays.

Preview shortcuts: `/sangeet?story` skips the card, `/sangeet?open` skips straight to the full page.

## Edit the content
- `lib/event.ts` is the single source of truth: names, dates, times, timezone (`Asia/Kolkata` is a placeholder, change it), venue, dress code, accent colour, max party size per RSVP and all `[bracketed]` copy for each event.
- `scripts/ganesha-mask.cjs` — makes the seal's Ganesha cut-out from `Images/Ganesha.jpg` (`node scripts/ganesha-mask.cjs "Images/Ganesha.jpg"`).
- `app/cover.css`, `app/story.css` — the cover doors and the film. The cover pattern and lotus border tiles come from `Images/Royal Purple Golden Bird Pattern.png`.
- `lib/story.ts` — the scenes of the automatic video: order, timing (`ms`), photo and wording.
- `public/audio/sangeet.mp3`, `wedding.mp3`, `reception.mp3`: your song per invite. The music button only appears when the file exists.
- `public/invitation-bg.jpg` (hero background), `public/og.jpg` (link preview image): optional artwork.

## Local development
```
npm install
npm run dev     # http://localhost:3000
npm test
npm run build
```
With no Supabase variables, RSVPs go to `.data/rsvps.json` (development only; production requires Supabase).

## New Supabase project
1. supabase.com -> New project (any name, e.g. `wedding-invite`; pick a region close to your guests).
2. SQL Editor -> New query -> paste `supabase/schema.sql` -> Run. (One `rsvps` table with an `event` column; RLS on, no policies.)
3. Project Settings -> API Keys: copy the **Project URL** and the **secret** key.
4. Locally: copy `.env.example` to `.env.local` and fill `SUPABASE_URL` and `SUPABASE_SECRET_KEY`. Never prefix these with `NEXT_PUBLIC_`.

View replies: Table Editor -> `rsvps`, or run the totals query at the bottom of `schema.sql`.

## New Vercel project
1. Put this folder in a new Git repo (`.env.local` is git-ignored) and push to GitHub.
2. vercel.com/new -> import the repo (framework: Next.js, defaults are fine).
3. Settings -> Environment Variables (Production): `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `NEXT_PUBLIC_SITE_URL` (your final URL).
4. Deploy. For a custom domain: Settings -> Domains, then update `NEXT_PUBLIC_SITE_URL` and redeploy.
5. Check `/sangeet` and `/reception`, submit a test RSVP of each, confirm the rows in Supabase, then delete them.

## Spam / security
Server-side validation, hidden honeypot field, best-effort per-IP rate limit (6 / 10 min; note that guests on one shared Wi-Fi at a venue share an IP), service key only on the server.
