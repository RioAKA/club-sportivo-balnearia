import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Missing Supabase environment variables. Database features will not work.');
}

export const supabase = createClient(supabaseUrl || 'https://placeholder.supabase.co', supabaseAnonKey || 'placeholder');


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

export type TeamStat = {
  id: string;
  position: number;
  team_name: string;
  matches_played: number;
  wins: number;
  draws: number;
  losses: number;
  goals_for: number;
  goals_against: number;
  created_at: string;
};

export type PlayerStat = {
  id: string;
  player_name: string;
  position: string;
  goals: number;
  yellow_cards: number;
  red_cards: number;
  starter_matches: number;
  sub_matches: number;
  created_at: string;
};
