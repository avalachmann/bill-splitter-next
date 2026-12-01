import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// null when .env.local hasn't been set up yet, so pages can show a
// friendly message instead of crashing.
export const supabase = url && anonKey ? createClient(url, anonKey) : null;
