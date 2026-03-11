-- FIT4U Database Initialization Script
-- Run this in the Supabase SQL Editor to create the required tables for NextAuth and the FIT4U app.

-- 1. Create the dedicated schema for NextAuth
CREATE SCHEMA IF NOT EXISTS next_auth;

-- 2. NextAuth Schema Tables
CREATE TABLE IF NOT EXISTS next_auth.users (
  id uuid not null default gen_random_uuid(),
  name text,
  email text,
  "emailVerified" timestamp with time zone,
  image text,
  primary key (id)
);

CREATE TABLE IF NOT EXISTS next_auth.accounts (
  id uuid not null default gen_random_uuid(),
  "userId" uuid not null references next_auth.users(id) on delete cascade,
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
  primary key (id)
);

CREATE TABLE IF NOT EXISTS next_auth.sessions (
  id uuid not null default gen_random_uuid(),
  "sessionToken" text not null unique,
  "userId" uuid not null references next_auth.users(id) on delete cascade,
  expires timestamp with time zone not null,
  primary key (id)
);

CREATE TABLE IF NOT EXISTS next_auth.verification_tokens (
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

-- 3. FIT4U Custom Application Tables (In the public schema)
CREATE TABLE IF NOT EXISTS public.user_profiles (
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

CREATE TABLE IF NOT EXISTS public.workout_plans (
  id uuid not null default gen_random_uuid(),
  user_id uuid not null references next_auth.users(id) on delete cascade,
  plan_content jsonb not null,
  created_at timestamp with time zone default now(),
  primary key (id)
);

CREATE TABLE IF NOT EXISTS public.progress_logs (
    id uuid not null default gen_random_uuid(),
    user_id uuid not null references next_auth.users(id) on delete cascade,
    workout_plan_id uuid references public.workout_plans(id) on delete cascade,
    completed_exercises jsonb,
    log_date timestamp with time zone default now(),
    primary key (id)
);

-- Note: We are running with RLS (Row Level Security) completely disabled right now
-- to speed up MVP development, since our API routes are fully server-side validated anyway.
