import { createBrowserClient } from "@supabase/ssr";

const globalForSupabase = globalThis as typeof globalThis & {
  __livingtv_supabase_client__?: unknown;
};

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

  if (typeof window === "undefined") {
    return createBrowserClient(url, key);
  }

  if (!globalForSupabase.__livingtv_supabase_client__) {
    globalForSupabase.__livingtv_supabase_client__ = createBrowserClient(url, key);
  }

  return globalForSupabase.__livingtv_supabase_client__ as ReturnType<
    typeof createBrowserClient
  >;
}
