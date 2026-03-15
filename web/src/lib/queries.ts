/**
 * Centralized news query helpers for Club Sportivo Balnearia.
 *
 * Filtra directamente por las columnas `categoria` y `subcategoria` de la tabla news.
 * Estas columnas son texto denormalizado (backfill desde sports.slug / sports.subcategory)
 * que permite queries de un solo paso sin JOIN previo.
 */

import { supabase } from './supabase';
import type { News } from './supabase';

/**
 * Returns published news for a top-level sport slug.
 * For 'futbol' this includes ALL sub-categories (Primera, Reserva, Femenino, Inferiores).
 * For other slugs (basquet, voley, patin, padel) it returns that sport's news only.
 */
export async function getNewsBySportSlug(slug: string, limit = 12): Promise<News[]> {
    const { data } = await supabase
        .from('news')
        .select('*, sport:sports(*)')
        .eq('published', true)
        .eq('categoria', slug)
        .order('created_at', { ascending: false })
        .limit(limit);

    return data ?? [];
}

/**
 * Returns published news for a specific sport subcategory
 * (e.g. slug='futbol', subcategory='inferiores').
 */
export async function getNewsBySubcategory(slug: string, subcategory: string, limit = 12): Promise<News[]> {
    const { data } = await supabase
        .from('news')
        .select('*, sport:sports(*)')
        .eq('published', true)
        .eq('categoria', slug)
        .eq('subcategoria', subcategory)
        .order('created_at', { ascending: false })
        .limit(limit);

    return data ?? [];
}

/**
 * Returns the latest published news across ALL sports, ordered by date descending.
 * Used by the homepage.
 */
export async function getLatestNews(limit = 9): Promise<News[]> {
    const { data } = await supabase
        .from('news')
        .select('*, sport:sports(*)')
        .eq('published', true)
        .order('created_at', { ascending: false })
        .limit(limit);

    return data ?? [];
}

/**
 * Returns a single published news article with sport and author data.
 */
export async function getNewsById(id: string): Promise<News | null> {
    const { data } = await supabase
        .from('news')
        .select('*, sport:sports(*), author:profiles(*)')
        .eq('id', id)
        .eq('published', true)
        .single();

    return data ?? null;
}

/**
 * Returns recent published news excluding a given article (used for the sidebar).
 */
export async function getRecentNewsExcluding(excludeId: string, limit = 5) {
    const { data } = await supabase
        .from('news')
        .select('id, title, created_at, sport:sports(name, slug)')
        .eq('published', true)
        .neq('id', excludeId)
        .order('created_at', { ascending: false })
        .limit(limit);

    return data ?? [];
}
