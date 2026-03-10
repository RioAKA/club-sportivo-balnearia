import type { Metadata } from 'next';
import { supabase } from '@/lib/supabase';
import type { News } from '@/lib/supabase';
import NewsCard from '@/components/NewsCard';
import Link from 'next/link';
import styles from '../page.module.css';

export const metadata: Metadata = {
  title: 'Todas las noticias',
  description: 'Todas las noticias del Club Sportivo Balnearia: fútbol, básquet, vóley, patín y pádel.',
};

export const revalidate = 60;

const SPORTS_FILTER = [
  { slug: '', label: 'Todas' },
  { slug: 'futbol', label: 'Fútbol' },
  { slug: 'basquet', label: 'Básquet' },
  { slug: 'voley', label: 'Vóley' },
  { slug: 'patin', label: 'Patín' },
  { slug: 'padel', label: 'Pádel' },
];

async function getAllNews(): Promise<News[]> {
  const { data } = await supabase
    .from('news')
    .select('*, sport:sports(*)')
    .eq('published', true)
    .order('created_at', { ascending: false })
    .limit(50);
  return data ?? [];
}

export default async function NoticiasPage() {
  const news = await getAllNews();

  return (
    <>
      {/* Header */}
      <section style={{
        background: 'linear-gradient(135deg, var(--dark) 0%, #0e2d2a 100%)',
        padding: '3.5rem 0 2.5rem',
        borderBottom: '3px solid var(--primary)',
      }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <Link href="/" style={{ color: 'rgba(255,255,255,0.6)', textDecoration: 'none', fontSize: '0.9rem' }}>Inicio</Link>
            <span style={{ color: 'rgba(255,255,255,0.3)' }}>›</span>
            <span style={{ color: 'var(--primary)', fontSize: '0.9rem' }}>Noticias</span>
          </div>
          <h1 style={{
            fontFamily: 'Barlow Condensed, sans-serif',
            fontSize: 'clamp(2rem, 5vw, 3rem)',
            fontWeight: 800,
            textTransform: 'uppercase',
            color: 'white',
            letterSpacing: '0.02em',
            margin: 0,
          }}>
            📰 Todas las Noticias
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.7)', marginTop: '0.5rem', fontSize: '1.05rem' }}>
            {news.length > 0
              ? `${news.length} noticia${news.length !== 1 ? 's' : ''} publicada${news.length !== 1 ? 's' : ''}`
              : 'Las noticias del club aparecerán aquí'}
          </p>
        </div>
      </section>

      {/* Sport filter pills */}
      <div style={{
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        padding: '1rem 0',
        position: 'sticky',
        top: '72px',
        zIndex: 10,
        backdropFilter: 'blur(8px)',
      }}>
        <div className="container">
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginRight: '0.5rem' }}>Filtrar:</span>
            {SPORTS_FILTER.map(s => (
              <Link
                key={s.slug || 'all'}
                href={s.slug ? `/noticias?deporte=${s.slug}` : '/noticias'}
                style={{
                  padding: '0.35rem 1rem',
                  borderRadius: '999px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  background: s.slug === '' ? 'var(--primary)' : 'var(--bg-card)',
                  color: s.slug === '' ? 'white' : 'var(--text-primary)',
                  textDecoration: 'none',
                  border: '1px solid var(--border)',
                  transition: 'all 0.2s',
                }}
              >
                {s.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* News grid */}
      <section className="section">
        <div className="container">
          {news.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>📰</div>
              <h3>Próximamente</h3>
              <p>Las noticias del club aparecerán aquí cuando sean publicadas.</p>
              <Link href="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                Volver al inicio
              </Link>
            </div>
          ) : (
            <div className="grid-news">
              {news.map(n => <NewsCard key={n.id} news={n} />)}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
