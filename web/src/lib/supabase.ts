import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  username: string | null;
  avatar_url: string | null;
  role: 'user' | 'admin';
};

export type Sport = {
  id: number;
  name: string;
  slug: string;
  subcategory: string | null;
};

export type News = {
  id: string;
  title: string;
  content: string | null;
  excerpt: string | null;
  image_url: string | null;
  video_url: string | null;
  sport_id: number | null;
  categoria: string | null;
  subcategoria: string | null;
  author_id: string | null;
  published: boolean;
  created_at: string;
  sport?: Sport;
  author?: Profile;
};

export type Comment = {
  id: string;
  news_id: string;
  user_id: string;
  content: string;
  created_at: string;
  user?: Profile;
};
