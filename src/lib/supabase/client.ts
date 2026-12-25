import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

// Shared storage bucket name created by supabase/schema.sql
export const PORTFOLIO_STORAGE_BUCKET = "portfolio-mohit";

/**
 * Checks whether Supabase public environment variables are configured.
 * Allows the portfolio to render static fallback data cleanly before DB setup.
 */
export function is_supabase_configured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

/**
 * Creates a browser Supabase client using @supabase/ssr cookie storage.
 * Returns null if env vars are missing so UI can show a helpful setup banner.
 */
export function create_supabase_browser_client(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon_key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anon_key) {
    return null;
  }

  return createBrowserClient(url, anon_key);
}
