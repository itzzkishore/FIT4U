# FIT4U AI Coach — Developer Instructions

## Project Overview
FIT4U is a Next.js 16 (App Router) personal fitness web application featuring Google OAuth via NextAuth v5, Neon PostgreSQL persistence (`pg` + `@auth/pg-adapter`), streaming AI coaching chat, structured workout plan generation, and progress tracking.

## Architecture & Key Paths
- **AI Providers:**
  - Chat streaming, titles, and plan extraction: **Groq** (`@ai-sdk/groq`, `openai/gpt-oss-120b` / `openai/gpt-oss-20b`)
  - Structured workout generation: **Google Gemini** (`@ai-sdk/google`, `gemini-2.5-flash`)
- **Database (`neon/schema.sql` & `src/lib/db.ts`):**
  - Auth.js tables (`users`, `accounts`, `sessions`, `verification_token`) managed by `@auth/pg-adapter`
  - App tables: `user_profiles`, `workout_plans`, `progress_logs`, `chats`
  - All DB queries run server-side using parameterized SQL via `query()` from `src/lib/db.ts` after verifying `await auth()`.
- **Validation (`src/lib/schemas.ts`):**
  - Shared Zod schemas for profile, workouts, chat requests, renames, and progress logs.
  - Canonical capitalized enums: `Beginner | Intermediate | Advanced`, `Male | Female | Other`.
- **UI System (`src/app/globals.css`):**
  - Editorial Athletic theme: calm warm off-white light (`#F7F7F5`) and charcoal dark (`#0E0E0D`) with hairline borders and single **Signal Lime (`#C8F135`)** accent.
  - Fonts: `Outfit` (`--font-heading`) and `Inter` (`--font-inter`, `tabular-nums` for metrics).

## Rules
- Never expose `DATABASE_URL` or run database queries inside client components.
- Always use parameterized SQL (`$1`, `$2`, ...) — never interpolate user values into query strings.
- Always validate API routes and Server Actions with Zod schemas from `src/lib/schemas.ts`.
- Never return raw database error objects or stack traces to clients.
- Use `next/image` for remote avatars (`lh3.googleusercontent.com` is allowed in `next.config.ts`).
