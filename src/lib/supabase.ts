// Import fungsi untuk membuat Supabase client.
import { createClient } from "@supabase/supabase-js";

// Mengambil URL dan Anon Key dari .env.local (dengan fallback aman agar build statis tidak gagal saat DB dinonaktifkan).
const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-anon-key";

// Membuat dan export Supabase client.
export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
);