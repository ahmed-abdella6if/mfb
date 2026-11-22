import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(url && anonKey);

if (!isSupabaseConfigured) {
  console.warn('[M.F.B] Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
}

// The anon key is public by design; all data access is enforced by RLS.
export const supabase = createClient(url ?? 'http://localhost:54321', anonKey ?? 'public-anon-key-missing', {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});

export const supabaseAnonKey = anonKey ?? '';
export const functionsUrl = `${(url ?? '').replace(/\/$/, '')}/functions/v1`;
