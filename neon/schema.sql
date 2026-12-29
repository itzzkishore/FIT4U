-- FIT4U Canonical Database Schema (Neon / Standard PostgreSQL)
-- Safe to run on a fresh or existing Neon database (idempotent).

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==========================================
-- 1. AUTH.JS (@auth/pg-adapter) TABLES
-- Exact table and column names required by @auth/pg-adapter
-- ==========================================
CREATE TABLE IF NOT EXISTS users (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  name varchar(255),
  email varchar(255) UNIQUE,
  "emailVerified" timestamptz,
  image text,
  PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS accounts (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  "userId" uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type varchar(255) NOT NULL,
  provider varchar(255) NOT NULL,
  "providerAccountId" varchar(255) NOT NULL,
  refresh_token text,
  access_token text,
  expires_at bigint,
  id_token text,
  scope text,
  session_state text,
  token_type text,
  PRIMARY KEY (id),
  UNIQUE (provider, "providerAccountId")
);

CREATE TABLE IF NOT EXISTS sessions (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  "userId" uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires timestamptz NOT NULL,
  "sessionToken" varchar(255) NOT NULL UNIQUE,
  PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS verification_token (
  identifier text NOT NULL,
  expires timestamptz NOT NULL,
  token text NOT NULL,
  PRIMARY KEY (identifier, token)
);

-- ==========================================
-- 2. FIT4U APPLICATION TABLES
-- ==========================================
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  name text,
  age integer CHECK (age IS NULL OR (age >= 13 AND age <= 100)),
  gender text,
  height text,
  weight text,
  fitness_level text CHECK (fitness_level IS NULL OR fitness_level IN ('Beginner', 'Intermediate', 'Advanced')),
  goals jsonb NOT NULL DEFAULT '[]'::jsonb,
  workout_days integer CHECK (workout_days IS NULL OR (workout_days >= 1 AND workout_days <= 7)),
  workout_duration integer,
  workout_location text,
  available_equipment jsonb NOT NULL DEFAULT '[]'::jsonb,
  injuries text,
  medical_conditions text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc'::text, now()),
  PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS workout_plans (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan_content jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc'::text, now()),
  PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS progress_logs (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  workout_plan_id uuid REFERENCES workout_plans(id) ON DELETE SET NULL,
  day_number integer,
  completed_exercises jsonb NOT NULL DEFAULT '[]'::jsonb,
  log_date timestamptz NOT NULL DEFAULT timezone('utc'::text, now()),
  PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS chats (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT 'New Fitness Chat',
  messages jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc'::text, now()),
  PRIMARY KEY (id)
);

-- Indexes for common user queries
CREATE INDEX IF NOT EXISTS idx_workout_plans_user_created ON workout_plans (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_progress_logs_user_date ON progress_logs (user_id, log_date DESC);
CREATE INDEX IF NOT EXISTS idx_chats_user_updated ON chats (user_id, updated_at DESC);
