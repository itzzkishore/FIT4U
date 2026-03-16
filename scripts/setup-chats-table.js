import { createClient } from '@supabase/supabase-js';

// Requires access to the service role key to bypass RLS and create tables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase credentials.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const sql = `
  -- Create the chats table
  CREATE TABLE IF NOT EXISTS public.chats (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      messages JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
  );

  -- Enable RLS
  ALTER TABLE public.chats ENABLE ROW LEVEL SECURITY;

  -- Create policies
  DO $$ 
  BEGIN
      IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE tablename = 'chats' AND policyname = 'Users can insert their own chats'
      ) THEN
          CREATE POLICY "Users can insert their own chats" ON public.chats
              FOR INSERT WITH CHECK (auth.uid() = user_id);
      END IF;

      IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE tablename = 'chats' AND policyname = 'Users can view their own chats'
      ) THEN
          CREATE POLICY "Users can view their own chats" ON public.chats
              FOR SELECT USING (auth.uid() = user_id);
      END IF;

      IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE tablename = 'chats' AND policyname = 'Users can update their own chats'
      ) THEN
          CREATE POLICY "Users can update their own chats" ON public.chats
              FOR UPDATE USING (auth.uid() = user_id);
      END IF;

      IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE tablename = 'chats' AND policyname = 'Users can delete their own chats'
      ) THEN
          CREATE POLICY "Users can delete their own chats" ON public.chats
              FOR DELETE USING (auth.uid() = user_id);
      END IF;
  END $$;
`;

async function main() {
  console.log("Creating chats table and RLS policies...");
  // Use the postgres REST endpoint or an RPC if available, otherwise we use string query execution if possible through postgrest
  // Since supabase-js v2 does not have a direct sql() method on the client for arbitrary DDL without an RPC,
  // we will throw an error telling the user they need to run this on their Supabase dashboard's SQL Editor,
  // OR we can create a temporary server action/API route on the already-running Next.js dev server.
  // Wait, the Next.js standard way to handle missing DB structure when we don't have access to the SQL window 
  // and supabase.rpc('exec_sql') isn't set up is to ask the user to run it.
  
  console.log("\\n\\nSQL MIGRATION SCRIPT OUTPUT:\\nPlease copy and paste the following SQL script into your Supabase SQL Editor to create the chats table:\\n\\n" + sql);
}

main();
