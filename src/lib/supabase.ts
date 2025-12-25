import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Article {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  author: string;
  published_date: string;
  source_url: string;
  image_url?: string;
  status: string;
  citations?: Array<{
    title: string;
    url: string;
  }>;
  created_at: string;
  updated_at: string;
}
