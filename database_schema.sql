-- FIT4U Database Initialization Script
-- Run this in the Supabase SQL Editor to clean and recreate tables.
-- THIS WILL WIPE EXISTING DATA.

-- 1. DROP EVERYTHING cleanly to avoid constraint errors
DROP TABLE IF EXISTS public.progress_logs CASCADE;
DROP TABLE IF EXISTS public.workout_plans CASCADE;
DROP TABLE IF EXISTS public.user_profiles CASCADE;

DROP TABLE IF EXISTS next_auth.accounts CASCADE;
DROP TABLE IF EXISTS next_auth.sessions CASCADE;
DROP TABLE IF EXISTS next_auth.users CASCADE;
DROP TABLE IF EXISTS next_auth.verification_tokens CASCADE;

-- 2. Create the dedicated schema for NextAuth
CREATE SCHEMA IF NOT EXISTS next_auth;

-- 3. NextAuth Schema Tables (Strict Supabase Adapter Format)
CREATE TABLE next_auth.users (
  id uuid not null default gen_random_uuid(),
  name text,
  email text unique, -- EXACT FIX: Email must be unique for OAuth
  "emailVerified" timestamp with time zone,
  image text,
  primary key (id)
);

CREATE TABLE next_auth.accounts (
  id uuid not null default gen_random_uuid(),
  type text not null,
  provider text not null,
  "providerAccountId" text not null,
  refresh_token text,
  access_token text,
  expires_at bigint,
  token_type text,
  scope text,
  id_token text,
  session_state text,
  oauth_token_secret text,
  oauth_token text,
  "userId" uuid not null references next_auth.users(id) on delete cascade,
  primary key (id),
  unique(provider, "providerAccountId")
);

CREATE TABLE next_auth.sessions (
  id uuid not null default gen_random_uuid(),
  expires timestamp with time zone not null,
  "sessionToken" text not null unique,
  "userId" uuid not null references next_auth.users(id) on delete cascade,
  primary key (id)
);

CREATE TABLE next_auth.verification_tokens (
  identifier text,
  token text,
  expires timestamp with time zone not null,
  primary key (identifier, token)
);

-- Grant privileges to the service_role for NextAuth adapter compatibility
GRANT USAGE ON SCHEMA next_auth TO service_role;
GRANT ALL ON ALL TABLES IN SCHEMA next_auth TO service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA next_auth TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA next_auth TO service_role;

-- 4. FIT4U Custom Application Tables (In the public schema)
CREATE TABLE public.user_profiles (
  id uuid not null default gen_random_uuid(),
  user_id uuid not null unique references next_auth.users(id) on delete cascade,
  age integer,
  gender text,
  height text,
  weight text,
  fitness_level text,
  goals jsonb,
  workout_days integer,
  workout_duration integer,
  workout_location text,
  available_equipment jsonb,
  injuries text,
  medical_conditions text,
  created_at timestamp with time zone default now(),
  primary key (id)
);

CREATE TABLE public.workout_plans (
  id uuid not null default gen_random_uuid(),
  user_id uuid not null references next_auth.users(id) on delete cascade,
  plan_content jsonb not null,
  created_at timestamp with time zone default now(),
  primary key (id)
);

CREATE TABLE public.progress_logs (
    id uuid not null default gen_random_uuid(),
    user_id uuid not null references next_auth.users(id) on delete cascade,
    workout_plan_id uuid references public.workout_plans(id) on delete cascade,
    completed_exercises jsonb,
    log_date timestamp with time zone default now(),
    primary key (id)
);

-- Note: We are running with RLS (Row Level Security) completely disabled right now
-- to speed up MVP development, since our API routes are fully server-side validated anyway.
