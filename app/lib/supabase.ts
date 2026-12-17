import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

/** False until the Supabase env vars are set; callers fall back to bundled defaults. */
export const backendEnabled = Boolean(url && anon);

export const supabase = createClient(url || "http://localhost", anon || "anon", {
  auth: { persistSession: true, autoRefreshToken: true },
});
