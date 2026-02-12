import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://lqpvuzcyftkauqzoszeo.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_uzRJP1e3DmGsYxY7Hs-nRQ_F74oP_ws';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
