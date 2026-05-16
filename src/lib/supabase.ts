import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anon) {
  throw new Error(
    'Missing Supabase env vars. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env (see .env.example).'
  );
}

export const supabase = createClient(url, anon, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    storageKey: 'bp.auth'
  }
});

export type Profile = {
  id: string;
  full_name: string;
  role: 'customer' | 'admin';
  created_at: string;
};

export type Transaction = {
  id: string;
  user_id: string;
  amount_rsd: number;
  points: number;
  kind: 'purchase' | 'manual_adjust';
  note: string | null;
  created_by: string | null;
  created_at: string;
};

export type CatalogItem = {
  id: string;
  name: string;
  price_rsd: number;
  image_path: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type AdminCustomerRow = {
  id: string;
  full_name: string;
  email: string;
  total_points: number;
  created_at: string;
};

export function publicImageUrl(path: string | null): string | null {
  if (!path) return null;
  const { data } = supabase.storage.from('catalog').getPublicUrl(path);
  return data.publicUrl;
}
