# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Marketing + lead-capture site for a fictional Melbourne building studio, "Tallow & Stone"
(`src/lib/site.ts` → `BRAND`). Next.js 16 App Router, React 19, Tailwind CSS v4, Drizzle ORM
over Postgres. `package.json` is still named `nextjs-postgresql-template` — ignore that name.

The site is more than brochure pages: it ships three interactive systems (a cost estimator, a
site-visit booking calendar, and a rules-based chat receptionist) plus `/desk`, a read-only
"show the internals" dashboard of the enquiry pipeline.

## Commands

```bash
npm install
npm run dev        # next dev
npm run build
npm run start
npm run lint       # eslint .
npm run typecheck  # tsc --noEmit
```

`node_modules` is not checked in and there is no `.gitignore` — if you add one, exclude
`node_modules/`, `.next/`, `.env*`.

There is no test runner, no test files, and no CI config. Verification is `npm run typecheck`
plus `npm run lint`.

### Database

Postgres is **optional**. Schema is pushed, not migrated — there is no `migrations/` directory
and no drizzle script in `package.json`:

```bash
npx drizzle-kit push    # applies src/db/schema.ts
```

Two separate sources of connection string, which is easy to trip over:

- **Runtime** reads `process.env.DATABASE_URL` (`src/db/index.ts`).
- **drizzle-kit** reads the hard-coded URL in `drizzle.config.json`
  (`postgresql://postgres:postgres@127.0.0.1:5432/app_db`).

Health check: `GET /api/health` returns `{ mode: "memory" | "postgres" }`.

## Architecture

### Dual-mode persistence — the central constraint

Every data path has two implementations, selected by `hasDatabase` (i.e. whether `DATABASE_URL`
is set). `src/lib/data.ts` is the **only** place that branch is allowed to live:

- With a DB: Drizzle queries against `src/db/schema.ts`, wrapped in `try/catch` that returns an
  empty/neutral value rather than throwing, so pages still render when Postgres is down.
- Without a DB: an in-process store on `globalThis.__tallowMemoryStore`
  (`src/lib/memory-store.ts`) holding projects, enquiries, events, bookings and comms. It is
  seeded from `PROJECT_SEED` plus hand-written demo enquiries, and resets on server restart.

**When adding a data operation, implement both branches in `src/lib/data.ts`.** Pages, API
routes and components must never import `db` or `hasDatabase` directly — only `@/lib/data`.
The memory row types (`MemoryEnquiry`, `MemoryBooking`, …) mirror the Drizzle row types by hand,
so a schema column change needs a matching edit in `memory-store.ts`.

With a DB, `ensureSeed()` (`src/db/seed.ts`) lazily inserts the project and demo-enquiry seed on
first read, guarded by a module-level promise and a row count, so it is idempotent per process.

### Content lives in `src/lib/site.ts`

Brand details, nav, stats, service areas, `SERVICES`, `PROCESS`, `REVIEWS`, `TEAM`, `FAQS`,
`CREDENTIALS`, `AWARDS`, `TIMELINE_EXAMPLE` and `DESK_PIPELINE` are all exported constants.
Marketing copy changes belong here, not in JSX. All imagery is remote Pexels URLs built by the
`px(id, width)` helper — there is no `public/` directory and no `next/image` usage.

Project case studies are the exception: they live in the DB (`projects` table) with
`PROJECT_SEED` in `src/db/seed.ts` as the source of truth for both modes.

### Estimate engine — `src/lib/estimate.ts`

Pure, deterministic, no I/O, and deliberately **shared by client and server**: `CostPlanner`
and `MiniRange` call `computeEstimate()` in the browser for instant feedback, while
`/api/estimate` and `/api/enquiry` recompute it server-side. Keep it free of server-only
imports.

Pricing model: `baseLow/baseHigh` per `ProjectType` × size factor × finish factor × product of
the four `CONSTRAINTS` factors (access, structure, heritage, occupied), rounded to $1k.
Confidence is `44 + 6 × answered`, capped at 94, with a bonus for a `SUBURB_BOOST` suburb.
`leadScore()` grades enquiries `hot` / `warm` / `nurture`; `/desk` and enquiry routing
(`Priya Raman` vs `Jess Navarro` in `data.ts`) depend on those thresholds.

### Chat receptionist — `src/lib/receptionist.ts`

A hand-written intent classifier, **not an LLM**. `KB` holds keyword bags per intent scored by
`hit()`; regex extractors fill `ChatSlots` (name, email, phone, suburb, type, timing, budget)
across turns. `/api/chat` is stateless — the client (`ChatDock`) owns conversation state, keeps
it in `sessionStorage` under `ts-chat`, and posts `slots` + `turns` back each message. Replies
carry `chips` (suggested follow-ups), optional `cards`, an inline `estimate`, and WhatsApp /
email / phone `handoff` links. Chat turns are logged only when a DB is present (`logChat` is a
no-op in memory mode).

### Booking availability — `src/lib/availability.ts`

Slots are generated, not stored: fixed Tue/Thu/Sat times over a rolling 4 weeks, with a 36-hour
lead time. `/api/availability` subtracts confirmed `bookings.slotIso` values; `/api/booking`
re-checks `slotTaken()` and returns `409` on a race.

### Routes

| Path | Notes |
| --- | --- |
| `/` | Home; long scroll, pulls projects via `getProjects()` |
| `/work`, `/work/[slug]` | Case studies from the `projects` table; `generateMetadata` per slug |
| `/services` | Static, driven by `SERVICES` |
| `/estimate` | Cost planner; prefills from search params (`type`, `size`, `finish`, `suburb`, `timing`) |
| `/book` | Booking calendar |
| `/desk` | Enquiry pipeline dashboard (`getEnquiries`, `getDeskStats`, `getRecentEvents`, `getComms`) |

API routes are all `runtime = "nodejs"`: `/api/estimate`, `/api/enquiry`, `/api/chat`,
`/api/availability`, `/api/booking`, `/api/health`. They return JSON errors with human,
in-voice messages (e.g. "Call the studio and we'll do it by hand") — match that tone.

Most pages set `export const dynamic = "force-dynamic"` because they read the DB or memory store
at request time. Keep that when adding a page that touches `@/lib/data`.

`/api/enquiry` is the write path used by both the cost planner and chat handoff: it creates the
enquiry, emits `enquiryEvents` (received → acknowledged → scored → range issued), writes a
`commsLog` row, and returns reference + grade + comparables.

### UI conventions

- Server Components by default. `"use client"` only where there is state: `Nav`, `ChatDock`,
  `CostPlanner`, `BookingForm`, `MiniRange`, `Work`, `Accordions`, `ProcessScroll`,
  `StudioTimeline`, `motion`.
- `src/components/ui.tsx` holds the server-safe primitives — `Shell` (page gutter + max width),
  `Section`, `Eyebrow`, `Btn` (Link), `BtnAction` (button), `Rule`, `Tag`. Use these instead of
  re-rolling padding and button styles.
- `src/components/motion.tsx` holds the animation primitives — `Reveal` (IntersectionObserver
  entrance, `delay` in ms, `variant` `up`/`mask`/`img`), `Counter`, `Parallax`,
  `useScrollProgress`, `ScrollProgressBar`. All are hand-rolled; there is no animation library.
- Tailwind v4 is configured entirely in `src/app/globals.css` via `@theme` — there is no
  `tailwind.config`. Colour tokens: `ink`, `ink-soft`, `ink-line`, `ink-mute`, `paper`,
  `paper-2`, `paper-3`, `clay`, `clay-soft`, `sand`, `moss`. Fonts load from Google Fonts in
  `layout.tsx` (Fraunces display, Inter sans, JetBrains Mono).
- Custom utility classes in `globals.css` carry the visual identity and are used heavily:
  `u-eyebrow`, `u-display-xl/lg/md`, `u-lede`, `u-italic`, `rv*` (reveal states), `grain`,
  `hairline`, `btn-sweep`, `link-underline`, `marquee`, `acc-body`, `no-scrollbar`,
  `vertical-text`, `grid-paper`.
- Dark sections are `bg-ink text-paper`; page heroes follow that pattern with `pt-36 md:pt-48`.

### Voice

Copy is Australian English, first-person-plural, specific and anti-salesy — real numbers, named
trade-offs, admitted limits ("we don't do commercial fitouts"). Prices in `en-AU` format via
`money()`. New copy, error strings and chat replies should sound like the existing text.

## Imports

`@/*` maps to `./src/*`. Within `src/lib`, files import each other relatively (`./estimate`);
everything else uses the alias.
