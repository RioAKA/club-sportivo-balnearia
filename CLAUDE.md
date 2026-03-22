# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Club Sportivo Balnearia is a Spanish-language sports club website built with Next.js 15 + Supabase. It features news articles, multiple sports disciplines, authentication, comments, and an admin CMS panel.

## Development Commands

All commands run from the `web/` directory:

```bash
cd web
npm run dev      # Start dev server on port 3000
npm run build    # Production build
npm run lint     # ESLint with Next.js rules
```

Environment setup: copy `web/.env.local.example` to `web/.env.local` and fill in Supabase credentials:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Architecture

### Stack
- **Next.js 15** App Router with React 19
- **Supabase** for PostgreSQL database, authentication, and file storage
- **TypeScript** with strict mode; path alias `@/*` → `src/*`
- **CSS Modules** for scoped component styling

### Key Directories (`web/src/`)
- `app/` — Next.js App Router pages (file-based routing)
- `components/` — Shared UI components with co-located `.module.css` files
- `lib/` — Supabase client (`supabase.ts`), centralized DB queries (`queries.ts`), auth utilities (`auth.ts`)

### Route Structure
- `/` — Homepage (latest news)
- `/noticias` — All news listing
- `/noticias/[id]` — Article detail (Server Component, `revalidate = 60`)
- `/futbol`, `/basquet`, `/voley`, `/patin`, `/padel` — Sport pages
- `/futbol/primera-reserva`, `/futbol/femenino`, `/futbol/inferiores` — Football sub-team pages
- `/disciplinas/[slug]` — Dynamic standings page per discipline (Server Component, statically generated; reads from `src/data/estadisticas.json`). Valid slugs: `futbol`, `futbol-femenino`, `futbol-inferiores`, `basquet`, `voley`, `patin`, `padel`
- `/estadisticas` — Public statistics page (Server Component, statically generated; reads from `src/data/estadisticas.json`)
- `/contacto` — Contact page (Server Component, static; shows address, email, hours, social links, and mailto form)
- `/auth/login`, `/auth/register`, `/auth/callback` — Auth pages
- `/admin` — CMS panel (Client Component, admin-only)

### Data Fetching Pattern
- Sport/news pages use **Server Components** to fetch from Supabase at render time
- Interactive features (Navbar auth state, comments, modals) use `'use client'` Client Components
- All database queries are centralized in `lib/queries.ts` — add new queries there, don't query Supabase directly in page components
- **Exception:** `app/admin/page.tsx` queries Supabase directly (it is a full Client Component managing its own state)

### Queries in `lib/queries.ts`
- `getLatestNews(limit)` — latest published news across all sports (used by homepage)
- `getNewsBySportSlug(slug, limit)` — published news for a top-level sport slug
- `getNewsBySubcategory(slug, subcategory, limit)` — published news for a football sub-team
- `getNewsById(id)` — single published article with sport and author joined
- `getRecentNewsExcluding(excludeId, limit)` — recent news for the article sidebar

### Statistics Architecture

Statistics data is managed via **static JSON files in Git**, not Supabase. The workflow is: edit the JSON → commit → push → redeploy.

- **Data source:** `src/data/estadisticas.json` — top-level keys:
  - `disciplinas` — map of slug → categories → rows. Each category (e.g. `"Primera"`, `"Reserva"`, `"Sub 18"`) is an array of `TeamStat` objects with fields: `team_name`, `matches_played`, `wins`, `draws`, `losses`, `goals_for`, `goals_against`, `gd`, `points` (all pre-computed)
  - `player_stats` — global array of `PlayerStat` objects: `nombre`, `posicion`, `goles`, `tarjetas_amarillas`, `tarjetas_rojas`
- **Reader utility:** `lib/getStats.ts` — uses Node.js `fs.readFileSync` + `path.join(process.cwd(), ...)` to parse the JSON. Exports:
  - `getDisciplineStats(slug): CategoryStats | null` — returns all categories for a discipline slug, or `null` if not found
  - `getDisciplineStatsMap(): DisciplineStatsMap` — returns the full slug → categories map
  - `getPlayerStats(): PlayerStat[]` — returns the global player stats array
  - **Server-only** — never import from Client Components.
- **Types** (all in `lib/getStats.ts`): `TeamStat`, `PlayerStat`, `CategoryStats` (`Record<string, TeamStat[]>`), `DisciplineStatsMap` (`Record<string, CategoryStats>`)
- **Dynamic standings page:** `app/disciplinas/[slug]/page.tsx` — pure Server Component; calls `getDisciplineStats(slug)`, iterates categories with `Object.entries`, renders one `<StatsTable>` per category. Exports `generateMetadata` for SEO.
- **Legacy public page:** `app/estadisticas/page.tsx` — still exists; pure Server Component, statically generated at build time.
- The former `/admin/estadisticas` CMS panel has been deleted; there is no admin UI for stats.

### News Categorization
News is categorized by `categoria` (sport slug: `futbol`, `basquet`, `voley`, `patin`, `padel`) and `subcategoria` for football sub-teams (`primera-reserva`, `femenino`, `inferiores`). These are denormalized text columns — no JOIN required to filter by sport.

### Key Components
- `components/Navbar.tsx` — Client Component; handles auth state
- `components/NewsCard.tsx` — Shared news card used in listings
- `components/FutbolTabs.tsx` — Tabbed navigation for football sub-teams
- `components/Footer.tsx` — Site footer
- `components/SocialLink.tsx` — Client Component; renders a social icon link (WhatsApp, Email, Facebook, Instagram). Props: `platform`, `url`, `size` (`sm`|`md`|`lg`), `label`, `showLabel`. Styled via `SocialLink.module.css`.
- `components/StatsTable/StatsTable.tsx` — Server-compatible pure component; renders a standings table for one category. Props: `nombreCategoria: string`, `data: TeamStat[]`. Features: position badges (gold/silver/bronze), leader row highlight, colored DG (+green / -red), points in red. Styled via `StatsTable.module.css`. Horizontally scrollable on mobile.
- `app/noticias/[id]/CommentSection.tsx` — Client Component; comment list + post form (co-located)
- `app/noticias/[id]/ShareButtons.tsx` — Client Component; uses `useEffect` to read `window.location.href` (avoids SSR mismatch). Shares to Facebook, Twitter/X, and WhatsApp.
- `app/noticias/[id]/ArticleMedia.tsx` — Client Component; renders article image and/or video with lightbox support. Image click opens `NewsLightbox`. YouTube URLs render as `<iframe>`; other video URLs render as `<video>`. Includes an expand button for videos.
- `app/noticias/[id]/NewsLightbox.tsx` — Client Component; full-screen overlay for images, YouTube iframes, and videos. Closes on Escape key or backdrop click; locks body scroll while open.

### Sport & Sub-team Pages
All sport pages (`/futbol`, `/basquet`, `/voley`, `/patin`, `/padel`) and football sub-team pages (`/futbol/primera-reserva`, `/futbol/femenino`, `/futbol/inferiores`) share a single stylesheet: `app/sport.module.css`.

Each page includes an **Instagram CTA section** at the bottom (before the footer) using `<SocialLink platform="instagram" ...>`. The section uses classes `.instagramSection` and `.instagramTitle` defined in `sport.module.css`. Each page has its own hardcoded Instagram URL — to update one, edit the `url` prop of `SocialLink` in the corresponding page file.

Instagram URLs per discipline:
- `/futbol` → `@clubsportivobalnearia`
- `/futbol/primera-reserva` → `@clubsportivobalnearia`
- `/futbol/femenino` → `@femeninocsb`
- `/futbol/inferiores` → `@csbinferiores`
- `/basquet` → `@basquet.femenino.trico`
- `/voley` → `@voleytricobalnearia`
- `/patin` → `@patincsb`
- `/padel` → `@padel.club.sp`

### Article Page (`/noticias/[id]`)
- Server Component with `revalidate = 60` (ISR)
- Exports `generateMetadata` for SEO (uses `excerpt` or first 160 chars of content)
- Media rendering is delegated to `ArticleMedia.tsx` (Client Component): images are clickable to open a lightbox (`NewsLightbox.tsx`); YouTube URLs render as `<iframe>`, other video URLs as `<video>`, both with an expand button that opens the lightbox in full-screen

### Authentication & Authorization
- Supabase Auth with email/password, Google, and Facebook OAuth
- Callback handled at `/auth/callback` (route handler)
- User roles are stored in `public.profiles` table (`role`: `user` | `admin`)
- Row Level Security (RLS) enforces access control at the DB level — admins can create/edit/delete news; only authenticated users can post comments
- Admin panel at `/admin` — redirects to `/auth/login` if not authenticated; shows access-denied if not admin

### Database Schema
Defined in `web/supabase-setup.sql`. Key tables:
- `profiles` — extends `auth.users` with `username`, `avatar_url`, `role`
- `sports` — sport categories; `slug` and optional `subcategory` column
- `news` — articles with `title`, `excerpt`, `content`, `image_url`, `video_url`, `categoria`, `subcategoria`, `published`, `sport_id`, `author_id`
- `comments` — linked to `news` and `auth.users`
- `team_stats` — **no longer used by the app** (statistics migrated to `src/data/estadisticas.json`)
- `player_stats` — **no longer used by the app** (statistics migrated to `src/data/estadisticas.json`)
- Storage bucket `media` — public bucket for images (uploaded from admin panel)

### TypeScript Types (`lib/supabase.ts`)
- `Profile` — `{ id, username, avatar_url, role }`
- `Sport` — `{ id, name, slug, subcategory }`
- `News` — includes `excerpt`, `video_url`, `categoria`, `subcategoria`; optional joined `sport` and `author`
- `Comment` — includes optional joined `user`
- `TeamStat` / `PlayerStat` — legacy types kept in `supabase.ts` but no longer used; the canonical types are now in `lib/getStats.ts`

### Image Configuration
Next.js is configured to allow remote images from `*.supabase.co`, `*.supabase.in`, `lh3.googleusercontent.com` (Google), and `graph.facebook.com` (Meta avatars).

## Deployment (Vercel)

- `vercel.json` exists at the **repo root** (not inside `web/`)
- The Next.js app lives in `web/` — Vercel's **Root Directory** must be set to `web` in the dashboard (Settings → General → Root Directory)
- Current `vercel.json` sets `buildCommand: "next build"`, `installCommand: "npm install"`, `framework: "nextjs"`, `outputDirectory: ".next"`
- Do **not** add `"rootDirectory"` to `vercel.json` — it is configured via the Vercel dashboard instead

### Known Gaps (not yet implemented)
- No password recovery (forgot password flow)
- No comment moderation in admin panel
- No editable user profile page
- Video upload to storage not supported — only URL input
- Statistics (`estadisticas.json`) are not scoped by sport/season — a single global file shared across all disciplines
