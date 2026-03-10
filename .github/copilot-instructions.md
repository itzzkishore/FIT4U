# FIT4U AI Coach - Copilot Instructions

## Project Overview
FIT4U is a Next.js 16 fitness AI coach application that provides personalized workout plans, nutrition advice, and motivation through an AI-powered chat interface. Users authenticate via Google OAuth, store fitness profiles in Supabase, and receive streaming AI responses from Google Gemini 1.5 Pro.

## Architecture & Data Flow
- **Frontend**: Next.js App Router with client components for chat interface
- **AI Integration**: Google Gemini 1.5 Pro via Vercel AI SDK with custom FIT4U Coach system prompt
- **Authentication**: NextAuth.js with Google provider and Supabase adapter
- **Database**: Supabase PostgreSQL with user profiles, workout plans, progress logs, and chat history
- **Styling**: Tailwind CSS v4 with custom theme system, Framer Motion animations, Lucide icons

## Key Components & Patterns

### Chat System (`src/app/api/chat/route.ts`)
- Uses `streamText()` from AI SDK for real-time responses
- Custom system prompt defines FIT4U Coach persona with fitness expertise rules
- Adapts workout recommendations based on user profile context (beginner/intermediate/advanced levels)
- Emphasizes safety, motivation, and structured markdown formatting

### Authentication Flow
- Google OAuth via NextAuth in `src/auth.ts`
- Supabase adapter stores user sessions
- `AuthProvider` wraps app with `SessionProvider`
- User profiles link to NextAuth users via foreign key

### UI Components
- **Chat Interface**: `useChat` hook manages messages, input, loading states
- **Sidebar Navigation**: Routes for chat, profile, workouts, progress, tips, settings
- **Theme System**: `next-themes` with system/dark/light modes
- **Animations**: Framer Motion for smooth transitions, auto-scroll chat
- **Input Handling**: Auto-resize textarea, Enter to submit, Shift+Enter for new lines

### Database Schema (`supabase/schema.sql`)
- `user_profiles`: Fitness details (age, weight, goals, equipment, injuries)
- `workout_plans`: JSONB storage of AI-generated plans
- `progress_logs`: Exercise completion tracking
- `chat_history`: Conversation persistence

## Development Workflows

### Environment Setup
```bash
# Install dependencies
npm install

# Copy and configure environment variables
cp .env.local.example .env.local
# Add: GOOGLE_GENERATIVE_AI_API_KEY, SUPABASE_URL/KEYS, GOOGLE_CLIENT_ID/SECRET, AUTH_SECRET
```

### Build & Run
```bash
npm run dev    # Development server with hot reload
npm run build  # Production build
npm run start  # Production server
npm run lint   # ESLint checking
```

### Database Management
- Schema migrations via `supabase/schema.sql`
- Use Supabase dashboard for data management
- NextAuth tables auto-created in `next_auth` schema

## Coding Conventions

### Component Structure
- Client components marked with `"use client"` directive
- Props interfaces defined inline or imported
- Motion components from Framer Motion for animations
- Lucide icons with consistent sizing (w-6 h-6)

### Styling Patterns
- `cn()` utility for conditional Tailwind classes
- CSS custom properties for theme colors (`--color-primary`, etc.)
- Gradient text: `bg-gradient-to-br from-primary to-accent text-transparent bg-clip-text`
- Backdrop blur effects: `bg-background/80 backdrop-blur-md`
- Rounded corners: `rounded-3xl` for modern look

### State Management
- React hooks for local component state
- `useChat` from AI SDK for conversation state
- `useTheme` from next-themes for theme switching
- Supabase client for database operations

### Error Handling
- API routes use try/catch with 500 status responses
- Loading states managed via `isLoading` from `useChat`
- Form validation with `input.trim()` checks

## AI Integration Guidelines

### System Prompt Rules
- Adapt to user's fitness level (beginner/intermediate/advanced)
- Prioritize safety and proper form
- Use structured markdown: **Exercise**: sets | reps | rest
- Include motivation and disclaimers
- Ask clarifying questions when profile context missing

### Response Formatting
- Workout plans: Day headers with exercise lists
- Clear instructions with notes for form/technique
- Motivational closing statements
- Readable markdown structure for frontend parsing

## File Organization
- `src/app/`: Next.js app router pages and API routes
- `src/components/`: Reusable UI components
- `src/lib/`: Utilities (Supabase client, class merging)
- `supabase/`: Database schema and migrations
- `public/`: Static assets

## Common Tasks
- **Add new chat features**: Extend system prompt in `route.ts`
- **New UI components**: Use existing patterns (motion, theme, icons)
- **Database changes**: Update `schema.sql` and run migrations
- **Styling**: Leverage Tailwind utilities and custom theme variables
- **Authentication**: Add routes to NextAuth config if needed

Focus on user safety, clear communication, and maintaining the premium fitness coach experience.</content>
<parameter name="filePath">c:\Vibe coding projects\fit4u-web\.github\copilot-instructions.md