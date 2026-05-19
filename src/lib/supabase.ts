import { createBrowserClient } from "@supabase/ssr";

// ─── Browser-side Supabase client ──────────────────────────────────────────
// Use this in "use client" components and hooks.
// For server-side / API routes use supabaseAdmin (see api routes).
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

// Singleton for client components
let client: ReturnType<typeof createClient> | null = null;
export function getSupabase() {
  if (!client) client = createClient();
  return client;
}
