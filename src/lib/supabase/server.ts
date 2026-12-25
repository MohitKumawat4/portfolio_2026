import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

/**
 * Creates an authenticated SSR Supabase client wired to Next.js App Router cookies.
 * Use in Server Components and Route Handlers that check admin sessions.
 */
export async function create_supabase_server_client(): Promise<SupabaseClient | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon_key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anon_key) {
    return null;
  }

  const cookie_store = await cookies();

  return createServerClient(url, anon_key, {
    cookies: {
      getAll() {
        return cookie_store.getAll();
      },
      setAll(cookies_to_set) {
        try {
          cookies_to_set.forEach(({ name, value, options }) => {
            cookie_store.set(name, value, options);
          });
        } catch {
          // Server Components cannot mutate cookies during render; safe to ignore.
        }
      },
    },
  });
}

/**
 * Creates a stateless anonymous Supabase client for public read-only data fetches.
 * Avoids reading cookies so public pages can be cached/revalidated cleanly.
 */
export function create_supabase_public_client(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon_key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anon_key) {
    return null;
  }

  return createClient(url, anon_key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
