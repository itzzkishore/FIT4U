# FIT4U — AI Personal Training Coach

A clean, modern personal fitness web app built with **Next.js 16 (App Router)**, **Neon PostgreSQL**, **NextAuth v5**, and the **Vercel AI SDK**.

## Features

- **AI Coaching Chat (`/`, `/chat/[id]`):** Streaming responses powered by Groq (`openai/gpt-oss-120b` with `openai/gpt-oss-20b` for titles) tailored to your profile, equipment, goals, and injuries, with persistent history.
- **Structured Workout Plans (`/workouts`):** Generate weekly plans via Google Gemini (`gemini-2.5-flash`) or extract plans directly from chat messages. Includes warmup, exercises (`tabular-nums` sets/reps/rest), cooldown, inline completion checks, and one-click session logging.
- **Progress Analytics (`/progress`):** Tracks logged sessions, current streak, total completed exercises, and a 7-day `recharts` activity bar chart backed by `progress_logs`.
- **Onboarding & Settings (`/onboarding`, `/settings`):** Multi-step onboarding flow and hairline-row profile editor with shared Zod validation.
- **Training Playbook (`/tips`):** Concise evidence-based nutrition, recovery, and conditioning guidance.
- **Editorial Athletic UI:** Calm warm-neutral light / charcoal dark themes with a single **Signal Lime (`#C8F135`)** accent.

## Tech Stack

- **Framework:** Next.js 16.1.6 (App Router) · React 19 · TypeScript
- **Styling:** Tailwind CSS v4 · `Outfit` + `Inter` (`next/font/google`) · Lucide Icons · Recharts
- **Auth:** NextAuth v5 beta (Google OAuth + `@auth/pg-adapter`)
- **Database:** Neon PostgreSQL (`pg` pool via `src/lib/db.ts`, parameterized SQL)
- **AI:** Vercel AI SDK (`@ai-sdk/groq` for chat/titles/extraction, `@ai-sdk/google` for structured workout generation)

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```
   *(On Windows PowerShell if script execution is restricted, use `npm.cmd install`.)*

2. **Create a Neon PostgreSQL database:**
   - Sign in at [neon.tech](https://neon.tech) and create a project.
   - Open the **SQL Editor** and run [neon/schema.sql](neon/schema.sql).
   - Copy your pooled connection string (`postgresql://...?sslmode=require`).

3. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your credentials:
   - `GROQ_API_KEY`
   - `GOOGLE_GENERATIVE_AI_API_KEY`
   - `DATABASE_URL` (your Neon connection string)
   - `NEXTAUTH_URL` (`http://localhost:3000` locally)
   - `AUTH_SECRET`
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`

4. **Verify database tables (optional):**
   ```bash
   node check-db.js
   ```

5. **Start the dev server:**
   ```bash
   npm run dev
   ```

## Scripts

```bash
npm run dev      # Start local development server
npm run build    # Production build
npm run start    # Run production server
npm run lint     # ESLint check
npx tsc --noEmit # TypeScript type check
```

## Deploying to Vercel

1. Push the repository to GitHub and import it into Vercel.
2. Add all environment variables from [.env.example](.env.example) in **Project Settings → Environment Variables**.
   - Set `NEXTAUTH_URL` to your production Vercel URL (`https://<your-app>.vercel.app`).
3. In Google Cloud Console → OAuth 2.0 Client IDs, add Authorized Redirect URI:
   ```
   https://<your-app>.vercel.app/api/auth/callback/google
   ```
4. Deploy!
