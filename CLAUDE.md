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

### Data Fetching Pattern
- Sport/news pages use **Server Components** to fetch from Supabase at render time
- Interactive features (Navbar auth state, comments, modals) use `'use client'` Client Components
- All database queries are centralized in `lib/queries.ts` — add new queries there, don't query Supabase directly in page components

### News Categorization
News is categorized by `categoria` (sport slug: `futbol`, `basquet`, `voley`, `patin`, `padel`) and `subcategoria` for football sub-teams (`primera-reserva`, `femenino`, `inferiores`). Use `getNewsBySportSlug()` and `getNewsBySubcategory()` helpers from `lib/queries.ts`.

### Authentication & Authorization
- Supabase Auth with email/password, Google, and Facebook OAuth
- User roles are stored in `public.profiles` table (`role`: `user` | `admin`)
- Row Level Security (RLS) enforces access control at the DB level — admins can create/edit/delete news; only authenticated users can post comments
- Admin panel at `/admin` — check `role = 'admin'` in profile before rendering

### Database Schema
Defined in `web/supabase-setup.sql`. Key tables:
- `profiles` — extends `auth.users` with username, avatar, role
- `sports` — sport categories and sub-categories
- `news` — articles with `categoria`, `subcategoria`, `published`, `sport_id`, `author_id`
- `comments` — linked to `news` and `auth.users`
- Storage bucket `media` — public bucket for images/videos

### Image Configuration
Next.js is configured to allow remote images from `*.supabase.co`, `*.supabase.in`, `lh3.googleusercontent.com` (Google), and `graph.facebook.com` (Meta avatars).
