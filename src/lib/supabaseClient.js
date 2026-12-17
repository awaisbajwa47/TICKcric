import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';

const hasValidUrl =
  supabaseUrl.startsWith('https://') &&
  !supabaseUrl.includes('your-project-ref');
const hasValidKey =
  supabaseAnonKey.length > 20 &&
  !supabaseAnonKey.includes('your-supabase-anon');

export const isSupabaseConfigured = Boolean(hasValidUrl && hasValidKey);

/**
 * Browser-safe Supabase client initialized ONLY with the public anon key.
 * Service role keys must NEVER be included in frontend code.
 * Returns null when env variables are not configured so local demo mode continues cleanly.
 */
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
