# Window of the World

Interactive 3D Natural Science, Wildlife, Geography, and Cosmos Atlas built with **Next.js 16**, **React 19**, **Three.js**, **Supabase**, and **Redux Toolkit**.

## Prerequisites

- Node.js `>=22.13.0`

## Quick Start

```bash
npm install
cp .env.example .env.local
# Fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
# (and optional DATABASE_URL for Drizzle seeding & server-side bookmarks/notes)
npm run dev
```

## Architecture

- **Frontend:** Next.js App Router (`app/[locale]/`) with English (`en`) and Indonesian (`id`) localization and interactive 3D scenes powered by Three.js & GSAP.
- **State Management:** Redux Toolkit (`app/store/`) with typed hooks (`useAppDispatch`, `useAppSelector`) and four slices:
  - `hub` — World Hub search, category filter, and directory modal state.
  - `study` — Bookmarks, study notes, and per-realm sidebar preferences (syncing with `/api/bookmarks`, `/api/notes`, and `localStorage`).
  - `preferences` — Explorer / Student / Teacher learning level across Geography Atlas and Specimen Lessons.
  - `seeds` — 3D Seeds & Crop Science atlas viewer, annotations, and practice mode state.
- **Database:** Supabase PostgreSQL (`db/`) with Drizzle schema (`db/schema.ts`), Row Level Security enabled on all `public` tables, and automatic read queries via `@supabase/supabase-js` (`db/supabase.ts`) or direct Postgres (`DATABASE_URL`).

## Learning Content

- **Specimen lessons:** Three-level lessons (Explorer, Student, Teacher) with quizzes in English and Indonesian live in `db/lessons/`, seeded into `specimen_lessons`, and served via `/api/lessons`.
- **Geography atlas:** Interactive 3D globe at `/[locale]/atlas` backed by `atlas_regions` and `atlas_countries` (`db/atlas/`), with country facts from `world-countries` and borders from `world-atlas`.
- **Animals of the World:** Species guide at `/[locale]/animals` backed by `atlas_animals` (`db/animals/`).

## Useful Commands

- `npm run dev` — Start the Next.js development server
- `npm run build` — Build for production
- `npm test` — Build and run automated tests (`tests/*.test.mjs`)
- `npm run lint` — Run ESLint
- `npm run db:push` / `npm run db:seed` — Push Drizzle schema and seed catalog tables into Postgres
