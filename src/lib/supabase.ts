
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface FuelEntry {
  id: string;
  user_id: string;
  date: string;
  kilometers: number;
  liters: number;
  consumption: number;
  odometer_photo_url?: string;
  fuel_photo_url?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  email?: string;
  full_name?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface UserStats {
  totalEntries: number;
  averageConsumption: number;
  totalDistance: number;
  totalFuel: number;
  ranking: number;
}
