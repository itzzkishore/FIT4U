<div align="center">

<img src="assets/banner.svg" alt="FIT4U — AI Personal Fitness Coach" width="100%">

<br><br>

<h1>🏋️ FIT4U — AI Personal Fitness Coach</h1>

<p>
  <strong>A full-stack, streaming AI personal fitness coach that delivers profile-aware coaching, generates structured weekly workout plans, and tracks training streaks on Neon PostgreSQL.</strong>
</p>

[![Live Demo](https://img.shields.io/badge/Live_Demo-fit4u--ai.vercel.app-C8F135?style=for-the-badge&labelColor=1A1F05&logo=vercel&logoColor=C8F135)](https://fit4u-ai.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-16.1-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)](https://tailwindcss.com/)
[![Neon PostgreSQL](https://img.shields.io/badge/Neon-PostgreSQL-00E599?style=for-the-badge&logo=postgresql&logoColor=black)](https://neon.tech/)
[![Groq](https://img.shields.io/badge/Groq-gpt--oss--120b-F55036?style=for-the-badge)](https://groq.com/)
[![Google Gemini](https://img.shields.io/badge/Gemini-2.5_Flash-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![License](https://img.shields.io/badge/License-MIT-C8F135?style=for-the-badge&labelColor=1A1F05)](./README.md#-contributing--license)

<p>
  <a href="https://fit4u-ai.vercel.app/"><strong>Live Demo</strong></a> •
  <a href="#-key-features">Features</a> •
  <a href="#-screenshots">Screenshots</a> •
  <a href="#-system-architecture">Architecture</a> •
  <a href="#-application-workflow">Workflow</a> •
  <a href="#-directory-structure">Structure</a> •
  <a href="#-quick-setup--deployment">Quick Start</a>
</p>

<br>

![FIT4U Coach Home](screenshots/01_coach_home.png)

</div>

---

## ✨ Key Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>⚡ Real-Time Streaming AI Coach</h3>
      Powered by <strong>Groq</strong> (<code>openai/gpt-oss-120b</code> with <code>reasoningEffort: "low"</code>) via the Vercel AI SDK <code>streamText()</code> API. Automatically injects your fitness profile (age, metrics, goals, equipment, injuries) and auto-titles new conversations with <code>openai/gpt-oss-20b</code>.
    </td>
    <td width="50%" valign="top">
      <h3>📋 Structured Workout Plans &amp; Extraction</h3>
      Generate full weekly schedules in one click or click <strong>Save as workout plan</strong> on any chat response. Both routes use schema-enforced <code>generateObject()</code> with <strong>Gemini 2.5 Flash</strong> and shared Zod validation.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>📈 Live Progress Analytics &amp; Streaks</h3>
      Check off exercises per day on <code>/workouts</code> and click <strong>Mark day complete</strong> to persist sessions to <code>progress_logs</code>. The <code>/progress</code> dashboard computes real streaks, session totals, and a 7-day <strong>Recharts</strong> bar chart.
    </td>
    <td width="50%" valign="top">
      <h3>🔐 Google OAuth + Neon PostgreSQL</h3>
      Authenticated with <strong>NextAuth v5</strong> (<code>@auth/pg-adapter</code>) and persistent database sessions on <strong>Neon serverless PostgreSQL</strong>. Every API route and Server Action verifies sessions and runs parameterized SQL (<code>$1, $2</code>).
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🧬 Guided Onboarding &amp; Hairline Settings</h3>
      4-step onboarding wizard with progress bar, validation, and injury/equipment capture — synced with a Linear-style two-column <code>/settings</code> editor using canonical capitalized Zod enums.
    </td>
    <td width="50%" valign="top">
      <h3>🎨 Editorial Athletic UI (Light &amp; Dark)</h3>
      High-contrast neutral canvas, crisp hairline borders, <strong>Outfit</strong> + <strong>Inter</strong> typography (<code>tabular-nums</code>), single <strong>Signal Lime (<code>#C8F135</code>)</strong> accent, animated shimmer loaders, and full mobile bottom navigation.
    </td>
  </tr>
</table>

---

## 📸 Screenshots

<table>
  <tr>
    <td width="50%" align="center">
      <img src="screenshots/01_coach_home.png" alt="FIT4U Coach Home UI" width="100%">
      <br><sub><strong>Coach Home (<code>/</code>)</strong> — Editorial Athletic dark theme with Signal Lime accent &amp; quick prompts</sub>
    </td>
    <td width="50%" align="center">
      <img src="screenshots/02_tips_playbook.png" alt="FIT4U Training Tips Playbook" width="100%">
      <br><sub><strong>Training Playbook (<code>/tips</code>)</strong> — Clean hairline 6-card evidence-based guide</sub>
    </td>
  </tr>
</table>

<details>
<summary><strong>View Onboarding Wizard screenshot</strong></summary>
<br>
<p align="center">
  <img src="screenshots/03_onboarding.png" alt="FIT4U Onboarding Wizard" width="85%">
  <br><sub><strong>Onboarding (<code>/onboarding</code>)</strong> — Step progress bar &amp; hydration-safe multi-step form</sub>
</p>
</details>

---

## 🏛️ System Architecture

```mermaid
flowchart TB
    classDef ui fill:#161614,stroke:#C8F135,stroke-width:2px,color:#F5F5F2
    classDef api fill:#1C1C19,stroke:#3178C6,stroke-width:2px,color:#F5F5F2
    classDef ai fill:#191B12,stroke:#F55036,stroke-width:2px,color:#F5F5F2
    classDef db fill:#0D1F18,stroke:#00E599,stroke-width:2px,color:#F5F5F2

    subgraph Client["🌐 Next.js 16 App Router (Client UI)"]
        direction TB
        CHATUI["/ &amp; /chat/[id]<br/>useChat + ReactMarkdown + Shimmer"]:::ui
        WORKUI["/workouts<br/>Day Tabs, Checklists, Warmup/Cooldown"]:::ui
        PROGUI["/progress<br/>Recharts 7-Day Chart &amp; Streak KPIs"]:::ui
        PROFUI["/onboarding · /settings · /tips<br/>Zod-Validated Forms"]:::ui
    end

    subgraph Server["⚙️ Server Layer (Node.js Runtime)"]
        direction TB
        MW["middleware.ts<br/>Cookie Route Guard"]:::api
        AUTH["NextAuth v5 + Google OAuth<br/>@auth/pg-adapter"]:::api
        ACTIONS["Server Actions<br/>profile · chat · workout"]:::api
        CHATAPI["POST /api/chat<br/>streamText()"]:::api
        WORKAPI["POST /api/workout<br/>POST /api/extract-workout"]:::api
    end

    subgraph AI["🤖 AI Providers (Vercel AI SDK)"]
        direction TB
        GROQ["Groq<br/>openai/gpt-oss-120b (chat)<br/>openai/gpt-oss-20b (titles)"]:::ai
        GEMINI["Google Gemini<br/>gemini-2.5-flash<br/>generateObject()"]:::ai
    end

    subgraph Data["🐘 Neon PostgreSQL"]
        direction TB
        POOL["pg Pool (src/lib/db.ts)<br/>Pooled DATABASE_URL"]:::db
        TABLES[("users · accounts · sessions<br/>user_profiles · workout_plans<br/>progress_logs · chats")]:::db
        POOL --> TABLES
    end

    Client --> MW
    CHATUI --> CHATAPI
    CHATUI --> WORKAPI
    WORKUI --> ACTIONS
    PROGUI --> ACTIONS
    PROFUI --> ACTIONS
    CHATAPI --> GROQ
    WORKAPI --> GEMINI
    CHATAPI --> POOL
    WORKAPI --> POOL
    ACTIONS --> POOL
    AUTH --> POOL
```

---

## 🔄 Application Workflow

1. **Authenticate:** User signs in with **Google OAuth** via NextAuth v5 (`@auth/pg-adapter` persists user, account, and session in Neon PostgreSQL).
2. **Onboard:** New users complete the 4-step wizard (`/onboarding`) capturing name, age, gender, height, weight, experience level (`Beginner` / `Intermediate` / `Advanced`), goals, weekly days, equipment, and injuries.
3. **Coach Chat (Streaming):** Prompts sent from `/` or `/chat/[id]` hit `POST /api/chat`, which validates input with Zod, injects the user's profile context, streams markdown responses from Groq (`openai/gpt-oss-120b`, `reasoningEffort: "low"`), generates a concise title once (`openai/gpt-oss-20b`), and saves the full history to `chats`.
4. **Build or Extract Workout Plan:**
   - Click **Auto-generate weekly plan** → `POST /api/workout` (Gemini 2.5 Flash `generateObject()`) builds a tailored schedule saved to `workout_plans`.
   - Or click **Save as workout plan** below any workout chat reply → `POST /api/extract-workout` (Gemini 2.5 Flash `generateObject()`) extracts valid structured JSON matching `WorkoutPlanSchema`.
5. **Train & Log Sessions:** On `/workouts`, switch across Day tabs, review Warmup/Cooldown strips, check off exercises, and click **Mark day complete** to insert into `progress_logs`.
6. **Track Progress:** `/progress` aggregates real database logs to compute total sessions, active streak, total exercises completed, and a 7-day Recharts bar chart.

---

## 📁 Directory Structure

<details>
<summary><strong>Click to expand project file tree</strong></summary>

```text
fit4u-web/
├── assets/
│   └── banner.svg                       # Custom Editorial Athletic SVG banner
├── neon/
│   └── schema.sql                       # Canonical PostgreSQL schema (8 tables + indexes)
├── screenshots/                         # Desktop UI captures for documentation
├── scripts/
│   ├── apply-schema.js                  # Runs neon/schema.sql over direct DATABASE_URL_UNPOOLED
│   └── smoke-test-db.js                 # End-to-end CRUD + cascade smoke test
├── check-db.js                          # Verifies all expected tables exist in Neon
├── neon.ts                              # Neon CLI branch & service config
├── next.config.ts                       # Remote image pattern for Google avatars
├── eslint.config.mjs                    # ESLint 9 Next.js config
├── .env.example                         # Required environment variables template
└── src/
    ├── auth.ts                          # NextAuth v5 + Google OAuth + @auth/pg-adapter
    ├── middleware.ts                    # Edge cookie guard for protected routes
    ├── lib/
    │   ├── db.ts                        # Singleton pg Pool (pooled DATABASE_URL)
    │   ├── env.ts                       # Required server env helper
    │   ├── schemas.ts                   # Shared Zod validation schemas & enum normalizers
    │   └── utils.ts                     # Tailwind cn() helper
    ├── components/
    │   ├── auth-provider.tsx            # SessionProvider wrapper
    │   ├── theme-provider.tsx           # next-themes light/dark mode provider
    │   ├── layout-wrapper.tsx           # Responsive shell (Sidebar + MobileNav)
    │   ├── sidebar.tsx                  # Collapsible sidebar, chat history, theme toggle
    │   ├── mobile-nav.tsx               # Mobile bottom tab bar + history drawer
    │   ├── chat-area.tsx                # Markdown streaming prose, tables & shimmer loader
    │   └── bottom-input.tsx             # Auto-growing chat composer
    └── app/
        ├── globals.css                  # Editorial Athletic tokens (@theme inline) & shimmer
        ├── layout.tsx                   # Inter + Outfit Google Fonts & root providers
        ├── page.tsx                     # New coaching chat (/)
        ├── chat/[id]/page.tsx           # Persistent chat session (/chat/[id])
        ├── onboarding/page.tsx          # 4-step profile onboarding wizard
        ├── workouts/page.tsx            # Day tabs, warmup/cooldown, exercise checklist & log
        ├── progress/page.tsx            # KPIs, streak calculation & Recharts 7-day bar chart
        ├── settings/page.tsx            # Linear-style hairline profile editor
        ├── tips/page.tsx                # 6-card evidence-based training playbook
        ├── actions/
        │   ├── chat.ts                  # Owner-scoped chat CRUD Server Actions
        │   ├── profile.ts               # Profile read/upsert Server Actions
        │   └── workout.ts               # Plan fetch & progress_logs Server Actions
        └── api/
            ├── auth/[...nextauth]/route.ts
            ├── chat/route.ts            # Streaming Groq coaching endpoint
            ├── workout/route.ts         # Gemini structured workout generation
            └── extract-workout/route.ts # Gemini structured plan extraction
```

</details>

---

## 🗄️ Database Schema (Neon PostgreSQL)

All 8 tables are created idempotently by [`neon/schema.sql`](./neon/schema.sql):

| Table | Purpose |
| :--- | :--- |
| `users`, `accounts`, `sessions`, `verification_token` | Managed by `@auth/pg-adapter` for Google OAuth and DB sessions |
| `user_profiles` | Stores user name, age, gender, height, weight, level, goals, equipment & injuries |
| `workout_plans` | Stores validated structured workout plans (`JSONB`) |
| `progress_logs` | Tracks completed workout days & checked exercises with timestamps |
| `chats` | Persists chat threads, AI-generated titles, and message arrays (`JSONB`) |

---

## 🚀 Quick Setup & Deployment

### 1. Clone & Install
```bash
git clone https://github.com/itzzkishore/FIT4U---AI-Personal-Fitness-Coach.git
cd FIT4U---AI-Personal-Fitness-Coach
npm install
```

### 2. Provision Neon PostgreSQL & Apply Schema
1. Create a free project at [Neon](https://neon.tech) and copy your pooled `DATABASE_URL` and direct `DATABASE_URL_UNPOOLED`.
2. Copy `.env.example` to `.env.local` and fill in:
   ```env
   GROQ_API_KEY=your_groq_api_key
   GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_api_key
   DATABASE_URL=postgresql://...pooler...neon.tech/neondb?sslmode=require
   DATABASE_URL_UNPOOLED=postgresql://...neon.tech/neondb?sslmode=require
   NEXTAUTH_URL=http://localhost:3000
   AUTH_SECRET=your_random_base64_secret
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   ```
3. Apply the schema and verify tables:
   ```bash
   node scripts/apply-schema.js
   node check-db.js
   ```

### 3. Run Locally
```bash
npm run dev
```
Open `http://localhost:3000` in your browser.

### 4. Deploy to Vercel
1. Import this repository in [Vercel](https://vercel.com).
2. Add the 7 runtime environment variables (`GROQ_API_KEY`, `GOOGLE_GENERATIVE_AI_API_KEY`, `DATABASE_URL`, `NEXTAUTH_URL`, `AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`).
   - Set `NEXTAUTH_URL` to your production URL (`https://<your-app>.vercel.app`).
3. Add `https://<your-app>.vercel.app/api/auth/callback/google` to **Google Cloud Console → OAuth 2.0 Client ID → Authorized redirect URIs**.

> [!TIP]
> Verify type safety, lint rules, and production build locally anytime with:
> `npx tsc --noEmit && npm run lint && npm run build`

---

## 🛠️ Tech Stack

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-16.1-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)
![Neon PostgreSQL](https://img.shields.io/badge/Neon-PostgreSQL-00E599?style=for-the-badge&logo=postgresql&logoColor=black)
![NextAuth](https://img.shields.io/badge/NextAuth-v5-111111?style=for-the-badge&logo=auth0&logoColor=white)
![Groq](https://img.shields.io/badge/Groq-openai%2Fgpt--oss--120b-F55036?style=for-the-badge)
![Google Gemini](https://img.shields.io/badge/Gemini-2.5_Flash-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-Validation-3E67B1?style=for-the-badge&logo=zod&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-Analytics-22B5BF?style=for-the-badge)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

</div>

---

## 🤝 Contributing & License

Contributions, bug reports, and feature suggestions are welcome — feel free to open an issue or pull request.

Built by **Kishorekumar S** ([itzzkishore](https://github.com/itzzkishore)) • Distributed under the **MIT License**.
